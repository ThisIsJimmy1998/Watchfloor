"""v12 (second part): six requirements per game, mainland air defences and ASAT, the archive as a baseline, the
the J-20, no option list on the Plan step, interactive outbrief charts."""
import collections
import json
import re
from pathlib import Path

import pytest

from watchfloor.engine import Engine
from watchfloor.orbits import apply_orbits, default_start, load_cache
from watchfloor.scenario import load_scenario
from watchfloor import mapdata, charts

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def scn():
    return apply_orbits(load_scenario(), "cached", default_start(load_cache()))


def test_three_injects_over_turns_two_to_four_random_by_seed(scn):
    cad, keys = collections.Counter(), collections.Counter()
    for s in range(120):
        d = Engine(scn, s).s["drawn_pirs"]
        assert len(d) == 3 and all(2 <= p["issued"] <= 4 for p in d) and len({p["key"] for p in d}) == 3
        assert [p["id"] for p in d] == ["PIR-4", "PIR-5", "PIR-6"]
        cad[tuple(sorted(p["issued"] for p in d))] += 1
        keys.update(p["key"] for p in d)
    assert cad[(2, 3, 4)] > 10 and sum(v for k, v in cad.items() if len(set(k)) == 2) > 30   # one a turn, and bunched
    fixed = {p["question"] for p in scn["pirs"]}                      # a pool entry already issued at the start is never injected again
    assert set(keys) == {p["key"] for p in scn["pir_pool"] if p["question"] not in fixed}
    # the briefing does not announce it
    lines = " ".join(x.get("t") or x.get("text", "") for x in scn["briefing"]["lines"]).lower()
    assert "six requirements" not in lines and "six questions" not in lines and "three more" not in lines


def test_a_full_game_ends_with_six_requirements(scn):
    e = Engine(scn, 7)
    while e.phase != "COMPLETE":
        e.begin_turn(); e.coverage_check()
        e.approve_plan("trainee", "reject", "nothing this turn"); e.red_move([]); e.adjudicate()
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "test withholds")
        e.end_turn()
    assert len(e.all_pirs()) == 6


def test_mainland_threats_reach_hainan_and_fujian(scn):
    e = Engine(scn, 4417)
    e.begin_turn(); e.coverage_check()
    assert {x["id"] for x in e.threats_over("C", ("sam",))} == {"S400-ZJ", "HQ9-XW"}
    assert not e.threats_over("A", ("sam",)) and not e.threats_over("B", ("sam",))
    assert e.asat_threat("EO", "C")["id"] == "LASER-YJ" and e.asat_threat("SAR", "D")["id"] == "JAM-ZZ"
    assert e.asat_threat("EO", "A") is None
    by = {(o["option_id"], o["pir"]): o for o in e.turn_options()}
    reaper_yulin, reaper_bashi = by[("MQ9-1@C", "PIR-1")], by[("MQ9-1@D", "PIR-3")]
    assert reaper_yulin["engagement_risk"] > 0.35 and "on the mainland" in reaper_yulin["tradeoff"]
    assert reaper_bashi["engagement_risk"] == 0.0
    sat = [o for o in e.turn_options() if o["kind"] == "sat" and o["sector"] == "C" and o["sensor"] == "EO"]
    assert sat and all(o["asat_risk"] == 0.2 and "laser dazzle" in o["risk"] for o in sat)


def test_asat_can_blind_a_satellite_and_the_replay_shows_it(scn):
    hit = 0
    for s in range(60):
        e = Engine(scn, s)
        e.begin_turn(); e.coverage_check()
        w = next(o for o in e.turn_options() if o["kind"] == "sat" and o["sector"] == "C" and o["sensor"] == "EO"
                 and o["status"] != "infeasible")
        e.approve_plan("trainee", "own", "optical pass on Yulin", [{"option_id": w["option_id"], "pir": w["pir"]}])
        e.red_move([]); e.adjudicate()
        c = e.s["collections"][0]
        if c.get("cause") == "ASAT":
            hit += 1
            fx = mapdata.replay_payload(e, [1], instructor=True)["turns"][0]["fx"]
            assert any(f["kind"] == "dazzle" and "LASER" in f["label"] for f in fx)
    assert 4 <= hit <= 22                        # 20% of 60


def test_archive_baseline_raises_a_later_radar_look(scn):
    over = {"meta": {"inject_count": [0, 0], "twist_count": [0, 0]}, "cloud_forecast": {"0": {"D": 0.0}}}
    s2 = apply_orbits(load_scenario(overrides=over), "cached", default_start(load_cache()))
    def run(with_archive):
        e = Engine(s2, 3)
        e.begin_turn(); e.coverage_check()
        items = [{"option_id": "MQ4C-1@D", "pir": "PIR-3"}] + ([{"option_id": "ARCHIVE@D", "pir": "PIR-3"}] if with_archive else [])
        e.approve_plan("trainee", "own", "radar on the strait", items)
        e.red_move([]); e.adjudicate()
        return next(x for x in e.s["evidence"] if x["asset"] == "MQ4C-1")
    plain, based = run(False), run(True)
    assert plain["confidence"] == "medium" or plain["confidence"] == "low"
    order = ["low", "medium", "high"]
    assert order.index(based["confidence"]) >= order.index(plain["confidence"])
    assert any("archive baseline" in l for l in based["limitations"])
    assert not any("archive baseline" in l for l in plain["limitations"])


def test_map_payload_and_views_carry_the_new_layers(scn):
    e = Engine(scn, 4417)
    e.begin_turn(); e.coverage_check()
    P = mapdata.plan_payload(e)
    assert {t["kind"] for t in P["threats"]} == {"sam", "asat_laser", "asat_jammer"} and all(t["effect"] for t in P["threats"])
    assert "red_forces" not in P and "red_forces" not in scn                  # v13: the carrier group was removed
    tm = (ROOT / "watchfloor/web/tacmap.js").read_text()
    assert "ICON.j20" in tm and "ICON.fighter = ICON.j20" in tm and "drawThreats" in tm
    assert "drawRedForces" not in tm and "ICON.carrier" not in tm and "OPFOR carrier" not in tm
    laser = re.search(r"asat_laser: \{ col: '(#[0-9a-f]{6})'", tm).group(1)          # v13: the laser reads as hostile
    r, g, b = (int(laser[i:i + 2], 16) for i in (1, 3, 5))
    assert r > 200 and g < 160 and b < 80, laser
    cap = next(m for m in scn["modifier_pool"] if m["key"] == "CAP")
    assert "J-20" in cap["text"]


def test_plan_step_has_no_option_list_and_charts_are_interactive(scn):
    app = (ROOT / "watchfloor/app.py").read_text()
    assert "All collection options" not in app and "Options as a table" not in app
    e = Engine(scn, 4417)
    while e.phase != "COMPLETE":
        e.begin_turn(); e.coverage_check()
        opts = [o for o in e.turn_options() if o["match"]["meets"]]
        v, _ = e.validate_plan([{"option_id": o["option_id"], "pir": o["pir"]} for o in opts[:2]])
        e.approve_plan("trainee", "modify" if v else "reject", "test plan here", v or None); e.red_move([]); e.adjudicate()
        for p in e.due_pirs():
            e.record_product("trainee", p["id"], "WITHHOLD", "test withholds")
        e.end_turn()
    from watchfloor.scoring import final_assessment
    rows = charts.taskings(e)
    for ch in (charts.score_donut(final_assessment(e)), charts.results_donut(rows)):
        spec = json.loads(ch.to_json())
        assert spec["usermeta"]["embedOptions"]["renderer"] == "svg"
        assert "params" in json.dumps(spec) and "pointerover" in json.dumps(spec)
    svg = charts.sankey_svg(rows)
    assert ":has(rect." in svg and "sk-lane" in svg and "pointer-events=\"none\"" in svg
