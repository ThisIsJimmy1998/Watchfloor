// Two independent scenic banks. Neither layout depends on requirements.
import {bankRubble} from './shoal-rim.js';
import * as THREE from 'three';
import {stand, finishGround} from './target-ground.js';
import {draft} from './target-works.js';
import {weatheredWorks} from './surface-finish.js';
import {lightsOf,harbourLights} from './coastal-lighting.js';
import {mooredBoats} from './banca.js';
import {mooring,beaconGlass} from './bank-light.js';
import {launches} from './bank-launches.js';
import {townHouses} from './bank-village.js';
import {rockHouses} from './bank-rocks.js';
import {bankLayouts,GROVE,GARDENS,SCRUB,CAY,ROCKS} from './bank-layout.js';
import {addHarbourLife} from './harbour-life.js';
import {strand} from './bank-strand.js';
import {bankGardens} from './bank-gardens.js';
import {groveHouses,cayHouses} from './bank-stations.js';

export function buildBankScene(place) {
  const group = new THREE.Group();
  group.name = place.key;
  stand(group,bankLayouts[place.bank],'home');
  const lights = lightsOf(), loaita = place.bank === 'LOAITA';
  const trips=[], moorings=[], gardens=[];
  // Separate batches for distant islands. A close look at the little
  // outcrops must not submit a whole village on the far side of the bay.
  function island([x,z],height,build,berths,cover) {
    const d=draft({lights});
    d.in(x,z,0,()=>build(d,trips,lights),height);
    for (const [u,v,a,r] of berths) {
      const berth=[x+u,z+v,a,r];
      mooring(d,...berth);
      moorings.push(berth);
    }
    d.build(group,0,weatheredWorks());
    if (cover) gardens.push([cover,d]);
  }
  if (loaita) island([0,0],2.3,groveHouses,[[-154,-116,.21,.87]],GROVE);
  else {
    island(CAY,2.3,cayHouses,[[-160,-53,-.45,.91]],SCRUB);
    island(ROCKS,0,rockHouses,[[11,-26,.51,.86],[16,-16,.39,.76],[19,-3,.44,.81]]);
    island([0,0],2.85,townHouses,[[-36,-183,.342,.81]],GARDENS);
  }
  beaconGlass(group,lights);
  harbourLights(group,lights);
  // Prepare the launches before the water pass so their low sides
  // reflect together in a single strip, even after rewinding.
  if (!loaita) {
    const prior=group.userData.animate, bob=launches(group);
    group.userData.animate=(t,observed)=>{
      prior?.(t,observed);
      bob(t);
    };
  }
  finishGround(group,place.extent_m);
  for (const [cover,d] of gardens) bankGardens(group,cover,d);
  strand(group,loaita);
  bankRubble(group,loaita);
  const heave=mooredBoats(group,moorings), before=group.userData.animate;
  group.userData.animate=(t,observed)=>{
    before(t,observed);
    heave(t);
  };
  addHarbourLife(group,trips);
  return {group,extent:place.extent_m,evidence:[],hulls:[],
    animate(t,observed) { group.userData.animate(t,observed); },
    dispose() {
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      });
    }};
}
