// Keep the float in the east base's existing coastal batch for both cameras.
import * as THREE from 'three';
import {stormMooring} from './yulin-mooring-mesh.js';

// Recover the original hundredths before the draft converts them to float32.
const tone = value => Math.round(100*value/255)/100;

function partsOf({points, faces, finishes}) {
  const parts = [];
  for (let i = 0; i < finishes.length; i += 5) {
    const [r,g,b,sar,ir] = finishes.slice(i, i+5);
    const color = new THREE.Color(r/255, g/255, b/255);
    parts.push({paint: {color, sar: tone(sar), ir: tone(ir)}, xyz: []});
  }
  for (let i = 0; i < faces.length; i += 4) {
    const {xyz} = parts[faces[i+3]];
    for (let j = i; j < i+3; j++) {
      const p = 3*faces[j];
      xyz.push(points[p]/1000, points[p+1]/1000, points[p+2]/1000);
    }
  }
  return parts.map(({paint, xyz}) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geometry.computeVertexNormals();
    return {paint, geometry};
  });
}

let parts;
export function stormBuoy(d, x, z) {
  parts ??= partsOf(stormMooring);
  for (const {geometry, paint} of parts) d.put(geometry, paint, x, 0, z, 1, 1, 1, .5);
}
