import {gradeWatch, reportsAt} from './analyst-desk.js';
import {displayAssessmentsAt} from './assessments.js';
import {clockText} from './timeline.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const shortTime = value => Number.isFinite(value) ? clockText(value).slice(0,5) : '—';
const rate = row => row.points/row.max;

// The narrower A4 sheet and shorter US Letter sheet both fit this layout.
// The assignment table keeps each brief to one line, even with a long title.
// Numerical grades and outcome labels also work with background printing off.
const styles = `
@page{size:auto;margin:12mm}
*{box-sizing:border-box}
body{margin:0;background:#e6edee;color:#183442;font:9pt/1.35 "Helvetica Neue",Arial,sans-serif;
  font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{margin:20px auto 48px;padding:30pt 33pt;width:604pt;background:white;box-shadow:0 3px 24px #19354518}
nav{max-width:604pt;margin:18px auto;text-align:right;padding:0 8px}
button{background:#11635e;color:white;border:none;border-radius:5px;cursor:pointer;font:600 14px Arial,sans-serif;padding:10px 18px}
h1,h2,p{margin:0}
.mast,.top,.pair,.head,footer{display:flex;justify-content:space-between;align-items:baseline}
.mast{border-top:3pt solid #133f4c;padding-top:6pt;font-size:8pt;letter-spacing:1.35pt;text-transform:uppercase;color:#21645e}
.mast b{letter-spacing:1.9pt}
.top{align-items:center;padding:10pt 0 11pt}
h1{font:normal 26pt/1.12 Georgia,serif;letter-spacing:-.6pt}
.top>div:first-child{min-width:0}
.top p{margin-top:3pt;color:#46616e;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.total{text-align:right;color:#11635e;font-weight:600;flex-shrink:0;margin-left:8pt}
.total b{font-size:28pt;line-height:1}
.total span{display:block;font-size:9pt;margin-top:2pt}
.muted{color:#536974}
.pair{gap:18pt;align-items:stretch}
.pair>div{flex:1;min-width:0}
.head{border-bottom:1pt solid #396274;padding-bottom:3pt}
h2{font-size:10pt;letter-spacing:.08pt}
.head>b{font-size:10pt;color:#11635e}
.line{display:flex;align-items:center;line-height:16pt;border-bottom:.5pt solid #dae3e5}
.line b{min-width:43pt;text-align:right}
.track{margin:0 8pt 0 auto;width:26%;border-bottom:3pt solid #d9e5e6;height:3pt}
.track i{display:block;border-bottom:3pt solid #227973}
.line span:first-child{font-size:8.5pt}
.fact{color:#536974;font-size:8pt;line-height:16pt}
.findings{padding:8pt 0 9pt;margin:9pt 0 12pt;border-block:1pt solid #acbfc5}
.findings h2{color:#11635e;font-size:8pt;letter-spacing:.7pt;text-transform:uppercase}
.findings div+div h2,.miss{color:#94421e}
.findings p{margin-top:3pt;line-height:12pt}
.findings strong{font-weight:600}
.summary{font-size:8pt;color:#3d5864}
table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}
tr{border-bottom:.5pt solid #d8e2e4;break-inside:avoid}
tbody tr:nth-child(even){background:#f4f7f7}
th,td{padding:0 2pt;line-height:16pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
thead th{font-size:7.5pt;font-weight:600;color:#48616e;line-height:18pt}
th:nth-child(4),td:nth-child(4){text-align:center}
th:last-child,td:last-child{text-align:right}
.met{font-weight:600;color:#12675f}
.empty{padding:11pt 0;color:#536974}
.key{font-size:8pt;line-height:11pt;color:#435e6b;margin:7pt 0 9pt}
footer{padding-top:6pt;border-top:1pt solid #396274;font-size:7.5pt;color:#48616e;gap:12pt}
footer span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
footer b{flex-shrink:0}
@media screen and (max-width:810px){
  main{width:100%;padding:4vw}
  .ledger{overflow-x:auto}
  table{min-width:520pt}
}
@media screen and (max-width:580px){
  .pair,.top{display:block}
  .pair>div+div{margin-top:10pt}
  .total{margin:8pt 0 0;text-align:left}
  .total span{display:inline;margin-left:10pt}
  .summary{max-width:54%;text-align:right}
}
@media print{
  nav{display:none}
  body{background:white}
  main{margin:0;padding:0;box-shadow:none;width:100%}
  th,td{line-height:15pt}
  header,.pair,footer{break-inside:avoid}
}`;

function breakdown(label,points,max,rows,fact='') {
  const scales=rows.map(row=>`<div class="line" title="${escape(row.detail)}">
    <span>${escape(row.label)}</span>
    <span aria-hidden="true" class="track"><i style="width:${Math.round(100*rate(row))}%"></i></span>
    <b>${row.points} / ${row.max}</b></div>`).join('');
  return `<div><div class="head"><h2>${label}</h2><b>${points} / ${max}</b></div>
    ${scales}${fact?'<p class="fact">'+escape(fact)+'</p>':''}</div>`;
}

// Keep the original game's 80% and 60% cutoffs for the debrief. A short
// list of the highest and lowest rates leaves room for all eighteen briefs.
function findings(rows,active) {
  const ranked=[...rows].sort((a,b)=>rate(b)-rate(a));
  function list(title,items,empty) {
    const lines=items.slice(0,2).map(row=>
      `<p><strong>${escape(row.label)}</strong> · ${row.points} of ${row.max} points</p>`);
    return `<div><h2>${title}</h2>${lines.join('') || '<p>'+empty+'</p>'}</div>`;
  }
  return `<section class="pair findings">
    ${list('What went well',ranked.filter(row=>rate(row)>=.8),
      active?'No category has reached 80% yet.':'No scored activity yet.')}
    ${list('What to review',active?ranked.reverse().filter(row=>rate(row)<.6):[],
      active?'Every category reached at least 60%.':'No results to compare yet.')}
  </section>`;
}

function decisionsTable(requirements,latest,t) {
  if(!requirements.length)return '<p class="empty">No requirements issued yet.</p>';
  return `<table aria-label="Latest decisions and qualifying photos">
    <colgroup><col style="width:12%"><col><col style="width:8%"><col style="width:8%">
      <col style="width:10%"><col style="width:12%"><col style="width:11%"><col style="width:8%"></colgroup>
    <thead><tr><th>Priority</th><th>Requirement</th><th>Due</th><th>Photos</th>
      <th>Status</th><th>Decision</th><th>Confidence</th><th>Filed</th></tr></thead>
    <tbody>${requirements.map(({p,minimum,good})=>{
      const report=latest.get(p.id);
      const met=good.length>=minimum, expired=t>=p.deadline;
      const status=met?'Met':expired?'Expired':good.length?'Partial':'Open';
      const title=escape(p.title || p.question || p.id);
      return `<tr><th scope="row">${escape(p.id)} · P${escape(p.priority??'–')}</th>
        <td title="${title}">${title}</td><td>${shortTime(p.deadline)}</td>
        <td>${good.length}/${minimum}</td><td class="${met?'met':expired?'miss':'muted'}">${status}</td>
        <td>${escape(report?.decision??'No report')}</td><td>${escape(report?.confidence??'—')}</td>
        <td>${shortTime(report?.t)}</td></tr>`;
    }).join('')}</tbody></table>`;
}

export function outbriefHtml(world,t,notes=reportsAt(world,t),data={}) {
  // Use only the review's issued briefs and qualifying, delivered evidence.
  // Do not serialize the world, answers, source IDs or free-form report text.
  const requirements=(data.requirements??[]).filter(({p})=>(p.issued??0)<=t).map(({p,minimum,good})=>({
    p,minimum:Number.isInteger(minimum)&&minimum>0?minimum:1,
    good:(good??[]).filter(j=>(j.t??0)<=t && j.completed_at<=t)
  }));
  const issued=new Map(requirements.map(({p})=>[p.id,p.issued??0]));
  const filed=notes.filter(n=>issued.has(n.pir) && n.t>=issued.get(n.pir) && n.t<=t);
  const latest=new Map();
  for(const n of filed){
    // reportsAt returns the newest revision first for equal timestamps.
    if(!latest.has(n.pir)||latest.get(n.pir).t<n.t)latest.set(n.pir,n);
  }
  const grade=gradeWatch(world,t,requirements,filed);
  const met=grade.sections.filter(row=>row.filled).length;
  const active=filed.length || requirements.some(r=>r.good.length) || displayAssessmentsAt(world,t).length;
  const stamp=clockText(t)+' UTC';
  const state=t>=(world.duration??86400)?'End of watch':'In progress';
  const seed=escape(world.seed??'—');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watchfloor · Watch outbrief · ${stamp}</title><style>${styles}</style></head>
    <body><nav><button type="button" onclick="window.print()">Print or save PDF</button></nav>
    <main><header>
      <div class="mast"><b>Watchfloor</b><span>Fictional photo game</span></div>
      <div class="top"><div><h1>Watch outbrief</h1>
        <p>${state} · Through ${stamp} · Seed ${seed}</p></div>
        <div class="total"><b>${grade.score}</b> / 100<span>${escape(grade.band)}</span></div>
      </div></header>
      <section class="pair" aria-label="Score breakdown">
        ${breakdown('Analysis',grade.analysis,60,grade.rows.slice(0,5),grade.rows[0].detail)}
        ${breakdown('Collection',grade.collection,40,grade.rows.slice(5),grade.rows[7].detail)}
      </section>
      ${findings(grade.rows,active)}
      <div class="head"><h2>Latest decisions</h2>
        <span class="summary">${met} of ${requirements.length} met · ${latest.size} reported · Times in UTC</span></div>
      <div class="ledger">${decisionsTable(requirements,latest,t)}</div>
      <p class="key">Photos count only when they qualify. Priority 1 counts twice for coverage and reporting.
        Any version filed before the deadline earns timeliness credit. The game checks report fields and citations, leaving the wording to the reader.</p>
      <footer><span>Watch ${escape(world.id??'—')} · Start ${escape(world.epoch??'—')}</span>
        <b>WATCHFLOOR &nbsp; / &nbsp; 01</b></footer>
    </main></body></html>`;
}

export function downloadOutbrief(world,t,notes,data) {
  const html=outbriefHtml(world,t,notes,data);
  const link=document.createElement('a');
  link.download='Watchfloor-outbrief-'+clockText(t).replaceAll(':','')+'.html';
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  link.href=url;
  try{link.click();}
  finally{setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
