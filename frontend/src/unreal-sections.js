// Make static sections for the offscreen camera before free look subdivides
// the original or rewrites its draw indices. Each section has a stable key
// over pans, captures and rewinds. It references the original vertex data.
import * as THREE from 'three';

export function nativeSections(mesh) {
  const {attributes,index} = mesh.geometry;
  const p = attributes.position;
  const {fallbackFaces,blockMetres,equipmentFaces=[],freight=[]} = mesh.userData;
  const cells = new Map(), a = new THREE.Vector3(), b = a.clone(), c = a.clone();
  let range = 0, item = 0, load = 0;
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
    // Keep the small equipment separate so that a distant harbour still
    // has complete vehicles without the cost of their individual meshes.
    while (item<equipmentFaces.length && i>=3*equipmentFaces[item][1]) ++item;
    const equipment=item<equipmentFaces.length && i>=3*equipmentFaces[item][0];
    while (load<freight.length && i>=3*freight[load].faces[1]) ++load;
    const parcel=load<freight.length && i>=3*freight[load].faces[0]?freight[load]:null;
    const key = parcel ? 'f'+parcel.cell : 2*(x*65536+z)+Number(equipment);
    let cell = cells.get(key);
    if (!cell) cells.set(key,cell={bounds:new THREE.Box3(), indices:[],equipment,loads:parcel?[]:null});
    if (parcel && i===3*parcel.faces[0]) cell.loads.push(parcel);
    cell.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    cell.indices.push(u,v,w);
  }
  const sections = [], lookup = new Uint32Array(p.count);
  for (const {bounds,indices,equipment,loads} of cells.values()) {
    const vertices = [], local = new Uint32Array(indices.length);
    for (let j=0; j<indices.length; ++j) {
      const global = indices[j];
      if (!lookup[global]) lookup[global] = vertices.push(global);
      local[j] = lookup[global]-1;
    }
    for (const id of vertices) lookup[id]=0;
    sections.push({attributes, sourceVertices:new Uint32Array(vertices),
      index:new THREE.BufferAttribute(local,1), bounds,equipment,loads});
  }
  return sections;
}

// One shared vertex buffer. Keep the old buildings in
// the shadow pass without allowing their walls to fill in the openings
// between the new crane trusses or across the new hangar doors.
export function shadowGroups(mesh) {
  const source=mesh.geometry, original=source.index.array;
  const {fallbackFaces,equipmentFaces=[],freight=[]}=mesh.userData;
  const size=ranges=>ranges.reduce((n,[a,b])=>n+3*(b-a),0);
  const fixed=size(fallbackFaces), optional=size(equipmentFaces);
  const cargo=freight.map(f=>f.faces);
  const split=original.length-fixed-optional-size(cargo);
  const indices=new original.constructor(original.length);
  let previous=0, keep=0, shade=split, far=split+fixed;
  const ranges=fallbackFaces.concat(equipmentFaces,cargo).sort((a,b)=>a[0]-b[0]);
  let next=0, load=0;
  const bins=new Map();
  for (const range of ranges) {
    const [first,last]=range;
    indices.set(original.subarray(previous,3*first),keep);
    keep+=3*first-previous;
    if (range===cargo[load]) {
      const key=freight[load++].cell;
      if (!bins.has(key)) bins.set(key,[]);
      bins.get(key).push(range);
    } else if (range===equipmentFaces[next]) {
      indices.set(original.subarray(3*first,3*last),far);
      far+=3*(last-first);
      next++;
    } else {
      indices.set(original.subarray(3*first,3*last),shade);
      shade+=3*(last-first);
    }
    previous=3*last;
  }
  indices.set(original.subarray(previous),keep);
  const g=new THREE.BufferGeometry();
  g.attributes=source.attributes;
  g.setIndex(new THREE.BufferAttribute(indices,1));
  g.addGroup(0,split,0);
  g.addGroup(split,fixed,1);
  if (optional) g.addGroup(split+fixed,optional,2);
  // Keep one copy of the shadow geometry for every distance. Each parcel
  // belongs to exactly one bin, including all tiers of the same stack.
  if (bins.size) {
    g.userData.freightStart=g.groups.length;
    g.userData.bins=[];
    for (const [key,ranges] of bins) {
      const start=far;
      for (const [a,b] of ranges) {
        indices.set(original.subarray(3*a,3*b),far);
        far+=3*(b-a);
      }
      g.userData.bins.push({key,start,count:far-start});
    }
    maskFreight(g);
  }
  g.boundingSphere=source.boundingSphere;
  source.addEventListener('dispose',()=>g.dispose());
  return g;
}

// Merge adjacent ranges sharing a material instead of adding a draw per
// load. Only bins replaced by a complete native sample become shadow-only.
export function maskFreight(g,selected) {
  const {freightStart,bins}=g.userData;
  if (!bins) return;
  g.groups.length=freightStart;
  let last;
  for (const {key,start,count} of bins) {
    const material=selected?.has(key)?1:0;
    if (last && last.materialIndex===material) last.count+=count;
    else {
      g.addGroup(start,count,material);
      last=g.groups.at(-1);
    }
  }
}
