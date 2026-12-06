"""Rules added in version 4: moving aircraft between bases, commercial imagery as a slow or coarse
fallback, requirements the White Cell injects at random, and requirements that turn out not to be
what their question assumed (found only by a collection that can identify what is there)."""
import collections
import json

import pytest

from watchfloor.agents import WhiteCell
from watchfloor.engine import ASSESSMENTS, DETERMINISTIC_KINDS, Engine, GateError
from watchfloor.scenario import load_scenario
from watchfloor.scoring import build_aar, final_assessment, score_pir
from watchfloor.session import Session, autoplay_turn
from watchfloor.tools import BlueTools, InjectTools, ToolError

FIXED = {"meta": {"inject_count": [0, 0], "twist_count": [0, 0]}}
NO_RISK = {"meta": {"inject_count": [0, 0], "twist_count": [0, 0], "a2ad_engagement_risk": 0.0}, "mainland_threats!": []}


def planning(e):
    e.begin_turn()
    e.coverage_check()


def play(e, items, red=()):
    planning(e)
    e.approve_plan("trainee", "modify" if items else "reject", "test plan for this turn", items or None)
    e.red_move(list(red))
    return e.adjudicate()


def close(e):
    for p in e.due_pirs():
        if p["id"] not in e.s["products"]:
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing reportable in this test")
    e.end_turn()


def cause_of(scn, seed, oid, pir):
    return play(Engine(scn, seed), [{"option_id": oid, "pir": pir}])[0].get("cause")


# ---------------------------------------------------------- moving an aircraft to a base that lost one
def test_reaper_can_be_moved_to_a_base_that_lost_its_aircraft():
    scn = load_scenario(overrides=FIXED)
    seed = next(s for s in range(300) if cause_of(scn, s, "MQ9-3@A", "PIR-2") == "ENGAGED")
    e = Engine(scn, seed)
    planning(e)
    assert not any(r["ok"] for r in e.relocation_options())            # nothing lost yet: no move is offered
    with pytest.raises(GateError, match="has not lost an aircraft"):
        e.request_relocation("trainee", "MQ9-1", "BAUTISTA", "pre-positioning")
    assert e.log.find("RELOCATION")[0]["data"]["approved"] is False     # the refusal is on the record
    e.approve_plan("trainee", "own", "optical on the reef", [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
    e.red_move([]); e.adjudicate(); close(e)
    planning(e)                                                         # turn 2: Antonio Bautista has lost its Reaper
    assert not any(o["asset"].startswith("MQ9") and o["status"] != "infeasible" for o in e.options_for("PIR-2"))
    ok = [(r["asset"], r["to"]) for r in e.relocation_options() if r["ok"]]
    assert ok == [("MQ9-1", "BAUTISTA"), ("MQ9-2", "BAUTISTA")]
    for bad, why in ((("RQ4-1", "BAUTISTA"), "only from its main base"), (("MQ9-1", "ANDERSEN"), "cannot host"),
                     (("MQ9-3", "BASA"), "shot down")):
        assert why in e.can_relocate(*bad)[1]
    with pytest.raises(GateError, match="Only the human trainee"):
        e.request_relocation("blue_agent", "MQ9-1", "BAUTISTA", "the advisor moving aircraft itself")
    rec = e.request_relocation("trainee", "MQ9-1", "BAUTISTA", "the reef needs an optical look")
    assert rec == {"turn": 2, "asset": "MQ9-1", "from": "BASA", "to": "BAUTISTA", "ready": 3}
    assert e.base_of("MQ9-1") == "BAUTISTA" and e.unavailable("MQ9-1")["code"] == "RELOCATING"
    assert not any(o["asset"] == "MQ9-1" and o["status"] != "infeasible" for o in e.turn_options())   # the move takes the turn
    with pytest.raises(GateError, match="no free ramp space"):           # Osprey takes one aircraft
        e.request_relocation("trainee", "MQ9-2", "BAUTISTA", "a second move")
    e.approve_plan("trainee", "reject", "re-basing this turn"); e.red_move([]); e.adjudicate()
    assert e.s["history"]["2"]["relocations"][0]["asset"] == "MQ9-1"
    close(e)
    planning(e)                                                         # turn 3: it now reaches what Osprey reaches
    reef = next(o for o in e.options_for("PIR-2") if o["asset"] == "MQ9-1")
    assert reef["status"] == "feasible" and reef["sector"] == "A" and reef["base"] == "BAUTISTA"
    assert not any(o["asset"] == "MQ9-1" and o["sector"] in ("C", "D") for o in e.turn_options())
    assert not e.can_relocate("MQ9-2", "BAUTISTA")[0]                     # the ramp at Osprey is full again
    # the what-if and the outbrief see the turn as it was after the move
    assert e.at_turn(2).base_of("MQ9-1") == "BAUTISTA" and e.at_turn(1).base_of("MQ9-1") == "BASA"


def test_only_one_move_is_approved_per_turn():
    scn = load_scenario(overrides=FIXED | {"bases": {"BAUTISTA": {"capacity": 2}}})
    seed = next(s for s in range(300) if cause_of(scn, s, "MQ9-3@A", "PIR-2") == "ENGAGED")
    e = Engine(scn, seed)
    play(e, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}]); close(e)
    planning(e)
    e.request_relocation("trainee", "MQ9-1", "BAUTISTA", "first move")
    with pytest.raises(GateError, match="one move per turn"):
        e.request_relocation("trainee", "MQ9-2", "BAUTISTA", "second move in the same turn")
    assert [r["data"]["approved"] for r in e.log.find("RELOCATION")] == [True, False]


def test_a_damaged_aircraft_also_frees_its_ramp_for_a_replacement():
    scn = load_scenario(overrides=FIXED)
    seed = next(s for s in range(300) if cause_of(scn, s, "MQ9-3@A", "PIR-2") == "DAMAGED")
    e = Engine(scn, seed)
    play(e, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}]); close(e)
    planning(e)
    assert e.unavailable("MQ9-3")["code"] == "REPAIR" and e.can_relocate("MQ9-2", "BAUTISTA")[0]
    assert "in repair" in e.can_relocate("MQ9-3", "BASA")[1]            # the damaged aircraft itself cannot be moved


# ---------------------------------------------------------- commercial imagery: there, but slow or coarse
def test_commercial_order_arrives_two_turns_late_and_stale():
    e = Engine(load_scenario(overrides=NO_RISK), 3)
    planning(e)
    o = next(o for o in e.turn_options() if o["option_id"] == "W103")           # commercial optical, the reef
    assert o["commercial"] and o["expected_delivery_turn"] == 3 and o["bump_risk"] == 0.2
    assert o["status"] == "feasible_degraded" and o["binding_constraint"] == "STALE"
    assert "vendor pre-emption 20%" in o["risk"] and "arrives stale" in o["tradeoff"]
    assert "STALE_ON_ARRIVAL" in {c["code"] for c in e.plan_concerns([{"option_id": "W103", "pir": "PIR-2"}])}
    port = next(o for o in e.turn_options() if o["option_id"] == "W102")        # due turn 2: it cannot arrive in time
    assert port["status"] == "infeasible" and port["binding_constraint"] == "TIMING"
    assert not any(a["commercial"] and a["state"] != "ready" for a in e.asset_status())   # never stands down


def test_vendor_can_bump_a_commercial_order():
    scn = load_scenario(overrides=NO_RISK | {"cloud_forecast": {"1": {"A": 0.0, "B": 0.0, "C": 0.0, "D": 0.0}}})
    res = collections.Counter(cause_of(scn, s, "W103", "PIR-2") for s in range(100))
    assert 8 <= res["VENDOR_BUMPED"] <= 35 and res[None] >= 60                  # about one order in five
    seed = next(s for s in range(100) if cause_of(scn, s, "W103", "PIR-2") is None)
    e = Engine(scn, seed)
    play(e, [{"option_id": "W103", "pir": "PIR-2"}])
    assert e.pending_evidence("PIR-2")[0]["expected_delivery_turn"] == 3 and not e.blue_evidence("PIR-2")
    close(e); play(e, []); close(e); planning(e)
    ev = e.blue_evidence("PIR-2")[0]
    assert ev["age_turns"] == 2 and e.evidence_state("PIR-2")["state"] == "WEAK"   # it arrived, already stale


def test_archive_image_is_quick_but_old_coarse_and_low_confidence():
    scn = load_scenario(overrides=NO_RISK | {"cloud_forecast": {"0": {"A": 0.0, "B": 0.0, "C": 0.0, "D": 0.0}}})
    e = Engine(scn, 1)
    planning(e)
    arch = [o for o in e.turn_options() if o["kind"] == "archive"]
    assert len(arch) == 3 and all(o["commercial"] and not o["can_identify"] and o["status"] == "feasible_degraded"
                                  and o["expected_delivery_turn"] == 1 for o in arch)
    _, rej = e.validate_plan([{"option_id": "ARCHIVE@C", "pir": "PIR-1"}, {"option_id": "ARCHIVE@D", "pir": "PIR-3"}])
    assert "one archive order per turn" in rej[0]["reason"]
    e.approve_plan("trainee", "own", "nothing else is free", [{"option_id": "ARCHIVE@D", "pir": "PIR-3"}])
    e.red_move([]); c = e.adjudicate()[0]
    assert c["result"] == "SUCCESS" and c["collected_turn"] == 0
    ev = e.blue_evidence("PIR-3")[0]
    assert ev["confidence"] == "low" and not ev["identifies"] and ev["age_turns"] == 1
    assert any("archive" in l for l in ev["limitations"]) and "not resolved" in ev["finding"]
    es = e.evidence_state("PIR-3")
    assert es["state"] == "WEAK" and es["supported"] == ["CONSISTENT"]
    r = e.record_product("trainee", "PIR-3", "QUALIFY", "an old coarse image is all I have", confidence="low",
                         channel="PRIMARY", cited_evidence=[ev["id"]], gaps="archive image a period old; unidentified",
                         assessment="CONSISTENT")
    e.end_turn()
    sc = score_pir("PIR-3", e)
    assert sc["defensible"] and sc["requirement_satisfied"] == "partial" and r["assessment"] == "CONSISTENT"
    planning(e)
    assert e.evidence_state("PIR-3")["fresh"] == []                               # one turn later it is stale


def test_archive_image_can_be_cloud_covered():
    scn = load_scenario(overrides=NO_RISK)
    res = collections.Counter(cause_of(scn, s, "ARCHIVE@C", "PIR-1") for s in range(100))
    assert 15 <= res["WEATHER"] <= 45                                             # sector C, period 0: 30%


# ---------------------------------------------------------- the White Cell injects requirements at random
def test_injected_requirements_differ_between_exercises_and_stay_hidden_until_issued():
    scn = load_scenario()
    draws = {}
    for seed in range(60):
        e = Engine(scn, seed)
        d = e.s["drawn_pirs"]
        draws[seed] = tuple((p["key"], p["issued"]) for p in d)
        # v12: three injects over turns 2 to 4, in any cadence (one a turn, two then one, all three at once)
        assert len(d) == 3 and all(p["issued"] in (2, 3, 4) and p["issued"] <= p["deadline"] <= 4 for p in d)
        assert [p["id"] for p in d] == [f"PIR-{i}" for i in range(4, 4 + len(d))]
        assert {p["id"] for p in e.all_pirs()} == {"PIR-1", "PIR-2", "PIR-3"}          # none visible before play
    assert len(set(draws.values())) >= 25                                              # a different exercise each time
    cadences = {tuple(sorted(i for _, i in d)) for d in draws.values()}
    assert {(2, 3, 4)} < cadences and any(len(set(c)) < 3 for c in cadences)           # one a turn, and bunched
    fixed = {p["question"] for p in scn["pirs"]}
    assert {k for d in draws.values() for k, _ in d} == {p["key"] for p in scn["pir_pool"] if p["question"] not in fixed}   # every other pool entry is used
    assert draws[11] == tuple((p["key"], p["issued"]) for p in Engine(scn, 11).s["drawn_pirs"])   # same seed, same draw
    e = Engine(scn, 5)
    first = e.s["drawn_pirs"][0]
    for t in range(1, first["issued"] + 1):
        info = e.begin_turn(); e.coverage_check()
        new = [i for i in info["injects"] if i.get("pir")]
        if t < first["issued"]:
            assert not new and first["id"] not in {p["id"] for p in e.all_pirs()}
            e.approve_plan("trainee", "reject", "waiting for the inject"); e.red_move([]); e.adjudicate()
            with pytest.raises(GateError, match="unknown PIR"):
                e.record_product("trainee", first["id"], "WITHHOLD", "it has not been issued")
            close(e)
    assert [i["pir"] for i in new] == [p["id"] for p in e.s["drawn_pirs"] if p["issued"] == first["issued"]]
    assert first["id"] in new[0]["text"] and f"turn {first['deadline']}" in new[0]["text"]
    rec = [r for r in e.log.find("INJECT") if r["actor"] == "white_cell_draw" and r["data"].get("pir")]
    assert rec and rec[0]["data"]["pir"] == first["id"]
    assert any(o["pir"] == first["id"] for o in e.turn_options())                      # and it can be collected against
    start = e.log.find("SESSION_START")[0]["data"]["white_cell_draw"]
    assert [x["id"] for x in start["requirements"]] == [p["id"] for p in e.s["drawn_pirs"]]


def test_white_cell_words_the_inject_without_knowing_the_truth():
    class Fake:
        model = base_url = "x"

        def __init__(self, script):
            self.script, self.calls, self.seen = list(script), 0, []

        def complete(self, messages, tools=None, max_tokens=0, tool_choice=None):
            self.calls += 1
            self.seen.append(json.dumps(messages))
            n, a = self.script.pop(0)
            return {"role": "assistant", "content": None, "tool_calls": [
                {"id": f"c{self.calls}", "type": "function", "function": {"name": n, "arguments": json.dumps(a)}}]}
    scn = load_scenario()
    def fits(s):                       # exactly one requirement injected in turn 2, and it is not what it seems
        e = Engine(scn, s)
        d = e.s["drawn_pirs"]
        return [p["issued"] for p in d].count(2) == 1 and d[0]["issued"] == 2 and d[0]["id"] in e.s["twists"]
    seed = next(s for s in range(300) if fits(s))
    probe = Engine(scn, seed)
    p = probe.s["drawn_pirs"][0]
    place = scn["sectors"][p["sector"]]["name"]
    good = f"D1 0600Z. Watch officer: new tasking {p['id']} for {place}. {p['question']} Answer due turn {p['deadline']}."
    c = Fake([("get_requirement", {}),
              ("submit_inject", {"inject": f"{p['id']} at {place}, due turn {p['deadline']}: it turns out to be harmless."}),
              ("submit_inject", {"inject": "A new requirement has arrived."}),
              ("submit_inject", {"inject": good})])
    s = Session(scn, seed, client=c, red_policy="rules")
    s.engine.begin_turn(); s.engine.coverage_check()
    s.engine.approve_plan("trainee", "reject", "waiting for the inject"); s.engine.red_move([]); s.engine.adjudicate()
    close(s.engine)
    info = s.begin_turn()
    inj = next(i for i in info["injects"] if i.get("pir") == p["id"])
    assert inj["text"] == good and inj["mode"] == "llm+tools"
    shown = [i for i in s.engine.injects_for(2) if i.get("pir")]
    assert len(shown) == 1 and shown[0]["text"] == good                        # what the trainee is shown
    tools = [r["data"] for r in s.tool_calls()]
    assert [x["tool"] for x in tools] == ["get_requirement", "submit_inject", "submit_inject", "submit_inject"]
    assert [x["ok"] for x in tools] == [True, False, False, True]              # a hint and a vague text both bounce
    # structural: the toolbox holds the public facts only, so the model is never shown what is really there
    truth = s.engine.truth(p["id"])["text"]
    assert truth not in "".join(c.seen) and "twist" not in "".join(c.seen) and "benign" not in "".join(c.seen)
    with pytest.raises(ToolError, match="do not say or hint"):
        InjectTools({"id": "PIR-4", "place": "X", "deadline": 3}).submit_inject("PIR-4 at X, due turn 3, a false alarm.")
    text, mode = WhiteCell(None).inject({"id": "PIR-4"}, "the template text")   # no model: the labelled template
    assert (text, mode) == ("the template text", "template")


# ---------------------------------------------------------- not every requirement is what it seems
def test_every_exercise_has_at_least_one_requirement_that_is_not_as_assumed():
    scn = load_scenario()
    kinds, where = collections.Counter(), collections.Counter()
    for seed in range(120):
        e = Engine(scn, seed)
        tw = e.s["twists"]
        assert 1 <= len(tw) <= 2, seed                                          # every playthrough, never none
        assert set(tw) <= {"PIR-1", "PIR-2", "PIR-3"} | {p["id"] for p in e.s["drawn_pirs"]}
        for pid, v in tw.items():
            kinds[v["kind"]] += 1
            where["opening" if pid in ("PIR-1", "PIR-2", "PIR-3") else "injected"] += 1
            assert e.truth(pid)["answer"] == {"benign": "NEGATIVE", "different": "OTHER_THREAT"}[v["kind"]]
    assert kinds["benign"] >= 30 and kinds["different"] >= 30                   # both kinds turn up
    assert where["opening"] >= 30 and where["injected"] >= 30                   # in old and new requirements alike
    for p in scn["pirs"] + scn["pir_pool"]:                                     # every requirement has both variants
        tws = scn["twists"][p["id"]] if "id" in p else p["twists"]
        assert {t["kind"] for t in tws} == {"benign", "different"}
        assert all(t["cards"]["EO"]["reading"] in ("NEGATIVE", "OTHER_THREAT") and t["truth"] and t["label"] for t in tws)


@pytest.mark.parametrize("kind,answer", [("benign", "NEGATIVE"), ("different", "OTHER_THREAT")])
def test_only_imagery_that_can_identify_reveals_what_is_really_there(kind, answer):
    scn = load_scenario(overrides=NO_RISK | {"cloud_forecast": {"1": {"A": 0.0, "B": 0.0, "C": 0.0, "D": 0.0}}})
    truth = {"twists": {"PIR-3": kind}, "drawn_pirs": []}
    # 1. radar looks: something is there, exactly as it would be if the question were right
    blind = Engine(scn, 1, initial_state=truth)
    play(blind, [{"option_id": "W104", "pir": "PIR-3"}, {"option_id": "MQ4C-1@D", "pir": "PIR-3"}])
    same = Engine(scn, 1, initial_state={"twists": {}, "drawn_pirs": []})
    play(same, [{"option_id": "W104", "pir": "PIR-3"}, {"option_id": "MQ4C-1@D", "pir": "PIR-3"}])
    assert blind.blue_evidence("PIR-3") == same.blue_evidence("PIR-3")           # indistinguishable on screen
    es = blind.evidence_state("PIR-3")
    assert es["supported"] == ["CONSISTENT"] and es["identifying"] is None
    codes = lambda e, a: {c["code"] for c in e.product_concerns(
        {"pir": "PIR-3", "decision": "QUALIFY", "confidence": "medium", "channel": "PRIMARY",
         "cited_evidence": [x["id"] for x in e.blue_evidence("PIR-3")], "gaps": "radar only", "assessment": a})}
    assert "OVER_READ" in codes(blind, "CONFIRMED") and not codes(blind, "CONSISTENT") & {"OVER_READ", "MISREAD"}
    blind.record_product("trainee", "PIR-3", "QUALIFY", "combatants, I assume", confidence="medium", channel="PRIMARY",
                         cited_evidence=["E-T1-1"], gaps="radar only", assessment="CONFIRMED")
    blind.end_turn()
    sc = score_pir("PIR-3", blind)
    assert not sc["defensible"] and "no source could identify" in sc["reasons"][0]   # over-reading radar is penalised
    # 2. a sharp optical look shows what it really is
    seen = Engine(scn, 1, initial_state=truth)
    play(seen, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}, {"option_id": "W104", "pir": "PIR-3"}])
    eo = next(x for x in seen.blue_evidence("PIR-3") if x["sensor"] == "EO")
    assert eo["identifies"] and eo["finding"] == seen.cards("PIR-3")["EO"]["finding"]
    assert "reading" not in eo and "label" not in eo and "truth" not in json.dumps(seen.blue_evidence("PIR-3"))
    es = seen.evidence_state("PIR-3")
    assert es["supported"] == [answer] and es["state"] == "STRONG"               # sources agree something is there
    assert "MISREAD" in codes(seen, "CONFIRMED") and not codes(seen, answer) & {"MISREAD", "OVER_READ"}
    fact = next(c["fact"] for c in seen.product_concerns(
        {"pir": "PIR-3", "decision": "DISSEMINATE", "confidence": "high", "channel": "PRIMARY",
         "cited_evidence": [eo["id"]], "assessment": "CONFIRMED"}) if c["code"] == "MISREAD")
    assert eo["id"] in fact and answer not in fact and "threat" not in fact       # points at the source, not the answer
    wrong = Engine(scn, 1, initial_state=truth)
    play(wrong, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])
    wrong.record_product("trainee", "PIR-3", "DISSEMINATE", "it is what J2 expected", confidence="high",
                         channel="PRIMARY", cited_evidence=["E-T1-1"], assessment="CONFIRMED")
    wrong.end_turn()
    seen.record_product("trainee", "PIR-3", "DISSEMINATE", "the imagery shows something else", confidence="high",
                        channel="PRIMARY", cited_evidence=[eo["id"]], assessment=answer)
    seen.end_turn()
    assert not score_pir("PIR-3", wrong)["defensible"] and score_pir("PIR-3", seen)["defensible"]
    g_right = next(p for p in build_aar(seen)["pirs"] if p["pir"] == "PIR-3")["ground_truth"]
    g_wrong = next(p for p in build_aar(wrong)["pirs"] if p["pir"] == "PIR-3")["ground_truth"]
    g_blind = next(p for p in build_aar(blind)["pirs"] if p["pir"] == "PIR-3")["ground_truth"]
    assert g_right["surprise"] and g_right["identified"] and g_right["correct"] and g_right["kind"] == kind
    assert g_wrong["identified"] and not g_wrong["correct"] and "not true" in g_wrong["verdict"]
    assert not g_blind["identified"] and not g_blind["correct"]
    # 3. the map marks the object only once an identifying image has been delivered
    from watchfloor import mapdata
    feat = lambda e: next(f for s in mapdata.replay_payload(e, [1])["turns"][0]["sectors"] for f in s["features"]
                          if f["pir"] == "PIR-3")
    assert feat(blind)["state"] == "suspected" and "reveal" not in feat(blind)
    assert feat(seen)["reveal"]["state"] == {"benign": "benign", "different": "other"}[kind]
    assert feat(seen)["reveal"]["label"] == seen.s["twists"]["PIR-3"]["label"]


def test_deception_can_still_hide_the_truth_from_an_optical_look():
    scn = load_scenario(overrides=NO_RISK | {"cloud_forecast": {"1": {"A": 0.0, "B": 0.0, "C": 0.0, "D": 0.0}}})
    e = Engine(scn, 1, initial_state={"twists": {"PIR-1": "different"}, "drawn_pirs": []})
    planning(e)
    e.approve_plan("trainee", "own", "national optical on the port", [{"option_id": "W101", "pir": "PIR-1"}])
    obs = next(o for o in e.red_snapshot()["observations"] if o["kind"] == "own_sector" and o["sector"] == "C")
    e.red_move([{"type": "DECEPTION", "target": "C", "provenance": obs["obs_id"]}])
    e.adjudicate()
    ev = e.blue_evidence("PIR-1")[0]
    assert not ev["identifies"] and "netting" in ev["finding"]
    assert e.evidence_state("PIR-1")["supported"] == ["NEGATIVE"] and e.evidence_state("PIR-1")["identifying"] is None


def test_the_truth_never_reaches_blue_or_red_during_play():
    scn = load_scenario()
    seed = next(s for s in range(60) if "PIR-3" in Engine(scn, s).s["twists"])
    e = Engine(scn, seed)
    truth = e.truth("PIR-3")
    planning(e)
    tb = BlueTools(e, "challenge_plan", subject=[])
    blob = json.dumps([tb.call("get_situation", {}), tb.call("list_options", {"pir": "PIR-3"}),
                       tb.call("get_evidence", {"pir": "PIR-3"}), tb.call("get_assets", {}), tb.call("coverage_check", {}),
                       e.red_snapshot()])
    for leak in (truth["text"], truth["label"], "twist", "benign", "OTHER_THREAT", "drawn_pirs", "truth"):
        assert leak not in blob, leak
    later = [p for p in e.s["drawn_pirs"] if p["issued"] > 1]
    assert later and not any(p["question"] in blob or p["id"] in blob for p in later)   # nor what is still to come
    assert set(ASSESSMENTS) == {"CONFIRMED", "CONSISTENT", "NEGATIVE", "OTHER_THREAT"}


def test_outbrief_reveals_ground_truth_and_scores_on_evidence_not_luck():
    scn = load_scenario()
    seen = collections.Counter()
    for seed in range(12):
        s = Session(scn, seed, red_policy="rules")
        while s.engine.phase != "COMPLETE":
            autoplay_turn(s)
        a = final_assessment(s.engine)
        su = a["surprises"]
        assert su["total"] == len(s.engine.s["twists"]) >= 1 and su["reported_correctly"] <= su["total"]
        assert {g["pir"] for g in a["ground_truth"] if g["surprise"]} == set(s.engine.s["twists"])
        assert "not what the question assumed" in a["headline"]
        for g in a["ground_truth"]:
            assert g["truth"] and g["verdict"]
        seen["found"] += su["identified"]; seen["total"] += su["total"]
        # a report is never marked down for a truth the delivered evidence could not show
        for p in build_aar(s.engine)["pirs"]:
            sc = p["score"]
            if sc and sc["assessment"] and sc["assessment"] in sc["supported_assessments"]:
                assert not any("assessed '" in r for r in sc["reasons"])
        assert s.log.verify_chain()
    assert 0 < seen["found"] <= seen["total"]


def test_same_seed_still_reproduces_the_whole_exercise():
    def run(seed):
        s = Session(load_scenario(), seed, red_policy="rules")
        while s.engine.phase != "COMPLETE":
            autoplay_turn(s)
        return s.log.fingerprint(DETERMINISTIC_KINDS), final_assessment(s.engine)["score"]
    assert run(21) == run(21) and run(21) != run(22)


def test_no_scheduled_message_contradicts_the_channel_status():
    """Red can keep a channel down past a scheduled outage; the next turn's message must not say it is back."""
    scn = load_scenario(overrides=FIXED)
    e = Engine(scn, 1)
    for _ in range(2):
        play(e, []); close(e)
    planning(e)                                                       # turn 3: the scheduled cable cut
    assert not e.channel_up("PRIMARY")
    e.approve_plan("trainee", "reject", "watching the network")
    obs = next(o["obs_id"] for o in e.red_snapshot()["observations"] if o.get("channel") == "PRIMARY")
    e.red_move([{"type": "COMMS_DISRUPTION", "target": "PRIMARY", "provenance": obs}])
    e.adjudicate(); close(e)
    info = e.begin_turn()                                             # turn 4: Red has kept it down
    assert not e.channel_up("PRIMARY")
    said = " ".join(i["text"] for i in info["injects"]).lower()
    for claim in ("re-homed", "restored", "back up", "is up again"):
        assert claim not in said, claim
    for i in scn["injects"]:                                          # and none asserts a restoration at all
        if not i.get("effects"):
            assert "re-homed" not in i["text"] and "restored" not in i["text"].lower(), i["id"]
