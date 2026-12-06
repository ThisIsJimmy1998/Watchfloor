"""Text CLI for Watchfloor.

    python -m watchfloor.cli play [--seed N] [--llm] [--red rules|agent] [--name NAME]
    python -m watchfloor.cli play --resume CODE            # continue a saved session
    python -m watchfloor.cli demo [--seed N] [--llm]       # stand-in trainee, full scenario
    python -m watchfloor.cli aar  LOG.jsonl                 # instructor review of a saved log

In `play` the human trainee commits to a plan and a draft report first; Blue then challenges
them. Sessions are saved after every step. Instructor commands are available
at every prompt: `:pause <reason>`, `:resume`, `:provenance`, `:override-red <i> <reason>`,
`:override-collect <i> <ok|fail> <reason>`, `:contest <i> <claim>`, `:rules`, `:quit`.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

from . import config
from .agents import LLMClient, check_connection, normalise_base_url
from .engine import ASSESSMENTS, DECISIONS, GateError, RED_MENU
from .guardrails import LABEL, GuardrailError, refuse_operational_input
from .scenario import load_scenario, prepare_exercise
from .scoring import build_aar, final_assessment, format_aar, format_assessment
from .session import Session, autoplay_turn

BAR = "-" * 78
RULES = """PUBLISHED RULES
 THE EXERCISE
 * Four reporting periods (turns) of six hours each. Ten intelligence requirements (PIRs) exist; each
   exercise uses six of them. Three are issued at the start and three more arrive, unannounced, at
   moments set by the exercise seed, so two exercises rarely ask the same questions in the same order.
   An escalation can open one extra period at the end.
 * A requirement's question is the J2's best guess at what OPFOR is doing. In every exercise at least one
   requirement is NOT what its question assumes: either it is no threat at all, or OPFOR is doing something
   else that is still a threat. You find out only by collecting imagery that can identify what is there.
 * There is no countdown. Take the time the problem needs; what is scored is the quality of the plan and
   of the report, and whether the report reached the consumer by its deadline.
 COLLECTION
 * There is no limit on taskings: you may task every asset that is ready. But every asset STANDS DOWN
   after use: a Reaper for 1 turn (2 from a base without a hangar), the Triton and the Global Hawk for
   2 turns, a national satellite for 1 turn. What you use now you do not have next turn.
 * LEVEL OF INTELLIGENCE. Each requirement asks for one of three levels, and each level needs a
   matching image quality (approximate ratings on the public National Imagery Interpretability Rating
   Scale, NIIRS):
     IDENTIFY (low bar)     medium imagery, 1 to 2.5 m      what kind of thing it is (an amphibious
                            (about NIIRS 4)                 ship, not a ferry)
     CLASSIFY (medium bar)  high imagery, 0.4 to 1 m        its class or type (small craft, aircraft on
                            (about NIIRS 5)                 an apron, equipment on a pad)
     TARGET (high bar)      very high imagery, finer than   enough detail to fix and describe the
                            0.4 m (about NIIRS 6 and up)    object for targeting (radar arrays, masts)
   Low imagery (coarser than 2.5 m) only shows that something is there. Only OPTICAL imagery at or
   above the tier a requirement needs answers it.
 * MAP COLOURS. On the Plan map each option's outline says how it meets its requirement: GREEN meets
   it with no weather or engagement risk, YELLOW meets it at some risk, RED cannot meet it whatever the
   risk (radar against a classify or target requirement, too coarse, or the image arrives too old),
   GREY is unavailable this turn.
 * RADAR. Synthetic aperture radar imagery (the radar satellites and the Global Hawk) can IDENTIFY: it
   answers a requirement that asks only for identification, from size, outline and layout, at medium
   confidence. It can never CLASSIFY or TARGET. The Triton's maritime radar tracks every surface contact
   and, with its inverse synthetic aperture mode, identifies LARGE SHIPS from stand-off range; it
   identifies nothing ashore and no small craft. A question about whether something large has MOVED
   (ships leaving a harbour) can be settled by any radar. Radar ignores cloud.
 * TRITON CLOSE LOOK. The Triton has two options per requirement: stand off with its radar (low risk),
   or descend below the cloud for a camera look (high imagery: identifies and classifies ships, cannot
   target), which faces cloud and the full air-defence risk of the sector.
 * AIRCRAFT (all uncrewed). Reapers (MQ-9A) carry the sharp MTS-B video turret but must orbit close to
   the target: inside OPFOR air defences they take the full engagement risk. The Triton (MQ-4C) and the
   Global Hawk (RQ-4B Block 40, radar only, no camera) stand off at high altitude and take less. A Reaper
   reaches only the sectors within range of its base.
 * An aircraft that is hit is either SHOT DOWN (lost for the rest of the exercise) or MISSION-KILLED
   (able to self-recover; it returns and is in repair for 2 turns).
 * MOVING AIRCRAFT. When a base has lost an aircraft (shot down or in repair), you may request that a
   Reaper from another base move there. The move takes the turn; one move per turn.
 * COMMERCIAL IMAGERY is always available and never stands down, but it is slower and less reliable
   than military collection. A NEW ORDER reaches you two turns after the pass and the vendor may
   pre-empt it for another customer. An ARCHIVE IMAGE arrives this turn, but it was taken last turn, is
   low quality (about 3 m), counts as a low-confidence source and may be cloud-covered. One archive
   order per turn. Its use is as a BASELINE: radar or coarse imagery of the same requirement collected
   that turn or later is compared with it to show what has changed, and counts one confidence step
   more (up to medium).
 WEATHER (computed each turn)
 * Each exercise has ONE weather pattern for its whole length, drawn by the seed: fair, scattered
   showers, a frontal passage, a monsoon surge, or (about one exercise in seven) a typhoon that tracks
   across the area. The cloud is one continuous field, drawn on the map the way a weather radar shows
   it, and it is carried across the map by the wind at 25 to 50 km/h.
 * For an optical satellite the engine reads the cloud cover N over the target at the moment of the
   pass and applies the cloud-free line-of-sight model: P(clear) = (1 - N) ^ (1 + 0.5 x tan(90 degrees
   - elevation)). At nadir (90 degrees elevation) one gap in the cloud suffices; an oblique look has a
   longer path through it. An aircraft with a camera (a Reaper, or the Triton on a close look) holds its orbit
   and looks again as the cloud moves: four hourly looks at a 60-degree look angle, treated as
   independent, so P(blocked all period) = product of (1 - P(clear)) over those hours. It is beaten
   only by cloud that stays near-solid all period. Each option shows its own figure. Radar is
   unaffected.
 * Where the field is drawn red or magenta (severe convection) aircraft cannot hold an orbit.
 ENGAGEMENT RISK (computed each turn)
 * For each air-defence system that can reach an aircraft's station the engine multiplies: is it
   READY (its state of alert), will it FIRE (the sector's rules of engagement at this stage of the
   crisis), is the aircraft INSIDE ITS ENVELOPE (how much of the orbit lies within range), its
   single-engagement probability of kill, a range factor (less at the edge of the envelope), and the
   aircraft's own susceptibility (a high-altitude aircraft is a harder target). Systems are combined as
   independent shots: P = 1 - product(1 - p). Readiness rises by 8 points for every earlier turn in
   which OPFOR detected one of your aircraft in that sector.
 * White Cell notices give the change as a percentage and show the arithmetic, for example "engagement
   risk rises from 27% to 45% (increased by 66%)". Every parameter is in the scenario file and is notional.
 * LASER DAZZLE AND JAMMING. A few laser sites at major PLA installations (Zhanjiang, Wenchang,
   Shantou) can dazzle an optical satellite. The chance is the site's base figure x a horizon mask
   (none below 15 degrees elevation, full above 35) x how close the laser is to the camera's line of
   sight, worked out from the real geometry of each pass. Jamming sites (Fiery Cross Reef, Mischief
   Reef, Woody Island, Zhangzhou) can spoil a radar satellite's image: site figure x exp(-(distance
   from the target / reach)^2). The sites are real PLA installations; that these systems are at them
   is notional.
 THE RED COMMANDER
 * Red is played as a PLA theatre commander working from doctrine: paralyse the opponent's
   reconnaissance system at its key nodes and links, seize information dominance, hide the true and
   show the false, watch the opponent's airfields, move defences forward, and manage escalation
   (reversible measures first, coercive ones as the crisis sharpens). Red sees only what an adversary
   could observe.
 * Red's forward moves take a period to arrive and you are told when they do: a fighter patrol, a
   second missile battery or a picket destroyer (each one more system in the engagement calculation),
   and a reconnaissance UAS watching one of your airfields (air defences facing aircraft from that
   base are one alert step higher that period).
 WHITE CELL EVENTS (one or two a turn, set by the seed)
 * A geomagnetic storm (satellite relay disrupted); a primary network outage;
   a collision-avoidance manoeuvre or a national pre-emption (a satellite unavailable); a ground abort
   or an airfield closure (aircraft unavailable); an exploitation backlog (radar imagery a period
   late); a commercial priority-tasking offer (one vendor delivers a period sooner); a decision brief
   moved up (a deadline one period earlier); a stand-off restriction over a sector; a partner report
   (a low-confidence second source). Each states exactly what it changes.
 * Red can deny a sector to all aircraft (this turn and the next), interrupt a satellite (it then stays
   offline for the following turn as well), delay a satellite's downlink by a turn, or hide a target
   from optical sensors.
 COMMUNICATIONS
 * Three channels: the primary network, the alternate SATCOM relay, and a courier that arrives a turn
   after it leaves. The map shows them as a reporting-path panel (which are up, how long each takes,
   what a report did); the Routes switch draws them geographically instead. Red and events can take a channel down; the reason and the expected restoration
   are reported. A report sent on a down channel does not arrive.
 REPORTING
 * You may report on a requirement in ANY turn up to its deadline, and update the report later; the
   newest report stands, but the consumer reads every version. A report must reach the consumer by
   the deadline.
 * At the deadline you must decide: disseminate, qualify, withhold or escalate.
 * A report says what the evidence shows about the question: CONFIRMED, CONSISTENT with it but not
   identified, NOT A THREAT, or SOMETHING ELSE that is a threat. Say what is there, not what was expected.
 * Each report is written as an imagery interpretation report: the first on a requirement is the
   first-phase report (IPIR), a later one supplements it (SUPIR). Cite and describe your sources, state
   what the imagery shows, give your certainty in the imagery analyst's terms (POSSIBLE, PROBABLE,
   CONFIRMED: scored as low, moderate and high confidence), state the limitations, and keep your
   analyst comment apart from the observation.
 * WITHHOLD is final: it closes the requirement with no answer. It is right when you have nothing
   you can stand behind and no way to get it.
 * ESCALATE spends one of your few escalations: the deadline moves one turn, and next turn assets that
   are standing down for routine turnaround may be tasked against that requirement. The requirement is
   then answered late. It is right when the evidence is nearly there, or no channel can deliver on time.
 * Evidence older than one turn is stale. Sources that disagree may mean deception.
 JUDGMENT AND SCORING
 * You commit to your own plan and your own draft report first. The Blue advisor then challenges them;
   it asks questions and does not tell you the answer. How your decisions were assessed, and what was
   really there, are shown in the outbrief, not during play.
 * The outbrief scores 100 points against published standards.
   ANALYTIC TRADECRAFT, 60 (Intelligence Community Directive 203): accuracy of judgments 15, expression
   of uncertainty 15, sourcing 10, distinguishing evidence from assumption 10, timeliness 10.
   COLLECTION MANAGEMENT, 40 (Joint Publication 2-0 and 2-01; Army ATP 2-01): requirements satisfied by
   collection 15, asset matched to requirement 10, collection strategy (cueing, redundancy, mix) 10,
   preservation of collection capability 5. The criteria come from those documents; the weights between
   them are a training design choice. A one-page report can be exported as a PDF.
 * SATELLITE ORBITS are the real spacecraft's: public CelesTrak elements, propagated with Skyfield, from
   the exercise start date. Pass times, look angles and daylight follow from those orbits.
 * Red may act only on what it can observe (public passes, detected aircraft, observed comms, its
   own sectors). Violations are blocked and logged."""


def out(*a):
    print(*a, flush=True)


def header_lines(e, turn=None):
    """Resources and requirement status, as they stand now (call before the turn is played)."""
    t = turn or e.turn
    st = e.asset_status(t)
    out_ = [f"{a['id']} ({a['detail'].split('; ')[-1] if a['ready_turn'] else a['state']})" for a in st if a["state"] != "ready"]
    L = [f"  Resources: {sum(a['state'] == 'ready' for a in st)} of {len(st)} assets ready | "
         f"escalations left: {e.s['escalations_remaining']}"
         + (f"\n  Not ready: {', '.join(out_)}" if out_ else ""), "  Requirements:"]
    for p in e.all_pirs():
        st = ("closed (withheld)" if e.closed(p["id"]) else "expired" if p["deadline"] < t else
              "reported, may update" if p["id"] in e.s["products"] else "open")
        L.append(f"   {p['id']} due T{p['deadline']}, sector {p['sector']}, {e.pir_level(p)['level'].upper()}: needs "
                 f"{e.res_word(e.id_need(p))} "
                 f"[{st}]: {p['question']}")
    return L


def show_header(info, e, lines=None):
    out("\n" + "=" * 78)
    out(f"TURN {info['turn']}   {LABEL}")
    out("=" * 78)
    for i in info["injects"]:
        out(f"  WHITE CELL INJECT {i['id']}: {i['text']}")
    for l in lines or header_lines(e):
        out(l)


def show_coverage(rows):
    out(BAR + "\nCOVERAGE (engine catalog + state, not model inference)")
    for r in rows:
        out(f"  {r['pir']:6} {r['status'].upper():8} constraint={r['binding_constraint'] or '-'}")


def numbered_options(engine):
    """Print this turn's options with short numbers; return {number: (option_id, pir)}."""
    out(BAR + "\nCOLLECTION OPTIONS THIS TURN  (cloud = chance an optical pass is blocked; engagement = chance an "
              "aircraft is hit; GREEN/YELLOW meet the requirement, RED cannot, GREY unavailable)")
    table, n = {}, 0
    for p in engine.open_pirs():
        out(f"  {p['id']} (due T{p['deadline']}):")
        for o in engine.options_for(p["id"]):
            if o["window_turn"] != engine.turn:
                continue
            n += 1
            table[str(n)] = (o["option_id"], p["id"])
            flag = "x" if o["status"] == "infeasible" else " "
            risk = o["risk"] if o["risk"] != "no weather or engagement risk" else "-"
            m = engine.match({**o, "pir": p["id"]})
            out(f"   {flag}[{n:>2}] {o['label']:<58} {risk:<28} {m['colour'].upper():<7}"
                f"arrives T{o['expected_delivery_turn']}"
                + (f"  NOT AVAILABLE: {o['binding_constraint']}" if o["status"] == "infeasible" else ""))
    return table


def show_challenge(c, who="BLUE CHALLENGE"):
    out(BAR + f"\n{who}  [{c['mode']}]")
    if not c["concerns"]:
        out("  Blue has no questions about this.")
    for x in c["concerns"]:
        out(f"  ? {x['question']}")
    if c.get("note"):
        out(f"  {c['note']}")


def show_draft(d):
    out(BAR + f"\nBLUE'S ALTERNATIVE PLAN  [{d['mode']}]")
    for it in d["items"]:
        out(f"  + {it['option_id']} -> {it['pir']}  {it.get('why', '')}")
    for r in d["rejected"]:
        out(f"  x REJECTED BY ENGINE: {r.get('option_id')} -> {r.get('pir')}: {r['reason']}")
    for g in d.get("gaps", []):
        out(f"  ! leaves {g.get('pir')} uncovered: {g.get('binding_constraint')} {g.get('note', '')}")
    out(f"  {d['advice']}")


def show_evidence(engine, pir):
    """Evidence as the trainee sees it. The engine's overall rating is NOT shown during play."""
    p = engine.pir(pir)
    ev = engine.blue_evidence(pir)
    out(f"  {pir} (due T{p['deadline']}): {p['question']}")
    if not ev:
        out("     no evidence delivered")
    for e in ev:
        stale = "  STALE" if e["age_turns"] > p["stale_after"] else ""
        out(f"     {e['id']} {e['sensor']:5} source confidence {e['confidence']:6} age {e['age_turns']} turn(s){stale}")
        out(f"        {e['finding']}")
        if e["limitations"]:
            out(f"        limits: {'; '.join(e['limitations'])}")
    for pe in engine.pending_evidence(pir):
        out(f"     (in the pipeline) {pe['id']} expected T{pe['expected_delivery_turn']}")
    out("     channels: " + ", ".join(f"{c}={'UP' if v['up'] else 'DOWN'}(+{v['delay']}t)"
                                       for c, v in engine.channels_now().items()))


def show_comms(engine):
    """Every channel that is down, with what happened to it and when it is expected back."""
    for c in engine.comms_picture():
        if not c["up"] and c["outage"]:
            o = c["outage"]
            out(f"  COMMS {c['channel']} DOWN: {o['title']}\n     {o['how']}\n     Effect: {o['effect']}\n     Outlook: {o['restore']}")


class Interactive:
    def __init__(self, sess: Session):
        self.sess, self.e = sess, sess.engine
        sess.on_event(self.progress)

    @staticmethod
    def progress(role, ev):
        if ev["type"] == "tool":
            out(f"      · {role} → {ev['name']}({json.dumps(ev['args'])[:60]}) {'ok' if ev['ok'] else 'rejected'}")

    def ask(self, prompt: str) -> str:
        while True:
            try:
                s = input(prompt).strip()
            except EOFError:
                raise SystemExit(f"\n[input closed - play waits; resume with: play --resume {self.sess.id}]")
            if not s.startswith(":"):
                return s
            self.instructor(s)

    def instructor(self, cmd):
        parts = cmd[1:].split(maxsplit=3)
        c = parts[0] if parts else ""
        try:
            if c == "quit":
                raise SystemExit(f"[saved - resume with: play --resume {self.sess.id}]")
            elif c == "rules":
                out(RULES)
            elif c == "pause":
                self.e.instructor_pause(" ".join(parts[1:]) or "instructor pause")
                out("[PAUSED] gates are closed until :resume")
            elif c == "resume":
                self.e.instructor_resume()
                out("[RESUMED]")
            elif c == "provenance":
                for r in self.e.log.find("RED_SNAPSHOT"):
                    out(f" T{r['turn']} snapshot {r['data']['snapshot_hash']}:")
                    for o in r["data"]["snapshot"]["observations"]:
                        out("    ", json.dumps(o))
                for r in self.e.log.find("RED_ACTIONS"):
                    for i, a in enumerate(r["data"]["accepted"]):
                        out(f" T{r['turn']} [{i}] {a['type']} -> {a['target']} cites {a['provenance']}: {a['rationale']}")
                for r in self.e.log.find("RED_FIREWALL_BLOCK"):
                    out(f" T{r['turn']} BLOCKED {r['data']['action']}")
            elif c == "override-red":
                self.e.instructor_override_red(int(parts[1]), None, " ".join(parts[2:]))
                out("[override logged]")
            elif c == "override-collect":
                self.e.instructor_override_collection(int(parts[1]), parts[2] == "ok", parts[3] if len(parts) > 3 else "")
                out("[override logged]")
            elif c == "contest":
                self.e.contest("trainee", int(parts[1]), " ".join(parts[2:]))
                out("[CONTESTED - play paused; instructor must rule (:override-collect or :resume)]")
            else:
                out("instructor commands: :pause :resume :provenance :override-red :override-collect :contest :rules :quit")
            self.sess.save()
        except (GateError, IndexError, ValueError) as ex:
            out(f"[instructor command failed: {ex}]")

    def _gate(self, fn, *a, **kw):
        while True:
            try:
                return fn(*a, **kw)
            except GateError as ex:
                out(f"[GATE] {ex}")
                if self.e.s["paused"]:
                    self.ask("(paused) press Enter after instructor :resume > ")
                else:
                    raise

    def pick(self, table, prompt):
        while True:
            raw = self.ask(prompt)
            try:
                return [{"option_id": table[x.strip()][0], "pir": table[x.strip()][1]}
                        for x in raw.replace(" ", ",").split(",") if x.strip()]
            except KeyError as ex:
                out(f"  [no option numbered {ex}]")

    # ---- planning: trainee first, Blue challenges ----
    def planning(self):
        s, e = self.sess, self.e
        show_coverage(e.coverage_rows())
        table = numbered_options(e)
        moves = [r for r in e.relocation_options() if r["ok"]]
        if moves:
            out(BAR + "\nA BASE HAS LOST AN AIRCRAFT. You may move one there (it takes this turn):")
            for i, r in enumerate(moves):
                out(f"   ({i}) {r['asset']} {r['type']}: {r['from']} -> {r['to']}")
            pick = self.ask("  move number (blank = no move) > ")
            if pick.isdigit() and int(pick) < len(moves):
                try:
                    rec = self._gate(s.relocate, moves[int(pick)]["asset"], moves[int(pick)]["to"], "requested at the CLI")
                    out(f"  approved: {rec['asset']} moves to {rec['to']}, ready turn {rec['ready']}")
                    table = numbered_options(e)
                except GateError as ex:
                    out(f"  [refused] {ex}")
        items = self.pick(table, "\nYOUR PLAN - option numbers, comma-separated (any ready asset; each then stands "
                                 "down; blank = task nothing) > ")
        why = self.ask("  your reasoning (Blue will read it) > ")
        out("\nBlue is reviewing your plan...")
        show_challenge(self._gate(s.challenge_plan, items, why))
        draft = None
        while True:
            menu = "[k]eep my plan / [c]hange it" + (" / [b]lue's alternative" if draft is None else " / [a]dopt Blue's") \
                   + " / [r]eject all tasking"
            dec = self.ask(f"\nCOLLECTION GATE - {menu} > ").lower()[:1]
            if dec == "b" and draft is None:
                out("\nBlue is drafting an alternative...")
                draft = self._gate(s.blue_alternative)
                show_draft(draft)
                continue
            if dec == "c":
                items = self.pick(table, "  revised plan - option numbers > ")
                dec = "k"
            if dec not in ("k", "a", "r") or (dec == "a" and draft is None):
                continue
            rat = self.ask("  rationale (required, logged) > ")
            try:
                plan = self._gate(s.approve, {"k": "own", "a": "adopt_blue", "r": "reject"}[dec], rat,
                                  items if dec == "k" else None)
                break
            except (GateError, GuardrailError) as ex:
                out(f"  [refused] {ex}")
        out(f"  Tasked: {[i['option_id'] + '->' + i['pir'] for i in plan['items']] or 'nothing'}")

    # ---- reporting: trainee drafts, Blue challenges ----
    def draft_report(self, pid, due):
        e = self.e
        opts = ["DISSEMINATE", "QUALIFY"] + (["WITHHOLD", "ESCALATE"] if due else [])
        while True:
            d = self.ask(f"  {pid} decision {opts}" + ("" if due else " (blank = do not report yet)") + " > ").upper()
            if not d and not due:
                return None
            if d in opts:
                break
        draft = {"pir": pid, "decision": d, "confidence": "none", "channel": None, "cited_evidence": [], "gaps": ""}
        if d in ("DISSEMINATE", "QUALIFY"):
            out("  what does the evidence show?  " + "  ".join(f"[{k}] {v}" for k, v in ASSESSMENTS.items()))
            a = self.ask("  assessment > ").upper()
            draft["assessment"] = a if a in ASSESSMENTS else None
            draft["confidence"] = self.ask("  confidence [low/medium/high] > ").lower() or "low"
            draft["channel"] = self.ask("  channel [PRIMARY/ALTERNATE/COURIER] > ").upper() or None
            draft["cited_evidence"] = [c.strip() for c in self.ask("  cite evidence ids (comma) > ").split(",") if c.strip()]
            draft["gaps"] = self.ask("  stated gaps / age of evidence > ")
        draft["rationale"] = self.ask("  rationale (required, logged) > ")
        return draft

    def reporting(self):
        s, e = self.sess, self.e
        out(BAR + "\nREPORTING  (decide requirements at their deadline; you may also report or update early)")
        for p in sorted(e.open_pirs(), key=lambda p: (p["deadline"] != e.turn, p["deadline"], p["id"])):
            due = p["deadline"] == e.turn
            show_evidence(e, p["id"])
            prev = e.s["products"].get(p["id"])
            if prev:
                out(f"     standing report: {prev['decision']} at {prev['confidence']} (filed T{prev['turn']}, v{prev['version']})")
            if not due and self.ask(f"  {p['id']} is not due until T{p['deadline']}. "
                                    f"{'Update the report' if prev else 'Report early'}? [y/N] > ").lower()[:1] != "y":
                continue
            challenged = False
            while True:
                draft = self.draft_report(p["id"], due)
                if draft is None:
                    break
                try:
                    if not challenged:
                        out("\nBlue is reviewing your draft...")
                        c = self._gate(s.challenge_report, draft)
                        show_challenge(c)
                        challenged = True
                        if c["concerns"] and self.ask("  [f]ile as drafted / [r]evise > ").lower()[:1] == "r":
                            continue
                    kw = {k: draft.get(k) for k in ("confidence", "channel", "cited_evidence", "gaps", "assessment")}
                    rec = self._gate(s.product, p["id"], draft["decision"], draft["rationale"], **kw)
                    if rec["decision"] == "ESCALATE":
                        out(f"  escalated: {p['id']} now due T{rec['new_deadline']}; stand-downs waived for it next turn; "
                            f"{e.s['escalations_remaining']} escalation(s) left")
                    else:
                        out(f"  filed: {rec['decision']} delivery={rec['delivery']['status']}")
                    break
                except (GateError, GuardrailError) as ex:
                    out(f"  [refused] {ex}")

    def turn(self):
        s, e = self.sess, self.e
        if e.phase == "PIR_ISSUE":
            info = s.begin_turn()
        else:
            info = {"turn": e.turn, "injects": e.injects_for(e.turn)}
            out(f"\n[resumed session {s.id} in phase {e.phase}]")
        show_header(info, e)
        show_comms(e)
        if e.phase == "PLANNING":
            self.planning()
        if e.phase in ("RED_MOVE", "ADJUDICATION"):
            out(BAR + "\nRed moves (it sees only its filtered observations), then the engine adjudicates...")
            red, results, narration = self._gate(s.resolve)
            if red:
                out(f"  Red took {len(red['accepted'])} action(s); details are instructor-only (:provenance)."
                    + (f" Firewall blocked {len(red['blocked'])}." if red["blocked"] else ""))
            out(BAR + "\nWHAT HAPPENED\n" + narration)
            for i, r in enumerate(results):
                out(f"  [{i}] {r['task_id']} {r['option_id']} -> {r['pir']}: {r['result']} {r.get('cause') or ''}")
            for d in s.degraded[-3:]:
                out("  " + d)
        if e.phase == "PRODUCT":
            show_comms(e)
            self.reporting()
            while True:
                try:
                    return self._gate(s.end_turn)
                except GateError as ex:
                    out(f"[GATE] {ex}")
                    self.reporting()
        return e.phase

    def run(self):
        out(LABEL + "\n" + RULES)
        out(f"\nSession code: {self.sess.id}  (saved after every step; resume with: play --resume {self.sess.id})")
        while self.e.phase != "COMPLETE" and self.turn() != "COMPLETE":
            pass
        self.whatif()
        a = self.sess.debrief()
        if a.get("spoken"):
            out("\nDEBRIEF [" + a["spoken"]["mode"] + "]\n" + a["spoken"]["text"])
        out("\n" + format_assessment(a))
        out("\n" + format_aar(build_aar(self.e)))

    def whatif(self):
        while True:
            t = self.ask("\nWhat-if replay: enter a turn number to replay (blank to finish) > ")
            if not t:
                return
            raw = self.ask("  alternative plan as OPTION_ID:PIR, comma-separated > ")
            items = [{"option_id": x.split(":")[0].strip(), "pir": x.split(":")[1].strip()}
                     for x in raw.split(",") if ":" in x]
            try:
                r = self.e.replay_turn(int(t), items)
                out(json.dumps(r["delta"], indent=1))
            except (GateError, ValueError, StopIteration) as ex:
                out(f"  [replay refused] {ex}")


def make_client(use_llm: bool):
    if not use_llm:
        return None
    c = LLMClient.from_env()
    if c is None:
        out("[DEGRADED] --llm requested but no model is configured (" + config.llm_settings()["reason"]
            + "): scripted Blue/Red/White fallbacks in use.")
    return c


def main(argv=None):
    ap = argparse.ArgumentParser(prog="watchfloor")
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("play", "demo"):
        p = sub.add_parser(name)
        p.add_argument("--seed", type=int, default=7)
        p.add_argument("--llm", action="store_true")
        p.add_argument("--red", choices=["rules", "agent"], default="agent")
        p.add_argument("--scenario", default=None)
        p.add_argument("--log", default=None)
        p.add_argument("--name", default="", help="trainee name (recorded in the log)")
        p.add_argument("--resume", default=None, help="session code to resume (play only)")
        p.add_argument("--orbits", choices=["off", "cached", "live"], default="off",
                       help="derive satellite windows from public TLEs via Skyfield (default: precomputed)")
        p.add_argument("--start", default=None, help="exercise start UTC, ISO (orbit mode only)")
        p.add_argument("--viz", default=None, help="write a self-contained animated replay (HTML) after the run")
    p = sub.add_parser("aar")
    p.add_argument("log")
    sub.add_parser("check", help="test the model connection the AI roles use (one small real call)")
    a = ap.parse_args(argv)
    if a.cmd == "check":
        s = config.llm_settings()
        out(f"Model   : {s['model'] if s['configured'] else '(none)'}")
        out(f"Endpoint: {normalise_base_url(s['base_url']) if s['configured'] else '(none)'}")
        out(f"Key from: {(s['key_file'] and 'LLM_API_KEY_FILE') or s['source'] if s['configured'] else '(not set)'}")
        r = check_connection()
        out(("OK      : " if r["ok"] else "FAILED  : ") + r["detail"])
        if r.get("models"):
            out("Models this key can use include: " + ", ".join(r["models"][:20]))
        if not r["ok"]:
            out("Until this passes, Blue, Red and the White Cell run as labelled scripted stand-ins.")
        return 0 if r["ok"] else 1
    if a.cmd == "aar":
        recs = [json.loads(l) for l in Path(a.log).read_text().splitlines() if l.strip()]
        for r in recs:
            out(f"{r['seq']:4} T{r['turn']} {r['phase']:12} {r['actor']:24} {r['kind']}")
        return 0
    client = make_client(a.llm)
    if a.cmd == "play" and a.resume:
        sess = Session.load(a.resume, client)
        Interactive(sess).run()
        out(f"\nAudit log: {sess.log_path}")
        return 0
    scn = load_scenario(a.scenario)
    if a.orbits != "off":
        from datetime import datetime
        from .orbits import apply_orbits
        scn = apply_orbits(scn, a.orbits, datetime.fromisoformat(a.start) if a.start else None)
        out(f"[ORBITS] {scn['meta']['orbit_source']}; start {scn['meta']['exercise_start']}; "
            f"{len(scn['windows'])} windows. Geometry is illustrative, not confirmed availability.")
        for k, v in scn["meta"]["orbit_provenance"].items():
            out(f"   {k} <- {v['proxy']} (NORAD {v.get('catnr')}) TLE {v['status']}, age {v['tle_age_days']} d")
        for n in scn["meta"]["orbit_notes"] + scn["meta"]["orbit_errors"]:
            out("   " + n)
    if not a.scenario:
        scn = prepare_exercise(scn, a.seed)   # the seed draws this exercise's requirements, weather and events
    if a.cmd == "play":
        sess = Session(scn, seed=a.seed, client=client, red_policy=a.red, log_path=a.log, trainee=a.name,
                       persist=True)
        Interactive(sess).run()
    else:
        log = a.log or f"runs/demo_{int(time.time())}_seed{a.seed}.jsonl"
        sess = Session(scn, seed=a.seed, client=client, red_policy=a.red, log_path=log)
        out(LABEL + "\n[DEMO] A scripted stand-in trainee drives every human gate (actor 'trainee(auto)'): it "
                    "commits to its own plan and draft, then responds to Blue's challenge.")
        while sess.engine.phase != "COMPLETE":
            e = sess.engine
            pre = header_lines(e, e.turn + 1)
            r = autoplay_turn(sess)
            show_header(r["info"], e, pre)
            show_coverage(r["coverage"])
            out(f"  STAND-IN'S OWN PLAN: {[i['option_id'] + '->' + i['pir'] for i in r['own_plan']]}")
            show_challenge(r["critique"])
            if r["draft"]:
                show_draft(r["draft"])
            out(f"  GATE ({r['plan']['actor']}): {r['plan']['decision']} -> "
                f"{[i['option_id'] + '->' + i['pir'] for i in r['plan']['items']]}  [{r['plan']['rationale']}]")
            if r["red"]:
                out("  RED (instructor view): " + "; ".join(f"{x['type']}->{x['target']} cites {x['provenance']}"
                                                            for x in r["red"]["accepted"]))
            out(BAR + "\n" + r["narration"])
            for c in r["challenges"]:
                show_challenge(c, f"BLUE CHALLENGE to first draft on {c['pir']}")
            for pr in r["products"]:
                if pr["decision"] == "ESCALATE":
                    out(f"  {pr['pir']}: ESCALATED, now due T{pr['new_deadline']}")
                else:
                    out(f"  REPORT {pr['pir']}: {pr['decision']} @ {pr['confidence']} [{pr.get('assessment')}] via {pr['delivery']['channel']}"
                        f" -> {pr['delivery']['status']}")
        fa = sess.debrief()
        for d in sess.degraded:
            out(d)
        if fa.get("spoken"):
            out("\nDEBRIEF [" + fa["spoken"]["mode"] + "]\n" + fa["spoken"]["text"])
        out("\n" + format_assessment(fa))
        out("\n" + format_aar(build_aar(sess.engine, instructor=True)))
        if a.viz:
            from .viz import export_html
            out(f"Animated replay (open in a browser): {export_html(sess.engine, a.viz, instructor=True)}")
    out(f"\nAudit log: {sess.log_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
