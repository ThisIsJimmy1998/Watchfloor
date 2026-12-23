import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {prepareTerrain} from '../src/unreal-terrain.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {hash} from '../src/target-works.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {eastSite,westSite,STANDS} from '../src/yulin-plan.js';
import {nativeHull} from '../src/target-ships.js';
import {nativeSections,shadowGroups,maskFreight} from '../src/unreal-sections.js';

// The yards stand on the real harbour block by block (yulin-plan.js). The native camera is sent every placement where it
// stands; these tests read each back in the metres its yard is laid out in, so that the sets, counts, spacing and headings they
// hold are the same as before the yards were moved.
const siteOf=key=>(key==='SUBS' ? westSite : eastSite)(STANDS[key].point);
const turn=a=>{ const r=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI); return +(r>2*Math.PI-1e-4 ? 0 : r).toFixed(4); };
const plain=list=>list?.map(a=>a.map((v,i)=>i===3 ? turn(v) : typeof v==='number' ? +v.toFixed(3)+0 : v));
const same=(a,b)=>assert.deepEqual(plain(a),plain(b));
function harbour(key, variant) {
  const site=siteOf(key), home=(x,z)=>{ const p=site.undo(x,z); assert.ok(p,key+': nothing stands at '+[x,z]); return p; };
  const scene=buildTargetScene({key,variant,id:'PIR-'+key,extent_m:2000});
  const anchors={}, real={}, fixed=[], hulls=[], equipment=[], cranes=[];
  try {
    scene.group.traverse(o=>{
      if (o.userData.fallbackFaces) fixed.push(o);
      const id=o.userData.unrealAsset;
      if (o.userData.equipment) {
        const {y}=o.position, {x,z,yaw}=home(o.position.x,o.position.z);
        equipment.push([id,x,y,z,o.rotation.y-yaw,o.scale.z,o.userData.paint]);
      }
      if (id?.startsWith('mobile_')) cranes.push(id);
      if (id==='ssbn_dock') { const {x,y,z}=o.parent.position, p=home(x,z); hulls.push([p.x,y,p.z].map(n=>+n.toFixed(3))); }
      if (id && !o.isMesh) { const {x,y,z}=o.position, p=home(x,z); (anchors[id]??=[]).push([p.x,y,p.z,o.rotation.y-p.yaw]); (real[id]??=[]).push([x,y,z]); }
    });
    assert.equal(fixed.length,1);
    const [mesh]=fixed, ranges=mesh.userData.fallbackFaces;
    const dock=key==='SUBS', alternate=variant==='different';
    assert.equal(ranges.length,dock ? (alternate?92:95) : key==='AMPHIB' || alternate ? 248 : 240);
    let excluded=0;
    ranges.forEach(([a,b],i)=>{
      assert(a<b && b<=mesh.geometry.index.count/3);
      if (i) assert(ranges[i-1][1]<=a);
      excluded+=3*(b-a);
    });
    if (dock) {
      // Match each native post to the bounds of a local fallback, including
      // empty berths that retain their original, evenly spaced posts.
      const {index,attributes:{position}}=mesh.geometry;
      const boxes=ranges.map(([start,end])=>{
        const box=new THREE.Box3(), point=new THREE.Vector3();
        for (let i=start*3;i<end*3;i++) box.expandByPoint(point.fromBufferAttribute(position,index.getX(i)));
        return box;
      });
      for (const [x,y,z] of real.bollard) {
        const local=boxes.find(box=>box.getCenter(new THREE.Vector3()).distanceTo(new THREE.Vector3(x,y+.46,z))<.02);
        assert.ok(local,`missing local bollard at ${x},${z}`);
        for (const [u,,v] of real.gangway_low)
          assert.ok(Math.hypot((local.max.x+local.min.x)/2-u,(local.max.z+local.min.z)/2-v)>2);
      }
    }
    const cells=nativeSections(mesh);
    assert(cells.length>1);
    assert.equal(cells.reduce((sum,c)=>sum+c.index.count,excluded),mesh.geometry.index.count);
    const compact=mesh.userData.equipmentFaces;
    const freight=mesh.userData.freight.map(f=>f.faces);
    const ordered=ranges.concat(compact,freight).sort(([a],[b])=>a-b);
    ordered.forEach(([a,b],i)=>{
      assert(a<b && b<=mesh.geometry.index.count/3);
      if (i) assert(ordered[i-1][1]<=a);
    });
    const size=compact.reduce((n,[a,b])=>n+3*(b-a),0);
    assert.equal(cells.filter(c=>c.equipment).reduce((n,c)=>n+c.index.count,0),size);
    const split=shadowGroups(mesh);
    const total=freight.reduce((n,[a,b])=>n+3*(b-a),0);
    assert.equal(cells.filter(c=>c.loads).reduce((n,c)=>n+c.index.count,0),total);
    assert.deepEqual(split.groups.map(g=>g.count),[mesh.geometry.index.count-excluded-size-total,excluded,size,total]);
    const bins=cells.filter(c=>c.loads), selected=new Set(bins.filter((_,i)=>i%2).map(c=>c.loads[0].cell));
    maskFreight(split,selected);
    assert.equal(split.groups.reduce((n,g)=>n+g.count,0),mesh.geometry.index.count);
    assert.equal(split.groups.slice(3).filter(g=>g.materialIndex===1).reduce((n,g)=>n+g.count,0),
      bins.filter((_,i)=>i%2).reduce((n,c)=>n+c.index.count,0));
    maskFreight(split);
    assert.equal(split.groups.length,4);
    assert.equal(split.groups[3].materialIndex,0);
    assert.equal(split.groups[3].count,total);
    let cursor=split.groups[2].start;
    for (const [a,b] of compact) {
      assert.deepEqual(split.index.array.subarray(cursor,cursor+3*(b-a)),
        mesh.geometry.index.array.subarray(3*a,3*b));
      cursor+=3*(b-a);
    }
    const loads=mesh.userData.freight.map(l=>{ const p=home(l.x,l.z); return {...l,x:p.x,z:p.z,yaw:l.yaw-p.yaw}; });
    return {anchors,hulls,equipment,cranes,loads,evidence:scene.evidence};
  } finally { scene.dispose(); }
}

test('Yulin dry dock equipment follows the existing hull, staging and gate state',()=>{
  const wet=harbour('SUBS','true'), dry=harbour('SUBS','benign');
  assert.deepEqual(wet.evidence,dry.evidence);
  assert.deepEqual(wet.hulls,[]);
  assert.deepEqual(dry.hulls,[[-330,10.8,-250],[-130,10.8,-250]]);
  assert.equal(nativeHull('ssbn',{dock:true,awning:true}),null);
  assert.equal(nativeHull('ssn',{dock:true}),null);
  same(wet.anchors.caisson,[[-285,0,-145.8,0],[-85,0,-145.8,0]]);
  same(dry.anchors.caisson,[[-330,0,-153.5,0],[-130,0,-153.5,0]]);
  const pi=Math.PI;
  same(wet.anchors.gangway_low,[[-441.8,3.6,-102,0],[-41.8,3.6,-102,0]]);
  assert.equal(wet.anchors.camel_small.length,8);
  assert.equal(wet.anchors.camel_medium.length,6);
  assert.equal(wet.anchors.gangway_level.length,3);
  assert.equal(wet.anchors.gangway_steep.length,2);
  assert.equal(wet.anchors.bollard.length,36);
  assert.deepEqual(wet.anchors.bollard.filter(([,,z])=>Math.abs(z+102)<3).map(([,,z])=>+z.toFixed(3)),
    [-99.5,-102,-99.5,-102]);
  for (const [x,,z] of wet.anchors.gangway_low)
    assert(wet.anchors.bollard.every(([u,,v])=>Math.hypot(x-u,z-v)>2));
  for (const {anchors:a} of [wet,dry]) {
    same(a.dock_vault_blue,[[-560,4,-330,0]]);
    same(a.basin_52,[[-230,4,-262,pi/2]]);
    same(a.basin_53,[[48,4,-366,0]]);
    same(a.basin_54,[[-28,4,-262,-pi/2]]);
    same(a.basin_56,[[600,4,-262,0]]);
    same(a.basin_81,[[514,4,-302,0]]);
    for (const [seed,x,z] of [[71,-618,318],[72,-618,420],[73,-622,520]])
      same(a['south_'+seed],[[x,3.6,z,-pi/2]]);
    same(a.ship_hall,[[330,4,-300,0]]);
    same(a.portal_upper_grey,[[-552,3.6,436,1.5*pi]]);
    same(a.portal_base,[[-361,4,-300,pi/2],[-299,4,-205,pi/2],[-161,4,-205,pi/2],[-99,4,-300,pi/2]]);
    same(a.portal_upper.map(p=>p.slice(0,3)),a.portal_base.map(p=>p.slice(0,3)));
  }
  assert.deepEqual(wet.anchors.portal_upper.map(p=>turn(p[3])),[1.5*pi,pi/2,1.5*pi,pi/2].map(turn));
  assert.deepEqual(dry.anchors.portal_upper.map(p=>turn(p[3])),[pi,0,pi,0].map(turn));
});

test('east quay is identical from both exercise origins, including crane headings',()=>{
  for(const [key,dz] of [['AMPHIB',0],['SORTIE',0]]) {
    const {anchors:a}=harbour(key,'true');
    same(a.portal_upper,[[-270,4.2,dz-205,0],[270,4.2,dz-205,0]]);
    same(a.portal_base,a.portal_upper);
    same(a.portal_base_grey,[[0,4.2,dz-205,0]]);
    same(a.portal_upper_grey,[[0,4.2,dz-205,Math.PI]]);
    assert.equal(a.bumper.length,142);
    assert.equal(a.bollard.length,50);
    assert.equal(a.pneumatic.length,12);
    assert.equal(a.camel_large.length,8);
    assert.equal(a.gangway_high?.length??0,key==='AMPHIB'?8:0);
    const panels=[...a.seawall_a,...a.seawall_b].sort((a,b)=>a[0]-b[0]);
    same(panels,Array.from({length:20},(_,i)=>[64*i-608,0,dz-196,0]));
    same(a.dock_vault_grey,[[-20,3.15,dz-650,0]]);
    same(a.east_green,[[470,3.15,dz-640,0]]);
    same(a.stores,[-430,-230,240].map(x=>[x,3.15,dz-640,0]));
  }
});

test('gangways are rigged only at occupied piers across variants',()=>{
  const {anchors:a}=harbour('SUBS','different');
  assert.equal(a.gangway_low.length,4);
  assert.equal(a.gangway_level,undefined);
  assert.equal(a.gangway_steep,undefined);
  const {anchors:b}=harbour('SORTIE','different');
  assert.equal(b.gangway_high.length,8);
  same([b.gangway_high[0]],[[-375,4.2,-197.5,-Math.PI/2]]);
  const {anchors:c}=harbour('AMPHIB','different');
  same([c.gangway_high[1]],[[-450,4.2,-197.5,-Math.PI/2]]);
});

test('Yulin ground follows both origins, retains dock cutouts and uses the original sensor tones',()=>{
  let east;
  for (const key of ['AMPHIB','SORTIE','SUBS']) {
    const scene=buildTargetScene({key,variant:'true',id:'PIR-'+key,extent_m:2000});
    try {
      const parts=prepareTerrain(scene.group);
      assert.deepEqual(parts.map(t=>t.geometry.surfaceKind),key==='SUBS'
        ? [8,8,8,10,10,10,10,11,11,11,11,12,15,12,12,12,12,14] : [8,9,9,9,13]);
      const payloads=[];
      for (const {model,geometry,pose} of parts) {
        const original=model.geometry.attributes.position;
        const land=scene.group.userData.ground.lands.find(l=>l.mesh===model);
        const {position:p}=geometry.attributes;
        const raw=Buffer.from(encodeMesh(geometry,{roughness:.88}));
        payloads.push(raw);
        for (let i=0;i<p.count;i++) {
          assert.equal(raw.readUInt8(12+24*i+15),Math.round(255*land.sar));
          assert.equal(raw.readUInt8(12+24*i+19),Math.round(255*land.ir));
          assert.equal(raw.readUInt8(12+24*i+22),geometry.surfaceKind);
          if (i>=original.count) continue;
          const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(pose);
          assert(v.distanceTo(new THREE.Vector3().fromBufferAttribute(original,i))<.0003);
        }
      }
      if (key==='AMPHIB') east=payloads;
      if (key==='SORTIE') assert.deepEqual(payloads.map(b=>b.length),east.map(b=>b.length));
      if (key==='SUBS') {
        const apron=parts.find(t=>t.geometry.surfaceKind===10);
        const g=new THREE.BufferGeometry().setAttribute('position',apron.geometry.attributes.position).setIndex(apron.geometry.index);
        const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
        mesh.applyMatrix4(apron.pose);
        mesh.updateMatrixWorld();
        const site=siteOf(key), at=(u,v)=>{ const [x,z]=site.point(u,v,'docks'); return new THREE.Raycaster(new THREE.Vector3(x,20,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh); };
        for (const x of [-330,-130]) {
          assert.equal(at(x,-250).length,0);
          for(const p of [[x,-346],[x-21,-250],[x+21,-250]]) assert.equal(at(...p)[0].point.y,4);
        }
        g.dispose(); mesh.material.dispose();
      }
    } finally { scene.dispose(); }
  }
});

test('the modelled openings and shutters match all of the original Yulin shed seeds',()=>{
  // Read the actual native indexed triangles. A clear loading bay has
  // an interior behind the facade while a shut one stops the ray.
  for (const [name,seed,length,depth,bays] of [
    ['dock_vault_blue',51,130,60,4], ['dock_vault_grey',13,180,60,6],
    ['east_green',15,110,70,4], ['basin_52',52,110,44,4],
    ['basin_53',53,100,44,4], ['basin_54',54,64,34,2],
    ['basin_56',56,40,26,2], ['basin_81',81,64,34,3],
    ['south_71',71,70,34,3], ['south_72',72,90,34,4], ['south_73',73,60,26,2],
  ]) {
    const raw=readFileSync(new URL('../../Unreal/Content/Models/'+name+'.wfr',import.meta.url));
    const n=raw.readUInt32LE(4), count=raw.readUInt32LE(8);
    assert.equal(raw.toString('ascii',0,4),'WFR1');
    assert.equal(raw.length,12+24*n+4*count);
    const p=new THREE.BufferAttribute(new Float32Array(n*3),3);
    for(let i=0,off=12;i<n;i++,off+=24)
      p.setXYZ(i,raw.readFloatLE(off),raw.readFloatLE(off+4),raw.readFloatLE(off+8));
    const index=Array.from({length:count},(_,i)=>raw.readUInt32LE(12+n*24+4*i));
    const g=new THREE.BufferGeometry().setAttribute('position',p).setIndex(index);
    const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
    for (let i=0;i<bays;i++) {
      const u=((i+.5)/bays-.5)*length, open=hash(seed+11,i)>.7;
      const ray=new THREE.Raycaster(new THREE.Vector3(u,2.5,depth/2+2),new THREE.Vector3(0,0,-1));
      const hit=ray.intersectObject(mesh)[0];
      assert(hit && (open ? hit.distance>3 : Math.abs(hit.distance-2)<.6),
        name+' bay '+(i+1)+' expected '+(open?'open':'closed')+' at '+hit?.distance);
    }
    g.dispose(); mesh.material.dispose();
  }
});

test('delivery paint slots leave the hardware untouched on both vehicle bodies',()=>{
  for (const name of ['delivery_box','delivery_tarp']) {
    const raw=readFileSync(new URL('../../Unreal/Content/Models/'+name+'.wfr',import.meta.url));
    const counts=[0,0,0];
    for (let i=0;i<raw.readUInt32LE(4);i++) {
      const slot=raw[12+24*i+22];
      assert(slot<=2);
      counts[slot]++;
    }
    assert(counts.every(n=>n>100));
  }
});

test('yard equipment follows the original delivery lanes, fuel pipeline and exercise variants',()=>{
  const east=harbour('AMPHIB','true'), other=harbour('AMPHIB','different');
  const departure=harbour('SORTIE','true'), west=harbour('SUBS','true');
  assert.deepEqual(east.equipment,other.equipment);
  assert.deepEqual(east.cranes,['mobile_90','mobile_90']);
  assert.deepEqual(other.cranes,[...east.cranes,'mobile_80','mobile_100']);
  assert.deepEqual(departure.cranes,[]);
  const relative=(yard,dz)=>yard.equipment.map(([id,x,y,z,yaw,scale,paint])=>
    [id,+x.toFixed(3),y,+(z+dz).toFixed(3),turn(yaw),scale,paint]);
  assert.deepEqual(relative(east,0),relative(departure,0));
  const manifest=(yard,dz)=>yard.loads.map(({id,x,y,z,yaw,paint})=>
    [id,+x.toFixed(3),y,+(z+dz).toFixed(3),turn(yaw),paint]);
  assert.deepEqual(manifest(east,0),manifest(departure,0));
  assert.deepEqual(manifest(east,0),manifest(other,0));
  for (const [yard,count,boxes] of [[west,708,324],[east,1133,799]]) {
    assert.equal(yard.loads.length,count);
    assert.equal(yard.loads.filter(l=>l.id==='freight_40').length,boxes);
    const stacks=new Map();
    for (const {x,y,z,yaw,id,cell,paint} of yard.loads) {
      assert.equal(paint.length,5);
      if (id!=='freight_40') continue;
      assert.deepEqual(paint.slice(3),[242,153]);
      const key=[x.toFixed(3),z.toFixed(3),turn(yaw)].join();
      const below=stacks.get(key);
      if (below) {
        assert.equal(cell,below.cell);
        assert(Math.abs(y-below.y-2.59)<1e-6);
      }
      stacks.set(key,{cell,y});
    }
  }
  const by=(yard,name)=>yard.equipment.filter(([id])=>id===name);
  const spans=[...by(east,'pipe_end'),...by(east,'pipe_rack')].sort((a,b)=>a[3]-b[3]);
  assert.equal(spans.length,48);
  let edge=-331;
  for (const [id,x,y,z,,scale] of spans) {
    const length=id==='pipe_rack'?12.6:scale;
    assert.deepEqual([+x.toFixed(6),y],[720,3.6]);
    assert(Math.abs(z-length/2-edge)<2e-3);
    edge=z+length/2;
  }
  assert(Math.abs(edge-259)<1e-3);
  for (const yard of [east,west]) {
    const names=['delivery_box','delivery_tarp','lift_empty','lift_crate','lattice_gold','lattice_sand','fuel_gantry'];
    assert.deepEqual(names.map(id=>by(yard,id).length),yard===east?[33,16,9,4,0,0,4]:[46,16,10,7,9,14,0]);
    const palette=(name,offset)=>new Set(by(yard,name).map(a=>{
      const paint=a[6];
      assert.equal(paint.length,10);
      assert(paint.every(c=>Number.isInteger(c) && c>=0 && c<=255));
      return paint.slice(offset,offset+5).join(',');
    }));
    assert.equal(palette('delivery_box',0).size,5);
    assert.deepEqual(palette('delivery_box',5),new Set(['204,206,196,230,128','124,131,138,242,153']));
    assert.deepEqual(palette('delivery_tarp',5),new Set(['42,56,50,158,133','70,79,58,163,135','96,96,76,166,143']));
  }
});

test('pipe rack seams match both terminal sleeves in position, normal and surface response',()=>{
  function rim(name,z) {
    const bytes=readFileSync(new URL('../../Unreal/Content/Models/'+name+'.wfr',import.meta.url));
    const outer=new Map();
    for(let i=0;i<bytes.readUInt32LE(4);i++) {
      const start=12+24*i;
      if(Math.abs(bytes.readFloatLE(start+8)-z)>1e-5) continue;
      // Ignore the two flat end caps with axial normals.
      if(bytes.readInt8(start+14)!==0) continue;
      const key=bytes.toString('hex',start,start+8)+bytes.toString('hex',start+15,start+24);
      outer.set(key,[bytes.readInt8(start+12),bytes.readInt8(start+13)]);
    }
    return outer;
  }
  const reference=rim('pipe_rack',-6.3);
  assert.equal(reference.size,48);
  assert.deepEqual(rim('pipe_rack',6.3),reference);
  for(const z of [-.5,.5]) {
    const terminal=rim('pipe_end',z);
    assert.equal(terminal.size,reference.size);
    for(const [key,[x,y]] of reference) {
      assert(terminal.has(key),'Mismatched position or material');
      const [u,v]=terminal.get(key);
      // Smooth normals on capped cylinders can round to the neighbouring
      // signed byte. Positions and all material channels match exactly.
      assert(Math.abs(x-u)<=1 && Math.abs(y-v)<=1);
    }
  }
});

test('Yulin east wharf has one pour grid, both rails, berth 2 and the lane dashes', () => {
  for (const key of ['AMPHIB','SORTIE']) {
    const scene=buildTargetScene({key,variant:'true',id:'PIR-'+key,extent_m:4200});
    try {
      const site=siteOf(key), decks=[];
      let works;
      scene.group.traverse(o=>{
        if (o.userData.paving?.kind===9) decks.push(o);
        if (o.userData.fallbackFaces) works=o.geometry;
      });
      assert.equal(decks.length,3);
      const frames=['quay','quay','store'].map(name=>site.named(name));
      decks.forEach((deck,i)=>{
        assert.deepEqual(deck.userData.paving.origin,frames[i].map(0,0));
        assert.equal(deck.userData.paving.yaw,frames[i].yaw);
        assert.equal(deck.material.defines.WF_EAST_WHARF,1);
        assert.deepEqual(deck.material.userData.ground.wfToWharf.value,frames[i].matrix.clone().invert());
      });
      const inverse=frames[0].matrix.clone().invert();
      const {index,attributes:{position:p}}=works;
      const near=(a,b)=>Math.abs(a-b)<.001;
      const rails=new Set();
      let strips=0,number=0,dashes=0;
      for (let i=0;i<index.count;i+=3) {
        const a=index.getX(i), b=index.getX(i+1), c=index.getX(i+2);
        if (!near(p.getY(a),4.24) && !near(p.getY(a),4.26)) continue;
        const points=[a,b,c].map(j=>new THREE.Vector3().fromBufferAttribute(p,j));
        // Check the two original strip lengths and the three split runs in any block rotation.
        const edges=points.map((q,j)=>q.distanceTo(points[(j+1)%3])).sort((u,v)=>u-v);
        if (near(edges[0],.16)&&[66,120,138,324,1280].some(n=>near(edges[1],n))) strips++;
        for (const q of points) q.applyMatrix4(inverse);
        const xs=points.map(q=>q.x), zs=points.map(q=>q.z);
        const x0=Math.min(...xs), z0=Math.min(...zs);
        const dx=Math.max(...xs)-x0, dz=Math.max(...zs)-z0;
        const z=z0+dz/2;
        if (near(dx,1256)&&near(dz,.5)) rails.add(+z.toFixed(3));
        if (Math.abs(x0+dx/2+135)<3 && Math.abs(z+223)<5) number++;
        if (near(z,-240)&&near(dx,6)&&near(dz,.3)) dashes++;
      }
      assert.equal(strips,0,key);
      assert.deepEqual(rails,new Set([-210.25,-199.75]));
      assert.equal(number,10);
      assert(dashes>0);
    } finally { scene.dispose(); }
  }
});

test('the surveyed terrain leaves all six submarine piers clear from the shore to the head', async () => {
  const {padsOf, insideBy} = await import('../src/geo-terrain.js');
  const {BOATS, along, from, westLevels} = await import('../src/yulin-plan.js');
  const scene = buildTargetScene({key:'SUBS', variant:'true', id:'PIR-SUBS', extent_m:2000});
  try {
    const move = from(STANDS.SUBS.point), ground = scene.group.userData.ground;
    const x = 300, z = -420;
    const pads = padsOf([{key:'SUBS', x, z, ground}], new Map());
    assert.equal(pads.length, westLevels.length + BOATS.length);
    BOATS.forEach((axis, i) => {
      const {turn:[a,b,c,s], hole, fence} = pads[westLevels.length+i];
      for (const m of [1, axis.long*.5, axis.long-1]) {
        const [p,q] = move([along(axis,m)])[0];
        const u = (x+p-a)*c - (z+q-b)*s, v = (x+p-a)*s + (z+q-b)*c;
        assert.ok(u>hole[0] && u<hole[2] && v>hole[1] && v<hole[3], 'covered by old terrain at pier '+(i+1));
        assert.ok(insideBy(fence,x+p,z+q)>0, 'plantable deck at pier '+(i+1));
      }
      assert.ok(hole[3] < 70, 'retain the opposite shore');
    });
  } finally { scene.dispose(); }
});

test('Yulin charts each shore once and keeps survey fill, beach, revetment and pier water distinct', async () => {
  const {BOATS, FINGERS, along, from} = await import('../src/yulin-plan.js');
  const {leaveCountry} = await import('../src/world-ground.js');
  for (const [key, extent_m] of [['SUBS', 2000], ['SORTIE', 4200], ['AMPHIB', 2400]]) {
    const scene = buildTargetScene({key, variant:'true', id:'PIR-'+key, extent_m});
    try {
      const ground = scene.group.userData.ground;
      const coasts = ground.lands.filter(l => l.mesh.userData.yields === true && !l.relief);
      const fills = ground.lands.filter(l => l.mesh.userData.yields === 'fill');
      assert.ok(fills.length > 0);
      assert.equal(fills.length, coasts.length);
      fills.forEach((fill, i) => {
        assert.deepEqual(fill.points, coasts[i].points);
        assert.deepEqual([fill.top, fill.sar, fill.ir, fill.edge], [.42, .3, .55, 'none']);
        assert.ok(fill.mesh.geometry.attributes.position.count > 0);
      });
      for (const surveyed of [true, false]) {
        leaveCountry({ground}, surveyed);
        assert.ok(fills.every(l => l.mesh.visible === surveyed && !l.mesh.castShadow));
        assert.ok(coasts.every(l => l.mesh.visible === !surveyed));
      }
      const west = key === 'SUBS', move = from(STANDS[key].point);
      const sample = (i, distance) => {
        // Seaward normal at the midpoint of a mapped segment.
        const [x,z] = coasts[0].points[i], [u,v] = coasts[0].points[i+1];
        const k = distance / Math.hypot(u-x,v-z);
        return ground.chart.at((x+u)/2 - k*(v-z), (z+v)/2 + k*(u-x));
      };
      for (const i of west ? [11,18] : [45,49]) {
        const p = sample(i,30);
        assert.ok(p.shore > 0 && p.surf > .95 && p.depth > 0 && p.depth < 3, key+' beach '+i);
      }
      for (const axis of west ? BOATS : FINGERS) {
        for (const side of [-1,1]) {
          // Stay a full chart cell clear of the deck even in the 19.7 m SORTIE grid.
          const [point] = move([along(axis,axis.long/2,side*(axis.wide/2+25))]);
          const p = ground.chart.at(...point);
          assert.ok(p.shore > 0 && p.depth >= 70 && p.surf === 0, key+' pier side '+point);
        }
      }
      if (west) {
        // A stone slope deepens by about 0.55 m per metre offshore. The
        // nearest-shore chart averages depths over a 3 x 3 cell window.
        for (const i of [14,15,16]) {
          const row = [15,30,45].map(distance => sample(i,distance));
          assert.ok(Math.abs(row[0].surf - .55) < .01);
          assert.ok(row.every(p => p.shore > 0 && Math.abs(p.depth - (1.2 + .55*p.shore)) < 1));
          assert.ok(row.every((p,j) => !j || p.depth > row[j-1].depth));
        }
        // Adjacent cells at the two original rectangular patches must
        // follow the same slope without alternating with deep water.
        for (const [x,z] of [[-231.91,250.49], [-175.91,428.32]]) {
          const row = [-20,-10,0,10,20].map(dz => ground.chart.at(x,z+dz));
          assert.ok(row.every(p => p.shore > 0 && p.depth > 0 && p.depth < 14));
          assert.ok(row.every((p,i) => !i || (p.depth > row[i-1].depth && p.depth - row[i-1].depth < 4)));
        }
      } else {
        for (const i of [47,48]) {
          const p = sample(i,30);
          assert.ok(p.shore > 0 && p.depth >= 60 && p.surf === 0, key+' quay '+i);
        }
      }
    } finally { scene.dispose(); }
  }
});
