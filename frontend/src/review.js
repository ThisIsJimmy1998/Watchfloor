import {acceptsMode} from './photo-modes.js';
import {cameraName,isCamera} from './camera-roster.js';
import {clockText, eventsAt, pirsAt} from './timeline.js';
import {displayAssessmentsAt, presentAssessment} from './assessments.js';
import {publicEvents} from './public-events.js';
import {draftAt,updateDraft} from './report-drafts.js';
import {shiftLedger,shiftName} from './watch-shifts.js';
import {downloadOutbrief} from './outbrief.js';
import './review.css';

import {gradeWatch,recordReport,reportsAt,decisions,confidenceLevels} from './analyst-desk.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const percent = v => Number((v * 100).toFixed(2)) + '%';
const stamp = t => clockText(t) + 'Z';
const empty = message => '<p class="ar-empty">' + message + '</p>';

// Project the ledger once. Neither the report nor the replay list reads future results.
function snapshot(world, t) {
  const assets = new Map([...(world.assets || []), ...(world.satellites || [])]
    .filter(isCamera).map(a => [a.id,a]));
  const jobs = (world.collections || []).filter(j => j.t <= t && assets.has(j.asset));
  const events = eventsAt(publicEvents(world),t).filter(e => !e.kind?.startsWith('collection_') || assets.has(e.asset));
  const pirs = pirsAt({...world, events, collections:jobs},t);
  const delivered = jobs.filter(j => j.completed_at <= t).sort((a,b) => a.completed_at - b.completed_at);
  const sensor = j => j.result.sensor ?? assets.get(j.asset)?.sensor;
  const requirements = pirs.map(p => {
    const rule = p.evidence_requirements || {};
    const minimum = rule.minimum_observations || 1;
    const threshold = rule.minimum_confidence ?? .6;
    const accepted = rule.accepted_sensors || ({EO:['EO'],SAR:['EO','SAR'],RF:['RF']}[p.preferred_sensor] || ['EO','SAR','RF']);
    const evidence = delivered.filter(j => j.pir === p.id);
    const qualifies = j => acceptsMode(accepted,sensor(j)) && j.result.confidence >= threshold;
    const good = evidence.filter(qualifies);
    const gap = Math.max(0, minimum - (p.qualifying_evidence_count ?? good.length));
    const pending = jobs.filter(j => j.pir === p.id && j.completed_at > t).length;
    return {p, minimum, threshold, accepted, evidence, good, gap, pending, qualifies};
  });
  const answered = pirs.filter(p => p.answer_supported).length;
  const metrics = [
    [answered + ' / ' + pirs.length,'Answered'],
    [delivered.length, 'Delivered'],
    [jobs.length - delivered.length, 'Pending'],
    [pirs.filter(p => p.status === 'expired').length, 'Expired']
  ];
  events.sort((a,b) => b.t-a.t);
  const answer = requirements.filter(r => r.p.answer_supported)
    .map(r => ({...r.good[r.minimum-1], title:r.p.title || r.p.id}))
    .sort((a,b) => b.completed_at-a.completed_at)[0];
  const change = events.find(e => e.kind === 'white_inject');
  const first = delivered[0];
  const highlights = [
    answer && {t:answer.completed_at,asset:answer.asset,label:'Latest answer',title:answer.title},
    first && first.completed_at !== answer?.completed_at && {t:first.completed_at,asset:first.asset,label:'First delivery',title:first.pir},
    change && {...change,label:'Latest disruption'},
    !first && events.length && {...events.at(-1),label:'Opening event'}
  ].filter(Boolean).slice(0,3);
  return {metrics, requirements, events, highlights, sensor};
}

function timeLink(t,asset,print) {
  const time = '<time>' + stamp(t) + '</time>';
  return print ? time : `<button type="button" data-at="${t}" data-track="${esc(asset)}" title="Replay from ${stamp(t)}">↺ ${time}</button>`;
}

function evidenceList(rows,sensor,print=false) {
  return rows.map(({p,minimum,threshold,accepted,evidence,good,gap,pending,qualifies}) => {
    const gapText = gap ? `${gap} short` : 'Met at ' + stamp(good[minimum-1].completed_at);
    return `<details ${print?'open':''} class="ar-case">
      <summary><span class="ar-status ${p.answer_supported?'met':p.status==='expired'?'missed':''}">${esc(p.status)}</span>
      <strong>${esc(p.title || p.question)}</strong>
      <span>${good.length}/${minimum} qualified${pending?' · '+pending+' pending':''}</span></summary>
      <div class="ar-content"><b>${esc(p.id)} · Due ${stamp(p.deadline)}</b><p>${esc(p.question)}</p>
      <p>${esc(accepted.join(' or '))} · ≥ ${percent(threshold)} confidence · ${gapText}</p>
      ${evidence.map(j => `<article>${timeLink(j.completed_at,j.asset,print)}
        <strong>${esc(j.asset)} · ${esc(sensor(j))} · ${percent(j.result.confidence)}</strong>
        <span>${qualifies(j)?'Qualifies':acceptsMode(accepted,sensor(j))?'Below threshold':'Context only'}</span>
        <p>${esc(j.result.summary)}. ${esc(j.result.explanation)}</p></article>`).join('') || empty('No evidence delivered.')}
      </div></details>`;
  }).join('') || empty('No requirements issued yet.');
}

function shifts(world,t,notes,events){
  const rows=shiftLedger(t,displayAssessmentsAt(world,t),notes,events);
  return `<table class="ar-shifts">
    <caption>Shift activity through ${stamp(t)}</caption>
    <thead><tr><th>Watch</th><th>Correct</th><th>Reports</th><th>Lost</th></tr></thead>
    <tbody>${rows.map(row=>`<tr><th scope="row">${shiftName(row.start)}</th>
      <td>${row.matches} / ${row.answers}</td><td>${row.decisions}</td><td>${row.losses}</td></tr>`).join('')}</tbody>
  </table><p>Correct photo matches / attempts, reports filed including revisions, and aircraft lost.</p>`;
}

function timeline(events,print=false) {
  return events.map(e => `<article class="ar-event">
    ${timeLink(e.t,e.asset,print)}<div><small>${esc((e.kind || e.side || 'event').replaceAll('_',' '))}</small>
    <strong>${esc(e.title)}</strong><p>${esc(e.detail)}</p></div></article>`).join('') || empty('No events yet.');
}

function notesList(notes,print=false) {
  return notes.map(n => `<article>${timeLink(n.t,null,print)}
    <strong>${esc(n.pir)} · ${esc(n.decision??n.judgment)}${n.confidence?' · '+esc(n.confidence)+' confidence':''}</strong>
    <p>${esc(n.text)}</p>${n.limits?'<p>Limits · '+esc(n.limits)+'</p>':''}
    ${(n.citations||[]).filter(c=>c.t<=n.t).map(c=>'<small>'+stamp(c.t)+' · '+esc(c.camera)+' · '+esc(c.mode)+'</small>').join('')}</article>`).join('') ||
    empty('No reports filed at this point in the watch.');
}

function scoreCard(world,t,data,notes,print=false){
  const grade=gradeWatch(world,t,data.requirements,notes);
  return `<details class="ar-grade" ${print?'open':''}>
    <summary><b>${grade.score} / 100</b> ${grade.band} · Analysis ${grade.analysis}/60 · Collection ${grade.collection}/40</summary>
    <p>Game score through ${stamp(t)}. Priority 1 counts twice for requirement coverage and reporting. The game checks citations and report fields. It cannot judge the meaning of your prose.</p>
    ${grade.rows.map(r=>`<div><b>${r.points} / ${r.max}</b><strong>${esc(r.label)}</strong><span>${esc(r.detail)}</span></div>`).join('')}
  </details>`;
}

function imageryList(rows) {
  if (!rows.length) return empty('No imagery assessments recorded at this time.');
  const score = rows.filter(row => row.correct).length;
  return `<p><b>${score} / ${rows.length} correct</b></p>` + rows.map(presentAssessment).map(row => {
    const detail = row.earlierArtwork ? esc(row.expected) :
      `Your answer was ${esc(row.answer)}. Expected ${esc(row.expected)}.`;
    return `<article><time>${stamp(row.t)}</time><strong>${esc(row.alias)} · ${esc(row.source)}</strong>
      <p>${row.correct ? 'Correct' : 'Incorrect'} · ${detail}</p>${row.cue ? `<p>${esc(row.cue)}</p>` : ''}</article>`;
  }).join('');
}

export function reviewHtml(world,t,notes=reportsAt(world,t),data=snapshot(world,t)) {
  notes=notes.filter(n=>n.t<=t);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Watchfloor · Watch review · ${stamp(t)}</title>
    <style>
      body{max-width:850px;margin:4vw auto;padding:0 5%;color:#182e40;font:15px/1.5 system-ui;overflow-wrap:anywhere}
       .ar-grade div{display:grid;grid-template-columns:15% 30% 55%;padding:4px 0}.ar-grade summary{font-size:18px}h1,h2{line-height:1.2;font-weight:550}h2{margin:2em 0 .4em;border-bottom:2px solid #236467;padding-bottom:.4em}
      small,time,b{color:#21686c}small{display:block;text-transform:uppercase;letter-spacing:.1em}
      p{white-space:pre-wrap;margin:.4em 0}article,details{border-top:1px solid #ccd7da;padding:12px 0}
      article,summary{break-inside:avoid}h2,summary{break-after:avoid}summary{cursor:pointer}span,time,strong{margin-right:1em}
      section{display:flex;flex-wrap:wrap;gap:1.4em;padding:16px 0;border-block:1px solid #236467;margin:2em 0}
      section strong{font-size:22px} .ar-content{margin:1em 0 0 1em}.ar-event{display:flex;align-items:baseline}
      .ar-shifts{width:100%;border-collapse:collapse;break-inside:avoid;text-align:right}
      .ar-shifts caption,.ar-shifts th:first-child{text-align:left}
      .ar-shifts th,.ar-shifts td{padding:5px;border-bottom:1px solid #ccd7da}
      .ar-shifts+p{font-size:.84em}
      @media print{body{font-size:10pt;margin:0;padding:0}summary{display:block}}
    </style><body><small>WATCHFLOOR / FICTIONAL EXERCISE</small>
    <h1>Watch review</h1><p>Through ${stamp(t)} · ${esc(world.id)} · Seed ${esc(world.seed)}</p>
    <p>Exercise start · ${esc(world.epoch)}</p>
    <section>${data.metrics.map(([v,k])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</section>
    ${scoreCard(world,t,data,notes,true)}
    <h2>Imagery assessments</h2>${imageryList(displayAssessmentsAt(world,t))}
    <h2>Analyst assessments</h2>${notesList(notes,true)}
    <h2>Evidence and gaps</h2><p>Only delivered observations that meet the stated rules count toward an answer. Confidence values are simulated.</p>
    ${evidenceList(data.requirements,data.sensor,true)}
    <h2>Event history</h2>${shifts(world,t,notes,data.events)}
    ${timeline(data.events.slice().reverse(),true)}</body></html>`;
}

function download(world,t,data,notes) {
  const html = reviewHtml(world,t,notes,data);
  const a = document.createElement('a');
  a.download = 'Watchfloor-review-' + clockText(t).replaceAll(':','') + '.html';
  a.href = URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

export function renderReview(container, world, t, {seek, focus, close, reportPir, live, onFiled}) {
  const data = snapshot(world,t);
  const current=()=>live?.()??{world,t};
  const notes=reportsAt(world,t);
  const cameras=[...(world.assets||[]),...(world.satellites||[])];
  const choices=options=>options.map(v=>`<option>${esc(v)}</option>`).join('');
  container.innerHTML = `<div class="wf-review">
    <div data-grade>${scoreCard(world,t,data,notes)}</div>
    <div class="ar-metrics">${data.metrics.map(([v,k])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div>
    ${data.highlights.length?`<div class="ar-highlights">${data.highlights.map(h=>`<div><small>${h.label}</small>${timeLink(h.t,h.asset)}<span>${esc(h.title)}</span></div>`).join('')}</div>`:''}
    <nav aria-label="Review sections">${['Evidence','Reports','Timeline'].map((key,i)=>`<button type="button" data-page="${i}" aria-pressed="${!i}">${key}</button>`).join('')}</nav>
    <section><p>Expand a requirement to see confidence, gaps and delivery times.</p>
      ${evidenceList(data.requirements,data.sensor)}</section>
    <section hidden>
      <div class="ar-input">
        <select aria-label="Assessment subject"><option>Whole watch</option>${data.requirements.map(({p})=>`<option value="${esc(p.id)}">${esc(p.id+' · '+p.title)}</option>`).join('')}</select>
        <select aria-label="Report decision" data-decision>${choices(decisions)}</select>
        <select aria-label="Confidence" data-confidence>${choices(confidenceLevels)}</select>
      </div>
      <p data-question></p>
      <fieldset class="ar-sources"><legend>Cite photographs</legend><div data-sources></div></fieldset>
      <label>Judgment<textarea maxlength="1200" rows="3" aria-label="Assessment rationale" placeholder="What does the evidence show?"></textarea></label>
      <label>Limits and assumptions<textarea data-limits maxlength="600" rows="2" placeholder="What remains uncertain?"></textarea></label>
      <div class="ar-report-actions">
        <button class="ar-action" data-save type="button" disabled>File report</button>
        <button data-discard type="button" hidden>Discard draft</button>
      </div>
      <p data-feedback role="status"></p>
      <div data-notes aria-live="polite">${notesList(notes)}</div>
    </section>
    <section hidden>
      <div data-shifts></div>
      <select aria-label="Filter timeline"></select>
      <div data-events></div>
    </section>
    <footer><button class="ar-action" type="button" data-outbrief>↓ Download outbrief</button>
      <button class="ar-action" type="button" data-export>↓ Export offline report</button>
      <span>HTML · Current watch time</span></footer>
  </div>`;
  const root = container.firstElementChild;
  const pages = root.querySelectorAll('section');
  const nav = root.querySelectorAll('[data-page]');
  const [subject,decision,confidence,filter] = root.querySelectorAll('select');
  const field = root.querySelector('textarea');
  const save = root.querySelector('[data-save]');
  filter.onchange = () => {
    const now=current();
    const {events}=snapshot(now.world,now.t);
    root.querySelector('[data-shifts]').innerHTML=shifts(now.world,now.t,reportsAt(now.world,now.t),events);
    const kinds=[...new Set(events.map(e=>e.kind).filter(Boolean))];
    const selected=kinds.includes(filter.value)?filter.value:'';
    filter.innerHTML=`<option value="">All events · ${events.length}</option>`+
      kinds.map(kind=>`<option value="${esc(kind)}">${esc(kind.replaceAll('_',' '))}</option>`).join('');
    filter.value=selected;
    root.querySelector('[data-events]').innerHTML=timeline(events.filter(e=>!selected || e.kind===selected));
  };
  nav.forEach((button,i)=>button.onclick=()=>{
    pages.forEach((page,j)=>page.hidden=j!==i);
    nav.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(j===i)));
    if (i===2) filter.onchange();
  });
  const limits=root.querySelector('[data-limits]'), sources=root.querySelector('[data-sources]');
  const feedback=root.querySelector('[data-feedback]');
  const discard=root.querySelector('[data-discard]');
  const replay=now=>now.replaying||now.t<t;
  const replayHint='Return to the present to save changes or file a report.';
  function selected(){
    return [...sources.querySelectorAll('input:checked')].map(box=>box.value);
  }
  function validate(){
    const missing=decision.value==='Send'&&subject.value!=='Whole watch'&&!selected().length;
    save.disabled=!field.value.trim()||missing;
    save.textContent=missing?'Cite a photo or qualify the report':'File report';
  }
  function input(){
    return {decision:decision.value,confidence:confidence.value,text:field.value,limits:limits.value,sources:selected()};
  }
  function edit(){
    validate();
    const now=current();
    if(replay(now)){feedback.textContent=replayHint;return;}
    const persistent=updateDraft(now.world,subject.value,now.t,input());
    if(!persistent&&!draftAt(now.world,subject.value,now.t)){
      feedback.textContent='Changes not saved. A later draft is already on file.';
      return;
    }
    discard.hidden=false;
    const message=persistent?'Draft saved in this browser.':'Draft kept for this session only.';
    if(feedback.textContent!==message)feedback.textContent=message;
  }
  subject.onchange=()=>{
    const now=current();
    const req=snapshot(now.world,now.t).requirements.find(({p})=>p.id===subject.value);
    root.querySelector('[data-question]').textContent=req?.p.question||'Record a general note for this watch.';
    sources.innerHTML=req?.good.map(j=>`<label><input type="checkbox" value="${esc(j.id)}">
      ${stamp(j.t)} · ${esc(cameraName(cameras.find(a=>a.id===j.asset))||j.asset)} · ${esc(j.result.summary)}</label>`).join('')||
      empty(req?'No qualifying pictures yet. Qualify or withhold the report if evidence is missing.':'General notes do not earn report credit.');
    const draft=draftAt(now.world,subject.value,now.t);
    const prior=draft??reportsAt(now.world,now.t).find(n=>n.pir===subject.value);
    field.value=prior?.text||'';
    limits.value=prior?.limits||'';
    decision.value=prior?.decision||(req&&!req.good.length?'Qualify':'Send');
    confidence.value=prior?.confidence||'Moderate';
    for(const box of sources.querySelectorAll('input'))box.checked=!!prior?.sources.includes(box.value);
    discard.hidden=!draft;
    feedback.textContent=replay(now)?replayHint:draft?'Draft restored from '+stamp(draft.t)+'.':
      prior?'Editing the latest report. Filing a revision keeps earlier versions.':
        'Drafts save as you type. Only filed reports count toward the score.';
    validate();
  };
  field.oninput=sources.onchange=decision.onchange=confidence.onchange=limits.oninput=edit;
  discard.onclick=()=>{
    const now=current();
    if(replay(now)){feedback.textContent=replayHint;return;}
    const removed=updateDraft(now.world,subject.value,now.t,null);
    subject.onchange();
    feedback.textContent=removed?'Draft discarded.':'Draft cleared for this session only.';
  };
  if(reportPir&&data.requirements.some(({p})=>p.id===reportPir))subject.value=reportPir;
  subject.onchange();
  if(reportPir){
    nav[1].click();
    field.focus();
  }
  save.onclick = () => {
    const now=current();
    if(replay(now)){feedback.textContent=replayHint;return;}
    const currentData=snapshot(now.world,now.t);
    const result=recordReport(now.world,{t:now.t,pir:subject.value,...input()},currentData.requirements);
    if(!result){feedback.textContent='Choose a photograph and include your judgment.';return;}
    // If filing only succeeded in memory, leave a previously saved draft
    // on disk so a full browser quota cannot destroy the player's writing.
    if(result.persistent)updateDraft(now.world,subject.value,now.t,null);
    discard.hidden=true;
    const all=reportsAt(now.world,now.t);
    root.querySelector('[data-notes]').innerHTML=notesList(all);
    root.querySelector('[data-grade]').innerHTML=scoreCard(now.world,now.t,currentData,all);
    feedback.textContent='Filed at '+stamp(now.t)+(result.persistent?' · Saved in this browser.':' · Saved for this session. Export a copy before reloading.');
    onFiled?.();
    save.disabled=true;
  };
  root.querySelector('[data-outbrief]').onclick=()=>{
    const now=current();
    downloadOutbrief(now.world,now.t,reportsAt(now.world,now.t),snapshot(now.world,now.t));
  };
  root.querySelector('[data-export]').onclick = () => {
    const now=current();
    download(now.world,now.t,snapshot(now.world,now.t),reportsAt(now.world,now.t));
  };
  root.addEventListener('click', e=>{
    const button = e.target.closest('button[data-at]');
    if (!button) return;
    close();
    seek(Number(button.dataset.at));
    if (button.dataset.track) focus?.(button.dataset.track);
  });
}
