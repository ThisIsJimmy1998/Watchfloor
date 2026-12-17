import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frameFor,toLocal,toGeo} from '../src/world-frame.js';
import {coastField} from '../src/world-ground.js';
import {elevations,shoreInset} from '../src/regional-relief.js';
import {corridors} from '../src/regional-corridors.js';
import {ruralGrid,riverMargin,laneDistance} from '../src/regional-zones.js';
import {planVillage,roadDistance,villageLayer,SPACING} from '../src/regional-village.js';
import {cityMaterial} from '../src/city-build.js';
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
  const sizes=new Set(), centres=[];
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
      if (distance(p.x,p.z)>100) offRoad++;
      else onRoad++;
    }
  }
  assert.equal(sizes.size,4);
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
  let released=false;
  mesh.geometry.addEventListener('dispose',()=>{released=true;});
  layer.clear();
  assert.ok(released && !layer.group.children.length);
  material.dispose();
});
