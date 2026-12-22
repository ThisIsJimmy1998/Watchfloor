// Every vessel in the target scenes, in metres. Each hull points along +x with its bow at +L/2 and its
// waterline at y = 0. Lengths and beams are the recognition key's: an analyst measures them.
//
// A ship is one merged mesh (see kit() in target-core.js) carrying its optical colour, radar return and
// infrared brightness on every vertex. Its geometry is built once for each kind and set of options and
// shared between every copy, so forty rafted trawlers cost forty draw calls and three geometries.
// The classes themselves are in target-ships-naval.js, target-ships-merchant.js and target-ships-small.js;
// the hull loft and the fittings they share are in target-shipyard.js.
import * as THREE from 'three';
import {compactKit} from './coastal-batches.js';
import {deckLight, hullFinish, cabinPanes} from './hull-finish.js';
import {afloatHull} from './hull-reflection.js';
import {wake} from './target-ground.js';
import {yard, awning} from './target-shipyard.js';
import {naval} from './target-ships-naval.js';
import {merchant} from './target-ships-merchant.js';
import {small} from './target-ships-small.js';

const SHIPS = {...naval, ...merchant, ...small};
// The options that change a model, reduced to the values that give different models: a tint of 7 is tint 1
// of a trawler's three. Everything else about a ship (place, heading, speed) leaves its geometry alone.
const flag = v => v ? 1 : 0, wrap = (v, n) => ((Math.round(v || 0) % n) + n) % n;
const VARIANT = {
  destroyer: o => [flag(o.helicopter), flag(o.big)], frigate: o => [flag(o.helicopter)], cruiser: o => [flag(o.helicopter)],
  trawler: o => [flag(o.cargo), wrap(o.tint, 3)], fishing: o => [wrap(o.tint, 15), wrap(o.size, 3)], workboat: o => [flag(o.spheres)],
  bulk: o => [o.L ?? 210], replenishment: o => [flag(o.helicopter)], hospital: o => [flag(o.helicopter)], heavylift: o => [flag(o.cargo)], ssbn: o => [flag(o.dock)], ssn: o => [flag(o.dock)], submarine: o => [flag(o.dock)],
};
const cabins = new Set(['roro', 'bulk', 'tanker', 'heavylift', 'cable', 'dredger', 'cranebarge', 'survey', 'tug', 'fishing', 'trawler']);
const models = new Map();
// The shared geometry and the measured size of one kind of vessel with these options.
export function shipModel(kind, options = {}) {
  const key = [kind, ...(VARIANT[kind]?.(options) ?? []), options.awning || 0].join();
  if (!models.has(key)) models.set(key, buildShip(kind, options));
  return models.get(key);
}
// Build one vessel's geometry afresh (shipModel keeps and shares the result).
export function buildShip(kind, options = {}) {
  const m = yard(), size = SHIPS[kind](m, options);
  // an awning rigged over the after part of the deck, for a ship lying to a storm mooring
  if (options.awning) awning(m, -size.L * .2, 0, size.L * .3, size.B * .8, Math.max(options.awning, (size.deck ?? 0) + .1));
  // Bake the deck light before packing. Equal corners can share a
  // vertex only if their shadows, paint and both tones agree.
  const raw = deckLight(m.geometry(), size.L, size.B);
  const geometry = compactKit(raw);
  if (cabins.has(kind)) cabinPanes(geometry);
  raw.dispose();
  return {geometry, L: size.L, B: size.B};
}
export const SHIP_KINDS = Object.keys(SHIPS);

// Only substitute matching silhouettes. Alternate loads, aircraft and
// awnings are clues in the exercise and have their own visible geometry.
export function nativeHull(kind, options = {}) {
  if (options.awning) return null;
  if (options.dock) return kind === 'ssbn' ? 'ssbn_dock' : null;
  const deck = options.helicopter ? '_helo' : '';
  if (kind === 'lhd') return 'amphib';
  if (kind === 'dredger' || kind === 'ssbn' || kind === 'ssn') return kind;
  if (kind === 'workboat') return options.spheres ? 'workboat_spheres' : kind;
  if (kind === 'trawler') return 'trawler' + (options.cargo ? '_cargo' : '') + wrap(options.tint, 3);
  if (kind === 'destroyer' && !options.big) return 'destroyer' + deck;
  if (kind === 'frigate') return 'destroyer054' + deck;
  if (kind === 'cruiser' && options.helicopter) return 'destroyer055_helo';
  return null;
}

// A vessel at (x, z) on heading `h` degrees clockwise from north. `speed` in knots draws its wake.
// Options: helicopter (on the flight deck), cargo (covered deck cargo on a trawler; a load on the heavy-lift
// ship), tint and size (trawlers and fishing boats), spheres (a rack of mines on a workboat), L (the bulk
// carrier's length), big (a destroyer with the longer missile fields), awning (a canvas awning rigged at that
// height), dock (a submarine out of the water: the whole round hull with its rudders and screw is drawn, not
// just the back that shows afloat; the origin stays at the waterline, the lowest point is the keel, and the
// scene seats that on its keel blocks. A docked hull has no wake whatever `speed` says).
// Options a kind does not know are ignored.
export function ship(kind, x, z, h, options = {}) {
  const g = new THREE.Group(), {geometry, L, B} = shipModel(kind, options);
  const hull = new THREE.Mesh(geometry, hullFinish());
  hull.castShadow = hull.receiveShadow = true;
  const asset = nativeHull(kind, options);
  if (asset) hull.userData.unrealAsset = asset;
  g.add(hull);
  if (!options.dock) {
    afloatHull(g, geometry, L, B);
    if (options.speed) wake(g, {L, B}, options.speed);
  }
  g.position.set(x, 0, z);
  g.rotation.y = (90 - h) * Math.PI / 180;
  g.userData = {kind, L, B, x, z, heading: h};
  return g;
}
