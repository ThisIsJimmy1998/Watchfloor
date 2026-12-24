"""Satellite orbits: element sets, their validation and weekly update, and pass computation.

Collection windows for the satellites are derived from real public element sets (CelesTrak, optionally
Space-Track.org) propagated with Skyfield (SGP4), not scripted.

Guardrails:
* Each satellite in the scenario IS the real spacecraft whose public elements it uses (WorldView Legion 4 and 6,
  Capella-13 and -14, Pleiades Neo 4, SkySat-C3, ICEYE-X49, Umbra-07), fetched by NORAD catalogue number.
  Saves from earlier versions used stand-in assets that borrowed a real orbit; their elements travel inside the
  save.  Computed access is illustrative geometry, never confirmed availability; tasking authority, priority
  and delivery stay engine rules.
* Validation: an element set is stored only if it passes `validate_tle` (format, checksums, catalogue number,
  epoch, orbit plausibility, SGP4 acceptance) and is not older than the set already held.
* Currency: `update_cache` refreshes the stored sets; `refresh_if_due` runs it weekly from the app, and a
  scheduled workflow and a cron script do the same for a repository or a server.
* Provenance (source, fetch time, epoch, hash) is recorded per entry and logged at session start.
* Freshness: sets older than STALE_DAYS relative to the exercise start are flagged and excluded, not used
  silently; that satellite keeps its precomputed windows, labelled.  Older than WARN_DAYS: warned.
* Offline or fetch failure: the stored sets are kept and the failure is reported.
* Determinism: windows are a pure function of (element sets, exercise start), both recorded, so identical
  inputs and seed still reproduce identical outcomes.
"""
from __future__ import annotations

import copy
import hashlib
import json
import math
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .guardrails import assert_allowed_endpoint
from .scenario import DATA_DIR, RES_ORDER, validate_scenario

CELESTRAK = "https://celestrak.org/NORAD/elements/gp.php?NAME={name}&FORMAT=tle"
CELESTRAK_CATNR = "https://celestrak.org/NORAD/elements/gp.php?CATNR={catnr}&FORMAT=tle"
SPACETRACK_LOGIN = "https://www.space-track.org/ajaxauth/login"
SPACETRACK_QUERY = ("https://www.space-track.org/basicspacedata/query/class/gp/NORAD_CAT_ID/{ids}"
                    "/orderby/NORAD_CAT_ID%20asc/format/3le")
USER_AGENT = "isr-trainer-orbit-updater/1.0"
CACHE = DATA_DIR / "tle_cache.json"
STATUS = DATA_DIR / "tle_status.json"
UPDATE_EVERY_DAYS = 7.0                   # the stored elements are refreshed weekly
MIN_FETCH_HOURS = 2.0                     # never poll the catalogues more often than this
CROSSCHECK_KM = 50.0                      # CelesTrak and Space-Track should agree far better than this
STALE_DAYS = 14.0
WARN_DAYS = 3.0
MIN_EL = {"EO": 30.0, "SAR": 25.0}       # minimum target elevation for usable imaging
NATIVE_EL = 55.0                          # above this, native resolution; below, one class worse
EO_MIN_SUN = 10.0                         # EO needs daylight at the target

# Asset -> the CelesTrak object whose elements give its orbit.  Current assets are the real
# spacecraft; the four stand-ins at the end are kept so saves from earlier versions still resolve.
PROXIES = {
    "LEGION-4": "LEGION 4",
    "LEGION-6": "LEGION 6",
    "CAPELLA-14": "CAPELLA-14 (ACADIA-4)",
    "CAPELLA-13": "CAPELLA-13 (ACADIA-3)",
    "PNEO-4": "PLEIADES NEO 4",
    "SKYSAT-C3": "SKYSAT-C3",
    "ICEYE-X49": "ICEYE-X49",
    "UMBRA-07": "UMBRA-07",
    "NEO-1": "WORLDVIEW-3 (WV-3)",
    "NSAR-1": "SENTINEL-1C",
    "CEO-2": "PLEIADES NEO 3",
    "CSAR-3": "ICEYE-X2",
}
CATNR = {"LEGION 4": 60453, "LEGION 6": 62901, "CAPELLA-14 (ACADIA-4)": 59444, "CAPELLA-13 (ACADIA-3)": 60419,
         "PLEIADES NEO 4": 49070, "SKYSAT-C3": 41774, "ICEYE-X49": 62384, "UMBRA-07": 58297, "WORLDVIEW-3 (WV-3)": 40115, "SENTINEL-1C": 62261, "PLEIADES NEO 3": 48268,
         "ICEYE-X2": 43800}
CURRENT = ["LEGION 4", "LEGION 6", "CAPELLA-14 (ACADIA-4)", "CAPELLA-13 (ACADIA-3)", "PLEIADES NEO 4", "SKYSAT-C3",
           "ICEYE-X49", "UMBRA-07"]
# Sector centres used by saves from earlier versions (open-ocean points with invented names).  The
# current scenario carries its own `sector_geo`: the real places (Fiery Cross Reef, Scarborough Shoal,
# Yulin Naval Base on Hainan, the Bashi Channel).
SECTOR_GEO = {
    "A": (9.0, 113.5),
    "B": (12.0, 117.0),
    "C": (17.5, 113.5),
    "D": (14.5, 111.0),
}


def sector_geo(scn: dict) -> dict:
    """{sector id: (lat, lon)} for this scenario: its own `sector_geo`, else the earlier fixed points."""
    g = scn.get("sector_geo") or {}
    return {k: (float(g[k]["lat"]), float(g[k]["lon"])) if k in g else SECTOR_GEO.get(k, (0.0, 0.0))
            for k in scn["sectors"]}


# ------------------------------------------------------------------ TLE store
def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()[:12]


def tle_epoch(line1: str) -> datetime:
    yy, doy = int(line1[18:20]), float(line1[20:32])
    year = 2000 + yy if yy < 57 else 1900 + yy
    return datetime(year, 1, 1, tzinfo=timezone.utc) + timedelta(days=doy - 1)


def tle_checksum_ok(line: str) -> bool:
    """The modulo-10 checksum in column 69 of a TLE line (digits add their value, '-' adds 1)."""
    if len(line) < 69 or not line[68].isdigit():
        return False
    return sum(int(c) if c.isdigit() else (1 if c == "-" else 0) for c in line[:68]) % 10 == int(line[68])


def tle_summary(line1: str, line2: str) -> dict:
    """Orbit facts read straight from the element set (mean elements; altitudes are approximate)."""
    n = float(line2[52:63])                                   # mean motion, revolutions per day
    ecc = float("0." + line2[26:33].strip())
    a = (398600.4418 / (n * 2 * math.pi / 86400) ** 2) ** (1 / 3)   # semi-major axis, km
    return {"inclination_deg": round(float(line2[8:16]), 3), "mean_motion_rev_day": round(n, 5),
            "period_min": round(1440 / n, 2), "eccentricity": ecc,
            "perigee_km": round(a * (1 - ecc) - 6378.137), "apogee_km": round(a * (1 + ecc) - 6378.137)}


def validate_tle(entry: dict, expect_catnr: int | None = None, now: datetime | None = None) -> list[str]:
    """Problems with one element set, as sentences; an empty list means it is fit to use.

    Checks the format and both checksums, that both lines carry the expected catalogue number, that the epoch
    is not in the future, that the orbit is a plausible low-Earth imaging orbit, and that the SGP4 propagator
    accepts it and returns a position at its own epoch."""
    l1, l2, out = entry.get("line1", ""), entry.get("line2", ""), []
    if not (l1.startswith("1 ") and l2.startswith("2 ") and len(l1) == 69 and len(l2) == 69):
        return ["not a two-line element set (each line must be 69 characters)"]
    if not tle_checksum_ok(l1) or not tle_checksum_ok(l2):
        out.append("checksum failed: the element set was corrupted in transit")
    if l1[2:7] != l2[2:7]:
        out.append("the two lines carry different catalogue numbers")
    if expect_catnr is not None and l1[2:7].strip() != str(expect_catnr):
        out.append(f"catalogue number {l1[2:7].strip()} is not the expected {expect_catnr}")
    try:
        ep = tle_epoch(l1)
        if ep - (now or datetime.now(timezone.utc)) > timedelta(days=2):
            out.append(f"epoch {ep:%Y-%m-%d} is in the future")
        s = tle_summary(l1, l2)
        if not 11.0 <= s["mean_motion_rev_day"] <= 16.6:
            out.append(f"mean motion {s['mean_motion_rev_day']} rev/day is not a low-Earth orbit")
        elif s["perigee_km"] < 250:
            out.append(f"perigee about {s['perigee_km']} km: the satellite is re-entering")
    except (ValueError, IndexError) as e:
        out.append(f"elements could not be read ({e})")
        return out
    if not out:
        try:
            ts = _ts()
            pos = satellite({"line1": l1, "line2": l2, "name": entry.get("name", "")}, ts).at(ts.from_datetime(ep))
            r = float(sum(x * x for x in pos.position.km) ** 0.5)
            if not 6500 < r < 8500:
                out.append(f"propagated radius {r:.0f} km at epoch is not a low-Earth orbit")
        except Exception as e:                                  # the propagator rejected the elements
            out.append(f"SGP4 rejected the elements ({e})")
    return out


def _entry(name: str, title: str, l1: str, l2: str, source: str, provider: str) -> dict:
    return {"name": name, "line1": l1, "line2": l2, "catnr": int(l1[2:7]), "catalog_name": title.strip(),
            "epoch": tle_epoch(l1).isoformat(), "source": source, "provider": provider,
            "fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "sha": _sha(l1 + l2)}


def _http_get(url: str, timeout: int, data: bytes | None = None) -> str:
    assert_allowed_endpoint(url)
    req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT, "Accept": "text/plain"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace").replace("\r", "")


def _parse_3le(txt: str) -> list[tuple[str, str, str]]:
    """[(title, line1, line2)] from TLE or 3LE text (Space-Track prefixes the title line with '0 ')."""
    lines = [l.rstrip() for l in txt.splitlines() if l.strip()]
    out = []
    for i, l in enumerate(lines):
        if l.startswith("1 ") and i + 1 < len(lines) and lines[i + 1].startswith("2 "):
            title = lines[i - 1] if i and not lines[i - 1].startswith(("1 ", "2 ")) else ""
            out.append((title[2:] if title.startswith("0 ") else title, l, lines[i + 1]))
    return out


def fetch_tle(name: str, timeout: int = 20) -> dict:
    """One object's current elements from CelesTrak, by NORAD catalogue number when known (the name query
    fails for some constellations). Raises if the object is missing or its elements fail validation."""
    url = (CELESTRAK_CATNR.format(catnr=CATNR[name]) if name in CATNR
           else CELESTRAK.format(name=urllib.parse.quote(name)))
    txt = _http_get(url, timeout)
    for title, l1, l2 in _parse_3le(txt):
        if name in CATNR or title.strip() == name:
            e = _entry(name, title, l1, l2, url, "CelesTrak")
            bad = validate_tle(e, CATNR.get(name))
            if bad:
                raise ValueError(f"{name}: {'; '.join(bad)}")
            return e
    raise ValueError(f"{name}: not found in the CelesTrak response ({' '.join(txt.split())[:80] or 'empty'})")


def spacetrack_credentials() -> tuple[str, str] | None:
    import os
    u, p = os.environ.get("SPACETRACK_USER"), os.environ.get("SPACETRACK_PASSWORD")
    return (u, p) if u and p else None


def fetch_spacetrack(names: list[str], timeout: int = 40) -> dict:
    """The newest elements for several objects from Space-Track.org in ONE request (its usage policy asks for
    that). Needs a free account: SPACETRACK_USER and SPACETRACK_PASSWORD. Returns {name: entry}."""
    cred = spacetrack_credentials()
    if not cred:
        raise RuntimeError("Space-Track credentials not set (SPACETRACK_USER, SPACETRACK_PASSWORD)")
    by_cat = {CATNR[n]: n for n in names if n in CATNR}
    query = SPACETRACK_QUERY.format(ids=",".join(str(c) for c in sorted(by_cat)))
    body = urllib.parse.urlencode({"identity": cred[0], "password": cred[1], "query": query}).encode()
    txt = _http_get(SPACETRACK_LOGIN, timeout, body)
    out = {}
    for title, l1, l2 in _parse_3le(txt):
        n = by_cat.get(int(l1[2:7]))
        if n:
            e = _entry(n, title, l1, l2, query, "Space-Track")
            if not validate_tle(e, CATNR[n]):
                out[n] = e
    if not out:
        raise ValueError(f"Space-Track returned no usable elements ({' '.join(txt.split())[:80] or 'empty'})")
    return out


def position_difference_km(a: dict, b: dict) -> float:
    """How far apart two element sets put the same satellite, both propagated to the later of the two epochs."""
    ts = _ts()
    t = ts.from_datetime(max(datetime.fromisoformat(a["epoch"]), datetime.fromisoformat(b["epoch"])))
    pa, pb = satellite(a, ts).at(t).position.km, satellite(b, ts).at(t).position.km
    return round(float(sum((x - y) ** 2 for x, y in zip(pa, pb)) ** 0.5), 2)


def load_cache() -> dict:
    return json.loads(CACHE.read_text()) if CACHE.exists() else {}


def _write_json(path: Path, obj) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, indent=1))
    tmp.replace(path)                       # atomic: a reader never sees a half-written file


def load_status() -> dict:
    try:
        return json.loads(STATUS.read_text())
    except (OSError, ValueError):
        return {}


def cache_age_days(cache: dict | None = None, now: datetime | None = None) -> float | None:
    """Days since the oldest current satellite's elements were last fetched (None if any is missing)."""
    cache = load_cache() if cache is None else cache
    now = now or datetime.now(timezone.utc)
    try:
        return max((now - datetime.fromisoformat(cache[n]["fetched_at"])).total_seconds() for n in CURRENT) / 86400
    except (KeyError, ValueError):
        return None


def update_cache(names=None, source: str = "auto", force: bool = False, pause_s: float = 1.0) -> dict:
    """Refresh the element sets from the public catalogues and record what happened.

    source: "celestrak" (no account), "spacetrack" (free account), or "auto": CelesTrak first, Space-Track for
    anything CelesTrak could not supply, and, when Space-Track credentials are present, a cross-check of the
    two catalogues against each other.

    Safe to run as often as you like: unless `force`, nothing is fetched within MIN_FETCH_HOURS of the last
    check (CelesTrak updates a few times a day and asks clients not to poll). A new element set replaces the
    stored one only if it passes `validate_tle` and is not older than what is already held, so a bad download
    never makes the data worse. Returns the report that is also written to data/tle_status.json.
    """
    names = list(names or CURRENT)
    now = datetime.now(timezone.utc)
    cache, prev = load_cache(), load_status()
    report = {"checked_at": now.isoformat(timespec="seconds"), "source": source, "skipped": False,
              "updated": [], "unchanged": [], "errors": [], "satellites": {}}
    last = prev.get("checked_at")
    if not force and last and (now - datetime.fromisoformat(last)) < timedelta(hours=MIN_FETCH_HOURS) \
            and all(n in cache for n in names):
        report.update(prev, skipped=True)
        return report
    fresh, st = {}, {}
    if source in ("auto", "celestrak"):
        for n in names:
            try:
                fresh[n] = fetch_tle(n)
            except Exception as e:                # network or validation failure: the stored copy is kept
                report["errors"].append(f"CelesTrak {n}: {e}"[:300])
            time.sleep(pause_s)
    if source == "spacetrack" or (source == "auto" and spacetrack_credentials()):
        try:
            st = fetch_spacetrack(names)
        except Exception as e:
            report["errors"].append(f"Space-Track: {e}"[:300])
    for n in names:
        new, other = fresh.get(n), st.get(n)
        if new is None or (other and datetime.fromisoformat(other["epoch"]) > datetime.fromisoformat(new["epoch"])):
            new, other = other or new, new if other else None
        old = cache.get(n)
        row = {"catnr": CATNR.get(n)}
        if new and other and new is not other:
            row["crosscheck_km"] = position_difference_km(new, other)
            if row["crosscheck_km"] > CROSSCHECK_KM:
                report["errors"].append(f"{n}: CelesTrak and Space-Track disagree by {row['crosscheck_km']} km")
        if new is None:                                        # the fetch error is already in the report
            if not old:
                report["errors"].append(f"{n}: no source returned usable elements and none is stored")
        elif old and datetime.fromisoformat(new["epoch"]) < datetime.fromisoformat(old["epoch"]):
            report["unchanged"].append(n)                      # never step back to older elements
        elif old and old.get("sha") == new["sha"]:
            cache[n] = dict(old, fetched_at=new["fetched_at"])   # same elements, confirmed current today
            report["unchanged"].append(n)
        else:
            cache[n] = new
            report["updated"].append(n)
        cur = cache.get(n)
        if cur:
            row.update(epoch=cur["epoch"], provider=cur.get("provider", "CelesTrak"),
                       age_days=round((now - datetime.fromisoformat(cur["epoch"])).total_seconds() / 86400, 2),
                       **tle_summary(cur["line1"], cur["line2"]))
        report["satellites"][n] = row
    if report["updated"] or report["unchanged"]:
        _write_json(CACHE, cache)
    _write_json(STATUS, report)
    return report


def refresh_cache(names=None) -> tuple[dict, list[str]]:
    """Fetch every current element set now; keep the stored entry on failure. Returns (cache, errors)."""
    rep = update_cache(names, force=True)
    return load_cache(), rep["errors"]


_auto = {"started": False}


def refresh_if_due(max_age_days: float = UPDATE_EVERY_DAYS, background: bool = True) -> bool:
    """Start one refresh if the stored elements are older than a week. The app calls this at start-up, so a
    long-running deployment keeps itself current without a scheduler. Never raises; ORBIT_AUTO_UPDATE=0 turns
    it off (for an air-gapped host). Returns True if a refresh was started."""
    import os
    import threading
    if _auto["started"] or os.environ.get("ORBIT_AUTO_UPDATE", "1").strip().lower() in ("0", "off", "false", "no"):
        return False
    age = cache_age_days()
    last = load_status().get("checked_at")
    recently = last and (datetime.now(timezone.utc) - datetime.fromisoformat(last)) < timedelta(hours=12)
    if age is not None and age < max_age_days or recently:
        return False
    _auto["started"] = True

    def run():
        try:
            update_cache()
        except Exception:                          # offline, read-only disk: keep what we have
            pass
    if background:
        threading.Thread(target=run, name="orbit-update", daemon=True).start()
    else:
        run()
    return True


def get_tles(mode: str) -> tuple[dict, dict]:
    """mode 'live' fetches (falls back to cache); 'cached' uses the stored snapshot."""
    info = {"requested": mode, "errors": []}
    if mode == "live":
        tles, errs = refresh_cache()
        info["errors"] = errs
        info["source"] = "live CelesTrak fetch" if not errs else "live fetch with cached fallback for failures"
    else:
        tles = load_cache()
        age = cache_age_days(tles)
        info["source"] = "stored CelesTrak element sets" + (f", last fetched {age:.0f} day(s) ago" if age is not None else "")
    return tles, info


# ------------------------------------------------------------------ geometry
def sun_elevation(lat: float, lon: float, when: datetime) -> float:
    """NOAA low-precision solar elevation (degrees); adequate for day/night gating."""
    d = when.timetuple().tm_yday
    hr = when.hour + when.minute / 60 + when.second / 3600
    g = 2 * math.pi / 365 * (d - 1 + (hr - 12) / 24)
    decl = (0.006918 - 0.399912 * math.cos(g) + 0.070257 * math.sin(g) - 0.006758 * math.cos(2 * g)
            + 0.000907 * math.sin(2 * g) - 0.002697 * math.cos(3 * g) + 0.00148 * math.sin(3 * g))
    eqt = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g)
                    - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    tst = hr * 60 + eqt + 4 * lon
    ha = math.radians(tst / 4 - 180)
    la = math.radians(lat)
    cz = math.sin(la) * math.sin(decl) + math.cos(la) * math.cos(decl) * math.cos(ha)
    return math.degrees(math.asin(max(-1, min(1, cz))))


def _res_for(native: str, el: float) -> str:
    i = RES_ORDER.index(native)
    return native if el >= NATIVE_EL else RES_ORDER[max(0, i - 1)]


# Native image quality looking near straight down (one tier worse at a low look angle).
# Legion and Pleiades Neo: 30 cm class optical.  Capella, ICEYE and Umbra spotlight SAR: 0.25 to 0.5 m, but radar
# imagery identifies and never classifies or targets in this exercise.  The four stand-ins at the end belong to saves from earlier versions.
NATIVE_RES = {"LEGION-4": "very_high", "LEGION-6": "very_high", "CAPELLA-14": "very_high", "CAPELLA-13": "very_high",
              "PNEO-4": "very_high", "SKYSAT-C3": "high", "ICEYE-X49": "high", "UMBRA-07": "very_high",
              "NEO-1": "very_high", "NSAR-1": "high", "CEO-2": "very_high", "CSAR-3": "medium"}
CAPACITY = {"LEGION-4": 1, "LEGION-6": 1, "CAPELLA-14": 1, "CAPELLA-13": 1, "PNEO-4": 2, "SKYSAT-C3": 2,
            "ICEYE-X49": 2, "UMBRA-07": 2,
            "NEO-1": 1, "NSAR-1": 1, "CEO-2": 2, "CSAR-3": 2}


def _ts():
    from skyfield.api import load
    return load.timescale(builtin=True)


def satellite(tle: dict, ts=None):
    from skyfield.api import EarthSatellite
    return EarthSatellite(tle["line1"], tle["line2"], tle["name"], ts or _ts())


def compute_passes(tle: dict, lat: float, lon: float, t0: datetime, t1: datetime, min_el: float) -> list[dict]:
    from skyfield.api import wgs84
    ts = _ts()
    sat = satellite(tle, ts)
    tgt = wgs84.latlon(lat, lon)
    times, events = sat.find_events(tgt, ts.from_datetime(t0), ts.from_datetime(t1), altitude_degrees=min_el)
    out = []
    for t, ev in zip(times, events):
        if ev != 1:  # culmination
            continue
        alt, az, dist = (sat - tgt).at(t).altaz()
        g = sat.at(t)
        sp = wgs84.subpoint_of(g)
        out.append({"time": t.utc_datetime().replace(microsecond=0), "elevation": round(alt.degrees, 1),
                    "range_km": round(dist.km), "azimuth": round(az.degrees, 1),
                    "sub_lat": round(float(sp.latitude.degrees), 3), "sub_lon": round(float(sp.longitude.degrees), 3),
                    "alt_km": round(float(wgs84.height_of(g).km), 1)})
    return out


def ground_track(tle: dict, t0: datetime, t1: datetime, step_s: int = 60) -> list[tuple]:
    """[(utc, lat, lon, alt_km)] sub-satellite points."""
    from skyfield.api import wgs84
    ts = _ts()
    sat = satellite(tle, ts)
    n = max(2, int((t1 - t0).total_seconds() // step_s) + 1)
    times = ts.from_datetimes([t0 + timedelta(seconds=i * step_s) for i in range(n)])
    sp = wgs84.subpoint_of(sat.at(times))
    h = wgs84.height_of(sat.at(times)).km
    return [(times[i].utc_datetime(), float(sp.latitude.degrees[i]), float(sp.longitude.degrees[i]), float(h[i]))
            for i in range(n)]


# --------------------------------------------------------- scenario overlay
def default_start(tles: dict) -> datetime:
    """Deterministic default: 00Z on the day after the newest TLE epoch."""
    eps = [datetime.fromisoformat(t["epoch"]) for t in tles.values()] or [datetime.now(timezone.utc)]
    d = max(eps)
    return datetime(d.year, d.month, d.day, tzinfo=timezone.utc) + timedelta(days=1)


def apply_orbits(scn: dict, mode: str = "cached", start: datetime | None = None,
                 tles: dict | None = None) -> dict:
    """Return a copy of `scn` whose satellite windows come from orbital geometry."""
    if mode == "off":
        return scn
    if tles is None:
        tles, info = get_tles(mode)
    else:
        info = {"requested": mode, "source": "caller-supplied TLEs", "errors": []}
    start = start or default_start(tles)
    if start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    out = copy.deepcopy(scn)
    hours = out["meta"].get("turn_length_hours", 6)
    turns = out["meta"]["max_turn"] + int(out["meta"].get("extension_turns", 0))
    prov, windows, kept_precomputed, notes = {}, [], [], []
    sat_ids = {s["id"]: s for s in out["satellites"]}
    for aid, sat in sat_ids.items():
        name = PROXIES.get(aid)
        tle = tles.get(name) if name else None
        age = (start - datetime.fromisoformat(tle["epoch"])).total_seconds() / 86400 if tle else None
        status = ("missing" if tle is None else "stale" if abs(age) > STALE_DAYS
                  else "aging" if abs(age) > WARN_DAYS else "fresh")
        prov[aid] = {"proxy": name, "status": status, "tle_age_days": None if age is None else round(age, 2),
                     **({k: tle[k] for k in ("catnr", "epoch", "source", "fetched_at", "sha", "line1", "line2")}
                        if tle else {})}
        if status in ("missing", "stale"):
            kept = [w for w in scn["windows"] if w["asset"] == aid]
            for w in kept:
                w = dict(w, geometry="precomputed (fallback: TLE " + status + ")")
                kept_precomputed.append(w)
            notes.append(f"{aid}: TLE {status}; kept {len(kept)} precomputed window(s) [LABELLED FALLBACK]")
            continue
        sensor = sat["sensor"]
        geo = sector_geo(out)
        for sid in sorted(out["sectors"]):
            lat, lon = geo[sid]
            t0, t1 = start, start + timedelta(hours=hours * turns)
            for p in compute_passes(tle, lat, lon, t0, t1, MIN_EL[sensor]):
                turn = int((p["time"] - start).total_seconds() // (hours * 3600)) + 1
                sun = round(sun_elevation(lat, lon, p["time"]), 1)
                if sensor == "EO" and sun < EO_MIN_SUN:
                    continue  # EO pass at night: no usable window
                windows.append({
                    "id": f"O{turn}{aid.replace('-', '')}{sid}{p['time']:%H%M}",
                    "asset": aid, "turn": turn, "sector": sid,
                    "time": f"{p['time']:%d%b %H%MZ}".upper(), "utc": p["time"].isoformat(),
                    "res": _res_for(NATIVE_RES[aid], p["elevation"]), "capacity": CAPACITY[aid],
                    "elevation": p["elevation"], "sun_elevation": sun if sensor == "EO" else None,
                    "range_km": p["range_km"], "sub_lat": p["sub_lat"], "sub_lon": p["sub_lon"],
                    "alt_km": p["alt_km"],
                    "geometry": f"Skyfield/{name} TLE {tle['sha']} (illustrative, not confirmed availability)",
                })
    windows.sort(key=lambda w: (w["turn"], w["utc"], w["asset"], w["sector"]))
    out["windows"] = windows + kept_precomputed
    out["meta"] = dict(out["meta"], version=out["meta"]["version"] + "+orbits",
                       orbit_mode=mode, exercise_start=start.isoformat(),
                       orbit_source=info.get("source"), orbit_errors=info.get("errors", []),
                       orbit_notes=notes, orbit_provenance=prov,
                       orbit_fingerprint=_sha(json.dumps([prov, start.isoformat()], sort_keys=True, default=str)))
    out["sector_geo"] = {k: {"lat": v[0], "lon": v[1]} for k, v in sector_geo(out).items()}
    validate_scenario(out)
    return out


def format_report(rep: dict) -> str:
    rows = [f"Orbit data check {rep.get('checked_at', '?')}" + (" (skipped: checked recently; use --force)"
                                                                 if rep.get("skipped") else "")]
    rows.append(f"{'Satellite':24} {'NORAD':>6} {'Epoch (UTC)':17} {'Age d':>6} {'Incl':>7} {'Alt km':>9} "
                f"{'Period':>7}  Source")
    for n, r in rep.get("satellites", {}).items():
        if "epoch" not in r:
            rows.append(f"{n:24} {r.get('catnr') or '':>6} no elements held")
            continue
        rows.append(f"{n:24} {r['catnr']:>6} {r['epoch'][:16].replace('T', ' '):17} {r['age_days']:>6.1f} "
                    f"{r['inclination_deg']:>7.2f} {r['perigee_km']:>4}-{r['apogee_km']:<4} {r['period_min']:>7.2f}  "
                    f"{r.get('provider', '')}" + (f" (cross-check {r['crosscheck_km']} km)" if "crosscheck_km" in r else "")
                    + ("  [UPDATED]" if n in rep.get("updated", []) else ""))
    rows += ["ERROR: " + e for e in rep.get("errors", [])]
    return "\n".join(rows)


def status_report() -> dict:
    """What is held now, without fetching anything: each satellite's elements, their age and any problems."""
    cache, now = load_cache(), datetime.now(timezone.utc)
    rep = {"checked_at": load_status().get("checked_at", "never"), "satellites": {}, "errors": [], "updated": []}
    for n in CURRENT:
        e = cache.get(n)
        if not e:
            rep["satellites"][n] = {"catnr": CATNR.get(n)}
            rep["errors"].append(f"{n}: no elements held")
            continue
        age = round((now - datetime.fromisoformat(e["epoch"])).total_seconds() / 86400, 2)
        rep["satellites"][n] = {"catnr": e["catnr"], "epoch": e["epoch"], "age_days": age,
                                "provider": e.get("provider", "CelesTrak"), **tle_summary(e["line1"], e["line2"])}
        rep["errors"] += [f"{n}: {b}" for b in validate_tle(e, CATNR.get(n))]
        if age > STALE_DAYS:
            rep["errors"].append(f"{n}: elements are {age:.0f} days old (stale after {STALE_DAYS:.0f}); run the update")
    return rep


def main(argv=None) -> int:
    """python -m <package>.orbits [update|status] [--force] [--source auto|celestrak|spacetrack] [--if-older-than DAYS]"""
    import argparse
    from . import config
    config.ensure_loaded()
    ap = argparse.ArgumentParser(prog="orbits", description="Keep the satellite element sets current.")
    ap.add_argument("cmd", nargs="?", default="update", choices=["update", "status"])
    ap.add_argument("--force", action="store_true", help="fetch even if the catalogues were checked in the last 2 hours")
    ap.add_argument("--source", default="auto", choices=["auto", "celestrak", "spacetrack"])
    ap.add_argument("--if-older-than", type=float, default=None, metavar="DAYS",
                    help="do nothing unless the stored elements were fetched more than DAYS ago (weekly job: 7)")
    ap.add_argument("--json", action="store_true", help="print the report as JSON")
    a = ap.parse_args(argv)
    if a.cmd == "status":
        rep = status_report()
    else:
        age = cache_age_days()
        if a.if_older_than is not None and age is not None and age < a.if_older_than and not a.force:
            print(f"Stored elements were fetched {age:.1f} day(s) ago: nothing to do.")
            return 0
        rep = update_cache(source=a.source, force=a.force)
    print(json.dumps(rep, indent=1) if a.json else format_report(rep))
    return 1 if rep.get("errors") else 0


if __name__ == "__main__":
    raise SystemExit(main())
