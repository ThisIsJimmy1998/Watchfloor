// Red moves. A requirement whose subject is under way carries a hidden true track, and the analyst is given
// last reports of it from another source. From those and from the fixes the analyst marks on the analyst's own
// exposures comes the estimate: dead reckoning, with the radius it could be out by. Everything the analyst
// does to a moving requirement (tasking, accesses, the sensor's cue, the weather and risk shown, the map) is
// addressed to the estimate; whether the subject is in the picture depends on where it truly is.
//
// The tracks and reports are compiled in Python (watchfloor/tracks.py, the source of truth) and read here.
// The estimate's arithmetic is repeated here because the watch is adjudicated in the browser; a stored
// reference computed by tracks.py holds the two together (frontend/tests/tracks.test.js).
//
// One switch: `world.meta.moving_targets`, set from tracks.LIVE. With it off nothing here is used and every
// requirement is collected at its named site.
import {km, bearing, destination} from './geo.js';
import {positionAt as interpolate} from './timeline.js';

export const KNOT_KMH = 1.852;
export const REPORT_SPAN = 10800;       // a report's course and speed are those its source saw made good over three hours
export const FIX_KM = 1;                 // a fix marked on an exposure is good to a kilometre
export const MIN_BASELINE = 1200;        // two fixes give a course and speed only if their exposures are twenty minutes apart
export const MAX_BASELINE = 10800;       // and no more than three hours: the two most recent such fixes are used
export const CMG_STALE = 21600;          // a course made good is used for six hours after its later fix
export const CMG_ACCURACY = {deg: 15, kn: 2};
export const FIX_TRUE_KM = 3;            // a fix this near the truth is on the subject; beyond it, a mark on empty sea
export const FIX_NEAR = 10800;           // a worksheet may answer from two fixes whose later one is within three hours of its exposure
export const COMPASS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
export const NO_COURSE = 'None: stopped or drifting';
export const SPEEDS = [['Stopped or drifting', 0, 2], ['Under 8 kt', 2, 8], ['8 to 15 kt', 8, 15], ['15 to 25 kt', 15, 25], ['Over 25 kt', 25, 1e9]];
export const STOPPED_KN = 2;
export const COURSE_TOLERANCE = 10;      // degrees past a compass sector's edge that still earn the sector
export const SPEED_TOLERANCE = 1;        // knots past a band's edge

const RAD = Math.PI / 180;

export const tracksLive = world => !!world?.meta?.moving_targets;
// A requirement the analyst has to locate and track: its subject is under way and the switch is on. (The moving
// part of a requirement in two parts is one even where nothing is there: `absent`. It has an estimate and no track.)
export const isMoving = (world, pir) => tracksLive(world) && !!pir?.moving && (!!pir.track || !!pir.absent) && !!pir.reports?.length;

// ---------------------------------------------------------------- requirements in two parts
// Some requirements are about a place and about something that may have left it (watchfloor/tracks.py MIXED).
// The exercise carries such a requirement as its fixed site with `parts` beside it: the words for each part, the
// moving part's own reports and (hidden) track, and (hidden) which parts have something to show. Here the moving
// part becomes a target of its own, named after its requirement (PIR-3 and PIR-3b): a moving requirement in
// everything that points a sensor or an aircraft, and one requirement with the other in everything that is
// asked, answered and scored. `of` names its requirement; `absent` says nothing is there; `leaves` is when a
// sortie puts to sea. Its LTIOV is its requirement's, whatever becomes of that.
const partTargets = new WeakMap();
export const inParts = (world, pir) => tracksLive(world) && !!pir?.parts;
export function movingPart(world, pir) {
  if (!inParts(world, pir) || pir.of) return null;
  let target = partTargets.get(pir);
  if (!target) {
    const m = pir.parts.moving;
    target = {...pir, id: m.target, of: pir.id, part: m.id, title: m.title, extent_m: m.extent_m, moving: true, motion: m.motion, reports: m.reports, track: m.track, axis: m.axis,
      leaves: m.leaves ?? null, absent: !m.track, deceivable: false, sorties: [], inject_text: ''};
    for (const k of ['deadline', 'escalated']) Object.defineProperty(target, k, {get: () => pir[k], enumerable: true});
    partTargets.set(pir, target);
  }
  return target;
}
// The targets of the exercise: every requirement and, after each requirement in two parts, its moving part.
export const withParts = (world, pirs) => pirs.flatMap(p => { const m = movingPart(world, p); return m ? [p, m] : [p]; });
// The id of the requirement a target belongs to: its own, or for a moving part its requirement's.
export const requirementId = pir => pir?.of || pir?.id;
// Whether a target's subject is out in the world at time t. The subject of a moving part that does not exist never
// is, and a sortie lies in harbour, part of the harbour's scene, until it leaves.
export const afloat = (world, pir, t) => !isMoving(world, pir) || !!pir.track && (pir.leaves == null || t == null || t >= pir.leaves);

// A date-time group that also reads before the watch opens: a first report describes an earlier time (D0 2140Z).
export function dtgOf(t) {
  const s = Math.floor(t), r = ((s % 86400) + 86400) % 86400;
  return 'D' + (1 + Math.floor(s / 86400)) + ' ' + String(Math.floor(r / 3600)).padStart(2, '0') + String(Math.floor(r / 60) % 60).padStart(2, '0') + 'Z';
}

// ---------------------------------------------------------------- the truth (hidden until the outbrief)
// A Red order splits one leg. Even on the original great circle, re-interpolating
// a shorter leg can shift its bearing or round a past position differently.
// Preserve the exact earlier samples, including for a fix on an old photograph.
// The history belongs only to the revised array and is rebuilt on replay.
const diversions = new WeakMap();
export const rejoinsAt = track => diversions.get(track)?.until ?? -Infinity;
export function divertTrack(previous, start, turn, end) {
  const track = [...previous.filter(p => p.t < start.t), start, turn, ...previous.filter(p => p.t >= end.t)];
  diversions.set(track, {previous, from: start.t, until: end.t});
  return track;
}
function trackAt(track, t) {
  let change;
  while ((change = diversions.get(track)) && t < change.from) track = change.previous;
  return track;
}
const positionAt = (track, t) => interpolate(trackAt(track, t), t);

// Position, course and speed on a track at time t; course and speed are those of the leg under way.
export function trackState(track, t) {
  track = trackAt(track, t);
  let i = 0;
  for (let k = 0; k < track.length - 1; k++) if (track[k].t <= t) i = k;
  const a = track[i], b = track[i + 1], d = km(a, b), at = interpolate(track, t);
  return {lat: at.lat, lon: at.lon, course: d > 1e-6 ? bearing(a, b) : 0, kn: d / ((b.t - a.t) / 3600) / KNOT_KMH};
}
// The heading a hull shows at time t. On a leg it is the leg's course; through a change of course the ships
// put their helms over together and come round at a degree and a half a second, so a picture taken in the
// turn shows them part way round. (The worksheet's course is the leg's: truth for grading does not use this.)
export function headingAt(track, t) {
  // The longest turn can begin 60 seconds before a waypoint.
  track = trackAt(track, t + 60);
  let i = 0;
  for (let k = 0; k < track.length - 1; k++) if (track[k].t <= t) i = k;
  const leg = k => { const a = track[k], b = track[k + 1]; return km(a, b) > 1e-6 ? bearing(a, b) : null; };
  const here = leg(i);
  if (here == null) return 0;
  for (const [from, to, at] of [[i - 1, i, track[i].t], [i, i + 1, track[i + 1].t]]) {
    if (from < 0 || to > track.length - 2) continue;
    const a = leg(from), b = leg(to);
    if (a == null || b == null) continue;
    const swing = ((b - a + 540) % 360) - 180, seconds = Math.max(20, Math.abs(swing) / 1.5), f = (t - at + seconds / 2) / seconds;
    if (f > 0 && f < 1) return (a + swing * f * f * (3 - 2 * f) + 360) % 360;
  }
  return here;
}
// Where a requirement's subject truly is. For a fixed site, or with the switch off, that is the site.
// (A moving part with nothing in it has no place: it is given its site, and `afloat` says it is not there.)
export function truthAt(world, pir, t) {
  return isMoving(world, pir) && pir.track ? trackState(pir.track, t) : {lat: pir.lat, lon: pir.lon, course: 0, kn: 0};
}

// ---------------------------------------------------------------- neutral shipping
// The merchant ships and fishing boats within `radiusKm` of a place at time t, each where it is with its course
// and speed. A vessel is in the world between the first and last points of its route. They are in every sensor's
// picture and nothing marks them.
export function trafficNear(world, t, place, radiusKm) {
  const out = [];
  if (!tracksLive(world)) return out;
  for (const v of world.traffic || []) {
    const route = v.route;
    if (t < route[0].t || t > route.at(-1).t) continue;
    const s = trackState(route, t);
    if (km(place, s) > radiusKm) continue;
    out.push({id: v.id, kind: v.kind, L: v.L, tint: v.tint, size: v.size, lat: s.lat, lon: s.lon, course: s.course, kn: s.kn});
  }
  return out;
}

// ---------------------------------------------------------------- the analyst's estimate
export function deadReckon(datum, course, kn, t) {
  return destination(datum, course, kn * KNOT_KMH * Math.max(0, t - datum.at) / 3600);
}
// The fixes that stand at a moment: for each exposure the latest mark made by then, unless it was withdrawn;
// in order of the exposures' times.
export function fixesAt(fixes, asOf) {
  const latest = new Map();
  for (const f of [...fixes].sort((a, b) => a.t - b.t)) if (f.t <= asOf) latest.set(f.shot, f);
  return [...latest.values()].filter(f => !f.clear).sort((a, b) => a.at - b.at || a.t - b.t);
}
// The two fixes that give a course and speed: the newest, and the latest before it that is at least
// MIN_BASELINE and at most MAX_BASELINE older.
export function fixPair(fixes) {
  if (fixes.length < 2) return null;
  const last = fixes.at(-1);
  for (const f of fixes.slice(0, -1).reverse()) if (last.at - f.at >= MIN_BASELINE && last.at - f.at <= MAX_BASELINE) return [f, last];
  return null;
}
export function madeGood(a, b) {
  const d = km(a, b);
  return {course: d > 1e-6 ? bearing(a, b) : 0, kn: d / ((b.at - a.at) / 3600) / KNOT_KMH};
}
// The crews' contact reports that stand at a moment: those sent by then and not since voided (the crew released
// the contact as the wrong one, or the analyst overruled it); in order of the times they describe.
export function contactsAt(contacts, asOf) {
  const known = [];
  for (const contact of contacts) {
    if (contact.t > asOf || (contact.void != null && contact.void <= asOf)) continue;
    if (contact.void == null) known.push(contact);
    else {
      const {void: laterRejection, ...then} = contact;
      known.push(then);
    }
  }
  return known.sort((a, b) => a.at - b.at || a.t - b.t);
}
// Where the analyst's information puts the subject at time t, knowing what was known at `asOf`: dead
// reckoning from the newest of the last report received, the last fix made and the last contact report of an
// aircraft's crew (a fix before a contact report of the same time), on the course and speed last reported or,
// once two of the fixes and contact reports stand twenty minutes to three hours apart, the course and speed
// made good between them. `radiusKm` is how far out it could be: the datum's own error, growing with the time
// since it at the rate the error in course and speed allows. `farthestKm` is the circle about the datum that
// the class's top speed cannot have left. `contactKm` is what a crew's contact report is good to (meta.crew).
export function estimate(reports, fixes, motion, t, asOf = t, contacts = [], contactKm = FIX_KM) {
  const known = reports.filter(r => r.received <= asOf), report = known.at(-1) || reports[0];
  const held = [...fixesAt(fixes, asOf).map(f => ({...f, kind: 'fix'})), ...contactsAt(contacts, asOf).map(c => ({...c, kind: 'contact'}))]
    .sort((a, b) => a.at - b.at || (a.kind === 'contact' ? 0 : 1) - (b.kind === 'contact' ? 0 : 1) || a.t - b.t);
  const newest = held.at(-1);
  const datum = newest && newest.at >= report.t ? {kind: newest.kind, id: newest.id, at: newest.at, lat: newest.lat, lon: newest.lon, ...(newest.kind === 'contact' ? {asset: newest.asset} : {})}
    : {kind: 'report', id: report.id, at: report.t, lat: report.lat, lon: report.lon};
  const pair = fixPair(held), own = pair && datum.at - pair[1].at <= CMG_STALE;
  const way = own ? madeGood(...pair) : {course: report.course, kn: report.kn}, acc = own ? CMG_ACCURACY : motion.accuracy;
  const hours = Math.max(0, t - datum.at) / 3600, start = datum.kind === 'report' ? motion.accuracy.km : datum.kind === 'contact' ? contactKm : FIX_KM;
  const growth = Math.hypot(way.kn * Math.sin(acc.deg * RAD), acc.kn) * KNOT_KMH, farthest = start + motion.top_kn * KNOT_KMH * hours;
  const at = deadReckon(datum, way.course, way.kn, t);
  return {lat: at.lat, lon: at.lon, course: way.course, kn: way.kn, by: !own ? 'report' : pair.some(p => p.kind === 'fix') ? 'fixes' : 'contacts', datum, report,
    radiusKm: Math.min(start + growth * hours, farthest), farthestKm: farthest, age: Math.max(0, t - datum.at)};
}
// The estimate of one requirement through the watch, as the rules use it: at each moment, what was known at
// that moment. A fix marked later never moves where the sensor was pointed earlier. `contacts` is the list of
// the crews' contact reports on this requirement, which the watch adds to as it is worked out: `forget` is
// called when it does, so that nothing reckoned before the report is kept.
export function aimer(pir, fixes, contacts = [], contactKm = FIX_KM) {
  const mine = fixes.filter(f => f.pir === pir.id), memo = new Map();
  const aim = (t, asOf = t) => {
    const key = t === asOf ? t : t + '|' + asOf;
    let e = memo.get(key);
    if (!e) { if (memo.size > 6000) memo.clear(); memo.set(key, e = estimate(pir.reports, mine, pir.motion, t, asOf, contacts, contactKm)); }
    return e;
  };
  aim.forget = () => memo.clear();
  return aim;
}
// The point the analyst's actions against a target are addressed to at time t: the estimate of a moving
// requirement (simulate attaches `aim` to it), and otherwise the place itself.
export const aimPoint = (target, t) => target.aim ? target.aim(t) : target;

// The exposures on which the analyst fixed a subject under way, and fixed it truly: the mark that stands on the
// exposure is on the subject. A wide-area radar picture that found the group is such an exposure though it
// identified nothing, and the score counts it as a sensor well matched to its task (scoring.js).
export function locatedShots(world, fixes, pirs, asOf = Infinity) {
  const out = new Set();
  for (const f of fixesAt(fixes || [], asOf)) {
    const pir = pirs.find(p => p.id === f.pir);
    if (pir && isMoving(world, pir) && afloat(world, pir, f.at) && km(f, positionAt(pir.track, f.at)) <= FIX_TRUE_KM) out.add(f.shot);
  }
  return out;
}

// ---------------------------------------------------------------- the worksheet's course and speed
// The compass points that earn the course line for a true course: the sector it lies in and, within the
// tolerance of a sector's edge, its neighbour. A hull with no way on has no course.
export function courseAnswers(course, kn) {
  if (kn < STOPPED_KN) return [NO_COURSE];
  const out = [];
  COMPASS.forEach((name, i) => { const off = Math.abs(((course - i * 45 + 180) % 360 + 360) % 360 - 180); if (off <= 22.5 + COURSE_TOLERANCE) out.push([off, name]); });
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
export function speedAnswers(kn) {
  const out = [];
  for (const [name, lo, hi] of SPEEDS) {
    // the edge between drifting and making way is drawn finer than the rest
    const below = lo === STOPPED_KN ? .5 : SPEED_TOLERANCE, above = hi === STOPPED_KN ? .5 : SPEED_TOLERANCE;
    if (kn >= lo - below && kn < hi + above) out.push([kn >= lo && kn < hi ? 0 : 1, name]);
  }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const RANK = {none: 0, detect: 1, identify: 2, classify: 3, target: 4};
// What one exposure of a moving requirement, with the fixes the analyst held when the worksheet was recorded,
// can honestly say of the subject's course and speed. Null for a fixed site or with the switch off.
//   from the picture   an image that identifies shows the hulls' heading and their wake, whose transverse waves
//                      lie 2 pi V^2 / g apart, so the speed: optical, infrared or radar (the pictures draw the
//                      wake to that rule for all three, and a radar that identifies is fine enough to show it).
//   from two fixes     any two of the analyst's fixes that are on the subject, their exposures twenty minutes
//                      to three hours apart and this exposure no more than three hours outside them: the
//                      course and speed made good between them.
// `accept` lists the answers that earn each line; an empty list means the line is not determinable.
export function motionKey(world, fixes, pir, shot, support, asOf = Infinity) {
  if (!isMoving(world, pir) || !shot) return null;
  // (nothing is there, or it has not yet put to sea: neither line can be answered from anything)
  if (!afloat(world, pir, shot.t)) return {course: null, kn: null, made: [], image: {course: false, speed: false}, accept: {course: [], speed: []}};
  const now = trackState(pir.track, shot.t);
  const image = !!support && !support.deceived && RANK[support.level] >= RANK.identify;
  const sound = fixesAt(fixes.filter(f => f.pir === pir.id), asOf).filter(f => km(f, positionAt(pir.track, f.at)) <= FIX_TRUE_KM), made = [];
  for (let i = 0; i < sound.length; i++) for (let j = i + 1; j < sound.length; j++) {
    const a = sound[i], b = sound[j], gap = b.at - a.at;
    if (gap < MIN_BASELINE || gap > MAX_BASELINE || shot.t < a.at - FIX_NEAR || shot.t > b.at + FIX_NEAR) continue;
    // nearest to the exposure first: that pair's answer is the one a perfect reader gives
    made.push({...madeGood({...positionAt(pir.track, a.at), at: a.at}, {...positionAt(pir.track, b.at), at: b.at}), fixes: [a.id, b.id],
      off: Math.max(0, a.at - shot.t, shot.t - b.at) + gap / 1e6});
  }
  made.sort((x, y) => x.off - y.off);
  const all = lists => [...new Set(lists.flat())];
  return {course: now.course, kn: now.kn, made, image: {course: image, speed: image},
    accept: {course: all([image ? courseAnswers(now.course, now.kn) : [], ...made.map(m => courseAnswers(m.course, m.kn))]),
      speed: all([image ? speedAnswers(now.kn) : [], ...made.map(m => speedAnswers(m.kn))])}};
}

// The same for any exposure of any requirement: of its own subject if that is under way; of the moving part of a
// requirement in two parts, through the support the exposure gives that part; null for a fixed site.
export function motionOf(world, fixes, pir, shot, support, asOf = Infinity) {
  if (!inParts(world, pir)) return motionKey(world, fixes, pir, shot, support, asOf);
  const target = pir.of ? pir : movingPart(world, pir);
  return motionKey(world, fixes, target, shot, support?.parts ? support.parts[target.part] : support, asOf);
}

// ---------------------------------------------------------------- the search
// How far from its cue each kind of sensor can be made to look for a subject that is not where it was
// expected: the widest field it shows and how far the operator may steer it, in kilometres. The optical
// satellites' and the turrets' figures are the console's own (sensor-aim.js). The radars are wide-area
// sensors and are given a search field to match: a radar satellite's wide swath, the Triton's maritime
// surveillance radar, the Global Hawk's and the RQ-180's imaging radars.
export const SEARCH = {
  satellite: {field: 40, steer: 30},
  radarSatellite: {field: 100, steer: 50},
  turret: {field: 12, steer: 12},
  maritimeRadar: {field: 200, steer: 150},      // AN/ZPY-3, stand-off
  standoffRadar: {field: 100, steer: 100},      // MP-RTIP, stand-off
  radar: {field: 60, steer: 60},                // an imaging radar on a close orbit
  // AN/APY-8 Lynx: a strip laid where the operator asks. Its search band is the strip map's at full performance
  // (Sandia, DTIC ADA529750, table 1: 7 to 30 km slant range, 5 to 60 degrees depression; GA-ASI's 2023 data sheet
  // gives the same -5 to -60 degree field of regard): from a Reaper's 7.6 km it reaches from 4.4 km out (60 degrees)
  // to 29 km (30 km slant), a band 25 km wide on either side. The field is one side's band and the steering the
  // same, so the crew's sweep (twice the steering) is the band on both sides, and lower down `band` narrows it.
  tacticalRadar: {field: 25, steer: 25, band: {slantKm: 30, steepest: 60, shallowest: 5}},
};
// Which of those a collector's sensor is: on the profile it is flying (given by name or as the profile itself),
// through the sensor in use (`mode`), or with none named the one the profile opens on. The exercise names the
// row for each sensor an aircraft carries; one compiled before it did is read by the profile, as it was.
export function searchKind(asset, profile, mode = null) {
  if (asset.kind === 'satellite') return asset.sensor === 'EO' ? 'satellite' : 'radarSatellite';
  const p = typeof profile === 'string' ? asset.profiles?.[profile] : profile, m = mode || p?.mode;
  if (m === 'EO' || m === 'IR') return 'turret';
  const named = asset.sensors?.find(x => x.mode === m)?.search;
  if (named && SEARCH[named]) return named;
  if (m === 'ISAR') return 'maritimeRadar';
  if (m === 'SAR') return p?.orbit_km ? 'radar' : 'standoffRadar';
  return 'turret';
}
// The radius about the cue inside which a competent operator finds a subject on one look: the steering
// limit and a quarter of the widest field beyond it (the frame is as tall as it is wide only at its centre).
export function searchReachKm(asset, profileName, mode = null) {
  const s = SEARCH[searchKind(asset, profileName, mode)];
  return s.steer + s.field / 4;
}

// ---------------------------------------------------------------- the outbrief
// A moving requirement's truth beside what the analyst held, for the outbrief: the track hour by hour, each
// report against where the subject was and what it was doing, each fix against where the subject was, and
// what each exposure would have shown of course and speed.
export function trackReview(world, fixes, shots, pir, t = world.duration) {
  if (!isMoving(world, pir) || !pir.track) return null;
  const from = Math.min(pir.reports[0].t, pir.issued), points = [];
  for (let at = Math.ceil(from / 1800) * 1800; at <= t; at += 1800) points.push({t: at, ...trackState(pir.track, at)});
  const legs = pir.track.slice(0, -1).filter((p, i) => pir.track[i + 1].t > from && p.t < t).map(p => { const s = trackState(pir.track, Math.max(p.t, from)); return {t: Math.max(p.t, from), course: s.course, kn: s.kn}; });
  return {
    from, to: t, points, legs,
    reports: pir.reports.filter(r => r.received <= t).map(r => {
      // against what the subject had really made good over the time the source held it
      const truth = positionAt(pir.track, r.t), made = madeGood({...positionAt(pir.track, r.t - REPORT_SPAN), at: r.t - REPORT_SPAN}, {...truth, at: r.t});
      return {...r, missKm: km(r, truth), trueCourse: made.course, trueKn: made.kn, truth: {lat: truth.lat, lon: truth.lon}};
    }),
    fixes: fixesAt(fixes.filter(f => f.pir === pir.id), t).map(f => { const truth = positionAt(pir.track, f.at), missKm = km(f, truth); return {...f, missKm, sound: missKm <= FIX_TRUE_KM, truth: {lat: truth.lat, lon: truth.lon}}; }),
    marks: fixes.filter(f => f.pir === pir.id && f.t <= t).length,
    shots: shots.filter(s => s.pir === pir.id && s.t <= t).map(s => { const truth = trackState(pir.track, s.t); return {id: s.id, t: s.t, course: truth.course, kn: truth.kn, answers: {course: courseAnswers(truth.course, truth.kn)[0], speed: speedAnswers(truth.kn)[0]}}; }),
  };
}

// A report as the analyst reads it.
export function reportText(report, motion) {
  // A reckoning is no report of anything seen: it says where the feared activity would be if it had begun when the
  // indications did, and it is worded so that it is true whatever is there.
  if (report.kind === 'reckoned') {
    const at = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? 'N' : 'S'} ${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? 'E' : 'W'}`;
    return `No contact held at sea. If the ships sailed when the indications began, they cleared ${at} about ${dtgOf(report.t)}, ` +
      `${String(report.course).padStart(3, '0')}° at ${report.kn} kt on the usual departure.\nThat is ${report.source}: reckoned, not observed. ` +
      `If they sailed, accuracy about ${motion.accuracy.km} km, ${motion.accuracy.deg}°, ${motion.accuracy.kn} kt. Not imagery.`;
  }
  if (report.kind === 'sighting') {
    const at = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? 'N' : 'S'} ${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? 'E' : 'W'}`;
    return `Last reported ${at} at ${dtgOf(report.t)}, by ${report.source}; no course or speed given.\nAccuracy about ${motion.accuracy.km} km. Not imagery.`;
  }
  const lat = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? 'N' : 'S'}`, lon = `${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? 'E' : 'W'}`;
  const way = report.kn < STOPPED_KN ? 'no way on' : `course ${String(report.course).padStart(3, '0')}°, ${report.kn} kt`;
  return `Last reported ${lat} ${lon} at ${dtgOf(report.t)}, ${way}, by ${report.source}.\nAccuracy about ${motion.accuracy.km} km, ` +
    `${motion.accuracy.deg}°, ${motion.accuracy.kn} kt. Not imagery.`;
}
