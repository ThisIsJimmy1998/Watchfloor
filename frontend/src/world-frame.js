// The frame a sensor picture is drawn in. The scenes are laid out in metres (x east, z south) about their
// own centres, and a picture of the world is drawn the same way about a point on the Earth: a flat sheet
// touching the globe there, true in distance and bearing from that point, which over the few tens of
// kilometres a picture covers is the ground itself.
//
// Where the sheet touches matters for two reasons. Single-precision arithmetic in the graphics card is good to
// a few millimetres within a hundred kilometres of the origin and no better, so the origin must be near what
// is looked at. And everything painted by position (the grain of a quay, the run of the waves) would shift if
// the origin moved under it, so the origin must not move while the sensor dwells on a place. Both are met by
// fixing the frame to the exercise: round each group of neighbouring sites the origin is one of the sites,
// always the same one; over the open theatre it is the nearest point of a half-degree lattice.
import {km, bearing, destination} from './geo.js';

const RAD = Math.PI / 180;
const LINK_KM = 70;          // sites this close together share a frame
const HOME_KM = 150;         // within this of a group of sites, the picture is drawn in that group's frame
const LATTICE = .5;          // degrees
const HOLD = 1.15;           // a frame in use is kept this much beyond the ground it would be chosen for
export const METRES_PER_DEGREE = 111194.93;
// The latitude at which the map's own metres are true: the country the shaders paint is laid out on the map,
// not on the frame, so it is the same country from whichever frame it is seen.
const MAP_LAT = 15;

// A place on the Earth as metres in a frame, and back.
export function toLocal(frame, place) {
  const d = km(frame, place) * 1000;
  if (d < 1e-4) return {x: 0, z: 0};
  const b = bearing(frame, place) * RAD;
  return {x: d * Math.sin(b), z: -d * Math.cos(b)};
}
export function toGeo(frame, x, z) {
  const d = Math.hypot(x, z);
  if (d < 1e-4) return {lat: frame.lat, lon: frame.lon};
  return destination(frame, Math.atan2(x, -z) / RAD, d / 1000);
}
// The place `east` and `south` metres from another, for steering an aim point about.
export const offset = (place, east, south) => toGeo(place, east, south);

function make(lat, lon, id) {
  const stretch = Math.cos(MAP_LAT * RAD) / Math.cos(lat * RAD);
  return {lat, lon, id,
    // frame metres to map metres, and where the frame's origin lies on the map
    mapScale: [stretch, 1], mapAt: [lon * METRES_PER_DEGREE * Math.cos(MAP_LAT * RAD), -lat * METRES_PER_DEGREE]};
}

// A runway can straddle the boundary between two lattice cells. Turning
// back across that boundary used to move the centreline under the camera
// because each cell has a slightly different local north. Keep airfield
// origins separate from collection sites. The latter also control the
// cloud mask used to judge an exposure.
const airfields = new WeakMap();
const FIELD_KM = 22;
function fieldFrames(world) {
  if (!world.bases) return [];
  let frames = airfields.get(world.bases);
  if (!frames) {
    frames = Object.entries(world.bases)
      .filter(([,p])=>Number.isFinite(p?.lat) && Number.isFinite(p?.lon))
      .map(([id,p])=>make(p.lat,p.lon,'field:'+id));
    airfields.set(world.bases,frames);
  }
  return frames;
}

// A frame that touches the globe at a place of the caller's choosing, under the caller's name for it (registration.js).
export const frameAt = make;

const groups = new WeakMap();
// The exercise's sites gathered into neighbourhoods, each with the site its frame is fixed to.
export function siteGroups(world) {
  let out = groups.get(world.pirs);
  if (out) return out;
  out = [];
  for (const pir of world.pirs) {
    const group = out.find(g => g.sites.some(s => km(s, pir) <= LINK_KM));
    if (group) group.sites.push(pir); else out.push({frame: make(pir.lat, pir.lon, 'site:' + pir.id), sites: [pir]});
  }
  groups.set(world.pirs, out);
  return out;
}
// The frame for a picture aimed at `at` ({lat, lon}). `previous` is the frame the same picture had a moment ago:
// a sensor following a ship crosses from one frame's ground to the next, and at the line between them the origin
// must not flick back and forth, nor change at all sooner than it has to. So a frame in use is kept until the aim
// is well inside another's ground: a site's frame to 15% beyond its home ground, a lattice frame to 0.425 degrees
// from its point (and until the aim is that far inside a site's).
export function frameFor(world, at, previous = null, eye = null) {
  for (const field of fieldFrames(world)) {
    const radius = previous?.id === field.id ? FIELD_KM * HOLD : FIELD_KM;
    if (km(at,field) < radius || (eye?.agl < 2000 && km(eye,field) < radius)) return field;
  }
  let best = null, nearest = HOME_KM, held = Infinity;
  for (const group of siteGroups(world)) for (const site of group.sites) {
    const d = km(site, at);
    if (d < nearest) { nearest = d; best = group; }
    if (previous && group.frame.id === previous.id) held = Math.min(held, d);
  }
  if (previous) {
    if (held < HOME_KM * HOLD) return previous;
    if (previous.id.startsWith('open:') && (!best || nearest > HOME_KM / HOLD) && Math.abs(at.lat - previous.lat) < LATTICE * .85 && Math.abs(at.lon - previous.lon) < LATTICE * .85) return previous;
  }
  if (best) return best.frame;
  const lat = Math.round(at.lat / LATTICE) * LATTICE, lon = Math.round(at.lon / LATTICE) * LATTICE;
  return make(lat, lon, `open:${lat}:${lon}`);
}
// A frame from its name: an exposure records the frame it was drawn in, so that it is drawn again in the same one.
export function frameById(world, id) {
  if (id?.startsWith('field:')) return fieldFrames(world).find(f=>f.id===id) ?? null;
  const group = siteGroups(world).find(g => g.frame.id === id);
  if (group) return group.frame;
  const m = /^open:(-?[\d.]+):(-?[\d.]+)$/.exec(id || '');
  return m ? make(+m[1], +m[2], id) : null;
}
export const _test = {LINK_KM, HOME_KM, MAP_LAT, LATTICE, HOLD};
