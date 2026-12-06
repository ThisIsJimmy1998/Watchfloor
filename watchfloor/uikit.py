"""Small HTML kit for the Exercise tab: line icons, chips, cards and status tiles in one visual language.

Everything here returns a one-line HTML string for st.markdown(..., unsafe_allow_html=True). Streamlit's markdown
keeps inline SVG, <details>/<summary> and class names, so the icons are drawn as inline SVG (no icon font, no
images, no network) and every expandable detail is a native <details> element that works without JavaScript in
Chrome, Firefox and Safari. Text is always escaped. No emojis anywhere: the icons are drawn.
"""
from __future__ import annotations

from html import escape

# ------------------------------------------------------------------ icons (24 x 24, stroked with currentColor)
_P = {
    "sat": '<path d="M9 15l-3 3"/><rect x="9.5" y="3.5" width="5" height="5" transform="rotate(45 12 6)"/>'
           '<path d="M5 9l4 4M15 11l4 4M11 5l2-2M17 13l2-2"/><path d="M4 20a6 6 0 0 1 0-4M8 20a2 2 0 0 0-2-2"/>',
    "air": '<path d="M2 13l8-2V5.5a2 2 0 0 1 4 0V11l8 2v2l-8-1v4l2.5 2v1.5L12 20.5 7.5 21.5V20l2.5-2v-4l-8 1z"/>',
    "radar": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/>',
    "eye": '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "sar": '<path d="M4 18c3-8 13-8 16 0"/><path d="M7 18c2-4.5 8-4.5 10 0"/><path d="M12 18v-9"/><circle cx="12" cy="6.5" r="2"/>',
    "archive": '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
    "cloud": '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>',
    "rain": '<path d="M7 14h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 5.5 4.3 4.3 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
    "threat": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
    "comms": '<path d="M12 10v11M8 21h8"/><path d="M8.5 6.5a5 5 0 0 1 7 0M6 4a8.5 8.5 0 0 1 12 0"/><circle cx="12" cy="9" r="1.4"/>',
    "comms_off": '<path d="M12 10v11M8 21h8"/><path d="M8.5 6.5a5 5 0 0 1 7 0M6 4a8.5 8.5 0 0 1 12 0"/><path d="M3 3l18 18"/>',
    "escalate": '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 16.5v.5"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    "fail": '<circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
    "delay": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "lost": '<path d="M12 3l9 16H3z"/><path d="M9.5 10.5l5 5M14.5 10.5l-5 5"/>',
    "inject": '<path d="M4 4h16v12H8l-4 4z"/><path d="M12 7.5v4M12 13.5v.5"/>',
    "event": '<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="5"/>',
    "blue": '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M9 21h6M12 17v4"/><circle cx="9" cy="11" r="1"/><circle cx="15" cy="11" r="1"/>',
    "question": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.7v.4M12 17v.4"/>',
    "plan": '<path d="M9 4h6v3H9z"/><path d="M7 5.5H5v15h14v-15h-2"/><path d="M8.5 12l2 2 4-4"/>',
    "report": '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    "map": '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    "film": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    "move": '<path d="M4 12h14M14 7l5 5-5 5"/>',
    "pin": '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "brain": '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    "tool": '<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4z"/>',
    "arrow": '<path d="M4 12h15M13 6l6 6-6 6"/>',
    "lock": '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    "red": '<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8v5M12 16v.5"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    "pause": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7M14 8.5v7"/>',
}


def icon(name: str, size: int = 18, cls: str = "") -> str:
    p = _P.get(name, _P["info"])
    return (f'<svg class="ca-ic {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" '
            f'aria-hidden="true">{p}</svg>')


def esc(x) -> str:
    return escape("" if x is None else str(x))


def chip(text, tone: str = "") -> str:
    """A small rounded label. tone: ok | warn | bad | blue | dim | ''"""
    return f'<span class="ca-chip {tone}">{esc(text)}</span>'


def risk_tone(r: float | None) -> str:
    if not r:
        return "ok"
    return "bad" if r >= 0.35 else "warn" if r >= 0.15 else "dim"


def details(summary_html: str, body_html: str, cls: str = "", open_: bool = False) -> str:
    return (f'<details class="ca-det {cls}"{" open" if open_ else ""}><summary>{summary_html}'
            f'<span class="ca-more">details</span></summary><div class="ca-body">{body_html}</div></details>')


def card(head_html: str, body_html: str = "", tone: str = "", cls: str = "") -> str:
    return (f'<div class="ca-card {tone} {cls}"><div class="ca-card-h">{head_html}</div>'
            + (f'<div class="ca-card-b">{body_html}</div>' if body_html else "") + "</div>")


def kv(rows: list[tuple[str, str]]) -> str:
    """A two-column key/value grid (values already HTML)."""
    return '<div class="ca-kv">' + "".join(f'<div class="k">{esc(k)}</div><div class="v">{v}</div>'
                                            for k, v in rows) + "</div>"


def section(title: str, ic: str = "", right_html: str = "") -> str:
    return (f'<div class="ca-sec">{icon(ic, 16) if ic else ""}<span>{esc(title)}</span>'
            f'<span class="ca-sec-r">{right_html}</span></div>')


def stat_tiles(tiles: list[dict]) -> str:
    """Non-clickable stat strip: [{label, value, ic, tone}]"""
    return '<div class="ca-tiles">' + "".join(
        f'<div class="ca-tile {t.get("tone", "")}">{icon(t.get("ic", "info"), 20)}<div><div class="tv">'
        f'{esc(t["value"])}</div><div class="tl">{esc(t["label"])}</div></div></div>' for t in tiles) + "</div>"


SENSOR_IC = {"EO": "eye", "SAR": "sar", "RADAR": "radar"}
KIND_IC = {"air": "air", "sat": "sat", "archive": "archive"}

CSS = """<style>
.ca-ic{display:inline-block;vertical-align:-3px;flex:0 0 auto}
.ca-chip{display:inline-block;padding:1px 8px;margin:0 4px 2px 0;border-radius:999px;font-size:11.5px;font-weight:600;
  letter-spacing:.3px;border:1px solid #2c3d50;background:#121c27;color:#b9c6d3;white-space:nowrap;line-height:18px}
.ca-chip.ok{border-color:#245c35;background:#0e2116;color:#6fdc80}.ca-chip.warn{border-color:#6b5112;background:#211a08;color:#f0b429}
.ca-chip.bad{border-color:#7c2a2a;background:#241011;color:#ff7b7b}.ca-chip.blue{border-color:#22536b;background:#0c1b25;color:#7fd3fa}
.ca-chip.ring{background:transparent;border-width:1.5px}
.ca-chip.lvl-identify{border-color:#22536b;color:#7fd3fa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1px}
.ca-chip.lvl-classify{border-color:#4b3a72;color:#c9a7ff;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1px}
.ca-chip.lvl-target{border-color:#6e3826;color:#ff9e7a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1px}
.mx-wrap{overflow-x:auto;border:1px solid #233243;border-radius:10px;background:#0b1219;margin:0 0 6px}
table.mx{border-collapse:collapse;width:100%;font-size:12px;color:#c5d1de;margin:0}
table.mx th,table.mx td{border:0;border-bottom:1px solid #18242f;padding:5px 4px;text-align:center;vertical-align:middle;background:transparent}
table.mx thead th{font:600 10.5px ui-monospace,SFMono-Regular,Menlo,monospace;color:#9fb0c3;white-space:nowrap;padding:7px 4px}
table.mx thead th span{display:inline-flex;align-items:center;gap:3px;writing-mode:vertical-rl;transform:rotate(180deg)}
table.mx thead th span svg{transform:rotate(90deg)}
table.mx th.mx-pir{text-align:left;padding:7px 10px;min-width:250px;white-space:normal;font-weight:500}
table.mx .mx-id{font:700 12.5px ui-monospace,SFMono-Regular,Menlo,monospace;color:#7fd3fa;margin-right:6px}
table.mx .mx-need{display:block;color:#8496aa;font-size:11.5px;margin:2px 0}
table.mx tbody tr:last-child th,table.mx tbody tr:last-child td{border-bottom:0}
.mx-dot{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;
  border:2.2px solid;font:700 10px ui-monospace,SFMono-Regular,Menlo,monospace;color:#e6edf3;background:#101924;box-sizing:border-box}
.mx-green{border-color:#3fb950}.mx-yellow{border-color:#f0b429}.mx-red{border-color:#ff5252}
.mx-grey{border-color:#7d8590;border-style:dashed;color:#6b7480;background:#171c23}
.mx-sel{box-shadow:0 0 0 2px #0b1219,0 0 0 4px #ffffff;background:#24323f}
td.mx-none{background:repeating-linear-gradient(135deg,transparent 0 5px,#111a23 5px 6px)}
.mx-leg{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:11.5px;color:#a9b8c7;margin:0 0 10px 2px}
.mx-leg .mx-dot{width:14px;height:14px;border-width:2px;margin-left:6px}
.ca-chip.dim{color:#8496aa}.ca-chip.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.ca-sec{display:flex;align-items:center;gap:8px;margin:14px 0 6px;font-size:12px;font-weight:700;letter-spacing:1.4px;
  text-transform:uppercase;color:#9fb0c3}.ca-sec .ca-sec-r{margin-left:auto;font-weight:500;letter-spacing:.2px;text-transform:none;color:#b9c6d3}
.ca-card{border:1px solid #233243;border-radius:10px;background:linear-gradient(180deg,#0f1822,#0c131b);padding:10px 12px;margin:0 0 8px}
.ca-card .ca-card-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:600;color:#e6edf3}
.ca-card .ca-card-b{margin-top:6px;color:#c5d1de;font-size:14px;line-height:1.5}
.ca-card.blue{border-color:#1f4d66;box-shadow:inset 3px 0 0 #4fc3f7}.ca-card.warn{border-color:#5e4815;box-shadow:inset 3px 0 0 #f0b429}
.ca-card.bad{border-color:#6a2626;box-shadow:inset 3px 0 0 #ff5252}.ca-card.ok{border-color:#21512f;box-shadow:inset 3px 0 0 #3fb950}
.ca-card.white{border-color:#3a4654;box-shadow:inset 3px 0 0 #c5d1de}
.ca-det{border:1px solid #233243;border-radius:10px;background:#0d151e;margin:0 0 6px;overflow:hidden}
.ca-det>summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;cursor:pointer;list-style:none;color:#e6edf3}
.ca-det>summary::-webkit-details-marker{display:none}.ca-det>summary:hover{background:#111d29}
.ca-det .ca-more{margin-left:auto;font-size:11px;color:#9fb0c3;letter-spacing:.5px}
.ca-det .ca-more::after{content:" \\25BE"}.ca-det[open] .ca-more::after{content:" \\25B4"}
.ca-det .ca-body{padding:4px 12px 10px 38px;color:#c5d1de;font-size:13.5px;line-height:1.5;border-top:1px solid #1a2633}
.ca-det.blue{box-shadow:inset 3px 0 0 #4fc3f7}.ca-det.warn{box-shadow:inset 3px 0 0 #f0b429}.ca-det.bad{box-shadow:inset 3px 0 0 #ff5252}
.ca-det.ok{box-shadow:inset 3px 0 0 #3fb950}.ca-det.dimmed{opacity:.55}
.ca-det.group{background:#0b1219;border-color:#22313f}.ca-det.group>summary{padding:10px 12px}
.ca-det.group>.ca-body{padding:8px 10px 6px 10px}.ca-det.group .ca-det{margin-bottom:5px}
.ca-det .ca-num{font:700 12px ui-monospace,SFMono-Regular,Menlo,monospace;color:#7fd3fa;min-width:26px}
.ca-det .ca-title{font-weight:600}.ca-sub{color:#a9b8c7;font-size:12.5px}
.ca-kv{display:grid;grid-template-columns:max-content 1fr;gap:3px 14px;margin:6px 0 2px;font-size:13px}
.ca-kv .k{color:#8496aa}.ca-kv .v{color:#d5dee8}
.ca-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:4px 0 10px}
.ca-tile{display:flex;align-items:center;gap:10px;border:1px solid #233243;border-radius:10px;background:#0d151e;padding:9px 12px;color:#7fd3fa}
.ca-tile .tv{font:700 20px/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#e6edf3}.ca-tile .tl{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#8496aa}
.ca-tile.ok{color:#6fdc80}.ca-tile.warn{color:#f0b429}.ca-tile.warn .tv{color:#f0b429}.ca-tile.bad{color:#ff7b7b}.ca-tile.bad .tv{color:#ff7b7b}
.ca-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0 4px}
.ca-head .op{font-size:22px;font-weight:700;letter-spacing:.4px;color:#e6edf3}
.ca-head .turn{display:inline-flex;align-items:baseline;gap:8px;padding:4px 12px;border-radius:999px;border:1px solid #22536b;background:#0c1b25}
.ca-head .turn b{font:700 15px ui-monospace,SFMono-Regular,Menlo,monospace;color:#7fd3fa}.ca-head .turn span{font-size:12px;color:#8fa3b8;letter-spacing:.6px}
.ca-quote{border-left:3px solid #c5d1de;padding:2px 0 2px 12px;margin:4px 0;color:#d5dee8;white-space:pre-line}
.ca-ul{margin:4px 0 0 0;padding:0;list-style:none}.ca-ul li{display:flex;gap:8px;margin:5px 0;align-items:flex-start}
.ca-ul li .ca-ic{margin-top:2px;color:#7fd3fa}.ca-ul li{padding:5px 0;border-top:1px solid #16222e}.ca-ul li:first-child{border-top:0}
.ca-card .ca-num,.ca-ul .ca-num{font:700 12px ui-monospace,SFMono-Regular,Menlo,monospace;color:#7fd3fa;margin-right:4px}
.ca-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ca-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
.ca-note{color:#b0bfcd;font-size:13px;margin:2px 0 8px}
/* status tiles that open a detail popover */
.st-key-ca_status{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px!important}
.st-key-ca_status>div{width:auto!important;min-width:0!important}
.st-key-ca_status [data-testid="stLayoutWrapper"],.st-key-ca_status [data-testid="stVerticalBlock"]{width:100%!important;flex:1 1 auto}
.st-key-ca_status [data-testid="stPopover"]{width:100%!important}
.st-key-ca_status [data-testid="stPopover"]>div,.st-key-ca_status [data-testid="stPopover"] button{width:100%!important}
.st-key-ca_status [data-testid="stPopover"] button{width:100%;min-height:56px;justify-content:flex-start;border:1px solid #233243;
  background:#0d151e;border-radius:10px}
.st-key-ca_status [data-testid="stPopover"] button:hover{border-color:#4fc3f7;background:#101c28}
.st-key-ca_status [data-testid="stPopover"] button p{font-size:13px;color:#8fa3b8}
.st-key-ca_status [data-testid="stPopover"] button strong{font:700 18px ui-monospace,SFMono-Regular,Menlo,monospace;color:#e6edf3;margin-right:4px}
.st-key-ca_status [data-testid="stPopover"] button [data-testid="stIconMaterial"]{color:#7fd3fa}
[class*="st-key-ca_tile_"][class*="_bad"] [data-testid="stPopover"] button{border-color:#7c2a2a;background:#1d0f11}
[class*="st-key-ca_tile_"][class*="_bad"] [data-testid="stPopover"] button strong,[class*="st-key-ca_tile_"][class*="_bad"] [data-testid="stPopover"] button [data-testid="stIconMaterial"]{color:#ff7b7b}
[class*="st-key-ca_tile_"][class*="_warn"] [data-testid="stPopover"] button{border-color:#6b5112}
[class*="st-key-ca_tile_"][class*="_warn"] [data-testid="stPopover"] button strong,[class*="st-key-ca_tile_"][class*="_warn"] [data-testid="stPopover"] button [data-testid="stIconMaterial"]{color:#f0b429}
/* form widgets on the dark theme: one border colour, rounded, a blue focus ring */
[data-testid="stMain"] [data-baseweb="select"]>div,[data-testid="stMain"] [data-baseweb="input"],[data-testid="stMain"] [data-baseweb="textarea"]{
  background:#0d151e!important;border:1px solid #2a3b4d!important;border-radius:8px!important}
[data-testid="stMain"] [data-baseweb="select"]>div:focus-within,[data-testid="stMain"] [data-baseweb="input"]:focus-within,
[data-testid="stMain"] [data-baseweb="textarea"]:focus-within{border-color:#4fc3f7!important;box-shadow:0 0 0 1px #4fc3f7 inset}
[data-testid="stMain"] [data-testid="stWidgetLabel"] p{color:#b9c6d3;font-size:13px}
[data-testid="stMain"] [data-testid="stExpander"] details{border-color:#233243;border-radius:10px;background:#0d151e}
[data-testid="stMain"] [data-testid="stVerticalBlockBorderWrapper"]{border-color:#233243}
[data-testid="stMain"] .stRadio [role="radiogroup"] label{padding:4px 0}
/* hide Streamlit's own developer toolbar (Deploy button and menu): not part of the exercise */
[data-testid="stToolbar"],[data-testid="stAppDeployButton"],[data-testid="stMainMenu"]{display:none!important}
.ca-sitrep{margin:2px 0 0;padding:0;list-style:none}.ca-sitrep li{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #1a2633}
.ca-sitrep li:first-child{border-top:0}.ca-sitrep .ca-ic{margin-top:2px}
.ca-sitrep li.ok .ca-ic{color:#6fdc80}.ca-sitrep li.bad .ca-ic{color:#ff7b7b}.ca-sitrep li.warn .ca-ic{color:#f0b429}
.ca-wx{border-collapse:collapse;margin:8px 0 6px;font-size:12.5px}.ca-wx th,.ca-wx td{border-bottom:1px solid #1e2c3a;padding:3px 12px 3px 0;text-align:left}
.ca-wx th{color:#8496aa;font-weight:500}
.ca-guide{border:1px solid #2b5d7a;background:linear-gradient(90deg,#0c2233,#0d1a26);border-radius:10px;padding:10px 14px;margin:0 0 8px;font-size:13.5px;line-height:1.5;color:#d6e2ee;box-shadow:inset 3px 0 0 #4fc3f7}
.ca-guide-n{font-size:10.5px;letter-spacing:1.2px;color:#7fd4fb;font-weight:600}.ca-guide-n b{color:#fff}
.ca-guide-t{font-size:15.5px;font-weight:700;color:#fff;margin:1px 0 3px}.ca-guide-next{margin-top:5px;color:#9fe1ff;font-weight:600;display:flex;gap:6px;align-items:center}
.ca-obs{font-size:12.5px;color:#c5d1de;padding:3px 6px;border-left:2px solid #233243;margin:0 0 3px}.ca-obs.used{border-left-color:#f0b429;background:#1c1708}
.ca-obs code{color:#8fb7d6;background:none;padding:0;font-size:11.5px}
.ca-triage{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 4px;font-size:12.5px;color:#c5d1de}.ca-triage b{margin-right:4px;color:#e6edf3}
.ca-msghead{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.3px;color:#9fb0c3;background:#0c1622;border:1px solid #223244;border-left:3px solid #4fc3f7;border-radius:6px;padding:6px 10px;margin:2px 0 8px}.ca-msghead b{color:#e6edf3}
</style>"""


# ------------------------------------------------------------------ motion: how the page moves between states
# Three things made the page jump when a button was pressed, and this block is what stops them:
#   1. a canvas view (map, board) is a frame that starts at zero height and grows once it has drawn, so everything
#      below it leapt up and back whenever the frame was rebuilt;
#   2. a one-off script frame added 17 px to the page on the run it appeared and took it away on the next;
#   3. the scroll after a change of step was applied late and several times;
#   4. a new frame is 300 px wide until Streamlit sizes it, so a view drew itself narrow first and then again;
#   5. Streamlit dims everything it has not yet redrawn, at once, so each click dimmed the page and lit it again.
#      Here nothing dims for the first 1.2 s of a run (most take a fraction of that); a longer wait still dims;
#   6. when the step changed, the step that opened showed its old content for a moment before the new arrived.
# The stylesheet gives the helper and the empty message slots no room and fades new content in; the helper script
# (below) holds a view's place while it reloads and does the scrolling.
MOTION_CSS = """<style>
[data-testid="stLayoutWrapper"]:has(> .st-key-wf_helper){position:fixed!important;top:0;left:0;width:1px!important;
  height:1px!important;min-height:0!important;overflow:hidden!important;opacity:0;pointer-events:none;flex:none!important}
[data-testid="stLayoutWrapper"]:has(> [class*="st-key-wfs_"]:not(:has(*))){display:none!important}
[class*="st-key-wff_"] iframe{width:100%!important;transition:opacity .22s ease-out}
[class*="st-key-wff_"] iframe[height="0"]{opacity:0;transition:none}
[class*="st-key-wff_"]:has(iframe[height="0"]){background:#0c131b;border-radius:8px}
[class*="st-key-wff_map_"]:has(iframe[height="0"]){min-height:620px}
[class*="st-key-wff_board_"]:has(iframe[height="0"]){min-height:480px}
.st-key-wff_briefing:has(iframe[height="0"]){min-height:min(590px,70vh)}
.st-key-wff_assets:has(iframe[height="0"]){min-height:900px}
@keyframes wf-in{from{opacity:.35}to{opacity:1}}
@keyframes wf-wait{from{opacity:1}to{opacity:.55}}
[data-stale="true"]{animation:wf-wait .4s ease-in 1.2s both}
body.wf-swap .st-key-ex_steps [data-testid="stTabPanel"] [data-stale="true"]{visibility:hidden}
[data-testid="stTabs"] [role="tablist"],[data-testid="stTabs"] [role="tab"]{opacity:1!important}
[data-testid="stTabPanel"]{animation:wf-in .18s ease-out}
.st-key-wfs_guide .ca-guide{animation:wf-in .25s ease-out}
.stButton button,.stDownloadButton button,.stFormSubmitButton button{transition:background-color .12s ease,
  border-color .12s ease,color .12s ease,box-shadow .12s ease,transform .08s ease}
.stButton button:active,.stDownloadButton button:active,.stFormSubmitButton button:active{transform:translateY(1px)}
[data-testid="stTab"]{transition:color .12s ease}
[data-testid="stExpander"] details{transition:border-color .15s ease}
@media (prefers-reduced-motion:reduce){[data-testid="stTabPanel"],.st-key-wfs_guide .ca-guide,
  [data-testid="stMainBlockContainer"]{animation:none!important}[class*="st-key-wff_"] iframe{transition:none}}
</style>"""


def screen_css(name: str, max_width: int | None = None) -> str:
    """Style for one screen (passcode, landing, briefing, play): an optional page width, and a short fade when the
    screen changes. The fade is tied to the screen's name, so it runs when the name changes and not on every run."""
    width = f"max-width:{int(max_width)}px;" if max_width else ""
    return (f"<style>@keyframes wf-scr-{name}{{from{{opacity:.2}}to{{opacity:1}}}}"
            f"[data-testid='stMainBlockContainer'], .block-container {{{width}animation:wf-scr-{name} .28s ease-out}}"
            "</style>")


_HELPER_JS = r"""(function () {
  var P = window.parent, d = P.document;
  if (!P.__wf || P.__wf.v !== 6) {
    var wf = P.__wf = { v: 6, h: {}, tok: null };
    // A canvas view lives in a container whose key starts wff_. While its frame has a height, remember it; when the
    // frame is replaced by a new one (height 0 until it has drawn), hold the container open at the remembered height.
    wf.scan = function () {
      var slots = d.querySelectorAll('[class*="st-key-wff_"]');
      for (var i = 0; i < slots.length; i++) {
        var s = slots[i], m = /st-key-(wff_[\w-]+)/.exec(String(s.className)), f = s.querySelector('iframe');
        if (!m) continue;
        var h = f ? (parseInt(f.getAttribute('height') || '0', 10) || 0) : 0, isMap = m[1].indexOf('wff_map_') === 0;
        var keep = wf.h[m[1]] || (isMap ? wf.map : 0);        // a map not shown yet is as tall as the last map that was
        if (h > 0) { wf.h[m[1]] = h; if (isMap) wf.map = h; if (s.style.minHeight) s.style.minHeight = ''; }
        else if (f && keep) { if (s.style.minHeight !== keep + 'px') s.style.minHeight = keep + 'px'; }
        else if (!f && s.style.minHeight) s.style.minHeight = '';
      }
    };
    // The app asks for the scroll by changing a token on a hidden marker (see app._apply_scroll). Watching the
    // page for it means the scroll happens in the same frame as the new step is drawn, not a moment later.
    wf.token = function () { var c = d.querySelector('.wf-cmd'), m = c && /wf-scroll-(\w+)/.exec(String(c.className)); return m ? m[1] : null; };
    wf.tok = wf.token();
    wf.seen = function () {
      wf.scan();
      var t = wf.token();
      if (t && t !== wf.tok) { var had = wf.tok !== null; wf.tok = t; if (had) wf.toSteps(); }
    };
    try { new P.MutationObserver(wf.seen).observe(d.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['height', 'class'] }); } catch (e) {}
    // After a change of step: bring the step bar (or the guide card above it) to the top of the window and keep it
    // in view while the new step is drawn. Nothing moves while it is already in view near the top, and the watch
    // lets go as soon as the user scrolls, clicks or types.
    // A change of step also means the step about to open still holds what it showed before (Streamlit keeps the
    // old elements until their replacements arrive). Until the run ends, those leftovers are kept out of sight
    // (they keep their room, so nothing jumps) and each element appears as it is redrawn.
    wf.running = function () { var app = d.querySelector('[data-testid="stApp"]'); return !!app && app.getAttribute('data-test-script-state') === 'running'; };
    wf.swap = function () {
      var b = d.body, t0 = P.performance.now(), idle = 0;
      b.classList.add('wf-swap');
      if (wf.swapTimer) P.clearInterval(wf.swapTimer);
      wf.swapTimer = P.setInterval(function () {
        idle = wf.running() ? 0 : idle + 1;
        if (idle >= 2 || P.performance.now() - t0 > 8000) { b.classList.remove('wf-swap'); P.clearInterval(wf.swapTimer); wf.swapTimer = 0; }
      }, 60);
    };
    wf.toSteps = function () {
      wf.swap();
      var m = d.querySelector('[data-testid="stMain"]') || d.scrollingElement; if (!m) return;
      var stop = false, t0 = P.performance.now(), tEnd = t0;
      function cancel() { stop = true; }
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { d.addEventListener(ev, cancel, { once: true, passive: true, capture: true }); });
      function go() {
        if (stop) return;
        var g = d.querySelector('.st-key-wfs_guide'), bar = d.querySelector('.st-key-ex_steps') || d.querySelector('[data-testid="stTabs"]');
        var a = (g && g.offsetHeight > 0) ? g : bar;
        if (a) {
          var top = a.getBoundingClientRect().top - m.getBoundingClientRect().top;
          // in view near the top of the window is good enough: only an anchor above the window, or well down it, moves the page
          if (top < -1 || top > m.clientHeight * 0.4) m.scrollTop = Math.max(0, m.scrollTop + top - 8);
        }
        // hold while the page is still being drawn (and a moment after), never longer than a few seconds
        var now = P.performance.now(); if (wf.running()) tEnd = now;
        if (now - tEnd < 450 && now - t0 < 6000) P.requestAnimationFrame(go);
      }
      go();
    };
  }
  P.__wf.scan();
})();"""


def helper_html() -> str:
    """The page helper as a script frame: constant, so it is loaded once and never again."""
    return "<script>" + _HELPER_JS + "</script>"


def scroll_marker(token: str) -> str:
    """The hidden marker the page helper watches: a new token asks for one scroll to the step bar."""
    return f'<span class="wf-cmd wf-scroll-{"".join(ch for ch in str(token) if ch.isalnum())}"></span>'


def run_script(html: str, where=None) -> None:
    """Run a small trusted script in the page (our own constant markup, never user or model text). Uses
    st.iframe where Streamlit has it, and the older components call on versions that do not. `where` is the
    placeholder to draw into (the page itself when omitted)."""
    import streamlit as st
    where = where or st
    if hasattr(where, "iframe"):
        where.iframe(html, height=1)
    else:                                   # pragma: no cover - older Streamlit
        import streamlit.components.v1 as components
        with where:
            components.html(html, height=0)
