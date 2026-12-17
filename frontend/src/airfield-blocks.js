// A single InstancedMesh can span an entire settlement. Group the placements
// by block, then upload only the visible blocks. They still draw in one call.
// This is for fixed scenery. A parked car and its paint must move together
// in the buffer, as must a house, its roof finish and its front door.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';

export function addBlocks(group, mesh, span = 228, shade = 70, maxHeight = Infinity) {
  mesh.computeBoundingSphere();
  const planHeight = mesh.userData.planHeight;
  if (mesh.count < 128 && !Number.isFinite(maxHeight) && !planHeight &&
      !mesh.userData.instanceView && !mesh.userData.instanceReach)
    return group.add(mesh);
  const byKey = new Map(), m = new THREE.Matrix4(), point = new THREE.Vector3();
  const box = new THREE.Box3();
  const attributes = [mesh.instanceMatrix, ...Object.values(mesh.geometry.attributes)
    .filter(a => a.isInstancedBufferAttribute)];
  if (mesh.instanceColor) attributes.push(mesh.instanceColor);
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m);
    point.setFromMatrixPosition(m);
    const key = Math.floor(point.x / span) + ',' + Math.floor(point.z / span);
    if (!byKey.has(key)) byKey.set(key, {indices: [], bounds: new THREE.Box3(), visible: true});
    const block = byKey.get(key);
    block.indices.push(i);
    const sphere = mesh.geometry.boundingSphere;
    point.copy(sphere.center).applyMatrix4(m);
    box.set(point, point).expandByScalar(sphere.radius * m.getMaxScaleOnAxis());
    block.bounds.union(box);
  }
  const blocks = [];
  for (const {bounds, indices} of byKey.values()) {
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    sphere.radius += shade;
    const source = attributes.map(({array, itemSize}) => {
      const out = new array.constructor(indices.length * itemSize);
      for (let i = 0; i < indices.length; i++) {
        const offset = indices[i] * itemSize;
        for (let j = 0; j < itemSize; j++) out[i * itemSize + j] = array[offset + j];
      }
      return out;
    });
    blocks.push({sphere, source, count: indices.length, visible: true});
  }

  const lod = new THREE.LOD(), shape = new THREE.Sphere(), frustum = new THREE.Frustum();
  lod.name = mesh.name + ' blocks';
  lod.add(mesh);
  mesh.frustumCulled = false;
  const reach = mesh.userData.instanceReach;
  // The colour pass and range mask share the same camera. Even blocks
  // without per-instance reach can reuse their first frustum test.
  const last = {pose: new THREE.Matrix4(), projection: new THREE.Matrix4(),
    model: new THREE.Matrix4(), curve: new THREE.Vector3()};
  let revision, omitted = true;
  lod.update = camera => {
    // Orthographic photographs have one scale across all blocks, even
    // on a high plateau. Opt in only small fittings, not the structures.
    if (planHeight && camera.isOrthographicCamera &&
        planHeight * Math.abs(camera.projectionMatrix.elements[5]) < 2) {
      mesh.visible = false;
      mesh.count = 0;
      omitted = true;
      return;
    }
    const view = mesh.userData.instanceView;
    let changed = omitted || view?.revision !== revision;
    omitted = false;
    revision = view?.revision;
    if (!changed && last.pose.equals(camera.matrixWorldInverse) &&
        last.projection.equals(camera.projectionMatrix) && last.model.equals(mesh.matrixWorld) &&
        last.curve.x === CURVE[0] && last.curve.y === CURVE[1] && last.curve.z === CURVE[2]) return;
    last.pose.copy(camera.matrixWorldInverse);
    last.projection.copy(camera.projectionMatrix);
    last.model.copy(mesh.matrixWorld);
    last.curve.fromArray(CURVE);
    if (reach) changed = true;
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    // Optionally drop fittings that project to a fraction of a pixel.
    // Measure the vertical field in metres at the front of each block,
    // so the lens can bring them back from any distance. A deterministic
    // threshold keeps repeat photographs identical after moving the camera.
    const v = camera.matrixWorldInverse.elements;
    const limit = camera.isPerspectiveCamera ? maxHeight * camera.projectionMatrix.elements[5] / 2 : Infinity;
    function inFrame() {
      shape.applyMatrix4(mesh.matrixWorld);
      if (CURVE[2]) {
        const p = shape.center, d = Math.hypot(p.x - CURVE[0], p.z - CURVE[1]);
        p.y -= CURVE[2] * d * d;
        shape.radius *= 1 + Math.abs(CURVE[2]) * (2 * d + shape.radius);
      }
      const c = shape.center;
      const depth = -(v[2] * c.x + v[6] * c.y + v[10] * c.z + v[14]);
      return depth - shape.radius <= limit && frustum.intersectsSphere(shape);
    }
    for (const block of blocks) {
      shape.copy(block.sphere);
      const visible = inFrame();
      if (visible !== block.visible) changed = true;
      block.visible = visible;
    }
    if (!changed) return;
    let n = 0;
    for (const block of blocks) {
      if (!block.visible) continue;
      for (let i = 0; i < attributes.length; i++) {
        const a = attributes[i];
        a.array.set(block.source[i], n * a.itemSize);
      }
      n += block.count;
    }
    // A landscape can mix small distant instances into its ground
    // texture. Compact every attribute in lockstep. This always starts
    // from the original matrices, even after a sequence of short zooms.
    // A narrow field of view can pick up many blocks in a row. Small
    // attachments may opt into a tighter pass using their reach from
    // each anchor in mesh coordinates, allowing for nearby shadows.
    if (view || reach) {
      const matrices = mesh.instanceMatrix.array;
      let out = 0;
      for (let i = 0; i < n; i++) {
        const start = i * 16;
        if (reach) {
          shape.center.fromArray(matrices, start + 12);
          shape.radius = reach;
          if (!inFrame()) continue;
        }
        const scale = view ? view.scale(matrices[start + 12], matrices[start + 14]) : 1;
        if (scale <= .03) continue;
        if (out !== i) for (const a of attributes) {
          a.array.copyWithin(out * a.itemSize, i * a.itemSize, (i + 1) * a.itemSize);
        }
        if (scale < 1) {
          const index = out * 16;
          for (let k = 0; k < 12; k++) matrices[index+k] *= scale;
        }
        out++;
      }
      n = out;
    }
    mesh.visible = (mesh.count = n) > 0;
    if (n) for (const a of attributes) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
  };
  group.add(lod);
}
