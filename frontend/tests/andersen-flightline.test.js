import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {turfFrame} from '../src/airfield-turf.js';
import {FIELDS, toSite} from '../src/blue-bases.js';
import {inside} from '../src/land-outlines.js';
import {apronDrive} from '../src/airfield-hangars.js';
import {serviceFleet} from '../src/airfield-vehicles.js';
import {dispersals, northTaxiway, northEntries, northGuidance, westernTaxiway, westernMarkings, rotorLinks, dispersalMarkings, guamHangars, guamMasts, eastShop, workshopDrive, workshopBack, workshopLights, apronEquipment} from '../src/andersen-flightline.js';

test('Guam apron equipment fits between heavy stands and clears both live taxi lanes', () => {
  const d=draft(), field=FIELDS.ANDERSEN, group=new THREE.Group();
  d.in(0,0,0,()=>apronEquipment(d,field),.3);
  const kit=d.kit.geometry();
  serviceFleet(group,d,0);
  const point=new THREE.Vector3(), pose=new THREE.Matrix4();
  const check=({x,y,z})=>{
    const axis=-640+150*Math.round((x+640)/150);
    assert.ok(Math.abs(x-axis)>40 && x>field.stands.at(-1)[0]+field.spacing);
    assert.ok(z>field.lane+60 && z<field.back-60);
    assert.ok(y>.28 && y<4);
  };
  const p=kit.attributes.position;
  assert.ok(p.count>0 && group.children.length>0);
  for(let i=0;i<p.count;i++) check(point.fromBufferAttribute(p,i));
  for(const mesh of group.children) {
    const v=mesh.geometry.attributes.position;
    for(let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,pose);
      for(let j=0;j<v.count;j++) check(point.fromBufferAttribute(v,j).applyMatrix4(pose));
    }
    mesh.dispose();
    mesh.material.dispose();
  }
  kit.dispose();
});

test('Andersen eastern workshop drives meet the lower garage lane and perimeter road', () => {
  const {u,v,yaw} = eastShop, d = draft(), routes = [];
  d.road = path => routes.push(path.map(p => d.where(...p)));
  d.in(u,v,yaw,() => workshopDrive(d));
  const route = routes[0];
  const [x,z] = route[0], [a,b] = route.at(-1);
  assert.ok(Math.abs(z-161) < .001 && x>1840 && x<2100);
  assert.ok(b>300 && Math.abs(a - (2180 - (b-300)*80/790)) < .001);
  for (const [,w] of route) assert.ok(w < 354, 'the workshop route clears the 24L approach lamps');
});

test('all three maintenance bays have an exterior facing the 24L approach', () => {
  const group = new THREE.Group(), d = draft();
  workshopBack(d);
  d.build(group);
  group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  for (let i=-39;i<=39;i+=3) for (const height of [1,7,12,14,17]) {
    ray.set(new THREE.Vector3(i,height,-50),new THREE.Vector3(0,0,1));
    const hit = ray.intersectObject(group,true)[0];
    assert.ok(hit && hit.point.z < -21.8, 'wall at ' + [i,height]);
  }
});

test('workshop exit lights stay on the door side and the apron pools face the maintenance bays', () => {
  const lights = {spills:[], lamps:[], lamp(...args) {this.lamps.push(args);}};
  workshopLights(lights);
  const {u,v,yaw} = eastShop, c = Math.cos(yaw), s = -Math.sin(yaw);
  assert.equal(lights.spills.length,6);
  for (const [i,[x,z]] of lights.lamps.entries()) {
    const [a,b] = lights.spills[i];
    assert.ok(Math.abs((a-x)*c + (b-z)*s) < .01);
    const lateral = (b-v)*c - (a-u)*s;
    assert.ok(i%2 ? lateral>22 : lateral< -22);
  }
});

test('both mown fields align their grass with the same local frame as the runway lights', () => {
  for (const id of ['ANDERSEN','BAUTISTA']) {
    const [a,b,c,d] = turfFrame(id).slice(5,-1).split(',').map(Number);
    const [x,z] = toSite(FIELDS[id],[1700,380]);
    assert.ok(Math.abs(a*x+c*z-1700)<.001);
    assert.ok(Math.abs(b*x+d*z-380)<.001);
  }
});

test('every Andersen hangar joins a paved apron with a clear route between the floodlights', () => {
  const field = FIELDS.ANDERSEN, pads = [];
  guamHangars(draft(),{concrete:{h:field.surface},lay(points,{h}){
    assert.equal(h,field.surface);
    pads.push(points);
  }},field);
  assert.equal(pads.length,3);
  const checks = [
    [930,947,[-1170,-930,-520,-330,200,420,900,640,1120],guamMasts.long],
    [930,948,[-730],guamMasts.long],
    [800,844,[1380,1440],guamMasts.east],
    [800,857,[1560],guamMasts.east],
    [-860,-880,[-520,-300],guamMasts.north],
    [-860,-879,[-60],guamMasts.north],
  ];
  for (const [edge,door,xs,masts] of checks) for (const x of xs) {
    const dir = Math.sign(door-edge), z = edge+dir*6;
    const pad = pads.find(p => inside(p,x,z));
    assert.ok(pad, 'pavement at '+x);
    for (let i=.1; i<Math.abs(door-edge); i+=1) for (const sign of [-1,1])
      assert.ok(inside(pad,x+sign*9,edge+dir*i));
    for (const mast of masts) for (const side of [-1,0,1])
      assert.ok(!inside(pad,mast+side,z),'mast at '+[mast,z]+' blocks the opening at '+x);
  }
});

test('the last eight metres of the service drives climb smoothly to both aprons', () => {
  for (const [from,edge] of [[1090,930],[-1080,-860]]) {
    const d = draft(), group = new THREE.Group();
    apronDrive(d,30,from,edge);
    d.build(group);
    group.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    for (let i=.2;i<8;i+=.5) {
      ray.set(new THREE.Vector3(30,10,edge+Math.sign(from-edge)*i),new THREE.Vector3(0,-1,0));
      const hit = ray.intersectObject(group,true)[0];
      assert.ok(hit && Math.abs(hit.point.y-(.3-.214*i/8))<.001);
    }
  }
});

test('the north taxiway carries seven turnouts and leaves the edge lights off the pavement', () => {
  const north = FIELDS.ANDERSEN.north, polygon = northTaxiway(north);
  const d = draft(), lamps = [];
  dispersalMarkings(d,north,{lamp:(u,v)=>lamps.push([u,v])});
  assert.equal(dispersals.length,7);
  for (const [u,v] of dispersals) {
    for (let a=0;a<2*Math.PI;a+=.08)
      assert.ok(inside(polygon,u+43*Math.cos(a),v+43*Math.sin(a)));
    for (let z=v;z<north.taxiway;z+=1) for (const side of [-8,8])
      assert.ok(inside(polygon,u+side,z));
  }
  for (let u=north.cross[0];u<=north.cross.at(-1);u+=4)
    for (const side of [-11,11]) assert.ok(inside(polygon,u,north.taxiway+side));
  assert.equal(lamps.length,28);
  for (const p of lamps) assert.ok(!inside(polygon,...p));
  const tris = THREE.ShapeUtils.triangulateShape(polygon.map(p => new THREE.Vector2(...p)),[]);
  assert.equal(tris.length,polygon.length-2);
});

test('north edge lights connect both ramps without blocking junctions or clustering', () => {
  const field = FIELDS.ANDERSEN, n = field.north, v = n.taxiway, lamps = [];
  const taxi = northTaxiway(n);
  const d = draft(), lights = {lamp:(x,z,kind) => {
    assert.equal(kind,'blue');
    assert.ok(!inside(taxi,x,z));
    for (const [u,w] of lamps) assert.ok(Math.hypot(x-u,z-w)>12);
    lamps.push([x,z]);
  }};
  northGuidance(d,field,lights);
  dispersalMarkings(d,n,lights);
  for (const [x,z] of lamps) {
    if (z>v) for (const u of northEntries(n)) {
      const clearance = 11.5 + Math.max(0,27.5-(z-v),z-field.runways[1].v+46.5);
      assert.ok(Math.abs(x-u)>clearance);
    }
    if (z<v && z>=n.apron.near) for (const u of rotorLinks) {
      const clearance = 11.5 + Math.max(0,23.5-(v-z),n.apron.near+12-z);
      assert.ok(Math.abs(x-u)>clearance);
    }
  }
  for (let x=n.cross[0];x<=n.cross.at(-1);x+=10) for (const side of [-1,1])
    assert.ok(lamps.some(([u,w])=>w===v+side*12.5 && Math.abs(x-u)<=44));
});

test('the western taxi circuit keeps both approaches, the workshop and the centre crossing clear', () => {
  const field=FIELDS.ANDERSEN, layout=westernTaxiway(field), lamps=[];
  const poly=layout.outline, d=draft();
  const tris=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(...p)),[]);
  assert.equal(tris.length,poly.length-2);
  westernMarkings(d,field,layout,{lamp:(u,v)=>lamps.push([u,v])});
  assert.ok(lamps.length>80);
  for (const [x,z] of lamps) assert.ok(!inside(poly,x,z));
  for (const [index,rw] of field.runways.entries()) {
    const side=Math.sign(rw.v);
    const path=layout.loop(side,0);
    assert.deepEqual(path.at(-1),[(index?field.north.cross:field.links)[0]-11.5,index?field.north.taxiway:field.taxiway]);
    for (const [x,z] of [...path.slice(0,-1), ...layout.fork(side,0).slice(0,-1)]) {
      for (let a=0;a<Math.PI*2;a+=.18)
        assert.ok(inside(poly,x+10.7*Math.cos(a),z+10.7*Math.sin(a)));
    }
    for (let i=1;i<=9;i++) for (let v=-17.5;v<=17.5;v+=3.5)
      assert.ok(!inside(poly,rw.a-i*60,rw.v+v),'approach bar on a turn');
    for (let x=rw.a-150;x<rw.a;x+=5) for(let z=-40;z<=40;z+=4)
      assert.ok(!inside(poly,x,rw.v+z),'overrun covered');
  }
  for (let z=90; z<=180;z+=2) for (let x=-2130;x<=-1825;x+=12)
    assert.ok(!inside(poly,x,z),'workshop crossed');
  for (let x=layout.neck;x<field.north.cross[0]-11.5;x+=1)
    for (const z of [-11,0,11]) assert.ok(inside(poly,x,z));
});
