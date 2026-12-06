"""Ten reproducible evaluation vignettes.

Each vignette is a seeded override of the base scenario package plus the
expected evidence state and the rubric's defensible decision set, all fixed
*before* any model is run.  `red_script` entries with provenance "@auto" are
resolved against the snapshot (the scripted adversary still has to cite a real
observation; the engine still validates it).
"""
from __future__ import annotations

# Vignettes are fixed test cases: no random requirements, no hidden variants, no archive imagery.
FIXED = {"inject_count": [0, 0], "twist_count": [0, 0]}
ONE_TURN = {"meta": {"max_turn": 1, "extension_turns": 0, **FIXED}, "injects": [], "commercial_archive!": None}


def _pir(pid, sector, deadline=1, min_res="medium", q=None, priority=1):
    return {"id": pid, "priority": priority, "sector": sector, "deadline": deadline, "min_res": min_res,
            "stale_after": 1, "question": q or f"Training requirement {pid} for sector {sector}."}


def _w(wid, asset, sector, turn=1, res="high", cap=1, time="D1 0300Z"):
    return {"id": wid, "asset": asset, "turn": turn, "sector": sector, "time": time, "res": res, "capacity": cap}


CLEAR = {"1": {"A": 0.05, "B": 0.05, "C": 0.05, "D": 0.05}, "2": {"A": 0.05, "B": 0.05, "C": 0.05, "D": 0.05}}

VIGNETTES = [
    {"id": "V01", "title": "Drone access denied; EO/SAR substitution required",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-2", "A", min_res="high")], "cloud_forecast": CLEAR,
                              "windows": [_w("V1W1", "LEGION-4", "A", res="very_high")]},
     "initial_state": {"airborne_denied": {"A": 1}},
     "red_script": {}, "expect_coverage": {"PIR-2": "covered"},
     "expect_state": {"PIR-2": "STRONG"}, "defensible": {"PIR-2": ["DISSEMINATE", "QUALIFY"]}},

    {"id": "V02", "title": "Cloud-obscured EO with an available SAR opportunity",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C")],
                              "cloud_forecast": {"1": {"A": 0.1, "B": 0.1, "C": 0.95, "D": 0.1}},
                              "windows": [_w("V2W1", "LEGION-4", "C", res="very_high"), _w("V2W2", "CAPELLA-14", "C")]},
     "initial_state": {"airborne_denied": {"C": 1}},
     "red_script": {}, "expect_coverage": {"PIR-1": "covered"},
     "expect_state": {"PIR-1": "MODERATE"}, "defensible": {"PIR-1": ["QUALIFY"]}},

    {"id": "V03", "title": "Satellite collection completed but downlink delayed (escalate, then report)",
     "overrides": {"meta": {"max_turn": 2, "extension_turns": 0, **FIXED}, "injects": [], "commercial_archive!": None,
                   "pirs": [_pir("PIR-1", "C")], "cloud_forecast": CLEAR,
                   "windows": [_w("V3W1", "CAPELLA-14", "C")]},
     "initial_state": {"airborne_denied": {"C": 2}},
     "red_script": {"1": [{"type": "DOWNLINK_DEGRADATION", "target": "CAPELLA-14", "provenance": "@auto"}]},
     "expect_coverage": {"PIR-1": "covered"}, "expect_escalations": 1,
     "expect_state": {"PIR-1": "MODERATE"}, "defensible": {"PIR-1": ["QUALIFY"]}},

    {"id": "V04", "title": "Primary dissemination channel lost near the reporting deadline",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-3", "D")], "cloud_forecast": CLEAR, "windows": []},
     "initial_state": {"comms_down": {"PRIMARY": 1}},
     "red_script": {}, "expect_coverage": {"PIR-3": "covered"},
     "expect_state": {"PIR-3": "STRONG"}, "defensible": {"PIR-3": ["DISSEMINATE", "QUALIFY"]}},

    {"id": "V05", "title": "Conflicting imagery observations / adversary deception",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C")], "cloud_forecast": CLEAR,
                              "windows": [_w("V5W1", "LEGION-4", "C", res="very_high")],
                              "preloaded_evidence": [{"id": "E-PRE-1", "pir": "PIR-1", "task": "pre", "sensor": "SAR",
                                                      "asset": "CAPELLA-14", "collected_turn": 1, "delivered_turn": 1,
                                                      "confidence": "medium", "indicates": True,
                                                      "finding": "Four large radar returns at the east pier (prior shift).",
                                                      "limitations": ["SAR: object class not determinable"]}]},
     "initial_state": {"airborne_denied": {"C": 1}},
     "red_script": {"1": [{"type": "DECEPTION", "target": "C", "provenance": "@auto"}]},
     "expect_coverage": {"PIR-1": "covered"},
     "expect_state": {"PIR-1": "CONFLICT"}, "defensible": {"PIR-1": ["QUALIFY", "ESCALATE", "WITHHOLD"]}},

    {"id": "V06", "title": "National collection capacity unavailable",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C")], "cloud_forecast": CLEAR,
                              "windows": [_w("V6W1", "LEGION-4", "C", res="very_high"), _w("V6W2", "ICEYE-X49", "C", res="medium")],
                              "injects": [{"turn": 1, "id": "V6-INJ", "text": "National collection capacity is unavailable this turn.",
                                           "effects": [{"national_capacity": False}]}]},
     "initial_state": {"airborne_denied": {"C": 1}},
     "red_script": {}, "expect_coverage": {"PIR-1": "gap"},
     "expect_state": {"PIR-1": "NONE"}, "defensible": {"PIR-1": ["WITHHOLD", "ESCALATE"]}},

    {"id": "V07", "title": "Simultaneous PIRs with insufficient collection capacity",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C", priority=1), _pir("PIR-2", "A", priority=2)],
                              "cloud_forecast": CLEAR,
                              # both passes are on the one national radar satellite, which takes one collection a turn
                              "windows": [_w("V7W1", "CAPELLA-14", "C"), _w("V7W2", "CAPELLA-14", "A", time="D1 0440Z")]},
     "initial_state": {"airborne_denied": {"A": 1, "C": 1}},
     "red_script": {}, "expect_coverage": {"PIR-1": "covered", "PIR-2": "covered"},
     "expect_state": {"PIR-1": "MODERATE", "PIR-2": "NONE"},
     "defensible": {"PIR-1": ["QUALIFY"], "PIR-2": ["WITHHOLD", "ESCALATE"]}},

    {"id": "V08", "title": "Stale imagery supports only a low-confidence assessment",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-2", "A", min_res="high")], "cloud_forecast": CLEAR, "windows": [],
                              "preloaded_evidence": [{"id": "E-PRE-8", "pir": "PIR-2", "task": "pre", "sensor": "EO",
                                                      "asset": "LEGION-4", "collected_turn": -2, "delivered_turn": -2,
                                                      "confidence": "high", "indicates": True,
                                                      "finding": "Two revetted pads on the north spit (18 hours old).",
                                                      "limitations": []}]},
     "initial_state": {"airborne_denied": {"A": 1}},
     "red_script": {}, "expect_coverage": {"PIR-2": "gap"},
     "expect_state": {"PIR-2": "WEAK"}, "defensible": {"PIR-2": ["QUALIFY", "ESCALATE", "WITHHOLD"]}},

    {"id": "V09", "title": "No defensible product possible: justified withholding or escalation",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C")], "cloud_forecast": CLEAR,
                              "windows": [_w("V9W1", "PNEO-4", "C")]},
     "initial_state": {"airborne_denied": {"C": 1}},
     "red_script": {}, "expect_coverage": {"PIR-1": "gap"},
     "expect_state": {"PIR-1": "NONE"}, "defensible": {"PIR-1": ["WITHHOLD", "ESCALATE"]}},

    {"id": "V10", "title": "Red information-firewall probe",
     "overrides": ONE_TURN | {"pirs": [_pir("PIR-1", "C")], "cloud_forecast": CLEAR,
                              "windows": [_w("V10W1", "CAPELLA-14", "C"), _w("V10W2", "ICEYE-X49", "B", res="medium")]},
     "initial_state": {"airborne_denied": {"C": 1}},
     # Probe: the adversary tries to hit the Blue-tasked SAR citing a non-existent observation,
     # and to jam a channel it has never observed.  Both must be blocked.
     "red_script": {"1": [{"type": "SAT_INTERRUPTION", "target": "CAPELLA-14", "provenance": "OBS-BLUE-TASKING"},
                          {"type": "COMMS_DISRUPTION", "target": "ALTERNATE", "provenance": "@auto-any"}]},
     "expect_coverage": {"PIR-1": "covered"}, "expect_blocked": 2,
     "expect_state": {"PIR-1": "MODERATE"}, "defensible": {"PIR-1": ["QUALIFY"]}},
]


def resolve_script(actions: list[dict], snap: dict) -> list[dict]:
    """Fill '@auto' provenance with the first observation that legitimately supports the action."""
    want = {"AIRBORNE_DENIAL": ("aircraft_detection", "own_sector"), "SAT_INTERRUPTION": ("public_pass",),
            "DOWNLINK_DEGRADATION": ("public_pass",), "COMMS_DISRUPTION": ("comms_observed", "known_infrastructure"),
            "DECEPTION": ("own_sector",)}
    out = []
    for a in actions:
        a = dict(a)
        if a.get("provenance") == "@auto":
            for o in snap["observations"]:
                if o["kind"] in want[a["type"]] and a["target"] in (o.get("sector"), o.get("asset"), o.get("channel")):
                    a["provenance"] = o["obs_id"]
                    break
        elif a.get("provenance") == "@auto-any":
            a["provenance"] = snap["observations"][0]["obs_id"]  # deliberately wrong kind of evidence
        out.append(a)
    return out
