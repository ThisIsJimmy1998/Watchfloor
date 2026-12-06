"""The first-turn guide: where to click and what to do, one step at a time.

The guide reads the state of the exercise and shows the hint for the step the analyst is on. It never
acts and never advises on a decision: it explains the controls. It appears on turn one only, and can be
hidden for good.
"""
from __future__ import annotations

STEPS = [
    {"key": "board", "step": "Requirements", "title": "Read your requirements",
     "do": "Each tile is one question from the J2: what to look for, where, how sharp the imagery must be "
           "(identify, classify or target) and when the answer is due. Click a tile to open its detail. The "
           "tile marked DUE NOW comes first.",
     "then": "When you have read them, press Start planning collection."},
    {"key": "plan_pick", "step": "1 · Plan", "title": "Choose collection on the map",
     "do": "Every icon on the map is one way to collect: a satellite pass or an aircraft sortie against one "
           "requirement. The outline tells you if it can answer the question: green meets it, yellow meets it at "
           "some risk, red cannot, grey is unavailable. Hover an icon for its risks; click it to add it to your "
           "plan. The moving cloud is the weather: drag the time bar to see where it will be at each pass.",
     "then": "Add at least one option for the requirement that is due first."},
    {"key": "plan_commit", "step": "1 · Plan", "title": "Give your reasoning and commit",
     "do": "Your plan is listed under the map. Everything you task stands down afterwards, so do not task more "
           "than the requirements need. Write one or two sentences on why you chose this plan.",
     "then": "Press Commit my plan and hear Blue's challenge."},
    {"key": "gate", "step": "2 · Blue & collection gate", "title": "Answer the advisor, then decide",
     "do": "Blue asks about the weak points of your plan; it does not tell you what to do. You can task your "
           "plan as it is, send it back to the map to revise, or ask to see Blue's alternative.",
     "then": "Choose, write your rationale and press Approve tasking. Red then moves and the engine rules."},
    {"key": "happened", "step": "3 · What happened this turn", "title": "See what your collection returned",
     "do": "Each tasking shows its result and why. Open the Operations map tab to replay the turn. New "
           "evidence is attached to its requirement.",
     "then": "Press Go to reports."},
    {"key": "report", "step": "4 · Reports", "title": "Report what the evidence shows",
     "do": "For each requirement that is due, read the evidence, then say what it shows (confirmed, consistent "
           "but not identified, not a threat, or a different threat), how confident you are, and which channel "
           "carries the report. Cite the evidence and state what you have not seen. You can also withhold, or "
           "escalate to buy a turn.",
     "then": "Submit the draft for Blue's challenge, revise if you wish, file it, then press End turn."},
]


def current(phase: str, has_selection: bool, challenged: bool, step_open: str | None) -> dict | None:
    """The hint for where the analyst is now. `step_open`: the Exercise step tab currently open."""
    key = None
    if phase == "PLANNING":
        if challenged:
            key = "gate"
        elif step_open and step_open.startswith("Requirements") and not has_selection:
            key = "board"
        elif not has_selection:
            key = "plan_pick"
        else:
            key = "plan_commit"
    elif phase in ("APPROVAL",):
        key = "gate"
    elif phase == "PRODUCT":
        key = "report" if step_open and step_open.startswith("4") else "happened"
    if key is None:
        return None
    i = next(i for i, s in enumerate(STEPS) if s["key"] == key)
    return {**STEPS[i], "n": i + 1, "of": len(STEPS)}
