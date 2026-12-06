"""v11: the White Cell report is the results and comms (no paragraph), four-colour map outlines, the hover card
format, a level of intelligence on every requirement with clear PIR-to-collector matches, UP/DOWN in capitals,
and charts in the outbrief."""
import json
import re
from pathlib import Path

import pytest

from watchfloor.engine import Engine
from watchfloor.orbits import apply_orbits, default_start, load_cache
from watchfloor.scenario import load_scenario, LEVEL_OF_RES
from watchfloor import mapdata, boarddata, charts

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "watchfloor" / "web"


@pytest.fixture(scope="module")
def scn():
    return apply_orbits(load_scenario(), "cached", default_start(load_cache()))


def _turn1(scn, seed=4417):
    e = Engine(scn, seed)
    e.begin_turn()
    e.coverage_check()
    return e


def test_every_requirement_has_a_level_and_a_quality(scn):
    for p in scn["pirs"] + scn["pir_pool"]:
        assert p["min_res"] in LEVEL_OF_RES, p
    e = _turn1(scn)
    got = {p["id"]: e.pir_level(p) for p in e.open_pirs()}
    assert got["PIR-1"]["level"] == "identify" and got["PIR-1"]["bar"] == "low"
    assert got["PIR-3"]["level"] == "classify" and got["PIR-3"]["bar"] == "medium"
    assert got["PIR-2"]["level"] == "target" and got["PIR-2"]["bar"] == "high"
    assert got["PIR-2"]["res_text"].startswith("very high, finer than 0.4 m")


def test_match_colours_follow_the_rule(scn):
    e = _turn1(scn)
    for o in e.turn_options():
        m = o["match"]
        if o["status"] == "infeasible":
            assert m["colour"] == "grey"
        elif o["sensor"] != "EO" and e.sar_identifies(e.assets[o["asset"]], e.pir(o["pir"])):
            assert m["colour"] in ("green", "yellow") and m["can"] == "identify"      # v12: Global Hawk, large ships
        elif o["sensor"] != "EO":
            assert m["colour"] == "red" and "radar" in m["why"]
        elif m["colour"] in ("green", "yellow"):
            assert m["meets"] and m["can"]
            risky = bool(o.get("cloud_risk") or o.get("engagement_risk")) or o["kind"] == "archive"
            if o["sensor"] != "EO":
                continue
            assert (m["colour"] == "yellow") == risky, (o["asset"], o["pir"], o.get("cloud_risk"), o.get("engagement_risk"))
        else:
            assert m["colour"] == "red" and not m["meets"]


def test_every_requirement_has_a_few_answers_and_sometimes_only_one(scn):
    """Across many games every requirement drawn has at least one collector that meets it on the turn it is
    issued; the most demanding one (PIR-2, target) usually has exactly one; the others usually two or more."""
    counts = {}
    for seed in range(25):
        e = _turn1(scn, seed)
        for p in e.open_pirs():
            n = sum(1 for o in e.turn_options() if o["pir"] == p["id"] and o["match"]["meets"])
            counts.setdefault(p["id"], []).append(n)
    assert all(min(v) >= 1 for v in counts.values()), counts
    assert max(counts["PIR-2"]) == 1                     # only the Reaper from Palawan can target Fiery Cross (v12 too)
    assert min(counts["PIR-1"]) >= 2 and min(counts["PIR-3"]) >= 2


def test_map_payload_carries_match_and_hover_fields(scn):
    e = _turn1(scn)
    P = mapdata.plan_payload(e)
    for o in P["options"]:
        assert o["match"] in ("green", "yellow", "red", "grey")
        assert o["sensor_name"] and o["level"] in ("identify", "classify", "target")
        assert o["need_text"] and "res_text" in o and "arrives" in o and "due" in o
    assert {o["match"] for o in P["options"]} >= {"yellow", "red", "grey"}


def test_board_shows_level_and_matching_collectors(scn):
    e = _turn1(scn)
    B = boarddata.board_payload(e, ()) if hasattr(boarddata, "board_payload") else boarddata.payload(e, ())
    by = {p["id"]: p for p in B["pirs"]}
    assert by["PIR-2"]["level"] == "target" and by["PIR-2"]["needs"].startswith("very high")
    assert [m["asset"] for m in by["PIR-2"]["matches"]] == ["MQ9-3"]
    assert all(m["colour"] in ("green", "yellow") for p in B["pirs"] for m in p["matches"])


def test_views_have_the_new_colours_and_hover_format():
    tm = (WEB / "tacmap.js").read_text()
    assert "MATCH_ST" in tm and "Cannot meet the requirement" in tm and "Unavailable this turn" in tm
    for s in ("'Sensor: '", "'Image quality: '", "This asset can ", "'Risk: '", "Imagery arrives turn ", "required by turn "):
        assert s in tm, s
    assert "' UP'" in tm and "' up'" not in tm
    pb = (WEB / "pirboard.js").read_text()
    assert "pb-lvl" in pb and "matches" in pb


def test_white_cell_paragraph_is_gone_and_comms_are_capitals():
    app = (ROOT / "watchfloor" / "app.py").read_text()
    assert "White Cell situation report" not in app
    assert "White Cell report: collection results" in app and "White Cell report: communications" in app
    assert not re.search(r'\("up" if', app) and '("UP" if' in app


def test_outbrief_charts_from_a_finished_game(scn):
    from watchfloor.session import Session
    from watchfloor.scoring import final_assessment, tempo
    s = Session(scn, 4417, red_policy="rules")
    e = s.engine
    while e.phase != "COMPLETE":
        e.begin_turn(); e.coverage_check()
        items = []
        for p in e.open_pirs():
            best = [o for o in e.turn_options() if o["pir"] == p["id"] and o["match"]["meets"]]
            if best:
                items.append({"option_id": best[0]["option_id"], "pir": p["id"]})
        valid, _ = e.validate_plan(items)
        e.approve_plan("trainee", "modify" if valid else "reject", "test plan", valid or None)
        e.red_move([]); e.adjudicate()
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "test withholds")
        e.end_turn()
    rows = charts.taskings(e)
    assert rows and all(r["source"] and r["result"] and r["gave"] for r in rows)
    svg = charts.sankey_svg(rows)
    assert svg.count("<rect") >= 3 and "<path" in svg and "WHAT IT GAVE YOU" in svg
    fa = final_assessment(e)
    spec = json.loads(charts.score_donut(fa).to_json())
    assert "Points not earned" in json.dumps(spec) or abs(fa["score"] - 100) < 0.5
    assert charts.results_donut(rows) is not None
    tempo(e)                                           # no clock was run in this test: it may be empty
