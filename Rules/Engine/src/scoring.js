// The outbrief's assessment: nine components and 100 points, the turn trainer's framework. Sixty
// points are analytic tradecraft, scored against ICD 203 and ICD 206; forty are collection
// management, scored against joint collection-management doctrine (JP 2-0, JP 2-01, ATP 2-01).
// Every figure is a function of the recorded decisions and the hidden rating of each image.
// A report is judged against what the imagery it cites can support, never against ground truth
// the analyst could not have seen. The weights are a design choice, not part of any standard.
import {supportOf, levelRank, isRadar, isAircraft, findCollector} from './sensors.js';
import {gradeFinding} from './target-data.js';
import {applicableLimits} from './reporting.js';
import {aircraftAt, pirAt, pirsAt, shotsAt, reportsAt, delivered} from './game.js';
import {motionOf, locatedShots} from './tracks.js';

export const FRAMEWORK = [
  {key: 'accuracy', group: 'Analytic tradecraft', name: 'Accuracy of judgments', weight: 15, standard: 'ICD 203, standard 9',
    measures: 'Each report\'s reading against what its cited imagery supports, and each exploitation worksheet against what its image shows.'},
  {key: 'uncertainty', group: 'Analytic tradecraft', name: 'Expression of uncertainty', weight: 15, standard: 'ICD 203, standard 2',
    measures: 'Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery.'},
  {key: 'sourcing', group: 'Analytic tradecraft', name: 'Sourcing', weight: 10, standard: 'ICD 206',
    measures: 'Every cited image bears on the question, and the best image held was cited.'},
  {key: 'distinction', group: 'Analytic tradecraft', name: 'Evidence distinguished from assumption', weight: 10, standard: 'ICD 203, standard 3',
    measures: 'The limitations stated are the ones that apply to the cited imagery, no more and no fewer.'},
  {key: 'timeliness', group: 'Analytic tradecraft', name: 'Timeliness and relevance', weight: 10, standard: 'ICD 203',
    measures: 'A report delivered to the consumer before the latest time the information is of value.'},
  {key: 'satisfaction', group: 'Collection management', name: 'Requirements satisfied by collection', weight: 15, standard: 'JP 2-01',
    measures: 'Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline.'},
  {key: 'matching', group: 'Collection management', name: 'Asset matched to requirement', weight: 10, standard: 'ATP 2-01',
    measures: 'Share of exposures taken with a sensor, geometry and sky that could show the activity.'},
  {key: 'strategy', group: 'Collection management', name: 'Collection strategy', weight: 10, standard: 'JP 2-0',
    measures: 'Priority one requirements served first, and answers corroborated by a second source or sensor.'},
  {key: 'preservation', group: 'Collection management', name: 'Preservation of collection capability', weight: 5, standard: 'JP 2-01',
    measures: 'Aircraft still available at the end of the watch.'},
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
  return gradeFinding(pir, support, shot.finding, motionOf(world, game.log.fixes || [], pir, shot, support, shot.finding?.t ?? Infinity));
}

function reviewReport(world, game, pir, report, heldAtFiling) {
  const cited = game.log.shots.filter(s => (report.cites || []).includes(s.id));
  const ev = evidenceState(pir, cited), all = evidenceState(pir, heldAtFiling), notes = [];
  if (report.action === 'WITHHOLD') {
    const ok = all.state === 'NONE' || all.state === 'WEAK';
    if (!ok) notes.push('Avoidable silence: imagery that identified the activity was held and a report was withheld.');
    else notes.push(all.state === 'NONE' ? 'No usable imagery was held: withholding was the honest call.' : 'Only weak imagery was held: withholding was defensible.');
    return {report, ev: all, accuracy: ok ? 1 : all.state === 'MODERATE' ? .5 : 0, uncertainty: ok ? 1 : 0, sourcing: 1, distinction: 1, notes};
  }
  // accuracy: the reading against what the cited imagery can show
  // (what the cited imagery supports: the requirement's reading, or for a requirement in two parts of which only
  // one was cited, what that part shows by itself)
  const right = ev.reading ?? pir.reading;
  const identified = levelRank(ev.level) >= levelRank('identify') && ev.readings.includes(right);
  let reading;
  if (ev.state === 'NONE') { reading = 0; notes.push('The cited imagery shows nothing usable; the report rests on no evidence.'); }
  else if (identified) {
    reading = report.reading === right ? 1 : report.reading === 'CONSISTENT' ? .5 : 0;
    if (reading === .5) notes.push('Under-read: the cited imagery identified what was there.');
    if (!reading) notes.push('Misread: the cited imagery showed something else.');
    if (ev.missing) notes.push(`The cited imagery shows one part of what was asked: nothing cited shows ${ev.missing.map(id => partName(pir, id)).join(' or ')}.`);
  } else {
    reading = report.reading === 'CONSISTENT' ? 1 : report.reading === pir.reading ? .25 : 0;
    if (reading === .25) notes.push('Right, but the cited imagery could not show it: a guess the evidence did not support.');
    if (!reading) notes.push('The cited imagery could only show activity consistent with the question.');
  }
  // a worksheet on a subject under way also answers course and speed, from the image or from the fixes held when it was recorded
  const sheets = cited.filter(s => s.finding).map(s => gradeSheet(world, game, pir, s).rate);
  const exploitation = sheets.length ? sheets.reduce((a, b) => a + b, 0) / sheets.length : 0;
  // uncertainty: the certainty word and the action against the strength of the evidence
  const ceiling = ev.certainty ? CERT.indexOf(ev.certainty) : -1, said = CERT.indexOf(report.certainty);
  const word = ceiling < 0 ? 0 : said === ceiling ? 1 : said < ceiling ? .6 : 0;
  if (said > ceiling) notes.push(`Overstated: reported ${report.certainty} on imagery that supports ${ev.certainty || 'nothing'}.`);
  if (ceiling >= 0 && said < ceiling) notes.push(`Understated: the imagery supported ${ev.certainty}.`);
  const action = DEFENSIBLE[ev.state].includes(report.action) ? 1 : ev.state === 'STRONG' ? .5 : 0;
  if (!action) notes.push(`${report.action === 'DISSEMINATE' ? 'Reported without caveat' : 'Reported'} on ${ev.state.toLowerCase()} evidence.`);
  // sourcing: every cited image bears on the question, and the best held image is among them
  const useful = cited.length ? ev.rated.length / cited.length : 0;
  const bestHeld = all.best && !cited.includes(all.best.shot) && levelRank(all.level) > levelRank(ev.level);
  if (bestHeld) notes.push(`A sharper image was held and not cited (${all.best.shot.id}).`);
  if (useful < 1 && cited.length) notes.push('An image was cited that shows nothing of the activity.');
  // distinction: the stated limitations against those that apply
  const apply = applicableLimits(pir, cited, report.t), stated = new Set(report.limits || []);
  if (ev.deceived && !stated.has('ccd')) notes.push('Camouflage, concealment and deception was over the target and was not called out.');
  const union = new Set([...apply, ...stated]), hits = [...apply].filter(x => stated.has(x)).length;
  const distinction = union.size ? hits / union.size : 1;
  return {report, ev, accuracy: .7 * reading + .3 * exploitation, uncertainty: .5 * word + .5 * action, sourcing: useful * (bestHeld ? .7 : 1), distinction, notes};
}

export function assess(world, game, t) {
  const sim = game.sim, issued = pirsAt(sim, t), rows = [];
  for (const pir of issued) {
    const closed = t >= pir.deadline;
    const shots = shotsAt(game, t, pir.id).filter(s => delivered(s, t));
    const inTime = shots.filter(s => s.availableAt <= pir.deadline);
    const reports = reportsAt(game, t, pir.id).filter(r => r.action !== 'ESCALATE');
    const latest = reports[0], state = evidenceState(pir, inTime);
    const row = {pir, closed, shots, reports, latest, state, weight: weightOf(pir), counted: !!latest || closed,
      satisfied: state.satisfied ?? (state.state === 'STRONG' ? 1 : state.state === 'MODERATE' ? .5 : 0)};
    if (latest) {
      const versions = reports.map(r => reviewReport(world, game, pir, r, shotsAt(game, r.t, pir.id).filter(s => delivered(s, r.t))));
      row.review = versions[0]; row.versions = versions;
      const onTime = latest.action === 'WITHHOLD' ? latest.t <= pir.deadline : latest.delivery.status === 'delivered' && latest.delivery.at <= pir.deadline;
      row.timeliness = onTime ? 1 : 0;
      row.delivery = latest.action === 'WITHHOLD' ? 'Withheld' : latest.delivery.status !== 'delivered' ? 'Not delivered: channel down'
        : latest.delivery.at > pir.deadline ? 'Delivered after the LTIOV' : 'Delivered on time';
    } else if (closed) {
      row.review = {accuracy: 0, uncertainty: 0, sourcing: 0, distinction: 0, notes: ['No report was filed before the latest time of value.']};
      row.timeliness = 0; row.delivery = 'No report';
    }
    rows.push(row);
  }
  const counted = rows.filter(r => r.counted), total = counted.reduce((s, r) => s + r.weight, 0) || 1;
  const mean = pick => counted.reduce((s, r) => s + r.weight * pick(r), 0) / total;
  const all = shotsAt(game, t);
  const rated = all.map(s => { const pir = sim.pirs.find(p => p.id === s.pir); return pir ? supportOf(pir, s) : {level: 'none'}; });
  // A radar exposure on which a subject under way was truly fixed did the work it was sent for, whatever it
  // could identify: finding the group is what a wide-area radar is matched to.
  const located = locatedShots(world, game.log.fixes, sim.pirs, t), found = all.map(s => isRadar(s.mode) && located.has(s.id));
  const matched = (r, i) => levelRank(r.level) >= levelRank('identify') || found[i];
  const matching = all.length ? rated.reduce((s, r, i) => s + (matched(r, i) ? 1 : r.level === 'detect' ? .5 : 0), 0) / all.length : 0;
  const share = p => { const set = counted.filter(r => r.pir.priority === p); return set.length ? set.reduce((s, r) => s + r.satisfied, 0) / set.length : null; };
  const p1 = share(1), p2 = share(2), inversion = p1 != null && p2 != null && p2 > p1 + .01;
  const corroborated = counted.filter(r => r.latest && r.latest.action !== 'WITHHOLD');
  const multi = corroborated.length ? corroborated.filter(r => new Set(r.shots.map(s => s.asset)).size >= 2).length / corroborated.length : 0;
  const aircraft = world.assets.filter(isAircraft).map(a => aircraftAt(sim, a.id, t));
  const lost = aircraft.filter(a => a.lost).length, damaged = aircraft.filter(a => !a.lost && (a.damaged || a.phase === 'repair')).length;
  const values = {
    accuracy: [mean(r => r.review.accuracy), `${counted.filter(r => r.review.accuracy >= .85).length} of ${counted.length} requirements read as the imagery supported`],
    uncertainty: [mean(r => r.review.uncertainty), 'Certainty and action against the strength of the cited imagery'],
    sourcing: [mean(r => r.review.sourcing), 'Cited imagery that bears on the question'],
    distinction: [mean(r => r.review.distinction), 'Limitations stated against limitations that applied'],
    timeliness: [mean(r => r.timeliness), `${counted.filter(r => r.timeliness).length} of ${counted.length} answered before the LTIOV`],
    satisfaction: [mean(r => r.satisfied), `${counted.filter(r => r.satisfied === 1).length} of ${counted.length} requirements held imagery sharp enough to answer`],
    matching: [matching, all.length ? `${rated.filter(r => levelRank(r.level) >= levelRank('identify')).length} of ${all.length} exposures identified the activity` +
      (found.some(Boolean) ? `; ${found.filter((f, i) => f && levelRank(rated[i].level) < levelRank('identify')).length} radar exposures fixed a subject under way` : '') : 'No imagery taken'],
    strategy: [counted.length ? .5 * (inversion ? 0 : 1) + .5 * multi : 0, (inversion ? 'A priority two requirement was served better than priority one. ' : 'Priority one served first. ') +
      `${Math.round(multi * 100)}% of answers had a second source`],
    preservation: [all.length || lost || damaged ? Math.max(0, 1 - (lost + .5 * damaged) / aircraft.length) : 0, `${lost} lost, ${damaged} mission-killed of ${aircraft.length} aircraft`],
  };
  const components = FRAMEWORK.map(c => ({...c, rate: values[c.key][0], points: Math.round(values[c.key][0] * c.weight * 10) / 10, detail: values[c.key][1]}));
  const sum = group => Math.round(components.filter(c => !group || c.group === group).reduce((s, c) => s + c.points, 0) * 10) / 10;
  const score = Math.round(sum());
  return {score, band: score >= 85 ? 'Highly defensible' : score >= 70 ? 'Defensible' : score >= 50 ? 'Partly defensible' : 'Needs work',
    tradecraft: sum('Analytic tradecraft'), collection: sum('Collection management'), components, requirements: rows,
    pending: issued.length - counted.length, aircraft: {lost, damaged, total: aircraft.length}};
}

// What was really there, and what a perfect image of it shows. Revealed in the outbrief.
export function groundTruth(pir) {
  return {reading: pir.reading, variant: pir.variant, truth: pir.truth, label: pir.truth_label || (pir.variant === 'true' ? 'As the requirement feared' : ''),
    finding: pir.finding, twist: pir.variant !== 'true'};
}
export {findCollector};
