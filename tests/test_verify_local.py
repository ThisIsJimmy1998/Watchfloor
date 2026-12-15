"""In-memory fixtures only. No browser, server, cookies or saves."""
import copy
import json

import pytest

from scripts import verify_local as check
from watchfloor.sentry import build_scenario


@pytest.fixture(scope="module")
def roster():
    scenario = build_scenario()
    assets = [{**a, "route": [{}]} for a in scenario["assets"]]
    return {"view": "continuous", "meta": {"fictional": True}, "assets": assets,
            "pirs": scenario["pirs"], "threats": scenario["threats"], "asat": scenario["asat"],
            "doctrine": scenario["doctrine"],
            "satellites": [{"side": "blue", "kind": "satellite", "id": str(i), "route": [{}]} for i in range(8)]}


def test_stale_bundle_stops_before_live_world(monkeypatch):
    paths = []

    def stale(port, path, limit):
        paths.append(path)
        if path == "/continuous.js":
            return b"earlier demo"
        return (check.WEB / check.FILES[path]).read_bytes()

    monkeypatch.setattr(check, "read_local", stale)
    with pytest.raises(ValueError, match="continuous.js"):
        check.verify("http://127.0.0.1:8783", live_world=True)
    assert "/api/world" not in paths


def test_world_get_is_opt_in(monkeypatch, roster):
    paths = []

    def read(port, path, limit):
        assert port == 8783
        paths.append(path)
        if path == "/api/world":
            return json.dumps(roster).encode()
        return (check.WEB / check.FILES[path]).read_bytes()

    monkeypatch.setattr(check, "read_local", read)
    monkeypatch.setattr("watchfloor.continuous.build_world", lambda: roster)
    check.verify("http://localhost:8783/")
    assert paths == list(check.FILES)
    paths.clear()
    check.verify("http://127.0.0.1:8783", live_world=True)
    assert paths == [*check.FILES, "/api/world"]


@pytest.mark.parametrize("defect", ["passenger", "missing roster", "duplicate", "missing satellite", "no truth", "no opfor"])
def test_invalid_camera_or_subject_data_is_rejected(roster, defect):
    world = copy.deepcopy(roster)
    blue = [a for a in world["assets"] if a["side"] == "blue"]
    if defect == "passenger":
        blue[0]["roster"]["type"] = "Passenger jet"
    elif defect == "missing roster":
        blue[0].pop("roster")
    elif defect == "duplicate":
        blue[1]["roster"] = blue[0]["roster"]
    elif defect == "missing satellite":
        world["satellites"].pop()
    elif defect == "no truth":
        world["pirs"][0]["truth"] = ""
    else:
        world["threats"] = []
    with pytest.raises(ValueError):
        check.verify_world(world)


@pytest.mark.parametrize("url", ["https://localhost:8783", "http://127.0.0.1:8783/demo", "http://other:8783"])
def test_only_local_http_origins_are_accepted(url):
    with pytest.raises(ValueError, match="loopback"):
        check.local_port(url)
