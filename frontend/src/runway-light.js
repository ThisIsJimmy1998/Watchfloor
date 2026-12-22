// Raised white edge lights. The original point draw still controls the
// halo and its timing. Crossing lights remain flush with the pavement.
import * as THREE from 'three';
import {COAT,aircraftMaterial} from './aircraft-finish.js';
import {addRampRow,indexAirframe,rampDetail} from './aircraft-lod.js';
import {points,faces,finishes} from './runway-light-mesh.js';

let shared;
function lensStand() {
  const g=new THREE.BufferGeometry(), count=faces.length/4*3;
  const p=new Float32Array(count*3), rgb=new Float32Array(count*3);
  const tone=new Float32Array(count*2),coat=new Uint8Array(count);
  for (let i=0,j=0;i<faces.length;i+=4) {
    const finish=faces[i+3], offset=finish*5;
    // Lens ridges carry the same steady marker emission in both
    // renderers. The foot, gaskets and metal housing never emit.
    const tag=finish>=10 ? COAT.marker : finish<2 ? COAT.equipment :
      finish===4 ? COAT.rubber : finish>=5 && finish<=7 ? COAT.enamel : COAT.alloy;
    for (let k=0;k<3;k++,j++) {
      const point=3*faces[i+k];
      for (let c=0;c<3;c++) {
        p[3*j+c]=points[point+c]/1000;
        rgb[3*j+c]=finishes[offset+c]/255;
      }
      tone[j*2]=finishes[offset+3]/255;
      tone[j*2+1]=finishes[offset+4]/255;
      coat[j]=tag;
    }
  }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  g.setAttribute('tone',new THREE.BufferAttribute(tone,2));
  g.setAttribute('coat',new THREE.BufferAttribute(coat,1));
  g.computeVertexNormals();
  return indexAirframe(g);
}

export function edgeFixtures(matrices) {
  shared ??= lensStand();
  const group=new THREE.LOD();
  const row=addRampRow(group,shared,aircraftMaterial(),'raised runway lights',matrices);
  row.mesh.userData.edgeLights=true;
  rampDetail(group,[row]);
  return group;
}
