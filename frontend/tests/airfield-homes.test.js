import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {setCurve} from '../src/earth-curve.js';
import {toSite} from '../src/blue-bases.js';
import {office, officeLights} from '../src/airfield-offices.js';
import {homeDetails} from '../src/airfield-homes.js';
import {footpath} from '../src/town-life.js';
import {controlTower, weatherWorks} from '../src/airfield-detail.js';
import {onAirfield} from '../src/airfield-geometry.js';
import {draft, P} from '../src/target-works.js';
import {streetSurface} from '../src/airfield-streets.js';
import {serviceRoad, serviceStreets, serviceGardens, servicePlots} from '../src/airfield-service.js';
import {compactModel, residentialCars} from '../src/airfield-vehicles.js';
import {plateauGroves} from '../src/airfield-island.js';
import {housing, neighbourhoods} from '../src/airfield-district.js';
import {avenue, roadside, ward} from '../src/airfield-villages.js';

function neighbourhood() {
  // House axes differ from the street axes and both end and side walls
  // can face the street. Use several tiers including a high terrace.
  const group=new THREE.Group(), lights={night:{value:.72}};
  const homes=[0,1,2].map(k=>[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b],i)=>{
    const access=[a,b,.19-.11*i];
    if ((i+k)%2) access.push(2.6+.1*i,1.4+.1*k,2.8,0x678a94);
    return [k*510-510,60*i-90,9+k,11+i,4+3*k,.17+.41*i,0xcca898,access,[3,7,188][k]];
  }));
  homeDetails(group,homes,lights);
  group.updateMatrixWorld(true);
  return {group,lights,homes};
}
function close(a,b) {
  assert.ok(a.distanceTo(b)<.0001, `${a.toArray()} should match ${b.toArray()}`);
}

test('porches, rainwater fittings and roof plant follow all four door faces and elevations',()=>{
  const {group,homes,lights}=neighbourhood(), at=name=>group.getObjectByName(name);
  const doors=at('household entrances'), shade=at('porch brackets');
  const gutters=at('eaves and gutters'), tanks=at('roof plant');
  assert.equal(group.children.length,5);
  assert.equal(doors.count,12);
  assert.equal(shade.count,6);
  assert.equal(gutters.count,8);
  assert.equal(tanks.count,4);
  assert.ok(at('window units').count>0);
  let door=0, cover=0, eaves=0, roof=0;
  const m=new THREE.Matrix4(), y=new THREE.Vector3(0,1,0), v=new THREE.Vector3();
  for (const [k,rows] of homes.entries()) for (const [x,z,l,w,h,yaw,,entry,floor] of rows) {
    const [a,b,f,width,depth,height]=entry;
    const origin=new THREE.Vector3(x,floor,z);
    const centre=new THREE.Vector3(l*(a?a/2:f),0,w*(b?b/2:f)).applyAxisAngle(y,yaw).add(origin);
    const face=new THREE.Vector3(a,0,b).applyAxisAngle(y,yaw);
    doors.getMatrixAt(door++,m);
    close(v.setFromMatrixPosition(m),centre);
    close(v.setFromMatrixColumn(m,2),face);
    if (width) {
      shade.getMatrixAt(cover++,m);
      close(v.setFromMatrixPosition(m),centre.addScaledVector(y,height));
      close(v.setFromMatrixColumn(m,2),face.multiplyScalar(depth));
      assert.ok(Math.abs(v.setFromMatrixColumn(m,0).length()-width)<.0001);
    }
    if (k===2) {
      tanks.getMatrixAt(roof++,m);
      close(v.setFromMatrixPosition(m),origin.addScaledVector(y,h));
    } else {
      gutters.getMatrixAt(eaves++,m);
      close(v.setFromMatrixPosition(m),origin);
      close(v.setFromMatrixScale(m),new THREE.Vector3(l,h,w));
    }
  }
  for (const {children:[o]} of group.children) {
    const {wfTrim,position,color}=o.geometry.attributes;
    assert.equal(wfTrim.count,position.count);
    assert.equal(color.count,position.count);
    assert.ok(wfTrim.array.includes(1));
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(o.instanceMatrix.array.every(Number.isFinite));
    assert.ok(o.instanceColor.array.every(Number.isFinite));
    assert.equal(o.material,doors.material);
    assert.ok(o.userData.apronLighting);
  }
  assert.ok(doors.geometry.attributes.wfTrim.array.includes(2));
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  doors.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.wfDusk,lights.night);
  assert.ok(shader.uniforms.wfSensor);
  assert.match(shader.fragmentShader,/wfSensor < .5/);
  assert.match(shader.fragmentShader,/wfDusk\*wfLantern/);
  let count=0;
  doors.material.addEventListener('dispose',()=>count++);
  for(const {children:[o]} of group.children) {
    assert.equal(count,0);
    o.geometry.dispose();
    o.dispose();
  }
  assert.equal(count,1);
});

test('roof and doorway batches disappear in wide views and recover all colours after a camera switch',()=>{
  const {group}=neighbourhood();
  const plan=new THREE.OrthographicCamera(-82,82,82,-82,1,2000);
  const camera=new THREE.PerspectiveCamera(40,1.7,1,5000);
  const visible=(c,x,alt)=>{
    c.position.set(x,alt,50);
    c.lookAt(x,0,0);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    return group.children.map(lod=>{
      lod.update(c);
      const o=lod.children[0];
      assert.equal(o.visible,!!o.count);
      return o.count;
    });
  };
  const first=visible(camera,-510,84);
  const doors=group.getObjectByName('household entrances');
  const snapshot=()=>[...doors.instanceMatrix.array.slice(0,16*doors.count),
    ...doors.instanceColor.array.slice(0,3*doors.count)];
  const original=snapshot();
  assert.ok(first[0]>0 && first[1]>0 && first[2]>0 && !first[3]);
  const far=visible(camera,-510,3000);
  assert.ok(far.every(x=>x===0));
  plan.zoom=.06;
  assert.deepEqual(visible(plan,510,600),far);
  plan.zoom=2.5;
  const plaza=visible(plan,510,600);
  assert.ok(plaza[0]>0 && plaza[3]>0 && !plaza[2]);
  assert.notDeepEqual(snapshot(),original);
  assert.deepEqual(visible(camera,-510,84),first);
  assert.deepEqual(snapshot(),original);
  const empty=new THREE.Group();
  homeDetails(empty,[[],[],[]],{});
  assert.equal(empty.children.length,0);
});

test('telephoto culling separates entries on the same block while the block stays in view',()=>{
  const group=new THREE.Group();
  const houses=Array.from({length:5},(_,i)=>[15+19*i,90,12,9,4.1,0,0x747d71,[0,1,.08],4]);
  homeDetails(group,[houses,[],[]],{night:{value:0}});
  group.rotation.y=.42;
  group.position.set(-4300,0,-29100);
  group.updateMatrixWorld(true);
  const entries=group.getObjectByName('household entrances');
  const camera=new THREE.PerspectiveCamera(.13,1.61,.1,18000);
  const centre=i=>new THREE.Vector3(houses[i][0]+.96,5.4,94.5).applyMatrix4(group.matrixWorld);
  const direction=new THREE.Vector3(0,.013,1).transformDirection(group.matrixWorld);
  const expected=Array.from({length:5},(_,i)=>{
    const m=new THREE.Matrix4(),tint=new THREE.Color();
    entries.getMatrixAt(i,m);
    entries.getColorAt(i,tint);
    return {m,tint};
  });
  assert.equal(entries.count,houses.length);
  const observed=(i,drop)=>{
    const point=centre(i);
    point.y-=drop;
    camera.position.copy(centre(2)).addScaledVector(direction,3800);
    camera.lookAt(point);
    camera.updateMatrixWorld(true);
    entries.parent.update(camera);
    assert.equal(entries.count,1);
    const got=new THREE.Matrix4(),colour=new THREE.Color();
    entries.getMatrixAt(0,got);
    entries.getColorAt(0,colour);
    assert.ok(got.equals(expected[i].m));
    assert.ok(colour.equals(expected[i].tint));
    const version=entries.instanceMatrix.version;
    entries.parent.update(camera);
    assert.equal(entries.instanceMatrix.version,version);
  };
  try {
    for(const i of [2,3,0,4,2]) observed(i,0);
    const k=1/(2*6371000);
    setCurve(0,0,k);
    for(const i of [3,1,0]) {
      const p=centre(i);
      observed(i,(p.x*p.x+p.z*p.z)*k);
    }
  } finally { setCurve(); }
});

test('irregular rear planting leaves sloped side streets and rural shop entrances free',()=>{
  function build() {
    const d=draft(), lots=housing(d);
    avenue(d,7.6,[[-1519,0],[-950,0],[360,0],[920,0],[1680,0]],11);
    avenue(d,7.6,[[755,-260],[786,84],[1050,226]],82);
    const edge=(x,z)=>Math.abs(x)<1700 && Math.abs(z)<300;
    const start=lots.trees.length;
    roadside(d,edge);
    const trees=lots.trees.slice(start).filter(([x,z,r])=>!d.taken(x,z,.29*r));
    const plots=lots.ways.filter(w=>w[4]===-4);
    const hedges=trees.filter(([x,z,r])=>r<3);
    const adults=trees.filter(([, ,r])=>r>4);
    assert.ok(plots.length>100 && adults.length>plots.length);
    assert.ok(hedges.length>plots.length/2);
    assert.ok(trees.every(([x,z,r])=>edge(x,z) && lots.plots.planting(x,z,.28*r)));
    for (const [x,z,r] of hedges) assert.ok(Math.abs(z)>.28*r+7);
    assert.equal(lots.ways.filter(w=>w[4]===-1).length,lots.homes.flat().length);
    const front=lots.homes.flat().filter(([,z])=>Math.abs(z)<50).map(([x])=>x).sort((a,b)=>a-b);
    assert.ok(front.length>10);
    let clusterStart=front[0], gaps=0;
    for (let i=1;i<front.length;i++) {
      if (front[i]-front[i-1]>120) { clusterStart=front[i]; gaps++; }
      assert.ok(front[i]-clusterStart<550,'houses cannot run along the entire avenue');
    }
    assert.ok(gaps>0,'open ground separates neighbouring clusters on both sides');
    return {trees,homes:lots.homes};
  }
  assert.deepEqual(build(), build());
});

test('upland groves stay on their terrace and clear of pavement, gardens and harvested plots',()=>{
  function grow() {
    const high=draft(), lots=housing(high);
    const terrace=(x,z,r)=>Math.abs(x)+r<1700 && Math.abs(z)+r<1450;
    const village=(x,z)=>x>550 && z>0;
    high.claim(-600,0,270,2500,0);
    lots.wards.push(village);
    lots.ways.push([[-1800,500],[1800,500],235,.4,-4]);
    lots.plots.street([-1800,-560],[1800,-560],91);
    plateauGroves(high, terrace);
    assert.ok(lots.trees.length>600 && lots.trees.length<2400);
    assert.ok(lots.trees.some(([, , r])=>r>10));
    assert.ok(lots.trees.some(([, , r])=>r<3));
    for (const [x,z,r] of lots.trees) {
      assert.ok(terrace(x,z,r) && !village(x,z));
      assert.ok(!high.taken(x,z,r) && lots.plots.planting(x,z,.5*r));
      assert.ok(Math.abs(z-500)>235/2+.4*r);
    }
    return lots.trees;
  }
  assert.deepEqual(grow(), grow());
});

test('service building trim follows the occupied shell at either end and keeps a sheltered walkway',()=>{
  const pos=new THREE.Vector3(), n=new THREE.Vector3();
  const fixtures=[[72,13,2,true,31],[80,15,3,false,5],[120,20,4,false,11]];
  for (const [length,width,floors,hip,seed] of fixtures) {
    const original=draft(), target=draft(), local=draft();
    const yaw=seed*.372;
    const x=-187.43, z=119.48, option={hip,seed,yaw};
    original.block(x,z,length,width,floors,option);
    office(target,x,z,length,width,floors,option);
    office(local,0,0,length,width,floors,{...option,yaw:0});
    assert.deepEqual(target.claims,original.claims);
    const first=original.kit.geometry().attributes.position.count;
    const world=target.kit.geometry(), shell=local.kit.geometry();
    const {position,normal}=shell.attributes, long=length*.5, short=width*.5;
    assert.ok(position.count>first && position.count-first<3*2600);
    const frame=new THREE.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
    const field={bearing:76}, lamps=[];
    const lights={lamps:[], pulses:[], spills:[], lamp(...args){lamps.push(args);}};
    officeLights(target,field,lights);
    assert.equal(lamps.length,1);
    assert.deepEqual(lights.pulses,[[0,0,3]]);
    const [u,v]=toSite(field,lamps[0]), [a,b]=toSite(field,lights.spills[0]);
    const fixture=new THREE.Vector3(0,2.972,short+3.52).applyMatrix4(frame);
    const landing=new THREE.Vector3(0,0,short+5.25).applyMatrix4(frame);
    assert.ok(Math.hypot(u-fixture.x,v-fixture.z)<.0001);
    assert.ok(Math.hypot(a-landing.x,b-landing.z)<.0001);
    assert.ok(lamps[0][4]+.3<fixture.y && lamps[0][4]+.3>fixture.y-.024);
    let awning=0, stair=0, shade=0, front=0;
    for(let i=first;i<position.count;i++) {
      pos.fromBufferAttribute(position,i);
      n.fromBufferAttribute(normal,i);
      assert.ok(Math.abs(n.length()-1)<.0001);
      const radius=pos.y<.1?2.72:1.1;
      assert.ok(Math.abs(pos.x)<long+radius && pos.z>-short-1 && pos.z<short+4.5);
      assert.ok(pos.y>=0 && pos.y<3.3*floors+3.5);
      if(pos.z>short+4.2 && pos.y>3) awning++;
      if(Math.abs(pos.x)>long+.4 && Math.abs(n.y)>.45 && Math.abs(n.x)>.45) stair++;
      if(pos.z>short+.81 && pos.y>5.9) shade++;
      if(pos.z>short+2.52 && pos.y>1 && pos.y<2.9 && n.z>.99) front++;
      pos.applyMatrix4(frame);
      assert.ok(pos.distanceTo(n.fromBufferAttribute(world.attributes.position,i))<.00008);
    }
    assert.ok(awning>12 && stair>32 && shade>2 && front>24);
    world.dispose();
    shell.dispose();
  }
});

test('paved office walks go round the end wall, from the steps past the planted court',()=>{
  const d=draft(), group=new THREE.Group();
  office(d,0,0,80,15,3,{seed:5});
  const surface=d.build(group).children[0];
  surface.updateMatrixWorld(true);
  assert.equal(d.officePaths.length,1);
  const {points}=d.officePaths[0];
  const route=footpath(points,{height:.081,width:.19,radius:.77,seed:710});
  const {path}=route;
  assert.ok(path.length>49);
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,2.1);
  for (let metres=0;metres<path.length;metres+=.67) {
    for(const side of [-.31,.31]){
      const {x,y,z}=path.at(metres,{},side);
      ray.ray.origin.set(x,2.15,z);
      const floor=ray.intersectObject(surface,false)[0];
      assert.ok(floor && Math.abs(floor.point.y-y)<.009);
    }
  }
  surface.geometry.dispose();
});

test('revisiting a street restores the same roof sheets, wall colour and entrance on every visible lot',()=>{
  const group=new THREE.Group(), d=draft(), homes=housing(d).homes;
  const night={value:.5};
  for (let kind=0;kind<3;kind++) for (let i=0;i<144;i++) {
    const x=1200*(i%3-1), z=18*(Math.floor(i/3)-24);
    homes[kind].push([x+kind*23,z,11,13,kind===2?8:4,.37,0x889798+i,[0,1,.1]]);
  }
  neighbourhoods(group,[d],{elevation:19},null,{night});
  group.updateMatrixWorld(true);
  const camera=new THREE.OrthographicCamera(-75,75,75,-75,1,1000);
  for(const name of ['gable roofs','hip roofs','shop houses']) {
    const mesh=group.getObjectByName(name);
    const {wfTiles,wfEntrance,wfPanel,normal}=mesh.geometry.attributes;
    const view=x=>{
      camera.position.set(x,290,27);
      camera.lookAt(x,0,0);
      camera.updateMatrixWorld();
      mesh.parent.update(camera);
      assert.ok(mesh.count>0 && mesh.count<144);
      return [mesh.instanceMatrix,mesh.instanceColor,wfTiles,wfEntrance].map(a=>
        a.array.slice(0,a.itemSize*mesh.count));
    };
    const left=view(-1200), right=view(1200);
    assert.notDeepEqual(left[2],right[2]);
    assert.deepEqual(view(-1200),left);
    for(let j=0;j<wfPanel.count;j++) if(wfPanel.getX(j)===1)
      assert.ok(normal.getY(j)>0,'sheeting faces the sky');
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    mesh.material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfDusk,night);
    assert.ok(shader.uniforms.wfHomeGrain.value.generateMipmaps);
    assert.doesNotMatch(shader.vertexShader,/gl_InstanceID/);
    assert.match(shader.fragmentShader,/textureLod\(wfHomeGrain/);
  }
  group.traverse(o=>{ if(o.isMesh) {o.geometry.dispose();o.dispose?.();} });
});

test('each control tower has one stable glass pane between adjacent mullions',()=>{
  for (const [x,z,height,yaw,turn] of [[-40,990,44,0,24],[600,-330,30,180,-118],[-700,-390,32,0,1]]) {
    const d=draft();
    onAirfield(d,turn*Math.PI/180,()=>controlTower(d,x,z,height,yaw*Math.PI/180));
    const group=d.flush();
    weatherWorks(group);
    const {geometry,material}=group.children[0];
    const {position:p,normal:n,wfPane,tone}=geometry.attributes;
    const panes=[];
    for (let i=0;i<p.count;i+=3) {
      if (p.getY(i)<height-3 || Math.abs(n.getY(i))>.001 || Math.abs(tone.getX(i)-.5)>.001) continue;
      const id=wfPane.getX(i)>>2, corners=new Map();
      assert.ok(id>0);
      for (let j=i;j<i+6;j++) {
        assert.equal(wfPane.getX(j)>>2,id);
        const corner=wfPane.getX(j)&3;
        const pos=new THREE.Vector3().fromBufferAttribute(p,j);
        if (corners.has(corner)) close(corners.get(corner),pos);
        corners.set(corner,pos);
      }
      assert.equal(corners.size,4);
      assert.ok(Math.abs(corners.get(0).distanceTo(corners.get(1))-9.8*Math.sin(Math.PI/16))<.001);
      assert.ok(Math.abs(corners.get(2).y-corners.get(0).y-2.4)<.001);
      panes.push(id);
      i+=3;
    }
    assert.equal(panes.length,16);
    const [[first,end]]=geometry.userData.towerShafts;
    const shaft=wfPane.array.slice(first,end);
    assert.equal(shaft.filter(code=>code===1).length,18);
    assert.equal(shaft.filter(code=>code===2).length,18);
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/fwidth\(wfSite\.y\)/);
    d.box(0,0,1,1,1,P.wall);
    const other=d.build().children[0].geometry;
    assert.equal(other.userData.towerShafts,undefined);
    other.dispose();
    geometry.dispose();
  }
});

test('window light and shades share all four corners of each physical opening',()=>{
  const buildings=draft(), group=new THREE.Group();
  office(buildings,1130,-734,80,15,3,{seed:5,yaw:.7731});
  // Long ribbon windows and the small glass sides of street vehicles
  // must retain their own treatment.
  buildings.box(0,0,38,.23,6,P.glass,.3);
  buildings.box(0,-43,2.5,.52,.79,P.glass,.838);
  const merged=buildings.build(group);
  weatherWorks(merged);
  const mesh=merged.children[0];
  const {position,normal,wfPane}=mesh.geometry.attributes;
  assert.equal(wfPane.count,position.count);
  assert.ok(wfPane.array instanceof Uint8Array);
  const samples=new Set();
  let panes=0;
  for(let j=0;j<position.count;j+=3) {
    if(!wfPane.getX(j))continue;
    assert.ok(position.getX(j)>900);
    let corners=0;
    const stamp=wfPane.getX(j)>>2;
    samples.add(stamp);
    const points=new Map();
    for(let k=j;k<j+6;k++) {
      const packed=wfPane.getX(k);
      assert.equal(packed>>2,stamp);
      assert.ok(Math.abs(normal.getY(k))<.001);
      const corner=packed&3;
      const pos=new THREE.Vector3().fromBufferAttribute(position,k);
      if(points.has(corner)) close(pos,points.get(corner));
      points.set(corner,pos);
      corners|=1<<corner;
    }
    assert.equal(corners,15);
    assert.ok(points.get(2).y>points.get(0).y+.8);
    assert.equal(points.get(1).y,points.get(0).y);
    assert.equal(points.get(2).y,points.get(3).y);
    panes++;
    j+=3;
  }
  assert.ok(panes>65 && samples.size>20);
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  for (const source of [shader.vertexShader,shader.fragmentShader])
    assert.equal(source.split('{').length,source.split('}').length);
  assert.match(shader.vertexShader,/attribute float wfPane/);
  assert.match(shader.fragmentShader,/framed \? wfFacade\.xw/);
  assert.match(shader.fragmentShader,/isOrthographic \? vec3\(0\.,0\.,-1\.\)/);
  assert.match(shader.fragmentShader,/reflect\(ray,face\)/);
  assert.match(shader.fragmentShader,/fwidth\(pitch\)/);
  mesh.geometry.dispose();
});

test('service grid clears the existing offices and lawns, retaining true crossroads and both street ends',()=>{
  for(const yaw of [0,.83,-1.11,Math.PI/2]) {
    const d=draft(), lots=housing(d);
    d.in(-771.3,412.7,yaw,()=>{
      d.claim(0,0,36,26);
      d.claim(116,-17,44,55);
      serviceRoad(d,lots,[-130,41],[158,41],7);
      const grid=servicePlots(d,lots);
      const run=(a,b)=>grid.street(d.where(...a),d.where(...b),6);
      const split=run([-96,0],[86,0]);
      assert.equal(split.length,2);
      const distance=(p,u,v)=>Math.hypot(...d.where(u,v).map((x,k)=>x-p[k]));
      assert.ok(distance(split[0][0],-96,0)<.0001 && distance(split[1][1],86,0)<.0001);
      assert.ok(distance(split[0][1],0,0)>22 && distance(split[1][0],0,0)>22);
      assert.equal(run([0,0],[116,-17]).length,0);
      assert.equal(run([-51,66],[-51,7]).length,1);
      assert.equal(run([-84,44],[117,44]).length,0);
      assert.equal(run([15,0],[19,0]).length,0);
      assert.equal(grid.house(56,40,6,8,0),false);
      assert.equal(grid.house(-23,4,11,5,.13),false);
      assert.equal(grid.house(-86,14,10,13,.57),true);
    });
  }
});

test('service streets preserve their occupied space and meet at true junctions',()=>{
  const d=draft(), prior=draft();
  const lots=housing(d);
  const yaw=.439;
  const lanes=[
    [[-761,22],[810,22],7],
    [[-761,-181],[411,-181],8],
    [[317,-420],[317,280],6],
    [[-160,-326],[-160,511],5]
  ];
  for (const [a,b,w] of lanes) {
    d.in(82,-214,yaw,()=>serviceRoad(d,lots,a,b,w));
    prior.in(82,-214,yaw,()=>prior.road([a,b],w));
  }
  assert.deepEqual(prior.claims,d.claims);
  const land=[], trees=[], close=[], palms=[{x:0,z:0,y:37,r:3,palm:true}];
  serviceStreets(lots,land,[d]);
  serviceGardens(d,lots,37,trees,close,palms);
  const ways=land.filter(w=>w[4]>=5);
  assert.equal(ways.length,land.filter(w=>w[4]===-9).length);
  assert.ok(trees.length>62 && close.length>6 && palms.length>6);
  const only=[], compact=[];
  serviceGardens(d,lots,37,[],only,compact);
  assert.equal(compact.length,0);
  assert.equal(only.length,close.length+palms.length-1);
  for(const [x,y,z] of trees) {
    assert.equal(y,37);
    assert.ok(!d.taken(x,z,1.51));
  }
  assert.equal(lots.roads.length,0);
  assert.equal(lots.ways.length,0);
  const group=new THREE.Group();
  streetSurface(group,land,37);
  const surface=group.getObjectByName('residential streets');
  const curb=surface.geometry.getAttribute('wfRoad');
  let internal=0;
  for (let i=0;i<land.length;i+=2) {
    // Every paved section and its shoulders must agree on the
    // distance from the last true intersection at both ends.
    const start=4*i;
    for (let j=start;j<start+4;j++) {
      assert.equal(curb.getX(j),curb.getX(j+4));
      assert.equal(curb.getW(j),curb.getW(j+4));
    }
    if ((land[i][4]-5)&2) {
      assert.ok(curb.getX(start)>0);
      assert.equal(curb.getX(start),curb.getX(start-2));
      assert.equal(curb.getW(start),curb.getW(start-2));
      internal++;
    } else assert.equal(curb.getX(start),0);
  }
  assert.ok(internal>5);
  surface.geometry.dispose();
  const lengths=ways.map(([[x,z],[a,b]])=>Math.hypot(a-x,b-z));
  assert.ok(lengths.every(s=>s>0 && s<=175.001));
  assert.ok(Math.abs(lengths.reduce((a,b)=>a+b) - (1571+1172+700+837))<.001);
  for (const x of [317,-160]) for (const z of [22,-181]) {
    const target=new THREE.Vector3(x,0,z).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
    const matches=ways.filter(([[a,b]])=>Math.hypot(a-82-target.x,b+214-target.z)<.001);
    assert.equal(matches.length,2);
    const flags=matches.map(w=>w[4]-5);
    assert.ok(flags.every(n=>!(n&2)), 'A true intersection needs the break in the curb');
    assert.equal(flags[0]%2+flags[1]%2,1);
  }
  assert.ok(lots.posts.length>35);
  for (const [x,z,a,b] of lots.posts) {
    assert.ok(Math.abs(Math.hypot(a,b)-1)<.0001);
    assert.ok(!d.taken(x,z,.56));
  }
});

test('the shared saloon keeps both axles, body and windshield aligned with moving traffic',()=>{
  const {saloon,enamel}=compactModel();
  const {position,normal,tone}=saloon.attributes;
  assert.equal(position.count,normal.count);
  assert.equal(position.count,tone.count);
  assert.ok(position.count/3<=240);
  saloon.computeBoundingBox();
  close(saloon.boundingBox.min,new THREE.Vector3(-2.23,.003,-.946));
  close(saloon.boundingBox.max,new THREE.Vector3(2.23,1.64,.946));
  const a=new THREE.Vector3(), b=a.clone(), c=a.clone(), n=a.clone();
  const hubs=new Set();
  for(let i=0;i<position.count;i+=3) {
    a.fromBufferAttribute(position,i);
    b.fromBufferAttribute(position,i+1).sub(a);
    c.fromBufferAttribute(position,i+2).sub(a);
    b.cross(c);
    assert.ok(b.lengthSq()>1e-10);
    b.normalize();
    let facing=0;
    for(let j=0;j<3;j++) {
      a.fromBufferAttribute(position,i+j);
      if (Math.abs(a.y-.333)<.001 && Math.abs(Math.abs(a.x)-1.397)<.001 && Math.abs(a.z)>.944)
        hubs.add(Math.sign(a.x)*2+Math.sign(a.z));
      n.fromBufferAttribute(normal,i+j);
      assert.ok(Math.abs(n.length()-1)<.001);
      facing+=n.dot(b);
    }
    assert.ok(facing>0);
  }
  assert.equal(hubs.size,4);
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  enamel.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/wfCar = position/);
  assert.match(shader.fragmentShader,/float spokes/);
  assert.ok(shader.uniforms.wfSensor);
  const group=new THREE.Group();
  residentialCars(group,[[0,0,.37,.64,.53,.35],[12,-6,.48,.43,.79,.83]],3,2700);
  const cars=group.getObjectByName('residential cars');
  const plan=new THREE.OrthographicCamera(-1,1,1,-1,.05,20000);
  plan.position.set(0,4800,0);
  plan.rotation.set(-Math.PI*.5,0,0);
  plan.updateMatrixWorld();
  group.updateMatrixWorld(true);
  for (const [span,count] of [[900,2],[3800,0],[2735,0],[2695,2]]) {
    plan.zoom=2/span;
    plan.updateProjectionMatrix();
    cars.parent.update(plan);
    assert.equal(cars.count,count);
  }
  cars.dispose();
});

test('outer wards follow the closest avenue and stop at the terrace edge',()=>{
  function bounds(path) {
    const d=draft(), lots=housing(d);
    avenue(d,8,path,32);
    let result;
    ward((draft,x,z,w,h,{keep})=>{
      assert.equal(keep(x,z),true);
      assert.equal(keep(x+60,z),false);
      assert.equal(keep(x,z+h),false);
      result=[w,h];
    },d,(x,z)=>x<40,0,0,16,16,0,735,.65,.18);
    assert.equal(lots.wards.length,1);
    return result;
  }
  const east=bounds([[-500,0],[500,0]]);
  const north=bounds([[0,-500],[0,500]]);
  assert.ok(east[0]>east[1]);
  assert.deepEqual(east,north.reverse());
});
