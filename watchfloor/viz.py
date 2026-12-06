"""Browser views: the operations map (planning + animated replay, flat and globe) and the briefing.

Both are plain JavaScript drawn on a canvas (web/tacmap.js, web/briefing.js) with no libraries and
no network requests, so they work offline.  This module is the only bridge to them:

* `ops_map(payload, key)`   the operations map inside the Streamlit app; returns the trainee's click
* `briefing(payload, key)`  the opening briefing; returns {"type": "briefing_done"} when it ends
* `pir_board(payload, key)` the requirements board on the Exercise tab; returns the requirement clicked
* `sync(rev)`               invisible: redraws the page after a dropped connection comes back
* `logo_img(...)`           the logo as an inline image tag (the SVG files live in web/)
* `export_html(engine, path)`  one self-contained HTML file with the animated replay of every turn

The data for the map comes from `mapdata.py`, which reads only the engine.
"""
from __future__ import annotations

import json
from pathlib import Path

from .guardrails import LABEL
from .mapdata import replay_payload
from .orbits import sector_geo

WEB = Path(__file__).parent / "web"
_component = None


def _comp():
    global _component
    if _component is None:
        import streamlit.components.v1 as components
        _component = components.declare_component("watchfloor_view", path=str(WEB))
    return _component


def ops_map(payload: dict, key: str):
    """Render the operations map. Returns the last value the view sent (a click), or None."""
    return _comp()(payload=payload, key=key, default=None)


def sync(rev: str, key: str = "ca_sync"):
    """An invisible frame that asks for one fresh run after the browser's connection drops and comes back (or
    the tab returns from the background), so the page never sits on a turn the server has already closed."""
    return _comp()(payload={"view": "sync", "rev": rev}, key=key, default=None)


def pir_board(payload: dict, key: str):
    """Render the requirements board. Returns the last value the view sent (a selection), or None."""
    return _comp()(payload=payload, key=key, default=None)


def asset_info(payload: dict, key: str):
    """Render the asset reference (icons, a rotatable pixel model, technical card)."""
    return _comp()(payload=payload, key=key, default=None)


def logo_img(name: str = "logo.svg", width: str = "min(560px, 100%)", alt: str = "Watchfloor") -> str | None:
    """An <img> tag carrying the logo inline (no request leaves the page), or None if the file is missing."""
    import base64
    f = WEB / name
    if not f.exists():
        return None
    data = base64.b64encode(f.read_bytes()).decode()
    return f'<img src="data:image/svg+xml;base64,{data}" alt="{alt}" style="width:{width};height:auto;display:block">'


def briefing_audio(lines: list[dict]) -> list:
    """Recorded voice for each briefing line (web/audio, made by make_voices.py), or None for a line whose text
    has changed since it was recorded, so the voice never says something different from the screen."""
    import json as _json
    man_f = WEB / "audio" / "manifest.json"
    if not man_f.exists():
        return [None] * len(lines)
    man = {x["i"]: x for x in _json.loads(man_f.read_text()).get("lines", [])}
    out = []
    for i, ln in enumerate(lines):
        x = man.get(i)
        ok = x and x.get("text") == ln.get("t") and (WEB / "audio" / x["file"]).exists()
        out.append({"src": f"audio/{x['file']}", "seconds": x["seconds"], "voice": x.get("voice", "")} if ok else None)
    return out


def briefing_payload(scn: dict) -> dict:
    b = scn["briefing"]
    # the briefing keeps a close-in map of the operating area; a base outside it is marked as off the edge
    ext = b.get("extent") or scn.get("extent") or {"lon": [104.5, 127.5], "lat": [4.5, 25.5]}
    outside = lambda v: not (ext["lon"][0] <= v["lon"] <= ext["lon"][1] and ext["lat"][0] <= v["lat"] <= ext["lat"][1])
    return {"view": "briefing", "title": b["title"], "subtitle": b.get("subtitle", ""), "label": "",
            "speakers": b["speakers"], "lines": b["lines"], "cta": b.get("cta", "Begin"),
            "audio": briefing_audio(b["lines"]),
            "sectors": [{"id": k, "name": v["name"], "lat": sector_geo(scn)[k][0], "lon": sector_geo(scn)[k][1],
                         "a2ad": bool(v["red_a2ad"]), "ring_km": v.get("ring_km", 0)} for k, v in scn["sectors"].items()],
            "bases": [{"id": k, "name": v["name"], "lat": v["lat"], "lon": v["lon"],
                       "offmap": bool(v.get("offmap")) or outside(v)}
                      for k, v in scn.get("bases", {}).items()],
            "extent": ext}


def briefing(payload: dict, key: str):
    return _comp()(payload=payload, key=key, default=None)


def export_html(engine, path, instructor: bool = False) -> str:
    """Write a self-contained page (no network needed) that plays the animated replay of every turn."""
    payload = replay_payload(engine, instructor=instructor)
    payload["label"] = LABEL
    geo, js = (WEB / "geo.js").read_text(), (WEB / "tacmap.js").read_text()
    data = json.dumps(payload).replace("</", "<\\/")
    html = f"""<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{engine.scn['meta']['title']}: turn replay</title>
<style>html,body{{margin:0;background:#0e1117;color:#e6edf3;font-family:system-ui,sans-serif}}
header{{background:#1b5e20;color:#fff;text-align:center;padding:4px;font-weight:600;font-size:13px}}
#root{{max-width:1400px;margin:0 auto;padding:8px}}</style></head><body>
<header>{LABEL}</header>
<div id="root"></div>
<script>{geo}</script>
<script>{js}</script>
<script>
window.CA.views.tacmap.render(document.getElementById("root"), {data},
  {{setValue: function () {{}}, setHeight: function () {{}}}});
</script></body></html>"""
    Path(path).write_text(html)
    return str(path)
