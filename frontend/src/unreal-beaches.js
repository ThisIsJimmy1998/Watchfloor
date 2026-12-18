// Render the Bashi islands continuously from surf to summit, and the
// shared Scarborough cay. The original contours also drive the water,
// chart, depth and visibility passes. Never resample the edge against a
// bounding ellipse or generate a second island for the other PIR.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {hash} from './target-works.js';
import {anchor} from './unreal-shore.js';

const shores=new WeakMap();
const details={
  wrack:[4.1,5800], shingle:[4.6,9100], spinifex:[3.3,6100],
};

// Sample by surface area, not triangle count. Fit each drift line to the
// supporting triangle, with the long axis nearly parallel to high water.
function scatter(root, tri, profile, cay, seed) {
  const up=tri.getNormal(new THREE.Vector3());
  if (up.y < .82 || up.y > .999999) return;
  const r=i=>hash(seed,i);
  const a=.09+.73*r(1), b=.09+(.82-a)*r(2), c=1-a-b;
  const v=profile[0]*a+profile[1]*b+profile[2]*c;
  if (v<.12 || v>.94) return;
  const p=tri.a.clone().multiplyScalar(a).addScaledVector(tri.b,b).addScaledVector(tri.c,c);
  if (p.y<.16) return;
  const family=(!cay && v<.40) ? 'spinifex' : v<.68 && r(3)>(cay ? .79 : .38) ? 'wrack' : 'shingle';
  const density=family==='spinifex' ? 40 : family==='shingle' ? 78 : 59;
  if (r(4)>tri.getArea()/density) return;
  const x=new THREE.Vector3(up.z,0,-up.x).normalize();
  x.applyAxisAngle(up,(r(5)-.5)*.53+(r(6)<.5 ? Math.PI : 0));
  const z=new THREE.Vector3().crossVectors(x,up);
  const s=.62+.49*r(7);
  const m=new THREE.Matrix4().makeBasis(x,up,z).scale(new THREE.Vector3(s,.77+.44*r(8),s*(.72+.36*r(9))));
  m.setPosition(p.addScaledVector(up,-.026));
  anchor(root,family,Math.floor(3*r(10)),m,...details[family]);
}

export function prepareBeaches(root) {
  if (shores.has(root)) return shores.get(root);
  const ground=root.userData.ground, cay=ground?.place?.name==='scarborough';
  if (!ground || (!cay && root.name!=='BARRIER')) return;
  const parts=[];
  for (const land of ground.lands) {
    if (land.edge!=='beach' || land.kind!==(cay ? 'sand' : 'scrub')) continue;
    const model=land.mesh, source=model.geometry;
    const {position:p,normal:n,coast}=source.attributes;
    const cells=new Map();
    const tri=new THREE.Triangle(), ids=source.index.array;
    for (let i=0;i<ids.length;i+=3) {
      const face=ids.subarray(i,i+3), profile=Array.from(face,k=>coast.getX(k));
      tri.setFromAttributeAndIndices(p,...face);
      // A single loose island sphere would appear in nearby water views.
      // Keep the coastline and mountain in one draw with small cull cells.
      const key=Math.floor(tri.a.x/80)*65536+Math.floor(tri.a.z/80);
      if (!cells.has(key)) cells.set(key,new THREE.Box3());
      cells.get(key).expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
      if (Math.max(...profile)>0) scatter(root,tri,profile,cay,i+parts.length*160001);
    }
    const bounds=Array.from(cells.values());
    const centre=bounds.reduce((b,cell)=>b.union(cell),new THREE.Box3()).getCenter(new THREE.Vector3());
    centre.y=0;
    const position=p.clone(), tint=new THREE.Color(land.color);
    const color=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
    const tone=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
    for (let j=0;j<p.count;j++) {
      position.setXYZ(j,p.getX(j)-centre.x,p.getY(j),p.getZ(j)-centre.z);
      color.setXYZ(j,tint.r,tint.g,tint.b);
      tone.setXY(j,land.sar,land.ir);
    }
    // Snapshot the index before any browser visibility pass can reorder it.
    const geometry={beach:cay ? 2 : 1,attributes:{position,normal:n,color,tone,coast},
      index:source.index.clone()};
    parts.push({model,geometry,bounds,centre});
  }
  shores.set(root,parts);
  return parts;
}

export function visibleBeaches(root,lens) {
  const parts=[], box=new THREE.Box3();
  if (!root.visible || !shores.has(root)) return parts;
  const [cx,cz,k]=CURVE;
  for (const {model,geometry,bounds,centre} of shores.get(root)) {
    if (!model.visible || !model.material.visible) continue;
    if (!bounds.some(cell=>{
      box.copy(cell).applyMatrix4(model.matrixWorld);
      if (k) {
        const far=(lo,hi,c)=>Math.max(Math.abs(lo-c),Math.abs(hi-c));
        box.min.y-=k*(far(box.min.x,box.max.x,cx)**2+far(box.min.z,box.max.z,cz)**2);
      }
      return lens.intersectsBox(box);
    })) continue;
    // Expand Earth drop around the strand's origin. Each endpoint of a
    // long beach follows the sea even in an oblique, distant free look.
    const m=model.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(centre.x,0,centre.z)).toArray();
    const x=m[12]-cx,z=m[14]-cz;
    m[13]-=k*(x*x+z*z);
    const curve=[2*k*(x*m[0]+z*m[2]),2*k*(x*m[8]+z*m[10]),k*(m[0]**2+m[2]**2),k*(m[8]**2+m[10]**2)];
    parts.push({model,geometry,m,curve,material:{roughness:.88},rank:1,n:geometry.attributes.position.count});
  }
  return parts;
}
