"""Offline QA for the eight satellite tracks in the default exercise's orbit replay.

The exercise day is drawn by the seed from the days that follow the pinned element snapshot, so the
check takes the day from the replay, requires it to be one of those days, and propagates the elements
to it independently. Only aggregate rounding errors leave this check. A different snapshot requires a
deliberate review of the fixture before the replay can be verified.
"""
from __future__ import annotations

import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from skyfield.api import EarthSatellite, load, wgs84

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from watchfloor import continuous, orbits

# Pin the release data and the separate frozen fixture used by tests/conftest.py.
SNAPSHOTS = {
    "6d1d742f2dc07b4c725f3f7fcadc1a46bb047921826aa8dbbd898bf8ad3db24a": datetime(2026, 12, 21, tzinfo=timezone.utc),
    "41c1f25b0b977898b6b5954d00faefdfdbfdeb6286e450eb30d4928fedb840ee": datetime(2026, 12, 15, tzinfo=timezone.utc),
    "c2c1fbdc6dad2accc8eac901f81778bf7fef7724879a21366e72309a811a962e": datetime(2026, 11, 13, tzinfo=timezone.utc),
}
SECONDS = np.arange(0, 86401, 60)


def _digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def _require(condition):
    if not condition:
        raise ValueError("Pinned display data mismatch")


def verify():
    cache = orbits.load_cache()
    entries = [cache[name] for name in orbits.CURRENT]
    _require(len(entries) == 8)
    first = SNAPSHOTS[_digest(entries)]
    replay = continuous.build_world()
    tracks = replay["satellites"]
    meta = replay["meta"]
    _require(len(tracks) == 8 and not meta["orbit_exclusions"])
    day = datetime.fromisoformat(replay["epoch"].replace("Z", "+00:00"))
    later = (day - first).total_seconds() / 86400
    _require(replay["epoch"] == day.strftime("%Y-%m-%dT00:00:00Z") and replay["duration"] == 86400)
    _require(later == int(later) and 0 <= later < continuous.DAY_SPREAD)
    _require(meta["orbit_sample_seconds"] == 60)
    fingerprints = []
    # Independent of the exporter’s datetime list and separate lat/lon and
    # height queries. Skyfield uses its packaged clock data only.
    ts = load.timescale(builtin=True)
    times = ts.from_datetime(day) + SECONDS / 86400
    maxima = np.zeros(3)
    errors = 0
    for track, entry in zip(tracks, entries, strict=True):
        name = entry["name"]
        number = orbits.CATNR[name]
        p = track["provenance"]
        _require(track["name"] == name == entry.get("catalog_name", name) == orbits.PROXIES[track["id"]])
        _require(number == p["catnr"] == p["norad"] == entry["catnr"])
        for key in ("source", "fetched_at", "line1", "line2"):
            _require(p[key] == entry[key])
        _require(p["provider"] == entry.get("provider", "CelesTrak") == "CelesTrak" and p["source"] == orbits.CELESTRAK_CATNR.format(catnr=number))
        _require(p["sample_seconds"] == 60 and p["propagator"] == "Skyfield / SGP4")
        lines = (entry["line1"], entry["line2"])
        for i, line in enumerate(lines, 1):
            _require(len(line) == 69 and line.startswith(f"{i} {number}") and orbits.tle_checksum_ok(line))
        fingerprint = hashlib.sha256("".join(lines).encode()).hexdigest()
        _require(fingerprint == p["fingerprint"] and fingerprint[:12] == entry["sha"])
        fingerprints.append(fingerprint)
        epoch = orbits.tle_epoch(lines[0])
        _require(epoch == datetime.fromisoformat(entry["epoch"]))
        _require(p["epoch"] == p["element_epoch"] == epoch.isoformat().replace("+00:00", "Z"))
        age = (day - epoch).total_seconds() / 86400
        status = "fresh" if age + 1 <= orbits.WARN_DAYS else "aging"
        _require(p["age_days"] == round(age, 3) and p["status"] == status and 0 <= age <= 2 + later)

        route = track["route"]
        _require(np.array_equal([point["t"] for point in route], SECONDS))
        saved = np.array([[point[k] for k in ("lat", "lon", "alt")] for point in route])
        position = EarthSatellite(*lines, name, ts).at(times)
        _require(not any(position.message))
        geo = wgs84.geographic_position_of(position)
        expected = np.column_stack((geo.latitude.degrees, geo.longitude.degrees, geo.elevation.km))
        delta = np.abs(saved - expected)
        _require(np.isfinite(delta).all())
        maxima = np.maximum(maxima, delta.max(axis=0))
        # Half a unit at the export precision, with a small floating-point allowance.
        errors += int(np.any(delta > [5.01e-7, 5.01e-7, 5.01e-5], axis=1).sum())

    _require(meta["orbit_fingerprint"] == _digest({"epoch": replay["epoch"], "elements": fingerprints}))
    return {"tracks": len(tracks), "samples": len(tracks) * len(SECONDS), "errors": errors,
            "max_angle_error_deg": float(max(maxima[:2])), "max_height_error_m": float(maxima[2] * 1000)}


def main():
    try:
        result = verify()
    except (ValueError, KeyError, TypeError, AttributeError, IndexError, OSError, ArithmeticError):
        result = {"errors": 1}
    print(json.dumps(result, sort_keys=True))
    return int(result["errors"] != 0)


if __name__ == "__main__":
    raise SystemExit(main())
