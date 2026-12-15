"""Streamlit interface for Watchfloor.

    streamlit run watchfloor/app.py

Same engine, same gates, same audit log as the CLI. The UI only calls Session
methods; it never writes engine state directly. Every gate fails closed.

Flow on screen:
  Landing page (logo, what this is, start or resume) -> spoken animated briefing -> four turns -> outbrief
  The rules are a reference tab ("Rules & orbits"), not a page the trainee must read first.
Each turn (trainee-first), as steps along the top of the Exercise tab:
  Requirements  the dashboard of every requirement
  1 Plan        pick collection on the map or the list, give your reasoning, commit; Blue challenges it
  2 Gate        task your plan, Blue's alternative, or nothing (rationale required), or send the plan back to the
                map to revise it; Blue challenges each revision
                -> Red move, adjudication and narration then run automatically
  3 What happened  results of the turn, the narration and the comms picture (opens by itself)
  4 Reports     draft a report per requirement; Blue challenges the draft; file, revise, withhold or escalate;
                End turn -> the next turn opens on Plan
The engine's own assessment of the evidence is not shown during play; it is revealed in the
outbrief once the exercise is complete.
"""
from __future__ import annotations

import json
import time
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
import streamlit as st

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from watchfloor import assetdata, boarddata, doctrine, mapdata, redview, report, reportfmt, tutorial, viz  # noqa: E402
from watchfloor import uikit as ui  # noqa: E402
from watchfloor import charts  # noqa: E402
from watchfloor import config  # noqa: E402
from watchfloor.agents import LLMClient, check_connection  # noqa: E402
from watchfloor.cli import RULES  # noqa: E402
from watchfloor.engine import ASSESSMENTS, GateError  # noqa: E402
from watchfloor.guardrails import LABEL, GuardrailError  # noqa: E402
from watchfloor.orbits import apply_orbits, default_start, load_cache  # noqa: E402
from watchfloor.scenario import load_scenario, prepare_exercise  # noqa: E402
from watchfloor.scoring import build_aar, format_aar, format_assessment, scorecard, tempo  # noqa: E402
from watchfloor.session import Session  # noqa: E402

from watchfloor import orbits as _orbits  # noqa: E402
_orbits.refresh_if_due()         # weekly: refresh the satellite element sets in the background if they are a week old

_MARK = viz.WEB / "logo_mark.svg"
st.set_page_config(page_title="Watchfloor", layout="wide",
                   page_icon=str(_MARK) if _MARK.exists() else ":material/satellite_alt:")
TAGLINE = "Contested ISR collection trainer"


def narrow_page(px: int = 760, name: str = "landing"):
    """Centre the page in one readable column (the passcode and landing pages only; play uses the full width)."""
    screen(name, px)


def logo(width: str = "min(560px, 100%)", center: bool = True):
    """The logo lockup, or the name in text if the artwork is missing."""
    img = viz.logo_img("logo.svg", width)
    if img:
        st.markdown(f"<div style='display:flex;justify-content:{'center' if center else 'flex-start'};"
                    f"margin:6px 0 2px'>{img}</div>", unsafe_allow_html=True)
    else:
        st.title("Watchfloor")
        st.caption(TAGLINE)

config.ensure_loaded()
_continuous_mode = (st.query_params.get("mode", os.environ.get("WATCHFLOOR_EXPERIENCE", "continuous")) != "trainer"
                    and not st.query_params.get("s"))
# The continuous scene carries its own fictional-exercise label in the header.
# Retain the original banner for the classic trainer without duplicating it.
_banner = (f"<div style='background:#1b5e20;color:white;text-align:center;padding:4px;font-weight:600;"
           f"border-radius:4px'>{LABEL}</div>") if not _continuous_mode else ""
st.markdown(_banner + ui.MOTION_CSS, unsafe_allow_html=True)

# The page helper and the per-screen style sit here on every run, in a box that takes no room (see uikit.MOTION_CSS):
# an element that came and went lower down would shift, and so rebuild, everything after it.
# Each of its three elements is written once a run, in the same order (helper, screen style, scroll marker), and
# never through a placeholder: a placeholder is emptied at the start of every run, which would take the screen's
# style away and put it back, and so replay the screen's fade on every click.
_BOX = st.container(key="wf_helper")
with _BOX:
    ui.run_script(ui.helper_html())
_scroll_sent = False


def screen(name: str, max_width: int | None = None):
    """Declare which screen this run draws (once a run): sets its page width and fades it in when the screen
    changes."""
    _BOX.markdown(ui.screen_css(name, max_width), unsafe_allow_html=True)


_frame_slots: set = set()


def frame_slot(name: str):
    """A fixed, named place for one canvas view (map, board, briefing, asset reference). The page helper keeps the
    place open at the view's last height while its frame is rebuilt, so the page below does not jump."""
    key, i = f"wff_{name}", 2
    while key in _frame_slots:
        key, i = f"wff_{name}_{i}", i + 1
    _frame_slots.add(key)
    return st.container(key=key)


# ------------------------------------------------------------------ access gate
_PASS = config.passcode()
# A browser refresh starts a new Streamlit session. So that a refresh (or a dropped connection) never asks for the
# passcode again, a successful sign-in leaves a cookie holding a keyed hash of the passcode (never the passcode
# itself) for 12 hours; changing the passcode invalidates it.
import hashlib as _hl, hmac as _hm
_TOKEN = _hm.new((_PASS or "").encode(), b"watchfloor-auth-v1", _hl.sha256).hexdigest()[:40] if _PASS else ""
if _PASS and not st.session_state.get("authed"):
    try:
        if _hm.compare_digest(st.context.cookies.get("wf_auth", ""), _TOKEN):
            st.session_state.authed = True
    except Exception:  # pragma: no cover - cookies unavailable (bare mode)
        pass
if _PASS and st.session_state.get("authed"):
    # drawn identically on every run once signed in, so the page layout never shifts (a one-off element here
    # would reset widgets below it, such as an open options panel); identical content is not re-sent
    ui.run_script("<script>(function(){var d=window.parent.document, s=window.parent.location.protocol==='https:'?"
              "'; Secure':''; if (d.cookie.indexOf('wf_auth=" + _TOKEN + "') < 0) d.cookie='wf_auth=" + _TOKEN +
              "; path=/; max-age=43200; SameSite=Lax'+s;})();</script>")
if _PASS and st.session_state.get("authed"):
    viz.sync(f"{st.session_state.get('sess').id if st.session_state.get('sess') else '-'}")
if _PASS and not st.session_state.get("authed"):
    narrow_page(560, "gate")
    with st.container():
        logo("min(440px, 100%)")
        st.markdown("<p style='text-align:center;color:#9fb0c3;margin:0 0 14px'>A collection-management "
                    "training exercise for GEOINT analysts. Enter the access passcode to continue.</p>", unsafe_allow_html=True)
        with st.form("gate", border=False):
            code = st.text_input("Passcode", type="password")
            go = st.form_submit_button("Enter", type="primary", width="stretch")
        if go:
            if code == _PASS:
                st.session_state.authed = True
                st.rerun()
            st.error("Wrong passcode.")
    st.stop()


# Continuous operations is the default. Explicit trainer links and saved legacy
# session URLs keep their original workflow, gates and model integrations.
if _continuous_mode:
    from watchfloor.continuous_app import run as run_continuous
    run_continuous()

BYOK = {   # provider -> (base URL, suggested model)
    "Anthropic": ("https://api.anthropic.com/v1", "claude-sonnet-5-5"),
    "OpenAI": ("https://api.openai.com/v1", "gpt-4o-mini"),
    "OpenRouter": ("https://openrouter.ai/api/v1", "anthropic/claude-sonnet-4.5"),
}


def get_client():
    """The model client for this browser session: the visitor's own key if they entered one, otherwise the
    key the deployment was configured with (.env), otherwise none."""
    u = st.session_state.get("user_llm")
    if u:
        return LLMClient(u["base_url"], u["key"], u["model"],
                         max_calls=config.llm_settings()["max_calls"] or 300)
    return LLMClient.from_env()


def llm_status():
    try:
        c = get_client()
    except GuardrailError as ex:
        return None, f"Model endpoint refused: {ex}"
    if c is None:
        return None, "No model configured: " + config.llm_settings()["reason"]
    return c, f"{c.model} @ {c.host}" + (" (your key, this session only)" if st.session_state.get("user_llm") else "")


def byok_panel(where, sess=None):
    """Let a visitor run the AI roles on their own API key. The key stays in this browser session's memory:
    it is not written to disk, to a saved exercise or to the audit log."""
    on = where.toggle("Use my own API key", key="byok_on", value=bool(st.session_state.get("user_llm")),
                      help="Runs Blue, Red and the White Cell on a live model with a key you supply, for this "
                           "browser session only.")
    if not on:
        if st.session_state.pop("user_llm", None):
            st.session_state.pop("llm_check", None)
            st.rerun()
        return
    prov = where.selectbox("Provider", list(BYOK), key="byok_provider")
    model = where.text_input("Model", value=BYOK[prov][1], key=f"byok_model_{prov}",
                             help="Any model at this provider that supports function calling.")
    key = where.text_input("API key", type="password", key="byok_key", placeholder="paste your key")
    c1, c2 = where.columns(2)
    if c1.button("Connect", key="byok_connect", type="primary", width="stretch", disabled=not key.strip()):
        try:
            client = LLMClient(BYOK[prov][0], key.strip(), model.strip() or BYOK[prov][1])
            with st.spinner("Calling the model…"):
                res = check_connection(client)
        except Exception as ex:
            res = {"ok": False, "detail": str(ex), "models": []}
        st.session_state.llm_check = res
        if res["ok"]:
            st.session_state.user_llm = {"base_url": BYOK[prov][0], "key": key.strip(),
                                         "model": model.strip() or BYOK[prov][1]}
            if sess is not None:
                sess.attach_client(get_client())
                sess.save()
            st.rerun()
    if c2.button("Forget key", key="byok_forget", width="stretch", disabled=not st.session_state.get("user_llm")):
        st.session_state.pop("user_llm", None)
        st.session_state.pop("llm_check", None)
        st.session_state.byok_on = False
        if sess is not None:
            sess.attach_client(LLMClient.from_env())
            sess.save()
        st.rerun()
    where.caption("Your key is held in this browser session's memory only. It is never written to disk, to a saved "
                  "exercise or to the audit log, and it is sent only to the provider you chose. You pay that "
                  "provider for the calls: a full exercise is roughly 70 model steps.")


def agent_status_panel(where, sess=None):
    """Whether the three AI roles are running on a live model, and a one-click check that says why not."""
    c, desc = llm_status()
    live = c is not None and (sess is None or sess.llm)
    chk = st.session_state.get("llm_check")
    tone = "#3fb950" if (live and (chk is None or chk["ok"])) else "#f0b429"
    state = ("Live model" if live else "Scripted stand-ins") if not (chk and live and not chk["ok"]) else "Not reachable"
    where.markdown(f"<div style='font-size:12px;line-height:1.5;margin:2px 0 6px'><span style='display:inline-block;"
                   f"width:8px;height:8px;border-radius:50%;background:{tone};margin-right:6px'></span>"
                   f"<b>AI roles: {state}</b><br><span style='color:#9fb0c3'>{ui.esc(desc)}</span></div>",
                   unsafe_allow_html=True)
    if sess is not None and c is not None and not sess.llm:
        where.caption("This exercise was started with live agents switched off. Start a new exercise to use them.")
    if sess is not None and sess.llm and sess.degraded:
        where.caption(f"{len(sess.degraded)} step(s) in this exercise fell back to a scripted stand-in. Most "
                      f"recent: {ui.esc(sess.degraded[-1].replace('[DEGRADED] ', ''))}")
    if where.button("Test the model connection", key="llm_check_btn", width="stretch",
                    help="Makes one small real call with a tool, which is what the AI roles need to work."):
        with st.spinner("Calling the model…"):
            st.session_state.llm_check = chk = check_connection()
    if chk:
        (where.success if chk["ok"] else where.error)(chk["detail"])
        if chk.get("models"):
            where.caption("Models this key can use include: " + ", ".join(chk["models"][:12]))
    if c is None:
        where.caption("Without a model every AI role runs as a labelled scripted stand-in. To run them live, "
                      "switch on **Use my own API key** below, or set LLM_API_KEY, LLM_BASE_URL and LLM_MODEL in "
                      "the .env file beside the app and restart.")
    byok_panel(where, sess)


def scroll_to_steps():
    """Ask the next run to bring the step bar to the top of the window (after a change of step)."""
    st.session_state.scroll_steps = True


def _apply_scroll():
    """Streamlit keeps the scroll position across a rerun, so after a long form the page can open at the bottom
    of the next step. When a step changes, scroll the main area back to the step bar."""
    global _scroll_sent
    if _scroll_sent:                            # once a run; a request made later in the run goes out with the next
        return
    _scroll_sent = True
    if st.session_state.pop("scroll_steps", False):
        import secrets
        st.session_state["scroll_tok"] = secrets.token_hex(4)       # a new token is the request (see uikit helper)
    _BOX.markdown(ui.scroll_marker(st.session_state.get("scroll_tok", "0")), unsafe_allow_html=True)


def _hide_guide():
    """Runs before the page is drawn again, so the sidebar switch (which also holds this setting) is turned off
    with it: otherwise the switch, still on, would turn the guide straight back on."""
    s_ = st.session_state.get("sess")
    if s_ is not None:
        s_.meta["tutorial"] = False                  # noqa: the literal form is kept for readers: sess.meta["tutorial"] = False
        s_.save()
    st.session_state["guide_toggle"] = False


def flash(kind, text):
    st.session_state.setdefault("msgs", []).append((kind, text))


def guarded(fn, *a, **kw):
    try:
        return fn(*a, **kw)
    except (GateError, GuardrailError) as ex:
        flash("error", f"Gate refused: {ex}")
    except Exception as ex:  # pragma: no cover - surfaced, never swallowed silently
        flash("error", f"{type(ex).__name__}: {ex}")
    return None


def adopt(sess: Session):
    st.session_state.update(sess=sess, whatif=None, show_briefing=False, pending_toggle=None, pir_focus=None)
    st.query_params["s"] = sess.id


def new_session(seed, orbit_mode, start, use_llm, red_policy, name):
    scn = load_scenario()
    if orbit_mode != "off":
        scn = apply_orbits(scn, orbit_mode, start)
    scn = prepare_exercise(scn, seed, load=st.session_state.get("exercise_load", "standard"))   # the seed draws the requirements, weather and events
    client = get_client() if use_llm else None
    sess = Session(scn, seed=seed, client=client, red_policy=red_policy, trainee=name.strip() or "anonymous",
                   persist=True)
    sess.meta["tutorial"] = bool(st.session_state.get("want_guide", True))
    sess.save()                            # the first turn opens once the briefing has been heard
    adopt(sess)


def resume_session(code: str):
    try:
        adopt(Session.load(code.strip().lower(), get_client()))
        return True
    except (GateError, OSError, ValueError, KeyError) as ex:
        flash("error", f"Could not resume session: {ex}")
        return False


# a browser refresh keeps ?s=<code> in the address bar: pick the saved session back up
if "sess" not in st.session_state and st.query_params.get("s"):
    if not resume_session(st.query_params["s"]):
        del st.query_params["s"]
        st.query_params["mode"] = "trainer"

def saved_runs() -> list[dict]:
    """Every saved exercise, newest first, with a label a person can recognise."""
    from zoneinfo import ZoneInfo
    # reading every save on every click is wasted work: the list is kept until a save is written, added or deleted
    stamp = Session.saved_stamp()
    kept = st.session_state.get("saved_runs_kept")
    if kept and kept[0] == stamp:
        return kept[1]
    out = []
    for r in Session.list_saved():
        if not str(r.get("id", "")).isalnum():
            continue
        when = datetime.fromtimestamp(r.get("updated") or r.get("created") or 0, ZoneInfo("America/New_York"))
        where = "complete" if r.get("phase") == "COMPLETE" else f"turn {r.get('turn') or 1}"
        out.append({"id": r["id"], "label": f"{r.get('trainee') or 'anonymous'} · {where} · "
                                            f"{when.strftime('%b %d, %I:%M %p')} ET · {r['id']}"})
    st.session_state.saved_runs_kept = (stamp, out)
    return out


def start_exercise(name, seed, orbit_mode, start, use_llm, red_policy):
    with st.spinner("Building the scenario…"):
        guarded(new_session, seed, orbit_mode, start, use_llm, red_policy, name)
    st.session_state.pop("seed_default", None)
    st.session_state.pop("seed_input", None)
    st.rerun()


def setup_options(where):
    """Seed, orbit source, model and Red policy. Sensible defaults: most trainees never open this."""
    if "seed_default" not in st.session_state:        # a fresh draw for every new exercise
        import random
        st.session_state.seed_default = random.SystemRandom().randint(1, 9999)
    seed = where.number_input("Seed", 0, 10_000, st.session_state.seed_default, key="seed_input",
                              help="Fixes the White Cell's draw (which requirements are injected and when, and which "
                                   "are not what they seem) and every dice roll. A new one is picked for each "
                                   "exercise; type a number to replay a particular exercise.")
    where.selectbox("Requirement load", ["standard", "heavy"], key="exercise_load",
                    format_func={"standard": "Standard: six requirements (three to start, three injected)",
                                 "heavy": "Heavy: eight requirements (four to start, four injected)"}.get,
                    help="Heavy gives more requirements than thirteen collectors with stand-down times can cover "
                         "well. You will have to decide which requirements get your best assets, which get a "
                         "second-best look and which you accept risk on.")
    orbit_mode = where.selectbox("Satellite windows", ["cached", "live", "off"],
                                 format_func={"cached": "Orbits: stored CelesTrak elements (refreshed weekly)",
                                              "live": "Orbits: fetch from CelesTrak now",
                                              "off": "Scripted pass schedule (no orbits)"}.get)
    start = None
    if orbit_mode != "off":
        d = where.date_input("Exercise start (00Z)", default_start(load_cache()).date(),
                             help="Keep within a few days of the TLE epochs; older geometry is flagged stale and falls back.")
        start = datetime(d.year, d.month, d.day, tzinfo=timezone.utc)
    _c, _desc = llm_status()
    has_key = _c is not None
    use_llm = where.checkbox("Live LLM agents (real model + tool calls)", value=has_key, disabled=not has_key,
                             help="Set LLM_API_KEY, LLM_BASE_URL and LLM_MODEL in .env before launching."
                             if not has_key else _desc)
    where.caption(("Model ready: " if has_key else "No model: ") + _desc)
    red_policy = where.selectbox("Red cell", ["agent", "rules"], format_func={"agent": "Red LLM agent",
                                                                                "rules": "Rule-based Red"}.get)
    return seed, orbit_mode, start, use_llm, red_policy


in_exercise = "sess" in st.session_state
with st.sidebar:
    if st.button("Open continuous operations", key="trainer_to_continuous", width="stretch"):
        st.query_params["mode"] = "continuous"
        st.query_params.pop("s", None)
        if st.session_state.get("continuous_sid"):
            st.query_params["live"] = st.session_state.continuous_sid
        st.rerun()
    _mark = viz.logo_img("logo_mark.svg", "54px", "")
    if _mark:
        st.markdown(f"<div style='display:flex;align-items:center;gap:10px;margin:-6px 0 8px'>{_mark}"
                    f"<div><div style='font-weight:700;letter-spacing:.6px'>WATCHFLOOR</div>"
                    f"<div style='font-size:11px;color:#9fb0c3'>{TAGLINE}</div></div></div>", unsafe_allow_html=True)
    if in_exercise:
        st.header("Exercise")
        with st.expander("Start a new exercise"):
            name = st.text_input("Your name", key="trainee_name", placeholder="recorded with your decisions")
            _setup = setup_options(st)
            if st.button("Start new exercise", type="primary", width="stretch"):
                start_exercise(name, *_setup)
    with st.expander("Resume a saved exercise"):
        saved = saved_runs()
        if saved:
            pick = st.selectbox("Saved exercises", [r["id"] for r in saved], index=None,
                                placeholder=f"Choose one of {len(saved)} saved exercise(s)…",
                                format_func=lambda sid: next(r["label"] for r in saved if r["id"] == sid),
                                key="resume_pick", help="Newest first: name, where it stopped, when it was last "
                                                        "saved, and its session code.")
        else:
            pick = None
            st.caption("No saved exercises yet.")
        code = st.text_input("…or type a session code", key="resume_code", placeholder="8 characters")
        if st.button("Resume", width="stretch", disabled=not (pick or code)):
            resume_session(code or pick)
            st.rerun()
    if saved:
        with st.expander("Delete saved exercises"):
            cur_id = st.session_state.sess.id if in_exercise else None
            opts_del = [r["id"] for r in saved if r["id"] != cur_id]
            lab = {r["id"]: r["label"] for r in saved}
            gone = st.multiselect("Choose the exercises to delete", opts_del, key="delete_pick",
                                  format_func=lambda sid: lab.get(sid, sid), placeholder="Nothing selected",
                                  help="Deletes the save and its audit log for good. The exercise you have open "
                                       "is not offered.")
            sure = st.checkbox(f"Yes, delete {len(gone)} exercise(s) permanently", key="delete_sure",
                               disabled=not gone)
            if st.button("Delete selected", width="stretch", disabled=not (gone and sure)):
                done = Session.delete_saved(gone)
                st.session_state.msgs = st.session_state.get("msgs", []) + [
                    ("success", f"Deleted {len(done)} saved exercise(s): {', '.join(done)}.")]
                for k in ("delete_pick", "delete_sure", "resume_pick"):
                    st.session_state.pop(k, None)
                st.rerun()
    if in_exercise and st.session_state.sess.engine.scn.get("briefing"):
        # set before the page is drawn again, so the click costs one run, not two
        st.button("Replay the briefing", width="stretch",
                  on_click=lambda: st.session_state.update(show_briefing=True))
    if in_exercise and st.session_state.sess.engine.turn <= 1:
        _g = st.toggle("First-turn guide", value=bool(st.session_state.sess.meta.get("tutorial")), key="guide_toggle",
                       help="Step-by-step hints for the first turn: where to click and what to do.")
        if _g != bool(st.session_state.sess.meta.get("tutorial")):
            st.session_state.sess.meta["tutorial"] = _g
            st.session_state.sess.save()
    st.divider()
    with st.expander("AI agent status"):
        agent_status_panel(st, st.session_state.sess if in_exercise else None)
    _ipass = config.instructor_passcode()
    _unlocked = not _ipass or st.session_state.get("instructor_ok", False)
    instructor = st.toggle("Instructor view", value=False, disabled=not _unlocked,
                           help="Shows Red provenance, override controls and the session comparison. "
                                "Hide this from the trainee." + ("" if _unlocked else " Locked: enter the "
                                                                 "instructor passcode below."))
    if not _unlocked:
        with st.form("instructor_gate", border=False):
            _try = st.text_input("Instructor passcode", type="password", key="instructor_code",
                                 label_visibility="collapsed", placeholder="Instructor passcode")
            if st.form_submit_button("Unlock instructor view", width="stretch"):
                if _hm.compare_digest(_try.encode(), _ipass.encode()):
                    st.session_state.instructor_ok = True
                    st.rerun()
                st.error("Wrong instructor passcode.")

if not in_exercise:
    # ------------------------------------------------------------ landing page
    for kind, text in st.session_state.pop("msgs", []):
        getattr(st, kind)(text)
    narrow_page(760)
    with st.container():
        logo()
        st.markdown(
            "<p style='text-align:center;font-size:17px;margin:10px 0 2px'>A South China Sea crisis. Four six-hour "
            "reporting periods. You are the collection manager.</p>"
            "<p style='text-align:center;color:#9fb0c3;margin:0 0 16px'>You task the satellites and the uncrewed "
            "aircraft and you sign every report. Three AI roles work the problem with you: "
            "<b style='color:#4fc3f7'>Blue</b> questions your plans, <b style='color:#ff6b6b'>Red</b> contests "
            "your collection and communications, and the <b style='color:#e6edf3'>White Cell</b> adjudicates and "
            "narrates. Every decision is yours.</p>",
            unsafe_allow_html=True)
        with st.container(border=True):
            name = st.text_input("Your name", key="trainee_name", placeholder="recorded with your decisions")
            with st.expander("Exercise options (seed, orbits, model): the defaults are fine"):
                _setup = setup_options(st)
            st.checkbox("Show the first-turn guide (where to click and what to do)", value=True, key="want_guide",
                        help="Step-by-step hints through your first turn. You can hide them at any time.")
            if st.button("Start new exercise", type="primary", width="stretch"):
                start_exercise(name, *_setup)
        st.caption("A short briefing comes first; it covers what you need to begin. The full rules stay one click "
                   "away in the **Rules & orbits** tab throughout the exercise. To pick up a saved exercise, use "
                   "**Resume a saved exercise** in the sidebar.")
    st.stop()

sess: Session = st.session_state.sess
e = sess.engine
scn = e.scn
m = scn["meta"]

# ---------------------------------------------------------------- briefing (straight after Start, before play)
if scn.get("briefing") and (not sess.meta.get("briefed") or st.session_state.get("show_briefing")):
    first = not sess.meta.get("briefed")
    screen("briefing")
    with frame_slot("briefing"):
        val = viz.briefing(viz.briefing_payload(scn), key=f"briefing_{sess.id}_{int(first)}")
    done = isinstance(val, dict) and val.get("type") == "briefing_done" \
        and val.get("nonce") != st.session_state.get("briefing_nonce")
    c1, c2 = st.columns([4, 1])
    c1.caption("Space or Enter for the next line, Left to go back, Esc to skip. The same information is in the "
               "**Rules & orbits** tab during play.")
    if c2.button("Skip briefing ▶" if first else "Close briefing ▶", width="stretch") or done:
        if done:
            st.session_state.briefing_nonce = val.get("nonce")
        sess.mark_briefed(skipped=not done or bool(val.get("skipped")))
        st.session_state.show_briefing = False
        st.rerun()
    st.stop()
screen("play")

# ---------------------------------------------------------------- instructor
hold_red = False
if instructor:
    with st.sidebar:
        st.subheader("Instructor controls")
        r = st.text_input("Reason", key="instr_reason")
        hold_red = st.toggle("Hold after Red's move for review", key="hold_red",
                             help="Stops before adjudication so you can strike a Red action.")
        c1, c2 = st.columns(2)
        if c1.button("Pause", width="stretch"):
            e.instructor_pause(r or "instructor pause")
            sess.save()
        if c2.button("Resume play", width="stretch"):
            e.instructor_resume(r or "resume")
            sess.save()
        if e.phase == "ADJUDICATION" and e.s["red_actions"]:
            idx = st.selectbox("Strike Red action", range(len(e.s["red_actions"])),
                               format_func=lambda i: f"{e.s['red_actions'][i]['type']} -> {e.s['red_actions'][i]['target']}")
            if st.button("Override (remove) Red action"):
                guarded(e.instructor_override_red, idx, None, r)
                sess.save()
        if e.phase == "PRODUCT" and e.s["collections"]:
            ti = st.selectbox("Rule on collection", range(len(e.s["collections"])),
                              format_func=lambda i: f"{e.s['collections'][i]['task_id']} {e.s['collections'][i]['result']}")
            ok = st.radio("Ruling", ["success", "fail"], horizontal=True)
            if st.button("Override collection result"):
                guarded(e.instructor_override_collection, ti, ok == "success", r)
                sess.save()
        st.caption(f"Audit log: {sess.log_path}")

# no-choice steps advance on their own: a turn that has not been opened yet opens now
if e.phase == "PIR_ISSUE" and not e.s["paused"]:
    with st.spinner("Opening the turn…"):
        guarded(sess.begin_turn)


# ---------------------------------------------------------------- live agent activity
def with_agents(label: str, fn, *a, **kw):
    """Run an agent step, streaming its real tool calls to the page while the trainee waits."""
    with st.status(label, expanded=True) as box:
        seen_red = []

        def cb(role, ev):
            if ev["type"] != "tool":
                return
            if role == "red" and not instructor:
                if not seen_red:
                    seen_red.append(1)
                    box.write(":material/radio_button_checked: **Red** cell is acting on what it can observe (details are instructor-only)")
                return
            icon = {"blue": ":material/smart_toy: **Blue**", "red": ":material/radio_button_checked: **Red**",
                    "white": ":material/gavel: **White Cell**"}.get(role, role)
            box.write(f"{icon} → `{ev['name']}` " + (":material/check:" if ev["ok"] else ":material/close: rejected by the engine, retrying"))
        sess.on_event(cb)
        try:
            out = guarded(fn, *a, **kw)
        finally:
            sess.on_event(None)
        box.update(label=label + " done", state="complete", expanded=False)
    return out


# the outbrief is prepared once, as soon as the exercise is complete
if e.phase == "COMPLETE" and "debrief" not in sess.meta:
    with_agents("The White Cell is preparing your outbrief…", sess.debrief)


def assessment():
    """Engine-computed final assessment, cached until the log changes."""
    key = (sess.id, len(e.log.records), e.phase)
    if st.session_state.get("fa_key") != key:
        st.session_state.fa, st.session_state.fa_key = sess.debrief(), key
    return st.session_state.fa


# ---------------------------------------------------------------- plan picks (shared by the map and the list)
ms_key = f"plan_ms_{e.turn}"
planning = e.phase == "PLANNING"


def _view_value(key: str) -> dict:
    """What a canvas view last sent (a click), read from the session before the view is drawn. Reading it here,
    at the top of the run, is what lets one click cost one run: the page is drawn once, already updated."""
    v = st.session_state.get(key)
    return v if isinstance(v, dict) else {}


_v = _view_value(f"pirboard_ex_{e.turn}_{e.phase}")
if _v.get("type") == "select_pir" and _v.get("nonce") != st.session_state.get("board_nonce"):
    st.session_state.board_nonce = _v.get("nonce")
    st.session_state.pir_focus = _v.get("pir")
for _slot in ("ex", "ops"):
    _v = _view_value(f"opsmap_{_slot}_{e.turn}_{e.phase}")
    if _v.get("type") == "toggle" and planning and _v.get("nonce") != st.session_state.get(f"nonce_{_slot}"):
        st.session_state[f"nonce_{_slot}"] = _v.get("nonce")
        st.session_state.pending_toggle = _v.get("key")
if planning:
    _opts = e.turn_options()
    by_key = {o["key"]: o for o in _opts}
    feasible = [o["key"] for o in _opts if o["status"] != "infeasible"]
    # after a refresh or resume, start from the plan the trainee last committed
    st.session_state.setdefault(ms_key, [f"{i['option_id']}|{i['pir']}" for i in sess.ui.get("plan_items", [])])
    cur = [k for k in st.session_state[ms_key] if k in feasible]
    tog = st.session_state.pop("pending_toggle", None)
    if tog and tog in by_key:                      # a click on the map, applied before any widget is drawn
        o = by_key[tog]
        if o["status"] == "infeasible":
            flash("warning", f"[{o['n']}] {o['label']} is not available: {o['tradeoff']}")
        elif tog in cur:
            cur.remove(tog)
        else:
            _, rej = e.validate_plan([{"option_id": k.split("|")[0], "pir": k.split("|")[1]} for k in cur + [tog]])
            if rej:
                flash("warning", f"Cannot add [{o['n']}] {o['label']}: {rej[-1]['reason']}")
                st.session_state.map_notice = f"Cannot add [{o['n']}]: {rej[-1]['reason']}"
            else:
                cur.append(tog)
    st.session_state[ms_key] = cur


def map_view(payload: dict, slot: str):
    """Draw the operations map; a click on an option icon is queued and applied on the next run."""
    # keyed by turn and phase for the same reason as the requirements board (see requirements_board)
    with frame_slot(f"map_{slot}"):
        val = viz.ops_map(payload, key=f"opsmap_{slot}_{e.turn}_{e.phase}")
    # normally already applied at the top of the run (see _view_value); this is the fallback for a first draw
    if isinstance(val, dict) and val.get("type") == "toggle" and planning \
            and val.get("nonce") != st.session_state.get(f"nonce_{slot}"):
        st.session_state[f"nonce_{slot}"] = val.get("nonce")
        st.session_state.pending_toggle = val.get("key")
        st.rerun()


def focus_pir():
    """The requirement selected on the board (kept only while it is still on the board)."""
    f = st.session_state.get("pir_focus")
    return f if f in {p["id"] for p in e.all_pirs()} else None


def plan_map(slot: str):
    pl = mapdata.plan_payload(e, st.session_state.get(ms_key, []), focus=focus_pir())
    pl["notice"] = st.session_state.pop("map_notice", "") if slot == "ex" else ""
    if e.turn == 1 and sess.meta.get("tutorial") and not st.session_state.get(ms_key) and planning:
        due = sorted(e.open_pirs(), key=lambda p: (p["deadline"], p["priority"]))[:1]
        keys = [o["key"] for o in pl.get("options", []) if due and o.get("pir") == due[0]["id"]
                and o.get("match") == "green"]
        keys = keys or [o["key"] for o in pl.get("options", []) if o.get("match") == "green"]
        pl["tutorial"] = {"keys": keys, "text": "Click an outlined icon to add it to your plan"}
    map_view(pl, slot)


# ---------------------------------------------------------------- header
# Only the operation and the turn sit above the tabs: the trainee's eye should land on the requirements, not on
# counters. Asset, aircraft, escalation and comms status live on the Plan step; AI-call counts in the tool trace.
_air = scn["airborne_assets"]
_status = {a["id"]: a for a in e.asset_status()}
_lost = [a["id"] for a in _air if _status[a["id"]]["state"] == "lost"]
_repair = [a["id"] for a in _air if _status[a["id"]]["state"] == "repair"]
_ready = [k for k, v in _status.items() if v["state"] == "ready"]
STATE_NAME = {"ready": "ready", "turnaround": "standing down", "repair": "in repair", "relocating": "moving base",
              "checkout": "offline (interference)", "retask": "on other national tasking", "lost": "LOST"}
_ext = e.turn > m["max_turn"]
_turn_txt = f"{min(e.turn, m['max_turn'])}/{m['max_turn']}" + ("+1" if _ext else "")
st.markdown(ui.CSS, unsafe_allow_html=True)
st.markdown(f'<div class="ca-head"><span class="op">{ui.esc(m["title"])}</span>'
            f'<span class="turn" title="{"An escalation has opened one extra turn." if _ext else "Reporting periods"}">'
            f'<span>TURN</span><b>{_turn_txt}</b>'
            f'<span>{ui.esc(mapdata.clock_label(scn, max(e.turn, 1)))}</span></span></div>', unsafe_allow_html=True)
_legacy = e.legacy_slots()
_cl = sess.blue.session.client
# Notices come and go. They are drawn inside a slot that is always present (and takes no room when empty), so a
# notice appearing or clearing never shifts the tabs below it: a shift would rebuild the map and the board.
with st.container(key="wfs_msgs"):
    if _legacy is not None:
        st.caption("This exercise was started under the earlier rules and keeps them: a fixed number of tasking "
                   f"slots per turn ({_legacy} this turn) and {e.s.get('national_remaining')} national allocation(s) left.")
    if e.s["paused"]:
        st.error(f"Play paused by instructor: {e.s['pause_reason']}", icon=":material/pause_circle:")
    for dgr in sess.degraded[-3:]:
        st.warning(dgr)
    for kind, text in st.session_state.pop("msgs", []):
        getattr(st, kind)(text)
st.session_state.msgs = []

TAB_LABELS = {"ex": ":material/assignment: Exercise", "map": ":material/map: Operations map",
              "assets": ":material/flight: Asset info", "tools": ":material/memory: Agent tool trace",
              "aar": ":material/military_tech: Outbrief", "log": ":material/receipt_long: Audit log",
              "rules": ":material/menu_book: Rules & orbits"}
_top_key = "top_tab"
if "goto_tab" in st.session_state:                     # a button elsewhere asked for a tab (e.g. watch the replay)
    st.session_state[_top_key] = TAB_LABELS[st.session_state.pop("goto_tab")]
if instructor:                                         # the Red Cell tab exists only in the instructor view
    TAB_LABELS = {k: v for k, v in list(TAB_LABELS.items())[:4]} | {"red": ":material/visibility: Red Cell"} \
        | {k: v for k, v in list(TAB_LABELS.items())[4:]}
if st.session_state.get(_top_key) not in TAB_LABELS.values():
    st.session_state.pop(_top_key, None)
_tabs = dict(zip(TAB_LABELS, st.tabs(list(TAB_LABELS.values()), key=_top_key, on_change="rerun")))
tab_ex, tab_map, tab_assets, tab_tools, tab_aar, tab_log, tab_rules = (
    _tabs[k] for k in ("ex", "map", "assets", "tools", "aar", "log", "rules"))
tab_red = _tabs.get("red")

SENSOR_NAME = {"EO": "Optical", "SAR": "Radar imaging (SAR)", "RADAR": "Surface-search radar"}
pct = lambda x: f"{int(round(x * 100))}%"


def requirements_board(slot: str = "ex"):
    """The requirements dashboard: one clickable tile per PIR with its deadline, collection, evidence and report.

    A click selects a requirement. The selection is applied on the next run, before anything is drawn, so the
    map (which dims the other requirements' options) and the board never disagree.
    """
    plan_keys = st.session_state.get(ms_key, []) if planning else []
    # The key changes with the turn and phase. Streamlit reloads a component's frame when the page around it is
    # rearranged, sends the new data before the reloaded frame can listen, and never resends: a blank board.
    # A new key gives a new frame, which Streamlit waits for.
    with frame_slot(f"board_{slot}"):
        val = viz.pir_board(boarddata.board_payload(e, focus_pir(), plan_keys),
                            key=f"pirboard_{slot}_{e.turn}_{e.phase}")
    if isinstance(val, dict) and val.get("type") == "select_pir" \
            and val.get("nonce") != st.session_state.get("board_nonce"):
        st.session_state.board_nonce = val.get("nonce")
        if val.get("pir") != st.session_state.get("pir_focus"):
            st.session_state.pir_focus = val.get("pir")
            st.rerun()


def comms_cards(always: bool = False):
    """Channel status as a row of chips; every outage as a card that opens to what happened, its effect and
    when it is expected back."""
    pic = e.comms_picture()
    down = [c for c in pic if not c["up"]]
    for c in down:
        o = c["outage"]
        head = (f'{ui.icon("comms_off", 18)}<span>{ui.esc(c["channel"])} · {ui.esc(c["name"])}</span>'
                f'{ui.chip("DOWN", "bad")}' + (f'<span class="ca-sub">{ui.esc(o["title"])}</span>' if o else ""))
        body = ui.kv([("What happened", ui.esc(o["how"])), ("Effect", ui.esc(o["effect"])),
                      ("Outlook", ui.esc(o["restore"]))]) if o else ""
        st.markdown(ui.details(head, body, "bad", open_=True) if body else ui.card(head, tone="bad"),
                    unsafe_allow_html=True)
    if always or down:
        st.markdown('<div class="ca-row">' + "".join(
            ui.chip(f"{c['channel']} " + ("UP" if c["up"] else "DOWN")
                    + (f" · +{c['delay']} turn" if c["delay"] else ""), "ok" if c["up"] else "bad") for c in pic)
            + "</div>", unsafe_allow_html=True)


comms_block = comms_cards


def option_line(o):
    return f"[{o['n']}] {o['label']} → {o['pir']} ({o['risk']})"


def _risk_chips(o) -> str:
    out = []
    if o.get("cloud_risk"):
        out.append(ui.chip(f"cloud {pct(o['cloud_risk'])}", ui.risk_tone(o["cloud_risk"])))
    if o.get("engagement_risk"):
        out.append(ui.chip(f"engagement {pct(o['engagement_risk'])}", ui.risk_tone(o["engagement_risk"])))
    if o.get("bump_risk"):
        out.append(ui.chip(f"vendor bump {pct(o['bump_risk'])}", ui.risk_tone(o["bump_risk"])))
    return "".join(out) or ui.chip("no weather or engagement risk", "ok")


MATCH_WORD = {"green": ("meets it", "ok"), "yellow": ("meets it, at risk", "warn"), "red": ("cannot meet it", "bad"),
              "grey": ("unavailable", "dim")}


def _match(o) -> dict:
    return o.get("match") or e.match(o)


def match_chip(o) -> str:
    m = _match(o)
    w, tone = MATCH_WORD[m["colour"]]
    return ui.chip(w, tone + " ring")


def _can_text(o) -> str:
    m = _match(o)
    if m["can"]:
        return f"can {m['can']}" + ("" if m["meets"] or m["colour"] == "grey" else f"; {o['pir']} needs {m['level']}")
    return f"cannot {m['level']}: " + ("too coarse" if o["sensor"] == "EO" else "radar shows size, shape and movement only")


def triage_line(opts: list, sel: set) -> str:
    """One line above the matching table: what is due and uncovered, what cannot be answered at all this period,
    and how much of the ready force the plan commits. Facts only: it does not say what to task."""
    chips = []
    by_pir = {}
    for o in opts:
        by_pir.setdefault(o["pir"], []).append(o)
    for p_ in sorted(e.open_pirs(), key=lambda p: (p["deadline"], p["priority"])):
        mine = [o for o in by_pir.get(p_["id"], []) if o["key"] in sel]
        can = [o for o in by_pir.get(p_["id"], []) if o["status"] != "infeasible" and _match(o)["meets"]]
        due = p_["deadline"] == e.turn
        if not can:
            chips.append(ui.chip(f"{p_['id']}: no collector can answer it this period", "bad" if due else "dim"))
        elif due and not any(_match(o)["meets"] for o in mine):
            chips.append(ui.chip(f"{p_['id']} due now: nothing tasked that can answer it", "bad"))
        elif not mine and p_["deadline"] == e.turn + 1:
            chips.append(ui.chip(f"{p_['id']} due next period: not yet tasked", "warn"))
    ready = {o["asset"] for o in opts if o["status"] != "infeasible"}
    used = {o["asset"] for o in opts if o["key"] in sel}
    chips.append(ui.chip(f"{len(used)} of {len(ready)} ready collectors tasked", "blue"))
    if used:
        chips.append(ui.chip("what you task now stands down afterwards", "dim"))
    return f'<div class="ca-triage">{ui.icon("plan", 15)}<b>Triage</b>{"".join(chips)}</div>'


def match_matrix(opts: list, sel: set) -> str:
    """Requirements down the side, this turn's collectors across the top: each cell is the map's outline colour.
    The analyst still reads each collector's detail before choosing; this shows where the answers are."""
    pirs = e.open_pirs()
    assets = []
    for o in opts:
        if o["asset"] not in assets:
            assets.append(o["asset"])
    kind = {o["asset"]: o["kind"] for o in opts}
    assets.sort(key=lambda a: ({"air": 0, "sat": 1, "archive": 2}.get(kind[a], 3), a))
    cell = {(o["pir"], o["asset"]): o for o in opts}
    head = "".join(f'<th title="{ui.esc(a)}"><span>{ui.icon(ui.KIND_IC.get(kind[a], "sat"), 14)}{ui.esc(a)}</span></th>'
                   for a in assets)
    rows = []
    for p_ in pirs:
        lv = e.pir_level(p_)
        cells, n_ok = [], 0
        for a in assets:
            o = cell.get((p_["id"], a))
            if not o:
                cells.append('<td class="mx-none" title="not an option for this requirement"></td>')
                continue
            m = _match(o)
            n_ok += m["meets"]
            tip = f"[{o['n']}] {a} for {p_['id']}: {MATCH_WORD[m['colour']][0]} ({m['why']})"
            cells.append(f'<td title="{ui.esc(tip)}"><span class="mx-dot mx-{m["colour"]}'
                         f'{" mx-sel" if o["key"] in sel else ""}">{o["n"]}</span></td>')
        due = p_["deadline"] == e.turn
        rows.append(f'<tr><th class="mx-pir"><span class="mx-id">{ui.esc(p_["id"])}</span>'
                    f'{ui.chip(lv["level"].upper(), "lvl-" + lv["level"])}'
                    f'<span class="mx-need">needs {ui.esc(lv["res_text"])}</span>'
                    + (ui.chip("DUE NOW", "bad") if due else "")
                    + (ui.chip("nothing meets it", "bad") if not n_ok else ui.chip(f"{n_ok} meet it", "ok"))
                    + "</th>" + "".join(cells) + "</tr>")
    legend = ('<div class="mx-leg"><span class="mx-dot mx-green"></span>meets it, no risk'
              '<span class="mx-dot mx-yellow"></span>meets it, cloud or engagement risk'
              '<span class="mx-dot mx-red"></span>cannot meet it'
              '<span class="mx-dot mx-grey"></span>unavailable'
              '<span class="mx-dot mx-green mx-sel"></span>in your plan · the number is the option on the map</div>')
    return (ui.section("Which collectors can answer each requirement", "eye",
                       '<span class="ca-sub">hover a dot for the reason</span>')
            + f'<div class="mx-wrap"><table class="mx"><thead><tr><th></th>{head}</tr></thead><tbody>'
            + "".join(rows) + "</tbody></table></div>" + legend)


def option_row(o, in_plan: bool = False, dim: bool = False) -> str:
    """One collection option as a row that opens to its full detail."""
    infeasible = o["status"] == "infeasible"
    tone = "blue" if in_plan else "bad" if infeasible else ""
    head = (f'<span class="ca-num">{o["n"]}</span>{ui.icon(ui.KIND_IC.get(o["kind"], "sat"), 18)}'
            f'{ui.icon(ui.SENSOR_IC.get(o["sensor"], "eye"), 16)}<span class="ca-title">{ui.esc(o["label"])}</span>'
            + ui.chip(o["pir"], "blue mono")
            + (ui.chip("IN YOUR PLAN", "blue") if in_plan else "")
            + match_chip(o)
            + ui.chip(f"arrives T{o['expected_delivery_turn']}",
                      "warn" if o["expected_delivery_turn"] > e.turn else "")
            + (ui.chip("not available", "bad") if infeasible else _risk_chips(o)))
    rows = [("Collector", ui.esc(o.get("asset_type") or o["asset"])), ("Sensor", ui.esc(SENSOR_NAME.get(o["sensor"], o["sensor"]))),
            ("Where", ui.esc(f"sector {o['sector']} · {scn['sectors'][o['sector']]['name']}")),
            ("When", ui.esc(o.get("time", ""))),
            ("Image quality", ui.esc(e.res_word(o["res"]) + f" ({o['pir']} needs {e.res_word(e.id_need(e.pir(o['pir'])))})")),
            ("Can do", ui.esc(_can_text(o))),
            ("Trade-off", ui.esc(o["tradeoff"]))]
    if infeasible:
        rows.insert(0, ("Why not", ui.esc(o["binding_constraint"])))
    return ui.details(head, ui.kv(rows), tone + (" dimmed" if dim else ""))


def evidence_block(p):
    """What the trainee sees: the evidence itself. The engine's overall rating is withheld until the outbrief."""
    ev = e.blue_evidence(p["id"])
    if ev:
        html = []
        for x in ev:
            stale = x["age_turns"] > p["stale_after"]
            head = (f'{ui.icon(ui.SENSOR_IC.get(x["sensor"], "eye"), 18)}<span class="ca-num">{ui.esc(x["id"])}</span>'
                    f'<span class="ca-title">{ui.esc(x["finding"])}</span>'
                    + ui.chip(f"{x['confidence']} confidence", {"high": "ok", "medium": "", "low": "warn"}.get(x["confidence"], ""))
                    + (ui.chip("identifies", "ok") if x.get("identifies") else ui.chip("presence only", "dim"))
                    + ui.chip(f"{x['age_turns']} turn(s) old" + (" · STALE" if stale else ""), "warn" if stale else "dim"))
            body = ui.kv([("Source", ui.esc(f"{SENSOR_NAME.get(x['sensor'], x['sensor'])} · {x['asset']}")),
                          ("Collected", ui.esc(f"turn {x['collected_turn']}, delivered turn {x['delivered_turn']}")),
                          ("Limits", ui.esc("; ".join(x["limitations"]) or "none recorded"))])
            html.append(ui.details(head, body, "warn" if stale else ""))
        st.markdown("".join(html), unsafe_allow_html=True)
    else:
        st.markdown(f'<div class="ca-note">{ui.icon("info", 15)} No evidence has been delivered for this requirement.</div>',
                    unsafe_allow_html=True)
    for pe in e.pending_evidence(p["id"]):
        st.markdown(f'<div class="ca-note">{ui.icon("delay", 15)} {ui.esc(pe["id"])} is in the pipeline, expected '
                    f'turn {pe["expected_delivery_turn"]}</div>', unsafe_allow_html=True)
    # the channels the report could go on, right where the channel is chosen
    st.markdown('<div class="ca-row">' + ui.icon("comms", 15) + '<span class="ca-sub">Channels:</span> ' + "".join(
        ui.chip(f"{c} " + ("UP" if v["up"] else "DOWN") + (f" · arrives +{v['delay']} turn" if v["delay"] else ""),
                "ok" if v["up"] else "bad") for c, v in e.channels_now().items()) + "</div>", unsafe_allow_html=True)
    return ev


def challenge_block(c, title):
    qs = c.get("concerns", [])
    head = (f'{ui.icon("blue", 20)}<span>{ui.esc(title)}</span>' + ui.chip(c.get("mode", ""), "blue mono")
            + ui.chip(f"{len(qs)} question(s)" if qs else "no questions", "warn" if qs else "ok"))
    KIND = {"UNCOVERED_DUE": ("gap: due now", "bad"), "LEFT_UNCOVERED": ("gap", "warn"),
            "WEATHER_UNHEDGED": ("weather", "warn"), "ENGAGEMENT_RISK": ("aircraft risk", "warn"),
            "AIRFRAME_AT_RISK": ("aircraft risk", "warn"), "BELOW_MIN_RES": ("image quality", "warn"),
            "CANNOT_IDENTIFY": ("image quality", "warn"), "SINGLE_POINT": ("single point", "warn"),
            "NATIONAL_SPEND": ("asset reserve", "dim"), "OVERCOMMITTED": ("asset reserve", "dim"),
            "STALE_ON_ARRIVAL": ("timing", "warn"), "PRIORITY_INVERSION": ("priority", "warn"),
            "NO_ASSESSMENT": ("report", "warn"), "OVER_READ": ("over-reading", "bad"), "MISREAD": ("misread", "bad"),
            "NO_EVIDENCE": ("evidence", "bad"), "OVERCONFIDENT": ("confidence", "warn"), "CONFLICT": ("conflict", "warn")}
    body = ('<ul class="ca-ul">' + "".join(
        f'<li>{ui.icon("question", 16)}<span><b class="ca-num">Q{n}</b> '
        + (ui.chip(x["pir"], "blue mono") if x.get("pir") else "")
        + (ui.chip(*KIND[x["code"]]) if x.get("code") in KIND else "")
        + f'{ui.esc(x["question"])}</span></li>' for n, x in enumerate(qs, 1)) + "</ul>") if qs else \
        '<div class="ca-note">Blue has no questions about this.</div>'
    if c.get("note"):
        body += f'<div class="ca-note">{ui.esc(c["note"])}</div>'
    st.markdown(ui.card(head, body, "blue"), unsafe_allow_html=True)


def asset_cards():
    """Every collector and its state, grouped: aircraft, then satellites."""
    rows = {"air": [], "sat": []}
    for a in e.asset_status():
        full = e.assets[a["id"]]
        ready = a["state"] == "ready"
        tone = "ok" if ready else "bad" if a["state"] == "lost" else "warn"
        state = ("ready" if ready else "shot down" if a["state"] == "lost" else
                 f"{STATE_NAME.get(a['state'], a['state'])}" + (f", ready T{a['ready_turn']}" if a["ready_turn"] else ""))
        where = (scn.get("bases", {}).get(a["base"], {}).get("name", "-") if a["kind"] == "air" else "orbit")
        head = (f'{ui.icon(ui.KIND_IC.get(a["kind"], "sat"), 18)}<span class="ca-title">{ui.esc(a["id"])}</span>'
                f'<span class="ca-sub">{ui.esc(a["type"])}</span>' + ui.chip(state, tone))
        body = ui.kv([("Sensor", ui.esc(SENSOR_NAME.get(a["sensor"], a["sensor"]))), ("Base", ui.esc(where)),
                      ("Reaches", ui.esc(", ".join(e.reach(full)) if a["kind"] == "air" else "where its orbit passes")),
                      ("After use", ui.esc("imagery arrives late (commercial)" if a["commercial"] else
                                           f"stands down {a['stand_down_after_use']} turn(s)")),
                      ("Notes", ui.esc(full.get("note", "") or "-"))])
        rows["air" if a["kind"] == "air" else "sat"].append(ui.details(head, body, tone if not ready else ""))
    st.markdown(ui.section("Aircraft", "air") + "".join(rows["air"]) + ui.section("Satellites", "sat")
                + "".join(rows["sat"]), unsafe_allow_html=True)


asset_table = asset_cards


def status_tiles(crit=None):
    """Assets ready, aircraft, escalations and comms as tiles; each opens a popover with the detail."""
    down = [c for c, v in e.channels_now().items() if not v["up"]]
    not_ready = [(k, v) for k, v in _status.items() if v["state"] != "ready"]
    with st.container(key="ca_status", horizontal=True):
        with st.container(key="ca_tile_assets" + ("_warn" if not_ready else "")):
            with st.popover(f"**{len(_ready)}/{len(_status)}** assets ready", icon=":material/satellite_alt:",
                            help="Aircraft and satellites you can task this turn. Click for each one's state."):
                st.caption("You may task every ready asset, but each one then stands down, so what you fly now "
                           "you do not have next turn.")
                asset_cards()
        with st.container(key="ca_tile_air" + ("_bad" if _lost else "")):
            with st.popover(f"**{len(_air) - len(_lost)}/{len(_air)}** aircraft", icon=":material/flight:",
                            help="Aircraft still flying. Click for losses, repairs and moves."):
                st.markdown(ui.kv([("Shot down", ui.esc(", ".join(_lost) or "none")),
                                   ("In repair", ui.esc(", ".join(_repair) or "none")),
                                   ("Moving base", ui.esc(", ".join(f"{r['asset']} (ready T{r['ready']})" for r in
                                                                    e.s["relocations"] if r["ready"] > e.turn) or "none"))]),
                            unsafe_allow_html=True)
                st.caption("Aircraft lost or in repair leave their base short. When a move is possible, the Plan "
                           "step offers to send a replacement from another base.")
        esc_left = e.s["escalations_remaining"]
        with st.container(key="ca_tile_esc" + ("" if esc_left else "_warn")):
            with st.popover(f"**{esc_left}** escalations left", icon=":material/priority_high:",
                            help="Escalations left for the exercise. Click for what one does."):
                st.markdown("An **escalation** is a report decision on a requirement that is due: it spends one "
                            "escalation to buy one more turn for that requirement. Assets standing down for routine "
                            "turnaround may then be tasked against it. A late escalation can open one extra turn "
                            "at the end of the exercise.")
        with st.container(key="ca_tile_comms" + ("_bad" if down else "")):
            with st.popover("**ALL UP** comms" if not down else f"**{len(down)}** comms down", icon=":material/cell_tower:",
                            help="Communications channels to the JIOC. Click for each channel."):
                comms_cards(always=True)
                for c in e.comms_picture():
                    st.markdown(ui.card(f'{ui.icon("comms" if c["up"] else "comms_off", 16)}{ui.esc(c["channel"])} · '
                                        f'{ui.esc(c["name"])}', ui.esc(c["desc"]), "ok" if c["up"] else "bad"),
                                unsafe_allow_html=True)


def relocation_block(crit):
    """Ask to move an aircraft to a base that has lost one. Offered only when such a move exists."""
    moves = [r for r in e.relocation_options() if r["ok"]]
    done = [r for r in e.s["relocations"] if r["turn"] == e.turn]
    names = {k: v["name"] for k, v in scn.get("bases", {}).items()}
    for r in done:
        st.success(f"Move approved: **{r['asset']}** is flying from {names[r['from']]} to {names[r['to']]} "
                   f"this turn and is ready there in turn {r['ready']}.", icon=":material/flight_takeoff:")
    # a base is short when one of its own aircraft is shot down or in repair (decided from the facts, not from
    # the wording of the refusals: v9 matched words and showed this note on turn 1)
    lost_bases = sorted({e.base_of(a_["id"]) for a_ in scn["airborne_assets"]
                         if _status[a_["id"]]["state"] in ("lost", "repair")})
    if not moves:
        if lost_bases and not done:
            st.caption("A base has lost an aircraft, but no aircraft can be moved there right now.")
        return
    with st.expander(f"Request to move an aircraft ({len(moves)} possible)", expanded=True,
                     icon=":material/flight_takeoff:"):
        st.caption("A base that has lost an aircraft (shot down or in repair) can take a replacement from another "
                   "base. The move takes this turn: the aircraft cannot collect, and from next turn it reaches "
                   "what its new base reaches. One move per turn.")
        i = st.selectbox("Move", range(len(moves)), key=f"move_sel_{e.turn}", index=None,
                         placeholder="Choose an aircraft and destination…",
                         format_func=lambda i: f"{moves[i]['asset']} {moves[i]['type']}: {names[moves[i]['from']]} → "
                                               f"{names[moves[i]['to']]} (reaches {', '.join(scn['bases'][moves[i]['to']]['reach'])})")
        why = st.text_input("Why (logged)", key=f"move_why_{e.turn}")
        if st.button("Request the move", disabled=i is None or crit is not None,
                     help="Request moves before you commit your plan." if crit is not None else None):
            m_ = moves[i]
            # The moved aircraft's taskings drop out of the plan on the rerun: they are no longer feasible,
            # and the plan list is filtered to feasible options before it is drawn.
            if guarded(sess.relocate, m_["asset"], m_["to"], why) is not None:
                flash("success", f"{m_['asset']} is moving to {names[m_['to']]}.")
            st.rerun()


def resolve_turn():
    if hold_red:
        with_agents("Red cell is moving (held for instructor review before adjudication)…", sess.red_move)
    else:
        with_agents("Red cell moves, the engine adjudicates, the White Cell narrates…", sess.resolve)


# ================================================================ EXERCISE
STEPS = {"board": "Requirements", "plan": "1 · Plan", "gate": "2 · Blue & collection gate",
         "happened": "3 · What happened this turn", "reports": "4 · Reports"}


def go_step(k: str):
    """Open the given step on the next run (and bring it to the top of the window)."""
    st.session_state.goto_step = STEPS[k]
    scroll_to_steps()


def _default_step() -> str:
    """The step that matters in this phase: a new turn opens on the requirements (the plan once one is under
    way, the gate once Blue has spoken); a resolved turn opens on what happened."""
    if e.phase == "PLANNING":
        if sess.ui.get("plan_critique"):
            return STEPS["gate"]
        # a turn opens on the requirements (what is asked, what changed); once a plan is under way, on the plan
        return STEPS["plan"] if st.session_state.get(ms_key) or sess.ui.get("plan_round") else STEPS["board"]
    if e.phase == "PRODUCT":
        return STEPS["happened"]
    return STEPS["board"]


def situation_feed(ph, compact: bool = False):
    """This turn's White Cell injects and events: what happened, then (on a click) what it changes. Compact: one
    folded row each, for the Plan step, where the events still matter because they change the odds."""
    if ph == "COMPLETE":
        return
    cards = []
    for inj in e.injects_for(e.turn):
        if inj.get("source") == "white_cell_modifier":
            continue                                   # shown below as a White Cell event, with its effect
        if inj.get("source") == "white_cell_metoc":
            rows = "".join(
                f"<tr><td>{ui.esc(r['name'])}</td>" + "".join(
                    f"<td style='text-align:right;color:{'#3fb950' if v >= 60 else '#f0b429' if v >= 35 else '#ff6b6b'}'>{v}%</td>"
                    for v in r["clear"]) + f"<td>{'severe convection: flight operations precluded' if r['severe'] else ''}</td></tr>"
                for r in inj.get("metoc", []))
            # the narrative part of the brief; an exercise saved before 2.2.4 carries it inside the one message
            lead = inj.get("lead") or inj["text"].split("Chance of a cloud-free")[0].split("METOC: ", 1)[-1]
            at = inj.get("metoc_at") or ["start of period", "mid-period", "end of period"]
            body = (ui.esc(lead)
                    + "<table class='ca-wx'><tr><th>Probability of cloud-free line of sight (CFLOS) at nadir, "
                      "90&deg; elevation</th>" + "".join(f"<th>{ui.esc(x)}</th>" for x in at) + "<th></th></tr>"
                    + rows + "</table>"
                    + "<div class='ca-sub'>Computed from the cloud field shown on the map. Each electro-optical (EO) "
                      "collection option carries its own CFLOS figure for its time over target and elevation "
                      "angle.</div>")
            head = f'{ui.icon("rain", 18)}<span>METOC brief for this period</span>' + ui.chip("computed", "dim")
            cards.append(ui.details(head, body, "blue", open_=not compact))
            continue
        new_pir = bool(inj.get("pir"))
        head = (f'{ui.icon("inject", 18)}<span>White Cell inject {ui.esc(inj["id"])}</span>'
                + (ui.chip(f"NEW REQUIREMENT {inj['pir']}", "warn") if new_pir else ui.chip("situation", "dim")))
        cards.append(ui.details(head, ui.esc(inj["text"]), "warn" if new_pir else "") if compact else
                     ui.card(head, ui.esc(inj["text"]), "warn" if new_pir else "white"))
    for m_ in e.modifiers_for(e.turn):
        weather = m_["kind"] == "weather"
        eff = []
        if m_.get("cloud_add"):
            eff.append(f"cloud risk for EO collection +{round(m_['cloud_add'] * 100)} points")
        if m_.get("risk_mult", 1.0) != 1.0:
            eff.append(f"aircraft engagement risk increased by {round((m_['risk_mult'] - 1) * 100)}%")
        if m_.get("risk_add"):
            eff.append(f"aircraft engagement risk +{round(m_['risk_add'] * 100)} points")
        if m_.get("effect"):
            eff.append(m_["effect"])
        sec = scn["sectors"][m_["sector"]]["name"] if m_.get("sector") else None
        kind = m_["kind"]
        tone = {"weather": "blue", "support": "ok", "threat": "warn"}.get(kind, "warn")
        ic = {"weather": "rain", "threat": "threat"}.get(kind, "event")
        head = (f'{ui.icon(ic, 18)}<span>White Cell event · {ui.esc(m_["title"])}</span>'
                + (ui.chip(f"sector {m_['sector']} · {sec}", "blue") if sec else "") + ui.chip("this turn only", "dim"))
        rows = [("Effect", ui.esc("; ".join(eff)))]
        if m_.get("system") or weather:
            rows.append(("On the map", "drawn over the sector"))
        if m_.get("system"):
            det = e.air_risk_detail({"id": "REF", "susceptibility": 1.0}, m_["sector"])
            rows.append(("How it is worked out", ui.esc(det["why"])))
        body = ui.esc(m_["text"][0].upper() + m_["text"][1:]) + ui.kv(rows)
        cards.append(ui.details(head, body, tone, open_=not compact))
    if cards:
        st.markdown(ui.section("Situation this turn", "event") + "".join(cards), unsafe_allow_html=True)


with tab_ex:
    ph = e.phase

    if ph in ("PLANNING", "PRODUCT", "RED_MOVE", "ADJUDICATION"):
        # One step bar per turn and phase. A new turn or phase opens on the step that matters; a button that
        # moves the trainee on sets the step for the next run. The bar's key holds the open step.
        sk = f"ex_steps_{e.turn}_{ph}"
        if "goto_step" in st.session_state:
            st.session_state[sk] = st.session_state.pop("goto_step")
        elif sk not in st.session_state:
            st.session_state[sk] = _default_step()
            scroll_to_steps()
        _hint = tutorial.current(ph, bool(st.session_state.get(ms_key)), sess.ui.get("plan_critique") is not None,
                                 st.session_state.get(sk)) if e.turn == 1 and sess.meta.get("tutorial") else None
        with st.container(key="wfs_guide"):         # always present, empty when there is no hint (see wfs_msgs)
            if _hint:
                g1_, g2_ = st.columns([6, 1], vertical_alignment="center")
                g1_.markdown(
                    f'<div class="ca-guide"><div class="ca-guide-n">FIRST-TURN GUIDE · STEP {_hint["n"]} OF {_hint["of"]}'
                    f' · open <b>{ui.esc(_hint["step"])}</b></div><div class="ca-guide-t">{ui.esc(_hint["title"])}</div>'
                    f'<div>{ui.esc(_hint["do"])}</div><div class="ca-guide-next">{ui.icon("arrow", 15)} '
                    f'{ui.esc(_hint["then"])}</div></div>', unsafe_allow_html=True)
                g2_.button("Hide the guide", key="guide_off", help="You can switch it back on in the sidebar.",
                           on_click=_hide_guide)
        # the request to bring the step bar into view goes out with the bar itself, so both land in the same frame
        _apply_scroll()
        with st.container(key="ex_steps"):
            t_board, t_plan, t_gate, t_hap, t_rep = st.tabs(list(STEPS.values()), key=sk, on_change="rerun")

        with t_board:
            situation_feed(ph)
            st.markdown(ui.section("Intelligence requirements", "pin",
                                   '<span class="ca-sub">click a requirement for its detail; the map then lights its '
                                   'options</span>'), unsafe_allow_html=True)
            requirements_board()
            if ph == "PLANNING" and sess.ui.get("plan_critique") is None:
                # a button that only moves to another step sets it before the page is drawn again (one run, not two)
                st.button("Start planning collection", type="primary", icon=":material/arrow_forward:",
                          on_click=go_step, args=("plan",))
            elif ph == "PRODUCT":
                st.button("Go to reports", type="primary", icon=":material/arrow_forward:", key="board_to_reports",
                          on_click=go_step, args=("reports",))

        with t_plan:
            if ph != "PLANNING":
                plan = e.s["approved_plan"] or {}
                st.markdown(ui.section("Tasked this turn", "plan") + ("".join(
                    ui.card(f'{ui.icon("plan", 16)}{ui.esc(i["option_id"])}{ui.chip(i["pir"], "blue mono")}')
                    for i in plan.get("items", [])) or '<div class="ca-note">Nothing was tasked this turn.</div>'),
                    unsafe_allow_html=True)
            else:
                opts = _opts
                crit = sess.ui.get("plan_critique")
                status_tiles(crit)
                situation_feed(ph, compact=True)
                st.markdown(f'<div class="ca-note">{ui.icon("info", 15)} ' + (
                    f"You have <b>{_legacy} tasking slot(s)</b> this turn (earlier rules). " if _legacy is not None else
                    f"<b>{len(_ready)} of {len(_status)} assets are ready</b> for {len(e.open_pirs())} open "
                    "requirement(s). Every asset you task then <b>stands down</b> (Reaper 1 turn, Triton and Global "
                    "Hawk 2, national satellite 1). ") +
                    "Outlines on the map: <b style='color:#3fb950'>green</b> meets the requirement with no risk, "
                    "<b style='color:#f0b429'>yellow</b> meets it at some risk, <b style='color:#ff5252'>red</b> cannot "
                    "meet it, grey is unavailable. Click an icon to add or remove it; hover for the detail; drag the "
                    "time bar to move the satellites.</div>",
                    unsafe_allow_html=True)
                plan_map("ex")                      # full width: the map is the planning workspace
                st.markdown(triage_line(_opts, set(st.session_state.get(ms_key) or []))
                            + match_matrix(_opts, set(st.session_state.get(ms_key) or [])), unsafe_allow_html=True)
                left, right = st.columns([1.4, 1])
                with left:
                    st.markdown(ui.section("Your plan", "plan"), unsafe_allow_html=True)
                    sel = st.multiselect("Your plan", feasible, key=ms_key, format_func=lambda k: option_line(by_key[k]),
                                         placeholder="Nothing tasked yet: click icons on the map or pick here",
                                         label_visibility="collapsed")
                    items = [{"option_id": k.split("|")[0], "pir": k.split("|")[1]} for k in sel]
                    _, rej = e.validate_plan(items)
                    for x in rej:
                        st.warning(f"{x['option_id']} → {x['pir']}: {x['reason']}")
                    if crit is None:
                        rnd = int(sess.ui.get("plan_round", 0))
                        if rnd:
                            st.info(f"Revising your plan (Blue has questioned {rnd} version(s) of it this turn). Change it "
                                    "on the map or in the list, then commit it again: Blue will question the new version.",
                                    icon=":material/edit_note:")
                        why = st.text_area("Your reasoning for this plan (Blue will read it)", key=f"plan_why_{e.turn}", height=68,
                                           placeholder="e.g. Reaper on the due requirement; satellite as a backup")
                        if st.button("Commit my plan and hear Blue's challenge" if not rnd else
                                     "Commit my revised plan and hear Blue's challenge", type="primary", disabled=bool(rej),
                                     icon=":material/send:"):
                            if with_agents("Blue is reviewing your plan…", sess.challenge_plan, items, why) is not None:
                                go_step("gate")
                            st.rerun()
                    else:
                        st.success("Plan committed. Blue's questions and your decision are on the **2 · Blue & collection "
                                   "gate** step above.", icon=":material/check_circle:")
                with right:
                    _covered = {k.split("|")[1] for k in sel}
                    st.markdown(ui.section("Coverage of your plan", "pin"), unsafe_allow_html=True)
                    st.markdown("".join(
                        ui.card(f'{ui.icon("check" if p_["id"] in _covered else "question", 16)}'
                                f'{ui.chip(p_["id"], "blue mono")}<span class="ca-sub">{ui.esc(p_["question"][:90])}'
                                f'{"…" if len(p_["question"]) > 90 else ""}</span>'
                                + (ui.chip("DUE NOW", "bad") if p_["deadline"] == e.turn else ui.chip(f"due T{p_['deadline']}", "dim"))
                                + (ui.chip("covered", "ok") if p_["id"] in _covered else ui.chip("not covered", "warn")))
                        for p_ in e.open_pirs()), unsafe_allow_html=True)
                    relocation_block(crit)
                if focus_pir():
                    st.caption(f"The map dims the options for other requirements while **{focus_pir()}** is selected. "
                               "Click it again on the board to clear the selection.")


        with t_gate:
            if ph != "PLANNING":
                plan = e.s["approved_plan"] or {}
                st.markdown(ui.card(f'{ui.icon("check", 18)}<span>Decision recorded</span>'
                                    + ui.chip(plan.get("decision", "-"), "ok"), ui.esc(plan.get("rationale", "")), "ok"),
                            unsafe_allow_html=True)
            else:
                crit = sess.ui.get("plan_critique")
                if crit is None:
                    st.info("Commit a plan on the **1 · Plan** step first. Blue questions it, and then you decide here.",
                            icon=":material/arrow_back:")
                else:
                    rnd = int((e.s.get("plan_critique") or {}).get("round", 1))
                    _committed = [by_key[f"{i['option_id']}|{i['pir']}"] for i in sess.ui.get("plan_items", [])
                                  if f"{i['option_id']}|{i['pir']}" in by_key]
                    st.markdown(ui.section(f"Your committed plan · version {rnd}", "plan",
                                           f"{len(_committed)} tasking(s)") +
                                ("".join(option_row(o, True) for o in _committed)
                                 or '<div class="ca-note">Nothing tasked.</div>'), unsafe_allow_html=True)
                    challenge_block(crit, "Blue asks")
                    draft = sess.ui.get("blue_draft")
                    if draft is None:
                        if st.button("Show me Blue's alternative plan (optional)", icon=":material/alt_route:"):
                            with_agents("Blue is drafting an alternative…", sess.blue_alternative)
                            st.rerun()
                    else:
                        rows = []
                        for it in draft["items"]:
                            o = by_key.get(f"{it['option_id']}|{it['pir']}")
                            rows.append(f'<li>{ui.icon("plan", 16)}<span>' + (ui.esc(option_line(o)) if o else
                                        ui.esc(it["option_id"] + " → " + it["pir"]))
                                        + (f'<br><span class="ca-sub">{ui.esc(it["why"])}</span>' if it.get("why") else "")
                                        + "</span></li>")
                        for g in draft.get("gaps", []):
                            rows.append(f'<li>{ui.icon("escalate", 16)}<span>leaves <b>{ui.esc(g.get("pir"))}</b> uncovered '
                                        f'({ui.esc(g.get("binding_constraint"))}) {ui.esc(g.get("note", ""))}</span></li>')
                        for rj in draft.get("rejected", []):
                            rows.append(f'<li>{ui.icon("fail", 16)}<span>rejected by the engine: '
                                        f'{ui.esc(rj.get("option_id"))} → {ui.esc(rj.get("pir"))}: {ui.esc(rj["reason"])}</span></li>')
                        body = '<ul class="ca-ul">' + "".join(rows) + "</ul>" + (
                            f'<div class="ca-quote">{ui.esc(draft["advice"])}</div>' if draft.get("advice") else "")
                        st.markdown(ui.card(f'{ui.icon("blue", 20)}<span>Blue\'s alternative plan</span>'
                                            + ui.chip(draft["mode"], "blue mono"), body, "blue"), unsafe_allow_html=True)
                    st.markdown(ui.section("Collection gate: your decision", "check"), unsafe_allow_html=True)
                    st.caption("Nothing is tasked until you approve. To change the plan after Blue's questions, choose "
                               "**Revise my plan**: you go back to the map, and Blue questions the new version (and can offer "
                               "a fresh alternative to it) before you task anything.")
                    choices = {"own": f"Task my plan as committed ({len(items)} tasking(s))",
                               "adopt_blue": "Task Blue's alternative plan", "reject": "Task nothing this turn",
                               "revise": "Revise my plan (back to the map; Blue will question it again)"}
                    _rs = "" if rnd <= 1 else f"_r{rnd}"          # a fresh form for each revised version of the plan
                    avail = [k for k in choices if k != "adopt_blue" or draft is not None]
                    dec = st.radio("Decision", avail, index=None, format_func=choices.get, key=f"gate_dec_{e.turn}{_rs}")
                    if dec == "revise":
                        why_r = st.text_input("What you want to change (optional, logged)", key=f"gate_rev_{e.turn}{_rs}")
                        if st.button("Back to the map to revise my plan", type="primary", icon=":material/undo:"):
                            if guarded(sess.reopen_plan, why_r) is not None:
                                go_step("plan")
                            st.rerun()
                    else:
                        rat = st.text_area("Rationale (required, logged)", key=f"gate_rat_{e.turn}{_rs}", height=80)
                        if st.button("Approve tasking", type="primary", disabled=dec is None, icon=":material/task_alt:"):
                            if guarded(sess.approve, dec, rat, items if dec == "own" else None,
                                       ) is not None:
                                resolve_turn()
                                go_step("happened")
                            st.rerun()


        with t_hap:
            if ph == "PLANNING":
                st.info("The results of this turn appear here once you have tasked collection at the gate. "
                        + ("Last turn's replay is on the **Operations map** tab." if e.s["history"] else ""),
                        icon=":material/hourglass_top:")
            elif ph == "RED_MOVE":
                plan = e.s["approved_plan"]
                st.success("Tasked: " + (", ".join(f"{i['option_id']} → {i['pir']}" for i in plan["items"]) or "nothing"))
                if st.button("Continue the turn", type="primary"):
                    resolve_turn()
                    go_step("happened")
                    st.rerun()
            elif ph == "ADJUDICATION":
                st.info(f"Red has moved ({len(e.s['red_actions'])} action(s)). Held for instructor review before adjudication.")
                if st.button("Adjudicate turn", type="primary"):
                    with_agents("The engine adjudicates and the White Cell narrates…", sess.adjudicate)
                    go_step("happened")
                    st.rerun()
            else:
                res = e.s["collections"]
                ok_n = sum(1 for x in res if x["result"] == "SUCCESS")
                late = sum(1 for x in res if x["result"] == "SUCCESS" and (x.get("delivered_turn") or e.turn) > e.turn)
                lost_now = sum(1 for x in res if x.get("lost"))
                down_now = [c for c, v in e.channels_now().items() if not v["up"]]
                st.markdown(ui.stat_tiles([
                    {"label": "taskings flown", "value": len(res), "ic": "plan"},
                    {"label": "collected", "value": ok_n, "ic": "check", "tone": "ok" if ok_n else "warn"},
                    {"label": "failed", "value": len(res) - ok_n, "ic": "fail", "tone": "bad" if len(res) - ok_n else ""},
                    {"label": "arriving late", "value": late, "ic": "delay", "tone": "warn" if late else ""},
                    {"label": "aircraft lost", "value": lost_now, "ic": "lost", "tone": "bad" if lost_now else ""},
                    {"label": "comms down" if down_now else "comms", "value": len(down_now) if down_now else "ALL UP",
                     "ic": "comms_off" if down_now else "comms", "tone": "bad" if down_now else "ok"}]), unsafe_allow_html=True)
                c1, c2 = st.columns([3, 1], vertical_alignment="center")
                c1.markdown(f'<div class="ca-note">{ui.icon("film", 16)} The <b>Operations map</b> tab has an animated '
                            "replay of this turn: satellite passes, sorties, losses and the comms links.</div>",
                            unsafe_allow_html=True)
                c2.button("Watch the replay", icon=":material/play_circle:", width="stretch",
                          on_click=lambda: st.session_state.update(goto_tab="map"))
                if res:
                    rows = []
                    for i, x in enumerate(res):
                        good = x["result"] == "SUCCESS"
                        delayed = good and (x.get("delivered_turn") or e.turn) > e.turn
                        tone, ic = (("warn", "delay") if delayed else ("ok", "check")) if good else \
                            (("bad", "lost") if x.get("lost") else ("bad", "fail"))
                        verdict = ("collected, arrives T" + str(x["delivered_turn"]) if delayed else "collected") if good \
                            else ("shot down" if x.get("lost") else mapdata.CAUSE_TEXT.get(x.get("cause"), "failed"))
                        head = (f'{ui.icon(ic, 18)}<span class="ca-num">{ui.esc(x["task_id"])}</span>'
                                f'{ui.icon(ui.KIND_IC.get(x.get("kind"), "sat"), 16)}<span class="ca-title">{ui.esc(x["asset"])}</span>'
                                + ui.chip(x["pir"], "blue mono")
                                + ui.chip(SENSOR_NAME.get(x["sensor"], x["sensor"]).lower(), "dim")
                                + ui.chip(verdict, tone)
                                + (ui.chip("identifies", "ok") if good and x.get("identifies") else ""))
                        body = ui.kv([("What happened", ui.esc((x.get("detail") or "-")[0].upper() + (x.get("detail") or "-")[1:])),
                                      ("Where", ui.esc(f"sector {x['sector']} · {scn['sectors'][x['sector']]['name']}")),
                                      ("Image quality", ui.esc(e.res_word(x["res"]))),
                                      ("Evidence", ui.esc(x.get("evidence") or "none"))])
                        rows.append(ui.details(head, body, tone))
                    st.markdown(ui.section("White Cell report: collection results", "report",
                                           '<span class="ca-sub">engine rulings · click a row for the detail</span>')
                                + "".join(rows), unsafe_allow_html=True)
                    with st.expander("Contest a ruling (pauses play and escalates to the instructor)",
                                     icon=":material/gavel:"):
                        ci = st.selectbox("Task", range(len(res)), format_func=lambda i: res[i]["task_id"])
                        claim = st.text_input("Your claim")
                        if st.button("Contest"):
                            guarded(e.contest, "trainee", ci, claim or "ruling contested")
                            sess.save()
                            st.rerun()
                else:
                    st.markdown('<div class="ca-note">No collection was tasked this turn.</div>', unsafe_allow_html=True)

                st.markdown(ui.section("White Cell report: communications", "comms"), unsafe_allow_html=True)
                comms_cards(always=True)
                due = [p["id"] for p in e.due_pirs() if p["id"] not in e.s["products"]]
                c1, c2 = st.columns([3, 1], vertical_alignment="center")
                c1.markdown(f'<div class="ca-note">{ui.icon("report", 16)} ' + (
                    f"Reports are due now for <b>{', '.join(due)}</b>. " if due else "") +
                    "Draft and file them on the <b>4 · Reports</b> step.</div>", unsafe_allow_html=True)
                c2.button("Go to reports", type="primary", icon=":material/arrow_forward:", width="stretch",
                          on_click=go_step, args=("reports",))

        with t_rep:
            if ph != "PRODUCT":
                st.info("Reports are drafted and filed once this turn's collection is back.")
            else:
                st.caption("Each report is an imagery interpretation report: the first on a requirement is the "
                           "first-phase report (IPIR), a later one supplements it (SUPIR). Cite your sources, say what the "
                           "imagery shows, give your certainty (possible, probable, confirmed) and its limits, and keep "
                           "your own comment apart from the observation. Requirements due now need a decision before the "
                           "turn can end; you may also report early or update a report already sent. Draft first: Blue "
                           "challenges the draft before you file it.")
                # due first; within that, the requirement selected on the board comes to the top
                open_now = sorted(e.open_pirs(), key=lambda p: (p["deadline"] != e.turn, p["id"] != focus_pir(),
                                                                p["deadline"], p["id"]))
                for p in open_now:
                    pid, due = p["id"], p["deadline"] == e.turn
                    rep = e.s["products"].get(pid)
                    filed_now = rep is not None and rep["turn"] == e.turn
                    box = st.container(border=True)
                    with box:
                        st.markdown(f"#### {pid}: {p['question']}")
                        st.markdown('<div class="ca-row">' + (ui.chip("DUE THIS TURN", "bad") if due else
                                    ui.chip(f"due turn {p['deadline']} · reporting now is optional", "dim"))
                                    + (ui.chip("deadline extended by escalation", "warn") if p["deadline"] != p["base_deadline"] else "")
                                    + (ui.chip("report filed", "ok") if rep else "") + "</div>", unsafe_allow_html=True)
                        st.markdown(ui.section("Evidence delivered", "eye"), unsafe_allow_html=True)
                        ev = evidence_block(p)
                        if rep:
                            dv = rep["delivery"]
                            st.success(f"Standing report (turn {rep['turn']}, version {rep['version']}): **{rep['decision']}** "
                                       f"at {rep['confidence']} confidence"
                                       + (f", assessed *{ASSESSMENTS[rep['assessment']].split(':')[0].lower()}*"
                                          if rep.get("assessment") else "") + " · "
                                       + {"delivered": f"sent on {dv['channel']}, arrives turn {dv['delivered_turn']}",
                                          "failed_channel_down": f"NOT delivered: {dv['channel']} was down",
                                          "not_sent": "not sent"}[dv["status"]])
                        if rep and rep.get("text"):
                            with st.expander(f"Report as filed (version {rep['version']})", icon=":material/mail:"):
                                st.code(rep["text"], language=None, wrap_lines=True)
                        if due and not filed_now:
                            st.markdown(ui.section("Your report", "report"), unsafe_allow_html=True)
                        holder = st.container() if (due and not filed_now) else \
                            st.expander("Update this report" if rep else "Report early on this requirement (optional)",
                                        icon=":material/edit_note:")
                        with holder:
                            k = f"rd_{pid}_{e.turn}"
                            saved = sess.ui.get("report_critique", {}).get(pid, {}).get("draft")
                            if saved and k + "_dec" not in st.session_state:      # refresh/resume: bring the draft back
                                st.session_state[k + "_dec"] = saved.get("decision")
                                if saved.get("decision") in ("DISSEMINATE", "QUALIFY"):
                                    st.session_state[k + "_assess"] = saved.get("assessment")
                                    st.session_state[k + "_conf"] = saved.get("confidence") if saved.get("confidence") != "none" else None
                                    st.session_state[k + "_chan"] = saved.get("channel")
                                    st.session_state[k + "_cite"] = [c for c in saved.get("cited_evidence", [])
                                                                     if c in {x["id"] for x in ev}]
                                    st.session_state[k + "_gaps"] = saved.get("gaps", "")
                                st.session_state[k + "_rat"] = saved.get("rationale", "")
                            can_esc, esc_why = e.can_escalate(pid)
                            labels = {"DISSEMINATE": "Disseminate: report the finding as it stands",
                                      "QUALIFY": "Qualify: report it with stated limits and gaps",
                                      "WITHHOLD": "Withhold: send nothing and close the requirement (final)",
                                      "ESCALATE": f"Escalate: spend 1 of {e.s['escalations_remaining']} escalation(s) for "
                                                  "one more turn; assets standing down may then be tasked for it"}
                            opts_d = ["DISSEMINATE", "QUALIFY"] + (["WITHHOLD"] if due else []) + (["ESCALATE"] if due and can_esc else [])
                            if due and not can_esc:
                                st.caption(f"Escalation is not available: {esc_why}.")
                            _ver = (rep["version"] + 1) if rep else 1
                            _short, _long = reportfmt.report_type(_ver)
                            st.markdown(
                                f'<div class="ca-msghead"><b>{_short}</b> {ui.esc(_long.title())} · {ui.esc(pid)} · '
                                f'{ui.esc(scn["sectors"][p["sector"]]["name"])} · precedence '
                                f'<b>{reportfmt.precedence(p, e.turn)}</b> · due {ui.esc(e.clock(p["deadline"] + 1))}</div>',
                                unsafe_allow_html=True)
                            dec = st.selectbox("Action on this requirement", opts_d, index=None, placeholder="Choose what to do…",
                                               format_func=labels.get, key=k + "_dec")
                            conf = chan = assess = None
                            cites, gaps = [], ""
                            if dec in ("DISSEMINATE", "QUALIFY"):
                                st.markdown(ui.section("1 · Imagery and sources", "eye"), unsafe_allow_html=True)
                                cites = st.multiselect(
                                    "Sources this report rests on", [x["id"] for x in ev], key=k + "_cite",
                                    format_func=lambda i_: next((reportfmt.source_line(e, x) for x in ev if x["id"] == i_), i_),
                                    placeholder="Choose the imagery you exploited for this report",
                                    help="Cite every source the report rests on and none that it does not. The reader "
                                         "should be able to see what the judgment is built from.")
                                st.markdown(ui.section("2 · Observation: what the imagery shows", "report"), unsafe_allow_html=True)
                                if cites:
                                    st.markdown("".join(f'<div class="ca-obs"><code>{ui.esc(x["id"])}</code> {ui.esc(x["finding"])}</div>'
                                                        for x in ev if x["id"] in cites), unsafe_allow_html=True)
                                assess = st.selectbox(
                                    "Interpretation: what is at the target?", list(ASSESSMENTS), index=None,
                                    placeholder="Choose what you are telling the consumer…", format_func=ASSESSMENTS.get,
                                    key=k + "_assess",
                                    help="The question is the J2's best guess and may be wrong. Read the findings and say "
                                         "what is actually there.")
                                st.markdown(ui.section("3 · Certainty and limits", "info"), unsafe_allow_html=True)
                                conf = st.selectbox("Certainty of the interpretation", ["low", "medium", "high"], index=None,
                                                    placeholder="Possible, probable or confirmed…", key=k + "_conf",
                                                    format_func=reportfmt.certainty_label,
                                                    help="The imagery analyst's terms. They are scored as low, moderate "
                                                         "and high confidence against what the sources can support.")
                                _lim_opts = reportfmt.limitation_options(e, p, ev, cites)
                                lims = st.multiselect("Limitations of these sources to state", _lim_opts, key=k + "_lim",
                                                      placeholder="Tick the limits the reader needs to know") if _lim_opts else []
                                gaps = st.text_input("Other gaps the reader should know (what you have not seen)", key=k + "_gaps")
                                gaps = "; ".join([x_ for x_ in list(lims) + [gaps.strip()] if x_])
                                st.markdown(ui.section("4 · Dissemination", "comms"), unsafe_allow_html=True)
                                chan = st.selectbox("Channel", list(scn["comms_channels"]), index=None, placeholder="Choose…",
                                                    key=k + "_chan")
                            rat = st.text_area("Analyst comment (required): your reasoning, kept apart from the observation"
                                               if dec in ("DISSEMINATE", "QUALIFY", None) else "Reason (required, logged)",
                                               key=k + "_rat", height=70)
                            draft = {"pir": pid, "decision": dec, "confidence": conf or "none", "channel": chan,
                                     "assessment": assess, "cited_evidence": cites, "gaps": gaps, "rationale": rat}
                            msg = reportfmt.compose(e, p, draft, ev, _ver) if dec else ""
                            if dec:
                                with st.expander("The message as it will be filed", expanded=dec in ("DISSEMINATE", "QUALIFY"),
                                                 icon=":material/mail:"):
                                    st.code(msg, language=None, wrap_lines=True)
                            crit = sess.ui.get("report_critique", {}).get(pid)
                            challenged = f"{pid}@{e.turn}" in e.s["report_drafts"]
                            incomplete = dec is None or (dec in ("DISSEMINATE", "QUALIFY") and (conf is None or assess is None))
                            if crit:
                                challenge_block(crit, "Blue asks about your draft")
                                st.caption("Revise the draft above if Blue's questions change your mind, then file it.")
                            if not challenged:
                                if st.button("Submit draft for Blue's challenge", key=k + "_ch", type="primary",
                                             disabled=incomplete):
                                    with_agents(f"Blue is reviewing your draft on {pid}…", sess.challenge_report, draft)
                                    st.rerun()
                            else:
                                if st.button("File this report" if dec not in ("ESCALATE", "WITHHOLD") else
                                             ("Escalate" if dec == "ESCALATE" else "Withhold and close"),
                                             key=k + "_file", type="primary", disabled=incomplete):
                                    rec = guarded(sess.product, pid, dec, rat, confidence=conf or "none", channel=chan,
                                                  cited_evidence=cites, gaps=gaps, assessment=assess, text=msg)
                                    if rec is not None:
                                        flash("success", f"{pid}: " + (
                                            f"escalated; now due turn {rec['new_deadline']}. Next turn, assets standing down "
                                            "for routine turnaround may be tasked against it"
                                            if rec["decision"] == "ESCALATE" else f"{rec['decision']} filed"))
                                    st.rerun()
                closed = [p["id"] for p in e.all_pirs() if e.closed(p["id"])]
                if closed:
                    st.caption("Closed (withheld): " + ", ".join(closed))
                if st.button("End turn", type="primary", icon=":material/skip_next:"):
                    if guarded(sess.end_turn) is not None and e.phase == "PIR_ISSUE":
                        guarded(sess.begin_turn)
                        scroll_to_steps()
                    st.rerun()


    if ph == "COMPLETE":
        requirements_board()
        fa = assessment()
        st.success(f"Exercise complete. **{fa['headline']}** Open the **Outbrief** tab for the full assessment, "
                   "the alternative courses of action and the replay of every turn.")
        st.subheader("What-if replay")
        if not e.s["history"]:
            st.caption("This exercise was saved by an earlier version, which did not keep the per-turn record the "
                       "what-if replay and the animated map need. Its outbrief and audit log are still available.")
        else:
            st.caption("Re-run one turn with a different plan against the moves Red actually made.")
            t = st.selectbox("Turn to replay", sorted(int(k) for k in e.s["history"]))
            allopts = {o["key"]: f"{o['label']} → {o['pir']}" for o in e.options_at(t) if o["status"] != "infeasible"}
            sel = st.multiselect("Alternative plan", list(allopts), format_func=allopts.get, key=f"whatif_sel_{t}")
            if st.button("Replay against recorded Red posture"):
                st.session_state.whatif = guarded(e.replay_turn, t,
                                                  [{"option_id": s.split("|")[0], "pir": s.split("|")[1]} for s in sel])
                sess.save()
                st.rerun()
            if st.session_state.get("whatif"):
                w = st.session_state.whatif
                lab = {o["key"]: o["label"] for o in e.options_at(w["turn"])}
                st.dataframe(pd.DataFrame(
                    [{"Plan": "what you tasked", "Tasking": lab.get(f"{x['option_id']}|{x['pir']}", x["option_id"]),
                      "For": x["pir"], "Result": x["result"], "Cause": x.get("cause") or "-"} for x in w["original"]]
                    + [{"Plan": "alternative", "Tasking": lab.get(f"{x['option_id']}|{x['pir']}", x["option_id"]),
                        "For": x["pir"], "Result": x["result"], "Cause": x.get("cause") or "-"} for x in w["replay"]]),
                    hide_index=True, width="stretch")


# ================================================================ operations map
with tab_map:
    done_turns = sorted(int(k) for k in e.s["history"])
    views = (["plan"] if planning else []) + [f"t{k}" for k in reversed(done_turns)] + (["all"] if len(done_turns) > 1 else [])
    if not views:
        st.info("This exercise was saved by an earlier version and has no turn record to replay."
                if e.phase == "COMPLETE" else "The map opens with the first turn.")
    else:
        names = {"plan": f":material/map: Plan turn {e.turn}", "all": ":material/movie: Replay all turns"} | \
                {f"t{k}": f":material/play_circle: Replay turn {k}" for k in done_turns}
        default = "plan" if planning else ("all" if e.phase == "COMPLETE" and "all" in views else views[0])
        # the key changes with the phase, so the map returns to planning by itself when a new turn opens
        view = st.radio("View", views, index=views.index(default), format_func=names.get, horizontal=True,
                        key=f"ops_view_{e.turn}_{e.phase}", label_visibility="collapsed")
        if view == "plan":
            st.caption("Planning view. Click an icon to add it to your plan or take it out; the plan is the same "
                       "one shown on the Exercise tab, where you commit it. **Theatre / Globe** switches between "
                       "the flat map and the 3D globe; drag the time bar to move the satellites.")
            plan_map("ops")
            cur_sel = st.session_state.get(ms_key, [])
            st.markdown("**Your plan:** " + ("; ".join(option_line(by_key[k]) for k in cur_sel if k in by_key)
                                             or "nothing tasked yet") + f"  ·  {len(cur_sel)} tasking(s), "
                        f"{len(_ready)} assets ready")
        else:
            turns = done_turns if view == "all" else [int(view[1:])]
            st.caption(("Replay of every turn so far" if view == "all" else f"Replay of turn {turns[0]}")
                       + ": satellites move along their orbits with their coverage footprints and image where "
                         "they were tasked; aircraft fly from their bases; jamming, outages and the reports you "
                         "sent show in the reporting-path panel. " + ("Red's moves are shown." if instructor or e.phase == "COMPLETE"
                                                 else "Red's moves stay hidden until the outbrief."))
            map_view(mapdata.replay_payload(e, turns, instructor=instructor), "ops")

# ================================================================ tool trace
with tab_tools:
    recs = [r for r in e.log.records if r["kind"] in ("TOOL_CALL", "LLM_STEP")]
    if not instructor:
        recs = [r for r in recs if r["actor"] != "red_agent"]
    _steps = [r for r in recs if r["kind"] == "LLM_STEP"]
    _tools = [r for r in recs if r["kind"] == "TOOL_CALL"]
    _rej = sum(1 for r in _tools if not r["data"]["ok"])
    st.markdown(ui.stat_tiles([
        {"label": "model calls", "value": _cl.calls if _cl else 0, "ic": "brain"},
        {"label": "tool calls", "value": len(sess.tool_calls()), "ic": "tool"},
        {"label": "rejected by the engine", "value": _rej, "ic": "fail", "tone": "warn" if _rej else "ok"},
        {"label": "agents", "value": "live" if _cl else "scripted", "ic": "blue", "tone": "ok" if _cl else ""}]),
        unsafe_allow_html=True)
    st.caption(("Live model: " + _cl.model + ". " if _cl else "No model in this session: scripted fallbacks only. ")
               + "Every real model step and tool call made by the AI roles, as written to the audit log. Red's calls "
                 "are shown only in the instructor view (its toolbox is built solely from its observation snapshot "
                 "and holds no engine handle).")
    if not recs:
        st.info("No agent tool calls yet." + ("" if sess.llm else " Live LLM agents are off for this session."))
    for r in reversed(recs[-200:]):
        d = r["data"]
        role = {"blue_agent": "Blue", "red_agent": "Red", "white_cell": "White Cell"}.get(r["actor"], r["actor"])
        if r["kind"] == "LLM_STEP":
            st.markdown(ui.card(f'{ui.icon("brain", 16)}{ui.chip("T" + str(r["turn"]), "mono")}<b>{ui.esc(role)}</b>'
                                f'<span class="ca-sub">model step {d["step"]} · {d["latency_s"]} s → '
                                f'{ui.esc(", ".join(d["tool_calls"]) or "text")}</span>',
                                f'<div class="ca-quote">{ui.esc(d["text"][:240])}</div>' if d["text"] else ""),
                        unsafe_allow_html=True)
        else:
            with st.expander(f"T{r['turn']} {role} · {d['tool']}({json.dumps(d['args'])[:80]}) "
                             f"{'accepted' if d['ok'] else 'rejected'}",
                             icon=":material/build:" if d["ok"] else ":material/block:"):
                st.code(d["result_preview"], language="json")

# ================================================================ Red Cell (instructor only)
if tab_red is not None:
  with tab_red:
    _rt = redview.red_turns(e, e.log)
    _acts = sum(len(x["actions"]) for x in _rt)
    _hits = sum(len(f["hits"]) for x in _rt for f in x["effects"])
    _blk = sum(len(x["blocked"]) for x in _rt)
    _doc = bool(e.scn["meta"].get("red_doctrine"))
    _mode = (("PLA commander, live model" if _doc else "live model with tools") if sess.llm and sess.red.policy == "agent" else
             ("PLA commander, doctrine rules" if _doc else "rule-based adversary") if sess.red.policy in ("rules", "agent")
             else sess.red.policy)
    st.markdown(ui.stat_tiles([
        {"label": "Red Cell runs as", "value": _mode, "ic": "red"},
        {"label": "actions taken", "value": _acts, "ic": "threat"},
        {"label": "Blue collections or reports hit", "value": _hits, "ic": "fail", "tone": "warn" if _hits else "ok"},
        {"label": "actions the firewall refused", "value": _blk, "ic": "lock", "tone": "warn" if _blk else "ok"}]),
        unsafe_allow_html=True)
    with st.expander("The Red commander: doctrine this Red Cell reasons with", icon=":material/military_tech:"):
        st.markdown(f"**{doctrine.COMMANDER['role']}.** {doctrine.COMMANDER['objective']}")
        st.markdown("".join(ui.card(f'<b>{ui.esc(p_["title"])}</b>', ui.esc(p_["text"])
                                    + f'<div class="ca-sub">Source: {ui.esc(doctrine.SOURCES[p_["source"]])}</div>')
                            for p_ in doctrine.PRINCIPLES.values()), unsafe_allow_html=True)
        st.dataframe(pd.DataFrame([{"Stage": s_["name"], "Commander's intent": s_["intent"]} for s_ in doctrine.STAGES]),
                     hide_index=True, width="stretch")
        st.caption("A training abstraction built from open-source studies of PLA operational thought. It shapes how "
                   "the Red Cell chooses among its permitted moves; it is not a prediction of real behaviour.")
    st.caption("Everything here comes from the audit log. Red is given only the observation snapshot shown for each "
               "turn; it never sees Blue's plan, evidence, reports or the advisor's questions. Keep this tab off "
               "the analyst's screen.")
    if e.phase in ("PLANNING", "APPROVAL", "COVERAGE") and e.turn >= 1:
        _snap = e.red_snapshot()
        with st.expander(f"Turn {e.turn} · what Red will be shown when it moves ({len(_snap['observations'])} "
                         "observations)", icon=":material/preview:"):
            for o in _snap["observations"]:
                st.markdown(f"- `{o['obs_id']}` {redview.OBS_LABEL.get(o['kind'], o['kind'])}: {redview.obs_text(o)}")
    if not _rt:
        st.info("Red has not moved yet. Its first move comes after the analyst approves tasking in turn 1.")
    for x in reversed(_rt):
        with st.expander(f"Turn {x['turn']} · {len(x['actions'])} action(s) · {x['mode'] or 'no move'}",
                         expanded=x is _rt[-1], icon=":material/visibility:"):
            a_, b_, c_ = st.columns([1.05, 1.25, 1])
            with a_:
                st.markdown(ui.section(f"1 · What Red could see ({x['n_observations']})", "info"), unsafe_allow_html=True)
                for g_ in x["observations"]:
                    st.markdown(f"**{g_['label']}**")
                    st.markdown("".join(
                        f'<div class="ca-obs{" used" if it["used"] else ""}"><code>{ui.esc(it["id"])}</code> '
                        f'{ui.esc(it["text"])}{ui.chip("acted on", "warn") if it["used"] else ""}</div>'
                        for it in g_["items"]), unsafe_allow_html=True)
                st.caption("Hidden from Red: " + x["hidden_from_red"] + f" Snapshot hash {x['snapshot_hash']}.")
            with b_:
                st.markdown(ui.section("2 · How Red decided", "brain"), unsafe_allow_html=True)
                if x.get("estimate"):
                    es_ = x["estimate"]
                    st.markdown(ui.card(
                        f'{ui.icon("red", 15)}<b>Commander\'s estimate</b>{ui.chip("stage: " + es_["stage_name"], "warn")}',
                        f'<div class="ca-quote">{ui.esc(es_["intent"])}</div>'
                        + "".join(f'<div class="ca-obs">{ui.esc(l_)}</div>' for l_ in es_["lines"])), unsafe_allow_html=True)
                    with st.expander("How the commander weighed his options (doctrine model)", icon=":material/balance:"):
                        st.dataframe(pd.DataFrame([{"Chosen": "yes" if c_["chosen"] else "", "Move": c_["label"],
                                                    "Target": c_["target"], "Weight": c_["score"],
                                                    "Line of effort": c_["line_name"],
                                                    "Principle": doctrine.PRINCIPLES[c_["principle"]]["title"],
                                                    "Reasoning": c_["rationale"]} for c_ in x["ranked"]]),
                                     hide_index=True, width="stretch",
                                     column_config={"Weight": st.column_config.ProgressColumn(min_value=0, max_value=1, format="%.2f")})
                        st.caption("Weights come from the doctrine model in doctrine.py: what the observation means, "
                                   "whether the sector holds the main effort, and how far the stage of the campaign "
                                   "favours reversible or coercive means. A live-model Red Cell is given the same "
                                   "doctrine and estimate and chooses for itself; this table shows what the rule-based "
                                   "commander would weigh.")
                if x["trace"]:
                    for i_, s_ in enumerate(x["trace"], 1):
                        if s_["type"] == "model":
                            st.markdown(ui.card(
                                f'{ui.icon("brain", 15)}<b>Model step {s_["step"]}</b><span class="ca-sub">'
                                f'{s_["latency_s"]} s → {ui.esc(", ".join(s_["tool_calls"]) or "text")}</span>',
                                f'<div class="ca-quote">{ui.esc(s_["text"][:400])}</div>' if s_.get("text") else ""),
                                unsafe_allow_html=True)
                        else:
                            with st.expander(f"{i_}. {s_['tool']}({json.dumps(s_['args'])[:70]}) · "
                                             f"{'accepted' if s_['ok'] else 'REJECTED'}",
                                             icon=":material/build:" if s_["ok"] else ":material/block:"):
                                st.caption("Arguments")
                                st.code(json.dumps(s_["args"], indent=1), language="json")
                                st.caption("What the tool returned to Red")
                                st.code(s_["result_preview"], language="json")
                else:
                    st.caption("No model calls this turn: " + ("the rule-based adversary chose from the snapshot."
                               if not x["live"] else "the model made no tool calls."))
                    for line in redview.rules_trace(x):
                        st.markdown(f"- {line}")
                st.markdown(ui.section("3 · What Red did", "threat"), unsafe_allow_html=True)
                if not x["actions"]:
                    st.caption("No action this turn.")
                for a in x["actions"]:
                    st.markdown(ui.card(
                        f'{ui.icon("threat", 15)}<b>{ui.esc(a["label"])}</b>{ui.chip(a["target"], "mono warn")}',
                        ui.kv(([("Doctrine", ui.esc(a["principle_title"]))] if a.get("principle_title") else [])
                              + [("Menu action", ui.esc(a["type"])),
                               ("Cited observation", f'<code>{ui.esc(a["provenance"])}</code> {ui.esc(a["cited"])}'),
                               ("Red's stated reason", ui.esc(a.get("rationale") or "none given"))]), "warn"),
                        unsafe_allow_html=True)
                for b in x["blocked"]:
                    st.markdown(ui.card(f'{ui.icon("lock", 15)}<b>Refused by the engine</b>'
                                        f'{ui.chip(str(b.get("type")), "mono bad")}',
                                        ui.esc(f"{b.get('type')} on {b.get('target')}: {b.get('reason')}"), "bad"),
                                unsafe_allow_html=True)
            with c_:
                st.markdown(ui.section("4 · What it did to Blue", "fail"), unsafe_allow_html=True)
                for f_ in x["effects"]:
                    tone_ = "bad" if f_["hits"] else ""
                    st.markdown(ui.card(f'<b>{ui.esc(f_["action"]["type"])}</b>{ui.chip(f_["action"]["target"], "mono")}',
                                        "<br>".join(ui.esc(h_) for h_ in f_["hits"]) or
                                        '<span class="ca-sub">no Blue collection or report was affected</span>', tone_),
                                unsafe_allow_html=True)
                st.markdown(ui.section("What Blue tasked (Red did not know)", "plan"), unsafe_allow_html=True)
                st.markdown("".join(
                    f'<div class="ca-obs">{ui.esc(c2["asset"])} → {ui.esc(c2["pir"])} (sector {ui.esc(c2["sector"])}) '
                    f'{ui.chip("collected" if c2["result"] == "SUCCESS" else str(c2.get("cause") or "failed").lower(), "ok" if c2["result"] == "SUCCESS" else "bad")}</div>'
                    for c2 in x["blue_tasked"]) or '<div class="ca-sub">Nothing was tasked.</div>', unsafe_allow_html=True)
            if str(x["turn"]) in e.s["history"]:
                st.caption("Replay of this turn with Red's moves shown.")
                map_view(mapdata.replay_payload(e, [x["turn"]], instructor=True), f"red{x['turn']}")

# ================================================================ outbrief
with tab_aar:
  if e.phase != "COMPLETE" and not instructor:
    st.info("The outbrief opens when the exercise is complete. It scores your decisions, shows how the engine "
            "assessed the evidence behind each report (deliberately not shown during play), suggests alternative "
            "courses of action and replays every turn.")
  else:
    fa = assessment()
    aar = build_aar(e, instructor=instructor)
    mt = aar["metrics"]
    j = mt["judgment"]
    if e.phase != "COMPLETE":
        st.warning("Instructor preview: the exercise is still running, so these figures are provisional.")
    st.subheader("Final assessment")
    c = st.columns([1.1, 1.5, 1.3, 1.3, 1])
    c[0].metric("Score", f"{fa['score']:.0f} / 100")
    c[1].metric("Assessment", fa["band"].title())
    if fa.get("groups"):
        for col_, g_ in zip(c[2:4], fa["groups"]):
            col_.metric(g_["name"], f"{g_['points']:.1f} / {g_['weight']:.0f}")
    else:
        c[2].metric("Defensible", f"{sum(p['defensible'] for p in fa['pirs'])}/{len(fa['pirs'])}",
                    help="Requirements whose standing report or withholding the evidence supported")
        c[3].metric("Calibration", f"{mt['uncertainty_calibration']:.0%}")
    c[4].metric("Aircraft lost", len(e.s["airframe_lost"]))
    _meta = {"operation": m["title"], "analyst": sess.trainee, "session": sess.id, "seed": e.seed,
             "agents": (_cl.model if _cl and sess.llm else "scripted stand-ins"),
             "date": datetime.fromtimestamp(sess.created, timezone.utc).strftime("%d %b %Y")}
    x1, x2, x3 = st.columns([1.3, 1.3, 3])
    try:
        x1.download_button("Export one-page report (PDF)", report.one_page_pdf(fa, _meta), type="primary",
                           file_name=f"watchfloor_report_{sess.id}.pdf", mime="application/pdf", width="stretch",
                           icon=":material/picture_as_pdf:")
    except Exception:                                   # reportlab not installed: the printable page still works
        x1.caption("PDF export needs the reportlab package.")
    x2.download_button("Printable version (HTML)", report.one_page_html(fa, _meta), width="stretch",
                       file_name=f"watchfloor_report_{sess.id}.html", mime="text/html", icon=":material/print:")
    x3.caption("One page: the score, each criterion with the standard it comes from, every requirement against "
               "what was really there, strengths and points to work on.")
    if fa.get("spoken"):
        with st.container(border=True):
            st.markdown(f":material/record_voice_over: **Debrief from the J2** `[{fa['spoken']['mode']}]`")
            st.markdown(fa["spoken"]["text"].replace("\n", "  \n"))
            st.caption("Worded by the White Cell from the engine's assessment below. The figures below are the "
                       "authority; they are computed from the audit log, not by a model.")
    # v11: the exercise in charts
    st.markdown("#### The exercise at a glance")
    st.caption("Hover any slice, bar, legend entry or band for the detail; hovering a legend entry or a node highlights "
               "it in its chart.")
    _rows = charts.taskings(e)
    g1, g2, g3 = st.columns([1.4, 0.9, 1.1])
    with g1:
        st.markdown(ui.section("Points earned against points available", "check"), unsafe_allow_html=True)
        st.altair_chart(charts.score_bars(fa) if fa.get("groups") else charts.score_donut(fa), width="stretch")
    with g2:
        st.markdown(ui.section("What happened to each tasking", "plan"), unsafe_allow_html=True)
        _rd = charts.results_donut(_rows)
        if _rd is not None:
            st.altair_chart(_rd, width="stretch")
        else:
            st.caption("Nothing was tasked.")
    with g3:
        st.markdown(ui.section("For discussion (not scored)", "info"), unsafe_allow_html=True)
        if fa.get("indicators"):
            st.markdown("".join(ui.card(f'<b>{ui.esc(x["name"])}</b>{ui.chip(str(x["value"]), "mono")}',
                                        f'<span class="ca-sub">{ui.esc(x["note"])}</span>') for x in fa["indicators"]),
                        unsafe_allow_html=True)
        else:
            _tb = charts.tempo_bars(tempo(e))
            if _tb is not None:
                st.altair_chart(_tb, width="stretch")
    if _rows:
        st.markdown(ui.section(f"Where every tasking went ({len(_rows)})", "sat",
                               '<span class="ca-sub">source · result · what it gave you; hover a node or band to trace it</span>'),
                    unsafe_allow_html=True)
        st.markdown(f'<div class="ca-sankey">{charts.sankey_svg(_rows)}</div>', unsafe_allow_html=True)
    st.markdown("#### Scorecard")
    if fa.get("groups"):
        st.caption("Each criterion is tied to a published standard and measured from the record of this exercise.")
        for g_ in fa["groups"]:
            st.markdown(ui.section(f"{g_['name']} · {g_['points']:.1f} of {g_['weight']:.0f}", "check"),
                        unsafe_allow_html=True)
            st.markdown("".join(
                ui.details(
                    f'<b>{ui.esc(x["name"])}</b>{ui.chip(f"{x[chr(112)+"oints"]:.1f} / {x["weight"]:.0f}", "mono " + ("ok" if x["rate"] >= .8 else "warn" if x["rate"] >= .5 else "bad"))}'
                    f'<span class="ca-sub">{ui.esc(x["detail"])}</span>',
                    ui.kv([("Standard", ui.esc(x["standard"])), ("How it is measured", ui.esc(x["measures"])),
                           ("Result", f'{x["rate"]:.0%} of {x["weight"]:.0f} points')]),
                    "ok" if x["rate"] >= .8 else "warn" if x["rate"] >= .5 else "bad")
                for x in fa["components"] if x.get("group") == g_["name"]), unsafe_allow_html=True)
        st.caption("85+ highly defensible · 70+ defensible · 50+ partly defensible · below 50 not defensible. The "
                   "criteria follow ICD 203 and joint collection-management doctrine; the weights between them are "
                   "a training design choice and can be changed in the scenario file.")
    else:
        st.dataframe(pd.DataFrame([{"Component": x["name"], "Points": x["points"], "Out of": x["weight"],
                                    "Result": x["rate"], "Evidence": x["detail"], "What it measures": x["measures"]}
                                   for x in fa["components"]]),
                     hide_index=True, width="stretch",
                     column_config={"Result": st.column_config.ProgressColumn(min_value=0, max_value=1, format="percent"),
                                    "Points": st.column_config.NumberColumn(format="%.1f"),
                                    "Component": st.column_config.TextColumn(width=190),
                                    "Evidence": st.column_config.TextColumn(width=340)})
        st.caption("85+ highly defensible · 70+ defensible · 50+ partly defensible · below 50 not defensible.")
    l, r_ = st.columns(2)
    with l:
        st.markdown("#### What went well")
        for s_ in fa["strengths"] or ["Nothing scored above 80%."]:
            st.markdown(f"- :green[:material/check_circle:] {s_}")
    with r_:
        st.markdown("#### What to work on")
        for s_ in fa["weaknesses"] or ["Nothing scored below 60%."]:
            st.markdown(f"- :orange[:material/warning:] {s_}")

    st.markdown("#### Defensibility of each decision")
    for p in aar["pirs"]:
        with st.container(border=True):
            st.markdown(f"**{p['pir']}** (due T{p['deadline']}): {p['question']}")
            if p["decision"]:
                s = p["score"]
                st.markdown(f"{':green[:material/check_circle: **Defensible**]' if s['defensible'] else ':red[:material/cancel: **Not defensible**]'}: "
                            f"**{p['decision']['decision']}** at {p['decision']['confidence']} confidence"
                            + (f", assessed *{ASSESSMENTS[s['assessment']].split(':')[0].lower()}*" if s.get("assessment") else "")
                            + f", filed turn {p['decision']['turn']} · {'; '.join(s['reasons'])}")
                st.markdown(f"Engine's assessment of the evidence when you filed: **{s['evidence_state']}**, "
                            f"supporting up to **{s['supported_confidence']}** confidence"
                            + (" and the reading *" + " or ".join(ASSESSMENTS[x].split(":")[0].lower()
                                                                  for x in s["supported_assessments"]) + "*."
                               if s.get("supported_assessments") else "."))
                if s["calibration_issues"]:
                    st.warning("; ".join(s["calibration_issues"]))
                _filed = (sess.engine.s["products"].get(p["pir"]) or {}).get("text")
                if _filed:
                    with st.expander("Your report as filed"):
                        st.code(_filed, language=None, wrap_lines=True)
            else:
                st.caption("no report filed")
            for fd in p.get("first_drafts", []):
                st.caption(f"First draft, turn {fd['turn']}, before Blue's challenge: {fd['decision']} at "
                           f"{fd['confidence']} would have been "
                           f"{'defensible' if fd['defensible'] else 'NOT defensible'}; Blue raised "
                           f"{', '.join(fd['concerns_raised']) or 'nothing'}.")
            st.caption("Why: " + p["causal_attribution"])

    su = fa["surprises"]
    if fa["ground_truth"]:
        st.markdown("#### What was really there")
        st.caption(f"The questions were the J2's best guess. {su['total']} of {len(fa['ground_truth'])} were not what "
                   f"the question assumed; your collection established {su['identified']} of them and your reports "
                   f"got {su['reported_correctly']} right. This is revealed only now.")
    for g in fa["ground_truth"]:
        tag = (":gray[:material/check_circle: as expected]" if not g["surprise"] else ":green[:material/verified: NOT A THREAT]"
               if g["kind"] == "benign" else ":orange[:material/report: A DIFFERENT THREAT]")
        st.markdown(f"- **{g['pir']}** {'(injected) ' if g['injected'] else ''}{tag}: {g['truth']}  \n"
                    f"  {'Shown by ' + ', '.join(g['identified_by']) if g['identified'] else 'Never established by your collection'}"
                    f"; {g['verdict']}.")

    st.markdown("#### Alternative courses of action")
    st.markdown("**Reporting**")
    if not fa["reporting_alternatives"]:
        st.markdown("- Every report matched what the evidence and the channels supported.")
    for x in fa["reporting_alternatives"]:
        st.markdown(f"- **{x['pir']}** (turn {x['turn']}): you chose {x['you']}. {'; '.join(x['issues']).capitalize()}.  \n"
                    f"  :material/arrow_forward: {x['alternative']}")
    st.markdown("**Collection: knowable when you tasked**")
    if not fa["foreseeable"]:
        st.markdown("- No plan carried a weakness that was visible at the time.")
    for f in fa["foreseeable"]:
        for x in f["facts"]:
            st.markdown(f"- Turn {f['turn']}: {x}.")
    st.markdown("**Collection: with hindsight**")
    if not fa["collection_alternatives"]:
        st.markdown("- No other plan would have collected materially more against the moves Red made.")
    for x in fa["collection_alternatives"]:
        st.markdown(f"- **Turn {x['turn']}**  \n  You tasked: " + "; ".join(x["yours"])
                    + "  \n  :material/arrow_forward: Alternative: " + "; ".join(x["alternative"]))
    st.caption(fa["caveat"])

    st.markdown("#### Replay of the whole exercise")
    if e.s["history"]:
        st.caption("Every turn, back to back, with Red's moves revealed. Use the turn chips to jump.")
        map_view(mapdata.replay_payload(e, instructor=True if e.phase == "COMPLETE" else instructor), "out")

    st.caption(f"Plans: {j['plans_own']} your own, {j['plans_adopted_from_blue']} adopted from Blue, "
               f"{j['plans_changed_after_challenge']} changed after Blue's challenge · Reports: {j['reports_filed']} "
               f"filed ({j['reports_filed_early']} early), {j['reports_revised_after_challenge']} revised after "
               f"challenge · first drafts defensible {j['first_drafts_defensible']}/{j['first_drafts']} · "
               f"{j['taskings']} tasking(s), {j['escalations_used']} escalation(s), {j['relocations']} aircraft "
               f"re-based · Red violations {mt['red_information_violations']} · audit chain "
               f"{'intact' if mt['audit_chain_intact'] else 'BROKEN'}")
    if instructor:
        st.info("Red's observations, tool calls, actions and their effects are in the **Red Cell** tab.",
                icon=":material/visibility:")
    d1, d2, d3 = st.columns(3)
    d1.download_button("Download outbrief (text)", format_assessment(fa) + "\n\n" + format_aar(aar),
                       file_name=f"outbrief_{sess.id}.txt")
    if e.s["history"]:
        import tempfile
        _tmp = Path(tempfile.gettempdir()) / f"replay_{sess.id}.html"
        d2.download_button("Download replay (HTML, works offline)",
                           Path(viz.export_html(e, _tmp, instructor=e.phase == "COMPLETE" or instructor)).read_text(),
                           file_name=f"replay_{sess.id}.html", mime="text/html")
    if instructor:
        st.subheader("Instructor: compare saved sessions")
        rows = []
        for sv in Session.list_saved()[:40]:
            try:
                other = sess if sv["id"] == sess.id else Session.load(sv["id"])
                om = build_aar(other.engine)["metrics"]
                oj = om["judgment"]
                osc = scorecard(other.engine)
                rows.append({"Trainee": sv["trainee"], "Session": sv["id"], "Seed": sv["seed"], "Orbits": sv["orbits"],
                             "Progress": "complete" if sv["phase"] == "COMPLETE" else f"turn {sv['turn']} {sv['phase'].lower()}",
                             "Score": osc["total"], "Assessment": osc["band"].title(),
                             "Defensible": f"{om['defensible_decision_rate']:.0%}",
                             "Calibration": f"{om['uncertainty_calibration']:.0%}",
                             "First drafts OK": f"{oj['first_drafts_defensible']}/{oj['first_drafts']}",
                             "Own plans": f"{oj['plans_own']}/{oj['plans']}",
                             "Revised after challenge": oj["reports_revised_after_challenge"],
                             "Aircraft lost": len(other.engine.s.get("airframe_lost", {})),
                             "Escalations": oj["escalations_used"], "Live agents": "yes" if sv["llm"] else "no",
                             "Updated": datetime.fromtimestamp(sv["updated"], timezone.utc).strftime("%d %b %H:%MZ")})
            except Exception as ex:  # a damaged save must not break the review
                rows.append({"Trainee": sv.get("trainee"), "Session": sv["id"], "Progress": f"unreadable: {ex}"})
        st.dataframe(pd.DataFrame(rows), hide_index=True, width="stretch")


# ================================================================ log
with tab_log:
    recs = e.log.records
    df = pd.DataFrame([{"seq": r["seq"], "turn": r["turn"], "phase": r["phase"], "actor": r["actor"],
                        "kind": r["kind"], "hash": r["hash"]} for r in recs])
    if not instructor and len(df):
        df = df[~df["kind"].isin(["RED_SNAPSHOT", "RED_ACTIONS", "RED_FIREWALL_BLOCK"])
                & ~((df["kind"] == "AGENT_CALL") & (df["actor"] == "red_agent"))]
        st.caption("Red-side records are hidden in the trainee view.")
    st.dataframe(df, hide_index=True, width="stretch", height=420)
    if instructor or e.phase == "COMPLETE":
        st.download_button("Download audit log (JSONL)", Path(sess.log_path).read_text(),
                           file_name=Path(sess.log_path).name)
    else:
        st.caption("The full log can be downloaded when the exercise is complete.")

# ================================================================ rules
with tab_assets:
    st.caption("Reference for every collector in this exercise: click an icon, drag the model to turn it. Real-world "
               "figures come from the sources on each card; the 'In this exercise' rows are the rules you play under.")
    with frame_slot("assets"):
        viz.asset_info(assetdata.payload(e), key=f"assetinfo_{sess.id}")

GLOSSARY = [
    ("PIR", "Priority intelligence requirement: a question the commander needs answered to make a decision."),
    ("LTIOV", "Latest time information is of value: here, the requirement's deadline. An answer after it is late."),
    ("Collection management", "Turning requirements into tasking: matching each question to a collector that can "
                              "answer it in time, and following up on what comes back."),
    ("Triage", "With more requirements than collection, deciding which get the best asset, which get a second-best "
               "look and which are accepted as risk, in the consumer's priority order."),
    ("Cueing", "Using one collector's result to point another: a wide-area radar track that tells a sharp camera where to look."),
    ("Redundancy", "Tasking a second collector against an important requirement so one failure does not leave a gap."),
    ("Mix", "Using different kinds of sensor on one requirement (optical and radar), so that what defeats one does not defeat the other."),
    ("NIIRS", "National Imagery Interpretability Rating Scale: how much an analyst can tell from an image, 0 to 9."),
    ("EO / SAR / ISAR", "Electro-optical (camera) imagery; synthetic aperture radar imagery; inverse SAR, which images a moving ship's profile."),
    ("CFLOS", "Cloud-free line of sight: the probability that an electro-optical sensor has an unobstructed view of "
              "the target through the cloud at its elevation angle. The METOC brief gives it at nadir; each option gives its own."),
    ("Nadir / elevation angle", "Nadir is the point directly beneath the sensor: a look at nadir is at 90 degrees elevation. "
                                "Elevation angle is measured at the target, up from the horizon to the sensor; a low "
                                "elevation angle is an oblique look through more cloud."),
    ("Time over target", "When the sensor is in position to image the target: a satellite's pass, or an aircraft's time on orbit."),
    ("SAM", "Surface-to-air missile. Its engagement envelope is the volume in which it can hit an aircraft."),
    ("UAS / HALE", "Unmanned aircraft system; high-altitude, long-endurance (the Global Hawk, the Triton, the WZ-7)."),
    ("SATCOM", "Satellite communications. Beyond-line-of-sight links to an aircraft or a terminal run over it."),
    ("EMCON", "Emission control: a unit restricting its own transmissions, often before it moves."),
    ("CCD", "Camouflage, concealment and deception: measures that hide a target or make an image show something false."),
    ("Tipper", "A report that cues collection: it says where to look and is not itself confirmation."),
    ("Sortie", "One flight by one aircraft. To sortie, of ships or submarines: to put to sea."),
    ("PED", "Processing, exploitation and dissemination: the work between collection and a usable report."),
    ("PACE", "Primary, alternate, contingency, emergency: the ordered set of ways to get a report through."),
    ("Stand-off", "Collecting from outside the reach of the defences, at the cost of a longer, shallower look."),
    ("A2/AD", "Anti-access and area denial: the defences that make a sector dangerous to enter."),
    ("CAP", "Combat air patrol: fighters holding station over an area."),
    ("ROE", "Rules of engagement: what a force is permitted to do."),
]

with tab_rules:
    with st.expander("Terms used in this exercise", icon=":material/dictionary:"):
        st.markdown(ui.kv([(k_, ui.esc(v_)) for k_, v_ in GLOSSARY]), unsafe_allow_html=True)
    st.code(RULES)
    st.subheader("Collection assets")
    st.dataframe(pd.DataFrame(
        [{"Asset": a["id"], "Type": a["type"], "Sensor": SENSOR_NAME.get(a["sensor"], a["sensor"]),
          "Image quality": e.res_word(a["res"]) if a["sensor"] == "EO" else ("radar imagery, " + e.res_word(a["res"]) if a["sensor"] == "SAR" else "radar tracks, no image"),
          "What it can tell you": a.get("quality_note", ""),
          "Base": scn.get("bases", {}).get(e.base_of(a["id"]), {}).get("name", "-"),
          "Reaches": ", ".join(e.reach(a)), "Stands down after use": f"{e.cooldown_of(a)} turn(s)",
          "Notes": a.get("note", "")} for a in _air]
        + [{"Asset": s_["id"], "Type": s_["type"], "Sensor": SENSOR_NAME.get(s_["sensor"], s_["sensor"]),
            "Image quality": "per pass (see each pass)", "What it can tell you": s_.get("quality_note", ""),
            "Base": "orbit", "Reaches": "where its orbit passes",
            "Stands down after use": f"{e.cooldown_of(s_)} turn(s)" if s_.get("national") else "none",
            "Notes": "National: one collection a turn." if s_.get("national") else
            f"Commercial: imagery arrives {s_.get('latency', 0)} turns after the pass; "
            f"{pct(s_.get('bump_risk', 0))} chance the vendor bumps the order."} for s_ in scn["satellites"]]
        + ([{"Asset": "ARCHIVE", "Type": scn["commercial_archive"]["type"], "Sensor": "Optical",
             "Image quality": e.res_word(scn["commercial_archive"]["res"]),
             "What it can tell you": scn["commercial_archive"].get("quality_note", ""),
             "Base": "vendor catalogue", "Reaches": "any sector", "Stands down after use": "one order a turn",
             "Notes": scn["commercial_archive"]["note"]}] if scn.get("commercial_archive") else [])),
        hide_index=True, width="stretch")
    st.caption("Aircraft types are ones the United States flies in the Indo-Pacific today, and the bases and places "
               "are real; the crisis, the numbers, this basing and the performance figures are simplified for the "
               "exercise. The satellites are the named real spacecraft on their real orbits. See the Asset info tab "
               "for each one's real-world figures and sources.")
    if e.scn.get("event_pool"):
        st.subheader("White Cell events")
        st.caption("One or two a turn, set by the seed. Each is checked against the state of the exercise when "
                   "it fires, and its notice states exactly what it changes. Threat events add a system to the "
                   "engagement calculation, so their effect is computed, not a fixed figure.")
        _ek = {"threat": "OPFOR threat (ordered by the Red commander)", "counter_recon": "OPFOR reconnaissance (ordered by the Red commander)", "space": "Space environment", "comms": "Communications",
               "friction": "Friction", "support": "Support"}
        st.dataframe(pd.DataFrame([{"Event": m_["title"], "Kind": _ek.get(m_["kind"], m_["kind"]),
                                    "What it does": m_.get("rule", "")}
                                   for m_ in e.scn["event_pool"]]), hide_index=True, width="stretch")
    if e.scn.get("mainland_threats") and e.computed("risk"):
        st.subheader("Air-defence and anti-satellite parameters (notional)")
        st.caption("The inputs to the engagement and laser calculations. They are illustrative values chosen to be "
                   "plausible for the system type, not assessments of real systems, and can be changed in the "
                   "scenario file.")
        st.dataframe(pd.DataFrame(
            [{"System": d_["name"], "Where": f"sector {sid_}", "Kind": d_.get("kind", "sam"),
              "Range (km)": d_["range_km"], "Probability of kill": d_["pk"], "Readiness": d_["readiness"]}
             for sid_, sec_ in scn["sectors"].items() for d_ in sec_.get("defences", [])]
            + [{"System": x_["name"], "Where": "mainland", "Kind": x_["kind"],
                "Range (km)": x_.get("ring_km", x_["range_km"]), "Probability of kill": x_.get("pk"),
                "Readiness": x_.get("readiness")} for x_ in scn["mainland_threats"]]),
            hide_index=True, width="stretch")
    if e.scn.get("modifier_pool"):
        st.subheader("White Cell events")
        st.caption("One a turn, over one sector, for that turn only. Which one, where and when is set by the seed.")
        st.dataframe(pd.DataFrame([{"Event": m_["title"],
                                    "Effect": (f"+{round(m_['cloud_add'] * 100)} points cloud risk on optical collection"
                                               if m_.get("cloud_add") else
                                               f"engagement risk ×{m_['risk_mult']:.1f}" if m_.get("risk_mult") else
                                               f"+{round(m_.get('risk_add', 0) * 100)} points engagement risk"),
                                    "Can fall on": ", ".join(f"{s_} {scn['sectors'][s_]['name']}" for s_ in m_["sectors"]),
                                    "Turns": ", ".join(map(str, m_["turns"]))} for m_ in e.scn["modifier_pool"]]),
                     hide_index=True, width="stretch")
    st.subheader("Level of intelligence each requirement asks for")
    st.caption("Three levels, each with the optical image quality that supports it on the public National Imagery "
               "Interpretability Rating Scale (NIIRS). IDENTIFY (low bar, medium imagery, 1 to 2.5 m): what kind "
               "of thing it is, such as an amphibious ship rather than a ferry. CLASSIFY (medium bar, high imagery, "
               "0.4 to 1 m): its class or type, such as small craft, aircraft on an apron or equipment on a pad. "
               "TARGET (high bar, very high imagery, finer than 0.4 m): enough detail to fix and describe it for "
               "targeting, such as radar arrays and masts. The ratings are approximate: NIIRS depends on more "
               "than ground sample distance. Imaging radar (the radar satellites and the Global Hawk) can "
               "identify by size, outline and layout at medium confidence but never classify or target; the "
               "Triton's maritime radar identifies large ships only. The Triton can drop below the cloud for a "
               "close camera look (identify and classify, at full air-defence risk). On the Plan map an option's outline is green when it meets its requirement "
               "with no risk, yellow when it meets it at some risk, red when it cannot meet it, and grey when it "
               "is unavailable.")
    st.dataframe(pd.DataFrame([{"Requirement": p_["id"], "Question": p_["question"],
                                "Level": e.pir_level(p_)["level"].upper() + f" ({e.pir_level(p_)['bar']} bar)",
                                "Image quality needed": e.res_word(e.id_need(p_)),
                                "To see that something is there": e.res_word(p_.get("detect_res", "low"))}
                               for p_ in e.all_pirs()]),
                 hide_index=True, width="stretch")
    st.subheader("Communications channels")
    st.dataframe(pd.DataFrame([{"Channel": c["channel"], "What it is": c["name"], "Bearer": c["bearer"],
                                "Arrives": "same turn" if not c["delay"] else f"+{c['delay']} turn",
                                "Notes": c["desc"]} for c in e.comms_picture()]), hide_index=True, width="stretch")
    if m.get("orbit_provenance"):
        st.subheader("Orbital data provenance")
        st.caption(f"{m['orbit_source']} · start {m['exercise_start']} · fingerprint {m['orbit_fingerprint']}. "
                   "Each satellite in this exercise is the real spacecraft named here, on its real orbit (public "
                   "CelesTrak elements propagated with Skyfield from the exercise start). The orbit is geometry "
                   "only: it says nothing about the real satellite's tasking or availability.")
        st.dataframe(pd.DataFrame([{"Asset": k, "Spacecraft": v["proxy"], "NORAD": v.get("catnr"),
                                    "TLE epoch": v.get("epoch"), "Age (d)": v["tle_age_days"],
                                    "Status": v["status"], "Source": v.get("source")}
                                   for k, v in m["orbit_provenance"].items()]),
                     hide_index=True, width="stretch")
        for n in m.get("orbit_notes", []) + m.get("orbit_errors", []):
            st.warning(n)
        with st.expander("Every satellite window in the exercise"):
            st.dataframe(pd.DataFrame(scn["windows"]), hide_index=True, width="stretch")

_apply_scroll()      # last: the page is fully drawn, so the step bar can be found
