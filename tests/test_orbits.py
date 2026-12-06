"""Orbit layer tests: determinism, provenance, freshness gating, EO daylight, fallback."""
import copy
from datetime import datetime, timedelta, timezone

import pytest

pytest.importorskip("skyfield")
from watchfloor.engine import DETERMINISTIC_KINDS  # noqa: E402
from watchfloor.orbits import (MIN_EL, apply_orbits, compute_passes, load_cache,  # noqa: E402
                                    sun_elevation, tle_epoch, SECTOR_GEO)
from watchfloor.scenario import load_scenario  # noqa: E402
from watchfloor.session import Session, autoplay_turn  # noqa: E402


@pytest.fixture(scope="module")
def tles():
    from watchfloor.orbits import CURRENT
    c = load_cache()
    assert set(CURRENT) <= set(c), "bundled TLE snapshot missing; run python -m watchfloor.orbits"
    return c


def test_windows_come_from_geometry_with_provenance(tles):
    scn = apply_orbits(load_scenario(), "cached", tles=tles)
    m = scn["meta"]
    assert m["orbit_mode"] == "cached" and m["orbit_fingerprint"]
    assert all(v["status"] in ("fresh", "aging") for v in m["orbit_provenance"].values())
    orbital = [w for w in scn["windows"] if w.get("utc")]
    assert orbital and all("Skyfield" in w["geometry"] for w in orbital)
    for w in orbital:
        sensor = next(s["sensor"] for s in scn["satellites"] if s["id"] == w["asset"])
        assert w["elevation"] >= MIN_EL[sensor]
        if sensor == "EO":
            assert w["sun_elevation"] >= 10   # no night EO windows


def test_orbit_windows_are_deterministic(tles):
    a = apply_orbits(load_scenario(), "cached", tles=tles)
    b = apply_orbits(load_scenario(), "cached", tles=copy.deepcopy(tles))
    assert a["windows"] == b["windows"]

    def run(s):
        sess = Session(s, 5, red_policy="rules")
        while sess.engine.phase != "COMPLETE":
            autoplay_turn(sess)
        return sess.log.fingerprint(DETERMINISTIC_KINDS)
    assert run(a) == run(b)


def test_stale_tle_is_flagged_and_falls_back(tles):
    start = max(datetime.fromisoformat(t["epoch"]) for t in tles.values()) + timedelta(days=60)
    scn = apply_orbits(load_scenario(), "cached", start=start, tles=tles)
    assert all(v["status"] == "stale" for v in scn["meta"]["orbit_provenance"].values())
    assert all("precomputed (fallback" in w["geometry"] for w in scn["windows"])
    assert any("LABELLED FALLBACK" in n for n in scn["meta"]["orbit_notes"])


def test_pass_geometry_sane(tles):
    t = tles["CAPELLA-14 (ACADIA-4)"]
    ep = tle_epoch(t["line1"])
    lat, lon = SECTOR_GEO["C"]
    ps = compute_passes(t, lat, lon, ep, ep + timedelta(days=2), 10)
    assert ps and all(10 <= p["elevation"] <= 90 and 500 < p["range_km"] < 3500 for p in ps)   # Capella-14 flies at ~550 km


def test_sun_elevation_day_night():
    noon = datetime(2026, 6, 21, 4, 30, tzinfo=timezone.utc)   # ~local noon at 113E
    night = datetime(2026, 6, 21, 16, 30, tzinfo=timezone.utc)
    assert sun_elevation(15, 113, noon) > 60
    assert sun_elevation(15, 113, night) < -40


def test_orbit_scenario_still_firewalled(tles):
    from watchfloor.scoring import red_violations
    scn = apply_orbits(load_scenario(), "cached", tles=tles)
    sess = Session(scn, 9, red_policy="rules")
    while sess.engine.phase != "COMPLETE":
        autoplay_turn(sess)
    assert red_violations(sess.log) == []
    start = sess.log.find("SESSION_START")[0]["data"]["orbits"]
    assert start["orbit_fingerprint"] == scn["meta"]["orbit_fingerprint"]
