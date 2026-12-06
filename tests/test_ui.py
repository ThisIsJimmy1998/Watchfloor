"""Headless UI test: plays a full exercise through the Streamlit app (no browser, no model)."""
from pathlib import Path

import re
import pytest

pytest.importorskip("streamlit")
from streamlit.testing.v1 import AppTest  # noqa: E402

from watchfloor import session as session_mod  # noqa: E402

APP = str(Path(__file__).resolve().parents[1] / "watchfloor" / "app.py")


def _btn(at, label):
    for b in at.button:
        if b.label.startswith(label):
            return b
    raise AssertionError(f"button {label!r} not found; have {[b.label for b in at.button]}")


def _has(at, label):
    return any(b.label.startswith(label) for b in at.button)


def _no_errors(at):
    assert not at.exception, [x.value for x in at.exception]


def _widget(coll, label):
    return next(w for w in coll if w.label.startswith(label))


def _text(at):
    return " ".join([m.value for m in at.markdown] + [c.value for c in at.caption] + [i.value for i in at.info])


@pytest.fixture
def classic(monkeypatch):
    """The canonical fixed vignette (three set requirements, table weather): the app normally prepares a seeded
    exercise from the pool, so the tests written against known option ids ask for the fixed one."""
    from watchfloor import scenario as scenario_mod
    monkeypatch.setattr(scenario_mod, "prepare_exercise", lambda scn, seed, **kw: scn)


@pytest.fixture
def app(tmp_path, monkeypatch):
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    monkeypatch.delenv("CA_API_KEY", raising=False)
    monkeypatch.delenv("CA_API_KEY_FILE", raising=False)
    at = AppTest.from_file(APP, default_timeout=120).run()
    _no_errors(at)
    _widget(at.text_input, "Your name").input("Savanna")
    _btn(at, "Start new exercise").click().run()
    _no_errors(at)
    # the briefing sits between the rules page and play: no turn has opened yet
    sess = at.session_state["sess"]
    assert sess.engine.turn == 0 and not sess.meta.get("briefed") and _has(at, "Skip briefing")
    assert not any(t.label == "Exercise" for t in at.tabs)
    _btn(at, "Skip briefing").click().run()
    _no_errors(at)
    assert sess.meta["briefed"] and sess.log.find("BRIEFING")[0]["data"]["skipped"] is True
    return at


def _plan(at, turn, pick):
    """Commit own plan -> Blue challenge -> gate. Returns the page text after the challenge."""
    sess = at.session_state["sess"]
    opts = sess.engine.turn_options()
    keys = []
    for o in opts:                       # everything that matches and that the engine will accept together
        if o["status"] != "infeasible" and pick(o):
            cand = [{"option_id": k.split("|")[0], "pir": k.split("|")[1]} for k in keys + [o["key"]]]
            if not sess.engine.validate_plan(cand)[1]:
                keys.append(o["key"])
    at.multiselect(key=f"plan_ms_{turn}").set_value(keys).run()
    at.text_area(key=f"plan_why_{turn}").input("my own first plan")
    _btn(at, "Commit my plan").click().run()
    _no_errors(at)
    seen = _text(at)
    return keys, seen


def test_landing_page_is_the_logo_and_a_start_button_not_the_rules(tmp_path, monkeypatch):
    """The first screen is the logo, a short pitch and Start. The rules live in a reference tab during play."""
    from watchfloor.cli import RULES
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    for k in ("APP_PASSCODE", "CA_API_KEY", "CA_API_KEY_FILE"):
        monkeypatch.delenv(k, raising=False)
    at = AppTest.from_file(APP, default_timeout=120).run()
    _no_errors(at)
    assert not at.code and "PUBLISHED RULES" not in _text(at)            # no wall of rules on arrival
    assert not at.tabs                                                    # and no game tabs yet
    page = _text(at)
    assert "Blue" in page and "Red" in page and "White Cell" in page      # who the three agents are
    assert "Rules & orbits" in page                                       # and where the rules can be found
    assert _has(at, "Start new exercise") and _widget(at.text_input, "Your name")
    # the logo is drawn inline (no request leaves the page); without the artwork the name is shown as text
    logos = [m.value for m in at.markdown if "data:image/svg+xml;base64," in m.value]
    assert logos or any(x.value == "Watchfloor" for x in at.title)
    assert not any("http://" in v or "https://" in v for v in logos)
    _widget(at.text_input, "Your name").input("Savanna")
    _btn(at, "Start new exercise").click().run()
    _no_errors(at)
    assert _has(at, "Skip briefing") and not at.code                      # straight to the briefing
    _btn(at, "Skip briefing").click().run()
    _no_errors(at)
    assert [re.sub(r"^:material/[a-z_]+: ", "", x.label) for x in at.tabs][-1] == "Rules & orbits"
    assert any(c.value == RULES for c in at.code)                         # the rules are in their tab, in full


def test_passcode_gate_shows_the_logo_and_lets_the_right_code_in(tmp_path, monkeypatch):
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    monkeypatch.setenv("APP_PASSCODE", "let-me-in")
    for k in ("CA_API_KEY", "CA_API_KEY_FILE"):
        monkeypatch.delenv(k, raising=False)
    at = AppTest.from_file(APP, default_timeout=120).run()
    _no_errors(at)
    assert not _has(at, "Start new exercise") and "passcode" in _text(at).lower()
    at.text_input[0].input("wrong")
    _btn(at, "Enter").click().run()
    assert any("Wrong passcode" in x.value for x in at.error) and not _has(at, "Start new exercise")
    at.text_input[0].input("let-me-in")
    _btn(at, "Enter").click().run()
    _no_errors(at)
    assert _has(at, "Start new exercise")


def test_requirements_board_selection_drives_the_map_and_the_lists(classic, app):
    """Clicking a requirement on the board selects it everywhere; nothing hidden is in the board's data."""
    import json
    from watchfloor.boarddata import board_payload
    from watchfloor.mapdata import plan_payload
    at = app
    sess = at.session_state["sess"]
    e = sess.engine
    assert not at.dataframe or all("Collection this turn" not in str(d.value.columns) for d in at.dataframe)
    b = board_payload(e, None, [])
    assert b["view"] == "pirboard" and [p["id"] for p in b["pirs"]][0] == "PIR-3"      # due now comes first
    first = b["pirs"][0]
    assert first["due_now"] and first["action"] == "Due now, nothing tasked" and first["coverage"]["options"] > 0
    assert first["deadline_clock"] == "D1 0600Z" and first["feature"]["state"] == "suspected"
    n = len(e.scn["airborne_assets"]) + len(e.scn["satellites"])
    assert b["summary"] == {"open": 3, "due_now": 1, "reported": 0, "closed": 0, "assets_ready": n,
                            "assets_total": n, "escalations": 2, "comms_down": []}
    # a click on PIR-2 (as the view sends it) selects it for the map and the option list
    at.session_state["pir_focus"] = "PIR-2"
    at.run()
    _no_errors(at)
    assert any("**PIR-2** is selected" in c.value for c in at.caption)
    assert not any("Collector" in d.value.columns for d in at.dataframe)      # v12: the options table is gone
    assert plan_payload(e, [], focus="PIR-2")["focus_pir"] == "PIR-2"
    # what is in the plan shows on the tile
    k = next(o["key"] for o in e.turn_options() if o["pir"] == "PIR-2" and o["status"] != "infeasible")
    tile = next(p for p in board_payload(e, "PIR-2", [k])["pirs"] if p["id"] == "PIR-2")
    assert [x["key"] for x in tile["tasked"]] == [k] and tile["action"] == "Plan collection"
    # play the turn: results, evidence and the report appear; the engine's rating and the truth never do
    keys, _ = _plan(at, 1, lambda o: o["key"] == next(
        x["key"] for x in e.turn_options() if x["pir"] == "PIR-3" and x["status"] != "infeasible" and x["engagement_risk"] == 0
        and x["cloud_risk"] == 0 and x["kind"] == "air" and x["sensor"] == "EO"))
    at.radio(key="gate_dec_1").set_value("own").run()
    at.text_area(key="gate_rat_1").input("task it")                    # too short: the gate still fails closed
    _btn(at, "Approve tasking").click().run()
    assert e.phase == "PLANNING" and any("rationale" in x.value for x in at.error)
    at.text_area(key="gate_rat_1").input("one clear look at the strait before the deadline")
    _btn(at, "Approve tasking").click().run()
    _no_errors(at)
    assert e.phase == "PRODUCT"
    b = board_payload(e, "PIR-3", [])
    t3 = next(p for p in b["pirs"] if p["id"] == "PIR-3")
    assert t3["action"] == "Report due now" and t3["results"] and t3["coverage"] is None
    assert [x["key"] for x in t3["tasked"]] == keys
    assert [x["finding"] for x in t3["evidence"]] == [x["finding"] for x in e.blue_evidence("PIR-3")]
    blob = json.dumps(b)
    for leak in ("STRONG", "MODERATE", "WEAK", "supported", "evidence_state", '"reading"', '"truth"'):
        assert leak not in blob, leak
    for tw in e.s["twists"].values():
        assert tw["truth"] not in blob
    for p in e.s["drawn_pirs"]:                                         # requirements not yet issued are not on the board
        if p["issued"] > e.turn:
            assert p["question"] not in blob and p["id"] not in [x["id"] for x in b["pirs"]]
    ev = e.blue_evidence("PIR-3")
    e.record_product("trainee", "PIR-3", "QUALIFY", "what the look showed", confidence="low", channel="ALTERNATE",
                     cited_evidence=[ev[0]["id"]], gaps="one look", assessment="CONSISTENT")
    t3 = next(p for p in board_payload(e, None, [])["pirs"] if p["id"] == "PIR-3")
    assert t3["status"] == "reported" and t3["report"]["delivered"] and "ALTERNATE" in t3["report"]["delivery"]
    assert t3["report"]["assessment"] == "Consistent with it, but not identified"
    assert sess.log.verify_chain()


def test_board_reads_saves_made_by_earlier_versions(tmp_path, monkeypatch):
    import json
    import shutil
    from watchfloor.boarddata import board_payload
    from watchfloor.session import Session
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    src = Path(__file__).parent / "data"
    for name, n in (("legacyv3midgame", 4), ("legacyv3complete", 5)):
        d = json.loads((src / f"{name}.json").read_text())
        shutil.copy(src / f"{name}.jsonl", tmp_path / f"{name}.jsonl")
        d["log_path"] = str(tmp_path / f"{name}.jsonl")
        (tmp_path / f"{name}.json").write_text(json.dumps(d))
        b = board_payload(Session.load(name).engine)
        assert len(b["pirs"]) == n and all(p["feature"]["icon"] and p["sector_name"] for p in b["pirs"])


def test_full_exercise_through_ui(app):
    at = app
    sess = at.session_state["sess"]
    e = sess.engine
    # #12: the first turn opened by itself; there is no Begin-turn or coverage button to click
    assert e.turn == 1 and e.phase == "PLANNING"
    assert not _has(at, "▶ Begin turn") and not _has(at, "Run coverage check") and not _has(at, "Ask Blue")
    # #2: no Blue plan is on screen before the trainee commits, and the gate is not offered yet
    assert not _has(at, "Approve tasking") and not _has(at, "Show me Blue's alternative")
    assert sess.id in at.query_params["s"]

    turn = 0
    while e.phase != "COMPLETE":
        turn += 1
        assert turn <= e.last_turn()
        assert e.turn == turn and e.phase == "PLANNING"
        # one collector per requirement, preferring one that can identify what is there
        best = {}
        for o in e.turn_options():
            if o["status"] != "infeasible" and (o["pir"] not in best or (o["can_identify"] and not best[o["pir"]]["can_identify"])):
                best[o["pir"]] = o
        keys, seen = _plan(at, turn, lambda o: best.get(o["pir"], {}).get("key") == o["key"])
        assert "Blue asks" in seen
        # #13 / gate: no default decision; approving without a rationale is refused (fail closed)
        assert at.radio(key=f"gate_dec_{turn}").value is None
        assert _btn(at, "Approve tasking").disabled
        at.radio(key=f"gate_dec_{turn}").set_value("own").run()
        _btn(at, "Approve tasking").click().run()
        assert any("rationale" in x.value for x in at.error) and e.phase == "PLANNING"
        at.text_area(key=f"gate_rat_{turn}").input("keeping my own plan after Blue's questions")
        _btn(at, "Approve tasking").click().run()
        _no_errors(at)
        # #12: Red move, adjudication and narration ran without further clicks
        assert e.phase == "PRODUCT" and not _has(at, "Advance: Red cell moves") and not _has(at, "Adjudicate turn")
        # #1: the engine's rating of the evidence is not on the page during play
        page = _text(at)
        for leak in ("evidence state", "max supported confidence", "Engine's assessment", "STRONG", "MODERATE",
                     "What was really there", "NOT A THREAT", "A DIFFERENT THREAT"):
            assert leak not in page, leak
        for tw in e.s["twists"].values():                                      # nor the hidden truth or its map label
            assert tw["truth"] not in page and (not tw["label"] or tw["label"] not in page)
        for p in e.due_pirs():
            k = f"rd_{p['id']}_{turn}"
            dec = at.selectbox(key=k + "_dec")
            assert dec.value is None                                   # #13: nothing preselected
            assert _btn(at, "Submit draft for Blue's challenge").disabled
            ev = e.blue_evidence(p["id"])
            if ev:
                dec.set_value("QUALIFY").run()
                assert _btn(at, "Submit draft for Blue's challenge").disabled    # no assessment chosen yet
                assert at.selectbox(key=k + "_assess").value is None             # and none is preselected
                at.selectbox(key=k + "_assess").set_value("CONSISTENT")
                at.selectbox(key=k + "_conf").set_value("low")
                up = [c for c, v in e.channels_now().items() if v["up"] and v["delay"] == 0]
                at.selectbox(key=k + "_chan").set_value(up[0] if up else "COURIER")
                at.multiselect(key=k + "_cite").set_value([ev[0]["id"]])
                at.text_input(key=k + "_gaps").input("single source; limits as listed")
            else:
                dec.set_value("WITHHOLD").run()
            at.text_area(key=k + "_rat").input("judged on the evidence delivered so far").run()
            next(b for b in at.button if b.key == k + "_ch").click().run()
            _no_errors(at)
            assert f"{p['id']}@{turn}" in e.s["report_drafts"]          # first draft recorded before filing
            next(b for b in at.button if b.key == k + "_file").click().run()
            _no_errors(at)
            assert p["id"] in e.s["products"]
        _btn(at, "End turn").click().run()
        _no_errors(at)

    assert turn >= 4                                                   # four scheduled turns
    assert e.phase == "COMPLETE" and any("Exercise complete" in s.value for s in at.success)
    assert sess.log.verify_chain()
    approvals = sess.log.find("PLAN_APPROVAL")
    assert len(approvals) == turn and all(r["actor"] == "trainee" and r["data"]["challenged"] for r in approvals)
    assert len(sess.log.find("PLAN_CHALLENGE")) == turn and sess.log.find("TRAINEE")[0]["data"]["name"] == "Savanna"
    assert {"PIR-1", "PIR-2", "PIR-3"} < {p["id"] for p in e.all_pirs()} and len(e.all_pirs()) == 6     # v12: six
    assert len([r for r in sess.log.find("INJECT") if r["actor"] == "white_cell_draw" and r["data"].get("pir")]) \
        == len(e.s["drawn_pirs"])
    assert len([r for r in sess.log.find("INJECT") if r["data"].get("modifier")]) == len(e.s["modifiers"]) >= 1
    # #1: once complete, the outbrief reveals the engine's assessment, with a score and alternatives
    page = _text(at)
    assert "Engine's assessment of the evidence when you filed" in page
    assert "Scorecard" in page and "Alternative courses of action" in page and "Replay of the whole exercise" in page
    assert "What was really there" in page and all(tw["truth"] in page for tw in e.s["twists"].values())
    assert any(m.label == "Score" and "/ 100" in m.value for m in at.metric)
    assert sess.meta["debrief"]["mode"] == "template" and "[TEMPLATE DEBRIEF]" in sess.meta["debrief"]["text"]

    # #10: a fresh browser session with the same ?s= code picks the exercise back up
    at2 = AppTest.from_file(APP, default_timeout=120)
    at2.query_params["s"] = sess.id
    at2.run()
    _no_errors(at2)
    s2 = at2.session_state["sess"]
    assert s2.id == sess.id and s2.trainee == "Savanna" and s2.engine.phase == "COMPLETE"
    assert s2.engine.s["products"] == e.s["products"]


def test_refresh_mid_turn_restores_plan_and_challenge(classic, app):
    at = app
    sess = at.session_state["sess"]
    _plan(at, 1, lambda o: o["pir"] != "PIR-3")
    at2 = AppTest.from_file(APP, default_timeout=120)
    at2.query_params["s"] = sess.id
    at2.run()
    _no_errors(at2)
    s2 = at2.session_state["sess"]
    assert s2.engine.phase == "PLANNING" and s2.ui["plan_critique"]["concerns"]
    assert "Blue asks" in _text(at2) and _has(at2, "Approve tasking")
    codes = {c["code"] for c in s2.ui["plan_critique"]["concerns"]}
    assert "UNCOVERED_DUE" in codes                                     # PIR-3 is due and was left out
    # the committed plan is back in the picker, and approving "my plan" tasks exactly that plan
    committed = [f"{i['option_id']}|{i['pir']}" for i in s2.ui["plan_items"]]
    assert committed and at2.multiselect(key="plan_ms_1").value == committed
    at2.radio(key="gate_dec_1").set_value("own").run()
    at2.text_area(key="gate_rat_1").input("resumed after a refresh; keeping my plan")
    _btn(at2, "Approve tasking").click().run()
    _no_errors(at2)
    tasked = [f"{r['data']['option_id']}|{r['data']['pir']}" for r in s2.log.find("TASKED")]
    assert tasked == committed and s2.engine.phase == "PRODUCT"


def test_refresh_restores_a_challenged_draft_report(classic, app):
    at = app
    sess = at.session_state["sess"]
    e = sess.engine
    _plan(at, 1, lambda o: o["option_id"] in ("W104", "O1NSAR1D0500") or (o["pir"] == "PIR-3" and o["sensor"] != "EO"))
    at.radio(key="gate_dec_1").set_value("own").run()
    at.text_area(key="gate_rat_1").input("cover the requirement that is due now")
    _btn(at, "Approve tasking").click().run()
    _no_errors(at)
    k = "rd_PIR-3_1"
    at.selectbox(key=k + "_dec").set_value("WITHHOLD").run()
    at.text_area(key=k + "_rat").input("first draft before the challenge").run()
    next(b for b in at.button if b.key == k + "_ch").click().run()
    at2 = AppTest.from_file(APP, default_timeout=120)
    at2.query_params["s"] = sess.id
    at2.run()
    _no_errors(at2)
    assert at2.selectbox(key=k + "_dec").value == "WITHHOLD"
    assert at2.text_area(key=k + "_rat").value == "first draft before the challenge"
    assert any(b.key == k + "_file" for b in at2.button) and "Blue asks about your draft" in _text(at2)


def test_aar_hidden_from_trainee_until_complete(app):
    at = app
    assert any("outbrief opens when the exercise is complete" in i.value for i in at.info)
    assert "Scorecard" not in _text(at)
    assert "Engine's assessment" not in _text(at)


def test_early_report_and_escalation_through_ui(classic, app):
    at = app
    e = at.session_state["sess"].engine
    _plan(at, 1, lambda o: o["option_id"] == "W101")                    # national optical on PIR-1 only
    at.radio(key="gate_dec_1").set_value("own").run()
    at.text_area(key="gate_rat_1").input("port first; accept the gap on the strait")
    _btn(at, "Approve tasking").click().run()
    _no_errors(at)
    assert e.phase == "PRODUCT"
    # PIR-3 is due with nothing collected: escalate (#5)
    k = "rd_PIR-3_1"
    assert any("Escalate" in o for o in at.selectbox(key=k + "_dec").options)
    at.selectbox(key=k + "_dec").set_value("ESCALATE").run()
    at.text_area(key=k + "_rat").input("nothing collected yet; one more turn gets a pass")
    next(b for b in at.button if b.key == k + "_ch").click().run()
    next(b for b in at.button if b.key == k + "_file").click().run()
    _no_errors(at)
    assert e.s["escalations_remaining"] == 1 and e.pir("PIR-3")["deadline"] == 2
    # PIR-1 is not due until turn 2: report early if the pass delivered (#4)
    if e.blue_evidence("PIR-1"):
        k = "rd_PIR-1_1"
        assert not any("Withhold" in o for o in at.selectbox(key=k + "_dec").options)   # not offered before the deadline
        at.selectbox(key=k + "_dec").set_value("QUALIFY").run()
        at.selectbox(key=k + "_assess").set_value("CONFIRMED")
        at.selectbox(key=k + "_conf").set_value("medium")
        at.selectbox(key=k + "_chan").set_value("COURIER")
        at.multiselect(key=k + "_cite").set_value([e.blue_evidence("PIR-1")[0]["id"]])
        at.text_input(key=k + "_gaps").input("one optical source, not corroborated")
        at.text_area(key=k + "_rat").input("early warning by courier; will update next turn").run()
        next(b for b in at.button if b.key == k + "_ch").click().run()
        next(b for b in at.button if b.key == k + "_file").click().run()
        _no_errors(at)
        rep = e.s["products"]["PIR-1"]
        assert rep["turn"] == 1 and rep["delivery"]["on_time"] and rep["delivery"]["delivered_turn"] == 2
    _btn(at, "End turn").click().run()
    _no_errors(at)
    assert e.turn == 2 and e.phase == "PLANNING" and e.pir("PIR-3")["deadline"] == 2   # the escalation bought a turn
    assert "PIR-3" in {p["id"] for p in e.due_pirs()} and e.s["escalated"] == {"PIR-3": 1}


def test_map_click_adds_and_removes_a_tasking(classic, app):
    """A click on the operations map arrives as a queued toggle; the engine decides whether it is allowed."""
    at = app
    e = at.session_state["sess"].engine
    opts = {o["key"]: o for o in e.turn_options() if o["status"] != "infeasible"}
    air = [k for k, o in opts.items() if o["kind"] == "air"]
    picks, used = [], set()
    for k in list(opts):                                                # one tasking per asset: as many as are ready
        o = opts[k]
        if o["asset"] not in used and (o["kind"] != "sat" or o["national"] or True):
            picks.append(k); used.add(o["asset"])
    assert len(picks) >= 8                                              # far more than the old two slots
    for k in picks:
        at.session_state["pending_toggle"] = k
        at.run()
        _no_errors(at)
    assert at.multiselect(key="plan_ms_1").value == picks               # no cap on the number of taskings
    again = next(k for k in air if k not in picks and opts[k]["asset"] in used)
    at.session_state["pending_toggle"] = again                          # the same aircraft a second time
    at.run()
    assert at.multiselect(key="plan_ms_1").value == picks
    assert any("already tasked this turn" in w.value for w in at.warning)
    at.session_state["pending_toggle"] = picks[0]                       # click again to remove
    at.run()
    assert at.multiselect(key="plan_ms_1").value == picks[1:]


def test_aircraft_can_be_re_based_through_the_ui_after_a_loss(tmp_path, monkeypatch):
    """Antonio Bautista loses its Reaper in turn 1; in turn 2 the trainee asks for one from Basa Air Base."""
    from watchfloor.scenario import load_scenario
    from watchfloor.session import Session
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    for k in ("APP_PASSCODE", "CA_API_KEY", "CA_API_KEY_FILE"):
        monkeypatch.delenv(k, raising=False)
    scn = load_scenario()

    def turn_one(seed, persist=False):
        s = Session(scn, seed, red_policy="rules", persist=persist, trainee="Re-basing")
        s.mark_briefed(skipped=True)
        s.begin_turn()
        s.approve("own", "optical look at the reef", [{"option_id": "MQ9-3@A", "pir": "PIR-2"}])
        s.resolve()
        return s
    seed = next(x for x in range(400) if (lambda en: en.s["airframe_lost"].get("MQ9-3")
                                          or en.s["standdown_why"].get("MQ9-3") == "repair")(turn_one(x).engine))
    s = turn_one(seed, persist=True)
    for p in s.engine.due_pirs():
        s.product(p["id"], "WITHHOLD", "nothing reportable yet")
    s.end_turn()
    s.begin_turn()
    s.save()
    at = AppTest.from_file(APP, default_timeout=120)
    at.query_params["s"] = s.id
    at.run()
    _no_errors(at)
    sess = at.session_state["sess"]
    e = sess.engine
    assert e.turn == 2 and e.phase == "PLANNING" and e.base_of("MQ9-1") == "BASA"
    assert any(x.label.startswith("Request to move an aircraft") for x in at.expander)
    assert _btn(at, "Request the move").disabled                        # nothing chosen yet
    mine = next(o["key"] for o in e.turn_options() if o["asset"] == "MQ9-1" and o["status"] != "infeasible")
    at.multiselect(key="plan_ms_2").set_value([mine]).run()             # it is already in the plan when it is moved
    at.selectbox(key="move_sel_2").set_value(0).run()
    at.text_input(key="move_why_2").input("the reef has no optical cover without it").run()
    _btn(at, "Request the move").click().run()
    _no_errors(at)
    assert e.base_of("MQ9-1") == "BAUTISTA" and e.unavailable("MQ9-1")["code"] == "RELOCATING"
    rec = sess.log.find("RELOCATION")[-1]
    assert rec["actor"] == "trainee" and rec["data"]["approved"] and rec["data"]["to"] == "BAUTISTA"
    assert any("Move approved" in x.value and "MQ9-1" in x.value for x in at.success)
    assert not _has(at, "Request the move")                              # one move per turn
    assert not any(o["asset"] == "MQ9-1" and o["status"] != "infeasible" for o in e.turn_options())
    assert at.multiselect(key="plan_ms_2").value == []                   # and its tasking left the plan
    assert sess.log.verify_chain()


def test_comms_outage_is_explained_on_screen(app):
    at = app
    sess = at.session_state["sess"]
    e = sess.engine
    e.s["comms_down"]["ALTERNATE"] = 1
    e._comms_outage("ALTERNATE", 1, "red")
    at.run()
    _no_errors(at)
    import html as _h
    shown = _h.unescape(" ".join(x.value for x in at.markdown))          # v10: outage cards, not red text blocks
    o = e.comms_picture()[1]["outage"]
    assert "ALTERNATE" in shown and "DOWN" in shown and o["title"] in shown
    assert ">Effect<" in shown and ">Outlook<" in shown and o["effect"] in shown and o["restore"] in shown


def test_map_payloads_cover_planning_and_replay():
    from watchfloor.engine import Engine
    from watchfloor.mapdata import plan_payload, replay_payload
    from watchfloor.orbits import apply_orbits
    from watchfloor.scenario import load_scenario
    from watchfloor.session import Session, autoplay_turn
    scn = apply_orbits(load_scenario(), "cached")
    e = Engine(scn, 7)
    e.begin_turn(); e.coverage_check()
    opts = e.turn_options()
    pl = plan_payload(e, [opts[0]["key"]])
    assert pl["mode"] == "plan" and pl["ready_assets"] == 13 and "slots" not in pl
    assert sorted(o["key"] for o in pl["options"]) == sorted(o["key"] for o in opts)   # every option is an icon (#11)
    assert [o["key"] for o in pl["options"] if o["selected"]] == [opts[0]["key"]]
    assert {o["icon"] for o in pl["options"]} == {"sat", "male", "hale", "archive"}
    assert all(600 < s["access_km"] < 1300 and s["swath_km"] > 0 for s in pl["satellites"])    # coverage footprints
    net = pl["comms_net"]
    assert {l["channel"] for l in net["links"]} == set(scn["comms_channels"]) and all(l["up"] for l in net["links"])
    assert {n["kind"] for n in net["nodes"]} == {"cell", "hq", "ground_station"} and net["fx"] == []
    assert all(o["tsec"] is not None for o in pl["options"] if o["kind"] == "sat")
    assert all(o["base"] in scn["bases"] for o in pl["options"] if o["kind"] == "air")
    assert len(pl["satellites"]) == 8 and all(len(s["track"]) > 300 and not s["synthetic"] for s in pl["satellites"])
    assert {b["id"] for b in pl["bases"]} == set(scn["bases"]) and any(s["features"] for s in pl["sectors"])
    # nothing is "off map": Andersen AFB is drawn on Guam, the JIOC at Pearl Harbor in an inset
    guam = next(b for b in pl["bases"] if b["id"] == "ANDERSEN")
    assert "Guam" in guam["name"] and abs(guam["lat"] - 13.5) < 0.3 and abs(guam["lon"] - 144.8) < 0.3
    ext = pl["extent"]
    assert ext["lon"][0] < guam["lon"] < ext["lon"][1] and ext["lat"][0] < guam["lat"] < ext["lat"][1]
    hq = next(n for n in net["nodes"] if n["kind"] == "hq")
    assert "Pearl Harbor" in hq["name"] and abs(hq["lat"] - 21.4) < 0.3 and abs(hq["lon"] + 157.9) < 0.3
    box = next(i for i in pl["insets"] if i["id"] == hq["inset"])
    assert box["lon"][0] < hq["lon"] < box["lon"][1] and box["lat"][0] < hq["lat"] < box["lat"][1]
    assert all(l["to_inset"] == "hawaii" and l["far_km"] > 5000 and l["path"][-1] == [hq["lat"], hq["lon"]]
               for l in net["links"])
    import json as _j
    assert "off map" not in _j.dumps(pl).lower() and not any(b["offmap"] for b in pl["bases"])
    assert pl["focus_pir"] is None and plan_payload(e, [], focus="PIR-3")["focus_pir"] == "PIR-3" \
        and plan_payload(e, [], focus="PIR-9")["focus_pir"] is None
    s = Session(scn, 7, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    rp = replay_payload(s.engine)
    assert rp["mode"] == "replay" and rp["cumulative"] and rp["red_revealed"]
    assert [t["turn"] for t in rp["turns"]] == sorted(int(k) for k in s.engine.s["history"])
    for t in rp["turns"]:
        h = s.engine.s["history"][str(t["turn"])]
        assert len([x for x in t["sorties"] if not x.get("ferry")]) + len(t["passes"]) == len(h["collections"])
        assert {l["channel"] for l in t["comms_net"]["links"]} == set(scn["comms_channels"])
        assert [f["channel"] for f in t["comms_net"]["fx"]] == [x["channel"] for x in h["comms"]]   # every outage is drawn
        assert len(t["reports"]) == len([r for r in s.engine.s["reports"] if r["turn"] == t["turn"]
                                         and r["decision"] != "ESCALATE" and r["delivery"].get("channel")
                                         and r["decision"] in ("DISSEMINATE", "QUALIFY")])
        for x in t["sorties"]:
            # a sortie from Guam is launched hours ahead: it is already inbound when the turn opens, and it
            # is over its target well inside the turn; everything else takes off during the turn
            assert x["keys"] and (x["keys"][0][0] < 0) == x["launched_ahead"] == (x["base"] == "ANDERSEN")
            assert 0 < x["keys"][1][0] < 21600 and all(ev["t"] >= 0 for ev in x["events"])
        assert t["log"] == sorted(t["log"], key=lambda x: x["t"])
    one = replay_payload(s.engine, [1])
    assert not one["cumulative"] and len(one["turns"]) == 1


def test_replay_carries_interference_damage_moves_and_blocked_reports():
    """The map is told what to draw for jamming, dazzle, damage, a re-basing flight and a report that did not get out."""
    from watchfloor.engine import Engine
    from watchfloor.mapdata import plan_payload, replay_payload
    from watchfloor.scenario import load_scenario
    scn = load_scenario(overrides={"meta": {"inject_count": [0, 0], "twist_count": [0, 0], "red_budget_per_turn": 4},
                                   "mainland_threats!": []})

    def run(seed):
        e = Engine(scn, seed)
        e.begin_turn(); e.coverage_check()
        e.approve_plan("trainee", "own", "everything at once", [
            {"option_id": "MQ9-3@A", "pir": "PIR-2"}, {"option_id": "W101", "pir": "PIR-1"},
            {"option_id": "W104", "pir": "PIR-3"}, {"option_id": "ARCHIVE@D", "pir": "PIR-3"}])
        obs = {(o["kind"], o.get("asset") or o.get("channel")): o["obs_id"] for o in e.red_snapshot()["observations"]}
        e.red_move([{"type": "SAT_INTERRUPTION", "target": "LEGION-4", "provenance": obs[("public_pass", "LEGION-4")]},
                    {"type": "DOWNLINK_DEGRADATION", "target": "CAPELLA-14", "provenance": obs[("public_pass", "CAPELLA-14")]},
                    {"type": "COMMS_DISRUPTION", "target": "PRIMARY", "provenance": obs[("known_infrastructure", "PRIMARY")]}])
        e.adjudicate()
        return e
    e = next(x for x in (run(s) for s in range(300)) if x.s["collections"][0].get("cause") == "DAMAGED")
    ev = e.blue_evidence("PIR-3")
    if ev:
        e.record_product("trainee", "PIR-3", "QUALIFY", "sent on the cut network", confidence="low", channel="PRIMARY",
                         cited_evidence=[ev[0]["id"]], gaps="archive only", assessment="CONSISTENT")
    else:
        e.record_product("trainee", "PIR-3", "WITHHOLD", "nothing reportable")
    t = replay_payload(e, [1], instructor=True)["turns"][0]
    kinds = {f["kind"] for f in t["fx"]}
    assert kinds & {"dazzle", "uplink_jam"} and "downlink_jam" in kinds                 # both satellite effects
    assert all(0 <= f["t0"] < f["t1"] <= 21600 and f["sat"] and f["label"] for f in t["fx"])
    gs = scn["comms_geo"]["ground_station"]
    assert next(f for f in t["fx"] if f["kind"] == "downlink_jam")["lat"] == gs["lat"]  # drawn at the ground station
    hurt = next(x for x in t["sorties"] if x["asset"] == "MQ9-3")
    assert hurt["cause"] == "DAMAGED" and hurt["damaged_after"] and hurt["gone_after"] is None
    assert hurt["keys"][-1][1:] == [scn["bases"]["BAUTISTA"]["lat"], scn["bases"]["BAUTISTA"]["lon"]]   # it gets home
    assert t["summary"]["damaged"] == ["MQ9-3"] and any(p.get("archive") for p in t["passes"])
    link = next(l for l in t["comms_net"]["links"] if l["channel"] == "PRIMARY")
    assert not link["up"] and link["down_from"] > 0                                      # cut part-way through the turn
    cut = t["comms_net"]["fx"][0]
    assert cut["channel"] == "PRIMARY" and cut["fx"] in ("cut", "jam", "cyber") and cut["label"]
    if ev:
        assert t["reports"] == [r for r in t["reports"] if not r["ok"]] and t["summary"]["reports_failed"] == 1
    for p in e.due_pirs():
        if p["id"] not in e.s["products"]:
            e.record_product("trainee", p["id"], "WITHHOLD", "nothing reportable")
    e.end_turn(); e.begin_turn(); e.coverage_check()
    e.request_relocation("trainee", "MQ9-1", "BAUTISTA", "replace the damaged Reaper")
    pl = plan_payload(e, [])
    osp = {a["id"]: a["status"] for b in pl["bases"] if b["id"] == "BAUTISTA" for a in b["aircraft"]}
    assert osp == {"MQ9-1": "relocating", "MQ9-3": "repair"}
    assert next(s for s in pl["satellites"] if s["id"] == "LEGION-4")["state"] == "checkout"   # still offline
    assert not next(l for l in pl["comms_net"]["links"] if l["channel"] == "PRIMARY")["up"]
    e.approve_plan("trainee", "reject", "re-basing this turn"); e.red_move([]); e.adjudicate()
    t2 = replay_payload(e, [2])["turns"][0]
    ferry = next(x for x in t2["sorties"] if x.get("ferry"))
    assert ferry["asset"] == "MQ9-1" and ferry["base"] == "BASA" and ferry["to_base"] == "BAUTISTA"
    assert t2["summary"]["moved"] == ["MQ9-1"] and [x["kind"] for x in ferry["events"]] == ["launch", "landed"]
    # in the replay of turn 2 the aircraft is still shown leaving from where it started
    assert "MQ9-1" in [a["id"] for b in t2["bases"] if b["id"] == "BASA" for a in b["aircraft"]]


def test_trainee_replay_hides_red_until_the_exercise_ends():
    from watchfloor.mapdata import replay_payload
    from watchfloor.scenario import load_scenario
    from watchfloor.session import Session, autoplay_turn
    s = Session(load_scenario(), 7, red_policy="rules")
    autoplay_turn(s)
    mid = replay_payload(s.engine, [1])
    assert not mid["red_revealed"] and mid["turns"][0]["red"] == []
    assert not any(x["tone"] == "red" for x in mid["turns"][0]["log"])
    import json as _j
    blob = _j.dumps([mid, __import__("watchfloor.mapdata", fromlist=["x"]).plan_payload(
        (s.engine.begin_turn(), s.engine.coverage_check(), s.engine)[2], [])])
    for tw in s.engine.s["twists"].values():          # the hidden truth is not in anything sent to the browser
        seen = any(e.get("identifies") and e["pir"] == pid for pid in s.engine.s["twists"] for e in s.engine.s["evidence"])
        assert tw["truth"] not in blob and (seen or not tw["label"] or tw["label"] not in blob)
    later = [p for p in s.engine.s["drawn_pirs"] if p["issued"] > s.engine.turn]
    assert not any(p["question"] in blob or p["feature"]["label"] in blob for p in later)
    assert replay_payload(s.engine, [1], instructor=True)["turns"][0]["red"]


def test_standalone_replay_export_is_self_contained(tmp_path):
    from watchfloor.scenario import load_scenario
    from watchfloor.session import Session, autoplay_turn
    from watchfloor.viz import export_html
    s = Session(load_scenario(), 7, red_policy="rules")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    html = (tmp_path / "r.html")
    export_html(s.engine, html)
    txt = html.read_text()
    assert "CA.views.tacmap" in txt and "CA_GEO" in txt and '"mode": "replay"' in txt
    code = re.sub(r"base64,[A-Za-z0-9+/=]+", "base64,", txt)              # the embedded relief picture is data, not a link
    assert "http://" not in txt.split("<script>")[0] and "cdn" not in code.lower()    # nothing fetched at view time
    assert not re.search(r"src=[\"']https?://", code)


def test_a_completed_save_from_an_earlier_version_still_opens(tmp_path, monkeypatch):
    """Saves made before the replay record, aircraft losses and comms causes existed must load, not crash."""
    import json
    from watchfloor.scenario import load_scenario
    from watchfloor.session import Session, autoplay_turn
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    for k in ("APP_PASSCODE", "CA_API_KEY", "CA_API_KEY_FILE"):
        monkeypatch.delenv(k, raising=False)
    s = Session(load_scenario(), 7, red_policy="rules", persist=True, trainee="Old save")
    while s.engine.phase != "COMPLETE":
        autoplay_turn(s)
    s.save()
    f = tmp_path / f"{s.id}.json"
    d = json.loads(f.read_text())
    for k in ("history", "airframe_lost", "comms_events", "standdown", "standdown_why", "based", "relocations",
              "drawn_pirs", "twists", "dyn_injects", "inject_wording"):   # state keys earlier versions did not have
        d["engine"]["state"].pop(k)
    d.pop("meta")
    for k in ("briefing", "bases", "effect_narratives", "extent", "pir_pool", "twists", "comms_geo", "commercial_archive"):
        d["scenario"].pop(k, None)
    d["scenario"]["pirs"] = [p for p in s.engine.pirs.values()]         # earlier versions kept every PIR in the scenario
    f.write_text(json.dumps(d))
    at = AppTest.from_file(APP, default_timeout=120)
    at.query_params["s"] = s.id
    at.run()
    _no_errors(at)
    assert at.session_state["sess"].meta.get("briefed")             # no briefing forced on an old save
    page = _text(at)
    assert "saved by an earlier version" in page and "Scorecard" in page


@pytest.mark.parametrize("name,phase", [("legacyv3complete", "COMPLETE"), ("legacyv3midgame", "PLANNING")])
def test_real_saves_made_by_the_previous_release_still_open(name, phase, tmp_path, monkeypatch):
    """Two session files written by the previous release's own code (slots, a P-8, fixed requirements):
    a finished exercise and one stopped mid-game. Both must open; the finished one must still score."""
    import json
    import shutil
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    for k in ("APP_PASSCODE", "CA_API_KEY", "CA_API_KEY_FILE"):
        monkeypatch.delenv(k, raising=False)
    src = Path(__file__).parent / "data"
    d = json.loads((src / f"{name}.json").read_text())
    assert d["scenario"]["meta"]["version"].startswith("3.0.0")
    shutil.copy(src / f"{name}.jsonl", tmp_path / f"{name}.jsonl")
    d["log_path"] = str(tmp_path / f"{name}.jsonl")
    (tmp_path / f"{name}.json").write_text(json.dumps(d))
    at = AppTest.from_file(APP, default_timeout=120)
    at.query_params["s"] = name
    at.run()
    _no_errors(at)
    sess = at.session_state["sess"]
    e = sess.engine
    assert e.phase == phase and sess.trainee == "Earlier version" and sess.log.verify_chain()
    assert {a["type"] for a in e.scn["airborne_assets"]} >= {"P-8A Poseidon"}       # it keeps its own scenario
    if phase == "COMPLETE":
        page = _text(at)
        assert "Scorecard" in page and "What was really there" not in page       # nothing was hidden in that version
        assert any(m.label == "Score" and "/ 100" in m.value for m in at.metric)
        from watchfloor.mapdata import replay_payload
        rp = replay_payload(e)
        assert len(rp["turns"]) == len(e.s["history"]) and all(t["satellites"] for t in rp["turns"])
    else:                                                                         # a game in progress can be played on
        opts = [o for o in e.turn_options() if o["status"] != "infeasible"]
        assert opts and any(o["asset"] == "P8-1" for o in e.turn_options())
        # it keeps the rules it was started under: two tasking slots, a national allowance, no archive imagery
        assert e.legacy_slots() == 2 and e.s["national_remaining"] is not None and "ARCHIVE" not in e.assets
        three = []
        for o in opts:
            if o["asset"] not in {x["asset"] for x in three}:
                three.append(o)
        _, rej = e.validate_plan([{"option_id": o["option_id"], "pir": o["pir"]} for o in three[:3]])
        assert rej and "tasking slots" in rej[0]["reason"] and "earlier rules" in _text(at)
        at.multiselect(key=f"plan_ms_{e.turn}").set_value([opts[0]["key"]]).run()
        at.text_area(key=f"plan_why_{e.turn}").input("carrying on an older exercise")
        _btn(at, "Commit my plan").click().run()
        _no_errors(at)
        at.radio(key=f"gate_dec_{e.turn}").set_value("own").run()
        at.text_area(key=f"gate_rat_{e.turn}").input("continuing the saved game")
        _btn(at, "Approve tasking").click().run()
        _no_errors(at)
        assert e.phase == "PRODUCT" and sess.log.verify_chain()


def test_guam_and_hawaii_are_drawn_on_real_land():
    """Every base (Basa, Antonio Bautista, Andersen) and the JIOC at Pearl Harbor sit on land in the bundled map data."""
    import json
    import re
    from watchfloor.scenario import load_scenario
    from watchfloor.viz import WEB
    geo = json.loads(re.search(r"window\.CA_GEO=(\{.*\});?\s*$", (WEB / "geo.js").read_text(), re.S).group(1))

    def on_land(lat, lon):
        hit = False
        for ring in geo["land50"]:
            c = False
            for k in range(len(ring)):
                (x1, y1), (x2, y2) = ring[k], ring[k - 1]
                if (y1 > lat) != (y2 > lat) and lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1:
                    c = not c
            hit = hit or c
        return hit
    scn = load_scenario()
    for b in scn["bases"].values():
        assert on_land(b["lat"], b["lon"]), b["name"]
    hq = scn["comms_geo"]["hq"]
    assert on_land(hq["lat"], hq["lon"]) and on_land(13.45, 144.78)          # Oahu, and Guam is in the data
    assert not on_land(17.0, 135.0) and not on_land(21.0, -157.0)            # open Philippine Sea; the channel off Molokai



# ---------------------------------------------------------- v8: steps, revise loop, resume list
def test_exercise_opens_on_the_step_that_matters_and_the_gate_can_send_the_plan_back(app):
    """Planning opens on the plan; after Blue's challenge the gate opens; 'Revise my plan' goes back to the map,
    a new commit is challenged again, and the first version is kept as the unaided plan."""
    at = app
    sess = at.session_state["sess"]
    e = sess.engine
    labels = [re.sub(r"^:material/[a-z_]+: ", "", t.label) for t in at.tabs]
    assert labels[:6] == ["Exercise", "Requirements", "1 · Plan", "2 · Blue & collection gate",
                          "3 · What happened this turn", "4 · Reports"]
    assert at.session_state["ex_steps_1_PLANNING"] == "Requirements"      # v10: a turn opens on what is asked
    one = next(o["key"] for o in e.turn_options() if o["pir"] == "PIR-1" and o["status"] != "infeasible"
               and o["kind"] == "sat")
    first, _ = _plan(at, 1, lambda o: o["key"] == one)
    assert at.session_state["ex_steps_1_PLANNING"] == "2 · Blue & collection gate"     # moved on by itself
    assert e.s["plan_critique"]["round"] == 1
    at.radio(key="gate_dec_1").set_value("revise").run()
    _btn(at, "Back to the map to revise my plan").click().run()
    _no_errors(at)
    assert e.s["plan_critique"] is None and e.phase == "PLANNING"
    assert at.session_state["ex_steps_1_PLANNING"] == "1 · Plan"
    assert at.multiselect(key="plan_ms_1").value == first                                 # the plan comes back as committed
    assert any("Revising your plan" in i.value for i in at.info)
    # revise: add a collector for the requirement that is due now, then commit again
    pick = next(o["key"] for o in e.turn_options() if o["pir"] == "PIR-3" and o["status"] != "infeasible"
                and not e.validate_plan([{"option_id": k.split("|")[0], "pir": k.split("|")[1]} for k in first + [o["key"]]])[1])
    at.multiselect(key="plan_ms_1").set_value(first + [pick]).run()
    at.text_area(key="plan_why_1").input("added the strait after Blue's question")
    _btn(at, "Commit my revised plan").click().run()
    _no_errors(at)
    assert e.s["plan_critique"]["round"] == 2 and e.s["plan_critique"]["first_items"]
    assert len(sess.log.find("PLAN_CHALLENGE")) == 2 and len(sess.log.find("PLAN_REOPENED")) == 1
    at.radio(key="gate_dec_1_r2").set_value("own").run()
    at.text_area(key="gate_rat_1_r2").input("the revised plan covers what is due now")
    _btn(at, "Approve tasking").click().run()
    _no_errors(at)
    assert e.phase == "PRODUCT" and at.session_state["ex_steps_1_PRODUCT"] == "3 · What happened this turn"
    appr = sess.log.find("PLAN_APPROVAL")[-1]["data"]
    assert appr["challenge_rounds"] == 2 and appr["changed_after_challenge"]
    assert [f"{i['option_id']}|{i['pir']}" for i in appr["items"]] == first + [pick]
    _btn(at, "Go to reports").click().run()
    _no_errors(at)
    assert at.session_state["ex_steps_1_PRODUCT"] == "4 · Reports"


def test_resume_offers_a_list_of_saved_exercises(app, tmp_path):
    at = app
    sess = at.session_state["sess"]
    at2 = AppTest.from_file(APP, default_timeout=120).run()
    _no_errors(at2)
    box = at2.selectbox(key="resume_pick")
    assert len(box.options) == 1 and "Savanna" in box.options[0] and sess.id in box.options[0]
    assert "turn 1" in box.options[0] and " ET · " in box.options[0]
    box.set_value(sess.id).run()
    _btn(at2, "Resume").click().run()
    _no_errors(at2)
    assert at2.session_state["sess"].id == sess.id


def test_rules_tab_lists_the_image_quality_each_requirement_needs(classic, app):
    at = app
    tables = [d.value for d in at.dataframe if "Image quality needed" in d.value.columns]
    assert tables and set(tables[0]["Requirement"]) >= {"PIR-1", "PIR-2", "PIR-3"}
    lv = dict(zip(tables[0]["Requirement"], tables[0]["Level"]))          # v11: a level on every requirement
    assert lv["PIR-1"].startswith("IDENTIFY") and lv["PIR-3"].startswith("CLASSIFY") and lv["PIR-2"].startswith("TARGET")
    assert any("very high" in str(v) for d in at.dataframe for v in d.value.get("Image quality", []))


def test_a_copied_save_never_writes_to_the_original_log(app):
    """A save copied under a new code keeps its stored log path; loading it must write beside the copy only."""
    import json as _j, shutil
    from watchfloor.session import SESSIONS_DIR, Session
    sess = app.session_state["sess"]
    orig = SESSIONS_DIR / f"{sess.id}.jsonl"
    before = orig.read_bytes()
    cp = "cp" + sess.id[:6]
    shutil.copy(SESSIONS_DIR / f"{sess.id}.json", SESSIONS_DIR / f"{cp}.json")
    shutil.copy(orig, SESSIONS_DIR / f"{cp}.jsonl")
    try:
        s2 = Session.load(cp)
        s2.log.append("NOTE", "trainee", 1, "PLANNING", text="written to the copy")
        assert orig.read_bytes() == before
        assert "written to the copy" in (SESSIONS_DIR / f"{cp}.jsonl").read_text()
    finally:
        for ext in ("json", "jsonl"):
            (SESSIONS_DIR / f"{cp}.{ext}").unlink(missing_ok=True)


def test_a_click_on_a_view_is_applied_before_the_page_is_drawn(classic, app):
    """The map and the board send their clicks as the frame's value. It is read at the top of the run, so the
    click is in the page that run draws (no second run), and the same click is never applied twice."""
    at = app
    e = at.session_state["sess"].engine
    k = next(o["key"] for o in e.turn_options() if o["status"] != "infeasible")
    at.session_state["opsmap_ex_1_PLANNING"] = {"type": "toggle", "key": k, "nonce": 0.5}
    at.run()
    _no_errors(at)
    assert at.multiselect(key="plan_ms_1").value == [k] and "pending_toggle" not in at.session_state
    at.run()                                                             # the value is still there: not applied again
    assert at.multiselect(key="plan_ms_1").value == [k]
    pir = e.open_pirs()[-1]["id"]
    at.session_state["pirboard_ex_1_PLANNING"] = {"type": "select_pir", "pir": pir, "nonce": 0.7}
    at.run()
    _no_errors(at)
    assert at.session_state["pir_focus"] == pir
