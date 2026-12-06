"""The weekly orbit-data refresh: fetching, validating and storing element sets, over real HTTP against local
stand-ins for CelesTrak and Space-Track (no network needed)."""
import json
import threading
import urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import pytest

from watchfloor import orbits

SNAP = json.loads((Path(__file__).parent / "data" / "tle_snapshot.json").read_text())
BY_CAT = {v["catnr"]: v for v in SNAP.values()}


class Catalogue(BaseHTTPRequestHandler):
    corrupt = set()        # catalogue numbers served with a damaged checksum
    missing = set()
    logins = []

    def log_message(self, *a):
        pass

    def _text(self, s, code=200):
        b = s.encode()
        self.send_response(code)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):                                           # CelesTrak: gp.php?CATNR=..&FORMAT=tle
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        cat = int(q["CATNR"][0])
        e = BY_CAT.get(cat)
        if e is None or cat in self.missing:
            return self._text("No GP data found")
        l1 = e["line1"]
        if cat in self.corrupt:
            l1 = l1[:68] + str((int(l1[68]) + 1) % 10)
        self._text(f"{e['name']}\r\n{l1}\r\n{e['line2']}\r\n")

    def do_POST(self):                                          # Space-Track: login and query in one request
        f = urllib.parse.parse_qs(self.rfile.read(int(self.headers["Content-Length"])).decode())
        type(self).logins.append(f["identity"][0])
        if f["password"][0] != "pw":
            return self._text('{"Login":"Failed"}')
        ids = [int(x) for x in f["query"][0].split("NORAD_CAT_ID/")[1].split("/")[0].split(",")]
        self._text("".join(f"0 {BY_CAT[c]['name']}\n{BY_CAT[c]['line1']}\n{BY_CAT[c]['line2']}\n" for c in ids))


@pytest.fixture()
def catalogue(monkeypatch, tmp_path):
    srv = HTTPServer(("127.0.0.1", 0), Catalogue)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_port}"
    Catalogue.corrupt, Catalogue.missing, Catalogue.logins = set(), set(), []
    monkeypatch.setattr(orbits, "CELESTRAK_CATNR", base + "/NORAD/elements/gp.php?CATNR={catnr}&FORMAT=tle")
    monkeypatch.setattr(orbits, "SPACETRACK_LOGIN", base + "/ajaxauth/login")
    monkeypatch.setattr(orbits, "CACHE", tmp_path / "tle_cache.json")
    monkeypatch.setattr(orbits, "STATUS", tmp_path / "tle_status.json")
    monkeypatch.delenv("SPACETRACK_USER", raising=False)
    monkeypatch.delenv("SPACETRACK_PASSWORD", raising=False)
    yield srv
    srv.shutdown()


def test_bundled_elements_are_valid_and_match_each_satellites_published_orbit():
    expect = {"LEGION 4": (45, 500, 540), "LEGION 6": (45, 500, 540), "CAPELLA-14 (ACADIA-4)": (45.6, 500, 620),
              "CAPELLA-13 (ACADIA-3)": (53, 550, 640), "PLEIADES NEO 4": (97.9, 600, 640),
              "SKYSAT-C3": (97, 330, 520), "ICEYE-X49": (45, 480, 600), "UMBRA-07": (97.4, 480, 580)}
    for n in orbits.CURRENT:
        e = SNAP[n]
        assert orbits.validate_tle(e, orbits.CATNR[n], now=datetime.fromisoformat(e["epoch"])) == [], n
        s = orbits.tle_summary(e["line1"], e["line2"])
        inc, lo, hi = expect[n]
        assert abs(s["inclination_deg"] - inc) < 1.0 and lo <= s["perigee_km"] <= s["apogee_km"] <= hi, (n, s)


def test_checksum_and_catalogue_number_are_enforced():
    e = dict(SNAP["LEGION 4"])
    assert orbits.tle_checksum_ok(e["line1"]) and orbits.tle_checksum_ok(e["line2"])
    bad = dict(e, line1=e["line1"][:68] + str((int(e["line1"][68]) + 1) % 10))
    assert any("checksum" in b for b in orbits.validate_tle(bad, 60453))
    assert any("expected" in b for b in orbits.validate_tle(e, 99999))


def test_update_fetches_validates_and_writes_all_current_satellites(catalogue):
    rep = orbits.update_cache(pause_s=0)
    assert rep["errors"] == [] and sorted(rep["updated"]) == sorted(orbits.CURRENT)
    cache = orbits.load_cache()
    assert all(cache[n]["sha"] == SNAP[n]["sha"] and cache[n]["provider"] == "CelesTrak" for n in orbits.CURRENT)
    assert orbits.cache_age_days() < 0.01
    assert "LEGION 4" in orbits.format_report(rep)
    again = orbits.update_cache(pause_s=0)                       # within two hours: the catalogues are not polled
    assert again["skipped"]


def test_a_corrupt_or_missing_download_never_replaces_good_data(catalogue):
    orbits.update_cache(pause_s=0)
    before = orbits.load_cache()
    Catalogue.corrupt, Catalogue.missing = {60453}, {58297}
    rep = orbits.update_cache(pause_s=0, force=True)
    assert len(rep["errors"]) == 2 and "checksum" in " ".join(rep["errors"])
    after = orbits.load_cache()
    assert after["LEGION 4"]["line1"] == before["LEGION 4"]["line1"] and "UMBRA-07" in after


def test_older_elements_never_replace_newer_ones(catalogue):
    orbits.update_cache(pause_s=0)
    c = orbits.load_cache()
    newer = dict(c["LEGION 6"], epoch=(datetime.fromisoformat(c["LEGION 6"]["epoch"]) + timedelta(days=3)).isoformat(),
                 sha="newer")
    c["LEGION 6"] = newer
    orbits.CACHE.write_text(json.dumps(c))
    rep = orbits.update_cache(pause_s=0, force=True)
    assert "LEGION 6" in rep["unchanged"] and orbits.load_cache()["LEGION 6"]["sha"] == "newer"


def test_spacetrack_fills_gaps_and_cross_checks(catalogue, monkeypatch):
    monkeypatch.setenv("SPACETRACK_USER", "me@example.org")
    monkeypatch.setenv("SPACETRACK_PASSWORD", "pw")
    Catalogue.missing = {62384}                                  # CelesTrak has no ICEYE-X49 today
    rep = orbits.update_cache(pause_s=0)
    assert Catalogue.logins == ["me@example.org"], "Space-Track must be asked once, for everything"
    assert orbits.load_cache()["ICEYE-X49"]["provider"] == "Space-Track"
    assert rep["satellites"]["LEGION 4"]["crosscheck_km"] == 0.0
    assert [e for e in rep["errors"] if "ICEYE" in e and "CelesTrak" in e] and len(rep["errors"]) == 1


def test_weekly_refresh_starts_only_when_the_data_is_a_week_old(catalogue, monkeypatch):
    monkeypatch.setenv("ORBIT_AUTO_UPDATE", "1")
    orbits.update_cache(pause_s=0)
    monkeypatch.setitem(orbits._auto, "started", False)
    assert orbits.refresh_if_due(background=False) is False      # fresh: nothing to do
    c = orbits.load_cache()
    old = (datetime.now(timezone.utc) - timedelta(days=8)).isoformat(timespec="seconds")
    orbits.CACHE.write_text(json.dumps({k: dict(v, fetched_at=old) for k, v in c.items()}))
    orbits.STATUS.write_text(json.dumps({"checked_at": old}))
    assert orbits.refresh_if_due(background=False) is True
    assert orbits.cache_age_days() < 0.01
    monkeypatch.setitem(orbits._auto, "started", False)
    monkeypatch.setenv("ORBIT_AUTO_UPDATE", "0")
    orbits.CACHE.write_text(json.dumps({k: dict(v, fetched_at=old) for k, v in c.items()}))
    orbits.STATUS.write_text(json.dumps({"checked_at": old}))
    assert orbits.refresh_if_due(background=False) is False      # switched off for an air-gapped host


def test_pass_times_agree_with_an_independent_brute_force_search():
    """Skyfield's event finder against a plain 5-second scan of the same propagated orbit."""
    from skyfield.api import wgs84
    e = SNAP["CAPELLA-14 (ACADIA-4)"]
    t0 = datetime.fromisoformat(e["epoch"]).replace(microsecond=0) + timedelta(hours=6)
    lat, lon = 18.22, 109.55                                     # Yulin
    passes = orbits.compute_passes(e, lat, lon, t0, t0 + timedelta(hours=24), 25.0)
    assert passes
    ts = orbits._ts()
    sat, tgt = orbits.satellite(e, ts), wgs84.latlon(lat, lon)
    for p in passes[:3]:
        times = [p["time"] + timedelta(seconds=s) for s in range(-300, 301, 5)]
        alts = (sat - tgt).at(ts.from_datetimes(times)).altaz()[0].degrees
        i = max(range(len(times)), key=lambda k: alts[k])
        assert abs((times[i] - p["time"]).total_seconds()) <= 5 and abs(alts[i] - p["elevation"]) < 0.3
