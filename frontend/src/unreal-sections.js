// Make static sections for the offscreen camera before free look subdivides
// the original or rewrites its draw indices. Each section has a stable key
// over pans, captures and rewinds. It references the original vertex data.
import * as THREE from 'three';

export function nativeSections(mesh) {
  const {attributes,index} = mesh.geometry;
  const p = attributes.position;
  const {fallbackFaces,blockMetres} = mesh.userData;
  const cells = new Map(), a = new THREE.Vector3(), b = a.clone(), c = a.clone();
  let range = 0;
  for (let i=0; i<index.count; i+=3) {
    // Only omit a fixture's own faces. The slab, lights, manifolds,
    // apron lines and service annexes still come from the shared scene.
    if (range < fallbackFaces.length && i === 3*fallbackFaces[range][0]) {
      i = 3*fallbackFaces[range++][1]-3;
      continue;
    }
    const u=index.getX(i), v=index.getX(i+1), w=index.getX(i+2);
    a.fromBufferAttribute(p,u);
    b.fromBufferAttribute(p,v);
    c.fromBufferAttribute(p,w);
    const x = Math.floor((a.x+b.x+c.x)/(3*blockMetres));
    const z = Math.floor((a.z+b.z+c.z)/(3*blockMetres));
    const key = x*65536+z;
    let cell = cells.get(key);
    if (!cell) cells.set(key,cell={bounds:new THREE.Box3(), indices:[]});
    cell.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    cell.indices.push(u,v,w);
  }
  const sections = [], lookup = new Uint32Array(p.count);
  for (const {bounds,indices} of cells.values()) {
    const vertices = [], local = new Uint32Array(indices.length);
    for (let j=0; j<indices.length; ++j) {
      const global = indices[j];
      if (!lookup[global]) lookup[global] = vertices.push(global);
      local[j] = lookup[global]-1;
    }
    for (const id of vertices) lookup[id]=0;
    sections.push({attributes, sourceVertices:new Uint32Array(vertices),
      index:new THREE.BufferAttribute(local,1), bounds});
  }
  return sections;
}

// Two draw groups, one shared vertex buffer. Keep the old buildings in
// the shadow pass without allowing their walls to fill in the openings
// between the new crane trusses or across the new hangar doors.
export function shadowGroups(mesh) {
  const source=mesh.geometry, original=source.index.array;
  const ranges=mesh.userData.fallbackFaces;
  const split=original.length-ranges.reduce((n,[a,b])=>n+3*(b-a),0);
  const indices=new original.constructor(original.length);
  let previous=0, keep=0, shade=split;
  for (const [first,last] of ranges) {
    indices.set(original.subarray(previous,3*first),keep);
    indices.set(original.subarray(3*first,3*last),shade);
    keep+=3*first-previous;
    shade+=3*(last-first);
    previous=3*last;
  }
  indices.set(original.subarray(previous),keep);
  const g=new THREE.BufferGeometry();
  g.attributes=source.attributes;
  g.setIndex(new THREE.BufferAttribute(indices,1));
  g.addGroup(0,split,0);
  g.addGroup(split,indices.length-split,1);
  g.boundingSphere=source.boundingSphere;
  source.addEventListener('dispose',()=>g.dispose());
  return g;
}
