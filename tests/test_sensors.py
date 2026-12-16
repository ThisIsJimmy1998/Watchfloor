"""What each collector carries (watchfloor/sentry.py): the sensing modes of every aircraft and satellite, the
profiles compiled from them, and what a compiled exercise hands the browser. The rules that use them are the
browser's (frontend/src/sensors.js) and are tested in frontend/tests/modes.test.js."""
import copy

import pytest

from watchfloor import continuous, sentry

RADAR = ("SAR", "ISAR")
# The profiles as every exercise carried them before the sensors were listed apart: the rules still read these
# fields, so the figures of the sensor a profile opens on must come out exactly as they were.
BEFORE = {
    "MQ-9A Reaper": {"close": {"mode": "EO", "gsd": 0.12, "ref_km": 12, "max_km": 60, "night_mode": "IR", "night_gsd": 0.30,
                               "orbit_km": 9, "label": "Close orbit, MTS-B turret"}},
    "MQ-4C Triton": {"standoff": {"mode": "ISAR", "gsd": 2.0, "land_gsd": 8.0, "range_km": 320, "label": "Stand-off, AN/ZPY-3 maritime radar"},
                     "close": {"mode": "EO", "gsd": 0.60, "ref_km": 22, "max_km": 68, "night_mode": "IR", "night_gsd": 1.20,
                               "orbit_km": 15, "label": "Close look, MTS-B turret"}},
    "RQ-4B Global Hawk (Block 40)": {"standoff": {"mode": "SAR", "gsd": 0.60, "range_km": 300, "label": "Stand-off, MP-RTIP imaging radar"}},
    "RQ-170 Sentinel": {"close": {"mode": "EO", "gsd": 0.45, "ref_km": 22, "max_km": 68, "night_mode": "IR", "night_gsd": 0.90,
                                  "orbit_km": 15, "label": "Penetrating orbit, EO/IR full-motion video"}},
    "RQ-180": {"close": {"mode": "SAR", "gsd": 0.30, "range_km": 120, "ref_km": 29, "max_km": 120, "orbit_km": 22,
                         "label": "Penetrating orbit, imaging radar"}},
}
SATELLITES_BEFORE = {"LEGION-4": ("EO", 0.30), "LEGION-6": ("EO", 0.30), "PNEO-4": ("EO", 0.30), "SKYSAT-C3": ("EO", 0.50),
                     "CAPELLA-14": ("SAR", 0.40), "CAPELLA-13": ("SAR", 0.40), "ICEYE-X49": ("SAR", 0.80), "UMBRA-07": ("SAR", 0.35)}


def test_every_aircraft_type_lists_the_sensors_it_carries_with_a_source():
    assert set(sentry.SENSORS) == set(sentry.AIRCRAFT) == set(BEFORE)
    assert {k: [s["mode"] for s in v] for k, v in sentry.SENSORS.items()} == {
        "MQ-9A Reaper": ["EO", "IR", "SAR"],                    # MTS-B turret and AN/APY-8 Lynx radar
        "MQ-4C Triton": ["ISAR", "SAR", "EO", "IR"],            # AN/ZPY-3 radar and MTS-B turret
        "RQ-4B Global Hawk (Block 40)": ["SAR"],                # the MP-RTIP radar alone: the Block 40 has no camera
        "RQ-170 Sentinel": ["EO", "IR"], "RQ-180": ["SAR"]}
    for kind, sensors in sentry.SENSORS.items():
        for s in sensors:
            assert s["label"] and s["source"] and s["gsd"] > 0, (kind, s["mode"])
            if s["mode"] in RADAR:
                assert s["range_km"] > 0 and s["search"] in ("maritimeRadar", "standoffRadar", "radar", "tacticalRadar")
            else:
                assert 0 < s["ref_km"] < s["max_km"] and "search" not in s
    # nothing is published for the two low-observable aircraft, or for the Triton's ground-imaging mode
    for kind in ("RQ-170 Sentinel", "RQ-180"):
        assert all("NOTIONAL" in s["source"] for s in sentry.SENSORS[kind])
    triton = {s["mode"]: s for s in sentry.SENSORS["MQ-4C Triton"]}
    assert "NOTIONAL" in triton["SAR"]["source"] and triton["SAR"]["gsd"] > 2.5, "the strip map stays in the low tier: it detects and no more"
    # the Lynx: the published range and depression limits
    lynx = sentry.SENSORS["MQ-9A Reaper"][2]
    assert (lynx["range_km"], lynx["max_el"], lynx["search"]) == (80, 60, "tacticalRadar")


def test_the_profiles_an_exercise_carries_are_what_they_were():
    for kind, profiles in BEFORE.items():
        assert sentry._profiles(kind) == profiles, kind
        assert list(sentry._profiles(kind)) == list(profiles), "and in the same order"
    world = sentry.build_scenario(42)
    for asset in world["assets"]:
        kind = asset["roster"]["type"]
        assert asset["profiles"] == BEFORE[kind] and asset["sensors"] == sentry.SENSORS[kind]
        assert asset["sensors"] is not sentry.SENSORS[kind], "a copy: an exercise cannot change the table"
        carried = [s["mode"] for s in asset["sensors"]]
        for profile in asset["profiles"].values():
            assert profile["mode"] in carried and profile.get("night_mode", profile["mode"]) in carried


def test_no_satellite_carries_both_a_camera_and_a_radar():
    assert {k: (v["mode"], v["gsd"]) for k, v in sentry.SATELLITE_SENSORS.items()} == SATELLITES_BEFORE
    for sid, spec in sentry.SATELLITE_SENSORS.items():
        assert len(spec["sensors"]) == 1, f"{sid}: one payload"
        only = spec["sensors"][0]
        assert (only["mode"], only["gsd"]) == (spec["mode"], spec["gsd"]) and only["label"] and only["source"]
        other = "radar" if spec["mode"] == "EO" else "optical"
        assert f"no {other}" in only["source"], f"{sid}: the source says it has no {other} payload"
    world = continuous.build_world(42)
    for sat in world["satellites"]:
        assert [s["mode"] for s in sat["sensors"]] == [sat["sensor"]] and sat["sensors"][0]["gsd"] == sat["gsd"]


def test_the_watch_s_own_record_of_each_aircraft_names_every_sensor():
    world = sentry.build_scenario(42)
    notes = {a["roster"]["type"]: a["quality_note"] for a in world["assets"]}
    assert "Lynx" in notes["MQ-9A Reaper"] and "infrared" in notes["MQ-9A Reaper"] and "cannot classify or target" in notes["MQ-9A Reaper"]
    assert "AN/ZPY-3" in notes["MQ-4C Triton"] and "MTS-B" in notes["MQ-4C Triton"]
    assert "No camera" in notes["RQ-4B Global Hawk (Block 40)"]
    assert "No radar" in notes["RQ-170 Sentinel"] and "only sensor" in notes["RQ-180"]
    # the trainer's scenario file is the turn trainer's and is not rewritten
    from watchfloor.scenario import load_scenario
    reaper = next(a for a in load_scenario()["airborne_assets"] if a["type"] == "MQ-9A Reaper")
    assert "not used in this exercise" in reaper["note"]


def test_an_exercise_whose_profile_opens_on_a_sensor_the_aircraft_lacks_is_refused():
    assert continuous.VERSION == "sentry-6"
    scenario = copy.deepcopy(sentry.build_scenario(42))
    continuous._validate(scenario)
    broken = copy.deepcopy(scenario)
    next(a for a in broken["assets"] if a["id"] == "RQ4-1")["profiles"]["standoff"]["mode"] = "EO"
    with pytest.raises(ValueError, match="must open on a sensor"):
        continuous._validate(broken)
    twice = copy.deepcopy(scenario)
    twice["assets"][0]["sensors"].append(dict(twice["assets"][0]["sensors"][0]))
    with pytest.raises(ValueError, match="must open on a sensor"):
        continuous._validate(twice)
