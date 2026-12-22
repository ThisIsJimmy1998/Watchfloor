// One editable Blender master. The two flight lines use different bay
// widths and depths but share the headroom above the aircraft.
import * as THREE from 'three';
import {kitMesh} from './target-core.js';
import {points, faces, finishes} from './apron-shade-mesh.js';

const bays = new Map();
function shadeGeometry(across, deep) {
  const key = across + '/' + deep;
  if (bays.has(key)) return bays.get(key);
  const count = faces.length / 4 * 3;
  const position = new Float32Array(count*3);
  const color = new Uint8Array(count*3), tone = new Uint8Array(count*2);
  // Keep the same overhang beyond the last posts on the shorter bay.
  // Otherwise its forward edge almost touches the fighter's nose.
  const fit = (mm, half, span) => {
    const value = mm / 1000, border = Math.sign(value)*half;
    return Math.abs(value) > half ? value - border + Math.sign(value)*span/2 : value*span/(2*half);
  };
  for (let i=0, j=0; i<faces.length; i+=4) {
    const finish = 5*faces[i+3];
    for (let k=0; k<3; k++, j++) {
      const v = 3*faces[i+k];
      position[j*3] = fit(points[v],9,across);
      position[j*3+1] = points[v+1]/1000;
      position[j*3+2] = fit(points[v+2],12,deep);
      for (let c=0; c<3; c++) color[j*3+c] = finishes[finish+c];
      tone[j*2] = finishes[finish+3];
      tone[j*2+1] = finishes[finish+4];
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(position,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(color,3,true));
  geometry.setAttribute('tone',new THREE.BufferAttribute(tone,2,true));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.userData.shared = true;
  bays.set(key,geometry);
  return geometry;
}

export function apronShades(group, surface) {
  return (site, u, v, across, deep) => {
    const [x,z] = site.where(u,v), [east,south] = site.where(u+1,v);
    const mesh = kitMesh(shadeGeometry(across,deep), {roughness:.79});
    mesh.name = 'flight line sunshade';
    mesh.userData.apronShade = true;
    mesh.position.set(x, surface + site.level, z);
    mesh.rotation.y = Math.atan2(z-south,east-x);
    group.add(mesh);
    return mesh;
  };
}
