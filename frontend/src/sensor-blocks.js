// Large fixed meshes share one material and one draw call. Keep their
// vertex buffers intact and only submit indices of blocks the lens sees.
// Compute a triangle's block from its centre, but include ALL its corners
// in the bounds, including the long faces of runways and bridges.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';

// Native geometry survives camera movement. Its index buffer must never
// be the clipped, reordered scratch list from one particular browser draw.
const originalIndices = new WeakMap();
export function captureIndex(geometry) {
  return originalIndices.has(geometry) ? originalIndices.get(geometry) : geometry.index;
}

function groupTriangles(p,original,count,span) {
  const groups = new Map();
  // Count first, then scatter into one exact-size buffer. Large airfields
  // otherwise grow and discard temporary arrays of triangle indices
  // on the first live frame. Keep first-seen block and triangle order.
  const membership = new Uint32Array(count / 3);
  for (let i = 0; i < count; i += 3) {
    const u = original ? original[i] : i, v = original ? original[i+1] : i+1, w = original ? original[i+2] : i+2;
    const ax = p.getX(u), bx = p.getX(v), cx = p.getX(w);
    const az = p.getZ(u), bz = p.getZ(v), cz = p.getZ(w);
    const ay = p.getY(u), by = p.getY(v), cy = p.getY(w);
    const key = Math.floor((ax+bx+cx)/(3*span))*65536 + Math.floor((az+bz+cz)/(3*span));
    let block = groups.get(key);
    if (!block) groups.set(key,block = {id:groups.size, bounds:new THREE.Box3(), count:0, visible:true});
    const {min,max} = block.bounds;
    min.set(Math.min(min.x,ax,bx,cx),Math.min(min.y,ay,by,cy),Math.min(min.z,az,bz,cz));
    max.set(Math.max(max.x,ax,bx,cx),Math.max(max.y,ay,by,cy),Math.max(max.z,az,bz,cz));
    membership[i/3] = block.id;
    block.count += 3;
  }
  return {groups,membership};
}

function partition(mesh) {
  const g = mesh.geometry, p = g.attributes.position;
  const count = g.index?.count ?? p.count;
  if (count < 24000 || g.groups.length || mesh.isInstancedMesh || mesh.material.transparent ||
      g.drawRange.start || g.drawRange.count < count || g.userData.shared) return;
  const original = g.index?.array, span = mesh.userData.blockMetres;
  const {groups,membership} = groupTriangles(p,original,count,span);
  if (groups.size < 4) return;
  const Type = original?.constructor ?? (p.count >= 65535 ? Uint32Array : Uint16Array);
  const blocks = [...groups.values()];
  const sorted = new Type(count), cursor = new Uint32Array(blocks.length);
  let offset = 0;
  for (const block of blocks) {
    cursor[block.id] = offset;
    block.indices = sorted.subarray(offset,offset + block.count);
    offset += block.count;
  }
  for (let i = 0; i < count; i += 3) {
    const id = membership[i/3], j = cursor[id];
    sorted[j] = original ? original[i] : i;
    sorted[j+1] = original ? original[i+1] : i+1;
    sorted[j+2] = original ? original[i+2] : i+2;
    cursor[id] += 3;
  }
  // Reuse the same GPU element buffer even after a turn. The original
  // order is restored for plan pictures, which may use another camera.
  const source = original?.slice();
  originalIndices.set(g,source ? new THREE.BufferAttribute(source,1) : null);
  if (!original) {
    const sequential = new Type(count);
    for (let i=0; i<count; i++) sequential[i]=i;
    g.setIndex(new THREE.BufferAttribute(sequential,1));
  }
  const index = g.index.setUsage(THREE.DynamicDrawUsage);
  // A pan changes the frustum and Earth drop, but a fixed district
  // stays in its frame. Only transform its corners when that changes.
  const box = new THREE.Box3(), pose = new THREE.Matrix4();
  for (const block of blocks) block.world = block.bounds.clone();
  let clipped = false;
  return frustum => {
    if (!frustum && !clipped) return;
    if (frustum && !pose.equals(mesh.matrixWorld)) {
      pose.copy(mesh.matrixWorld);
      for (const block of blocks) block.world.copy(block.bounds).applyMatrix4(pose);
    }
    let changed = false;
    for (const block of blocks) {
      let visible = true;
      if (frustum) {
        box.copy(block.world);
        // Curvature can lower either end of the block. Include the flat
        // datum for airfield backdrops which taper towards the horizon.
        const dx = Math.max(Math.abs(box.min.x-CURVE[0]),Math.abs(box.max.x-CURVE[0]));
        const dz = Math.max(Math.abs(box.min.z-CURVE[1]),Math.abs(box.max.z-CURVE[1]));
        box.min.y = Math.min(0,box.min.y) - CURVE[2]*(dx*dx+dz*dz);
        box.max.y = Math.max(box.max.y,block.bounds.max.y + mesh.matrixWorld.elements[13]);
        // Allow for shadows cast into the view by neighbouring blocks.
        box.expandByScalar(mesh.castShadow ? Math.max(100, 3*(box.max.y-box.min.y)) : 8);
        visible = frustum.intersectsBox(box);
      }
      if (visible !== block.visible) changed = true;
      block.visible = visible;
    }
    if (!changed && frustum) return;
    let length = 0;
    if (!frustum) {
      if (source) index.array.set(source);
      else for (let i=0; i<count; i++) index.array[i]=i;
      length = count;
    } else {
      for (const block of blocks) if (block.visible) {
        index.array.set(block.indices,length);
        length += block.indices.length;
      }
    }
    clipped = !!frustum;
    g.setDrawRange(0,length);
    if (length) {
      index.clearUpdateRanges();
      index.addUpdateRange(0,length);
      index.needsUpdate = true;
    }
  };
}

export function sceneryBlocks(root) {
  const updates = [];
  root.traverse(object => {
    if (!object.userData.blockMetres) return;
    const update = partition(object);
    if (update) updates.push(update);
  });
  return frustum => { for (const update of updates) update(frustum); };
}
