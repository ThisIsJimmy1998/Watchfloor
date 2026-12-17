// One sitting at a collector's sensor. The sensor is always pointed somewhere: along the ground track, on its
// way to a target, on the target, or wherever the operator has steered it from there, and the console shows
// that point of the one continuous world with everything acting on the look (cloud, sun, range, dazzle,
// jamming, deception). The shutter turns what is in front of the sensor into a recorded exposure with its
// picture saved; what the exposure is worth is the rules' business.
import {previewPace} from './preview-pace.js';
import {collectorTask} from './tasking-ui.js';
import {mountViewfinder} from './viewfinder.js';
import {createSensorView, groundScale, groundPoint, projectorOf} from './sensor-view.js';
import {saveImage} from './library.js';
import {conditions} from './weather-visuals.js';
import {adjustPlayback, clockText} from './timeline.js';
import {dtg, roll, pct, km, toward} from './geo.js';
import {isSatellite, MODE_TEXT, MODE_SHORT, TIER_TEXT, tierOf, isRadar, passesFor, sensorsOf, modeOptions} from './sensors.js';
import {lookAt, aircraftAt, satelliteStatus, shotsAt, fuelLimit, span, crewAt} from './game.js';
import {exposureOf, lookFrom, toLocal, toGeo, canGaze, gazeAt, FREE} from './sensor-aim.js';
// (the sight of every collector, with an aircraft's own sight from its field while it is on or near it)
import {sightOf, fieldWords, noPicture, aheadOf} from './blue-sight.js';
import {horizonDip, LIMITS} from './sensor-horizon.js';
import {truthAt, dtgOf, STOPPED_KN} from './tracks.js';
import {destination} from './geo.js';

const reasonText = {
  ground: ['On the ground', 'Task the aircraft to launch it.'],
  weather: ['Orbit untenable', 'Severe convection: no stable orbit.'],
  damaged: ['Sensor lost', 'Battle damage: sensor turret lost. RTB.'],
  lost: ['Aircraft lost', 'Shot down.'],
  downlink: ['No downlink', 'Downlink jammed.'],
  offline: ['Payload offline', 'Payload taken offline by the operator.'],
  manoeuvre: ['Unavailable', 'Collision-avoidance manoeuvre; cannot image.'],
  preempted: ['Unavailable', 'Retasked to a higher-priority national requirement outside the theater.'],
};
const SHOT_WIDTH = 1920;
const SETTLE = .22;            // seconds (of the wall clock) in which the picture closes most of the way onto a new aim
const TRAIL_KM = 1500;         // the picture never trails the sensor by more than this, however fast the watch is run
const GAZE_SETTLE = .28;       // seconds (of the wall clock) in which the turret swings most of the way to where it is asked to look
const MARK_WITHIN = 30;        // seconds of the watch after an exposure in which its fix can be marked on the live picture
const fieldText = m => m >= 10000 ? Math.round(m / 1000) + ' km' : m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m';
const place = p => `${Math.abs(p.lat).toFixed(3)}°${p.lat >= 0 ? 'N' : 'S'} ${Math.abs(p.lon).toFixed(3)}°${p.lon >= 0 ? 'E' : 'W'}`;

export function startCamera(shell, {world, game, clock, quality, cache}, source, {preferred, onExit, onMenu, onSource, onTask, onShutter, onNotice, onPlayback, canRecord, onFix, ahead: openAhead = false}) {
  const orbital = isSatellite(source);
  const view = cache ? cache.get(world) : createSensorView(world);
  const pace = previewPace(view.context(), quality === 'balanced');
  // What the operator has set: the target chosen among those in reach, the steering off the cued point in
  // metres, and the field asked for (null: the sensor frames its own target).
  let current = preferred || null, pan = {x: 0, z: 0}, field = null, cued = null;
  // The turret's free look, when the operator has lifted it off the target: where it is asked to point ({yaw,
  // pitch, fov} in degrees) and where it is pointing now. It swings from one to the other and never cuts.
  let gaze = null, gazing = null, homing = false, locked = false;
  // What is on the glass. It follows the sensor's true aim; when the aim leaps (another target, a held clock
  // released at speed, a seek) the picture slews to it over a moment of real time and never cuts.
  let shown = null, last = -Infinity, lastT = null, drawn = null, dirty = true, sharp = false, ui, disposed = false, busy = false, sight = null, frames = 0, thinned = 1;
  const shots = () => shotsAt(game, clock.t).filter(s => s.asset === source.id).length;
  // a commercial vendor shows a browse-quality preview while the pass is tasked; the full image is delivered later
  // (a vendor's satellite is never the operator's to look through at full quality: on the way to a target as on it)
  const preview = look => look.commercial || (orbital && !source.national) ? {...look, gsd: Math.max(look.gsd * 5, 2.6)} : look;
  const size = () => ui.size();
  // The sensor the operator has chosen among those the collector carries, or null: the one it opens on (its
  // camera, and its infrared camera in the dark). It is the console's own state, like the steering; what it
  // decides is the mode of the look, and so of any exposure taken, which the exposure records.
  let mode = null;
  const read = t => sightOf(world, game.sim, source, t, {selected: current, pan, field, size: size(), mode, gaze: locked ? {...gazing, locked} : gazing, airfield: true});
  // What the collector carries, for the control: each sensor usable or not against what the sensor is cued to.
  function sensorsNow(s, t) {
    if (orbital || sensorsOf(source).length < 2) return [];
    const at = aircraftAt(game.sim, source.id, t), pir = s.chosen?.pir || (s.aim.cue && s.aim.phase !== 'release' ? s.aim.cue : null);
    return modeOptions(world, source, at, at.profile, pir && {...pir, isar_target: pir.isar_identifies}, t).map(o => ({...o, on: o.mode === s.look.mode}));
  }
  // Choose a sensor by name, or step to the next that can be used (`next`). Choosing the one the collector
  // would be using anyway hands the choice back to it.
  function setMode({to = null, next = false} = {}) {
    if (!sight) return;
    const list = sensorsNow(sight, clock.t), usable = list.filter(o => o.ok);
    const pick = next ? usable[(usable.findIndex(o => o.on) + 1) % (usable.length || 1)] : list.find(o => o.mode === to);
    if (!pick || pick.on) return;
    if (!pick.ok) { onNotice?.(`${MODE_SHORT[pick.mode]} cannot be used here: ${pick.why}.`, true); return; }
    if (isRadar(pick.mode)) locked = false;
    mode = pick.usual ? null : pick.mode;
    dirty = true; update(performance.now(), true);
  }

  function status(t, s) {
    if (orbital) {
      const down = satelliteStatus(world, game.sim, source, t);
      if (down.down) return `${down.why} · until ${dtg(down.until)}`;
      // (the rules can find a target in reach a fraction of a second either side of the pass's rounded times)
      if (s?.chosen) return `In access · ${s.chosen.pir.id} · ${Math.max(0, Math.ceil((s.chosen.look.pass || s.aim.pass).end - t))} s left`;
      if (s?.aim.phase === 'approach') return `Slewing to ${s.aim.cue.id} · access in ${Math.max(0, Math.ceil(Math.max(s.aim.pass.start, s.aim.cue.issued) - t))} s`;
      if (s?.aim.phase === 'hold') return `On ${s.aim.cue.id} · access opening`;
      return s?.aim.phase === 'release' ? 'Returning to the ground track' : 'Automatic orbit · looking along the ground track';
    }
    const at = aircraftAt(game.sim, source.id, t);
    if (!at || at.lost) return 'Aircraft lost';
    // on its field, taking off or landing: what the aircraft is doing there, in plain words (blue-flight.js)
    const doing = fieldWords(world, game.sim, source, t);
    const task = collectorTask(world, game, source, t, at);
    if (task?.stage === 'pending') return `${task.pir} · ${task.detail}`;
    if (task?.stage === 'recall') return task.detail;
    if (doing) return task?.pir ? `${task.pir} · ${doing}` : doing;
    const pir = at.pir ? ` · ${at.pir}` : '';
    // an aircraft with a fuel limit: the operator needs to know how long the picture will last
    const leave = at.phase === 'station' ? fuelLimit(source, at.launchedAt, at) : null;
    // on station for a subject under way: what the crew is doing (searching, examining, holding a contact)
    const crew = at.phase === 'station' ? crewAt(game.sim, source.id, t) : null;
    if (crew?.words) return crew.words + (leave != null ? ` · fuel until ${dtg(leave)}` : '');
    if (leave != null) return `On station${pir} · fuel until ${dtg(leave)}`;
    return {parked: `Parked at ${source.home.name}`, turnaround: `Turnaround until ${dtg(at.readyAt)}`, repair: `In repair until ${dtg(at.readyAt)}`,
      transit: `En route${pir} · ETA ${at.eta ? dtg(at.eta) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off orbit'}`,
      hold: `Turned away${pir} · holding outside the ring`, holding: `Holding · ${source.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · RTB' : 'RTB'}[at.phase] || '';
  }
  // The reason there is no picture at all: the collector itself is not looking.
  function none(t) {
    if (orbital) { const s = satelliteStatus(world, game.sim, source, t); return s.down ? [reasonText[s.code][0], `${s.why}. Back at ${dtg(s.until)}.`] : null; }
    const probe = aircraftAt(game.sim, source.id, t);
    if (probe?.lost) {
      const lostAt = game.sim.aircraft.get(source.id).lostAt;
      return ['Feed Lost', source.name + ' · ' + dtg(lostAt).split(' ')[0] + ' ' + clockText(lostAt) + ' UTC'];
    }
    if (!probe) return reasonText.lost;
    // When radar is off near the field, show only the non-recordable taxi view.
    const dark = noPicture(world, game.sim, source, t);
    if (dark) return null;
    if (!probe.airborne && !canGaze(source)) return [status(t), 'Select Task to assign a requirement and launch this aircraft.'];
    if (probe.damaged) return reasonText.damaged;
    return null;
  }
  function nextAccess(t) {
    if (!orbital) return '';
    let best = null;
    for (const pir of game.sim.pirs.filter(p => p.issued <= t)) for (const pass of passesFor(world, source, pir)) if (pass.start > t && (!best || pass.start < best.pass.start)) best = {pass, pir};
    return best ? `Next access: ${best.pir.id} at ${dtg(best.pass.start)}, elevation ${Math.round(best.pass.maxElevation)}°` : 'No further access to an open PIR';
  }

  // The record of a view for the measuring tool's arithmetic: what groundPoint() needs to turn a place in the
  // picture into a place on the ground.
  const metaOf = v => ({extent: v.extent, crop: {zoom: v.zoom, x: 0, y: 0, ...size()}, orbital, mode: v.mode, azimuth: v.azimuth, elevation: v.elevation, radarTrack: v.radarTrack});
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
    // (a subject under way is laid out where it is, which is where the sensor will find it or not)
    const want = s.view.scenes.filter(x => { const where = truthAt(world, x.pir, t); return !foreseen.has(x.pir.id + x.ccd) && (km(where, s.at) < 70 || next && km(where, s.aim.cueAt || next) < 70); });
    if (!want.length) return;
    for (const x of want) foreseen.add(x.pir.id + x.ccd);
    setTimeout(() => { if (!disposed) view.prepare(want); }, 0);
  }

  function update(now, force = false) {
    if (disposed) return;
    const ready = pace.ready(performance.now());
    if (!force && (!ready || now - last < 30)) return;
    const t = clock.t, base = {t, locked, lost: false, free: false, playing: clock.playing, rate: clock.rate, shots: shots()};
    const blank = (title, detail) => { sight = null; shown = null; drawn = null; last = now; lastT = t; dirty = false; sharp = true; ui.update({...base, targets: 0, status: status(t), frame: null, emptyTitle: title, emptyDetail: detail}); };
    const gone = none(t);
    if (gone) { base.lost = gone[0] === 'Feed Lost'; return blank(...gone); }
    const swinging = swing(now);
    if (homing && !swinging) { gaze = gazing = null; homing = false; }     // back on the cued ground: the picture of it takes over
    let s = onField(read(t), t);
    if (!s.ok) return blank(...reasonText.ground);
    // The sensor has gone to another requirement (a new access, the end of one): the operator's steering and
    // zoom belonged to the last one. The selection follows the sensor.
    const cue = s.aim.cue?.id || null;
    if (cue !== cued) { cued = cue; if (pan.x || pan.z || field != null) { pan = {x: 0, z: 0}; field = null; s = read(t); } }
    // a sensor chosen that cannot look at what the collector is now cued to (out of its range, too steep for it) is let go
    if (mode && !gazing && !orbital && s.aim.cue && s.aim.phase !== 'release' && sensorsNow(s, t).some(o => o.mode === mode && !o.ok)) { mode = null; s = read(t); }
    if (s.chosen) current = s.chosen.pir.id;
    sight = s;
    foresee(s, t);
    if (s.free) return around(now, t, base, s, force, swinging);
    if (locked) base.locked = locked = false;
    if (gazing) { gaze = gazing = null; }                 // (the aircraft has no free look any more: it has landed its turret's profile)
    const on = follow(s, now, t), {pir} = s.chosen || {}, look = on.look, radar = isRadar(look.mode), arrived = on.arrived;
    const picture = {...on.view, ...preview(look), at: on.view.at}, meta = metaOf(picture);
    // a laser blinds a patch of the frame being collected, whatever part of it the console is showing
    if (pir) picture.detector = pir.extent_m * Math.min(4, 3 * meta.crop.width / meta.crop.height) / 4;
    // How far the picture has slid since it was last drawn, in pixels. A sensor holding a target is redrawn
    // four times a second of the watch, for the sea and the cloud; one that is moving is redrawn as it moves.
    const pixel = groundScale(meta.extent, meta.crop), slid = drawn ? km(drawn.at, picture.at) * 1000 / pixel : Infinity;
    const track = picture.radarTrack;
    // When the aim is held, motion can still be several pixels at the
    // edge of the frame. Test angular travel across the 360° wrap too.
    const arc = track == null || drawn?.track == null ? 0 :
      Math.abs(Math.sin((track - drawn.track) * Math.PI / 360)) * Math.hypot(meta.crop.width, meta.crop.height);
    const key = [Math.floor(t * 4), clock.playing, clock.rate, current, s.targets.length, base.shots, busy, picture.zoom.toFixed(4), picture.extent, !!pir, look.mode].join('/');
    if (!force && !dirty && sharp && arrived && slid < .5 && arc < .5 && key === drawn?.key) { lastT = t; return; }
    // a picture on the move that the machine cannot keep up with is drawn with fewer pixels; a still one never is
    const active = !arrived || (Math.max(slid, arc) > 2 && (clock.playing || dirty));
    const draft = pace.scale(size(), active);
    const steered = !!(pan.x || pan.z || field != null);
    const est = s.estimate, markable = lastExposure(t);
    const data = [`<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `GSD <b>${picture.gsd.toFixed(2)} m</b> ${TIER_TEXT[tierOf(picture.gsd)]}`,
      `NIIRS <b>${(5 - 3.32 * Math.log10(picture.gsd / .63)).toFixed(1)}</b>`, `EL <b>${Math.round(look.elevation)}°</b>`, `AZ <b>${String(Math.round(look.azimuth)).padStart(3, '0')}°</b>`,
      track != null ? `TRACK UP <b>${String(Math.round(track) % 360).padStart(3, '0')}°</b>` : '',
      `SLANT <b>${Math.round(look.slantKm)} km</b>`, radar ? 'CLOUD <b>n/a</b>' : `CLOUD <b>${pct(look.cloudField)}</b> · CFLOS <b>${pct(look.cflos)}</b>`,
      radar ? '' : `SUN <b>${Math.round(look.sun)}°</b>`, `AIM <b>${place(picture.at)}</b>`,
      // a subject under way: what the sensor is cued to is an estimate, this old and good to this
      est ? `EST <b>${est.datum.kind === 'fix' ? 'fix' : est.datum.kind === 'contact' ? 'crew\'s contact' : est.report?.kind === 'reckoned' ? 'reckoning' : est.report?.kind === 'sighting' ? 'sighting' : 'report'} of ${dtgOf(est.datum.at).slice(3)}</b> · ${est.datum.kind === 'contact' ? Math.round(est.age / 60) + ' min' : (est.age / 3600).toFixed(1) + ' h'} old · within <b>${Math.round(est.radiusKm)} km</b>` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    const notice = !pir ? '' : look.commercial ? `Commercial order: browse preview only; full resolution ${Math.round(look.latency / 3600)} h after collection.`
      : look.dark ? (orbital ? 'No daylight at target: EO cannot image.' : 'No daylight at target: daylight camera cannot image. M changes sensor.')
      : look.dazzle ? 'Sensor dazzled by ground laser.' : look.jam ? 'Radar jammed: noise in the receive band.' : look.latency ? `PED backlog: delivery ${span(look.latency)} late.` : '';
    const stormy = !pir && !orbital && lookAt(world, game.sim, source, world.pirs[0], t).reason === 'weather';
    const why = busy ? 'Saving the exposure…' : !arrived ? 'Slewing…' : pir ? '' : stormy ? reasonText.weather[1]
      : s.aim.cue && s.aim.phase !== 'release' ? (orbital ? `${s.aim.cue.id} is not yet in access` : `${s.aim.cue.id} not yet in sensor reach`) : '';
    // How much of the picture an exposure records. The sensor collects the site frame round the aim whatever the
    // zoom: wider than that, a box marks it; closer, the picture is a look inside it.
    const across = pixel * meta.crop.width, shape = Math.min(4, 3 * meta.crop.width / meta.crop.height), site = pir ? pir.extent_m * shape / 4 : 0, exposure = pir ? site / across : 0;
    const from = performance.now();
    const pointing = !orbital && !radar && canGaze(source) ? gazeAt(s.aim.from, picture.at, across) : null;
    ui.update({...base, targets: s.targets.length, status: status(t, s), mode: look.mode, sensors: sensorsNow(s, t), canAhead: !!pointing, canLock: !orbital && canGaze(source),
      pitch: pointing?.pitch, pitchTo: null, yaw: pointing?.yaw, yawTo: null, data, notice, warn: !!(pir && (look.dark || look.dazzle || look.jam)),
      target: pir ? `${pir.id} · ${pir.title}` : '', seeking: s.aim.cue ? `${s.aim.phase === 'release' ? 'Leaving' : 'Cueing'} ${s.aim.cue.id}` : orbital ? 'Ground track' : 'Looking ahead',
      frame: (box,destination) => view.frame(picture, t, box, {draft,destination}), canShoot: !!pir && !busy && arrived, why, steered, exposure, collects: pir && exposure > 1.03 ? fieldText(site) : '', off: !!(pan.x || pan.z),
      level: Math.max(0, Math.min(1, Math.log(s.widest / across) / (Math.log(s.widest / s.narrowest) || 1))), fieldText: fieldText(across),
      cue: est ? cueGraphics(est, picture, meta) : null, canMark: !!markable && arrived && !busy, moving: !!est,
      north: track != null ? -track : radar || orbital ? 0 : -(look.azimuth + 180), metres: radar || orbital ? pixel : null,
      condition: pir ? `${pir.id} · ${pir.question}` : s.aim.cue && s.aim.phase !== 'release' ? `${s.aim.cue.id} · ${s.aim.cue.question}` : nextAccess(t)});
    pace.submitted(from,active);
    last = now; lastT = t; dirty = false; sharp = draft === 1; drawn = {at: picture.at, key, track}; frames++; thinned = draft;
  }

  // ---- On the field. While an aircraft is on the ground or on its drawn path near its base (blue-sight.js: a sight
  // that is `forced`) the picture is the free look from its turret, ahead unless the operator has turned it. Coming
  // home, the turret swings up from the ground it was on to the way ahead; leaving, the look ahead carries on as the
  // turret's own free look when the drawn path joins the rules' route, so that neither moment is a cut.
  let fielded = null;
  function onField(s, t) {
    if (s.ok && s.forced) {
      if (!fielded && !gaze && sight && !sight.free && shown && !isRadar(sight.look.mode)) {
        gazing = gazeAt(sight.aim.from, shown.at, shown.field); gazing.fov = Math.min(LIMITS.wide, gazing.fov);
        gaze = aheadOf(s.flight, size()); homing = true; s = read(t);
      }
      fielded = {yaw: s.free.yaw, pitch: s.free.pitch, fov: s.free.fov, mode: s.look.mode};
      return s;
    }
    if (fielded) {
      const was = fielded; fielded = null;
      if (s.ok && canGaze(source) && (!gaze || (locked && !s.free))) {
        gaze = gazing = {yaw: was.yaw, pitch: was.pitch, fov: was.fov};
        let next = read(t);
        // (a collector that opens on its radar keeps the camera it was looking through; M gives the radar back)
        if (!next.free && !mode) { mode = was.mode; next = read(t); }
        if (next.free) s = next; else gaze = gazing = null;
      }
    }
    return s;
  }
  // The operator takes the turret in hand on the field: from here it points where it is put.
  function adopt() { if (!gaze && sight?.forced) gaze = gazing = {yaw: sight.free.yaw, pitch: sight.free.pitch, fov: sight.free.fov}; }

  // ---- The free look. Move the turret toward where it is asked to point; says whether it is still on its way.
  function swing(now) {
    if (!gaze) return false;
    if (!gazing) { gazing = {...gaze}; return false; }
    const dt = Math.min(.25, Math.max(0, (now - last) / 1000)), k = 1 - Math.exp(-dt / GAZE_SETTLE);
    const turn = ((gaze.yaw - gazing.yaw) % 360 + 540) % 360 - 180, lift = gaze.pitch - gazing.pitch, lens = Math.log(gaze.fov / gazing.fov);
    if (Math.abs(turn) < .004 * gazing.fov && Math.abs(lift) < .004 * gazing.fov && Math.abs(lens) < .004) { gazing = {...gaze}; return false; }
    gazing = {yaw: gazing.yaw + turn * k, pitch: gazing.pitch + lift * k, fov: gazing.fov * Math.exp(lens * k)};
    return true;
  }
  // The console for a free look: the picture and what the operator needs to know of where the turret points.
  function around(now, t, base, s, force, moving) {
    const free = s.free, look = s.look, hz = s.horizon;
    // (the lens and the gimbal have their stops: what was asked for beyond them is not kept)
    if (gaze && !moving && !homing) gaze = gazing = {yaw: free.yaw, pitch: free.pitch, fov: free.fov};
    const key = [Math.floor(t * 30), clock.playing, clock.rate, free.yaw.toFixed(3), free.pitch.toFixed(3), free.fov.toFixed(4), base.shots, look.mode].join('/');
    if (!force && !dirty && sharp && !moving && key === drawn?.key) { lastT = t; return; }
    const active = moving || clock.playing || (!force && dirty);
    const draft = pace.scale(size(), active);
    const off = ((free.yaw - hz.heading + 540) % 360) - 180, side = Math.abs(off) < 2 ? 'ahead' : Math.abs(off) > 178 ? 'astern' : `${Math.round(Math.abs(off))}° ${off > 0 ? 'right' : 'left'}`;
    const data = [s.airfield ? '<b>FIELD</b> Radar off' : `<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `LOOK <b>${String(Math.round(free.yaw) % 360).padStart(3, '0')}°</b> ${side}`,
      `PITCH <b>${free.pitch >= 0 ? '+' : '−'}${Math.abs(free.pitch).toFixed(1)}°</b>`, `LENS <b>${free.fov < 10 ? free.fov.toFixed(1) : Math.round(free.fov)}°</b>`,
      `ALT <b>${(free.alt / 1000).toFixed(1)} km</b>`, `HDG <b>${String(Math.round(hz.heading) % 360).padStart(3, '0')}°</b>`,
      Number.isFinite(hz.reach) ? `GROUND <b>${Math.round(hz.reach / 1000)} km</b> off` : `HORIZON <b>${Math.round(Math.sqrt(2 * 6371 * free.alt / 1000))} km</b> · dip ${hz.dip.toFixed(1)}°`,
      look.mode === 'EO' ? `SUN <b>${Math.round(look.sun)}°</b>` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    const from = performance.now();
    ui.update({...base, targets: s.targets.length, status: status(t, s), mode: s.airfield ? 'FIELD' : look.mode, sensors: sensorsNow(s, t), canAhead: true, canLock: true, pitch: free.pitch, pitchTo: gaze?.pitch, yaw: free.yaw, yawTo: gaze?.yaw, data, notice: '', warn: false, target: '', seeking: s.airfield ? 'Airfield view' : '',
      frame: (box,destination) => view.frame(s.view, t, box, {draft,destination}), canShoot: false, why: busy ? 'Saving the exposure…' : s.airfield ? 'Airfield view only · radar off' : s.forced ? 'Turret view · nothing to collect at base' : locked ? 'Unlock the camera to return to a target' : 'Shutter available on a target · R returns', steered: true, exposure: 0, collects: '', off: true,
      level: Math.max(0, Math.min(1, Math.log(s.widest / free.fov) / (Math.log(s.widest / s.narrowest) || 1))), fieldText: (free.fov < 10 ? free.fov.toFixed(1) : Math.round(free.fov)) + '°',
      cue: null, canMark: false, moving: false, north: -free.yaw, metres: null, free: true,
      condition: s.aim.cue && s.aim.phase !== 'release' ? `${s.aim.cue.id} · ${s.aim.cue.question}` : nextAccess(t)});
    pace.submitted(from,active);
    last = now; lastT = t; dirty = false; sharp = draft === 1; drawn = {at: s.at, key}; frames++; thinned = draft; shown = null;
  }
  // Lift the turret off whatever it is on, keeping the line of sight it has: the free look starts as the same picture.
  // (`camera`: go over to the camera first if a radar is selected, for the globe's first-person view of the aircraft)
  function liftOff({camera = false} = {}) {
    homing = false;
    if (gaze) return true;
    if (!sight) return false;
    if (!canGaze(source)) { onNotice?.(orbital ? 'Satellite sensor: no view ahead.' : `${source.name}: radar only, no view ahead.`, true); return false; }
    if (isRadar(sight.look.mode)) {
      if (!camera) { onNotice?.('Radar: no view ahead. M selects the camera; H looks ahead.', true); return false; }
      mode = sight.look.sun > FREE.twilight && sensorsOf(source).some(x => x.mode === 'EO') ? 'EO' : sensorsOf(source).some(x => x.mode === 'IR') ? 'IR' : 'EO';
    }
    gazing = gazeAt(sight.aim.from, shown?.at || sight.at, shown?.field || sight.field); gazing.fov = Math.min(LIMITS.wide, gazing.fov); gaze = {...gazing};
    return true;
  }
  // Turn the turret to the way the aircraft is flying, with the horizon in the upper part of the picture.
  function toggleLock() {
    if (orbital || !sight) return;
    if (!locked && !sight.forced && !liftOff({camera:true})) return;
    const fov = sight.free?.fov ?? FREE.ahead;
    locked = !locked;
    // Unlock at the current bearing, even after a long turn.
    gaze = gazing = {yaw: sight.horizon?.heading ?? sight.aim.heading, pitch: 0, fov};
    homing = false;
    dirty = true;
    update(performance.now(), true);
  }

  function ahead({cut = false, camera = false} = {}) {
    if (locked) return;
    // (on the field the turret looks ahead of itself when it is let go)
    if (sight?.forced) { gaze = gazing = null; homing = false; dirty = true; update(performance.now(), true); return; }
    if (!liftOff({camera})) return;
    const box = size(), fov = FREE.ahead, from = sight.aim.from;
    gaze = {yaw: sight.aim.heading, pitch: -(horizonDip(from.alt * 1000) + fov * box.height / box.width / 4), fov};
    if (cut) gazing = {...gaze};
    dirty = true; update(performance.now(), true);
  }
  // Lift or lower the line of sight by a step (+1 up, -1 down), or put it at a pitch ({to: degrees above level}).
  function pitch(dir) {
    if (locked) return;
    adopt();
    if (!liftOff()) return;
    gaze = {...gaze, pitch: Math.max(LIMITS.down, Math.min(LIMITS.up, typeof dir === 'object' ? dir.to : gaze.pitch + dir * Math.max(.02, gaze.fov * .18)))};
    dirty = true; update(performance.now());
  }

  // Small turns stay proportional to the field visible through the lens.
  // Larger turns on the bearing scale take the short way across north.
  function swivel(dir) {
    if (locked) return;
    adopt();
    if (!liftOff()) return;
    const yaw = typeof dir === 'object' ? dir.to : gaze.yaw + dir * Math.max(.02, .24 * gaze.fov);
    gaze = {...gaze, yaw: (yaw % 360 + 360) % 360};
    dirty = true; update(performance.now());
  }

  // The cue as console graphics, for a subject under way: where dead reckoning puts it, the ring it could be out
  // by, the datum it is reckoned from and the circle about the datum that its top speed cannot have left, each
  // as places in the picture. They are drawn over the glass and are no part of the image: an exposure and the
  // desk's redraw of it have none of them. Nothing here knows where the subject is.
  function cueGraphics(est, picture, meta) {
    const project = projectorOf(meta), spot = p => { const l = toLocal(picture.at, p), q = project(l.x, l.z); return q.ahead ? [q.u, q.v] : null; };
    const circle = (centre, radiusKm, n) => Array.from({length: n + 1}, (_, i) => spot(destination(centre, i * 360 / n, radiusKm))).filter(Boolean);
    const way = est.kn < STOPPED_KN ? 'no way on' : `${String(Math.round(est.course) % 360).padStart(3, '0')}° ${Math.round(est.kn)} kt`;
    return {at: spot(est), datum: spot(est.datum), fix: est.datum.kind === 'fix', ring: circle(est, est.radiusKm, 72), far: circle(est.datum, est.farthestKm, 96),
      label: `EST ${way} · ±${Math.round(est.radiusKm)} km`, from: `${est.datum.kind === 'fix' ? 'FIX' : est.datum.kind === 'contact' ? 'CREW\'S CONTACT' : est.report?.kind === 'reckoned' ? 'RECKONED FROM' : est.report?.kind === 'sighting' ? 'SIGHTING' : 'REPORT'} ${dtgOf(est.datum.at).slice(3)}`};
  }
  // The exposure whose fix can be marked on the live picture: this sensor's last on the requirement it is cued
  // to, if that subject is under way, the exposure is in hand and the picture is still that moment's. Later than
  // that the ships have moved on, and the fix is marked on the exploitation desk, on the exposure itself.
  function lastExposure(t) {
    const pir = sight?.chosen?.pir || sight?.aim?.cue;
    if (!pir?.aim) return null;
    const shot = game.log.shots.findLast(x => x.asset === source.id && x.pir === pir.id && !x.bumped);
    return shot && shot.t <= t && t - shot.t <= MARK_WITHIN && shot.availableAt <= t ? shot : null;
  }
  function mark({u, v}) {
    const t = clock.t, shot = lastExposure(t);
    if (!sight || !shot) { onNotice?.('Take an exposure first. Mark a fix within 30 s here, or later on the exploitation desk.', true); return; }
    if (canRecord && !canRecord()) { onNotice?.('Reviewing the past. Return to the latest time to mark a fix.', true); return; }
    const g = groundPoint(metaOf(sight.view), u, v), at = toGeo(sight.at, g.x, g.z);
    const pir = game.sim.pirs.find(p => p.id === shot.pir), centre = shot.aim ? toGeo(shot.ref || pir, shot.aim.x, shot.aim.z) : shot.ref || pir;
    if (km(centre, at) * 1000 > shot.extent * .7) { onNotice?.(`Point outside ${shot.id}'s frame. Mark the fix inside the exposure.`, true); return; }
    const done = game.markFix(shot.id, at, t);
    if (!done.ok) { onNotice?.(done.why, true); return; }
    onNotice?.(`Fix marked on ${shot.id}: ${place(at)}, ${dtg(shot.t)}. Estimate now reckoned from this fix.`);
    onFix?.(done.fix);
    // the cue has moved to the fix: the operator's steering was toward what is now the centre
    pan = {x: 0, z: 0}; dirty = true; update(performance.now(), true);
  }

  // ---- the operator's hands
  function steer({from, to}) {
    if (locked) return;
    if (!sight) return;
    adopt();
    if (gaze) {
      homing = false;
      // a free look turns: what was under the pointer stays under it
      const box = size(), fov = gazing?.fov ?? gaze.fov;
      gaze = {...gaze, yaw: gaze.yaw + (from.u - to.u) * fov, pitch: Math.max(LIMITS.down, Math.min(LIMITS.up, gaze.pitch + (to.v - from.v) * fov * box.height / box.width))};
      gazing = {...gaze, fov};
      dirty = true; update(performance.now());
      return;
    }
    // the ground that was under the pointer stays under it
    const meta = metaOf(sight.view), a = groundPoint(meta, from.u, from.v), b = groundPoint(meta, to.u, to.v);
    // Several input events can arrive while the GPU finishes one picture.
    // Accumulate against the requested aim, even before it reaches the glass.
    pan = {x: pan.x + a.x - b.x, z: pan.z + a.z - b.z};
    pan = read(clock.t).steer;                            // as far as the sensor is allowed to go
    dirty = true; update(performance.now());
  }
  function zoom({factor, level, u, v}) {
    if (!sight) return;
    adopt();
    if (gaze) {
      homing = false;
      const s = sight, wide = s.widest ?? LIMITS.wide, narrow = s.narrowest ?? 1;
      const fov = Math.max(narrow, Math.min(wide, level != null ? wide * (narrow / wide) ** Math.max(0, Math.min(1, level)) : gaze.fov / factor));
      gaze = {...gaze, fov}; if (gazing) gazing = {...gazing, fov};
      dirty = true; update(performance.now());
      return;
    }
    // Successive wheel ticks or keypresses can arrive between drawn frames.
    const s = sight, before = field ?? s.field;
    const next = level != null ? s.widest * (s.narrowest / s.widest) ** Math.max(0, Math.min(1, level)) : before / factor;
    field = Math.max(s.narrowest, Math.min(s.widest, next));
    if (u != null && field !== before) {
      // zoom about the pointer: the ground under it stays there
      const g = groundPoint(metaOf(s.view), u, v), k = 1 - field / before;
      pan = {x: pan.x + g.x * k, z: pan.z + g.z * k};
    }
    const now = read(clock.t);
    pan = now.steer;
    if (shown) shown.field = now.field;                   // the operator's own zoom is not a slew: show it at once
    dirty = true; update(performance.now());
  }
  function reset() {
    if (locked) return;
    pan = {x: 0, z: 0}; field = null; dirty = true;
    if (sight?.forced) { gaze = gazing = null; homing = false; update(performance.now(), true); return; }
    if (gaze && gazing && !homing) {
      // a free look swings back onto the ground the sensor is cued to, and only then gives way to the picture of it
      const home = sightOf(world, game.sim, source, clock.t, {selected: current, size: size()});
      if (home.ok) { gaze = gazeAt(home.aim.from, home.at, home.field); gaze.fov = Math.min(LIMITS.wide, gaze.fov); homing = true; update(performance.now(), true); return; }
    }
    gaze = gazing = null; homing = false;
    if (shown) shown.slewing = true;
    update(performance.now(), true);
  }

  async function expose() {
    if (!sight?.chosen || busy || shown?.slewing) return;
    if (canRecord && !canRecord()) { onNotice?.('Reviewing the past. Return to the latest time to take an exposure.', true); return; }
    const t = clock.t, s = read(t), live = size(), shot = {width: SHOT_WIDTH, height: Math.round(SHOT_WIDTH * live.height / live.width)};
    if (!s.chosen) return;
    // whose target the frame shows, and so whose exposure this is
    const taken = exposureOf(world, game.sim, source, t, s, shot, (v, pir) => view.visible(v, t, shot, pir)), seen = taken.seen;
    const {pir, look} = taken, id = game.nextId('IMG');
    // The record is the frame of ground the sensor collected: the site frame centred on the aim. The picture saved
    // with it is that frame at the size of a screen; the exploitation desk draws any part of it again, from this
    // record, at the sensor's own sharpness.
    // a commercial vendor can pre-empt an order: one draw for each pass, however often the shutter is pressed
    const bumped = !!look.commercial && roll(world.seed, `bump:${source.id}:${pir.key}:${look.pass?.key ?? look.pass?.start}`) < (source.bump_risk || 0);
    const record = {id, t, asset: source.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
      sun: look.sun, cloud: look.cloud, cflos: look.cflos, dark: !!look.dark, orbital, extent: pir.extent_m, crop: {zoom: taken.frame.zoom, x: 0, y: 0, ...shot},
      fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0), commercial: !!look.commercial, bumped,
      visible: bumped ? 0 : seen};
    if (taken.view.radarTrack != null) record.radarTrack = taken.view.radarTrack;
    // a requirement in two parts: the share of its other part's evidence that the same frame shows, where the two lie together
    const mate = pir.parts ? game.sim.pirs.find(p => pir.of ? p.id === pir.of : p.of === pir.id) : null, also = mate && !bumped ? view.visible(taken.view, t, shot, mate) : 0;
    if (also > 0) record.also = also;
    // where the sensor was aimed, when the operator had steered it off the target: the measuring tool needs it
    if (Math.hypot(taken.offset.x, taken.offset.z) > .01) record.aim = {x: Math.round(taken.offset.x * 100) / 100, z: Math.round(taken.offset.z * 100) / 100};
    // a subject under way: the estimate the sensor was cued to, which is the point the record is laid out about
    if (taken.ref) record.ref = {lat: Math.round(taken.ref.lat * 1e6) / 1e6, lon: Math.round(taken.ref.lon * 1e6) / 1e6};
    if (bumped) {
      game.addShot(record);
      onNotice?.(`${source.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`, true);
      update(performance.now(), true);
      return;
    }
    busy = true;
    update(performance.now(), true);
    const image = view.frame(taken.view, t, shot), copy = document.createElement('canvas');
    record.frame = view.frameId();                        // the frame of the world it was drawn in, to draw it again in the same one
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
    // (a collector with one sensor has no control at all)
    sensors: orbital || sensorsOf(source).length < 2 ? [] : sensorsOf(source).map(x => ({mode: x.mode,
      // (an aircraft whose radar has a ship mode and a ground mode: say which is which)
      short: x.mode === 'SAR' && sensorsOf(source).some(y => y.mode === 'ISAR') ? 'Ground radar' : MODE_SHORT[x.mode], label: x.label || MODE_TEXT[x.mode]})), onMode: setMode,
    onExit, onMenu, onTask: orbital ? undefined : onTask, onSource: () => onSource?.(current),
    onTime: action => { adjustPlayback(clock, action); onPlayback?.(action); update(performance.now(), true); },
    onCycle: dir => {
      if (locked) return;
      const ids = (sight?.targets || []).map(x => x.pir.id);
      if (ids.length) current = ids[(Math.max(0, ids.indexOf(current)) + ids.length + dir) % ids.length];
      pan = {x: 0, z: 0}; field = null; dirty = true; update(performance.now(), true);
    },
    onLock: orbital ? null : toggleLock,
    onZoom: zoom, onSteer: steer, onReset: reset, onMark: mark, onAhead: orbital ? undefined : () => ahead(), onPitch: orbital ? undefined : pitch, onYaw: orbital ? undefined : swivel, onResize: () => { dirty = true; if (ui) update(performance.now(), true); },
    onShutter: () => { expose(); },
  });
  update(performance.now(), true);
  if (openAhead && !orbital) ahead({cut: true, camera: true});
  return {update, dismissSpeeds: ui.dismissSpeeds, locked: () => locked, target: () => current, sight: () => sight, shown: () => shown, steer, zoom, reset, mark, expose, ahead, pitch, swivel, gaze: () => gazing && {...gazing}, setMode, sensors: () => sight ? sensorsNow(sight, clock.t) : [], stats: () => ({frames, cost: pace.cost, draft: thinned, ...view.stats()}),
    // The weather under the sensor's aim, for the optional ambient mix: an aircraft's turret hears the place it watches.
    ambience: () => !orbital && sight && !isRadar(sight.look.mode) ? conditions(world, sight.at, clock.t, sight.look.cloudField) : null,
    dispose() {
      if (disposed) return;
      disposed = true;
      pace.dispose();
      ui.dispose();
      if (cache) cache.park(); else view.dispose();
    }};
}
