// Supply the regional ground that used to exist only in the display material.
// Heights, coast mask and surface colours are sampled from the same survey as
// the watch. The camera in Unreal draws these meshes and handles occlusion.
import * as THREE from 'three';
import {curvePlacement} from './unreal-terrain.js';

const N = 72;
const cache = new WeakMap();

function groundPatch(chart, x0, z0, cell, hole, units) {
  const count=(N+1)**2, position=new Float32Array(3*count), color=new Float32Array(3*count);
  const tone=new Float32Array(2*count), triangles=[], coverage=[0,0,0,0], present=new Uint8Array(count);
  for (let z=0, i=0; z<=N; z++) for (let x=0; x<=N; x++,i++) {
    const dx=(x-N/2)*cell, dz=(z-N/2)*cell, X=x0+dx, Z=z0+dz;
    const shore=chart.at(X,Z);
    const v=chart.cover?.(X,Z,coverage);
    const land=shore.shore<0 && (v?.[3] ?? 0)<.75;
    // A submerged rim makes the visible sea meet the shore at the waterline.
    const h=land ? 3.02+(chart.relief?.heightAt(X,Z) ?? 0) : -1.5;
    position.set([dx/units,(h-.08)/units,dz/units],3*i);
    const [tree,crop,city]=v || [shore.wild*.65,.2,.08];
    const c=1-.49*tree+.15*crop;
    color.set([.116*c+.08*city, .146*c+.035*city, .074*c+.087*city],3*i);
    tone.set([.21+.27*city+.13*tree, .47+.11*city-.1*tree],2*i);
    present[i]=Number(land);
    if (!x || !z) continue;
    if (hole && Math.max(Math.abs(dx-cell/2),Math.abs(dz-cell/2)) < hole-cell) continue;
    const a=i-N-2,b=a+1,d=i-1;
    if (present[a] || present[b] || present[d]) triangles.push(a,d,b);
    if (present[b] || present[d] || present[i]) triangles.push(b,d,i);
  }
  if (!triangles.length) return null;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(position,3));
  geometry.setAttribute('color',new THREE.BufferAttribute(color,3));
  geometry.setAttribute('tone',new THREE.BufferAttribute(tone,2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  geometry.surfaceKind=17;
  return geometry;
}

export function surveyMeshes(chart, spot) {
  if (!chart?.land || !spot) return [];
  const size=Math.max(500,Math.min(95000,spot.radius));
  const step=2**Math.ceil(Math.log2(size/27));
  const x=Math.round(spot.x/(step*8))*step*8, z=Math.round(spot.z/(step*8))*step*8;
  let patches=cache.get(chart);
  if (!patches) cache.set(chart,patches=new Map());
  const parts=[];
  for (let cell=step, hole=0; ; hole=cell*N/2,cell*=4) {
    // The native material reads local positions through half-precision UVs.
    // Use power-of-two units so even the outermost vertex fits (36 * 1024).
    // Restore metres in the pose before computing the curvature coefficients.
    const units=Math.max(1,cell/1024);
    const key=[x,z,cell,hole].join('/');
    if (!patches.has(key)) {
      if (patches.size >= 15) patches.delete(patches.keys().next().value);
      patches.set(key,groundPatch(chart,x,z,cell,hole,units));
    }
    const geometry=patches.get(key);
    if (geometry) {
      const m=new THREE.Matrix4().makeScale(units,units,units).setPosition(x,0,z).toArray();
      const curve=curvePlacement(m);
      parts.push({geometry, m, curve, n:geometry.attributes.position.count, rank:-1,
        material:{roughness:.96}});
    }
    if (cell*N/2 >= Math.min(85000,chart.box[2]/2)) break;
  }
  return parts;
}
