"""v12: the Triton gets a close camera look; the Global Hawk identifies large ships by radar outline."""
import pytest

from watchfloor.engine import Engine, CLOSE
from watchfloor.orbits import apply_orbits, default_start, load_cache
from watchfloor.scenario import load_scenario
from watchfloor import mapdata, assetdata


@pytest.fixture(scope="module")
def scn():
    return apply_orbits(load_scenario(), "cached", default_start(load_cache()))


def _t1(scn, seed=4417):
    e = Engine(scn, seed)
    e.begin_turn()
    e.coverage_check()
    return e


def test_triton_has_a_close_look_for_every_requirement(scn):
    e = _t1(scn)
    by = {(o["option_id"], o["pir"]): o for o in e.turn_options()}
    for p in e.open_pirs():
        far = by[(f"MQ4C-1@{p['sector']}", p["id"])]
        near = by[(f"MQ4C-1@{p['sector']}{CLOSE}", p["id"])]
        ship = (p.get("feature") or {}).get("icon") in ("ship", "warship") and e.pir_level(p)["level"] == "identify"
        assert far["sensor"] == "RADAR" and far["match"]["meets"] == ship       # its radar identifies large ships only
        assert near["sensor"] == "EO" and near["res"] == "high" and near["close_look"] and near["cloud_risk"] > 0
        assert near["engagement_risk"] >= far["engagement_risk"]
        if scn["sectors"][p["sector"]]["red_a2ad"]:
            assert near["engagement_risk"] > far["engagement_risk"]       # it flies inside the defences
    assert by[("MQ4C-1@C" + CLOSE, "PIR-1")]["match"]["meets"]             # identify
    assert by[("MQ4C-1@D" + CLOSE, "PIR-3")]["match"]["meets"]             # classify
    assert by[("MQ4C-1@A" + CLOSE, "PIR-2")]["match"]["colour"] == "red"   # cannot target


def test_one_triton_one_tasking(scn):
    e = _t1(scn)
    _, rej = e.validate_plan([{"option_id": "MQ4C-1@C" + CLOSE, "pir": "PIR-1"}, {"option_id": "MQ4C-1@C", "pir": "PIR-1"}])
    assert rej and "already tasked" in rej[0]["reason"]


def test_global_hawk_identifies_large_ships_only(scn):
    e = _t1(scn)
    by = {(o["option_id"], o["pir"]): o for o in e.turn_options()}
    assert by[("RQ4-1@C", "PIR-1")]["match"]["meets"] and by[("RQ4-1@C", "PIR-1")]["match"]["can"] == "identify"
    assert by[("RQ4-1@D", "PIR-3")]["match"]["colour"] == "red"   # classify: no
    assert by[("RQ4-1@A", "PIR-2")]["match"]["colour"] == "red"   # target, and radars are not ships
    for p in scn["pir_pool"]:                                    # only ship requirements at identify level
        lvl = {"medium": "identify"}.get(p["min_res"])
        ok = e.sar_identifies(e.assets["RQ4-1"], dict(p, id="X"))
        assert ok == (lvl == "identify"), p["key"]          # radar imagery identifies; it never classifies or targets


def test_adjudication_and_evidence(scn):
    seen = {"close_ok": 0, "close_cloud": 0, "gh_ident": 0, "gh_conf": set()}
    for seed in range(40):
        e = _t1(scn, seed)
        v, _ = e.validate_plan([{"option_id": "MQ4C-1@C" + CLOSE, "pir": "PIR-1"}, {"option_id": "RQ4-1@C", "pir": "PIR-1"}])
        e.approve_plan("trainee", "modify", "v12 test plan", v)
        e.red_move([])
        e.adjudicate()
        for c in e.s["collections"]:
            if c["asset"] == "MQ4C-1":
                seen["close_ok" if c["result"] == "SUCCESS" else "close_cloud" if c.get("cause") == "WEATHER" else "x"] = \
                    seen.get("close_ok" if c["result"] == "SUCCESS" else "close_cloud" if c.get("cause") == "WEATHER" else "x", 0) + 1
                if c["result"] == "SUCCESS":
                    ev = next(x for x in e.s["evidence"] if x["id"] == c["evidence"])
                    assert ev["sensor"] == "EO" and any("close camera look" in l for l in ev["limitations"])
            if c["asset"] == "RQ4-1" and c["result"] == "SUCCESS":
                ev = next(x for x in e.s["evidence"] if x["id"] == c["evidence"])
                seen["gh_conf"].add(ev["confidence"])
                seen["gh_ident"] += bool(ev["identifies"])
    assert seen["close_ok"] > 15 and seen["close_cloud"] >= 1
    assert seen["gh_ident"] > 15 and seen["gh_conf"] == {"medium"}


def test_map_and_asset_cards_describe_both(scn):
    e = _t1(scn)
    P = mapdata.plan_payload(e)
    close = [o for o in P["options"] if o["close_look"]]
    assert close and all(o["asset"] == "MQ4C-1" and o["sensor"] == "EO" for o in close)
    cards = {c["id"]: c for c in assetdata.payload(e)["assets"]}
    tri = dict(r for r in cards["MQ4C"]["in_game"])
    assert "Close look" in tri and "camera" in tri["Close look"]
    assert "Identifies" in dict(r for r in cards["RQ4"]["in_game"])
