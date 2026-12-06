"""The one-page exercise report: a clean summary of how the analyst did, for a training record.

`one_page_pdf(final_assessment, meta)` returns PDF bytes (US Letter, one page). It needs the `reportlab`
package; `one_page_html` gives the same content as a self-contained, print-ready page without it.
Nothing here computes a score: every figure comes from `scoring.final_assessment`.
"""
from __future__ import annotations

import html
import io
from datetime import datetime, timezone

LABEL = "UNCLASSIFIED // FICTIONAL TRAINING CONTENT - NOT REAL INTELLIGENCE"
ASSESS = {"CONFIRMED": "confirmed", "CONSISTENT": "consistent, not identified", "NEGATIVE": "not a threat",
          "OTHER_THREAT": "a different threat", None: "no answer sent"}
BAND_COLOUR = {"HIGHLY DEFENSIBLE": "#1a7f37", "DEFENSIBLE": "#1a7f37", "PARTLY DEFENSIBLE": "#9a6700",
               "NOT DEFENSIBLE": "#b42318"}


def _rows(fa: dict) -> list[dict]:
    """One row per requirement: what was asked, what was reported, what was really there."""
    truth = {g["pir"]: g for g in fa.get("ground_truth", [])}
    out = []
    for p in fa["pirs"]:
        d, g = p["decision"], truth.get(p["pir"])
        if d and d["decision"] in ("DISSEMINATE", "QUALIFY"):
            rep = f"{ASSESS.get(d.get('assessment') or 'CONFIRMED')}, {d['confidence']} confidence, turn {d['turn']}"
        elif d:
            rep = {"WITHHOLD": "withheld", "ESCALATE": "escalated"}.get(d["decision"], d["decision"].lower())
        else:
            rep = "no report filed"
        if g:
            kind = "as the question assumed" if not g["surprise"] else ASSESS[g["answer"]]
            res = "correct" if g["correct"] else "partly" if g["reported"] == "CONSISTENT" else \
                "not answered" if g["reported"] is None else "incorrect"
        else:
            kind, res = "", "defensible" if p["defensible"] else "not defensible"
        out.append({"pir": p["pir"], "question": p["question"], "report": rep, "truth": kind, "result": res,
                    "defensible": p["defensible"]})
    return out


def summary(fa: dict, meta: dict) -> dict:
    """Everything the one-pager shows, as plain data (also used by the tests)."""
    return {"label": LABEL, "title": "Exercise report", "product": meta.get("product", "Watchfloor"),
            "operation": meta.get("operation", ""), "analyst": meta.get("analyst") or "anonymous",
            "date": meta.get("date") or datetime.now(timezone.utc).strftime("%d %b %Y"),
            "session": meta.get("session", ""), "seed": meta.get("seed", ""), "agents": meta.get("agents", ""),
            "score": fa["score"], "band": fa["band"], "groups": fa.get("groups", []),
            "components": fa["components"], "requirements": _rows(fa), "strengths": fa["strengths"][:3],
            "weaknesses": fa["weaknesses"][:3], "indicators": fa.get("indicators", []),
            "references": fa.get("references", []),
            "note": "Scores are computed by the rules engine from the exercise record. The weights are a training "
                    "design choice; each criterion's standard is cited."}


def one_page_pdf(fa: dict, meta: dict) -> bytes:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import letter
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.platypus import KeepInFrame, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

    s = summary(fa, meta)
    ink, dim, line = colors.HexColor("#111827"), colors.HexColor("#4b5563"), colors.HexColor("#d1d5db")
    band = colors.HexColor(BAND_COLOUR.get(s["band"], "#111827"))
    base = ParagraphStyle("b", fontName="Helvetica", fontSize=8, leading=10, textColor=ink)
    small = ParagraphStyle("s", parent=base, fontSize=7, leading=8.6, textColor=dim)
    head = ParagraphStyle("h", parent=base, fontName="Helvetica-Bold", fontSize=9, leading=11, spaceBefore=5, spaceAfter=2)
    cell = ParagraphStyle("c", parent=base, fontSize=7.5, leading=9)
    cellb = ParagraphStyle("cb", parent=cell, fontName="Helvetica-Bold")
    P = lambda txt, st=cell: Paragraph(html.escape(str(txt)), st)
    W = letter[0] - 1.1 * inch

    def on_page(c, doc):
        c.saveState()
        c.setFillColor(colors.HexColor("#1b5e20"))
        c.rect(0, letter[1] - 0.28 * inch, letter[0], 0.28 * inch, stroke=0, fill=1)
        c.rect(0, 0, letter[0], 0.24 * inch, stroke=0, fill=1)
        c.setFillColor(colors.white)
        c.setFont("Helvetica-Bold", 7.5)
        c.drawCentredString(letter[0] / 2, letter[1] - 0.19 * inch, s["label"])
        c.drawCentredString(letter[0] / 2, 0.08 * inch, s["label"])
        c.restoreState()

    story = []
    title = Table([[Paragraph(f"<b>{html.escape(s['product'])}</b> &nbsp;exercise report",
                              ParagraphStyle("t", parent=base, fontSize=15, leading=18)),
                    Paragraph(f"<font size=22 color='{BAND_COLOUR.get(s['band'], '#111827')}'><b>{s['score']:.0f}</b></font>"
                              f"<font size=9 color='#4b5563'> / 100</font><br/><font size=8.5 color='"
                              f"{BAND_COLOUR.get(s['band'], '#111827')}'><b>{html.escape(s['band'])}</b></font>",
                              ParagraphStyle("sc", parent=base, alignment=2, leading=22))]],
                  colWidths=[W * 0.68, W * 0.32])
    title.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                               ("LINEBELOW", (0, 0), (-1, -1), 0.8, band)]))
    story.append(title)
    bits = [f"<b>Analyst</b> {html.escape(str(s['analyst']))}", f"<b>Exercise</b> {html.escape(s['operation'])}",
            f"<b>Date</b> {html.escape(s['date'])}", f"<b>Session</b> {html.escape(str(s['session']))}",
            f"<b>Seed</b> {html.escape(str(s['seed']))}", f"<b>AI roles</b> {html.escape(str(s['agents']))}"]
    story += [Spacer(1, 3), Paragraph(" &nbsp;&nbsp;|&nbsp;&nbsp; ".join(bits), small)]
    grp = " &nbsp;&nbsp;&nbsp; ".join(f"<b>{html.escape(g['name'])}</b> {g['points']:.1f} / {g['weight']:.0f}"
                                      for g in s["groups"])
    if grp:
        story += [Spacer(1, 3), Paragraph(grp, base)]

    story.append(Paragraph("Scorecard", head))
    rows = [[P("Criterion", cellb), P("Points", cellb), P("What the record shows", cellb), P("Standard", cellb)]]
    grp_now = None
    styles = [("GRID", (0, 0), (-1, -1), 0.3, line), ("VALIGN", (0, 0), (-1, -1), "TOP"),
              ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f3f4f6")),
              ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
              ("LEFTPADDING", (0, 0), (-1, -1), 3), ("RIGHTPADDING", (0, 0), (-1, -1), 3)]
    for c in s["components"]:
        if c.get("group") and c["group"] != grp_now:
            grp_now = c["group"]
            rows.append([P(grp_now.upper(), ParagraphStyle("g", parent=cellb, fontSize=7, textColor=dim)), "", "", ""])
            styles += [("SPAN", (0, len(rows) - 1), (-1, len(rows) - 1)),
                       ("BACKGROUND", (0, len(rows) - 1), (-1, len(rows) - 1), colors.HexColor("#fafafa"))]
        rows.append([P(c["name"]), P(f"{c['points']:.1f} / {c['weight']:.0f}"), P(c["detail"]),
                     P(c.get("standard", c.get("measures", "")).split(":")[0], small)])
    tb = Table(rows, colWidths=[W * 0.24, W * 0.09, W * 0.42, W * 0.25], repeatRows=1)
    tb.setStyle(TableStyle(styles))
    story.append(tb)

    story.append(Paragraph("Requirements", head))
    rows = [[P("", cellb), P("Question", cellb), P("Standing report", cellb), P("What was there", cellb), P("Result", cellb)]]
    st2 = list(styles[:7])
    for i, r in enumerate(s["requirements"], 1):
        col = {"correct": "#1a7f37", "partly": "#9a6700", "defensible": "#1a7f37"}.get(r["result"], "#b42318")
        rows.append([P(r["pir"], cellb), P(r["question"]), P(r["report"]), P(r["truth"]),
                     Paragraph(f"<font color='{col}'><b>{html.escape(r['result'])}</b></font>", cell)])
    tb = Table(rows, colWidths=[W * 0.07, W * 0.37, W * 0.26, W * 0.18, W * 0.12], repeatRows=1)
    tb.setStyle(TableStyle(st2))
    story.append(tb)

    two = [[[Paragraph("Strengths", head)] + [Paragraph("+ " + html.escape(x), cell) for x in s["strengths"] or ["None scored at 80% or above."]],
            [Paragraph("To work on", head)] + [Paragraph("- " + html.escape(x), cell) for x in s["weaknesses"] or ["Nothing scored below 60%."]]]]
    tb = Table(two, colWidths=[W * 0.5, W * 0.5])
    tb.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0)]))
    story.append(tb)
    if s["indicators"]:
        story.append(Paragraph("For discussion (not scored)", head))
        story.append(Paragraph("; ".join(f"<b>{html.escape(x['name'])}</b> {html.escape(str(x['value']))} "
                                         f"({html.escape(x['note'])})" for x in s["indicators"]), cell))
    story += [Spacer(1, 4), Paragraph(html.escape(s["note"]) + (" Standards: " + html.escape("; ".join(s["references"]))
                                                               + "." if s["references"] else ""), small)]
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=letter, leftMargin=0.55 * inch, rightMargin=0.55 * inch,
                            topMargin=0.42 * inch, bottomMargin=0.36 * inch, title=f"{s['product']} exercise report",
                            author=s["product"])
    frame_h = letter[1] - 0.78 * inch - 12
    doc.build([KeepInFrame(W, frame_h, story, mode="shrink")], onFirstPage=on_page, onLaterPages=on_page)
    return buf.getvalue()


def one_page_html(fa: dict, meta: dict) -> str:
    """The same report as a self-contained page that prints on one sheet (no dependency)."""
    s = summary(fa, meta)
    e = html.escape
    col = BAND_COLOUR.get(s["band"], "#111827")
    comp, grp = "", None
    for c in s["components"]:
        if c.get("group") and c["group"] != grp:
            grp = c["group"]
            comp += f"<tr class='g'><td colspan='4'>{e(grp.upper())}</td></tr>"
        comp += (f"<tr><td>{e(c['name'])}</td><td class='n'>{c['points']:.1f} / {c['weight']:.0f}</td>"
                 f"<td>{e(c['detail'])}</td><td class='s'>{e(c.get('standard', '').split(':')[0])}</td></tr>")
    req = "".join(f"<tr><td><b>{e(r['pir'])}</b></td><td>{e(r['question'])}</td><td>{e(r['report'])}</td>"
                  f"<td>{e(r['truth'])}</td><td><b>{e(r['result'])}</b></td></tr>" for r in s["requirements"])
    li = lambda xs, none: "".join(f"<li>{e(x)}</li>" for x in xs) or f"<li>{none}</li>"
    return f"""<!doctype html><html><head><meta charset="utf-8"><title>{e(s['product'])} exercise report</title>
<style>@page{{size:letter;margin:12mm}}body{{font:11px/1.35 Helvetica,Arial,sans-serif;color:#111827;margin:0 auto;max-width:190mm}}
.lab{{background:#1b5e20;color:#fff;text-align:center;font-weight:700;font-size:10px;padding:4px}}
h1{{font-size:20px;margin:10px 0 2px;display:flex;justify-content:space-between;border-bottom:2px solid {col}}}
h1 span{{color:{col}}}h2{{font-size:12px;margin:12px 0 4px}}table{{border-collapse:collapse;width:100%}}
td,th{{border:1px solid #d1d5db;padding:3px 5px;text-align:left;vertical-align:top}}th{{background:#f3f4f6}}
.n{{white-space:nowrap}}.s,.m{{color:#4b5563;font-size:10px}}tr.g td{{background:#fafafa;font-weight:700;font-size:10px;color:#4b5563}}
.two{{display:flex;gap:16px}}.two div{{flex:1}}ul{{margin:0;padding-left:16px}}</style></head><body>
<div class="lab">{e(s['label'])}</div>
<h1><div>{e(s['product'])} exercise report</div><span>{s['score']:.0f} / 100 &middot; {e(s['band'])}</span></h1>
<div class="m">Analyst {e(str(s['analyst']))} | Exercise {e(s['operation'])} | {e(s['date'])} | Session {e(str(s['session']))} |
Seed {e(str(s['seed']))} | AI roles {e(str(s['agents']))}</div>
<h2>Scorecard</h2><table><tr><th>Criterion</th><th>Points</th><th>What the record shows</th><th>Standard</th></tr>{comp}</table>
<h2>Requirements</h2><table><tr><th></th><th>Question</th><th>Standing report</th><th>What was there</th><th>Result</th></tr>{req}</table>
<div class="two"><div><h2>Strengths</h2><ul>{li(s['strengths'], 'None scored at 80% or above.')}</ul></div>
<div><h2>To work on</h2><ul>{li(s['weaknesses'], 'Nothing scored below 60%.')}</ul></div></div>
<h2>For discussion (not scored)</h2><div>{'; '.join(f"<b>{e(x['name'])}</b> {e(str(x['value']))} ({e(x['note'])})" for x in s['indicators'])}</div>
<p class="m">{e(s['note'])} Standards: {e('; '.join(s['references']))}.</p>
<div class="lab">{e(s['label'])}</div></body></html>"""
