// One sitting at a collector's sensor. The sensor is always pointed somewhere: along the ground track, on its
// way to a target, on the target, or wherever the operator has steered it from there, and the console shows
// that point of the one continuous world with everything acting on the look (cloud, sun, range, dazzle,
// jamming, deception). The shutter turns what is in front of the sensor into a recorded exposure with its
// picture saved; what the exposure is worth is the rules' business.
import {cameraAccess, INITIAL_CLIMB_SECONDS} from './feed-access.js';
import {geoLibrary} from './geo-tiles.js';
import {previewPace} from './preview-pace.js';
import {collectorTask} from './tasking-ui.js';
import {mountViewfinder} from './viewfinder.js';
import {createSensorView, groundScale, groundPoint, projectorOf} from './sensor-view.js';
import {saveImage} from './library.js';
import {markOf, paintExposure} from './pictures.js';
import {conditions} from './weather-visuals.js';
import {adjustPlayback, clockText, countdownText} from './timeline.js';
import {dtg, roll, pct, km, toward} from './geo.js';
import {isSatellite, MODE_TEXT, MODE_SHORT, TIER_TEXT, tierOf, niirs, isRadar, passesFor, sensorsOf, modeOptions} from './sensors.js';
import {lookAt, aircraftAt, satelliteStatus, shotsAt, fuelLimit, span, crewAt} from './game.js';
import {exposureOf, clampSteer, lookFrom, toLocal, toGeo, canGaze, gazeAt, FREE} from './sensor-aim.js';
// (the sight of every collector, with an aircraft's own sight from its field while it is on or near it)
import {sightOf, fieldWords} from './blue-sight.js';
import {horizonDip, LIMITS} from './sensor-horizon.js';
import {trueAim} from './registration.js';
import {truthAt, dtgOf, STOPPED_KN} from './tracks.js';
import {destination} from './geo.js';

const reasonText = {
  ground: ['On the ground', 'Task the aircraft to launch it.'],
  weather: ['Orbit untenable', 'Severe convection: no stable orbit.'],
  damaged: ['Sensor lost', 'Battle damage. Sensors offline. Returning to base.'],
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

export function startCamera(shell, {world, game, clock, quality, cache}, source, {preferred, onExit, onMenu, onSource, onTask, onShutter, onNotice, onPlayback, canRecord, onFix, ahead: openAhead = false, getAccess = cameraAccess(world, game, clock, source, preferred)}) {
  const orbital = isSatellite(source);
  let view = null, pace = null, feed = null, unavailable = false;
  function canRender() {
    if (disposed || !view) return false;
    const access = getAccess();
    return access.live && feed === access.state;
  }
  function park() {
    if (!view) return;
    pace.dispose();
    if (cache) cache.park(); else view.dispose();
    view = pace = null;
    foreseen.clear();
  }
  // What the operator has set: the target chosen among those in reach, the steering off the cued point in
  // metres, and the field asked for (null: the sensor frames its own target).
  let current = preferred || null, pan = {x: 0, z: 0}, field = null, cued = null;
  // An earlier overlapping access can fill the view while the requested one
  // opens. Keep the operator's choice until that pass, or a manual target change.
  const requested = orbital && preferred && game.sim.pirs.find(p => p.id === preferred);
  let pending = requested && passesFor(world, source, requested).find(p => p.end >= Math.max(clock.t, requested.issued));
  const selection = () => pending ? preferred : current;
  // The turret's free look, when the operator has lifted it off the target: where it is asked to point ({yaw,
  // pitch, fov} in degrees) and where it is pointing now. It swings from one to the other and never cuts.
  let gaze = null, gazing = null, homing = false, locked = false;
  // What is on the glass. It follows the sensor's true aim; when the aim leaps (another target, a held clock
  // released at speed, a seek) the picture slews to it over a moment of real time and never cuts.
  let shown = null, last = -Infinity, blankKey = null, drawn = null, dirty = true, sharp = false, ui, disposed = false, busy = false, sight = null, frames = 0, thinned = 1;
  // A paused watch can receive terrain after its last full-resolution draw.
  // Coalesce that work at the existing camera cadence without moving the
  // watch, delaying native responses or running forever on a stalled tile.
  let refinements = 0;
  function keepFrame(now, sameView, force) {
    if (!sameView || dirty) refinements = 0;
    if (!sameView || force || dirty || !sharp || view?.nativePending?.()) return false;
    // A cold survey can deliver well over 32 separate batches. Gradually
    // combine arrivals while the camera is idle, bounded for cache churn.
    const delay = refinements < 12 ? 100 : refinements < 48 ? 200 : 400;
    if (now - last < delay || refinements >= 128 || !view?.surveyPending?.()) return true;
    refinements++;
    return false;
  }

  const shots = () => shotsAt(game, clock.t).filter(s => s.asset === source.id).length;
  // a commercial vendor shows a browse-quality preview while the pass is tasked; the full image is delivered later
  // (a vendor's satellite is never the operator's to look through at full quality: on the way to a target as on it)
  const preview = look => look.commercial || (orbital && !source.national) ? {...look, gsd: Math.max(look.gsd * 5, 2.6)} : look;
  const size = () => ui.size();
  // The sensor the operator has chosen among those the collector carries, or null: the one it opens on (its
  // camera, and its infrared camera in the dark). It is the console's own state, like the steering; what it
  // decides is the mode of the look, and so of any exposure taken, which the exposure records.
  let mode = null;
  // Input can outrun the rendered picture. Accumulate each drag or wheel
  // tick against the geometry requested by the previous one.
  let pendingAim = null;
  // Let a fallback (e.g. long-range SAR) follow the access decision back
  // to the normal profile as range closes. Manual selections take priority.
  const automaticMode = () => {
    const access = getAccess();
    return feed === 'range' && current === access.pir && !gazing ? access.mode : null;
  };
  const read = t => sightOf(world, game.sim, source, t, {selected: selection(), pan, field, size: size(), mode: mode ?? automaticMode(), gaze: locked ? {...gazing, locked} : gazing, airfield: true, feed});
  // What the collector carries, for the control: each sensor usable or not against what the sensor is cued to.
  function sensorsNow(s, t) {
    if (orbital || sensorsOf(source).length < 2) return [];
    if (s.forced) return sensorsOf(source).map(({mode}) => ({
      mode, on: mode === s.look.mode, ok: !isRadar(mode),
      why: isRadar(mode) ? 'radar is off in the airfield view' : ''
    }));
    const at = aircraftAt(game.sim, source.id, t), pir = s.chosen?.pir || (s.aim.cue && s.aim.phase !== 'release' ? s.aim.cue : null);
    return modeOptions(world, source, at, at.profile, pir && {...pir, isar_target: pir.isar_identifies}, t).map(o => ({...o, on: o.mode === s.look.mode}));
  }
  // Choose a sensor by name, or step to the next that can be used (`next`). Choosing the one the collector
  // would be using anyway hands the choice back to it.
  function setMode({to = null, next = false} = {}) {
    if (!canRender() || !sight) return;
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
      const opens = pending && Math.max(pending.start, requested.issued);
      if (pending && requested.issued <= t && t < opens && s?.chosen) return `${s.chosen.pir.id} in access · ${preferred} in ${countdownText(opens - t)}`;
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
    return {parked: `Parked at ${source.home.name}`, turnaround: `Refueling and maintenance until ${dtg(at.readyAt)}`, repair: `In repair until ${dtg(at.readyAt)}`,
      transit: `En route${pir} · Station ETA ${at.eta ? dtg(at.eta) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off orbit'}`,
      hold: `Turned away${pir} · holding outside the ring`, holding: `Holding · ${source.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · RTB' : at.fuelReturn ? 'RTB for fuel' : 'RTB'}[at.phase] || '';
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
    const jumped = km(shown.truth, truth);
    // A moving cue can outrun the last few metres of a slew indefinitely
    // when the watch is accelerated. Carry the remaining offset along with
    // normal track motion. A new fix or a manual pan is still a new aim.
    if (shown.slewing && !dirty && s.chosen?.pir.aim && s.chosen.pir.id === shown.target &&
        jumped > 0 && jumped * 1000 < .25 * s.field && km(shown.at, shown.truth) < 100) {
      const offset = toLocal(shown.truth, shown.at);
      shown.at = toGeo(truth, offset.x, offset.z);
      // The search radius expands continuously between contact reports.
      // Retain its normal magnification change while closing on the cue.
      if (Math.abs(Math.log(s.field / shown.previousField)) < .15) shown.field *= s.field / shown.previousField;
    }
    const gap = km(shown.at, truth);
    // Ordinary flight moves the aim a small part of the field between frames and the picture simply shows it.
    // A leap of most of a field is followed, not cut to.
    if (!shown.slewing && jumped * 1000 > .75 * s.field) {
      shown.slewing = true;
      shown.automatic = !dirty && (orbital || !!s.chosen?.pir.aim);
    }
    if (shown.slewing) {
      // A normal two-second transition could consume an entire fast-forward
      // pass. Ease between automatic cues faster as playback speeds
      // up. Preserve hand steering, resets and the ordinary 1× transition.
      const speed = shown.automatic && clock.playing ? Math.abs(clock.rate) : 1;
      const response = Math.max(1, Math.sqrt(speed / 4));
      const remaining = s.chosen?.look.pass?.end - t;
      const k = speed > 100 && remaining / speed < .25 ? 1 : 1 - Math.exp(-dt * response / SETTLE);
      const reach = Math.min(gap, TRAIL_KM);
      const from = gap > TRAIL_KM ? toward(truth, shown.at, TRAIL_KM) : shown.at;
      shown.at = toward(from, truth, reach * k);
      shown.field = Math.exp(Math.log(shown.field) + (Math.log(s.field) - Math.log(shown.field)) * k);
      if (km(shown.at, truth) * 1000 < .004 * s.field && Math.abs(Math.log(shown.field / s.field)) < .01) shown.slewing = false;
    }
    if (!shown.slewing) { shown.at = truth; shown.field = s.field; shown.automatic = false; }
    shown.previousField = s.field;
    shown.target = s.chosen?.pir.id;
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
    const session = pace;
    setTimeout(() => { if (session === pace && canRender()) view.prepare(want); }, 0);
  }

  function transitInfo({at, weather}, t) {
    const task = collectorTask(world, game, source, t, at);
    const waiting = !task && at.phase === 'holding';
    const heading = weather ? 'Severe weather' : waiting ? 'Awaiting task' : at.phase === 'station' ? 'On station' : at.phase === 'hold' ? 'Holding' : 'In transit';
    const status = weather ? 'Sensor offline until conditions clear' : 'Sensor offline';
    const pir = task?.pir && game.sim.pirs.find(p => p.id === task.pir);
    const assignment = pir ? [pir.id, pir.title].join(' · ') : '';
    let route = '';
    if (task?.stage === 'pending' || task?.stage === 'recall') route = task.detail;
    else if (at.phase === 'rtb') route = 'Returning to ' + source.home.name;
    else if (waiting) route = 'Select Task to assign a PIR';
    else if (at.phase === 'hold') route = 'Holding outside the ring';
    else if (at.phase === 'station') route = weather ? 'On station' : 'No active PIR in sensor range';
    else if (pir && at.phase === 'transit' && at.eta > t) route = 'Station ETA ' + dtg(at.eta);
    return {heading, status, assignment, route};
  }

  function update(now, force = false) {
    if (disposed) return;
    // Check the flight before throttling. A delayed GPU frame must never
    // hold a picture open beyond wheels-up + 120 s or loss of PIR access.
    const access = getAccess();
    if (feed !== access.state) {
      feed = access.state;
      if (!access.live) park();
      else if (!view && !unavailable) {
        // Start the Unreal camera session when a feed becomes available.
        // Keep the clock and navigation available if creation fails. Retry
        // only when the operator opens a new console.
        try {
          view = cache ? cache.get(world) : createSensorView(world);
          pace = previewPace(view, quality === 'balanced');
        } catch (error) {
          unavailable = true;
          if (cache) cache.clear(); else view?.dispose();
          view = pace = null;
          console.error('Sensor renderer unavailable', error);
        }
      }
      if (!orbital) {
        pendingAim = gaze = gazing = shown = drawn = sight = cued = field = blankKey = null;
        locked = homing = false;
        pan = {x: 0, z: 0};
        current = access.pir;
        mode = null;
      }
      dirty = force = true;
    }
    if (!force && ((pace && !pace.ready(performance.now())) || now - last < 30)) return;
    const t = clock.t, replay = !!canRecord && !canRecord();
    const base = {t, replay, transit: null, duration: world.duration, locked, lost: false, free: false, playing: clock.playing, rate: clock.rate, shots: shots()};
    const blank = (title, detail) => {
      const key = [title, detail, base.transit?.assignment, base.transit?.route, Math.floor(t), base.playing, base.rate, replay, base.shots].join('/');
      if (!force && !dirty && key === blankKey) return;
      blankKey = key;
      pendingAim = sight = shown = drawn = null;
      last = now; dirty = false; sharp = true;
      ui.update({...base, targets: 0, status: '', frame: null, sensors: [], notice: '', emptyTitle: title, emptyDetail: detail});
    };
    if (feed === 'transit') {
      base.transit = transitInfo(access, t);
      return blank(base.transit.heading, base.transit.status);
    }
    const gone = none(t);
    if (gone) { base.lost = gone[0] === 'Feed Lost'; return blank(...gone); }
    if (unavailable) return blank('Sensor unavailable', 'Start the Unreal camera, then reopen this sensor.');
    const library = geoLibrary();
    library.open();
    if (library.state === 'opening') return blank('Loading terrain', 'Preparing the flight view…');
    const swinging = swing(now);
    if (homing && !swinging) { gaze = gazing = null; homing = false; }     // back on the cued ground: the picture of it takes over
    let s = read(t);
    if (!s.ok) return blank(...reasonText.ground);
    if (feed === 'range' && !s.chosen && !s.free) {
      current = access.pir;
      mode = null;
      s = read(t);
    }
    blankKey = null;
    // The sensor has gone to another requirement (a new access, the end of one): the operator's steering and
    // zoom belonged to the last one. The selection follows the sensor.
    const cue = s.aim.cue?.id || null;
    if (cue !== cued) { cued = cue; if (pan.x || pan.z || field != null) { pan = {x: 0, z: 0}; field = null; s = read(t); } }
    // a sensor chosen that cannot look at what the collector is now cued to (out of its range, too steep for it) is let go
    if (mode && !gazing && !orbital && s.aim.cue && s.aim.phase !== 'release' && sensorsNow(s, t).some(o => o.mode === mode && !o.ok)) { mode = null; s = read(t); }
    if (s.chosen) current = s.chosen.pir.id;
    // Discard any residual drag beyond the sensor limit, so reversing
    // direction moves the picture immediately even along a closing orbit.
    if (feed === 'range' && s.chosen) pan = s.steer;
    if (pending && (t > pending.end || s.chosen?.pir.id === preferred)) pending = null;
    pendingAim = null;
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
    const key = [Math.floor(t * 4), base.replay, clock.playing, clock.rate, current, s.targets.length, base.shots, busy, picture.zoom.toFixed(4), picture.extent, !!pir, look.mode].join('/');
    if (keepFrame(now, arrived && slid < .5 && arc < .5 && key === drawn?.key, force)) return;
    // a picture on the move that the machine cannot keep up with is drawn with fewer pixels; a still one never is
    const active = !arrived || (Math.max(slid, arc) > 2 && (clock.playing || dirty));
    const draft = pace.scale(size(), active);
    const steered = !!(pan.x || pan.z || field != null);
    const est = s.estimate, markable = lastExposure(t);
    const data = [`<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `GSD <b>${look.gsd.toFixed(2)} m</b> ${TIER_TEXT[tierOf(look.gsd)]}`,
      picture.gsd > look.gsd ? `PREVIEW <b>${picture.gsd.toFixed(2)} m</b>` : '',
      `NIIRS <b>${niirs(look.gsd).toFixed(1)}</b>`, `EL <b>${Math.round(look.elevation)}°</b>`, `AZ <b>${String(Math.round(look.azimuth) % 360).padStart(3, '0')}°</b>`,
      track != null ? `TRACK UP <b>${String(Math.round(track) % 360).padStart(3, '0')}°</b>` : '',
      `SLANT <b>${Math.round(look.slantKm)} km</b>`, radar ? 'CLOUD <b>n/a</b>' : `CLOUD <b>${pct(look.cloudField)}</b> · CFLOS <b>${pct(look.cflos)}</b>`,
      radar ? '' : `SUN <b>${Math.round(look.sun)}°</b>`, `AIM <b>${place(picture.at)}</b>`,
      // a subject under way: what the sensor is cued to is an estimate, this old and good to this
      est ? `EST <b>${est.datum.kind === 'fix' ? 'fix' : est.datum.kind === 'contact' ? 'crew\'s contact' : est.report?.kind === 'reckoned' ? 'reckoning' : est.report?.kind === 'sighting' ? 'sighting' : 'report'} of ${dtgOf(est.datum.at).slice(3)}</b> · ${est.datum.kind === 'contact' ? Math.round(est.age / 60) + ' min' : (est.age / 3600).toFixed(1) + ' h'} old · within <b>${Math.round(est.radiusKm)} km</b>` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    // A delayed commercial order can also be dark or jammed. Show both
    // the collection constraint and the delivery terms before the shutter.
    const limit = look.dark ? (orbital ? 'Too dark for usable EO' : 'Too dark for EO · Switch sensor')
      : look.dazzle ? 'Laser dazzle' : look.jam ? 'Radar jamming' : '';
    const delivery = look.commercial ? `Commercial preview · delivery in ${span(look.latency)}`
      : look.latency ? `PED backlog · ${span(look.latency)} delay` : '';
    const notice = pir ? [limit, delivery].filter(Boolean).join(' · ') : '';
    const stormy = !pir && !orbital && lookAt(world, game.sim, source, world.pirs[0], t).reason === 'weather';
    const why = busy ? 'Saving the exposure…' : replay ? 'Replay · Return to the latest time to collect' : !arrived ? 'Slewing…' : pir ? '' : stormy ? reasonText.weather[1]
      : s.aim.cue && s.aim.phase !== 'release' ? (orbital ? `${s.aim.cue.id} is not yet in access` : `${s.aim.cue.id} not yet in sensor reach`) : '';
    // How much of the picture an exposure records. The sensor collects the site frame round the aim whatever the
    // zoom: wider than that, a box marks it; closer, the picture is a look inside it.
    const across = pixel * meta.crop.width, shape = Math.min(4, 3 * meta.crop.width / meta.crop.height), site = pir ? pir.extent_m * shape / 4 : 0, exposure = pir ? site / across : 0;
    const from = performance.now();
    const pointing = !orbital && !radar && canGaze(source) ? gazeAt(s.aim.from, trueAim(world, picture.at), across) : null;
    ui.update({...base, targets: s.targets.length, status: status(t, s), mode: look.mode, sensors: sensorsNow(s, t), canAhead: !!pointing, canLock: !orbital && canGaze(source),
      summary: `${look.mode} · GSD ${look.gsd.toFixed(2)} m`,
      pitch: pointing?.pitch, pitchTo: null, yaw: pointing?.yaw, yawTo: null, data, notice, warn: !!(pir && limit),
      target: pir ? `${pir.id} · ${pir.title}` : '', seeking: s.aim.cue ? `${s.aim.phase === 'release' ? 'Leaving' : 'Cueing'} ${s.aim.cue.id}` : orbital ? 'Ground track' : 'Looking ahead',
      frame: (box,destination) => canRender() && view.frame(picture, t, box, {draft,destination,settled: !active && !clock.playing,detail: pace.detail(active)}), canShoot: !!pir && !busy && arrived && !replay, why, steered, exposure, collects: pir && exposure > 1.03 ? fieldText(site) : '', off: !!(pan.x || pan.z),
      level: Math.max(0, Math.min(1, Math.log(s.widest / across) / (Math.log(s.widest / s.narrowest) || 1))), fieldText: fieldText(across),
      cue: est ? cueGraphics(est, picture, meta) : null, canMark: !!markable && arrived && !busy && !replay, moving: !!est,
      north: track != null ? -track : radar || orbital ? 0 : -(look.azimuth + 180), metres: radar || orbital ? pixel : null,
      condition: pir ? `${pir.id} · ${pir.question}` : s.aim.cue && s.aim.phase !== 'release' ? `${s.aim.cue.id} · ${s.aim.cue.question}` : nextAccess(t)});
    pace.submitted(from,active);
    last = now; dirty = false; sharp = draft === 1; drawn = {at: picture.at, key, track}; frames++; thinned = draft;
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
    const key = [Math.floor(t * 30), base.replay, clock.playing, clock.rate, free.yaw.toFixed(3), free.pitch.toFixed(3), free.fov.toFixed(4), base.shots, look.mode].join('/');
    if (keepFrame(now, !moving && key === drawn?.key, force)) return;
    const active = moving || clock.playing || (!force && dirty);
    const draft = pace.scale(size(), active);
    const off = ((free.yaw - hz.heading + 540) % 360) - 180, side = Math.abs(off) < 2 ? 'ahead' : Math.abs(off) > 178 ? 'astern' : `${Math.round(Math.abs(off))}° ${off > 0 ? 'right' : 'left'}`;
    // The rendered eye compensates for ground curvature and the turret mount.
    // The pilot's altitude must stay fixed when the operator pans or pitches.
    const altitude = s.flight?.alt ?? free.alt / 1000;
    const height = s.flight?.ground ? 0 : s.flight?.agl;
    const altText = height != null && height < 150 ? `AGL <b>${Math.round(height)} m</b>` : `ALT <b>${altitude.toFixed(1)} km</b>`;
    const data = [s.airfield ? '<b>FIELD</b> Radar off' : `<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `LOOK <b>${String(Math.round(free.yaw) % 360).padStart(3, '0')}°</b> ${side}`,
      `PITCH <b>${free.pitch >= 0 ? '+' : '−'}${Math.abs(free.pitch).toFixed(1)}°</b>`, `LENS <b>${free.fov < 10 ? free.fov.toFixed(1) : Math.round(free.fov)}°</b>`,
      altText, `HDG <b>${String(Math.round(hz.heading) % 360).padStart(3, '0')}°</b>`,
      Number.isFinite(hz.reach) ? `GROUND <b>${Math.round(hz.reach / 1000)} km</b> off` : `HORIZON <b>${Math.round(Math.sqrt(2 * 6371 * altitude))} km</b> · dip ${horizonDip(Math.max(1, altitude * 1000)).toFixed(1)}°`,
      look.mode === 'EO' ? `SUN <b>${Math.round(look.sun)}°</b>` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    // Announce the end of the launch view without guessing the next
    // opportunity to collect. Clearance to taxi can precede lift by minutes.
    const lift = s.flight?.movement?.lift;
    const why = busy ? 'Saving the exposure…'
      : s.forced && s.flight.phase === 'climb' && lift != null
        ? `Climb view · ${countdownText(lift + INITIAL_CLIMB_SECONDS - t)} left · Shutter unavailable`
      : s.airfield ? 'Airfield view only · radar off'
      : s.forced ? (s.flight.ground ? 'Ground view · Shutter unavailable' : 'Approach view · Shutter unavailable')
      : locked ? 'Unlock the camera to return to a target' : 'Shutter available on a target · R returns';
    const from = performance.now();
    ui.update({...base, targets: s.targets.length, status: status(t, s), mode: s.airfield ? 'FIELD' : look.mode, sensors: sensorsNow(s, t), canAhead: true, canLock: true, summary: `${s.airfield ? 'FIELD' : look.mode} · HDG ${String(Math.round(hz.heading) % 360).padStart(3, '0')}°`,
      pitch: free.pitch, pitchTo: gaze?.pitch, yaw: free.yaw, yawTo: gaze?.yaw, data, notice: '', warn: false, target: '', seeking: s.airfield ? 'Airfield view' : '',
      frame: (box,destination) => canRender() && view.frame(s.view, t, box, {draft,destination,settled: !active && !clock.playing,detail: pace.detail(active)}), canShoot: false, why, steered: true, exposure: 0, collects: '', off: true,
      level: Math.max(0, Math.min(1, Math.log(s.widest / free.fov) / (Math.log(s.widest / s.narrowest) || 1))), fieldText: (free.fov < 10 ? free.fov.toFixed(1) : Math.round(free.fov)) + '°',
      cue: null, canMark: false, moving: false, north: -free.yaw, metres: null, free: true,
      condition: s.aim.cue && s.aim.phase !== 'release' ? `${s.aim.cue.id} · ${s.aim.cue.question}` : nextAccess(t)});
    pace.submitted(from,active);
    // Even a full-resolution pan can have deferred villages. Draw once at rest.
    last = now; dirty = false; sharp = draft === 1 && (!active || clock.playing); drawn = {at: s.at, key}; frames++; thinned = draft; shown = null;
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
    gazing = gazeAt(sight.aim.from, trueAim(world, shown?.at || sight.at), shown?.field || sight.field); gazing.fov = Math.min(LIMITS.wide, gazing.fov); gaze = {...gazing};
    return true;
  }
  // Turn the turret to the way the aircraft is flying, with the horizon in the upper part of the picture.
  function toggleLock() {
    if (!canRender() || orbital || !sight) return;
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
    if (!canRender() || locked) return;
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
    if (!canRender() || locked) return;
    adopt();
    if (!liftOff()) return;
    gaze = {...gaze, pitch: Math.max(LIMITS.down, Math.min(LIMITS.up, typeof dir === 'object' ? dir.to : gaze.pitch + dir * Math.max(.02, gaze.fov * .18)))};
    dirty = true; update(performance.now());
  }

  // Small turns stay proportional to the field visible through the lens.
  // Larger turns on the bearing scale take the short way across north.
  function swivel(dir) {
    if (!canRender() || locked) return;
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
    if (!canRender()) return;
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
    if (!canRender() || locked || !sight) return;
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
    const meta = metaOf((pendingAim || sight).view), a = groundPoint(meta, from.u, from.v), b = groundPoint(meta, to.u, to.v);
    // Several input events can arrive while the GPU finishes one picture.
    // Accumulate against the requested aim, even before it reaches the glass.
    pan = {x: pan.x + a.x - b.x, z: pan.z + a.z - b.z};
    pendingAim = read(clock.t);
    pan = pendingAim.steer;
    dirty = true; update(performance.now());
  }
  function zoom({factor, level, u, v}) {
    if (!canRender() || !sight) return;
    adopt();
    if (gaze) {
      homing = false;
      const s = sight, wide = s.widest ?? LIMITS.wide, narrow = s.narrowest ?? 1;
      const fov = Math.max(narrow, Math.min(wide, level != null ? wide * (narrow / wide) ** Math.max(0, Math.min(1, level)) : gaze.fov / factor));
      if (fov === gaze.fov) return;
      gaze = {...gaze, fov}; if (gazing) gazing = {...gazing, fov};
      dirty = true; update(performance.now());
      return;
    }
    // Successive wheel ticks or keypresses can arrive between drawn frames.
    const s = pendingAim || sight, before = s.field;
    const next = level != null ? s.widest * (s.narrowest / s.widest) ** Math.max(0, Math.min(1, level)) : before / factor;
    const width = Math.max(s.narrowest, Math.min(s.widest, next));
    if (width === before) return;
    field = width;
    const anchor = u != null ? groundPoint(metaOf(s.view), u, v) : null;
    if (anchor) {
      const k = 1 - field / before;
      pan = {x: pan.x + anchor.x * k, z: pan.z + anchor.z * k};
    }
    pendingAim = read(clock.t);
    pan = pendingAim.steer;
    if (anchor) {
      // An oblique camera also rotates as the aim moves. Correct the
      // projected point once with the actual lens and angle of the new view.
      const after = groundPoint(metaOf(pendingAim.view), u, v);
      pan = clampSteer(source, pendingAim.look.mode, {
        x: s.steer.x + anchor.x - after.x,
        z: s.steer.z + anchor.z - after.z,
      }, pendingAim.profile);
      pendingAim.steer = pan;
    }
    if (shown) shown.field = pendingAim.field;
    dirty = true; update(performance.now());
  }
  function reset() {
    if (!canRender() || locked) return;
    pan = {x: 0, z: 0}; field = null; dirty = true;
    if (sight?.forced) { gaze = gazing = null; homing = false; update(performance.now(), true); return; }
    if (gaze && gazing && !homing) {
      // a free look swings back onto the ground the sensor is cued to, and only then gives way to the picture of it
      const home = sightOf(world, game.sim, source, clock.t, {selected: current, size: size(), feed, mode});
      if (home.ok) { gaze = gazeAt(home.aim.from, trueAim(world, home.at), home.field); gaze.fov = Math.min(LIMITS.wide, gaze.fov); homing = true; update(performance.now(), true); return; }
    }
    gaze = gazing = null; homing = false;
    if (shown) { shown.slewing = true; shown.automatic = false; }
    update(performance.now(), true);
  }

  async function expose() {
    if (pendingAim) update(performance.now(), true);
    if (!canRender() || !sight?.chosen || busy || shown?.slewing) return;
    if (canRecord && !canRecord()) { onNotice?.('Reviewing the past. Return to the latest time to take an exposure.', true); return; }
    const t = clock.t, s = read(t), live = size(), shot = {width: SHOT_WIDTH, height: Math.round(SHOT_WIDTH * live.height / live.width)};
    // The clock can advance across an access boundary while the last
    // preview is on the glass. Don't silently expose a different cue.
    if (s.chosen?.pir.id !== sight.chosen.pir.id || s.look.mode !== sight.look.mode) {
      update(performance.now(), true);
      onNotice?.('Sensor view changed before collection. Check the new target and mode.', true);
      return;
    }
    // whose target the frame shows, and so whose exposure this is
    const taken = exposureOf(world, game.sim, source, t, s, shot, (v, pir) => view.visible(v, t, shot, pir)), seen = taken.seen;
    const {pir, look} = taken;
    // The record is the frame of ground the sensor collected: the site frame centred on the aim. The picture saved
    // with it is that frame at the size of a screen; the exploitation desk draws any part of it again, from this
    // record, at the sensor's own sharpness.
    // a commercial vendor can pre-empt an order: one draw for each pass, however often the shutter is pressed
    const bumped = !!look.commercial && roll(world.seed, `bump:${source.id}:${pir.key}:${look.pass?.key ?? look.pass?.drawStart ?? look.pass?.start}`) < (source.bump_risk || 0);
    const record = {t, asset: source.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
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
      record.id=game.nextId('IMG');
      game.addShot(record);
      onNotice?.(`${source.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`, true);
      update(performance.now(), true);
      return;
    }
    busy = true;
    // Keep the last preview on screen while the full image renders once.
    ui.saving();
    const copy = document.createElement('canvas'), log = game.log;
    const current=()=>!disposed && game.log===log;
    try {
      const capture=paintExposure(view,taken.view,t,shot,copy,current);
      record.frame=view.frameId();
      await capture;
      if (!current()) return;
      record.id=game.nextId('IMG');
      const stored=await saveImage(world,record.id,copy,markOf(record),current);
      if (!current() || stored==='superseded') return;
      if (stored==='failed') throw Error('The image could not be stored.');
      game.addShot(record);
      onShutter?.(record,copy,stored);
    } catch (error) {
      if (current()) {
        console.warn('Unreal capture failed',error);
        onNotice?.('No image saved. Check the Unreal camera and try again.',true);
      }
    } finally {
      busy=false;
      if (!disposed) update(performance.now(),true);
    }
  }

  ui = mountViewfinder(shell, {
    source: source.name, sourceType: source.roster?.type || source.type || '', mode: orbital ? source.sensor : 'EO',
    // (a collector with one sensor has no control at all)
    sensors: orbital || sensorsOf(source).length < 2 ? [] : sensorsOf(source).map(x => ({mode: x.mode,
      // (an aircraft whose radar has a ship mode and a ground mode: say which is which)
      short: x.mode === 'SAR' && sensorsOf(source).some(y => y.mode === 'ISAR') ? 'Ground radar' : MODE_SHORT[x.mode], label: x.label || MODE_TEXT[x.mode]})), onMode: setMode,
    onExit, onMenu, onTask: orbital ? undefined : onTask, onSource: () => onSource?.(selection()),
    onTime: action => { adjustPlayback(clock, action); onPlayback?.(action); update(performance.now(), true); },
    onCycle: dir => {
      if (!canRender() || locked) return;
      const ids = (sight?.targets || []).map(x => x.pir.id);
      pending = null;
      if (ids.length) current = ids[(Math.max(0, ids.indexOf(current)) + ids.length + dir) % ids.length];
      pan = {x: 0, z: 0}; field = null; dirty = true; update(performance.now(), true);
    },
    onLock: orbital ? null : toggleLock,
    onZoom: zoom, onSteer: steer, onReset: reset, onMark: mark, onAhead: orbital ? undefined : () => ahead(), onPitch: orbital ? undefined : pitch, onYaw: orbital ? undefined : swivel, onResize: () => { dirty = true; if (ui) update(performance.now(), true); },
    onShutter: () => { expose(); },
  });
  update(performance.now(), true);
  if (openAhead && !orbital && canRender()) ahead({cut: true, camera: true});
  return {update, dismissSpeeds: ui.dismissSpeeds, locked: () => locked, target: () => current, sight: () => sight, shown: () => shown, steer, zoom, reset, mark, expose, ahead, pitch, swivel, gaze: () => gazing && {...gazing}, setMode, sensors: () => sight ? sensorsNow(sight, clock.t) : [], stats: () => ({...view?.stats(), frames, cost: pace?.cost ?? 0, draft: thinned, feed, renderer: !!view}),
    // The weather under the sensor's aim, for the optional ambient mix: an aircraft's turret hears the place it watches.
    ambience: () => canRender() && !orbital && sight && !isRadar(sight.look.mode) ? conditions(world, sight.at, clock.t, sight.look.cloudField) : null,
    dispose() {
      if (disposed) return;
      disposed = true;
      ui.dispose();
      park();
    }};
}
