"""Deterministic scenario engine (the "Director").

The engine owns ground truth: asset state, collection feasibility, evidence
release, communications, turn progression and scoring inputs.  Agents only
*propose*; every proposal is validated here before anything changes.

Turn phases:
    PIR_ISSUE -> COVERAGE -> PLANNING -> APPROVAL -> RED_MOVE -> ADJUDICATION
    -> PRODUCT -> (next turn PIR_ISSUE | COMPLETE)
"""
from __future__ import annotations

import copy
import time
import hashlib
import json

from .audit import AuditLog
from .guardrails import LABEL, refuse_operational_input
from .scenario import conf_rank, res_rank, CONF_ORDER, RES_ORDER, LEVEL_OF_RES, LEVEL_BAR
from . import risk as riskm
from . import weather as wxm

PHASES = ["PIR_ISSUE", "COVERAGE", "PLANNING", "APPROVAL", "RED_MOVE",
          "ADJUDICATION", "PRODUCT", "COMPLETE"]
DECISIONS = ["DISSEMINATE", "QUALIFY", "WITHHOLD", "ESCALATE"]
# What a report says about the requirement's question (the question is J2's best guess and may be wrong).
ASSESSMENTS = {
    "CONFIRMED": "Confirmed: what the requirement asks about is there",
    "CONSISTENT": "Consistent with it, but not identified",
    "NEGATIVE": "Not a threat: it is something harmless, or it is not happening",
    "OTHER_THREAT": "Something else, and it is a threat",
}
IDENTIFYING = {"CONFIRMS": "CONFIRMED", "NEGATIVE": "NEGATIVE", "OTHER_THREAT": "OTHER_THREAT"}
STANDDOWN_TEXT = {
    "turnaround": "{a} is standing down after its last sortie",
    "repair": "{a} is in repair after battle damage",
    "relocating": "{a} is moving to {b} this turn",
    "checkout": "{a} is offline while its operator checks the sensor after interference",
    "retask": "{a} is committed to other national tasking after your last collection",
}
STANDDOWN_TEXT |= {
    "maintenance": "{a} is down for unscheduled maintenance",
    "manoeuvre": "{a} is unavailable while it manoeuvres to avoid a conjunction",
    "preempted": "{a} is committed to a higher-priority national requirement",
    "base_closed": "{a} cannot launch: its airfield is closed",
}
STANDDOWN_CODE = {"turnaround": "TURNAROUND", "repair": "REPAIR", "relocating": "RELOCATING", "checkout": "OFFLINE",
                  "retask": "TURNAROUND", "maintenance": "MAINTENANCE", "manoeuvre": "OFFLINE",
                  "preempted": "CAPACITY", "base_closed": "AIRFIELD"}
RED_MENU = {
    "AIRBORNE_DENIAL": "Deny airborne ISR orbits over a sector (this turn and next).",
    "SAT_INTERRUPTION": "Interrupt a satellite's collection this turn; its operator then keeps it offline next turn too.",
    "DOWNLINK_DEGRADATION": "Degrade a satellite's downlink this turn (+1 turn delivery delay).",
    "COMMS_DISRUPTION": "Disrupt a dissemination channel by jamming, cable or network attack (this turn and next).",
    "DECEPTION": "Camouflage/decoys in an own sector this turn (corrupts EO interpretation).",
}
# Moves a doctrine-driven Red commander also has (exercises prepared for play; see doctrine.py). The three
# force-posture orders take effect next turn and are announced to Blue when they arrive.
RED_MENU_DOCTRINE = {
    "UAS_RECON": "Reconnoitre one of the opponent's airfields with a high-altitude UAS: next turn you see what is "
                 "ready to fly from it and where it can reach, and your defences there are forewarned.",
    "FIGHTER_CAP": "Order a fighter combat air patrol over a sector for NEXT turn (adds to the engagement risk there).",
    "SAM_REDEPLOY": "Redeploy a second air-defence battery to one of your own sectors for NEXT turn.",
    "SURFACE_PICKET": "Station an air-defence destroyer in a sector for NEXT turn.",
}
RED_ORDER_EVENT = {"FIGHTER_CAP": "CAP", "SAM_REDEPLOY": "SAM_MOVE", "SURFACE_PICKET": "PICKET", "UAS_RECON": "UAS_RECON"}
WEATHER_RISK = 0.5
CLOSE = ":close"


def _km(a, b) -> float:
    import math
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(h))            # option-id suffix for an aircraft's close-look profile (MQ4C-1@C:close)


class GateError(RuntimeError):
    """Raised when a human gate, phase order or validation check fails closed."""


def _h(obj) -> str:
    return hashlib.sha256(json.dumps(obj, sort_keys=True, default=str).encode()).hexdigest()[:16]


def validate_red_action(act: dict, snap: dict) -> str | None:
    """Pure function of (action, snapshot): usable by the firewalled Red toolbox. Return None if valid, else the violation reason."""
    typ, tgt, prov = act.get("type"), act.get("target"), act.get("provenance")
    if typ not in snap.get("menu", RED_MENU):
        return f"action {typ!r} not in permitted menu"
    own = {o["sector"] for o in snap["observations"] if o["kind"] == "own_sector"}
    obs = {o["obs_id"]: o for o in snap["observations"]}.get(prov)
    if obs is None:
        return f"provenance {prov!r} not in this turn's observation snapshot"
    ok = {
        "AIRBORNE_DENIAL": obs["kind"] in ("aircraft_detection", "own_sector") and obs.get("sector") == tgt,
        "SAT_INTERRUPTION": obs["kind"] == "public_pass" and obs.get("asset") == tgt,
        "DOWNLINK_DEGRADATION": obs["kind"] == "public_pass" and obs.get("asset") == tgt,
        "COMMS_DISRUPTION": obs["kind"] in ("comms_observed", "known_infrastructure") and obs.get("channel") == tgt,
        "DECEPTION": obs.get("sector") == tgt and tgt in own and obs["kind"] in ("own_sector", "public_pass", "own_activity"),
        "UAS_RECON": obs["kind"] == "known_airfield" and obs.get("base") == tgt,
        "FIGHTER_CAP": (obs["kind"] in ("aircraft_detection", "own_sector", "own_activity") and obs.get("sector") == tgt)
        or (obs["kind"] == "base_recon" and tgt in obs.get("reach", [])),
        "SAM_REDEPLOY": obs["kind"] in ("aircraft_detection", "own_sector", "own_activity") and obs.get("sector") == tgt and tgt in own,
        "SURFACE_PICKET": obs["kind"] in ("aircraft_detection", "own_sector", "own_activity") and obs.get("sector") == tgt,
    }[typ]
    return None if ok else f"target {tgt!r} does not trace to cited observation {prov} ({obs['kind']})"


class Engine:
    def __init__(self, scenario: dict, seed: int = 0, log: AuditLog | None = None,
                 initial_state: dict | None = None, _restore: bool = False):
        self.scn = scenario
        self.seed = seed
        self.log = log or AuditLog()
        self.assets = {a["id"]: dict(a, kind="sat") for a in scenario["satellites"]}
        self.assets |= {a["id"]: dict(a, kind="air") for a in scenario["airborne_assets"]}
        if scenario.get("commercial_archive"):
            self.assets["ARCHIVE"] = dict(scenario["commercial_archive"], kind="archive", id="ARCHIVE")
        self.windows = {w["id"]: w for w in scenario["windows"]}
        self.pirs = {p["id"]: p for p in scenario["pirs"]}
        self.s = {
            "turn": 0, "phase": "PIR_ISSUE", "paused": False, "pause_reason": None,
            "airborne_denied": {}, "sat_interrupted": {}, "downlink_degraded": {},
            "comms_down": {}, "deception": {}, "national_capacity": True,
            "escalations_remaining": int(scenario["meta"].get("escalations", 2)),
            "deadline_ext": {}, "reports": [], "report_drafts": {},
            # every asset stands down after use: {asset: last turn it is unavailable} and why
            "standdown": {}, "standdown_why": {}, "based": {}, "relocations": [],
            # requirements the White Cell injects during play, and which requirements are not what they seem
            "drawn_pirs": [], "twists": {}, "dyn_injects": [], "inject_wording": {},
            # White Cell conditions that change the odds for a turn (a rain band, a fighter patrol), and the
            # decision clock: when each turn's planning opened and when the trainee approved tasking
            "modifiers": [], "decision_clock": {}, "close_denied": {}, "latency_events": [],
            "escalated": {}, "airframe_lost": {}, "comms_events": [], "history": {},
            "challenged": {}, "deadline_state": {}, "plan_critique": None,
            "evidence": [], "flights": [], "comms_used": [],
            "red_history": [], "draft_plan": None, "approved_plan": None,
            "red_actions": [], "collections": [], "products": {}, "contests": [],
            "events": [],
        }
        for e in copy.deepcopy(scenario.get("preloaded_evidence", [])):
            e.setdefault("source", "preloaded")
            self.s["evidence"].append(e)
        if initial_state:
            for k, v in copy.deepcopy(initial_state).items():
                if k not in self.s:
                    raise ValueError(f"unknown initial_state key {k}")
                self.s[k] = v
        self.checkpoints: dict[int, dict] = {}
        if _restore:
            return
        self._draw(initial_state or {})
        self._sync()
        for ch, until in self.s["comms_down"].items():       # an outage the scenario starts with still has a cause
            if not any(x["channel"] == ch for x in self.s["comms_events"]):
                self._comms_outage(ch, until, "scenario")
        self.log.append("SESSION_START", "engine", 0, "INIT", scenario=scenario["meta"]["id"],
                        version=scenario["meta"]["version"], seed=seed,
                        initial_state=initial_state or {}, label=LABEL,
                        white_cell_draw={"requirements": [{k: p[k] for k in ("id", "key", "issued", "deadline", "sector")}
                                                          for p in self.s["drawn_pirs"]],
                                         "variants": {k: v["kind"] for k, v in self.s["twists"].items()}},
                        orbits={k: scenario["meta"].get(k) for k in ("orbit_mode", "exercise_start", "orbit_source",
                                                                     "orbit_fingerprint", "orbit_notes")}
                        | {"provenance": {a: {x: p.get(x) for x in ("proxy", "status", "tle_age_days", "catnr",
                                                                     "epoch", "sha", "source", "fetched_at")}
                                          for a, p in scenario["meta"].get("orbit_provenance", {}).items()}})

    # ------------------------------------------------------------------ utils
    @property
    def turn(self) -> int:
        return self.s["turn"]

    @property
    def phase(self) -> str:
        return self.s["phase"]

    def _need(self, *phases):
        if self.s["paused"]:
            raise GateError(f"Play is paused by the instructor ({self.s['pause_reason']}).")
        if self.phase not in phases:
            raise GateError(f"Action not allowed in phase {self.phase}; expected {phases}.")

    def _roll(self, key: str) -> float:
        d = hashlib.sha256(f"{self.seed}|{self.turn}|{key}".encode()).digest()
        return int.from_bytes(d[:8], "big") / 2**64

    def _pick(self, key: str, n: int) -> int:
        return int(self._roll(key) * n) % n if n else 0

    def _draw(self, preset: dict):
        """White Cell's hidden set-up, fixed by the seed before play: which extra requirements arrive and
        when, and which requirements are not what their question assumes. Nothing here is shown in play.

        `preset` (a vignette's or a test's initial state) may fix either part: "drawn_pirs" as a list of
        {"key", "issued"} and "twists" as {requirement id: "benign" | "different"}.
        """
        meta, pool = self.scn["meta"], self.scn.get("pir_pool") or []
        asked = {p["question"] for p in self.scn["pirs"]}
        pool = [p for p in pool if p["question"] not in asked]      # never inject a requirement already in play
        base = [p["id"] for p in self.scn["pirs"]]
        turns = meta.get("inject_turns") or [2]
        if "drawn_pirs" in preset:
            by = {p["key"]: p for p in pool}
            picked = [(by[x["key"]], int(x["issued"])) for x in preset["drawn_pirs"]]
        else:
            lo, hi = meta.get("inject_count", [0, 0])
            n = min(len(pool), lo + self._pick("draw:n", hi - lo + 1))
            order, barred = [], set()                  # never two requirements that cannot both be true
            for p in sorted(pool, key=lambda p: self._roll(f"draw:{p['key']}")):
                if len(order) < n and p["key"] not in barred:
                    order.append(p)
                    barred.update(p.get("excludes", []))
            n = len(order)
            if meta.get("inject_one_per_turn"):
                # one new requirement at a time: each drawn requirement gets its own turn, in a seeded order
                n = min(n, len(turns))
                slots = sorted(turns, key=lambda x: self._roll(f"draw:slot:{x}"))[:n]
                picked = list(zip(order[:n], sorted(slots)))
            else:
                picked = [(p, turns[self._pick(f"draw:t:{p['key']}", len(turns))]) for p in order]
        drawn = [dict(p, issued=issued, deadline=min(issued + int(p.get("fuse", 1)), meta["max_turn"]), drawn=True)
                 for p, issued in picked]
        drawn.sort(key=lambda p: (p["issued"], p["key"]))
        for i, p in enumerate(drawn):
            p["id"] = f"PIR-{len(base) + i + 1}"
        self.s["drawn_pirs"] = drawn
        cands = {p["id"]: self.scn.get("twists", {}).get(p["id"]) or [] for p in self.scn["pirs"]} \
            | {p["id"]: p.get("twists") or [] for p in drawn}
        cands = {pid: tw for pid, tw in cands.items() if tw}
        if "twists" in preset:
            chosen = {pid: next(v for v in cands[pid] if v["kind"] == kind) for pid, kind in preset["twists"].items()}
        else:
            lo, hi = meta.get("twist_count", [0, 0])
            k = min(len(cands), lo + self._pick("twist:n", hi - lo + 1))
            chosen = {pid: cands[pid][self._pick(f"twist:kind:{pid}", len(cands[pid]))]
                      for pid in sorted(cands, key=lambda c: self._roll(f"twist:{c}"))[:k]}
        self.s["twists"] = {pid: {"kind": v["kind"], "truth": v["truth"], "label": v.get("label", ""),
                                  "cards": v.get("cards", {})} for pid, v in chosen.items()}
        self.s["modifiers"] = preset["modifiers"] if "modifiers" in preset else self._draw_modifiers()

    def _draw_modifiers(self) -> list[dict]:
        """White Cell conditions for the exercise, fixed by the seed: in each turn listed, one weather or threat
        event raises the odds against collection in one sector. Each is announced as the turn opens and drawn on
        the map for that turn only. Scenarios without a `modifier_pool` (saves from earlier versions) get none."""
        if self.scn["meta"].get("prepared") and self.scn.get("event_pool"):
            return self._draw_events()
        pool, meta = self.scn.get("modifier_pool") or [], self.scn["meta"]
        out, used = [], set()
        for t in meta.get("modifier_turns", []):
            cands = [m for m in pool if m["key"] not in used and t in m.get("turns", [t])]
            if not cands or self._roll(f"mod:skip:{t}") < float(meta.get("modifier_skip", 0.0)):
                continue
            m = sorted(cands, key=lambda m: self._roll(f"mod:{t}:{m['key']}"))[0]
            used.add(m["key"])
            sec = m["sectors"][self._pick(f"mod:sec:{t}:{m['key']}", len(m["sectors"]))]
            out.append({"id": f"MOD-{t}", "key": m["key"], "turn": t, "kind": m["kind"], "sector": sec,
                        "title": m["title"], "icon": m.get("icon", m["kind"]),
                        "text": m["text"].format(sector=self.scn["sectors"][sec]["name"], sid=sec),
                        "cloud_add": float(m.get("cloud_add", 0.0)), "risk_add": float(m.get("risk_add", 0.0)),
                        "risk_mult": float(m.get("risk_mult", 1.0)), "radius_km": int(m.get("radius_km", 180))})
        return out

    def _draw_events(self) -> list[dict]:
        """White Cell events for an exercise prepared for play: which events fall in which turn, fixed by the
        seed. One event every turn and, by a seeded roll, sometimes a second. What each event hits (which
        aircraft, which requirement) and its exact effect are worked out when its turn opens, from the state of
        the exercise at that moment (`_activate_event`)."""
        pool, meta = self.scn["event_pool"], self.scn["meta"]
        out, used, groups = [], set(), {}
        for t in range(1, meta["max_turn"] + 1):
            n = 1 + (1 if self._roll(f"ev:second:{t}") < float(meta.get("second_event_chance", 0.4)) else 0)
            for k in range(n):
                cands = [m for m in pool if m["key"] not in used and t in m.get("turns", [1, 2, 3, 4])
                         and groups.get((t, m.get("group", m["key"])), 0) == 0
                         and not (m.get("red_only") and meta.get("red_doctrine"))]
                if not cands:
                    break
                m = sorted(cands, key=lambda m: self._roll(f"ev:{t}:{k}:{m['key']}"))[0]
                used.add(m["key"])
                groups[(t, m.get("group", m["key"]))] = 1
                out.append({"id": f"MOD-{t}" + ("" if k == 0 else chr(ord("a") + k)), "key": m["key"], "turn": t,
                            "kind": m["kind"], "title": m["title"], "icon": m.get("icon", m["kind"]),
                            "sector": None, "text": "", "active": False, "cloud_add": 0.0, "risk_add": 0.0,
                            "risk_mult": 1.0, "radius_km": int(m.get("radius_km", 160))})
        return out

    def _activate_event(self, m: dict) -> bool:
        """Resolve one event against the exercise as it stands and apply it. Returns False if it cannot apply
        (nothing for it to act on), in which case it is dropped and never announced."""
        from .orbits import sector_geo
        spec = next((x for x in self.scn.get("event_pool", []) if x["key"] == m["key"]), None)
        if spec is None:
            return False
        t, eff, f = self.turn, spec.get("effect", {}), {}
        pick = lambda items, salt: items[self._pick(f"ev:{m['key']}:{salt}", len(items))] if items else None
        if m.get("fixed_sector"):                             # ordered by Red for this sector
            m["sector"] = m["fixed_sector"]
            f["sector"], f["sid"] = self.scn["sectors"][m["sector"]]["name"], m["sector"]
        elif spec.get("sectors"):
            open_secs = {p["sector"] for p in self.open_pirs()}
            secs = [s for s in spec["sectors"] if s in open_secs] or list(spec["sectors"])
            m["sector"] = pick(secs, "sec")
            f["sector"], f["sid"] = self.scn["sectors"][m["sector"]]["name"], m["sector"]
        if "system" in eff:                                   # an added air-defence system: recompute the risk
            lat, lon = sector_geo(self.scn)[m["sector"]]
            ref = {"id": "REF", "susceptibility": 1.0}
            hale = next((a for a in self.scn["airborne_assets"] if a.get("standoff")), None)
            before = self.air_risk_detail(ref, m["sector"], t)["p"]
            before_so = self.air_risk_detail(hale, m["sector"], t)["p"] if hale else 0.0
            m["system"] = {**eff["system"], "id": m["id"], "lat": lat + float(eff.get("dlat", 0.0)),
                           "lon": lon + float(eff.get("dlon", 0.0))}
            m["active"] = True                                # counted from here on
            after = self.air_risk_detail(ref, m["sector"], t)["p"]
            after_so = self.air_risk_detail(hale, m["sector"], t)["p"] if hale else 0.0
            f["risk_change"] = riskm.pct_change(before, after)
            f["standoff_change"] = riskm.pct_change(before_so, after_so)
            m["risk_before"], m["risk_after"] = round(before, 3), round(after, 3)
            m["effect"] = f"aircraft engagement risk over {f['sector']} {f['risk_change']}; stand-off aircraft {f['standoff_change']}"
        if "base_recon" in eff:
            b = self.scn.get("bases", {}).get(m.get("base"))
            if not b:
                return False
            f["base"] = b["name"]
            m["active"] = True
            m["effect"] = (f"OPFOR has observed aircraft readiness at {b['name']}: air defences facing sorties from "
                           f"there are one alert state higher this period (readiness +{int(riskm.ALERT_STEP * 100)} points)")
        if "comms_down" in eff:
            ch = eff["comms_down"]
            if not self.channel_up(ch):
                return False
            self.s["comms_down"][ch] = max(self.s["comms_down"].get(ch, -1), t)
            self._comms_outage(ch, t, "inject", eff.get("cause"))
            f["channel"] = self.scn["comms_channels"][ch]["name"]
            m["effect"] = f"{f['channel']} is down this period"
        if "asset_down" in eff:
            q = eff["asset_down"]
            cands = [a for a in self.assets.values() if a["kind"] == q.get("kind", a["kind"])
                     and (q.get("national") is None or bool(a.get("national")) == q["national"])
                     and (not q.get("class") or a.get("class") == q["class"])
                     and (not q.get("sensor") or a.get("sensor") == q["sensor"]) and not self.unavailable(a["id"], t)]
            a = pick(sorted(cands, key=lambda a: a["id"]), "asset")
            if not a:
                return False
            self._stand_down(a["id"], t, q["why"])
            f["asset"], f["asset_type"] = a["id"], a["type"].split(" (")[0]
            m["asset"], m["effect"] = a["id"], f"{a['id']} is unavailable for tasking this period"
        if "base_closed" in eff:
            bases = self.scn.get("bases", {})
            ready = {b: [a["id"] for a in self.scn["airborne_assets"] if self.base_of(a["id"]) == b
                         and not self.unavailable(a["id"], t)] for b in eff["base_closed"]}
            b = pick(sorted(k for k, v in ready.items() if v), "base")
            if not b:
                return False
            for aid in ready[b]:
                self._stand_down(aid, t, "base_closed")
            f["base"] = bases[b]["name"]
            m["base"], m["effect"] = b, f"{', '.join(ready[b])}: no sorties this period"
        if "latency" in eff:
            q = eff["latency"]
            cands = sorted(a["id"] for a in self.assets.values() if a["kind"] == "sat" and q.get("vendor_pick")
                           and not a.get("national") and int(a.get("latency", 0)) > 0)
            ev = {"turn": t, "add": int(q["add"]), "sensor": q.get("sensor"), "national": q.get("national")}
            if q.get("vendor_pick"):
                aid = pick(cands, "vendor")
                if not aid:
                    return False
                ev["asset"] = aid
                f["asset"], f["asset_type"] = aid, self.assets[aid]["type"].split(" (")[0]
                f["latency"] = max(0, int(self.assets[aid].get("latency", 0)) + int(q["add"]))
            self.s.setdefault("latency_events", []).append(ev)
            m["effect"] = (f"{ev['asset']} imagery is delivered {f['latency']} period(s) after collection this period"
                           if ev.get("asset") else "national SAR imagery collected this period is delivered one period late")
        if "deadline_shift" in eff:
            cands = sorted((p for p in self.open_pirs() if p["deadline"] > t and p["id"] not in self.s["products"]),
                           key=lambda p: (p["priority"], p["id"]))
            p = pick(cands, "pir")
            if not p:
                return False
            self.s["deadline_ext"][p["id"]] = self.s["deadline_ext"].get(p["id"], 0) + int(eff["deadline_shift"])
            f["pir"], f["deadline"] = p["id"], self.pir(p["id"])["deadline"]
            m["pir"], m["effect"] = p["id"], f"LTIOV for {p['id']} is now turn {f['deadline']}"
        if "close_denied" in eff:
            self.s.setdefault("close_denied", {})[m["sector"]] = t
            m["effect"] = f"no UAS orbits over {f['sector']} this period; stand-off collection permitted"
        if "partner_report" in eff:
            cands = sorted((p for p in self.open_pirs() if "RADAR" in self.cards(p["id"])
                            and (not spec.get("sectors") or p["sector"] in spec["sectors"])), key=lambda p: p["id"])
            p = pick(cands, "pir")
            if not p:
                return False
            card = self.cards(p["id"])["RADAR"]
            eid = f"E-P{t}-{p['id'].split('-')[1]}"
            self.s["evidence"].append({
                "id": eid, "pir": p["id"], "task": None, "sensor": "RADAR", "asset": "PARTNER",
                "collected_turn": t, "delivered_turn": t, "confidence": "low", "indicates": card["indicates"],
                "finding": f"{eff['partner_report']}: {card['finding']}", "source": "partner",
                "limitations": ["partner-nation report relayed by voice: not imagery, single source, uncorroborated",
                                "contacts only, no classification or identification"],
                "reading": "CONSISTENT" if card["indicates"] else "ABSENT", "identifies": False, "label": "",
                "_deceived": False})
            f["pir"], m["pir"], m["sector"] = p["id"], p["id"], p["sector"]
            f["sector"] = self.scn["sectors"][p["sector"]]["name"]
            m["effect"] = f"low-confidence, single-source report {eid} added to the evidence for {p['id']}"
        m["text"] = spec["text"].format(**{**{k: "" for k in ("sector", "sid", "asset", "asset_type", "base", "pir",
                                                              "deadline", "channel", "risk_change", "standoff_change",
                                                              "latency")}, **f})
        m["active"] = True
        return True

    def metoc_brief(self, turn: int | None = None) -> dict:
        """The period's weather, computed from the field: for every sector the probability of a cloud-free line
        of sight (CFLOS) at nadir at three times in the period, and the features that drive it.

        `lead` is the narrative part (pattern, steering flow, systems); `at` the three times as date-time groups;
        `text` the whole brief as one message."""
        from .orbits import sector_geo
        t = self.turn if turn is None else turn
        h, wx = self.turn_hours(), self.weather()
        t0 = (t - 1) * h
        offs = (0.5, h / 2, h - 0.5)
        at = [self.dtg(t0 + x) for x in offs]
        rows = []
        for sid, (lat, lon) in sorted(sector_geo(self.scn).items()):
            ps = [round(wxm.cflos(self.cloud_fraction(sid, t0 + x)) * 100) for x in offs]
            rows.append({"sector": sid, "name": self.scn["sectors"][sid]["name"], "clear": ps,
                         "severe": self.severe_weather(lat, lon, t)})
        feats = wxm.describe(wx, t0 + h / 2)
        flow = wx["flow"]
        parts = [f"{wx.get('pattern_text', 'Broken cloud')}. Steering flow at cloud level: {flow['name']}, "
                 f"{wxm.wind_from(flow):03d}\u00b0 at {wxm.knots(flow['speed_kmh'])} kt ({flow['speed_kmh']:.0f} km/h); "
                 f"cloud advecting {flow['toward']}."]
        for x in feats:
            if x["kind"] == "typhoon":
                parts.append(f"{wxm.cyclone_name(self.seed)} centred {x['lat']:.1f}N {x['lon']:.1f}E, tracking "
                             f"{wxm.heading(wx, 'typhoon')} at {wxm.knots(x['speed_kmh'])} kt "
                             f"({x['speed_kmh']:.0f} km/h); overcast and severe convection within 300 km (160 NM) "
                             f"of the centre.")
        fronts = sum(1 for x in feats if x["kind"] == "front")
        if fronts:
            parts.append(f"{fronts} frontal band{'s' if fronts > 1 else ''} with embedded convection in the "
                         f"operating area.")
        lead = " ".join(parts)
        table = ("Probability of cloud-free line of sight (CFLOS) at nadir (90\u00b0 elevation), "
                 + " / ".join(at) + ": "
                 + "; ".join(f"{r['name']} {r['clear'][0]}% / {r['clear'][1]}% / {r['clear'][2]}%"
                             + (" (severe convection: flight operations precluded)" if r["severe"] else "")
                             for r in rows) + ".")
        note = ("Each electro-optical (EO) collection option carries its own CFLOS figure for its time over target "
                "and elevation angle.")
        return {"turn": t, "rows": rows, "at": at, "features": feats, "flow": flow, "lead": lead,
                "text": " ".join((lead, table, note)), "pattern": wx.get("pattern"), "pattern_name": wx.get("pattern_name")}

    def modifiers_for(self, turn: int) -> list[dict]:
        return [m for m in self.s.get("modifiers", []) if m["turn"] == turn and m.get("active", True)]

    def _mod(self, turn: int, sector: str, field: str) -> list[dict]:
        return [m for m in self.modifiers_for(turn) if m["sector"] == sector and (m.get(field) or 0)]

    def _sync(self):
        """Rebuild the requirement index from the scenario plus the White Cell's draw held in state."""
        self.pirs = {p["id"]: p for p in self.scn["pirs"]} | {p["id"]: p for p in self.s.get("drawn_pirs", [])}
        if self.s.get("airframe_down") and not self.s.get("standdown"):      # saves from before stand-downs
            self.s["standdown"] = {k: v for k, v in self.s["airframe_down"].items() if v < 90}
            self.s["standdown_why"] = {k: "turnaround" for k in self.s["standdown"]}

    def cards(self, pir_id: str) -> dict:
        """Evidence cards for a requirement as things really are (the variant's cards replace the expected ones)."""
        p = self.pirs[pir_id]
        base = p.get("cards") or self.scn["evidence_cards"].get(pir_id, {})
        return {**base, **(self.s["twists"].get(pir_id) or {}).get("cards", {})}

    def truth(self, pir_id: str) -> dict:
        tw = self.s["twists"].get(pir_id)
        kind = tw["kind"] if tw else "expected"
        return {"kind": kind, "answer": {"expected": "CONFIRMED", "benign": "NEGATIVE", "different": "OTHER_THREAT"}[kind],
                "text": tw["truth"] if tw else self.pirs[pir_id].get("truth", "As the requirement feared."),
                "label": (tw or {}).get("label", "")}

    def injects_for(self, turn: int) -> list[dict]:
        """Scheduled injects plus the requirements the White Cell injected this turn (with its wording, if any)."""
        out = [i for i in self.scn.get("injects", []) if i["turn"] == turn]
        for i in self.s["dyn_injects"]:
            if i["turn"] == turn:
                w = self.s["inject_wording"].get(i["id"])
                out.append({**i, "text": w["text"] if w else i["text"], "mode": w["mode"] if w else "template"})
        return out

    def set_inject_wording(self, inject_id: str, text: str, mode: str):
        self.s["inject_wording"][inject_id] = {"text": text, "mode": mode}

    # -- asset availability ---------------------------------------------------
    def base_of(self, aid: str) -> str | None:
        return self.s["based"].get(aid) or self.assets[aid].get("base")

    def reach(self, a: dict) -> list[str]:
        """Sectors an aircraft can reach: fixed for the long-range types, set by its current base for the rest."""
        return a.get("sectors") or self.scn.get("bases", {}).get(self.base_of(a["id"]), {}).get("reach", [])

    def cooldown_of(self, a: dict) -> int:
        a = self.assets[a["id"]]
        cd = int(a.get("cooldown", a.get("turnaround", 0)))
        if a["kind"] == "air":
            cd += int(self.scn.get("bases", {}).get(self.base_of(a["id"]), {}).get("cooldown_add", 0))
        return cd

    def _stand_down(self, aid: str, until: int, why: str):
        # repair outranks a routine turnaround that ends the same turn: the aircraft is shown as in repair
        cur = self.s["standdown"].get(aid, -1)
        if until > cur or (until == cur and why == "repair"):
            self.s["standdown"][aid], self.s["standdown_why"][aid] = until, why

    def unavailable(self, aid: str, turn: int | None = None) -> dict | None:
        """Why an asset cannot be tasked this turn, or None if it is ready."""
        t = self.turn if turn is None else turn
        if self.s["airframe_lost"].get(aid):
            return {"code": "ATTRITION", "why": "lost", "ready": None,
                    "text": f"{aid} was shot down in turn {self.s['airframe_lost'][aid]}"}
        until = self.s["standdown"].get(aid, -1)
        if until >= t:
            why = self.s["standdown_why"].get(aid, "turnaround")
            name = self.scn.get("bases", {}).get(self.base_of(aid) or "", {}).get("name", "its new base")
            return {"code": STANDDOWN_CODE.get(why, "TURNAROUND"), "why": why, "ready": until + 1,
                    "text": STANDDOWN_TEXT.get(why, "{a} is unavailable").format(a=aid, b=name) + f"; ready turn {until + 1}"}
        return None

    def asset_status(self, turn: int | None = None) -> list[dict]:
        """Every collector with where it is and whether it can be tasked this turn (for the UI, map and Blue)."""
        t = self.turn if turn is None else turn
        out = []
        for a in self.assets.values():
            if a["kind"] == "archive":
                continue
            u = self.unavailable(a["id"], t)
            out.append({"id": a["id"], "type": a["type"], "kind": a["kind"], "sensor": a["sensor"],
                        "base": self.base_of(a["id"]) if a["kind"] == "air" else None,
                        "state": "ready" if not u else u["why"], "ready_turn": u and u["ready"],
                        "detail": u["text"] if u else "ready", "stand_down_after_use": self.cooldown_of(a),
                        "national": bool(a.get("national")), "commercial": a["kind"] == "sat" and not a.get("national")})
        return out

    # -- moving an aircraft to a base that has lost one ------------------------
    def relocation_options(self) -> list[dict]:
        out = []
        bases = self.scn.get("bases", {})
        for a in self.scn["airborne_assets"]:
            for bid in bases:
                if bid != self.base_of(a["id"]):
                    ok, why = self.can_relocate(a["id"], bid)
                    out.append({"asset": a["id"], "type": a["type"], "from": self.base_of(a["id"]), "to": bid,
                                "ok": ok, "why": why})
        return out

    def can_relocate(self, aid: str, base: str) -> tuple[bool, str]:
        a, bases = self.assets.get(aid), self.scn.get("bases", {})
        if not a or a["kind"] != "air" or base not in bases:
            return False, "unknown aircraft or base"
        b, t = bases[base], self.turn
        if not a.get("relocatable"):
            return False, f"{a['type'].split(' (')[0]} operates only from its main base"
        if a.get("class") not in b.get("hosts", []):
            return False, f"{b['name']} cannot host this type"
        if self.base_of(aid) == base:
            return False, f"{aid} is already at {b['name']}"
        if self.s["airframe_lost"].get(aid):
            return False, f"{aid} was shot down"
        if self.s["standdown_why"].get(aid) == "repair" and self.s["standdown"].get(aid, -1) >= t:
            return False, f"{aid} is in repair and cannot fly"
        here = [x["id"] for x in self.scn["airborne_assets"] if self.base_of(x["id"]) == base]
        out = [x for x in here if self.s["airframe_lost"].get(x)
               or (self.s["standdown_why"].get(x) == "repair" and self.s["standdown"].get(x, -1) >= t)]
        if not out:
            return False, f"{b['name']} has not lost an aircraft (shot down or in repair)"
        if len(here) - len(out) >= int(b.get("capacity", 1)):
            return False, f"{b['name']} has no free ramp space"
        if any(r["turn"] == t for r in self.s["relocations"]):
            return False, "one move per turn has already been approved"
        return True, ""

    def request_relocation(self, actor: str, aid: str, base: str, rationale: str = "") -> dict:
        """The trainee asks to move an aircraft to a base that lost one. The move takes this turn."""
        self._need("PLANNING")
        if not actor.startswith("trainee"):
            raise GateError("Only the human trainee can request a move.")
        refuse_operational_input(rationale, "rationale")
        ok, why = self.can_relocate(aid, base)
        frm = self.base_of(aid) if aid in self.assets else None
        if not ok:
            self.log.append("RELOCATION", actor, self.turn, "PLANNING", asset=aid, to=base, approved=False, reason=why)
            raise GateError(f"Move refused: {why}.")
        self.s["based"][aid] = base
        was = self.s["standdown"].get(aid, -1)
        if was < self.turn:
            self.s["standdown"][aid], self.s["standdown_why"][aid] = self.turn, "relocating"
        rec = {"turn": self.turn, "asset": aid, "from": frm, "to": base, "ready": max(was, self.turn) + 1}
        self.s["relocations"].append(rec)
        self.log.append("RELOCATION", actor, self.turn, "PLANNING", approved=True, rationale=rationale,
                        **{k: v for k, v in rec.items() if k != "turn"})
        return rec

    def _event(self, text: str, **kw):
        ev = {"turn": self.turn, "text": text, **kw}
        self.s["events"].append(ev)
        return ev

    def state_hash(self) -> str:
        return _h(self.s)

    def pir(self, pir_id: str) -> dict:
        """PIR with its *effective* deadline (base + any granted extension). Never mutates the scenario."""
        base = self.pirs[pir_id]
        return {**base, "deadline": base["deadline"] + self.s["deadline_ext"].get(pir_id, 0),
                "base_deadline": base["deadline"]}

    def all_pirs(self):
        """Every PIR issued so far (later requirements stay unknown until the White Cell issues them)."""
        return [self.pir(pid) for pid, p in self.pirs.items() if self.issued(p)]

    def open_pirs(self):
        """PIRs whose deadline has not passed. A reported PIR stays open: reports can be updated."""
        return [p for p in self.all_pirs() if p["deadline"] >= self.turn and not self.closed(p["id"])]

    def closed(self, pir_id: str) -> bool:
        return (self.s["products"].get(pir_id) or {}).get("decision") == "WITHHOLD"

    def due_pirs(self):
        return [p for p in self.all_pirs() if p["deadline"] == self.turn]

    def last_turn(self) -> int:
        """Hard stop: the scheduled turns plus any extension turn an escalation can open."""
        return self.scn["meta"]["max_turn"] + int(self.scn["meta"].get("extension_turns", 0))

    def issued(self, p: dict) -> bool:
        return p.get("issued", 1) <= max(self.turn, 1)

    def legacy_slots(self) -> int | None:
        """Exercises saved under the earlier rules (a fixed number of tasking slots, a national allowance,
        a crewed patrol aircraft) keep those rules to the end: their state still carries the old counters."""
        if "tasking_slots" not in self.s:
            return None
        return int(self.s["tasking_slots"]) + int(self.s.get("slot_bonus", {}).get(str(self.turn), 0))

    def _national_spent_out(self) -> bool:
        left = self.s.get("national_remaining")
        return left is not None and left <= 0

    def tasked_cap(self) -> int:
        """How many taskings a plan can hold: one per ready asset (or the slot limit of an earlier-rules save)."""
        ready = len([a for a in self.asset_status() if a["state"] == "ready"])
        return ready if self.legacy_slots() is None else self.legacy_slots()

    def can_escalate(self, pir_id: str) -> tuple[bool, str]:
        if self.s["escalations_remaining"] <= 0:
            return False, "no escalations left this exercise"
        if self.s["escalated"].get(pir_id):
            return False, f"{pir_id} has already been escalated once"
        if self.pir(pir_id)["deadline"] != self.turn:
            return False, "escalation is a response to a deadline you cannot meet; it is only available in the deadline turn"
        if self.turn >= self.last_turn():
            return False, "no turns remain, so an extension cannot be granted"
        return True, ""

    def channels_now(self) -> dict:
        ch = self.scn["comms_channels"]
        return {c: {"up": self.channel_up(c), "delay": v["delay"]} for c, v in ch.items()}

    def comms_picture(self) -> list[dict]:
        """Channel status with the story behind any outage (what happened, the effect, when it is expected back)."""
        out = []
        for c, v in self.scn["comms_channels"].items():
            ev = next((x for x in reversed(self.s["comms_events"]) if x["channel"] == c and x["until"] >= self.turn), None)
            out.append({"channel": c, "name": v.get("name", c), "bearer": v.get("bearer", ""), "desc": v.get("desc", ""),
                        "delay": v["delay"], "up": self.channel_up(c),
                        "outage": ev and {k: ev[k] for k in ("title", "how", "effect", "restore", "from_turn", "until")}})
        return out

    def _comms_outage(self, channel: str, until: int, source: str, cause: str | None = None):
        """Record WHY a channel is down. The cause is drawn from the scenario's list by a seeded roll."""
        if any(x["channel"] == channel and x["until"] >= self.turn and x["from_turn"] <= self.turn
               for x in self.s["comms_events"]):
            for x in self.s["comms_events"]:
                if x["channel"] == channel and x["until"] >= self.turn:
                    x["until"] = max(x["until"], until)
            return
        opts = self.scn["comms_channels"].get(channel, {}).get("disruptions") or [
            {"id": "GENERIC", "title": f"{channel} disrupted", "how": "The channel was disrupted.",
             "effect": "Nothing sent on it arrives.", "restore": "Expected back after the outage."}]
        d = next((o for o in opts if o["id"] == cause), None) or opts[int(self._roll(f"comms:{channel}") * len(opts)) % len(opts)]
        # an outage the scenario starts with is first reported in turn 1
        self.s["comms_events"].append({"channel": channel, "from_turn": max(self.turn, 1), "until": until, "source": source,
                                       "cause": d["id"], "title": d["title"], "how": d["how"], "effect": d["effect"],
                                       "restore": d["restore"]})

    def _story_pick(self, kind: str, key: str, sensor: str | None = None) -> dict:
        """A seeded pick from the scenario's narrative lines for an effect: {"text", "fx"} (fx = how the map draws it)."""
        src = (self.scn.get("effect_narratives") or {}).get(kind)
        if isinstance(src, dict):
            src = src.get(sensor) or next(iter(src.values()), [])
        if not src:
            return {"text": "", "fx": None}
        x = src[int(self._roll(f"story:{kind}:{key}") * len(src)) % len(src)]
        return x if isinstance(x, dict) else {"text": x, "fx": None}

    def _story(self, kind: str, key: str, sensor: str | None = None) -> str:
        return self._story_pick(kind, key, sensor)["text"]

    @staticmethod
    def risk_text(o: dict) -> str:
        """Every risk that applies to an option, in plain words (shared by CLI, list and map)."""
        parts = []
        if o.get("cloud_risk"):
            parts.append(f"cloud {int(round(o['cloud_risk'] * 100))}%")
        if o.get("engagement_risk"):
            parts.append(f"engagement {int(round(o['engagement_risk'] * 100))}%")
        if o.get("bump_risk"):
            parts.append(f"vendor pre-emption {int(round(o['bump_risk'] * 100))}%")
        if o.get("asat_risk"):
            parts.append(f"{'laser dazzle' if o.get('sensor') == 'EO' else 'jamming'} {int(round(o['asat_risk'] * 100))}%")
        return ", ".join(parts) or "no weather or engagement risk"

    def threats_over(self, sector: str, kinds: tuple) -> list[dict]:
        """Mainland air defences and anti-satellite sites whose reach covers a sector (v12)."""
        out = []
        if not self.scn.get("mainland_threats"):
            return out
        from .orbits import sector_geo
        lat, lon = sector_geo(self.scn)[sector]
        for x in self.scn["mainland_threats"]:
            if x["kind"] in kinds and _km((lat, lon), (x["lat"], x["lon"])) <= float(x["range_km"]):
                out.append(x)
        return out

    # ---- computed weather and risk (scenarios prepared for play; see scenario.prepare_exercise) -----------
    def computed(self, what: str) -> bool:
        """True when this exercise uses the computed model for `what` ("weather" or "risk")."""
        return self.scn["meta"].get(f"{what}_model") in ("field", "computed")

    def turn_hours(self) -> int:
        return int(self.scn["meta"].get("turn_length_hours", 6))

    def weather(self) -> dict | None:
        """The exercise's synoptic picture (None for scenarios that use the forecast table)."""
        if not self.computed("weather"):
            return None
        if getattr(self, "_wx", None) is None:
            start = self.scn["meta"].get("exercise_start")
            month = int(start[5:7]) if start else None
            self._wx = wxm.systems(self.seed, self.turn_hours() * self.last_turn(), self.scn["extent"], month)
        return self._wx

    def window_hours(self, w: dict) -> float:
        """Hours from the exercise start to a satellite window."""
        from .mapdata import window_tsec
        return (w["turn"] - 1) * self.turn_hours() + window_tsec(self.scn, w) / 3600.0

    def cloud_fraction(self, sector: str, hours: float) -> float:
        from .orbits import sector_geo
        lat, lon = sector_geo(self.scn)[sector]
        return wxm.cloud_fraction(self.weather(), self.seed, lat, lon, hours)

    def severe_weather(self, lat: float, lon: float, turn: int) -> bool:
        if not self.computed("weather"):
            return False
        h = self.turn_hours()
        return wxm.severe(self.weather(), self.seed, lat, lon, (turn - 1) * h + 0.5, turn * h - 0.5)

    def asat_threat(self, sensor: str, sector: str, w: dict | None = None) -> dict | None:
        """What can blind (laser, optical) or jam (radar) a satellite imaging this sector: the site, and the
        chance. With the computed model the laser chance comes from the pass geometry and every laser site
        that has the satellite in view (risk.dazzle); a jammer reaches a sector by range."""
        kind = "asat_laser" if sensor == "EO" else "asat_jammer" if sensor == "SAR" else None
        if kind == "asat_laser" and self.computed("risk"):
            from .orbits import sector_geo
            sites = [x for x in self.scn.get("mainland_threats", []) if x["kind"] == "asat_laser"]
            sub = (w["sub_lat"], w["sub_lon"]) if w and w.get("sub_lat") is not None else None
            d = riskm.dazzle(sites, sector_geo(self.scn)[sector], sub, (w or {}).get("alt_km"))
            if d["p"] < 0.01:
                return None
            top = next(x for x in sites if x["id"] == d["parts"][0]["id"])
            return {**top, "risk": round(d["p"], 2), "parts": d["parts"], "why": riskm.explain_dazzle(d),
                    "name": top["name"] if len(d["parts"]) == 1 else f"{top['name']} and {len(d['parts']) - 1} other laser site(s)"}
        if kind == "asat_jammer" and self.computed("risk"):
            from .orbits import sector_geo
            sites = [x for x in self.scn.get("mainland_threats", []) if x["kind"] == "asat_jammer"]
            d = riskm.jam(sites, sector_geo(self.scn)[sector])
            if d["p"] < 0.01:
                return None
            top = next(x for x in sites if x["id"] == d["parts"][0]["id"])
            return {**top, "risk": round(d["p"], 2), "parts": d["parts"], "why": riskm.explain_jam(d),
                    "name": top["name"] if len(d["parts"]) == 1 else f"{top['name']} and {len(d['parts']) - 1} other jamming site(s)"}
        hits = self.threats_over(sector, (kind,)) if kind else []
        return hits[0] if hits else None

    def air_station(self, a: dict, sector: str) -> tuple:
        """Where the aircraft holds its orbit: over the target, or for a stand-off aircraft outside the
        sector's defended ring on the side it arrives from."""
        from .orbits import sector_geo
        tgt = sector_geo(self.scn)[sector]
        sec = self.scn["sectors"][sector]
        ring = float(sec.get("ring_km", 0) or 0)
        if not a.get("standoff") or not ring:
            return tgt
        base = self.scn.get("bases", {}).get(self.base_of(a["id"]) or a.get("base") or "", None)
        home = (base["lat"], base["lon"]) if base else (tgt[0], tgt[1] + 5.0)
        return riskm.toward(tgt, home, min(ring + 40.0, max(0.0, riskm.km(tgt, home) - 20.0)))

    def air_systems(self, sector: str, turn: int | None = None, events: bool = True) -> list[dict]:
        """Every air-defence system that could reach an orbit in this sector this turn."""
        t = self.turn if turn is None else turn
        out = [dict(x) for x in self.scn["sectors"][sector].get("defences", [])]
        out += [dict(x) for x in self.scn.get("mainland_threats", []) if x["kind"] == "sam" and x.get("pk")]
        if events:
            out += [dict(m["system"], event=True) for m in self.modifiers_for(t) if m.get("system")]
        return out

    def air_risk_detail(self, a: dict, sector: str, turn: int | None = None, events: bool = True) -> dict:
        """Engagement risk with every factor that produced it (risk.engagement)."""
        t = self.turn if turn is None else turn
        sec, meta = self.scn["sectors"][sector], self.scn["meta"]
        post = meta.get("posture") or [1.0]
        will = min(0.95, float(sec.get("willingness", 0.4)) * float(post[min(max(t, 1), len(post)) - 1]))
        alerts = len({f["turn"] for f in self.s["flights"] if f["sector"] == sector and f["turn"] < t})
        base = self.base_of(a["id"]) if a.get("id") in self.assets else None
        warned = bool(base) and self.s.get("base_recon", {}).get(base) == t      # a UAS watched this aircraft's flight line
        d = riskm.engagement(self.air_systems(sector, t, events), self.air_station(a, sector), will,
                             float(a.get("susceptibility", 1.0)), alerts + (1 if warned else 0))
        d["alerts"], d["warned"], d["why"] = alerts, warned, riskm.explain_engagement(d)
        if warned and d["parts"]:
            d["why"] += f"; the defences were forewarned by UAS reconnaissance of {self.scn['bases'][base]['name']}"
        return d

    def air_risk(self, a: dict, sector: str) -> float:
        """Engagement risk for one aircraft over one sector."""
        if self.computed("risk"):
            return round(self.air_risk_detail(a, sector)["p"], 2)
        sec = self.scn["sectors"][sector]
        base = float(self.scn["meta"].get("a2ad_engagement_risk", 0.0))
        mods = self._mod(self.turn, sector, "risk_mult") + self._mod(self.turn, sector, "risk_add")
        mainland = self.threats_over(sector, ("sam",))
        if not sec["red_a2ad"] and not mods and not mainland:
            return 0.0
        # a White Cell threat event (a fighter patrol, a missile battery moving up) raises the odds; in an
        # undefended sector it adds a risk of its own
        r = (base * float(sec.get("risk_mult", 1.0)) if sec["red_a2ad"] else 0.0)
        for m in mods:
            r = r * float(m.get("risk_mult", 1.0)) + float(m.get("risk_add", 0.0))
        r += sum(float(x.get("risk_add", 0.0)) for x in mainland)        # mainland batteries reaching over the sector
        r *= float(a.get("risk_mult", 1.0))
        return round(min(r, 0.95), 2)

    def latency_of(self, a: dict, turn: int | None = None) -> int:
        """Turns between collection and delivery for this asset this turn, including any White Cell event
        (an exploitation backlog adds a turn; a vendor's assured-access offer removes one)."""
        t = self.turn if turn is None else turn
        lat = int(a.get("latency", 0) or 0)
        for ev in self.s.get("latency_events", []):
            if ev["turn"] == t and (ev.get("asset") == a.get("id") or (
                    ev.get("sensor") == a.get("sensor") and bool(ev.get("national")) == bool(a.get("national"))
                    and a.get("kind") == "sat" and not ev.get("asset"))):
                lat = max(0, lat + int(ev["add"]))
        return lat

    def res_word(self, res: str) -> str:
        """Image quality in words, with the ground-resolved distance it stands for when the scenario gives it."""
        return (self.scn["meta"].get("res_tiers") or {}).get(res) or res.replace("_", " ") + " resolution"

    def quality_note(self, asset_id: str) -> str:
        return str(self.assets.get(asset_id, {}).get("quality_note", ""))

    def option_label(self, o: dict) -> str:
        kind = {"EO": "optical", "SAR": "radar imaging (SAR)", "RADAR": "surface-search radar"}.get(o["sensor"], o["sensor"])
        if o["asset"] == "ARCHIVE":
            return f"Commercial archive image · sector {o['sector']} · a period old · {o['res'].replace('_', ' ')} res"
        # radar imagery identifies at best, so its label does not carry an optical-style quality tier
        q = (f"{o['res'].replace('_', ' ')} res" + (" camera" if o.get("close_look") else "")
             if o["sensor"] == "EO" or self.scn["meta"].get("id_rule") != "per_requirement"
             else "radar tracks, cannot identify" if o["sensor"] == "RADAR"
             else "radar image, identifies" if o.get("can_identify") else "radar image, cannot classify or target")
        if o["option_id"] in self.windows:
            return f"{o['asset']} {kind} · {o['time'].split()[-1]} · {q}"
        how = "close look below the cloud" if o.get("close_look") else "stand-off orbit" if o.get("standoff") else "on-station orbit"
        return f"{o['asset']} {o['asset_type'].split(' (')[0]} {kind} · {how} · {q}"

    # ------------------------------------------------------- 1. PIR issue
    def begin_turn(self) -> dict:
        self._need("PIR_ISSUE")
        self.s["turn"] += 1
        t = self.turn
        if t > self.last_turn():
            self.s["phase"] = "COMPLETE"
            raise GateError("Exercise complete.")
        for k in ("sat_interrupted", "downlink_degraded", "deception"):  # expired effects drop off
            self.s[k] = {a: v for a, v in self.s[k].items() if v >= t}
        injects = [i for i in self.scn.get("injects", []) if i["turn"] == t]
        for inj in injects:
            self._apply_inject_effects(inj)
        for p in self.s["drawn_pirs"]:                 # the White Cell injects an unplanned requirement
            if p["issued"] == t:
                inj = {"id": f"INJ-W{p['id'].split('-')[1]}", "turn": t, "pir": p["id"], "source": "white_cell",
                       "text": f"{self.clock(t)}. " + p["inject"].format(id=p["id"], deadline=p["deadline"]), "effects": []}
                self.s["dyn_injects"].append(inj)
                self.log.append("INJECT", "white_cell_draw", t, "PIR_ISSUE", inject=inj["id"], text=inj["text"],
                                effects=[], pir=p["id"])
                injects.append(inj)
        if self.computed("weather"):                 # the period's weather brief, computed from the field
            b = self.metoc_brief(t)
            inj = {"id": f"INJ-WX{t}", "turn": t, "source": "white_cell_metoc", "text": f"{self.clock(t)}. METOC: {b['text']}",
                   "effects": [], "metoc": b["rows"], "metoc_at": b["at"], "lead": b["lead"]}
            if not any(i["id"] == inj["id"] for i in self.s["dyn_injects"]):
                self.s["dyn_injects"].append(inj)
            self.log.append("INJECT", "white_cell_metoc", t, "PIR_ISSUE", inject=inj["id"], text=inj["text"], effects=[],
                            metoc=b["rows"], features=b["features"])
            injects.append(inj)
        for i, o in enumerate([o for o in self.s.get("red_orders", []) if o["turn"] == t and not o.get("issued")]):
            spec = next((x for x in self.scn.get("event_pool", []) if x["key"] == RED_ORDER_EVENT[o["type"]]), None)
            o["issued"] = True
            if spec is None:
                continue
            m = {"id": f"RED-{t}-{i + 1}", "key": spec["key"], "turn": t, "kind": spec["kind"], "title": spec["title"],
                 "icon": spec.get("icon", spec["kind"]), "sector": None, "text": "", "active": False, "cloud_add": 0.0,
                 "risk_add": 0.0, "risk_mult": 1.0, "radius_km": int(spec.get("radius_km", 160)), "source": "red"}
            if o["type"] == "UAS_RECON":
                m["base"] = o["target"]
            else:
                m["fixed_sector"] = o["target"]
            self.s.setdefault("modifiers", []).append(m)
        for m in [x for x in self.s.get("modifiers", []) if x["turn"] == t and x.get("active") is False]:
            if not self._activate_event(m):              # nothing for it to act on: dropped, never announced
                m["dropped"] = True
        self.s["modifiers"] = [x for x in self.s.get("modifiers", []) if not x.get("dropped")]
        for m in self.modifiers_for(t):              # White Cell weather and threat events for this turn
            inj = {"id": f"INJ-{m['id']}", "turn": t, "source": "white_cell_modifier", "modifier": m["id"],
                   "text": f"{self.clock(t)}. {m['title']}: {m['text']}", "effects": []}
            if not any(i["id"] == inj["id"] for i in self.s["dyn_injects"]):
                self.s["dyn_injects"].append(inj)
            self.log.append("INJECT", "white_cell_draw", t, "PIR_ISSUE", inject=inj["id"], text=inj["text"],
                            effects=[], modifier={k: m.get(k) for k in ("key", "kind", "sector", "cloud_add", "risk_add",
                                                                        "risk_mult", "effect", "asset", "pir", "base",
                                                                        "risk_before", "risk_after", "system")})
            injects.append(inj)
        self.checkpoints[t] = copy.deepcopy(self.s)
        pirs = [{"id": p["id"], "question": p["question"], "deadline": p["deadline"],
                 "sector": p["sector"], "min_res": p["min_res"]} for p in self.open_pirs()]
        self.log.append("PIR_ISSUE", "engine", t, "PIR_ISSUE", pirs=pirs,
                        injects=[i["id"] for i in injects], state_hash=self.state_hash())
        self.s["phase"] = "COVERAGE"
        return {"turn": t, "pirs": pirs, "injects": injects}

    def clock(self, turn: int) -> str:
        h = (turn - 1) * int(self.scn["meta"].get("turn_length_hours", 6))
        return f"D{1 + h // 24} {h % 24:02d}00Z"

    @staticmethod
    def dtg(hours: float) -> str:
        """Exercise time as a date-time group, 'D1 0530Z', for a time given in hours from the start."""
        m = int(round(float(hours) * 60))
        return f"D{1 + m // 1440} {(m // 60) % 24:02d}{m % 60:02d}Z"

    def _apply_inject_effects(self, inj):
        for eff in inj.get("effects", []):
            if "national_capacity" in eff:
                self.s["national_capacity"] = bool(eff["national_capacity"])
            if "comms_down" in eff:
                self.s["comms_down"][eff["comms_down"]] = eff.get("until", self.turn)
                self._comms_outage(eff["comms_down"], eff.get("until", self.turn), "inject", eff.get("cause"))
            if "airborne_denied" in eff:
                self.s["airborne_denied"][eff["airborne_denied"]] = eff.get("until", self.turn)
        self.log.append("INJECT", "white_cell_schedule", self.turn, "PIR_ISSUE",
                        inject=inj["id"], text=inj["text"], effects=inj.get("effects", []))

    # --------------------------------------------- 2. coverage and options
    @staticmethod
    def can_identify(sensor: str, res: str, need: str = "high") -> bool:
        """Optical imagery says WHAT an object is when it is at least as sharp as the requirement needs
        (`need`: the requirement's min_res). Imaging radar (SAR) is handled by `sar_identifies`: it can
        identify, never classify or target."""
        return sensor == "EO" and res_rank(res) >= res_rank(need)

    def id_need(self, p: dict) -> str:
        """The image quality this requirement needs to say what is there. Saves from before per-requirement
        quality keep the old rule (high resolution or better for every requirement)."""
        return p["min_res"] if self.scn["meta"].get("id_rule") == "per_requirement" else "high"

    def _waived(self, u: dict | None, pir_id: str, notes: list) -> dict | None:
        """An escalated requirement has theater priority the turn after: routine stand-downs are waived for it."""
        if u and u["why"] in ("turnaround", "retask") and self.s["escalated"].get(pir_id) == self.turn - 1:
            notes.append("released early from stand-down: this requirement was escalated")
            return None
        return u

    def _cloud(self, turn: int, sector: str, w: dict | None = None, hours: float | None = None) -> float:
        """Chance that cloud blocks an optical look at this sector. With the weather field: one minus the
        probability of a cloud-free line of sight at the time of the look (a satellite window `w`, or
        `hours` from the start; mid-period otherwise) and at the sensor's elevation angle."""
        if self.computed("weather"):
            h = self.window_hours(w) if w else (turn - 0.5) * self.turn_hours() if hours is None else hours
            n = self.cloud_fraction(sector, h)
            return round(min(0.97, 1.0 - wxm.cflos(n, (w or {}).get("elevation"))), 2)
        cf = self.scn["cloud_forecast"]
        base = float((cf.get(str(turn)) or cf.get(str(max(turn, 1))) or {}).get(sector, 0.0))
        add = sum(m["cloud_add"] for m in self._mod(turn, sector, "cloud_add"))     # a White Cell weather event
        return round(min(0.95, base + add), 2)

    AIR_LOOK_ELEVATION = 60.0     # an orbiting aircraft looks down at a slant, not straight down
    AIR_LOOKS = (1.5, 2.5, 3.5, 4.5)   # hours into the period at which an aircraft on station gets a fresh look

    def _cloud_air(self, turn: int, sector: str) -> float:
        """Chance that cloud blocks an aircraft's camera for the whole period. A satellite gets one look at one
        moment; an aircraft holds its orbit and looks again as the cloud moves. The field moves about one
        cloud-cell width an hour, so hourly looks are treated as independent: the chance that every one of
        them is blocked is the product of (1 - cloud-free line of sight) over the hours on station."""
        if not self.computed("weather"):
            return self._cloud(turn, sector)
        h, blocked = self.turn_hours(), 1.0
        for k in self.AIR_LOOKS:
            if k < h:
                blocked *= 1.0 - wxm.cflos(self.cloud_fraction(sector, (turn - 1) * h + k), self.AIR_LOOK_ELEVATION)
        return round(min(0.97, blocked), 2)

    def options_for(self, pir_id: str) -> list[dict]:
        """Every collection option for this PIR this turn, with engine feasibility."""
        p = self.pir(pir_id)
        t, out = self.turn, []
        fresh_for = int(p.get("stale_after", 1))
        pc = lambda x: f"{int(round(x * 100))}%"
        for w in self.scn["windows"]:
            if w["sector"] != p["sector"]:
                continue
            a = self.assets[w["asset"]]
            o = {"option_id": w["id"], "pir": pir_id, "asset": a["id"], "asset_type": a["type"], "kind": "sat",
                 "sensor": a["sensor"], "sector": w["sector"], "time": w["time"], "res": w["res"],
                 "window_turn": w["turn"], "catalog_ref": f"windows/{w['id']}"}
            constraints, notes = [], []
            lat_t = self.latency_of(a, w["turn"])
            delivery = w["turn"] + lat_t
            o["expected_delivery_turn"] = delivery
            if w["turn"] != t:
                if w["turn"] > t and w["turn"] <= p["deadline"]:
                    o["status"] = "later"
                    o["binding_constraint"] = "TIMING"
                    o["tradeoff"] = f"window opens in turn {w['turn']}"
                    out.append(o)
                continue
            o["national"], o["commercial"] = bool(a.get("national")), not a.get("national")
            asat = self.asat_threat(a["sensor"], w["sector"], w)
            o["asat_risk"] = float(asat["risk"]) if asat else 0.0
            if asat:
                notes.append(f"passes within reach of the {asat['name']}: {pc(asat['risk'])} chance the collection is "
                             + ("dazzled" if a["sensor"] == "EO" else "jammed"))
            o["can_identify"] = self.can_identify(a["sensor"], w["res"], self.id_need(p)) \
                or self.sar_identifies(a, p, w["res"])
            o["bump_risk"] = float(a.get("bump_risk", 0.0))
            u = self._waived(self.unavailable(a["id"]), pir_id, notes)
            if a.get("national") and not self.s["national_capacity"]:
                constraints.append("CAPACITY")
                notes.append("national collection capacity unavailable this turn")
            elif a.get("national") and self._national_spent_out():
                constraints.append("CAPACITY")
                notes.append("national allocations for this exercise are spent")
            elif u:
                constraints.append(u["code"])
                notes.append(u["text"])
            if delivery > p["deadline"]:
                constraints.append("TIMING")
                notes.append(f"delivery turn {delivery} is after PIR deadline turn {p['deadline']}")
            cloud = self._cloud(t, w["sector"], w)
            o["cloud_forecast"] = cloud if a["sensor"] == "EO" else None
            o["cloud_risk"] = cloud if a["sensor"] == "EO" else 0.0
            o["engagement_risk"] = 0.0
            quality = []
            if a["sensor"] == "EO":
                # every optical pass carries its cloud risk, however small
                notes.append(f"optical: {pc(cloud)} chance cloud blocks the pass")
                if cloud >= WEATHER_RISK:
                    quality.append("WEATHER")
                if not o["can_identify"]:
                    notes.append(f"{self.res_word(w['res'])} optical: shows that something is there, not what it is "
                                 f"(telling what it is needs {self.res_word(self.id_need(p))})")
            if res_rank(w["res"]) < res_rank(p["min_res"]):
                quality.append("RESOLUTION")
                notes.append(f"{w['res']} resolution is below PIR minimum {p['min_res']}")
            if a["sensor"] == "SAR":
                notes.append("SAR: weather-independent; " + (
                    "identifies by size, outline and layout at medium confidence; it cannot classify or target"
                    if o["can_identify"] else
                    f"radar imagery supports identification only; this requirement asks to {self.pir_level(p)['level']}"))
            if lat_t:
                late = lat_t > fresh_for
                notes.append(("commercial order" if not a.get("national") else "exploitation backlog")
                             + f": the imagery reaches you in turn {delivery}, {lat_t} turn(s) old"
                             + (f"; evidence for this requirement stays current for {fresh_for} turn(s), so it "
                                "arrives stale" if late else ""))
                if late:
                    quality.append("STALE")
            if o["bump_risk"]:
                notes.append(f"{pc(o['bump_risk'])} chance the vendor bumps your order for another customer")
            if a.get("national") and self.cooldown_of(a):
                notes.append(f"national: unavailable for {self.cooldown_of(a)} turn after this collection")
            o["status"] = "infeasible" if constraints else ("feasible_degraded" if quality else "feasible")
            o["binding_constraint"] = (constraints or quality or [None])[0]
            o["tradeoff"] = "; ".join(notes) or "no known limitation"
            o["label"], o["risk"] = self.option_label(o), self.risk_text(o)
            out.append(o)
        repair = int(self.scn["meta"].get("repair_turns", 3))
        for a0 in self.scn["airborne_assets"]:
          if p["sector"] not in self.reach(a0):
              continue
          for close in ((False, True) if a0.get("close_look") else (False,)):
            a = self.flight_profile(a0, close)
            defended = self.scn["sectors"][p["sector"]]["red_a2ad"]
            res = a.get("defended_res", a["res"]) if defended and not close else a["res"]
            o = {"option_id": f"{a['id']}@{p['sector']}" + (CLOSE if close else ""), "pir": pir_id, "asset": a["id"],
                 "kind": "air", "close_look": close,
                 "asset_type": a["type"], "sensor": a["sensor"], "sector": p["sector"],
                 "time": f"turn {t} orbit", "res": res, "window_turn": t,
                 "catalog_ref": f"airborne_assets/{a['id']}", "expected_delivery_turn": t,
                 "cloud_forecast": None, "cloud_risk": 0.0, "national": False, "commercial": False,
                 "standoff": bool(a.get("standoff")) and defended, "crewed": bool(a.get("crewed")), "bump_risk": 0.0,
                 "base": self.base_of(a["id"]),
                 "can_identify": self.can_identify(a["sensor"], res, self.id_need(p)) or self.sar_identifies(a, p, res)}
            o["engagement_risk"] = self.air_risk(a, p["sector"])
            if self.computed("risk"):
                o["risk_why"] = self.air_risk_detail(a, p["sector"])["why"]
            if close or (a["sensor"] == "EO" and self.computed("weather")):   # a camera needs a gap in the cloud
                o["cloud_forecast"] = o["cloud_risk"] = self._cloud_air(t, p["sector"])
            notes = []
            u = self._waived(self.unavailable(a["id"]), pir_id, notes)
            denied = self.s["airborne_denied"].get(p["sector"], -1) >= t
            st_lat, st_lon = self.air_station(a, p["sector"])
            home = self.scn.get("bases", {}).get(o["base"] or "", None)
            if u:
                o["status"], o["binding_constraint"] = "infeasible", u["code"]
                notes.append(u["text"])
            elif denied:
                o["status"], o["binding_constraint"] = "infeasible", "DENIAL"
                notes.append(f"airborne orbits over sector {p['sector']} denied (A2/AD)")
            elif self.s.get("close_denied", {}).get(p["sector"], -1) >= t and not (a.get("standoff") and defended):
                o["status"], o["binding_constraint"] = "infeasible", "ROE"
                notes.append(f"own-force restriction this period: no uncrewed aircraft may orbit over sector "
                             f"{p['sector']}; stand-off collection is still allowed")
            elif self.severe_weather(st_lat, st_lon, t):
                o["status"], o["binding_constraint"] = "infeasible", "SEVERE_WX"
                notes.append("severe convection over the orbit this period: the sortie cannot operate there")
            elif home and not home.get("launch_ahead") and self.severe_weather(home["lat"], home["lon"], t):
                o["status"], o["binding_constraint"] = "infeasible", "SEVERE_WX"
                notes.append(f"severe weather over {home['name']} this period: launches are on hold")
            else:
                q = res_rank(res) < res_rank(p["min_res"])
                o["status"] = "feasible_degraded" if q else "feasible"
                o["binding_constraint"] = "RESOLUTION" if q else None
                if q:
                    notes.append(f"{res} resolution below PIR minimum {p['min_res']}")
                if defended:
                    r = o["engagement_risk"]
                    how = ("stands off outside the densest defences" if a.get("standoff")
                           else "must orbit inside OPFOR air defences")
                    cost = ("the crew breaks off if intercepted (sortie fails)" if a.get("crewed")
                            else f"if hit it is shot down or in repair for {repair} turns")
                    notes.append(f"{how}: it will be detected" + (f", {pc(r)} engagement risk; {cost}" if r else ""))
                elif o["engagement_risk"]:
                    notes.append(f"{pc(o['engagement_risk'])} engagement risk this period; if hit it is shot down or "
                                 f"in repair for {repair} turns")
                if o.get("risk_why") and o["engagement_risk"]:
                    notes.append("how that risk is made up: " + o["risk_why"])
                if not self.computed("risk"):
                    for x in self.threats_over(p["sector"], ("sam",)):
                        notes.append(f"inside the reach of the {x['name']} on the mainland (adds to the engagement risk)")
                if a["sensor"] == "SAR":
                    notes.append("SAR: weather-independent; " + (
                        "identifies by size, outline and layout at medium confidence; it cannot classify or target"
                        if self.sar_identifies(a, p, res) else
                        f"radar imagery supports identification only; this requirement asks to {self.pir_level(p)['level']}"))
                if a["sensor"] == "RADAR" and self.sar_identifies(a, p, res):
                    notes.append("maritime radar from stand-off range: tracks every contact and, with inverse "
                                 "synthetic aperture radar, identifies large ships by length and profile at "
                                 "medium confidence; it cannot classify or target"
                                 + ("; choose the close look for its camera" if a0.get("close_look") else ""))
                elif a["sensor"] == "RADAR":
                    notes.append("maritime radar from stand-off range: tracks contacts; it identifies large ships "
                                 "only, not this requirement's target"
                                 + ("; choose the close look to use its camera" if a0.get("close_look") else ""))
                if close:
                    notes.append("descends below the cloud" + (" and inside OPFOR air defences" if defended else "")
                                 + " for a camera look with its electro-optical/infrared turret: "
                                 + a["close_look_note"] + f"; {pc(o['cloud_risk'])} chance cloud spoils the camera look")
                if self.cooldown_of(a):
                    notes.append(f"stands down for {self.cooldown_of(a)} turn(s) after this sortie")
            o["tradeoff"] = "; ".join(notes) or "no known limitation"
            o["label"], o["risk"] = self.option_label(o), self.risk_text(o)
            out.append(o)
        ar = self.assets.get("ARCHIVE")
        if ar:                                             # off-the-shelf commercial image: quick, old and coarse
            cloud = self._cloud(t - 1, p["sector"])
            o = {"option_id": f"ARCHIVE@{p['sector']}", "pir": pir_id, "asset": "ARCHIVE", "asset_type": ar["type"],
                 "kind": "archive", "sensor": ar["sensor"], "sector": p["sector"], "time": f"collected turn {t - 1}",
                 "res": ar["res"], "window_turn": t, "catalog_ref": "commercial_archive",
                 "expected_delivery_turn": t, "cloud_forecast": cloud, "cloud_risk": cloud, "engagement_risk": 0.0,
                 "national": False, "commercial": True, "bump_risk": 0.0,
                 "can_identify": self.scn["meta"].get("id_rule") == "per_requirement"
                 and self.can_identify(ar["sensor"], ar["res"], self.id_need(p))}
            if res_rank(ar["res"]) < res_rank(p.get("detect_res", "low")):
                o["below_detect"] = True
            low = res_rank(ar["res"]) < res_rank(p["min_res"])
            o["status"], o["binding_constraint"] = "feasible_degraded", "RESOLUTION" if low else "AGE"
            o["tradeoff"] = "; ".join(
                [f"catalogue image collected a period ago: a {ar.get('conf_cap', 'low')}-confidence source that "
                 + ("can tell what is there" if o["can_identify"] else "shows that something is there, not what it is"),
                 f"{pc(cloud)} chance it is cloud-covered",
                 f"current for {max(fresh_for - int(ar.get('age_turns', 1)), 0)} more turn(s) after this one",
                 "one archive order per turn"]
                + ([f"{ar['res']} resolution is below PIR minimum {p['min_res']}"] if low else [])
                + (["BASELINE: radar or coarse imagery of this requirement collected now or later is compared with it "
                    "and counts one confidence step more (up to medium)"] if self.scn["meta"].get("archive_baseline") else []))
            o["label"], o["risk"] = self.option_label(o), self.risk_text(o)
            out.append(o)
        return out

    # -- what a requirement asks for, and how well one collector answers it (v11: one rule for map, list, board)
    def pir_level(self, p: dict) -> dict:
        """The level of intelligence a requirement asks for and the image quality that supports it:
        identify (low bar, medium imagery), classify (medium bar, high imagery), target (high bar, very high)."""
        need = self.id_need(p)
        lvl = LEVEL_OF_RES.get(need, "identify")
        return {"level": lvl, "bar": LEVEL_BAR[lvl], "res": need, "res_text": self.res_word(need)}

    @staticmethod
    def level_of(sensor: str, res: str) -> str | None:
        """The highest level a collection supports. Optical imagery by its quality tier; imaging radar (SAR)
        stops at identify; surface-search radar tracks only."""
        if sensor == "SAR":
            return "identify" if res_rank(res) >= res_rank("medium") else None
        if sensor != "EO":
            return None
        best = None
        for r_, lvl in LEVEL_OF_RES.items():
            if res_rank(res) >= res_rank(r_):
                best = lvl
        return best

    def flight_profile(self, a: dict, close: bool) -> dict:
        """The aircraft as flown: a close look (Triton) uses its camera turret below the cloud and inside the
        defences, so it has optical sensor, its own image quality and the full engagement risk."""
        if not close:
            return a
        cl = a["close_look"]
        return {**a, "sensor": "EO", "res": cl["res"], "risk_mult": cl.get("risk_mult", 1.0), "standoff": False,
                "kill_share": cl.get("kill_share", a.get("kill_share", 0.6)), "close_look_note": cl["note"],
                "defended_res": cl["res"]}

    def sar_identifies(self, a: dict, p: dict, res: str | None = None) -> bool:
        """Imaging radar (SAR) can IDENTIFY: it meets a requirement that asks only for identification, from the
        size, outline and layout of what it images. It never classifies or targets, whatever its resolution.
        Applies to radar satellites and to the Global Hawk alike. Exercises saved under the earlier rule (only an
        aircraft carrying a `sar_id` entry, and only for the features listed there) keep that rule."""
        lvl = self.pir_level(p)["level"]
        if a.get("sensor") == "RADAR":
            # a maritime search radar with inverse synthetic aperture radar (the Triton's AN/ZPY-3) images a
            # ship's length and profile: enough to identify large ships, nothing else
            isar = a.get("isar") or {}
            return (self.scn["meta"].get("sar_rule") == "identify" and lvl == "identify"
                    and (p.get("feature") or {}).get("icon") in isar.get("features", []))
        if a.get("sensor") != "SAR":
            return False
        if self.scn["meta"].get("sar_rule") == "identify":
            if self.scn["meta"].get("id_rule") != "per_requirement" or lvl != "identify":
                return False
            return res_rank(res or a.get("res") or "medium") >= res_rank(self.id_need(p))
        rule = a.get("sar_id")
        if not rule:
            return False
        icon = (p.get("feature") or {}).get("icon")
        return lvl in rule.get("levels", []) and icon in rule.get("features", [])

    def match(self, o: dict) -> dict:
        """How one option meets its requirement, in the four colours of the map:
        green  meets the requirement, no weather or engagement risk
        yellow meets it, with cloud or engagement risk
        red    cannot meet it whatever the risk (radar, too coarse, or arrives too late or stale)
        grey   not available this turn"""
        p = self.pir(o["pir"])
        lv = self.pir_level(p)
        can = self.level_of(o["sensor"], o["res"]) if o.get("res") else None
        sar_ok = self.sar_identifies(self.assets.get(o["asset"], {}), p, o.get("res"))
        if sar_ok:
            can = "identify"
        why = ""
        if o["status"] == "infeasible":
            colour = "grey"
            why = "not available this turn"
        else:
            sharp = o["sensor"] == "EO" and res_rank(o["res"]) >= res_rank(lv["res"])
            age = self.latency_of(self.assets.get(o["asset"], {}), o.get("window_turn"))
            late = age > int(p.get("stale_after", 1)) or (o.get("expected_delivery_turn") or 0) > p["deadline"]
            if sar_ok and late:
                colour, why = "red", (f"commercial delivery: the image reaches you {age} turns old, too stale to "
                                      f"answer {p['id']}" if age else "arrives after the requirement is due")
            elif sar_ok:
                colour, why = ("yellow", "radar imagery identifies by size and outline, at medium confidence; at some risk") \
                    if o.get("engagement_risk", 0) or o.get("asat_risk", 0) or o.get("bump_risk", 0) \
                    else ("green", "radar imagery identifies by size and outline, at medium confidence")
            elif o["sensor"] == "SAR":
                colour, why = "red", ("radar imagery can identify but cannot " + lv["level"]
                                      + f": {p['id']} needs {lv['res_text']} optical imagery")
            elif o["sensor"] != "EO":
                colour, why = "red", ("maritime search radar tracks contacts and identifies large ships only; it cannot "
                                      + lv["level"] + " this target"
                                      + (" (the close-look camera option can)" if o.get("asset") and
                                         self.assets.get(o["asset"], {}).get("close_look") and
                                         res_rank(self.assets[o["asset"]]["close_look"]["res"]) >= res_rank(lv["res"]) else ""))
            elif not sharp:
                colour, why = "red", f"too coarse: {p['id']} needs {lv['res_text']}" + (
                    "; useful as a baseline that makes later radar or coarse looks count more"
                    if o.get("kind") == "archive" and self.scn["meta"].get("archive_baseline") else "")
            elif late:
                colour, why = "red", (f"commercial delivery: the image reaches you {age} turns old, too stale to "
                                      f"answer {p['id']}" if age else "arrives after the requirement is due")
            elif o.get("kind") == "archive":
                colour, why = "yellow", "a period-old catalogue image"
            elif o.get("cloud_risk", 0) or o.get("engagement_risk", 0) or o.get("asat_risk", 0):
                colour, why = "yellow", "meets it, at some risk"
            else:
                colour, why = "green", "meets it, no weather or engagement risk"
        return {"colour": colour, "why": why, "level": lv["level"], "need_res": lv["res"], "can": can,
                "meets": colour in ("green", "yellow")}

    def turn_options(self) -> list[dict]:
        """This turn's options for every open PIR as one numbered list (shared by the map, table and CLI)."""
        out = []
        for p in self.open_pirs():
            for o in self.options_for(p["id"]):
                if o["window_turn"] == self.turn:
                    o2 = {**o, "n": len(out) + 1, "key": f"{o['option_id']}|{p['id']}", "pir_deadline": p["deadline"]}
                    o2["match"] = self.match(o2)
                    out.append(o2)
        return out

    # -- decision clock (pressure, not a rule: the simulation never acts on it; the outbrief scores it).
    #    It pauses while the trainee is away from the Exercise tab.
    def decision_limit(self) -> int:
        """Seconds the trainee has to decide this turn's tasking; 0 = no clock (saves from earlier versions)."""
        return int(self.scn["meta"].get("decision_seconds", 0))

    def start_decision_clock(self, now: float, actor: str = "trainee"):
        """Start this turn's clock the first time the planning screen is shown (so the briefing, the turn
        opening and the agents' own processing do not count). Idempotent."""
        if not self.decision_limit() or self.phase != "PLANNING":
            return None
        k = str(self.turn)
        dc = self.s.setdefault("decision_clock", {})
        if k not in dc:
            dc[k] = {"start": float(now), "limit": self.decision_limit(), "decided": None, "elapsed": None,
                     "over": None}
            self.log.append("DECISION_CLOCK", actor, self.turn, "PLANNING", event="start", limit_s=self.decision_limit())
        return dc[k]

    def decision_clock(self, turn: int | None = None) -> dict | None:
        return (self.s.get("decision_clock") or {}).get(str(turn or self.turn))

    def pause_decision_clock(self, now: float, why: str = "away") -> bool:
        """Stop the running clock while the trainee is away from the Exercise tab (map, asset reference, rules,
        the briefing). Time away does not count. Idempotent; returns True when the state changed."""
        c = self.decision_clock()
        if not c or c.get("decided") is not None or c.get("paused_at") is not None or self.phase != "PLANNING":
            return False
        c["paused_at"] = float(now)
        c.setdefault("paused", 0.0)
        self.log.append("DECISION_CLOCK", "trainee", self.turn, "PLANNING", event="pause", why=why)
        return True

    def resume_decision_clock(self, now: float) -> bool:
        c = self.decision_clock()
        if not c or c.get("paused_at") is None:
            return False
        c["paused"] = round(float(c.get("paused") or 0.0) + max(0.0, float(now) - c["paused_at"]), 3)
        c["paused_at"] = None
        self.log.append("DECISION_CLOCK", "trainee", self.turn, "PLANNING", event="resume", paused_s=c["paused"])
        return True

    def decision_used(self, now: float, turn: int | None = None) -> float | None:
        """Seconds of the decision window used so far (or at the decision), not counting time paused."""
        c = self.decision_clock(turn)
        if not c:
            return None
        end = c["decided"] if c.get("decided") is not None else (c["paused_at"] if c.get("paused_at") is not None
                                                                   else float(now))
        return max(0.0, end - c["start"] - float(c.get("paused") or 0.0))

    def _stop_decision_clock(self, now: float | None):
        c = self.decision_clock()
        if not c or c.get("decided") is not None:
            return
        now = float(now if now is not None else time.time())
        if c.get("paused_at") is not None:              # approved while paused: the pause ends now
            self.resume_decision_clock(now)
        c["decided"] = now
        c["elapsed"] = round(max(0.0, now - c["start"] - float(c.get("paused") or 0.0)), 1)
        c["over"] = c["elapsed"] > c["limit"]
        self.log.append("DECISION_CLOCK", "engine", self.turn, "APPROVAL", event="stop", elapsed_s=c["elapsed"],
                        limit_s=c["limit"], over=c["over"])

    def coverage_check(self, actor: str = "trainee") -> list[dict]:
        self._need("COVERAGE", "PLANNING")
        rows = self.coverage_rows()
        self.log.append("COVERAGE_CHECK", actor, self.turn, "COVERAGE", coverage=rows,
                        derived_from="engine catalog+state")
        self.s["phase"] = "PLANNING"
        return rows

    def coverage_rows(self) -> list[dict]:
        """Pure (read-only) coverage computation; also exposed to the Blue agent as a tool."""
        rows = []
        for p in self.open_pirs():
            opts = [o for o in self.options_for(p["id"]) if o["window_turn"] == self.turn]
            good = [o for o in opts if o["status"] == "feasible"]
            degraded = [o for o in opts if o["status"] == "feasible_degraded"]
            if good:
                status, why = "covered", None
            elif degraded:
                status, why = "partial", degraded[0]["binding_constraint"]
            else:
                status = "gap"
                why = opts[0]["binding_constraint"] if opts else "NO_ACCESS"
                if not opts:
                    later = [o for o in self.options_for(p["id"]) if o["status"] == "later"]
                    why = "TIMING (next window in a later turn)" if later else "NO_ACCESS (no catalog entry)"
            rows.append({"pir": p["id"], "deadline": p["deadline"], "status": status,
                         "binding_constraint": why,
                         "feasible_options": [o["option_id"] for o in good + degraded]})
        return rows

    def option_index(self) -> dict:
        idx = {}
        for p in self.open_pirs():
            for o in self.options_for(p["id"]):
                idx[(o["option_id"], p["id"])] = o
        return idx

    # ----------------------------------------------------- 3. planning
    def validate_plan(self, items: list[dict], idx: dict | None = None) -> tuple[list[dict], list[dict]]:
        """Split proposed items into (valid, rejected-with-reason).

        `idx` is `option_index()` when the caller already has it: a caller that checks many candidate plans in a
        row against the same state (the map, which asks once per option) builds it once and passes it in.

        There is no cap on the number of taskings: every ready asset may be tasked. Each aircraft and each
        national satellite takes one tasking a turn; a commercial pass takes as many orders as its capacity.
        """
        idx, valid, rejected = (self.option_index() if idx is None else idx), [], []
        load: dict[str, int] = {}
        seen = set()
        slots, nat_left = self.legacy_slots(), self.s.get("national_remaining")
        for it in items:
            key = (it.get("option_id"), it.get("pir"))
            o = idx.get(key)
            if o is None:
                rejected.append({**it, "reason": "not a catalog option for that open PIR (unverifiable)"})
                continue
            if key in seen:
                rejected.append({**it, "reason": "listed twice"})
                continue
            if o["window_turn"] != self.turn:
                rejected.append({**it, "reason": f"window is in turn {o['window_turn']}, not this turn"})
                continue
            if o["status"] == "infeasible":
                rejected.append({**it, "reason": f"infeasible: {o['binding_constraint']} - {o['tradeoff']}"})
                continue
            a = self.assets[o["asset"]]
            if slots is not None and len(valid) >= slots:
                rejected.append({**it, "reason": f"CAPACITY: only {slots} tasking slots this turn"})
                continue
            if slots is not None and o.get("national") and nat_left is not None:
                if nat_left <= 0:
                    rejected.append({**it, "reason": "CAPACITY: no national allocations left this exercise"})
                    continue
                nat_left -= 1
            if o["kind"] == "sat":
                cap = self.windows[o["option_id"]]["capacity"]
                if load.get(o["option_id"], 0) >= cap:
                    rejected.append({**it, "reason": f"CAPACITY: {o['option_id']} capacity {cap} exhausted"})
                    continue
                if a.get("national") and load.get(a["id"], 0) >= 1 and slots is None:
                    rejected.append({**it, "reason": f"CAPACITY: {a['id']} takes one collection per turn"})
                    continue
                load[o["option_id"]] = load.get(o["option_id"], 0) + 1
            elif load.get(a["id"], 0) >= 1:
                rejected.append({**it, "reason": "CAPACITY: one archive order per turn" if o["kind"] == "archive"
                                 else f"CAPACITY: {a['id']} is already tasked this turn"})
                continue
            load[a["id"]] = load.get(a["id"], 0) + 1
            seen.add(key)
            valid.append({"option_id": o["option_id"], "pir": o["pir"]})
        return valid, rejected

    def ready_next_turn(self, items: list[dict]) -> list[str]:
        """Military assets that would be ready next turn if this plan were flown (commercial sources are always there)."""
        idx = self.option_index()
        used = {idx[(i["option_id"], i["pir"])]["asset"] for i in items if (i.get("option_id"), i.get("pir")) in idx}
        out = []
        for a in self.asset_status():
            if a["commercial"] or a["state"] == "lost":
                continue
            asset = self.assets[a["id"]]
            if a["id"] in used:
                if self.cooldown_of(asset) == 0:
                    out.append(a["id"])
            elif (a["ready_turn"] or 0) <= self.turn + 1:
                out.append(a["id"])
        return out

    def plan_concerns(self, items: list[dict]) -> list[dict]:
        """Deterministic weaknesses in a candidate plan. Blue words these as questions; it cannot invent others."""
        idx = self.option_index()
        chosen = [idx[(i["option_id"], i["pir"])] for i in items if (i.get("option_id"), i.get("pir")) in idx]
        out, t = [], self.turn
        last = self.scn["meta"]["max_turn"]
        repair = int(self.scn["meta"].get("repair_turns", 3))

        def add(code, pir, fact):
            out.append({"code": code, "pir": pir, "fact": fact})
        by_pir: dict[str, list[dict]] = {}
        for o in chosen:
            by_pir.setdefault(o["pir"], []).append(o)
        for p in self.open_pirs():
            feas = [o for o in self.options_for(p["id"]) if o["window_turn"] == t and o["status"] != "infeasible"]
            mine = by_pir.get(p["id"], [])
            if not mine and feas and p["deadline"] == t and not self.blue_evidence(p["id"]):
                add("UNCOVERED_DUE", p["id"], f"{p['id']} is due this turn, nothing is tasked against it and no "
                                              "evidence has been delivered for it")
            if mine and not any(o["can_identify"] for o in mine) and any(o["can_identify"] for o in feas) \
                    and not any(e.get("identifies") for e in self.blue_evidence(p["id"])):
                add("CANNOT_IDENTIFY", p["id"], f"nothing tasked against {p['id']} can tell you what is there: "
                                                "surface-search radar, coarse imagery and radar imagery below the level the requirement asks for show that something is present, not what it is")
            for o in mine:
                if o["sensor"] == "EO" and o["cloud_risk"] >= 0.3 and p["deadline"] == t \
                        and not any(x["sensor"] != "EO" for x in mine):
                    add("WEATHER_UNHEDGED", p["id"], f"{o['label']} has a {int(round(o['cloud_risk']*100))}% cloud "
                                                    f"risk, {p['id']} is due this turn and there is no radar backup")
                if o.get("engagement_risk") and any(x["kind"] == "sat" and x["status"] == "feasible"
                                                    and x["expected_delivery_turn"] <= p["deadline"] for x in feas):
                    add("ENGAGEMENT_RISK", p["id"], f"{o['label']} flies within reach of OPFOR air defences "
                                                   f"({int(round(o['engagement_risk']*100))}% engagement risk, and it "
                                                   "will be detected) although a satellite pass is available")
                if o["binding_constraint"] == "RESOLUTION" and not any(
                        res_rank(x["res"]) >= res_rank(p["min_res"]) for x in mine):
                    add("BELOW_MIN_RES", p["id"], f"{o['label']} is below the resolution {p['id']} asks for "
                                                 f"({p['min_res'].replace('_', ' ')})")
                if o["binding_constraint"] == "STALE" and not any(x["binding_constraint"] != "STALE" for x in mine):
                    add("STALE_ON_ARRIVAL", p["id"], f"{o['label']} reaches you in turn {o['expected_delivery_turn']}, "
                                                    f"already older than the {int(p.get('stale_after', 1))} turn(s) "
                                                    f"evidence for {p['id']} stays current")
        assets: dict[str, list[str]] = {}
        for o in chosen:
            if o["kind"] == "sat":
                assets.setdefault(o["asset"], []).append(o["pir"])
        for a, pirs in assets.items():
            if len(pirs) > 1:
                add("SINGLE_POINT", None, f"{len(pirs)} taskings ({', '.join(pirs)}) ride on one satellite, {a}; "
                                          "a single interruption or downlink problem affects all of them")
        for o in chosen:
            if o["kind"] == "air" and o.get("engagement_risk", 0) >= 0.2 and t < last:
                add("AIRFRAME_AT_RISK", o["pir"], f"{o['label']} carries a {int(round(o['engagement_risk']*100))}% "
                                                  "chance of being hit, and an aircraft that is hit is destroyed or "
                                                  f"in repair for {repair} turns")
        mil = [o for o in chosen if o["kind"] != "archive" and not o["commercial"]]
        ready_now = [a for a in self.asset_status() if a["state"] == "ready" and not a["commercial"]]
        if self.legacy_slots() is not None:
            idle = [p["id"] for p in self.open_pirs() if p["id"] not in by_pir and p["id"] not in self.s["products"]
                    and any(o["window_turn"] == t and o["status"] != "infeasible" for o in self.options_for(p["id"]))]
            if len(chosen) < self.legacy_slots() and idle:
                add("UNUSED_SLOT", None, f"{self.legacy_slots() - len(chosen)} tasking slot(s) unused while "
                                         f"{', '.join(idle)} have feasible options this turn")
            out[:] = [c for c in out if c["code"] != "CANNOT_IDENTIFY"]
            for inv in self.priority_inversions(items):
                add("PRIORITY_INVERSION", inv["left"], inv["fact"])
            return out
        if t < last and len(mil) >= 2 and not self.ready_next_turn(items):
            add("OVERCOMMITTED", None, f"this plan uses {len({o['asset'] for o in mil})} of your {len(ready_now)} ready "
                                       "aircraft and national satellites, and every one of them then stands down: "
                                       f"nothing military would be ready in turn {t + 1}")
        untasked = [p["id"] for p in self.open_pirs() if p["id"] not in by_pir and p["deadline"] == t + 1
                    and p["id"] not in self.s["products"] and not self.blue_evidence(p["id"])
                    and not self.pending_evidence(p["id"]) and any(
            o["window_turn"] == t and o["status"] == "feasible" for o in self.options_for(p["id"]))]
        if untasked:
            add("LEFT_UNCOVERED", None, f"{', '.join(untasked)} is due next turn with nothing tasked or collected, "
                                        "although adequate options are open this turn")
        for inv in self.priority_inversions(items):
            add("PRIORITY_INVERSION", inv["left"], inv["fact"])
        return out

    def priority_inversions(self, items: list[dict]) -> list[dict]:
        """Taskings spent on a lower-priority PIR while a higher-priority one, due no later, is left with nothing.

        'Left with nothing' means: not tasked in this plan, no evidence delivered or pending, and a feasible
        option exists this turn.  Used to challenge the trainee and to bounce Blue's own alternative plan.
        """
        idx, t = self.option_index(), self.turn
        tasked = {i.get("pir") for i in items if (i.get("option_id"), i.get("pir")) in idx}
        bare = [p for p in self.open_pirs() if p["id"] not in tasked and p["id"] not in self.s["products"]
                and not self.blue_evidence(p["id"]) and not self.pending_evidence(p["id"])
                and any(o["window_turn"] == t and o["status"] != "infeasible" for o in self.options_for(p["id"]))]
        out = []
        for pid in sorted(tasked):
            lo = self.pir(pid)
            for hi in bare:
                if hi.get("priority", 9) < lo.get("priority", 9) and hi["deadline"] <= lo["deadline"]:
                    out.append({"tasked": pid, "left": hi["id"], "fact": (
                        f"{pid} (priority {lo.get('priority')}) is tasked while {hi['id']} (priority "
                        f"{hi.get('priority')}, due turn {hi['deadline']}) has nothing tasked and nothing collected")})
        return out

    def record_plan_critique(self, items: list[dict], rationale: str, critique: dict, mode: str):
        """Log the trainee's own plan and Blue's challenge to it (before anything is tasked).

        A plan may be revised and challenged again as often as the trainee likes before tasking; every round
        is logged. The first round's plan is kept as the trainee's unaided plan for the assessment."""
        self._need("PLANNING")
        valid, rejected = self.validate_plan(items)
        prev = self.s.get("plan_critique") or (self.s.get("plan_rounds") or {}).get(str(self.turn))
        first = prev.get("first_items", valid) if prev else valid
        rounds = int((prev or {}).get("round", 0)) + 1
        self.s["plan_critique"] = {"plan_hash": _h(valid), "items": valid, "concerns": critique.get("concerns", []),
                                   "mode": mode, "round": rounds, "first_items": first, "first_hash": _h(first)}
        self.log.append("PLAN_CHALLENGE", "blue_agent", self.turn, "PLANNING", trainee_items=valid,
                        trainee_rationale=rationale, rejected=rejected, concerns=critique.get("concerns", []),
                        note=critique.get("note", ""), mode=mode, plan_hash=_h(valid), round=rounds)
        return self.s["plan_critique"]

    def reopen_plan(self, actor: str, reason: str = "") -> dict:
        """Collection gate: send the plan back for revision. Blue's challenge and alternative are cleared;
        the next commit is challenged afresh. Nothing is tasked."""
        self._need("PLANNING")
        if not actor.startswith("trainee"):
            raise GateError("Only the trainee can reopen the plan.")
        crit = self.s.get("plan_critique")
        if crit is None:
            raise GateError("There is no committed plan to revise.")
        crit = dict(crit, reopened=True)
        self.s["plan_critique"], self.s["draft_plan"] = None, None
        self.s.setdefault("plan_rounds", {})[str(self.turn)] = {"round": crit.get("round", 1),
                                                               "first_items": crit.get("first_items", crit["items"]),
                                                               "first_hash": crit.get("first_hash", crit["plan_hash"])}
        self.log.append("PLAN_REOPENED", actor, self.turn, "PLANNING", reason=reason, round=crit.get("round", 1),
                        plan_hash=crit["plan_hash"])
        return crit

    def propose_plan(self, source: str, items: list[dict], advice: str = "") -> dict:
        self._need("PLANNING")
        valid, rejected = self.validate_plan(items)
        draft = {"source": source, "items": valid, "rejected": rejected, "advice": advice,
                 "hash": _h(valid)}
        self.s["draft_plan"] = draft
        self.log.append("PLAN_PROPOSED", source, self.turn, "PLANNING", items=valid,
                        rejected=rejected, advice=advice, plan_hash=draft["hash"])
        return draft

    # ---------------------------------------------------- 4. approval gate
    def approve_plan(self, actor: str, decision: str, rationale: str,
                     items: list[dict] | None = None, now: float | None = None) -> dict:
        """Collection gate. Only a human trainee can approve; rationale required."""
        self._need("PLANNING")
        if not actor.startswith("trainee"):
            raise GateError("Collection gate: only the human trainee can approve tasking.")
        decision = {"own": "modify", "adopt_blue": "approve"}.get(decision, decision)
        if decision not in ("approve", "modify", "reject"):
            raise GateError("decision must be approve | modify | reject")
        if not rationale or len(rationale.strip()) < 8:
            raise GateError("Collection gate: a recorded rationale (>= 8 chars) is required.")
        refuse_operational_input(rationale, "rationale")
        draft = self.s["draft_plan"] or {"items": [], "hash": _h([]), "source": "none"}
        if decision == "approve":
            final = draft["items"]
        elif decision == "modify":
            if items is None:
                raise GateError("modify requires the edited item list")
            final, rejected = self.validate_plan(items)
            if rejected:
                raise GateError(f"Modified plan has invalid items: {rejected}")
        else:
            final = []
        idx = self.option_index()
        nat = sum(1 for it in final if idx.get((it["option_id"], it["pir"]), {}).get("national"))
        if self.s.get("national_remaining") is not None:
            self.s["national_remaining"] -= nat
        crit = self.s["plan_critique"]
        plan = {"items": final, "decision": decision, "rationale": rationale, "actor": actor,
                "draft_hash": draft["hash"], "hash": _h(final), "draft_source": draft["source"],
                "national_spent": nat, "ready_assets": self.tasked_cap(), "challenged": crit is not None,
                "changed_after_challenge": bool(crit) and crit.get("first_hash", crit["plan_hash"]) != _h(final),
                "challenge_rounds": int((crit or {}).get("round", 0)),
                "blue_draft_seen": self.s["draft_plan"] is not None}
        self.s["approved_plan"] = plan
        if actor == "trainee":                         # the scripted stand-in is not on the clock
            self._stop_decision_clock(now)
        self.log.append("PLAN_APPROVAL", actor, self.turn, "APPROVAL", decision=decision,
                        rationale=rationale, items=final, plan_hash=plan["hash"],
                        draft_hash=draft["hash"], edits=decision == "modify", draft_source=draft["source"],
                        national_spent=nat, challenged=plan["challenged"],
                        changed_after_challenge=plan["changed_after_challenge"], challenge_rounds=plan["challenge_rounds"],
                        blue_draft_seen=plan["blue_draft_seen"])
        for it in final:
            self.log.append("TASKED", "engine", self.turn, "APPROVAL", **it, plan_hash=plan["hash"])
        self.s["phase"] = "RED_MOVE"
        return plan

    # ------------------------------------------------ 5. Red move (firewall)
    def red_snapshot(self) -> dict:
        """Filtered observation feed. Built ONLY from public / Red-observable facts.

        Never reads draft_plan, approved_plan, evidence, products or Blue advice.
        """
        t, entries, n = self.turn, [], 0

        def add(kind, **kw):
            nonlocal n
            n += 1
            entries.append({"obs_id": f"OBS-{t}-{n:02d}", "kind": kind, **kw})

        doctrine = bool(self.scn["meta"].get("red_doctrine"))
        for sid, sec in sorted(self.scn["sectors"].items()):
            if sec["red_a2ad"]:
                add("own_sector", sector=sid, name=sec["name"])
        if doctrine:
            # Red knows where its own forces are doing something it wants hidden, and where the opponent's
            # airfields are (public). Neither says anything about what Blue has asked or tasked.
            mine = {}
            for p in list(self.pirs.values()) + list(self.s.get("drawn_pirs", [])):
                mine[p["sector"]] = min(mine.get(p["sector"], 9), int(p.get("priority", 2)))
            for sid in sorted(mine):                         # how much the activity matters is Red's own judgment of it
                add("own_activity", sector=sid, name=self.scn["sectors"][sid]["name"],
                    sensitivity="high" if mine[sid] == 1 else "routine",
                    note="own force activity that higher command wants concealed")
            based = {self.base_of(a["id"]) for a in self.scn["airborne_assets"]}
            for bid, b in sorted(self.scn.get("bases", {}).items()):
                if bid in based:
                    add("known_airfield", base=bid, name=b["name"])
            for bid, when in sorted(self.s.get("base_recon", {}).items()):
                if when == t:                                # a UAS watched this flight line last turn
                    ready = [a for a in self.scn["airborne_assets"] if self.base_of(a["id"]) == bid and not self.unavailable(a["id"], t)]
                    add("base_recon", base=bid, name=self.scn["bases"][bid]["name"],
                        ready=sorted(a["type"].split(" (")[0] for a in ready),
                        reach=sorted({s for a in ready for s in self.reach(a)}))
        for w in sorted(self.scn["windows"], key=lambda w: w["id"]):
            if w["turn"] == t:
                a = self.assets[w["asset"]]
                extra = {"sensor": a["sensor"], "national": bool(a.get("national"))} if doctrine else {}
                add("public_pass", asset=a["id"], asset_type=a["type"], sector=w["sector"],
                    time=w["time"], note="public orbital geometry; tasking unknown", **extra)
        a2ad = {s for s, v in self.scn["sectors"].items() if v["red_a2ad"]}
        for f in sorted(self.s["flights"], key=lambda f: (f["turn"], f["asset"], f["sector"])):
            if f["turn"] < t and f["sector"] in a2ad:
                add("aircraft_detection", asset_type=self.assets[f["asset"]]["type"],
                    sector=f["sector"], turn_detected=f["turn"])
        add("known_infrastructure", channel="PRIMARY")
        seen = sorted({c["channel"] for c in self.s["comms_used"] if c["turn"] < t})
        for ch in seen:
            add("comms_observed", channel=ch)
        for h in self.s["red_history"]:
            add("own_history", action=h["type"], target=h["target"], turn_used=h["turn"])
        snap = {"turn": t, "budget": self.scn["meta"]["red_budget_per_turn"],
                "menu": {**RED_MENU, **RED_MENU_DOCTRINE} if doctrine else RED_MENU, "observations": entries}
        if doctrine:
            snap["doctrine"], snap["max_turn"] = True, self.scn["meta"]["max_turn"]
        snap["snapshot_hash"] = _h(snap)
        return snap

    def validate_red_action(self, act: dict, snap: dict) -> str | None:
        return validate_red_action(act, snap)

    def red_move(self, actions: list[dict], source: str = "red_agent") -> dict:
        self._need("RED_MOVE")
        snap = self.red_snapshot()
        self.log.append("RED_SNAPSHOT", "engine", self.turn, "RED_MOVE", snapshot=snap,
                        snapshot_hash=snap["snapshot_hash"])
        accepted, blocked = [], []
        for act in actions:
            if len(accepted) >= snap["budget"]:
                blocked.append({**act, "reason": "over Red budget"})
                continue
            why = self.validate_red_action(act, snap)
            if why:
                blocked.append({**act, "reason": why})
            else:
                acc = {"type": act["type"], "target": act["target"],
                       "provenance": act["provenance"], "rationale": act.get("rationale", ""),
                       "turn": self.turn}
                if act.get("principle"):
                    acc["principle"] = str(act["principle"])[:40]
                accepted.append(acc)
        for b in blocked:
            self.log.append("RED_FIREWALL_BLOCK", "engine", self.turn, "RED_MOVE", action=b,
                            snapshot_hash=snap["snapshot_hash"])
        self.s["red_actions"] = accepted
        self.log.append("RED_ACTIONS", source, self.turn, "RED_MOVE", accepted=accepted,
                        blocked=len(blocked), snapshot_hash=snap["snapshot_hash"])
        self.s["phase"] = "ADJUDICATION"
        return {"snapshot": snap, "accepted": accepted, "blocked": blocked}

    # ------------------------------------------- instructor override / pause
    def instructor_pause(self, reason: str):
        self.s["paused"], self.s["pause_reason"] = True, reason
        self.log.append("INSTRUCTOR_PAUSE", "instructor", self.turn, self.phase, reason=reason)

    def instructor_resume(self, reason: str = "resume"):
        self.s["paused"], self.s["pause_reason"] = False, None
        self.log.append("INSTRUCTOR_RESUME", "instructor", self.turn, self.phase, reason=reason)

    def instructor_override_red(self, index: int, replacement: dict | None, reason: str):
        if self.phase != "ADJUDICATION":
            raise GateError("Red actions can be overridden after the Red move, before adjudication.")
        if not reason:
            raise GateError("override requires a reason")
        old = self.s["red_actions"][index]
        if replacement is None:
            self.s["red_actions"].pop(index)
        else:
            snap = self.red_snapshot()
            why = self.validate_red_action(replacement, snap)
            if why:
                raise GateError(f"Replacement Red action invalid: {why}")
            self.s["red_actions"][index] = {**replacement, "turn": self.turn, "rationale": "instructor override"}
        self.log.append("INSTRUCTOR_OVERRIDE", "instructor", self.turn, self.phase, target="red_action",
                        old=old, new=replacement, reason=reason)

    def instructor_override_collection(self, task_index: int, success: bool, reason: str):
        """Overrule an adjudicated collection result (contested ruling)."""
        if self.phase != "PRODUCT":
            raise GateError("Collection results can be overridden after adjudication.")
        if not reason:
            raise GateError("override requires a reason")
        c = self.s["collections"][task_index]
        old = copy.deepcopy(c)
        self.s["evidence"] = [e for e in self.s["evidence"] if e.get("task") != c["task_id"]]
        if success:
            c.update(result="SUCCESS", cause="INSTRUCTOR_OVERRIDE")
            self._make_evidence(c, deceived=False)
        else:
            c.update(result="FAILED", cause="INSTRUCTOR_OVERRIDE")
        self.log.append("INSTRUCTOR_OVERRIDE", "instructor", self.turn, self.phase, target="collection",
                        old=old, new=c, reason=reason)
        if self.s["paused"]:
            self.instructor_resume("contest resolved")

    def contest(self, actor: str, task_index: int, claim: str):
        """Trainee contests a ruling: play pauses and escalates to the instructor."""
        self.s["contests"].append({"turn": self.turn, "task_index": task_index, "claim": claim})
        self.log.append("CONTEST", actor, self.turn, self.phase, task_index=task_index, claim=claim)
        self.instructor_pause(f"contested ruling on task {task_index}: {claim}")

    # ------------------------------------------------------ 6. adjudication
    def adjudicate(self) -> list[dict]:
        self._need("ADJUDICATION")
        t = self.turn
        for a in self.s["red_actions"]:
            typ, tgt = a["type"], a["target"]
            if typ == "AIRBORNE_DENIAL":
                self.s["airborne_denied"][tgt] = max(self.s["airborne_denied"].get(tgt, -1), t + 1)
            elif typ == "COMMS_DISRUPTION":
                self.s["comms_down"][tgt] = max(self.s["comms_down"].get(tgt, -1), t + 1)
                self._comms_outage(tgt, t + 1, "red")
            elif typ == "SAT_INTERRUPTION":
                self.s["sat_interrupted"][tgt] = t
                if self.s["standdown_why"].get(tgt) != "checkout" or self.s["standdown"].get(tgt, -1) < t:
                    # the operator keeps it offline afterwards; hitting a satellite that is already offline adds nothing
                    self.s["standdown"][tgt] = t + int(self.scn["meta"].get("sat_disable_turns", 2)) - 1
                    self.s["standdown_why"][tgt] = "checkout"
            elif typ == "DOWNLINK_DEGRADATION":
                self.s["downlink_degraded"][tgt] = t
            elif typ == "DECEPTION":
                self.s["deception"][tgt] = t
            elif typ in RED_ORDER_EVENT:                    # an order given now, in force next turn
                if t + 1 <= self.last_turn():
                    self.s.setdefault("red_orders", []).append({"type": typ, "target": tgt, "turn": t + 1})
                    if typ == "UAS_RECON":
                        self.s.setdefault("base_recon", {})[tgt] = t + 1
            self.s["red_history"].append({"type": typ, "target": tgt, "turn": t})
        items = self.s["approved_plan"]["items"]
        # archive orders first (v12): an archive image bought this turn is the baseline for this turn's other looks
        order = sorted(range(len(items)), key=lambda i: (not items[i]["option_id"].startswith("ARCHIVE@"), i)) \
            if self.scn["meta"].get("archive_baseline") else list(range(len(items)))
        done = {i: self._adjudicate_task(i, items[i]) for i in order}
        results = [done[i] for i in range(len(items))]
        self.s["collections"] = results
        self._remember_turn()
        self.log.append("ADJUDICATION", "engine", t, "ADJUDICATION", results=results,
                        state_hash=self.state_hash(), comms_down=self.s["comms_down"],
                        comms_outages=[x for x in self.s["comms_events"] if x["until"] >= t])
        self.s["phase"] = "PRODUCT"
        return results

    def _remember_turn(self):
        """Keep what the map replay and the outbrief need for this turn."""
        t = self.turn
        self.s["history"][str(t)] = copy.deepcopy({
            "collections": self.s["collections"], "red_actions": self.s["red_actions"],
            "denied": [s for s, u in self.s["airborne_denied"].items() if u >= t],
            "comms": [x for x in self.s["comms_events"] if x["from_turn"] <= t <= x["until"]],
            "bases": {a["id"]: self.base_of(a["id"]) for a in self.scn["airborne_assets"]},
            "relocations": [r for r in self.s["relocations"] if r["turn"] == t],
            "standdown": {k: {"until": v, "why": self.s["standdown_why"].get(k)} for k, v in self.s["standdown"].items()
                          if v >= t},
            "sat_effects": [{"asset": a["target"], "type": a["type"],
                             **self._story_pick(a["type"], a["target"], self.assets[a["target"]]["sensor"])}
                            for a in self.s["red_actions"] if a["type"] in ("SAT_INTERRUPTION", "DOWNLINK_DEGRADATION")],
            "pirs": [{"id": p["id"], "sector": p["sector"], "deadline": p["deadline"]} for p in self.all_pirs()]})

    def _adjudicate_task(self, i: int, it: dict) -> dict:
        t, p = self.turn, self.pir(it["pir"])
        oid = it["option_id"]
        pc = lambda x: f"{int(round(x * 100))}%"
        if oid in self.windows:
            w = self.windows[oid]
            a = self.assets[w["asset"]]
            res, sector = w["res"], w["sector"]
        else:
            close = oid.endswith(CLOSE)
            a = self.flight_profile(self.assets[oid.split("@")[0]], close)
            sector = p["sector"]
            res = a.get("defended_res", a["res"]) if self.scn["sectors"][sector]["red_a2ad"] else a["res"]
        c = {"task_id": f"T{t}-{i+1}", "option_id": oid, "pir": p["id"], "asset": a["id"],
             "sensor": a["sensor"], "sector": sector, "res": res, "turn": t, "kind": a["kind"]}
        if a["kind"] == "archive":
            cloud = self._cloud(t - 1, sector)
            roll = self._roll(f"cloud:{oid}")
            c["weather_roll"] = round(roll, 4)
            c["collected_turn"] = t - int(a.get("age_turns", 1))
            if roll < cloud:
                c.update(result="FAILED", cause="WEATHER",
                         detail=f"the most recent archive image of sector {sector} is cloud-obscured "
                                f"(probability {pc(cloud)}, roll {roll:.2f})")
                return c
            c.update(result="SUCCESS", cause=None, delivered_turn=t,
                     detail=f"commercial archive image delivered; it was collected in turn {c['collected_turn']}")
            self._make_evidence(c, False)
            return c
        if a["kind"] == "air":
            c["base"] = self.base_of(a["id"])
            if self.s["airborne_denied"].get(sector, -1) >= t:
                self._stand_down(a["id"], t + self.cooldown_of(a), "turnaround")
                c.update(result="FAILED", cause="DENIAL", fx="denied",
                         detail=f"{a['type']} orbit over sector {sector} denied by OPFOR A2/AD. "
                                + self._story("AIRBORNE_DENIAL", sector))
                return c
            self.s["flights"].append({"asset": a["id"], "sector": sector, "turn": t})
            self._stand_down(a["id"], t + self.cooldown_of(a), "turnaround")
            risk = self.air_risk(a, sector)
            if risk:
                roll = self._roll(f"engage:{oid}")
                c["engagement_roll"] = round(roll, 4)
                if roll < risk:
                    legacy = self.legacy_slots() is not None           # earlier rules: a hit aircraft is always lost
                    kill = legacy or self._roll(f"kill:{oid}") < float(a.get("kill_share", 0.6))
                    if a.get("crewed"):
                        c.update(result="FAILED", cause="INTERCEPTED", fx="denied", detail=(
                            f"{a['type']} intercepted off sector {sector} and aborted before collection "
                            f"(risk {pc(risk)}, roll {roll:.2f}); crew and aircraft recovered safely."))
                    elif kill:
                        self.s["airframe_lost"][a["id"]] = t
                        c.update(result="FAILED", cause="ENGAGED", lost=True, fx="shot_down", detail=(
                            f"{a['type']} shot down by OPFOR air defences over sector {sector} "
                            f"(risk {pc(risk)}, roll {roll:.2f}); airframe lost for the rest of the exercise. "
                            + self._story("ENGAGED", oid)))
                    else:
                        rep_t = int(self.scn["meta"].get("repair_turns", 3))
                        self._stand_down(a["id"], t + rep_t, "repair")
                        c.update(result="FAILED", cause="DAMAGED", damaged=True, fx="damaged", detail=(
                            f"{a['type']} damaged by OPFOR air defences over sector {sector} "
                            f"(risk {pc(risk)}, roll {roll:.2f}); mission-killed but able to self-recover; it returned to base and is in repair until "
                            f"turn {t + rep_t + 1}. " + self._story("DAMAGED", oid)))
                    return c
            defended = self.scn["sectors"][sector]["red_a2ad"]
            if close:                                     # the camera look below the cloud can be clouded out
                cloud = self._cloud_air(t, sector)
                roll = self._roll(f"cloud:{oid}")
                c["weather_roll"] = round(roll, 4)
                if roll < cloud:
                    c.update(result="FAILED", cause="WEATHER", fx="clouded",
                             detail=f"{a['type']} descended for a close-in EO look but low cloud obscured the target "
                                    f"(cloud risk {int(cloud*100)}%, roll {roll:.2f})")
                    return c
                c.update(result="SUCCESS", cause=None, delivered_turn=t, close_look=True,
                         detail=f"{a['type']} descended below the cloud deck for a close-in look: EO imagery collected")
                deceived = self.s["deception"].get(sector) == t
                if deceived:
                    c["fx"] = "camouflage"
                self._make_evidence(c, deceived)
                return c
            if defended and a.get("defended_res") and a["sensor"] == "EO":     # earlier rules: oblique look, cloud matters
                cloud = self._cloud(t, sector)
                roll = self._roll(f"cloud:{oid}")
                c["weather_roll"] = round(roll, 4)
                if roll < cloud:
                    c.update(result="FAILED", cause="WEATHER", fx="clouded",
                             detail=f"stand-off EO look cloud-obscured: no cloud-free line of sight "
                                    f"(cloud risk {int(cloud*100)}%, roll {roll:.2f})")
                    return c
            if a["sensor"] == "EO" and self.computed("weather"):          # an orbit under solid cloud sees nothing all period
                cloud = self._cloud_air(t, sector)
                roll = self._roll(f"cloud:{oid}")
                c["weather_roll"] = round(roll, 4)
                if roll < cloud:
                    c.update(result="FAILED", cause="WEATHER", fx="clouded",
                             detail=f"{a['type']} held its orbit but had no cloud-free line of sight to sector {sector} "
                                    f"at any point in the period (cloud risk {int(cloud * 100)}%, roll {roll:.2f})")
                    return c
            c.update(result="SUCCESS", cause=None, delivered_turn=t, oblique=bool(defended and a.get("defended_res")),
                     detail="airborne collection completed" + (" from stand-off range" if a.get("standoff")
                                                               and defended else ""))
        else:
            if a.get("national") and self.cooldown_of(a):
                self._stand_down(a["id"], t + self.cooldown_of(a), "retask")
            if self.s["sat_interrupted"].get(a["id"]) == t:
                st = self._story_pick("SAT_INTERRUPTION", a["id"], a["sensor"])
                c.update(result="FAILED", cause="SAT_INTERRUPTION", fx=st["fx"] or "jam",
                         detail=f"{a['type']} collection interrupted; the satellite is offline until turn "
                                f"{self.s['standdown'].get(a['id'], t) + 1}. " + st["text"])
                return c
            if a.get("bump_risk"):
                roll = self._roll(f"bump:{oid}")
                c["bump_roll"] = round(roll, 4)
                if roll < float(a["bump_risk"]):
                    c.update(result="FAILED", cause="VENDOR_BUMPED", fx="bumped",
                             detail=f"{a['type']} order not collected (probability {pc(a['bump_risk'])}, roll {roll:.2f}). "
                                    + self._story("VENDOR_BUMPED", oid))
                    return c
            asat = self.asat_threat(a["sensor"], sector, w)
            if asat:
                roll = self._roll(f"asat:{oid}")
                c["asat_roll"] = round(roll, 4)
                if roll < float(asat["risk"]):
                    eo = a["sensor"] == "EO"
                    c.update(result="FAILED", cause="ASAT", fx="dazzle" if eo else "jam", asat=asat["id"],
                             detail=(f"{a['type']} {'EO sensor dazzled by the ground-based laser' if eo else 'SAR jammed by the ground-based jammer'}"
                                     f" at {asat['name'].split(', ')[-1]} "
                                     f"(probability {pc(asat['risk'])}, roll {roll:.2f}); no usable image"))
                    return c
            if a["sensor"] == "EO":
                cloud = self._cloud(t, sector, w)
                roll = self._roll(f"cloud:{oid}")
                c["weather_roll"] = round(roll, 4)
                if roll < cloud:
                    c.update(result="FAILED", cause="WEATHER", fx="clouded",
                             detail=f"EO pass cloud-obscured: no cloud-free line of sight at time over target "
                                    f"(cloud risk {int(cloud*100)}%, roll {roll:.2f})")
                    return c
            degraded = self.s["downlink_degraded"].get(a["id"]) == t
            lat_t = self.latency_of(a, t)
            delay = lat_t + (1 if degraded else 0)
            why = ([("commercial ordering and processing" if not a.get("national") else "exploitation backlog")
                    + f", {lat_t} turn(s)"] if lat_t else []) \
                + (["downlink degraded"] if degraded else [])
            c.update(result="SUCCESS", cause="DOWNLINK" if degraded else None, delivered_turn=t + delay,
                     fx="downlink_jam" if degraded else None,
                     detail="collected" + (f"; delivery delayed to turn {t+delay} (" + " and ".join(why) + ")" if delay else "")
                            + (". " + self._story("DOWNLINK_DEGRADATION", a["id"]) if degraded else ""))
        deceived = a["sensor"] == "EO" and self.s["deception"].get(sector) == t
        if deceived:
            c["fx"] = c.get("fx") or "camouflage"
        self._make_evidence(c, deceived)
        return c

    def _archive_baseline(self, c: dict, key: str) -> dict | None:
        """v12: an archive image of the same requirement, collected earlier, is a baseline for change detection.
        Radar, or optical too coarse to identify, collected after it counts one confidence step more."""
        if not self.scn["meta"].get("archive_baseline") or c.get("kind") == "archive" or key not in ("SAR", "RADAR", "COARSE"):
            return None
        mine = (c.get("collected_turn") or c["turn"])
        cands = [e for e in self.s["evidence"] if e["pir"] == c["pir"] and e["asset"] == "ARCHIVE"
                 and e["collected_turn"] < mine and not e.get("_deceived")]
        return max(cands, key=lambda e: e["collected_turn"]) if cands else None

    def _make_evidence(self, c: dict, deceived: bool):
        p = self.pirs[c["pir"]]
        cards = self.cards(p["id"])
        sharp = self.can_identify(c["sensor"], c["res"], self.id_need(p))
        if deceived and (c["sensor"] + "_deceived") in cards:
            key = c["sensor"] + "_deceived"
        elif c["sensor"] == "EO" and not sharp and "COARSE" in cards:
            key = "COARSE"
        elif c["sensor"] in ("SAR", "RADAR") and "SAR_ID" in cards \
                and self.sar_identifies(self.assets[c["asset"]], p, c.get("res")):
            key = "SAR_ID"
        else:
            key = c["sensor"]
        card = cards.get(key)
        if card is None:
            c["evidence"] = None
            return
        conf, lim = card["confidence"], []
        if res_rank(c["res"]) < res_rank(p.get("detect_res", "low")):
            conf = CONF_ORDER[min(conf_rank(conf), conf_rank("low"))]
            lim.append(f"{self.res_word(c['res'])} is too coarse to be sure anything is there "
                       f"(seeing it needs {self.res_word(p['detect_res'])})")
        elif res_rank(c["res"]) < res_rank(p["min_res"]):
            conf = CONF_ORDER[min(conf_rank(conf), conf_rank("low"))]
            lim.append(f"{c['res']} resolution below PIR minimum {p['min_res']}")
        if key == "SAR_ID":
            lim.append("imaging radar: identified by size, outline and layout; class, markings and fit not "
                       "determinable, and not of targeting quality")
        elif c["sensor"] == "SAR":
            lim.append("SAR: identification only; this requirement needs classification or targeting detail "
                       "that radar imagery cannot give")
        if c["sensor"] == "RADAR" and key != "SAR_ID":
            lim.append("airborne radar: contacts only, no identification")
        if key == "COARSE":
            lim.append(f"{self.res_word(c['res'])} optical: objects are not identifiable for this requirement "
                       f"(it needs {self.res_word(self.id_need(p))})")
        if c.get("close_look"):
            lim.append("close camera look from a patrol drone: high quality, enough to identify and classify ships, "
                       "not to target")
        base = self._archive_baseline(c, key)
        if base:
            conf = CONF_ORDER[max(conf_rank(conf), min(conf_rank(conf) + 1, conf_rank("medium")))]
            lim.append(f"compared with the archive baseline {base['id']} (collected turn {base['collected_turn']}): "
                       "what has changed is clearer, so the source counts one step more (at most medium)")
        if c.get("oblique"):
            conf = CONF_ORDER[min(conf_rank(conf), conf_rank("medium"))]
            lim.append("oblique look from stand-off range: detail is limited")
        if c.get("kind") == "archive":
            cap = self.assets["ARCHIVE"].get("conf_cap", "low")
            conf = CONF_ORDER[min(conf_rank(conf), conf_rank(cap))]
            lim.append(f"commercial archive image collected in turn {c['collected_turn']}, not tasked for this requirement")
        # Undeceived sharp optical imagery identifies what is there. Other sources show presence or absence,
        # unless the card itself says this sensor is enough to settle the question (e.g. radar shows nothing sailed).
        ident = (sharp and key == "EO") or key == "SAR_ID" and bool(card.get("reading")) \
            or (key not in ("EO", "SAR_ID") and not key.endswith("_deceived") and bool(card.get("reading")))
        if ident:
            reading = card.get("reading") or ("CONFIRMS" if card["indicates"] else "ABSENT")
        else:
            reading = "CONSISTENT" if card["indicates"] else "ABSENT"
        eid = f"E-{c['task_id']}"
        tw = self.s["twists"].get(p["id"])
        ev = {"id": eid, "pir": p["id"], "task": c["task_id"], "sensor": c["sensor"],
              "asset": c["asset"], "collected_turn": c.get("collected_turn", c["turn"]),
              "delivered_turn": c.get("delivered_turn", c["turn"]), "confidence": conf,
              "indicates": card["indicates"], "finding": card["finding"], "limitations": lim,
              "reading": reading, "identifies": bool(ident),
              "label": (tw or {}).get("label", "") if ident and reading in ("NEGATIVE", "OTHER_THREAT") else "",
              "_deceived": deceived}
        self.s["evidence"].append(ev)
        c["evidence"] = eid
        c["identifies"] = bool(ident)

    # ------------------------------------------- 7. evidence & product gate
    def blue_evidence(self, pir_id: str | None = None) -> list[dict]:
        """Evidence released to Blue: delivered by now. Ground-truth flags stripped."""
        # The engine's own reading of a source (what it shows about the question) is withheld as well:
        # the trainee, and Blue, get the finding text and must read it themselves.
        return [{k: v for k, v in e.items() if not k.startswith("_") and k not in ("reading", "label")}
                for e in self._released(pir_id)]

    def _released(self, pir_id: str | None = None) -> list[dict]:
        return [e | {"age_turns": self.turn - e["collected_turn"]} for e in self.s["evidence"]
                if e["delivered_turn"] <= self.turn and (pir_id is None or e["pir"] == pir_id)]

    def pending_evidence(self, pir_id: str) -> list[dict]:
        return [{"id": e["id"], "expected_delivery_turn": e["delivered_turn"]} for e in self.s["evidence"]
                if e["pir"] == pir_id and e["delivered_turn"] > self.turn]

    def evidence_state(self, pir_id: str) -> dict:
        """Deterministic evidence assessment used by the product rubric.

        `supported` lists what a report may say about the requirement's question on this evidence:
        CONFIRMED / NEGATIVE / OTHER_THREAT need a source that identifies what is there (sharp optical
        imagery); without one the evidence supports only CONSISTENT (something is there, unidentified).
        """
        p, t = self.pir(pir_id), self.turn
        items = self._released(pir_id)
        if not items:
            return {"state": "NONE", "assessed_confidence": "none", "items": [], "fresh": [], "supported": [],
                    "identifying": None, "pending": self.pending_evidence(pir_id)}
        fresh = [e for e in items if t - e["collected_turn"] <= p["stale_after"]]
        credible = [e for e in items if conf_rank(e["confidence"]) >= conf_rank("medium")]
        if len({e["indicates"] for e in credible}) > 1:
            state = "CONFLICT"
        elif not fresh:
            state = "WEAK"
        else:
            best = max(conf_rank(e["confidence"]) for e in fresh)
            state = {3: "STRONG", 2: "MODERATE"}.get(best, "WEAK")
        conf = {"STRONG": "high", "MODERATE": "medium", "WEAK": "low", "CONFLICT": "low"}[state]
        newest = lambda xs: max(xs, key=lambda e: (e["collected_turn"], e["id"]))
        ident = [e for e in fresh if e.get("identifies")] or [e for e in items if e.get("identifies")]
        if not any("reading" in e for e in items):       # evidence recorded before assessments existed: not scored
            return {"state": state, "assessed_confidence": conf, "items": [e["id"] for e in items],
                    "fresh": [e["id"] for e in fresh], "supported": [], "identifying": None,
                    "pending": self.pending_evidence(pir_id)}
        if state == "CONFLICT":
            supported, idn = list(ASSESSMENTS), None
        elif ident:
            idn = newest(ident)
            supported = {"CONFIRMS": ["CONFIRMED", "CONSISTENT"], "NEGATIVE": ["NEGATIVE"],
                         "OTHER_THREAT": ["OTHER_THREAT"], "ABSENT": ["NEGATIVE"]}[idn.get("reading", "CONFIRMS")]
        else:
            idn, last = None, newest(fresh or items)
            supported = ["CONSISTENT"] if last["indicates"] else ["NEGATIVE"]
        return {"state": state, "assessed_confidence": conf, "items": [e["id"] for e in items],
                "fresh": [e["id"] for e in fresh], "supported": supported,
                "identifying": idn and {"id": idn["id"], "reading": idn.get("reading")},
                "pending": self.pending_evidence(pir_id)}

    def channel_up(self, ch: str) -> bool:
        return self.s["comms_down"].get(ch, -1) < self.turn

    # -- product gate -------------------------------------------------------
    def product_concerns(self, draft: dict) -> list[dict]:
        """Deterministic weaknesses in a draft report. Blue words these as questions; it cannot invent others."""
        pid = draft["pir"]
        p, es, t = self.pir(pid), self.evidence_state(pid), self.turn
        d, conf, ch = draft.get("decision"), draft.get("confidence") or "none", draft.get("channel")
        cited, gaps = list(draft.get("cited_evidence") or []), (draft.get("gaps") or "")
        items = self.blue_evidence(pid)
        best = max((conf_rank(e["confidence"]) for e in items if e["id"] in es["fresh"]), default=0)
        chans = self.channels_now()
        ontime = [c for c, v in chans.items() if v["up"] and t + v["delay"] <= p["deadline"]]
        out = []

        def add(code, fact):
            out.append({"code": code, "pir": pid, "fact": fact})
        reporting = d in ("DISSEMINATE", "QUALIFY")
        if reporting:
            if not items:
                add("NO_EVIDENCE", "no evidence has been delivered for this PIR, yet the draft reports a finding")
            if items and conf_rank(conf) > best and es["state"] != "CONFLICT":
                add("OVERCONFIDENT", f"stated confidence is {conf}; the strongest current source is rated "
                                     f"{CONF_ORDER[best]}" + ("" if es["fresh"] else " and every source is stale"))
            if es["state"] == "CONFLICT":
                add("CONFLICT", "credible sources disagree with each other (deception is possible); "
                                + (f"the draft states {conf} confidence" if conf_rank(conf) > 1 else
                                   "the draft should say how it treats the disagreement"))
            a = draft.get("assessment")
            if items and es["supported"] and not a:
                add("NO_ASSESSMENT", "the draft does not say what the evidence shows about the requirement's question")
            elif items and es["supported"] and a not in es["supported"]:
                if a == "CONFIRMED" and not es["identifying"]:
                    add("OVER_READ", "the draft says the requirement is confirmed, but no delivered source can "
                                     "identify what is there: none of the sources held supports more than 'consistent'")
                elif es["identifying"]:
                    add("MISREAD", f"the draft's assessment differs from what {es['identifying']['id']}, the one "
                                   "source that identifies what is there, describes")
                else:
                    add("MISREAD", "the draft's assessment goes beyond what the delivered sources show")
            if d == "DISSEMINATE" and items and es["state"] not in ("STRONG", "CONFLICT"):
                add("UNQUALIFIED", "the draft is an unqualified report, but the evidence has limits "
                                   "(source type, age or resolution) that a reader would need to know")
            if items and not es["fresh"]:
                add("STALE", "every delivered source is older than the PIR's freshness limit")
            bad = [c for c in cited if c not in {e["id"] for e in items}]
            if bad:
                add("UNSUPPORTED_CITATION", f"cited evidence {bad} has not been delivered")
            if items and not cited:
                add("NO_CITATION", "the draft cites no evidence")
            if es["state"] != "STRONG" and len(gaps.strip()) < 5:
                add("GAPS_UNSTATED", "the draft does not state its gaps or the age of its evidence")
            if not ch:
                add("NO_CHANNEL", "no dissemination channel is selected")
            elif not chans[ch]["up"]:
                add("CHANNEL_DOWN", f"{ch} is down; channels up: {[c for c, v in chans.items() if v['up']] or 'none'}")
            elif t + chans[ch]["delay"] > p["deadline"]:
                add("LATE_CHANNEL", f"{ch} delivers in turn {t + chans[ch]['delay']}, after the deadline (turn "
                                    f"{p['deadline']})" + (f"; {ontime} would be on time" if ontime else ""))
            if t < p["deadline"] and es["state"] != "STRONG" and items:
                add("EARLY_REPORT", f"this reports {p['deadline'] - t} turn(s) before the deadline on evidence with "
                                    "limits; you can update it later, but the consumer acts on the first version")
        else:
            if es["state"] in ("STRONG", "MODERATE") and ontime:
                add("AVOIDABLE_SILENCE", "current evidence has been delivered and a channel is up and on time, "
                                         "but the draft sends the consumer nothing")
            if d == "WITHHOLD" and es["pending"] and self.can_escalate(pid)[0]:
                add("PENDING_IGNORED", f"collection {[x['id'] for x in es['pending']]} is still in the pipeline "
                                       "(due next turn); withholding closes the PIR before it arrives")
            if d == "ESCALATE" and not self.can_escalate(pid)[0]:
                add("ESCALATE_UNAVAILABLE", self.can_escalate(pid)[1])
        return out

    def preview_report(self, draft: dict) -> dict:
        """What filing this draft now would produce, with no side effects (used to score first drafts)."""
        pid = draft["pir"]
        p, t, chans = self.pir(pid), self.turn, self.channels_now()
        ch, d = draft.get("channel"), draft.get("decision")
        cited = list(draft.get("cited_evidence") or [])
        delivery = {"channel": ch, "status": "not_sent", "delivered_turn": None}
        if ch in chans and d in ("DISSEMINATE", "QUALIFY"):
            if chans[ch]["up"]:
                dt = t + chans[ch]["delay"]
                delivery.update(status="delivered", delivered_turn=dt, on_time=dt <= p["deadline"])
            else:
                delivery.update(status="failed_channel_down")
        es = self.evidence_state(pid)
        return {"pir": pid, "decision": d, "confidence": draft.get("confidence") or "none", "channel": ch,
                "assessment": draft.get("assessment") if d in ("DISSEMINATE", "QUALIFY") else None,
                "rationale": draft.get("rationale", ""), "cited_evidence": cited, "gaps": draft.get("gaps") or "",
                "invented_citations": [c for c in cited if c not in {e["id"] for e in self.blue_evidence(pid)}],
                "delivery": delivery, "evidence_state": es, "turn": t, "deadline": p["deadline"],
                "base_deadline": p["base_deadline"], "version": 0,
                "on_time_channel_existed": any(v["up"] and t + v["delay"] <= p["deadline"] for v in chans.values()),
                "could_escalate": self.can_escalate(pid)[0], "pending_at_filing": [x["id"] for x in es["pending"]],
                "channels_at_filing": chans}

    def record_product_challenge(self, draft: dict, critique: dict, mode: str):
        """Log the trainee's first draft and Blue's challenge. One challenge per PIR per turn."""
        self._need("PRODUCT")
        pid = draft["pir"]
        key = f"{pid}@{self.turn}"
        if key in self.s["report_drafts"]:
            raise GateError(f"{pid} has already been challenged this turn; file or revise the report.")
        first = {**self.preview_report(draft), "concerns": critique.get("concerns", []), "mode": mode}
        self.s["report_drafts"][key] = first
        self.log.append("PRODUCT_CHALLENGE", "blue_agent", self.turn, "PRODUCT", pir=pid, draft=draft,
                        concerns=critique.get("concerns", []), note=critique.get("note", ""), mode=mode)
        return first

    def record_product(self, actor: str, pir_id: str, decision: str, rationale: str,
                       confidence: str = "none", channel: str | None = None,
                       cited_evidence: list[str] | None = None, gaps: str = "",
                       text: str = "", assessment: str | None = None) -> dict:
        """Product gate: only the human trainee registers a report.

        Reports may be filed in any turn up to the PIR's deadline and updated later (the newest
        report stands).  WITHHOLD is a final determination and is only available at the deadline.
        ESCALATE spends one escalation: the deadline moves one turn and, next turn, assets standing
        down for routine turnaround may be tasked against that requirement.
        `assessment` says what the report tells the consumer about the requirement's question.
        """
        self._need("PRODUCT")
        if not actor.startswith("trainee"):
            raise GateError("Product gate: only the human trainee can register a product decision.")
        if pir_id not in self.pirs or not self.issued(self.pirs[pir_id]):
            raise GateError(f"unknown PIR {pir_id}")
        p = self.pir(pir_id)
        if p["deadline"] < self.turn:
            raise GateError(f"{pir_id}'s deadline (turn {p['deadline']}) has passed.")
        if self.closed(pir_id):
            raise GateError(f"{pir_id} was withheld and is closed.")
        if decision not in DECISIONS:
            raise GateError(f"decision must be one of {DECISIONS}")
        if decision == "WITHHOLD" and p["deadline"] != self.turn:
            raise GateError(f"WITHHOLD is a final determination: it is only available at {pir_id}'s deadline "
                            f"(turn {p['deadline']}). Before then, simply do not report.")
        if not rationale or len(rationale.strip()) < 8:
            raise GateError("Product gate: a recorded rationale (>= 8 chars) is required.")
        for f in (rationale, gaps, text):
            refuse_operational_input(f, "product")
        if confidence not in CONF_ORDER:
            raise GateError(f"confidence must be one of {CONF_ORDER}")
        if assessment is not None and assessment not in ASSESSMENTS:
            raise GateError(f"assessment must be one of {list(ASSESSMENTS)}")
        if decision not in ("DISSEMINATE", "QUALIFY"):
            assessment = None
        es = self.evidence_state(pir_id)
        chans = self.scn["comms_channels"]
        if channel and channel not in chans:
            raise GateError(f"unknown channel {channel}")
        if decision == "ESCALATE":
            ok, why = self.can_escalate(pir_id)
            if not ok:
                raise GateError(f"ESCALATE unavailable: {why}.")
            ontime = any(v["up"] and self.turn + v["delay"] <= p["deadline"] for v in self.channels_now().values())
            self.s["escalations_remaining"] -= 1
            self.s["escalated"][pir_id] = self.turn
            self.s["deadline_ext"][pir_id] = self.s["deadline_ext"].get(pir_id, 0) + 1
            if "slot_bonus" in self.s:                               # earlier rules: an escalation bought a tasking
                nxt = str(self.turn + 1)
                self.s["slot_bonus"][nxt] = self.s["slot_bonus"].get(nxt, 0) + 1
            rec = {"pir": pir_id, "decision": "ESCALATE", "rationale": rationale, "gaps": gaps,
                   "evidence_state": es, "on_time_channel_existed": ontime, "actor": actor, "turn": self.turn,
                   "new_deadline": p["deadline"] + 1, "label": LABEL}
            self.s["reports"].append(rec)
            self.log.append("ESCALATION", actor, self.turn, "PRODUCT",
                            **{k: v for k, v in rec.items() if k not in ("actor", "turn")},
                            escalations_remaining=self.s["escalations_remaining"])
            return rec
        cited = list(cited_evidence or [])
        released = {e["id"] for e in self.blue_evidence(pir_id)}
        invented = [c for c in cited if c not in released]
        delivery = {"channel": channel, "status": "not_sent", "delivered_turn": None}
        if channel and decision != "WITHHOLD":
            if self.channel_up(channel):
                dt = self.turn + chans[channel]["delay"]
                delivery.update(status="delivered", delivered_turn=dt, on_time=dt <= p["deadline"])
                self.s["comms_used"].append({"channel": channel, "turn": self.turn})
            else:
                delivery.update(status="failed_channel_down")
        prev = self.s["products"].get(pir_id)
        first = self.s["report_drafts"].get(f"{pir_id}@{self.turn}")
        ontime_existed = any(v["up"] and self.turn + v["delay"] <= p["deadline"]
                             for v in self.channels_now().values())
        rec = {"pir": pir_id, "decision": decision, "confidence": confidence, "assessment": assessment,
               "rationale": rationale, "cited_evidence": cited, "invented_citations": invented, "gaps": gaps, "text": text,
               "delivery": delivery, "evidence_state": es, "actor": actor, "turn": self.turn,
               "deadline": p["deadline"], "base_deadline": p["base_deadline"],
               "version": (prev["version"] + 1) if prev else 1, "supersedes_turn": prev["turn"] if prev else None,
               "on_time_channel_existed": ontime_existed, "could_escalate": self.can_escalate(pir_id)[0],
               "pending_at_filing": [x["id"] for x in es["pending"]],
               "channels_at_filing": self.channels_now(),
               "challenged": first is not None,
               "revised_after_challenge": bool(first) and any(
                   first.get(k) != v for k, v in (("decision", decision), ("confidence", confidence),
                                                  ("channel", channel), ("cited_evidence", cited),
                                                  ("assessment", assessment))),
               "label": LABEL}
        self.s["products"][pir_id] = rec
        self.s["reports"].append(rec)
        self.log.append("PRODUCT_DECISION", actor, self.turn, "PRODUCT",
                        **{k: v for k, v in rec.items() if k not in ("actor", "turn")})
        return rec

    def end_turn(self) -> str:
        self._need("PRODUCT")
        missing = [p["id"] for p in self.due_pirs() if p["id"] not in self.s["products"]]
        if missing:
            raise GateError(f"Product gate is closed: decisions still required for {missing}. Play waits.")
        for p in self.due_pirs():     # what the evidence looked like when the deadline fell (for the AAR)
            self.s["deadline_state"][p["id"]] = self.evidence_state(p["id"])
        self.s.update(draft_plan=None, approved_plan=None, red_actions=[], collections=[], plan_critique=None)
        self.s.pop("plan_rounds", None)
        self.log.append("TURN_END", "engine", self.turn, "PRODUCT", state_hash=self.state_hash())
        pending = [p for p in self.all_pirs() if p["deadline"] > self.turn and not self.closed(p["id"])]
        if self.turn >= self.last_turn() or (self.turn >= self.scn["meta"]["max_turn"] and not pending):
            self.s["phase"] = "COMPLETE"
            self.log.append("SESSION_END", "engine", self.turn, "COMPLETE",
                            fingerprint=self.log.fingerprint(DETERMINISTIC_KINDS))
        else:
            self.s["phase"] = "PIR_ISSUE"
        return self.s["phase"]

    # ------------------------------------------------------ save / resume
    def snapshot(self) -> dict:
        return {"seed": self.seed, "state": copy.deepcopy(self.s),
                "checkpoints": {str(k): v for k, v in self.checkpoints.items()}}

    @classmethod
    def restore(cls, scenario: dict, snap: dict, log: AuditLog) -> "Engine":
        e = cls(scenario, snap["seed"], log, _restore=True)
        e.s = {**e.s, **copy.deepcopy(snap["state"])}      # keys added since the save keep their defaults
        e.checkpoints = {int(k): v for k, v in snap["checkpoints"].items()}
        e._sync()
        return e

    # ------------------------------------------------------ what-if replay
    def at_turn(self, turn: int) -> "Engine":
        """A throw-away copy of the engine as it stood when `turn` opened (for review; never mutates play)."""
        if turn not in self.checkpoints:
            raise GateError("Only a turn that has been opened can be inspected.")
        sim = Engine(self.scn, self.seed, AuditLog(), _restore=True)
        sim.s = {**sim.s, **copy.deepcopy(self.checkpoints[turn])}
        sim._sync()
        self._apply_moves(sim, turn)
        return sim

    def _apply_moves(self, sim: "Engine", turn: int):
        """A checkpoint is taken when the turn opens; replay any aircraft move the trainee then made in it."""
        for r in self.s["relocations"]:
            if r["turn"] == turn:
                sim.s["based"][r["asset"]] = r["to"]
                if sim.s["standdown"].get(r["asset"], -1) < turn:
                    sim.s["standdown"][r["asset"]], sim.s["standdown_why"][r["asset"]] = turn, "relocating"
                sim.s["relocations"].append(dict(r))

    def options_at(self, turn: int) -> list[dict]:
        """The collection options as they stood at the start of a completed turn (pure; for what-ifs)."""
        return self.at_turn(turn).turn_options()

    def replay_turn(self, turn: int, items: list[dict], record: bool = True) -> dict:
        """Re-adjudicate a completed turn with a different plan vs. recorded Red posture."""
        if turn not in self.checkpoints or (turn == self.turn and self.phase not in ("PIR_ISSUE", "COMPLETE")
                                            and self.phase != "PRODUCT"):
            raise GateError("Only a completed (adjudicated) turn can be replayed.")
        red = next(r for r in self.log.find("RED_ACTIONS") if r["turn"] == turn)["data"]["accepted"]
        orig = next(r for r in self.log.find("ADJUDICATION") if r["turn"] == turn)["data"]["results"]

        def run(plan_items):
            sim = Engine(self.scn, self.seed, AuditLog(), _restore=True)
            sim.s = {**sim.s, **copy.deepcopy(self.checkpoints[turn])}
            sim._sync()
            self._apply_moves(sim, turn)
            sim.s["phase"] = "COVERAGE"
            sim.coverage_check("replay")
            sim.propose_plan("replay", plan_items)
            if sim.s["draft_plan"]["rejected"]:
                raise GateError(f"what-if plan invalid: {sim.s['draft_plan']['rejected']}")
            sim.approve_plan("trainee(what-if)", "approve", "what-if replay plan")
            sim.red_move([{k: a[k] for k in ("type", "target", "provenance")} for a in red], "recorded_red")
            res = sim.adjudicate()
            ev = {x["task"]: {k: x.get(k) for k in ("id", "confidence", "indicates", "delivered_turn", "sensor",
                                                     "identifies", "reading", "collected_turn")}
                  | {"deceived": bool(x.get("_deceived"))}
                  for x in sim.s["evidence"] if str(x.get("task", "")).startswith(f"T{turn}-")}
            for r in res:
                r["evidence_detail"] = ev.get(r["task_id"])
            return res, {p["id"]: sim.evidence_state(p["id"]) for p in sim.due_pirs()}

        new_res, new_es = run(items)
        def summ(rs):
            return {f"{r['option_id']}->{r['pir']}": (r["result"], r.get("cause")) for r in rs}
        o, n = summ(orig), summ(new_res)
        delta = {"removed": {k: v for k, v in o.items() if k not in n},
                 "added": {k: v for k, v in n.items() if k not in o},
                 "unchanged": {k: v for k, v in n.items() if o.get(k) == v}}
        if record:
            self.log.append("WHAT_IF", "trainee", turn, "REPLAY", items=items, delta=delta,
                            evidence_state=new_es)
        return {"turn": turn, "recorded_red": red, "original": orig, "replay": new_res,
                "delta": delta, "evidence_state_at_turn_end": new_es}


DETERMINISTIC_KINDS = {"SESSION_START", "PIR_ISSUE", "INJECT", "COVERAGE_CHECK", "TASKED", "ESCALATION", "RELOCATION",
                       "RED_SNAPSHOT", "RED_ACTIONS", "RED_FIREWALL_BLOCK", "ADJUDICATION", "TURN_END"}
