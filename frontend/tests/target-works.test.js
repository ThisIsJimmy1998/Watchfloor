import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {works, draft, inset, paint, hash, P} from '../src/target-works.js';
import {paintMaterial} from '../src/target-core.js';
import {TARGETS} from '../src/target-data.js';

const positions = mesh => mesh.geometry.attributes.position;
// The corners of the box round every vertex of a mesh that passes `keep`.
function extent(mesh, keep = () => true) {
  const p = positions(mesh), box = new THREE.Box3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (keep(v)) box.expandByPoint(v); }
  return box;
}
const within = (value, wanted, share = .02) => Math.abs(value - wanted) <= wanted * share;

test('a draft is one mesh carrying all three tones, plus one thin layer for each kind of stain', () => {
  const d = draft();
  d.shed(0, 0, 60, 30, 9, {doors: 3}).hangars(100, 0, 4, 26, 34, 9, {open: [1]}).tower(200, 0).tankFarm(300, 0, 2, 2, 9, 11).portalCrane(0, 100).mast(40, 100).carPark(80, 100, 10, 2);
  d.stain('oil', 0, 0, 4, 3, 0, true).stain('rubber', 0, 0, 40, 1).stain('oil', 9, 0, 4, 3);
  const group = d.build(new THREE.Group(), 2.6);
  assert.equal(group.position.y, 2.6);
  const [solid, ...layers] = group.children;
  assert.deepEqual(layers.map(l => l.name).sort(), ['stain/grime', 'stain/oil', 'stain/rubber'], 'three stains of oil are one layer');
  assert.equal(solid.material, paintMaterial());
  assert.equal(positions(solid).count, solid.geometry.attributes.tone.count);
  assert.ok(positions(solid).array.every(Number.isFinite) && solid.geometry.attributes.normal.array.every(Number.isFinite));
  assert.equal(solid.geometry.userData.shared, false, 'a site belongs to its scene and is freed with it');
  for (const layer of layers) {
    assert.ok(layer.material.transparent && !layer.material.depthWrite);
    assert.equal(layer.material.userData.tone.hide.SAR, true, 'radar does not see a stain');
  }
  assert.ok(d.kit.triangles < 12000);
});

test('parts are placed, turned and nested as a mesh would be', () => {
  const d = draft();
  d.in(100, 50, Math.PI / 2, () => d.box(10, 0, 4, 2, 3, P.steel));        // 10 m along a frame turned to face north
  const box = extent(d.build(null).children[0]);
  assert.ok(Math.abs(box.min.x - 99) < 1e-4 && Math.abs(box.max.x - 101) < 1e-4);
  assert.ok(Math.abs(box.min.z - 38) < 1e-4 && Math.abs(box.max.z - 42) < 1e-4);
  assert.ok(Math.abs(box.max.y - 3) < 1e-4 && Math.abs(box.min.y) < 1e-4);
  const run = draft(); run.run(0, 0, 30, 40, 2, 1, P.steel);
  const size = extent(run.build(null).children[0]).getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.x - 30) < 2.5 && Math.abs(size.z - 40) < 2.5);
});

test('claimed ground keeps trees and clutter off buildings and roads', () => {
  const d = draft();
  d.shed(100, 0, 40, 20, 8, {yaw: Math.PI / 2}).road([[0, 100], [200, 100]], 7);
  assert.ok(d.taken(100, 18) && d.taken(108, 0) && !d.taken(100, 30) && !d.taken(125, 0));
  assert.ok(d.taken(60, 102) && !d.taken(60, 110) && d.taken(60, 110, 6));
});

test('the tones follow the sensors: steel and roofing bright on radar, pavement dark, paint invisible to it', () => {
  for (const [name, t] of Object.entries(P)) assert.ok(t.sar >= 0 && t.sar <= 1 && t.ir >= 0 && t.ir <= 1 && Number.isInteger(t.color), name);
  for (const metal of [P.roofBlue, P.roofGrey, P.steel, P.crane, P.tank, P.galv]) assert.ok(metal.sar >= .9);
  for (const paved of [P.concrete, P.fresh, P.old, P.tarmac]) assert.ok(paved.sar <= .2);
  assert.ok(P.tarmac.ir > P.concrete.ir && P.roofGrey.ir > P.concrete.ir, 'asphalt and roofing hold the heat of the day');
  assert.ok(P.hot.ir > .9);
  const line = paint(0xffffff, P.tarmac);
  assert.ok(line.sar <= P.tarmac.sar && line.ir < P.tarmac.ir);
  assert.ok(P.earth.sar > P.coral.sar, 'a berm returns more than the graded pad it shelters');
});

test('a building stands on the ground at its place, fills the footprint asked for, and is the same building every time', () => {
  const g = new THREE.Group();
  for (const [l, w, h] of [[60, 44, 11], [150, 50, 13], [64, 13, 13], [22, 14, 6], [130, 60, 16]]) {
    const b = works.building(g, 10, 20, l, w, h, 0xb9b5a8, .3);
    assert.equal(b.name, 'building');
    assert.deepEqual([b.position.x, b.position.y, b.position.z, b.rotation.y], [10, 0, 20, .3]);
    b.position.y += 2.6;                                      // what every caller does
    const walls = extent(b, v => v.y < .01);              // where its walls meet the ground
    assert.ok(within(walls.max.x - walls.min.x, l, .06) && walls.max.z - walls.min.z >= w - .01 && walls.max.z - walls.min.z < w + 4, `${l} x ${w}`);
    assert.ok(Math.abs(extent(b).min.y) < 1e-6 && extent(b).max.y >= h);
    const again = works.building(new THREE.Group(), 0, 0, l, w, h);
    assert.deepEqual(Array.from(positions(again).array), Array.from(positions(b).array));
  }
});

test('a pad is 62 m of fresh fill half a metre high; revetted, it has berms on three sides and stands open to the south', () => {
  const g = new THREE.Group(), open = works.pad(g, -150, -120, 62, false), shut = works.pad(g, 130, -110, 62, true);
  assert.deepEqual([open.position.x, open.position.z, open.name], [-150, -120, 'pad']);
  const top = extent(open, v => Math.abs(v.y - .51) < .005);
  assert.ok(within(top.max.x - top.min.x, 62) && within(top.max.z - top.min.z, 62));
  assert.ok(extent(open).max.y < 2, 'an open pad has nothing on it taller than a survey stake');
  const high = extent(shut, v => v.y > 3.4);
  assert.ok(high.max.y > 4 && high.max.y < 5.6);
  assert.ok(high.min.x < -36 && high.max.x > 36 && high.min.z < -36, 'berms west, east and north');
  assert.ok(high.max.z < 31, 'no berm across the south side');
  assert.ok(extent(shut, v => v.y > 3.4 && Math.abs(v.x) < 30 && Math.abs(v.z) < 30).isEmpty(), 'the pad itself is clear');
  // a berm slopes: its foot is far wider than its crest
  const foot = extent(shut, v => v.y < .1 && v.x < -31 && Math.abs(v.z) < 10), crest = extent(shut, v => v.y > 3.9 && v.x < -31 && Math.abs(v.z) < 10);
  assert.ok(foot.max.x - foot.min.x > 3 * (crest.max.x - crest.min.x));
  assert.equal(works.pad(g, 0, 0, 62, true).geometry, shut.geometry, 'two pads share one geometry');
  const tone = shut.geometry.attributes.tone, p = positions(shut); let berm = 0, n = 0;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 3.4) { berm += tone.getX(i); n++; }
  assert.ok(berm / n > .4, 'earth returns more than the pad');
});

test('the weather radar is a white radome of about 6 m on a mast, as its recognition key says', () => {
  assert.match(TARGETS.RADARS.keys[1][1], /radome of about 6 m on a mast/);
  const dome = works.dome(new THREE.Group(), 0, 0), ball = extent(dome, v => v.y > 11.9);
  assert.ok(within(ball.max.x - ball.min.x, 6.1) && within(ball.max.z - ball.min.z, 6.1));
  assert.ok(ball.max.y > 16 && extent(dome).min.y >= .5 - 1e-6, 'it stands on the pad, well clear of the ground');
  const mast = extent(dome, v => v.y > 4 && v.y < 10 && Math.abs(v.x) < 4 && Math.abs(v.z) < 4);
  assert.ok(mast.max.x - mast.min.x < 5, 'a mast, not a building');
});

test('the desalination plant is a long low building beside a row of four cylindrical tanks', () => {
  assert.match(TARGETS.RADARS.keys[2][1], /long low building with a row of cylindrical storage tanks/);
  const plant = works.plant(new THREE.Group(), 0, 0);
  const hall = extent(plant, v => v.z < -3.5 && Math.abs(v.y - .5) < .01 && Math.abs(v.x) < 17.2);
  assert.ok(within(hall.max.x - hall.min.x, 34, .03) && hall.max.z - hall.min.z < 13);
  const shells = extent(plant, v => v.y > 6.9 && v.y < 7.45 && v.z > 5);
  assert.ok(within(shells.max.x - shells.min.x, 38.2, .03) && within(shells.max.z - shells.min.z, 8.2, .05), 'four tanks of 8 m at 10 m centres');
  assert.ok(extent(plant).max.y < 9.5 && Math.abs(extent(plant).max.x) < 31 && Math.abs(extent(plant).min.x) < 31, 'it fits its pad');
});

test('dock staging stands down both sides of a hull and bridges it', () => {
  const s = works.staging(new THREE.Group(), -330, -250, 150, 20), box = extent(s);
  assert.equal(s.name, 'staging');
  assert.ok(within(box.max.z - box.min.z, 150, .03) && box.max.x - box.min.x > 22 && box.max.x - box.min.x < 30 && box.max.y > 12);
  assert.ok(extent(s, v => Math.abs(v.x) < 8 && v.y < 11.5).isEmpty(), 'the hull has the middle to itself below the gangways');
  s.position.y = .5;
  assert.equal(works.staging(new THREE.Group(), 0, 0, 150, 20).geometry, s.geometry);
});

test('runway paint: side stripes, a broken centreline, threshold bars, the number, aiming points and touchdown bars', () => {
  const d = draft(); d.runway(-1500, 1500, 0, 60, {numbers: ['09', '27']});
  const group = d.build(null), paintMesh = group.children[0], box = extent(paintMesh);
  assert.ok(box.min.x >= -1500 && box.max.x <= 1500 && within(box.max.z - box.min.z, 57.9), 'all of it lies on the runway');
  assert.ok(box.max.y < .1, 'paint has no height');
  const keys = extent(paintMesh, v => v.x > 1463.9 && v.x < 1494.5 && Math.abs(v.z) > 2);
  assert.ok(within(keys.max.x - keys.min.x, 30, .01), 'threshold bars are 30 m long');
  const aim = extent(paintMesh, v => Math.abs(v.x - 1100) < 30 && v.z > 9.9);
  assert.ok(within(aim.max.x - aim.min.x, 52, .01) && within(aim.max.z - aim.min.z, 8, .01));
  assert.ok(!extent(paintMesh, v => Math.abs(v.x - 1339) < 12 && Math.abs(v.z) > 9 && Math.abs(v.z) < 20).isEmpty(), 'touchdown bars 150 m in');
  assert.ok(group.children[1].name === 'stain/rubber');
  const far = draft(); far.runway(-1500, 1500, 0, 60, {ends: [false, false]});
  assert.ok(far.kit.triangles < d.kit.triangles / 2 && far.build(null).children.length === 1, 'no thresholds or rubber where neither end is in view');
});

test('painted figures are block numerals of the height asked for', () => {
  const d = draft(); d.figures('27', 0, 0, 9, P.white);
  const size = extent(d.build(null).children[0]).getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.z - 9) < 1e-4 && size.x > 9 && size.x < 12);
});

test('quay furniture: bollards, hanging fenders and a coping along the edge, on the landward and seaward sides', () => {
  const d = draft(); d.quay(0, 0, 200, 0, {drop: 4.2});
  const mesh = d.build(null).children[0];
  const fenders = extent(mesh, v => v.z > 0), ashore = extent(mesh, v => v.z < 0);
  assert.ok(fenders.max.z < 1 && fenders.min.y < -.4 && fenders.max.y < 0, 'fenders hang down the face, below the deck');
  assert.ok(ashore.min.z > -3 && ashore.max.y > .8 && ashore.max.y < 1.1, 'bollards stand just inside the edge');
});

test('an outline is moved inward evenly, whichever way round it is drawn', () => {
  const square = [[0, 0], [100, 0], [100, 100], [0, 100]];
  for (const outline of [square, [...square].reverse()]) {
    const inner = inset(outline, 10).map(p => p.map(Math.round));
    assert.deepEqual(inner.map(p => p.join()).sort(), ['10,10', '10,90', '90,10', '90,90']);
  }
});

test('weathering is repeatable: the same seed gives the same number on every machine', () => {
  assert.equal(hash(3, 7), hash(3, 7));
  assert.notEqual(hash(3, 7), hash(7, 3));
  const values = Array.from({length: 400}, (_, i) => hash(i, 5));
  assert.ok(values.every(v => v >= 0 && v < 1) && Math.abs(values.reduce((a, b) => a + b) / 400 - .5) < .06);
  const twice = [0, 1].map(() => { const d = draft(); d.berm(0, 0, 60, 0, {seed: 4}).heap(10, 10, 6, 3, P.spoil, 2).materials(0, 20, 'pallets', {seed: 3}); return Array.from(positions(d.build(null).children[0]).array); });
  assert.deepEqual(twice[0], twice[1]);
});

test('quay crane lamps stay with the rotated cabin, side walkways and the end of the jib',()=>{
  for (const [angle,slew,jib] of [[0,Math.PI,38],[Math.PI/2,-1.6,51],[-.65,.84,40]]) {
    const lamps=[];
    const d=draft({lights:{bulb:(...args)=>lamps.push(args)}});
    d.in(-270,-251,angle,()=>d.portalCrane(20,0,{slew,jib}),3);
    const [mesh]=d.build(null).children;
    const p=mesh.geometry.attributes.position;
    assert.ok(d.kit.triangles<1850);
    assert.ok(p.array.every(Number.isFinite));
    assert.deepEqual(lamps.map(l=>l[2]),['flood','flood','warm','red']);
    const [x,z,,size,y]=lamps[3], r=1+jib*Math.cos(.62);
    assert.ok(Math.abs(x-(-270+20*Math.cos(angle)+r*Math.cos(angle+slew)))<1e-6);
    assert.ok(Math.abs(z-(-251-20*Math.sin(angle)-r*Math.sin(angle+slew)))<1e-6);
    assert.ok(Math.abs(y-3-18.706-jib*Math.sin(.62))<1e-6);
    assert.ok(size>1);
    const bounds=extent(mesh);
    assert.ok(y>bounds.max.y && y<bounds.max.y+.17);
    for(const [u,v,,,height] of lamps.slice(0,3)) {
      let distance=Infinity;
      for(let i=0;i<p.count;i++) distance=Math.min(distance,
        Math.hypot(u-p.getX(i),height-p.getY(i),v-p.getZ(i)));
      assert.ok(distance<.45);
    }
  }
});

test('flushing a district releases faces and stains but preserves its frame and occupied lots', () => {
  const d = draft();
  d.in(52, 76, Math.PI / 2, () => {
    d.claim(2, 0, 3, 4);
    d.box(2, 0, 3, 4, 2, P.brick);
    d.stain('oil', 2, 0, 2, 2);
    const first = d.flush(null, 2.6);
    assert.equal(first.children.length, 2);
    assert.equal(first.position.y, 2.6);
    assert.equal(d.kit.triangles, 0);
    assert.ok(d.taken(52, 74, .5));
    d.box(13, 0, 1, 1, 1, P.white);
    const second = d.build(null);
    assert.equal(second.children.length, 1);
    assert.equal(extent(first.children[0]).getCenter(new THREE.Vector3()).z, 74);
    assert.equal(extent(second.children[0]).getCenter(new THREE.Vector3()).z, 63);
    for (const group of [first, second]) group.traverse(o => o.geometry?.dispose());
  });
});

test('landing gear traces taper into clear pavement and share a filtered mask between runways', () => {
  const d = draft();
  d.runway(-1420, 1420, 0, 45);
  const layer = d.build(null).getObjectByName('stain/rubber');
  assert.equal(positions(layer).count, 12);
  assert.equal(layer.geometry.attributes.uv.count, 12);
  const map = layer.material.alphaMap;
  assert.ok(map.generateMipmaps && layer.material.userData.tone.hide.SAR);
  const {data, width, height} = map.image;
  const wear = (x,y) => data[(y * width + x) * 2 + 1];
  let left = 0, right = 0, centre = 0, tail = 0;
  for (let y = 0; y < height; y++) {
    assert.equal(wear(0, y) + wear(width-1, y), 0);
  }
  for (let x = 0; x < width; x++) {
    assert.equal(wear(x, 0) + wear(x, height-1), 0);
    left += wear(x, Math.floor(height / 3));
    right += wear(x, Math.floor(2 * height / 3));
    centre += wear(x, height / 2);
    if (x > width * .8) tail += wear(x, Math.floor(height / 3));
  }
  assert.ok(Math.min(left, right) > 1.5 * centre && left > 10 * tail);
  const end = draft();
  end.runway(-1500, 1500, 0, 60, {ends: [true, false]});
  const other = end.build(null).getObjectByName('stain/rubber');
  assert.equal(other.material.alphaMap, map);
  assert.equal(positions(other).count, 6);
});

test('chain link and the shade under a vehicle are one optical layer each, and radar and infrared see neither', () => {
  const d = draft();
  d.wire(0, 0, 30, 40, 2.2, .1); d.wire(30, 40, 60, 40, 2.2, .1); d.shade(5, 5, 5.6, 2.2, .3, .1); d.shade(15, 5, 5.6, 2.2);
  const group = d.build(null), wire = group.getObjectByName('stain/wire'), shade = group.getObjectByName('stain/shade');
  for (const m of [wire, shade]) assert.deepEqual(m.material.userData.tone.hide, {SAR: true, IR: true});
  assert.equal(wire.geometry.attributes.position.count, 12);
  const uv = wire.geometry.attributes.uv;
  assert.ok(Math.abs(uv.getX(1) * .09 - 50) < .01, 'the mesh keeps its size on a slanting run');
  assert.ok(Math.abs(uv.getY(2) * .09 - 2.2) < .01);
  const {data, width} = wire.material.alphaMap.image, cover = data.reduce((a, b) => a + b) / data.length / 255;
  assert.equal(width, 64); assert.ok(cover > .1 && cover < .3, 'wire covers ' + cover);
  assert.equal(new Set(Array.from({length: shade.geometry.attributes.position.count}, (_, i) => +shade.geometry.attributes.position.getY(i).toFixed(3))).size, 2, 'each stands just above its own ground');
});

test('a joined patina is one draw with the corners, colours and warmth of the separate stains, in the same order', () => {
  const lay = d => { d.stain('grime', 0, 0, 9, 4); d.stain('rubber', 3, 0, 9, 1); d.stain('oil', 1, 1, 2, 2, .3, true); d.shade(8, 0, 5, 2); d.wire(0, 9, 30, 9, 2.2); return d.build(null); };
  const apart = lay(draft()), joined = lay(draft({patina: true})), stains = g => g.children.filter(o => o.name.startsWith('stain/'));
  assert.deepEqual(stains(apart).map(o => o.name), ['stain/grime', 'stain/rubber', 'stain/oil', 'stain/shade', 'stain/wire']);
  assert.deepEqual(stains(joined).map(o => o.name), ['stain/grime', 'stain/rubber']);
  const [mesh] = stains(joined), {position, color, heat, uv} = mesh.geometry.attributes;
  let at = 0;
  for (const o of stains(apart)) {
    if (o.name === 'stain/rubber') continue;
    const p = o.geometry.attributes.position, m = o.material, seen = !m.userData.tone.hide.IR;
    for (let i = 0; i < p.count; i++, at++) {
      for (let k = 0; k < 3; k++) assert.equal(position.getComponent(at, k), p.getComponent(i, k));
      for (const [k, v] of [m.color.r, m.color.g, m.color.b, m.opacity].entries()) assert.ok(Math.abs(color.getComponent(at, k) - v) < 1e-6);
      assert.ok(seen ? Math.abs(heat.getX(at) - m.userData.tone.IR) < 1e-6 : heat.getX(at) < 0);
      if (o.geometry.attributes.uv) assert.equal(uv.getX(at), o.geometry.attributes.uv.getX(i));
    }
  }
  assert.equal(at, position.count);
  assert.equal(mesh.material.alphaMap.image.data[0], 255, 'a stain reads a solid spot of the wire pattern');
  assert.deepEqual(mesh.material.userData.tone.hide, {SAR: true});
  const shader = {uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader};
  mesh.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /if \(vHeat < 0\.\) discard/);
});
