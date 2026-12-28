// The outbrief's assessment: nine components and 100 points, the turn trainer's framework. Sixty
// points are analytic tradecraft, scored against ICD 203 and ICD 206; forty are collection
// management, scored against joint collection-management doctrine (JP 2-0, JP 2-01, ATP 2-01).
// Every figure is a function of the recorded decisions and the hidden rating of each image.
// A report is judged against what the imagery it cites can support, never against ground truth
// the analyst could not have seen. The weights are a design choice, not part of any standard.
import {supportOf, levelRank, isRadar, isAircraft, findCollector} from './sensors.js';
import {gradeFinding} from './target-data.js';
import {applicableLimits} from './reporting.js';
import {aircraftAt, pirsAt, shotsAt, shotsAtFiling, citedShots, fixesAtFinding, reportsAt, delivered} from './game.js';
import {dtg} from './geo.js';
import {motionOf, locatedShots} from './tracks.js';

export const FRAMEWORK = [
  {key: 'accuracy', group: 'Analytic tradecraft', name: 'Accuracy of judgments', weight: 15, standard: 'ICD 203, standard 9',
    measures: 'The reading earns 70% and the worksheets on file at that time earn 30%. Withholding earns only the worksheet share here.'},
  {key: 'uncertainty', group: 'Analytic tradecraft', name: 'Expression of uncertainty', weight: 15, standard: 'ICD 203, standard 2',
    measures: 'Match confidence and action to the imagery. Withholding after reviewing weak or unusable imagery earns credit here.'},
  {key: 'sourcing', group: 'Analytic tradecraft', name: 'Sourcing', weight: 10, standard: 'ICD 206',
    measures: 'Every cited image bears on the question, and the best image held was cited.'},
  {key: 'distinction', group: 'Analytic tradecraft', name: 'Evidence distinguished from assumption', weight: 10, standard: 'ICD 203, standard 3',
    measures: 'State the limitations of the cited imagery and any outstanding orders for the requirement at filing.'},
  {key: 'timeliness', group: 'Analytic tradecraft', name: 'Timeliness and relevance', weight: 10, standard: 'ICD 203',
    measures: 'The latest report must reach the consumer by the effective deadline. A decision to withhold sends no answer.'},
  {key: 'satisfaction', group: 'Collection management', name: 'Requirements satisfied by collection', weight: 15, standard: 'JP 2-01',
    measures: 'Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline.'},
  {key: 'matching', group: 'Collection management', name: 'Asset matched to requirement', weight: 10, standard: 'ATP 2-01',
    measures: 'Identification or a valid radar fix earns full credit per exposure. Detection alone earns half. Preempted orders are excluded.'},
  {key: 'strategy', group: 'Collection management', name: 'Collection strategy', weight: 10, standard: 'JP 2-0',
    measures: 'Half for priority-one coverage by deadline, half for reports citing usable imagery from independent collectors by deadline.'},
  {key: 'preservation', group: 'Collection management', name: 'Preservation of collection capability', weight: 5, standard: 'JP 2-01',
    measures: 'After collection begins, each loss costs one aircraft and each disabled aircraft costs half.'},
];
const DEFENSIBLE = {STRONG: ['DISSEMINATE', 'QUALIFY'], MODERATE: ['QUALIFY'], WEAK: ['QUALIFY', 'WITHHOLD'], NONE: ['WITHHOLD']};
const CERT = ['POSSIBLE', 'PROBABLE', 'CONFIRMED'];
const weightOf = pir => pir.priority === 1 ? 2 : 1;
const partName = (pir, id) => pir.parts.fixed.id === id ? pir.parts.fixed.name : pir.parts.moving.name;

// What a set of images, taken together, can support for one requirement.
//
// A requirement in two parts is read from its parts together. `pir.parts.shows` names the parts that have
// something to show and the reading each supports by itself (hidden; watchfloor/tracks.py MIXED). The
// requirement's own reading is supported when every one of those parts has been identified: then the certainty
// is that of the weaker part, raised to confirmed, as for any requirement, by two kinds of sensor that both
// identify, and the evidence is strong if each part was imaged to the level the requirement asks, or confirmed.
// With one of two parts identified the evidence is part of the answer: it supports what that part shows by
// itself (`reading`), and the requirement is half satisfied whatever else (`satisfied`). Where that part settles
// its own reading (`sure`: ships seen alongside have not sailed) the evidence is as strong, for that reading, as
// the images of it are; where it does not (an empty pier says the ships have gone, not where) it is probable at
// most and never strong. An image that shows only a part with nothing to say by itself bears on the question
// and identifies nothing.
export function evidenceState(pir, shots) {
  if (pir.parts) return partsState(pir, shots);
  const rated = shots.map(shot => ({shot, support: supportOf(pir, shot)})).filter(x => x.support.level !== 'none');
  if (!rated.length) return {state: 'NONE', best: null, level: 'none', readings: [], certainty: null, rated};
  const best = rated.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a);
  const identified = rated.filter(x => levelRank(x.support.level) >= levelRank('identify') && !x.support.deceived);
  let certainty = best.support.certainty;
  // two independent sensors that both identify the activity corroborate each other
  if (certainty === 'PROBABLE' && new Set(identified.map(x => isRadar(x.shot.mode) ? 'radar' : x.shot.mode)).size >= 2) certainty = 'CONFIRMED';
  const state = !identified.length ? 'WEAK' : best.support.meets || certainty === 'CONFIRMED' ? 'STRONG' : 'MODERATE';
  return {state, best, level: best.support.level, readings: identified.length ? [pir.reading, 'CONSISTENT'] : ['CONSISTENT'], certainty, rated,
    deceived: rated.some(x => x.support.deceived)};
}

function partsState(pir, shots) {
  const rated = shots.map(shot => ({shot, support: supportOf(pir, shot)})).filter(x => x.support.level !== 'none');
  if (!rated.length) return {state: 'NONE', best: null, level: 'none', readings: [], certainty: null, rated, parts: {}, complete: false};
  const best = rated.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a);
  const needed = Object.keys(pir.parts.shows), kindOf = x => isRadar(x.shot.mode) ? 'radar' : x.shot.mode, parts = {};
  for (const id of [pir.parts.fixed.id, pir.parts.moving.id]) {
    const seen = rated.map(x => ({shot: x.shot, support: x.support.parts[id]})).filter(x => x.support.level !== 'none');
    const identified = seen.filter(x => levelRank(x.support.level) >= levelRank('identify') && !x.support.deceived);
    const top = seen.length ? seen.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a) : null;
    parts[id] = {seen, identified, best: top, level: top ? top.support.level : 'none', certainty: identified.length ? top.support.certainty : null,
      meets: seen.some(x => x.support.meets), needed: needed.includes(id), reading: pir.parts.shows[id]?.reading ?? null, sure: !!pir.parts.shows[id]?.sure};
  }
  const got = needed.filter(id => parts[id].identified.length), complete = got.length === needed.length, deceived = rated.some(x => x.support.deceived);
  if (!got.length) return {state: 'WEAK', best, level: best.support.level, readings: ['CONSISTENT'], certainty: 'POSSIBLE', rated, deceived, parts, complete: false};
  const weakest = got.map(id => parts[id].certainty).reduce((a, b) => CERT.indexOf(b) < CERT.indexOf(a) ? b : a);
  // the level the evidence reaches: of the parts it rests on, the one imaged least well
  const level = got.map(id => parts[id].level).reduce((a, b) => levelRank(b) < levelRank(a) ? b : a);
  let certainty = weakest;
  if (certainty === 'PROBABLE' && new Set(got.flatMap(id => parts[id].identified.map(kindOf))).size >= 2) certainty = 'CONFIRMED';
  const strong = got.every(id => parts[id].meets) || certainty === 'CONFIRMED';
  if (!complete) {
    const only = parts[got[0]], reading = only.reading, missing = needed.filter(id => !got.includes(id));
    if (only.sure) return {state: strong ? 'STRONG' : 'MODERATE', best, level, readings: [reading, 'CONSISTENT'], reading, certainty, rated, deceived, parts, complete: false, missing, satisfied: .5};
    return {state: 'MODERATE', best, level, readings: [reading, 'CONSISTENT'], reading, certainty: weakest === 'CONFIRMED' ? 'PROBABLE' : weakest, rated, deceived, parts, complete: false, missing, satisfied: .5};
  }
  return {state: strong ? 'STRONG' : 'MODERATE', best, level, readings: [pir.reading, 'CONSISTENT'], reading: pir.reading, certainty, rated, deceived, parts, complete: true};
}

// One exposure's worksheet against what that exposure could show.
export function gradeSheet(world, game, pir, shot) {
  const support = supportOf(pir, shot);
  return gradeFinding(pir, support, shot.finding, motionOf(world, fixesAtFinding(game, shot), pir, shot, support, shot.finding?.t ?? Infinity));
}

function worksheetCredit(world, game, pir, shots) {
  const sheets = shots.filter(s => s.finding);
  return sheets.length ? sheets.reduce((sum, s) => sum + gradeSheet(world, game, pir, s).rate, 0) / sheets.length : 0;
}

const noCredit = {accuracy: 0, uncertainty: 0, sourcing: 0, distinction: 0};

function reviewReport(world, game, pir, report) {
  const ordered = shotsAtFiling(game, report);
  const held = ordered.filter(s => delivered(s, report.t));
  const pending = ordered.filter(s => !s.bumped && s.availableAt > report.t).length;
  const all = evidenceState(pir, held), notes = [];
  if (report.action === 'WITHHOLD') {
    // A justified decision can show sound judgment, but it supplies neither an
    // interpretation nor a sourced, caveated answer to the consumer.
    const justified = held.length > 0 && DEFENSIBLE[all.state].includes('WITHHOLD');
    if (!held.length) notes.push('No imagery had arrived. Withholding avoided a guess but left no work to assess.');
    else if (!justified) notes.push('Imagery identified the activity. A report with caveats was possible.');
    else notes.push('The imagery could not establish an answer. Withholding earned credit for judgment.');
    return {report, ev: all, ...noCredit, accuracy: .3 * worksheetCredit(world, game, pir, held),
      uncertainty: justified ? 1 : 0, notes};
  }
  const cited = citedShots(game, report, ordered);
  const ev = evidenceState(pir, cited);
  const exploitation = worksheetCredit(world, game, pir, cited);
  if (ev.state === 'NONE') {
    notes.push('No cited image available at filing showed the activity. Only completed worksheets can earn interpretation credit.');
    return {report, ev, ...noCredit, accuracy: .3 * exploitation, notes};
  }
  // accuracy: the reading against what the cited imagery can show
  // (what the cited imagery supports: the requirement's reading, or for a requirement in two parts of which only
  // one was cited, what that part shows by itself)
  const right = ev.reading ?? pir.reading;
  const identified = levelRank(ev.level) >= levelRank('identify') && ev.readings.includes(right);
  let reading;
  if (identified) {
    reading = report.reading === right ? 1 : report.reading === 'CONSISTENT' ? .5 : 0;
    if (reading === .5) notes.push('The cited imagery supported a more specific reading.');
    if (!reading) notes.push('The reading conflicts with the cited imagery.');
    if (ev.missing) notes.push(`No cited source covers ${ev.missing.map(id => partName(pir, id)).join(' or ')}.`);
  } else {
    reading = report.reading === 'CONSISTENT' ? 1 : report.reading === pir.reading ? .25 : 0;
    if (reading === .25) notes.push('The reading was correct by chance. The imagery supports only detection.');
    if (!reading) notes.push('The cited imagery could only show activity consistent with the question.');
  }
  if (exploitation < 1) notes.push('Review the cited worksheets against the answer key for this requirement.');
  // uncertainty: the certainty word and the action against the strength of the evidence
  const ceiling = ev.certainty ? CERT.indexOf(ev.certainty) : -1, said = CERT.indexOf(report.certainty);
  const word = ceiling < 0 ? 0 : said === ceiling ? 1 : said < ceiling ? .6 : 0;
  if (said > ceiling) notes.push(`The report claimed ${report.certainty}. The imagery supports only ${ev.certainty}.`);
  if (ceiling >= 0 && said < ceiling) notes.push(`The evidence supported higher confidence (${ev.certainty}).`);
  const action = DEFENSIBLE[ev.state].includes(report.action) ? 1 : ev.state === 'STRONG' ? .5 : 0;
  if (!action) notes.push(`${report.action === 'DISSEMINATE' ? 'Reported without caveat' : 'Reported'} on ${ev.state.toLowerCase()} evidence.`);
  // sourcing: every cited image bears on the question, and the best held image is among them
  const useful = ev.rated.length / new Set(report.cites).size;
  const bestHeld = all.best && !cited.some(s => s.id === all.best.shot.id) && levelRank(all.level) > levelRank(ev.level);
  if (bestHeld) notes.push(`A sharper image was held and not cited (${all.best.shot.id}).`);
  if (useful < 1) notes.push('At least one source was unavailable or did not show the activity.');
  // distinction: the stated limitations against those that apply
  const apply = applicableLimits(pir, cited, report.t, pending), stated = new Set(report.limits || []);
  if (pending && !stated.has('pending')) notes.push('Additional imagery was on order when the report was filed.');
  if (!pending && stated.has('pending')) notes.push('No further imagery was on order at filing.');
  if (ev.deceived && !stated.has('ccd')) notes.push('The report omitted camouflage, concealment and deception.');
  const union = new Set([...apply, ...stated]), hits = [...apply].filter(x => stated.has(x)).length;
  const distinction = union.size ? hits / union.size : 1;
  if (distinction < 1) notes.push(`The report covered ${hits} of ${apply.size} applicable limitations and added ${stated.size - hits}.`);
  return {report, ev, accuracy: .7 * reading + .3 * exploitation, uncertainty: .5 * word + .5 * action, sourcing: useful * (bestHeld ? .7 : 1), distinction, notes};
}

// A channel accepts a message immediately, but the consumer receives it only at arrival.
// The effective deadline can change after dispatch, for example during a courier run.
export function deliveryAt(report, deadline, t) {
  if (!report) return t >= deadline ? {status: 'missing', delivery: 'No report'} : {status: 'open', delivery: 'Open'};
  if (report.action === 'WITHHOLD') return {status: 'withheld', delivery: 'Withheld'};
  const d = report.delivery;
  if (d.status !== 'delivered' || !Number.isFinite(d.at)) return {status: 'failed', delivery: 'Channel down'};
  if (d.at > t) return {status: 'transit', delivery: `In transit · due ${dtg(d.at)}`};
  if (d.at > deadline) return {status: 'late', delivery: 'Delivered late'};
  return {status: 'delivered', delivery: 'Delivered on time'};
}

function reviewVersion(world, game, pir, report, t) {
  const review = reviewReport(world, game, pir, report);
  const delivery = deliveryAt(report, pir.deadline, t);
  // Only evidence in this report can corroborate it. A second exposure from the
  // same collector, including a change of mode, is still one source.
  const sources = new Set(review.ev.rated.filter(x => !x.support.deceived).map(x => x.shot.asset));
  const corroborated = report.action !== 'WITHHOLD' && report.t <= pir.deadline && sources.size >= 2;
  return {...review, ...delivery, corroborated};
}

function matchingAt(world, game, sim, t) {
  const orders = shotsAt(game, t);
  const all = orders.filter(s => !s.bumped);
  const located = locatedShots(world, game.log.fixes, sim.pirs, t);
  const captures = {taken: all.length, preempted: orders.length - all.length, identified: 0, radarFixes: 0, overlap: 0, detectedOnly: 0};
  for (const shot of all) {
    const pir = sim.pirs.find(p => p.id === shot.pir);
    const level = pir ? supportOf(pir, shot).level : 'none';
    const identified = levelRank(level) >= levelRank('identify');
    const fixed = isRadar(shot.mode) && located.has(shot.id);
    if (identified) captures.identified++;
    if (fixed) captures.radarFixes++;
    if (identified && fixed) captures.overlap++;
    if (!fixed && level === 'detect') captures.detectedOnly++;
  }
  const {taken, preempted, identified, radarFixes, overlap, detectedOnly} = captures;
  const credit = identified + radarFixes - overlap + .5 * detectedOnly;
  const detail = [taken ? `${taken} exposure${taken === 1 ? '' : 's'} · ${identified} identified` : 'No exposures'];
  if (radarFixes) detail.push(`${radarFixes} radar fix${radarFixes === 1 ? '' : 'es'} (${overlap} also identified)`);
  if (detectedOnly) detail.push(`${detectedOnly} detection only`);
  if (preempted) detail.push(`${preempted} preempted`);
  return {captures, rate: taken ? credit / taken : 0, detail: detail.join(' · ')};
}

export function assess(world, game, t) {
  const sim = game.sim, issued = pirsAt(sim, t), rows = [];
  const delivery = {delivered: 0, late: 0, transit: 0, failed: 0, withheld: 0, missing: 0, open: 0};
  for (const pir of issued) {
    const closed = t >= pir.deadline;
    const shots = shotsAt(game, t, pir.id).filter(s => delivered(s, t));
    const inTime = shots.filter(s => s.availableAt <= pir.deadline);
    const reports = reportsAt(game, t, pir.id).filter(r => r.action !== 'ESCALATE');
    const latest = reports[0], state = evidenceState(pir, inTime);
    const versions = reports.map(r => reviewVersion(world, game, pir, r, t));
    const {status, delivery: label, corroborated = false} = versions[0] || deliveryAt(null, pir.deadline, t);
    delivery[status]++;
    const row = {pir, closed, shots, reports, latest, state, weight: weightOf(pir), counted: !!latest || closed,
      status, delivery: label, corroborated, timeliness: status === 'delivered' ? 1 : 0,
      satisfied: state.satisfied ?? (state.state === 'STRONG' ? 1 : state.state === 'MODERATE' ? .5 : 0)};
    if (latest) {
      row.review = versions[0]; row.versions = versions;
    } else if (closed) {
      row.review = {...noCredit, notes: ['No report was filed by the deadline.']};
    }
    rows.push(row);
  }
  const counted = rows.filter(r => r.counted), total = counted.reduce((s, r) => s + r.weight, 0) || 1;
  const mean = pick => counted.reduce((s, r) => s + r.weight * pick(r), 0) / total;
  const matching = matchingAt(world, game, sim, t);
  const p1 = counted.filter(r => r.pir.priority === 1);
  const coverage = p1.length ? p1.reduce((sum, r) => sum + r.satisfied, 0) / p1.length : 0;
  const answers = counted.filter(r => r.latest && r.status !== 'withheld');
  const corroborated = answers.filter(r => r.corroborated).length;
  const multi = answers.length ? corroborated / answers.length : 0;
  const aircraft = world.assets.filter(isAircraft).map(a => aircraftAt(sim, a.id, t));
  const lost = aircraft.filter(a => a.lost).length, damaged = aircraft.filter(a => !a.lost && (a.damaged || a.phase === 'repair')).length;
  const engaged = matching.captures.taken > 0 && aircraft.length > 0;
  const count = predicate => counted.filter(predicate).length;
  const full = key => `${count(r => r.review[key] === 1)} of ${counted.length} PIR${counted.length === 1 ? '' : 's'}`;
  const arrival = [`${delivery.delivered} delivered on time`];
  for (const [key, name] of [['late', 'late'], ['transit', 'in transit'], ['failed', 'failed'], ['withheld', 'withheld'], ['missing', 'missing']]) {
    if (delivery[key]) arrival.push(`${delivery[key]} ${name}`);
  }
  const values = {
    accuracy: [mean(r => r.review.accuracy), `${full('accuracy')} with fully supported readings and worksheets`,
      'Check each worksheet against the image before citing it. If the subject is unclear, report only what you can see.'],
    uncertainty: [mean(r => r.review.uncertainty), `${full('uncertainty')} with confidence and action matched to evidence`,
      'Use Possible for detection alone. Withhold if the imagery cannot support a judgment.'],
    sourcing: [mean(r => r.review.sourcing), `${full('sourcing')} with relevant citations including the best evidence`,
      'Cite the clearest image available at filing. Remove any image that shows none of the activity.'],
    distinction: [mean(r => r.review.distinction), `${full('distinction')} with all applicable limitations and no extras`,
      'Check the cited images for gaps and include any outstanding orders at filing.'],
    timeliness: [mean(r => r.timeliness), arrival.join(' · '),
      delivery.failed ? 'Check channel availability and resend failed reports before the deadline.' :
        'Compare channel delay with the deadline. Request an extension if delivery will be late.'],
    satisfaction: [mean(r => r.satisfied), `${count(r => r.satisfied === 1)} of ${counted.length} PIR${counted.length === 1 ? '' : 's'} fully covered · ${count(r => r.satisfied === .5)} partial`,
      'Check the resolution needed for each PIR and allow time for commercial imagery to arrive.'],
    matching: [matching.rate, matching.detail,
      'Check light, cloud and angle before capture. Mark valid radar fixes on moving contacts.'],
    strategy: [.5 * coverage + .5 * multi, `${Math.round(coverage * 100)}% priority-one coverage · ${corroborated} of ${answers.length} report${answers.length === 1 ? '' : 's'} corroborated`,
      coverage < 1 ? 'Secure usable imagery for priority-one PIRs first. Cite a second collector where possible.' :
        'Cite usable imagery from two different collectors in the report before the deadline.'],
    preservation: [engaged ? Math.max(0, 1 - (lost + .5 * damaged) / aircraft.length) : 0,
      `${aircraft.length} aircraft · ${lost} lost · ${damaged} disabled` + (engaged ? '' : ' · no collection'),
      'Check threat zones before tasking and withdraw at the warning if another sensor can cover the PIR.'],
  };
  const components = FRAMEWORK.map(c => {
    const [rate, detail, tip] = values[c.key];
    return {...c, rate, points: Math.round(rate * c.weight * 10) / 10, detail, tip};
  });
  const sum = group => Math.round(components.filter(c => !group || c.group === group).reduce((s, c) => s + c.points, 0) * 10) / 10;
  const score = Math.round(sum());
  return {score, band: score >= 85 ? 'Highly defensible' : score >= 70 ? 'Defensible' : score >= 50 ? 'Partly defensible' : 'Needs work',
    tradecraft: sum('Analytic tradecraft'), collection: sum('Collection management'), components, requirements: rows, delivery, captures: matching.captures,
    pending: issued.length - counted.length, aircraft: {lost, damaged, total: aircraft.length}};
}

// What was really there, and what a perfect image of it shows. Revealed in the outbrief.
export function groundTruth(pir) {
  return {reading: pir.reading, variant: pir.variant, truth: pir.truth, label: pir.truth_label || (pir.variant === 'true' ? 'As the requirement feared' : ''),
    finding: pir.finding, twist: pir.variant !== 'true'};
}
export {findCollector};
