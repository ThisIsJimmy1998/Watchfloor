"""Real tool use for the three AI roles (OpenAI-compatible function calling).

Each role gets its OWN toolbox. A toolbox holds only the data that role may see:

* BlueTools  - read-only queries on the engine's Blue view (PIRs, coverage,
               options, evidence, comms, orbital pass geometry), the engine's
               list of weaknesses in the trainee's own plan or draft report, and
               a submission tool (a challenge, or an alternative plan on request)
               whose arguments the engine validates.  The engine's overall rating
               of the evidence is never exposed, so Blue cannot give it away.
* RedTools   - constructed from the filtered observation snapshot ONLY.  It holds
               no reference to the engine, so no tool can leak Blue state:
               the firewall is structural, not a prompt.
* WhiteTools - adjudicated results and the published rules; nothing about Red.

`run_tool_loop` is a bounded ReAct-style loop: the model calls tools, the
results are returned as `tool` messages, and it must finish by calling a
`submit_*` tool whose arguments pass validation.  Every call (name, args,
result digest, latency) is returned for the audit log.
"""
from __future__ import annotations

import hashlib
import json
import re
import time
from typing import Callable

from .guardrails import LABEL, scan_text

MAX_STEPS = 8


def _fn(name, desc, props=None, required=None):
    return {"type": "function", "function": {
        "name": name, "description": desc,
        "parameters": {"type": "object", "properties": props or {}, "required": required or []}}}


def _digest(obj) -> str:
    return hashlib.sha256(json.dumps(obj, sort_keys=True, default=str).encode()).hexdigest()[:12]


class ToolError(ValueError):
    pass


class Toolbox:
    """name -> (schema, handler). Submit tools validate and capture the final answer."""
    submit_names: tuple[str, ...] = ()

    def __init__(self):
        self.result = None
        self._tools: dict[str, tuple[dict, Callable]] = {}

    def add(self, schema: dict, handler: Callable):
        self._tools[schema["function"]["name"]] = (schema, handler)

    @property
    def schemas(self):
        return [t[0] for t in self._tools.values()]

    def call(self, name: str, args: dict):
        if name not in self._tools:
            raise ToolError(f"unknown tool {name!r}; available: {sorted(self._tools)}")
        return self._tools[name][1](**(args or {}))


# ------------------------------------------------------------------ Blue
class BlueTools(Toolbox):
    """mode: 'challenge_plan' | 'challenge_report' | 'plan' (alternative plan, on request)."""
    submit_names = ("submit_challenge", "submit_plan")

    def __init__(self, engine, mode: str, subject=None):
        super().__init__()
        self.e, self.mode, self.subject = engine, mode, subject
        e = engine
        self.add(_fn("get_situation", "Current turn, open PIRs with deadlines, how many assets are ready, and "
                     "escalations remaining."), self.get_situation)
        self.add(_fn("get_assets", "Every aircraft and satellite: where it is based, whether it is ready, standing "
                     "down, in repair or lost, when it is ready again, and how long it stands down after use."),
                 lambda: e.asset_status())
        self.add(_fn("coverage_check", "Engine coverage status (covered/partial/gap) per open PIR, with binding constraint."),
                 lambda: e.coverage_rows())
        self.add(_fn("list_options", "All catalog collection options for one PIR this turn: readable label, engine "
                     "feasibility, cloud risk, engagement risk, national flag, resolution, delivery turn, tradeoff.",
                     {"pir": {"type": "string"}}, ["pir"]), self.list_options)
        self.add(_fn("pass_geometry", "Orbital geometry for a satellite window (elevation, sun elevation, range, UTC) "
                     "if the scenario uses live orbits.", {"option_id": {"type": "string"}}, ["option_id"]),
                 self.pass_geometry)
        self.add(_fn("get_evidence", "Evidence delivered to Blue for a PIR: findings, per-source confidence, age in "
                     "turns, limitations, and anything still in the pipeline.",
                     {"pir": {"type": "string"}}, ["pir"]), self.get_evidence)
        self.add(_fn("comms_status", "Dissemination channels: up/down and delivery delay in turns."), self.comms_status)
        if mode == "plan":
            self.add(_fn("check_plan", "Dry-run validate a candidate plan with the engine without submitting it.",
                         {"items": {"type": "array", "items": {"type": "object", "properties": {
                             "option_id": {"type": "string"}, "pir": {"type": "string"}}}}}, ["items"]),
                     self.check_plan)
            self.add(_fn("submit_plan", "FINAL ANSWER. Submit an alternative collection plan for the trainee to consider.",
                         {"items": {"type": "array", "items": {"type": "object", "properties": {
                             "option_id": {"type": "string"}, "pir": {"type": "string"}, "why": {"type": "string"}},
                             "required": ["option_id", "pir"]}},
                          "gaps": {"type": "array", "items": {"type": "object", "properties": {
                              "pir": {"type": "string"}, "binding_constraint": {"type": "string"},
                              "note": {"type": "string"}}}},
                          "advice": {"type": "string", "description": "2-4 sentences for the trainee"}},
                         ["items", "advice"]), self.submit_plan)
        else:
            if mode == "challenge_plan":
                self.add(_fn("review_plan", "The engine's deterministic list of weaknesses in the trainee's plan "
                             "(code + fact). These are the only concerns you may raise."), self.review)
            else:
                self.add(_fn("review_report", "The engine's deterministic list of weaknesses in the trainee's draft "
                             "report (code + fact). These are the only concerns you may raise."), self.review)
            self.add(_fn("submit_challenge", "FINAL ANSWER. One probing question per engine concern. Ask, do not tell.",
                         {"concerns": {"type": "array", "items": {"type": "object", "properties": {
                             "code": {"type": "string"}, "question": {"type": "string"}},
                             "required": ["code", "question"]}},
                          "note": {"type": "string", "description": "optional one-sentence framing; no advice"}},
                         ["concerns"]), self.submit_challenge)

    def get_situation(self):
        e = self.e
        return {"label": LABEL, "turn": e.turn, "max_turn": e.scn["meta"]["max_turn"], "phase": e.phase,
                "aircraft_lost": sorted(e.s["airframe_lost"]),
                "aircraft_in_repair": sorted(a["id"] for a in e.asset_status() if a["state"] == "repair"),
                "assets_ready_this_turn": [a["id"] for a in e.asset_status() if a["state"] == "ready"],
                "rule": "any ready asset may be tasked; each then stands down (see get_assets)",
                "escalations_remaining": e.s["escalations_remaining"],
                "open_pirs": [{k: p[k] for k in ("id", "question", "priority", "deadline", "sector", "min_res")}
                              | {"already_reported": p["id"] in e.s["products"]} for p in e.open_pirs()],
                "due_this_turn": [p["id"] for p in e.due_pirs()],
                "orbit_mode": e.scn["meta"].get("orbit_mode", "off")}

    def list_options(self, pir):
        if pir not in self.e.pirs:
            raise ToolError(f"unknown PIR {pir}")
        keep = ("option_id", "label", "sensor", "asset_type", "time", "res", "status", "binding_constraint",
                "cloud_risk", "engagement_risk", "asat_risk", "bump_risk", "national", "commercial", "can_identify", "tradeoff",
                "expected_delivery_turn", "window_turn")
        out = []
        for o in self.e.options_for(pir):
            r = {k: o.get(k) for k in keep}
            if o.get("window_turn") == self.e.turn:
                r["meets_requirement"] = self.e.match(o)["colour"]   # green / yellow / red / grey, as on the map
            out.append(r)
        return out

    def pass_geometry(self, option_id):
        w = self.e.windows.get(option_id)
        if not w:
            raise ToolError(f"{option_id} is not a satellite window")
        return {k: w.get(k) for k in ("id", "asset", "sector", "turn", "time", "utc", "elevation",
                                      "sun_elevation", "range_km", "res", "geometry")}

    def check_plan(self, items):
        valid, rejected = self.e.validate_plan([{"option_id": i.get("option_id"), "pir": i.get("pir")} for i in items])
        return {"valid": valid, "rejected": rejected}

    def get_evidence(self, pir):
        # NB: the engine's overall evidence rating is deliberately NOT exposed here, so Blue cannot leak the rubric.
        if pir not in self.e.pirs:
            raise ToolError(f"unknown PIR {pir}")
        p = self.e.pir(pir)
        return {"evidence": self.e.blue_evidence(pir), "stale_after_turns": p["stale_after"],
                "deadline": p["deadline"], "pending": self.e.pending_evidence(pir)}

    def comms_status(self):
        return {c["channel"]: {"up": c["up"], "delay_turns": c["delay"], "bearer": c["bearer"],
                               "outage": c["outage"] and {k: c["outage"][k] for k in ("title", "effect", "restore")}}
                for c in self.e.comms_picture()}

    def review(self):
        self._concerns = (self.e.plan_concerns(self.subject) if self.mode == "challenge_plan"
                          else self.e.product_concerns(self.subject))
        return {"concerns": self._concerns}

    def submit_challenge(self, concerns, note=""):
        from .agents import validate_challenge
        eng = (self.e.plan_concerns(self.subject) if self.mode == "challenge_plan"
               else self.e.product_concerns(self.subject))
        obj = {"concerns": concerns, "note": note or ""}
        try:
            validate_challenge(obj, eng)
        except ValueError as ex:
            raise ToolError(str(ex))
        pir = {c["code"]: c.get("pir") for c in eng}
        self.result = {"concerns": [{"code": c["code"], "pir": pir.get(c["code"]), "question": c["question"]}
                                    for c in concerns], "note": note or ""}
        return {"accepted": True, "raised": len(concerns)}

    def submit_plan(self, items, advice="", gaps=None):
        valid, rejected = self.e.validate_plan([{"option_id": i.get("option_id"), "pir": i.get("pir")} for i in items])
        if rejected:
            raise ToolError(f"engine rejected items {rejected}; fix with check_plan/list_options and resubmit")
        inv = self.e.priority_inversions(valid)
        if inv:   # the advisor's own plan must respect the consumer's priorities
            raise ToolError("plan spends a tasking on a lower-priority PIR while a higher-priority one is left with "
                            f"nothing: {[i['fact'] for i in inv]}. Cover the higher-priority PIR first and resubmit")
        why = {(i.get("option_id"), i.get("pir")): i.get("why", "") for i in items}
        self.result = {"items": [dict(v, why=why.get((v["option_id"], v["pir"]), "")) for v in valid],
                       "gaps": gaps or [], "advice": str(advice)}
        return {"accepted": True, "items": len(valid)}


# ------------------------------------------------------------------ Red
class RedTools(Toolbox):
    """Built from the observation snapshot alone. Holds NO engine reference."""
    submit_names = ("submit_actions",)

    def __init__(self, snapshot: dict, validator: Callable[[dict, dict], str | None]):
        super().__init__()
        self._snap = json.loads(json.dumps(snapshot))   # private copy
        self._validate = validator
        snap = self._snap
        self.add(_fn("get_observations", "Everything Red can observe this turn (own sectors, public satellite passes, "
                     "detected aircraft, observed comms, own history). Filter by kind optionally.",
                     {"kind": {"type": "string"}}), self.get_observations)
        self.add(_fn("get_menu", "Permitted abstract disruption moves and this turn's action budget."),
                 lambda: {"menu": snap["menu"], "budget": snap["budget"]})
        self.add(_fn("check_action", "Dry-run: would this action pass the information firewall?",
                     {"type": {"type": "string"}, "target": {"type": "string"}, "provenance": {"type": "string"}},
                     ["type", "target", "provenance"]), self.check_action)
        self.add(_fn("submit_actions", "FINAL ANSWER. Submit up to budget actions; each must cite an obs_id.",
                     {"actions": {"type": "array", "items": {"type": "object", "properties": {
                         "type": {"type": "string", "enum": list(snap["menu"])}, "target": {"type": "string"},
                         "provenance": {"type": "string"}, "rationale": {"type": "string"},
                         "principle": {"type": "string", "description": "doctrine principle applied (its key)"}},
                         "required": ["type", "target", "provenance"]}}}, ["actions"]), self.submit_actions)
        if snap.get("doctrine"):
            from . import doctrine as _doc
            self.add(_fn("get_doctrine", "Your doctrine as the commander: the principles, the stage of the campaign this "
                         "period and its intent, and your estimate of the situation from what you can observe."),
                     lambda: {"commander": _doc.COMMANDER, "principles": _doc.PRINCIPLES, "estimate": _doc.estimate(snap)})

    def get_observations(self, kind=None):
        obs = self._snap["observations"]
        return [o for o in obs if not kind or o["kind"] == kind]

    def check_action(self, type, target, provenance):
        why = self._validate({"type": type, "target": target, "provenance": provenance}, self._snap)
        return {"ok": why is None, "reason": why}

    def submit_actions(self, actions):
        if len(actions) > self._snap["budget"]:
            raise ToolError(f"over budget ({len(actions)} > {self._snap['budget']})")
        bad = [(a, self._validate(a, self._snap)) for a in actions]
        bad = [(a, w) for a, w in bad if w]
        if bad:
            raise ToolError(f"firewall would block: {[w for _, w in bad]}; use check_action and resubmit")
        self.result = {"actions": actions}
        return {"accepted": True}


# ------------------------------------------------------------------ White
_OVERSTATED = re.compile(r"\b(shot down|shoot-?down|shootdown|destroyed|crashed|wreck(ed|age)?|killed|lost the aircraft)\b", re.I)
# imagery delivery and the reporting channels are separate systems: an outage never delays imagery
_COMMS_BLAME = re.compile(r"(delay|late|arriv|deliver)[^.]*\b(because|due to|as a result of|since|owing to)\b[^.]*"
                          r"\b(channel|PRIMARY|ALTERNATE|COURIER|communications?|comms|network|fibre|fiber|relay)\b", re.I)
_CASUALTY = re.compile(r"\b(killed|casualt(y|ies)|crew (was |were )?lost|died|dead)\b", re.I)


def check_narration(narration: str, public_results: list[dict]) -> None:
    """Engine-side check of the White Cell's text: complete, fictional, and no stronger than the ruling."""
    if not narration or scan_text(narration):
        raise ToolError("empty or non-fictional narration")
    for r in public_results:
        if r["result"] == "FAILED" and r["task_id"] not in narration and r["pir"] not in narration:
            raise ToolError(f"narration must mention failed task {r['task_id']} ({r['pir']})")
    if _COMMS_BLAME.search(narration):
        raise ToolError("do not link imagery delivery to the communications channels. Imagery reaches the cell by "
                        "satellite downlink or from the aircraft; the channels only carry the trainee's reports "
                        "to the consumer. Give the delay reason the engine states in the result detail.")
    lost = any(r.get("cause") == "ENGAGED" and "shot down" in str(r.get("detail", "")) for r in public_results)
    m = _CASUALTY.search(narration) or (None if lost else _OVERSTATED.search(narration))
    if m:
        raise ToolError(f"'{m.group(0)}' overstates the ruling. The engine ruled only what the results say "
                        "(e.g. an aircraft 'engaged' is unavailable next turn, not destroyed). Use the engine's words.")


class WhiteTools(Toolbox):
    submit_names = ("submit_narration",)

    def __init__(self, turn, public_results, comms_down, injects, rules_text, outages=None):
        super().__init__()
        self._r = public_results
        self.add(_fn("get_adjudication", "The engine's adjudicated collection results for this turn, and any "
                     "communications outage with what caused it."),
                 lambda: {"turn": turn, "results": public_results, "comms_down": comms_down,
                          "comms_outages": [{k: o[k] for k in ("channel", "title", "how", "effect", "restore")}
                                            for o in outages or []]})
        self.add(_fn("get_injects", "White Cell injects scheduled this turn."), lambda: injects)
        self.add(_fn("get_rules", "The published exercise rules, to explain WHY a ruling went as it did."),
                 lambda: rules_text)
        self.add(_fn("submit_narration", "FINAL ANSWER: <=120-word narration of collection outcomes.",
                     {"narration": {"type": "string"}}, ["narration"]), self.submit_narration)

    def submit_narration(self, narration):
        check_narration(narration, self._r)
        self.result = {"narration": narration}
        return {"accepted": True}


class InjectTools(Toolbox):
    """White Cell's toolbox for announcing a requirement. It holds the requirement's public facts only:
    never what is really there, so the announcement cannot give it away."""
    submit_names = ("submit_inject",)

    def __init__(self, facts: dict):
        super().__init__()
        self._f = facts
        self.add(_fn("get_requirement", "The requirement to announce: id, question, place, what prompted it, the "
                     "clock time and the turn the answer is due."), lambda: facts)
        self.add(_fn("submit_inject", "FINAL ANSWER: the inject text, at most 60 words.",
                     {"inject": {"type": "string"}}, ["inject"]), self.submit_inject)

    def submit_inject(self, inject):
        f, txt = self._f, str(inject or "")
        if scan_text(txt):
            raise ToolError("non-training content")
        if len(txt.split()) > 80:
            raise ToolError("too long: at most 60 words")
        need = {"the requirement id": f["id"], "the place": f["place"], "the due turn": f"turn {f['deadline']}"}
        miss = [k for k, v in need.items() if v.lower() not in txt.lower()]
        if miss:
            raise ToolError(f"the inject must state {', '.join(miss)} exactly as given "
                            f"({f['id']}, {f['place']}, 'turn {f['deadline']}')")
        if re.search(r"\b(confirmed|turns? out|actually|in fact|no threat|harmless|decoy|false alarm)\b", txt, re.I):
            raise ToolError("do not say or hint what is really there; announce the question only")
        self.result = {"inject": txt}
        return {"accepted": True}


class DebriefTools(Toolbox):
    """White Cell's outbrief toolbox: the engine's assessment in, a checked summary out."""
    submit_names = ("submit_debrief",)

    def __init__(self, facts: dict, check: Callable[[str], None]):
        super().__init__()
        self._check = check
        self.add(_fn("get_assessment", "The engine's final assessment: score, band, components, defensibility by "
                     "requirement, and alternative courses of action. The only facts you may use."), lambda: facts)
        self.add(_fn("submit_debrief", "FINAL ANSWER: <=150-word spoken debrief for the trainee.",
                     {"debrief": {"type": "string"}}, ["debrief"]), self.submit_debrief)

    def submit_debrief(self, debrief):
        try:
            self._check(debrief)
        except ValueError as ex:
            raise ToolError(str(ex))
        self.result = {"debrief": debrief}
        return {"accepted": True}


# ------------------------------------------------------------------ loop
def run_tool_loop(client, system: str, user: str, tools: Toolbox, history: list[dict] | None = None,
                  max_steps: int = MAX_STEPS, on_event=None) -> tuple[dict | None, list[dict], str | None]:
    """Bounded agent loop. Returns (final_result, trace, error)."""
    msgs = [{"role": "system", "content": system}] + list(history or []) + [{"role": "user", "content": user}]
    trace: list[dict] = []
    for step in range(max_steps):
        force = "required" if step >= 1 else None
        try:
            t0 = time.time()
            msg = client.complete(msgs, tools=tools.schemas, tool_choice=force)
            lat = round(time.time() - t0, 2)
        except Exception as ex:
            return None, trace, str(ex)[:300]
        calls = msg.get("tool_calls") or []
        trace.append({"step": step, "type": "llm", "latency_s": lat, "tool_calls": [c["function"]["name"] for c in calls],
                      "text": (msg.get("content") or "")[:400]})
        if on_event:
            on_event(trace[-1])
        if not calls:
            msgs.append({"role": "assistant", "content": msg.get("content") or ""})
            msgs.append({"role": "user", "content": "Use the tools, then finish by calling "
                                                    f"{' or '.join(tools.submit_names)}."})
            continue
        msgs.append({"role": "assistant", "content": msg.get("content"), "tool_calls": [
            {"id": c["id"], "type": "function", "function": {"name": c["function"]["name"],
                                                             "arguments": c["function"].get("arguments") or "{}"}}
            for c in calls]})
        for c in calls:
            name = c["function"]["name"]
            args = {}
            try:
                args = json.loads(c["function"].get("arguments") or "{}")
                out, ok = tools.call(name, args), True
            except (ToolError, TypeError, json.JSONDecodeError) as ex:
                out, ok = {"error": str(ex)[:500]}, False
            content = json.dumps(out, default=str)
            trace.append({"step": step, "type": "tool", "name": name, "args": args, "ok": ok,
                          "result_digest": _digest(out), "result_preview": content[:300]})
            if on_event:
                on_event(trace[-1])
            msgs.append({"role": "tool", "tool_call_id": c["id"], "content": content[:12000]})
        if tools.result is not None:
            return tools.result, trace, None
    return None, trace, f"no valid submission within {max_steps} steps"
