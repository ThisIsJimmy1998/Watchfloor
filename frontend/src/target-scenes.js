// The ground truth as a scene: for each requirement and each hidden variant, what is really at the
// target. x is east, z is south, in metres from the target's centre. The sensor view renders these;
// the analyst never sees this file's labels, only what the sensor resolves.
import * as THREE from 'three';
import {random, finishGround} from './target-ground.js';
import {yulin} from './scenes-yulin.js';
import {fieryCross} from './scenes-reef.js';
import {seas} from './scenes-sea.js';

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
export function buildTargetScene(pir, ccd = false, {shared = false} = {}) {
  const group = new THREE.Group(), rnd = random(pir.key + '/' + pir.variant);
  group.name = pir.key;
  const evidence = SCENES[pir.key](group, pir.variant, ccd && pir.deceivable, rnd, {shared}) || [[0, 0, pir.extent_m / 4]];
  finishGround(group, pir.extent_m);
  const spinners = [];
  group.traverse(o => { if (o.userData.spin) spinners.push(o); });
  return {group, extent: pir.extent_m, evidence: evidence.map(([x, z, r]) => ({x, z, r})),
    animate(t) { for (const o of spinners) o.rotation.y = t * o.userData.spin; group.userData.animate?.(t); },
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared && o.geometry.type !== 'BoxGeometry' && o.geometry.type !== 'CylinderGeometry'
      && o.geometry.type !== 'CircleGeometry' && o.geometry.type !== 'RingGeometry' && o.geometry.type !== 'SphereGeometry') o.geometry.dispose(); }); }};
}
export const SCENE_KEYS = Object.keys(SCENES);
