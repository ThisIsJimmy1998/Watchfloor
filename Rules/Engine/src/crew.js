// An aircraft's crew searching for a subject under way. An aircraft sent to the estimate of a moving requirement
// that does not find its subject there does what a crew does: it searches out from the datum on a pattern,
// examines what it finds, holds the contact that matches the last report, tells the analyst where it is, and
// goes on telling him while it holds it. Satellites never search, and nothing here points a sensor for the
// analyst: the crew flies the aircraft and reports; what the contact is remains the analyst's to establish from
// an exposure.
//
// The figures are the exercise's (`meta.crew`, compiled from watchfloor/tracks.py CREW). The sweep width of a
// sensor is twice the distance the console lets its operator steer it from its cue (tracks.js SEARCH), so a
// crew sweeps what an operator could have searched from the same place; a radar sweeping about the aircraft
// itself sweeps no wider than it can see from the height the aircraft has (`sweepWidthKm`). Nothing in a search
// waits a set time: the look about the datum is an orbit of the station, a camera's examination a pass abeam of
// the candidate, a radar's the time its track takes to tell course and speed (`examineSeconds`), and the sweep
// is looked at every minute. Everything here follows from the exercise and the analyst's own orders, so a
// watch replays to the same search.
import {km, bearing, destination, toward, dtg} from './geo.js';
import {aircraftLook, sensorsOf, isRadar} from './sensors.js';
import {cloudFraction} from './weather-field.js';
import {SEARCH, searchKind, KNOT_KMH, STOPPED_KN, trafficNear, trackState, deadReckon, afloat} from './tracks.js';

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const compass = deg => COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
const place = p => `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? 'N' : 'S'} ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? 'E' : 'W'}`;
const turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const RAD = Math.PI / 180, KNOT_MS = 1852 / 3600;
export const companyWords = n => `${NUMBER[n] ?? n} vessels in company`;
// What the analyst was given to find a subject by, in the crew's words: a locating report, a sighting, or (where no
// source holds a contact) the watch's own reckoning. And what the crew calls a contact it holds: so many vessels in
// company, or, where the number is not the same whatever is there, the exercise's own words for the group.
export const toldBy = pir => pir.reports?.[0]?.kind === 'reckoned' ? `the reckoning for ${pir.id}` : pir.reports?.[0]?.kind === 'sighting' ? `the last sighting of ${pir.id}` : `the last report of ${pir.id}`;
const groupWords = (pir, n) => pir.motion.words || companyWords(n);
// What the crew calls each sensor it searches or examines with.
export const SENSOR_WORDS = {turret: 'the turret', tacticalRadar: 'the Lynx radar', maritimeRadar: 'the maritime radar', standoffRadar: 'the imaging radar', radar: 'the imaging radar'};

// ---------------------------------------------------------------- the sensor and its sweep
// The sweep width, in kilometres, of each sensor the aircraft carries, about `point` at time t, in the conditions
// there: a radar's is its own; a camera's narrows with the cloud over the sea beneath, is nothing once the cloud
// is too thick to see through, and is nothing in the dark; infrared sweeps a narrower width by night and day.
// A sensor that cannot be used from where the aircraft is (range, horizon) sweeps nothing.
// (About the aircraft's own position the test of reach is made half the sensor's steering distance abeam: no
// sensor looks straight down.)
export function sweeps(world, asset, at, profileName, point, t) {
  const crew = world.meta.crew, cloud = cloudFraction(world.weather, point.lat, point.lon, t / 3600), own = km(at, point) < 1;
  return sensorsOf(asset).map(sensor => {
    const kind = searchKind(asset, profileName, sensor.mode), row = SEARCH[kind], radar = isRadar(sensor.mode);
    const look = aircraftLook(world, asset, at, profileName, own ? destination(at, 90, row.steer / 2) : point, t, sensor.mode);
    let width = look.ok ? (own ? sweepWidthKm(row, radar, at.alt) : 2 * row.steer) : 0, why = look.ok ? (width ? '' : 'too low') : 'out of reach';
    if (width && !radar) {
      if (look.dark) { width = 0; why = 'dark'; }
      else if (cloud >= crew.camera.blind) { width = 0; why = 'cloud'; }
      else width *= (1 - cloud) * (sensor.mode === 'IR' ? crew.camera.night : 1);
    }
    return {mode: sensor.mode, kind, radar, widthKm: width, why, cloud};
  });
}
// The sweep width of a sensor of search row `row` about an aircraft `altKm` up: twice its steering, and for a radar
// no wider than it can see from that height. Every radar sees the sea only to its horizon (4/3 of the Earth's
// radius for the bending of the beam: 4.12 km for the square root of each metre of height). An imaging radar with a
// published imaging band (`row.band`: the Lynx's strip map) images the sea between the steepest depression it
// works at and the nearer of its full-performance slant range and its shallowest depression, on either side of
// the aircraft, so it sweeps twice the width of that band: 49 km from a Reaper's 7.6 km, 43 km from 2 km, 22 km
// from 1 km. A camera's is its steering's, as it was.
export function sweepWidthKm(row, radar, altKm) {
  let width = 2 * row.steer;
  if (!radar) return width;
  const h = Math.max(0, altKm);
  width = Math.min(width, 2 * 4.12 * Math.sqrt(h * 1000));
  if (row.band) {
    const near = h / Math.tan(row.band.steepest * RAD), far = Math.min(Math.sqrt(Math.max(0, row.band.slantKm ** 2 - h * h)), h / Math.tan(row.band.shallowest * RAD));
    width = Math.min(width, 2 * Math.max(0, far - near));
  }
  return width;
}
// How long a crew takes to examine a candidate, in seconds, from what it does (meta.crew.examine): with the turret
// a pass abeam, flown as part of an orbit round the candidate at the aircraft's orbit radius; with a radar alone, the
// time its track of the candidate takes to tell course and speed to the tolerance of that radar's company rule.
export function examineSeconds(world, asset, kind, radiusKm, rangeKm) {
  const figures = world.meta.crew.examine;
  if (kind === 'turret') return 2 * Math.PI * radiusKm * figures.pass_orbits / asset.speed_kmh * 3600;
  const track = figures.track[kind] || figures.track.radar, dv = (world.meta.crew.company[kind] || world.meta.crew.company.radar).kn * KNOT_MS;
  const sigma = Math.hypot(track.fix_m, rangeKm * 1000 * Math.tan(track.azimuth_deg * RAD));
  return Math.max(2 * track.revisit_s, (sigma * Math.sqrt(12 * track.revisit_s) / dv) ** (2 / 3));
}
// How long the look about the datum takes before a pattern begins: an aircraft on a close orbit flies its station
// round (`look_orbits` orbits); a stand-off radar sees the sweep in the scan it arrives on.
export function lookSeconds(world, asset, profileName, radiusKm) {
  return profileName === 'close' ? 2 * Math.PI * radiusKm * world.meta.crew.look_orbits / asset.speed_kmh * 3600 : 0;
}
// The sensor the crew searches with: the widest sweep it has at that moment; null if it has none.
export function searchSensor(world, asset, at, profileName, point, t) {
  return widest(sweeps(world, asset, at, profileName, point, t));
}
function widest(all) {
  const best = all.reduce((a, b) => b.widthKm > a.widthKm + 1e-9 ? b : a);
  return best.widthKm > 0 ? best : null;
}
// The sensor it examines a candidate with: its camera if it carries one that can see the candidate from here
// (by day, or infrared by night, through the cloud there is); otherwise the radar it found it with.
export function examineSensor(world, asset, at, profileName, point, t) {
  return examination(sweeps(world, asset, at, profileName, point, t));
}
function examination(all) {
  const camera = all.filter(s => !s.radar && s.widthKm > 0).sort((a, b) => b.widthKm - a.widthKm)[0];
  const radar = all.filter(s => s.radar && s.widthKm > 0).sort((a, b) => b.widthKm - a.widthKm)[0];
  return camera || radar || null;
}
function blindReason(options, legacy) {
  if (legacy || options.some(s => s.why === 'cloud')) return 'under cloud';
  return options.some(s => s.why === 'dark') ? 'in darkness' : 'outside sensor coverage';
}
export const carriesCamera = asset => sensorsOf(asset).some(s => !isRadar(s.mode));

// ---------------------------------------------------------------- the pattern
// The pattern a crew flies from a datum, in kilometres along the reported course (x) and to starboard of it (y),
// about the datum as it moves on that course at the reported speed. With a course reported it is a track-line
// search: a circuit along the track astern of the datum and ahead of it, half a spacing to either side, then
// circuits a spacing farther out and a spacing longer, astern first. With no way on reported it is an expanding
// square. It ends where the farthest-on circle ends: the subject cannot be beyond it.
export function searchPattern(est, spacingKm, limitKm) {
  const points = [], S = spacingKm, limit = Math.max(limitKm, S);
  if (est.kn >= STOPPED_KN) {
    const reach = Math.max(est.radiusKm, S);
    for (let n = 1; n <= 24; n++) {
      const h = (n - .5) * S, L = Math.min(limit, reach + (n - 1) * S);
      if (h - S / 2 >= limit) break;
      points.push({x: 0, y: h}, {x: -L, y: h}, {x: -L, y: -h}, {x: L, y: -h}, {x: L, y: h}, {x: 0, y: h});
    }
    return {kind: 'track line', axis: est.course, spacingKm: S, limitKm: limit, points};
  }
  let x = 0, y = 0;
  const step = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let leg = 0; leg < 96; leg++) {
    const length = (Math.floor(leg / 2) + 1) * S;
    if (length > 2 * limit + S) break;
    x += step[leg % 4][0] * length; y += step[leg % 4][1] * length;
    points.push({x, y});
  }
  return {kind: 'expanding square', axis: est.course || 0, spacingKm: S, limitKm: limit, points};
}
// Where the pattern's frame is at time t (the datum, dead-reckoned), and where a point of the pattern is then.
export const frameAt = (frame, t) => deadReckon(frame.datum, frame.course, frame.kn, t);
export function patternPoint(frame, axis, point, t) {
  const origin = frameAt(frame, t), along = point.x ? destination(origin, point.x >= 0 ? axis : axis + 180, Math.abs(point.x)) : origin;
  return point.y ? destination(along, point.y >= 0 ? axis + 90 : axis - 90, Math.abs(point.y)) : along;
}

// ---------------------------------------------------------------- what the sweep shows
// The candidates inside a sweep: what the sensor in use shows that is worth examining. The subject is always
// one (it is a group in company, whatever it is); neutral vessels are one when as many of them as the report
// speaks of lie as close together as that sensor's sweep can tell apart (meta.crew.detect), and, for a sensor
// that tracks what it sees, on like courses at like speeds. Each has a `key` that names its vessels, so the crew knows what it has
// examined; nothing in what the crew says or does depends on which candidate is the subject.
export function candidates(world, pir, centre, radiusKm, kind, t, reach = () => true) {
  const rule = world.meta.crew.detect[kind] || world.meta.crew.detect.turret, n = pir.motion.company || 2, out = [];
  const alike = (v, o) => rule.deg == null || (Math.max(v.kn, o.kn) < STOPPED_KN || turn(v.course, o.course) <= rule.deg) && Math.abs(v.kn - o.kn) <= rule.kn;
  // (the moving part of a requirement in two parts may have nothing in it, or not have put to sea yet)
  const truth = afloat(world, pir, t) ? trackState(pir.track, t) : null;
  if (truth && km(centre, truth) <= radiusKm && reach(truth)) out.push({key: 'S', subject: true, lat: truth.lat, lon: truth.lon, course: truth.course, kn: truth.kn, spanKm: 0, count: n});
  const seen = trafficNear(world, t, centre, radiusKm + rule.km).filter(v => reach(v)), keys = new Set();
  for (const v of seen) {
    if (km(centre, v) > radiusKm) continue;
    const mates = seen.filter(o => o !== v && km(v, o) <= rule.km && alike(v, o))
      .sort((a, b) => km(v, a) - km(v, b) || (a.id < b.id ? -1 : 1)).slice(0, n - 1);
    if (mates.length < n - 1) continue;
    const group = [v, ...mates].sort((a, b) => a.id < b.id ? -1 : 1), key = group.map(g => g.id).join('+');
    if (keys.has(key)) continue;
    keys.add(key);
    out.push({key, subject: false, ids: group.map(g => g.id), lat: group.reduce((s, g) => s + g.lat, 0) / n, lon: group.reduce((s, g) => s + g.lon, 0) / n, course: v.course, kn: v.kn,
      spanKm: Math.max(...group.map(g => km(v, g))), count: n});
  }
  return out;
}
// Where a candidate is now, and whether a sensor of `kind` would still call it vessels in company.
export function candidateAt(world, pir, cand, kind, t) {
  if (cand.subject) { const s = trackState(pir.track, t); return {...cand, lat: s.lat, lon: s.lon, course: s.course, kn: s.kn, together: true}; }
  const rule = world.meta.crew.company[kind] || world.meta.crew.company.turret, n = cand.ids.length;
  const group = cand.ids.map(id => world.traffic.find(v => v.id === id)).filter(v => v && t >= v.route[0].t && t <= v.route.at(-1).t).map(v => trackState(v.route, t));
  if (group.length < n) return {...cand, together: false, spanKm: Infinity};
  const span = Math.max(...group.map(g => km(group[0], g)));
  const together = group.every(g => km(group[0], g) <= rule.km && (Math.max(group[0].kn, g.kn) < STOPPED_KN || turn(group[0].course, g.course) <= rule.deg) && Math.abs(group[0].kn - g.kn) <= rule.kn);
  return {...cand, lat: group.reduce((s, g) => s + g.lat, 0) / n, lon: group.reduce((s, g) => s + g.lon, 0) / n, course: group[0].course, kn: group[0].kn, spanKm: span, together};
}

// ---------------------------------------------------------------- the crew
// One crew's part in the watch. `ctx` is what the watch gives it: the world, the record being built (`sim`), `say`
// (an event for the log), `risk(ac, centre, t)` (the six-hour engagement risk of flying there now) and
// `station(ac, pir, point, t)` (where the aircraft holds to look at a point). The crew of each aircraft keeps its
// state on the aircraft (`ac.crew`); what the interface reads is `sim.crew`, `sim.searches`, `sim.holds` and
// `sim.contacts`.
//   arrive(ac, t)       the aircraft has reached the station it was sent to
//   step(ac, t, move)   one minute on station: true if the crew flew the aircraft itself this minute, 'centre' if it
//                       set the point the aircraft orbits, false if the aircraft orbits the estimate as it always did
//   leave(ac, t, why)   the aircraft has left its station (recalled, turned away, out of fuel, hit, sent elsewhere)
//   order(ac, o, t)     the analyst's word to the crew: 'hold', 'datum', 'search' or 'reject'
//   fixed(f, t)         the analyst has marked a fix
export function makeCrews(world, sim, ctx) {
  const figures = world.meta.crew, {say} = ctx;
  if (!figures) return {arrive() {}, step() { return false; }, leave() {}, order() {}, fixed() {}, flying: () => false};
  const note = (ac, t, state, words, more = {}) => {
    const list = sim.crew.get(ac.asset.id) || sim.crew.set(ac.asset.id, []).get(ac.asset.id), last = list.at(-1);
    if (last && last.t === t) Object.assign(last, {state, words, pir: ac.pir?.id || null, ...more}); else list.push({t, state, words, pir: ac.pir?.id || null, ...more});
  };
  const close = ac => ac.profile === 'close';
  const datumOf = (ac, t) => ac.pir.aim(t);
  const offDatum = (c, origin) => { const d = km(origin, c); return d < 1 ? 'at the datum' : `${Math.round(d)} km ${compass(bearing(origin, c))} of the datum`; };

  function contactReport(ac, t, at, mode) {
    const hold = ac.crew.hold, c = {id: `CR-${String(sim.contacts.length + 1).padStart(3, '0')}`, pir: ac.pir.id, asset: ac.asset.id, t, at: t,
      lat: Math.round(at.lat * 1e5) / 1e5, lon: Math.round(at.lon * 1e5) / 1e5, hold: hold.n};
    // The crew may have used a different sensor from the one on
    // the player's screen. Keep the actual source on each report.
    if (!sim.legacyWatch) {
      hold.mode = mode;
      c.mode = mode;
    }
    sim.contacts.push(c); ac.pir.contacts.push(c); ac.pir.aim.forget();
    hold.reports++; hold.last = t;
    return c;
  }
  // A search from the estimate as it stands: the sensor, the spacing and the pattern are settled now.
  function begin(ac, t, why = '') {
    const est = datumOf(ac, t), sensor = searchSensor(world, ac.asset, ac, ac.profile, close(ac) ? ac : est, t);
    const crew = ac.crew ||= {examined: new Map()};
    Object.assign(crew, {state: 'look', since: t, looked: 0, datum: est.datum.id, hold: null, target: null, search: null, stoodDown: false, following: false});
    crew.frame = {datum: {lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at}, course: est.course, kn: est.kn};
    crew.limit0 = ctx.risk(ac, ac.centre, t) + figures.risk_margin;
    note(ac, t, 'look', `${ac.pir.id} · searching at datum${why ? ' (' + why + ')' : ''}`);
    return sensor;
  }
  function pattern(ac, t) {
    const crew = ac.crew, est = datumOf(ac, t), point = close(ac) ? ac : est, sensor = searchSensor(world, ac.asset, ac, ac.profile, point, t);
    if (!sensor) return suspend(ac, t);
    const plan = searchPattern(est, sensor.widthKm, est.farthestKm);
    crew.frame = {datum: {lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at}, course: est.course, kn: est.kn};
    crew.search = {n: sim.searches.length + 1, asset: ac.asset.id, pir: ac.pir.id, from: t, until: null, frame: crew.frame, ...plan, mode: sensor.mode, sensor: sensor.kind, sweepKm: sensor.widthKm,
      reached: [], skipped: 0, index: 0, point: {lat: est.lat, lon: est.lon}, end: null};
    sim.searches.push(crew.search);
    crew.state = 'search';
    say(t, 'crew_search', `${ac.asset.name} · ${ac.pir.id} · negative contact at datum`, `Commencing ` +
      (plan.kind === 'track line' ? `track-line search, ${String(Math.round(est.course)).padStart(3, '0')}°.\nTrack line on the ${ac.pir.reports?.[0]?.kind === 'reckoned' ? 'reckoned' : 'reported'} course, astern of the datum first` : 'expanding-square search from datum.\nExpanding square about the datum') +
      `; ${SENSOR_WORDS[sensor.kind]}, sweep width ${Math.round(sensor.widthKm)} km` + (sensor.radar ? '' : `, ${Math.round(sensor.cloud * 100)}% cloud`) +
      `. Contacts are examined against ${toldBy(ac.pir)}.`,
      {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
    words(ac, t);
  }
  // A circuit of the pattern is flown with nothing held: the crew says what it has covered so far and goes on. An
  // empty sea is told as it is searched, not only when the search is over.
  function covered(ac, t, circuits) {
    const crew = ac.crew, s = crew.search, rejected = [...crew.examined.values()].filter(e => e.result === 'rejected').length;
    say(t, 'search_covered', `${ac.asset.name} · ${ac.pir.id} · negative contact so far`, `Circuit ${circuits} of ` +
      `${s.kind === 'track line' ? 'track-line' : 'expanding-square'} search flown, out to ${Math.round(Math.max(0, ...s.reached.map(r => r.outKm)))} km from datum; search continues.\n${capital(SENSOR_WORDS[s.sensor])}, sweep width ${Math.round(s.sweepKm)} km; nothing matching ${toldBy(ac.pir)}` +
      (s.skipped ? `; ${s.skipped} leg${s.skipped === 1 ? '' : 's'} not flown (inside an air-defence envelope beyond the tasked risk)` : '') +
      `; ${rejected ? NUMBER[rejected] ?? rejected : 'no'} contact${rejected === 1 ? '' : 's'} examined and rejected.`, {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
  }
  function words(ac, t) {
    const s = ac.crew.search, origin = frameAt(s.frame, t), from = close(ac) ? ac : s.point;
    note(ac, t, 'search', `${ac.pir.id} · ${s.kind} · ${SENSOR_WORDS[s.sensor].replace('the ', '')} · leg ${s.index + 1} · ${Math.round(km(origin, from))} km from datum`, {search: s.n, leg: s.index + 1});
  }
  function suspend(ac, t) {
    const crew = ac.crew;
    if (crew.state === 'waiting') return;
    crew.state = 'waiting';
    note(ac, t, 'waiting', `${ac.pir.id} · search suspended, no usable sensor`);
    if (!crew.suspended) {
      crew.suspended = true;
      say(t, 'search_suspended', `${ac.asset.name} · ${ac.pir.id} · search suspended`, `Holding: ` +
        (carriesCamera(ac.asset) && !sensorsOf(ac.asset).some(x => isRadar(x.mode)) ? 'camera blind (cloud or darkness), no radar fitted' : 'no sensor usable from present position') +
        '.\nThe search resumes when a sensor can see the surface.', {side: 'blue', severity: 'moderate', asset: ac.asset.id, pir: ac.pir.id});
    }
  }
  // The search is over with nothing held: the analyst is told why, and what was covered. `stays` is false when the
  // aircraft is leaving its station (fuel, a closure) and not holding at the estimate.
  function finish(ac, t, why, stays = true) {
    const crew = ac.crew, s = crew.search;
    if (s && s.until == null) { s.until = t; s.end = why; }
    if (stays) { crew.state = 'exhausted'; crew.stoodDown = true; }
    const flown = s ? `${s.reached.length} leg${s.reached.length === 1 ? '' : 's'} of ${s.kind === 'track line' ? 'track-line' : 'expanding-square'} search flown, out to ${Math.round(Math.max(0, ...s.reached.map(r => r.outKm)))} km from datum` +
      (s.skipped ? `; ${s.skipped} leg${s.skipped === 1 ? '' : 's'} not flown (inside an air-defence envelope beyond the tasked risk)` : '') : 'no pattern flown';
    const rejected = [...crew.examined.values()].filter(e => e.result === 'rejected').length;
    say(t, 'search_exhausted', `${ac.asset.name} · ${ac.pir.id} · search ended, negative contact`, `${capital(why)}. ` +
      `${stays ? 'Holding at datum.' : 'Datum unchanged.'}\nNothing found matching ${toldBy(ac.pir)}. ${capital(flown)}; ${rejected ? NUMBER[rejected] ?? rejected : 'no'} contact${rejected === 1 ? '' : 's'} examined and rejected.` +
      (stays ? ' A new report or fix restarts the search.' : ''),
      {side: 'blue', severity: 'moderate', asset: ac.asset.id, pir: ac.pir.id});
    if (stays) note(ac, t, 'exhausted', `${ac.pir.id} · search ended, negative contact`);
  }
  const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

  // What the sweep shows now that the crew has not dealt with: nearest the datum first.
  function unexamined(ac, t, sensor, centre) {
    const crew = ac.crew, origin = frameAt(crew.frame, t), reach = p => aircraftLook(world, ac.asset, ac, ac.profile, p, t, sensor.mode).ok;
    return candidates(world, ac.pir, centre, sensor.widthKm / 2, sensor.kind, t, reach)
      .filter(c => { const e = crew.examined.get(c.key); return !e || e.result === 'unseen' && t - e.t >= figures.retry; })
      .sort((a, b) => km(origin, a) - km(origin, b) || (a.key < b.key ? -1 : 1));
  }
  function examine(ac, t, cand, sensor) {
    // (it does not close a contact that lies where the threat is more than the tasking accepted: it examines that one by radar from where it is, if it has one)
    const crew = ac.crew, origin = frameAt(crew.frame, t), shy = ctx.risk(ac, cand, t) > crew.limit0, camera = carriesCamera(ac.asset) && close(ac) && !shy;
    crew.state = 'examine';
    crew.target = {...cand, foundBy: sensor.kind, since: t, dwell: 0, by: null, shy};
    const what = `${sensor.radar ? NUMBER[cand.count] + ' returns' : NUMBER[cand.count] + ' vessels'} close together`;
    say(t, 'crew_examine', `${ac.asset.name} · ${ac.pir.id} · contact, examining`, `${capital(SENSOR_WORDS[sensor.kind])} shows ${what}, ${offDatum(cand, origin)}. ` +
      (camera ? 'Closing to examine with the turret.' : 'Examining by radar.'), {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
    note(ac, t, 'examine', `${ac.pir.id} · ${camera ? 'closing to examine' : 'examining'} contact, ${offDatum(cand, origin)}`);
  }
  // The examination is over: the candidate is, to the sensor that examined it, vessels in company or it is not.
  function verdict(ac, t, now, kind, mode) {
    const crew = ac.crew, target = crew.target, origin = frameAt(crew.frame, t), radar = kind !== 'turret';
    crew.target = null;
    if (now.together) {
      crew.examined.set(target.key, {t, result: 'held'});
      if (crew.search && crew.search.until == null) { crew.search.until = t; crew.search.end = 'contact'; }
      crew.state = 'holding';
      crew.hold = {n: sim.holds.length + 1, asset: ac.asset.id, pir: ac.pir.id, key: target.key, subject: !!target.subject, from: t, until: null, by: kind, foundBy: target.foundBy, reports: 0, last: null, unseen: 0, end: null};
      sim.holds.push(crew.hold);
      const c = contactReport(ac, t, now, mode), n = ac.pir.motion.company || 2;
      const observation = `Contact: ${groupWords(ac.pir, n)}, ${place(c)}, ` +
        `${offDatum(c, origin)}. Matches ${toldBy(ac.pir)}; not identified.\nDetected with ${SENSOR_WORDS[target.foundBy]}, examined ${radar ? 'by radar alone' : 'with the turret'}.`;
      say(t, 'contact', `${ac.asset.name} · ${ac.pir.id} · holding contact`, observation + ' Orbiting the contact; contact reports every ' +
        `${NUMBER[Math.round(figures.contact_every / 60)] ?? Math.round(figures.contact_every / 60)} minutes.`,
        {side: 'blue', severity: 'major', asset: ac.asset.id, pir: ac.pir.id, contact: c.id});
      crew.firstNotice = {event: sim.events.at(-1), observation};
      note(ac, t, 'holding', `${ac.pir.id} · holding contact`, {hold: crew.hold.n});
      return;
    }
    crew.examined.set(target.key, {t, result: 'rejected'});
    sim.rejections.push({t, asset: ac.asset.id, pir: ac.pir.id, key: target.key, lat: now.lat, lon: now.lon, by: kind});
    const apart = Number.isFinite(now.spanKm) ? `${now.spanKm.toFixed(1)} km apart` : 'no longer together';
    say(t, 'crew_rejected', `${ac.asset.name} · ${ac.pir.id} · contact rejected`, `Examined ${radar ? 'by radar' : 'with the turret'}, ${offDatum(now, origin)}: ${NUMBER[target.count]} vessels ${apart}, ` +
      'not in company. Not the reported group; search continues.', {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
    resume(ac, t);
  }
  function resume(ac, t) {
    const crew = ac.crew;
    if (crew.search && crew.search.until == null) { crew.state = 'search'; words(ac, t); }
    else { crew.state = 'look'; crew.since = t; crew.looked = 0; note(ac, t, 'look', `${ac.pir.id} · searching at datum`); }
  }
  // The held contact is given up: every report of it is void from now, and the crew looks again.
  function release(ac, t, why, title, detail) {
    const crew = ac.crew, hold = crew.hold;
    hold.until = t; hold.end = why;
    for (const c of sim.contacts) if (c.hold === hold.n && c.void == null) c.void = t;
    ac.pir.aim.forget();
    crew.examined.set(hold.key, {t, result: 'rejected'});
    crew.hold = null;
    say(t, 'contact_released', title, detail, {side: 'blue', severity: 'moderate', asset: ac.asset.id, pir: ac.pir.id});
    begin(ac, t, 'contact released');
  }

  return {
    flying: ac => !!ac.crew && close(ac) && (ac.crew.state === 'search' || ac.crew.state === 'examine' || ac.crew.state === 'held'),
    arrive(ac, t) {
      ac.crew = null;
      if (!ac.pir?.aim) return;
      if (t >= ac.pir.deadline) { ac.crew = {state: 'datum', examined: new Map(), stoodDown: true}; note(ac, t, 'datum', `${ac.pir.id} · at datum, LTIOV passed, no search`); return; }
      if (ac.order?.search === false) { ac.crew = {state: 'datum', examined: new Map(), stoodDown: true}; note(ac, t, 'datum', `${ac.pir.id} · at datum, no search`); return; }
      begin(ac, t);
    },
    leave(ac, t, why) {
      const crew = ac.crew;
      if (!crew) return;
      // driven off or out of fuel in the middle of a search: the analyst is told what was covered
      if (!crew.hold && ['search', 'examine', 'waiting'].includes(crew.state) && (why === 'out of fuel' || why === 'turned away'))
        finish(ac, t, why === 'out of fuel' ? 'bingo fuel' : 'turned away from the sector', false);
      if (crew.search && crew.search.until == null) { crew.search.until = t; crew.search.end = why; }
      if (crew.hold) {
        crew.hold.until = t; crew.hold.end = why;
        const last = `Last contact report ${dtg(crew.hold.last)}.\nThe estimate is dead-reckoned from that report.`;
        if (!sim.legacyWatch && crew.hold.from === t) {
          // The crew can transmit its first observation just before losing
          // the feed. Keep that fix, without promising a continuing orbit.
          const {event, observation} = crew.firstNotice;
          Object.assign(event, {kind: 'contact_lost', title: `${ac.asset.name} · ${ac.pir.id} · single contact report`,
            detail: `${observation}\nTracking ended (${why}). ${last}`});
        } else say(t, 'contact_lost', `${ac.asset.name} · ${ac.pir.id} · off contact`, `Left the contact (${why}). ` + last,
          {side: 'blue', severity: 'moderate', asset: ac.asset.id, pir: ac.pir.id});
      }
      note(ac, t, 'off', '');
      ac.crew = null;
    },
    order(ac, o, t) {
      const crew = ac.crew;
      if (!crew || ac.phase !== 'station' || !ac.pir?.aim) return 'the aircraft is not on station for a subject under way';
      if (o.crew === 'reject') {
        if (!crew.hold) return 'the crew holds no contact';
        release(ac, t, 'overruled', `${ac.asset.name} · ${ac.pir.id} · contact released by analyst`, `Contact rejected as not the subject of ${ac.pir.id}. Contact reports withdrawn; search resumed.`);
        return null;
      }
      if (crew.hold) return 'crew holding contact: reject it or retask the aircraft';
      if (crew.search && crew.search.until == null) { crew.search.until = t; crew.search.end = 'stopped by the analyst'; }
      crew.target = null;
      if (o.crew === 'hold') {
        crew.state = 'held'; crew.stoodDown = true; crew.heldAt = {lat: ac.lat, lon: ac.lon};
        say(t, 'search_stopped', `${ac.asset.name} · ${ac.pir.id} · search stopped`, `Holding on analyst's order, ${Math.round(km(datumOf(ac, t), ac))} km from datum.`, {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
        note(ac, t, 'held', `${ac.pir.id} · holding on order, no search`);
      } else if (o.crew === 'datum') {
        crew.state = 'datum'; crew.stoodDown = true;
        say(t, 'search_stopped', `${ac.asset.name} · ${ac.pir.id} · search stopped, returning to datum`, `Search stopped on analyst's order; returning to orbit the datum.`, {side: 'blue', asset: ac.asset.id, pir: ac.pir.id});
        note(ac, t, 'datum', `${ac.pir.id} · at datum, no search`);
      } else if (o.crew === 'search') begin(ac, t, 'on order');
      else return 'unknown word to the crew';
      return null;
    },
    // A fix of the analyst's. Far from the contact a crew holds, it overrules the crew; otherwise it is a new datum,
    // and a crew that is searching or has given up starts again from it.
    fixed(f, t) {
      for (const ac of ctx.aircraft()) {
        const crew = ac.crew;
        if (!crew || ac.phase !== 'station' || ac.pir?.id !== f.pir || f.clear) continue;
        if (crew.hold) {
          const held = sim.contacts.filter(c => c.hold === crew.hold.n).reduce((a, b) => Math.abs(b.at - f.at) < Math.abs(a.at - f.at) ? b : a);
          if (km(held, f) > figures.disagree_km + Math.abs(held.at - f.at) / 3600 * ac.pir.motion.top_kn * KNOT_KMH)
            release(ac, t, 'overruled', `${ac.asset.name} · ${ac.pir.id} · contact released, fix disagrees`, `Analyst's fix ${Math.round(km(held, f))} km from the held contact. ` +
              'Contact reports withdrawn; searching from the fix.');
        } else if (crew.state !== 'held' && crew.state !== 'datum') begin(ac, t, 'new fix');
      }
    },
    step(ac, t, move) {
      const crew = ac.crew, pir = ac.pir, asset = ac.asset;
      if (!crew || !pir?.aim) return false;
      if (crew.state === 'held') { ac.centre = crew.heldAt; return 'centre'; }
      if (crew.state === 'datum') return false;
      const est = datumOf(ac, t);
      // New information that is not the crew's own. A locating report or a fix: the search starts again from it.
      // Another crew's contact report: this crew stops its own search and goes to the contact.
      if (!crew.hold && est.datum.id !== crew.datum) {
        if (est.datum.kind === 'contact') {
          if (!crew.following) {
            if (crew.search && crew.search.until == null) { crew.search.until = t; crew.search.end = 'another aircraft holds a contact'; }
            Object.assign(crew, {state: 'look', since: t, looked: 0, following: true, target: null});
            note(ac, t, 'look', `${pir.id} · joining contact held by another aircraft`);
          }
          crew.datum = est.datum.id;
          crew.frame = {datum: {lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at}, course: est.course, kn: est.kn};
        } else { crew.following = false; if (crew.search && crew.search.until == null) { crew.search.until = t; crew.search.end = 'new datum'; } begin(ac, t, est.datum.kind === 'fix' ? 'new fix' : 'new report'); }
      }
      // the other crew has stopped reporting: this one searches from its last contact report
      if (crew.following && est.age > 2 * figures.contact_every) {
        crew.following = false; crew.since = t; crew.looked = 0;
        if (!sim.legacyWatch && crew.state === 'look') note(ac, t, 'look', pir.id + ' · searching from last contact report');
      }
      if (crew.state === 'exhausted') return false;
      if (t >= pir.deadline && !crew.hold) { finish(ac, t, `LTIOV for ${pir.id} passed`); return false; }

      if (crew.state === 'holding') {
        const hold = crew.hold, kind = hold.by, now = candidateAt(world, pir, hold.subject ? {subject: true} : {ids: hold.key.split('+'), subject: false}, kind, t);
        if (!now.together) { release(ac, t, 'parted', `${asset.name} · ${pir.id} · contact released`, `Vessels parted company; not the reported group. Contact reports withdrawn; search resumed.`); return false; }
        const report = pir.reports.filter(r => r.received <= t && r.received > hold.from).at(-1);
        if (report && !hold.checked?.includes(report.id)) {
          (hold.checked ||= []).push(report.id);
          const then = candidateAt(world, pir, hold.subject ? {subject: true} : {ids: hold.key.split('+'), subject: false}, kind, report.t);
          if (km(then, report) > figures.release_km) { release(ac, t, 'report', `${asset.name} · ${pir.id} · contact released`, `New locating report ${Math.round(km(then, report))} km from the held contact. Contact reports withdrawn; searching from the report.`); return false; }
        }
        // it holds the contact with whatever it carries that can see it now: a radar through anything, a camera through broken cloud
        const options = sweeps(world, asset, ac, ac.profile, now, t);
        const eye = options.find(s => s.widthKm > 0 && s.mode === hold.mode) || options.find(s => s.widthKm > 0);
        const previouslyBlind = hold.unseen > 0;
        hold.unseen = eye ? 0 : hold.unseen + 60;
        if (hold.unseen > figures.lost) {
          const reason = blindReason(options, sim.legacyWatch);
          hold.until = t; hold.end = 'lost ' + reason; crew.hold = null;
          say(t, 'contact_lost', `${asset.name} · ${pir.id} · lost contact`, `Lost contact ${reason}. Last contact report ${dtg(hold.last)}; searching again.\nThe estimate is dead-reckoned from that report.`,
            {side: 'blue', severity: 'moderate', asset: asset.id, pir: pir.id});
          crew.examined.delete(hold.key);
          begin(ac, t, 'contact lost');
          return false;
        }
        if (eye && t - hold.last >= figures.contact_every) contactReport(ac, t, now, eye.mode);
        const expired = t >= pir.deadline;
        if (!sim.legacyWatch && (previouslyBlind !== !eye || expired !== !!hold.expired)) {
          hold.expired = expired;
          const status = eye ? 'holding contact' : 'reacquiring · last contact ' + dtg(hold.last);
          note(ac, t, 'holding', pir.id + ' · ' + status + (expired ? ' · LTIOV passed' : ''), {hold:hold.n});
        }
        return false;
      }

      if (crew.state === 'examine') {
        const target = crew.target, kind = target.foundBy, now = candidateAt(world, pir, target, kind, t), camera = carriesCamera(asset) && close(ac) && !target.shy;
        target.lat = now.lat; target.lon = now.lon;
        let flew = false;
        if (camera && km(ac, now) > figures.examine_km) {            // closing
          Object.assign(ac, toward(ac, now, Math.min(move, km(ac, now) - figures.examine_km + .5)));
          flew = true;
        }
        if (!camera || km(ac, now) <= figures.examine_km + 1) {
          const options = sweeps(world, asset, ac, ac.profile, now, t);
          const usable = target.shy ? options.filter(s => s.radar) : options;
          const eye = camera || target.shy ? examination(usable) : widest(usable);
          target.dwell += 60;
          if (!eye) {
            if (target.dwell >= examineSeconds(world, asset, 'turret', ac.radius, 0)) {      // it could not be seen at all for a pass: leave it and come back to it later
              crew.examined.set(target.key, {t, result: 'unseen'}); crew.target = null;
              const why = sim.legacyWatch ? 'Cloud obscured the contact; no other sensor fitted to examine it.' :
                'Unable to examine the contact ' + blindReason(usable, false) + '.';
              say(t, 'crew_rejected', `${asset.name} · ${pir.id} · contact not examined`, why + ' Search continues; contact to be re-examined.', {side: 'blue', asset: asset.id, pir: pir.id});
              resume(ac, t);
            }
          } else if (target.dwell >= examineSeconds(world, asset, eye.radar ? eye.kind : 'turret', ac.radius, km(ac, now))) {
            const by = eye.radar ? eye.kind : 'turret';
            verdict(ac, t, candidateAt(world, pir, target, by, t), by, eye.mode);
          }
        }
        if (flew) return true;
        if (camera) { ac.centre = {lat: now.lat, lon: now.lon}; return 'centre'; }   // circling the candidate while it looks
        return false;
      }

      // looking about the datum, or flying the pattern
      const searching = crew.state === 'search', s = crew.search;
      const centre = close(ac) ? {lat: ac.lat, lon: ac.lon} : searching ? s.point : {lat: est.lat, lon: est.lon};
      const sensor = searchSensor(world, asset, ac, ac.profile, centre, t);
      if (!sensor) { suspend(ac, t); return false; }
      if (crew.state === 'waiting') {
        if (s && s.until == null) { crew.state = 'search'; words(ac, t); }
        else {
          crew.state = 'look'; crew.since = t; crew.looked = 0;
          // Cloud can break repeatedly during one orbit. Refresh the card
          // on each change without raising a new watch alert.
          if (!sim.legacyWatch) note(ac, t, 'look', pir.id + (crew.following
            ? ' · joining contact held by another aircraft' : ' · search resumed at datum'));
        }
      }
      // the sweep is looked at every minute, on the pattern as about the datum
      const [found] = unexamined(ac, t, sensor, centre);
      if (found) { examine(ac, t, found, sensor); return false; }
      if (crew.state === 'look') {
        // about the datum: a close orbit counts the time it has flown on its station (it may first have to fly there);
        // a stand-off radar has seen the sweep in this scan
        if (!close(ac)) crew.looked = Infinity;
        else if (ac.centre && km(ac, ac.centre) <= ac.radius + move) crew.looked += 60;
        if (!crew.following && crew.looked >= lookSeconds(world, asset, ac.profile, ac.radius)) pattern(ac, t);
        return false;
      }
      // the next point of the pattern: one the crew will not fly to (the threat) is passed over
      while (s.index < s.points.length) {
        const goal = patternPoint(s.frame, s.axis, s.points[s.index], t);
        if (s.checked !== s.index) {
          s.checked = s.index;
          if (ctx.risk(ac, goal, t) > crew.limit0) { s.skipped++; s.index++; continue; }
        }
        const from = close(ac) ? ac : s.point, d = km(from, goal);
        if (d > move) {
          const next = toward(from, goal, move);
          if (close(ac)) Object.assign(ac, next); else s.point = next;
        } else {
          if (close(ac)) Object.assign(ac, {lat: goal.lat, lon: goal.lon}); else s.point = goal;
          s.reached.push({t, index: s.index, outKm: km(frameAt(s.frame, t), goal)});
          s.index++;
          if (s.index < s.points.length) words(ac, t);
        }
        break;
      }
      if (s.index >= s.points.length) { finish(ac, t, 'the pattern has covered the circle the subject could have reached'); return false; }
      // (a circuit is six points of a track-line search and four legs of an expanding square)
      const circuits = Math.floor(s.index / (s.kind === 'track line' ? 6 : 4));
      if (circuits > (s.told || 0)) { s.told = circuits; if (s.reached.length) covered(ac, t, circuits); }
      if (!close(ac)) { ac.centre = ctx.station(ac, pir, s.point, t).centre; return 'centre'; }
      return true;
    },
  };
}

// ---------------------------------------------------------------- what the interface reads
// What an aircraft's crew is doing at time t, in words; null when it has no search to speak of.
export function crewAt(sim, id, t) {
  let row = null;
  for (const r of sim.crew?.get(id) || []) { if (r.t > t) break; row = r; }
  return row && row.state !== 'off' ? row : null;
}
// The search an aircraft is flying, or last flew for the requirement it is on, at time t: its points on the
// ground as they stand then, how many it has reached, and where its datum is.
export function searchAt(sim, id, t) {
  const s = (sim.searches || []).filter(x => x.asset === id && x.from <= t).at(-1);
  if (!s) return null;
  const at = Math.min(t, s.until ?? t), reached = s.reached.filter(r => r.t <= t), last = reached.at(-1);
  const active = s.until == null || t < s.until;
  // The plan is public. The final leg, later waypoints reached and
  // eventual reason for ending the search are not known in advance.
  const {n, asset, pir, from, frame, kind, axis, spacingKm, limitKm, points, mode, sensor, sweepKm} = s;
  return {n, asset, pir, from, frame, kind, axis, spacingKm, limitKm, points, mode, sensor, sweepKm,
    reached, active, until: active ? null : s.until, end: active ? null : s.end,
    origin: frameAt(s.frame, at), done: last ? last.index + 1 : 0,
    ground: s.points.map(p => patternPoint(s.frame, s.axis, p, at))};
}
// The contact an aircraft holds at time t, and its latest contact report then.
export function holdAt(sim, id, t) {
  const hold = (sim.holds || []).filter(h => h.asset === id && h.from <= t && (h.until == null || t < h.until)).at(-1);
  if (!hold) return null;
  const latest = sim.contacts.findLast(c => c.hold === hold.n && c.t <= t);
  const report = latest?.void > t ? {...latest} : latest;
  if (report !== latest) delete report.void;
  return {n: hold.n, asset: hold.asset, pir: hold.pir, from: hold.from, by: hold.by, foundBy: hold.foundBy, report};
}
