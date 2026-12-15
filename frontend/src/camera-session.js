// One sitting at a collector's sensor. It finds the requirements in the collector's reach, shows
// the live picture of the selected target with everything acting on it (cloud, sun, range, dazzle,
// jamming, deception), and turns the shutter into a recorded exposure with its picture saved.
import {mountViewfinder} from './viewfinder.js';
import {createSensorView, groundScale} from './sensor-view.js';
import {saveImage} from './library.js';
import {conditions} from './weather-visuals.js';
import {adjustPlayback, clamp} from './timeline.js';
import {dtg, roll, pct} from './geo.js';
import {isSatellite, MODE_TEXT, TIER_TEXT, tierOf, isRadar, passesFor} from './sensors.js';
import {lookAt, targetsFor, aircraftAt, satelliteStatus, periodOf, shotsAt} from './game.js';

const reasonText = {
  below: ['No access', 'The satellite is below the elevation it needs to image any open requirement.'],
  range: ['Out of range', 'No open requirement is within this sensor\'s reach from here.'],
  ground: ['On the ground', 'Task the aircraft to launch it.'],
  horizon: ['Below the horizon', 'The target is beyond the sensor\'s line of sight.'],
  weather: ['Orbit untenable', 'Severe convection: the aircraft cannot hold a stable orbit here.'],
  damaged: ['Sensor lost', 'Battle damage: the sensor turret is gone. The aircraft is recovering to base.'],
  lost: ['Aircraft lost', 'This aircraft was shot down.'],
  downlink: ['No downlink', 'The downlink is jammed: there is no connection to the satellite.'],
  offline: ['Payload offline', 'The operator has taken the payload offline.'],
  manoeuvre: ['Unavailable', 'The satellite is manoeuvring to avoid debris and cannot image.'],
  preempted: ['Unavailable', 'Re-tasked to a higher-priority national requirement outside the theater.'],
};
const SHOT_WIDTH = 1920, SHOT_HEIGHT = 1200;

export function startCamera(shell, {world, game, clock}, source, {preferred, renderEarth, onExit, onSource, onTask, onShutter, onNotice, onPlayback, canRecord}) {
  const orbital = isSatellite(source);
  const view = createSensorView(world);
  let ambientAt = null;
  let current = preferred || null, wide = false, wideZoom = 1, ui, disposed = false, last = -Infinity, signature = '', showing = null, busy = false;
  const shots = () => shotsAt(game, clock.t).filter(s => s.asset === source.id).length;
  // a commercial vendor shows a browse-quality preview while the pass is tasked; the full image is delivered later
  const preview = look => look.commercial ? {...look, gsd: Math.max(look.gsd * 5, 2.6)} : look;
  const renderLook = (look, pir) => ({...look, orbital, cloud: look.cloud});

  function status(t) {
    if (orbital) {
      const s = satelliteStatus(world, game.sim, source, t);
      if (s.down) return `${s.why} · until ${dtg(s.until)}`;
      return showing?.look.pass ? `In access of ${showing.pir.id} · ${Math.max(0, Math.ceil(showing.look.pass.end - t))} s left` : 'Automatic orbit';
    }
    const at = aircraftAt(game.sim, source.id, t);
    if (!at || at.lost) return 'Aircraft lost';
    const pir = at.pir ? ` · ${at.pir}` : '';
    return {parked: `Parked at ${source.home.name}`, turnaround: `Turning round until ${dtg(at.readyAt)}`, repair: `In repair until ${dtg(at.readyAt)}`,
      transit: `En route${pir} · ETA ${at.eta ? dtg(at.eta) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off orbit'}`,
      hold: `Turned away${pir} · holding outside the ring`, holding: `Holding · ${source.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · recovering to base' : 'Returning to base'}[at.phase] || '';
  }

  function update(now, force = false) {
    if (disposed) return;
    const t = clock.t;
    const targets = targetsFor(world, game.sim, source, t);
    if (!targets.some(x => x.pir.id === current)) current = targets[0]?.pir.id || null;
    const chosen = targets.find(x => x.pir.id === current) || null;
    // Sample moving swells and lightning smoothly at 1× without advancing the watch.
    const key = [Math.floor(t * (clock.playing ? 15 : 1e6)), clock.playing, clock.rate, current, wide, wideZoom, targets.length, shots()].join('/');
    if (!force && (key === signature || now - last < 45)) return;
    signature = key; last = now;
    showing = chosen;
    ambientAt = null;
    const base = {t, playing: clock.playing, rate: clock.rate, shots: shots(), targets: targets.length, status: status(t), canWide: !!renderEarth};
    const probe = orbital ? null : aircraftAt(game.sim, source.id, t);
    // the reason there is no picture: the collector itself, or simply nothing in reach
    let none = null;
    if (orbital) { const s = satelliteStatus(world, game.sim, source, t); if (s.down) none = [reasonText[s.code][0], `${s.why}. Back at ${dtg(s.until)}.`]; }
    else if (!probe || probe.lost) none = reasonText.lost;
    else if (!probe.airborne) none = [status(t), 'Task the aircraft from the map to launch it.'];
    else if (probe.damaged) none = reasonText.damaged;
    if (none) { ui.update({...base, frame: null, emptyTitle: none[0], emptyDetail: none[1], wide: false}); return; }
    if (!chosen || wide) {
      // Aircraft follow their replayed flight, not the initial static route.
      ambientAt = probe;
      const frame = renderEarth ? renderEarth(probe ?? source, t, wideZoom, !orbital) : null;
      const why = !chosen && !orbital && lookAt(world, game.sim, source, world.pirs[0], t).reason === 'weather' ? reasonText.weather : null;
      ui.update({...base, frame, wide: true, wideZoom, mode: orbital ? source.sensor : 'WIDE', data: '', north: null, metres: null, canShoot: false,
        emptyTitle: (why || reasonText[orbital ? 'below' : 'range'])[0], emptyDetail: (why || reasonText[orbital ? 'below' : 'range'])[1],
        target: chosen ? `${chosen.pir.id} · ${chosen.pir.title}` : '', condition: chosen ? '' : nextAccess(t)});
      return;
    }
    const {pir, look} = chosen, shown = renderLook(preview(look), pir), radar = isRadar(look.mode);
    if (!orbital && !radar) ambientAt = pir;
    const data = [`<b>${look.mode}</b> ${MODE_TEXT[look.mode]}`, `GSD <b>${shown.gsd.toFixed(2)} m</b> ${TIER_TEXT[tierOf(shown.gsd)]}`,
      `NIIRS <b>${(5 - 3.32 * Math.log10(shown.gsd / .63)).toFixed(1)}</b>`, `EL <b>${Math.round(look.elevation)}°</b>`, `AZ <b>${String(Math.round(look.azimuth)).padStart(3, '0')}°</b>`,
      `SLANT <b>${Math.round(look.slantKm)} km</b>`, radar ? 'CLOUD <b>n/a</b>' : `CLOUD <b>${pct(look.cloudField)}</b> · CFLOS <b>${pct(look.cflos)}</b>`,
      radar ? '' : `SUN <b>${Math.round(look.sun)}°</b>`].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    const notice = look.commercial ? `Commercial order: browse preview only. Full resolution is delivered ${Math.round(look.latency / 3600)} h after collection.`
      : look.dark ? 'No daylight at the target: an optical sensor has nothing to image.'
      : look.dazzle ? 'Sensor dazzled: a ground laser is in the optics.' : look.jam ? 'Radar jammed: noise in the receive band.' : look.latency ? 'Exploitation backlog: this image is delivered six hours late.' : '';
    ui.update({...base, wide: false, mode: look.mode, target: `${pir.id} · ${pir.title}`, data, notice, warn: !!(look.dark || look.dazzle || look.jam),
      frame: crop => view.frame(pir, shown, t, crop), canShoot: !busy, why: busy ? 'Saving the exposure…' : '',
      north: radar || orbital ? 0 : -(look.azimuth + 180), metres: radar || orbital ? crop => groundScale(pir.extent_m, crop) : null,
      condition: `${pir.id} · ${pir.question}`});
  }
  function nextAccess(t) {
    if (!orbital) return '';
    let best = null;
    for (const pir of game.sim.pirs.filter(p => p.issued <= t)) for (const pass of passesFor(world, source, pir)) if (pass.start > t && (!best || pass.start < best.pass.start)) best = {pass, pir};
    return best ? `Next access: ${best.pir.id} at ${dtg(best.pass.start)}, elevation ${Math.round(best.pass.maxElevation)}°` : 'No further access to an open requirement today';
  }

  async function expose(crop) {
    if (!showing || busy || wide) return;
    if (canRecord && !canRecord()) { onNotice?.('You are reviewing the past. Return to the latest time to take an exposure.', true); return; }
    const t = clock.t, {pir, look} = showing;
    const id = game.nextId('IMG');
    // a commercial vendor can pre-empt an order: one draw for each pass, however often the shutter is pressed
    const bumped = !!look.commercial && roll(world.seed, `bump:${source.id}:${pir.key}:${look.pass?.start}`) < (source.bump_risk || 0);
    const full = renderLook(look, pir);
    const shotCrop = {zoom: crop.zoom, x: crop.x, y: crop.y, width: SHOT_WIDTH, height: Math.round(SHOT_WIDTH * crop.height / crop.width)};
    const record = {id, t, asset: source.id, pir: pir.id, mode: look.mode, gsd: look.gsd, elevation: look.elevation, azimuth: look.azimuth, slantKm: look.slantKm,
      sun: look.sun, cloud: look.cloud, cflos: look.cflos, dark: !!look.dark, orbital, extent: pir.extent_m, crop: shotCrop,
      fx: {dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd}, availableAt: t + (look.latency || 0), commercial: !!look.commercial, bumped,
      visible: bumped ? 0 : view.visible(pir, full, t, shotCrop)};
    if (bumped) {
      game.addShot(record);
      onNotice?.(`${source.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`, true);
      update(performance.now(), true);
      return;
    }
    busy = true;
    update(performance.now(), true);
    const image = view.frame(pir, full, t, shotCrop), copy = document.createElement('canvas');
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
    onEarth: renderEarth ? zoom => { if (zoom == null) wide = !wide; else wideZoom = clamp(zoom, 1, 16); update(performance.now(), true); } : undefined,
    onTime: action => { adjustPlayback(clock, action); onPlayback?.(); update(performance.now(), true); },
    onCycle: dir => {
      const ids = targetsFor(world, game.sim, source, clock.t).map(x => x.pir.id);
      wide = false;
      if (ids.length) current = ids[(Math.max(0, ids.indexOf(current)) + ids.length + dir) % ids.length];
      ui.reframe(); update(performance.now(), true);
    },
    onShutter: crop => { expose(crop); },
  });
  update(performance.now(), true);
  return {update, target: () => current,
    ambience: () => ambientAt && conditions(world, ambientAt, clock.t, ambientAt === showing?.pir ? showing.look.cloudField : undefined),
    dispose() { disposed = true; ui.dispose(); view.dispose(); }};
}
export {periodOf};
