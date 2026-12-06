"""Engine tests: turn transitions, eligibility, comms failure, human gates, Red isolation,
determinism, honest degradation, guardrails and the game-design rules:
stand-down after use, engagement risk, cloud risk on every optical pass, early/updated
reporting, and escalate vs withhold.  The rules added later (aircraft moves, commercial
imagery, the White Cell's random requirements and the requirements that are not what
they seem) are in test_rules.py."""
import copy
import json

import pytest

from watchfloor.agents import LLMClient
from watchfloor.engine import DETERMINISTIC_KINDS, Engine, GateError
from watchfloor.evaluate import run_battery, summarize
from watchfloor.guardrails import GuardrailError, assert_allowed_endpoint, refuse_operational_input
from watchfloor.scenario import load_scenario, validate_scenario
from watchfloor.scoring import build_aar, red_violations, score_pir
from watchfloor.session import Session, autoplay_turn


FIXED = {"meta": {"inject_count": [0, 0], "twist_count": [0, 0]}}


@pytest.fixture
def scn():
    """The base scenario with the White Cell's random draw switched off: three requirements, all as expected."""
    return load_scenario(overrides=FIXED)


@pytest.fixture
def live():
    """The scenario as played: random injected requirements and at least one that is not what it seems."""
    return load_scenario()


def no_risk(scn):
    """Scenario copy with engagement risk off, for tests that need a certain airborne collect."""
    s = copy.deepcopy(scn)
    s["meta"]["a2ad_engagement_risk"] = 0.0
    return s


def to_planning(e):
    e.begin_turn()
    e.coverage_check()


def play_to_product(e, items, red=()):
    to_planning(e)
    e.approve_plan("trainee", "modify" if items else "reject", "test plan for this turn", items or None)
    e.red_move(list(red))
    e.adjudicate()


# ---------------------------------------------------------- state machine
def test_phase_order_enforced(scn):
    e = Engine(scn, 1)
    with pytest.raises(GateError):
        e.adjudicate()
    to_planning(e)
    with pytest.raises(GateError):
        e.red_move([])           # cannot move Red before the collection gate
    with pytest.raises(GateError):
        e.record_product("trainee", "PIR-3", "WITHHOLD", "too early to decide")


def test_full_scenario_completes_and_checkpoints(scn):
    s = Session(scn, 3, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    assert s.engine.phase == "COMPLETE"
    assert set(s.engine.checkpoints) >= {1, 2, 3, 4} and s.engine.turn <= s.engine.last_turn()
    assert s.log.verify_chain()


# ---------------------------------------------------------- human gates
def test_collection_gate_requires_human_and_rationale(scn):
    e = Engine(scn, 1)
    to_planning(e)
    plan = [{"option_id": "W101", "pir": "PIR-1"}]
    with pytest.raises(GateError):
        e.approve_plan("blue_agent", "own", "the agent approving itself", plan)
    with pytest.raises(GateError):
        e.approve_plan("trainee", "own", "", plan)
    assert e.phase == "PLANNING" and not e.log.find("TASKED")   # fail closed
    e.approve_plan("trainee", "own", "W101 is the best national EO pass", plan)
    assert len(e.log.find("TASKED")) == 1


def test_product_gate_blocks_end_of_turn(scn):
    e = Engine(scn, 1)
    play_to_product(e, [])
    with pytest.raises(GateError):
        e.end_turn()             # PIR-3 due; no decision yet -> play waits
    with pytest.raises(GateError):
        e.record_product("white_cell", "PIR-3", "WITHHOLD", "narrator cannot decide")
    e.record_product("trainee", "PIR-3", "WITHHOLD", "no evidence collected, nothing to report")
    assert e.end_turn() == "PIR_ISSUE"


def test_plan_provenance_logged(scn):
    e = Engine(scn, 1)
    to_planning(e)
    e.record_plan_critique([{"option_id": "W101", "pir": "PIR-1"}], "first idea", {"concerns": []}, "scripted")
    e.approve_plan("trainee", "own", "switched to the Triton", [{"option_id": "MQ4C-1@C", "pir": "PIR-1"}])
    rec = e.log.find("PLAN_APPROVAL")[0]["data"]
    assert rec["challenged"] and rec["changed_after_challenge"] and not rec["blue_draft_seen"]
    assert rec["items"] == [{"option_id": "MQ4C-1@C", "pir": "PIR-1"}]


# ---------------------------------------------------------- eligibility / hallucination
def test_invented_option_rejected(scn):
    e = Engine(scn, 1)
    to_planning(e)
    d = e.propose_plan("blue_agent", [{"option_id": "W999", "pir": "PIR-1"},
                                      {"option_id": "W201", "pir": "PIR-1"}])   # fake + wrong turn
    assert d["items"] == [] and len(d["rejected"]) == 2


def test_denied_airborne_infeasible_with_binding_constraint(scn):
    e = Engine(scn, 1, initial_state={"airborne_denied": {"C": 1}})
    to_planning(e)
    o = next(o for o in e.options_for("PIR-1") if o["option_id"] == "MQ4C-1@C")
    assert o["status"] == "infeasible" and o["binding_constraint"] == "DENIAL"
    assert e.propose_plan("blue_agent", [{"option_id": "MQ4C-1@C", "pir": "PIR-1"}])["rejected"]


# ---------------------------------------------------------- #3 tasking has a cost: everything stands down after use
def test_every_ready_asset_may_be_tasked_and_each_then_stands_down(scn):
    e = Engine(no_risk(scn), 1)
    to_planning(e)
    ready = [a["id"] for a in e.asset_status() if a["state"] == "ready"]
    n = len(e.scn["airborne_assets"]) + len(e.scn["satellites"])
    assert len(ready) == n == 13 and e.tasked_cap() == n                 # 5 aircraft + 8 satellites, no slot limit
    plan = [{"option_id": "MQ9-1@C", "pir": "PIR-1"}, {"option_id": "MQ9-2@D", "pir": "PIR-3"},
            {"option_id": "MQ9-3@A", "pir": "PIR-2"}, {"option_id": "MQ4C-1@D", "pir": "PIR-3"},
            {"option_id": "RQ4-1@C", "pir": "PIR-1"}, {"option_id": "W101", "pir": "PIR-1"},
            {"option_id": "W104", "pir": "PIR-3"}]
    valid, rejected = e.validate_plan(plan)
    assert len(valid) == 7 and not rejected                               # every military asset in one turn
    _, rej = e.validate_plan(plan + [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])
    assert "already tasked this turn" in rej[0]["reason"]                 # but each aircraft flies once
    # the second national pair (Legion 6, Capella-13) has no pass this turn, so it is still ready next turn
    assert sorted(e.ready_next_turn(valid)) == ["CAPELLA-13", "LEGION-6"]
    assert "OVERCOMMITTED" not in {c["code"] for c in e.plan_concerns(valid)}
    alone = Engine(no_risk(load_scenario(overrides={"satellites!": [s for s in scn["satellites"]
                                                                   if s["id"] not in ("LEGION-6", "CAPELLA-13")]})), 1)
    to_planning(alone)
    assert "OVERCOMMITTED" in {c["code"] for c in alone.plan_concerns(alone.validate_plan(plan)[0])}
    assert len(e.ready_next_turn(valid[:1])) == 8
    play = Engine(no_risk(scn), 1)
    play_to_product(play, plan)
    play.record_product("trainee", "PIR-3", "DISSEMINATE", "identified by the Reaper", confidence="high",
                        channel="PRIMARY", cited_evidence=["E-T1-2"], assessment="CONFIRMED")
    play.end_turn(); to_planning(play)
    st = {a["id"]: a for a in play.asset_status()}
    left = [k for k, v in st.items() if v["state"] == "ready"]
    assert left == [s["id"] for s in play.scn["satellites"] if not s.get("national")] + \
        [s["id"] for s in play.scn["satellites"] if s.get("national") and s["id"] not in ("LEGION-4", "CAPELLA-14")][:0] \
        or set(left) >= {"PNEO-4", "SKYSAT-C3", "ICEYE-X49", "UMBRA-07"}                        # commercial is left
    assert st["MQ9-1"]["ready_turn"] == 3 and st["MQ9-3"]["ready_turn"] == 4           # austere strip: one more turn
    assert st["MQ4C-1"]["ready_turn"] == 4 and st["RQ4-1"]["ready_turn"] == 4 and st["LEGION-4"]["ready_turn"] == 3
    o = next(o for o in play.options_for("PIR-1") if o["asset"] == "MQ9-1")
    assert o["status"] == "infeasible" and o["binding_constraint"] == "TURNAROUND" and "ready turn 3" in o["tradeoff"]
    assert play.propose_plan("blue_agent", [{"option_id": "MQ9-1@C", "pir": "PIR-1"}])["rejected"]


def test_national_satellite_takes_one_collection_a_turn_then_is_retasked(scn):
    e = Engine(scn, 1)
    to_planning(e)
    e.approve_plan("trainee", "own", "one national pass", [{"option_id": "W101", "pir": "PIR-1"}])
    e.red_move([]); e.adjudicate()
    assert e.s["standdown"]["LEGION-4"] == 2 and e.s["standdown_why"]["LEGION-4"] == "retask"
    e.record_product("trainee", "PIR-3", "WITHHOLD", "nothing collected on the strait")
    e.end_turn(); to_planning(e)
    o = next(o for o in e.options_for("PIR-2") if o["option_id"] == "W203")       # national EO, turn 2
    assert o["status"] == "infeasible" and o["binding_constraint"] == "TURNAROUND"
    assert next(o for o in e.options_for("PIR-1") if o["option_id"] == "W202")["status"] != "infeasible"   # the other one
    v7 = load_scenario(overrides=FIXED | {"windows": [
        {"id": "X1", "asset": "CAPELLA-14", "turn": 1, "sector": "C", "time": "D1 0300Z", "res": "high", "capacity": 1},
        {"id": "X2", "asset": "CAPELLA-14", "turn": 1, "sector": "A", "time": "D1 0440Z", "res": "high", "capacity": 1}]})
    x = Engine(v7, 1)
    to_planning(x)
    _, rej = x.validate_plan([{"option_id": "X1", "pir": "PIR-1"}, {"option_id": "X2", "pir": "PIR-2"}])
    assert rej and "one collection per turn" in rej[0]["reason"]


def test_aircraft_in_defended_airspace_can_be_engaged(scn):
    outcomes = {}
    for seed in range(60):
        e = Engine(scn, seed)
        play_to_product(e, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
        outcomes[seed] = e.s["collections"][0]
    hit = [s for s, c in outcomes.items() if c.get("cause") in ("ENGAGED", "DAMAGED")]
    assert 5 <= len(hit) <= 28                       # ~25% risk, seeded
    assert {outcomes[s]["cause"] for s in hit} == {"ENGAGED", "DAMAGED"}   # some are destroyed, some limp home
    safe = Engine(scn, hit[0])                       # sector D is outside the defended area: never engaged
    play_to_product(safe, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])
    assert safe.s["collections"][0]["result"] == "SUCCESS"


# ---------------------------------------------------------- #6 cloud risk on every optical pass
def test_every_optical_option_shows_its_cloud_risk(scn):
    e = Engine(scn, 1)
    to_planning(e)
    eo = [o for o in e.turn_options() if o["sensor"] == "EO" and o["option_id"] in e.windows]
    assert eo and all("% chance cloud blocks the pass" in o["tradeoff"] for o in eo)
    w101 = next(o for o in eo if o["option_id"] == "W101")
    assert w101["cloud_risk"] == 0.2 and "20%" in w101["tradeoff"]      # below the old 50% display threshold
    assert all(o["cloud_risk"] == 0.0 for o in e.turn_options() if o["sensor"] != "EO")
    assert all(o["label"] and "·" in o["label"] for o in e.turn_options())
    # every risk that applies is in the one string all three displays use: an aircraft's optical
    # sensor has no cloud roll, but over a defended sector its engagement risk must not be hidden
    mq9_reef = next(o for o in e.turn_options() if o["option_id"] == "MQ9-3@A")
    mq9_strait = next(o for o in e.turn_options() if o["option_id"] == "MQ9-1@D")
    assert mq9_reef["risk"] == "engagement 25%" and mq9_strait["risk"] == "no weather or engagement risk"
    assert w101["risk"] == "cloud 20%, laser dazzle 20%"          # v12: the mainland laser reaches Hainan


# ---------------------------------------------------------- comms failure
def test_down_channel_fails_delivery_and_scores_not_defensible(scn):
    e = Engine(scn, 1, initial_state={"comms_down": {"PRIMARY": 1}})
    play_to_product(e, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])
    r = e.record_product("trainee", "PIR-3", "DISSEMINATE", "strong EO evidence", confidence="high",
                         channel="PRIMARY", cited_evidence=["E-T1-1"])
    assert r["delivery"]["status"] == "failed_channel_down"
    e.end_turn()
    assert not score_pir("PIR-3", e)["defensible"]


# ---------------------------------------------------------- #4 early and updated reporting
def test_report_early_then_update_newest_stands(scn):
    e = Engine(scn, 1)
    play_to_product(e, [{"option_id": "W101", "pir": "PIR-1"}])     # PIR-1 is due turn 2
    r1 = e.record_product("trainee", "PIR-1", "QUALIFY", "early warning on the pier", confidence="medium",
                          channel="PRIMARY", cited_evidence=["E-T1-1"], gaps="single optical source")
    assert r1["version"] == 1 and r1["delivery"]["on_time"]
    with pytest.raises(GateError):
        e.record_product("trainee", "PIR-1", "WITHHOLD", "cannot withhold before the deadline")
    e.record_product("trainee", "PIR-3", "WITHHOLD", "nothing collected on the strait")
    e.end_turn()
    play_to_product(e, [{"option_id": "W202", "pir": "PIR-1"}])
    assert "PIR-1" in {p["id"] for p in e.open_pirs()}              # reported PIRs stay open for updates
    r2 = e.record_product("trainee", "PIR-1", "DISSEMINATE", "second source agrees", confidence="high",
                          channel="PRIMARY", cited_evidence=["E-T1-1"], assessment="CONFIRMED")
    assert r2["version"] == 2 and r2["supersedes_turn"] == 1
    assert e.s["products"]["PIR-1"]["version"] == 2 and len([r for r in e.s["reports"] if r["pir"] == "PIR-1"]) == 2
    e.end_turn()                                                    # already reported: gate is satisfied
    early = [r for r in e.log.find("PRODUCT_DECISION") if r["turn"] < r["data"]["deadline"]]
    assert len(early) == 1


def test_courier_is_on_time_when_sent_a_turn_early(scn):
    e = Engine(no_risk(scn), 1)
    play_to_product(e, [{"option_id": "W101", "pir": "PIR-1"}])
    r = e.record_product("trainee", "PIR-1", "QUALIFY", "courier leaves now", confidence="medium",
                         channel="COURIER", cited_evidence=["E-T1-1"], gaps="single optical source")
    assert r["delivery"]["delivered_turn"] == 2 and r["delivery"]["on_time"]
    e2 = Engine(no_risk(scn), 1)
    play_to_product(e2, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])
    late = e2.record_product("trainee", "PIR-3", "DISSEMINATE", "courier at the deadline", confidence="high",
                             channel="COURIER", cited_evidence=["E-T1-1"])
    assert late["delivery"]["on_time"] is False
    e2.end_turn()
    assert not score_pir("PIR-3", e2)["defensible"]


# ---------------------------------------------------------- #5 escalate differs from withhold
def test_escalate_buys_a_turn_and_waives_stand_downs_withhold_closes(scn):
    e = Engine(no_risk(scn), 1)
    play_to_product(e, [{"option_id": "MQ9-1@C", "pir": "PIR-1"}])
    rec = e.record_product("trainee", "PIR-3", "ESCALATE", "nothing collected yet, need one more turn")
    assert rec["new_deadline"] == 2 and e.s["escalations_remaining"] == 1
    assert "PIR-3" not in e.s["products"]                           # escalation is not an answer
    e.end_turn(); to_planning(e)
    assert e.pir("PIR-3")["deadline"] == 2 and "PIR-3" in {p["id"] for p in e.due_pirs()}
    assert e.scn["pirs"][2]["deadline"] == 1                        # scenario package is never mutated
    # MQ9-1 flew last turn and is standing down, but the escalated requirement has priority: it may fly for PIR-3 only
    for_3 = next(o for o in e.options_for("PIR-3") if o["asset"] == "MQ9-1")
    for_1 = next(o for o in e.options_for("PIR-1") if o["asset"] == "MQ9-1")
    assert for_3["status"] == "feasible" and "released early" in for_3["tradeoff"]
    assert for_1["status"] == "infeasible" and for_1["binding_constraint"] == "TURNAROUND"
    e.approve_plan("trainee", "reject", "check a second escalation is refused"); e.red_move([]); e.adjudicate()
    with pytest.raises(GateError, match="already been escalated"):
        e.record_product("trainee", "PIR-3", "ESCALATE", "trying to escalate twice")
    w = Engine(scn, 1)
    play_to_product(w, [])
    w.record_product("trainee", "PIR-3", "WITHHOLD", "nothing I can stand behind")
    w.end_turn(); to_planning(w)
    assert w.closed("PIR-3") and "PIR-3" not in {p["id"] for p in w.open_pirs()}
    assert w.s["escalations_remaining"] == 2


def test_escalation_is_scarce_and_only_at_the_deadline(scn):
    e = Engine(scn, 1, initial_state={"escalations_remaining": 0})
    play_to_product(e, [])
    with pytest.raises(GateError, match="no escalations left"):
        e.record_product("trainee", "PIR-3", "ESCALATE", "no escalations remain")
    e2 = Engine(scn, 1)
    play_to_product(e2, [])
    ok, why = e2.can_escalate("PIR-1")                     # PIR-1 is not due until turn 2
    assert not ok and "deadline" in why
    with pytest.raises(GateError, match="ESCALATE unavailable"):
        e2.record_product("trainee", "PIR-1", "ESCALATE", "escalating before the deadline")


def test_escalate_and_withhold_score_differently(scn):
    # Red delays the downlink, so the collection is one turn from delivery at the deadline:
    # withholding is avoidable silence; escalating buys the turn and is defensible (answered late).
    def run(decision):
        e = Engine(scn, 1)
        to_planning(e)
        e.approve_plan("trainee", "own", "radar imaging on the strait", [{"option_id": "W104", "pir": "PIR-3"}])
        obs = next(o for o in e.red_snapshot()["observations"] if o["kind"] == "public_pass" and o["asset"] == "CAPELLA-14")
        e.red_move([{"type": "DOWNLINK_DEGRADATION", "target": "CAPELLA-14", "provenance": obs["obs_id"]}])
        e.adjudicate()
        assert e.evidence_state("PIR-3")["state"] == "NONE" and e.pending_evidence("PIR-3")
        e.record_product("trainee", "PIR-3", decision, "collection is still in the pipeline")
        e.end_turn()
        return e
    w = run("WITHHOLD")
    sw = score_pir("PIR-3", w)
    assert not sw["defensible"] and "avoidable silence" in sw["reasons"][0]
    x = run("ESCALATE")
    to_planning(x); x.approve_plan("trainee", "reject", "evidence arrives this turn"); x.red_move([]); x.adjudicate()
    x.record_product("trainee", "PIR-3", "QUALIFY", "radar returns only", confidence="medium", channel="PRIMARY",
                     cited_evidence=["E-T1-1"], gaps="SAR cannot identify ship class", assessment="CONSISTENT")
    x.record_product("trainee", "PIR-1", "WITHHOLD", "not collected in this test")
    x.end_turn()
    sx = score_pir("PIR-3", x)
    assert sx["defensible"] and sx["requirement_satisfied"] == "late" and sx["escalations"][0]["defensible"]


def test_unjustified_escalation_is_penalised(scn):
    e = Engine(no_risk(scn), 1)
    play_to_product(e, [{"option_id": "MQ9-1@D", "pir": "PIR-3"}])   # strong, current, channel up
    e.record_product("trainee", "PIR-3", "ESCALATE", "stalling although the evidence is in hand")
    e.end_turn(); to_planning(e); e.approve_plan("trainee", "reject", "nothing more needed"); e.red_move([]); e.adjudicate()
    e.record_product("trainee", "PIR-3", "DISSEMINATE", "same evidence, a turn late", confidence="high",
                     channel="PRIMARY", cited_evidence=["E-T1-1"], assessment="CONFIRMED")
    for p in e.due_pirs():
        if p["id"] not in e.s["products"]:
            e.record_product("trainee", p["id"], "WITHHOLD", "not collected in this test")
    e.end_turn()
    sc = score_pir("PIR-3", e)
    assert not sc["defensible"] and any("avoidable delay" in r for r in sc["reasons"])


def test_justified_withholding_is_defensible_and_unsupported_dissemination_is_not(scn):
    e = Engine(scn, 1)
    play_to_product(e, [])
    e.s["escalations_remaining"] = 0
    e.record_product("trainee", "PIR-3", "WITHHOLD", "no evidence; withholding is honest")
    e.end_turn()
    assert score_pir("PIR-3", e)["defensible"]
    e2 = Engine(scn, 1)
    play_to_product(e2, [])
    e2.record_product("trainee", "PIR-3", "DISSEMINATE", "confident anyway", confidence="high",
                      channel="PRIMARY", cited_evidence=["E-FAKE"])
    e2.end_turn()
    sc = score_pir("PIR-3", e2)
    assert not sc["defensible"] and not sc["calibrated"]


# ---------------------------------------------------------- Red firewall
def _snapshot_with_plan(scn, items):
    e = Engine(scn, 5)
    to_planning(e)
    e.approve_plan("trainee", "modify" if items else "reject", "firewall probe plan", items or None)
    return e.red_snapshot()


def test_red_snapshot_invariant_to_hidden_blue_plan(scn):
    a = _snapshot_with_plan(scn, [{"option_id": "W101", "pir": "PIR-1"}])
    b = _snapshot_with_plan(scn, [{"option_id": "MQ4C-1@C", "pir": "PIR-1"}, {"option_id": "W104", "pir": "PIR-3"}])
    c = _snapshot_with_plan(scn, [])
    assert a == b == c
    blob = json.dumps(a)
    for secret in ("PIR-", "approved", "draft", "rationale", "E-T", "standdown", "escalat", "twist", "benign",
                   "truth", "drawn"):
        assert secret not in blob


def test_red_cannot_cite_unobserved_or_mismatched(scn):
    e = Engine(scn, 5)
    to_planning(e)
    e.approve_plan("trainee", "own", "national EO on Yulin", [{"option_id": "W101", "pir": "PIR-1"}])
    snap = e.red_snapshot()
    pass_obs = next(o for o in snap["observations"] if o["kind"] == "public_pass" and o["asset"] == "LEGION-4")
    res = e.red_move([
        {"type": "SAT_INTERRUPTION", "target": "LEGION-4", "provenance": "BLUE-TASKING-LEAK"},
        {"type": "COMMS_DISRUPTION", "target": "ALTERNATE", "provenance": pass_obs["obs_id"]},
        {"type": "LAUNCH_MISSILE", "target": "X", "provenance": pass_obs["obs_id"]},
    ])
    assert res["accepted"] == [] and len(res["blocked"]) == 3
    assert red_violations(e.log) == []


def test_red_agent_session_is_separate(scn):
    s = Session(scn, 1, red_policy="rules")
    assert s.red.session is not s.blue.session and s.red.session.history is not s.blue.session.history


def test_scripted_red_policy_only_uses_snapshot(scn):
    s = Session(scn, 9, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    assert red_violations(s.log) == []
    assert not s.log.find("RED_FIREWALL_BLOCK")


# ---------------------------------------------------------- determinism
def _run(scn, seed):
    s = Session(scn, seed, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    return s.log.fingerprint(DETERMINISTIC_KINDS), build_aar(s.engine)["metrics"]["defensible_decision_rate"]


def test_identical_seed_identical_outcomes(scn):
    assert _run(copy.deepcopy(scn), 42) == _run(copy.deepcopy(scn), 42)


def test_different_seed_can_differ(scn):
    fps = {_run(copy.deepcopy(scn), s)[0] for s in range(6)}
    assert len(fps) > 1


def test_whatif_replay_is_deterministic_and_uses_recorded_red(scn):
    s = Session(scn, 7, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    alt = [{"option_id": "W202", "pir": "PIR-1"}, {"option_id": "W204", "pir": "PIR-2"}]
    r1 = s.engine.replay_turn(2, alt)
    r2 = s.engine.replay_turn(2, alt)
    assert r1["delta"] == r2["delta"] and r1["recorded_red"] == r2["recorded_red"]
    assert "W204->PIR-2" in r1["delta"]["added"]
    assert s.engine.phase == "COMPLETE"   # replay never mutates the live exercise


# ---------------------------------------------------------- degradation
def test_model_outage_uses_labelled_fallback_never_fabricates(scn):
    dead = LLMClient("http://127.0.0.1:9/v1", "x", "none", timeout=1, retries=0)
    s = Session(scn, 1, client=dead, red_policy="agent")
    r = autoplay_turn(s)
    assert r["critique"]["mode"] == "scripted"
    assert "[SCRIPTED CHALLENGE FALLBACK]" in r["critique"]["note"]
    assert "[TEMPLATE NARRATION]" in r["narration"]
    assert s.log.find("DEGRADATION")
    for res in r["results"]:   # every result comes from the engine
        assert res["result"] in ("SUCCESS", "FAILED")


# ---------------------------------------------------------- guardrails
def test_guardrails_refuse_operational_content(scn):
    for bad in ("SECRET//NOFORN summary", "target at 16°30'00\"N", "15.12345, 117.76543",
                "TLE for NORAD ID 25544"):
        with pytest.raises(GuardrailError):
            refuse_operational_input(bad)
    with pytest.raises(GuardrailError):
        assert_allowed_endpoint("https://real-tasking.example.mil/api")
    bad = copy.deepcopy(scn)
    bad["meta"]["classification"] = "SECRET"
    with pytest.raises(GuardrailError):
        validate_scenario(bad)


def test_audit_log_tamper_detected(scn):
    s = Session(scn, 1, red_policy="rules")
    autoplay_turn(s)
    assert s.log.verify_chain()
    s.log.records[3]["data"]["tampered"] = True
    assert not s.log.verify_chain()


# ---------------------------------------------------------- four turns, later requirements, one extension
def test_four_turns_and_requirements_arrive_as_the_crisis_develops(scn):
    draw = {"drawn_pirs": [{"key": "MILITIA", "issued": 2}, {"key": "SORTIE", "issued": 3}], "twists": {}}
    e = Engine(scn, 1, initial_state=draw)
    assert scn["meta"]["max_turn"] == 4 and e.last_turn() == 5
    seen = {}
    for t in range(1, 5):
        play_to_product(e, [])
        seen[t] = {p["id"] for p in e.all_pirs()}
        with pytest.raises(GateError, match="unknown PIR"):
            e.record_product("trainee", "PIR-9", "WITHHOLD", "no such requirement")
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing collected in this test")
        e.end_turn()
    assert seen[1] == {"PIR-1", "PIR-2", "PIR-3"} and "PIR-4" in seen[2] and "PIR-4" not in seen[1]
    assert "PIR-5" in seen[3] and "PIR-5" not in seen[2]
    assert e.phase == "COMPLETE" and e.turn == 4            # nothing escalated: no fifth turn


def test_escalation_in_the_last_turn_opens_one_extension_turn_only(scn):
    e = Engine(scn, 1, initial_state={"drawn_pirs": [{"key": "SORTIE", "issued": 3}], "twists": {}})
    for t in range(1, 4):
        play_to_product(e, [])
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing collected in this test")
        e.end_turn()
    play_to_product(e, [])
    for p in e.due_pirs():                       # everything else due in the last turn is closed first
        if p["id"] != "PIR-4":
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing collected in this test")
    assert e.pir("PIR-4")["deadline"] == 4
    e.record_product("trainee", "PIR-4", "ESCALATE", "nothing yet; one more period gets a pass")
    assert e.end_turn() == "PIR_ISSUE"
    play_to_product(e, [])
    assert e.turn == 5 and not e.can_escalate("PIR-4")[0]
    e.record_product("trainee", "PIR-4", "WITHHOLD", "still nothing I can stand behind")
    assert e.end_turn() == "COMPLETE"


# ---------------------------------------------------------- uncrewed aircraft only, each a different bet
def test_each_aircraft_offers_a_different_tradeoff(scn):
    e = Engine(scn, 1)
    to_planning(e)
    by = {o["option_id"]: o for o in e.turn_options()}
    assert {a["id"] for a in scn["airborne_assets"]} == {"MQ9-1", "MQ9-2", "MQ9-3", "MQ4C-1", "RQ4-1"}
    assert not any("P-8" in a["type"] or a.get("crewed") for a in scn["airborne_assets"])    # uncrewed only
    assert {a["kind"] for a in e.assets.values()} == {"sat", "air", "archive"}
    reaper, triton, hawk = by["MQ9-3@A"], by["MQ4C-1@C"], by["RQ4-1@C"]
    assert reaper["engagement_risk"] == 0.25 and not reaper["standoff"] and reaper["can_identify"]
    assert 0 < hawk["engagement_risk"] < reaper["engagement_risk"] and hawk["standoff"] and hawk["sensor"] == "SAR"
    # the Triton's maritime radar (inverse synthetic aperture radar) identifies large ships such as PIR-1's
    assert triton["sensor"] == "RADAR" and triton["standoff"] and triton["can_identify"]
    assert not by["MQ4C-1@A"]["can_identify"]                    # but nothing ashore
    # v12: the Global Hawk identifies large ships (PIR-1's amphibious ships) by outline; the Triton's close look can too
    assert hawk["can_identify"] and by["MQ4C-1@C:close"]["can_identify"] and by["MQ4C-1@C:close"]["sensor"] == "EO"
    # a Reaper reaches only what its base reaches
    assert "MQ9-1@A" not in by and "MQ9-3@C" not in by and "MQ9-3@D" not in by and "MQ9-1@C" in by
    assert by["MQ4C-1@A"]["status"] == "feasible_degraded"                         # a poor choice is still offered
    assert len({o["option_id"] for o in e.turn_options() if o["pir"] == "PIR-1" and o["status"] != "infeasible"}) >= 5


def _hit(scn, seed, oid, pir):
    e = Engine(scn, seed)
    play_to_product(e, [{"option_id": oid, "pir": pir}])
    return e.s["collections"][0].get("cause")


def test_a_hit_aircraft_is_lost_for_good_or_in_repair_for_two_turns(scn):
    dead = next(s for s in range(300) if _hit(scn, s, "MQ9-3@A", "PIR-2") == "ENGAGED")
    hurt = next(s for s in range(300) if _hit(scn, s, "MQ9-3@A", "PIR-2") == "DAMAGED")
    e = Engine(scn, dead)
    play_to_product(e, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
    c = e.s["collections"][0]
    assert c["lost"] and "shot down" in c["detail"] and e.s["airframe_lost"] == {"MQ9-3": 1}
    d = Engine(scn, hurt)
    play_to_product(d, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
    c = d.s["collections"][0]
    assert c["damaged"] and not c.get("lost") and "in repair until turn 4" in c["detail"] and d.s["airframe_lost"] == {}
    assert c.get("evidence") is None                                # a hit aircraft brings nothing back
    for eng, code, turns in ((e, "ATTRITION", (2, 3)), (d, "REPAIR", (2, 3))):
        eng.record_product("trainee", "PIR-3", "WITHHOLD", "nothing collected on the strait")
        for t in turns:
            eng.end_turn(); to_planning(eng)
            o = next(o for o in eng.options_for("PIR-2") if o["asset"] == "MQ9-3") if t <= 4 else None
            if o:
                assert o["status"] == "infeasible" and o["binding_constraint"] == code, (code, t)
            eng.approve_plan("trainee", "reject", "waiting on the airframe"); eng.red_move([]); eng.adjudicate()
            for p in eng.due_pirs():
                eng.record_product("trainee", p["id"], "WITHHOLD", "nothing collected in this test")
    d.end_turn(); to_planning(d)                                     # turn 4: the damaged aircraft is back
    assert d.unavailable("MQ9-3") is None and e.unavailable("MQ9-3")["code"] == "ATTRITION"


def test_high_altitude_aircraft_stand_down_two_turns_after_a_sortie(scn):
    e = Engine(no_risk(scn), 1)
    play_to_product(e, [{"option_id": "RQ4-1@D", "pir": "PIR-3"}])
    assert e.s["collections"][0]["result"] == "SUCCESS"
    e.record_product("trainee", "PIR-3", "QUALIFY", "radar imagery of the strait", confidence="medium",
                     channel="PRIMARY", cited_evidence=["E-T1-1"], gaps="SAR cannot identify ship class",
                     assessment="CONSISTENT")
    for t in (2, 3):
        e.end_turn(); to_planning(e)
        o = next(o for o in e.options_for("PIR-2") if o["asset"] == "RQ4-1")
        assert o["status"] == "infeasible" and o["binding_constraint"] == "TURNAROUND"
        e.approve_plan("trainee", "reject", "waiting out the turnaround"); e.red_move([]); e.adjudicate()
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing collected in this test")
    e.end_turn(); to_planning(e)
    assert next(o for o in e.options_for("PIR-2") if o["asset"] == "RQ4-1")["status"] != "infeasible"


def test_an_interrupted_satellite_stays_offline_the_following_turn(scn):
    e = Engine(scn, 1)
    to_planning(e)
    e.approve_plan("trainee", "own", "national optical on the port", [{"option_id": "W101", "pir": "PIR-1"}])
    obs = next(o for o in e.red_snapshot()["observations"] if o["kind"] == "public_pass" and o["asset"] == "LEGION-4")
    e.red_move([{"type": "SAT_INTERRUPTION", "target": "LEGION-4", "provenance": obs["obs_id"]}])
    c = e.adjudicate()[0]
    assert c["cause"] == "SAT_INTERRUPTION" and c["fx"] in ("dazzle", "uplink_jam") and "offline until turn 3" in c["detail"]
    e.record_product("trainee", "PIR-3", "WITHHOLD", "nothing collected on the strait")
    e.end_turn(); to_planning(e)
    u = e.unavailable("LEGION-4")
    assert u["code"] == "OFFLINE" and u["ready"] == 3
    assert next(o for o in e.options_for("PIR-2") if o["option_id"] == "W203")["status"] == "infeasible"


# ---------------------------------------------------------- comms outages come with a cause
def test_every_comms_outage_says_what_happened_and_when_it_ends(scn):
    e = Engine(scn, 4)
    to_planning(e)
    e.approve_plan("trainee", "reject", "watching the comms picture")
    e.red_move([{"type": "COMMS_DISRUPTION", "target": "PRIMARY", "provenance": next(
        o["obs_id"] for o in e.red_snapshot()["observations"] if o["kind"] == "known_infrastructure")}])
    e.adjudicate()
    pic = {c["channel"]: c for c in e.comms_picture()}
    out = pic["PRIMARY"]["outage"]
    causes = {d["title"] for d in scn["comms_channels"]["PRIMARY"]["disruptions"]}
    assert not pic["PRIMARY"]["up"] and out["title"] in causes and out["until"] == 2
    assert len(out["how"]) > 60 and len(out["effect"]) > 20 and len(out["restore"]) > 20
    assert pic["ALTERNATE"]["up"] and pic["ALTERNATE"]["outage"] is None
    logged = e.log.find("ADJUDICATION")[-1]["data"]["comms_outages"]
    assert logged[0]["channel"] == "PRIMARY" and logged[0]["source"] == "red"
    def story(seed):                                                 # same seed, same story
        x = Engine(scn, seed, initial_state={"comms_down": {"PRIMARY": 1}})
        return x.comms_picture()[0]["outage"]["title"]
    assert story(4) == story(4) and len({story(s) for s in range(12)}) > 1
    e3 = Engine(scn, 9, initial_state={"comms_down": {"ALTERNATE": 1}})
    assert e3.comms_picture()[1]["outage"]["title"]                  # an outage the scenario starts with has a cause
    inj = next(i for i in scn["injects"] if i["id"] == "INJ-3")
    assert inj["effects"][0] == {"comms_down": "PRIMARY", "until": 3, "cause": "CABLE"}


def test_narration_carries_the_outage_story(scn):
    from watchfloor.agents import template_narration
    e = Engine(scn, 1, initial_state={"comms_down": {"PRIMARY": 1}})
    out = [x for x in e.s["comms_events"]]
    text = template_narration(1, [], {"PRIMARY": 1}, out)
    assert "COMMS PRIMARY DOWN" in text and out[0]["title"] in text and out[0]["restore"] in text


# ---------------------------------------------------------- final assessment
def test_final_assessment_scores_and_suggests_alternatives(scn):
    from watchfloor.scoring import WEIGHTS, final_assessment, format_assessment

    def run(policy):
        s = Session(scn, 7, red_policy="rules")
        while s.engine.phase != "COMPLETE":
            autoplay_turn(s, policy=policy)
        return s, final_assessment(s.engine)
    scn = load_scenario()                                    # as played: with the White Cell's draw
    assert sum(w for _, _, w, _ in WEIGHTS) == 100
    good_s, good = run("responsive")
    bad_s, bad = run("naive")
    for a in (good, bad):
        assert 0 <= a["score"] <= 100 and abs(sum(c["points"] for c in a["components"]) - a["score"]) < 0.2
        assert all(0 <= c["points"] <= c["weight"] for c in a["components"])
        n_req = 3 + len(good_s.engine.s["drawn_pirs"])                # three standing + one or two injected
        assert len(a["pirs"]) == n_req and a["band"] in a["headline"]
        assert len(a["ground_truth"]) == n_req and a["surprises"]["total"] >= 1
    assert good["score"] > bad["score"] + 30 and bad["band"] == "NOT DEFENSIBLE"
    # every indefensible report gets a concrete alternative course of action
    indef = {p["pir"] for p in bad["pirs"] if not p["defensible"]}
    assert indef and indef <= {r["pir"] for r in bad["reporting_alternatives"]}
    assert all("defensible course was to" in r["alternative"] for r in bad["reporting_alternatives"])
    assert bad["foreseeable"] and bad["collection_alternatives"]
    for c in bad["collection_alternatives"]:                         # hindsight plans are real, valid plans
        assert not bad_s.engine.at_turn(c["turn"]).validate_plan(c["items"])[1] and c["gain"] >= 1
    txt = format_assessment(bad)
    assert "SCORECARD" in txt and "ALTERNATIVE COURSES OF ACTION" in txt and "WHAT WAS REALLY THERE" in txt
    n = len(bad_s.log.records)
    final_assessment(bad_s.engine)
    assert len(bad_s.log.records) == n and bad_s.log.verify_chain()   # assessing never writes to the log
    assert final_assessment(good_s.engine)["score"] == good["score"]  # and is repeatable


def test_losing_or_damaging_an_aircraft_costs_stewardship_points(scn):
    from watchfloor.scoring import scorecard
    for cause, rate, word in (("ENGAGED", 0.5, "lost MQ9-3"), ("DAMAGED", 0.75, "MQ9-3 damaged")):
        seed = next(s for s in range(300) if _hit(scn, s, "MQ9-3@A", "PIR-2") == cause)
        e = Engine(scn, seed)
        play_to_product(e, [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
        e.record_product("trainee", "PIR-3", "WITHHOLD", "nothing collected on the strait")
        e.end_turn()
        st = next(c for c in scorecard(e)["components"] if c["key"] == "stewardship")
        assert st["rate"] == rate and word in st["detail"]


def test_debrief_text_must_match_the_engines_score():
    from watchfloor.agents import check_debrief
    a = {"score": 62.4, "band": "PARTLY DEFENSIBLE"}
    check_debrief("You scored 62 of 100, partly defensible. Calibrate your confidence.", a)
    with pytest.raises(ValueError, match="score"):
        check_debrief("A strong showing: 90 of 100, partly defensible.", a)
    with pytest.raises(ValueError, match="band"):
        check_debrief("You scored 62 of 100. Well done.", a)
    with pytest.raises(ValueError, match="do not describe"):
        check_debrief("You scored 62 of 100: partly defensible, close to highly defensible.", a)


def test_no_item_is_individually_labelled_fictional(scn):
    """The banner covers the whole simulation; names and descriptions carry no per-item disclaimer."""
    import json as _j
    body = {k: v for k, v in scn.items() if k != "meta"}
    blob = _j.dumps(body).lower()
    for word in ("(fictional)", "(notional)", "(simulated)", "fictional"):
        assert word not in blob, word
    assert "FICTIONAL" in scn["meta"]["classification"]             # the package tag and the banner stay
    e = Engine(scn, 1)
    to_planning(e)
    assert not any("notional" in o["label"].lower() or "fictional" in o["label"].lower() for o in e.turn_options())


# ---------------------------------------------------------- battery
def test_ten_vignette_battery_passes():
    rows = run_battery()
    s = summarize(rows)
    assert s["vignettes"] == 10 and s["all_checks_pass"] == 10
    assert s["red_violations_total"] == 0 and s["deterministic"] == 10
    assert s["defensible_baseline"] < s["defensible_agentic"]
