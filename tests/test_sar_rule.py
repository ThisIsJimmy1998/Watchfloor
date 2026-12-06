"""Radar imagery (SAR) can identify; it can never classify or target. Surface-search radar only tracks."""
import pytest

from watchfloor.engine import Engine
from watchfloor.mapdata import CAUSE_TEXT
from watchfloor.orbits import apply_orbits, default_start, load_cache
from watchfloor.scenario import load_scenario


@pytest.fixture(scope="module")
def scn():
    return apply_orbits(load_scenario(), "cached", default_start(load_cache()))


def test_sar_meets_identify_requirements_and_no_others(scn):
    seen = {"identify": 0, "other": 0}
    for seed in range(1, 30):
        e = Engine(scn, seed=seed)
        e.begin_turn()
        for o in e.turn_options():
            if o["sensor"] != "SAR" or o["status"] == "infeasible":
                continue
            lvl = e.pir_level(e.pir(o["pir"]))["level"]
            if lvl == "identify":
                seen["identify"] += 1
                assert o["can_identify"], o
                late = int(e.assets[o["asset"]].get("latency", 0) or 0) > int(e.pir(o["pir"]).get("stale_after", 1))
                assert o["match"]["meets"] is (not late), (o["option_id"], o["match"])
                assert o["match"]["can"] == "identify"
            else:
                seen["other"] += 1
                assert not o["can_identify"] and o["match"]["colour"] == "red", o
                assert "cannot " + lvl in o["match"]["why"]
    assert seen["identify"] and seen["other"], seen


def test_satellite_and_airborne_sar_both_identify(scn):
    e = Engine(scn, seed=7)
    e.begin_turn()
    kinds = {("sat" if o["option_id"] in e.windows else "air") for o in e.turn_options()
             if o["sensor"] == "SAR" and o["can_identify"]}
    assert kinds == {"sat", "air"}, kinds


def test_maritime_search_radar_identifies_large_ships_and_nothing_else(scn):
    e = Engine(scn, seed=7)
    e.begin_turn()
    radar = [o for o in e.turn_options() if o["sensor"] == "RADAR"]
    assert radar
    for o in radar:                                   # the Triton's AN/ZPY-3 with inverse synthetic aperture radar
        p = e.pir(o["pir"])
        ship = (p.get("feature") or {}).get("icon") in ("ship", "warship")
        assert o["can_identify"] == (ship and e.pir_level(p)["level"] == "identify"), o["option_id"]
    assert e.level_of("RADAR", "medium") is None and e.level_of("SAR", "very_high") == "identify"


def test_a_national_sar_pass_produces_identifying_evidence_at_medium_confidence(scn):
    for seed in range(1, 60):
        e = Engine(scn, seed=seed)
        e.begin_turn()
        opts = [o for o in e.turn_options() if o["sensor"] == "SAR" and o["option_id"] in e.windows
                and o["national"] and o["status"] != "infeasible" and o["can_identify"]]
        if not opts:
            continue
        o = opts[0]
        break
    else:
        pytest.skip("no national SAR pass against an identify-level requirement in turn 1 for these seeds")
    p, a = e.pir(o["pir"]), e.assets[o["asset"]]
    c = {"task_id": "T1-1", "pir": p["id"], "asset": a["id"], "sensor": "SAR", "res": o["res"], "turn": 1,
         "kind": "sat"}
    e._make_evidence(c, deceived=False)
    ev = e.s["evidence"][-1]
    assert ev["confidence"] == "medium" and any("identified by size" in l for l in ev["limitations"])
    assert c["identifies"] is (ev["reading"] != "CONSISTENT")


def test_saves_made_under_the_earlier_radar_rule_keep_it():
    import copy
    old = copy.deepcopy(load_scenario())
    old["meta"].pop("sar_rule")
    e = Engine(old, seed=7)
    e.begin_turn()
    sat = [o for o in e.turn_options() if o["sensor"] == "SAR" and o["option_id"] in e.windows]
    assert sat and not any(o["can_identify"] for o in sat)       # satellites could not identify then
    assert e.sar_identifies(e.assets["RQ4-1"], e.pir("PIR-1"))   # the Global Hawk could, for large ships


def test_event_feed_uses_professional_terms():
    text = " ".join(CAUSE_TEXT.values()).lower()
    for slang in ("limp", "got nothing", "bumped", "blinded", "turned back"):
        assert slang not in text
    import pathlib
    src = (pathlib.Path(__file__).parents[1] / "watchfloor" / "mapdata.py").read_text()
    assert "mission-killed but able to self-recover" in src and "limping" not in src
