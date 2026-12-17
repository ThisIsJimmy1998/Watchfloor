// The ground truth as a scene: for each requirement and each hidden variant, what is really at the
// target. x is east, z is south, in metres from the target's centre. The sensor view renders these;
// the analyst never sees this file's labels, only what the sensor resolves.
import * as THREE from 'three';
import {random, finishGround} from './target-ground.js';
import {yulin} from './scenes-yulin.js';
import {fieryCross} from './scenes-reef.js';
import {seas} from './scenes-sea.js';
import {buildCountryScene} from './scenes-hainan.js';
import {buildSiteScene} from './scenes-sites.js';
import {buildReefScene} from './scenes-reefs.js';
import {buildSubiScene} from './scenes-subi.js';
import {buildBankScene} from './scenes-north-banks.js';
import {buildManila} from './scenes-manila.js';
import {buildMetro} from './scenes-quezon.js';
import {buildValley} from './scenes-ilocos.js';
import {buildCoastTown} from './scenes-la-union.js';
import {buildChannelScene} from './scenes-romblon.js';
import {buildIslandScene} from './scenes-batanes.js';
import {buildAirfieldDistrict} from './scenes-airports.js';
import {tracksLive, isMoving} from './tracks.js';

const SCENES = {...yulin, ...fieryCross, ...seas};

// Requirements that are about the same piece of ground. In the continuous world both scenes stand
// at once, a kilometre or a few apart, so the place must be drawn once: one of them draws the place's
// common ground (its land, reef, shallows and fixed works) and the other is built `shared` and adds
// only what is its own. Whichever draws it, the place must come out identical, so a place is laid out
// by one function that both scenes call with their own offset from it.
export const PLACES = {RADARS: 'fiery-cross', FIGHTERS: 'fiery-cross', MILITIA: 'scarborough', DREDGE: 'scarborough'};
export const placeOf = key => PLACES[key] || null;

// Build one target as it really is. `ccd` adds camouflage, concealment and deception where OPFOR
// can apply it. `shared` says another requirement's scene is drawing this place's common ground.
// Returns the scene, the width of ground it covers and the evidence anchors [x, z, radius] the
// hidden rating checks for frame and cloud.
// `world` is the exercise the scene stands in. With it a scene knows what moves: a subject under way steams its
// own track (its hulls turn to their course and trail the wake of their speed), and the aircraft on an apron fly
// the sorties the exercise gives them, lit by the exercise's own sun. Without it a scene is as it is first found.
export function buildTargetScene(pir, ccd = false, {shared = false, world = null} = {}) {
  // (the country round the sites is no requirement: country-places.js stands it in the world, scenes-hainan.js builds it)
  if (pir.country) return buildCountryScene(pir, world);
  if (pir.threat) return buildSiteScene(pir, world);
  if (pir.subi) return buildSubiScene(pir, world);
  if (pir.bank) return buildBankScene(pir, world);
  if (pir.reef) return buildReefScene(pir, world);
  if (pir.metro === 'MANILA' || pir.metro === 'LA_MESA') return buildManila(pir, world);
  if (pir.metro === 'QUEZON') return buildMetro(pir, world);
  if (pir.coast === 'ILOCOS') return buildValley(pir, world);
  if (pir.coast === 'UNION') return buildCoastTown(pir, world);
  if (pir.bay === 'ROMBLON') return buildChannelScene(pir, world);
  if (pir.island) return buildIslandScene(pir, world);
  if (pir.airport) return buildAirfieldDistrict(pir, world);
  const group = new THREE.Group(), rnd = random(pir.key + '/' + pir.variant);
  group.name = pir.key;
  const live = world && tracksLive(world);
  // A requirement in two parts is two scenes: `part` is 'fixed' for the place (built without what has left it) and
  // 'moving' for what has left (built without the place, so that it carries no ground out to sea with it); null for
  // a requirement that is all in one place. `leaves` is when a sortie puts to sea: until then its ships are the place's.
  const part = live && pir.parts ? (pir.of ? 'moving' : 'fixed') : null;
  const evidence = SCENES[pir.key](group, pir.variant, ccd && pir.deceivable, rnd, {shared, part, leaves: part ? pir.parts.moving.leaves ?? null : null, steam: live && isMoving(world, pir) && pir.track ? pir : null,
    flying: live && pir.sorties?.length ? {sorties: pir.sorties, epoch: Date.parse(world.epoch), lat: pir.lat, lon: pir.lon} : null}) || [[0, 0, pir.extent_m / 4]];
  finishGround(group, pir.extent_m);
  const spinners = [];
  group.traverse(o => { if (o.userData.spin) spinners.push(o); });
  return {group, extent: pir.extent_m, evidence: evidence.map(([x, z, r]) => ({x, z, r})),
    animate(t, observed) { for (const o of spinners) o.rotation.y = t * o.userData.spin; group.userData.animate?.(t, observed); },
    dispose() { group.userData.disposeTraffic?.(); group.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      if (o.userData.wake) o.material.dispose();
      if (o.geometry && !o.geometry.userData.shared && o.geometry.type !== 'BoxGeometry' && o.geometry.type !== 'CylinderGeometry'
      && o.geometry.type !== 'CircleGeometry' && o.geometry.type !== 'RingGeometry' && o.geometry.type !== 'SphereGeometry') o.geometry.dispose(); }); }};
}
export const SCENE_KEYS = Object.keys(SCENES);
