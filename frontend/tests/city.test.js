import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Matrix4,Raycaster} from 'three';
import {cityWriter, createCities, latticeRand, latticeNoise, cityGrid, coreAt, leafyAt, buildDistrict, DISTRICT, LATTICE_GLSL} from '../src/city-build.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {nearbyWays} from '../src/region-maps.js';
import {CORES} from '../src/region.js';
import {shoreInset,elevations} from '../src/regional-relief.js';
import {coastField} from '../src/world-ground.js';

const world = {meta: {}, pirs: [], bases: []};

test('the lattice the buildings stand on is whole-number arithmetic, the same in a shader as here', () => {
  for (const [i, j] of [[0, 0], [5, -3], [-240, 117], [300, 300]]) { const v = latticeRand(i, j); assert.ok(v >= 0 && v < 1); assert.ok(Math.abs(Math.round(v * 97) - v * 97) < 1e-9); }
  assert.match(LATTICE_GLSL, /ij\.x \* ij\.x \* 3\. \+ ij\.y \* ij\.y \* 5\. \+ ij\.x \* ij\.y \* 7\. \+ ij\.x \* 11\. \+ ij\.y \* 13\., 97\./);
  assert.ok(latticeNoise(3.5, -2.25) >= 0 && latticeNoise(3.5, -2.25) <= 1);
});

test('a district of Makati stands as towers and fabric on land; a district of open sea as nothing; twice the same', () => {
  const frame = frameFor(world, {lat: 14.555, lon: 121.022});
  const cores = CORES.map(c => { const p = toLocal(frame, {lat: c[0], lon: c[1]}); return [p.x, p.z, c[2] * 500]; });
  const at = toLocal(frame, {lat: 14.555, lon: 121.022}), di = Math.round(at.x / DISTRICT), dj = Math.round(at.z / DISTRICT);
  assert.ok(coreAt(cores, at.x, at.z) > .9);
  assert.equal(cityGrid(di, dj, cores).size, 80);
  const a = buildDistrict(frame, di, dj, cores), b = buildDistrict(frame, di, dj, cores);
  assert.ok(a.tall && a.low, 'towers and fabric');
  assert.ok(a.tall.attributes.position.count >= 30 * 100, 'at least a hundred towers in the core district');
  assert.deepEqual(Array.from(a.tall.attributes.position.array.slice(0, 300)), Array.from(b.tall.attributes.position.array.slice(0, 300)));
  let top = 0; const p = a.tall.attributes.position; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
  assert.ok(top > 120 && top < 420, `the tallest ${top.toFixed(0)} m`);
  for (const name of ['position', 'normal', 'color', 'tone', 'face']) assert.ok(a.low.attributes[name]);
  const sea = toLocal(frame, {lat: 14.5, lon: 120.6}), none = buildDistrict(frame, Math.round(sea.x / DISTRICT), Math.round(sea.z / DISTRICT), cores);
  assert.equal(none.low, null); assert.equal(none.tall, null);
  // a standing place's rectangle is left to the place
  const claimed = buildDistrict(frame, di, dj, cores, [[at.x - 5000, at.z - 5000, at.x + 5000, at.z + 5000]]);
  assert.equal(claimed.low, null); assert.equal(claimed.tall, null);
  assert.ok(leafyAt(at.x, at.z, 1, 1) < .3, 'a core is built, not park');
});

test('a skyline built before its neighbourhood has exactly the same towers and rooflines', () => {
  const at = {lat: 14.555, lon: 121.022}, frame = frameFor(world, at), aim = toLocal(frame, at);
  const di = Math.round(aim.x / DISTRICT), dj = Math.round(aim.z / DISTRICT);
  const cores = [[aim.x, aim.z, 1920]];
  const district = layer => buildDistrict(frame, di, dj, cores, [], layer);
  const all = district('all'), street = district('low'), skyline = district('tall');
  assert.equal(street.tall, null);
  assert.equal(skyline.low, null);
  for (const [name, mesh] of [['low', street.low], ['tall', skyline.tall]]) {
    const attributes = mesh.attributes;
    for (const key in attributes) assert.deepEqual(attributes[key].array, all[name].attributes[key].array);
    const bytes = Object.values(attributes).reduce((n, a) => n + a.array.byteLength, 0);
    assert.ok(bytes <= 32 * attributes.position.count);
    for (const key of ['normal', 'tone', 'color']) assert.equal(attributes[key].normalized, true);
    mesh.dispose(); all[name].dispose();
  }
});

test('city roof slopes and walls face outward and use unit length normals after packing', () => {
  const at = {lat: 14.605, lon: 121.022}, frame = frameFor(world, at), aim = toLocal(frame, at);
  const {low} = buildDistrict(frame, Math.round(aim.x / DISTRICT), Math.round(aim.z / DISTRICT), [], [], 'low');
  const {position: p, normal: n} = low.attributes;
  let pitched = 0, incorrect = 0;
  for (let i = 0; i < p.count; i += 3) {
    const ax = p.getX(i + 1) - p.getX(i), ay = p.getY(i + 1) - p.getY(i), az = p.getZ(i + 1) - p.getZ(i);
    const bx = p.getX(i + 2) - p.getX(i), by = p.getY(i + 2) - p.getY(i), bz = p.getZ(i + 2) - p.getZ(i);
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const length = Math.hypot(nx, ny, nz);
    if (ny > .01 * length && ny < .999 * length) pitched++;
    if (!length || Math.abs(1 - (n.getX(i) * nx + n.getY(i) * ny + n.getZ(i) * nz) / length) > .008) incorrect++;
  }
  assert.ok(pitched > 100, 'low houses have sloped roofs');
  assert.equal(incorrect, 0);
  low.dispose();
});

test('Olongapo leaves the irregular rendered shore clear of buildings', () => {
  const frame = frameFor(world, {lat: 14.835, lon: 120.28});
  const at = toLocal(frame, {lat: 14.835, lon: 120.28});
  const chart = coastField(frame, Math.round(at.x / 12000) * 12000, Math.round(at.z / 12000) * 12000);
  const di = Math.round(at.x / DISTRICT), dj = Math.round(at.z / DISTRICT);
  let roofs = 0, wet = 0, fixed = 0;
  for (let i = di - 1; i <= di + 1; i++) for (let j = dj - 1; j <= dj + 1; j++) {
    for (const coast of [null, chart]) {
      const g = buildDistrict(frame, i, j, [], [], 'low', coast).low;
      if (!g) continue;
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k += 3) {
        if (coast) roofs++;
        if (shoreInset(frame, chart, p.getX(k), p.getZ(k)) > 0) {
          if (coast) fixed++;
          else wet++;
        }
      }
      g.dispose();
    }
  }
  assert.ok(roofs > 0);
  assert.ok(wet > 100, 'the map and the detailed shoreline differ along this bay');
  assert.equal(fixed, 0, 'every surviving footprint stands on the detailed land');
});

test('Makati stays at full height through an oblique zoom beyond the near district boundary', () => {
  const centre = {lat:14.555,lon:121.022}, frame = frameFor(world,centre);
  const at = toLocal(frame,centre);
  const aim = {x: Math.round(at.x/DISTRICT)*DISTRICT, z: Math.round(at.z/DISTRICT)*DISTRICT};
  const cities = createCities();
  function look(range, fov) {
    const eye = {x:aim.x, z:aim.z+range, alt:2200};
    const camera = new PerspectiveCamera(fov,1.6,1,range+3500);
    camera.position.set(eye.x,eye.alt,eye.z);
    camera.lookAt(aim.x,0,aim.z);
    camera.updateMatrixWorld();
    cities.update({frame,aim,eye,camera,anglePerPixel:2/(camera.projectionMatrix.elements[0]*1200),budget:Infinity});
    return cities.group.children.filter(m=>m.visible &&
      Math.hypot(m.geometry.boundingSphere.center.x-aim.x,m.geometry.boundingSphere.center.z-aim.z)<1550);
  }
  try {
    const first = look(5600,18);
    assert.equal(first.length,2);
    for (const m of first) assert.equal(m.scale.y,1);
    const next = look(14400,6);
    assert.equal(next.length,first.length);
    for (const m of first) assert.ok(next.includes(m) && m.scale.y===1);
  } finally {
    cities.dispose();
  }
});

test('Dededo leaves a broken belt of woodland beside the low Guam wards',()=>{
  const base={lat:13.55,lon:144.9};
  const frame=frameFor({...world,bases:{ANDERSEN:base}},base);
  const west=-15340, box=[west,-7680,4160,11980];
  const {low}=buildDistrict(frame,-6,4,[],[box]);
  const p=low.attributes.position, edge=new Map();
  for (let i=0;i<p.count;i++) {
    const row=Math.floor(p.getZ(i)/250);
    assert.ok(p.getX(i)<west-40);
    edge.set(row,Math.max(edge.get(row)??-Infinity,p.getX(i)));
  }
  assert.ok(edge.size>7);
  assert.ok(Math.max(...edge.values())-Math.min(...edge.values())>180);
  low.dispose();
});

test('a hipped roof uses the same face budget and all four slopes face outwards',()=>{
  for (const [l,w] of [[6,12],[14,8]]) {
    const writer=cityWriter();
    writer.box(5,7,l,w,4,0xffffff,0x777777,0,.8,.6,11,'hip');
    const geometry=writer.geometry(), {position,normal}=geometry.attributes;
    assert.equal(position.count,42);
    const faces=new Set();
    for (let i=0;i<18;i+=3) {
      const a=new Vector3().fromBufferAttribute(position,i);
      const b=new Vector3().fromBufferAttribute(position,i+1);
      const c=new Vector3().fromBufferAttribute(position,i+2);
      const face=b.sub(a).cross(c.sub(a)).normalize();
      const packed=new Vector3().fromBufferAttribute(normal,i);
      assert.ok(face.y>0 && face.y<1 && face.dot(packed)>.992);
      faces.add(packed.toArray().join());
    }
    assert.equal(faces.size,4);
    geometry.dispose();
  }
});

test('the highway at Santa Rita joins a paved cross street in both Guam frames',()=>{
  const base={lat:13.55,lon:144.9}, exercise={...world,bases:{ANDERSEN:base}};
  const south={lat:13.391,lon:144.68};
  for (const origin of [base,south]) {
    const frame=frameFor(exercise,origin), p=toLocal(frame,south);
    const [[x,z]]=nearbyWays(frame,p,1);
    assert.ok(Math.hypot(x-p.x,z-p.z)<100);
    const {sa,ca,size}=cityGrid(Math.round(x/DISTRICT),Math.round(z/DISTRICT),[]);
    const across=sa*x+ca*z;
    assert.ok(Math.abs(across-size*Math.round(across/size))<1,frame.id);
  }
});

test('the narrow settlement of Santa Rita survives sampling between two regional rows',()=>{
  const base={lat:13.55,lon:144.9};
  const town={lat:13.397,lon:144.682}, exercise={...world,bases:{ANDERSEN:base}};
  for (const origin of [base,town]) {
    const frame=frameFor(exercise,origin), p=toLocal(frame,town);
    const i=Math.round(p.x/DISTRICT), j=Math.round(p.z/DISTRICT);
    let vertices=0;
    for (let di=i-1;di<=i+1;di++) for (let dj=j-1;dj<=j+1;dj++) {
      const {low,tall}=buildDistrict(frame,di,dj,[]);
      assert.equal(tall,null);
      if (!low) continue;
      const pos=low.attributes.position;
      for (let k=0;k<pos.count;k++)
        if (Math.hypot(pos.getX(k)-p.x,pos.getZ(k)-p.z)<1350) vertices++;
      low.dispose();
    }
    assert.ok(vertices>20*30,frame.id);
  }
});

test('market town garden trees clear roofs and release their instance buffers with the district',()=>{
  const at={lat:13.397,lon:144.682}, frame=frameFor(world,at), aim=toLocal(frame,at);
  const chart=coastField(frame,aim.x,aim.z);
  chart.relief=elevations(frame,chart);
  const cities=createCities(), released=[], seen=[];
  const eye={...aim,alt:1100}, camera=new PerspectiveCamera(64,1.6,1,4500);
  camera.position.set(eye.x,eye.alt,eye.z);
  camera.lookAt(aim.x,0,aim.z);
  camera.updateMatrixWorld();
  let count=0;
  try {
    cities.update({frame,chart,eye,aim,camera,budget:Infinity});
    const ray=new Raycaster(), matrix=new Matrix4(), down=new Vector3(0,-1,0);
    cities.group.traverse(o=>{
      if (!o.isInstancedMesh) return;
      seen.push(o.uuid);
      o.addEventListener('dispose',()=>released.push(o.uuid));
      for (let i=0;i<o.count;i++) {
        o.getMatrixAt(i,matrix);
        const point=new Vector3().setFromMatrixPosition(matrix);
        ray.set(point.setY(900),down);
        assert.equal(ray.intersectObjects(cities.group.children,false).length,0);
        count++;
      }
    });
    assert.ok(count>100);
  } finally {
    cities.dispose();
  }
  assert.deepEqual(released,seen);
});
