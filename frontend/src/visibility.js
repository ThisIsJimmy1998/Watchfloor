import {isDrone, isSatellite} from './camera-roster.js';
import {interruptionsAtTime} from './interruptions.js';
import {redFlight} from './red-fleet.js';
import {isParked,isReturning} from './autopilot.js';
import {clamp, DURATION, positionAt} from './timeline.js';

// Game balance only. The board can show up to ten simultaneous contacts.
const CONTACT_LIMIT = 10;
const RAD = Math.PI / 180;

export function rangeFor(asset) {
  if (isSatellite(asset)) return 500;
  if (isDrone(asset)) return 180;
  return 0;
}

// Assign numbers from the full roster, so losing a contact never renumbers others.
function roster(world) {
  return (world.assets || []).filter(asset => asset.side === 'red');
}

function label(index,asset) {
  if(asset?.kind==='shore')return 'Coast '+asset.id.split('-').at(-1).padStart(2,'0');
  return index < 0 ? 'Unknown contact' : 'Contact ' + String(index + 1).padStart(2, '0');
}

export function aliasFor(world, assetId) {
  const list=roster(world), index=list.findIndex(asset => asset.id === assetId);
  return label(index,list[index]);
}

function surfaceDistance(a, b) {
  const h = Math.sin((a.lat - b.lat) * RAD / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((a.lon - b.lon) * RAD / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(clamp(h, 0, 1)));
}

export function visibilityAt(world, t, sourceId = null) {
  const time = clamp(Number(t) || 0, 0, world.duration ?? DURATION);
  const circles = [];
  const missing=interruptionsAtTime(world,time);
  for (const asset of [...(world.assets || []), ...(world.satellites || [])]) {
    if ((sourceId && asset.id !== sourceId) || isParked(asset,time) || isReturning(asset,time)) continue;
    const radius = rangeFor(asset);
    if (radius && !missing.has(asset.id) && asset.route?.length) {
      circles.push({id: asset.id, drone:isDrone(asset), radius, center: positionAt(asset.route, time)});
    }
  }

  const contacts = [];
  for (const [index, asset] of roster(world).entries()) {
    if (!asset.route?.length) continue;
    const point = positionAt(asset.route, time);
    let best;
    // An approaching pair only crosses a drone feed in the flyby animation.
    // It never gets a persistent slot in the drone's subject carousel.
    const fighter=!!redFlight(asset);
    for (const {id, drone, radius, center} of circles) {
      if(drone && fighter)continue;
      const distanceKm = surfaceDistance(point, center);
      if (!(distanceKm <= radius)) continue;
      const quality = 1 - distanceKm / radius;
      if (!best || quality > best.quality || (quality === best.quality && id < best.collector)) {
        best = {collector: id, quality, distanceKm, alias: label(index,asset)};
      }
    }
    if (best) contacts.push([asset.id, best]);
  }
  // Stable sort preserves roster order for ties, including identical ship positions.
  contacts.sort((a, b) => b[1].quality - a[1].quality);
  return new Map(contacts.slice(0, CONTACT_LIMIT));
}
