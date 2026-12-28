"""Check the same catalogue, White Cell draw and release clock as WatchWorld.

Run with Binaries/Generator/work/venv/bin/python -B Tests/pir-draw.py.
No ephemeris generation, network calls, or reads of the player's saves.
"""
from collections import Counter
from itertools import combinations
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "Rules" / "Generator"))
from watchfloor.engine import Engine
from watchfloor.scenario import load_scenario, prepare_exercise
from watchfloor.sentry import DURATION, INJECT_GAP, INJECT_WINDOW, issue_times, ltiov

if not __debug__:
    raise RuntimeError("Tests require assertions")

CATALOGUE = load_scenario()
POOL = {p["key"]: p for p in CATALOGUE["pir_pool"]}
assert len(POOL) == len(CATALOGUE["pir_pool"]) == 10
assert len({p["question"] for p in POOL.values()}) == 10


def draw(seed, load, half):
    scenario = prepare_exercise(CATALOGUE, seed, load)
    first = scenario["pirs"]
    later = Engine(scenario, seed).s["drawn_pirs"]
    assert len(first) == len(later) == half, (seed, load)
    assert len(set(p["sector"] for p in first)) == half
    keys = [p["key"] for p in first + later]
    assert len(set(keys)) == len(keys) and set(keys) <= POOL.keys()
    assert all(set(POOL[key].get("excludes", [])).isdisjoint(keys) for key in keys)
    assert [p["id"] for p in first + later] == [f"PIR-{i+1}" for i in range(2 * half)]
    times = issue_times(seed, later)
    assert set(times) == {p["id"] for p in later}
    ordered = sorted(times.values())
    assert INJECT_WINDOW[0] <= ordered[0] and ordered[-1] <= INJECT_WINDOW[1]
    assert all(b - a >= INJECT_GAP for a, b in zip(ordered, ordered[1:]))
    for p in first + later:
        start = times.get(p["id"], 0)
        assert start % 60 == 0 and start < ltiov(seed, p["key"], p["priority"], start) <= DURATION
    return tuple(keys), tuple(times.items())


for load, half in (("standard", 3), ("heavy", 4)):
    early, late, sets = Counter(), Counter(), Counter()
    sample = 2048
    for seed in range(1, sample + 1):
        keys, release = draw(seed, load, half)
        early.update(keys[:half])
        late.update(keys[half:])
        sets[frozenset(keys)] += 1
        if seed % 127 == 0 or seed in (14, 42):
            assert draw(seed, load, half) == (keys, release)
    assert early.keys() == late.keys() == POOL.keys()
    assert min(early.values()) >= sample // 10 and min(late.values()) >= sample // 10
    valid = {frozenset(group) for group in combinations(POOL, 2 * half)
             if all(not set(POOL[k].get("excludes", [])).intersection(group) for k in group)}
    assert sets.keys() == valid, (valid - sets.keys(), sets.keys() - valid)
    assert max(sets.values()) < sample // (30 if half == 3 else 6)
    print(f"{load}: {sample} seeds, {len(sets)} different {half*2}-PIR sets, "
          f"{sum(early.values())} openings and {sum(late.values())} later injections")
    for key in sorted(POOL):
        print(f"  {key:12} opening {early[key]:4}  later {late[key]:4}  total {(early[key]+late[key])/sample:6.2%}")
