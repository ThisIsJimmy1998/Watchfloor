"""v10: the tasking deadline pauses off the Exercise tab and carries no giveaway text; the Reyes line edits; the
Exercise tab layout (only the turn above the tabs, status tiles on the Plan step, AI-call stats in the tool trace,
no emojis); a new turn opens on the requirements."""
import json
import re
import time
from pathlib import Path

import pytest
from streamlit.testing.v1 import AppTest

from watchfloor import session as S
from watchfloor.scenario import load_scenario

ROOT = Path(__file__).resolve().parents[1] / "watchfloor"
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\u23F3\u23F8\u23F5\u2B50]")


def _session(tmp_path, monkeypatch, seed=3):
    monkeypatch.setattr(S, "SESSIONS_DIR", tmp_path)
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    s = S.Session(load_scenario(), seed=seed, trainee="v10 test", persist=True)
    s.mark_briefed(skipped=True)
    s.begin_turn()
    s.save()
    return s


def _app(sid):
    at = AppTest.from_file(str(ROOT / "app.py"), default_timeout=120)
    at.query_params["s"] = sid
    at.run()
    assert not at.exception, [x.value for x in at.exception]
    return at


def _md(at):
    return " ".join(str(m.value) for m in at.markdown)


# ------------------------------------------------------------------ 1 · tasking deadline



def test_no_giveaway_text_about_the_clock_anywhere_the_trainee_reads(tmp_path, monkeypatch):
    from watchfloor.cli import RULES
    from watchfloor.scoring import WEIGHTS_CLOCK
    scn = load_scenario()
    texts = [RULES, " ".join(w[3] for w in WEIGHTS_CLOCK), json.dumps(scn["briefing"]),
             (ROOT / "app.py").read_text()]
    for t in texts:
        assert not re.search(r"never changes? (what happens|the simulation)|does not change the simulation|"
                             r"doesn.t affect the simulation|pressure only", t, re.I)


# ------------------------------------------------------------------ 3 · Reyes's lines
def test_reyes_lines_as_requested():
    lines = load_scenario()["briefing"]["lines"]
    j2 = [l["t"] for l in lines if l["s"] == "J2"]
    assert j2[0].startswith("This is Captain Reyes.") and "Analyst, Captain Reyes" not in j2[0]
    assert "He will make that call on what your cell reports." in j2[1] and "on nothing else" not in j2[1]
    assert "More questions will come as the situation develops." in j2[2] and "one at a time" not in j2[2]
    # the briefing is text only since its wording changed: no recorded clip may be offered for a line it does not match
    from watchfloor import viz
    assert all(a is None for a in viz.briefing_audio(lines))


# ------------------------------------------------------------------ 4 · layout
def test_only_the_turn_sits_above_the_tabs_and_stats_moved(tmp_path, monkeypatch):
    s = _session(tmp_path, monkeypatch)
    at = _app(s.id)
    assert not at.metric                                     # no counter strip above the tabs
    md = _md(at)
    assert 'class="ca-head"' in md and "TURN" in md and "1/4" in md
    # the AI-call counts are in the tool trace (stat tiles), not the header
    assert "model calls" in md and "tool calls" in md


def test_status_tiles_live_on_the_plan_step(tmp_path, monkeypatch):
    s = _session(tmp_path, monkeypatch)
    at = _app(s.id)
    next(b for b in at.button if b.label == "Start planning collection").click().run()
    assert not at.exception
    pops = [getattr(x, "proto", None) and x.proto.popover.label for x in at.get("popover")]
    n = len(s.engine.asset_status())
    want = [f"**{n}/{n}** assets ready", "**5/5** aircraft", "**2** escalations left", "**ALL UP** comms"]
    assert pops[:4] == want, pops


def test_a_new_turn_opens_on_the_requirements_and_no_emojis(tmp_path, monkeypatch):
    s = _session(tmp_path, monkeypatch)
    at = _app(s.id)
    assert at.session_state["ex_steps_1_PLANNING"] == "Requirements"
    assert any(b.label == "Start planning collection" for b in at.button)
    page = _md(at) + " ".join(str(c.value) for c in at.caption) + " ".join(b.label for b in at.button) \
        + " ".join(t.label for t in at.tabs) + " ".join(x.label for x in at.expander)
    assert not EMOJI.findall(page), sorted(set(EMOJI.findall(page)))
    next(b for b in at.button if b.label == "Start planning collection").click().run()
    assert not at.exception
    assert at.session_state["ex_steps_1_PLANNING"] == "1 · Plan"
    md = _md(at)
    assert 'class="ca-det group' not in md and "Coverage of your plan".upper() in md.upper()   # v12: no options list
    assert "ALL COLLECTION OPTIONS" not in md.upper() and 'class="mx"' in md


def test_relocation_note_only_when_a_base_is_short(tmp_path, monkeypatch):
    s = _session(tmp_path, monkeypatch)
    at = _app(s.id)
    next(b for b in at.button if b.label == "Start planning collection").click().run()
    assert "A base has lost an aircraft" not in " ".join(str(c.value) for c in at.caption)


def test_status_tiles_survive_losses_and_outages_together(tmp_path, monkeypatch):
    """v10 regression: an aircraft lost and a channel down in the same turn gave two tiles one key (crash)."""
    s = _session(tmp_path, monkeypatch)
    e = s.engine
    e.s["airframe_lost"]["MQ9-1"] = 1
    e.s["standdown"]["MQ9-1"], e.s["standdown_why"]["MQ9-1"] = 99, "lost"
    e.s["comms_down"]["ALTERNATE"] = 1
    e._comms_outage("ALTERNATE", 1, "red")
    e.s["escalations_remaining"] = 0
    s.save()
    at = _app(s.id)
    next(b for b in at.button if b.label == "Start planning collection").click().run()
    assert not at.exception, [x.value for x in at.exception]
    pops = [x.proto.popover.label for x in at.get("popover")][:4]
    assert pops[1] == "**4/5** aircraft" and pops[2] == "**0** escalations left" and pops[3] == "**1** comms down", pops
