"""Streamlit route/host integration; browser rendering is tested separately."""
import copy
import json
import secrets
import shutil
from pathlib import Path

import pytest

pytest.importorskip("streamlit")
from streamlit.testing.v1 import AppTest  # noqa: E402

from watchfloor import continuous_app as live, continuous_server, session, viz  # noqa: E402

APP = str(Path(__file__).resolve().parents[1] / "watchfloor" / "app.py")
REAL_COMPONENT = viz._comp


def _world(seed=42, load="standard"):
    route = [{"t": 0, "lat": 15, "lon": 120, "alt": 0}, {"t": 86400, "lat": 15, "lon": 120, "alt": 0}]
    return {"id": f"continuous-test-{seed}", "view": "continuous", "seed": seed,
            "epoch": "2026-12-14T00:00:00Z", "duration": 86400,
            "assets": [{"id": "MQ9-1", "name": "MQ-9A 01", "kind": "aircraft", "side": "blue", "route": route}],
            "satellites": [{"id": "SAT-1", "name": "Satellite", "kind": "satellite", "side": "blue", "route": route}],
            "sectors": {"A": {"id": "A", "name": "Sector", "lat": 15, "lon": 115}},
            "threats": [{"id": "SAM-1", "name": "Battery", "lat": 15, "lon": 115, "range_km": 200}],
            "weather": {"pattern": "clear"},
            "pirs": [{"id": "PIR-1", "title": "Requirement", "question": "What changed?", "priority": 1,
                      "sector": "A", "lat": 15, "lon": 115, "issued": 0, "deadline": 43200, "truth": "hidden"}],
            "briefing": {"title": "Test exercise", "speakers": []},
            "meta": {"version": continuous_server.VERSION, "load": load, "committed_time": 0,
                     "playback_time": 0, "playback_high_water": 0}}


@pytest.fixture
def host(tmp_path, monkeypatch):
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    monkeypatch.delenv("WATCHFLOOR_EXPERIENCE", raising=False)
    monkeypatch.setattr(live, "SAVE_ROOT", tmp_path / "continuous")
    monkeypatch.setattr(session, "SESSIONS_DIR", tmp_path / "trainer")
    session.SESSIONS_DIR.mkdir()
    monkeypatch.setattr(live, "build_world", _world)
    monkeypatch.setattr(continuous_server, "build_world", _world)
    state = {"command": None, "payload": None}
    def component(**kwargs):
        state["payload"] = copy.deepcopy(kwargs["payload"])
        return state["command"] if kwargs["payload"].get("view") == "continuous" else None
    monkeypatch.setattr(viz, "_comp", lambda: component)
    return state


def run(params=None):
    app = AppTest.from_file(APP, default_timeout=30)
    if params:
        app.query_params.update(params)
    app.run()
    assert not app.exception, [e.value for e in app.exception]
    return app


def text(app):
    return " ".join(m.value for m in app.markdown)


def test_default_is_continuous_without_duplicate_banner_and_has_visible_switch(host):
    app = run()
    assert host["payload"]["view"] == "continuous"
    assert "background:#1b5e20" not in text(app)
    assert app.button(key="continuous_to_trainer").label == "Open turn-based trainer"
    assert app.button(key="continuous_to_trainer") in app.main.button
    assert "live" in app.query_params
    sid = app.session_state["continuous_sid"]
    assert (live.SAVE_ROOT / f"{sid}.json").is_file()


def test_mode_switch_preserves_continuous_exercise(host):
    app = run()
    sid = app.session_state["continuous_sid"]
    app.button(key="continuous_to_trainer").click().run()
    assert not app.exception
    assert app.query_params["mode"] == "trainer"
    assert any(w.label == "Your name" for w in app.text_input)
    assert "background:#1b5e20" in text(app)
    app.button(key="trainer_to_continuous").click().run()
    assert not app.exception
    assert app.session_state["continuous_sid"] == sid
    assert host["payload"]["view"] == "continuous"


def test_nonce_free_checkpoint_is_committed_once_and_restored(host, monkeypatch):
    app = run()
    sid = app.session_state["continuous_sid"]
    calls = []
    original = live.handle_command
    def tracked(world, command):
        calls.append(command)
        return original(world, command)
    monkeypatch.setattr(live, "handle_command", tracked)
    host["command"] = {"type": "checkpoint", "t": 1200, "high_water": 1800, "rate": -100, "play": False}
    app.run()
    assert not app.exception
    assert len(calls) == 1
    assert app.session_state["continuous_world"]["meta"]["playback_time"] == 1200
    assert app.session_state["continuous_world"]["meta"]["playback_high_water"] == 1800
    app.run()
    assert len(calls) == 1
    host["command"] = None
    restored = run({"live": sid})
    assert restored.session_state["continuous_world"]["meta"]["playback_time"] == 1200
    assert restored.session_state["continuous_world"]["meta"]["playback_high_water"] == 1800


def test_invalid_component_command_leaves_recorded_world_unchanged(host):
    app = run()
    sid = app.session_state["continuous_sid"]
    path = live.SAVE_ROOT / f"{sid}.json"
    before = path.read_bytes()
    host["command"] = {"type": "checkpoint", "t": -1, "nonce": "bad"}
    app.run()
    assert not app.exception
    assert "24-hour" in app.session_state["continuous_world"]["meta"]["command_error"]
    assert path.read_bytes() == before


def test_corrupt_save_is_retained_and_replaced_with_new_session(host):
    sid = secrets.token_urlsafe(32)
    live.SAVE_ROOT.mkdir()
    path = live.SAVE_ROOT / f"{sid}.json"
    path.write_text("corrupt but recoverable evidence")
    app = run({"live": sid})
    assert app.session_state["continuous_sid"] != sid
    assert path.read_text() == "corrupt but recoverable evidence"
    assert any("retained" in w.value for w in app.warning)
    assert len(list(live.SAVE_ROOT.glob("*.json"))) == 2


def test_new_exercise_uses_selected_seed_and_retains_old_save(host):
    app = run()
    old = app.session_state["continuous_sid"]
    app.number_input(key=f"continuous_seed_{old}").set_value(73)
    next(b for b in app.button if b.label == "Start a new continuous exercise").click().run()
    assert not app.exception
    assert app.session_state["continuous_sid"] != old
    assert app.session_state["continuous_world"]["seed"] == 73
    assert len(list(live.SAVE_ROOT.glob("*.json"))) == 2


def test_same_seed_start_has_fresh_browser_records_and_preserves_both_watches(host):
    app = run()
    old_sid = app.session_state["continuous_sid"]
    old = host["payload"]
    next(b for b in app.button if b.label == "Start a new continuous exercise").click().run()
    assert not app.exception
    new_sid = app.session_state["continuous_sid"]
    new = host["payload"]
    assert old["seed"] == new["seed"] and old["id"] != new["id"]
    for sid, expected in ((old_sid, old), (new_sid, new)):
        run({"live": sid})
        assert host["payload"]["id"] == expected["id"]


def test_saved_live_parameter_change_reloads_matching_world(host):
    app = run()
    sid = secrets.token_urlsafe(32)
    continuous_server.save_world(_world(99), live.SAVE_ROOT / f"{sid}.json")
    app.query_params["live"] = sid
    app.run()
    assert not app.exception
    assert app.session_state["continuous_sid"] == sid
    assert app.session_state["continuous_world"]["seed"] == 99


def test_passcode_gate_precedes_continuous_world(host, monkeypatch):
    monkeypatch.setenv("APP_PASSCODE", "test-access")
    app = run()
    assert host["payload"] is None
    assert any(w.label == "Passcode" for w in app.text_input)
    assert not live.SAVE_ROOT.exists()
    app.text_input[0].input("test-access")
    next(b for b in app.button if b.label == "Enter").click().run()
    assert not app.exception
    assert host["payload"]["view"] == "continuous"


def test_saved_legacy_url_keeps_trainer_and_its_state(host):
    source = Path(__file__).parent / "data"
    name = "legacyv3midgame"
    document = json.loads((source / f"{name}.json").read_text())
    log = session.SESSIONS_DIR / f"{name}.jsonl"
    shutil.copy(source / f"{name}.jsonl", log)
    document["log_path"] = str(log)
    (session.SESSIONS_DIR / f"{name}.json").write_text(json.dumps(document))
    app = run({"s": name})
    assert app.session_state["sess"].id == name
    assert app.session_state["sess"].engine.turn == document["turn"]
    assert app.button(key="trainer_to_continuous")
    assert "background:#1b5e20" in text(app)
    assert not live.SAVE_ROOT.exists()


def test_missing_legacy_save_stays_in_trainer_on_next_rerun(host):
    app = run({"s": "missing123"})
    assert app.query_params["mode"] == "trainer"
    app.run()
    assert not app.exception and app.button(key="trainer_to_continuous")
    assert not live.SAVE_ROOT.exists()


def test_real_streamlit_component_receives_continuous_payload(host, monkeypatch):
    monkeypatch.setattr(viz, "_comp", REAL_COMPONENT)
    app = run()
    components = app.get("component_instance")
    assert components
    assert any(json.loads(node.proto.json_args).get("payload", {}).get("view") == "continuous"
               for node in components)


def test_unavailable_save_directory_does_not_crash_default_ui(host, monkeypatch):
    def unavailable(*args):
        raise OSError("Read-only exercise storage")
    monkeypatch.setattr(live, "save_world", unavailable)
    app = run()
    assert host["payload"]["view"] == "continuous"
    assert any("saving is unavailable" in w.value for w in app.warning)
    sid = app.session_state["continuous_sid"]
    next(b for b in app.button if b.label == "Start a new continuous exercise").click().run()
    assert not app.exception
    assert app.session_state["continuous_sid"] == sid
    assert any("could not be saved" in e.value for e in app.error)
