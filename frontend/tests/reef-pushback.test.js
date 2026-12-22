import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {fieryCross} from '../src/scenes-reef.js';
import {STANDS, FIELD, WING_DELAY, apronAt} from '../src/sorties.js';

function programme(seed, variant) {
  const {flying}=JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json',import.meta.url)));
  const {sorties}=flying.find(f=>f.seed===seed && f.variant===variant);
  const group=new THREE.Group();
  fieryCross.FIGHTERS(group,variant,false,()=>.5,{shared:true,flying:{sorties,lat:9.548,lon:112.888,epoch:0}});
  const animate=group.userData.animate, apron=group.getObjectByName('apron');
  animate(0);
  return {animate,apron,sorties,craft:apron.children.filter(o=>o.userData.flight!==undefined)};
}

test('a returning wing passes every fuel truck and trolley without clipping',()=>{
  const {apron,craft,animate}=programme(3,'true');
  animate(28156.5);
  const jet=craft[4];
  assert.equal(jet.userData.flight.phase,'taxi-in');
  assert.equal(jet.position.z,FIELD.lane);
  jet.updateMatrix();
  // Use the full jet span right along each row, not just the visible
  // wheel tracks. The front left wing once cut through the last tanker.
  const span=new THREE.Box3().setFromBufferAttribute(jet.geometry.attributes.position)
    .applyMatrix4(jet.matrix).getSize(new THREE.Vector3()).z;
  const vehicles=apron.children.filter(o=>!craft.includes(o)&&!o.material.transparent);
  assert.equal(vehicles.length,24);
  for (const vehicle of vehicles) {
    vehicle.updateMatrix();
    const box=new THREE.Box3().setFromBufferAttribute(vehicle.geometry.attributes.position).applyMatrix4(vehicle.matrix);
    for (const lane of [-40,FIELD.lane]) {
      assert.ok(box.max.z<lane-span/2-1 || box.min.z>lane+span/2+1,vehicle.position.toArray().join());
    }
  }
});

for (const [seed,variant,slot,turn] of [[11,'true',2,68508.3],[3,'different',0,8393.7]]) {
  test('no heading flip entering final approach on seed '+seed,()=>{
    const {animate,craft,sorties}=programme(seed,variant);
    const plane=craft[slot];
    const angle=t=>{
      animate(t);
      const a=apronAt(sorties,t,STANDS)[slot];
      assert.deepEqual(plane.position.toArray(),[a.u,a.y,a.v]);
      return plane.rotation.y;
    };
    const first=angle(turn);
    let previous=angle(turn-15);
    for (let i=-149;i<=150;i++) {
      const yaw=angle(turn+i/10);
      assert.ok(Math.cos(yaw-previous)>Math.cos(Math.PI/90),'more than 2 degrees in 100 ms');
      previous=yaw;
    }
    assert.ok(Math.cos(previous)>.99999);
    assert.equal(angle(turn),first,'same heading after rewind');
  });
}

for (const [variant, aircraft] of [['true', 'fighters'], ['different', 'UAVs']]) test('Fiery Cross '+aircraft+' back off their stands and return without snapping around', () => {
  const group = new THREE.Group();
  const sortie = {slots: variant === 'true' ? [0, 5] : [4], taxi: 0, off: 420, on: 4920, in: 5340,
    n: 0, alt_m: 7450, bearing: 55.8, kn: 447, leg_km: 22.1, range_km: 28.8};
  const sorties = [sortie];
  fieryCross.FIGHTERS(group, variant, false, () => .5, {shared: true, flying: {sorties, lat: 9.548, lon: 112.888, epoch: 0}});
  const animate = group.userData.animate;
  animate(-1);
  const craft = group.getObjectByName('apron').children.filter(o => o.userData.flight === null);
  for (const [wing, slot] of sortie.slots.entries()) {
    const plane = craft[slot], delay = wing * WING_DELAY;
    animate(-1);
    const parked = plane.rotation.y;
    const sample = t => {
      animate(t + delay);
      const a = apronAt(sorties, t + delay, STANDS)[slot];
      assert.deepEqual(plane.position.toArray(), [a.u, a.y, a.v]);
      return plane.rotation.y;
    };
    assert.equal(sample(0), parked);
    let previous = parked;
    for (let t = 0; t <= 52; t += .25) {
      const yaw = sample(t);
      assert.ok(Math.cos(yaw - previous) > .99, 'continuous through the turn onto the lane');
      previous = yaw;
    }
    assert.ok(Math.cos(previous) < -.999, 'facing west on the lane');
    assert.ok(Math.abs(sample(sortie.in - .01) - parked) < 1e-6);
    assert.equal(sample(sortie.in), parked);
    assert.equal(sample(0), parked, 'rewound to pushback');
  }
});
