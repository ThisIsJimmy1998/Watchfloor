// The analyst's report, laid out the way an imagery interpretation report is written: the first
// report on a requirement is an Initial Phase Interpretation Report (IPIR), a later one a
// Supplemental report (SUPIR) that supersedes it. What the imagery shows is kept apart from what
// the analyst makes of it (ICD 203), every source is described (ICD 206), and uncertainty is
// stated in the imagery analyst's own terms: possible, probable, confirmed.
import {dtg} from './geo.js';
import {toGeo} from './world-frame.js';
import {MODE_TEXT, TIER_TEXT, tierOf, isRadar, findCollector} from './sensors.js';
import {channelsAt, pirAt, reportsAt, shotsAt, delivered, canEscalate} from './game.js';

export const CERTAINTY = {
  POSSIBLE: {icd: 'low confidence', means: 'consistent with what the imagery shows, but not established'},
  PROBABLE: {icd: 'moderate confidence', means: 'the weight of the imagery supports it; some doubt remains'},
  CONFIRMED: {icd: 'high confidence', means: 'identified on imagery good enough to be sure'},
};
export const READINGS = {
  CONFIRMED: {label: 'Confirmed', summary: 'The activity the requirement asks about is present.'},
  CONSISTENT: {label: 'Consistent, not identified', summary: 'Activity consistent with the requirement is present, but what it is has not been identified.'},
  NEGATIVE: {label: 'Not a threat', summary: 'Negative: the activity the requirement asks about is not present. What is there is not a threat.'},
  OTHER_THREAT: {label: 'A different threat', summary: 'The activity the requirement asks about is not present. A different threat activity is.'},
};
export const ACTIONS = {
  DISSEMINATE: {label: 'Report', help: 'Send the report to the consumer.'},
  QUALIFY: {label: 'Report with caveats', help: 'Send it, flagged with the limitations in paragraph 5.'},
  WITHHOLD: {label: 'Withhold', help: 'Close the requirement without an answer. Honest when the imagery supports nothing.'},
  ESCALATE: {label: 'Request LTIOV extension', help: 'Uses one of two escalations: the LTIOV moves four hours later. Available in the last three hours before the LTIOV.'},
};
export function actionsFor(game) {
  if (game.log.command !== 1) return ACTIONS;
  return {...ACTIONS, ESCALATE:{...ACTIONS.ESCALATE,
    help:'Uses one request. White Cell may grant all or part of the extension, or deny it.'}};
}
export const LIMITS = {
  cloud: 'Cloud obscured part of the target at time over target',
  oblique: 'Low elevation angle: features are foreshortened and partly masked',
  radar: 'Imaging radar: identifies by size, outline and layout; cannot classify or target',
  infrared: 'Infrared: no colour or markings; small detail is not resolved',
  coarse: 'Resolution is below what the requirement needs',
  single: 'Single source: no second sensor has looked at the target',
  ccd: 'Camouflage, concealment and deception is assessed over the target',
  age: 'Imagery is more than six hours old; the situation may have changed',
  degraded: 'Sensor degraded by dazzle or jamming during the collection',
  pending: 'Further imagery is ordered and not yet delivered',
};
export const REFERENCES = [
  'FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR',
  'ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments',
  'ICD 206, Sourcing Requirements for Disseminated Analytic Products',
];

// The limitations that really apply to a set of cited images. Offered to the analyst unselected:
// deciding which matter is the analyst's job. The outbrief scores the choice against this list.
export function applicableLimits(pir, shots, t, pending = 0) {
  const out = new Set();
  for (const s of shots) {
    if (!isRadar(s.mode) && (s.cloud > .25 || (s.visible ?? 1) < .85)) out.add('cloud');
    if (s.elevation < 25) out.add('oblique');
    if (isRadar(s.mode)) out.add('radar');
    if (s.mode === 'IR') out.add('infrared');
    if ((s.fx?.dazzle || 0) > .15 || (s.fx?.jam || 0) > .15) out.add('degraded');
    if (s.fx?.ccd) out.add('ccd');
    if (t - s.t > 6 * 3600) out.add('age');
  }
  const needs = {identify: 1, classify: 2, target: 3}[pir.level];
  if (shots.length && !shots.some(s => !isRadar(s.mode) && ['low', 'medium', 'high', 'very_high'].indexOf(tierOf(s.gsd)) >= needs)) out.add('coarse');
  if (new Set(shots.map(s => s.asset)).size === 1) out.add('single');
  if (pending) out.add('pending');
  return out;
}

// A report on a requirement due within six hours goes at a higher precedence.
const DUE_SOON = 6 * 3600;
export function precedence(pir, t) {
  const due = pir.deadline - t <= DUE_SOON;
  if (due && pir.priority === 1) return 'IMMEDIATE';
  return due || pir.priority === 1 ? 'PRIORITY' : 'ROUTINE';
}

export function coords(lat, lon) {
  const part = (v, pos, neg, width) => {
    let d = Math.floor(Math.abs(v)), m = Math.round((Math.abs(v) - d) * 60);
    if (m === 60) { d++; m = 0; }
    return String(d).padStart(width, '0') + String(m).padStart(2, '0') + (v >= 0 ? pos : neg);
  };
  return part(lat, 'N', 'S', 2) + ' ' + part(lon, 'E', 'W', 3);
}

export function reportType(version) {
  return version <= 1 ? ['IPIR', 'INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)'] : ['SUPIR', 'SUPPLEMENTAL INTERPRETATION REPORT'];
}

// Preserve dispatch serials for the audit trail. A failed attempt cannot be
// the report a supplement supersedes, even when the analyst used "Reuse".
function dispatchContext(game, pir, t) {
  const sent = reportsAt(game, t, pir).filter(r => r.action === 'DISSEMINATE' || r.action === 'QUALIFY');
  const failed = sent[0]?.delivery.status === 'failed_channel_down' ? sent[0] : null;
  const previous = sent.find(r => r.delivery.status === 'delivered');
  const version = sent.length + 1;
  const [type, title] = reportType(previous ? version : 1);
  const number = String(previous?.version).padStart(3, '0');
  const status = !previous ? 'Initial report on this requirement.' :
    previous.delivery.at > t ? `Supersedes report ${number}, still in transit.` :
      `Supplements and supersedes report ${number} on this requirement.`;
  return {version, type, title, retryOf: failed?.id,
    status: (failed ? `Retransmission. ${failed.id} was not delivered. ` : '') + status};
}

// Of a requirement asked in two parts, the part an exposure was aimed at, in the requirement's own words; '' for
// an exposure of any other requirement.
export function partOfShot(world, shot) {
  if (world.meta.moving_targets) for (const p of world.pirs) if (p.parts) {
    if (shot.pir === p.id) return p.parts.fixed.name;
    if (shot.pir === p.parts.moving.target) return p.parts.moving.name;
  }
  return '';
}
// One source the way ICD 206 asks for it: what it is, when it was collected, how good it is.
export function sourceLine(world, shot, t) {
  const asset = findCollector(world, shot.asset), part = partOfShot(world, shot);
  const age = Math.max(0, t - shot.t), hours = Math.floor(age / 3600);
  // A moving cue is frozen at exposure. A later fix cannot move that frame,
  // and the centre of the frame need not be a ship's position.
  const centre = shot.ref && shot.aim ? toGeo(shot.ref, shot.aim.x, shot.aim.z) : shot.ref;
  const location = centre ? ' // image centre ' + coords(centre.lat, centre.lon) : '';
  return `${shot.id} // ${part ? 'of ' + part + ' // ' : ''}${asset?.name || shot.asset} (${(asset?.roster?.type || asset?.type || '').split(' (')[0]}) // ${MODE_TEXT[shot.mode].toLowerCase()} // ` +
    `collected ${dtg(shot.t)}${hours ? ', ' + hours + ' h old' : ''}${location} // GSD ${shot.gsd.toFixed(2)} m (${TIER_TEXT[tierOf(shot.gsd)]}), ` +
    `elevation ${Math.round(shot.elevation)}°${isRadar(shot.mode) ? '' : ', cloud ' + Math.round(shot.cloud * 100) + '%'}`;
}

export function findingLine(shot) {
  const f = shot.finding;
  if (!f) return 'Not yet exploited.';
  const parts = (f.answers || []).map(a => `${a.prompt}: ${a.answer}`);
  if (f.note?.trim()) parts.push(f.note.trim());
  return parts.join('. ') || 'Nothing recorded.';
}

// The message as it would be filed, from the analyst's entries and the imagery the analyst exploited.
export function compose(world, game, draft, t) {
  const pir = pirAt(game.sim, draft.pir, t), sector = world.sectors[pir.sector];
  const {version, title, status} = dispatchContext(game, pir.id, t);
  const head = [world.meta.classification, precedence(pir, t, world), 'DTG: ' + dtg(t), 'FM: FORWARD GEOINT CELL, LUZON', 'TO: INDOPACOM JIOC // J2'];
  const ref = `REF: ${pir.id}. ${pir.question} (LTIOV ${dtg(pir.deadline)})`;
  // Only the estimate available at filing time belongs in a moving report.
  // A split requirement is filed against the fixed site, with each moving
  // image identified separately in its source line.
  const estimate = pir.aim?.(t);
  const location = estimate ? `ESTIMATED ${coords(estimate.lat, estimate.lon)} AT ${dtg(t)}` : coords(pir.lat, pir.lon);
  const place = `${sector.name.toUpperCase()} ${location}`;
  const comment = (draft.comment || '').trim() || '(not yet written)';
  if (draft.action === 'WITHHOLD') return [head[0], 'NO REPORT SENT', ref, `1. ${pir.id} is closed without an answer to the consumer.`,
    `2. ANALYST'S RECORD. ${comment}`].join('\n');
  if (draft.action === 'ESCALATE') return [...head, `SUBJ: REQUEST TO EXTEND LTIOV // ${pir.id} // ${place}`, ref,
    `1. REQUEST. Extend the latest time information is of value by ${world.meta.extension_hours} hours, to ${dtg(Math.min(world.duration, pir.deadline + world.meta.extension_hours * 3600))}.`, `2. JUSTIFICATION. ${comment}`,
    game.log.command === 1 ? '3. COLLECTION. The current deadline stands unless White Cell grants an extension.' :
      '3. COLLECTION. Collection against this requirement continues through the extension.'].join('\n');
  const cited = shotsAt(game, t, pir.id).filter(s => delivered(s, t) && draft.cites?.includes(s.id));
  const cert = CERTAINTY[draft.certainty], channel = world.comms.channels[draft.channel];
  const limits = [...(draft.limits || []).map(id => LIMITS[id]), (draft.limitsText || '').trim()].filter(Boolean);
  const lines = [...head, 'VIA: ' + (channel?.name || '(channel not chosen)'), `SUBJ: ${title} ${String(version).padStart(3, '0')} // ${pir.id} // ${place}`, ref];
  lines.push('1. SUMMARY. ' + (cert ? draft.certainty + '. ' : '(certainty not chosen) ') + (READINGS[draft.reading]?.summary || '(interpretation not chosen)') +
    (draft.action === 'QUALIFY' ? ' Reported with the limitations in paragraph 5.' : ''));
  lines.push('2. IMAGERY AND SOURCES.');
  lines.push(...(cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${sourceLine(world, s, t)}`) : ['   NONE CITED. This report rests on no source.']));
  lines.push('3. OBSERVATION (what the imagery shows).');
  lines.push(...(cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${findingLine(s)}`) : ['   Nothing observed.']));
  lines.push('4. ANALYST COMMENT (judgment, not observation). ' + (cert ? `Assessed with ${cert.icd}. ` : '') + comment);
  lines.push('5. LIMITATIONS AND GAPS. ' + (limits.length ? limits.join('. ') + '.' : 'None stated.'));
  lines.push('6. STATUS. ' + status);
  return lines.join('\n');
}

// What still stops a draft from being filed. An empty list means it can go.
export function draftProblems(world, game, draft, t) {
  const pir = pirAt(game.sim, draft.pir, t), out = [];
  if (!ACTIONS[draft.action]) return ['Choose what to do with this requirement.'];
  if (!(draft.comment || '').trim()) out.push('Write the analyst comment: your reasoning, in your own words.');
  if (draft.action === 'ESCALATE') { const c = canEscalate(world, game, pir.id, t); if (!c.ok) out.push(c.why); return out; }
  if (draft.action === 'WITHHOLD') return out;
  const held = shotsAt(game, t, pir.id).filter(s => draft.cites?.includes(s.id));
  if (!held.length) out.push('Cite the imagery this report rests on.');
  if (held.length !== (draft.cites?.length || 0)) out.push('Check the imagery held on this requirement.');
  if (held.some(s => !delivered(s, t))) out.push('A cited image has not been delivered yet.');
  if (held.some(s => !s.finding)) out.push('Exploit every cited image first: record what it shows.');
  if (!READINGS[draft.reading]) out.push('State what the imagery shows about the question.');
  if (!CERTAINTY[draft.certainty]) out.push('State your certainty: possible, probable or confirmed.');
  if (!world.comms.channels[draft.channel]) out.push('Choose a dissemination channel.');
  if (draft.action === 'QUALIFY' && !(draft.limits || []).length && !(draft.limitsText || '').trim()) out.push('A report with caveats must state them.');
  return out;
}

export function fileReport(world, game, draft, t) {
  const problems = draftProblems(world, game, draft, t);
  if (problems.length) return {ok: false, problems};
  const pir = pirAt(game.sim, draft.pir, t);
  if (draft.action === 'ESCALATE') {
    const text = compose(world, game, draft, t);
    const sent = game.escalate(pir.id, t);
    if (!sent.ok) return {ok: false, problems: [sent.why]};
    const report = game.fileReport({id: game.nextId('RPT'), pir: pir.id, t, action: 'ESCALATE', comment: draft.comment.trim(), text, delivery: {status: 'delivered', at: t}});
    return {ok: true, report, deadline: pirAt(game.sim, pir.id, t).deadline};
  }
  const {version, type, retryOf} = dispatchContext(game, pir.id, t);
  const report = {id: game.nextId('RPT'), pir: pir.id, t, action: draft.action, version, type, comment: draft.comment.trim(),
    deadline: pir.deadline};
  if (draft.action === 'WITHHOLD') {
    Object.assign(report, {delivery: {status: 'withheld', at: t}});
  } else {
    if (retryOf) report.retryOf = retryOf;
    const channel = channelsAt(world, game.sim, t).find(c => c.id === draft.channel);
    const at = t + channel.delay;
    Object.assign(report, {reading: draft.reading, certainty: draft.certainty, cites: [...draft.cites], limits: [...(draft.limits || [])],
      limitsText: (draft.limitsText || '').trim(), channel: draft.channel,
      delivery: channel.up ? {status: 'delivered', at, onTime: at <= pir.deadline} : {status: 'failed_channel_down', at: null, onTime: false, cause: channel.cause}});
  }
  report.text = compose(world, game, draft, t);
  return {ok: true, report: game.fileReport(report)};
}
