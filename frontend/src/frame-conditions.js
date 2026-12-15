// Artistic controls for a fictional photography game. These are also frozen
// with the print, so the review cannot silently substitute today's weather.
import {clamp, positionAt} from './timeline.js';
import {disruptions} from './interruptions.js';
import {renderMode} from './photo-modes.js';
import {geodeticPosition, sunDirection} from './world.js';

const unit = v => clamp(v, 0, 1);
const ease = x => unit(x) ** 2 * (3 - 2 * unit(x));
function separation(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((a.lat-b.lat)*rad/2)**2 +
    Math.cos(a.lat*rad) * Math.cos(b.lat*rad) * Math.sin((a.lon-b.lon)*rad/2)**2;
  return 12742.0176 * Math.asin(Math.sqrt(unit(h)));
}

function weatherAtPoint(world, point, t) {
  let clear = 1;
  for (const storm of world.weather || []) {
    const center = {
      lat:clamp(storm.lat + (storm.velocity_lat || 0)*t/3600, -89, 89),
      lon:storm.lon + (storm.velocity_lon || 0)*t/3600
    };
    const d = separation(point, center) / Math.max(1, storm.radius_km);
    clear *= 1 - unit(storm.intensity) * Math.exp(-2*d*d);
  }
  return unit(1 - clear);
}
export function weatherAt(world, asset, t) {
  return weatherAtPoint(world, positionAt(asset.route,t), t);
}

// Apply the same authored intervals as the White Cell log, including
// mode-specific effects on a camera with two selectable picture styles.
const schedules = new WeakMap();
function schedule(world) {
  if (!schedules.has(world)) {
    const effects = [];
    for (const event of world.events || []) {
      if (event.kind !== 'white_inject') continue;
      for (const e of event.effects || []) {
        if (e.type === 'sensor_quality' && Number.isFinite(e.value)) {
          effects.push({...e, start:Math.max(event.t, e.start ?? event.t), end:e.end ?? event.end ?? world.duration});
        }
      }
    }
    schedules.set(world, effects);
  }
  return schedules.get(world);
}
function interferenceAt(world, source, mode, point, t) {
  let clean = 1;
  for (const e of schedule(world)) {
    const {asset, sensor, region, pir} = e.target || {};
    if (t < e.start || t >= e.end || pir || (asset && asset !== source.id)) continue;
    if (sensor && sensor !== mode && !(source.sensor === 'RF' && sensor === 'RF')) continue;
    if (region && separation(point, region) > region.radius_km) continue;
    if (e.operation === 'set') clean = e.value;
    else if (e.operation === 'add') clean += e.value;
    else clean *= e.value;
  }
  // Freeze the visual state of Red’s move along with the shutter frame.
  let disruption;
  for (const cut of disruptions(world)) {
    if (cut.asset !== source.id || cut.kind !== 'camera_pause') continue;
    if(t < (cut.start??0)) break;
    if (t < cut.t) {
      const glare = cut.art === 'glare';
      const loss=cut.art==='breakup';
      const length=Math.min(cut.t-(cut.start??0),glare?60:loss?35:9);
      const fade=ease(1-(cut.t-t)/length);
      if(fade>0)disruption=glare?'glare':'breakup';
      clean *= 1 - (glare ? .82 : loss ? .85 : .24) * fade;
      break;
    }
    if (t >= cut.end && t < cut.end + 10) clean *= 1 - .35 * ease(1 - (t-cut.end)/10);
  }
  return {interference:unit(1-clean),disruption};
}

export function frameConditions(world, source, subject, mode, t, base = 1) {
  const point = positionAt((subject || source).route,t);
  const weather = weatherAtPoint(world,point,t);
  const epoch = Date.parse(world.epoch);
  const light = Number.isFinite(epoch)
    ? sunDirection(epoch,t).dot(geodeticPosition(point.lat,point.lon).normalize()) : 1;
  const darkness = 1 - ease((light+.09)/.21);
  const {interference,disruption} = interferenceAt(world,source,mode,point,t);
  const texture = renderMode(mode) === 'SAR' ? .94 - .12*weather : (1 - .78*weather)*(1 - .41*darkness);
  const detail = unit((.98 + .02*unit(base)) * texture * (1 - .78*interference));
  return {weather, interference, darkness, detail, ...(disruption?{disruption}:{})};
}

// Score only the visible part of the rendered subject in the exact viewport.
// Fractions are relative to the source image, which the preview crops to fill.
export function compositionScore(bounds, crop, aspect) {
  if (!bounds) return 0;
  const scale = crop.zoom * Math.max(1, 4 / (3*aspect));
  const vertical = scale * aspect * .75;
  const length = (min,max) => Math.max(0, Math.min(1,max) - Math.max(0,min));
  const left = .5 + crop.x + (bounds.left - .5) * scale;
  const top = .5 + crop.y + (bounds.top - .5) * vertical;
  const width = (bounds.right - bounds.left) * scale;
  const height = (bounds.bottom - bounds.top) * vertical;
  if (width <= 0 || height <= 0) return 0;
  const retained = length(left, left + width) * length(top, top + height) / (width * height);
  const size = Math.max(width, height);
  return unit(retained * (.64 + .36 * ease(size/.45)));
}

const CLEAR_LIMIT=.12, DAYLIGHT_LIMIT=.16;

// Rendering a sharper crop never changes the photo's grade. These floors
// follow each filter's clear range above, including the lowest base grade.
const colorFloor=.98*(1-.78*CLEAR_LIMIT)*(1-.41*DAYLIGHT_LIMIT);
const monoFloor=.98*(.94-.12*CLEAR_LIMIT);
export function clearOptics({weather,darkness,interference,detail,disruption},mode) {
  if(interference || disruption || !(weather<=CLEAR_LIMIT))return false;
  if(renderMode(mode)==='SAR')return detail>=monoFloor;
  return mode==='EO' && darkness<=DAYLIGHT_LIMIT && detail>=colorFloor;
}

export function describeFrame({weather, interference, darkness, detail},mode) {
  const scene = renderMode(mode) === 'SAR' ? 'Monochrome' : darkness > .75 ? 'Night' : darkness > DAYLIGHT_LIMIT ? 'Twilight' : 'Daylight';
  const air = weather > .7 ? 'Heavy cloud' : weather > .35 ? 'Cloudy' : weather > CLEAR_LIMIT ? 'Haze' : 'Clear';
  const noise = interference > .5 ? 'Heavy static' : interference > .12 ? 'Static' : '';
  return [scene, air, noise, Math.round(detail*100)+'% detail'].filter(Boolean).join(' · ');
}
