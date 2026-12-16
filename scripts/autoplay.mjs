// A scripted analyst that plays a whole watch through the game's own rules, with no browser.
// It is a check that an exercise can be played and won, not a model of a good analyst: it knows
// nothing the player's screens do not show, except that it reads each image perfectly.
//
// Against a subject under way it searches as a competent operator would. Each sensor is cued to the
// estimate; it finds the subject when the subject truly lies within that sensor's search reach of the cue
// (how far the operator can steer, and a quarter of the widest field beyond: tracks.js), exposes on it,
// and marks its fix there. It does not expose on empty sea. It sends a sensor whose reach covers what the
// estimate could be out by when it arrives, a wide-area radar first when nothing narrower will do, keeps
// that radar's fixes fresh while a sharper sensor comes in on them, and widens the search when a look
// finds nothing. It answers course and speed from the image, or from two fixes when the image cannot say.
//
// An aircraft's crew searches for a subject that is not at the estimate, holds the contact that matches the
// report and says where it is (crew.js). The scripted analyst uses that as a player would: it sends an aircraft
// whose crew would search by radar straight to a subject it could not be sure of finding at the estimate, where
// before it sent a wide-area sensor ahead; it looks at what a crew holds; and when the picture shows that the
// contact is not the subject it tells the crew so. It still exposes only on the subject and marks its own fixes.
//
// An aircraft's operator chooses among the sensors it carries. The scripted one uses the sensor the orbit opens
// on unless another would show more at that moment: the radar under cloud or camouflage, where a radar can say
// anything; the radar to find a subject that is beyond the camera's search and inside the radar's. It takes a
// second exposure in the same hour only when a sensor shows more than the first did.
import {openGame, forgetGames, aircraftAt, pirsAt, lookAt, taskingOptions, channelsAt, requirementState, canEscalate, delivered, holdAt} from '../frontend/src/game.js';
import {isAircraft, isSatellite, accessList, supportOf, levelRank, isRadar, modesOf} from '../frontend/src/sensors.js';
import {fileReport, applicableLimits} from '../frontend/src/reporting.js';
import {answerKey} from '../frontend/src/target-data.js';
import {assess} from '../frontend/src/scoring.js';
import {truthAt, motionKey, searchReachKm, fixesAt, fixPair} from '../frontend/src/tracks.js';
import {lookFrom} from '../frontend/src/sensor-aim.js';
import {positionAt} from '../frontend/src/timeline.js';
import {km, dtg} from '../frontend/src/geo.js';

// A turret's search reaches 15 km from its cue; an estimate that could be out by more than this is refreshed first.
const TURRET_SURE_KM = 9;
// A sensor that searches this far from its cue is a wide-area sensor: it finds a subject the others must be led to.
const WIDE_AREA_KM = 75;
function memory() { const rows = new Map(); return {getItem: k => rows.get(k) ?? null, setItem: (k, v) => rows.set(k, String(v))}; }
// The share of the target a look would show: the console works this out from the rendered scene;
// here it is read from the cloud over the target.
const visibleFor = look => isRadar(look.mode) ? 1 : look.cloud < .3 ? 1 : look.cloud < .55 ? .5 : .1;

export function playWatch(world, {maxRisk = .2, idle = false} = {}) {
  forgetGames();
  const game = openGame(world, memory()), duration = world.duration, notes = [];
  if (idle) return {game, result: assess(world, game, duration), notes};
  // The moments it looks at the watch: every half hour, and the peak of every satellite pass. The passes over
  // a subject under way are those over its estimate, which move when a fix is marked, so they are read as it goes.
  const grid = new Set([0]);
  for (let t = 600; t < duration; t += 1800) grid.add(t);
  for (const pir of world.pirs.filter(p => !game.sim.pirs.find(q => q.id === p.id).aim)) for (const pass of accessList(world, pir, pir.issued, duration)) grid.add(pass.tca);
  const fixed = [...grid].sort((a, b) => a - b);
  const nextTime = t => {
    let next = fixed.find(x => x > t) ?? Infinity;
    for (const pir of game.sim.pirs) if (pir.aim) for (const pass of accessList(world, pir, Math.max(t, pir.issued), duration)) if (pass.tca > t) { next = Math.min(next, pass.tca); break; }
    return next;
  };
  const taken = new Map();
  // What it has learned about each subject under way: the widest search that found nothing since the last
  // new information, and the tally the wider run reports.
  const hunt = new Map(world.pirs.filter(p => game.sim.pirs.find(q => q.id === p.id).aim).map(p => [p.id, {pir: p.id, key: p.key, variant: p.variant, found: 0, missed: 0, firstFound: null, widest: 0, news: 0, misses: []}]));
  const freshen = (pir, t) => {                           // a new report or a new fix: what was searched before says nothing now
    const h = hunt.get(pir.id), news = pir.reports.filter(r => r.received <= t).length * 1000 + fixesAt(game.log.fixes.filter(f => f.pir === pir.id), t).length;
    if (h.news !== news) { h.news = news; h.widest = 0; }
    return h;
  };

  const best = (pir, t) => requirementState(world, game, pir.id, t).held.map(s => ({shot: s, support: supportOf(pir, s)}))
    .sort((a, b) => levelRank(b.support.level) - levelRank(a.support.level))[0];
  // what an exposure through a look would support, as far as a look can tell before it is taken
  const worthOf = (pir, look) => levelRank(supportOf(pir, {mode: look.mode, gsd: look.gsd, visible: visibleFor(look), fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}}).level);
  function shoot(asset, pir, t, profile) {
    // the looks it has now: one for a satellite; for an aircraft one through each sensor it carries that can be
    // used from here, the one the orbit opens on first
    const usual = lookAt(world, game.sim, asset, pir, t);
    let looks = (isAircraft(asset) ? [usual, ...modesOf(asset).map(m => lookAt(world, game.sim, asset, pir, t, m)).filter(l => l.mode !== usual.mode)] : [usual])
      .filter(l => l.ok && !l.dark);
    const worth = look => worthOf(pir, look);
    if (!looks.length) return;
    if (pir.aim) {
      const h = freshen(pir, t), truth = truthAt(world, pir, t), miss = km(pir.aim(t), truth);
      const reach = Math.max(...looks.map(l => searchReachKm(asset, profile, l.mode)));
      looks = looks.filter(l => searchReachKm(asset, profile, l.mode) >= miss);
      if (!looks.length) {                                // searched to the limit of every sensor it has and found nothing
        const tried = [asset.id, pir.id, Math.floor(t / 1800), 'miss'].join();
        if (taken.has(tried)) return;
        taken.set(tried, 0);
        h.missed++; h.widest = Math.max(h.widest, reach);
        h.misses.push(`${dtg(t)} ${asset.name}: ${Math.round(miss)} km from the estimate, reach ${Math.round(reach)} km`);
        // the estimate is a crew's contact, and the picture shows it is not the subject: the crew is told
        for (const a of world.assets.filter(isAircraft)) if (holdAt(game.sim, a.id, t)?.pir === pir.id && game.crew(a.id, 'reject', t).ok) { h.overruled = (h.overruled || 0) + 1; freshen(pir, t).widest = 0; }
        return;
      }
      // steered onto it: the geometry, sharpness, sun and cloud are those of where the subject is; what OPFOR
      // is doing to the pass and the delivery stay the requirement's (as the console's steered look)
      const from = isSatellite(asset) ? positionAt(asset.route, t) : aircraftAt(game.sim, asset.id, t);
      looks = looks.map(look => {
        const here = lookFrom(world, asset, from, look.mode, truth, t, asset.profiles?.[profile] || null);
        return {...look, ...here, ...(isRadar(look.mode) ? {gsd: look.gsd, tier: look.tier, niirs: look.niirs} : {})};
      }).filter(l => !l.dark);
      if (!looks.length) return;
    }
    // the sensor that shows most; between equals, the one the orbit opens on. A sensor other than that one is
    // used when it tells more than any image already held of the requirement, or when it is the one that can
    // find a subject under way; otherwise the look is the orbit's own, as it always was.
    let look = looks.reduce((best, l) => worth(l) > worth(best) ? l : best);
    const held = levelRank(best(pir, t)?.support.level || 'none');
    if (look.mode !== usual.mode && looks.some(l => l.mode === usual.mode) && worth(look) <= held) look = looks.find(l => l.mode === usual.mode);
    const key = [asset.id, pir.id, Math.floor(t / 3600)].join();
    if (taken.has(key) && taken.get(key) >= worth(look)) return;
    taken.set(key, worth(look));
    if (pir.aim) { const h = hunt.get(pir.id); h.found++; h.firstFound ??= t; }
    const shot = {id: game.nextId('IMG'), t, asset: asset.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
      sun: look.sun, cloud: look.cloud, cflos: look.cflos, dark: false, orbital: isSatellite(asset), extent: pir.extent_m, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200},
      fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0), commercial: !!look.commercial, bumped: false, visible: visibleFor(look)};
    game.addShot(shot);
  }
  function exploit(t) {
    for (const shot of game.log.shots) {
      if (!delivered(shot, t)) continue;
      const pir = game.sim.pirs.find(p => p.id === shot.pir), support = supportOf(pir, shot);
      // a delivered exposure that shows the subject is marked with its fix, where the subject is in it
      if (pir.aim && support.level !== 'none' && !game.log.fixes.some(f => f.shot === shot.id)) {
        const truth = truthAt(world, pir, shot.t);
        game.markFix(shot.id, {lat: truth.lat, lon: truth.lon}, t);
      }
      // the worksheet; for a subject under way it is recorded again when a later fix lets it say more of course and speed
      const answers = answerKey(pir, support, motionKey(world, game.log.fixes, pir, shot, support, t)).map(k => ({id: k.id, prompt: k.prompt, answer: k.answer}));
      if (!shot.finding || pir.aim && JSON.stringify(shot.finding.answers) !== JSON.stringify(answers)) game.updateShot(shot.id, {finding: {answers, note: '', t}});
    }
  }
  function report(pir, t, final) {
    const state = requirementState(world, game, pir.id, t), top = best(pir, t);
    if (state.status !== 'open' && state.status !== 'not delivered') return;
    const channels = channelsAt(world, game.sim, t).filter(c => c.up && t + c.delay <= pir.deadline).sort((a, b) => a.delay - b.delay);
    if (!top || top.support.level === 'none') { if (final) fileReport(world, game, {pir: pir.id, action: 'WITHHOLD', comment: 'No image held shows the target.'}, t); return; }
    if (!top.support.meets && !final) return;
    if (!channels.length) { notes.push(`${pir.id}: no channel could deliver before the deadline`); return; }
    const identified = levelRank(top.support.level) >= levelRank('identify');
    const cites = state.held.filter(s => s.finding && supportOf(pir, s).level !== 'none').map(s => s.id);
    const shots = state.held.filter(s => cites.includes(s.id));
    const result = fileReport(world, game, {pir: pir.id, action: top.support.meets ? 'DISSEMINATE' : 'QUALIFY', cites, reading: identified ? pir.reading : 'CONSISTENT',
      certainty: top.support.certainty, limits: [...applicableLimits(pir, shots, t, state.pending.length)], comment: 'Reported as observed on the cited imagery.', channel: channels[0].id}, t);
    if (!result.ok) notes.push(`${pir.id}: ${result.problems.join(' ')}`);
  }
  function task(t) {
    const open = pirsAt(game.sim, t).filter(p => t < p.deadline - 1800 && requirementState(world, game, p.id, t).status === 'open' && !best(p, t)?.support.meets)
      .sort((a, b) => a.priority - b.priority || a.deadline - b.deadline);
    // which aircraft is working each requirement. Against a subject under way there can be two: one whose
    // sensor finds and fixes it without being able to say what it is, and one that reads it.
    const busy = new Map(), finders = new Map(), working = new Set();
    const canRead = (a, pir, profile, look) => levelRank(supportOf(pir, {mode: look.mode, gsd: look.gsd, visible: 1, fx: {}}).level) >= levelRank('identify');
    for (const a of world.assets.filter(isAircraft)) {
      const at = aircraftAt(game.sim, a.id, t);
      if (['transit', 'station', 'hold'].includes(at.phase) && at.pir) {
        const pir = open.find(p => p.id === at.pir);
        if (pir) {
          working.add(a.id);
          const look = pir.aim ? taskingOptions(world, game.sim, a, pir, t).find(o => o.profile === at.profile)?.look : null;
          // a wide-area sensor working a subject under way holds it, whether or not it can also read it
          if (pir.aim && searchReachKm(a, at.profile) >= WIDE_AREA_KM) finders.set(pir.id, a.id);
          if (!pir.aim || look?.ok && canRead(a, pir, at.profile, look)) busy.set(pir.id, a.id); else finders.set(pir.id, a.id);
        } else if (at.phase !== 'transit' || !open.length) game.recall(a.id, t);   // its requirement is answered or dead
      }
    }
    for (const pir of open) {
      const reading = busy.has(pir.id), h = pir.aim ? freshen(pir, t) : null;
      // an aircraft is already reading it: nothing more to send, unless the subject is under way, nothing holds
      // it, and the reader cannot be sure of it alone (its looks find nothing, or the estimate has grown loose)
      if (reading && (!h || finders.has(pir.id) || pir.aim(t).radiusKm < TURRET_SURE_KM && !h.widest)) continue;
      // a subject held by a finder with a fix under an hour old is somewhere a narrow sensor can be brought onto
      const held = h && finders.has(pir.id) && fixesAt(game.log.fixes.filter(f => f.pir === pir.id), t).some(f => t - f.at <= 3600);
      let pick = null;
      const finding = [];
      for (const a of world.assets.filter(isAircraft)) {
        const at = aircraftAt(game.sim, a.id, t);
        if (at.lost || working.has(a.id) || ['transit', 'station', 'hold', 'rtb'].includes(at.phase) && at.pir && open.some(p => p.id === at.pir)) continue;
        if (at.phase === 'rtb') continue;
        for (const o of taskingOptions(world, game.sim, a, pir, t)) {
          if (o.blocked || o.late || o.denied || !o.look.ok || o.risk.p > maxRisk || o.eta > pir.deadline - 2700) continue;
          const reach = supportOf(pir, {mode: o.look.mode, gsd: o.look.gsd, visible: 1, fx: {}});
          // Against a subject under way a sensor should be able to search what the estimate could be out by when
          // it arrives, and wider than a search that has already found nothing. One that cannot is still worth
          // sending where it risks nothing: its orbit follows the estimate, and the next fix brings it on.
          // (an aircraft searches as far as the widest-searching sensor it can use from that orbit)
          // (an aircraft whose crew would search by radar finds what it is sent for by itself: it covers the estimate too)
          const covers = !h || held || o.search.widestKm >= o.search.radiusKm || !!o.search.crew?.radar, wider = !h || o.search.widestKm > h.widest || !!o.search.crew?.radar;
          // (a sensor that can answer the question at the level asked is worth more than one that merely searches
          // wider: the Triton flown close finds with its radar and reads with a turret half as sharp as a Reaper's)
          const score = levelRank(reach.level) * 10 + (reach.meets ? 15 : 0) - o.risk.p * 20 - (o.eta - t) / 7200 - (covers ? 0 : 12);
          if (!reading && levelRank(reach.level) >= levelRank('identify') && (covers ? wider : o.risk.p <= .05) && (!pick || score > pick.score)) pick = {asset: a, option: o, score, covers};
          if (h && !finders.has(pir.id) && o.search.widestKm >= o.search.radiusKm && wider && levelRank(reach.level) >= levelRank('detect'))
            finding.push({asset: a, option: o, worth: o.search.widestKm / 50 - o.risk.p * 20 - (o.eta - t) / 3600});
        }
      }
      if (pick && game.order(pick.asset.id, pir.id, pick.option.profile, t).ok) {
        busy.set(pir.id, pick.asset.id); working.add(pick.asset.id);
        if (h && pick.option.search.widestKm >= WIDE_AREA_KM) finders.set(pir.id, pick.asset.id);
      }
      // a wide-area sensor to find it and hold it, when the one sent to read it cannot be sure of finding it alone
      const finder = pick?.covers || finders.has(pir.id) ? null : finding.filter(f => f.asset.id !== pick?.asset.id).sort((x, y) => y.worth - x.worth)[0];
      if (finder && game.order(finder.asset.id, pir.id, finder.option.profile, t).ok) { finders.set(pir.id, finder.asset.id); working.add(finder.asset.id); }
    }
  }

  for (let t = 0; t < duration; t = nextTime(t)) {
    exploit(t);
    for (const pir of pirsAt(game.sim, t)) {
      if (t >= pir.deadline) continue;
      if (t >= pir.deadline - 2400 && !best(pir, t)?.support.meets && canEscalate(world, game, pir.id, t).ok && pir.priority === 1)
        fileReport(world, game, {pir: pir.id, action: 'ESCALATE', comment: 'No image sharp enough is held; collection continues.'}, t);
    }
    task(t);
    // Sensors that find a subject under way without reading it look first and their fixes are marked, so that
    // a sharper sensor looking at the same moment is cued by them: the radar holds the contact for the turret.
    for (const pass of ['find', 'read']) {
      for (const pir of pirsAt(game.sim, t)) {
        if (t >= pir.deadline || requirementState(world, game, pir.id, t).status === 'reported') continue;
        const reads = look => look.ok && levelRank(supportOf(pir, {mode: look.mode, gsd: look.gsd, visible: 1, fx: {}}).level) >= levelRank('identify');
        const fixes = pir.aim ? fixesAt(game.log.fixes.filter(f => f.pir === pir.id), t) : [];
        const on = world.assets.filter(isAircraft).map(a => [a, aircraftAt(game.sim, a.id, t)]).filter(([, at]) => at.phase === 'station' && at.pir === pir.id);
        const reader = pir.aim && on.some(([a]) => reads(lookAt(world, game.sim, a, pir, t)));
        for (const sat of world.satellites.filter(isSatellite)) {
          if (pir.aim ? (pass === 'find') === !reads(lookAt(world, game.sim, sat, pir, t)) : pass === 'find') shoot(sat, pir, t);
        }
        for (const [a, at] of on) {
          if (!pir.aim) { if (pass === 'find') shoot(a, pir, t, at.profile); continue; }
          const finder = !reads(lookAt(world, game.sim, a, pir, t));
          if (finder !== (pass === 'find')) continue;
          // a finder exposes to fix the subject and no more than that needs: until two fixes give a course, then
          // when the estimate has grown too loose for a turret to be sure of it, and at once when a sharper
          // sensor beside it has just looked and found nothing
          if (finder && fixPair(fixes) && pir.aim(t).radiusKm < TURRET_SURE_KM && !(reader && freshen(pir, t).widest)) continue;
          shoot(a, pir, t, at.profile);
        }
      }
      exploit(t);
    }
    for (const pir of pirsAt(game.sim, t)) if (t < pir.deadline) report(pir, t, t >= pir.deadline - 2400);
  }
  return {game, result: assess(world, game, duration), notes, hunt: [...hunt.values()]};
}
