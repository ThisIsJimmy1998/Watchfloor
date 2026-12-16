"""Requirements asked in two parts: a place, and what may have left it (tracks.MIXED).

SORTIE keeps the Yulin harbour as its fixed part and is given the column that would be at sea as its moving part;
BARRIER keeps the Bashi entrance and is given the line a merchant master reported. These tests hold what the
exercise carries for each, that it says nothing of what is there, how each moving part moves, and that with a
key's switch off the exercise is the one compiled before there were parts.
"""
import copy
import math

import pytest

from watchfloor import continuous, sentry, tracks

VARIANTS = ("true", "benign", "different")
SEEDS = (1, 5, 9, 20, 35, 42, 73)


def parts_of(seed, key, variant, issued=0):
    site = sentry.SITES[key]
    here = {"lat": site["lat"], "lon": site["lon"]}
    keep_out = [{"lat": s["lat"], "lon": s["lon"]} for k, s in sentry.SITES.items() if k != key]
    return tracks.compile_parts(seed, key, variant, "PIR-9", issued, here, keep_out), here


def speed(a, b):
    return tracks.km(a, b) / ((b["t"] - a["t"]) / 3600) / tracks.KNOT_KMH


def test_the_table_and_the_switches():
    assert set(tracks.MIXED) == {"SORTIE", "BARRIER"}
    assert not set(tracks.MIXED) & set(tracks.MOTION), "a requirement is wholly under way or in two parts, not both"
    for key, spec in tracks.MIXED.items():
        assert spec["on"] is True and tracks.mixed(key) and not tracks.moving(key)
        assert set(spec["variants"]) == set(VARIANTS) and set(spec["shows"]) == set(VARIANTS)
        ids = {spec["fixed"]["id"], spec["moving"]["id"]}
        assert len(ids) == 2
        for variant, shows in spec["shows"].items():
            assert shows and set(shows) <= ids
            assert all(set(what) == {"reading", "sure"} and what["reading"] in sentry.READING.values() for what in shows.values())
            # a part with nothing in it cannot be what the answer rests on
            if spec["variants"][variant] is None:
                assert spec["moving"]["id"] not in shows
        # the requirement's own reading is what its parts support together; where one part settles it alone, it says so
        assert spec["shows"]["true"][spec["fixed"]["id"]]["reading"] == "CONFIRMED"
    assert tracks.MIXED["SORTIE"]["variants"]["benign"] is None, "nothing has left: the moving part does not exist"
    assert tracks.MIXED["SORTIE"]["shows"]["benign"] == {"harbour": {"reading": "NEGATIVE", "sure": True}}
    assert tracks.MIXED["SORTIE"]["shows"]["true"]["harbour"]["sure"] is False, "an empty pier does not say where the ships are"
    assert continuous.VERSION == "sentry-9"


@pytest.mark.parametrize("key", sorted(tracks.MIXED))
def test_what_the_analyst_is_given_is_the_same_whatever_is_there(key):
    for seed in SEEDS:
        for issued in (0, 30_000):
            given = []
            for variant in VARIANTS:
                parts, site = parts_of(seed, key, variant, issued)
                m = parts["moving"]
                assert m["target"] == "PIR-9b" and m["reports"][0]["received"] == issued and m["reports"][0]["id"] == "PIR-9b-LR1"
                # everything the analyst is shown of the moving part when the requirement is issued
                given.append({k: m[k] for k in ("id", "name", "title", "target", "extent_m", "motion", "report")} | {"first": m["reports"][0], "fixed": parts["fixed"]})
            assert given[0] == given[1] == given[2], (key, seed, issued)


def test_a_sortie_is_reckoned_from_the_harbour_mouth_and_only_once():
    for seed in SEEDS:
        parts, site = parts_of(seed, "SORTIE", "true")
        m, (report,) = parts["moving"], parts["moving"]["reports"]
        assert report["kind"] == "reckoned" and (report["lat"], report["lon"]) == (round(site["lat"], 4), round(site["lon"], 4))
        assert tracks.REPORT_AGE[0] <= report["received"] - report["t"] <= tracks.REPORT_AGE[1]
        track = m["track"]
        # in harbour until it leaves, within twenty minutes of the time the reckoning assumes
        assert track[0]["t"] == -tracks.LEAD and tracks.km(track[0], site) < 0.01 and tracks.km(track[1], site) < 0.01
        assert m["leaves"] == track[1]["t"] and abs(m["leaves"] - report["t"]) <= tracks.DEPART_ERROR
        # straight out on its base course until it is clear of the land
        out = track[2]
        assert abs(tracks.km(site, out) - tracks.MIXED["SORTIE"]["depart_km"]) < 0.01
        assert abs((tracks.bearing(site, out) - m["axis"] + 180) % 360 - 180) < 0.5
        assert 13 <= speed(track[1], out) <= 16.5
        # and from there a transit like any other: off the coast, away from the other sites, inside its area
        for a, b in zip(track[2:], track[3:]):
            for f in (0.0, 0.5, 1.0):
                p = tracks.position([a, b], a["t"] + f * (b["t"] - a["t"]))
                assert tracks.coast_km(p["lat"], p["lon"], 30) >= tracks.LAND_MARGIN_KM - 0.5 and not tracks.on_land(p["lat"], p["lon"])
                assert tracks.km(site, p) <= tracks.MIXED["SORTIE"]["area_km"] + 0.5
            assert speed(a, b) <= 16.5
        # the reckoning is the standard departure: its course and speed are near what the ships made good, and
        # where they are three hours on is inside what the class's top speed allows
        first = tracks.made_good({**tracks.position(track, m["leaves"]), "at": m["leaves"]}, {**tracks.position(track, m["leaves"] + tracks.REPORT_SPAN), "at": m["leaves"] + tracks.REPORT_SPAN})
        assert abs((report["course"] - first["course"] + 180) % 360 - 180) <= tracks.REPORT_DEG + 2.5 and abs(report["kn"] - first["kn"]) <= tracks.REPORT_KN + 0.5
        for hours in (1, 3, 6):
            t = report["received"] + hours * 3600
            e = tracks.estimate(m["reports"], [], m["motion"], t)
            assert tracks.km(e, tracks.position(track, t)) <= e["farthest_km"]
        # fast craft leave by the same channel, faster; where nothing has left there is nothing
        fast = parts_of(seed, "SORTIE", "different")[0]["moving"]
        assert fast["leaves"] == m["leaves"] and fast["axis"] == m["axis"] and 22 <= speed(fast["track"][1], fast["track"][2]) <= 27.5
        nothing = parts_of(seed, "SORTIE", "benign")[0]
        assert nothing["moving"]["track"] is None and nothing["moving"]["leaves"] is None and nothing["moving"]["axis"] is None
        assert nothing["moving"]["reports"] == m["reports"]


def test_the_line_at_the_entrance_lies_still_works_back_and_forth_or_is_towed_away():
    for seed in SEEDS:
        laid, site = parts_of(seed, "BARRIER", "true")
        track = laid["moving"]["track"]
        assert len(track) == 2 and track[0]["t"] == -tracks.LEAD and track[1]["t"] == tracks.DURATION
        assert all(tracks.km(p, site) < 0.01 for p in track), "a barrier is anchored: it does not move"
        assert laid["moving"]["axis"] is None and laid["moving"]["leaves"] is None
        reports = laid["moving"]["reports"]
        assert len(reports) >= 2 and all(r["kind"] == "sighting" and r["course"] == 0 and r["kn"] == 0 for r in reports)
        assert all(tracks.REPORT_KM[0] - 0.1 <= tracks.km(r, site) <= tracks.REPORT_KM[1] + 0.1 for r in reports)
        assert all(tracks.REPORT_EVERY[0] <= b["received"] - a["received"] <= tracks.REPORT_EVERY[1] for a, b in zip(reports, reports[1:]))
        # craft laying: runs across the entrance and back, never far from it
        laying = parts_of(seed, "BARRIER", "different")[0]["moving"]
        assert all(tracks.km(p, site) <= 3.05 for p in laying["track"]) and 80 <= laying["axis"] <= 100
        assert all(4.4 <= speed(a, b) <= 5.6 for a, b in zip(laying["track"], laying["track"][1:]) if tracks.km(a, b) > 1e-6)
        # a tow: three knots down the channel, far from the entrance by the end, and never near a coast
        tow = parts_of(seed, "BARRIER", "benign")[0]["moving"]
        assert 215 <= tow["axis"] <= 238
        legs = [(a, b) for a, b in zip(tow["track"], tow["track"][1:]) if tracks.km(a, b) > 1e-6]
        assert all(2.6 <= speed(a, b) <= 3.5 for a, b in legs)
        assert tracks.km(tracks.position(tow["track"], tow["reports"][0]["t"]), site) < 0.01, "it was at the entrance when it was first seen"
        assert tracks.km(tracks.position(tow["track"], 12 * 3600), site) > 40
        for a, b in legs:
            assert tracks.coast_km(b["lat"], b["lon"], 30) >= tracks.LAND_MARGIN_KM - 0.5 and tracks.km(site, b) <= tracks.MIXED["BARRIER"]["area_km"] + 0.5
        # a later sighting of the tow is where the tow then was: the estimate follows it
        last = tow["reports"][-1]
        assert tracks.km(last, tracks.position(tow["track"], last["t"])) <= tracks.REPORT_KM[1] + 0.1


def test_the_exercise_carries_the_parts_and_the_switch_takes_them_out_and_nothing_else(monkeypatch):
    on = {seed: sentry.build_scenario(seed) for seed in (42, 73)}
    seen = set()
    for world in on.values():
        for p in world["pirs"]:
            if p["key"] in tracks.MIXED:
                seen.add(p["key"])
                assert p["moving"] is False and p["track"] is None and p["reports"] == [] and p["motion"] is None
                parts = p["parts"]
                assert parts["moving"]["target"] == p["id"] + tracks.PART_SUFFIX and parts["shows"] == tracks.MIXED[p["key"]]["shows"][p["variant"]]
                assert (parts["moving"]["track"] is None) == (tracks.MIXED[p["key"]]["variants"][p["variant"]] is None)
            else:
                assert p["parts"] is None
    assert seen == {"SORTIE", "BARRIER"}
    # each key by its own switch
    table = copy.deepcopy(tracks.MIXED)
    for key in table:
        patched = copy.deepcopy(table)
        patched[key]["on"] = False
        monkeypatch.setattr(tracks, "MIXED", patched)
        for seed, world in on.items():
            off = sentry.build_scenario(seed)
            expected = copy.deepcopy(world)
            for p in expected["pirs"]:
                if p["key"] == key:
                    p["parts"] = None
            assert off == expected, (key, seed)
    # both off: the exercise with every requirement in one place, which is what the browser's tests call `whole`
    patched = copy.deepcopy(table)
    for spec in patched.values():
        spec["on"] = False
    monkeypatch.setattr(tracks, "MIXED", patched)
    for seed, world in on.items():
        off = sentry.build_scenario(seed)
        assert all(p["parts"] is None for p in off["pirs"])
        assert [{k: v for k, v in p.items() if k != "parts"} for p in off["pirs"]] == [{k: v for k, v in p.items() if k != "parts"} for p in world["pirs"]]
        assert {k: v for k, v in off.items() if k != "pirs"} == {k: v for k, v in world.items() if k != "pirs"}


def test_with_subjects_held_still_there_are_no_parts(monkeypatch):
    monkeypatch.setattr(tracks, "LIVE", False)
    assert not tracks.mixed("SORTIE") and not tracks.mixed("BARRIER")
    world = sentry.build_scenario(42)
    assert world["meta"]["moving_targets"] is False and all(p["parts"] is None for p in world["pirs"])


def test_the_words_a_crew_uses_for_the_group_say_no_number_where_the_number_differs():
    sortie = parts_of(42, "SORTIE", "true")[0]["moving"]["motion"]
    assert sortie["words"] == "a column of vessels" and sortie["company"] == 4
    assert "words" not in parts_of(42, "BARRIER", "true")[0]["moving"]["motion"], "two vessels are with the line whatever it is"
    assert math.isclose(sortie["accuracy"]["km"], tracks.ACCURACY["km"])
