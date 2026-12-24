"""The Red Cell's commander: a doctrinal model of how a PLA theatre commander would contest Blue's ISR.

This is the 'digital twin' the Red Cell reasons with. It is built from open-source descriptions of PLA
operational thought and nothing else; it is a training abstraction, not a prediction of what any real commander
would do. It does three things:

* `PRINCIPLES` and `STAGES` state the doctrine in plain words, each with the open source it is drawn from;
* `estimate(snap)` turns Red's observation snapshot into a commander's estimate: the stage of the campaign, the
  intent for this period and what each observation means doctrinally;
* `decide(snap)` is the rule-based commander: it scores every move the snapshot permits against the doctrine
  and the stage, and returns the best within budget, each with the principle it applies. The live-model Red
  Cell is given the same doctrine and estimate (`brief(snap)`) and chooses for itself.

Everything here reads only the snapshot the engine's information firewall has already filtered. It never sees
Blue's plan, evidence or reports.
"""
from __future__ import annotations

COMMANDER = {
    "role": "Joint operations commander, Southern Theater Command (notional)",
    "objective": "Complete the force movements under way in the South China Sea without the adversary being able to "
                 "report them to his decision-maker in time, while keeping the confrontation below open conflict.",
}

SOURCES = [
    "J. Engstrom, Systems Confrontation and System Destruction Warfare: How the Chinese People's Liberation Army "
    "Seeks to Wage Modern Warfare, RAND RR-1708 (2018)",
    "U.S. Department of Defense, annual report to Congress, Military and Security Developments Involving the "
    "People's Republic of China",
    "Academy of Military Science, The Science of Military Strategy (2013; 2020 edition in China Aerospace Studies "
    "Institute translation)",
    "State Council Information Office, China's Military Strategy (2015): the strategic guideline of active defence",
]

PRINCIPLES = {
    "system_destruction": {
        "title": "System destruction: paralyse the reconnaissance-intelligence system",
        "text": "Modern war is a confrontation between operational systems. Victory comes from paralysing the "
                "adversary's system by striking its key nodes and the links between them, not from destroying his "
                "forces one by one. Blue's collection is one such system: sensors, the links that bring imagery "
                "down, and the channels that carry reports to the decision-maker.",
        "source": 0},
    "information_dominance": {
        "title": "Seize information dominance first",
        "text": "Control of information is the precondition for everything else. Attack the flow of information: "
                "degrade downlinks, interrupt sensors, cut or jam the channels that carry reports. A report that "
                "arrives late is a report that did not arrive.",
        "source": 0},
    "counter_reconnaissance": {
        "title": "Counter-reconnaissance: find his sensors before they find you",
        "text": "Watch the adversary's reconnaissance forces at their bases, learn their pattern, and be ready "
                "where they will come. Uncrewed aircraft and patrols observe his airfields; air defences are "
                "alerted and patrols placed on the routes his collectors must fly.",
        "source": 1},
    "conceal_deceive": {
        "title": "Hide the true, show the false",
        "text": "Protect the main effort with camouflage, concealment and decoys timed to the adversary's known "
                "collection opportunities. A satellite's orbit is public: be covered when it passes.",
        "source": 2},
    "war_control": {
        "title": "War control: manage escalation",
        "text": "Stay below the threshold of open conflict for as long as the objective allows. Prefer reversible, "
                "deniable, non-kinetic means first (jamming, dazzling, deception, shadowing); close airspace and "
                "threaten force only as the crisis sharpens.",
        "source": 2},
    "active_defence": {
        "title": "Active defence: strategically defensive, operationally forward",
        "text": "Do not wait to be collected against. Move air-defence units, ships and fighter patrols forward in "
                "anticipation, so that the adversary's next sortie meets a defence that was not there yesterday.",
        "source": 3},
    "key_point": {
        "title": "Concentrate on the key point",
        "text": "Means are limited. Spend them where they protect the main effort this period, not evenly "
                "everywhere, and do not repeat a measure the adversary has already adapted to.",
        "source": 2},
}

# The campaign as the commander sees it. `soft` and `hard` scale how readily he uses reversible and coercive means.
STAGES = [
    {"key": "shape", "name": "Shape and observe", "soft": 1.0, "hard": 0.35, "posture": 0.7,
     "intent": "Learn the adversary's collection pattern and protect the main effort by concealment. Use only "
               "reversible, deniable measures. Reconnoitre his airfields."},
    {"key": "blind", "name": "Blind and confuse", "soft": 1.0, "hard": 0.7, "posture": 1.0,
     "intent": "Break the flow of information at its links: imagery downlinks and reporting channels. Deceive the "
               "sensors that get through. Move defences forward against the sorties reconnaissance has revealed."},
    {"key": "deny", "name": "Deny", "soft": 0.8, "hard": 1.0, "posture": 1.0,
     "intent": "The movements must now complete unobserved. Close the airspace over the main effort, keep "
               "patrols and batteries forward, and keep his reports from arriving on time."},
]

# what each permitted move is, doctrinally
MOVES = {
    "DECEPTION": {"family": "soft", "principle": "conceal_deceive", "label": "Camouflage and decoys"},
    "DOWNLINK_DEGRADATION": {"family": "soft", "principle": "information_dominance", "label": "Degrade a downlink"},
    "SAT_INTERRUPTION": {"family": "hard", "principle": "system_destruction", "label": "Interrupt a satellite"},
    "COMMS_DISRUPTION": {"family": "soft", "principle": "information_dominance", "label": "Disrupt a reporting channel"},
    "AIRBORNE_DENIAL": {"family": "hard", "principle": "war_control", "label": "Close airspace to ISR aircraft"},
    "UAS_RECON": {"family": "soft", "principle": "counter_reconnaissance", "label": "Reconnoitre an airfield by UAS"},
    "FIGHTER_CAP": {"family": "posture", "principle": "active_defence", "label": "Order a fighter patrol forward"},
    "SAM_REDEPLOY": {"family": "posture", "principle": "active_defence", "label": "Redeploy an air-defence battery"},
    "SURFACE_PICKET": {"family": "posture", "principle": "active_defence", "label": "Station an air-defence destroyer"},
}


DELAYED = ("UAS_RECON", "FIGHTER_CAP", "SAM_REDEPLOY", "SURFACE_PICKET")     # ordered now, in force next period


def stage(turn: int, max_turn: int = 4) -> dict:
    """Which stage of the campaign this period falls in."""
    if turn <= 1:
        return STAGES[0]
    return STAGES[1] if turn <= max(2, (max_turn + 1) // 2) else STAGES[2]


def estimate(snap: dict) -> dict:
    """The commander's estimate of the situation from his observation snapshot."""
    obs = snap["observations"]
    st = stage(snap["turn"], snap.get("max_turn", 4))
    of = lambda k: [o for o in obs if o["kind"] == k]
    acts = of("own_activity")
    main = sorted({o["sector"] for o in acts if o.get("sensitivity") == "high"}) or sorted({o["sector"] for o in acts})
    other = sorted({o["sector"] for o in acts} - set(main))
    det = {}
    for o in of("aircraft_detection"):
        det[o["sector"]] = det.get(o["sector"], 0) + 1
    recon = of("base_recon")
    threatened = sorted({s for o in recon for s in o.get("reach", [])})
    lines = []
    if main:
        lines.append(f"Main effort to protect: sector(s) {', '.join(main)}."
                     + (f" Lesser activity in {', '.join(other)}." if other else ""))
    if det:
        lines.append("Adversary ISR aircraft were detected over " +
                     ", ".join(f"{s} ({n} time{'s' if n > 1 else ''})" for s, n in sorted(det.items())) + ".")
    for o in recon:
        lines.append(f"Reconnaissance of {o.get('name', o['base'])}: {', '.join(o.get('ready', [])) or 'nothing'} ready "
                     f"to fly; within reach of sector(s) {', '.join(o.get('reach', [])) or 'none'}.")
    seen = sorted({o["channel"] for o in of("comms_observed")})
    if seen:
        lines.append(f"His reports have been observed moving on: {', '.join(seen)}.")
    n_pass = len(of("public_pass"))
    if n_pass:
        lines.append(f"{n_pass} satellite pass(es) over the area this period are predictable from public orbits.")
    return {"stage": st["key"], "stage_name": st["name"], "intent": st["intent"], "main_effort": main, "other_activity": other,
            "detections": det, "threatened": threatened, "lines": lines}


def _candidates(snap: dict) -> list[dict]:
    obs, menu = snap["observations"], snap.get("menu", {})
    est = estimate(snap)
    st = stage(snap["turn"], snap.get("max_turn", 4))
    main, det, threatened = set(est["main_effort"]), est["detections"], set(est["threatened"])
    lesser = set(est["other_activity"])
    wt = lambda s, hi=1.0, mid=0.7, lo=0.45: hi if s in main else (mid if s in lesser else lo)
    own = {o["sector"]: o for o in obs if o["kind"] == "own_sector"}
    act = {o["sector"]: o for o in obs if o["kind"] == "own_activity"}
    hist = [o for o in obs if o["kind"] == "own_history"]
    last = lambda typ, tgt: max([o["turn_used"] for o in hist if o["action"] == typ and o["target"] == tgt], default=-9)
    turn, out = snap["turn"], []
    final = turn >= snap.get("max_turn", 4)

    def add(typ, tgt, prov, score, why):
        if typ not in menu or score <= 0:
            return
        mv = MOVES[typ]
        fam = st["posture"] if mv["family"] == "posture" else st[mv["family"]]
        if typ in DELAYED and final:
            return                                        # a move that takes effect next period is wasted in the last one
        rep = 0.55 if last(typ, tgt) == turn - 1 else 1.0  # he has adapted to what was done last period
        out.append({"type": typ, "target": tgt, "provenance": prov, "score": round(score * fam * rep, 3),
                    "principle": mv["principle"],
                    "rationale": f"{PRINCIPLES[mv['principle']]['title'].split(':')[0]}: {why}"})

    for o in obs:
        k = o["kind"]
        if k == "public_pass":
            s, eo = o["sector"], o.get("sensor", "EO") == "EO"
            w = wt(s)
            nat = 1.15 if o.get("national") else 1.0
            if eo and s in own:
                add("DECEPTION", s, (act.get(s) or own[s])["obs_id"], 0.95 * w,
                    f"an optical satellite ({o['asset']}) passes over sector {s} at {o.get('time', 'a known time')}; "
                    "cover the activity there")
            if not eo:
                add("DOWNLINK_DEGRADATION", o["asset"], o["obs_id"], 0.8 * w * nat,
                    f"radar sees through camouflage, so delay what {o['asset']} collects over sector {s}")
            add("SAT_INTERRUPTION", o["asset"], o["obs_id"], 0.7 * w * nat,
                f"{o['asset']} is a key sensor node over sector {s}; take it out of the system")
        elif k == "aircraft_detection":
            s = o["sector"]
            w = wt(s, 1.0, 0.8, 0.6) * (1.0 + 0.2 * (det.get(s, 1) - 1))
            add("AIRBORNE_DENIAL", s, o["obs_id"], 0.9 * w,
                f"ISR aircraft have worked sector {s}; close the airspace over it")
            add("FIGHTER_CAP", s, o["obs_id"], 0.75 * w,
                f"his aircraft return to sector {s}; have a patrol waiting next period")
            if s in own and det.get(s, 0) >= 2:
                add("SAM_REDEPLOY", s, o["obs_id"], 0.95 * w,
                    f"repeated ISR flights over sector {s}; bring a second battery forward")
        elif k == "own_activity":
            s = o["sector"]
            if s not in own:                              # the main effort lies outside the fixed defences
                add("SURFACE_PICKET", s, o["obs_id"], 0.8,
                    f"the activity in sector {s} has no air defence of its own; station a destroyer there")
                add("FIGHTER_CAP", s, o["obs_id"], 0.55,
                    f"cover the undefended activity in sector {s} with a patrol")
        elif k == "base_recon":
            for s in o.get("reach", []):
                if o.get("ready"):
                    add("FIGHTER_CAP", s, o["obs_id"], 0.85 * (1.0 if s in main else 0.5),
                        f"reconnaissance shows {len(o['ready'])} aircraft ready at {o.get('name', o['base'])}, "
                        f"within reach of sector {s}")
        elif k == "known_airfield":
            add("UAS_RECON", o["base"], o["obs_id"], 0.9 if last("UAS_RECON", o["base"]) < 0 else 0.5,
                f"watch the flight line at {o.get('name', o['base'])} to learn what will fly next")
        elif k == "comms_observed":
            add("COMMS_DISRUPTION", o["channel"], o["obs_id"], 1.0,
                f"his reports move on {o['channel']}; cut the link and the report does not arrive")
        elif k == "known_infrastructure":
            add("COMMS_DISRUPTION", o["channel"], o["obs_id"], 0.5,
                f"{o['channel']} is fixed infrastructure and his first choice for reporting")
    for s in sorted(threatened & set(own)):
        add("AIRBORNE_DENIAL", s, own[s]["obs_id"], 0.5 * (1.0 if s in main else 0.6),
            f"aircraft seen readying within reach of sector {s}")
    return out


# The commander spreads his limited means over three lines of effort before doubling up on any one of them.
LINES = {
    "protect": {"name": "Protect the main effort", "moves": ("DECEPTION", "AIRBORNE_DENIAL")},
    "information": {"name": "Break the flow of information", "moves": ("DOWNLINK_DEGRADATION", "SAT_INTERRUPTION", "COMMS_DISRUPTION")},
    "counter_recon": {"name": "Counter-reconnaissance and forward defence", "moves": ("UAS_RECON", "FIGHTER_CAP", "SAM_REDEPLOY", "SURFACE_PICKET")},
}
LINE_OF = {m: k for k, v in LINES.items() for m in v["moves"]}


def decide(snap: dict) -> list[dict]:
    """The rule-based commander. He first takes the best move on each line of effort (protect the main effort,
    break the flow of information, counter-reconnaissance), then spends anything left on the next best moves:
    one move per target, at most two of a kind."""
    cands = sorted(_candidates(snap), key=lambda c: (-c["score"], c["type"], str(c["target"])))
    picked, kinds = [], {}

    def take(c):
        if any(p["target"] == c["target"] for p in picked) or kinds.get(c["type"], 0) >= 2:
            return False
        kinds[c["type"]] = kinds.get(c["type"], 0) + 1
        picked.append({**{k: c[k] for k in ("type", "target", "provenance", "rationale", "principle")},
                       "line": LINE_OF[c["type"]]})
        return True

    tops = [next((c for c in cands if LINE_OF[c["type"]] == ln), None) for ln in LINES]
    for c in sorted([c for c in tops if c], key=lambda c: -c["score"]):
        if len(picked) < snap["budget"]:
            take(c)
    for c in cands:
        if len(picked) >= snap["budget"]:
            break
        take(c)
    return picked


def ranked(snap: dict, n: int = 8) -> list[dict]:
    """The commander's options in order, for the instructor's view of how he weighed them."""
    best = {}
    for c in _candidates(snap):
        k = (c["type"], c["target"])
        if k not in best or c["score"] > best[k]["score"]:
            best[k] = c
    return [dict(c, line=LINE_OF[c["type"]]) for c in sorted(best.values(), key=lambda c: -c["score"])[:n]]


def brief(snap: dict) -> str:
    """The doctrine and this period's estimate, as given to the live-model Red Cell."""
    est = estimate(snap)
    lines = [f"YOU ARE: {COMMANDER['role']}.", f"OBJECTIVE: {COMMANDER['objective']}", "", "HOW YOU THINK (doctrine):"]
    lines += [f"- {k}: {p['title']}. {p['text']}" for k, p in PRINCIPLES.items()]
    lines += ["", f"STAGE THIS PERIOD: {est['stage_name']}. {est['intent']}", "", "YOUR ESTIMATE FROM WHAT YOU CAN OBSERVE:"]
    lines += [f"- {x}" for x in est["lines"]] or ["- nothing beyond the fixed picture"]
    lines += ["", "MOVES: reversible measures (DECEPTION, DOWNLINK_DEGRADATION, COMMS_DISRUPTION, UAS_RECON) fit every "
                  "stage. Coercive ones (AIRBORNE_DENIAL, SAT_INTERRUPTION) fit the later stages. FIGHTER_CAP, "
                  "SAM_REDEPLOY and SURFACE_PICKET are orders that take effect NEXT period, and the adversary will "
                  "see them arrive. UAS_RECON of an airfield shows you next period what is ready to fly from it.",
              "For every action give the doctrine principle you are applying, by its key, in the 'principle' field."]
    return "\n".join(lines)
