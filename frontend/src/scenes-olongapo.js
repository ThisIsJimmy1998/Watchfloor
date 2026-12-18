// The eastern bank of the bay. No exercises are attached to these
// streets, docks, civilian runway, tidal channels or hillside villages.
import * as THREE from 'three';
import {harbourWorks} from './subic-harbour.js';
import {bayAirport} from './subic-airport.js';
import {townGardens} from './subic-gardens.js';
import {neighbourhoods} from './subic-neighbourhoods.js';
import {cityFinish} from './city-finish.js';
import {draft} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {parkedVehicles} from './subic-parked.js';
import {avenueTrees} from './avenue-trees.js';
import {eastWalks} from './subic-people.js';
import {bayColumns, bayLife, eastRoutes} from './subic-life.js';
import {coastalBatches} from './coastal-batches.js';
import {finishGround} from './target-ground.js';
import {riverSheet} from './sanya-river.js';
import {bayShore, waterAndShore} from './subic-coast.js';
import {riverWalks} from './subic-walks.js';
import {roadLinks, roadGrade, streetPlan} from './subic-roads.js';
import {bayCover, bayLighting} from './subic-cover.js';
import {valleyFloor} from './subic-relief.js';

function backdrop(group, extent) {
  const bay = bayShore(), links = roadLinks(bay);
  const floor = valleyFloor(bay.points, (x, z) => roadGrade(links, x, z), bay.chartPoints);
  const mainland = waterAndShore(group, extent, bay);
  finishGround(group, extent);
  const ground = group.userData.ground;
  ground.coastReach = 1480;
  bayCover(mainland.material);
  const uplands = new THREE.Mesh(floor.geometry, mainland.material);
  uplands.name = 'coastal highlands';
  uplands.receiveShadow = uplands.castShadow = true;
  group.add(uplands);
  // The same interpolated relief supports trees, houses and scenic cameras.
  const base = ground.heightAt;
  ground.heightAt = (x, z) => {
    const shore = base(x, z);
    return shore < 3 ? shore : floor.heightAt(x, z);
  };
  for (const main of [bay.river, bay.basin]) {
    const reach = riverSheet({main}, p => p);
    group.add(reach);
    const before = group.userData.animate;
    group.userData.animate = t => { before(t); reach.userData.t = t; };
  }
  return {bay, floor, links};
}

export function buildOlongapoScene(place, world, {bulk, lightsOf, lightMesh}) {
  const group = new THREE.Group(), extent = place.extent_m;
  group.name = place.key;
  const {bay, floor, links} = backdrop(group, extent);
  const lights = lightsOf(), buildings = draft({lights}), trees = [];
  // Keep the shoreline, rivers, relief and street grid identical. The
  // distant view uses roof-coloured blocks instead of individual facades,
  // moving traffic, parked vehicles, and garden plots.
  const distant = !!place.distant;
  bayAirport(group, buildings, lights, trees, distant);
  const streets=streetPlan(buildings, links, lights);
  const docks = harbourWorks(buildings, lights, trees);
  const homes = bulk(), occupied = draft();
  const walks = !distant && eastWalks(links);
  const lanes=neighbourhoods(homes, occupied, {floor, lights, trees, buildings, links, distant});
  if (!distant) townGardens({group,houses:homes,occupied,buildings,links,lanes,floor,lights,trees,walks});
  if (!distant) riverWalks(buildings, trees, lights, occupied, bay);
  const town = homes.mesh('river town');
  town.material = cityFinish(); town.position.y = 3.02;
  group.add(coastalBatches(town));
  coastalBatches(buildings.build(group, 3.02, weatheredWorks()));
  avenueTrees(group,trees);
  if (!distant) parkedVehicles(group,buildings,3.02);
  const routes = !distant && eastRoutes(streets,docks);
  if (routes) bayColumns(group,lights,routes,group.userData.ground,3.02);
  bayLighting(group, place, world, lights, lightMesh);
  const life = routes ? bayLife(group,routes,walks) : null;

  return {group, extent, hulls: [], evidence: [],
    animate: group.userData.animate,
    dispose() {
      life?.dispose();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
        if (o.material?.isShaderMaterial) o.material.dispose();
      });
    }};
}
