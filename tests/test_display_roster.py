"""Display-only roster parity for the two editions."""

import json

import pytest

from watchfloor.continuous_agents import SCENARIO, apply_photo_roster, build_scenario


def test_air_manifest_copies_only_original_display_rows():
    original = json.loads(SCENARIO.with_name("scenario_scs.json").read_text())
    manifest = original["airborne_assets"]
    expected = [{"id": row["id"], "type": row["type"], "class": row["class"], "unmanned": True}
                for row in manifest]
    for seed in (42, 17):
        scenario = build_scenario(seed)
        air = [a for a in scenario["assets"] if a["side"] == "blue" and a["kind"] == "aircraft"]
        assert [a["roster"] for a in air] == expected
        for piece, record in zip(air, manifest, strict=True):
            base = original["bases"][record["base"]]
            assert piece["home"] == {"id": record["base"], "name": base["name"],
                                      "lat": round(base["lat"], 1), "lon": round(base["lon"], 1)}
        assert len(set(a["name"] for a in air)) == len(expected) == 5
        assert len(set(a["id"] for a in air)) == 5
        assert {"B-EO-01", "B-SAR-01", "B-RF-01"} <= {a["id"] for a in air}


def test_camera_roster_excludes_other_traffic_and_preserves_original_slots():
    scenario = build_scenario(42)
    assets = scenario["assets"]
    blue = [a for a in assets if a["side"] == "blue"]
    assert len(blue) == 5
    assert all(a["kind"] == "aircraft" and a["roster"]["unmanned"] for a in blue)
    assert [a["roster"]["class"] for a in blue] == ["MALE"] * 3 + ["HALE"] * 2
    assert all("roster" not in a for a in assets if a["side"] != "blue")
    assert "Satellite cameras move automatically" in scenario["briefing"]["chapters"][0]["body"]
    labels = {a["id"]: (a["name"], a["roster"]["id"]) for a in blue}
    apply_photo_roster(list(reversed(assets)))
    assert labels == {a["id"]: (a["name"], a["roster"]["id"]) for a in blue}
    with pytest.raises(ValueError, match="camera roster"):
        apply_photo_roster(assets + [{"id": "passenger", "kind": "aircraft", "side": "blue"}])


def test_legacy_save_restores_three_camera_labels_without_changing_photo_keys(tmp_path):
    from watchfloor.continuous_server import load_world, save_world

    sources = {"B-EO-01": "Aster 01", "B-SAR-01": "Cirrus 01", "B-RF-01": "Prism 01"}
    world = {
        "view": "continuous", "id": "older-watch", "seed": 42, "duration": 86400,
        "events": [], "commands": [], "collections": [], "satellites": [],
        "meta": {"scenario_id": "CORAL-HORIZON", "ledger_root": "root", "ledger_hash": "root",
                 "committed_time": 0, "playback_time": 382.25, "playback_high_water": 491},
        "assets": [{"id": key, "kind": "aircraft", "name": name, "side": "blue", "route": [{"t": 0}]}
                   for key, name in reversed(sources.items())],
    }
    path = tmp_path / "old-watch.json"
    save_world(world, path)
    original = path.read_bytes()
    restored = load_world(path)
    assert path.read_bytes() == original
    assert restored["meta"] == world["meta"]
    assert restored["id"] == world["id"]
    assert {a["id"]: a["name"] for a in restored["assets"]} == sources
    assert [a["route"] for a in restored["assets"]] == [a["route"] for a in world["assets"]]
    assert [a["displayName"] for a in restored["assets"]] == ["Blue 03", "Blue 02", "Blue 01"]
    assert [a["roster"]["id"] for a in restored["assets"]] == ["RQ4-1", "MQ4C-1", "MQ9-1"]
    assert all(a["home"]["name"] for a in restored["assets"])
    save_world(restored, path)
    assert load_world(path) == restored
    world["satellites"].append({"kind": "aircraft", "side": "blue"})
    save_world(world, path)
    with pytest.raises(ValueError, match="satellite roster"):
        load_world(path)


def test_photo_roster_and_two_shift_brief():
    scenario = build_scenario(42)
    subjects = {a["id"]: a for a in scenario["assets"] if a["side"] == "red"}
    brief = scenario["briefing"]["chapters"][2]
    assert "take a photo in each window" in brief["body"]
    for prefix, slots, name, role in [
        ("R-AIR", [1, 2, 3], "Kestrel", "fighter"),
        ("R-PATROL", [1, 2], "Morrow", "fighter"),
        ("R-SURF", [1, 5], "Onyx", "destroyer"),
        ("R-SOUTH", [1, 4], "Ember", "frigate"),
    ]:
        for slot in slots:
            asset = subjects[f"{prefix}-{slot:02d}"]
            assert asset["name"] == f"{name} {slot:02d}"
            assert asset["role"] == f"{name} {role}"
            assert name in asset["description"] and "Fictional" in asset["description"]
            if role == "fighter":
                assert not asset["cargo"]
                assert "transport" not in asset["description"] and "survey" not in asset["description"]
    assert subjects["R-SURF-02"]["role"] == "surface survey vessel"
    assert subjects["R-SOUTH-02"]["role"] == "regional support vessel"
    chapter = next(p for p in scenario["pirs"] if p["id"] == "PIR-05")
    assert chapter["title"] == "Red fighter patrols"
    assert chapter["question"] == (
        "Photograph the air traffic on both shifts. Record a color frame before 06:00 UTC "
        "and another between 06:00 and 10:00 UTC."
    )
    issue = next(event for event in scenario["events"] if event["id"] == "ISSUE-PIR-05")
    assert issue["detail"] == chapter["question"] and chapter["title"] in issue["title"]
