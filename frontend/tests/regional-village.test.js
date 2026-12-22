import {test} from 'node:test';
import {Matrix4,Raycaster,Vector3} from 'three';
import assert from 'node:assert/strict';
import {frameFor,toLocal,toGeo} from '../src/world-frame.js';
import {coastField} from '../src/world-ground.js';
import {elevations,shoreInset} from '../src/regional-relief.js';
import {corridors} from '../src/regional-corridors.js';
import {ruralGrid,riverMargin,laneDistance} from '../src/regional-zones.js';
import {planVillage,roadDistance,villageLayer,villageMesh,SPACING} from '../src/regional-village.js';
import {cityMaterial,pavingAt} from '../src/city-build.js';
import {parcels} from '../src/airfield-parcels.js';
import {world} from './helpers.js';

const home=world.bases.BASA, frame=frameFor(world,home), grid=ruralGrid(frame);
const chart=coastField(frame,0,0);
chart.relief=elevations(frame,chart);
const plan=(i,j,claims=[])=>planVillage(frame,chart,i,j,claims,home,grid);
const bend=plan(-6,-1);
const distance=(x,z)=>roadDistance(grid.u(x,z),grid.v(x,z));

test('rural routes continue through bends without folding back or breaking off', () => {
  const normal = {};
  for (let band = -3; band <= 3; band++) {
    let z = band * 4520 + .138 * 50000;
    for (let x = -50000; x <= 50000; x += 100) {
      const before = z;
      for (let i = 0; i < 5; i++) {
        laneDistance(x, z, normal);
        z -= normal.distance / normal.z;
      }
      assert.ok(laneDistance(x, z, normal) < .01);
      assert.ok(normal.z > .69);
      if (x !== -50000) assert.ok(Math.abs(z - before) < 100);
    }
  }
});

test('the Basa flight passes compact settlements with unbuilt country between them',()=>{
  const sizes=new Set(), centres=[], halls=new Set();
  let empty=0, onRoad=0, offRoad=0;
  for (let i=-10;i<-2;i++) for (let j=-5;j<=4;j++) {
    const village=plan(i,j);
    if (!village) { empty++; continue; }
    const {sites,rank,x,z}=village;
    centres.push([x,z]);
    sizes.add(rank);
    assert.ok(distance(x,z)<1);
    for (const p of sites) {
      assert.ok(Math.hypot(p.x-x,p.z-z)<750);
      if (p.kind==='hall') halls.add(p.roof);
      if (distance(p.x,p.z)>100) offRoad++;
      else onRoad++;
    }
  }
  assert.equal(sizes.size,4);
  assert.ok(halls.size>=3);
  assert.ok(centres.length>10 && empty>25);
  assert.ok(offRoad>onRoad*.35);
  assert.ok(centres.every(([x,z],i)=>centres.slice(i+1).every(([a,b])=>Math.hypot(x-a,z-b)>900)));
});

test('a market, shops and homes share connected side streets and respect land reservations',()=>{
  const {sites,streets,x,z,yards,gardens}=bend;
  assert.ok(sites.length>90 && yards.length===sites.length);
  assert.deepEqual(new Set(sites.map(p=>p.kind)),new Set(['house','hall','shop']));
  assert.ok(gardens.length>sites.length/2);
  const connected=new Set([[x,z].join()]), plots=parcels();
  let circuits=0;
  for (const {start,end,width} of streets) {
    assert.ok(connected.has(start.join()),'no isolated road');
    if (connected.has(end.join())) circuits++;
    connected.add(end.join());
    assert.ok(plots.street(start,end,width));
  }
  assert.ok(circuits>1);
  const reserved=corridors(frame,x,z,SPACING), river=riverMargin(frame,home);
  for(const {x,z,l,w,h,c,s} of sites) {
    const r=.5*Math.hypot(l,w);
    assert.ok(shoreInset(frame,chart,x,z)<-r-15 && !river(x,z) && !reserved(x,z,r));
    assert.ok(distance(x,z)>r+5);
    assert.ok(chart.relief.heightAt(x,z)>55);
    assert.ok(l>8 && w>5 && h>3);
    assert.ok(plots.house({where:(x,z)=>[x,z]},x,z,l,w,Math.atan2(s,c)),'no footprint over another building or road');
  }
  for(const [x,,z,r] of gardens) assert.ok(plots.planting(x,z,.45*r));
  const again=plan(-6,-1);
  for(const key of ['sites','streets','yards','gardens']) assert.deepEqual(again[key],bend[key]);
  assert.equal(plan(-6,-1,[[x-SPACING,z-SPACING,x+SPACING,z+SPACING]]),null);
});

test('a road bend stays in place when crossing from the airfield to the regional frame',()=>{
  const {x,z}=bend;
  const at=toGeo(frame,x,z);
  const other=frameFor({meta:{},bases:[],pirs:[]},at), coord=ruralGrid(other);
  assert.notEqual(other.id,frame.id);
  const p=toLocal(other,at);
  assert.ok(Math.hypot(coord.u(p.x,p.z)-grid.u(x,z),coord.v(p.x,p.z)-grid.v(x,z))<1);
  const [a,b]=coord.local(grid.u(x,z),grid.v(x,z));
  assert.ok(Math.hypot(p.x-a,p.z-b)<1);
});

test('moving the reticle and zooming preserve full roof height and the original foundations',()=>{
  const material=cityMaterial({value:0}), layer=villageLayer(home,material);
  const {x,z,sites}=bend;
  const opts={frame,chart,claims:[],eye:{x:x-3250,z,alt:680},aim:{x,z},anglePerPixel:.00075,sync:true};
  layer.update(opts);
  const mesh=layer.group.children.find(m=>Math.hypot(m.geometry.boundingSphere.center.x-x,m.geometry.boundingSphere.center.z-z)<500);
  assert.ok(mesh);
  const attr=mesh.geometry.attributes.position;
  assert.ok(attr.count>=sites.length*42 && attr.array.every(Number.isFinite));
  const initial=attr.array.slice(), p=sites[0];
  const grade=chart.relief.heightAt(p.x,p.z)+3.02;
  assert.ok(Math.abs(attr.getY(0)-grade-p.h)<.001);
  assert.ok(attr.getY(18)<grade);
  for (const anglePerPixel of [.0012,.00013,.00075]) {
    layer.update({...opts,anglePerPixel,aim:{x:x+2350,z:z+500}});
    assert.ok(mesh.visible && mesh.parent===layer.group);
    assert.equal(mesh.scale.y,1);
    assert.deepEqual(attr.array,initial);
  }
  const batch=mesh.getObjectByName('village parking'), delivery=mesh.getObjectByName('market delivery');
  let released=false, freedBatch=false, freedBody=false;
  const onBody=()=>{freedBody=true;};
  batch.addEventListener('dispose',()=>{freedBatch=true;});
  for (const o of [batch,delivery]) o.geometry.addEventListener('dispose',onBody);
  mesh.geometry.addEventListener('dispose',()=>{released=true;});
  layer.clear();
  for (const o of [batch,delivery]) o.geometry.removeEventListener('dispose',onBody);
  assert.ok(released && freedBatch && !freedBody && !layer.group.children.length);
  material.dispose();
});

test('shop canopies face the street and the market stalls leave a loading court',()=>{
  const material=cityMaterial({value:0});
  for (const site of bend.sites.filter(p=>p.kind!=='house')) {
    const {x,z,c,s,l,w,side,kind}=site;
    const mesh=villageMesh({sites:[site],yards:[],streets:[]},chart,material);
    const {position,face}=mesh.geometry.attributes;
    let details=0, stalls=0, bays=0;
    for (let i=0;i<position.count;i++) if (face.getZ(i)<0) {
      const dx=position.getX(i)-x, dz=position.getZ(i)-z;
      const u=c*dx-s*dz, v=side*(s*dx+c*dz);
      if (kind==='shop') {
        assert.ok(Math.abs(u)<l/2 && v<0 && v>=-w/2-.1);
        assert.ok(position.getY(i)>chart.relief.heightAt(x,z)+5);
      } else {
        assert.ok(Math.abs(v)<w/2);
        if (u< -17) {
          assert.ok(u> -24 && position.getY(i)<chart.relief.heightAt(x,z)+4);
          bays++;
        } else {
          assert.ok(u< -l/2 && u> -14);
          stalls++;
        }
      }
      details++;
    }
    if (kind==='hall') assert.ok(stalls>0 && bays>0);
    else assert.equal(details,30);
    mesh.geometry.dispose();
  }
  material.dispose();
});

test('parked cars and the delivery van stay on the forecourts and off the market aisle',async()=>{
  const {parkingSpaces,parkedCars}=await import('../src/village-parking.js');
  const spaces=parkingSpaces(bend,chart.relief.heightAt);
  assert.ok(spaces.length>12);
  assert.deepEqual(spaces,parkingSpaces(bend,chart.relief.heightAt));
  let market=0;
  for (const {x,z,y,yaw,lot,van} of spaces) {
    const site=bend.sites[lot], yard=bend.yards[lot];
    assert.ok(Math.abs(y-pavingAt(yard,chart.relief.heightAt,x,z)-3.15)<.01);
    const {c,s,kind,side,w}=site;
    if (kind==='hall') market++;
    if (van) {
      assert.equal(kind,'hall');
      assert.ok(Math.cos(yaw)*c+Math.sin(yaw)*s<-.99);
    }
    const length=van?2.36:2.31, width=van?1.16:.98;
    for (const a of [-length,length]) for (const b of [-width,width]) {
      const px=x+a*Math.cos(yaw)+b*Math.sin(yaw), pz=z-a*Math.sin(yaw)+b*Math.cos(yaw);
      assert.ok(Math.abs((px-yard.x)*c-(pz-yard.z)*s)<yard.l/2);
      assert.ok(Math.abs((px-yard.x)*s+(pz-yard.z)*c)<yard.w/2);
      if (kind==='hall') assert.ok((px-site.x)*c-(pz-site.z)*s< -17);
      else assert.ok(side*((px-site.x)*s+(pz-site.z)*c)<-w/2);
    }
  }
  assert.ok(market>1);
  const group=parkedCars(spaces), cars=group.getObjectByName('village parking');
  assert.ok(group.getObjectByName('market delivery'));
  assert.equal(cars.count,spaces.length-1);
  assert.ok(cars.instanceMatrix.array.every(Number.isFinite));
  cars.dispose();
});

test('all four tyres follow the paving even where the underlying hillside bends',async()=>{
  const {parkingSpaces,parkedCars}=await import('../src/village-parking.js');
  const hall=bend.sites.findIndex(s=>s.kind==='hall');
  const site=bend.sites[hall], yard=bend.yards[hall];
  const plan={seed:bend.seed,sites:[site],yards:[yard]};
  const heightAt=(x,z)=>.04*Math.abs((x-site.x)*site.c-(z-site.z)*site.s+20.8);
  const spaces=parkingSpaces(plan,heightAt), group=parkedCars(spaces);
  const cars=group.getObjectByName('village parking'), van=group.getObjectByName('market delivery');
  assert.ok(spaces.length>=2);
  const lot=villageMesh({sites:[],yards:[yard],streets:[]},{relief:{heightAt}},cityMaterial({value:0}));
  const matrix=new Matrix4(), ray=new Raycaster(), down=new Vector3(0,-1,0);
  van.updateMatrix();
  for (let i=0;i<=cars.count;i++) {
    const delivery=i===cars.count;
    if (delivery) matrix.copy(van.matrix);
    else cars.getMatrixAt(i,matrix);
    const axles=delivery?[-1.96,1.86]:[-1.397,1.397], width=delivery?1.07:.946;
    for (const x of axles) for (const z of [-width,width]) {
      const tyre=new Vector3(x,delivery?0:.003,z).applyMatrix4(matrix);
      ray.set(tyre.clone().setY(30),down);
      const hit=ray.intersectObject(lot)[0];
      assert.ok(hit && Math.abs(hit.point.y-tyre.y)<.01);
    }
  }
  cars.dispose();
  lot.geometry.dispose();
  lot.material.dispose();
});

test('highway frontages have a driveway connecting the paved lot to the road',()=>{
  const material=cityMaterial({value:0});
  const yards=bend.yards.filter(y=>y.entry);
  assert.ok(yards.length>0);
  for (const yard of yards) {
    const mesh=villageMesh({sites:[],yards:[yard],streets:[]},chart,material);
    const p=mesh.geometry.attributes.position;
    let connects=false;
    for (let i=0;i<p.count;i+=3) {
      const d=[i,i+1,i+2].map(k=>distance(p.getX(k),p.getZ(k)));
      if (Math.min(...d)<3.35 && Math.max(...d)>5.5) connects=true;
    }
    assert.ok(connects);
    mesh.geometry.dispose();
  }
  material.dispose();
});

test('Basa finishes deferred villages on the first settled draw and after rewind',t=>{
  const material=cityMaterial({value:0}), layer=villageLayer(home,material);
  t.after(()=>{layer.clear(); material.dispose();});
  // Exceed the motion budget before even the first distant village.
  let time=0;
  t.mock.method(performance,'now',()=>time+=5);
  const aim={x:0,z:0}, eye={...aim,alt:40};
  const options={frame,chart,claims:[],eye,aim,anglePerPixel:.0012};
  const visible=()=>layer.group.children.filter(m=>m.visible).map(m=>m.uuid).sort();
  layer.update({...options,settled:false});
  const moving=visible();
  layer.update({...options,settled:true});
  const first=visible();
  assert.ok(first.length>moving.length);
  layer.update({...options,sync:true});
  assert.deepEqual(visible(),first);
  layer.update({...options,anglePerPixel:.005,settled:true});
  assert.ok(visible().length<first.length);
  layer.update({...options,settled:true});
  assert.deepEqual(visible(),first);
});
