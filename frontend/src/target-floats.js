// Things that float or stand in the water, in metres: barrier pontoons, fish pens, dredge pipelines,
// marks on the surface (sediment plumes, old tracks, stains) and the piled platform.
// Each model is one mesh built with the kit, so a boom of a hundred pontoons is a single draw.
import {compactKit} from './coastal-batches.js';
import * as THREE from 'three';
import {M, C, look, box, kitMesh, tone} from './target-core.js';
import {note, wake, seaTiles} from './target-water.js';
import {yard} from './target-shipyard.js';
import {deckLight, hullFinish} from './hull-finish.js';
import {cable, penTow, shoreChain} from './marine-lines.js';
import {pipeline} from './float-pipe.js';
import {pontoonGeometry, linkGeometry, buoyGeometry} from './float-hardware.js';
import {netOfPen, penGeometry} from './aquaculture.js';
import {workingDeck} from './offshore-deck.js';

const RAD = Math.PI / 180;
const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
// Repeating a packed kit needs only a rotated position and normal, with
// the other attributes and relative indices carried through unaltered.
function copies(geometry, places) {
  const source = geometry.index ? geometry : compactKit(geometry);
  const {position, normal} = source.attributes;
  const count = position.count, total = count * places.length;
  const out = new THREE.BufferGeometry();
  const indices = total < 65536 ? new Uint16Array(source.index.count * places.length) :
    new Uint32Array(source.index.count * places.length);
  for (const [key, a] of Object.entries(source.attributes)) {
    const data = new a.array.constructor(a.array.length * places.length);
    out.setAttribute(key, new THREE.BufferAttribute(data, a.itemSize, a.normalized));
  }
  const p = out.attributes.position.array, n = out.attributes.normal.array;
  const axis = v => Math.max(-32767, Math.min(32767, Math.round(v)));
  places.forEach(([x,z,yaw], k) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), offset = k*count;
    for (const key of ['color','tone','deckLight']) {
      const data = source.attributes[key]?.array;
      if (data) out.attributes[key].array.set(data, k * data.length);
    }
    for (let i = 0; i < source.index.count; i++)
      indices[k*source.index.count+i] = source.index.array[i] + offset;
    for (let i = 0; i < count; i++) {
      const a = 3*i, b = 3*offset+a;
      const u = position.array[a], v = position.array[a+2];
      p[b] = u*c + v*s + x; p[b+1] = position.array[a+1]; p[b+2] = -u*s + v*c + z;
      const nx = normal.array[a], nz = normal.array[a+2];
      n[b] = axis(nx*c + nz*s); n[b+1] = normal.array[a+1]; n[b+2] = axis(-nx*s + nz*c);
    }
  });
  out.setIndex(new THREE.BufferAttribute(indices,1));
  out.computeBoundingSphere();
  return out;
}

const PITCH = 13.2;                                                          // 12 m of pontoon and a short link

// ---- Marks on the water or the ground that are not objects: a soft-edged stain, and the old track of a vessel.
const stains = new Map();
function stainMaterial(color, sar, ir, opacity) {
  const key = [color, sar, ir, opacity].join();
  if (stains.has(key)) return stains.get(key);
  const m = new THREE.MeshStandardMaterial({color, roughness: 1, transparent: true, depthWrite: false});
  const uniforms = {wfSensor: look.sensor, wfGrainMap: {value: seaTiles().grain}, wfStain: {value: new THREE.Vector3(sar, ir, opacity)}};
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec2 wfAt;\nvarying vec3 wfWorld;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfAt = position.xy; wfWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float wfSensor; uniform vec3 wfStain; uniform sampler2D wfGrainMap; varying vec2 wfAt; varying vec3 wfWorld;')
      .replace('#include <color_fragment>', `
        vec2 gp = wfWorld.xz / 7., gi = floor(gp), gf = fract(gp); gf = gf * gf * (3. - 2. * gf);
        float ragged = texture2D(wfGrainMap, (gi + gf + .5) / 256.).r;
        diffuseColor.a = wfStain.z * (1. - smoothstep(.35, 1., length(wfAt) + .45 * (ragged - .5)));
        if (wfSensor > .5) diffuseColor.rgb = vec3(wfSensor < 1.5 ? pow(wfStain.x, 1.6) : .08 + .8 * wfStain.y);`);
  };
  m.customProgramCacheKey = () => 'wf-stain';
  stains.set(key, m);
  return m;
}
const stainShape = new THREE.CircleGeometry(1, 40);
stainShape.userData.shared = true;

// The slick a slow vessel leaves: a ribbon of smoothed water that outlasts its wake by a long time. It adds
// a little light and takes a little away, as the wake does, so it shows on deep water and on shoal alike.
let trackPaint;
function trackMaterial() {
  if (trackPaint) return trackPaint;
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 1, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
  const uniforms = {wfSensor: look.sensor, wfGrainMap: {value: seaTiles().grain}};
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'attribute vec2 lane;\nvarying vec2 wfLane;\nvarying vec3 wfWorld;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfLane = lane; wfWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float wfSensor; uniform sampler2D wfGrainMap; varying vec2 wfLane; varying vec3 wfWorld;')
      .replace('#include <color_fragment>', `
        vec2 gp = wfWorld.xz / 6., gi = floor(gp), gf = fract(gp); gf = gf * gf * (3. - 2. * gf);
        float streak = texture2D(wfGrainMap, (gi + gf + .5) / 256.).g;
        float slick = (1. - smoothstep(.25, 1., abs(wfLane.y) + .3 * (streak - .5))) * wfLane.x * (.6 + .8 * streak);`)
      .replace('#include <opaque_fragment>', `
        vec3 lift = vec3(.02, .04, .046);
        #if NUM_HEMI_LIGHTS > 0
          lift *= hemisphereLights[0].skyColor;
        #endif
        if (wfSensor < .5) { outgoingLight = lift * slick; diffuseColor.a = 1. - .14 * slick; }
        else if (wfSensor < 1.5) { outgoingLight = vec3(0.); diffuseColor.a = 1. - .7 * slick; }      // smoothed water returns nothing to a radar
        else { outgoingLight = vec3(.006 * slick); diffuseColor.a = 1.; }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wf-track';
  return trackPaint = m;
}
// A smooth curve through the given points (Catmull-Rom), sampled about every `step` metres. Points are [x, z] or [x, z, y].
function curve(points, step) {
  if (points.length < 3) return points.map(p => [p[0], p[1], p[2] ?? null]);
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[2] ?? 0, p[1])), false, 'centripetal');
  return path.getSpacedPoints(Math.max(2, Math.round(path.getLength() / step))).map(v => [v.x, v.z, points[0][2] == null ? null : v.y]);
}

let platformShape;
export const floats = {
  // One pontoon at (x, z), turned `rot` radians about the vertical.
  pontoon(g, x, z, rot) {
    const p = kitMesh(pontoonGeometry());
    p.material = hullFinish();
    p.position.set(x, 0, z); p.rotation.y = rot; p.name = 'pontoon';
    g.add(p);
    return p;
  },
  // A boom of pontoons linked end to end in a straight line from a to b ([x, z]): as many as fit. One mesh.
  // Returns how many there are and where the line ends.
  boom(g, [ax, az], [bx, bz]) {
    const length = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / length, uz = (bz - az) / length, yaw = -Math.atan2(uz, ux), n = Math.max(1, Math.floor((length + PITCH - 12) / PITCH));
    const floatsAt = Array.from({length: n}, (_, i) => [ax + ux * (6 + i * PITCH), az + uz * (6 + i * PITCH), yaw]);
    const links = floatsAt.slice(1).map(([x, z]) => [x - ux * PITCH / 2, z - uz * PITCH / 2, yaw]);
    const line = new THREE.Mesh(copies(pontoonGeometry(), floatsAt), hullFinish());
    line.castShadow = line.receiveShadow = true; line.name = 'boom'; line.userData.boom = {count: n, pitch: PITCH, from: [ax, az], along: [ux, uz]};
    g.add(line);
    if (links.length) g.add(kitMesh(copies(linkGeometry(), links)));
    return {count: n, end: [ax + ux * (12 + (n - 1) * PITCH), az + uz * (12 + (n - 1) * PITCH)], pitch: PITCH};
  },
  // A fish pen about (x, z). Given a heading and a speed in knots it is under tow and leaves the broad, weak
  // wake of a net dragged through the water.
  pen(g, x, z, {heading = 0, speed = 0} = {}) {
    const pen = new THREE.Group();
    const collar = kitMesh(penGeometry());
    collar.material = hullFinish();
    pen.add(collar, netOfPen());
    if (speed) wake(pen, {L: 28, B: 24}, speed, {churn: .3});
    pen.position.set(x, 0, z); pen.rotation.y = (90 - heading) * RAD; pen.name = 'pen';
    g.add(pen);
    return pen;
  },
  pipeline,
  // A soft-edged stain rx by rz about (x, z) at height y: wet sand, a spill, a scorch. Not for water: say
  // plume() for sediment and track() for an old wake, and the sea will draw them itself.
  patch(g, x, z, rx, rz, color, opacity, y = .12, sar = .05) {
    const d = new THREE.Mesh(stainShape, stainMaterial(color, sar, .3, opacity));
    d.position.set(x, y, z); d.rotation.x = -Math.PI / 2; d.scale.set(rx, rz, 1); d.receiveShadow = true;
    g.add(d);
    return d;
  },
  // Sediment in the water from a source at (x, z), carried on the bearing `heading` for `length` metres from
  // a source `width` metres across. `strength` is 0 to 1. It is drawn by the sea, as part of the water.
  plume(g, x, z, {heading = 240, length = 600, width = 50, strength = 1} = {}) {
    return note(g, {type: 'plume', x, z, heading, length, width, strength});
  },
  // The track a slow vessel has left along the given points, oldest first: a slick `width` metres wide that
  // fades toward its old end.
  track(g, points, {width = 13} = {}) {
    const run = curve(points, 12), position = [], lane = [], index = [], n = run.length;
    for (let i = 0; i < n; i++) {
      const [px, pz] = run[Math.max(0, i - 1)], [qx, qz] = run[Math.min(n - 1, i + 1)], len = Math.hypot(qx - px, qz - pz) || 1, sx = -(qz - pz) / len * width / 2, sz = (qx - px) / len * width / 2;
      const fresh = .25 + .75 * (i / (n - 1)) ** 1.5;
      position.push(run[i][0] - sx, .04, run[i][1] - sz, run[i][0] + sx, .04, run[i][1] + sz); lane.push(fresh, -1, fresh, 1);
      if (i) { const a = (i - 1) * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('lane', new THREE.Float32BufferAttribute(lane, 2));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    geometry.setIndex(index);
    const material = trackMaterial();
    material.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 1; mesh.name = 'track';
    g.add(mesh);
    return mesh;
  },
  // Small floats on the water at the given [x, z] points: net floats, marker buoys. One mesh.
  buoys(g, points, r = .8, color = C.orange) {
    if (!points.length) return null;
    const shape = buoyGeometry(r, color);
    const mesh = kitMesh(copies(shape, points.map(([x, z]) => [x, z, 0])));
    mesh.material = hullFinish();
    g.add(mesh);
    return mesh;
  },
  cable, penTow, shoreChain,
  // A steel platform standing on piles: a square deck 44 m on a side with a helideck over one corner, an
  // accommodation block, a pedestal crane and a lattice mast carrying a rotating antenna.
  platform(g, x, z) {
    const deck = 12, top = deck + 2.4, mx = 12, mz = 10, tall = 26;
    if (!platformShape) {
      const m = yard(), k = m.kit;
      const pile = tone(C.yellow, .95, .5), steel = tone(0x8a9198, .95, .55), grating = tone(0x6f767c, .95, .55), white = tone(C.white, .9, .6), dark = tone(C.dark, .9, .5);
      workingDeck(m, deck, top, {steel, pile, grating, white, dark});
      // the lattice mast: four legs drawing together, tied at every stage
      const base = top;
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
        k.part(new THREE.BoxGeometry(.28, tall, .28), steel, matrix.compose(at.set(mx + sx * 1.05, base + tall / 2, mz + sz * 1.05), turn.setFromEuler(new THREE.Euler(sz * .052, 0, -sx * .052)), one));
      for (let s = 1; s <= 5; s++) { const yy = base + s * tall / 5.2, half = 1.75 - s * .26; for (const d of [-1, 1]) { k.box(mx, mz + d * half, half * 2, .16, .16, steel, yy); k.box(mx + d * half, mz, .16, half * 2, .16, steel, yy); } }
      k.box(mx, mz, 2.2, 2.2, .3, steel, base + tall);
      platformShape = compactKit(deckLight(m.geometry(), 76, 70));
    }
    const body = kitMesh(platformShape);
    body.material = hullFinish();
    body.position.set(x, 0, z); body.name = 'platform';
    g.add(body);
    const antenna = box(g, x + mx, z + mz, 8, .8, 3, M(C.white, 1, .6), top + tall + .3);
    antenna.userData.spin = .5;
    return body;
  },
};
export const _test = {pontoonGeometry, penGeometry, PITCH};
