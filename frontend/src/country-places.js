// The country round the stationary sites, as places that stand in the world the way Blue's bases do: no requirement,
// no worksheet, no evidence. A place is stood up only for a picture that can see it (countriesInView), so a picture
// anywhere else costs nothing for it. scenes-hainan.js builds what stands there; this file says only where it is.
//
// The first is the country about Yulin and Sanya at the south tip of Hainan, out to some twenty kilometres. The
// requirement scenes at Yulin (scenes-yulin.js) lay their own ground and keep it: the place is built round them,
// leaving the ground each of them lays to it. Which of them the exercise holds decides the shape of that hole, so the
// place is a function of the exercise as well as of its own key (AMPHIB and SORTIE draw the base's quay a little
// apart, and never share an exercise).
import {km} from './geo.js';
import {toLocal, toGeo} from './world-frame.js';
import {isRadar} from './sensors.js';
import {landAt} from './region.js';

// Every metre of the place is laid out east (x) and south (z) of one point: the east pier's site, where the AMPHIB
// requirement stands. The scenes at Yulin stand where sentry.py puts them; SITE is the same table, for a place built
// without an exercise to read it from.
export const REF = {lat: 18.221, lon: 109.563};
const SITE = {AMPHIB: {lat: 18.221, lon: 109.563}, SORTIE: {lat: 18.196, lon: 109.558}, SUBS: {lat: 18.203, lon: 109.694}};
// The box the place covers, in those metres: from Tianya and the two Mao islets in the west to Haitang Bay and
// Wuzhizhou in the east, from the expressway's hills in the north to open sea south of Yalong Bay.
export const SANYA_BOX = [-22000, -14000, 23000, 7000];

// Where the scenes at Yulin stand in the place's metres, and so where the place must leave its ground to them.
// `base`: the origin of the naval base's layout (scenes-yulin.js eastBase), the east pier's site for AMPHIB and a
// kilometre north of the harbour mouth's for SORTIE. With neither in the exercise the place draws the base's
// country itself, laid out as AMPHIB lays it. The place's own point is half-way between the base and the submarine
// base: whichever of the three a picture is nearest, the place is never the farthest of them, so its chart of the
// water is always one of the two the world's sea reads.
export function layoutOf(world) {
  // (a requirement asked in two parts has a second record for what has left the place, `of` its own: the place is the other)
  const here = (world?.pirs || []).filter(p => !p.of), keys = new Set(here.map(p => p.key));
  const at = key => { const p = here.find(q => q.key === key) || SITE[key], l = toLocal(REF, p); return [l.x, l.z]; };
  const main = keys.has('AMPHIB') ? 'AMPHIB' : keys.has('SORTIE') ? 'SORTIE' : null;
  const site = at(main || 'AMPHIB'), base = main === 'SORTIE' ? [site[0], site[1] - 1000] : site, subs = at('SUBS');
  const origin = [(site[0] + subs[0]) / 2, (site[1] + subs[1]) / 2];
  return {main, base, subs: keys.has('SUBS'), subsAt: subs, origin, key: (main || 'none') + '/' + (keys.has('SUBS') ? 'subs' : 'none')};
}

const places = new WeakMap();
// The places of an exercise, in the shape the sensor view asks of anything it stands up. `country` marks one;
// buildTargetScene sends it to scenes-hainan.js.
export function countryPlaces(world) {
  if (!world) return [];
  let out = places.get(world);
  if (!out) {
    const lay = layoutOf(world), o = toGeo(REF, ...lay.origin), [x0, z0, x1, z1] = SANYA_BOX;
    // (`box`: the place's ground about its own point, for working out whether a picture can see any of it)
    out = [{id: 'COUNTRY-SANYA', key: 'COUNTRY_SANYA', country: 'SANYA', name: 'Sanya and Yulin', lat: o.lat, lon: o.lon, extent_m: Math.max(x1 - x0, z1 - z0),
      box: [x0 - lay.origin[0], z0 - lay.origin[1], x1 - lay.origin[0], z1 - lay.origin[1]], layout: lay.key, variant: 'true', issued: 0, deceivable: false}];
    // A fictional industrial yard on the western side of the bay. Its own
    // small footprint keeps it separate from the city and airport opposite.
    out.push({id: 'COUNTRY-SUBIC', key: 'COUNTRY_SUBIC', country: 'SUBIC', name: 'Subic Bay',
      lat: 14.82, lon: 120.20, extent_m: 4200, box: [-2250, -2100, 500, 2100],
      variant: 'true', issued: 0, deceivable: false});
    places.set(world, out);
  }
  return out;
}

// ---- The air-defence batteries and the laser sites the Threat panel lists, standing where it says they are, doing what
// the watch says they are doing (scenes-sites.js builds them; site-viewer.js shows the same sites in its own viewer).
// They are no requirement either. Where the panel's point is not on the region's land (its coast is a 1:10m map) the
// site stands on the nearest ground that is, at least 400 m from any shore; the battery the panel puts at Yulin, whose
// point falls on the naval base's own ground, stands on the ridge east of the base's bay, on ground Sanya keeps for it.
// The battery on Fiery Cross Reef is not stood up: the island has no ground outside the two requirements' frames and
// their own works on which a battery would fit.
export const SAM_YULIN = [4300, -900];                 // in REF's metres (scenes-hainan.js keeps this ground clear)
const shown = site => site.kind === 'asat_laser' || (site.kind === 'sam' && /HQ-9|S-400/.test(site.name || ''));
const onLand = (p, r) => landAt(p.lat, p.lon) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => { const q = toGeo(p, Math.sin(k * Math.PI / 4) * r, Math.cos(k * Math.PI / 4) * r); return landAt(q.lat, q.lon); });
function standOn(site) {
  if (site.id === 'HQ9-YL' || (Math.abs(site.lat - 18.23) < .02 && Math.abs(site.lon - 109.55) < .02)) return toGeo(REF, ...SAM_YULIN);
  if (/Fiery Cross/.test(site.name || '')) return null;
  const at = {lat: site.lat, lon: site.lon};
  if (onLand(at, 400)) return at;
  for (let r = 300; r <= 8000; r += 300) for (let k = 0; k < 24; k++) { const q = toGeo(at, Math.sin(k * Math.PI / 12) * r, -Math.cos(k * Math.PI / 12) * r); if (onLand(q, 400)) return q; }
  return null;
}
const sitePlaces = new WeakMap();
export function threatPlaces(world) {
  if (!world) return [];
  let out = sitePlaces.get(world);
  if (!out) {
    out = [];
    for (const site of [...(world.threats || []), ...(world.asat || [])]) {
      if (!shown(site) || site.event) continue;
      const at = standOn(site);
      if (!at) continue;
      // (the ground it is dressed with: about three kilometres each way)
      out.push({id: 'SITE-' + site.id, key: 'SITE_' + site.id, threat: site.kind === 'asat_laser' ? 'laser' : 'sam', site, name: site.name, lat: at.lat, lon: at.lon,
        moved: Math.round(km(site, at) * 1000), extent_m: 6000, box: [-3000, -3000, 3000, 3000], variant: 'true', issued: 0, deceivable: false, stateAt: null});
    }
    sitePlaces.set(world, out);
  }
  return out;
}
// ---- The reefs beyond their requirement scenes (scenes-reefs.js): Fiery Cross Reef's long reef and anchorage, laid out
// in the FIGHTERS site's metres; Scarborough Shoal's wrecks, in the DREDGE site's. They stand whatever the exercise holds.
const REEFS = [{reef: 'FIERY', name: 'Fiery Cross Reef', lat: 9.548, lon: 112.888, box: [-2500, -17000, 23200, 4000]},
  {reef: 'SCARBOROUGH', name: 'Scarborough Shoal', lat: 15.108, lon: 117.826, box: [-13600, -15600, 1600, 1000]}];
const reefList = REEFS.map(r => ({id: 'REEF-' + r.reef, key: 'REEF_' + r.reef, ...r, extent_m: Math.max(r.box[2] - r.box[0], r.box[3] - r.box[1]), variant: 'true', issued: 0, deceivable: false}));
export const reefPlaces = () => reefList;
// ---- The Batanes (scenes-batanes.js): Batan about Basco, Itbayat about its middle, Mavulis. Batan is stood up from as far
// off as the sensor view stands any scene round an aircraft (110 km), so that Iraya is on a crew's skyline from the channel.
const ISLES = [{island: 'BATAN', name: 'Batan', lat: 20.448, lon: 121.969, box: [-6000, -4800, 7200, 11600], reach: 110000},
  {island: 'ITBAYAT', name: 'Itbayat', lat: 20.765, lon: 121.834, box: [-5500, -8500, 5500, 8500]},
  {island: 'MAVULIS', name: 'Mavulis', lat: 21.1145, lon: 121.9515, box: [-1000, -1000, 1000, 1000]}];
const isleList = ISLES.map(r => ({id: 'ISLE-' + r.island, key: 'ISLE_' + r.island, ...r, extent_m: Math.max(r.box[2] - r.box[0], r.box[3] - r.box[1]), variant: 'true', issued: 0, deceivable: false}));
export const islandPlaces = () => isleList;
const placesOf = world => [...countryPlaces(world), ...threatPlaces(world), ...reefPlaces(), ...islandPlaces()];

// How far a point of the Earth is from a place's ground, in metres (0 on it).
function offGround(place, point) {
  const p = toLocal(place, point), [x0, z0, x1, z1] = place.box;
  return Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1));
}
// The places a view can see: one whose ground a plan picture's frame reaches, or one within sight of a free look's
// camera (sixty kilometres of it, as for Blue's bases) or about the point it looks at.
export function countriesInView(world, view) {
  if (!view?.at) return [];
  const plan = view.orbital || isRadar(view.mode);
  return placesOf(world).filter(p => view.free ? offGround(p, view.free) <= (p.reach || 60000) || offGround(p, view.at) <= 12000
    : offGround(p, view.at) <= (view.extent || 0) * (plan ? .75 : 2.4) + 500 && km(p, view.at) < 400);
}
// A view's scenes with the country and the sites it can see added. `stateOf(site, t)` is what the watch says a site is
// doing (game.js siteState with the watch's own record); without it a site keeps its standing state.
export function withCountries(world, view, stateOf = null) {
  const near = countriesInView(world, view);
  if (stateOf) for (const p of near) if (p.site) p.stateAt = t => stateOf(p.site, t);
  return near.length ? {...view, scenes: [...(view.scenes || []), ...near.map(pir => ({pir, ccd: false}))]} : view;
}
