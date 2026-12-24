// What the two reefs lack beyond their requirement scenes: Fiery Cross Reef's long reef north-east of the island, its
// lagoon and the anchorage where the supply ships lie; and on Scarborough Shoal's rim, the wrecks. These are places
// that stand in the world (country-places.js reefPlaces) and no requirement: no worksheet asks about them, they hold
// no evidence, nothing of them lies within a requirement's frame, and they leave the requirement scenes and their charts
// of the water exactly as they are.
//
// The far reef is the surveyed one (reef-survey.js): a chart of the water's depth and bed that the world's sea reads, some
// fifty metres to a cell, under the island scene's own closer one. The sea draws its colour, its surf and its calm.
//
// From knowledge: Fiery Cross Reef runs some 25 km south-west to north-east, a few kilometres wide, the island built on
// its south-western end; a shallow lagoon inside a reef flat, the surf heaviest on the side that takes the north-east
// monsoon; supply ships and dredgers lie in its lee. Scarborough Shoal's rim carries stranded hulks. Fill: the reef's
// outline beyond the island, every patch reef, which ships lie at anchor and where, and the wrecks' places and kinds.
import * as THREE from 'three';
import {siteDetail} from './site-detail.js';
import fragment from './subi-works-hulk.js';
import {strandedHull} from './reef-hulks.js';
import {reefBed} from './reef-survey.js';
import {REGISTERED} from './reef-plan.js';
import {sounding, finishGround} from './target-ground.js';
import {shipModel} from './target-ships.js';
import {fleetMesh} from './scenes-hainan.js';
import {RIM, SCARBOROUGH, shoal} from './scenes-sea.js';
import {SITES, layIsland} from './scenes-reef.js';

// ---- Fiery Cross: in the FIGHTERS site's metres (x east, z south); the island's middle is at about (0, -40).
// The reef's axis runs 055 from the island.
const AXIS = 55 * Math.PI / 180, UX = Math.sin(AXIS), UZ = -Math.cos(AXIS), NX = -UZ, NZ = UX;
function fiery(group) {
  const along = (s, v) => [s * UX + v * NX, -40 + s * UZ + v * NZ];
  // the anchorage in the reef's lee, five to seven kilometres out: a replenishment ship, a heavy-lift ship and a dredger
  // laid up, a tug by them
  const fleet = [['replenishment', 5200, 900, 200], ['heavylift', 6100, 1300, 215], ['dredger', 6900, 700, 190], ['tug', 6300, 1050, 120]]
    .map(([kind, s, v, h]) => { const [x, z] = along(s, v); return {geometry: shipModel(kind, {}).geometry, x, z, heading: h}; });
  group.add(fleetMesh(fleet));
}

// ---- Scarborough: in the DREDGE site's metres. Hulks stranded on the rim: a fishing boat's, a small freighter's and a
// trawler's, rusted, listing, half on the reef flat; none within either requirement's frame.
function scarborough(group) {
  const debris = [];
  for (const [share, L, B, list] of [[.18, 48, 9, .18], [.42, 72, 12, .12], [.7, 34, 7, .25]]) {
    const i = Math.round(share * (RIM.length - 1)), [x, z] = RIM[i], [x2, z2] = RIM[Math.min(RIM.length - 1, i + 1)], yaw = Math.atan2(-(z2 - z), x2 - x) + .5;
    const hulk = strandedHull(L,B,list);
    hulk.rotation.y = yaw;
    hulk.position.set(x + 40,0,z - 30);
    group.add(hulk);
    // Outside the beam even at the largest list. Leave the trawler isolated.
    if (L > 40) {
      const side = B * (L > 50 ? -2.85 : 2.5), scale = L / 72;
      debris.push([x+40+side*Math.sin(yaw),0,z-30+side*Math.cos(yaw),
        yaw+side*.031,scale,scale,scale]);
    }
  }
  siteDetail(group,'Scarborough exposed frames',fragment,debris);
}

// A reef with no requirement has no other scene to draw its permanent
// ground. Use the same origin, native chart resolution and fixed scenery
// as a hosted reef. Never introduce a variant or any of its activity.
// Without a world this builder still returns just the surrounding scenery.
export function buildReefScene(place, world = null) {
  const group = new THREE.Group();
  group.name = place.key;
  const isFiery = place.reef === 'FIERY', sites = isFiery ? SITES : SCARBOROUGH.sites;
  if (world?.pirs && !world.pirs.some(p => Object.hasOwn(sites, p.key))) {
    // (one chart then serves the island and the whole reef, some thirty metres to a cell)
    if (isFiery) layIsland(group, 'FIGHTERS', {whole: true});
    else shoal(group, 'DREDGE', false);
    finishGround(group, isFiery ? 6000 : SCARBOROUGH.sites.DREDGE.extent);
  } else if (isFiery) { sounding(group, reefBed('FIERY', {shift: REGISTERED})); finishGround(group, place.extent_m); }
  if (isFiery) fiery(group); else scarborough(group);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate(t,observed) { group.userData.animate?.(t,observed); },
    dispose() {
      group.userData.disposeTraffic?.();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        const g = o.geometry;
        if (g && !g.userData.shared && g.type !== 'BoxGeometry' && g.type !== 'CylinderGeometry'
          && g.type !== 'CircleGeometry' && g.type !== 'RingGeometry' && g.type !== 'SphereGeometry') g.dispose();
      });
    }};
}
