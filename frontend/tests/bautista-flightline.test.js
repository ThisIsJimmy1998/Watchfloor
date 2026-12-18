import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS, toSite, toField} from '../src/blue-bases.js';
import {draft, P} from '../src/target-works.js';
import {inside} from '../src/land-outlines.js';
import {peninsula} from '../src/airfield-peninsula.js';
import {beachGroves, runUpBay, hangarAccess, patrolRamp, terminalApron, civilService, clubApron, civilLamps} from '../src/bautista-flightline.js';

const field = FIELDS.BAUTISTA, site = point => toSite(field, point);

test('the coastal verge and its trees clear the water and leave an open approach from the sea', () => {
  const top = field.elevation, ground = peninsula(new THREE.Group(), top);
  const trees = [], palms = [];
  beachGroves(site, ground, top, trees, palms);
  assert.ok(trees.length > 150 && palms.length > 16);
  for (const [x,z] of [...trees, ...palms.map(p => [p.x, p.z])]) {
    const [u,v] = toField(field, [x,z]);
    assert.ok(u > 1576 && Math.abs(v) > 54);
    assert.ok(inside(ground, x + 14, z));
  }
});

test('the run-up bay meets the parallel taxiway without a step and has pavement under the turn', () => {
  const d = draft(), yellow = P.orange, markings = [];
  let polygon;
  const pave = {concrete: {h: field.surface}, lay(points, {h}) {
    polygon = points;
    assert.equal(h,field.surface);
  }};
  const run = d.run;
  d.run = (x,z,u,v,w,h,color,y) => {
    if (color === yellow && w === .29) markings.push([x,z,u,v,d.level+y]);
    return run(x,z,u,v,w,h,color,y);
  };
  runUpBay(d,pave,field.taxiway,yellow);
  assert.ok(markings.length > 8);
  const edge = field.taxiway+11.5;
  assert.equal(polygon[0][1],edge);
  assert.equal(polygon[1][1],edge);
  for (const [x,z,u,v,h] of markings) {
    assert.ok(h > field.surface - field.elevation);
    const len = Math.hypot(u-x,v-z);
    for (let i=0; i<=len; i++) for (const side of [-6,6]) {
      const a = x+((u-x)*i-(v-z)*side)/len, b = z+((v-z)*i+(u-x)*side)/len;
      if (b>edge) assert.ok(inside(polygon,a,b),'wheel at '+[a,b]);
    }
  }
});

test('pavement reaches the full opening of each Bautista apron door', () => {
  const pads = [];
  hangarAccess(draft(), {concrete:{h:field.surface}, lay(points,{h}) {
    assert.equal(h,field.surface);
    pads.push(points);
  }},field.apron,P.orange);
  assert.equal(pads.length,2);
  for (const [x,door,width] of [
    [-180,410,76],[92,401,24],[120,401,24],[148,401,24],
    [330-70/3,406,7],[330,406,7],[330+70/3,406,7],
    [800,368,86],[927.5,370,7],[952.5,370,7]
  ]) {
    const edge = x > 600 ? 340 : field.apron.far;
    for (let z=edge+.1; z<door; z+=.5) for (const side of [-1,1])
      assert.ok(pads.some(p => inside(p,x + side*width/2,z)), 'open gap at ' + [x,z]);
  }
});

test('the patrol apron lead-ins align with parked aircraft and end before the landing circles', () => {
  const d = draft(), yellow = P.orange, lines = [], line = d.line;
  d.line = (x,z,u,v,w,col,...rest) => {
    if (col === yellow && x === u && z === 226) lines.push([u,v]);
    return line(x,z,u,v,w,col,...rest);
  };
  patrolRamp(d,field.taxiway,yellow,P.white,P.concrete);
  assert.deepEqual(lines.map(([u]) => u),[670,780,886,930]);
  assert.ok(lines.slice(2).every(([,v]) => v <= 300-9));
});

test('the terminal slab reaches every loading and rescue door and clears the depot', () => {
  const apron=terminalApron(field.civil.apron);
  assert.equal(THREE.ShapeUtils.triangulateShape(apron.map(p=>new THREE.Vector2(...p)),[]).length,apron.length-2);
  for (let i=-2;i<=2;i++) for (let u=-100.2;u>-146;u-=1)
    for (const s of [-2.5,2.5]) assert.ok(inside(apron,u,-210+9.2*i+s));
  for (const u of [-202.5,-177.5]) for (let v=-356.8;v<-320;v+=1)
    for (const s of [-3,3]) assert.ok(inside(apron,u+s,v));
  const d=draft();
  const run=d.tankFarm;
  let tested=0;
  d.tankFarm=(...args)=>{
    const tank=draft();
    tank.tankFarm(...args);
    const g=tank.kit.geometry();
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.x>-800 && g.boundingBox.max.x<-760);
    g.dispose();
    tested++;
    return run(...args);
  };
  civilService(d,{spills:[],lamp:()=>{}});
  assert.equal(tested,1);
});

test('taxi markings between the two civil hangar rows stay on concrete and clear the edge lights', () => {
  const lamps=[];
  civilLamps({lamp:(x,z,kind)=>{if(kind==='blue')lamps.push([x,z]);},spills:[]},field.civil);
  assert.equal(THREE.ShapeUtils.triangulateShape(clubApron.map(p=>new THREE.Vector2(...p)),[]).length,clubApron.length-2);
  const path=[[150,-134],[381,-134],[412,-167],[517,-167]];
  for (let i=1; i<path.length; i++) {
    const [x,z]=path[i-1],[u,v]=path[i];
    for (let j=0; j<=100;j++) for (let a=0;a<6.28;a+=.3)
      assert.ok(inside(clubApron,x+(u-x)*j/100+8*Math.cos(a),z+(v-z)*j/100+8*Math.sin(a)));
  }
  for (const [x,z] of lamps) {
    assert.ok(!inside(clubApron,x,z));
    assert.ok(!inside(terminalApron(field.civil.apron),x,z));
    for (const u of [...field.civil.links,482]) {
      const ga=u===482;
      const half=ga?10:11.5, flare=ga?13:16, end=ga?-145:-150;
      const width=half + Math.max(0,z+22.5+flare,end+flare-z);
      assert.ok(Math.abs(x-u)>width,'edge fitting on link at '+[x,z]);
    }
  }
  assert.ok(lamps.length>40);
});
