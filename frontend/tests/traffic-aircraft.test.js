import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {COAT,aircraftKit,aircraftTone} from '../src/aircraft-finish.js';
import {technician} from '../src/airfield-crew.js';
import {indexAirframe} from '../src/aircraft-lod.js';
import {look} from '../src/target-core.js';
import {nightLight,rainLight,rainNow,surfaceWet,lightTime} from '../src/night-light.js';
import {setCurve} from '../src/earth-curve.js';
import {blueAircraft, crewMesh, groundCrew} from '../src/blue-aircraft.js';
import {trafficModel, trafficAircraft} from '../src/traffic-aircraft.js';
import {draft} from '../src/target-works.js';
import {rampModel, rampMesh, rampContact, RAMP_TYPES, RAMP_SIZE} from '../src/ramp-aircraft.js';

const sizes = {F16: [15, 10], F22: [18.9, 13.6], F35: [15.7, 10.7], C17: [53, 51.8], E3: [46.6, 44.4], KC130: [29.8, 40.4]};
const close = (a, b, tolerance = .02) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b);

test('indexed kits preserve every face attribute, sharp crease and moving surface boundary', () => {
  const geometry=new THREE.BufferGeometry();
  const triangles=10, count=triangles*3;
  const p=new Float32Array(count*3), n=new Float32Array(count*3);
  const colour=new Float32Array(count*3), tones=new Float32Array(count*2);
  for (let i=0;i<triangles;i++) {
    p.set([0,0,0,1,0,0,0,1,0],9*i);
    for (let v=0;v<3;v++) {
      const j=3*i+v;
      n[3*j+2]=i===5 ? -1 : 1;
      colour.set([.21,.34,i===6 ? .51 : .50],3*j);
      tones.set([i===7 ? .8 : .7,i===8 ? .6 : .4],2*j);
    }
  }
  const coat=new Uint8Array(count);
  coat.fill(COAT.enamel,27);
  const attrs={position:p,normal:n,color:colour,tone:tones,coat};
  for (const [key,values] of Object.entries(attrs)) geometry.setAttribute(key,new THREE.BufferAttribute(values,values.length/count));
  const g=indexAirframe(geometry,{start:6,end:12});
  assert.ok(g.index.array instanceof Uint16Array);
  assert.equal(g.index.count,count);
  // The first two triangles share vertices, as do the next two. Neither
  // group shares with the matching face after the moving wing.
  assert.deepEqual([...g.index.array.slice(0,15)],[0,1,2,0,1,2,3,4,5,3,4,5,6,7,8]);
  assert.equal(g.attributes.position.count,24);
  const unpacked=g.toNonIndexed();
  for (const [key,values] of Object.entries(attrs)) assert.deepEqual(unpacked.attributes[key].array,values);
});

test('large airframes retain all indices above the 16-bit limit', () => {
  const g=new THREE.BufferGeometry(), count=65538;
  const position=new Float32Array(3*count);
  for (let i=0;i<count;i++) position[3*i]=i;
  g.setAttribute('position',new THREE.BufferAttribute(position,3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(3*count),3));
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(3*count),3));
  g.setAttribute('tone',new THREE.BufferAttribute(new Float32Array(2*count),2));
  indexAirframe(g);
  assert.ok(g.index.array instanceof Uint32Array);
  assert.ok(g.index.array.every((v,i)=>v===i));
});

test('window tints bake into optical colour only, following each pane index', () => {
  const k=aircraftKit(), pane=new THREE.PlaneGeometry(1,1);
  const paint=aircraftTone(0xffffff,.43,.38,COAT.glass);
  const fade=[.303,.886,.432,1.14];
  pane.setAttribute('shade',new THREE.Float32BufferAttribute(fade,1));
  k.part(pane,paint);
  k.part(pane.toNonIndexed(),paint);
  const g=k.geometry();
  assert.equal(g.attributes.shade,undefined);
  const {color,tone}=g.attributes;
  for(let i=0;i<color.count;i++) {
    const tint=fade[pane.index.getX(i%6)];
    for(let j=0;j<3;j++) close(color.array[3*i+j],tint,.00001);
    close(tone.getX(i),paint.sar,.00001);
    close(tone.getY(i),paint.ir,.00001);
  }
});

test('a single material can carry glass, metal, rubber and coveralls without mixing finishes', () => {
  function check(g,...required) {
    const {position,coat}=g.attributes, indices=g.index.array;
    assert.ok(coat.array instanceof Uint8Array && coat.itemSize===1);
    assert.equal(coat.count,position.count);
    for (const grade of required) assert.ok(coat.array.includes(grade),'surface '+grade);
    for (let i=0;i<indices.length;i+=3) {
      const first=coat.getX(indices[i]);
      if (coat.getX(indices[i+1])!==first || coat.getX(indices[i+2])!==first) {
        assert.fail('A triangle cannot interpolate between surface types');
      }
    }
  }
  for (const kind of RAMP_TYPES) check(rampModel(kind),COAT.glass,COAT.rubber,COAT.alloy);
  for (const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    const a=blueAircraft(type);
    check(a.model.body,COAT.paint,COAT.trim);
    check(a.model.gear,COAT.rubber,COAT.alloy);
    check(groundCrew(type,'repair'),COAT.glass,COAT.fabric,COAT.skin,COAT.equipment);
    a.dispose();
  }
  const a=trafficAircraft('F35'), m=a.group.getObjectByName('airframe').material;
  check(a.model.canopy,COAT.glass);
  check(a.model.body,COAT.fabric,COAT.alloy);
  // The light map installed by the apron uses this opaque paint key.
  assert.equal(m.customProgramCacheKey(),'wf-aircraft');
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  m.onBeforeCompile(shader);
  assert.ok(shader.uniforms.wfSensor);
  assert.match(shader.vertexShader,/attribute float coat/);
  assert.match(shader.fragmentShader,/if \(wfSensor < \.5\)/);
  assert.match(shader.fragmentShader,/directionalLights\[0\]\.direction/);
  a.dispose();
});

test('the canopy and painted skin share lingering moisture and the rain clock',()=>{
  const a=trafficAircraft('F35');
  for(const part of ['airframe','cockpit glazing']) {
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    a.group.getObjectByName(part).material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfSurfaceWet,surfaceWet);
    assert.equal(shader.uniforms.wfRainNow,rainNow);
    assert.equal(shader.uniforms.wfWaterTime,lightTime);
    assert.match(shader.fragmentShader,/wfSensor<.5 && wfSurfaceWet/);
    if(part==='airframe') {
      assert.equal(shader.uniforms.wfLensNight,nightLight);
      assert.equal(shader.uniforms.wfLensRain,rainLight);
    } else {
      assert.equal(shader.uniforms.wfLensNight,undefined);
    }
  }
  a.dispose();
});

test('only the occupied cabin panes light up, with dark panes left on both sides', () => {
  const passenger=new Set(['airlinerBlue','airlinerRed','airlinerYellow','commuter','businessJet']);
  for(const kind of RAMP_TYPES) {
    const {position:p,coat}=rampModel(kind).attributes;
    if(!passenger.has(kind)) {
      assert.ok(!coat.array.includes(COAT.cabin),kind);
      continue;
    }
    for(const side of [-1,1]) {
      let windows=0, dark=0;
      for(let i=0;i<p.count;i++) {
        if(side*p.getZ(i)<.3) continue;
        if(coat.getX(i)===COAT.cabin) {
          windows++;
          assert.ok(p.getY(i)>1.7 && p.getY(i)<4.1,kind);
        } else if(coat.getX(i)===COAT.glass) dark++;
      }
      assert.ok(windows>0&&dark>0,kind);
    }
  }
});

test('stand vehicles carry small safety lamps above the pavement',()=>{
  for(const state of ['ready','repair','turnaround','start']) {
    const {position:p,coat}=groundCrew('MQ9',state).attributes;
    let marker=0, beacon=0;
    for(let i=0;i<p.count;i++) {
      if(coat.getX(i)===COAT.marker) {
        marker++;
        assert.ok(p.getY(i)>.2,state);
      } else if(coat.getX(i)===COAT.beacon) {
        beacon++;
        assert.ok(p.getY(i)>1.1,state);
      }
    }
    assert.ok(marker>0,state);
    assert.equal(beacon>0,state!=='start');
  }
});

test('the navigation points meet their glass and the nose light clears the fuselage',()=>{
  for(const type of [...Object.keys(sizes),'MQ9','MQ4','RQ4','RQ170','RQ180']) {
    const a=sizes[type]?trafficAircraft(type):blueAircraft(type);
    const {body}=a.model, nose=a.gear.children[0].children[0].geometry;
    const points=a.group.getObjectByName('aircraft lights').geometry.attributes.position;
    const head=a.group.getObjectByName('landing light').geometry.attributes.position;
    function mounted(g,p) {
      const {position,coat}=g.attributes;
      const vertex=new THREE.Vector3();
      for(let i=0;i<position.count;i++) if(coat.getX(i)===COAT.glass) {
        if(vertex.fromBufferAttribute(position,i).distanceToSquared(p)<.016**2) return;
      }
      assert.fail(type+' lamp separated from glass');
    }
    for(let i=0;i<4;i++) mounted(body,new THREE.Vector3().fromBufferAttribute(points,i));
    const origin=new THREE.Vector3().fromBufferAttribute(head,0);
    mounted(nose,origin);
    const ray=new THREE.Raycaster(origin,new THREE.Vector3(1,0,0));
    const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    for(const g of [nose,body]) assert.equal(ray.intersectObject(new THREE.Mesh(g,m)).length,0,type);
    m.dispose();
    a.dispose();
  }
});

test('an active flight keeps its strobe phase when the same model is reused and rewound',()=>{
  const a=trafficAircraft('E3'), lights=a.group.getObjectByName('aircraft lights');
  assert.equal(lights.material.uniforms.uNight,nightLight);
  assert.equal(lights.material.uniforms.uDim,rainLight);
  assert.equal(lights.material.uniforms.uRain,rainNow);
  const flashes=id=>Array.from({length:48},(_,i)=>{
    a.update({id,ground:false,phase:'climb'},i/40);
    const lens=lights.geometry.attributes.size;
    assert.equal(lens.getX(4),lens.getX(5));
    return (lens.getX(3)>0 ? 1 : 0) + (lens.getX(4)>0 ? 2 : 0);
  });
  const first=flashes('visit-1');
  assert.ok(first.includes(1)&&first.includes(2));
  assert.notDeepEqual(flashes('visit-2'),first);
  assert.deepEqual(flashes('visit-1'),first);
  a.dispose();
});

test('only an active nose light casts on pavement, with no spill between copies or passes',()=>{
  const a=trafficAircraft('KC130'), b=trafficAircraft('KC130');
  const lamp=a.group.getObjectByName('landing light'), peer=b.group.getObjectByName('landing light');
  const g=lamp.geometry, before=nightLight.value, dim=rainLight.value, sensor=look.sensor.value;
  assert.ok(g.userData.shared);
  assert.equal(g,peer.geometry);
  assert.equal(lamp.material,peer.material);
  function submit(mesh,material=mesh.material) {
    mesh.onBeforeRender(null,null,null,g,material);
    const n=Math.min(g.index.count,g.drawRange.count);
    mesh.onAfterRender(null,null,null,g);
    assert.equal(g.drawRange.count,Infinity);
    return n;
  }
  try {
    const taxi={ground:true,phase:'taxi',gear:1};
    a.update(taxi,0);
    b.update({ground:false,phase:'final',gear:1},0);
    assert.ok(lamp.visible&&peer.visible);
    look.sensor.value=0;
    nightLight.value=1;
    assert.equal(submit(peer),6);
    assert.equal(submit(lamp),12);
    assert.equal(submit(lamp,{}),0);
    a.update({...taxi,pitch:5,phase:'roll'},1);
    assert.equal(submit(lamp),6);
    for(const mode of [1,2]) {
      look.sensor.value=mode;
      assert.equal(submit(peer),0);
    }
    look.sensor.value=0;
    nightLight.value=0;
    rainLight.value=0;
    assert.equal(submit(lamp),0);
    rainLight.value=.63;
    a.update(taxi,1);
    assert.equal(submit(lamp),12);
    assert.equal(submit(peer),6);
    assert.equal(lamp.material.uniforms.dim,rainLight);
    assert.equal(lamp.material.uniforms.showers,rainNow);
    for(const phase of ['parked','shutdown','lost']) {
      a.update({...taxi,phase},2);
      assert.ok(!lamp.visible);
    }
    b.update({ground:false,phase:'climb',gear:.6},3);
    assert.ok(!peer.visible);
  } finally {
    nightLight.value=before;
    rainLight.value=dim;
    look.sensor.value=sensor;
    a.dispose();
    b.dispose();
  }
});

test('landing pools fade through rotation and the glow folds with each nose leg',()=>{
  const before=nightLight.value, sensor=look.sensor.value;
  const aircraft=[trafficAircraft('F35'),trafficAircraft('C17'),blueAircraft('MQ9'),blueAircraft('RQ4')];
  try {
    nightLight.value=1;
    look.sensor.value=0;
    for(const a of aircraft) {
      const light=a.group.getObjectByName('landing light');
      const hinge=a.gear.children[0], g=light.geometry;
      const submit=(pitch,gear=1)=>{
        a.group.rotation.z=THREE.MathUtils.degToRad(pitch);
        a.update({phase:gear<1?'climb':'roll',ground:gear===1,pitch,gear},100);
        a.group.updateMatrixWorld(true);
        light.onBeforeRender(null,null,null,g,light.material);
        const value=light.material.uniforms.beam.value.clone();
        light.onAfterRender(null,null,null,g);
        return value;
      };
      const level=submit(0), early=submit(.02), mid=submit(2), late=submit(4);
      assert.equal(level.y,1);
      assert(early.y>.999 && mid.y===.5 && late.y===0);
      close(mid.z,submit(2).z,1e-9);
      close(mid.z,a.group.position.y,1e-9);
      for (const gear of [.95,.87,1]) {
        const {x,y}=submit(8,gear);
        assert.equal(y,0);
        assert(gear===1 ? x===1 : x>0 && x<1);
        const tip=new THREE.Vector3().fromBufferAttribute(g.attributes.position,0);
        const mount=tip.clone().sub(hinge.position).applyMatrix4(hinge.matrixWorld);
        close(mount.distanceTo(tip.applyMatrix4(light.matrixWorld)),0,1e-6);
      }
      assert.deepEqual(submit(0),level);
    }
  } finally {
    nightLight.value=before;
    look.sensor.value=sensor;
    for(const a of aircraft) a.dispose();
  }
});

test('each Blue wing lamp is fixed on its own teardrop lens', () => {
  for(const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    const a=blueAircraft(type);
    const points=a.group.getObjectByName('aircraft lights').geometry.attributes.position;
    const {body,span}=a.model, {position,coat}=body.attributes;
    for(const side of [-1,1]) {
      const box=new THREE.Box3(),p=new THREE.Vector3();
      for(let i=0;i<position.count;i++) {
        if(coat.getX(i)!==COAT.glass || side*position.getZ(i)<span*.47) continue;
        box.expandByPoint(p.fromBufferAttribute(position,i));
      }
      p.fromBufferAttribute(points,side<0?0:1);
      assert.ok(!box.isEmpty());
      assert.ok(p.x>=box.min.x && p.x<=box.max.x);
      assert.ok(p.z>=box.min.z && p.z<=box.max.z);
      assert.ok(p.y>=box.max.y && p.y-box.max.y<.008,type+' light floats above its lens');
    }
    a.dispose();
  }
});

test('traffic airframes are shared, in metres, with complete colour and sensor channels', () => {
  for (const [type, [length, span]] of Object.entries(sizes)) {
    const model = trafficModel(type);
    assert.equal(model, trafficModel(type));
    close(model.span, span);
    close(model.length, length);
    close(model.nose, length/2);
    assert.ok(model.body.boundingBox.min.y > .3);
    const pieces = [model.body, model.canopy, ...model.gear.map(g => g.geometry), model.prop, model.dish].filter(Boolean);
    const triangles = pieces.reduce((n,g) => n+g.index.count/3,0) +
      (model.prop ? model.prop.index.count/3*(model.hubs.length-1) : 0);
    assert.ok(triangles > 20_000 && triangles < 45_000, type + ' has ' + triangles + ' triangles');
    for (const g of pieces) {
      assert.ok(g.userData.shared);
      for (const attr of Object.values(g.attributes)) {
        assert.equal(attr.count, g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      assert.ok(g.attributes.tone.array.every(v => v >= 0 && v <= 1));
    }
  }
});

test('each Blue collector has three moving legs on one shared gear buffer', () => {
  for (const type of ['MQ9', 'RQ170', 'RQ180', 'MQ4', 'RQ4']) {
    const a = blueAircraft(type);
    a.update({phase:'parked', ground:true}, 0);
    assert.equal(a.gear.children.length, 3);
    let cursor = 0;
    for (const leg of a.gear.children) {
      const {geometry} = leg.children[0];
      assert.equal(geometry.attributes.position, a.model.gear.attributes.position);
      assert.equal(geometry.index, a.model.gear.index);
      assert.equal(geometry.drawRange.start, cursor);
      assert.ok(geometry.drawRange.count > 0);
      cursor += geometry.drawRange.count;
      close(leg.rotation.z, 0);
      close(leg.rotation.x, 0);
    }
    assert.equal(cursor, a.model.gear.index.count);
    a.update({gear:.5}, 1);
    assert.ok(a.gear.visible);
    for (const leg of a.gear.children) assert.ok(Math.max(Math.abs(leg.rotation.x),Math.abs(leg.rotation.z)) > .7);
    a.update({gear:0}, 2);
    assert.equal(a.gear.visible, false);
    a.dispose();
  }
});

test('the landing gear hinges independently on each copy and keeps contact through rotation', () => {
  for (const type of Object.keys(sizes)) {
    const a = trafficAircraft(type), b = trafficAircraft(type);
    const down = {ground: true, gear: 1, phase: 'roll'};
    a.update(down, 0);
    for (const leg of a.gear.children) close(new THREE.Box3().setFromObject(leg, true).min.y, 0);
    a.group.rotation.z = 8 * Math.PI/180;
    a.update({...down, pitch: 8}, 1);
    a.group.updateMatrixWorld(true);
    close(new THREE.Box3().setFromObject(a.gear, true).min.y, 0);
    a.update({gear: .5}, 2);
    assert.ok(a.gear.visible);
    close(a.gear.children[0].rotation.z, Math.PI/4);
    close(a.gear.children[1].rotation.x, -a.gear.children[2].rotation.x);
    a.update({gear: 0}, 3);
    assert.equal(a.gear.visible, false);
    assert.equal(b.gear.visible, true);
    a.dispose();
    b.dispose();
  }
});

test('visitor treads follow the runway and paired wheels stay apart throughout retraction', () => {
  for (const type of Object.keys(sizes)) {
    const a=trafficAircraft(type), [,port,starboard]=a.gear.children;
    const box=new THREE.Box3();
    for (const pitch of [0,2,4,6,7,8]) {
      a.group.rotation.z=THREE.MathUtils.degToRad(pitch);
      a.update({phase:'roll',ground:true,pitch,gear:1},0);
      a.group.updateMatrixWorld(true);
      for (const leg of [port,starboard]) close(box.setFromObject(leg,true).min.y,0,1e-6);
      assert.ok(box.setFromObject(a.group.getObjectByName('airframe'),true).min.y>0,type);
    }
    for (const gear of [...Array.from({length:40},(_,i)=>1-i/40),.002,.5,1]) {
      a.update({phase:'climb',pitch:8,gear},1);
      a.group.updateMatrixWorld(true);
      const left=box.setFromObject(port,true).max.z;
      assert.ok(left<-.02,type+' gear crosses centreline at '+gear+' extension');
      close(box.setFromObject(starboard,true).min.z,-left,1e-5);
    }
    a.dispose();
  }
});

test('propellers and disc follow simulation time, and a light belongs to one copy only', () => {
  for (const type of ['E3', 'KC130']) {
    const a = trafficAircraft(type), lights = a.group.getObjectByName('aircraft lights');
    const movers = a.group.children.filter(p => p.isMesh && (p.geometry === a.model.prop || p.geometry === a.model.dish));
    assert.equal(movers.length, type === 'E3' ? 1 : 4);
    const pose = t => {
      a.update({phase: 'taxi', ground: true}, t);
      assert.ok(lights.visible);
      return movers.map(p => p.rotation.toArray());
    };
    const first = pose(24);
    assert.notDeepEqual(pose(29), first);
    assert.deepEqual(pose(24), first);
    a.update({phase: 'parked', ground: true}, 30);
    assert.equal(lights.visible, false);
    let released = 0;
    for (const part of [lights.geometry, lights.material, a.model.body]) part.addEventListener('dispose', () => released++);
    a.dispose();
    assert.equal(released, 2);
  }
});

test('parked F-22, C-17 and Hercules share instanced parts and preserve wheel contact', () => {
  const places = [];
  for (const [kind, type] of Object.entries({fighter: 'F22', airlifter: 'C17', hercules: 'KC130'})) {
    const g = rampModel(kind), model = trafficModel(type);
    const parts = [model.body, ...model.gear.map(p => p.geometry), ...(model.hubs || []).map(() => model.prop),model.canopy].filter(Boolean);
    assert.equal(g.attributes.position.count, parts.reduce((n, p) => n + p.attributes.position.count, 0));
    assert.equal(g.index.count, parts.reduce((n, p) => n + p.index.count, 0));
    g.computeBoundingBox();
    close(g.boundingBox.min.y, 0);
    close(g.boundingBox.max.x, sizes[type][0]/2);
    places.push({kind, x: places.length*70, z: 0, heading: 90});
  }
  const batch = rampMesh(places, 188.3);
  const box = new THREE.Box3().setFromObject(batch);
  close(box.min.y, 188.3);
  close(box.max.x, 140 + sizes.KC130[0]/2);
  const paired = rampMesh([places[0], {...places[0], x: 75, heading: 180}], 3);
  assert.equal(paired.children.length, 1);
  assert.ok(paired.children[0].isInstancedMesh);
  assert.equal(paired.children[0].count, 2);
  assert.equal(paired.children[0].geometry, batch.children[0].geometry);
});


test('contact shadows sit directly under each tyre on skewed, raised terminal bays', () => {
  const d=draft(), footprints=[], places=[];
  const kinds=['airlinerBlue','airlinerYellow','airlinerRed','commuter','businessJet','lightProp'];
  d.in(-713,205,.492,()=>{
    for (const [i,kind] of kinds.entries()) {
      const u=43*i, direction=Math.PI/2-i*.76;
      const [x,z]=d.where(u,18);
      const offsetY=i%2 ? .011 : undefined;
      places.push({kind,x,z,heading:90-(.492+direction)*180/Math.PI,offsetY});
      rampContact(d,kind,u,18,direction,.18);
    }
  });
  const layers=d.build();
  assert.deepEqual(layers.children.filter(o=>o.name).map(o=>o.name).sort(),['stain/grime','stain/rubber']);
  const patches=layers.getObjectByName('stain/grime').geometry.attributes.position;
  // Only the centre of a circular patch is shared by more than two triangles.
  const repeats=new Map();
  for (let i=0;i<patches.count;i++) {
    const p=new THREE.Vector3().fromBufferAttribute(patches,i);
    const key=[p.x,p.z].join(',');
    close(p.y,.18,.0001);
    repeats.set(key,(repeats.get(key)??0)+1);
    if (repeats.get(key)===3) footprints.push(p);
  }
  assert.equal(footprints.length,33);
  const fleet=rampMesh(places,.118);
  for (const group of [fleet,fleet.clone()]) {
    const remaining=footprints.slice();
    for (const [i,mesh] of group.children.entries()) {
      const {position:p}=mesh.geometry.attributes, m=new THREE.Matrix4(), v=new THREE.Vector3();
      mesh.getMatrixAt(0,m);
      for (let j=0;j<p.count;j++) {
        if (Math.abs(p.getY(j))>.0001) continue;
        v.fromBufferAttribute(p,j).applyMatrix4(m);
        close(v.y,.118+(places[i].offsetY??0),.0001);
        const index=remaining.findIndex(q=>Math.hypot(q.x-v.x,q.z-v.z)<.10);
        if (index>=0) remaining.splice(index,1);
      }
    }
    assert.equal(remaining.length,0);
  }
});

test('the parked silhouettes fit their allocated bays and each tyre sits on the slab', () => {
  const contacts={businessJet:6,lightProp:3,bomber:10,tanker:10,airlifter:14,hercules:6,fighter:3,lightFighter:3,helicopter:3,
    commuter:6,patrol:6,airlinerBlue:6,airlinerRed:6,airlinerYellow:6};
  for (const kind of RAMP_TYPES) {
    const [length,span]=RAMP_SIZE[kind];
    const g=rampModel(kind), p=g.attributes.position;
    g.computeBoundingBox();
    const size=g.boundingBox.getSize(new THREE.Vector3());
    close(size.x,length,.21);
    if (kind!=='helicopter') close(size.z,span,.18);
    let rotorRadius=0;
    const wheels=[];
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      // The parked blades are at an angle to the aircraft centreline.
      if (kind==='helicopter' && y>4 && x>0) rotorRadius=Math.max(rotorRadius,Math.hypot(x-1.4,z));
      if (Math.abs(y)>.0001 || wheels.some(([u,v])=>Math.abs(x-u)<.09 && Math.abs(z-v)<.265)) continue;
      wheels.push([x,z]);
    }
    assert.equal(wheels.length,contacts[kind],kind);
    if (kind==='helicopter') close(rotorRadius*2,span,.05);
  }
});

test('the short strobe pulses leave no residual white dot between flashes', () => {
  const a=trafficAircraft('C17');
  const lamps=a.group.getObjectByName('aircraft lights');
  function pattern(t) {
    a.update({ground:true,phase:'taxi'},t);
    return [...lamps.geometry.attributes.size.array].map(size=>size>0);
  }
  assert.deepEqual(pattern(0),[true,true,true,true,false,false]);
  assert.deepEqual(pattern(.56),[true,true,true,false,true,true]);
  assert.deepEqual(pattern(.66),[true,true,true,false,false,false]);
  assert.deepEqual(pattern(.73),[true,true,true,false,true,true]);
  assert.deepEqual(pattern(.91),[true,true,true,false,false,false]);
  a.dispose();
});

test('ramp detail follows the lens and keeps per-type geometry shared at each size', () => {
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,5000);
  camera.position.z=200;
  camera.updateMatrixWorld();
  for (const kind of RAMP_TYPES) {
    const original=rampModel(kind);
    const places=[{kind,x:0,z:0,heading:90}];
    const ramp=rampMesh(places,0), other=rampMesh(places,0);
    const select=fraction=>{
      camera.zoom=fraction/original.boundingSphere.radius;
      camera.updateProjectionMatrix();
      for (const batch of [ramp,other]) batch.update(camera);
      const g=ramp.children[0].geometry;
      assert.ok(g===other.children[0].geometry,kind);
      assert.ok(g.userData.shared);
      return g;
    };
    const mid=select(.096), far=select(.031);
    const triangles=g=>(g.index||g.attributes.position).count/3;
    assert.ok(triangles(mid)<triangles(original)*.7,kind);
    assert.ok(triangles(far)<triangles(mid)*.6,kind);
    for (const g of [mid,far]) {
      g.computeBoundingBox();
      close(g.boundingBox.min.y,0);
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
      assert.deepEqual(Object.keys(g.attributes),Object.keys(original.attributes));
      for (const attr of Object.values(g.attributes)) {
        assert.equal(attr.count,g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
    }
    assert.equal(select(.5),original);
    assert.equal(select(.031),far);
  }
});

test('zooming a distant aircraft restores its full model without touching its pose', () => {
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,5000);
  camera.position.z=250;
  camera.updateMatrixWorld();
  for (const type of ['MQ9','MQ4','RQ4','RQ170','RQ180',...Object.keys(sizes)]) {
    const a=type.startsWith('MQ') || type.startsWith('RQ') ? blueAircraft(type) : trafficAircraft(type);
    const full=a.model.body, body=a.group.getObjectByName('airframe');
    const sample=fraction=>{
      camera.zoom=fraction/full.boundingSphere.radius;
      camera.updateProjectionMatrix();
      a.group.updateMatrixWorld();
      a.group.update(camera);
      return body.geometry;
    };
    a.update({ground:true,gear:1,phase:'taxi'},.4);
    assert.ok(sample(.8)===full, type);
    const far=sample(.02);
    assert.ok(far.userData.shared);
    assert.ok(far.index.count<full.index.count*.4);
    assert.ok(far.index.array.every(i=>i<far.attributes.position.count));
    assert.equal(a.gear.visible,true);
    if (a.model.flaps) {
      a.update({ground:false,gear:1,phase:'final'},.5);
      const deployed=sample(.9);
      assert.equal(deployed.userData.shared,false);
      assert.equal(full.userData.shared,true);
      assert.ok(sample(.02)===deployed, type);
      assert.ok(sample(.9)===deployed, type);
      a.update({ground:true,gear:1,phase:'taxi'},.7);
    }
    assert.ok(sample(.02)===far, type);
    assert.ok(sample(.6)===full, type);
    a.dispose();
  }
});

test('a narrow lens packs only the bays in frame and restores all placements on zoom out', () => {
  const kind='lightFighter', places=[-220,0,146].map((x,i)=>({kind,x,z:0,heading:90+i*10}));
  const batch=rampMesh(places,188.3), mesh=batch.children[0], camera=new THREE.PerspectiveCamera(1,1,.01,5000);
  batch.position.set(400,0,73);
  batch.updateMatrixWorld();
  const aim=(x,fov=1)=>{
    camera.position.set(400+x,190.6,1073);
    camera.fov=fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    batch.update(camera);
    const at=[], transform=new THREE.Matrix4();
    for (let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,transform);
      at.push(Math.round(transform.elements[12]));
    }
    return at;
  };
  assert.deepEqual(aim(146),[146]);
  assert.equal(mesh.geometry,rampModel(kind));
  const before=mesh.instanceMatrix.version;
  assert.deepEqual(aim(146),[146]);
  assert.equal(mesh.instanceMatrix.version,before);
  assert.deepEqual(aim(-90),[]);
  assert.equal(mesh.visible,false);
  assert.deepEqual(aim(0,68),[-220,0,146]);
  assert.equal(mesh.visible,true);
  assert.notEqual(mesh.geometry,rampModel(kind));
  assert.deepEqual(aim(-220),[-220]);
  assert.equal(mesh.geometry,rampModel(kind));
});

test('cloned airport plans retain every stand and keep independent lens state', () => {
  const field=rampMesh([{kind:'businessJet',x:-90,z:0,heading:90},
    {kind:'businessJet',x:90,z:0,heading:270},{kind:'lightProp',x:140,z:0,heading:0}],3.1);
  field.position.x=4;
  const plan=new THREE.Group();
  plan.add(field);
  const copy=plan.clone().children[0];
  assert.equal(copy.children.length,2);
  assert.equal(copy.children[0].count,2);
  assert.equal(copy.children[1].count,1);
  assert.equal(copy.position.x,4);
  assert.ok(copy.children[0].geometry===field.children[0].geometry);
  assert.ok(copy.children[0].instanceMatrix!==field.children[0].instanceMatrix);
  const camera=new THREE.OrthographicCamera(-20,20,20,-20,.1,500);
  camera.position.set(94,3,180);
  camera.updateMatrixWorld();
  copy.updateMatrixWorld();
  copy.update(camera);
  assert.equal(copy.children[0].count,1);
  assert.equal(copy.children[1].count,0);
  assert.equal(field.children[0].count,2);
  const later=copy.clone();
  assert.equal(later.children[0].count,2);
  assert.equal(later.children[1].count,1);
});

test('an offscreen parked aircraft can still cast its shadow into the picture', () => {
  const scene=new THREE.Scene(), sun=new THREE.DirectionalLight();
  const batch=rampMesh([{kind:'fighter',x:-58,z:0,heading:90}],0);
  const camera=new THREE.OrthographicCamera(-12,12,12,-12,.1,300);
  camera.position.z=150;
  camera.updateMatrixWorld();
  scene.add(sun,sun.target,batch);
  sun.castShadow=true;
  for (const [x,expected] of [[-1000,1],[1000,0],[-1000,1]]) {
    sun.position.set(x,74,0);
    scene.updateMatrixWorld();
    batch.update(camera);
    assert.equal(batch.children[0].count,expected);
    assert.ok(batch.children[0].frustumCulled);
  }
  sun.castShadow=false;
  batch.update(camera);
  assert.equal(batch.children[0].count,0);
});

test('the curved world does not clip a distant aircraft, its landing gear or its stand', () => {
  const camera=new THREE.OrthographicCamera(-50,50,20,-20,.01,70000);
  const offset=45_300, fall=1/(2*6_371_000);
  camera.position.set(0,4-offset**2*fall,14_000);
  camera.updateMatrixWorld();
  const lens=new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const a=trafficAircraft('F35'), b=blueAircraft('MQ9');
  a.update({phase:'final',gear:1},0);
  b.update({phase:'parked',gear:1,ground:true},0);
  try {
    for (const group of [a.group,b.group,crewMesh('MQ9','repair')]) {
      group.updateMatrixWorld();
      for (const curved of [false,true,false]) {
        setCurve(offset,0,curved?fall:0);
        group.update(camera);
        let parts=0;
        group.traverseVisible(part=>{
          if (!part.isMesh) return;
          parts++;
          assert.ok(!lens.intersectsObject(part));
          assert.equal(part.frustumCulled,!curved);
        });
        assert.ok(parts>0);
      }
    }
  } finally {
    setCurve();
    a.dispose();
    b.dispose();
  }
});

test('zooming a service stand restores all fine parts without moving its contact shadows', () => {
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,500);
  camera.position.z=150;
  camera.updateMatrixWorld();
  for (const type of ['RQ4','MQ9','RQ170']) {
    const stand=crewMesh(type,'repair'), source=groundCrew(type,'repair');
    const mesh=stand.children[0], vehicles=source.userData.vehicles;
    assert.equal(stand.children.length,1);
    assert.ok(mesh.isMesh);
    for (const zoom of [.1,.001,.1]) {
      camera.zoom=zoom;
      camera.updateProjectionMatrix();
      stand.update(camera);
      assert.ok(stand.userData.vehicles===vehicles);
      if (zoom===.1) assert.ok(mesh.geometry===source);
      else assert.ok(mesh.geometry.index.count<source.index.count/3);
    }
  }
});

test('all parked airframes have complete geometry and stand on the pavement', () => {
  for (const kind of RAMP_TYPES) {
    const g = rampModel(kind);
    assert.ok(g.userData.shared);
    g.computeBoundingBox();
    close(g.boundingBox.min.y, 0);
    const triangles = g.index.count/3;
    assert.ok(triangles > 6000 && triangles < 40000, kind + ' has ' + triangles + ' triangles');
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite),kind);
  }
});


test('moving propellers show tapered arcs which stop with each aircraft', () => {
  for (const a of [trafficAircraft('KC130'), blueAircraft('MQ9')]) {
    const discs = a.group.children.filter(p => p.name === 'propeller exposure');
    const blades = a.group.children.filter(p => p.geometry === a.model.prop);
    assert.equal(discs.length, a.model.hubs?.length ?? 1);
    assert.equal(blades.length, discs.length);
    a.update({ground:false, phase:'final'}, 13);
    assert.ok(discs.every(p => p.visible && p.material.transparent && !p.material.depthWrite));
    assert.ok(blades.every(p => !p.visible));
    const color = discs[0].geometry.attributes.color;
    assert.equal(color.itemSize, 4);
    assert.ok(color.getW(0) > color.getW(color.count - 1));
    a.update({ground:true, phase:'parked'}, 14);
    assert.ok(discs.every(p => !p.visible));
    assert.ok(blades.every(p => p.visible));
    a.dispose();
  }
});

test('ground staff keep their stance and hand contact on both heights of aircraft', () => {
  for(const [role,target] of [['stand',0],['check',0],['reach',1.71],['reach',2.013]]) {
    const body=aircraftKit(COAT.equipment);
    // Worktop, paperwork and clamps are boxes. Only examine the figure.
    technician({part:body.part,box(){}},role,target);
    const {position:p,normal:n,coat}=body.geometry().attributes;
    const a=new THREE.Vector3(), b=a.clone(), c=a.clone(), q=a.clone();
    let left=false, right=false, contact=0;
    for(let i=0;i<p.count;i+=3) {
      a.fromBufferAttribute(p,i);
      b.fromBufferAttribute(p,i+1).sub(a);
      c.fromBufferAttribute(p,i+2).sub(a);
      b.cross(c).normalize();
      for(let j=i;j<i+3;j++) {
        // A folded cuff or a creased inside elbow can invert a face.
        assert.ok(b.dot(q.fromBufferAttribute(n,j))>0,role+' reversed face');
        const x=p.getX(j), y=p.getY(j), z=p.getZ(j);
        assert.ok(y>=0);
        if(y===0 && z<-.08) left=true;
        if(y===0 && z>.08) right=true;
        if(coat.getX(j)!==COAT.fabric) continue;
        if(target && x>.33 && x<.44) {
          const d=Math.hypot(z-.162,y-target);
          if(d>.043 && d<.062) contact++;
        }
        if(role==='check' && x>.61 && Math.abs(z)<.18) {
          assert.ok(y>=1.057);
          if(y<1.064) contact++;
        }
      }
    }
    assert.ok(left && right,role+' boots on the pavement');
    if(role!=='stand') assert.ok(contact>8,role+' fingers meeting the equipment');
  }
});

test('wide views simplify the entire crew and truck assembly in a single draw', () => {
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,500);
  for(const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    for(const state of ['turnaround','repair']) {
      const group=crewMesh(type,state), source=groundCrew(type,state);
      const {center,radius}=source.boundingSphere;
      camera.position.copy(center);
      camera.position.z+=100;
      camera.updateMatrixWorld();
      for(const [size,limit] of [[.096,10000],[.031,3000]]) {
        camera.zoom=size/radius;
        camera.updateProjectionMatrix();
        group.update(camera);
        assert.equal(group.children.length,1);
        assert.ok(group.children[0].geometry.index.count/3<limit,type+' '+state+' at '+size);
      }
    }
  }
});

test('the stand equipment reaches pavement level and reuses its geometry by state', () => {
  for (const type of ['MQ9', 'RQ170', 'RQ180', 'MQ4', 'RQ4']) {
    for (const state of ['ready', 'start', 'parked', 'turnaround', 'repair']) {
      const g = groundCrew(type,state);
      assert.equal(g,groundCrew(type,state));
      assert.ok(g.userData.shared);
      const budget={ready:8000,start:6500,parked:8500,turnaround:38_000,repair:40_000};
      assert.ok(g.index.count/3 < budget[state],type+' '+state+' equipment budget');
      for(const attr of Object.values(g.attributes)) {
        assert.equal(attr.count,g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      g.computeBoundingBox();
      close(g.boundingBox.min.y,0,.001);
    }
  }
});

test('wheel chocks bracket the actual tyre contacts, including twin nose wheels', () => {
  const yellow=new THREE.Color(0xe0a21c);
  for(const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    const a=blueAircraft(type);
    const p=a.model.gear.attributes.position;
    const {position:q,color}=groundCrew(type,'parked').attributes;
    const stops=[];
    for(let i=0;i<q.count;i++) if (q.getY(i)<.25 &&
      Math.abs(color.getX(i)-yellow.r)<1e-5 && Math.abs(color.getY(i)-yellow.g)<1e-5) {
      stops.push(new THREE.Vector3().fromBufferAttribute(q,i));
    }
    for (const {part} of a.model.legsAt) {
      const {start,count}=part.drawRange;
      const contact=new THREE.Box3(),v=new THREE.Vector3();
      for(let j=start;j<start+count;j++) {
        const i=part.index.getX(j);
        if(p.getY(i)<.001) contact.expandByPoint(v.fromBufferAttribute(p,i));
      }
      const {x,z}=contact.getCenter(v);
      const tyre=a.model.contacts.find(c=>Math.abs(c.z-z)<.002);
      assert.ok(tyre.r>.15 && tyre.r<.48);
      for(const sign of [-1,1]) {
        const wedge=stops.filter(p=>Math.abs(p.z-z)<.5 && (p.x-x)*sign>0 && (p.x-x)*sign<.54);
        const band=new THREE.Box3().setFromPoints(wedge);
        assert.ok(!band.isEmpty(),type+' tyre has both wedges');
        assert.ok(band.min.z<contact.min.z && band.max.z>contact.max.z);
        close(band.getCenter(v).z,z,.002);
        const edge=sign>0 ? band.max.x : band.min.x;
        close((edge-x)*sign,tyre.r,.013);
      }
    }
    a.dispose();
  }
});

test('fighter cockpits have an independent tinted shell over the opaque pilot and sill', () => {
  for (const type of ['F16', 'F22', 'F35']) {
    const a = trafficAircraft(type), b = trafficAircraft(type);
    const glass = a.group.getObjectByName('cockpit glazing');
    assert.equal(glass.geometry, a.model.canopy);
    assert.equal(glass.material, b.group.getObjectByName('cockpit glazing').material);
    assert.ok(glass.material.transparent && !glass.material.depthWrite && !glass.castShadow);
    const canopy = new THREE.Box3().setFromObject(glass,true);
    assert.ok(canopy.min.x > 1 && canopy.max.x < a.model.nose);
    close(canopy.max.z,-canopy.min.z);
    const p = a.model.body.attributes.position;
    let head = 0;
    for (const i of a.model.body.index.array) {
      if (Math.abs(p.getZ(i))<.15 && p.getX(i)>canopy.min.x+1 &&
          p.getX(i)<canopy.max.x-.9 && p.getY(i)>canopy.max.y-.3) head++;
    }
    assert.ok(head>100, type + ' contains an opaque silhouette under the glass');
    a.dispose();
    b.dispose();
  }
});

test('the canopy is open underneath and clears the pilot and both sleeves', () => {
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  for (const type of ['F16','F22','F35']) {
    const a=trafficAircraft(type);
    const body=a.group.getObjectByName('airframe'), glass=a.group.getObjectByName('cockpit glazing');
    const {normal}=glass.geometry.attributes;
    for (let i=0;i<normal.count;i++) assert.ok(normal.getY(i)>=0,type+' has no inverted lower glass');
    const {min,max}=new THREE.Box3().setFromObject(glass,true);
    const x=THREE.MathUtils.lerp(max.x,min.x,.464);
    for (const side of [-1,0,1]) {
      ray.ray.origin.set(x,max.y+1,side*.48*max.z);
      const dome=ray.intersectObject(glass)[0], pilot=ray.intersectObject(body)[0];
      assert.ok(dome && pilot,type+' has glazing over a seated figure');
      const clearance=pilot.distance-dome.distance;
      assert.ok(clearance>.05 && clearance<(side ? .6 : .26),type+' has room beneath the crown');
      const finish=body.geometry.attributes.coat.getX(pilot.face.a);
      assert.equal(finish,side ? COAT.fabric : COAT.trim,type+' pilot is clear of the fuselage');
    }
    a.dispose();
  }
});

test('stabilisers sit outside the fighters’ exhaust openings', () => {
  const {body} = trafficModel('F22');
  const p = body.attributes.position;
  for (let i=0;i<p.count;i++) {
    if (p.getX(i)<-8.87) assert.ok(Math.abs(p.getZ(i))>1.7);
  }
});

test('transport flight decks wrap around the nose with flat outward-facing reflective panes', () => {
  for (const type of ['C17','E3','KC130']) {
    const {body,nose} = trafficModel(type);
    const {position,normal,tone} = body.attributes;
    const box = new THREE.Box3(), p = new THREE.Vector3(), n = new THREE.Vector3();
    const angles = new Set();
    for (let k=0;k<body.index.count;k+=3) {
      const i=body.index.getX(k);
      if (position.getX(i)<nose*.72 || Math.abs(tone.getY(i)-.38)>.001) continue;
      n.fromBufferAttribute(normal,i);
      angles.add(n.toArray().map(v=>v.toFixed(3)).join());
      for (let vertex=k;vertex<k+3;vertex++) {
        const j=body.index.getX(vertex);
        p.fromBufferAttribute(position,j);
        box.expandByPoint(p);
        assert.ok(n.x>0 && n.y>0 && n.z*p.z>0,type+' pane faces the cabin');
        close(new THREE.Vector3().fromBufferAttribute(normal,j).distanceTo(n),0,.0001);
      }
    }
    assert.ok(angles.size>=8);
    close(box.min.z,-box.max.z);
    assert.ok(box.max.x<nose-.8 && box.max.z>1.5);
    const height=box.max.y-box.min.y;
    // The Hercules has overhead lights and a low tier below the main row.
    assert.ok(type==='KC130' ? height>1.4 : height>.56 && height<1);
  }
});

test('every traffic body keeps outward normals around wing edges, seams and rolled lips', () => {
  const a=new THREE.Vector3(), b=a.clone(), c=a.clone(), n=a.clone();
  for (const type of Object.keys(sizes)) {
    const {body}=trafficModel(type), {position,normal}=body.attributes;
    for (let i=0;i<body.index.count;i+=3) {
      const first=body.index.getX(i);
      a.fromBufferAttribute(position,first);
      b.fromBufferAttribute(position,body.index.getX(i+1)).sub(a);
      c.fromBufferAttribute(position,body.index.getX(i+2)).sub(a);
      const face=b.cross(c).normalize();
      for (let j=i;j<i+3;j++) {
        n.fromBufferAttribute(normal,body.index.getX(j));
        assert.ok(face.dot(n)>0,type+' has no lighting inversion along the crease');
      }
    }
  }
});

test('the low-mounted wing stays above the gear doors as the flaps drop', () => {
  const a=trafficAircraft('E3'), body=a.group.getObjectByName('airframe');
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  const v=new THREE.Vector3(), corner=v.clone();
  for (const gear of [1,.8,.5,.2]) {
    a.update({phase:'final',gear},1);
    a.group.updateMatrixWorld(true);
    for (const leg of a.gear.children.slice(1)) {
      const part=leg.children[0], p=part.geometry.attributes.position;
      // Check the upper aft corner where a dropped panel would expose
      // the gear linkage from above. Use the deformed wing for each pose.
      corner.set(Infinity,0,0);
      for (let i=0;i<p.count;i++) {
        v.fromBufferAttribute(p,i);
        if (v.x<corner.x || (v.x===corner.x && v.y>corner.y)) corner.copy(v);
      }
      corner.applyMatrix4(part.matrixWorld);
      ray.ray.origin.set(corner.x,12,corner.z);
      const roof=ray.intersectObject(body)[0];
      assert.ok(roof && roof.point.y-corner.y>.05,'clear of the flap when gear is '+gear);
    }
  }
  a.dispose();
});

test('flaps deploy and retract together on the flying copy without moving parked geometry', () => {
  for(const type of Object.keys(sizes)) {
    const a=trafficAircraft(type), b=trafficAircraft(type);
    const body=a.group.getObjectByName('airframe'), parked=b.group.getObjectByName('airframe');
    const base=a.model.body.attributes.position;
    const positions=base.array.slice();
    const {start,end}=a.model.flaps;
    function drop(phase,speed,gear=1) {
      a.update({phase,speed,gear,ground:phase!=='final' && phase!=='climb'},0);
      const {position,normal}=body.geometry.attributes;
      let port=0, starboard=0;
      for (let i=start;i<end;i++) {
        const amount=base.getY(i)-position.getY(i);
        if(amount>0) {
          if (base.getZ(i)<0) port=Math.max(port,amount);
          else starboard=Math.max(starboard,amount);
        }
      }
      close(port,starboard);
      assert.ok(normal.updateRanges.length<=1);
      return port;
    }
    assert.equal(body.geometry,parked.geometry);
    const full=drop('final',65);
    assert.ok(full>.3);
    assert.notEqual(body.geometry,parked.geometry);
    assert.ok(!body.geometry.userData.shared);
    assert.deepEqual(base.array,positions);
    close(drop('rollout',59),full);
    const takeoff=drop('roll',50);
    assert.ok(takeoff>0 && full>takeoff);
    close(drop('climb',90,.5),drop('roll',12));
    close(drop('final',65),full);
    let released=0;
    body.geometry.addEventListener('dispose',()=>released++);
    close(drop('climb',115,0),0);
    assert.equal(released,1);
    assert.equal(body.geometry,parked.geometry);
    a.dispose();
    b.dispose();
  }
});

test('each collector rests on all tyres and pitches about the main wheels', () => {
  for (const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    const aircraft=blueAircraft(type), p=new THREE.Vector3();
    for(const pitch of [0,4,9,0]) {
      aircraft.group.rotation.z=pitch*Math.PI/180;
      aircraft.update({ground:true,pitch,phase:'roll',gear:1},0);
      aircraft.group.updateMatrixWorld(true);
      for (const [i,leg] of aircraft.gear.children.entries()) {
        const wheel=leg.children[0], g=wheel.geometry;
        const {start,count}=g.drawRange;
        let contact=Infinity;
        for (let j=start;j<start+count;j++) {
          p.fromBufferAttribute(g.attributes.position,g.index.getX(j)).applyMatrix4(wheel.matrixWorld);
          contact=Math.min(contact,p.y);
        }
        if(i===0 && pitch) assert.ok(contact>.08);
        else close(contact,0,.001);
      }
    }
    aircraft.dispose();
  }
});

test('the high-altitude aircraft’s gear pivots are inside the wing fairings or nose', () => {
  for(const type of ['MQ4','RQ4']) {
    const a=blueAircraft(type);
    const body=new THREE.Mesh(a.model.body,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
    for (const {pivot} of a.model.legsAt) {
      const ray=new THREE.Raycaster(new THREE.Vector3(pivot.x,-1,pivot.z),new THREE.Vector3(0,1,0));
      const hits=ray.intersectObject(body);
      assert.ok(hits.length>=2);
      assert.ok(hits[0].point.y<pivot.y && hits.at(-1).point.y>pivot.y);
    }
    body.material.dispose();
    a.dispose();
  }
});

test('afterburners follow the fighter nozzles through roll, climb and rewind', () => {
  for (const [type, [x,y,offset]] of Object.entries({F35:[-7.2,2,0],F16:[-7.5,1.92,0],F22:[-8.85,2,.89]})) {
    const a=trafficAircraft(type), jet=a.group.getObjectByName('afterburner');
    const {power,clockPhase,maskPass}=jet.material.uniforms;
    assert.equal(jet.visible,false);
    assert.equal(jet.geometry.attributes.position.count,offset?72:36);
    const box=new THREE.Box3().setFromObject(jet);
    close(box.max.x,x);
    close(box.getCenter(new THREE.Vector3()).y,y);
    assert.equal(jet.material.depthWrite,false);
    assert.equal(jet.material.allowOverride,false);
    jet.onBeforeRender(null,{overrideMaterial:{}});
    assert.equal(maskPass.value,true);
    jet.onBeforeRender(null,{});
    assert.equal(maskPass.value,false);
    const roll={phase:'roll',speed:45,ground:true};
    a.update(roll,130);
    const first=clockPhase.value;
    assert.equal(power.value,1);
    assert.equal(jet.visible,true);
    a.update({phase:'climb',agl:12},140);
    assert.notEqual(first,clockPhase.value);
    assert.equal(power.value,1);
    a.update({phase:'climb',agl:310},155);
    assert.ok(power.value>0 && power.value<1);
    for (const phase of ['climb','final','rollout','taxi-in','parked','taxi','lineup']) {
      a.update({phase,agl:600},190);
      assert.equal(jet.visible,false);
    }
    a.update(roll,130);
    assert.equal(first,clockPhase.value);
    let released=false;
    jet.geometry.addEventListener('dispose',()=>released=true);
    a.dispose();
    assert.ok(released);
  }
  for(const type of ['KC130','E3','C17']) {
    const a=trafficAircraft(type);
    a.update({phase:'roll',speed:60},65);
    assert.equal(a.group.getObjectByName('afterburner'),undefined);
    a.dispose();
  }
});
