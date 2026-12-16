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
    places.set(world, out);
  }
  return out;
}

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
  return countryPlaces(world).filter(p => view.free ? offGround(p, view.free) <= 60000 || offGround(p, view.at) <= 12000
    : offGround(p, view.at) <= (view.extent || 0) * (plan ? .75 : 2.4) + 500 && km(p, view.at) < 400);
}
// A view's scenes with the country it can see added.
export function withCountries(world, view) {
  const near = countriesInView(world, view);
  return near.length ? {...view, scenes: [...(view.scenes || []), ...near.map(pir => ({pir, ccd: false}))]} : view;
}
