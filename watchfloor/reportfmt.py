"""The analyst's report, laid out the way an imagery interpretation report is written.

The reporting step is modelled on the imagery interpretation report (IIR) of joint reconnaissance reporting:
the Initial Phase Interpretation Report (IPIR) carries the results of first-phase, time-dominant exploitation,
and a Supplemental report (SUPIR) follows when more imagery or more time changes the picture. The content
follows the Intelligence Community's analytic standards: what the imagery shows is kept apart from what the
analyst makes of it (ICD 203), every source is described (ICD 206), and uncertainty is stated, using the
imagery analyst's own terms of certainty: possible, probable, confirmed.

Nothing here judges the report. The engine scores the same fields it always has (decision, interpretation,
confidence, cited sources, stated gaps); this module only turns them, and the evidence the simulation
produced, into the message the analyst files.
"""
from __future__ import annotations

# the imagery analyst's term of certainty for each confidence level the engine scores
CERTAINTY = {
    "low": {"term": "POSSIBLE", "icd": "low confidence",
            "means": "consistent with what the imagery shows, but not established"},
    "medium": {"term": "PROBABLE", "icd": "moderate confidence",
               "means": "the weight of the imagery supports it; some doubt remains"},
    "high": {"term": "CONFIRMED", "icd": "high confidence",
             "means": "identified on imagery good enough to be sure"},
}
SUMMARY = {
    "CONFIRMED": "The activity the requirement asks about is present.",
    "CONSISTENT": "Activity consistent with the requirement is present, but what it is has not been identified.",
    "NEGATIVE": "Negative: the activity the requirement asks about is not present. What is there is not a threat.",
    "OTHER_THREAT": "The activity the requirement asks about is not present. A different threat activity is.",
}
SENSOR = {"EO": "electro-optical", "SAR": "imaging radar (SAR)", "RADAR": "maritime radar", "FMV": "full-motion video"}
REFERENCES = [
    "FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the "
    "imagery interpretation report (IIR), carrying the IPIR and the SUPIR",
    "ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from "
    "assumptions and judgments",
    "ICD 206, Sourcing Requirements for Disseminated Analytic Products",
]


def certainty_label(conf: str) -> str:
    c = CERTAINTY[conf]
    return f"{c['term'].title()} ({c['icd']}): {c['means']}"


def precedence(p: dict, turn: int) -> str:
    """How urgently the message is handled: set by the requirement's priority and how close its deadline is."""
    due = p["deadline"] <= turn
    if due and int(p.get("priority", 2)) == 1:
        return "IMMEDIATE"
    return "PRIORITY" if due or int(p.get("priority", 2)) == 1 else "ROUTINE"


def coords(lat: float, lon: float) -> str:
    def part(v, pos, neg, width):
        d = int(abs(v))
        m = int(round((abs(v) - d) * 60))
        if m == 60:
            d, m = d + 1, 0
        return f"{d:0{width}d}{m:02d}{pos if v >= 0 else neg}"
    return f"{part(lat, 'N', 'S', 2)} {part(lon, 'E', 'W', 3)}"


def report_type(version: int) -> tuple[str, str]:
    """(short name, long name) of the report: the first on a requirement is first-phase, later ones supplement it."""
    if version <= 1:
        return "IPIR", "INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"
    return "SUPIR", "SUPPLEMENTAL INTERPRETATION REPORT"


def source_line(engine, x: dict) -> str:
    """One source the way ICD 206 asks for it: what it is, when it was collected, how good it is."""
    a = engine.assets.get(x.get("asset")) or {}
    plat = {"PARTNER": "partner maritime patrol report", "ARCHIVE": "commercial archive image"}.get(
        x.get("asset"), f"{x.get('asset')} ({a.get('type', '').split(' (')[0]})" if a else str(x.get("asset")))
    t = int(x["collected_turn"])
    age = int(x.get("age_turns", engine.turn - t))
    return (f"{x['id']} // {plat} // {SENSOR.get(x.get('sensor'), str(x.get('sensor')).lower())} // collected "
            f"{engine.clock(t)} to {engine.clock(t + 1)}" + (f", {age} period(s) old" if age > 0 else ", this period")
            + f" // source confidence {x.get('confidence', 'unstated')}")


def limitation_options(engine, p: dict, ev: list[dict], cited: list[str]) -> list[str]:
    """Limits the analyst may need to state, drawn from the sources themselves. Offered, never pre-selected:
    deciding which matter is the analyst's job."""
    use = [x for x in ev if x["id"] in cited] or ev
    out = []
    for x in use:
        for lim in x.get("limitations", []):
            out.append(f"{x['id']}: {lim}")
        age = int(x.get("age_turns", 0))
        if age >= 1:
            out.append(f"{x['id']} was collected {age} period(s) ago; the situation may have changed")
    if len(use) == 1:
        out.append("single source: no second sensor has looked at the target")
    if not ev:
        out.append("no imagery is held on this requirement")
    pend = engine.pending_evidence(p["id"])
    if pend:
        out.append("further imagery is ordered and not yet delivered (" + ", ".join(x["id"] for x in pend) + ")")
    seen = []
    for o in out:
        if o not in seen:
            seen.append(o)
    return seen


def compose(engine, p: dict, draft: dict, ev: list[dict], version: int = 1, serial: int | None = None,
            origin: str = "FORWARD GEOINT CELL, LUZON", consumer: str = "INDOPACOM JIOC // J2",
            label: str = "UNCLASSIFIED // FICTIONAL TRAINING CONTENT") -> str:
    """The message as it would be filed, from the analyst's entries and the evidence the simulation produced."""
    from .orbits import sector_geo
    sec = engine.scn["sectors"][p["sector"]]
    lat, lon = sector_geo(engine.scn)[p["sector"]]
    dec, t = draft.get("decision"), engine.turn
    short, long_ = report_type(version)
    head = [label, precedence(p, t), f"DTG: {engine.clock(t + 1)}", f"FM: {origin}", f"TO: {consumer}"]
    ref = f"REF: {p['id']}. {p['question']} (LTIOV {engine.clock(p['deadline'] + 1)})"
    place = f"{sec['name'].upper()} {coords(lat, lon)}"
    if dec == "WITHHOLD":
        return "\n".join(head[:1] + ["NO REPORT SENT", ref,
                                     f"1. {p['id']} is closed without an answer to the consumer.",
                                     f"2. ANALYST'S RECORD. {draft.get('rationale') or '(reason not yet written)'}"])
    if dec == "ESCALATE":
        return "\n".join(head + [f"SUBJ: REQUEST TO EXTEND LTIOV // {p['id']} // {place}", ref,
                                 "1. REQUEST. Extend the latest time information is of value by one period.",
                                 f"2. JUSTIFICATION. {draft.get('rationale') or '(reason not yet written)'}",
                                 "3. COLLECTION. Assets standing down for routine turnaround to be released against "
                                 "this requirement next period."])
    cited = [x for x in ev if x["id"] in (draft.get("cited_evidence") or [])]
    conf, assess = draft.get("confidence"), draft.get("assessment")
    cert = CERTAINTY.get(conf)
    n = serial if serial is not None else version
    lines = head + [f"VIA: {draft.get('channel') or '(channel not chosen)'}",
                    f"SUBJ: {long_} {n:03d} // {p['id']} // {place}", ref]
    lines.append("1. SUMMARY. " + (f"{cert['term']}. " if cert else "(certainty not chosen) ")
                 + (SUMMARY.get(assess) or "(interpretation not chosen)")
                 + (" Reported with the limitations in paragraph 5." if dec == "QUALIFY" else ""))
    lines.append("2. IMAGERY AND SOURCES.")
    lines += [f"   {chr(65 + i)}. {source_line(engine, x)}" for i, x in enumerate(cited)] or \
             ["   NONE CITED. This report rests on no source."]
    lines.append("3. OBSERVATION (what the imagery shows).")
    lines += [f"   {chr(65 + i)}. {x['finding']}" for i, x in enumerate(cited)] or ["   Nothing observed."]
    lines.append("4. ANALYST COMMENT (judgment, not observation). "
                 + (f"Assessed with {cert['icd']}. " if cert else "")
                 + (draft.get("rationale") or "(not yet written)"))
    lines.append("5. LIMITATIONS AND GAPS. " + (draft.get("gaps") or "None stated."))
    lines.append("6. STATUS. " + ("Initial report on this requirement." if version <= 1 else
                                  f"Supplements and supersedes report {version - 1:03d} on this requirement."))
    return "\n".join(lines)
