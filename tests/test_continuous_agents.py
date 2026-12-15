"""Behavioral invariants for the fictional continuous Red/White timeline."""
import copy
import json

import pytest

from watchfloor.continuous_agents import (
    DURATION, EFFECT_TYPES, RED_TOOLS, build_scenario, decide_red, distance_km,
    red_observation, validate_scenario,
)


@pytest.fixture(scope="module")
def scenario():
    return build_scenario(42)


def test_repeatable_and_seed_changes_motion(scenario):
    assert scenario == build_scenario(42)
    other = build_scenario(43)
    assert scenario["assets"][0]["route"] != other["assets"][0]["route"]
    assert scenario["weather"] != other["weather"]
    assert len(other["assets"]) == len(scenario["assets"])
    json.dumps(scenario, allow_nan=False)


def test_build_returns_independent_objects(scenario):
    altered = build_scenario(42)
    altered["assets"][0]["route"][0]["lat"] = -50
    altered["weather"][0]["intensity"] = 0
    assert scenario == build_scenario(42)


def test_every_route_moves_and_spans_day_with_speed_limits(scenario):
    for asset in scenario["assets"]:
        route = asset["route"]
        assert route[0]["t"] == 0
        assert route[-1]["t"] == DURATION
        traveled = 0
        for a, b in zip(route, route[1:]):
            dt = b["t"] - a["t"]
            assert dt > 0
            km = distance_km(a, b)
            assert km * 3600 / dt <= asset["max_speed_kmh"] + 0.02
            assert abs(a["alt"] - b["alt"]) * 1000 / dt <= 4.001
            traveled += km
        assert traveled > 100
        assert all(8 <= p["lat"] <= 21 and 109 <= p["lon"] <= 121 for p in route)


def test_red_observation_firewall_and_no_nested_state_leak():
    own = {"id": "R-ONE", "kind": "transport", "cargo_units": 12, "hold_until": 0,
           "state": "transit", "blue_plan": {"secret": "must never cross"},
           "collections": [{"secret": "must never cross"}], "pirs": ["secret"],
           "mission": {"blue_plan": "must never cross"}, "leg": {"secret": "must never cross"}}
    weather = {"id": "WX-CLEAR", "intensity": 0, "blue_tasks": "must never cross"}
    obs = red_observation(own, weather, 100)
    assert "must never cross" not in json.dumps(obs)
    normal = decide_red(obs)
    dirty = copy.deepcopy(obs)
    dirty.update(blue_plan=["COLLECT R-ONE"], future_injects=["outage"])
    dirty["own"]["blue_plan"] = {"target": "R-ONE"}
    dirty["weather"]["blue_plan"] = ["secret"]
    assert decide_red(dirty) == normal
    assert set(normal["observation"]) == {"t", "own", "weather"}


def test_weather_and_own_maintenance_change_actual_policy():
    own = {"id": "R-ONE", "kind": "ship", "hold_until": 0, "state": "transit"}
    fair = decide_red(red_observation(own, {"intensity": 0}, 300))
    storm = decide_red(red_observation(own, {"intensity": 0.8}, 300))
    assert fair["tool"] == "navigate"
    assert storm["tool"] == "weather_slow"
    assert storm["speed_factor"] < fair["speed_factor"]
    own["maintenance_until"] = 1200
    maintenance = decide_red(red_observation(own, {"intensity": 0}, 300))
    assert maintenance["tool"] == "maintenance_check"
    assert maintenance["speed_factor"] == 0


def test_decisions_have_evidence_and_actions_really_change_routes(scenario):
    assets = {a["id"]: a for a in scenario["assets"]}
    decisions = [e for e in scenario["events"] if e["kind"] == "red_decision"]
    tools = {event["tool"] for event in decisions}
    assert tools == set(RED_TOOLS)
    for event in decisions:
        assert assets[event["asset"]]["side"] == "red"
        assert event["observations"][0]["own"]["id"] == event["asset"]
        assert event["agent_mode"] == "scripted finite-state actor"
        if event["state_change"]["speed_factor"] == 0:
            route = assets[event["asset"]]["route"]
            index = next(i for i, p in enumerate(route) if p["t"] == event["t"])
            assert distance_km(route[index], route[index + 1]) == 0
        if event["tool"] == "publish_manifest":
            assert event["public_manifest"]["reported_at"] == event["t"]


def test_cargo_changes_after_handling_and_aircraft_recover(scenario):
    cargo = [a for a in scenario["assets"] if a["side"] == "red" and a["kind"] in ("transport", "logistics")]
    assert any(len({s["cargo_units"] for s in a["status_timeline"]}) > 1 for a in cargo)
    aircraft = [a for a in scenario["assets"] if a["side"] == "red" and a["kind"] == "aircraft"]
    for asset in aircraft:
        assert any(s["state"] == "recovering" and s["t"] > 0 for s in asset["status_timeline"])
        for a, b in zip(asset["route"], asset["route"][1:]):
            if a["alt"] > 0.01 and b["alt"] > 0.01:
                assert distance_km(a, b) > 0  # No stationary fixed-wing hovering.


def test_white_effects_dependencies_recovery_and_real_priority_changes(scenario):
    events = {e["id"]: e for e in scenario["events"]}
    pirs = {p["id"]: p for p in scenario["pirs"]}
    white = [e for e in events.values() if e["kind"] == "white_inject"]
    assert len(white) >= 12
    for event in white:
        assert event["effects"]
        assert events[event["id"] + "-RECOVERY"]["t"] == event["end"]
        for dependency in event["dependencies"]:
            assert events[dependency]["end"] <= event["t"]
        for effect in event["effects"]:
            assert effect["type"] in EFFECT_TYPES
            assert effect["start"] == event["t"] < effect["end"] == event["end"]
            assert effect["target"]
            if effect["type"] == "priority":
                assert effect["value"] < pirs[effect["target"]["pir"]]["priority"]
            elif effect["type"] == "availability":
                assert effect["value"] is False
            else:
                assert 0 < effect["value"] < 1


def test_pirs_are_dynamic_diverse_and_referenced(scenario):
    pirs = scenario["pirs"]
    assert len(pirs) >= 14
    assert len({p["category"] for p in pirs}) >= 10
    assert any(p["issued"] == 0 for p in pirs)
    assert any(p["issued"] > 12 * 3600 for p in pirs)
    for pir in pirs:
        assert 0 <= pir["issued"] < pir["deadline"] <= DURATION
        assert all(any(a["id"] == target for a in scenario["assets"]) for target in pir["assets"])
        assert any(e["id"] == f"ISSUE-{pir['id']}" and e["t"] == pir["issued"] for e in scenario["events"])
    assert scenario["events"] == sorted(scenario["events"], key=lambda e: (e["t"], e["id"]))
    assert all("no live LLM" in status for status in scenario["meta"]["agent_status"].values())


@pytest.mark.parametrize("defect", ["speed", "time", "reference", "effect", "dependency"])
def test_validation_rejects_corrupt_payload(scenario, defect):
    damaged = copy.deepcopy(scenario)
    if defect == "speed":
        damaged["assets"][0]["route"][1]["lat"] += 2
    elif defect == "time":
        damaged["assets"][0]["route"][1]["t"] = 0
    elif defect == "reference":
        damaged["pirs"][0]["assets"].append("MISSING")
    else:
        inject = next(e for e in damaged["events"] if e["kind"] == "white_inject")
        if defect == "effect":
            inject["effects"][0]["end"] = DURATION + 1
        else:
            inject["dependencies"] = ["UNKNOWN"]
    with pytest.raises(ValueError):
        validate_scenario(damaged)


def test_white_desks_only_respond_to_observed_activity(scenario):
    from watchfloor.continuous_agents import _white_responses
    events = {e["id"]: e for e in scenario["events"]}
    responses = [e for e in events.values() if e.get("trigger_id")]
    assert responses and len({e["pir"] for e in responses}) == len(responses)
    for response in responses:
        cause = events[response["trigger_id"]]
        assert cause["kind"] == "red_decision"
        assert response["t"] == cause["t"] + 300
        assert response["end"] == response["t"] + 1800
    assert not _white_responses([e for e in events.values() if e["side"] != "red"], scenario["pirs"])
