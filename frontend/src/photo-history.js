import {redFlight} from './red-fleet.js';
import {vesselClass} from './vessel-class.js';

// Change only when the artwork changes a correct answer, never on a build.
// All shots share this number. No individual subject or solution is stored.
export const PHOTO_ART_REVISION = 1;

export function canAnalyzeArtwork(shot, asset) {
  if (shot.artRevision === PHOTO_ART_REVISION) return true;
  // Earlier watches reused the same aliases for different artwork. A saved
  // image may predate the new ship, aircraft or waterfront feature.
  if (asset.kind === 'shore') return asset.theme !== 'yard';
  if (redFlight(asset)) return false;
  return !['onyx', 'ember', 'rescue', 'research'].includes(vesselClass(asset));
}

// A paused camera can create several exposures in the same second. The roll
// keeps tied frames in shutter order, so same-time comparisons must use its stable IDs.
export function earlierExposures(rows, shot) {
  const index=shot.shotId ? rows.findIndex(row=>row.shotId===shot.shotId) : -1;
  const older=index>=0 ? rows.slice(index+1) : rows.filter(row=>
    row.t<shot.t || (!shot.archived && !!shot.shotId && row.t===shot.t));
  return [...older.filter(row=>row.alias===shot.alias),...older.filter(row=>row.alias!==shot.alias)];
}

export function photoName(shot) {
  const seconds=Math.floor(shot.t);
  const clock=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
    .map(n=>String(n).padStart(2,'0')).join('')+'Z';
  const suffix=String(shot.shotId||'').replace(/[^a-z0-9]/gi,'').slice(-9);
  return ['Watchfloor',shot.alias,shot.mode,clock,suffix].filter(Boolean).join('-').replace(/[^a-z0-9]+/gi,'-');
}

// Copy only measured capture values. Older photos have no condition record.
const fields = ['detail','framing','weather','interference','darkness'];
export function captureConditions(values) {
  const pairs = fields.filter(key => Number.isFinite(values?.[key]) && values[key] >= 0 && values[key] <= 1)
    .map(key => [key, values[key]]);
  return pairs.length ? Object.fromEntries(pairs) : undefined;
}

export function captureCaption({quality, conditions}) {
  return Object.entries({quality, ...captureConditions(conditions)})
    .filter(([, value]) => Number.isFinite(value))
    .map(([key, value]) => key[0].toUpperCase() + key.slice(1) + ' ' + Math.round(value * 100) + '%')
    .join(' · ');
}
