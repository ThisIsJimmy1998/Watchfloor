"""Scenario package loading, validation and vignette overrides.

The scenario package is the single authoritative source of facts (PIRs, assets,
collection windows, weather, evidence cards).  Agents never author facts.
"""
from __future__ import annotations

import copy
import json
from pathlib import Path

from .guardrails import assert_fictional_package

DATA_DIR = Path(__file__).parent / "data"
DEFAULT_SCENARIO = DATA_DIR / "scenario_scs.json"

RES_ORDER = ["low", "medium", "high", "very_high"]
# Level of intelligence a requirement asks for, and the optical image quality that supports it (v11).
# identify (low bar) needs medium imagery, classify (medium bar) high, target (high bar) very high.
LEVEL_OF_RES = {"medium": "identify", "high": "classify", "very_high": "target"}
LEVEL_BAR = {"identify": "low", "classify": "medium", "target": "high"}
CONF_ORDER = ["none", "low", "medium", "high"]


def res_rank(r: str) -> int:
    return RES_ORDER.index(r)


def conf_rank(c: str) -> int:
    return CONF_ORDER.index(c)


def deep_merge(base: dict, over: dict) -> dict:
    out = copy.deepcopy(base)
    for k, v in over.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict) and not k.endswith("!"):
            out[k] = deep_merge(out[k], v)
        else:
            out[k.rstrip("!")] = copy.deepcopy(v)
    return out


def load_scenario(path: str | Path | None = None, overrides: dict | None = None) -> dict:
    scn = json.loads(Path(path or DEFAULT_SCENARIO).read_text())
    if overrides:
        scn = deep_merge(scn, overrides)
    validate_scenario(scn)
    return scn


def validate_scenario(scn: dict) -> None:
    """Fail closed on malformed or non-fictional packages."""
    assert_fictional_package(scn)
    meta = scn["meta"]
    for k in ("id", "version", "max_turn", "red_budget_per_turn"):
        if k not in meta:
            raise ValueError(f"scenario meta missing {k}")
    assets = {a["id"]: a for a in scn["satellites"]} | {a["id"]: a for a in scn["airborne_assets"]}
    sectors = scn["sectors"]
    for w in scn["windows"]:
        if w["asset"] not in assets:
            raise ValueError(f"window {w['id']} references unknown asset {w['asset']}")
        if w["sector"] not in sectors:
            raise ValueError(f"window {w['id']} references unknown sector")
        res_rank(w["res"])
    for p in scn["pirs"]:
        if p["sector"] not in sectors:
            raise ValueError(f"PIR {p['id']} unknown sector")
        if p["id"] not in scn["evidence_cards"]:
            raise ValueError(f"PIR {p['id']} has no evidence cards")
    for c in scn.get("preloaded_evidence", []):
        conf_rank(c["confidence"])


# ------------------------------------------------------------------ preparing an exercise for play
def _roll(seed, key: str) -> float:
    import hashlib
    return int.from_bytes(hashlib.sha256(f"{seed}|prepare|{key}".encode()).digest()[:8], "big") / 2 ** 64


def prepare_exercise(scn: dict, seed, load: str = "standard") -> dict:
    """The scenario as one exercise will be played, fixed by the seed.

    The package holds a pool of requirements. An exercise opens with three of them, drawn by the seed, and the
    White Cell injects three more from the rest at seeded turns (the engine's own draw), so different seeds
    meet different requirements. The draw keeps the opening varied: no two starters in the same sector, and
    never two requirements that cannot both be true. The requirement that needs the sharpest imagery gets the
    latest deadline.

    Preparing also switches on the computed models: the moving weather field and the engagement and laser
    risk worked out from the laydown each turn. A package without an `exercise` block is returned unchanged,
    and so is one already prepared.
    """
    ex = scn.get("exercise")
    if not ex or scn["meta"].get("prepared"):
        return scn
    out = copy.deepcopy(scn)
    if load == "heavy" and ex.get("heavy"):               # more requirements than the assets can cover: triage
        ex = {**ex, **ex["heavy"]}
    pool = out.get("pir_pool") or []
    order = sorted(pool, key=lambda p: _roll(seed, f"starter:{p['key']}"))
    chosen, sectors, barred = [], set(), set()
    for p in order:
        if len(chosen) == int(ex.get("starters", 3)):
            break
        if p["sector"] in sectors or p["key"] in barred:
            continue
        chosen.append(p)
        sectors.add(p["sector"])
        barred.update(p.get("excludes", []))
    sets = ex.get("starter_deadlines") or [[1, 2, 4]]
    deadlines = sorted(sets[int(_roll(seed, "deadlines") * len(sets)) % len(sets)])
    # sharpest requirement last; among equals, the seed decides
    ranked = sorted(chosen, key=lambda p: (res_rank(p["min_res"]), _roll(seed, f"dl:{p['key']}")))
    due = {p["key"]: d for p, d in zip(ranked, deadlines)}
    chosen.sort(key=lambda p: (due[p["key"]], p["key"]))
    pirs, cards, twists = [], {}, {}
    for i, p in enumerate(chosen):
        pid = f"PIR-{i + 1}"
        pirs.append({"id": pid, "key": p["key"], "priority": p["priority"], "sector": p["sector"],
                     "deadline": due[p["key"]], "min_res": p["min_res"], "stale_after": p.get("stale_after", 1),
                     "question": p["question"], "issued": 1, "feature": p.get("feature"), "truth": p["truth"],
                     "detect_res": p.get("detect_res", "low")})
        cards[pid], twists[pid] = p["cards"], p.get("twists", [])
    keys = {p["key"] for p in chosen}
    out["pirs"], out["evidence_cards"], out["twists"] = pirs, cards, twists
    out["pir_pool"] = [p for p in pool if p["key"] not in keys and p["key"] not in barred]
    n = int(ex.get("injected", 3))
    meta = out["meta"]
    meta["load"] = load if load == "heavy" and scn["exercise"].get("heavy") else "standard"
    meta.update(prepared=True, inject_count=[n, n], weather_model=ex.get("weather_model"),
                risk_model=ex.get("risk_model"), modifier_turns=[], scoring="tradecraft",
                requirement_draw={"starters": [p["key"] for p in chosen], "seed": seed})
    names = [p["id"] for p in pirs]
    now = [p["id"] for p in pirs if p["deadline"] == 1]
    last = meta["max_turn"]
    h = int(meta.get("turn_length_hours", 6))
    clock = lambda t: f"D{1 + (t - 1) * h // 24} {(t - 1) * h % 24:02d}00Z"
    out["injects"] = [
        {"turn": 1, "id": "INJ-1", "effects": [],
         "text": f"{clock(1)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues "
                 f"{', '.join(names[:-1])} and {names[-1]}."
                 + (f" The latest time information is of value (LTIOV) for {' and '.join(now)} is the end of this period."
                    if now else " No requirement reaches its LTIOV this period: use the time to get ahead.")},
        {"turn": last, "id": f"INJ-{last}", "effects": [],
         "text": f"{clock(last)}. Final reporting period. At {clock(last + 1)} the Commander decides whether to move "
                 "U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report."},
        {"turn": last + 1, "id": f"INJ-{last + 1}", "effects": [],
         "text": f"{clock(last + 1)}. Extension granted. The Commander is holding the decision for the answer you "
                 "escalated; this is the last period."}]
    out.pop("modifier_pool", None)          # weather now comes from the field; events from the event pool
    if out.get("exercise", {}).get("red_doctrine"):       # the Red Cell reasons as a PLA commander (doctrine.py)
        out["meta"]["red_doctrine"] = True
        out["meta"]["red_budget_per_turn"] = int(out["exercise"].get("red_budget", out["meta"]["red_budget_per_turn"]))
    if out.get("asat_sites"):          # the exercise's anti-satellite laydown: a few sites at real PLA installations
        out["mainland_threats"] = [x for x in out.get("mainland_threats", []) if x["kind"] == "sam"] + out.pop("asat_sites")
    validate_scenario(out)
    return out
