// One sitting at a collector's sensor. The sensor is always pointed somewhere: along the ground track, on its
// way to a target, on the target, or wherever the operator has steered it from there, and the console shows
// that point of the one continuous world with everything acting on the look (cloud, sun, range, dazzle,
// jamming, deception). The shutter turns what is in front of the sensor into a recorded exposure with its
// picture saved; what the exposure is worth is the rules' business.
import {mountViewfinder} from './viewfinder.js';
import {createSensorView, groundScale, groundPoint} from './sensor-view.js';
import {saveImage} from './library.js';
import {adjustPlayback} from './timeline.js';
import {dtg, roll, pct, km, toward} from './geo.js';
import {isSatellite, MODE_TEXT, TIER_TEXT, tierOf, isRadar, passesFor} from './sensors.js';
import {lookAt, aircraftAt, satelliteStatus, periodOf, shotsAt, fuelLimit} from './game.js';
import {sightOf, exposureFrame, lookFrom, toLocal} from './sensor-aim.js';

const reasonText = {
  ground: ['On the ground', 'Task the aircraft to launch it.'],
  weather: ['Orbit untenable', 'Severe convection: the aircraft cannot hold a stable orbit here.'],
  damaged: ['Sensor lost', 'Battle damage: the sensor turret is gone. The aircraft is recovering to base.'],
  lost: ['Aircraft lost', 'This aircraft was shot down.'],
  downlink: ['No downlink', 'The downlink is jammed: there is no connection to the satellite.'],
  offline: ['Payload offline', 'The operator has taken the payload offline.'],
  manoeuvre: ['Unavailable', 'The satellite is manoeuvring to avoid debris and cannot image.'],
  preempted: ['Unavailable', 'Re-tasked to a higher-priority national requirement outside the theater.'],
};
const SHOT_WIDTH = 1920;
const SETTLE = .22;            // seconds (of the wall clock) in which the picture closes most of the way onto a new aim
const TRAIL_KM = 1500;         // the picture never trails the sensor by more than this, however fast the watch is run
const BUDGET = 70;             // milliseconds a moving picture may cost before it is drawn with fewer pixels
const fieldText = m => m >= 10000 ? Math.round(m / 1000) + ' km' : m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m';
const place = p => `${Math.abs(p.lat).toFixed(3)}°${p.lat >= 0 ? 'N' : 'S'} ${Math.abs(p.lon).toFixed(3)}°${p.lon >= 0 ? 'E' : 'W'}`;

export function startCamera(shell, {world, game, clock}, source, {preferred, onExit, onSource, onTask, onShutter, onNotice, onPlayback, canRecord}) {
  const orbital = isSatellite(source);
  const view = createSensorView(world);
  // What the operator has set: the target chosen among those in reach, the steering off the cued point in
  // metres, and the field asked for (null: the sensor frames its own target).
  let current = preferred || null, pan = {x: 0, z: 0}, field = null, cued = null;
  // What is on the glass. It follows the sensor's true aim; when the aim leaps (another target, a held clock
  // released at speed, a seek) the picture slews to it over a moment of real time and never cuts.
  let shown = null, last = -Infinity, lastT = null, drawn = null, cost = 0, dirty = true, sharp = false, ui, disposed = false, busy = false, sight = null, frames = 0, thinned = 1;
  const shots = () => shotsAt(game, clock.t).filter(s => s.asset === source.id).length;
  // a commercial vendor shows a browse-quality preview while the pass is tasked; the full image is delivered later
  // (a vendor's satellite is never the operator's to look through at full quality: on the way to a target as on it)
  const preview = look => look.commercial || (orbital && !source.national) ? {...look, gsd: Math.max(look.gsd * 5, 2.6)} : look;
  const size = () => ui.size();
  const read = t => sightOf(world, game.sim, source, t, {selected: current, pan, field, size: size()});

  function status(t, s) {
    if (orbital) {
      const down = satelliteStatus(world, game.sim, source, t);
      if (down.down) return `${down.why} · until ${dtg(down.until)}`;
      // (the rules can find a target in reach a fraction of a second either side of the pass's rounded times)
      if (s?.chosen) return `In access of ${s.chosen.pir.id} · ${Math.max(0, Math.ceil((s.chosen.look.pass || s.aim.pass).end - t))} s left`;
      if (s?.aim.phase === 'approach') return `Slewing to ${s.aim.cue.id} · access in ${Math.max(0, Math.ceil(Math.max(s.aim.pass.start, s.aim.cue.issued) - t))} s`;
      if (s?.aim.phase === 'hold') return `On ${s.aim.cue.id} · access opening`;
      return s?.aim.phase === 'release' ? 'Returning to the ground track' : 'Automatic orbit · looking along the ground track';
    }
    const at = aircraftAt(game.sim, source.id, t);
    if (!at || at.lost) return 'Aircraft lost';
    const pir = at.pir ? ` · ${at.pir}` : '';
    // an aircraft with a fuel limit: the operator needs to know how long the picture will last
    const leave = at.phase === 'station' ? fuelLimit(source, at.launchedAt, at) : null;
    if (leave != null) return `On station${pir} · fuel until ${dtg(leave)}`;
    return {parked: `Parked at ${source.home.name}`, turnaround: `Turning round until ${dtg(at.readyAt)}`, repair: `In repair until ${dtg(at.readyAt)}`,
      transit: `En route${pir} · ETA ${at.eta ? dtg(at.eta) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off orbit'}`,
      hold: `Turned away${pir} · holding outside the ring`, holding: `Holding · ${source.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · recovering to base' : 'Returning to base'}[at.phase] || '';
  }
  // The reason there is no picture at all: the collector itself is not looking.
  function none(t) {
    if (orbital) { const s = satelliteStatus(world, game.sim, source, t); return s.down ? [reasonText[s.code][0], `${s.why}. Back at ${dtg(s.until)}.`] : null; }
    const probe = aircraftAt(game.sim, source.id, t);
    if (!probe || probe.lost) return reasonText.lost;
    if (!probe.airborne) return [status(t), 'Task the aircraft from the map to launch it.'];
    if (probe.damaged) return reasonText.damaged;
    return null;
  }
  function nextAccess(t) {
    if (!orbital) return '';
    let best = null;
    for (const pir of game.sim.pirs.filter(p => p.issued <= t)) for (const pass of passesFor(world, source, pir)) if (pass.start > t && (!best || pass.start < best.pass.start)) best = {pass, pir};
    return best ? `Next access: ${best.pir.id} at ${dtg(best.pass.start)}, elevation ${Math.round(best.pass.maxElevation)}°` : 'No further access to an open requirement today';
  }

  // The record of a view for the measuring tool's arithmetic: what groundPoint() needs to turn a place in the
  // picture into a place on the ground.
  const metaOf = v => ({extent: v.extent, crop: {zoom: v.zoom, x: 0, y: 0, ...size()}, orbital, mode: v.mode, azimuth: v.azimuth, elevation: v.elevation});
  // Move the picture toward the true aim. Returns the view to draw and whether it has arrived.
  function follow(s, now, t) {
    const dt = Math.min(.25, Math.max(0, (now - last) / 1000)), truth = s.at;
    if (!shown) shown = {at: truth, field: s.field, truth};
    const gap = km(shown.at, truth), jumped = km(shown.truth, truth);
    // Ordinary flight moves the aim a small part of the field between frames and the picture simply shows it.
    // A leap of most of a field is followed, not cut to.
    if (!shown.slewing && jumped * 1000 > .75 * s.field) shown.slewing = true;
    if (shown.slewing) {
      const k = 1 - Math.exp(-dt / SETTLE), reach = Math.min(gap, TRAIL_KM);
      const from = gap > TRAIL_KM ? toward(truth, shown.at, TRAIL_KM) : shown.at;
      shown.at = toward(from, truth, reach * k);
      shown.field = Math.exp(Math.log(shown.field) + (Math.log(s.field) - Math.log(shown.field)) * k);
      if (km(shown.at, truth) * 1000 < .004 * s.field && Math.abs(Math.log(shown.field / s.field)) < .01) shown.slewing = false;
    }
    if (!shown.slewing) { shown.at = truth; shown.field = s.field; }
    shown.truth = truth;
    if (!shown.slewing) return {arrived: true, view: s.view, look: s.look};
    // on the way: the look at the ground now under the sensor, framed as wide as the slew is showing
    const shape = Math.min(4, 3 * size().width / size().height), extent = Math.max(s.extent, shown.field * 4 / shape);
    const look = {...s.look, ...lookFrom(world, source, s.aim.from, s.look.mode, shown.at, t, s.profile), gsd: s.look.gsd};
    return {arrived: false, look, view: {...s.view, ...look, at: shown.at, extent, zoom: extent * shape / (4 * shown.field)}};
  }

  // Lay out the scenes the sensor will want before it wants them: those round the aim, and the target of the
  // next cue, so that arriving on a target never waits for it to be built. Done between frames, once for each.
  const foreseen = new Set();
  function foresee(s, t) {
    let next = s.aim.cue;
    if (!next && orbital) for (const pir of game.sim.pirs) for (const pass of passesFor(world, source, pir)) if (pass.end > t && pass.start - t < 900 && pir.issued <= pass.end) next ??= pir;
    const want = s.view.scenes.filter(x => !foreseen.has(x.pir.id + x.ccd) && (km(x.pir, s.at) < 70 || next && km(x.pir, next) < 70));
    if (!want.length) return;
    for (const x of want) foreseen.add(x.pir.id + x.ccd);
    setTimeout(() => { if (!disposed) view.prepare(want); }, 0);
  }

  function update(now, force = false) {
    if (disposed) return;
    if (!force && now - last < 30) return;
    const t = clock.t, base = {t, playing: clock.playing, rate: clock.rate, shots: shots()};
    const blank = (title, detail) => { sight = null; shown = null; drawn = null; last = now; lastT = t; dirty = false; sharp = true; ui.update({...base, targets: 0, status: status(t), frame: null, emptyTitle: title, emptyDetail: detail}); };
    const gone = none(t);
    if (gone) return blank(...gone);
    let s = read(t);
    if (!s.ok) return blank(...reasonText.ground);
    // The sensor has gone to another requirement (a new access, the end of one): the operator's steering and
    // zoom belonged to the last one. The selection follows the sensor.
    const cue = s.aim.cue?.id || null;
    if (cue !== cued) { cued = cue; if (pan.x || pan.z || field != null) { pan = {x: 0, z: 0}; field = null; s = read(t); } }
    if (s.chosen) current = s.chosen.pir.id;
    sight = s;
    foresee(s, t);
    const on = follow(s, now, t), {pir} = s.chosen || {}, look = on.look, radar = isRadar(look.mode), arrived = on.arrived;
    const picture = {...on.view, ...preview(look), at: on.view.at}, meta = metaOf(picture);
    // How far the picture has slid since it was last drawn, in pixels. A sensor holding a target is redrawn
    // four times a second of the watch, for the sea and the cloud; one that is moving is redrawn as it moves.
    const pixel = groundScale(meta.extent, meta.crop), slid = drawn ? km(drawn.at, picture.at) * 1000 / pixel : Infinity;
    const key = [Math.floor(t * 4), clock.playing, clock.rate, current, s.targets.length, base.shots, busy, picture.zoom.toFixed(4), picture.extent, !!pir].join('/');
    if (!force && !dirty && sharp && arrived && slid < .5 && key === drawn?.key) { lastT = t; return; }
    // a picture on the move that the machine cannot keep up with is drawn with fewer pixels; a still one never is
    const draft = (slid > 2 || !arrived) && cost > BUDGET ? Math.max(.4, Math.sqrt(BUDGET / cost)) : 1;
    const steered = !!(pan.x || pan.z || field != null);
    const data = [`<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `GSD <b>${picture.gsd.toFixed(2)} m</b> ${TIER_TEXT[tierOf(picture.gsd)]}`,
      `NIIRS <b>${(5 - 3.32 * Math.log10(picture.gsd / .63)).toFixed(1)}</b>`, `EL <b>${Math.round(look.elevation)}°</b>`, `AZ <b>${String(Math.round(look.azimuth)).padStart(3, '0')}°</b>`,
      `SLANT <b>${Math.round(look.slantKm)} km</b>`, radar ? 'CLOUD <b>n/a</b>' : `CLOUD <b>${pct(look.cloudField)}</b> · CFLOS <b>${pct(look.cflos)}</b>`,
      radar ? '' : `SUN <b>${Math.round(look.sun)}°</b>`, `AIM <b>${place(picture.at)}</b>`].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    const notice = !pir ? '' : look.commercial ? `Commercial order: browse preview only. Full resolution is delivered ${Math.round(look.latency / 3600)} h after collection.`
      : look.dark ? 'No daylight at the target: an optical sensor has nothing to image.'
      : look.dazzle ? 'Sensor dazzled: a ground laser is in the optics.' : look.jam ? 'Radar jammed: noise in the receive band.' : look.latency ? 'Exploitation backlog: this image is delivered six hours late.' : '';
    const stormy = !pir && !orbital && lookAt(world, game.sim, source, world.pirs[0], t).reason === 'weather';
    const why = busy ? 'Saving the exposure…' : !arrived ? 'Slewing…' : pir ? '' : stormy ? reasonText.weather[1]
      : s.aim.cue && s.aim.phase !== 'release' ? (orbital ? `${s.aim.cue.id} is not yet in access` : `${s.aim.cue.id} is not yet in reach of the sensor`) : '';
    // how much of the picture an exposure records: the site frame, when the field shown is wider than that
    const across = pixel * meta.crop.width, shape = Math.min(4, 3 * meta.crop.width / meta.crop.height), exposure = pir ? Math.min(1, pir.extent_m * shape / 4 / across) : 0;
    const from = performance.now();
    ui.update({...base, targets: s.targets.length, status: status(t, s), mode: look.mode, data, notice, warn: !!(pir && (look.dark || look.dazzle || look.jam)),
      target: pir ? `${pir.id} · ${pir.title}` : '', seeking: s.aim.cue ? `${s.aim.phase === 'release' ? 'Leaving' : 'Cueing'} ${s.aim.cue.id}` : orbital ? 'Ground track' : 'Looking ahead',
      frame: box => view.frame(picture, t, box, {draft}), canShoot: !!pir && !busy && arrived, why, steered, exposure, close: !!pir && pir.extent_m * shape / 4 / across > 2.5,
      level: Math.max(0, Math.min(1, Math.log(s.widest / across) / (Math.log(s.widest / s.narrowest) || 1))), fieldText: fieldText(across),
      north: radar || orbital ? 0 : -(look.azimuth + 180), metres: radar || orbital ? pixel : null,
      condition: pir ? `${pir.id} · ${pir.question}` : s.aim.cue && s.aim.phase !== 'release' ? `${s.aim.cue.id} · ${s.aim.cue.question}` : nextAccess(t)});
    cost = cost ? .6 * cost + .4 * (performance.now() - from) / (draft * draft) : performance.now() - from;
    last = now; lastT = t; dirty = false; sharp = draft === 1; drawn = {at: picture.at, key}; frames++; thinned = draft;
  }

  // ---- the operator's hands
  function steer({from, to}) {
    if (!sight) return;
    // the ground that was under the pointer stays under it
    const meta = metaOf(sight.view), a = groundPoint(meta, from.u, from.v), b = groundPoint(meta, to.u, to.v);
    pan = {x: sight.steer.x + a.x - b.x, z: sight.steer.z + a.z - b.z};
    pan = read(clock.t).steer;                            // as far as the sensor is allowed to go
    dirty = true; update(performance.now());
  }
  function zoom({factor, level, u, v}) {
    if (!sight) return;
    const s = sight, before = s.field;
    const next = level != null ? s.widest * (s.narrowest / s.widest) ** Math.max(0, Math.min(1, level)) : before / factor;
    field = Math.max(s.narrowest, Math.min(s.widest, next));
    if (u != null && field !== before) {
      // zoom about the pointer: the ground under it stays there
      const g = groundPoint(metaOf(s.view), u, v), k = 1 - field / before;
      pan = {x: s.steer.x + g.x * k, z: s.steer.z + g.z * k};
    }
    const now = read(clock.t);
    pan = now.steer;
    if (shown) shown.field = now.field;                   // the operator's own zoom is not a slew: show it at once
    dirty = true; update(performance.now());
  }
  function reset() { pan = {x: 0, z: 0}; field = null; dirty = true; if (shown) shown.slewing = true; update(performance.now(), true); }

  async function expose() {
    if (!sight?.chosen || busy || shown?.slewing) return;
    if (canRecord && !canRecord()) { onNotice?.('You are reviewing the past. Return to the latest time to take an exposure.', true); return; }
    const t = clock.t, s = read(t), live = size(), shot = {width: SHOT_WIDTH, height: Math.round(SHOT_WIDTH * live.height / live.width)};
    if (!s.chosen) return;
    // The exposure belongs to the requirement whose evidence it shows. That is the one the sensor is cued to
    // unless the operator has steered onto another that is also in reach; a frame that shows none of any is a
    // picture of the sea, kept against the cued requirement and worth nothing.
    const offer = x => {
      const offset = toLocal(x.pir, s.at), own = x.pir.id === s.chosen.pir.id;
      const look = own ? s.look : sightOf(world, game.sim, source, t, {selected: x.pir.id, pan: offset, field: s.field, size: live}).look;
      const frame = exposureFrame(s, x.pir, shot);
      return {pir: x.pir, look, offset, frame, view: {...s.view, ...look, at: s.at, ...frame, flare: look.dazzle ? {lat: x.pir.lat, lon: x.pir.lon} : null}};
    };
    let taken = offer(s.chosen), seen = view.visible(taken.view, t, shot, taken.pir);
    if (!seen) for (const other of s.targets) {
      if (other.pir.id === taken.pir.id) continue;
      const candidate = offer(other);
      if (candidate.look.at && km(candidate.look.at, s.at) > .05) continue;       // that requirement's sensor limits do not let it look here
      const share = view.visible(candidate.view, t, shot, other.pir);
      if (share > seen) { taken = candidate; seen = share; }
    }
    const {pir, look} = taken, id = game.nextId('IMG');
    // a commercial vendor can pre-empt an order: one draw for each pass, however often the shutter is pressed
    const bumped = !!look.commercial && roll(world.seed, `bump:${source.id}:${pir.key}:${look.pass?.start}`) < (source.bump_risk || 0);
    const record = {id, t, asset: source.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
      sun: look.sun, cloud: look.cloud, cflos: look.cflos, dark: !!look.dark, orbital, extent: pir.extent_m, crop: {zoom: taken.frame.zoom, x: 0, y: 0, ...shot},
      fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0), commercial: !!look.commercial, bumped,
      visible: bumped ? 0 : seen};
    // where the sensor was aimed, when the operator had steered it off the target: the measuring tool needs it
    if (Math.hypot(taken.offset.x, taken.offset.z) > .01) record.aim = {x: Math.round(taken.offset.x * 100) / 100, z: Math.round(taken.offset.z * 100) / 100};
    if (bumped) {
      game.addShot(record);
      onNotice?.(`${source.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`, true);
      update(performance.now(), true);
      return;
    }
    busy = true;
    update(performance.now(), true);
    const image = view.frame(taken.view, t, shot), copy = document.createElement('canvas');
    copy.width = image.width; copy.height = image.height;
    copy.getContext('2d').drawImage(image, 0, 0);
    const stored = await saveImage(world, id, copy);
    if (disposed) return;
    game.addShot(record);
    busy = false;
    onShutter?.(record, copy, stored);
    update(performance.now(), true);
  }

  ui = mountViewfinder(shell, {
    source: source.name, sourceType: source.roster?.type || source.type || '', mode: orbital ? source.sensor : 'EO',
    onExit, onTask: orbital ? undefined : onTask, onSource: () => onSource?.(current),
    onTime: action => { adjustPlayback(clock, action); onPlayback?.(); update(performance.now(), true); },
    onCycle: dir => {
      const ids = (sight?.targets || []).map(x => x.pir.id);
      if (ids.length) current = ids[(Math.max(0, ids.indexOf(current)) + ids.length + dir) % ids.length];
      pan = {x: 0, z: 0}; field = null; dirty = true; update(performance.now(), true);
    },
    onZoom: zoom, onSteer: steer, onReset: reset, onResize: () => { dirty = true; if (ui) update(performance.now(), true); },
    onShutter: () => { expose(); },
  });
  update(performance.now(), true);
  return {update, target: () => current, sight: () => sight, shown: () => shown, steer, zoom, reset, stats: () => ({frames, cost, draft: thinned}),
    dispose() { disposed = true; ui.dispose(); view.dispose(); }};
}
export {periodOf};
