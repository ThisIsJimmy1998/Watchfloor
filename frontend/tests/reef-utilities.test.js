import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {courtPad,reefManifold} from '../src/reef-works.js';
import {draft, P} from '../src/target-works.js';

test('the slab meets each court at its edge, with no overlapping triangles or openings', () => {
  for (const [x,z,w,h,rows] of [
    [0,-342,76,52,[[-352,-18,18],[-330,-18]]],
    [1438,-332,44,52,[[-344,1438],[-321,1438]]],
  ]) {
    const d = draft(), tiles = [], plate = d.plate;
    d.plate = (u,v,l,b,finish,...args) => {
      if (finish===P.court || finish===P.concrete) {
        const [cx,cz] = d.where(u,v);
        tiles.push({x:cx,z:cz,w:l,h:b,finish});
      }
      return plate(u,v,l,b,finish,...args);
    };
    courtPad(d,x,z,w,h,rows);
    assert.equal(tiles.reduce((area,t)=>area+t.w*t.h,0),w*h);
    assert.equal(tiles.filter(t=>t.finish===P.court).length,rows.flat().length-rows.length);
    for (const a of tiles) {
      assert(Math.abs(a.x-x)+a.w/2<=w/2 && Math.abs(a.z-z)+a.h/2<=h/2);
      assert(d.taken(a.x,a.z),'a tree can grow through the court');
      for (const b of tiles) if (a!==b)
        assert(2*Math.abs(a.x-b.x)>=a.w+b.w || 2*Math.abs(a.z-b.z)>=a.h+b.h);
    }
  }
});

test('headers collect each tank before the wall and meet the pump above the wall', () => {
  for (const [cols,rows,r,h] of [[3,2,9,11],[2,2,8,10]]) {
    const d=draft(), pipes=[], nozzles=[], original=d.lie;
    const pitch=2.7*r, east=(cols*pitch+6)/2, south=(rows*pitch+6)/2;
    d.lie=(x,z,r,l,paint,y,yaw=0)=>{
      if (paint===P.pipe) pipes.push({x,z,r,l,y,yaw});
      return original(x,z,r,l,paint,y,yaw);
    };
    let house;
    d.tankFarm(0,0,cols,rows,r,h,{
      onTank(a,b,x,z) { nozzles.push([x,z+9.75*r/9]); },
      utilities(site,layout) { reefManifold(site,layout,(a,b,x,z)=>{ house={a,b,x,z}; }); },
    });
    const mains=pipes.filter(p=>!p.yaw && p.y<1);
    assert.equal(mains.length,rows);
    for (const [x,z] of nozzles) {
      const branch=pipes.find(p=>p.yaw && p.x===x && Math.abs(p.z-z)<p.l/2);
      assert(branch && Math.abs(branch.y-.7*h/11)<1e-5);
      assert(mains.some(p=>Math.abs(p.z-branch.z-branch.l/2)<1e-5 && Math.abs(p.x-x)<p.l/2));
    }
    for (const p of pipes) {
      if (p.y>1.3) continue;
      assert(Math.abs(p.z)+(p.yaw?p.l/2:p.r)<south-.25);
      assert(Math.abs(p.x)+(p.yaw?p.r:p.l/2)<east-.25);
    }
    const bridge=pipes.find(p=>p.y===1.82);
    assert(bridge && bridge.y-bridge.r>1.3 && bridge.x-bridge.l/2<east-.25);
    assert(bridge.x+bridge.l/2>house.x-4.5 && house.z===bridge.z);
    assert(house.a<house.b && house.b===d.kit.triangles);
  }
});

test('baked pump house fits its native lens and contains the pipe collar, vents and fan skid',()=>{
  const bytes=readFileSync(new URL('../../Unreal/Content/Models/reef_pump.wfr',import.meta.url));
  const n=bytes.readUInt32LE(4), count=bytes.readUInt32LE(8);
  assert.equal(bytes.toString('ascii',0,4),'WFR1');
  assert(n>0 && n<=10000 && count%3===0 && bytes.length===12+24*n+4*count);
  let collar=0, fans=0, vents=0;
  for (let j=0,o=12;j<n;j++,o+=24) {
    const [x,y,z]=[0,4,8].map(i=>bytes.readFloatLE(o+i));
    assert(Math.hypot(x,y,z)<8 && y>=0);
    if (x < -4.8 && Math.hypot(y-1.82,z)<.42) collar++;
    if (z>4.7 && y>1.6) fans++;
    if (z>3.6 && z<3.9 && x>0 && y>2) vents++;
  }
  assert(collar>20 && fans>100 && vents>50);
});
