"""Write the stored exercise and the reference values the browser's rule tests are held to.

    python scripts/make_fixtures.py

frontend/tests/fixtures/world-42.json is `build_world(42)` as the server hands it over. tracks-reference.json
is what watchfloor/tracks.py computes for the moving requirements of a few seeds: positions on the true
tracks, the estimate from the reports and from a set of fixes, the worksheet's course and speed bands, the
flying programmes of the apron at Fiery Cross and where some of the neutral vessels are.
Both sides test against it: tests/test_tracks.py that it is still what tracks.py computes, and
frontend/tests/tracks.test.js that frontend/src/tracks.js computes the same.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from watchfloor import continuous, sentry, tracks  # noqa: E402

FIXTURES = ROOT / "frontend" / "tests" / "fixtures"
SEEDS = (42, 14, 2)          # between them: both moving requirements, and every kind of variant


def reference() -> dict:
    cases = []
    for seed in SEEDS:
        for pir in sentry.build_scenario(seed)["pirs"]:
            if not pir["moving"]:
                continue
            track, reports, motion, issued = pir["track"], pir["reports"], pir["motion"], pir["issued"]
            times = [track[0]["t"], reports[0]["t"], issued, issued + 1800, issued + 5400, issued + 9000, issued + 16_200, min(86_400, issued + 30_000), 86_400]
            states = [[t, *(tracks.state(track, t)[k] for k in ("lat", "lon", "course", "kn"))] for t in times]

            def fix(n, shot, at, marked, off_km=0.0, **more):
                p = tracks.destination(tracks.position(track, at), 70.0, off_km)
                return {"id": f"FIX-{n:03d}", "pir": pir["id"], "shot": shot, "t": marked, "at": at, "lat": round(p["lat"], 5), "lon": round(p["lon"], 5), **more}

            # one fix; a second forty minutes later; a third marked on empty sea, then marked again properly; a fourth withdrawn
            fixes = [fix(1, "IMG-001", issued + 3600, issued + 3660), fix(2, "IMG-002", issued + 6000, issued + 6060),
                     fix(3, "IMG-003", issued + 9000, issued + 9100, 25.0), fix(4, "IMG-003", issued + 9000, issued + 9400, 0.4),
                     fix(5, "IMG-004", issued + 12_000, issued + 12_060), {**fix(6, "IMG-004", issued + 12_000, issued + 12_600), "clear": True}]
            asks = [(issued, None), (issued + 3000, None), (issued + 3700, None), (issued + 5400, None), (issued + 6100, None), (issued + 9200, None),
                    (issued + 9500, None), (issued + 12_100, None), (issued + 12_700, None), (issued + 20_000, issued + 6100), (min(86_400, issued + 40_000), None)]
            estimates = []
            for t, as_of in asks:
                e = tracks.estimate(reports, fixes, motion, t, as_of)
                estimates.append({"t": t, "as_of": as_of, "lat": e["lat"], "lon": e["lon"], "course": e["course"], "kn": e["kn"], "by": e["by"],
                                  "datum": e["datum"]["id"], "radius_km": e["radius_km"], "farthest_km": e["farthest_km"]})
            # A crew's contact reports beside them: a hold of forty minutes reported every five, on the subject; a later
            # hold of a wrong contact 30 km off, voided when the crew releases it; and one report long after.
            def contact(n, at, off_km=0.0, **more):
                p = tracks.destination(tracks.position(track, at), 200.0, off_km)
                return {"id": f"CR-{n:03d}", "pir": pir["id"], "asset": "MQ9-1", "t": at, "at": at, "lat": round(p["lat"], 5), "lon": round(p["lon"], 5), **more}

            contacts = [contact(n + 1, issued + 7200 + 300 * n) for n in range(9)] + [contact(20 + n, issued + 14_400 + 300 * n, 30.0, void=issued + 15_600) for n in range(4)] + \
                       [contact(30, min(86_000, issued + 26_000))]
            asks = [(issued + 7100, None), (issued + 7200, None), (issued + 7500, None), (issued + 8500, None), (issued + 9200, None), (issued + 9700, None),
                    (issued + 12_100, None), (issued + 14_500, None), (issued + 15_500, None), (issued + 15_600, None), (issued + 20_000, issued + 15_000),
                    (issued + 20_000, None), (min(86_400, issued + 27_000), None), (min(86_400, issued + 40_000), None)]
            crewed = []
            for t, as_of in asks:
                e = tracks.estimate(reports, fixes, motion, t, as_of, contacts)
                crewed.append({"t": t, "as_of": as_of, "lat": e["lat"], "lon": e["lon"], "course": e["course"], "kn": e["kn"], "by": e["by"],
                               "datum": e["datum"]["id"], "kind": e["datum"]["kind"], "radius_km": e["radius_km"], "farthest_km": e["farthest_km"]})
            cases.append({"seed": seed, "pir": pir["id"], "key": pir["key"], "variant": pir["variant"], "issued": issued, "track": track, "reports": reports,
                          "motion": motion, "states": states, "fixes": fixes, "estimates": estimates, "contacts": contacts, "crewed": crewed})
    # the flying programmes of the apron at Fiery Cross, with how many aircraft are off their stands through a watch
    flying = []
    for seed in (3, 11):
        for variant in ("true", "different", "benign"):
            sorties = tracks.make_sorties(seed, "FIGHTERS", variant)
            flying.append({"seed": seed, "variant": variant, "sorties": sorties, "away": [[t, tracks.away(sorties, t)] for t in range(30, 86_400, 900)]})
    # where some of the stored exercise's neutral vessels are at a few times
    fleet = sentry.build_scenario(42)["traffic"]
    vessels = [[v["id"], t, *(tracks.position(v["route"], t)[k] for k in ("lat", "lon"))]
               for v in fleet[::9] for t in (0, 21_600, 50_000, 86_400) if v["route"][0]["t"] <= t <= v["route"][-1]["t"]]
    courses = [0, 12, 22.4, 31, 33, 45, 90, 135, 157, 180, 200, 213, 225, 270, 315, 337.4, 348, 359.9]
    speeds = [0, 0.8, 1.6, 1.9, 2.4, 6, 7.2, 8.5, 9.5, 12, 14.2, 15.9, 18, 24.5, 25.5, 31]
    return {
        "constants": {"KNOT_KMH": tracks.KNOT_KMH, "REPORT_SPAN": tracks.REPORT_SPAN, "FIX_KM": tracks.FIX_KM, "MIN_BASELINE": tracks.MIN_BASELINE, "MAX_BASELINE": tracks.MAX_BASELINE,
                      "CMG_STALE": tracks.CMG_STALE, "CMG_ACCURACY": tracks.CMG_ACCURACY, "FIX_TRUE_KM": tracks.FIX_TRUE_KM, "FIX_NEAR": tracks.FIX_NEAR,
                      "COMPASS": tracks.COMPASS, "NO_COURSE": tracks.NO_COURSE, "SPEEDS": [list(s) for s in tracks.SPEEDS], "STOPPED_KN": tracks.STOPPED_KN,
                      "COURSE_TOLERANCE": tracks.COURSE_TOLERANCE, "SPEED_TOLERANCE": tracks.SPEED_TOLERANCE, "CREW": tracks.CREW},
        "cases": cases,
        # each type's climb: the law's figures and heights along it from the ground and from part way up (sentry.climb_height)
        "climb": {kind: {"law": sentry.climb_law(kind), "heights": [[h0, s, sentry.climb_height(sentry.climb_law(kind), h0, s)]
                                                                     for h0 in (0.0, 1.5, 6.0) for s in (0, 1, 59, 60, 61, 300, 600, 1200, 1800, 2400, 3000, 4000)]}
                  for kind in sentry.CLIMB},
        "apron": tracks.APRON, "flying": flying, "vessels": vessels,
        "bands": {"course": [[c, 12.0, tracks.course_answers(c, 12.0)] for c in courses] + [[200, 1.0, tracks.course_answers(200, 1.0)]],
                  "speed": [[k, tracks.speed_answers(k)] for k in speeds]},
    }


def write_weather_cases():
    """Weather fields for the ten visual replay cases, including both monsoon directions."""
    cases = {seed: sentry.build_scenario(seed)["weather"] for seed in (1, 2, 4, 7, 11, 38, 42, 58, 73, 93)}
    (FIXTURES / "weather-cases.json").write_text(json.dumps(cases, sort_keys=True, indent=2, allow_nan=False) + "\n")


def main():
    write_weather_cases()
    world = continuous.build_world(seed=42)
    (FIXTURES / "world-42.json").write_text(json.dumps(world, sort_keys=True, separators=(",", ":"), allow_nan=False))
    (FIXTURES / "tracks-reference.json").write_text(json.dumps(reference(), sort_keys=True, separators=(",", ":"), allow_nan=False))
    print("wrote", FIXTURES / "world-42.json", "and", FIXTURES / "tracks-reference.json")


if __name__ == "__main__":
    main()
