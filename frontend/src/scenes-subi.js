// Local scenery for the open lagoon. The draw is independent of any
// exercise objective. Animation is sampled only when the area is visible.
import * as THREE from 'three';
import {finishGround} from './target-ground.js';
import {draft, P} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {lightsOf, lightMesh, districtGlow} from './coastal-lighting.js';
import {dusk} from './night-light.js';
import {sunElevation} from './geo.js';
import {townLife} from './town-life.js';
import {islandWalks, parkBays} from './subi-activity.js';
import {residentialCars} from './airfield-vehicles.js';
import {coastline, ground, waterfront} from './subi-coast.js';
import {addField, fieldAt, sleeveSites} from './subi-airfield.js';
import {fieldWeather} from './airfield-weather.js';
import {subi} from './subi-place.js';
import {buildVillage} from './subi-village.js';
import {curb, harbour, revetment} from './subi-quay.js';
import {siteDetail} from './site-detail.js';
import dome from './subi-works-dome.js';

function islandDrive(d, lights, roads) {
  const loop = [...waterfront, waterfront[0]];
  d.road(loop, 10, P.old, .078);
  const road = waterfront.map(([x,z]) => [x,z,ground + .083]);
  roads.push({points: road, width: 10, lane: 2.37, speed: 11, kind: 'car', period: 33, seed: 135, closed: true});
  roads.push({points: road.slice().reverse(), width: 10, lane: 2.37, speed: 9, period: 49,
    seed: 405, kind: 'van', closed: true});
  // The lagoon side has more pedestrian lights and access paths.
  for (let i = 1; i < loop.length; i++) {
    const [x,z] = loop[i-1], [a,b] = loop[i], length = Math.hypot(a-x,b-z);
    const dx = (a-x)/length, dz = (b-z)/length;
    const spacing = x > 700 || z > 1350 ? 74 : 154;
    const n = Math.max(1, Math.round(length / spacing));
    d.run(x + dz*7, z - dx*7, a + dz*7, b - dx*7, 3, .16, P.kerb);
    curb(d, x + dz*12, z - dx*12, a + dz*12, b - dx*12);
    for (let j = 0; j < n; j++) {
      const u = x + dx*(j+.5)*length/n, v = z + dz*(j+.5)*length/n;
      d.pole(u + dz*7, v - dx*7, .123, 7.3, P.galv);
      d.run(u + dz*7, v - dx*7, u + dz*5.62, v - dx*5.62, .28, .13, P.steel, 7.25);
      d.bulb(u + dz*5.6, v - dx*5.6, i%3 ? 'street' : 'cool', 1.23, 7.43);
      lights.pool(u,v,24,{kind:'warm',gain:.082,aspect:.61,yaw:Math.atan2(-dz,dx)});
    }
  }
}

export function buildSubiScene(place = subi, world = null) {
  const group = new THREE.Group(), lights = lightsOf(), d = draft({lights}), roads = [];
  const night = {value: 0}, epoch = world?.epoch && Date.parse(world.epoch);
  group.name = place.key;
  coastline(group);
  const parked = [], paths = [];
  parkBays(d,parked);
  const releaseField = addField(group, lights, night, parked, paths);
  islandDrive(d, lights, roads);
  const sidewalks = buildVillage(group, d, lights, roads);
  // West end of the four + three dome rows in Radar Installation.png.
  d.in(-137,1989,4*Math.PI/180,()=>{
    const poses = [[-309,-25,1],[-267,-80,.57]].map(([x,z,s])=>{
      const [east,south] = d.where(x,z);
      return [east,ground,south,4*Math.PI/180,s,s,s];
    });
    siteDetail(group,'Subi southern radomes',dome,poses);
  });
  const walks = islandWalks(d, sidewalks, paths);
  const tide = harbour(group, d, lights);
  const armour = revetment(group);
  residentialCars(group,parked,ground,2600);
  d.build(group, ground, weatheredWorks());
  finishGround(group, place.extent_m);
  const spill = districtGlow(group, lights, night, ground, {scale: .44});
  const lit = lightMesh({...lights, pools: []}, night);
  lit.position.y = ground;
  group.add(lit);
  const climate = fieldWeather(group, place, world, sleeveSites.map(([x,z])=>fieldAt(x,z)), ground);
  const activity = townLife(group, {roads, walks, capacity:64, highDetail:12});
  let inView = false;
  function animate(t, observed, weather) {
    group.userData.animate(t, observed);
    climate(t, observed, weather);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t*1000);
    night.value = dusk(Math.sin(sun*Math.PI/180));
    spill.prepare();
    armour(observed);
    if (observed) tide(t, observed);
    if (observed || inView) {
      activity.update(t, observed);
      inView = !!observed;
    }
  }
  animate(0);
  function dispose() {
    activity.dispose();
    spill.dispose();
    releaseField();
    group.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material?.isShaderMaterial) o.material.dispose();
    });
  }
  return {group, extent: place.extent_m, evidence: [], hulls: [], animate, dispose};
}
