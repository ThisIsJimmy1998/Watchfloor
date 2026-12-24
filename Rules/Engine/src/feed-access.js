// What the live console may show. Transit still advances on the simulation
// clock. The airfield exception follows actual wheels-up, including queues,
// rather than time since tasking or the much longer climb to cruise altitude.
import {aircraftAt, targetsAt} from './game.js';
import {flightAt, FLIGHT} from './blue-flight.js';
import {aircraftLook, isSatellite, sensorsOf, longestReach} from './sensors.js';
import {aimPoint} from './tracks.js';
import {km} from './geo.js';
import {severe} from './weather-field.js';

// Native launch feed ends one minute after lift. The physical climb and arrival stay unchanged.
export const INITIAL_CLIMB_SECONDS = 60;

function localFlight(flight, t) {
  if (!flight?.drawn) return false;
  if (flight.ground || flight.phase === 'final') return true;
  if (flight.phase === 'climb') return t < flight.movement?.lift + INITIAL_CLIMB_SECONDS;
  return flight.phase === 'descent' && flight.movement?.down - t <= FLIGHT.initialClimb;
}

// The default profile can be out of range while another fitted sensor can
// already see the target. Reuse the same geometry and restrictions as a shot.
function aircraftAccess(world, source, at, pir, t, reach) {
  if (!at?.airborne || at.damaged || at.lost || t < pir.issued || t >= pir.deadline ||
      km(at, aimPoint(pir, t)) > reach) return null;
  const target = {...pir, isar_target: pir.isar_identifies};
  const through = mode => aircraftLook(world, source, at, at.profile, target, t, mode);
  const usual = through(null);
  let best = usual.ok ? usual : null;
  // Prefer ground radar to ship radar on land when both are fitted.
  if (!best || best.dark || (best.mode === 'ISAR' && !target.isar_target)) {
    for (const sensor of sensorsOf(source)) {
      if (sensor.mode === usual.mode) continue;
      const other = through(sensor.mode);
      if (other.ok && !other.dark && (!best || best.dark || other.gsd < best.gsd)) best = other;
    }
  }
  if (best && severe(world.weather,at.lat,at.lon,t/3600)) return {ok:false, reason:'weather'};
  return best;
}

export function feedAccess(world, sim, source, t, preferred = null, candidates = null) {
  const at = isSatellite(source) ? null : aircraftAt(sim, source.id, t);
  const result = (state, live, pir = null, mode = null) => ({state, live, pir, mode, at});
  if (isSatellite(source)) return result('satellite', true);
  if (!at || at.lost) return result('lost', false);
  if (at.damaged) return result('damaged', false);
  if (localFlight(flightAt(world, sim, source, t), t)) return result('airfield', true);
  if (at.airborne && at.alt > .05) {
    const reach = longestReach(source);
    const rank = p => p.id === preferred ? 0 : p.id === at.pir ? 1 : 2;
    const targets = candidates ? candidates.slice() : targetsAt(sim,t);
    for (const p of targets.sort((a,b) => rank(a) - rank(b))) {
      const access = aircraftAccess(world, source, at, p, t, reach);
      if (access?.reason === 'weather') return {...result('transit',false), weather:true};
      if (access?.ok) return {...result('range', true, p.id, access.mode), dark: !!access.dark};
    }
  }
  return result('transit', false);
}

// The console, controls and audio can all ask about the same frame. Discard
// the answer on a time change, retask, or a simulation rebuilt at that time.
export function cameraAccess(world, game, clock, source, preferred) {
  let time, sim, revision, access;
  return () => {
    if (time !== clock.t || sim !== game.sim || revision !== game.revision) {
      time = clock.t;
      sim = game.sim;
      revision = game.revision;
      access = feedAccess(world, sim, source, time, preferred);
    }
    return access;
  };
}
