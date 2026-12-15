"""The player download is a public history, independent of the private save."""
import copy
import json

import pytest

pytest.importorskip("streamlit")
from streamlit.testing.v1 import AppTest  # noqa: E402

from watchfloor import continuous_app as live  # noqa: E402


@pytest.fixture
def world():
    return {
        "id": "private-hash", "seed": 42, "epoch": "2026-12-14T00:00:00Z",
        "meta": {"playback_time": 30, "playback_high_water": 100, "ledger_hash": "private"},
        "commands": [{"nonce": "private"}],
        "assets": [{"id": "R-SURF-01", "side": "red", "name": "Cinder 01", "route": ["private"]}],
        "satellites": [{"id": "B-01", "side": "blue", "route": ["private"]}],
        "pirs": [{"id": "PIR-01", "issued": 0, "deadline": 60, "title": "Cargo", "assets": ["R-SURF-01"]},
                 {"id": "PIR-02", "issued": 80, "deadline": 120, "title": "Future"}],
        "events": [
            {"id": "RED-01", "kind": "red_decision", "t": 1, "side": "red", "title": "Cinder 01"},
            {"id": "hidden", "kind": "white_inject", "t": 2, "side": "white",
             "effects": [{"type": "availability", "target": {"asset": "R-SURF-01"}}]},
            {"id": "DESK", "kind": "white_inject", "t": 5, "side": "white", "trigger_id": "RED-01",
             "title": "Cinder 01", "detail": "private", "pir": "PIR-01", "recovery": "private",
             "effects": [{"type": "priority", "reason": "Cinder 01", "target": {"pir": "PIR-01"}}]},
            {"id": "rec", "kind": "white_recovery", "t": 20, "side": "white", "recovers": "DESK",
             "title": "Cinder 01", "detail": "private", "dependencies": ["RED-01"]},
            {"id": "result", "kind": "collection_result", "t": 40, "side": "blue", "detail": "private"},
            {"id": "future", "kind": "white_inject", "t": 90, "side": "white",
             "effects": [{"type": "availability"}]},
        ],
        "collections": [{"id": "private", "nonce": "private", "asset": "B-01", "pir": "PIR-01",
                         "t": 10, "completed_at": 40, "result": {
                             "sensor": "RF", "confidence": 0.75, "supports_requirement": True,
                             "summary": "private", "explanation": "Cinder 01", "effects": ["private"]}}],
    }


def test_download_during_rewind_is_a_public_history(world, tmp_path, monkeypatch):
    original = copy.deepcopy(world)
    downloads = []
    monkeypatch.setattr(live, "SAVE_ROOT", tmp_path)
    monkeypatch.setattr(live, "build_world", lambda: world)
    monkeypatch.setattr(live.viz, "_comp", lambda: lambda **kwargs: None)
    monkeypatch.setattr(live.st, "download_button", lambda label, **kwargs: downloads.append(kwargs))
    app = AppTest.from_string("from watchfloor.continuous_app import run\nrun()").run()
    assert not app.exception
    assert downloads[0]["mime"] == "application/json"
    assert json.loads(downloads[0]["data"]) == {
        "format": "watchfloor-player-ledger-v1", "epoch": world["epoch"], "through_seconds": 30,
        "events": [
            {"kind": "pir_issued", "t": 0, "pir": "PIR-01", "title": "Cargo"},
            {"kind": "white_inject", "t": 5, "pir": "PIR-01", "changes": ["priority"]},
            {"kind": "collection_queued", "t": 10, "pir": "PIR-01", "asset": "B-01"},
            {"kind": "white_recovery", "t": 20, "pir": "PIR-01", "changes": ["priority"]},
        ],
    }
    assert world == original
    saved = json.loads(next(tmp_path.glob("*.json")).read_text())["world"]
    # Only the private save carries the per-watch browser namespace.
    namespace = saved["meta"].pop("watch_id")
    assert namespace.startswith(original["id"] + ".watch.")
    assert namespace not in downloads[0]["data"]
    assert saved == original


def test_delivery_is_visible_only_from_completion(world):
    world["meta"]["playback_time"] = 40
    ledger = live._player_ledger(world)
    assert ledger["events"][-1] == {
        "kind": "collection_result", "t": 40, "asset": "B-01", "pir": "PIR-01",
        "sensor": "RF", "confidence": 0.75, "supports_requirement": True,
    }
    for token in ("Cinder", "R-SURF-01", "private", "RED-01"):
        assert token not in json.dumps(ledger)
    del world["meta"]["playback_time"]
    assert [row["kind"] for row in live._player_ledger(world)["events"]] == ["pir_issued"]
