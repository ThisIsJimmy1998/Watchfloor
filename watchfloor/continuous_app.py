"""Authenticated Streamlit host for the continuous browser experience."""
from __future__ import annotations

import copy
import hashlib
import json
import re
import secrets
from pathlib import Path

import streamlit as st

from . import viz
from .continuous import build_world
from .continuous_server import browser_world, handle_command, load_world, new_watch, save_world

SAVE_ROOT = Path(__file__).resolve().parent.parent / "runs" / "continuous-streamlit"


def _save_path(sid: str) -> Path:
    root = SAVE_ROOT.resolve()
    path = root / f"{sid}.json"
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", sid) or path.resolve().parent != root:
        raise ValueError("Invalid saved exercise location")
    return path


def _open_trainer():
    st.query_params["mode"] = "trainer"
    st.query_params.pop("live", None)


def _player_ledger(world: dict) -> dict:
    """The public record through the saved cursor: the requirements issued and due.

    The player's imagery, reports and score stay in the browser that played the watch; export the
    outbrief from Review there. This file never carries the hidden ground truth or Red's decisions.
    """
    cursor = world["meta"].get("playback_time", 0)
    entries = []
    for pir in world["pirs"]:
        if pir["issued"] > cursor:
            continue
        entries.append({"t": pir["issued"], "kind": "pir_issued", "pir": pir["id"], "title": pir["title"],
                        "question": pir["question"], "priority": pir["priority"], "ltiov": pir["deadline"]})
        if pir["deadline"] <= cursor:
            entries.append({"t": pir["deadline"], "kind": "pir_deadline", "pir": pir["id"]})
    return {"format": "watchfloor-player-ledger-v2", "epoch": world["epoch"], "seed": world["seed"],
            "through_seconds": cursor, "events": sorted(entries, key=lambda entry: entry["t"])}


def run():
    st.markdown("""<style>
    [data-testid="stAppViewContainer"]{background:#060d14}
    .block-container{max-width:none!important;padding:0!important}
    [data-testid="stHeader"],#MainMenu,footer{display:none}
    [data-testid="stSidebar"]{background:#0b1722}
    [data-testid="stElementContainer"]:has(.wf-hide-marker){display:none}
    .st-key-continuous_navigation{padding:8px 16px;background:#0b1722}
    iframe[title="watchfloor.viz.watchfloor_view"]{min-height:920px;border:0}
    </style>""", unsafe_allow_html=True)
    # A visible keyboard-accessible switch remains available even when the
    # sidebar is collapsed and the immersive host hides Streamlit's header.
    with st.container(key="continuous_navigation"):
        st.button("Open turn-based trainer", key="continuous_to_trainer", on_click=_open_trainer)
    requested = str(st.query_params.get("live", ""))
    requested = requested if re.fullmatch(r"[A-Za-z0-9_-]{43}", requested) else None
    sid = st.session_state.get("continuous_sid")
    if requested and requested != sid:
        sid = requested
        st.session_state.pop("continuous_world", None)
        st.session_state.pop("continuous_command", None)
    if not sid or not re.fullmatch(r"[A-Za-z0-9_-]{43}", sid):
        sid = secrets.token_urlsafe(32)
    st.session_state.continuous_sid = sid
    st.query_params["live"] = sid
    try:
        path = _save_path(sid)
        if "continuous_world" not in st.session_state:
            world = load_world(path) if path.exists() else new_watch(build_world())
        else:
            world = st.session_state.continuous_world
    except (ValueError, OSError):
        # Keep an unreadable or corrupted original available for recovery.
        st.warning("The saved exercise could not be restored. Its file has been retained; a new exercise is ready.")
        sid = secrets.token_urlsafe(32)
        st.session_state.continuous_sid = sid
        st.query_params["live"] = sid
        path = _save_path(sid)
        world = new_watch(build_world())
        st.session_state.pop("continuous_command", None)
        st.session_state.pop("continuous_world", None)
    if "continuous_world" not in st.session_state:
        st.session_state.continuous_world = world
        try:
            save_world(world, path)
        except (ValueError, OSError):
            st.warning("This exercise is open in memory, but saving is unavailable. The playback position will not survive a reload until saving is restored.")
    world = st.session_state.continuous_world
    with st.sidebar:
        st.caption("WATCHFLOOR · CONTINUOUS OPERATIONS")
        st.write("Operation CORAL SENTRY: one 24-hour watch. Real orbital geometry. Invented crisis, forces and weather.")
        seed = st.number_input("Exercise seed", value=int(world["seed"]), min_value=-2147483648,
                               max_value=2147483647, key=f"continuous_seed_{sid}")
        heavy = st.toggle("Heavy requirement load (triage)", value=world["meta"].get("load") == "heavy",
                          key=f"continuous_load_{sid}",
                          help="Four requirements at the start and four more during the watch: more than the collectors can cover well.")
        if st.button("Start a new continuous exercise", use_container_width=True):
            new_sid = secrets.token_urlsafe(32)
            try:
                new_world = handle_command(world, {"type": "reset", "seed": int(seed),
                                                   "load": "heavy" if heavy else "standard"})
                save_world(new_world, _save_path(new_sid))
            except (ValueError, OSError) as exc:
                st.error(f"The new exercise could not be saved: {exc}")
            else:
                st.session_state.continuous_sid = new_sid
                st.session_state.continuous_world = new_world
                st.session_state.pop("continuous_command", None)
                st.query_params["live"] = new_sid
                st.rerun()
        st.caption("Red is a rule-based commander and the White Cell a seeded event draw; no model key is needed. The turn trainer retains the live model roles.")
        st.download_button("Export player ledger", data=json.dumps(_player_ledger(world), indent=2),
                           file_name="watchfloor-player-ledger.json", mime="application/json", use_container_width=True,
                           help="Requirements issued and due through the latest playback checkpoint. Export imagery, reports and the score from Review in the game.")
    value = viz._comp()(payload=browser_world(world), key=f"continuous_{sid}", default=None)
    token = (sid, hashlib.sha256(json.dumps(value, sort_keys=True, default=str).encode()).hexdigest())
    if isinstance(value, dict) and token != st.session_state.get("continuous_command"):
        st.session_state.continuous_command = token
        try:
            updated = handle_command(world, value)
            save_world(updated, path)
        except (ValueError, OSError) as exc:
            updated = copy.deepcopy(world)
            updated["meta"]["command_error"] = str(exc)
        st.session_state.continuous_world = updated
        st.rerun()
    st.stop()
