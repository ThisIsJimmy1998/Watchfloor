// Static scenery around a bay can extend forty kilometres. Keep each part
// small enough for Three's ordinary frustum test to reject it from a close
// picture. All passes and all cameras see the same triangles and materials.
import * as THREE from 'three';

const MAX_TRIANGLES = 24576, MIN_SPAN = 1250;

// Split on the longer side of the occupied area. Group using one vertex
// of each triangle, but take the bounds of the result from *all* corners.
// Keeping the order within a part also keeps the two halves of most quads
// next to one another in memory.
function split(p, order, scratch, lo, hi, depth, write) {
  if (hi - lo > MAX_TRIANGLES && depth < 6) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = lo; i < hi; i++) {
      const a = order[i] * 9, x = p[a], z = p[a + 2];
      x0 = Math.min(x, x0); x1 = Math.max(x, x1);
      z0 = Math.min(z, z0); z1 = Math.max(z, z1);
    }
    if (Math.max(x1 - x0, z1 - z0) > MIN_SPAN) {
      const axis = x1 - x0 > z1 - z0 ? 0 : 2;
      const middle = axis ? (z0 + z1) / 2 : (x0 + x1) / 2;
      let a = lo, b = 0;
      for (let i = lo; i < hi; i++) {
        const f = order[i];
        if (p[f * 9 + axis] < middle) order[a++] = f;
        else scratch[b++] = f;
      }
      order.set(scratch.subarray(0, b), a);
      split(p, order, scratch, lo, a, depth + 1, write);
      split(p, order, scratch, a, hi, depth + 1, write);
      return;
    }
  }
  write(order.subarray(lo, hi));
}

// Reuse equal vertices (including their exact normals, paint and tone).
// A small cache of recent corners suffices. A collision merely writes the
// vertex again. Keep positions and sensor values at their original precision.
function compact({position, normal, color, tone, deckLight, coating, skin: faces}, order, adjacent=false) {
  const p = position.array, n = normal.array, c = color.array, t = tone.array;
  const shade = deckLight?.array, surfaces = coating?.array, edges = faces?.array;
  const count = order.length * 3, sources = new Uint32Array(count);
  const indices = new Uint32Array(count), recent = new Uint32Array(8192);
  let used = 0, out = 0;
  for (let k = 0; k < order.length; k++) for (let j = 0; j < 3; j++) {
    const a = order[k] * 3 + j, u = a * 3;
    const key = (Math.imul(p[u] * 128, 3137) ^ Math.imul(p[u + 2] * 128, 4139) ^ Math.imul(p[u + 1] * 128, 2531)) & 8191;
    let i = recent[key] - 1;
    // Translated copies of one island must keep their vertex order.
    // For them compare only with the preceding face, independent of
    // cache collisions in either coordinate frame.
    if (adjacent) {
      i=-1;
      const end=out-j;
      if (end>=3) for(let corner=end-3;corner<end;corner++) {
        const slot=indices[corner], v=3*sources[slot];
        if (p[u]===p[v] && p[u+1]===p[v+1] && p[u+2]===p[v+2]) {
          i=slot;
          break;
        }
      }
    }
    if (i >= 0) {
      const b = sources[i], v = b * 3;
      if (p[u] === p[v] && p[u + 1] === p[v + 1] && p[u + 2] === p[v + 2] &&
          n[u] === n[v] && n[u + 1] === n[v + 1] && n[u + 2] === n[v + 2] &&
          c[u] === c[v] && c[u + 1] === c[v + 1] && c[u + 2] === c[v + 2] &&
          (!shade || shade[a] === shade[b]) && (!surfaces || surfaces[a] === surfaces[b]) &&
          (!edges || edges[4 * a] === edges[4 * b] && edges[4 * a + 1] === edges[4 * b + 1] && edges[4 * a + 2] === edges[4 * b + 2] && edges[4 * a + 3] === edges[4 * b + 3]) &&
          t[2 * a] === t[2 * b] && t[2 * a + 1] === t[2 * b + 1]) {
        indices[out++] = i;
        continue;
      }
    }
    sources[used] = a;
    indices[out++] = used++;
    recent[key] = used;
  }
  const pos = new Float32Array(used * 3), nor = new Int16Array(used * 3);
  const light = shade && new Uint8Array(used), skin = surfaces && new Uint8Array(used), face = edges && new Uint8Array(used * 4);
  const col = new Uint16Array(used * 3), ton = new Float32Array(used * 2);
  for (let i = 0; i < used; i++) {
    const a = sources[i];
    if (shade) light[i] = shade[a];
    if (surfaces) skin[i] = surfaces[a];
    if (edges) for (let k = 0; k < 4; k++) face[4 * i + k] = edges[4 * a + k];
    ton[2 * i] = t[2 * a]; ton[2 * i + 1] = t[2 * a + 1];
    for (let k = 0; k < 3; k++) {
      const u = 3 * i + k, v = 3 * a + k;
      pos[u] = p[v];
      nor[u] = Math.round(Math.min(1, Math.max(-1, n[v])) * 32767);
      col[u] = Math.round(Math.min(1, Math.max(0, c[v])) * 65535);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (light) g.setAttribute('deckLight', new THREE.BufferAttribute(light, 1, true));
  if (skin) g.setAttribute('coating', new THREE.BufferAttribute(skin, 1));
  if (face) g.setAttribute('skin', new THREE.BufferAttribute(face, 4, true));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  g.setAttribute('tone', new THREE.BufferAttribute(ton, 2));
  g.setIndex(new THREE.BufferAttribute(used < 65536 ? new Uint16Array(indices) : indices, 1));
  g.computeBoundingSphere();
  return g;
}

// A freshly made marine kit can also be packed *before* it is repeated.
// These kits carry an optional byte of baked deck lighting per corner.
export function compactKit(geometry,{adjacent=false}={}) {
  const order = new Uint32Array(geometry.attributes.position.count / 3);
  for (let i = 0; i < order.length; i++) order[i] = i;
  const packed = compact(geometry.attributes, order, adjacent);
  if (geometry.userData.shared) packed.userData.shared = true;
  return packed;
}

// Only for plain, newly made works kits. Leave instancing, custom finish
// attributes, animation layers, shared models and terrain untouched.
export function coastalBatches(root) {
  const meshes = [];
  root.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.material.transparent) return;
    const geometry = m.geometry, a = geometry.attributes;
    if (geometry.index || geometry.userData.shared || geometry.groups.length || !a.position ||
        !a.normal || !a.color || !a.tone || Object.keys(a).some(k => !['position', 'normal', 'color', 'tone', 'skin'].includes(k)) ||
        a.position.count < 6000) return;
    meshes.push(m);
  });
  for (const m of meshes) {
    const attributes = m.geometry.attributes, count = attributes.position.count / 3;
    const order = new Uint32Array(count);
    for (let i = 0; i < count; i++) order[i] = i;
    let first = true;
    split(attributes.position.array, order, new Uint32Array(count), 0, count, 0, part => {
      const geometry = compact(attributes, part);
      if (first) {
        m.geometry = geometry;
        first = false;
      } else {
        const piece = new THREE.Mesh(geometry, m.material);
        piece.name = m.name;
        piece.castShadow = m.castShadow;
        piece.receiveShadow = m.receiveShadow;
        m.add(piece);
      }
    });
  }
  return root;
}
