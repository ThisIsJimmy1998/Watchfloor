"""Local app boundary: independent sessions, persisted replay and bounded input."""
import copy
import http.client
import json
import threading
from concurrent.futures import ThreadPoolExecutor
from http.cookies import SimpleCookie

import pytest

from watchfloor import continuous_server as server
from watchfloor.continuous import VERSION


@pytest.fixture
def world():
    """The least a saved exercise must carry: the server holds the compiled exercise and the playback
    checkpoint, never the analyst's decisions, which stay in the browser."""
    return {"view": "continuous", "id": "test-world", "seed": 42, "epoch": "2026-12-14T00:00:00Z",
            "duration": 86400, "label": "Operation CORAL SENTRY",
            "assets": [{"id": "MQ9-1", "name": "MQ-9A 01", "kind": "aircraft", "side": "blue",
                        "route": [{"t": 0, "lat": 15, "lon": 120, "alt": 0}, {"t": 86400, "lat": 15, "lon": 120, "alt": 0}]}],
            "satellites": [{"id": "SAT-1", "name": "Satellite", "kind": "satellite", "side": "blue", "sensor": "EO",
                            "route": [{"t": 0, "lat": 0, "lon": 110, "alt": 500}, {"t": 86400, "lat": 0, "lon": 110, "alt": 500}]}],
            "sectors": {"A": {"id": "A", "name": "Sector", "lat": 15, "lon": 115}},
            "threats": [{"id": "SAM-1", "name": "Battery", "lat": 15, "lon": 115, "range_km": 200}],
            "weather": {"pattern": "clear", "box": {"lat": [4.5, 25.5], "lon": [104.5, 127.5]}},
            "pirs": [{"id": "PIR-1", "key": "SAG", "title": "Fictional requirement", "question": "What changed?",
                      "priority": 1, "sector": "A", "lat": 15, "lon": 115, "issued": 0, "deadline": 43200}],
            "meta": {"version": VERSION, "load": "standard", "committed_time": 0, "playback_time": 0,
                     "playback_high_water": 0}}


def tick(t=1000):
    return {"type": "checkpoint", "t": t}


def request(app, method="GET", path="/api/world", *, payload=None, raw=None, cookie=None, headers=None):
    connection = http.client.HTTPConnection("127.0.0.1", app.server_port, timeout=5)
    body = json.dumps(payload).encode() if payload is not None else raw
    sent = dict(headers or {})
    if cookie:
        sent["Cookie"] = cookie
    if method == "POST" and "Content-Type" not in sent:
        sent["Content-Type"] = "application/json"
    connection.request(method, path, body=body, headers=sent)
    response = connection.getresponse()
    data = response.read()
    info = dict(response.getheaders())
    status = response.status
    connection.close()
    parsed = json.loads(data) if data and info.get("Content-Type", "").startswith("application/json") else data
    return status, info, parsed


def cookie_from(headers):
    parsed = SimpleCookie(headers["Set-Cookie"])
    return f"{server.COOKIE_NAME}={parsed[server.COOKIE_NAME].value}"


@pytest.fixture
def app(tmp_path, world, monkeypatch):
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    web = tmp_path / "web"
    web.mkdir()
    (web / "live.html").write_text("<!doctype html><title>Watchfloor test</title>")
    (web / "test.js").write_text("window.test=true;")
    instance = server.make_server(port=0, data_dir=tmp_path / "saves", web_root=web,
                                  world_factory=lambda: copy.deepcopy(world))
    thread = threading.Thread(target=instance.serve_forever, daemon=True)
    thread.start()
    try:
        yield instance
    finally:
        instance.shutdown()
        instance.server_close()
        thread.join(timeout=2)


def test_static_root_and_content_types(app):
    status, headers, body = request(app, path="/")
    assert status == 200 and b"Watchfloor test" in body
    assert headers["Content-Type"].startswith("text/html")
    assert headers["X-Content-Type-Options"] == "nosniff"
    status, headers, body = request(app, path="/test.js")
    assert status == 200 and "javascript" in headers["Content-Type"]
    assert request(app, path="/missing")[0] == 404


def test_cookie_is_opaque_and_sessions_are_isolated(app):
    status, headers, one = request(app)
    assert status == 200
    cookie = cookie_from(headers)
    assert "HttpOnly" in headers["Set-Cookie"] and "SameSite=Strict" in headers["Set-Cookie"]
    assert server.SESSION_PATTERN.fullmatch(cookie.split("=", 1)[1])
    changed = request(app, "POST", "/api/command", payload={"type": "continuous_briefed"}, cookie=cookie)
    assert changed[0] == 200 and changed[2]["meta"]["briefed"]
    assert changed[2]["id"] == one["id"]
    assert request(app, cookie=cookie)[2]["meta"]["briefed"]
    _, second_headers, second = request(app)
    assert cookie_from(second_headers) != cookie
    assert second["id"] != one["id"]
    assert not second["meta"].get("briefed")
    assert len(list(app.store.data_dir.glob("*.json"))) == 2


def test_checkpoint_high_water_cannot_be_rewound(world):
    a = server.handle_command(world, {"type": "checkpoint", "t": 5000, "rate": -100, "play": True})
    b = server.handle_command(a, {"type": "checkpoint", "t": 2000, "high_water": 100})
    assert b["meta"]["playback_time"] == 2000 and b["meta"]["playback_high_water"] == 5000
    assert b["meta"]["playback_rate"] == -100 and b["meta"]["playback_playing"] is True
    assert world["meta"]["playback_high_water"] == 0
    assert server.handle_command(b, tick(6000))["meta"]["playback_high_water"] == 6000


def test_a_loaded_save_alone_moves_the_latest_time_back(world):
    """A save the player loads puts the watch at the save's own time, held, with the briefing behind it."""
    far = server.handle_command(world, {"type": "checkpoint", "t": 9000, "rate": 1000, "play": True})
    back = server.handle_command(far, {"type": "restore", "t": 2000, "high_water": 3000, "rate": 50})
    meta = back["meta"]
    assert (meta["playback_time"], meta["playback_high_water"], meta["playback_rate"]) == (2000, 3000, 50)
    assert meta["playback_playing"] is False and meta["briefed"] is True
    assert far["meta"]["playback_high_water"] == 9000 and back["id"] == far["id"]
    # the latest time is never behind the cursor, and an ordinary checkpoint still cannot rewind it
    assert server.handle_command(far, {"type": "restore", "t": 2000, "high_water": 5})["meta"]["playback_high_water"] == 2000
    assert server.handle_command(back, {"type": "checkpoint", "t": 10})["meta"]["playback_high_water"] == 3000
    for bad in ({"type": "restore"}, {"type": "restore", "t": -1}, {"type": "restore", "t": 5, "high_water": 10**9},
                {"type": "restore", "t": 5, "rate": 0}):
        with pytest.raises(ValueError):
            server.handle_command(far, bad)


@pytest.mark.parametrize("old, new", [(1, 1), (30, 50), (-30, -50), (120, 100), (600, 1000), (-3600, -1000),
                                      (10, 10), (50, 50), (100, 100), (1000, 1000), (2, 1), (22.3, 10), (22.4, 50)])
def test_a_speed_from_an_earlier_build_becomes_the_nearest_offered(world, old, new):
    assert server.handle_command(world, {"type": "checkpoint", "t": 10, "rate": old})["meta"]["playback_rate"] == new
    assert set(server.RATES) == {1, 10, 50, 100, 1000}


def test_the_server_adjudicates_nothing_the_browser_decides(world):
    """Tasking, imagery and reports are the browser's record. The server refuses them outright."""
    for kind in ("collection", "collection_options", "order", "report", "shot"):
        with pytest.raises(ValueError, match="Unknown"):
            server.handle_command(world, {"type": kind, "t": 1000, "asset": "MQ9-1", "pir": "PIR-1"})


def test_restart_restores_world_and_playback_checkpoint(tmp_path, world):
    first = server.SessionStore(tmp_path, world_factory=lambda: copy.deepcopy(world))
    with first.acquire(None) as (sid, session, created):
        update = server.handle_command(session.world, tick())
        update = server.handle_command(update, {"type": "checkpoint", "t": 1600, "high_water": 2000,
                                               "rate": 100, "play": False})
        first.commit(sid, session, update)
    second = server.SessionStore(tmp_path, world_factory=lambda: pytest.fail("Saved cookie should restore its world"))
    with second.acquire(sid) as (_, restored, created):
        assert not created and restored.world == update
        assert restored.world["meta"]["playback_high_water"] == 2000


def test_new_watch_keys_are_distinct_and_survive_restart(tmp_path, world, monkeypatch):
    store = server.SessionStore(tmp_path, world_factory=lambda: world)
    monkeypatch.setattr(server, "build_world", lambda seed, load="standard": copy.deepcopy(world))
    with store.acquire(None) as (sid, first, _):
        first_id = server.browser_world(first.world)["id"]
        assert sid not in first_id
        updated = server.handle_command(first.world, {"type": "reset", "seed": world["seed"]})
        reset_id = server.browser_world(updated)["id"]
        store.commit(sid, first, updated)
    with store.acquire(None) as (_, second, _):
        second_id = server.browser_world(second.world)["id"]
    assert len({first_id, reset_id, second_id}) == 3
    assert "watch_id" not in world["meta"]
    assert server.browser_world(world)["id"] == world["id"]
    assert updated["id"] == world["id"]
    with server.SessionStore(tmp_path).acquire(sid) as (_, restored, created):
        assert not created
        assert server.browser_world(restored.world)["id"] == reset_id


def test_old_tab_cannot_overwrite_clock_after_reset(app, world, monkeypatch):
    monkeypatch.setattr(server, "build_world", lambda seed, load="standard": copy.deepcopy(world))
    _, headers, old = request(app)
    cookie = cookie_from(headers)
    def send(command):
        status, _, response = request(app, "POST", "/api/command", payload=command, cookie=cookie)
        assert status == 200
        return response
    fresh = send({"type": "reset", "watchId": old["id"]})
    assert fresh["id"] != old["id"]
    assert send({"type": "checkpoint", "watchId": old["id"], "t": 600}) == fresh
    assert send({"type": "reset", "watchId": old["id"]}) == fresh
    assert request(app, cookie=cookie)[2] == fresh
    assert send({"type": "checkpoint", "watchId": fresh["id"], "t": 25})["meta"]["playback_time"] == 25


def test_atomic_failure_preserves_previous_save(tmp_path, world, monkeypatch):
    path = tmp_path / "save.json"
    server.save_world(world, path)
    original = path.read_bytes()
    updated = server.handle_command(world, {"type": "continuous_briefed"})
    def failure(*args):
        raise OSError("simulated write interruption")
    monkeypatch.setattr(server.os, "replace", failure)
    with pytest.raises(OSError):
        server.save_world(updated, path)
    assert path.read_bytes() == original and server.load_world(path) == world
    assert not list(tmp_path.glob("*.tmp"))


def test_reset_changes_only_requesting_session(app, world, monkeypatch):
    cookie = cookie_from(request(app)[1])
    other_cookie = cookie_from(request(app)[1])
    other_before = request(app, cookie=other_cookie)[2]
    def fresh(seed=42, load="standard"):
        out = copy.deepcopy(world)
        out["meta"]["load"] = load
        out.update(seed=seed, id=f"test-{seed}")
        return out
    monkeypatch.setattr(server, "build_world", fresh)
    status, _, reset = request(app, "POST", "/api/command", payload={"type": "reset", "seed": 73}, cookie=cookie)
    assert status == 200 and reset["seed"] == 73 and not reset["meta"]["briefed"]
    assert request(app, cookie=other_cookie)[2] == other_before
    assert len(list(app.store.data_dir.glob("*.json"))) == 2
    assert request(app, "POST", "/api/command", payload={"type": "reset", "seed": True}, cookie=cookie)[0] == 400
    heavy = request(app, "POST", "/api/command", payload={"type": "reset", "seed": 7, "load": "heavy"}, cookie=cookie)
    assert heavy[0] == 200 and heavy[2]["meta"]["load"] == "heavy"
    assert request(app, "POST", "/api/command", payload={"type": "reset", "load": "extreme"}, cookie=cookie)[0] == 400


def test_concurrent_commands_serialize_per_session(app):
    cookie = cookie_from(request(app)[1])
    def checkpoint(t):
        return request(app, "POST", "/api/command", payload={"type": "checkpoint", "t": t}, cookie=cookie)[0]
    with ThreadPoolExecutor(max_workers=4) as pool:
        assert set(pool.map(checkpoint, range(1500, 2300, 100))) == {200}
    assert request(app, cookie=cookie)[2]["meta"]["playback_high_water"] == 2200


@pytest.mark.parametrize("path", ["/../secret", "/%2e%2e/secret", "/%00", "/assets/..%5csecret"])
def test_traversal_is_rejected(app, path):
    assert request(app, path=path)[0] == 400


def test_symlink_cannot_escape_web_root(app, tmp_path):
    secret = tmp_path / "outside.txt"
    secret.write_text("not public")
    (app.web_root / "escape.txt").symlink_to(secret)
    status, _, body = request(app, path="/escape.txt")
    assert status == 403 and "outside" in body["error"]


@pytest.mark.parametrize("body", [b"{", b"null", b"[]", b'{"type":"checkpoint","t":NaN}',
                                  b'{"type":"checkpoint","t":Infinity}', b"\xff"])
def test_malformed_commands_are_rejected(app, body):
    status, _, body = request(app, "POST", "/api/command", raw=body)
    assert status == 400 and "error" in body


def test_oversized_body_and_wrong_media_type_are_rejected(app):
    assert request(app, "POST", "/api/command", raw=b" " * (server.MAX_BODY + 1))[0] == 413
    assert request(app, "POST", "/api/command", raw=b"{}", headers={"Content-Type": "text/plain"})[0] == 415


@pytest.mark.parametrize("headers", [{"Host": "evil.example:8765"}, {"Origin": "https://evil.example"},
                                      {"Sec-Fetch-Site": "cross-site"}])
def test_nonlocal_and_cross_site_requests_are_rejected(app, headers):
    assert request(app, headers=headers)[0] == 403


def test_server_refuses_nonloopback_and_configured_legacy_passcode(tmp_path, monkeypatch):
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    with pytest.raises(ValueError, match="only"):
        server.make_server("0.0.0.0", 0, data_dir=tmp_path)
    monkeypatch.setenv("APP_PASSCODE", "protected")
    with pytest.raises(ValueError, match="authenticated Streamlit"):
        server.make_server(port=0, data_dir=tmp_path)


def test_session_bound_and_invalid_session_names(tmp_path, world):
    store = server.SessionStore(tmp_path, max_sessions=2, world_factory=lambda: copy.deepcopy(world))
    with store.acquire("../../other") as (first, _, created):
        assert created and server.SESSION_PATTERN.fullmatch(first)
    with store.acquire(None):
        pass
    with pytest.raises(OverflowError, match="limit"):
        with store.acquire(None):
            pass
    assert len(list(tmp_path.glob("*.json"))) == 2


@pytest.mark.parametrize("command", [{"type": "unknown"}, {"type": "checkpoint", "t": -1},
    {"type": "checkpoint", "t": 90000}, {"type": "checkpoint", "rate": 0},
    {"type": "checkpoint", "rate": "fast"}, {"type": "checkpoint", "play": "yes"},
    {"type": "checkpoint", "high_water": float("nan")}, {"type": "reset", "seed": 2**40}])
def test_invalid_command_values_leave_original_world_unchanged(world, command):
    before = copy.deepcopy(world)
    with pytest.raises(ValueError):
        server.handle_command(world, command)
    assert world == before


def test_legacy_cursor_survives_rewind_and_round_trip(world, tmp_path):
    world["meta"].pop("playback_high_water")
    world["meta"].update(playback_time=500.5, briefed=True)
    command = {"type": "checkpoint", "t": 15, "high_water": 45, "rate": -1000, "playing": False}
    updated = server.handle_command(world, command)
    assert updated["meta"]["playback_high_water"] == 500.5
    path = tmp_path / "rewound.json"
    server.save_world(updated, path)
    assert server.load_world(path) == updated
    assert server.handle_command(server.load_world(path), command) == updated


@pytest.mark.parametrize("fields", [
    {"rate": -.5}, {"rate": 3601}, {"rate": True}, {"rate": float("nan")},
    {"playing": None}, {"t": 10**400}, {"rate": 10**400},
])
def test_invalid_checkpoint_controls_do_not_change_current_watch(world, fields):
    original = copy.deepcopy(world)
    with pytest.raises(ValueError):
        server.handle_command(world, {"type": "checkpoint", **fields})
    assert world == original


@pytest.mark.parametrize("rate, expected", [
    (-100000, -1000), (.5, 1), (-30, -50), (120, 100), (600, 1000), ("fast", None), (False, None), (0, None),
])
def test_restore_legacy_playback_preferences_preserves_cursor(world, tmp_path, rate, expected):
    world["meta"].update(playback_time=99, playback_rate=rate, playback_playing="false", briefed=1)
    path = tmp_path / "legacy.json"
    server.save_world(world, path)
    meta = server.load_world(path)["meta"]
    assert meta["playback_time"] == meta["playback_high_water"] == 99
    assert meta.get("playback_rate") == expected
    assert "playback_playing" not in meta and "briefed" not in meta




def test_a_save_from_an_earlier_edition_is_refused_and_replaced(tmp_path, world):
    old = copy.deepcopy(world)
    old["meta"]["version"] = "coral-horizon"
    path = tmp_path / "old.json"
    server.save_world(old, path)
    with pytest.raises(ValueError, match="earlier edition"):
        server.load_world(path)
    store = server.SessionStore(tmp_path / "saves", world_factory=lambda: copy.deepcopy(world))
    with store.acquire(None) as (sid, session, _):
        store.commit(sid, session, old)
    with server.SessionStore(tmp_path / "saves", world_factory=lambda: copy.deepcopy(world)).acquire(sid) as (_, fresh, created):
        assert fresh.world["meta"]["version"] == VERSION


@pytest.mark.parametrize("field", ["pirs", "assets", "satellites", "sectors", "threats", "weather"])
def test_an_incomplete_save_fails_cleanly(world, tmp_path, field):
    world[field] = [] if isinstance(world[field], list) else {}
    path = tmp_path / "damaged.json"
    server.save_world(world, path)
    with pytest.raises(ValueError):
        server.load_world(path)


@pytest.mark.parametrize("load", ["standard", "heavy"])
def test_new_game_changes_weather_and_requirements_while_exact_seed_replays(monkeypatch, load):
    # Re-draw the current seed and then a second typhoon before a different pattern.
    rolls = iter([42, 4, 73, 1, 2, 3])
    monkeypatch.setattr(server.secrets, "randbelow", lambda _: next(rolls) - 1)
    a = server.build_world(42, load=load)
    b = server.handle_command(a, {"type": "reset", "new_game": True})
    assert b["seed"] not in (42, 4)
    assert b["meta"]["load"] == load
    assert b["meta"]["playback_time"] == b["meta"]["playback_high_water"] == 0
    assert b["meta"]["playback_rate"] == 1 and not b["meta"]["briefed"]
    assert a["weather"]["pattern"] != b["weather"]["pattern"]
    assert a["weather"]["noise_seed"] != b["weather"]["noise_seed"]
    assert {p["key"] for p in a["pirs"]} != {p["key"] for p in b["pirs"]}
    assert [p["key"] for p in a["pirs"] if not p["issued"]] != [p["key"] for p in b["pirs"] if not p["issued"]]
    replay = server.handle_command(b, {"type": "reset", "seed": a["seed"]})
    for key in ("weather", "pirs", "epoch", "satellites", "white_events", "traffic"):
        assert replay[key] == a[key]
