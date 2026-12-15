// A scripted analyst that plays a whole watch through the game's own rules, with no browser.
// It is a check that an exercise can be played and won, not a model of a good analyst: it knows
// nothing the player's screens do not show, except that it reads each image perfectly.
import {openGame, forgetGames, aircraftAt, pirsAt, lookAt, taskingOptions, channelsAt, requirementState, canEscalate, delivered} from '../frontend/src/game.js';
import {isAircraft, isSatellite, accessList, supportOf, levelRank, isRadar} from '../frontend/src/sensors.js';
import {fileReport, applicableLimits} from '../frontend/src/reporting.js';
import {answerKey} from '../frontend/src/target-data.js';
import {assess} from '../frontend/src/scoring.js';

function memory() { const rows = new Map(); return {getItem: k => rows.get(k) ?? null, setItem: (k, v) => rows.set(k, String(v))}; }
// The share of the target a look would show: the console works this out from the rendered scene;
// here it is read from the cloud over the target.
const visibleFor = look => isRadar(look.mode) ? 1 : look.cloud < .3 ? 1 : look.cloud < .55 ? .5 : .1;

export function playWatch(world, {maxRisk = .2, idle = false} = {}) {
  forgetGames();
  const game = openGame(world, memory()), duration = world.duration, notes = [];
  if (idle) return {game, result: assess(world, game, duration), notes};
  const times = new Set([0]);
  for (let t = 600; t < duration; t += 1800) times.add(t);
  for (const pir of world.pirs) for (const pass of accessList(world, pir, pir.issued, duration)) times.add(pass.tca);
  const taken = new Set();

  const best = (pir, t) => requirementState(world, game, pir.id, t).held.map(s => ({shot: s, support: supportOf(pir, s)}))
    .sort((a, b) => levelRank(b.support.level) - levelRank(a.support.level))[0];
  function shoot(asset, pir, t) {
    const look = lookAt(world, game.sim, asset, pir, t);
    if (!look.ok || look.dark) return;
    const key = [asset.id, pir.id, Math.floor(t / 3600)].join();
    if (taken.has(key)) return;
    taken.add(key);
    const shot = {id: game.nextId('IMG'), t, asset: asset.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
      sun: look.sun, cloud: look.cloud, cflos: look.cflos, dark: false, orbital: isSatellite(asset), extent: pir.extent_m, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200},
      fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0), commercial: !!look.commercial, bumped: false, visible: visibleFor(look)};
    game.addShot(shot);
  }
  function exploit(t) {
    for (const shot of game.log.shots) {
      if (shot.finding || !delivered(shot, t)) continue;
      const pir = game.sim.pirs.find(p => p.id === shot.pir);
      game.updateShot(shot.id, {finding: {answers: answerKey(pir, supportOf(pir, shot)).map(k => ({id: k.id, prompt: k.prompt, answer: k.answer})), note: '', t}});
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
    const busy = new Map();
    for (const a of world.assets.filter(isAircraft)) {
      const at = aircraftAt(game.sim, a.id, t);
      if (['transit', 'station', 'hold'].includes(at.phase) && at.pir) {
        if (open.some(p => p.id === at.pir)) busy.set(at.pir, a.id);
        else if (at.phase !== 'transit' || !open.length) game.recall(a.id, t);   // its requirement is answered or dead
      }
    }
    for (const pir of open) {
      if (busy.has(pir.id)) continue;
      let pick = null;
      for (const a of world.assets.filter(isAircraft)) {
        const at = aircraftAt(game.sim, a.id, t);
        if (at.lost || [...busy.values()].includes(a.id) || ['transit', 'station', 'hold', 'rtb'].includes(at.phase) && at.pir && open.some(p => p.id === at.pir)) continue;
        if (at.phase === 'rtb') continue;
        for (const o of taskingOptions(world, game.sim, a, pir, t)) {
          if (o.blocked || o.late || o.denied || !o.look.ok || o.risk.p > maxRisk || o.eta > pir.deadline - 2700) continue;
          const reach = supportOf(pir, {mode: o.look.mode, gsd: o.look.gsd, visible: 1, fx: {}});
          const score = levelRank(reach.level) * 10 - o.risk.p * 20 - (o.eta - t) / 7200;
          if (levelRank(reach.level) >= levelRank('identify') && (!pick || score > pick.score)) pick = {asset: a, option: o, score};
        }
      }
      if (pick && game.order(pick.asset.id, pir.id, pick.option.profile, t).ok) busy.set(pir.id, pick.asset.id);
    }
  }

  for (const t of [...times].sort((a, b) => a - b)) {
    exploit(t);
    for (const pir of pirsAt(game.sim, t)) {
      if (t >= pir.deadline) continue;
      if (t >= pir.deadline - 2400 && !best(pir, t)?.support.meets && canEscalate(world, game, pir.id, t).ok && pir.priority === 1)
        fileReport(world, game, {pir: pir.id, action: 'ESCALATE', comment: 'No image sharp enough is held; collection continues.'}, t);
    }
    task(t);
    for (const pir of pirsAt(game.sim, t)) {
      if (t >= pir.deadline || requirementState(world, game, pir.id, t).status === 'reported') continue;
      for (const sat of world.satellites.filter(isSatellite)) shoot(sat, pir, t);
      for (const a of world.assets.filter(isAircraft)) { const at = aircraftAt(game.sim, a.id, t); if (at.phase === 'station' && at.pir === pir.id) shoot(a, pir, t); }
    }
    exploit(t);
    for (const pir of pirsAt(game.sim, t)) if (t < pir.deadline) report(pir, t, t >= pir.deadline - 2400);
  }
  return {game, result: assess(world, game, duration), notes};
}
