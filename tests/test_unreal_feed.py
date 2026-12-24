"""Local renderer bridge integration. The native side is a temporary directory."""
import hashlib
import http.client
import json
import os
import struct
import threading
import time
from concurrent.futures import ThreadPoolExecutor

import pytest

from watchfloor import continuous_server as local
from watchfloor import unreal_feed as feed


@pytest.fixture
def app(tmp_path, monkeypatch):
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    def world():
        return {"id": "test", "view": "continuous", "seed": 4, "duration": 86400,
                "meta": {"version": local.VERSION}, "weather": {"test": True},
                "assets": [1], "pirs": [1], "satellites": [1], "sectors": [1], "threats": [1]}

    server = feed.make_server(0, exchange=tmp_path / "exchange", data_dir=tmp_path / "saves",
                              world_factory=world)
    thread = threading.Thread(target=server.serve_forever, kwargs={"poll_interval": .01})
    thread.start()
    try:
        yield server
    finally:
        server.shutdown()
        server.server_close()
        thread.join(2)


def request(app, path, body=None, **headers):
    conn = http.client.HTTPConnection("127.0.0.1", app.server_port, timeout=4)
    if body is not None:
        headers.setdefault("Content-Type", "application/json; charset=utf-8")
    try:
        conn.request("GET" if body is None else "POST", path, body, headers)
        response = conn.getresponse()
        return response.status, dict(response.getheaders()), response.read()
    finally:
        conn.close()


def test_native_player_sessions_and_checkpoint(app):
    assert app.server_address[0] == "127.0.0.1"
    assert request(app, "/")[2] == (local.WEB_ROOT / "live.html").read_bytes()
    status, headers, data = request(app, "/api/world")
    assert status == 200 and json.loads(data)["view"] == "continuous"
    cookie = headers["Set-Cookie"].split(";")[0]
    status, _, _ = request(app, "/api/command", b'{"type":"checkpoint","t":900}', Cookie=cookie)
    assert status == 200
    path, = app.store.data_dir.glob("*.json")
    assert local.load_world(path)["meta"]["playback_time"] == 900
    assert request(app, "/api/unreal/unknown")[0] == 404


def test_ready_and_origin(app):
    def ready():
        status, headers, data = request(app, feed.READY)
        assert status == 200 and headers["Cache-Control"] == "no-store"
        return json.loads(data)["ready"]

    flag = app.exchange.root / "ready.txt"
    assert not ready()
    flag.write_text("WatchCamera/1")
    assert not ready()
    assert request(app, feed.FRAME, b'{"seq":1,"presentation":2}')[0] == 503
    flag.write_text("WatchCamera/2")
    assert ready()
    assert json.loads(request(app, feed.READY)[2])["presentation"] == 2
    old = time.time() - 11
    os.utime(flag, (old, old))
    assert not ready()
    for path, body in [(feed.READY, None), (feed.FRAME, b'{"seq":1}'), (mesh(b"a"), b"a")]:
        for headers in [{"Origin": "https://example.com"}, {"Host": "example.com"},
                        {"Sec-Fetch-Site": "cross-site"}]:
            assert request(app, path, body, **headers)[0] == 403
    assert not (app.exchange.root / "view.json").exists()


def test_invalid_inputs(app):
    for bad in [b'', b'[]', b'{}', b'{"seq":true}', b'{"seq":0}', b'{"seq":-1}', b'{"seq":1.0}',
                b'{"seq":2147483648}', b'{"seq":1,"seq":2}', b'{"seq":1,"p":[NaN]}',
                b'{"seq":1,"p":{"v":1e999}}', b'{"seq":1,"p":-Infinity}', b'\xff']:
        assert request(app, feed.FRAME, bad)[0] == 400
    assert request(app, feed.FRAME, b"{}", **{"Content-Type": "text/plain"})[0] == 415
    assert request(app, feed.FRAME, b"{}", **{"Transfer-Encoding": "chunked"})[0] == 400
    for path, limit in [(feed.FRAME, feed.MAX_VIEW), (mesh(b"x"), feed.MAX_MESH)]:
        assert request(app, path, b"x", **{"Content-Length": str(limit+1)})[0] == 413
    assert not list(app.exchange.root.iterdir())


def wait_for(path, raw):
    until = time.monotonic()+1.5
    while time.monotonic()<until:
        if path.exists() and path.read_bytes() == raw:
            return
        time.sleep(.005)
    pytest.fail("View was not published")


def test_frames_are_serial_and_exact(app):
    root = app.exchange.root
    view = root / "view.json"
    frame = root / "frame.bin"
    raw = b'{ "seq": 2147483647, "camera": [1,2.5,-3] }'
    second = b'{"seq":7}'
    one = struct.pack("<I", 2147483647) + b"\x00\xffabc"
    two = struct.pack("<I", 7) + b"\xff\x00123"
    frame.write_bytes(one + b"stale")

    def publish(data):
        tmp = root / "native.tmp"
        tmp.write_bytes(data)
        tmp.replace(frame)

    with ThreadPoolExecutor(max_workers=2) as pool:
        first = pool.submit(request, app, feed.FRAME, raw)
        wait_for(view, raw)
        queued = pool.submit(request, app, feed.FRAME, second)
        for stale in (b"x", two):
            publish(stale)
            time.sleep(.025)
            assert not first.done() and not queued.done() and view.read_bytes() == raw
        publish(one)
        status, headers, data = first.result()
        assert status == 200 and data == one
        assert headers["Content-Type"] == "application/octet-stream"
        wait_for(view, second)
        publish(two)
        assert queued.result()[2] == two
    assert not list(root.glob(".incoming-*"))


def test_timeout_and_symlinks(app, tmp_path, monkeypatch):
    monkeypatch.setattr(feed, "TIMEOUT", .08)
    secret = tmp_path / "outside"
    secret.write_bytes(struct.pack("<I", 1) + b"private")
    root = app.exchange.root
    (root / "view.json").symlink_to(secret)
    (root / "ready.txt").symlink_to(secret)
    assert not app.exchange.ready()
    with ThreadPoolExecutor(max_workers=1) as pool:
        pending = pool.submit(request, app, feed.FRAME, b'{"seq":1}')
        wait_for(root / "view.json", b'{"seq":1}')
        (root / "frame.bin").symlink_to(secret)
        assert pending.result()[0] == 504
    assert secret.read_bytes().endswith(b"private")
    assert not app.exchange.lock.locked()


def mesh(raw):
    return "/api/unreal/mesh/" + hashlib.sha256(raw).hexdigest()


def test_mesh_content_address_and_quota(app, monkeypatch):
    raw = b"\x00\xffmesh"
    url = mesh(raw)
    folder = app.exchange.root / "meshes"
    for bad in [url[:-1], url+"x", url[:-64]+url[-64:].upper(), url+"/../other", url+"%2f../x"]:
        assert request(app, bad, raw)[0] in (400, 404)
    assert request(app, url, b"")[0] == 400
    assert request(app, url, raw+b"changed")[0] == 400
    monkeypatch.setattr(feed, "MESH_BUDGET", len(raw))
    assert request(app, url, raw, **{"Content-Type": "application/octet-stream"})[0] == 204
    target = folder / (url[-64:]+".wfr")
    assert target.read_bytes() == raw
    os.utime(target, (10, 10))
    assert request(app, url, raw)[0] == 204 and target.stat().st_mtime == 10
    assert request(app, mesh(b"x"), b"x")[0] == 507
    assert list(folder.iterdir()) == [target]


def test_mesh_directory_cannot_redirect(app, tmp_path):
    outside = tmp_path / "other"
    outside.mkdir()
    (app.exchange.root / "meshes").symlink_to(outside, target_is_directory=True)
    assert request(app, mesh(b"x"), b"x")[0] == 503
    assert not list(outside.iterdir())


def test_cached_scene_skips_quota_walk_but_validates_contents(tmp_path, monkeypatch):
    exchange = feed.Exchange(tmp_path)
    raw = b"WFR1" + b"0" * 16
    key = hashlib.sha256(raw).hexdigest()
    path = tmp_path / "meshes" / (key + ".wfr")
    assert exchange.store_mesh(key, raw) == 204
    with monkeypatch.context() as patch:
        def unexpected_walk(_):
            pytest.fail("Returning to an unchanged mesh enumerated the scenery cache")
        patch.setattr(feed.Path, "iterdir", unexpected_walk)
        assert exchange.store_mesh(key, raw) == 204
    path.write_bytes(raw[:-1] + b"1")
    monkeypatch.setattr(feed, "MESH_BUDGET", len(raw))
    assert exchange.store_mesh(key, raw) == 204
    assert path.read_bytes() == raw
    outside = tmp_path / "outside"
    path.rename(outside)
    path.symlink_to(outside)
    with pytest.raises(OSError):
        exchange.store_mesh(key, raw)
    assert outside.read_bytes() == raw


def test_camera_returns_the_entire_native_colour_and_depth_buffer(tmp_path):
    exchange = feed.Exchange(tmp_path)
    data = struct.pack("<I", 72) + bytes(range(256)) * 32769
    (tmp_path / "frame.bin").write_bytes(data)
    assert exchange._read(71) is None
    assert exchange._read(72) == data


def test_passcode_policy(tmp_path, monkeypatch):
    monkeypatch.setenv("APP_PASSCODE", "test")
    with pytest.raises(ValueError, match="APP_PASSCODE"):
        feed.make_server(0, exchange=tmp_path / "exchange", data_dir=tmp_path / "saves")


def test_new_session_can_reuse_space_without_dropping_paused_camera_sections(tmp_path, monkeypatch):
    first = feed.Exchange(tmp_path)
    samples = [b"WFR1"+bytes([i])*8 for i in range(4)]
    keys = [hashlib.sha256(data).hexdigest() for data in samples]
    paths = [tmp_path / "meshes" / (key + ".wfr") for key in keys]
    for key, data, path in zip(keys[:2], samples, paths):
        assert first.store_mesh(key, data) == 204
        os.utime(path,(1,1))
    monkeypatch.setattr(feed, "MESH_BUDGET", 24)
    live = feed.Exchange(tmp_path)
    assert live.store_mesh(keys[0], samples[0]) == 204
    assert live.store_mesh(keys[2], samples[2]) == 204
    assert paths[0].read_bytes() == samples[0] and not paths[1].exists()
    assert live.store_mesh(keys[3], samples[3]) == 507
    assert paths[2].read_bytes() == samples[2]


def test_cache_pressure_keeps_unrelated_and_unverified_files(tmp_path, monkeypatch):
    folder = tmp_path / "meshes"
    folder.mkdir()
    for name in ("artist.wfr", "0"*64+".wfr"):
        (folder / name).write_bytes(b"WFR1not-a-real-mesh")
        os.utime(folder / name, (1,1))
    monkeypatch.setattr(feed, "MESH_BUDGET", 40)
    sample = b"WFR1new-data"
    assert feed.Exchange(tmp_path).store_mesh(hashlib.sha256(sample).hexdigest(),sample) == 507
    assert len(list(folder.iterdir())) == 2
