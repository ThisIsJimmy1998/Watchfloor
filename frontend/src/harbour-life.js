// Local street life never adds routes to the saved watch or advances a
// simulation clock. A photograph, a live look and a replay evaluate the
// same timetable. Only build enough figures for the visible streets.
import * as THREE from 'three';
import {bindSpill} from './airfield-lighting.js';
import {actor} from './street-actors.js';
import {inSight} from './observed.js';

export function harbourLife(group, trips, proxy) {
  const actors = new THREE.Group();
  actors.name = 'street activity';
  const pool = new Map(), pose = {};
  function show(trip, time) {
    const {kind, variant} = trip;
    const key = kind + variant;
    let row = pool.get(key);
    if (!row) {
      row = {items:[], used:0};
      pool.set(key,row);
    }
    let item = row.items[row.used++];
    if (!item) {
      item = actor(kind, {variant});
      row.items.push(item);
      actors.add(item.object);
      if (!actors.parent) group.add(actors);
      bindSpill(item.object);
    }
    const {object} = item;
    object.visible = true;
    if (item.trip === trip && item.time === time) return;
    item.time = time;
    item.trip = trip;
    object.position.set(pose.x,pose.y,pose.z);
    object.rotation.set(0,pose.yaw,pose.pitch,'YXZ');
    item.pose(pose);
  }
  function update(t, observed) {
    actors.visible = !!observed;
    if (proxy) proxy.object.visible = !!observed;
    if (!observed) return;
    for (const row of pool.values()) row.used = 0;
    proxy?.begin();
    for (const trip of trips) {
      const {path,side,kind,size} = trip;
      const limit = kind === 'pedestrian' ? .63 : trip.proxy ? 4 : 2.4;
      if (!inSight(observed,path.x,path.z,path.reach+size+Math.abs(side),limit)) continue;
      trip.at(t,pose);
      if (!inSight(observed,pose.x,pose.z,size,limit)) continue;
      if (trip.proxy && proxy && !inSight(observed,pose.x,pose.z,size,.49))
        proxy.place(trip,pose);
      else show(trip,t);
    }
    proxy?.finish();
    for (const {items,used} of pool.values()) {
      for (let i=used; i<items.length; i++) items[i].object.visible = false;
    }
  }
  // Standard target scenes dispose nonshared geometry and instance
  // buffers on traversal. Standalone scenery can release the pool here.
  function dispose() {
    actors.removeFromParent();
    for (const row of pool.values()) for (const item of row.items) item.dispose();
    pool.clear();
  }
  return {update,dispose};
}

export function addHarbourLife(group, trips) {
  const life = harbourLife(group,trips);
  const before = group.userData.animate;
  group.userData.animate = (t,observed) => {
    before?.(t,observed);
    life.update(t,observed);
  };
  return life;
}
