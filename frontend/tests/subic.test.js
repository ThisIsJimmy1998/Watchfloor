import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {inside as contains} from '../src/land-outlines.js';
import {draft} from '../src/target-works.js';
import {bayShore} from '../src/subic-coast.js';
import {roadLinks, streetPlan, roadGrade} from '../src/subic-roads.js';
import {valleyFloor} from '../src/subic-relief.js';
import {riverWalks} from '../src/subic-walks.js';

const shore = bayShore(), links = roadLinks(shore);
const lights = {row() {}, lamp() {}};

const inside = (x, z) => contains(shore.chartPoints, x, z);

test('wooded spurs continue across each inland cut and taper before the chart closes', () => {
  const floor = valleyFloor(shore.points, (x, z) => roadGrade(links, x, z), shore.chartPoints);
  for (const [x, z, dx, dz] of [[4540, 600, 1, 0], [3630, 5410, 0, 1], [3360, -6040, 0, -1]]) {
    // The old distance transform treated these inland boundaries as beaches.
    for (let offset = -240; offset <= 240; offset += 60) {
      assert.ok(floor.heightAt(x + dx * offset, z + dz * offset) > 45);
    }
    assert.equal(floor.inset(x + dx * 60, z + dz * 60), 0, 'no properties past the municipal mesh');
    assert.equal(floor.heightAt(x + dx * 2200, z + dz * 2200), 3);
  }
  floor.geometry.dispose();
});

test('the valley streets meet the ground on both banks and the bridge ramps connect to them', () => {
  const floor = valleyFloor(shore.points, (x, z) => roadGrade(links, x, z), shore.chartPoints);
  let crossings = 0;
  for (const link of links) {
    const {at, length, width, ux, uz, over} = link;
    for (let t = 4; t < length; t += 11) {
      if (over && Math.abs(t - over.t) < over.half + over.ramp) continue;
      const [x, z] = at(t);
      for (const s of [-1, 1]) {
        assert.ok(inside(x - s * uz * width / 2, z + s * ux * width / 2), 'road verge at ' + at(t));
        assert.equal(floor.heightAt(x, z), 3);
      }
    }
    if (!over) continue;
    crossings++;
    const d = draft();
    streetPlan(d, [link], lights);
    const g = d.build();
    g.updateMatrixWorld(true);
    let last = .1, peak = 0;
    for (let t = 4; t < length; t += 7) {
      const [x, z] = at(t);
      const hit = new THREE.Raycaster(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0))
        .intersectObject(g)[0];
      assert.ok(hit && Math.abs(hit.point.y - last) < .56);
      last = hit.point.y;
      peak = Math.max(last, peak);
    }
    assert.ok(peak > 4.5 && last < .14);
    g.traverse(o => o.geometry?.dispose());
  }
  assert.equal(crossings, 6);
  floor.geometry.dispose();
});

test('the river walks, shade trees and rest shelters stay on the bank', () => {
  const d = draft(), streets = draft(), trees = [];
  streetPlan(streets, links, lights);
  riverWalks(d, trees, lights, streets, shore);
  const g = d.build();
  assert.ok(trees.length > 300);
  for (const {x, z} of trees) assert.ok(inside(x, z));
  g.traverse(o => {
    if (!o.geometry) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) assert.ok(inside(p.getX(i), p.getZ(i)));
    o.geometry.dispose();
  });
});

test('launches, ferries and workboats sit in separate berths off the quay walls', async () => {
  const {cargoTransfer} = await import('../src/subic-cargo.js');
  const {harbourWorks} = await import('../src/subic-harbour.js');
  const {launchHull} = await import('../src/harbour-craft.js');
  function berths(populate) {
    const d = draft(), boats = [], put = d.put;
    d.put = (g, tint, x, y, z, l, h, w, ...turn) => {
      // A rubber rubbing strake on the workboats reuses the hull.
      if (g === launchHull && y < 0) {
        const [a, b] = d.where(x, z), [u, v] = d.where(x + 1, z);
        const along = [u - a, v - b], across = [b - v, u - a];
        boats.push({x: a, z: b, l: l / 2, w: w / 2, along, across});
      }
      return put(g, tint, x, y, z, l, h, w, ...turn);
    };
    populate(d);
    return boats;
  }
  const west = berths(cargoTransfer);
  const east = berths(d => harbourWorks(d, {lamp() {}, pool() {}}, []));
  assert.equal(west.length, 7);
  assert.ok(east.length > 80);
  for (const boats of [east, west]) for (const [i, a] of boats.entries()) {
    for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) {
      const x = a.x + a.l * u * a.along[0] + a.w * v * a.across[0];
      const z = a.z + a.l * u * a.along[1] + a.w * v * a.across[1];
      if (boats === east) assert.ok(!inside(x, z), 'berth in the bay at ' + [x, z]);
      else assert.ok(z < -85 || x > (z > 415 ? 500 : 420));
    }
    for (const b of boats.slice(0, i)) {
      const separate = [a.along, a.across, b.along, b.across].some(([x, z]) => {
        const dot = ([u, v]) => Math.abs(x * u + z * v);
        const span = m => m.l * dot(m.along) + m.w * dot(m.across);
        return dot([a.x - b.x, a.z - b.z]) > span(a) + span(b) + .9;
      });
      assert.ok(separate);
    }
  }
});

test('opposing streams clear both the quay ramps and one another over a complete dispatch interval', async () => {
  const {westRoutes, eastRoutes} = await import('../src/subic-life.js');
  const {harbourWorks} = await import('../src/subic-harbour.js');
  const {roadTraffic} = await import('../src/airfield-traffic.js');
  const streets = streetPlan(draft(), links, lights);
  const docks = harbourWorks(draft(), {lamp() {}, pool() {}}, []);
  const whole = {x:0,z:0,radius:19000,pixel:1.2};

  function clear(a, b) {
    const dx=b.x-a.x, dz=b.z-a.z;
    if (dx*dx+dz*dz>68 || Math.abs(a.y-b.y)>2.5) return true;
    const c=Math.abs(a.ex*b.ex+a.ez*b.ez), s=Math.abs(a.ex*b.ez-a.ez*b.ex);
    // Separating axes of the two vehicles, including their overhangs.
    for (const [u,v] of [[a,b],[b,a]]) {
      if (Math.abs(dx*u.ex+dz*u.ez) > u.length+v.length*c+v.width*s) return true;
      if (Math.abs(dx*u.ez-dz*u.ex) > u.width+v.length*s+v.width*c) return true;
    }
    return false;
  }
  for (const [routes,west] of [[westRoutes(),true],[eastRoutes(streets,docks),false]]) {
    const {period}=routes[0], grid=new Map();
    assert.ok(routes.length>=35);
    assert.ok(routes.every(r=>r.period===period));
    let peak=0, ascending=false, descending=false;
    const run=roadTraffic(routes,(pose,id,kind)=>{
      const {x,y,z,yaw,pitch}=pose;
      assert.ok(Number.isFinite(x+y+z+yaw+pitch));
      assert.ok(y>=3 && y<8);
      peak=Math.max(peak,y);
      if (pitch>.04) ascending=true;
      if (pitch<-.04) descending=true;
      const large=kind!=='car';
      const vehicle={x,y,z,ex:Math.cos(yaw),ez:-Math.sin(yaw),
        length:large?kind==='van'?2.71:3.65:2.24,width:large?kind==='van'?1.23:1.36:1.085};
      const slot=Math.floor(x/10)+16384*Math.floor(z/10);
      for (let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
        const lane=grid.get(slot+i+j*16384);
        if (lane) for (const other of lane) {
          if (!clear(vehicle,other)) assert.fail('overlapping vehicles at '+[x,y,z]);
        }
      }
      if (!grid.has(slot)) grid.set(slot,[]);
      grid.get(slot).push(vehicle);
    });
    for (let t=0;t<period;t+=.18) {
      grid.clear();
      run(t,whole);
    }
    assert.ok(run.count>(west?250:700));
    assert.ok(peak>(west?3.8:7.7));
    assert.ok(ascending && descending);
  }
});

test('both hillside estates have level access roads to the airport boulevard',async()=>{
  const {neighbourhoods}=await import('../src/subic-neighbourhoods.js');
  const floor=valleyFloor(shore.points,(x,z)=>roadGrade(links,x,z),shore.chartPoints);
  const buildings=draft(), accesses=[0,0];
  streetPlan(buildings,links,lights);
  const district={
    box(){},roof(){},
    plate(x,z,l,w,paint,y,yaw) {
      if (w!==6.2 || y!==.065 || x<1300 || x>1500) return;
      const run=(l-1)/2, dx=Math.cos(yaw), dz=-Math.sin(yaw);
      for (let t=-run;t<run;t+=5) assert.equal(floor.heightAt(x+dx*t,z+dz*t),3);
      const ex=x+dx*run, ez=z+dz*run;
      assert.ok(links.some(r=>{
        const along=(ex-r.x)*r.ux+(ez-r.z)*r.uz;
        const [a,b]=r.at(Math.max(0,Math.min(r.length,along)));
        return r.width>=16 && Math.hypot(ex-a,ez-b)<.01;
      }));
      assert.ok(z< -1014 || z> -697);
      accesses[Number(z> -697)]++;
    },
  };
  neighbourhoods(district,draft(),{floor,links,lights,trees:[],buildings});
  assert.ok(accesses.every(count=>count>=2));
  floor.geometry.dispose();
});
