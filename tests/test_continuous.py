"""Continuous exercise invariants: pinned orbits, immutable history and adjudication."""
import copy
import hashlib
import json
from datetime import timedelta

import pytest

pytest.importorskip("skyfield")
from watchfloor import continuous as c, orbits  # noqa: E402


@pytest.fixture
def world():
    return c.build_world(seed=42)


@pytest.fixture
def collection_world(world):
    """An intentionally simple fictional exercise isolates authoritative rules."""
    world["assets"] = [{"id": "TEST-RF", "name": "Test observer", "kind": "aircraft", "side": "blue",
                        "sensor": "RF", "sensor_range_km": 180,
                        "route": [{"t": 0, "lat": 15, "lon": 115, "alt": 12},
                                  {"t": c.DURATION, "lat": 15, "lon": 115, "alt": 12}]}]
    world["pirs"] = [{"id": "TEST-PIR", "title": "Fictional training requirement", "question": "What changed?",
                      "priority": 1, "lat": 15, "lon": 115, "issued": 0, "deadline": c.DURATION,
                      "category": "training"}]
    world["events"] = []
    world["weather"] = []
    return world


def command(t=1000, nonce="one", asset="TEST-RF"):
    return {"t": t, "asset": asset, "pir": "TEST-PIR", "nonce": nonce}


def test_world_is_deterministic_and_all_routes_span_day(world):
    assert world == c.build_world(seed=42)
    assert world["epoch"].endswith("Z")
    assert world["duration"] == 86400
    for asset in world["assets"] + world["satellites"]:
        assert asset["route"][0]["t"] == 0
        assert asset["route"][-1]["t"] == 86400
        assert all(a["t"] < b["t"] for a, b in zip(asset["route"], asset["route"][1:]))
    ids = [event["id"] for event in world["events"]]
    assert len(ids) == len(set(ids))
    assert world["events"] == sorted(world["events"], key=lambda e: (e["t"], e["id"]))
    json.dumps(world, allow_nan=False)


def test_rewind_is_seek_deterministic_and_does_not_mutate(world):
    before = copy.deepcopy(world)
    original = c.snapshot(world, 12000)
    for t in (12001, 80000, 450, 86400, 0, 31500):
        c.snapshot(world, t)
    assert c.snapshot(world, 12000) == original
    assert world == before


def test_state_does_not_depend_on_render_frame_progress(world):
    # Different query frequency/history must not cause AI/event/weather rerolls.
    for frames in (30, 60, 144):
        for frame in range(1, frames + 1):
            c.snapshot(world, 3600 * frame / frames)
        assert c.snapshot(world, 3600)["state_hash"] == c.snapshot(world, 3600.0)["state_hash"]
    assert not world["commands"]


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


def test_collection_is_immutable_and_only_reveals_result_when_delivered(collection_world):
    before = copy.deepcopy(collection_world)
    after = c.issue_collection(collection_world, command())
    assert collection_world == before and len(after["collections"]) == 1
    job = after["collections"][0]
    assert c.snapshot(after, 999)["collections"] == []
    pending = c.snapshot(after, 1000)["collections"][0]
    assert pending["status"] == "collecting" and "result" not in pending
    done = c.snapshot(after, job["completed_at"])
    assert done["collections"][0]["status"] == "complete"
    assert done["pirs"][0]["status"] == "answered"
    assert c.snapshot(after, 999)["state_hash"] == c.snapshot(before, 999)["state_hash"]
    assert c.snapshot(after, 999)["read_only"]
    assert c.validate_ledger(after)


def test_duplicate_nonce_and_rewriting_past_are_rejected(collection_world):
    after = c.issue_collection(collection_world, command())
    with pytest.raises(ValueError, match="Duplicate"):
        c.issue_collection(after, command(t=1400))
    with pytest.raises(ValueError, match="read-only"):
        c.issue_collection(after, command(t=999, nonce="two"))
    with pytest.raises(ValueError, match="resetting"):
        c.issue_collection(after, command(t=1001, nonce="two"))
    second = c.issue_collection(after, command(t=1400, nonce="two"))
    assert len(second["collections"]) == 2
    assert c.validate_ledger(second)


def test_saved_ledger_replays_and_detects_modified_outcomes(collection_world):
    committed = c.issue_collection(collection_world, command())
    loaded = json.loads(json.dumps(committed))
    assert c.validate_ledger(loaded)
    assert c.snapshot(loaded, 1500) == c.snapshot(committed, 1500)
    loaded["collections"][0]["result"]["confidence"] = 1
    assert not c.validate_ledger(loaded)
    changed_event = copy.deepcopy(committed)
    changed_event["events"][-1]["detail"] = "Changed delivery"
    assert not c.validate_ledger(changed_event)


@pytest.mark.parametrize("override,match", [
    ({"t": float("nan")}, "finite"), ({"t": float("inf")}, "finite"),
    ({"t": True}, "finite"), ({"t": -1}, "24-hour"), ({"t": 86401}, "24-hour"),
    ({"asset": "missing"}, "Unknown"), ({"pir": "missing"}, "Unknown"),
    ({"nonce": ""}, "nonce"), ({"nonce": "<script>"}, "nonce"),
    ({"t": 86399}, "deadline"),
])
def test_collection_input_validation(collection_world, override, match):
    with pytest.raises(ValueError, match=match):
        c.issue_collection(collection_world, {**command(), **override})


def test_collection_rejects_out_of_range_and_nonblue_assets(collection_world):
    collection_world["pirs"][0]["lat"] = -30
    with pytest.raises(ValueError, match="sensor range"):
        c.issue_collection(collection_world, command())
    collection_world["pirs"][0]["lat"] = 15
    collection_world["assets"][0]["side"] = "red"
    with pytest.raises(ValueError, match="blue collection"):
        c.issue_collection(collection_world, command())


def test_white_cell_effects_apply_and_recover_at_exact_boundary(collection_world):
    collection_world["events"] = [{"id": "outage", "t": 1000, "end": 2000,
                                  "effects": [{"type": "availability", "operation": "set", "value": False,
                                               "start": 1000, "end": 2000, "target": {"asset": "TEST-RF"}}]}]
    with pytest.raises(ValueError, match="unavailable"):
        c.issue_collection(collection_world, command(t=1999))
    after = c.issue_collection(collection_world, command(t=2000))
    assert after["collections"][0]["result"]["quality"] > 0.6
    collection_world["events"][0]["effects"][0] = {
        "type": "sensor_quality", "operation": "multiply", "value": 0.5,
        "target": {"sensor": "RF"}, "start": 1000, "end": 2000, "reason": "Synthetic interference"}
    degraded = c.issue_collection(collection_world, command())
    assert degraded["collections"][0]["result"]["quality"] == pytest.approx(0.345)


def test_outage_wholly_inside_exposure_is_not_missed(collection_world):
    collection_world["events"] = [{"id": "brief-outage", "t": 1010, "end": 1020,
                                  "effects": [{"type": "availability", "operation": "set", "value": False,
                                               "start": 1010, "end": 1020, "target": {"asset": "TEST-RF"}}]}]
    with pytest.raises(ValueError, match="unavailable"):
        c.issue_collection(collection_world, command(t=1000))
    # The RF exposure ends exactly at the outage's start; it is not interrupted.
    assert c.issue_collection(collection_world, command(t=970))["collections"]


def test_snapshot_reconstructs_material_status_without_future_changes(collection_world):
    collection_world["assets"][0]["status_timeline"] = [
        {"t": 0, "state": "handling", "cargo_units": 12},
        {"t": 2000, "state": "transit", "cargo_units": 0}]
    before = c.snapshot(collection_world, 1999)["assets"][0]
    after = c.snapshot(collection_world, 2000)["assets"][0]
    assert before["state"] == "handling" and before["cargo_units"] == 12
    assert after["state"] == "transit" and after["cargo_units"] == 0
    assert "status_timeline" not in before


def test_optical_daylight_and_cloud_rules(collection_world):
    asset = collection_world["assets"][0]
    asset["sensor"] = "EO"
    night = next(t for t in range(0, 85000, 3600)
                 if orbits.sun_elevation(15, 115, c._utc(collection_world["epoch"]) + timedelta(seconds=t)) < 0)
    with pytest.raises(ValueError, match="daylight"):
        c.issue_collection(collection_world, command(t=night))
    day = next(t for t in range(0, 85000, 3600)
               if orbits.sun_elevation(15, 115, c._utc(collection_world["epoch"]) + timedelta(seconds=t)) > 20)
    collection_world["weather"] = [{"id": "test-cloud", "lat": 15, "lon": 115, "intensity": 0.95,
                                    "radius_km": 100, "alt": 8, "velocity_lat": 0, "velocity_lon": 0}]
    with pytest.raises(ValueError, match="cloud"):
        c.issue_collection(collection_world, command(t=day))
    asset["sensor"] = "SAR"
    assert c.issue_collection(collection_world, command(t=night))["collections"][0]["result"]["quality"] > 0.7


def test_satellite_collection_uses_pinned_elements_not_cache_or_browser_position(collection_world, monkeypatch):
    sat = next(s for s in collection_world["satellites"] if s["sensor"] == "SAR")
    point = sat["route"][0]
    collection_world["pirs"][0].update(lat=point["lat"], lon=point["lon"])
    monkeypatch.setattr(orbits, "load_cache", lambda: pytest.fail("A saved collection must use its pinned elements"))
    after = c.issue_collection(collection_world, {**command(t=0, asset=sat["id"]), "quality": 1,
                                                 "lat": 0, "lon": 0, "confidence": 1})
    result = after["collections"][0]["result"]
    assert result["geometry"]["elevation"] > 60
    assert "SGP4" in result["geometry"]["method"]
    assert result["confidence"] < 1
    collection_world["pirs"][0].update(lat=-point["lat"], lon=c._wrap(point["lon"] + 180))
    with pytest.raises(ValueError, match="no access"):
        c.issue_collection(collection_world, command(t=0, asset=sat["id"]))


def test_world_exposes_explicit_requirement_evidence_rules(world):
    expected = {"EO": ["EO"], "SAR": ["EO", "SAR"], "RF": ["RF"]}
    for pir in world["pirs"]:
        assert pir["evidence_requirements"] == {
            "accepted_sensors": expected[pir["preferred_sensor"]],
            "minimum_confidence": 0.6, "minimum_observations": 1}


def test_delivered_partial_result_does_not_stay_collecting(collection_world):
    collection_world["events"] = [{"id": "low-confidence", "t": 0, "end": c.DURATION,
                                  "effects": [{"type": "confidence", "operation": "multiply", "value": 0.5,
                                               "start": 0, "end": c.DURATION, "target": {"pir": "TEST-PIR"}}]}]
    first = c.issue_collection(collection_world, command())
    delivered_at = first["collections"][0]["completed_at"]
    assert c.snapshot(first, delivered_at - 1)["pirs"][0]["status"] == "collecting"
    delivered = c.snapshot(first, delivered_at)["pirs"][0]
    assert delivered["status"] == "partial"
    assert delivered["evidence_count"] == 1 and delivered["qualifying_evidence_count"] == 0
    assert not delivered["answer_supported"]
    second = c.issue_collection(first, command(t=1400, nonce="second"))
    assert c.snapshot(second, 1400)["pirs"][0]["status"] == "collecting"
    assert c.snapshot(second, second["collections"][-1]["completed_at"])["pirs"][0]["status"] == "partial"
    assert c.snapshot(second, c.DURATION)["pirs"][0]["status"] == "expired"


def test_rf_context_does_not_answer_visual_requirement(collection_world):
    collection_world["pirs"][0]["preferred_sensor"] = "EO"
    optical = copy.deepcopy(collection_world["assets"][0])
    optical.update(id="TEST-EO", sensor="EO")
    collection_world["assets"].append(optical)
    radio = c.issue_collection(collection_world, command())
    job = radio["collections"][0]
    assert job["result"]["confidence"] >= 0.6
    assert not job["result"]["supports_requirement"]
    assert "needs EO evidence" in job["result"]["explanation"]
    pir = c.snapshot(radio, job["completed_at"])["pirs"][0]
    assert pir["status"] == "partial" and not pir["answer_supported"]
    assert pir["confidence"] == job["result"]["confidence"]  # Context evidence remains visible.
    day = next(t for t in range(2000, 84000, 900)
               if orbits.sun_elevation(15, 115, c._utc(radio["epoch"]) + timedelta(seconds=t)) > 20)
    imaged = c.issue_collection(radio, command(t=day, nonce="optical", asset="TEST-EO"))
    done = c.snapshot(imaged, imaged["collections"][-1]["completed_at"])["pirs"][0]
    assert done["status"] == "answered" and done["answer_supported"]
    assert done["evidence_count"] == 2 and done["qualifying_evidence_count"] == 1
    assert c.validate_ledger(imaged)


def test_explicit_evidence_rule_requires_multiple_delivered_observations(collection_world):
    collection_world["pirs"][0].update(preferred_sensor="EO", evidence_requirements={
        "accepted_sensors": ["RF"], "minimum_confidence": 0.65, "minimum_observations": 2})
    first = c.issue_collection(collection_world, command())
    assert c.snapshot(first, 1100)["pirs"][0]["status"] == "partial"
    second = c.issue_collection(first, command(t=1400, nonce="second"))
    waiting = c.snapshot(second, 1499)["pirs"][0]
    assert waiting["status"] == "collecting" and waiting["qualifying_evidence_count"] == 1
    delivered = c.snapshot(second, 1500)["pirs"][0]
    assert delivered["status"] == "answered" and delivered["qualifying_evidence_count"] == 2
    assert c.snapshot(second, 1100)["pirs"][0]["status"] == "partial"


@pytest.mark.parametrize("rule", [
    {"accepted_sensors": []}, {"accepted_sensors": ["RF", "RF"]},
    {"accepted_sensors": ["UNKNOWN"]}, {"minimum_confidence": 0},
    {"minimum_confidence": float("nan")}, {"minimum_observations": 0},
    {"minimum_observations": True},
])
def test_invalid_evidence_requirements_fail_closed(collection_world, rule):
    collection_world["pirs"][0]["evidence_requirements"] = rule
    with pytest.raises(ValueError, match="PIR"):
        c.issue_collection(collection_world, command())
