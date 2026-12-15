// The outbrief. During the watch it shows only what the analyst already knows: what was filed and
// whether it arrived. When the watch closes it shows the score against the published standards,
// what was really at every target, how each image was rated, and what the Red commander did and why.
import {dtg, pct} from './geo.js';
import {assess, groundTruth} from './scoring.js';
import {supportOf, findCollector, TIER_TEXT, tierOf, MODE_TEXT} from './sensors.js';
import {READINGS} from './reporting.js';
import {answerKey, gradeFinding} from './target-data.js';
import {requirementState, pirsAt, reportsAt} from './game.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const STATE = {STRONG: 'Strong: identified at the level asked', MODERATE: 'Moderate: identified, below the level asked', WEAK: 'Weak: detected, not identified', NONE: 'None'};

function standing(world, game, t) {
  const rows = pirsAt(game.sim, t).map(p => requirementState(world, game, p.id, t));
  return `<section class="ob-standing"><h3>Requirements at ${dtg(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${rows.map(r =>
    `<tr><td><b>${esc(r.pir.id)}</b> P${r.pir.priority} · ${esc(r.pir.title)}</td><td>${dtg(r.pir.deadline)}</td><td>${r.held.length}${r.pending.length ? ' (+' + r.pending.length + ' on order)' : ''}</td>
      <td>${esc(r.status)}${r.latest ? ' · ' + esc(r.latest.id) : ''}</td></tr>`).join('')}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${dtg(world.duration)}. The simulation's rating of each image is not shown during play.</p></section>`;
}

export function outbriefHtml(world, game, t) {
  const final = t >= world.duration;
  if (!final) return standing(world, game, t);
  const a = assess(world, game, t), sim = game.sim;
  const groups = [...new Set(a.components.map(c => c.group))];
  const score = `<section class="ob-score"><div class="ob-total"><strong>${a.score}</strong><span>/ 100</span><b>${esc(a.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${a.tradecraft} / 60</b></span><span>Collection management <b>${a.collection} / 40</b></span></div>
    ${groups.map(g => `<table><caption>${esc(g)}</caption><tbody>${a.components.filter(c => c.group === g).map(c =>
      `<tr><td><b>${esc(c.name)}</b><small>${esc(c.standard)} · ${esc(c.measures)}</small></td><td><i style="--rate:${Math.round(c.rate * 100)}%"></i></td><td>${c.points} / ${c.weight}</td><td>${esc(c.detail)}</td></tr>`).join('')}</tbody></table>`).join('')}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`;
  const reqs = a.requirements.map(r => {
    const truth = groundTruth(r.pir), rep = r.latest;
    const shots = r.shots.map(s => { const sup = supportOf(r.pir, s), asset = findCollector(world, s.asset), grade = s.finding ? gradeFinding(r.pir, sup, s.finding) : null;
      return `<tr><td>${esc(s.id)}</td><td>${esc(asset?.name || s.asset)} · ${esc(s.mode)}</td><td>${dtg(s.t)}</td><td>${s.gsd.toFixed(2)} m · ${esc(TIER_TEXT[tierOf(s.gsd)])}</td>
        <td><b>${esc(sup.level)}</b>${sup.why ? ' · ' + esc(sup.why) : ''}${s.fx?.ccd ? ' · CCD' : ''}${s.fx?.dazzle ? ' · dazzled' : ''}${s.fx?.jam ? ' · jammed' : ''}</td>
        <td>${grade ? Math.round(grade.rate * 100) + '% of worksheet' : 'not exploited'}</td></tr>`; }).join('');
    const best = r.shots.map(s => supportOf(r.pir, s)).sort((x, y) => ['none', 'detect', 'identify', 'classify', 'target'].indexOf(y.level) - ['none', 'detect', 'identify', 'classify', 'target'].indexOf(x.level))[0];
    const key = best ? answerKey(r.pir, {level: 'target', deceived: false}) : [];
    return `<article class="ob-req ${truth.twist ? 'twist' : ''}"><header><span class="wf-priority p${r.pir.priority}">P${r.pir.priority}</span><b>${esc(r.pir.id)}</b><span>${esc(r.pir.title)}</span><time>LTIOV ${dtg(r.pir.deadline)}</time></header>
      <h4>${esc(r.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${truth.twist ? ' · NOT WHAT THE QUESTION ASSUMED' : ''}</small><p>${esc(truth.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${esc(truth.finding)}</p>
        <p class="ob-key">${key.map(k => `<span>${esc(k.prompt)}: <b>${esc(k.answer)}</b></span>`).join('')}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${rep ? (rep.action === 'WITHHOLD' ? 'Withheld.' : `<b>${esc(READINGS[rep.reading]?.label)}</b>, ${esc(rep.certainty?.toLowerCase())}. `) + esc(r.delivery) + '.' : 'No report filed.'}
        ${rep && rep.action !== 'WITHHOLD' ? (rep.reading === r.pir.reading ? ' <i class="ok">Matches the ground truth.</i>' : ' <i class="miss">The ground truth was: ' + esc(READINGS[r.pir.reading].label) + '.</i>') : ''}</p>
        <p>Imagery held by the deadline: <b>${esc(STATE[r.state.state])}</b>.</p>
        ${(r.review?.notes || []).length ? `<ul>${r.review.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div>
      ${shots ? `<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${shots}</tbody></table>` : '<p class="wf-empty">No imagery was collected.</p>'}
    </article>`;
  }).join('');
  const red = `<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${esc(world.doctrine.commander.role)}. ${esc(world.doctrine.commander.objective)}</p>
    ${sim.red.map(p => `<article><header><b>Period ${p.period + 1} · ${dtg(p.t)}</b><span>${esc(p.estimate.stageName)}</span></header><p>${esc(p.estimate.intent)}</p>
      ${p.estimate.lines.length ? `<p class="ob-est">${p.estimate.lines.map(esc).join(' ')}</p>` : ''}
      <ul>${p.moves.map(m => `<li><b>${esc(m.label)}</b> · ${esc(String(m.target))}<small>${esc(m.rationale)}</small><i>${esc(m.effect)}</i></li>`).join('') || '<li>No move.</li>'}</ul></article>`).join('')}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${world.doctrine.sources.map(esc).join('; ')}.</p></section>`;
  const losses = sim.events.filter(e => ['aircraft_lost', 'aircraft_damaged', 'turned_away'].includes(e.kind));
  const air = losses.length ? `<section class="ob-air"><h3>Aircraft</h3><ul>${losses.map(e => `<li><time>${dtg(e.t)}</time> <b>${esc(e.title)}</b> ${esc(e.detail)}${e.risk ? `<small>${esc(e.risk.why)}</small>` : ''}</li>`).join('')}</ul></section>` : '';
  return score + `<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${reqs}</section>` + air + red;
}

// A self-contained page of the outbrief, for printing or keeping.
export function downloadOutbrief(world, game, t) {
  const reports = reportsAt(game, t).reverse().map(r => `<article><h4>${esc(r.id)} · ${esc(r.pir)} · ${dtg(r.t)}</h4><pre>${esc(r.text)}</pre></article>`).join('');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief · seed ${world.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor · Operation CORAL SENTRY · outbrief</h1>
    <p>${esc(world.meta.classification)} · seed ${world.seed} · ${esc(world.meta.load)} load · weather: ${esc(world.meta.weather_pattern)} · through ${dtg(t)} · all imagery computer-generated</p>
    ${outbriefHtml(world, game, t)}<h3>Reports as filed</h3>${reports || '<p>None.</p>'}</html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], {type: 'text/html'}));
  a.download = `Watchfloor-outbrief-seed${world.seed}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export {MODE_TEXT, pct};
