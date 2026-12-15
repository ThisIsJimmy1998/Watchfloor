"""The player download is a public history, independent of the private save."""
import copy
import json

import pytest

pytest.importorskip("streamlit")
from streamlit.testing.v1 import AppTest  # noqa: E402

from watchfloor import continuous_app as live  # noqa: E402
from watchfloor.continuous import VERSION  # noqa: E402


@pytest.fixture
def world():
    route = [{"t": 0, "lat": 15, "lon": 120, "alt": 0}, {"t": 86400, "lat": 15, "lon": 120, "alt": 0}]
    return {
        "view": "continuous", "id": "private-hash", "seed": 42, "epoch": "2026-12-14T00:00:00Z", "duration": 86400,
        "meta": {"version": VERSION, "load": "standard", "playback_time": 30, "playback_high_water": 100},
        "assets": [{"id": "MQ9-1", "side": "blue", "kind": "aircraft", "name": "MQ-9A 01", "route": route}],
        "satellites": [{"id": "SAT-1", "side": "blue", "kind": "satellite", "route": route}],
        "sectors": {"A": {"id": "A", "name": "Sector"}}, "threats": [{"id": "SAM-1"}], "weather": {"pattern": "clear"},
        "doctrine": {"commander": {"objective": "private Red objective"}},
        "pirs": [{"id": "PIR-1", "issued": 0, "deadline": 60, "title": "Harbour mouth", "question": "Has the shipping sailed?",
                  "priority": 1, "variant": "benign", "reading": "NEGATIVE", "truth": "private truth", "finding": "private finding"},
                 {"id": "PIR-2", "issued": 80, "deadline": 120, "title": "Future", "question": "Not yet asked",
                  "priority": 2, "variant": "true", "reading": "CONFIRMED", "truth": "private truth", "finding": "private finding"}],
    }


def test_download_during_rewind_is_a_public_history(world, tmp_path, monkeypatch):
    original = copy.deepcopy(world)
    downloads = []
    monkeypatch.setattr(live, "SAVE_ROOT", tmp_path)
    monkeypatch.setattr(live, "build_world", lambda: world)
    monkeypatch.setattr(live.viz, "_comp", lambda: lambda **kwargs: None)
    monkeypatch.setattr(live.st, "download_button", lambda label, **kwargs: downloads.append(kwargs))
    app = AppTest.from_string("from watchfloor.continuous_app import run\nrun()").run()
    assert not app.exception, [e.value for e in app.exception]
    assert downloads[0]["mime"] == "application/json"
    assert json.loads(downloads[0]["data"]) == {
        "format": "watchfloor-player-ledger-v2", "epoch": world["epoch"], "seed": 42, "through_seconds": 30,
        "events": [{"kind": "pir_issued", "t": 0, "pir": "PIR-1", "title": "Harbour mouth",
                    "question": "Has the shipping sailed?", "priority": 1, "ltiov": 60}],
    }
    assert world == original
    saved = json.loads(next(tmp_path.glob("*.json")).read_text())["world"]
    # Only the private save carries the per-watch browser namespace.
    namespace = saved["meta"].pop("watch_id")
    assert namespace.startswith(original["id"] + ".watch.")
    assert namespace not in downloads[0]["data"]
    assert saved == original


def test_deadlines_appear_when_they_pass_and_the_truth_never_does(world):
    world["meta"]["playback_time"] = 90
    ledger = live._player_ledger(world)
    assert [(e["kind"], e["pir"]) for e in ledger["events"]] == [
        ("pir_issued", "PIR-1"), ("pir_deadline", "PIR-1"), ("pir_issued", "PIR-2")]
    for token in ("private", "benign", "NEGATIVE", "variant", "reading", "objective"):
        assert token not in json.dumps(ledger)
    del world["meta"]["playback_time"]
    assert [e["pir"] for e in live._player_ledger(world)["events"]] == ["PIR-1"]
