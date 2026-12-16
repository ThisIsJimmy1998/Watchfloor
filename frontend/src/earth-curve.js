// One curvature for everything a free look draws of the world. The scenes, the sea and the sheet of country are
// built flat on a frame that touches the Earth at the point looked at; seen from an aircraft they must fall away
// with the Earth, each point by its own distance from that point, or a place forty kilometres across would be a
// board laid on a ball (lowered whole it sank under the sea on one side and floated over it on the other). The fall
// is put into three.js's own projection of a vertex, so every material built from its chunks follows without knowing:
// CURVE is [x, z of the point of touch, 1 / (2 R)], all noughts when the world is to be drawn flat (every picture
// but a free look). Shadow maps are drawn flat (their materials are not given the uniform), and shadows are looked
// up by the flat place too, so the two agree.
// A material with its own vertex program takes part by adding `wfCurve: {value: CURVE}` to its uniforms and passing
// its world position through `wfCurved()` (CURVE_GLSL) before the view matrix.
import * as THREE from 'three';

export const CURVE = new Float32Array(3);
export const CURVE_GLSL = 'uniform vec3 wfCurve;\nvec4 wfCurved(vec4 world) { vec2 wfOff = world.xz - wfCurve.xy; world.y -= wfCurve.z * dot(wfOff, wfOff); return world; }\n';
// (for a point given in the model's own space, the eye-space place of it on the curved world)
export const CURVE_EYE = 'viewMatrix * wfCurved(modelMatrix * vec4(position, 1.))';
export function setCurve(x = 0, z = 0, k = 0) { CURVE[0] = x; CURVE[1] = z; CURVE[2] = k; }

const chunk = THREE.ShaderChunk, MARK = '/*wf-curve*/';
if (!chunk.common.includes(MARK)) {
  chunk.common = MARK + '\nuniform vec3 wfCurve;\n' + chunk.common;
  const plain = 'mvPosition = modelViewMatrix * mvPosition;';
  if (!chunk.project_vertex.includes(plain)) throw new Error('earth-curve: three.js has changed how it projects a vertex');
  chunk.project_vertex = chunk.project_vertex.replace(plain,
    'if (wfCurve.z != 0.) { vec4 wfAt = modelMatrix * mvPosition; vec2 wfOff = wfAt.xz - wfCurve.xy; wfAt.y -= wfCurve.z * dot(wfOff, wfOff); mvPosition = viewMatrix * wfAt; } else mvPosition = modelViewMatrix * mvPosition;');
  // every built-in material but those the shadow maps are drawn with shares the one value (a typed array is handed on
  // by reference when a material's uniforms are copied)
  for (const [name, lib] of Object.entries(THREE.ShaderLib)) if (!['depth', 'distance', 'distanceRGBA', 'shadow', 'background', 'backgroundCube', 'cube', 'equirect'].includes(name)) lib.uniforms.wfCurve = {value: CURVE};
}

// A flat face many kilometres across cannot follow the curve: only its corners fall, and its middle is left hanging
// under the Earth's surface (a chord 20 km long sags 8 m), where the sea then shows through the land. So whatever a
// scene lays in triangles with sides longer than `limit` metres is cut, once, when the scene is built: every side
// longer than the limit is halved, in every triangle that has it (so neighbours are cut alike and no crack opens),
// until none is left. Everything a vertex carries is eased between the corners. A side of 2.5 km sags 12 cm.
export function followCurve(root, limit = 2500) {
  let cut = 0;
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return;
    const g = o.geometry;
    if (g.groups?.length > 1 || g.userData.curved) return;
    g.computeBoundingBox();
    const scale = Math.max(o.matrixWorld.elements[0], 1), box = g.boundingBox;
    if (Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * scale < limit) return;
    // (most meshes have no such face: look before taking the mesh apart)
    { const P = g.attributes.position, I = g.index?.array, n = I ? I.length : P.count, lim2 = (limit / scale) ** 2;
      let long = false;
      for (let t = 0; t < n && !long; t += 3) for (let e = 0; e < 3; e++) {
        const a = I ? I[t + e] : t + e, b = I ? I[t + (e + 1) % 3] : t + (e + 1) % 3, dx = P.getX(a) - P.getX(b), dy = P.getY(a) - P.getY(b), dz = P.getZ(a) - P.getZ(b);
        if (dx * dx + dy * dy + dz * dz > lim2) { long = true; break; }
      }
      if (!long) { g.userData.curved = true; return; } }
    const names = Object.keys(g.attributes), sizes = names.map(n => g.attributes[n].itemSize), stride = sizes.reduce((a, b) => a + b, 0), at = names.map((n, i) => sizes.slice(0, i).reduce((a, b) => a + b, 0));
    const p = names.indexOf('position'), count = g.attributes.position.count;
    let verts = [];
    for (let v = 0; v < count; v++) names.forEach((n, i) => { const a = g.attributes[n]; for (let k = 0; k < sizes[i]; k++) verts.push(a.array[v * sizes[i] + k]); });
    let tris = g.index ? Array.from(g.index.array) : Array.from({length: count}, (_, i) => i);
    const far = (a, b) => Math.hypot(verts[a * stride + at[p]] - verts[b * stride + at[p]], verts[a * stride + at[p] + 1] - verts[b * stride + at[p] + 1], verts[a * stride + at[p] + 2] - verts[b * stride + at[p] + 2]) * scale > limit;
    for (let pass = 0; pass < 8; pass++) {
      const mids = new Map(), next = [];
      const mid = (a, b) => {
        const key = a < b ? a * 4194304 + b : b * 4194304 + a;
        let m = mids.get(key);
        if (m == null) { m = verts.length / stride; for (let k = 0; k < stride; k++) verts.push((verts[a * stride + k] + verts[b * stride + k]) / 2); mids.set(key, m); }
        return m;
      };
      let any = false;
      for (let t = 0; t < tris.length; t += 3) {
        const a = tris[t], b = tris[t + 1], c = tris[t + 2], ab = far(a, b), bc = far(b, c), ca = far(c, a), n = ab + bc + ca;
        if (!n) { next.push(a, b, c); continue; }
        any = true;
        if (n === 3) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); next.push(a, x, z, x, b, y, z, y, c, x, y, z); }
        else if (n === 1) { if (ab) { const x = mid(a, b); next.push(a, x, c, x, b, c); } else if (bc) { const y = mid(b, c); next.push(a, b, y, a, y, c); } else { const z = mid(c, a); next.push(a, b, z, z, b, c); } }
        else if (!ab) { const y = mid(b, c), z = mid(c, a); next.push(a, b, y, a, y, z, z, y, c); }
        else if (!bc) { const x = mid(a, b), z = mid(c, a); next.push(a, x, z, x, b, c, x, c, z); }
        else { const x = mid(a, b), y = mid(b, c); next.push(a, x, c, x, y, c, x, b, y); }
      }
      tris = next;
      if (!any) break;
    }
    if (verts.length / stride === count) { g.userData.curved = true; return; }
    const total = verts.length / stride, fresh = new THREE.BufferGeometry();
    names.forEach((n, i) => { const old = g.attributes[n], array = new old.array.constructor(total * sizes[i]); for (let v = 0; v < total; v++) for (let k = 0; k < sizes[i]; k++) array[v * sizes[i] + k] = verts[v * stride + at[i] + k]; fresh.setAttribute(n, new THREE.BufferAttribute(array, sizes[i], old.normalized)); });
    fresh.setIndex(tris); fresh.userData = {...g.userData, curved: true};
    fresh.boundingBox = g.boundingBox; fresh.boundingSphere = g.boundingSphere;
    o.geometry = fresh; g.dispose(); cut++;
  });
  return cut;
}
