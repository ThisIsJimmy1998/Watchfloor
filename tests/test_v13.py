"""v13: the page resyncs after a dropped connection; a refresh keeps the sign-in; no carrier group; orange laser."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = (ROOT / "watchfloor/app.py").read_text()
WEB = ROOT / "watchfloor/web"


def test_sync_view_is_loaded_and_asks_for_a_fresh_run_after_a_reconnect():
    idx = (WEB / "index.html").read_text()
    assert '<script src="sync.js"></script>' in idx
    js = (WEB / "sync.js").read_text()
    assert "CA.views.sync" in js and "reconnected" in js and "setValue" in js and "visibilitychange" in js
    assert "fetch(" not in js and "XMLHttpRequest" not in js                       # no network requests (CONTRACT)
    # the host-page watchdog: reloads a page left blank after a reconnect, at most once every 30 s
    assert "__caWatch" in js and "blank after reconnect" in js and "sessionStorage" in js and "30000" in js
    assert "viz.sync(" in APP


def test_signin_cookie_is_a_keyed_hash_not_the_passcode():
    assert 'hmac' in APP and 'compare_digest(st.context.cookies.get("wf_auth"' in APP
    assert "max-age=43200" in APP and "SameSite=Lax" in APP
    import hashlib, hmac
    tok = hmac.new(b"example-pass", b"watchfloor-auth-v1", hashlib.sha256).hexdigest()[:40]
    assert "example-pass" not in tok and len(tok) == 40


def test_carrier_group_removed_and_map_extent_restored():
    scn = json.loads((ROOT / "watchfloor/data/scenario_scs.json").read_text())
    assert "red_forces" not in scn and scn["extent"]["lat"][1] == 24.5
    tm = (WEB / "tacmap.js").read_text()
    assert "carrier" not in tm.lower() or "carrier" not in re.sub(r"bulk carriers?", "", tm.lower())
    assert "drawRedForces" not in tm and "red_forces" not in tm


def test_laser_is_drawn_in_a_hostile_colour_everywhere():
    tm = (WEB / "tacmap.js").read_text()
    assert not re.search(r"#b9ffb9|160,\s*255,\s*160|120,\s*255,\s*120|190,\s*255,\s*190", tm)
    assert "asat_laser: { col: '#ff7a1a'" in tm and "['laser', 'Laser: can dazzle optical satellites', { fill: '#ff7a1a' }]" in tm
