// Adapted from the supplied 4242bba outbrief. This module only formats plain text and static SVG.
import {dtg} from './src/geo.js';
import {pictureHtml} from './src/outbrief-picture.js';
import {assess, groundTruth, gradeSheet} from './src/scoring.js';
import {trackReview, dtgOf, STOPPED_KN, trackState} from './src/tracks.js';
import {SENSOR_WORDS} from './src/crew.js';
import {km as kmBetween} from './src/geo.js';
import {supportOf, findCollector, TIER_TEXT, tierOf} from './src/sensors.js';
import {READINGS, partOfShot} from './src/reporting.js';
import {answerKey} from './src/target-data.js';
import {reportsAt, redStages} from './src/game.js';
import {agentCounts, redReason, redSource} from './src/agent-cells.js';

// The Red commander's day by the stages he passed through, each with the orders he gave in it.
function stagesOf(world, sim) {
  const at = redStages(world), edges = [0, at.blind, at.deny, world.duration];
  return world.doctrine.stages.slice(0, 3).map((st, i) => ({...st, from: edges[i], until: edges[i + 1], orders: sim.red.filter(r => r.stage === st.key)}));
}

function orderCount(log,orders) {
  return log?.command === 1 ? orders.reduce((n,o)=>n+o.moves.length,0) : orders.length;
}

// Final-only native view of the same orders as the printable outbrief.
// Keep the original stage estimate and issue times, not effect onset times.
export function redOrders(world,game,t) {
  if(t!==world.duration) throw new Error('The watch is still running.');
  const {role,objective}=world.doctrine.commander;
  return {role,objective,reviews:game.sim.reviews,capacity:world.meta.red_capacity,
    counts:game.log?.agents?.length ? agentCounts(game.log,t) : undefined,
    stages:stagesOf(world,game.sim).map(({name,intent,from,until,orders})=>({
      name,intent,from:dtg(from),until:dtg(until),count:orderCount(game.log,orders),
      estimate:orders.length?orders[0].estimate.lines.join(' '):'',
      moves:orders.flatMap(order=>order.moves.map(({label,target,rationale,effect})=>({
        issued:dtg(order.t),label,target:String(target),rationale:redReason(game.log,order,rationale),effect,
        source:redSource(game.log,order.t) || undefined
      })))
    }))};
}

const esc = s => String(s ?? '').replaceAll('\0','�').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const STATE = {STRONG: 'Strong: identified at the level asked', MODERATE: 'Moderate: identified, below the level asked', WEAK: 'Weak: detected, not identified', NONE: 'None'};

function priorityBadge(pir) {
  const rank = esc(pir.priority);
  return `<span class="wf-priority p${rank}" title="Priority 1 is highest. The PIR number identifies the requirement.">Priority ${rank}</span>`;
}

// A subject under way: its true track drawn beside the reports the analyst was given and the fixes the analyst
// made, north up and to scale, with the same in a table. Shown only at the outbrief: it is the ground truth.
const way = (course, kn) => kn < STOPPED_KN ? 'drifting, ' + kn.toFixed(1) + ' kt' : `${String(Math.round(course) % 360).padStart(3, '0')}° at ${kn.toFixed(1)} kt`;
function trackHtml(world, game, pir, t) {
  const v = trackReview(world, game.log.fixes || [], game.log.shots, pir, t);
  if (!v) return '';
  // The aircraft crews' part: each contact they held (the first and last report of it, and whether it was the
  // subject), and what they examined and passed over. Their contact reports are not the analyst's fixes.
  const sim = game.sim, name = id => findCollector(world, id)?.name || id;
  const holds = sim.holds.filter(h => h.pir === pir.id && h.from <= t).map(h => {
    const mine = sim.contacts.filter(c => c.hold === h.n && c.t <= t), first = mine[0], last = mine.at(-1);
    if(!first) return null;
    const truth = c => { const s = trackState(pir.track, c.at); return {lat: s.lat, lon: s.lon}; };
    return {...h, first, last, reports: mine.length, firstTruth: truth(first), missKm: kmBetween(first, truth(first))};
  }).filter(Boolean);
  const all = [...v.points, ...v.reports, ...v.fixes, ...holds.map(h => h.first)], lat0 = (Math.min(...all.map(p => p.lat)) + Math.max(...all.map(p => p.lat))) / 2, lon0 = (Math.min(...all.map(p => p.lon)) + Math.max(...all.map(p => p.lon))) / 2;
  const k = Math.cos(lat0 * Math.PI / 180), xy = p => [(p.lon - lon0) * 111.19 * k, -(p.lat - lat0) * 111.19];
  const span = Math.max(20, ...all.map(p => Math.abs(xy(p)[0])), ...all.map(p => Math.abs(xy(p)[1]) * 1.6)) * 1.15, W = 560, H = 350, sc = W / 2 / span;
  const at = p => { const [x, y] = xy(p); return [(W / 2 + x * sc).toFixed(1), (H / 2 + y * sc).toFixed(1)]; };
  const bar = [5, 10, 20, 50, 100, 200].reduce((a, b) => b * sc <= 140 ? b : a, 5);
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="True track of ${esc(pir.id)} with the reports and fixes" style="max-width:100%;height:auto;background:#0b1c26;border:1px solid #2c4756">
    <polyline points="${v.points.map(p => at(p).join(',')).join(' ')}" fill="none" stroke="#ff8f7c" stroke-width="2"/>
    ${v.points.filter(p => p.t % 10800 === 0).map(p => { const [x, y] = at(p); return `<circle cx="${x}" cy="${y}" r="3" fill="#ff8f7c"/><text x="${+x + 6}" y="${+y - 5}" fill="#ffc9bf" font-size="10" font-family="ui-monospace,monospace">${dtgOf(p.t).slice(3)}</text>`; }).join('')}
    ${v.reports.map(r => { const [x, y] = at(r), [tx, ty] = at(r.truth); return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="#f1d2a0" stroke-width="1" stroke-dasharray="3 3"/><path d="M${x} ${+y - 6}l6 11h-12z" fill="none" stroke="#f1d2a0" stroke-width="1.5"/>`; }).join('')}
    ${v.fixes.map(f => { const [x, y] = at(f), [tx, ty] = at(f.truth), c = f.sound ? '#9dff7a' : '#ffffff'; return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${c}" stroke-width="1" stroke-dasharray="2 3"/><path d="M${+x - 5} ${+y - 5}l10 10m0-10l-10 10" stroke="${c}" stroke-width="2"/>`; }).join('')}
    <line x1="14" y1="${H - 14}" x2="${14 + bar * sc}" y2="${H - 14}" stroke="#cfdde4" stroke-width="2"/><text x="14" y="${H - 20}" fill="#cfdde4" font-size="10" font-family="ui-monospace,monospace">${bar} km</text>
    ${holds.map(h => { const [x, y] = at(h.first), c = h.subject ? '#75dcff' : '#ffffff'; return `<path d="M${x} ${+y - 6}l6 6l-6 6l-6-6z" fill="none" stroke="${c}" stroke-width="1.8"/>` +
      (h.last !== h.first ? (([lx, ly]) => `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${c}" stroke-width="1" stroke-dasharray="1 3"/>`)(at(h.last)) : ''); }).join('')}
    <text x="${W - 12}" y="16" fill="#cfdde4" font-size="10" text-anchor="end" font-family="ui-monospace,monospace">N ↑ · true track ─ · report △ · your fix ✕ · crew's contact ◇</text></svg>`;
  const rows = [...v.reports.map(r => ({t: r.received, html: `<tr><td>${dtg(r.received)}</td><td>Report ${esc(r.id)}: the subject at ${dtgOf(r.t)}</td><td>${r.missKm.toFixed(1)} km from where it was</td>
      <td>reported ${r.kn < STOPPED_KN ? 'no way on' : `${esc(String(r.course).padStart(3, '0'))}° at ${esc(r.kn)} kt`}; over the three hours before it had made good ${way(r.trueCourse, r.trueKn)}</td></tr>`})),
    ...v.fixes.map(f => ({t: f.t, html: `<tr><td>${dtg(f.t)}</td><td>Your fix on ${esc(f.shot)}, exposed ${dtg(f.at)}</td><td>${f.missKm.toFixed(1)} km from where it was</td><td>${f.sound ? 'on the subject' : '<b>a mark on empty sea</b>: it misled your estimate'}</td></tr>`})),
    ...holds.map(h => ({t: h.from, html: `<tr><td>${dtg(h.from)}</td><td>${esc(name(h.asset))}'s crew held a contact${h.until != null && h.until <= t ? ` until ${dtg(h.until)}` : ' to the end'}: ${h.reports} contact report${h.reports === 1 ? '' : 's'}</td>
      <td>${h.subject ? `${h.missKm.toFixed(1)} km from where it was` : `${h.missKm.toFixed(0)} km from the subject`}</td><td>${h.subject ? 'the subject; found with ' + esc(SENSOR_WORDS[h.foundBy] || 'its sensor') + ', examined ' + (h.by === 'turret' ? 'with the turret' : 'by radar alone')
        : '<b>not the subject</b>: neutral vessels close together, taken by radar alone for the group reported' + (h.end === 'overruled' ? '; you overruled the crew' : h.end === 'parted' ? '; given up when they parted' : h.end === 'report' ? '; given up on a new locating report' : '')}</td></tr>`})),
    ...sim.rejections.filter(r => r.pir === pir.id && r.t <= t).map(r => ({t: r.t, html: `<tr><td>${dtg(r.t)}</td><td>${esc(name(r.asset))}'s crew examined a contact and passed it over</td><td>${kmBetween(r, trackState(pir.track, r.t)).toFixed(0)} km from the subject</td><td>neutral vessels close together, not in company</td></tr>`})),
    ...v.shots.map(s => ({t: s.t, html: `<tr><td>${dtg(s.t)}</td><td>Exposure ${esc(s.id)}</td><td></td><td>the subject was making ${way(s.course, s.kn)}: ${esc(s.answers.course)}, ${esc(s.answers.speed)}</td></tr>`}))].sort((a, b) => a.t - b.t);
  return `<div class="ob-track"><small style="display:block">WHERE IT REALLY WENT · ${dtgOf(v.from)} TO ${dtg(v.to)}</small>${svg}
    <p class="wf-explainer">${v.fixes.length ? `You held ${v.fixes.length} fix${v.fixes.length === 1 ? '' : 'es'}, ${v.fixes.filter(f => f.sound).length} on the subject.` : 'You made no fix on this subject.'}
      ${holds.length ? `Aircraft crews held ${holds.length} contact${holds.length === 1 ? '' : 's'}, ${holds.filter(h => h.subject).length} of them the subject. A crew's contact report places a contact; it is not a fix of yours and identifies nothing.` : ''}
      Legs: ${v.legs.map(l => `${dtgOf(l.t).slice(3)} ${way(l.course, l.kn)}`).join('; ')}.</p>
    <table class="ob-shots"><thead><tr><th>When</th><th>What you held</th><th>Position</th><th>Course and speed</th></tr></thead><tbody>${rows.map(r => r.html).join('')}</tbody></table></div>`;
}

function outbriefHtml(world, game, t) {
  const a = assess(world, game, t), sim = game.sim;
  const groups = [...new Set(a.components.map(c => c.group))];
  const score = `<section class="ob-score"><div class="ob-total"><strong>${a.score}</strong><span>/ 100</span><b>${esc(a.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${a.tradecraft} / 60</b></span><span>Collection management <b>${a.collection} / 40</b></span></div>
    ${groups.map(g => `<table><caption>${esc(g)}</caption><tbody>${a.components.filter(c => c.group === g).map(c =>
      `<tr><td><b>${esc(c.name)}</b><small>${esc(c.standard)} · ${esc(c.measures)}</small></td><td><i style="--rate:${Math.round(c.rate * 100)}%"></i></td><td>${c.points} / ${c.weight}</td><td>${esc(c.detail)}<small class="ob-tip">${esc(c.tip)}</small></td></tr>`).join('')}</tbody></table>`).join('')}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`;
  const reqs = a.requirements.map(r => {
    const truth = groundTruth(r.pir), rep = r.latest;
    // a requirement asked in two parts: the words for its parts, its moving part as the target it was, and what each part came to
    const parted = r.pir.parts || null, words = parted ? {[parted.fixed.id]: parted.fixed.name, [parted.moving.id]: parted.moving.name} : null, subject = parted ? sim.pirs.find(p => p.of === r.pir.id) : null;
    const shots = r.shots.map(s => { const sup = supportOf(r.pir, s), asset = findCollector(world, s.asset), grade = s.finding ? gradeSheet(world, game, r.pir, s) : null;
      const byPart = sup.parts ? Object.entries(sup.parts).filter(([, v]) => v.level !== 'none').map(([id, v]) => `${esc(words[id])}: <b>${esc(v.level)}</b>`).join('; ') : '';
      return `<tr><td>${esc(s.id)}${parted ? `<small> of ${esc(partOfShot(world, s))}</small>` : ''}</td><td>${esc(asset?.name || s.asset)} · ${esc(s.mode)}</td><td>${dtg(s.t)}</td><td>${s.gsd.toFixed(2)} m · ${esc(TIER_TEXT[tierOf(s.gsd)])}</td>
        <td>${byPart || `<b>${esc(sup.level)}</b>`}${sup.why ? ' · ' + esc(sup.why) : ''}${s.fx?.ccd ? ' · CCD' : ''}${s.fx?.dazzle ? ' · dazzled' : ''}${s.fx?.jam ? ' · jammed' : ''}</td>
        <td>${grade ? Math.round(grade.rate * 100) + '% of worksheet' : 'not exploited'}</td></tr>`; }).join('');
    const best = r.shots.map(s => supportOf(r.pir, s)).sort((x, y) => ['none', 'detect', 'identify', 'classify', 'target'].indexOf(y.level) - ['none', 'detect', 'identify', 'classify', 'target'].indexOf(x.level))[0];
    const key = best ? answerKey(r.pir, {level: 'target', deceived: false}) : [];
    return `<article class="ob-req ${truth.twist ? 'twist' : ''}"><header><b>${esc(r.pir.id)}</b>${priorityBadge(r.pir)}<span>${esc(r.pir.title)}</span><time>LTIOV ${dtg(r.pir.deadline)}</time></header>
      <h4>${esc(r.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${truth.twist ? ' · NOT WHAT THE QUESTION ASSUMED' : ''}</small><p>${esc(truth.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${esc(truth.finding)}</p>
        <p class="ob-key">${key.map(k => `<span>${k.part ? `<i>${esc(words[k.part])}</i> · ` : ''}${esc(k.prompt)}: <b>${esc(k.determinable ? k.answer : 'nothing was there to show')}</b></span>`).join('')}</p>
        ${parted ? `<p class="ob-parts">Asked in two parts. ${[parted.fixed.id, parted.moving.id].map(id => { const shown = parted.shows[id], got = r.state.parts?.[id];
          return `<b>${esc(words[id][0].toUpperCase() + words[id].slice(1))}</b>: ${!shown ? (id === parted.moving.id && subject?.absent ? 'nothing was there; no image could show it, and none was needed' : 'by itself it settled nothing') :
            `by itself it supports "${esc(READINGS[shown.reading].label)}"${shown.sure ? ' and settles that' : ', probable at most'}`}; ${got?.identified.length ? 'you identified it' : got?.seen.length ? 'you imaged it and could not identify it' : 'you held no image of it'}.`; }).join(' ')}
          ${r.state.complete ? 'The parts you held answer the requirement together.' : r.state.missing ? `You held part of the answer: the requirement is half satisfied.` : ''}</p>` : ''}</div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${rep ? (rep.action === 'WITHHOLD' ? 'Withheld.' : `<b>${esc(READINGS[rep.reading]?.label)}</b>, ${esc(rep.certainty?.toLowerCase())}. `) + esc(r.delivery) + '.' : 'No report filed.'}
        ${rep && rep.action !== 'WITHHOLD' ? (rep.reading === r.pir.reading ? ' <i class="ok">Matches the ground truth.</i>' : ' <i class="miss">The ground truth was: ' + esc(READINGS[r.pir.reading].label) + '.</i>') : ''}</p>
        <p>Imagery held by the deadline: <b>${esc(STATE[r.state.state])}</b>.</p>
        ${(r.review?.notes || []).length ? `<ul>${r.review.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div>
      ${trackHtml(world, game, subject || r.pir, t)}
      ${shots ? `<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${shots}</tbody></table>` : '<p class="wf-empty">No imagery was collected.</p>'}
    </article>`;
  }).join('');
  const red = `<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${esc(world.doctrine.commander.role)}. ${esc(world.doctrine.commander.objective)}</p>
    <p class="wf-explainer">Red reviewed the situation ${esc(sim.reviews)} times during the watch and could prepare or carry out ${esc(world.meta.red_capacity)} measures at once. The times below show when the commander issued each order. Its effects begin after a delay.</p>
    ${pictureHtml(world,sim.redWatch,esc)}
    ${stagesOf(world, sim).map(st => `<article><header><b>${esc(st.name)} · ${dtg(st.from)} to ${dtg(st.until)}</b><span>${orderCount(game.log,st.orders)} order${orderCount(game.log,st.orders) === 1 ? '' : 's'}</span></header><p>${esc(st.intent)}</p>
      ${st.orders.length ? `<p class="ob-est">${st.orders[0].estimate.lines.map(esc).join(' ')}</p>` : ''}
      <ul>${st.orders.flatMap(p => p.moves.map(m => `<li><b>${dtg(p.t).slice(3)} · ${esc(m.label)}</b> · ${esc(String(m.target))}<small>${esc(redReason(game.log,p,m.rationale))}</small><i>${esc(m.effect)}</i></li>`)).join('') || '<li>No order.</li>'}</ul></article>`).join('')}
    <p class="wf-explainer">Red also followed public orbits, its own forces and the channels used for Blue reports. Doctrine draws on ${world.doctrine.sources.map(esc).join(', ')}.</p></section>`;
  const rulings = sim.events.filter(e => e.caseId && e.reason);
  const white = rulings.length ? '<section class="ob-air"><h3>White Cell rulings</h3><ul>' +
    rulings.map(e => '<li><time>' + dtg(e.t) + '</time> <b>' + esc(e.title) + '</b> ' +
      esc(e.detail).replaceAll('\n','<br>') + '</li>').join('') + '</ul></section>' : '';
  const losses = sim.events.filter(e => ['aircraft_lost', 'aircraft_damaged', 'turned_away'].includes(e.kind));
  const air = losses.length ? `<section class="ob-air"><h3>Aircraft</h3><ul>${losses.map(e => `<li><time>${dtg(e.t)}</time> <b>${esc(e.title)}</b> ${esc(e.detail)}${e.risk ? `<small>${esc(e.risk.why)}</small>` : ''}</li>`).join('')}</ul></section>` : '';
  return score + `<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${reqs}</section>` + air + red + white;
}

// A self-contained page of the outbrief, for printing or keeping.
export function printableOutbrief(world, game, t) {
  if(t!==world.duration) throw new Error('The watch is still running.');
  const reports = reportsAt(game, t).reverse().map(r => `<article><h4>${esc(r.id)} · ${esc(r.pir)} · ${dtg(r.t)}</h4><pre>${esc(r.text)}</pre></article>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Watchfloor outbrief · seed ${esc(world.seed)}</title><style>
    .ob-picture{break-inside:avoid}.ob-picture summary{cursor:pointer}.ob-picture td{vertical-align:top}
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{overflow-wrap:anywhere;white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor · Operation CORAL SENTRY · outbrief</h1>
    <p>${esc(world.meta.classification)} · seed ${esc(world.seed)} · ${esc(world.meta.load)} load · weather: ${esc(world.meta.weather_pattern)} · through ${dtg(t)} <span class="ob-close">${new Date(Date.parse(world.epoch)+1000*t).toISOString().slice(0,10)}</span> · all imagery computer-generated</p>
    ${outbriefHtml(world, game, t)}<h3>Reports as filed</h3>${reports || '<p>None.</p>'}</html>`;
}
