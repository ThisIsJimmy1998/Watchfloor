// The same geometry is seen at very close range in narrow views
// and only as a few specks in the distance in other views.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {floats, _test} from '../src/target-floats.js';

const near = (a, b, margin = .001) => assert.ok(Math.abs(a - b) <= margin, `${a} vs ${b}`);
const bounds = g => new THREE.Box3().setFromBufferAttribute(g.attributes.position);
function checkMesh(geometry, budget, {finish = true} = {}) {
  const {position, color, normal, tone, deckLight} = geometry.attributes;
  const count = geometry.index?.count ?? position.count;
  assert.equal(count % 3, 0);
  assert.ok(count > 0 && count / 3 <= budget, `${count / 3} triangles`);
  for (const attribute of [color, normal, tone]) assert.equal(attribute.count, position.count);
  if (finish) {
    assert.equal(deckLight.count, position.count);
    assert.equal(deckLight.normalized, true);
    assert.ok(deckLight.array.some(v => v < 230) && deckLight.array.some(v => v > 250));
  }
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), n = a.clone();
  const id = i => geometry.index?.getX(i) ?? i;
  for (let i = 0; i < count; i += 3) {
    a.fromBufferAttribute(position, id(i));
    b.fromBufferAttribute(position, id(i + 1)).sub(a);
    c.fromBufferAttribute(position, id(i + 2)).sub(a);
    b.cross(c);
    assert.ok(b.lengthSq() > 1e-18, 'no collapsed triangles');
    n.fromBufferAttribute(normal, id(i));
    assert.ok(Math.abs(n.lengthSq() - 1) < .025 && n.dot(b) > 0, 'outward normal');
  }
}

test('offshore living quarters, hoist and below-deck walkways are one reusable static mesh', () => {
  const group = new THREE.Group();
  const platform = floats.platform(group, 0, 0), copy = floats.platform(group, -110, 360);
  assert.equal(platform.geometry, copy.geometry);
  assert.equal(platform.material, copy.material);
  assert.equal(platform.geometry.userData.shared, true);
  assert.deepEqual(copy.position.toArray(), [-110, 0, 360]);
  const g = platform.geometry;
  checkMesh(g, 30000);
  const {min, max} = bounds(g);
  near(min.x, -37, .1); near(max.x, 34);
  near(min.z, -34); near(max.z, 25);
  near(min.y, -5); near(max.y, 40.7);

  // Cast down onto known unobstructed areas. The boat landing, working
  // deck, cabin roof and high outer deck are all at different levels.
  const height = (x, z) => new THREE.Raycaster(
    new THREE.Vector3(x, 70, z), new THREE.Vector3(0, -1, 0),
  ).intersectObject(platform)[0]?.point.y;
  near(height(4,23.6), 2.12, .03);
  near(height(4.6,5.1), 14.43, .03);
  near(height(-9.2,-5.25), 21.03, .04);
  near(height(26.2,-28.7), 19, .02);
});

test('pens share their collars and bowed net, with the outer rim inside the original envelope', () => {
  const g = new THREE.Group(), a = floats.pen(g,8,11), b = floats.pen(g,-24,4,{heading: 72});
  const [frame, net] = a.children;
  assert.equal(frame.geometry,_test.penGeometry());
  assert.equal(frame.geometry,b.children[0].geometry);
  assert.equal(net.geometry,b.children[1].geometry);
  assert.equal(net.material,b.children[1].material);
  checkMesh(frame.geometry, 11000);
  const {min,max} = bounds(frame.geometry);
  for (const v of [max.x,max.z,-min.x,-min.z]) near(v,14);
  near(min.y,-.08); near(max.y,1.65);
  const p = frame.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i),p.getZ(i)) <= 14.002);
  net.updateMatrix();
  const size = bounds(net.geometry).applyMatrix4(net.matrix);
  near(size.max.x,12.4); near(size.min.z,-12.4);
  assert.ok(size.min.y > 0 && size.max.y > size.min.y + .1 && size.max.y < .39);
});

test('a single tow line reaches both stern decks and the beach chains reach both footings', () => {
  const g = new THREE.Group(), tender = [[400,-470],[470,-400]], heading = 52;
  const tow = floats.penTow(g, [[148,-294],[244,-372]],tender,heading);
  checkMesh(tow.geometry, 5800, {finish:false});
  assert.equal(tow.geometry.userData.shared,false);
  const a = heading * Math.PI / 180, p = tow.geometry.attributes.position;
  for (const [x,z] of tender) {
    const id = i => Math.hypot(p.getX(i)-x+8.24*Math.sin(a),p.getZ(i)-z-8.24*Math.cos(a));
    let closest = Infinity;
    for (let i = 0; i < p.count; i++) if (p.getY(i) >= 1.47) closest = Math.min(closest,id(i));
    assert.ok(closest < .22, 'stern attachment');
  }
  const chain = floats.shoreChain(g,[-17,0],[1,.4]);
  assert.equal(chain.geometry.userData.shared,false);
  checkMesh(chain.geometry, 5500, {finish:false});
  const {min,max} = bounds(chain.geometry);
  near(min.y,1.01); near(max.y,4.82,.01);
  assert.ok(min.x < -17 && max.x > 1);
});

test('long lines are indexed once with the packed corners, all panel normals and the same paint', () => {
  const g = new THREE.Group(), t = Math.PI / 5;
  const du = Math.cos(t), dv = Math.sin(t), distance = 100*_test.PITCH;
  const {count} = floats.boom(g,[-405,98],[-405+du*distance,98+dv*distance]);
  assert.equal(count,100);
  const source = _test.pontoonGeometry();
  checkMesh(source,1300);
  const {min,max} = bounds(source);
  near(min.y,-.55); near(max.y,2.95);
  near(min.x,-6); near(max.x,6); near(min.z,-2); near(max.z,2);
  const merged = g.getObjectByName('boom').geometry;
  assert.ok(!merged.userData.shared);
  assert.ok(merged.index.array instanceof Uint32Array);
  assert.equal(merged.index.count,count*source.index.count);
  const attrs = merged.attributes, original = source.attributes;
  const size = Object.values(attrs).reduce((n,a) => n+a.array.byteLength,merged.index.array.byteLength);
  assert.ok(size < 8.5*1024*1024);
  const n = original.position.count;
  for (const copy of [0,1,51,99]) {
    for (let j = 0; j < n; j += 19) {
      const i = n*copy+j, pos = original.position, normal = original.normal;
      const a = 6 + copy*_test.PITCH + pos.getX(j);
      near(attrs.position.getX(i), -405 + du*a - dv*pos.getZ(j));
      near(attrs.position.getZ(i), 98 + dv*a + du*pos.getZ(j));
      near(attrs.normal.getX(i), du*normal.getX(j) - dv*normal.getZ(j), .00005);
      near(attrs.normal.getZ(i), dv*normal.getX(j) + du*normal.getZ(j), .00005);
      assert.equal(attrs.deckLight.getX(i), original.deckLight.getX(j));
      assert.equal(attrs.color.getY(i), original.color.getY(j));
      assert.equal(attrs.tone.getX(i), original.tone.getX(j));
      assert.equal(attrs.tone.getY(i), original.tone.getY(j));
    }
  }
});

test('marker seams fill the original spherical envelope on either side of the waterline', () => {
  const group = new THREE.Group();
  assert.equal(floats.buoys(group,[]), null);
  const one = floats.buoys(group,[[72,16]],.8);
  const {min,max} = bounds(one.geometry);
  near(min.x,71.2); near(max.x,72.8);
  near(min.z,15.2); near(max.z,16.8);
  near(min.y,-.6); near(max.y,1);
  checkMesh(one.geometry,450,{finish:false});
  assert.ok(one.geometry.index.array instanceof Uint16Array);
});

test('the hose runs continuously from open water up the rising fill and its stain follows the bank', async () => {
  const {sandBank} = await import('../src/shoal-sand.js');
  const {land,finishGround} = await import('../src/target-ground.js');
  const group = new THREE.Group();
  const outline = [[100,-40],[185,-40],[185,40],[100,40]];
  const bank = sandBank(outline, [[150,0],[155,21],[161,-21]]);
  const beach = land(group,outline,{kind:'fill',h:2,edge:'beach',finish:bank.finish});
  const pipe = floats.pipeline(group,[[0,0,.15],[32,0,.15],[95,0,.15],[124,0,2.4],[150,0,2.4]],bank);
  assert.equal(pipe.geometry.userData.shared,false);
  checkMesh(pipe.geometry,13000);
  const stain = floats.patch(group,103,0,25,15,0x8f8468,.75,2.06,.3);
  stain.rotation.z = .4;
  bank.settle(stain);
  finishGround(group,500);
  group.updateMatrixWorld(true);
  assert.equal(beach.material.customProgramCacheKey(),'wf-reef-sand-strand');
  const shader = {...THREE.ShaderLib.standard, uniforms:{}};
  beach.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /uniform vec2 wfSluice/);
  assert.match(shader.fragmentShader, /uniform float wfShoreClock/);
  assert.doesNotMatch(shader.fragmentShader, /wf-site-finish/);
  const phase = t => { group.userData.animate(t); return shader.uniforms.wfShoreClock.value; };
  const now = phase(4411);
  assert.ok(Number.isFinite(now));
  assert.notEqual(now,phase(5432));
  assert.equal(now,phase(4411));
  const grade = group.userData.ground.heightAt;
  const ray = new THREE.Raycaster();
  for (let x = 1; x < 149; x += 1.625) {
    ray.set(new THREE.Vector3(x,12,0),new THREE.Vector3(0,-1,0));
    const hits = ray.intersectObject(pipe);
    assert.ok(hits.length && hits[0].point.y > grade(x,0)+.29, 'open pipe at ' + x);
    if (x < 90) assert.ok(hits[0].point.y < 1.12, 'stays on the water');
  }
  let wet = 0, dry = 0;
  const position = stain.geometry.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 3) {
    p.fromBufferAttribute(position,i).applyMatrix4(stain.matrixWorld);
    if (p.x > 100) { near(p.y,grade(p.x,p.z)+.06); dry++; }
    if (p.x < 95) { assert.ok(p.y < 0); wet++; }
  }
  assert.ok(wet && dry);
});
