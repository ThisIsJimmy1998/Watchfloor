"""Outbrief charts (v11): where the points went, where every tasking went, and how fast each turn was decided.

The Sankey is drawn here as inline SVG (Vega-Lite has no Sankey); the other charts are Altair specs. Every figure is
computed from the engine's record of the exercise, the same record the scorecard uses.
"""
from __future__ import annotations

import html
import re

import altair as alt
import pandas as pd

COL = {"ok": "#3fb950", "warn": "#f0b429", "bad": "#ff5252", "blue": "#4fc3f7", "violet": "#b392f0",
       "grey": "#7d8590", "text": "#c5d1de", "dim": "#8496aa"}
CAUSE = {"WEATHER": "cloud", "CLOUD": "cloud", "DAMAGED": "aircraft hit", "SHOT_DOWN": "aircraft hit", "LOST": "aircraft hit",
         "INTERCEPTED": "intercepted", "DENIAL": "airspace denied", "SAT_INTERRUPTION": "satellite interrupted",
         "DOWNLINK_DEGRADATION": "downlink degraded", "VENDOR_BUMPED": "order pre-empted by the vendor",
         "ASAT": "sensor dazzled or jammed from the mainland", "ENGAGED": "shot down"}


def _source(engine, c: dict) -> str:
    if c.get("kind") == "air":
        return "Aircraft"
    if c.get("kind") == "archive" or c.get("asset") == "ARCHIVE":
        return "Commercial archive"
    a = engine.assets.get(c.get("asset"), {})
    return "National satellite" if a.get("national") else "Commercial satellite"


def taskings(engine) -> list[dict]:
    """Every tasking of the exercise, with where it came from, what happened and what it gave the analyst."""
    out = []
    for t in sorted(engine.s.get("history", {}), key=int):
        for c in engine.s["history"][t].get("collections", []):
            ok = c.get("result") == "SUCCESS"
            if ok:
                res = "Collected"
            else:
                res = "Failed: " + CAUSE.get(str(c.get("cause")), str(c.get("cause") or "other").replace("_", " ").lower())
            gave = ("Identified what was there" if c.get("identifies") else "Presence only") if ok and c.get("evidence") \
                else ("No usable evidence" if ok else "Nothing")
            out.append({"turn": int(t), "asset": c.get("asset"), "pir": c.get("pir"), "source": _source(engine, c),
                        "result": res, "gave": gave})
    return out


def _node_colour(name: str) -> str:
    if name.startswith("Failed"):
        return COL["bad"]
    return {"Collected": COL["ok"], "Identified what was there": COL["ok"], "Presence only": COL["warn"],
            "No usable evidence": COL["grey"], "Nothing": COL["grey"], "Aircraft": COL["blue"],
            "National satellite": COL["violet"], "Commercial satellite": "#81c784",
            "Commercial archive": "#a5b4c4"}.get(name, COL["blue"])


def _slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def sankey_svg(rows: list[dict], width: int = 900, height: int = 300) -> str:
    """Three columns: source -> result -> what it gave. Band width = number of taskings.

    The middle labels have their own lane between the result nodes and the second set of bands, so no text ever sits
    on a band. Hovering a node or a band lights up every tasking that passes through it (CSS :has, no script)."""
    if not rows:
        return ""
    cols = [["Aircraft", "National satellite", "Commercial satellite", "Commercial archive"], [], []]
    for r in rows:
        for i, k in ((1, "result"), (2, "gave")):
            if r[k] not in cols[i]:
                cols[i].append(r[k])
    cols[1].sort(key=lambda x: (x != "Collected", x))
    order2 = ["Identified what was there", "Presence only", "No usable evidence", "Nothing"]
    cols[2].sort(key=lambda x: order2.index(x) if x in order2 else 9)
    count = [{n: 0 for n in c} for c in cols]
    for r in rows:
        count[0][r["source"]] += 1
        count[1][r["result"]] += 1
        count[2][r["gave"]] += 1
    cols[0] = [n for n in cols[0] if count[0][n]]
    total = len(rows)
    pad, nodew, top, bot = 12, 14, 8, 8
    left, lane, right = 168, 250, 214          # label room: left of column 1, the middle lane, right of column 3
    span = width - left - right - lane - 2 * nodew
    xs = [left, left + span * 0.42, 0]
    xs[2] = xs[1] + nodew + lane + span * 0.58
    out_x = [xs[0] + nodew, xs[1] + nodew + lane]          # where each column's outgoing bands leave
    pos = []
    for i, c in enumerate(cols):
        k = (height - top - bot - pad * (len(c) - 1)) / total
        y, p = top, {}
        for n in c:
            h = max(count[i][n] * k, 4)
            p[n] = [y, h, y, y]
            y += h + pad
        pos.append(p)
    sl = lambda i, n: f"n{i}-{_slug(n)}"
    svg = [f'<svg class="ca-sk" viewBox="0 0 {width} {height}" width="100%" style="max-width:{width}px;display:block" '
           'role="img" aria-label="Where every tasking went">']
    links = {}
    for r in rows:
        for j, a_, b_ in ((0, r["source"], r["result"]), (1, r["result"], r["gave"])):
            links[(j, a_, b_)] = links.get((j, a_, b_), 0) + 1

    def _order(kv):
        j, a_, b_ = kv[0]
        return (j, cols[j].index(a_) if a_ in cols[j] else 0, cols[j + 1].index(b_))
    for (i, a_, b_), n in sorted(links.items(), key=_order):
        k1 = (height - top - bot - pad * (len(cols[i]) - 1)) / total
        k2 = (height - top - bot - pad * (len(cols[i + 1]) - 1)) / total
        h1, h2 = n * k1, n * k2
        y1 = pos[i][a_][2]; pos[i][a_][2] += h1
        y2 = pos[i + 1][b_][3]; pos[i + 1][b_][3] += h2
        x1, x2 = out_x[i], xs[i + 1]
        mx = (x1 + x2) / 2
        d = (f"M{x1:.1f},{y1:.1f} C{mx:.1f},{y1:.1f} {mx:.1f},{y2:.1f} {x2:.1f},{y2:.1f} "
             f"L{x2:.1f},{y2 + h2:.1f} C{mx:.1f},{y2 + h2:.1f} {mx:.1f},{y1 + h1:.1f} {x1:.1f},{y1 + h1:.1f} Z")
        col = _node_colour(a_ if i == 0 else b_)
        svg.append(f'<path class="sk-l {sl(i, a_)} {sl(i + 1, b_)}" d="{d}" fill="{col}" fill-opacity="0.3" stroke="{col}" '
                   f'stroke-opacity="0.5" stroke-width="0.6"><title>{html.escape(a_)} → {html.escape(b_)}: {n} '
                   f'tasking{"s" if n != 1 else ""}</title></path>')
    for i, c in enumerate(cols):
        for n in c:
            y, h = pos[i][n][0], pos[i][n][1]
            col = _node_colour(n)
            cls = f"sk-n {sl(i, n)}"
            tip = f"<title>{html.escape(n)}: {count[i][n]} tasking{'s' if count[i][n] != 1 else ''}</title>"
            if i == 1:                          # the lane: a faint bar under the label carries the node across
                svg.append(f'<rect class="{cls} sk-lane" x="{xs[1]:.1f}" y="{y:.1f}" width="{nodew + lane:.1f}" '
                           f'height="{h:.1f}" rx="3" fill="{col}" fill-opacity="0.16">{tip}</rect>')
            svg.append(f'<rect class="{cls}" x="{xs[i]:.1f}" y="{y:.1f}" width="{nodew}" height="{h:.1f}" rx="3" '
                       f'fill="{col}">{tip}</rect>')
            tx = xs[i] - 8 if i == 0 else xs[i] + nodew + 8
            anchor = "end" if i == 0 else "start"
            fs = 12.5 if h >= 14 else 11.5
            svg.append(f'<text class="sk-t {sl(i, n)}" x="{tx:.1f}" y="{y + h / 2 + 4:.1f}" text-anchor="{anchor}" '
                       f'font-size="{fs}" fill="{COL["text"]}" font-family="system-ui,sans-serif" pointer-events="none">'
                       f'{html.escape(n)} <tspan fill="#e6edf3" font-weight="700">{count[i][n]}</tspan></text>')
    svg.append("</svg>")
    # hover a node: its bands light up and the rest fade (CSS :has; Chrome, Firefox, Safari)
    keys = sorted({sl(i, n) for i, c in enumerate(cols) for n in c})
    css = ".ca-sk path.sk-l{transition:fill-opacity .12s,stroke-opacity .12s}" \
          ".ca-sk:hover path.sk-l{fill-opacity:.1;stroke-opacity:.2}" \
          ".ca-sk path.sk-l:hover{fill-opacity:.62!important;stroke-opacity:.9!important}" \
          ".ca-sk rect.sk-n{cursor:pointer}.ca-sk path.sk-l{cursor:pointer}" + "".join(
              f".ca-sk:has(rect.{k}:hover) path.{k}{{fill-opacity:.62;stroke-opacity:.9}}" for k in keys)
    heads = "".join(f'<span style="position:absolute;left:{x / width * 100:.2f}%;transform:translateX({tx});white-space:nowrap">'
                    f'{h_}</span>' for h_, x, tx in (("SOURCE", xs[0] + nodew, "-100%"), ("RESULT", xs[1], "0"),
                                                    ("WHAT IT GAVE YOU", xs[2], "0")))
    return (f"<style>{css}</style>"
            f'<div style="position:relative;height:16px;max-width:{width}px;font:700 11.5px ui-monospace,monospace;letter-spacing:1.3px;'
            f'color:#a9b8c7;margin:0 0 4px">{heads}</div>' + "".join(svg))


SVG = {"embedOptions": {"renderer": "svg", "actions": False}}


def _dark(ch):
    ch = ch.properties(usermeta=SVG)
    return (ch.configure_view(strokeWidth=0).configure(background="transparent")
            .configure_axis(labelColor=COL["text"], titleColor=COL["dim"], gridColor="#1e2a36", domainColor="#2c3d50",
                            tickColor="#2c3d50", labelFontSize=12, titleFontSize=11)
            .configure_legend(labelColor=COL["text"], titleColor=COL["dim"], labelFontSize=12, labelLimit=0, symbolLimit=0))


def score_donut(fa: dict):
    """Points earned by each component, with the points lost as one grey slice."""
    rows = [{"part": c["name"], "points": round(float(c["points"]), 1)} for c in fa["components"] if c["points"] > 0]
    lost = round(sum(float(c["weight"]) - float(c["points"]) for c in fa["components"]), 1)
    if lost > 0:
        rows.append({"part": "Points not earned", "points": lost})
    df = pd.DataFrame(rows)
    pal = ["#4fc3f7", "#3fb950", "#b392f0", "#f0b429", "#ff9e7a", "#81c784", "#7fd3fa", "#e3b341", "#c9a7ff"]
    dom = [r["part"] for r in rows]
    rng = [pal[i % len(pal)] if d != "Points not earned" else "#2c3d50" for i, d in enumerate(dom)]
    df["share"] = df["points"] / 100.0
    pick = alt.selection_point(fields=["part"], on="pointerover", bind="legend", clear="pointerout")
    base = alt.Chart(df).encode(
        theta=alt.Theta("points:Q", stack=True),
        color=alt.Color("part:N", scale=alt.Scale(domain=dom, range=rng),
                        legend=alt.Legend(title=None, orient="bottom", columns=1, labelLimit=0, symbolLimit=0)),
        order=alt.Order("points:Q", sort="descending"),
        opacity=alt.condition(pick, alt.value(1.0), alt.value(0.28)),
        tooltip=[alt.Tooltip("part:N", title="Component"), alt.Tooltip("points:Q", title="Points", format=".1f"),
                 alt.Tooltip("share:Q", title="Share of 100", format=".0%")])
    arc = base.mark_arc(innerRadius=62, outerRadius=104, stroke="#0e1117", strokeWidth=2, cursor="pointer").add_params(pick)
    mid = alt.Chart(pd.DataFrame([{"t": f"{fa['score']:.0f}"}])).mark_text(
        fontSize=30, fontWeight="bold", color="#e6edf3", dy=-6).encode(text="t:N")
    sub = alt.Chart(pd.DataFrame([{"t": "of 100"}])).mark_text(fontSize=12, color=COL["dim"], dy=18).encode(text="t:N")
    return _dark(alt.layer(arc, mid, sub).properties(height=250 + 24 * len(rows)))


def score_bars(fa: dict):
    """Points earned against points available for each criterion, coloured by its group (framework scoring)."""
    rows = [{"criterion": c["name"], "group": c.get("group", ""), "points": round(float(c["points"]), 1),
             "weight": float(c["weight"]), "label": f"{float(c['points']):.1f} / {float(c['weight']):.0f}",
             "standard": c.get("standard", ""), "detail": c.get("detail", "")} for c in fa["components"]]
    if not rows:
        return None
    df = pd.DataFrame(rows)
    order = [r["criterion"] for r in rows]
    groups = list(dict.fromkeys(r["group"] for r in rows))
    y = alt.Y("criterion:N", sort=order, title=None, axis=alt.Axis(labelLimit=215, labelPadding=6, ticks=False, domain=False))
    tip = [alt.Tooltip("criterion:N", title="Criterion"), alt.Tooltip("label:N", title="Points"),
           alt.Tooltip("standard:N", title="Standard"), alt.Tooltip("detail:N", title="Evidence")]
    back = alt.Chart(df).mark_bar(color="#1c2836", cornerRadiusEnd=3, height=14).encode(
        y=y, x=alt.X("weight:Q", title="points", scale=alt.Scale(domain=[0, max(r["weight"] for r in rows) + 9]),
                     axis=alt.Axis(grid=False, tickCount=4)), tooltip=tip)
    front = alt.Chart(df).mark_bar(cornerRadiusEnd=3, height=14).encode(
        y=y, x="points:Q", tooltip=tip,
        color=alt.Color("group:N", scale=alt.Scale(domain=groups, range=["#4fc3f7", "#3fb950", "#b392f0"][:len(groups)]),
                        legend=alt.Legend(title=None, orient="bottom", columns=1, labelLimit=0)))
    lab = alt.Chart(df).mark_text(align="left", dx=5, color=COL["text"], fontSize=11.5).encode(y=y, x="weight:Q", text="label:N")
    return _dark(alt.layer(back, front, lab).properties(height=alt.Step(27)))


def results_donut(rows: list[dict]):
    """Every tasking by what happened to it."""
    if not rows:
        return None
    df = pd.DataFrame(rows).groupby("result").size().reset_index(name="n")
    df["result"] = [f"{r} ({n})" for r, n in zip(df["result"], df["n"])]
    dom = sorted(df["result"], key=lambda x: (not x.startswith("Collected"), x))
    fails = ["#ff5252", "#ffa726", "#ce93d8", "#4dd0e1", "#f06292", "#fff176", "#a1887f"]   # distinct hues, not shades
    rng, k = [], 0
    for d in dom:
        if d.startswith("Collected"):
            rng.append(COL["ok"])
        else:
            rng.append(fails[k % len(fails)]); k += 1
    tot = int(df["n"].sum())
    df["share"] = df["n"] / tot
    pick = alt.selection_point(fields=["result"], on="pointerover", bind="legend", clear="pointerout")
    ch = alt.Chart(df).mark_arc(innerRadius=50, outerRadius=92, stroke="#0e1117", strokeWidth=2, cursor="pointer").encode(
        theta="n:Q", color=alt.Color("result:N", scale=alt.Scale(domain=dom, range=rng),
                                     legend=alt.Legend(title=None, orient="bottom", columns=1, labelLimit=0)),
        opacity=alt.condition(pick, alt.value(1.0), alt.value(0.28)),
        tooltip=[alt.Tooltip("result:N", title="Result"), alt.Tooltip("n:Q", title="Taskings"),
                 alt.Tooltip("share:Q", title="Share", format=".0%")]).add_params(pick)
    mid = alt.Chart(pd.DataFrame([{"t": str(tot)}])).mark_text(fontSize=26, fontWeight="bold", color="#e6edf3", dy=-6).encode(text="t:N")
    sub = alt.Chart(pd.DataFrame([{"t": "taskings"}])).mark_text(fontSize=12, color=COL["dim"], dy=16).encode(text="t:N")
    return _dark(alt.layer(ch, mid, sub).properties(height=225 + 24 * len(dom)))


def tempo_bars(tp: dict | None):
    """Seconds taken to decide each turn's tasking against the deadline."""
    if not tp or not tp.get("rows"):
        return None
    rows = [{"turn": f"Turn {r['turn']}", "seconds": round(float(r["elapsed"]), 0),
             "status": "over the deadline" if r["over"] else "inside the deadline"} for r in tp["rows"] if r["elapsed"] is not None]
    if not rows:
        return None
    lim = float(tp["rows"][0]["limit"])
    df = pd.DataFrame(rows)
    df["over_by"] = [max(0, s - lim) for s in df["seconds"]]
    df["time"] = [f"{int(s // 60)}:{int(s % 60):02d}" for s in df["seconds"]]
    pick = alt.selection_point(fields=["turn"], on="pointerover", clear="pointerout")
    bars = alt.Chart(df).mark_bar(cornerRadiusEnd=4, height=16, cursor="pointer").encode(
        opacity=alt.condition(pick, alt.value(1.0), alt.value(0.4)),
        y=alt.Y("turn:N", title=None, sort=None), x=alt.X("seconds:Q", title="seconds to decide",
                                                         scale=alt.Scale(domain=[0, max(lim * 1.15, df["seconds"].max() * 1.05)])),
        color=alt.Color("status:N", scale=alt.Scale(domain=["inside the deadline", "over the deadline"],
                                                    range=[COL["ok"], COL["bad"]]),
                        legend=alt.Legend(title=None, orient="bottom", columns=1, labelLimit=0)),
        tooltip=[alt.Tooltip("turn:N", title="Turn"), alt.Tooltip("time:N", title="Time to decide"),
                 alt.Tooltip("status:N", title="Result"), alt.Tooltip("over_by:Q", title="Seconds over")]).add_params(pick)
    rule = alt.Chart(pd.DataFrame([{"x": lim}])).mark_rule(color=COL["warn"], strokeDash=[5, 4], size=2).encode(x="x:Q")
    lab = alt.Chart(pd.DataFrame([{"x": lim, "t": f"deadline {int(lim // 60)}:{int(lim % 60):02d}"}])).mark_text(
        color=COL["warn"], align="center", dy=-8, fontSize=11, baseline="bottom").encode(x="x:Q", y=alt.value(0), text="t:N")
    return _dark(alt.layer(bars, rule, lab).properties(height=alt.Step(30), padding={"top": 22, "left": 4, "right": 12, "bottom": 4}))


def pir_outcomes(aar: dict):
    """One row per requirement: was the call defensible, and how confident was it against what the evidence supported."""
    rows = []
    for p in aar["pirs"]:
        d, s = p.get("decision"), p.get("score") or {}
        rows.append({"pir": p["pir"], "verdict": ("defensible" if s.get("defensible") else "not defensible") if d else "no report",
                     "you": (d or {}).get("confidence") or "none", "supported": s.get("supported_confidence") or "none"})
    return rows
