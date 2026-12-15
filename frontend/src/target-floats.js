// Things that float or stand in the water, in metres: barrier pontoons, fish pens, dredge pipelines,
// marks on the surface (sediment plumes, old tracks, stains) and the piled platform.
// Each model is one mesh built with the kit, so a boom of a hundred pontoons is a single draw.
import * as THREE from 'three';
import {M, C, look, box, kit, kitMesh, tone, paintMaterial} from './target-core.js';
import {note, wake, seaTiles} from './target-water.js';

const RAD = Math.PI / 180;
const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
// Copies of one kit geometry, each placed by [x, z, yaw], merged into a single geometry.
function copies(geometry, places) {
  const names = ['position', 'normal', 'color', 'tone'], count = geometry.attributes.position.count, out = new THREE.BufferGeometry(), v = new THREE.Vector3();
  const arrays = Object.fromEntries(names.map(n => [n, new Float32Array(geometry.attributes[n].array.length * places.length)]));
  places.forEach(([x, z, yaw], k) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const n of ['color', 'tone']) arrays[n].set(geometry.attributes[n].array, k * geometry.attributes[n].array.length);
    for (const n of ['position', 'normal']) for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(geometry.attributes[n], i);
      const o = (k * count + i) * 3, px = v.x * c + v.z * s, pz = -v.x * s + v.z * c;
      arrays[n][o] = px + (n === 'position' ? x : 0); arrays[n][o + 1] = v.y; arrays[n][o + 2] = pz + (n === 'position' ? z : 0);
    }
  });
  for (const n of names) out.setAttribute(n, new THREE.BufferAttribute(arrays[n], n === 'tone' ? 2 : 3));
  out.computeBoundingSphere();
  return out;
}

// ---- A barrier pontoon: a steel float 12 m by 4 m over its end fenders, about a metre out of the water,
// with a bollard at each end and a marker post. The recognition key gives the 12 by 4; it measures so.
let pontoonShape;
function pontoonGeometry() {
  if (pontoonShape) return pontoonShape;
  const k = kit(), hull = tone(C.orange, .75, .5), plate = tone(0xb9581c, .75, .5), rubber = tone(C.black, .45, .5), steel = tone(C.dark, .8, .5);
  k.box(0, 0, 11.6, 4, 1.5, hull, -.55);                                    // the float itself: 0.95 m of freeboard
  k.box(0, 0, 10.8, 3.3, .06, plate, .95);                                  // the deck, a shade darker inside its coaming
  for (const end of [-1, 1]) { k.box(end * 5.9, 0, .2, 3.6, .9, rubber, -.1); k.cyl(end * 4.6, 0, .22, .5, steel, .95); k.box(end * 2.6, 0, 1.1, 1.1, .1, steel, .98); }
  k.cyl(0, 0, .09, 1.7, tone(C.white, .6, .5), .95); k.box(0, 0, .4, .4, .3, tone(C.yellow, .7, .5), 2.65);
  return pontoonShape = k.geometry();
}
const linkGeometry = (() => { let g; return () => g ??= kit().box(0, 0, 1.6, .45, .3, tone(C.dark, .8, .5), .1).geometry(); })();
const PITCH = 13.2;                                                          // 12 m of pontoon and a short link

// ---- A fish pen: two floating plastic collars with a walkway between, a ring of stanchions and a handrail,
// and the net hanging inside. 28 m across the outer collar.
let penShape;
function penGeometry() {
  if (penShape) return penShape;
  const k = kit(), pipe = tone(C.black, .45, .5), walk = tone(0x4a4f55, .45, .5), rail = tone(0x8a8f93, .5, .5);
  const flatRing = (radius, tube, paint, y, sides = 5) => k.part(new THREE.TorusGeometry(radius, tube, sides, 48).rotateX(Math.PI / 2), paint, matrix.makeTranslation(0, y, 0));
  flatRing(13.6, .4, pipe, .3); flatRing(12.6, .36, pipe, .3);              // outer edge at 14.0 m
  k.part(new THREE.RingGeometry(12.6, 13.6, 48).rotateX(-Math.PI / 2), walk, matrix.makeTranslation(0, .62, 0));
  flatRing(13.6, .05, rail, 1.6, 4);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; k.cyl(Math.cos(a) * 13.6, Math.sin(a) * 13.6, .05, 1.1, rail, .55); }
  k.cyl(0, 0, .7, 1.2, tone(C.yellow, .6, .5), 0);                         // the feeder float at the centre of the net
  return penShape = k.geometry();
}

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

export const floats = {
  // One pontoon at (x, z), turned `rot` radians about the vertical.
  pontoon(g, x, z, rot) {
    const p = kitMesh(pontoonGeometry());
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
    const line = new THREE.Mesh(copies(pontoonGeometry(), floatsAt), paintMaterial());
    line.castShadow = line.receiveShadow = true; line.name = 'boom'; line.userData.boom = {count: n, pitch: PITCH, from: [ax, az], along: [ux, uz]};
    g.add(line);
    if (links.length) g.add(kitMesh(copies(linkGeometry(), links)));
    return {count: n, end: [ax + ux * (12 + (n - 1) * PITCH), az + uz * (12 + (n - 1) * PITCH)], pitch: PITCH};
  },
  // A fish pen about (x, z). Given a heading and a speed in knots it is under tow and leaves the broad, weak
  // wake of a net dragged through the water.
  pen(g, x, z, {heading = 0, speed = 0} = {}) {
    const pen = new THREE.Group();
    pen.add(kitMesh(penGeometry()));
    const net = new THREE.Mesh(stainShape, M(0x1f4a52, .05, .12, {transparent: true, opacity: .6, depthWrite: false}));
    net.rotation.x = -Math.PI / 2; net.scale.set(12.4, 12.4, 1); net.position.y = .12;
    pen.add(net);
    if (speed) wake(pen, {L: 28, B: 24}, speed, {churn: .3});
    pen.position.set(x, 0, z); pen.rotation.y = (90 - heading) * RAD; pen.name = 'pen';
    g.add(pen);
    return pen;
  },
  // A floating dredge pipeline through the given points ([x, z], or [x, z, y] where it climbs ashore): a
  // steel pipe riding half awash on a float every dozen metres.
  pipeline(g, points) {
    const k = kit(), steel = tone(0x2b2e31, .7, .5), buoy = tone(C.orange, .7, .5), run = curve(points, 4);
    const tube = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).rotateZ(Math.PI / 2), collar = new THREE.CylinderGeometry(1, 1, 1, 8).rotateZ(Math.PI / 2);
    let since = 6;
    for (let i = 1; i < run.length; i++) {
      const [ax, az, ay] = run[i - 1], [bx, bz, by] = run[i], y0 = ay ?? .15, y1 = by ?? .15, dx = bx - ax, dy = y1 - y0, dz = bz - az, len = Math.hypot(dx, dy, dz);
      turn.setFromUnitVectors(at.set(1, 0, 0), new THREE.Vector3(dx, dy, dz).normalize());
      const mid = new THREE.Vector3((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2);
      k.part(tube, steel, matrix.compose(mid, turn, new THREE.Vector3(len * 1.04, .45, .45)));
      since += len;
      // floats only where the pipe is on the water
      if (since >= 12 && Math.max(y0, y1) < .6) { since = 0; k.part(collar, buoy, matrix.compose(mid, turn, new THREE.Vector3(2.6, .95, .95))); }
    }
    const mesh = k.mesh();
    mesh.name = 'pipeline';
    g.add(mesh);
    return mesh;
  },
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
    const one_ = kit().part(new THREE.SphereGeometry(r, 8, 6), tone(color, .9, .5), matrix.makeTranslation(0, r * .25, 0)).geometry();
    const mesh = kitMesh(copies(one_, points.map(([x, z]) => [x, z, 0])));
    one_.dispose();
    g.add(mesh);
    return mesh;
  },
  // Thin lines between the given [x, z] points: a tow, a mooring. One mesh.
  cable(g, points, y = .35) {
    const k = kit(), rope = tone(0x2a2c2e, .3, .5);
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i];
      k.box((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az), .25, .25, rope, y, -Math.atan2(bz - az, bx - ax));
    }
    const mesh = k.mesh({});
    mesh.castShadow = false;
    g.add(mesh);
    return mesh;
  },
  // A steel platform standing on piles: a square deck 44 m on a side with a helideck over one corner, an
  // accommodation block, a pedestal crane and a lattice mast carrying a rotating antenna.
  platform(g, x, z) {
    const k = kit(), pile = tone(C.yellow, .95, .5), steel = tone(0x8a9198, .95, .55), grating = tone(0x6f767c, .95, .55), white = tone(C.white, .9, .6), dark = tone(C.dark, .9, .5);
    const deck = 12, top = deck + 2.4;
    for (const [dx, dz] of [[-18, -18], [18, -18], [-18, 18], [18, 18], [0, -18], [0, 18]]) k.cyl(dx, dz, 1.3, deck + 5, pile, -5);
    // bracing between the piles, and the boat landing on the south face
    for (const dz of [-18, 18]) for (const [a, b] of [[-18, 0], [0, 18]]) { k.box((a + b) / 2, dz, 18, .7, .7, pile, 3.2); k.box((a + b) / 2, dz, 18, .7, .7, pile, 8.2); }
    for (const dx of [-18, 18]) { k.box(dx, 0, .7, 36, .7, pile, 3.2); k.box(dx, 0, .7, 36, .7, pile, 8.2); }
    k.box(6, 23.5, 12, 3, .5, grating, 1.6); k.box(6, 22.4, .5, .5, deck - 1.6, pile, 1.6);
    k.box(0, 0, 44, 44, 2.4, steel, deck);
    // deck plating in panels, a hatch, containers and tanks
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) k.box(-16.5 + i * 11, -16.5 + j * 11, 10.6, 10.6, .06, grating, top);
    k.box(-9, -8, 18, 13, 6.4, white, top); k.box(-9, -8, 17, 12, .3, tone(0xb9bfc2, .9, .6), top + 6.4); k.box(-14, -8, 5, 9, 2.6, white, top + 6.7);
    for (let i = 0; i < 5; i++) k.box(-16 + i * 3.4, -1.3, 1.6, .1, 1.2, dark, top + 3);                           // windows along the block
    k.box(12, -14, 12.2, 2.4, 2.6, tone(0x2e6a83, .9, .55), top); k.box(12, -11, 12.2, 2.4, 2.6, tone(0x9a3b32, .9, .55), top); k.box(-17, 14, 6, 2.4, 2.6, tone(0x8a7a55, .9, .55), top);
    for (const dx of [-6, -1]) k.cyl(dx, 15, 2, 3.4, white, top);
    // the helideck, cantilevered over the north-east corner, with its circle and H
    k.box(24, -24, 20, 20, .6, tone(0x4f565c, .9, .5), top + 4); k.box(18, -18, 1, 1, 4, steel, top); k.box(24, -15, .8, .8, 4, steel, top); k.box(15, -24, .8, .8, 4, steel, top);
    k.part(new THREE.RingGeometry(6.4, 7.2, 32).rotateX(-Math.PI / 2), white, matrix.makeTranslation(24, top + 4.66, -24));
    for (const dx of [-1.7, 1.7]) k.box(24 + dx, -24, .8, 5, .06, white, top + 4.6); k.box(24, -24, 3.4, .8, .06, white, top + 4.6);
    // the crane: a pedestal and a boom slewed over the west side
    k.cyl(-18, 12, 1.1, 7, pile, top); k.box(-18, 12, 3.2, 3, 2.6, pile, top + 7);
    k.part(new THREE.BoxGeometry(22, .9, .9), pile, matrix.compose(at.set(-27, top + 12.5, 9), turn.setFromEuler(new THREE.Euler(0, .32, -.36)), one));
    // the lattice mast: four legs drawing together, tied at every stage
    const mx = 12, mz = 10, base = top, tall = 26;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
      k.part(new THREE.BoxGeometry(.28, tall, .28), steel, matrix.compose(at.set(mx + sx * 1.05, base + tall / 2, mz + sz * 1.05), turn.setFromEuler(new THREE.Euler(sz * .052, 0, -sx * .052)), one));
    for (let s = 1; s <= 5; s++) { const yy = base + s * tall / 5.2, half = 1.75 - s * .26; for (const d of [-1, 1]) { k.box(mx, mz + d * half, half * 2, .16, .16, steel, yy); k.box(mx + d * half, mz, .16, half * 2, .16, steel, yy); } }
    k.box(mx, mz, 2.2, 2.2, .3, steel, base + tall);
    const body = k.mesh();
    body.position.set(x, 0, z); body.name = 'platform';
    g.add(body);
    const antenna = box(g, x + mx, z + mz, 8, .8, 3, M(C.white, 1, .6), top + tall + .3);
    antenna.userData.spin = .5;
    return body;
  },
};
export const _test = {pontoonGeometry, penGeometry, PITCH};
