"""Red moves: the true tracks, the locating reports and the estimate's arithmetic (watchfloor/tracks.py).

The browser repeats the arithmetic (frontend/src/tracks.js) and is held to the stored reference checked
here; the rules built on it are tested in frontend/tests/tracks.test.js."""
import json
import math
import sys
from pathlib import Path

import pytest

from watchfloor import sentry, tracks

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "frontend" / "tests" / "fixtures"
SEEDS = range(1, 41)


@pytest.fixture(scope="module")
def requirements():
    """Every moving requirement of forty exercises, with its seed."""
    out = []
    for seed in SEEDS:
        out += [(seed, p) for p in sentry.build_scenario(seed)["pirs"] if p["moving"]]
    return out


def site_of(pir):
    return {"lat": sentry.SITES[pir["key"]]["lat"], "lon": sentry.SITES[pir["key"]]["lon"]}


def legs(track):
    for a, b in zip(track, track[1:]):
        dist = tracks.km(a, b)
        yield a, b, dist / ((b["t"] - a["t"]) / 3600) / tracks.KNOT_KMH, tracks.bearing(a, b) if dist > 1e-6 else None


def test_the_switch_is_on_and_an_exercise_says_so():
    """The watch is played against the estimates. The named site stays the requirement's reference: where its
    first report's story begins, and the place an exercise compiled without tracks would still be played at."""
    assert tracks.LIVE is True
    scenario = sentry.build_scenario(42)
    assert scenario["meta"]["moving_targets"] is True
    for pir in scenario["pirs"]:
        site = sentry.SITES[pir["key"]]
        assert (pir["lat"], pir["lon"], pir["extent_m"]) == (site["lat"], site["lon"], site["extent_m"])
        assert pir["axis"] is None or pir["moving"]


def test_which_requirements_move_is_decided_by_the_requirement_and_never_by_its_variant():
    assert set(tracks.MOTION) == {"COMBATANTS", "SAG"}
    assert all(set(m["variants"]) == {"true", "benign", "different"} for m in tracks.MOTION.values())
    seen = {}
    for seed in SEEDS:
        for pir in sentry.build_scenario(seed)["pirs"]:
            assert pir["moving"] == (pir["key"] in tracks.MOTION)
            seen.setdefault(pir["key"], set()).add(pir["variant"])
            if pir["moving"]:
                assert pir["track"] and pir["reports"] and pir["motion"]["top_kn"] == 30 and pir["motion"]["accuracy"] == tracks.ACCURACY
            else:
                assert pir["track"] is None and pir["reports"] == [] and pir["motion"] is None
    assert seen["COMBATANTS"] == seen["SAG"] == {"true", "benign", "different"}
    assert {"AMPHIB", "SORTIE", "SUBS", "RADARS", "FIGHTERS", "BARRIER", "MILITIA", "DREDGE"} <= set(seen)


def test_a_track_covers_the_watch_in_steady_legs_of_an_hour_or_three(requirements):
    for seed, pir in requirements:
        track = pir["track"]
        assert track[0]["t"] == -tracks.LEAD and track[-1]["t"] == tracks.DURATION, (seed, pir["id"])
        assert all(a["t"] < b["t"] for a, b in zip(track, track[1:]))
        spans = [b["t"] - a["t"] for a, b in zip(track, track[1:])]
        # a leg is shortened to stay in its area or to end with the watch, and is never a stub
        assert min(spans) >= 600 and max(spans) <= 14_400 + 600, (seed, pir["id"], min(spans), max(spans))
        assert sorted(spans)[len(spans) // 2] >= 2400, (seed, pir["id"])
        assert track == sentry.build_scenario(seed)["pirs"][[p["id"] for p in sentry.build_scenario(seed)["pirs"]].index(pir["id"])]["track"]


def test_a_track_never_crosses_land_leaves_its_area_or_runs_over_another_site(requirements):
    for seed, pir in requirements:
        site, spec = site_of(pir), tracks.MOTION[pir["key"]]
        others = [{"lat": s["lat"], "lon": s["lon"]} for k, s in sentry.SITES.items() if k != pir["key"]]
        for t in range(-tracks.LEAD, tracks.DURATION + 1, 600):
            p = tracks.position(pir["track"], t)
            assert not tracks.on_land(p["lat"], p["lon"]), (seed, pir["id"], t)
            assert tracks.coast_km(p["lat"], p["lon"]) >= tracks.LAND_MARGIN_KM - 1, (seed, pir["id"], t)
            assert tracks.km(site, p) <= spec["area_km"] + 0.5, (seed, pir["id"], t)
            assert tracks.BOX["lat"][0] < p["lat"] < tracks.BOX["lat"][1] and tracks.BOX["lon"][0] < p["lon"] < tracks.BOX["lon"][1]
            assert min(tracks.km(p, q) for q in others) >= tracks.SITE_MARGIN_KM - 1, (seed, pir["id"], t)


def test_the_coast_the_tracks_keep_off_is_the_one_the_game_draws():
    assert tracks.on_land(16.0, 121.0) and tracks.on_land(23.7, 121.0) and tracks.on_land(19.2, 109.7)      # Luzon, Taiwan, Hainan
    assert not tracks.on_land(21.30, 121.55) and not tracks.on_land(15.21, 118.14)                          # the Bashi Channel, east of Scarborough
    assert tracks.on_land(20.42, 121.97)                                                                    # Batan, in the Luzon Strait
    assert tracks.coast_km(21.30, 121.55) > 40 and tracks.coast_km(18.3, 120.45) < 15
    assert tracks.coast_km(14.0, 115.0, 60.0) == 60.0


def test_each_variant_moves_as_its_story_says(requirements):
    transit_first, counts = [], {}
    for seed, pir in requirements:
        v = tracks.MOTION[pir["key"]]["variants"][pir["variant"]]
        counts[(pir["key"], pir["variant"])] = counts.get((pir["key"], pir["variant"]), 0) + 1
        speeds = [kn for _, _, kn, _ in legs(pir["track"])]
        assert max(speeds) <= tracks.MOTION[pir["key"]]["top_kn"]
        if v["story"] == "drift":
            assert max(speeds) < tracks.STOPPED_KN, (seed, pir["id"], max(speeds))
            continue
        low = min(v["kn"][0], v.get("patrol_kn", v["kn"])[0])
        moving = [kn for kn in speeds if kn > 0.01]                # a leg with nowhere clear to go lies to
        assert len(moving) >= len(speeds) - 1 and min(moving) >= low - 0.05 and max(moving) <= v["kn"][1] + 0.05, (seed, pir["id"], min(moving), max(moving))
        if v["story"] == "transit":
            # the first leg after the anchor runs on the base course, within its zig, at transit speed
            anchor = tracks.report_times(seed, pir["key"], pir["issued"])[0][1]
            a, b, kn, course = next(leg for leg in legs(pir["track"]) if leg[0]["t"] == anchor)
            base = tracks._between(v["base"], tracks._roll(seed, f"{pir['key']}:base"))
            assert abs((course - base + 180) % 360 - 180) <= v["zig"][1] + 1.5, (seed, pir["id"], course, base)
            assert v["kn"][0] - 0.05 <= kn <= v["kn"][1] + 0.05
            transit_first.append(course)
    assert all(150 < c < 260 for c in transit_first)                # southbound, as the requirement asks
    assert len(counts) == 6, counts                                 # every variant of both was drawn somewhere in forty seeds


def test_a_transit_passes_its_named_site_at_the_time_its_first_report_describes(requirements):
    for seed, pir in requirements:
        first = pir["reports"][0]
        truth = tracks.position(pir["track"], first["t"])
        assert tracks.km(site_of(pir), truth) <= tracks.MOTION[pir["key"]]["anchor_km"] + 0.01, (seed, pir["id"])
        # so the place the requirement names is where the subject was last reported, within the report's error
        assert tracks.km(site_of(pir), first) <= tracks.MOTION[pir["key"]]["anchor_km"] + tracks.REPORT_KM[1] + 0.1


def test_reports_come_with_the_requirement_and_every_few_hours_after(requirements):
    assert not hasattr(tracks, "PERIOD") and tracks.REPORT_EVERY == (4 * 3600, 7 * 3600)
    minutes = set()
    for seed, pir in requirements:
        reports, issued = pir["reports"], pir["issued"]
        assert reports[0]["received"] == issued
        assert reports[-1]["received"] < tracks.DURATION <= reports[-1]["received"] + tracks.REPORT_EVERY[1] + 30
        for k, r in enumerate(reports):
            if k:
                # each comes four to seven hours after the one before, at a minute of its own
                gap = r["received"] - reports[k - 1]["received"]
                assert tracks.REPORT_EVERY[0] - 30 <= gap <= tracks.REPORT_EVERY[1] + 30 and r["received"] % 60 == 0, (seed, pir["id"], gap)
                minutes.add(r["received"] % 3600)
            assert tracks.REPORT_AGE[0] <= r["received"] - r["t"] <= tracks.REPORT_AGE[1]
            assert r["t"] >= -tracks.LEAD + tracks.REPORT_SPAN
            miss = tracks.km(r, tracks.position(pir["track"], r["t"]))
            assert tracks.REPORT_KM[0] - 0.1 <= miss <= tracks.REPORT_KM[1] + 0.1, (seed, pir["id"], miss)
            assert r["course"] % 5 == 0 and 0 <= r["course"] < 360 and r["kn"] == int(r["kn"]) >= 0
            assert r["id"] == f"{pir['id']}-LR{k + 1}" and r["source"]


def test_a_report_cannot_give_the_variant_away():
    """Course and speed in a report describe the activity the requirement fears, so they are the same
    whichever variant was drawn; and a first report puts every variant in the same place."""
    for seed in (3, 11, 29):
        for key, spec in tracks.MOTION.items():
            site = {"lat": sentry.SITES[key]["lat"], "lon": sentry.SITES[key]["lon"]}
            keep = [{"lat": s["lat"], "lon": s["lon"]} for k, s in sentry.SITES.items() if k != key]
            by = {v: tracks.compile_requirement(seed, key, v, "PIR-9", 23_400, site, keep) for v in spec["variants"]}
            ways = {v: [(r["received"], r["t"], r["course"], r["kn"]) for r in c["reports"]] for v, c in by.items()}
            assert ways["true"] == ways["benign"] == ways["different"]
            first = {v: (c["reports"][0]["lat"], c["reports"][0]["lon"]) for v, c in by.items()}
            assert first["true"] == first["benign"] == first["different"]
            assert by["true"]["track"] != by["benign"]["track"] != by["different"]["track"]
            # for the feared variant the report is right within its stated error
            truth = by["true"]["track"]
            for r in by["true"]["reports"]:
                way = tracks.made_good({**tracks.position(truth, r["t"] - tracks.REPORT_SPAN), "at": r["t"] - tracks.REPORT_SPAN},
                                       {**tracks.position(truth, r["t"]), "at": r["t"]})
                assert abs(r["kn"] - way["kn"]) <= tracks.REPORT_KN + 0.51
                if way["kn"] > 3:
                    assert abs((r["course"] - way["course"] + 180) % 360 - 180) <= tracks.REPORT_DEG + 2.51


# ------------------------------------------------------------------ the estimate
MOTION = {"top_kn": 30, "accuracy": dict(tracks.ACCURACY)}
REPORTS = [{"id": "LR1", "received": 0, "t": -7200, "lat": 21.0, "lon": 121.0, "course": 180, "kn": 15},
           {"id": "LR2", "received": 22_000, "t": 14_400, "lat": 19.0, "lon": 121.0, "course": 200, "kn": 12}]


def fix(n, shot, at, marked, lat, lon, **more):
    return {"id": f"FIX-{n}", "pir": "PIR-1", "shot": shot, "t": marked, "at": at, "lat": lat, "lon": lon, **more}


def test_with_no_fix_the_estimate_is_dead_reckoning_from_the_last_report_received():
    e = tracks.estimate(REPORTS, [], MOTION, 3600)
    run = 15 * tracks.KNOT_KMH * 3                                   # three hours since the report's time
    assert e["by"] == "report" and e["datum"]["id"] == "LR1" and e["course"] == 180 and e["kn"] == 15
    assert tracks.km(REPORTS[0], e) == pytest.approx(run, rel=1e-9) and e["lon"] == pytest.approx(121.0) and e["lat"] < 21.0
    # the second report is not known until it is received
    assert tracks.estimate(REPORTS, [], MOTION, 21_999)["datum"]["id"] == "LR1"
    assert tracks.estimate(REPORTS, [], MOTION, 22_000)["datum"]["id"] == "LR2"
    assert tracks.estimate(REPORTS, [], MOTION, 30_000, as_of=10_000)["datum"]["id"] == "LR1"
    # before the requirement is issued there is nothing else to go on
    assert tracks.estimate(REPORTS[1:], [], MOTION, 0)["datum"]["id"] == "LR2"


def test_the_radius_grows_with_time_at_the_rate_the_reports_error_allows_inside_the_farthest_on_circle():
    growth = math.hypot(15 * math.sin(math.radians(20)), 3) * tracks.KNOT_KMH
    for t in (-7200, 0, 3600, 18_000):
        e, hours = tracks.estimate(REPORTS, [], MOTION, t), (t + 7200) / 3600
        assert e["radius_km"] == pytest.approx(8 + growth * hours)
        assert e["farthest_km"] == pytest.approx(8 + 30 * tracks.KNOT_KMH * hours) and e["radius_km"] <= e["farthest_km"]
        assert e["age"] == t + 7200
    assert tracks.estimate(REPORTS, [], MOTION, -9000)["radius_km"] == 8      # no earlier than its datum


def test_a_fix_newer_than_the_report_becomes_the_datum_and_two_fixes_give_the_course_and_speed():
    one = [fix(1, "IMG-1", 3600, 3700, 20.5, 121.2)]
    e = tracks.estimate(REPORTS, one, MOTION, 5400)
    assert e["datum"]["kind"] == "fix" and e["by"] == "report" and (e["course"], e["kn"]) == (180, 15)
    assert tracks.km(one[0], e) == pytest.approx(15 * tracks.KNOT_KMH * 0.5)
    assert e["radius_km"] == pytest.approx(tracks.FIX_KM + math.hypot(15 * math.sin(math.radians(20)), 3) * tracks.KNOT_KMH * 0.5)
    # it is not known before it is marked, whatever its exposure's time
    assert tracks.estimate(REPORTS, one, MOTION, 3650)["datum"]["kind"] == "report"
    # a second fix forty minutes on: the course and speed made good between them
    second = tracks.destination(one[0], 225.0, 10 * tracks.KNOT_KMH * 2400 / 3600)
    two = one + [fix(2, "IMG-2", 6000, 6100, second["lat"], second["lon"])]
    e = tracks.estimate(REPORTS, two, MOTION, 9600)
    assert e["by"] == "fixes" and e["datum"]["id"] == "FIX-2" and e["kn"] == pytest.approx(10, rel=1e-6) and e["course"] == pytest.approx(225, abs=0.01)
    assert tracks.km(two[1], e) == pytest.approx(10 * tracks.KNOT_KMH, rel=1e-6)
    assert e["radius_km"] == pytest.approx(tracks.FIX_KM + math.hypot(10 * math.sin(math.radians(15)), 2) * tracks.KNOT_KMH)
    # exposures closer than twenty minutes are one fix, not a course
    near = one + [fix(2, "IMG-2", 3600 + 900, 4600, 20.45, 121.2)]
    assert tracks.estimate(REPORTS, near, MOTION, 5400)["by"] == "report"
    assert tracks.fix_pair(tracks.fixes_at(near, 1e9)) is None


def test_a_newer_report_moves_the_datum_and_an_old_course_made_good_gives_way_after_six_hours():
    second = tracks.destination({"lat": 20.5, "lon": 121.2}, 225.0, 10 * tracks.KNOT_KMH * 2400 / 3600)
    two = [fix(1, "IMG-1", 3600, 3700, 20.5, 121.2), fix(2, "IMG-2", 6000, 6100, second["lat"], second["lon"])]
    e = tracks.estimate(REPORTS, two, MOTION, 23_000)
    assert e["datum"]["id"] == "LR2" and e["by"] == "fixes" and e["kn"] == pytest.approx(10, rel=1e-6)       # the new place, the analyst's own course
    late = [{**REPORTS[1], "t": 6000 + tracks.CMG_STALE + 60, "received": 40_000}]
    e = tracks.estimate(REPORTS[:1] + late, two, MOTION, 41_000)
    assert e["datum"]["id"] == "LR2" and e["by"] == "report" and (e["course"], e["kn"]) == (200, 12)


def test_marking_an_exposure_again_replaces_the_mark_and_a_withdrawn_fix_is_gone():
    marks = [fix(1, "IMG-1", 3600, 3700, 20.5, 121.2), fix(2, "IMG-1", 3600, 4000, 20.6, 121.3), fix(3, "IMG-2", 7200, 7300, 20.2, 121.1),
             {**fix(4, "IMG-2", 7200, 8000, 0, 0), "clear": True}]
    assert [f["id"] for f in tracks.fixes_at(marks, 3800)] == ["FIX-1"]
    assert [f["id"] for f in tracks.fixes_at(marks, 4000)] == ["FIX-2"]
    assert [f["id"] for f in tracks.fixes_at(marks, 7500)] == ["FIX-2", "FIX-3"]
    assert [f["id"] for f in tracks.fixes_at(marks, 9000)] == ["FIX-2"]
    assert tracks.estimate(REPORTS, marks, MOTION, 7600)["datum"]["id"] == "FIX-3"
    assert tracks.estimate(REPORTS, marks, MOTION, 9000)["datum"]["id"] == "FIX-2"


def test_the_farthest_on_circle_always_holds_the_subject_and_the_radius_usually_does(requirements):
    inside = {"true": [0, 0], "other": [0, 0]}
    for seed, pir in requirements:
        for r in pir["reports"]:
            for t in range(r["received"], min(tracks.DURATION, r["received"] + 3600) + 1, 600):
                e = tracks.estimate(pir["reports"], [], pir["motion"], t)
                miss = tracks.km(e, tracks.position(pir["track"], t))
                # no subject outruns its class: it is always within the farthest-on circle of the datum
                assert tracks.km(e["datum"], tracks.position(pir["track"], t)) <= e["farthest_km"], (seed, pir["id"], t)
                tally = inside["true" if pir["variant"] == "true" else "other"]
                tally[0] += miss <= e["radius_km"]
                tally[1] += 1
    # in the hour after a report the feared activity is where the report's own error allows about seven times in
    # ten; something else, moving otherwise than was reported, is outside it more often than not
    assert inside["true"][0] / inside["true"][1] > 0.65, inside
    assert inside["other"][0] / inside["other"][1] < inside["true"][0] / inside["true"][1], inside


# ------------------------------------------------------------------ the worksheet's bands
def test_course_and_speed_bands_and_their_tolerance():
    assert tracks.course_answers(180, 12) == ["South"]
    assert tracks.course_answers(200, 12) == ["South", "South-west"]             # 2.5 degrees inside South, within ten of South-west
    assert tracks.course_answers(211, 12) == ["South-west", "South"] and tracks.course_answers(213, 12) == ["South-west"]
    assert tracks.course_answers(359.9, 12) == ["North"] and tracks.course_answers(22.4, 12) == ["North", "North-east"]
    assert tracks.course_answers(200, 1.0) == [tracks.NO_COURSE]
    for c in range(0, 360):
        assert 1 <= len(tracks.course_answers(c, 12)) <= 2
    assert tracks.speed_answers(0.8) == ["Stopped or drifting"]
    assert tracks.speed_answers(1.6) == ["Stopped or drifting", "Under 8 kt"] and tracks.speed_answers(2.4) == ["Under 8 kt", "Stopped or drifting"]
    assert tracks.speed_answers(6) == ["Under 8 kt"] and tracks.speed_answers(7.2) == ["Under 8 kt", "8 to 15 kt"]
    assert tracks.speed_answers(12) == ["8 to 15 kt"] and tracks.speed_answers(15.9) == ["15 to 25 kt", "8 to 15 kt"]
    assert tracks.speed_answers(18) == ["15 to 25 kt"] and tracks.speed_answers(31) == ["Over 25 kt"]


def test_the_browser_reference_is_what_tracks_py_computes():
    """frontend/src/tracks.js repeats this arithmetic and is tested against these stored values."""
    sys.path.insert(0, str(ROOT / "scripts"))
    import make_fixtures
    stored = json.loads((FIXTURES / "tracks-reference.json").read_text())
    # libm trigonometry on macOS/arm64 can differ from the Linux fixture by
    # a few trillionths of a degree. Keep every other comparison exact.
    def check(expected, actual):
        if isinstance(expected, dict):
            assert expected.keys() == actual.keys()
            for key in expected:
                check(expected[key], actual[key])
        elif isinstance(expected, list):
            assert len(expected) == len(actual)
            for item, other in zip(expected, actual):
                check(item, other)
        elif isinstance(expected, float):
            assert actual == pytest.approx(expected, rel=0, abs=1e-11)
        else:
            assert actual == expected

    check(stored, json.loads(json.dumps(make_fixtures.reference())))
    kinds = {(c["key"], c["variant"]) for c in stored["cases"]}
    assert {k for k, _ in kinds} == {"COMBATANTS", "SAG"} and {v for _, v in kinds} == {"true", "benign", "different"}
    for case in stored["cases"]:
        by = {e["by"] for e in case["estimates"]}
        assert by == {"report", "fixes"} and {e["datum"][:3] for e in case["estimates"]} >= {"FIX", "PIR"}


def test_the_stored_exercise_carries_the_tracks_the_exercise_is_compiled_with():
    fixture = json.loads((FIXTURES / "world-42.json").read_text())
    scenario = json.loads(json.dumps(sentry.build_scenario(42)))
    assert fixture["meta"]["moving_targets"] is True
    assert [(p["id"], p["moving"], p["reports"], p["track"], p["axis"], p["sorties"]) for p in fixture["pirs"]] == [(p["id"], p["moving"], p["reports"], p["track"], p["axis"], p["sorties"]) for p in scenario["pirs"]]
    assert fixture["traffic"] == scenario["traffic"]
    assert [p["key"] for p in fixture["pirs"] if p["moving"]] == ["COMBATANTS", "SAG"]


def test_a_save_from_before_red_moved_is_refused_and_a_new_watch_is_given(tmp_path):
    """The edition changed with the switch: a stored watch of the edition before is not played against these rules."""
    import copy
    from watchfloor import continuous, continuous_server as server
    assert continuous.VERSION == "sentry-9"
    world = server.new_watch(json.loads((FIXTURES / "world-42.json").read_text()))
    old = copy.deepcopy(world)
    old["meta"].update(version="sentry-3", moving_targets=False)
    server.save_world(old, tmp_path / "old.json")
    with pytest.raises(ValueError, match="earlier edition"):
        server.load_world(tmp_path / "old.json")
    store = server.SessionStore(tmp_path / "saves", world_factory=lambda: server.new_watch(copy.deepcopy(world)))
    with store.acquire(None) as (sid, session, _):
        store.commit(sid, session, old)
    with server.SessionStore(tmp_path / "saves", world_factory=lambda: server.new_watch(copy.deepcopy(world))).acquire(sid) as (_, fresh, created):
        assert fresh.world["meta"]["version"] == continuous.VERSION and fresh.world["meta"]["moving_targets"] is True
        # the browser keeps its record of a watch under the watch's own name, so the old decisions are not replayed here
        assert server.browser_world(fresh.world)["id"] != server.browser_world(old)["id"]


# ------------------------------------------------------------------ neutral shipping
@pytest.fixture(scope="module")
def shipping():
    sites = [{"lat": v["lat"], "lon": v["lon"]} for v in sentry.SITES.values()]
    return {seed: tracks.make_traffic(seed, sites) for seed in SEEDS}, sites


def test_neutral_shipping_is_drawn_by_the_seed_alone_and_rides_in_the_exercise(shipping):
    fleets, sites = shipping
    assert tracks.make_traffic(7, sites) == fleets[7] != fleets[8]
    scenario = sentry.build_scenario(7)
    assert scenario["traffic"] == fleets[7]
    kinds = {name for name, _, _ in tracks.MERCHANTS} | {"fishing"}
    for seed, fleet in fleets.items():
        assert len({v["id"] for v in fleet}) == len(fleet)
        assert {v["kind"] for v in fleet} <= kinds
        # nothing in a vessel's record says what it is to the requirement: there is no flag, name or side
        assert all(set(v) <= {"id", "kind", "kn", "route", "L", "tint", "size"} for v in fleet)
        assert 110 <= len(fleet) <= 220, f"seed {seed}: {len(fleet)} vessels"


def test_a_vessel_keeps_to_the_sea_and_off_every_site_at_its_own_speed(shipping):
    fleets, sites = shipping
    for seed in (1, 7, 19, 40):
        for v in fleets[seed]:
            route = v["route"]
            assert all(a["t"] < b["t"] for a, b in zip(route, route[1:]))
            for a, b in zip(route, route[1:]):
                dist, hours = tracks.km(a, b), (b["t"] - a["t"]) / 3600
                kn = dist / hours / tracks.KNOT_KMH
                if v["kind"] == "fishing":
                    assert kn < 9, f"{v['id']} fishes at {kn:.1f} kt"
                else:
                    assert abs(kn - v["kn"]) < 0.3, f"{v['id']} makes {kn:.1f} kt against {v['kn']}"
                for i in range(0, max(1, int(dist / 10)) + 1):
                    p = tracks.position([a, b], a["t"] + (b["t"] - a["t"]) * i / max(1, int(dist / 10)))
                    assert not tracks.on_land(p["lat"], p["lon"]), f"seed {seed} {v['id']} ashore"
                    assert tracks.coast_km(p["lat"], p["lon"], 5) >= 5, f"seed {seed} {v['id']} on the coast"
                    assert all(tracks.km(p, q) >= tracks.TRAFFIC_SITE_KM - 0.5 for q in sites), f"seed {seed} {v['id']} over a site"


def test_a_wide_field_over_a_moving_subject_holds_several_vessels_and_a_narrow_one_few(shipping, requirements):
    """The density the search is played against: counted round the true place of every moving subject."""
    fleets, _ = shipping
    wide, narrow = [], []
    for seed, pir in requirements:
        for t in range(max(0, pir["issued"]), tracks.DURATION, 7200):
            here = tracks.position(pir["track"], t)
            near = [tracks.km(here, tracks.position(v["route"], t)) for v in fleets[seed] if v["route"][0]["t"] <= t <= v["route"][-1]["t"]]
            wide.append(sum(d <= 100 for d in near))
            narrow.append(sum(d <= 15 for d in near))
    wide.sort(), narrow.sort()
    assert 5 <= wide[len(wide) // 2] <= 15, f"median {wide[len(wide) // 2]} vessels within 100 km"
    assert wide[len(wide) // 10] >= 1, "a wide field is seldom empty"
    assert narrow[len(narrow) // 2] <= 1 and narrow[-1] <= 5, "a field narrowed on the subject seldom holds another vessel"


# ------------------------------------------------------------------ sorties
def test_real_aircraft_fly_and_decoys_never():
    assert tracks.make_sorties(3, "FIGHTERS", "benign") == []
    assert tracks.make_sorties(3, "SAG", "true") == []
    assert tracks.make_sorties(3, "FIGHTERS", "true") == tracks.make_sorties(3, "FIGHTERS", "true")
    seen = set()
    for seed in SEEDS:
        for pir in sentry.build_scenario(seed)["pirs"]:
            assert bool(pir["sorties"]) == (pir["key"] == "FIGHTERS" and pir["variant"] in ("true", "different"))
            if pir["sorties"]:
                seen.add(pir["variant"])
                assert pir["sorties"] == tracks.make_sorties(seed, "FIGHTERS", pir["variant"])
    assert seen == {"true", "different"}


@pytest.mark.parametrize("variant,ship", [("true", 2), ("different", 1)])
def test_one_sortie_is_away_at_a_time_and_the_apron_count_stays_in_its_band(variant, ship):
    """Five to eight on the apron is the worksheet's answer for every variant: checked each minute of every watch."""
    for seed in SEEDS:
        sorties = tracks.make_sorties(seed, "FIGHTERS", variant)
        assert len(sorties) >= 3
        for one, two in zip(sorties, sorties[1:]):
            assert one["taxi"] < one["off"] < one["on"] < one["in"] <= two["taxi"]
        for s in sorties:
            assert len(s["slots"]) == ship and all(0 <= k < tracks.APRON for k in s["slots"])
            assert all(s[k] % 60 == 0 for k in ("taxi", "off", "on", "in"))
            # the racetrack is flown from the reef: near enough to be the reef's aircraft, far enough to be off the airfield
            assert 20 <= s["range_km"] <= 45 and 15 <= s["leg_km"] <= 35 and 5000 <= s["alt_m"] <= 8000
        up = 0
        for t in range(0, tracks.DURATION + 1, 60):
            away = tracks.away(sorties, t)
            assert away in (0, ship), f"seed {seed} at {t}: {away} away"
            assert 5 <= tracks.APRON - away <= 8
            up += bool(away)
        assert 0.2 < up / 1441 < 0.9, f"seed {seed}: aircraft away {up / 14.41:.0f}% of the watch"
        # successive sorties do not always empty the same stands
        assert len({tuple(s["slots"]) for s in sorties}) > 1
