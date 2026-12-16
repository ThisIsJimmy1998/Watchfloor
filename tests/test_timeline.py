"""One continuous clock: nothing in the watch happens because a turn has come round.

What is drawn for an exercise is still the turn trainer's own draw (which requirements, which variants, which
White Cell events). When each thing falls is the watch's: a seeded time of its own. These tests hold the
schedule the exercise is compiled with; the browser's side of it (effects in force from one time to another,
the Red commander's looks) is held by frontend/tests/watch.test.js and rules.test.js.
"""
import ast
import inspect
import json
import re
from pathlib import Path

import pytest

from watchfloor import continuous, doctrine, sentry, tracks
from watchfloor.engine import Engine
from watchfloor.scenario import load_scenario, prepare_exercise

HOUR = 3600
SEEDS = [42, 73] + list(range(1, 41))


@pytest.fixture(scope="module")
def exercises():
    """Forty-two exercises with the trainer's own draw for each."""
    out = []
    for seed in SEEDS:
        scn = prepare_exercise(load_scenario(), seed, "standard")
        out.append((seed, sentry.build_scenario(seed), scn, Engine(scn, seed)))
    return out


def dtg(t):
    return f"D{1 + t // 86400} {t % 86400 // 3600:02d}{t % 3600 // 60:02d}Z"


def strings(value, path=""):
    if isinstance(value, dict):
        for k, v in value.items():
            yield from strings(v, f"{path}/{k}")
    elif isinstance(value, (list, tuple)):
        for i, v in enumerate(value):
            yield from strings(v, f"{path}/{i}")
    elif isinstance(value, str):
        yield path, value


def test_the_day_is_not_divided(exercises):
    for seed, world, _, _ in exercises[:6]:
        meta = world["meta"]
        for gone in ("periods", "period_seconds", "red_budget"):
            assert gone not in meta
        assert not hasattr(sentry, "PERIOD") and not hasattr(tracks, "PERIOD")
        assert all("period" not in e and "turn" not in e for e in world["white_events"])
        assert all("latency_periods" not in s for s in world["satellite_specs"].values())
        assert all("delay" not in ch for ch in world["comms"]["channels"].values())
        # durations are stated in hours, by what they are
        assert meta["extension_hours"] == 4 and meta["extension_window_hours"] == 3
        assert meta["commercial_latency_hours"] == 6 and meta["surge_latency_hours"] == 2
        assert meta["brief_leaves_hours"] == 3 and meta["decision_notice_hours"] == 6
        assert meta["repair_hours"] == 12 and meta["sat_disable_hours"] == 12
        assert {s["latency_hours"] for s in world["satellite_specs"].values()} == {0, 6}
        assert [ch["delay_hours"] for _, ch in sorted(world["comms"]["channels"].items())] == [0, 6, 0]
        # METOC's forecasts are a schedule of briefs at the main synoptic hours, and the only thing on a schedule
        assert meta["metoc_hours"] == [0, 6, 12, 18]


def test_nothing_the_analyst_reads_speaks_of_a_turn_or_a_period(exercises):
    """The trainer's content says "this period" and "one turn" where it means a length of time."""
    spoken = re.compile(r"\b(reporting )?periods?\b(?! of (darkness|daylight))|\b(this|next|one|per|a|each|last) turn\b|\bturns\b|\bturn \{", re.I)
    allowed = {"extended cloud-free periods"}                       # weather, in its ordinary sense
    for seed, world, _, _ in exercises:
        for path, text in strings({k: v for k, v in world.items() if k != "doctrine"}):
            for m in spoken.finditer(text):
                around = text[max(0, m.start() - 20):m.end() + 12]
                assert any(a in around for a in allowed), (seed, path, around)
        for path, text in strings(world["doctrine"]["principles"]):
            assert not spoken.search(text), (path, text)
        for line in strings(world["briefing"]):
            assert "four reporting periods" not in line[1].lower()


def test_the_starters_open_the_watch_and_the_rest_arrive_through_it(exercises):
    lo, hi = sentry.INJECT_WINDOW
    assert lo >= 1.5 * HOUR and hi <= 18.5 * HOUR
    gaps, hours = [], set()
    for seed, world, scn, eng in exercises:
        pirs = {p["id"]: p for p in world["pirs"]}
        assert all(pirs[p["id"]]["issued"] == 0 for p in scn["pirs"])
        drawn = eng.s["drawn_pirs"]
        when = sentry.issue_times(seed, drawn)
        assert when == {p["id"]: pirs[p["id"]]["issued"] for p in drawn}
        # in the order the trainer issued them (its turn, then its draw), each at a minute of its own
        order = [p["id"] for _, p in sorted(enumerate(drawn), key=lambda x: (int(x[1]["issued"]), x[0]))]
        times = [when[i] for i in order]
        assert times == sorted(times) and all(lo <= t <= hi and t % 60 == 0 for t in times), (seed, times)
        gaps += [b - a for a, b in zip(times, times[1:])]
        hours |= {t // HOUR for t in times}
    assert min(gaps) >= sentry.INJECT_GAP
    # through the watch: across the exercises a requirement arrives in every hour of the window, not at four of them
    assert hours == set(range(lo // HOUR, hi // HOUR + 1))
    assert len({t % HOUR for _, w, _, _ in exercises for t in [p["issued"] for p in w["pirs"]] if t}) > 40


def test_a_requirement_is_due_by_a_time_that_follows_from_what_it_asks_and_its_priority(exercises):
    assert set(sentry.ASKS) == set(sentry.SITES) and set(sentry.ASKS.values()) == set(sentry.VALUE_HOURS)
    # a movement is soonest stale, a build-up next, works on the ground last
    bands = sentry.VALUE_HOURS
    assert bands["movement"][1] <= bands["build-up"][1] <= bands["works"][0] and bands["movement"][0] < bands["build-up"][0]
    deadlines = set()
    for seed, world, _, _ in exercises:
        for p in world["pirs"]:
            assert p["asks"] == sentry.ASKS[p["key"]]
            assert p["deadline"] == sentry.ltiov(seed, p["key"], p["priority"], p["issued"])
            assert p["deadline"] % sentry.LTIOV_STEP == 0 and p["issued"] < p["deadline"] <= continuous.DURATION
            a, b = bands[p["asks"]]
            extra = sentry.PRIORITY_TWO_HOURS if p["priority"] >= 2 else 0
            life = (p["deadline"] - p["issued"]) / HOUR
            if p["deadline"] < continuous.DURATION:
                assert a + extra - 0.1 <= life <= b + extra + 0.1, (seed, p["id"], life)
            # a requirement issued late is still answerable: it has hours to run, never minutes
            assert life >= 5.4, (seed, p["id"], life)
            if p["inject_text"]:
                assert f"LTIOV: {dtg(p['deadline'])}." in p["inject_text"]
            deadlines.add(p["deadline"])
        # the same thing asked at the same priority is worth knowing for the same time, whenever it is asked
        for p in world["pirs"]:
            assert sentry.ltiov(seed, p["key"], p["priority"], 0) == sentry.ltiov(seed, p["key"], p["priority"], 6000) - 6000
    # deadlines fall all over the day, not at four hours of it
    assert len(deadlines) > 60 and len({d % (6 * HOUR) for d in deadlines}) > 30


def test_white_cell_events_are_the_trainers_draw_each_at_a_time_of_its_own(exercises):
    gaps, minutes, kinds = [], set(), set()
    for seed, world, scn, eng in exercises:
        pool = {e["key"]: e for e in scn["event_pool"]}
        events = world["white_events"]
        # which events: the trainer's draw, no more and no fewer
        assert sorted(e["key"] for e in events) == sorted(m["key"] for m in eng.s["modifiers"] if m["key"] in pool), seed
        assert [e["t"] for e in events] == sorted(e["t"] for e in events)
        assert [e["id"] for e in events] == [f"WC-{n + 1}-{e['key']}" for n, e in enumerate(events)]
        for e in events:
            timing, turns = sentry.EVENT_TIMING[e["key"]], pool[e["key"]].get("turns") or [1, 2, 3, 4]
            # never in the first minutes, never so late it could not matter, and inside the part of the day the
            # trainer's pool allows that event
            assert sentry.EVENT_FROM <= e["t"] <= timing["latest"] * HOUR and e["t"] % 60 == 0, (seed, e["id"], e["t"])
            assert (min(turns) - 1) * sentry.TURN <= e["t"] <= max(turns) * sentry.TURN, (seed, e["id"], e["t"], turns)
            # it lasts as long as what it models, in hours and minutes, drawn inside its band
            for field, name in (("duration", "hours"), ("delay", "delay"), ("shift", "shift")):
                if name in timing:
                    assert timing[name][0] * HOUR <= e[field] <= timing[name][1] * HOUR and e[field] % 600 == 0, (seed, e["id"], field)
                else:
                    assert e[field] == 0
            assert not re.search(r"\bperiod|\bturn\b", e["text"]), e["text"]
            placeholders = set(re.findall(r"\{(\w+)\}", e["text"]))
            assert placeholders <= {"asset", "asset_type", "base", "channel", "sector", "pir", "until", "delay", "deadline", "latency"}
            if e["duration"] and e["key"] != "PED":
                assert "until" in placeholders, e["text"]
            minutes.add(e["t"] % HOUR)
            kinds.add(e["key"])
        gaps += [b["t"] - a["t"] for a, b in zip(events, events[1:])]
    assert min(gaps) >= sentry.EVENT_GAP, min(gaps)
    assert len(minutes) > 45 and kinds == set(sentry.EVENT_TIMING), set(sentry.EVENT_TIMING) - kinds
    # each kind's duration suits the event: a fouled runway is cleared in an afternoon, a cut cable is not
    t = sentry.EVENT_TIMING
    assert t["AIRFIELD"]["hours"][1] <= t["GROUND_ABORT"]["hours"][0] <= t["CABLE"]["hours"][0]
    assert t["SURGE"]["latest"] < t["DEADLINE"]["latest"] < t["PED"]["latest"] <= t["CABLE"]["latest"]


def test_the_red_commanders_tempo_is_in_hours_and_minutes():
    tempo = sentry.RED_TEMPO
    assert 15 <= tempo["review"][0] < tempo["review"][1] <= 45 and tempo["first_review"][0] >= 10
    assert 0 < tempo["stages"]["blind"][0] < tempo["stages"]["blind"][1] < tempo["stages"]["deny"][0] < tempo["stages"]["deny"][1] < 24
    # every measure he can order has a reaction time and a duration, except the interruption, which is laid on one pass
    assert set(tempo["measures"]) == set(doctrine.MOVES) - {"SAT_INTERRUPTION"}
    for move, band in tempo["measures"].items():
        assert 0 < band["ready"][0] < band["ready"][1] and 0 < band["hours"][0] < band["hours"][1], move
    # what has to get somewhere first takes longer than what is switched on or declared
    ready = {m: b["ready"][0] for m, b in tempo["measures"].items()}
    assert max(ready[m] for m in ("DOWNLINK_DEGRADATION", "COMMS_DISRUPTION", "AIRBORNE_DENIAL", "DECEPTION")) < min(ready[m] for m in doctrine.DELAYED)
    assert ready["SAM_REDEPLOY"] > ready["SURFACE_PICKET"] > ready["UAS_RECON"] > ready["FIGHTER_CAP"]
    world = sentry.build_scenario(42)
    assert json.loads(json.dumps(world["meta"]["red"])) == json.loads(json.dumps(tempo))
    assert world["meta"]["red_capacity"] == 3
    # the trainer's doctrine still decides by the turn and is not touched
    assert doctrine.DELAYED and "turn" in inspect.signature(doctrine.stage).parameters


def test_the_trainers_posture_is_read_at_the_hour_each_turn_opens():
    meta = sentry.build_scenario(42)["meta"]
    assert meta["posture"] == [1.0, 1.1, 1.2, 1.3, 1.3] and meta["posture_hours"] == 6


def test_the_schedule_arithmetic_uses_no_float_sum():
    """sum() over floats changed in Python 3.12; the schedule must be the same on 3.10 to 3.13."""
    for module in (sentry,):
        tree = ast.parse(Path(module.__file__).read_text())
        funcs = {f.name: f for f in ast.walk(tree) if isinstance(f, ast.FunctionDef)}
        for name in ("issue_times", "ltiov", "_events", "_between"):
            calls = [n for n in ast.walk(funcs[name]) if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "sum"]
            assert not calls, name
    # and the same seed always gives the same schedule
    a, b = sentry.build_scenario(7), sentry.build_scenario(7)
    assert [(p["issued"], p["deadline"]) for p in a["pirs"]] == [(p["issued"], p["deadline"]) for p in b["pirs"]]
    assert a["white_events"] == b["white_events"]


def test_an_exercise_that_still_goes_by_periods_or_has_an_event_outside_the_watch_is_refused():
    import copy
    good = sentry.build_scenario(42)
    continuous._validate(good)
    for spoil, message in [
        (lambda w: w["meta"].update(periods=4), "no periods"),
        (lambda w: w["white_events"][0].update(t=0), "inside the watch"),
        (lambda w: w["white_events"][0].update(t=continuous.DURATION), "inside the watch"),
        (lambda w: w["white_events"][0].update(duration=-600), "not negative"),
        (lambda w: w["meta"]["red"]["measures"]["DECEPTION"].update(hours=(0, 4)), "tempo"),
        (lambda w: w["meta"].update(metoc_hours=[]), "METOC"),
        (lambda w: w["pirs"][0].update(deadline=continuous.DURATION + 600), "latest time of value"),
    ]:
        bad = copy.deepcopy(good)
        spoil(bad)
        with pytest.raises(ValueError, match=message):
            continuous._validate(bad)


def test_a_watch_saved_under_the_periods_is_refused(tmp_path):
    import copy
    from watchfloor import continuous_server as server
    assert continuous.VERSION == "sentry-6"
    fixture = Path(__file__).resolve().parent.parent / "frontend" / "tests" / "fixtures" / "world-42.json"
    world = server.new_watch(json.loads(fixture.read_text()))
    old = copy.deepcopy(world)
    old["meta"].update(version="sentry-5", periods=4, period_seconds=21600)
    server.save_world(old, tmp_path / "old.json")
    with pytest.raises(ValueError, match="earlier edition"):
        server.load_world(tmp_path / "old.json")
    # The browser keeps its record of a watch under the exercise's own name, which is made from what the
    # exercise contains: the same seed is now a different exercise, so decisions made under the periods are not
    # replayed against it. (The name below is seed 42's in the edition before.)
    assert server.browser_world(world)["id"].split(".watch.")[0] != "sentry-8266869898e92bad"
