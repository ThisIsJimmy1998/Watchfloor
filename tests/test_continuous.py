"""The compiled exercise the browser plays: the trainer's own scenario draw laid on a 24-hour clock with
pinned public orbits. The watch itself is adjudicated in the browser and tested there (frontend/tests)."""
import copy
import hashlib
import json
import math
from datetime import timedelta
from pathlib import Path

import pytest

pytest.importorskip("skyfield")
from watchfloor import continuous as c, orbits, risk, sentry, weather  # noqa: E402
from watchfloor.engine import Engine  # noqa: E402
from watchfloor.scenario import load_scenario, prepare_exercise  # noqa: E402

FIXTURES = Path(__file__).resolve().parents[1] / "frontend" / "tests" / "fixtures"


@pytest.fixture
def world():
    return c.build_world(seed=42)


def test_world_is_deterministic_and_all_routes_span_day(world):
    assert world == c.build_world(seed=42)
    assert world["epoch"].endswith("Z")
    assert world["duration"] == 86400
    for asset in world["assets"] + world["satellites"]:
        assert asset["route"][0]["t"] == 0
        assert asset["route"][-1]["t"] == 86400
        assert all(a["t"] < b["t"] for a, b in zip(asset["route"], asset["route"][1:]))
    assert world["id"].startswith("sentry-") and world["meta"]["version"] == c.VERSION
    assert world["id"] != c.build_world(seed=43)["id"]
    assert len(json.dumps(world, allow_nan=False)) < 2_000_000


def test_each_seed_plays_on_its_own_day_within_the_week_after_the_elements():
    """The orbits are the same real ones for every exercise; the seed picks which day they are flown on,
    so two exercises seldom share a pass schedule. The day never runs past the elements' freshness."""
    base = c._orbits()[0]
    days = {}
    for seed in range(1, 31):
        world = c.build_world(seed=seed)
        offset = (c._utc(world["epoch"]) - base).total_seconds() / 86400
        assert offset == int(offset) and 0 <= offset < c.DAY_SPREAD, (seed, offset)
        assert world["epoch"] == c.build_world(seed=seed)["epoch"]
        assert len(world["satellites"]) == 8 and not world["meta"]["orbit_exclusions"]
        assert all(s["provenance"]["status"] in ("fresh", "aging") for s in world["satellites"])
        days[world["epoch"]] = days.get(world["epoch"], 0) + 1
    assert len(days) >= 5, days
    assert max(days.values()) <= 12, days
    # an explicit epoch is honoured whatever the seed, and the pass schedule really differs by day
    pinned = c.build_world(seed=3, epoch=base)
    assert pinned["epoch"] == c._iso(base) == c.build_world(seed=4, epoch=base)["epoch"]
    a, b = sorted(days)[0], sorted(days)[-1]
    track = lambda epoch: [(p["lat"], p["lon"]) for p in c.build_world(seed=1, epoch=epoch)["satellites"][0]["route"][::60]]
    assert track(a) != track(b)
    assert "drawn by the seed" in c.build_world(seed=1)["meta"]["orbit_epoch_policy"]


def test_the_seeded_day_never_makes_an_element_set_stale(monkeypatch):
    monkeypatch.setattr(orbits, "STALE_DAYS", 4.0)
    for seed in range(1, 12):
        world = c.build_world(seed=seed)
        assert len(world["satellites"]) == 8, world["meta"]["orbit_exclusions"]
        assert all(abs(s["provenance"]["age_days"]) + 1 <= 4.0 for s in world["satellites"])


def test_the_watch_has_its_own_laser_risk_and_tight_close_orbits(world):
    lasers = [s for s in world["asat"] if s["kind"] == "asat_laser"]
    assert len(lasers) == 3 and all(s["risk"] == sentry.SITE_RISK["asat_laser"] == 0.45 for s in lasers)
    # the trainer's scenario file is untouched: its lasers keep their own figure
    assert all(x["risk"] < 0.45 for x in load_scenario()["mainland_threats"] if x["kind"] == "asat_laser")
    assert all(s["risk"] == 0.2 for s in world["asat"] if s["kind"] == "asat_jammer")
    for asset in world["assets"]:
        close = asset["profiles"].get("close")
        if not close:
            continue
        elevation = math.degrees(math.atan2(asset["cruise_alt_km"], close["orbit_km"]))
        slant = math.hypot(asset["cruise_alt_km"], close["orbit_km"])
        assert 35 <= elevation <= 50, (asset["id"], elevation)
        assert abs(slant - close["ref_km"]) / close["ref_km"] < 0.05, (asset["id"], slant)
        assert close["max_km"] > 3 * close["orbit_km"]


def test_route_interpolation_crosses_dateline_short_way():
    route = [{"t": 0, "lat": 10, "lon": 179, "alt": 10},
             {"t": 100, "lat": 10, "lon": -179, "alt": 20}]
    halfway = c.position_at(route, 50)
    assert abs(halfway["lon"]) == pytest.approx(180)
    assert halfway["alt"] == 15
    assert c.distance_km(10, 179, halfway["lat"], halfway["lon"]) < 111


def test_orbit_provenance_and_sample_match_real_propagation(world):
    from skyfield.api import wgs84
    assert len(world["satellites"]) == 8
    assert not world["meta"]["orbit_exclusions"]
    sat = world["satellites"][2]
    p = sat["provenance"]
    assert p["status"] in ("fresh", "aging")
    assert p["norad"] == int(p["line1"][2:7])
    assert p["fingerprint"] == hashlib.sha256((p["line1"] + p["line2"]).encode()).hexdigest()
    assert p["sample_seconds"] == 60 and p["source"].startswith("https://celestrak.")
    assert len(sat["route"]) == 1441
    sample = sat["route"][739]
    ts = orbits._ts()
    position = orbits.satellite({"name": sat["name"], "line1": p["line1"], "line2": p["line2"]}, ts).at(
        ts.from_datetime(c._utc(world["epoch"]) + timedelta(seconds=sample["t"])))
    point = wgs84.subpoint_of(position)
    assert sample["lat"] == pytest.approx(point.latitude.degrees, abs=1e-6)
    assert sample["lon"] == pytest.approx(point.longitude.degrees, abs=1e-6)
    assert sample["alt"] == pytest.approx(wgs84.height_of(position).km, abs=1e-4)


def test_invalid_elements_are_excluded_without_substitute(monkeypatch):
    cache = copy.deepcopy(orbits.load_cache())
    entry = cache[orbits.PROXIES["LEGION-4"]]
    entry["line1"] = entry["line1"][:68] + str((int(entry["line1"][68]) + 1) % 10)
    monkeypatch.setattr(orbits, "load_cache", lambda: cache)
    world = c.build_world()
    assert "LEGION-4" not in {s["id"] for s in world["satellites"]}
    excluded = next(e for e in world["meta"]["orbit_exclusions"] if e["id"] == "LEGION-4")
    assert excluded["status"] == "invalid" and "checksum" in excluded["reason"]
    assert len(world["satellites"]) == 7


def test_stale_orbits_are_excluded_for_entire_exercise(world):
    future = c._utc(world["epoch"]) + timedelta(days=60)
    stale = c.build_world(epoch=future)
    assert not stale["satellites"]
    assert len(stale["meta"]["orbit_exclusions"]) == 8
    assert all(e["status"] == "stale" for e in stale["meta"]["orbit_exclusions"])


def test_nonfinite_propagation_is_not_rendered(monkeypatch):
    def bad_track(tle, start, stop, step):
        return [(start, float("nan"), 10, 500)]
    c._track.cache_clear()
    monkeypatch.setattr(orbits, "ground_track", bad_track)
    world = c.build_world()
    assert not world["satellites"]
    assert all("nonfinite" in e["reason"] for e in world["meta"]["orbit_exclusions"])


def test_missing_elements_produces_explicit_deterministic_fallback_day(monkeypatch):
    monkeypatch.setattr(orbits, "load_cache", lambda: {})
    a, b = c.build_world(), c.build_world()
    assert a == b and not a["satellites"]
    assert all(e["status"] == "missing" for e in a["meta"]["orbit_exclusions"])
    assert a["meta"]["provenance"]["orbits"]


def test_the_exercise_is_the_turn_trainers_own_draw(world):
    """The same seed gives the requirements, twists and weather the 2.2.4 engine would deal."""
    scn = prepare_exercise(load_scenario(), 42, "standard")
    eng = Engine(scn, seed=42)
    drawn = {p["id"]: p for p in scn["pirs"]} | {p["id"]: p for p in eng.s["drawn_pirs"]}
    assert {p["id"] for p in world["pirs"]} == set(drawn)
    for pir in world["pirs"]:
        source = drawn[pir["id"]]
        assert pir["key"] == source["key"] and pir["priority"] == source["priority"] and pir["sector"] == source["sector"]
        # what is drawn is the trainer's; when it falls is the watch's own: a starter at the opening, an inject
        # at its seeded minute, each due by the time that follows from what it asks (tests/test_timeline.py)
        assert (pir["issued"] == 0) == (not pir["injected"])
        assert pir["deadline"] == sentry.ltiov(42, pir["key"], pir["priority"], pir["issued"])
        twist = eng.s["twists"].get(pir["id"])
        assert pir["variant"] == (twist["kind"] if twist else "true")
        assert pir["reading"] == sentry.READING[pir["variant"]]
        assert pir["truth"] == (twist or source)["truth"]
    assert world["meta"]["weather_pattern"] == eng.weather()["pattern_name"]
    assert "periods" not in world["meta"] and "period_seconds" not in world["meta"]
    assert world["label"] == "Operation CORAL SENTRY"


@pytest.mark.parametrize("load, count", [("standard", 6), ("heavy", 8)])
def test_requirements_carry_a_site_a_standard_and_a_hidden_truth(load, count):
    world = c.build_world(seed=7, load=load)
    assert len(world["pirs"]) == count and world["meta"]["load"] == load
    assert sum(p["issued"] == 0 for p in world["pirs"]) == count // 2
    for pir in world["pirs"]:
        assert pir["key"] in sentry.SITES and pir["extent_m"] >= 1000
        box = world["weather"]["box"]
        assert box["lat"][0] < pir["lat"] < box["lat"][1] and box["lon"][0] < pir["lon"] < box["lon"][1]
        assert pir["level"] in ("identify", "classify", "target") and pir["min_res"] in ("medium", "high", "very_high")
        assert pir["variant"] in ("true", "benign", "different") and pir["truth"] and pir["finding"]
        assert 0 <= pir["issued"] < pir["deadline"] <= c.DURATION and pir["deadline"] % sentry.LTIOV_STEP == 0
        assert pir["sector"] in world["sectors"] and pir["sector_name"] == world["sectors"][pir["sector"]]["name"]
    injected = [p for p in world["pirs"] if p["issued"] > 0]
    assert injected and all(p["inject_text"] and "LTIOV: D" in p["inject_text"] for p in injected)


def test_different_seeds_deal_different_watches():
    worlds = [c.build_world(seed=s) for s in (1, 2, 3, 4, 5, 6)]
    assert len({tuple(p["key"] for p in w["pirs"]) for w in worlds}) > 2
    assert len({w["meta"]["weather_pattern"] for w in worlds}) > 1
    assert len({tuple(e["key"] for e in w["white_events"]) for w in worlds}) > 2
    assert any(p["variant"] != "true" for w in worlds for p in w["pirs"]), "some questions are wrong"


def test_aircraft_are_tasked_and_satellites_are_not(world):
    aircraft = world["assets"]
    assert [a["name"] for a in aircraft] == ["MQ-9A 01", "MQ-9A 02", "MQ-9A 03", "MQ-4C 01", "RQ-4B 01",
                                             "RQ-170 01", "RQ-180 01"]
    for a in aircraft:
        assert a["kind"] == "aircraft" and a["side"] == "blue" and a["roster"]["unmanned"]
        assert a["profiles"] and a["speed_kmh"] > 100 and a["cruise_alt_km"] > 5 and a["home"]["id"] in world["bases"]
        for profile in a["profiles"].values():
            assert profile["mode"] in ("EO", "SAR", "ISAR") and profile["gsd"] > 0 and profile["label"]
        airborne = a["route"][0]["alt"] > 0
        assert airborne == bool(a["holding"]), "only the high-altitude aircraft start on a holding orbit"
    assert {a["id"] for a in aircraft if a["holding"]} == {"MQ4C-1", "RQ4-1"}
    for s in world["satellites"]:
        assert s["kind"] == "satellite" and s["sensor"] in ("EO", "SAR") and s["gsd"] > 0
        assert isinstance(s["national"], bool) and "profiles" not in s
    assert sum(s["national"] for s in world["satellites"]) == 4
    assert world["meta"]["rules"]["satellite_min_elevation"] == {"EO": orbits.MIN_EL["EO"], "SAR": orbits.MIN_EL["SAR"]}


def test_two_low_observable_aircraft_join_the_watch_and_not_the_trainer(world):
    """One RQ-170 and one RQ-180 are added by sentry.py as data. The trainer's roster is untouched, and
    risk.py prices them through the susceptibility it already had."""
    trainer = load_scenario()["airborne_assets"]
    assert len(trainer) == 5 and not any(a["type"].startswith(("RQ-170", "RQ-180")) for a in trainer)
    by_id = {a["id"]: a for a in world["assets"]}
    assert [a["id"] for a in world["assets"]][:5] == [a["id"] for a in trainer], "the trainer's five come first"
    rq170, rq180, reaper, hale = (by_id[k] for k in ("RQ170-1", "RQ180-1", "MQ9-1", "RQ4-1"))
    assert (rq170["roster"]["type"], rq180["roster"]["type"]) == ("RQ-170 Sentinel", "RQ-180")
    for a in (rq170, rq180):
        assert not a["holding"] and a["route"][0]["alt"] == 0, "both start on the ground"
        assert a["turnaround_hours"] > hale["turnaround_hours"] and list(a["profiles"]) == ["close"]
        assert "training value" in a["description"]
    # scarce, slow to turn round, and one far from the theatre
    assert rq170["home"]["id"] == "BASA" and rq180["home"]["id"] == "ANDERSEN"
    assert rq170["endurance_hours"] == 6 and rq180["endurance_hours"] is None and reaper["endurance_hours"] is None
    assert "never been officially acknowledged" in rq180["description"]
    assert any("RQ-180" in line and "representative" in line for line in world["meta"]["assumptions"])
    # the sensors: video that classifies but does not target, and a radar that only ever identifies
    video, radar = rq170["profiles"]["close"], rq180["profiles"]["close"]
    tiers = world["meta"]["res_tiers"]
    assert video["mode"] == "EO" and video["night_mode"] == "IR" and "high" in tiers and 0.4 <= video["gsd"] <= 1
    assert video["gsd"] > reaper["profiles"]["close"]["gsd"], "coarser than the Reaper's turret from its close orbit"
    assert radar["mode"] == "SAR" and radar["gsd"] <= hale["profiles"]["standoff"]["gsd"]
    # the existing engagement rule, with nothing added to it: risk scales with the aircraft's own exposure
    assert rq180["susceptibility"] < rq170["susceptibility"] < hale["susceptibility"] < reaper["susceptibility"] == 1.0
    sam = next(t for t in world["threats"] if t["id"] == "HQ9-FC")
    over = (sam["lat"], sam["lon"])
    base = risk.engagement([sam], over, 0.45)["p"]
    for a in (rq170, rq180):
        mine = risk.engagement([sam], over, 0.45, a["susceptibility"])
        assert mine["p"] == pytest.approx(base * a["susceptibility"], abs=1e-4) and 0 < mine["p"] < base / 3
        assert f"aircraft {a['susceptibility']:.2f}" in risk.explain_engagement(mine)


def test_the_browser_risk_reference_is_the_python_rule(world):
    """The browser re-implements risk.py. Its test compares against these stored values for every aircraft
    over every defended sector, so they must be what risk.py computes for today's exercise."""
    reference = json.loads((FIXTURES / "risk-reference.json").read_text())
    by_id = {a["id"]: a for a in world["assets"]}
    assert {r["asset"] for r in reference} == set(by_id)
    assert {r["sector"] for r in reference} == {k for k, s in world["sectors"].items() if s["defended"]}
    for row in reference:
        sector, asset = world["sectors"][row["sector"]], by_id[row["asset"]]
        assert row["susceptibility"] == asset["susceptibility"] and row["willingness"] == sector["willingness"]
        e = risk.engagement(world["threats"], (sector["lat"], sector["lon"]), sector["willingness"], asset["susceptibility"])
        assert e["p"] == pytest.approx(row["p"], abs=1e-12)
        assert [x["id"] for x in e["parts"]] == row["systems"]


def test_opfor_white_cell_comms_and_briefing_come_with_the_exercise(world):
    assert world["threats"] and all(t["range_km"] > 0 and 0 < t["pk"] <= 1 for t in world["threats"])
    kinds = {s["kind"] for s in world["asat"]}
    assert kinds == {"asat_laser", "asat_jammer"}
    assert set(world["event_systems"]) == {"CAP", "SAM_MOVE", "PICKET"}
    assert set(world["comms"]["channels"]) == {"PRIMARY", "ALTERNATE", "COURIER"}
    assert world["comms"]["channels"]["COURIER"]["delay_hours"] == 6 and "delay" not in world["comms"]["channels"]["COURIER"]
    doctrine = world["doctrine"]
    assert len(doctrine["stages"]) == 3 and doctrine["moves"] and doctrine["lines"] and doctrine["sources"]
    assert world["meta"]["red_capacity"] == 3 and world["meta"]["escalations"] == 2
    assert world["white_events"] and all(0 < e["t"] < c.DURATION and "period" not in e and e["title"] and e["text"] for e in world["white_events"])
    speakers = world["briefing"]["speakers"]
    assert [s["name"] for s in speakers] == ["Capt. Mina Chen", "Maj. Eli Brooks", "Lt. Anika Rao"]
    assert all(len(s["line"]) > 120 for s in speakers)
    assert world["meta"]["fictional"] is True and "FICTIONAL" in world["meta"]["classification"]


def test_the_browser_weather_reference_is_the_python_field():
    """The browser re-implements the cloud field. Its test compares against these stored values,
    so they must be what weather.py computes today."""
    reference = json.loads((FIXTURES / "weather-reference.json").read_text())
    assert set(reference) == {"42", "7", "73"}
    for seed, case in reference.items():
        wx = case["wx"]
        for (lat, lon, hours), density, fraction in zip(case["points"], case["density"], case["fraction"]):
            assert float(weather.density(wx, int(seed), lat, lon, hours)) == pytest.approx(density, abs=1e-12)
            assert weather.cloud_fraction(wx, int(seed), lat, lon, hours) == pytest.approx(fraction, abs=1e-12)
    assert weather.cflos(0.5, 30) == pytest.approx((1 - 0.5) ** (1 + 0.5 * math.tan(math.radians(60))))


def test_the_browser_fixture_has_the_shape_of_a_current_exercise(world):
    """frontend/tests/fixtures/world-42.json is a stored exercise. Its values age with the orbit data,
    but its fields must be the ones build_world hands the browser now."""
    fixture = json.loads((FIXTURES / "world-42.json").read_text())
    assert fixture["meta"]["version"] == c.VERSION and fixture["seed"] == 42
    assert set(fixture) == set(world)
    assert set(fixture["meta"]) == set(world["meta"])
    for key in ("pirs", "assets", "satellites", "threats", "asat", "white_events"):
        assert set(fixture[key][0]) == set(world[key][0]), key
    assert [p["key"] for p in fixture["pirs"]] == [p["key"] for p in world["pirs"]]
