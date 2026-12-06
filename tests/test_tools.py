"""Trainee-first flow (#1, #2), save/resume (#10) and the tool-use layer.

No network: a fake OpenAI-compatible client emits real function-call messages."""
import json

import pytest

from watchfloor.agents import BlueAgent, scripted_challenge, validate_challenge
from watchfloor.engine import Engine, GateError, validate_red_action
from watchfloor.scenario import load_scenario
from watchfloor.scoring import build_aar
from watchfloor.session import Session, autoplay_turn
from watchfloor import session as session_mod
from watchfloor.tools import BlueTools, RedTools, run_tool_loop


class FakeToolClient:
    """Replays a script of tool calls; records the messages it was sent."""

    def __init__(self, script):
        self.script, self.sent, self.calls = list(script), [], 0
        self.model, self.base_url = "fake", "http://fake/v1"

    def complete(self, messages, tools=None, max_tokens=0, tool_choice=None):
        self.sent.append(json.loads(json.dumps(messages)))
        self.calls += 1
        step = self.script.pop(0)
        if isinstance(step, str):
            return {"role": "assistant", "content": step}
        return {"role": "assistant", "content": None, "tool_calls": [
            {"id": f"c{self.calls}{i}", "type": "function",
             "function": {"name": n, "arguments": json.dumps(a)}} for i, (n, a) in enumerate(step)]}


FIXED = {"meta": {"inject_count": [0, 0], "twist_count": [0, 0]}}


def fixed():
    """The base scenario with the White Cell's random draw off (three requirements, all as expected)."""
    return load_scenario(overrides=FIXED)


@pytest.fixture
def eng():
    e = Engine(fixed(), 1)
    e.begin_turn()
    e.coverage_check()
    return e


def to_product(e, items):
    e.approve_plan("trainee", "modify" if items else "reject", "test plan for this turn", items or None)
    e.red_move([])
    e.adjudicate()


OWN = [{"option_id": "W101", "pir": "PIR-1"}, {"option_id": "W103", "pir": "PIR-2"}]


# ---------------------------------------------------------- #2 trainee plans first, Blue challenges
def test_blue_alternative_is_locked_until_trainee_commits():
    s = Session(fixed(), 1, red_policy="rules")
    s.begin_turn()
    with pytest.raises(GateError, match="Commit to your own plan first"):
        s.blue_alternative()
    c = s.challenge_plan(OWN, "national EO on the port, commercial EO on the reef")
    assert {x["code"] for x in c["concerns"]} >= {"UNCOVERED_DUE"} and all("?" in x["question"] for x in c["concerns"])
    with pytest.raises(GateError, match="already challenged this plan"):
        s.challenge_plan(OWN[:1], "fishing for a clean bill")   # one challenge per plan per turn
    d = s.blue_alternative()                               # now allowed
    assert d["items"] and s.log.find("PLAN_CHALLENGE")[0]["data"]["trainee_items"] == OWN
    plan = s.approve("own", "keeping my plan: the port matters more than the strait", OWN)
    rec = s.log.find("PLAN_APPROVAL")[0]["data"]
    assert rec["decision"] == "modify" and rec["challenged"] and rec["blue_draft_seen"]
    assert not rec["changed_after_challenge"] and plan["items"] == OWN


def test_live_blue_challenge_uses_tools_and_must_ask_not_tell(eng):
    concerns = eng.plan_concerns(OWN)
    codes = [c["code"] for c in concerns]
    tell = [{"code": c, "question": "You should task the MQ-9 on the strait instead?"} for c in codes]
    drop = [{"code": codes[0], "question": "What is your plan for the requirement that is due now?"}]
    good = [{"code": c, "question": f"What is your answer to this point about {c.lower()}?"} for c in codes]
    client = FakeToolClient([
        [("review_plan", {}), ("list_options", {"pir": "PIR-3"})],
        [("submit_challenge", {"concerns": tell})],        # tells the answer -> rejected
        [("submit_challenge", {"concerns": drop})],        # drops an engine concern -> rejected
        [("submit_challenge", {"concerns": good})],
    ])
    out = BlueAgent(client).challenge_plan(eng, OWN, "my reasoning")
    assert out["mode"] == "llm+tools" and [c["code"] for c in out["concerns"]] == codes
    tool_msgs = [m for m in client.sent[-1] if m["role"] == "tool"]
    assert "do not tell" in tool_msgs[-2]["content"] and "dropped engine concerns" in tool_msgs[-1]["content"]
    with pytest.raises(ValueError):                        # cannot invent a concern the engine did not find
        validate_challenge({"concerns": good + [{"code": "MADE_UP", "question": "Is this real?"}]}, concerns)


# ---------------------------------------------------------- #1 the rubric is not shown during play
def test_blue_tools_do_not_expose_the_engines_rating(eng):
    to_product(eng, [{"option_id": "W104", "pir": "PIR-3"}])
    t = BlueTools(eng, "challenge_report", subject={"pir": "PIR-3", "decision": "DISSEMINATE", "confidence": "high",
                                                    "channel": "PRIMARY", "cited_evidence": ["E-T1-1"]})
    blob = json.dumps([t.call("get_evidence", {"pir": "PIR-3"}), t.call("get_situation", {}), t.call("comms_status", {})])
    for leak in ("engine_evidence_state", "max_supported_confidence", "assessed_confidence", "MODERATE", "STRONG"):
        assert leak not in blob
    assert "submit_product_advice" not in {s["function"]["name"] for s in t.schemas}
    facts = json.dumps(t.call("review_report", {}))
    assert "OVERCONFIDENT" in facts and "MODERATE" not in facts and "QUALIFY" not in facts


def test_scripted_challenge_questions_do_not_name_the_answer(eng):
    to_product(eng, [{"option_id": "W104", "pir": "PIR-3"}])
    draft = {"pir": "PIR-3", "decision": "DISSEMINATE", "confidence": "high", "channel": "PRIMARY",
             "cited_evidence": ["E-T1-1"], "gaps": ""}
    ch = scripted_challenge(eng.product_concerns(draft))
    assert {c["code"] for c in ch["concerns"]} == {"OVERCONFIDENT", "UNQUALIFIED", "GAPS_UNSTATED", "NO_ASSESSMENT"}
    text = " ".join(c["question"] for c in ch["concerns"])
    for tell in ("QUALIFY", "MODERATE", "you should", "medium confidence is"):
        assert tell not in text
    validate_challenge(ch, eng.product_concerns(draft))    # the fallback obeys the same rule as the model


def test_first_draft_is_recorded_and_scored_separately():
    s = Session(fixed(), 1, red_policy="none")
    s.begin_turn()
    s.approve("own", "radar imaging on the strait", [{"option_id": "W104", "pir": "PIR-3"}])
    s.resolve()
    draft = {"pir": "PIR-3", "decision": "DISSEMINATE", "confidence": "high", "channel": "PRIMARY",
             "assessment": "CONFIRMED", "cited_evidence": ["E-T1-1"], "gaps": "", "rationale": "ships are there"}
    c = s.challenge_report(draft)
    assert "OVER_READ" in {x["code"] for x in c["concerns"]}     # radar cannot say the contacts are combatants
    with pytest.raises(GateError, match="already been challenged"):
        s.challenge_report(draft)                          # one challenge per requirement per turn
    rec = s.product("PIR-3", "QUALIFY", "radar cannot identify class", confidence="medium", channel="PRIMARY",
                    cited_evidence=["E-T1-1"], gaps="SAR only; ship class unknown", assessment="CONSISTENT")
    assert rec["challenged"] and rec["revised_after_challenge"]
    aar = build_aar(s.engine)
    p3 = next(p for p in aar["pirs"] if p["pir"] == "PIR-3")
    assert p3["score"]["defensible"] and p3["first_drafts"][0]["defensible"] is False
    assert aar["metrics"]["judgment"]["first_drafts_defensible"] == 0
    assert aar["metrics"]["judgment"]["reports_revised_after_challenge"] == 1


# ---------------------------------------------------------- #10 save and resume
def test_session_saves_and_resumes_mid_turn(tmp_path, monkeypatch):
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    s = Session(load_scenario(), 7, red_policy="rules", trainee="Guy", persist=True)
    autoplay_turn(s)                                       # full turn 1
    s.begin_turn()
    s.challenge_plan([{"option_id": "W202", "pir": "PIR-1"}], "radar on the port")
    assert s.engine.s["drawn_pirs"] and s.engine.s["twists"]            # the hidden draw is part of what is saved
    r = Session.load(s.id)
    assert r.engine.pirs.keys() == s.engine.pirs.keys() and r.engine.s["twists"] == s.engine.s["twists"]
    assert r.trainee == "Guy" and r.engine.turn == 2 and r.engine.phase == "PLANNING"
    assert r.engine.s == s.engine.s and r.ui["plan_critique"]["concerns"] == s.ui["plan_critique"]["concerns"]
    assert len(r.log.records) == len(s.log.records) and r.log.verify_chain()
    r.approve("own", "resumed and approved my plan", [{"option_id": "W202", "pir": "PIR-1"}])
    r.resolve()
    assert r.engine.phase == "PRODUCT" and r.log.verify_chain()
    assert r.engine.checkpoints.keys() == {1, 2}
    saved = Session.list_saved()
    assert saved[0]["id"] == s.id and saved[0]["trainee"] == "Guy" and saved[0]["turn"] == 2
    with pytest.raises(GateError):
        Session.load("../../etc")


def test_resumed_session_plays_out_identically(tmp_path, monkeypatch):
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    a = Session(load_scenario(), 7, red_policy="rules", persist=True)
    autoplay_turn(a)
    b = Session.load(a.id)
    for sess in (a, b):
        autoplay_turn(sess); autoplay_turn(sess)
    assert a.engine.s["products"] == b.engine.s["products"] and a.engine.state_hash() == b.engine.state_hash()


# ---------------------------------------------------------- tool-use layer
def test_loop_executes_tools_feeds_results_back_and_reports_progress(eng):
    c = FakeToolClient([
        [("coverage_check", {}), ("list_options", {"pir": "PIR-3"})],
        [("submit_plan", {"items": [{"option_id": "W999", "pir": "PIR-3"}], "advice": "x"})],   # invalid
        [("submit_plan", {"items": [{"option_id": "W104", "pir": "PIR-3"}], "advice": "SAR on strait"})],
    ])
    seen = []
    res, trace, err = run_tool_loop(c, "sys", "plan", BlueTools(eng, "plan"), on_event=seen.append)
    assert err is None and res["items"][0]["option_id"] == "W104"
    tools = [t for t in trace if t["type"] == "tool"]
    assert [t["name"] for t in tools] == ["coverage_check", "list_options", "submit_plan", "submit_plan"]
    assert tools[2]["ok"] is False and "rejected" in tools[2]["result_preview"]
    assert len([m for m in c.sent[-1] if m["role"] == "tool"]) == 3
    assert [x["name"] for x in seen if x["type"] == "tool"] == [t["name"] for t in tools]   # live progress (#12)


def test_red_toolbox_has_no_engine_handle_and_is_plan_invariant():
    def snap_after(items):
        e = Engine(fixed(), 5)
        e.begin_turn(); e.coverage_check()
        e.approve_plan("trainee", "modify" if items else "reject", "probe plan", items or None)
        return e.red_snapshot()
    a = RedTools(snap_after([{"option_id": "W101", "pir": "PIR-1"}]), validate_red_action)
    b = RedTools(snap_after([]), validate_red_action)
    assert a.call("get_observations", {}) == b.call("get_observations", {})

    def walk(o, seen=()):
        if isinstance(o, Engine):
            return True
        if id(o) in seen or isinstance(o, (str, int, float, bool, type(None))):
            return False
        seen = seen + (id(o),)
        vals = list(o.values()) if isinstance(o, dict) else list(o) if isinstance(o, (list, tuple)) else \
            list(vars(o).values()) if hasattr(o, "__dict__") else []
        if hasattr(o, "__closure__") and o.__closure__:
            vals += [c.cell_contents for c in o.__closure__]
        return any(walk(v, seen) for v in vals)
    assert not walk(a)
    blob = json.dumps(a.call("get_observations", {}))
    assert "PIR-" not in blob and "W101" not in blob


def test_red_submit_blocked_until_provenance_valid():
    e = Engine(fixed(), 5)
    e.begin_turn(); e.coverage_check()
    e.approve_plan("trainee", "reject", "probe plan")
    t = RedTools(e.red_snapshot(), validate_red_action)
    c = FakeToolClient([
        [("submit_actions", {"actions": [{"type": "SAT_INTERRUPTION", "target": "LEGION-4", "provenance": "BLUE-PLAN"}]})],
        [("get_observations", {"kind": "public_pass"})],
        [("submit_actions", {"actions": [{"type": "SAT_INTERRUPTION", "target": "LEGION-4", "provenance": "OBS-1-04"}]})],
    ])
    res, trace, err = run_tool_loop(c, "sys", "act", t)
    assert err is None and res["actions"][0]["provenance"] == "OBS-1-04"
    assert [x["ok"] for x in trace if x["type"] == "tool"] == [False, True, True]


def test_session_logs_every_tool_call_in_the_new_flow():
    scn = fixed()
    probe = Engine(scn, 1); probe.begin_turn(); probe.coverage_check()
    own = [{"option_id": "W104", "pir": "PIR-3"}]
    q = lambda cs: [{"code": c["code"], "question": f"What is your answer on {c['code'].lower()}?"} for c in cs]
    plan_c = probe.plan_concerns(own)
    to_product(probe, own)
    first = {"pir": "PIR-3", "decision": "DISSEMINATE", "confidence": "high", "channel": "PRIMARY",
             "assessment": "CONFIRMED", "cited_evidence": ["E-T1-1"], "gaps": ""}
    rep_c = probe.product_concerns(first)
    script = [
        [("review_plan", {}), ("coverage_check", {})], [("submit_challenge", {"concerns": q(plan_c)})],     # Blue
        [("get_observations", {})], [("submit_actions", {"actions": []})],                                  # Red
        [("get_adjudication", {})], [("submit_narration", {"narration": "Turn 1: T1-1 SAR on PIR-3 collected."})],
        [("review_report", {}), ("get_evidence", {"pir": "PIR-3"})], [("submit_challenge", {"concerns": q(rep_c)})],
    ]
    s = Session(scn, 1, client=FakeToolClient(script), red_policy="agent")
    r = autoplay_turn(s, plan_items=own)        # the stand-in commits to this plan and keeps it
    assert r["critique"]["mode"] == "llm+tools" and r["challenges"][0]["mode"] == "llm+tools"
    assert "SAR on PIR-3" in r["narration"]
    names = [(x["actor"], x["data"]["tool"]) for x in s.tool_calls()]
    for want in (("blue_agent", "review_plan"), ("blue_agent", "review_report"), ("red_agent", "get_observations"),
                 ("white_cell", "submit_narration")):
        assert want in names
    assert len(s.log.find("LLM_STEP")) == 8 and s.log.verify_chain()
    assert r["products"][0]["decision"] == "QUALIFY" and r["products"][0]["revised_after_challenge"]
    assert r["products"][0]["assessment"] == "CONSISTENT"        # the stand-in stopped claiming an identification


def test_narrator_does_not_invent_a_story_when_nothing_was_tasked():
    class Boom:
        model = base_url = "x"
        calls = 0

        def complete(self, *a, **k):
            raise AssertionError("the model must not be called for an empty turn")
    from watchfloor.agents import WhiteCell
    text, mode = WhiteCell(Boom()).narrate(1, [], {"PRIMARY": 2}, [])
    assert mode == "engine-only" and "No collection was tasked" in text and "PRIMARY" in text


def test_call_cap_counter_survives_resume(tmp_path, monkeypatch):
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    c = FakeToolClient([])
    c.usage = {"prompt_tokens": 0, "completion_tokens": 0}
    s = Session(load_scenario(), 7, client=c, red_policy="rules", persist=True)
    s.begin_turn()
    c.calls = 37
    s.save()
    c2 = FakeToolClient([])
    c2.usage = {"prompt_tokens": 0, "completion_tokens": 0}
    assert Session.load(s.id, c2).blue.session.client.calls == 37


def test_narrator_cannot_overstate_a_ruling():
    from watchfloor.tools import ToolError, check_narration
    res = [{"task_id": "T1-1", "pir": "PIR-2", "result": "FAILED", "cause": "ENGAGED"}]
    with pytest.raises(ToolError, match="overstates"):
        check_narration("T1-1 on PIR-2 failed: the MQ-4C was shot down over sector A.", res)
    with pytest.raises(ToolError, match="must mention failed task"):
        check_narration("Collection went as planned this turn.", res)
    check_narration("T1-1 on PIR-2 failed: the MQ-4C was engaged and is unavailable next turn.", res)
    ok = [{"task_id": "T3-1", "pir": "PIR-2", "result": "SUCCESS", "cause": None}]
    with pytest.raises(ToolError, match="do not link imagery delivery"):
        check_narration("T3-1 collected, but delivery is delayed to turn 4 because the PRIMARY channel remains down.", ok)
    check_narration("T3-1 collected; delivery is delayed to turn 4 by commercial processing latency. "
                    "Separately, the PRIMARY channel is down after the fibre trunk was cut.", ok)
    shot = [{"task_id": "T4-1", "pir": "PIR-4", "result": "FAILED", "cause": "ENGAGED",
             "detail": "MQ-9A Reaper shot down by OPFOR air defences over sector B"}]
    check_narration("T4-1 on PIR-4 failed: the Reaper was shot down and is lost for the rest of the exercise.", shot)
    with pytest.raises(ToolError, match="overstates"):
        check_narration("T4-1 on PIR-4 failed: the Reaper was shot down and its crew killed.", shot)


def test_blue_alternative_cannot_put_a_lower_priority_requirement_first():
    """One national satellite, two requirements due now: Blue's own plan must cover priority 1, and the engine
    bounces it otherwise."""
    from watchfloor.tools import ToolError
    from watchfloor.vignettes import VIGNETTES
    v = next(x for x in VIGNETTES if x["id"] == "V07")
    e = Engine(load_scenario(overrides=v["overrides"]), 11, initial_state=v["initial_state"])
    e.begin_turn(); e.coverage_check()
    low, high = [{"option_id": "V7W2", "pir": "PIR-2"}], [{"option_id": "V7W1", "pir": "PIR-1"}]
    assert "one collection per turn" in e.validate_plan(high + low)[1][0]["reason"]      # it cannot do both
    assert e.priority_inversions(low)[0]["left"] == "PIR-1" and e.priority_inversions(high) == []
    assert "PRIORITY_INVERSION" in {c["code"] for c in e.plan_concerns(low)}       # put to the trainee as a question
    tb = BlueTools(e, "plan")
    with pytest.raises(ToolError, match="lower-priority"):
        tb.submit_plan(low, "sharper sensor on the reef")
    assert tb.result is None
    tb.submit_plan(high, "priority 1 first")
    assert tb.result["items"][0]["pir"] == "PIR-1"
