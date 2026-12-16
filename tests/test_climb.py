"""Each type's climb to cruising height and its descent home (watchfloor/sentry.py CLIMB, `climb_law`,
`climb_height`). frontend/src/climb.js flies the same law and is held to these heights by the stored reference
(scripts/make_fixtures.py, frontend/tests/climb.test.js)."""
import ast
import json
import math
from pathlib import Path

from watchfloor import sentry

FIXTURES = Path(__file__).resolve().parent.parent / "frontend" / "tests" / "fixtures"


def test_every_type_of_the_watch_has_a_climb_and_the_exercise_carries_it():
    world = sentry.build_scenario(42)
    types = {a["roster"]["type"] for a in world["assets"] if a.get("profiles")}
    assert types == set(sentry.CLIMB) == set(sentry.AIRCRAFT)
    for a in world["assets"]:
        if a.get("profiles"):
            assert a["climb"] == sentry.climb_law(a["roster"]["type"]) and a["climb"]["cruise_km"] == a["cruise_alt_km"]


def test_the_time_to_cruise_is_each_types_and_the_rate_falls_with_height():
    # (the owner's distances: a Reaper climbs for its first 130 km or so, the high-altitude aircraft for 350 to 430)
    distance = {"MQ-9A Reaper": (130, 170), "MQ-4C Triton": (330, 380), "RQ-4B Global Hawk (Block 40)": (400, 450)}
    speeds = {"MQ-9A Reaper": 315, "MQ-4C Triton": 610, "RQ-4B Global Hawk (Block 40)": 575}
    for kind, spec in sentry.CLIMB.items():
        law, top = sentry.climb_law(kind), sentry.AIRCRAFT[kind]["cruise_alt_km"]
        cruise = spec["minutes"] * 60
        assert sentry.climb_height(law, 0, cruise - 30) < top and abs(sentry.climb_height(law, 0, cruise - 1) - top) < 0.01
        assert sentry.climb_height(law, 0, cruise + 1) == top and sentry.climb_height(law, 0, 10 * 3600) == top
        heights = [sentry.climb_height(law, 0, s) for s in range(0, cruise + 61, 60)]
        assert heights[0] == 0 and all(b >= a for a, b in zip(heights, heights[1:])), kind
        rates = [b - a for a, b in zip(heights, heights[1:]) if b < top]
        assert all(b < a for a, b in zip(rates, rates[1:])), f"{kind}: the rate of climb falls as it rises"
        assert abs(rates[0] * 1000 / 60 - spec["sea_level_mps"]) < 0.1 * spec["sea_level_mps"]
        assert 0 < law["top_mps"] < spec["sea_level_mps"] and law["k_per_s"] > 0
        # the descent: 15 to 30 minutes from cruise at its steady rate, and the steepest it may be made no faster than the drawn aircraft's
        assert 15 * 60 <= top * 1000 / law["descent_mps"] <= 30 * 60 and law["descent_mps"] < law["fastest_mps"] <= 16
        if kind in distance:
            lo, hi = distance[kind]
            assert lo <= speeds[kind] * cruise / 3600 <= hi, kind


def test_a_climb_resumed_from_any_height_carries_on_along_the_same_curve():
    """The height is a function of the time since the climb began, whatever step a simulation takes."""
    for kind in sentry.CLIMB:
        law = sentry.climb_law(kind)
        for split in (1, 37, 60, 300, 777, 1500):
            for more in (1, 60, 450, 2000):
                once = sentry.climb_height(law, 0, split + more)
                twice = sentry.climb_height(law, sentry.climb_height(law, 0, split), more)
                assert math.isclose(once, twice, rel_tol=0, abs_tol=1e-9), (kind, split, more)


def test_the_law_uses_no_float_sum_and_the_browser_reference_holds_it():
    tree = ast.parse(Path(sentry.__file__).read_text())
    funcs = {f.name: f for f in ast.walk(tree) if isinstance(f, ast.FunctionDef)}
    for name in ("climb_law", "climb_height"):
        assert not [n for n in ast.walk(funcs[name]) if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "sum"], name
    stored = json.loads((FIXTURES / "tracks-reference.json").read_text())["climb"]
    assert set(stored) == set(sentry.CLIMB)
    for kind, case in stored.items():
        assert case["law"] == sentry.climb_law(kind)
        for h0, s, h in case["heights"]:
            assert sentry.climb_height(case["law"], h0, s) == h
