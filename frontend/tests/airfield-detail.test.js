import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS, padOf, toSite, toField, wayOn} from '../src/blue-bases.js';
import {perimeter, waterTower, runwayEntries, yardAccess, yardOf} from '../src/airfield-detail.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {basaFence, ricePlain, floor as plainFloor} from '../src/airfield-plain.js';
import {housing} from '../src/airfield-district.js';
import {BASA_BED, riverOrigin, riverGLSL, floodPoint, floodBank, floodClearance, span as riverSpan} from '../src/country-river.js';
import {fieldsGLSL} from '../src/country-fields.js';
import {leafMap, leafCut} from '../src/airfield-foliage.js';
import {fighterBays, basaFighterLine} from '../src/basa-flightline.js';
import {serviceFleet} from '../src/airfield-vehicles.js';
import {installSpill, runwayLights, sequenceLights, lightMap, streetGrid} from '../src/airfield-lighting.js';
import {lightTime} from '../src/night-light.js';
import {createFilm} from '../src/sensor-film.js';
import {addBlocks} from '../src/airfield-blocks.js';
import {sceneryBlocks} from '../src/sensor-blocks.js';
import {followCurve} from '../src/earth-curve.js';
import {draft} from '../src/target-works.js';
import {connectOffices, office} from '../src/airfield-offices.js';
import {parcels} from '../src/airfield-parcels.js';
import {inside, beachDistance} from '../src/land-outlines.js';
import {createWorldGround, mainlandOf} from '../src/world-ground.js';
import {frameFor} from '../src/world-frame.js';
import {localObservation} from '../src/observed.js';

// This suite examines the meshes, transforms and material hooks. The texture
// baker can use a blank canvas when running without a browser.
const stub = new Proxy(() => stub, {get: () => stub});
globalThis.document ??= {createElement: () => ({getContext: () => stub})};

test('water tower has one plinth top and tank floor, with no buried leg ends or roof caps', () => {
  const d = draft(), h = 22;
  const group = new THREE.Group();
  d.in(400, -650, .62, () => waterTower(group, d, 3.4, 0, 0, h));
  const [tower] = group.children;
  assert.deepEqual(tower.position.toArray(), [400, 3.4, -650]);
  assert.ok(Math.abs(tower.rotation.y - .62) < 1e-10);
  assert.ok(d.taken(400, -650));
  assert.equal(d.kit.geometry().attributes.position.count, 0);
  const geometry = tower.geometry, {position: p, normal} = geometry.attributes;
  const discs = new Map();
  let supportFaces = 0;
  // Inspect the load-bearing shell. The service deck and inspection
  // cover have their own closed faces in the same draw.
  for (let i = 0; i < geometry.userData.tankSkinVertices; i += 3) {
    const ys = [p.getY(i), p.getY(i + 1), p.getY(i + 2)];
    const low = Math.min(...ys), high = Math.max(...ys);
    if (low === high) {
      assert.ok(low === 3 || low === h, 'unexpected internal or buried cap');
      assert.equal(normal.getY(i), low === 3 ? 1 : -1);
      discs.set(low, (discs.get(low) || 0) + 1);
    } else if (high > 3 && low < h) {
      assert.equal(low, 3);
      assert.equal(high, h);
      supportFaces++;
    }
  }
  assert.equal(discs.get(3), 48);
  assert.equal(discs.get(h), 48);
  assert.equal(supportFaces, 7 * 12 * 2); // Seven columns, two triangles per side.
  geometry.dispose();
});

test('taxi paint turns onto either runway end with the aircraft, solid bars toward the holding pad', () => {
  for (const field of Object.values(FIELDS)) {
    const d = draft(), paths = [], stripes = [];
    const path = d.path, line = d.line;
    d.path = (points, ...args) => { paths.push(points); return path(points, ...args); };
    d.line = (x, z, u, v, ...args) => {
      if (u - x === 22) stripes.push([z, args[3]]);
      return line(x, z, u, v, ...args);
    };
    runwayEntries(d, field);
    const rw = field.runways[0];
    for (const dir of [1, -1]) {
      const pad = padOf(field, dir);
      const painted = paths.find(p => p[0][0] === pad.link);
      const route = wayOn(field, pad.bays[0], dir).points;
      for (const [u, v] of route.slice(4, -1)) {
        assert.ok(painted.some(([x, z]) => Math.hypot(u - x, v - z) < .01));
      }
      for (let i = 2; i < painted.length; i++) {
        const [u, v] = painted[i], [x, z] = painted[i-1];
        assert.ok(Math.hypot(u - x, v - z) < 1.6);
      }
      assert.equal(painted.at(-1)[1], rw.v);
      assert.ok(Math.abs(painted.at(-1)[0] - pad.link) > 25);
    }
    assert.equal(stripes.length, field.links.length * 4);
    for (const [z, dash] of stripes) assert.equal(dash > 0, Math.abs(z - rw.v) < rw.width / 2 + 43.35);
  }
});

test('both workshop drives reach a service road at each airfield', () => {
  for (const F of Object.values(FIELDS)) {
    const paths = [];
    yardAccess({road: path => paths.push(path)}, F);
    for (const dir of [-1, 1]) {
      const {u,v} = yardOf(F, dir);
      const joins = paths.filter(path => [path[0],path.at(-1)].some(([x,z]) =>
        Math.abs(x-u) === 132 && z === v + 33 * F.side));
      assert.ok(joins.length, F.id + ' missing yard access at ' + u);
    }
    if (F.id === 'BASA') {
      for (const bay of [-800, -300, 400, 900]) {
        assert.ok(paths.some(path => path.some(([x,z],i) => i && z === 90 && path[i-1][1] === 90 &&
          path[i-1][0] <= bay && x >= bay)));
      }
    }
  }
});

test('the river profile and both bank edges use the same coordinate frame', () => {
  const front = BASA_BED.length / 2;
  assert.ok(Number.isInteger(front) && front > 2);
  for (let i = 1; i < 250; i++) {
    const t = i * riverSpan / 250, north = floodBank(t, -1), south = floodBank(t, 1);
    assert.ok(south > north);
    for (const [s, d] of [[north - 5, 5], [north + 7, -7], [south - 4, -4], [south + 8, 8]]) {
      const [x, z] = floodPoint(t, s);
      assert.ok(Math.abs(floodClearance(x, z) - d) < .0001);
      assert.equal(inside(BASA_BED, x, z), d < 0);
    }
  }
});

test('Basa open fighter stands have clear wingtips, tow gaps and equipment resting on the ramp', () => {
  const field = FIELDS.BASA, d = draft(), group = new THREE.Group();
  const planes = [], roofs = [];
  basaFighterLine(d, {plane:(_,x,z) => planes.push([x,z])}, (_,x) => roofs.push(x));
  const open = planes.filter(([x]) => !roofs.includes(x));
  assert.equal(open.length,3);
  assert.ok(open.some(([x],i) => i && x - open[i-1][0] > 100), 'a vacant stand between open aircraft');
  const kit = d.kit.geometry();
  serviceFleet(group,d,0);
  const van = group.getObjectByName('apron vans'), pose = new THREE.Matrix4();
  van.getMatrixAt(0,pose);
  const point = new THREE.Vector3();
  for (const [geo,transform] of [[kit,null],[van.geometry,pose]]) {
    const v = geo.attributes.position;
    const bounds = new THREE.Box3();
    for (let i=0;i<v.count;i++) {
      point.fromBufferAttribute(v,i);
      if (transform) point.applyMatrix4(transform);
      bounds.expandByPoint(point);
      if (point.y > .4) for (const [x] of open) assert.ok(Math.abs(point.x-x) > 6, 'outside the wings');
    }
    assert.ok(Math.abs(bounds.min.y - (field.surface-field.elevation)) < .025, 'touches the apron');
    assert.ok(bounds.min.z > field.back+50 && bounds.max.z < field.lane-50);
  }
  kit.dispose(); van.dispose(); van.material.dispose();
});

test('Basa maintenance lighting spills out of open bays and stops before adjacent hangars', () => {
  const back = FIELDS.BASA.apron.far;
  const lights = {lamps:[], spills:[], lamp(x, z, kind, size, y) {
    assert.equal(kind,'white');
    assert.ok(y > 5 && y < 5.65, 'strips clear the floor and sit under the crossbeams');
    this.lamps.push(x, y, z, 1, .96, .86, size);
  }};
  fighterBays(draft(), back, lights);
  assert.ok(lights.lamps.length > 0);
  const grid = streetGrid(lights), texture = lightMap(lights,grid);
  const brightness = (x,z) => {
    const col = Math.floor((x-grid.x0)/grid.step), row = Math.floor((z-grid.z0)/grid.step);
    return texture.image.data[2*(row*grid.width + col)];
  };
  for (const x of [176,301]) {
    assert.ok(brightness(x,back-13) > brightness(x,back-5));
    assert.ok(brightness(x,back-5) > 50);
  }
  for (const x of [136,263,339]) assert.equal(brightness(x,back-13),0);
  texture.dispose();
});

test('Basa has a connected bridge west of the southwest threshold and no open road across the river or field', () => {
  const F = FIELDS.BASA, site = p => toSite(F, p);
  const {d} = ricePlain(() => {}, site, (x,z) => inside(basaFence, ...toField(F, [x,z])), F.elevation);
  const roads = housing(d).roads;
  const bridge = roads.find(r => r.bridge);
  const [endX, endZ] = site([F.runways[0].b, 0]);
  for (const head of [bridge.line[0], bridge.line.at(-1)]) {
    assert.ok(head[0] < endX && Math.abs(endZ - head[1]) < 400);
    assert.ok(roads.some(r => !r.bridge && [r.line[0], r.line.at(-1)].some(([x,z]) =>
      Math.hypot(x - head[0], z - head[1]) < .001)));
  }
  for (const {line, seed, bridge} of roads) {
    if (bridge) continue;
    for (let i = 1; i < line.length; i++) {
      const [a,b] = line[i-1], [c,e] = line[i];
      for (let j = 0; j <= 8; j++) {
        const x = a + (c-a)*j/8, z = b + (e-b)*j/8;
        assert.ok(floodClearance(x,z) > 0, 'ford on road ' + seed);
        assert.ok(!inside(basaFence,...toField(F,[x,z])), 'street inside fence ' + seed);
      }
    }
  }
});

test('both fence rails and uprights leave gate lanes open on diagonal edges', () => {
  const rails = [], posts = [];
  perimeter({
    road() {},
    run(x,z,u,v) { rails.push([x,z,u,v]); },
    box(x,z) { posts.push([x,z]); },
  }, [[0,0], [100,100], [100,0]], [[30,30,9], [70,70,7]]);
  assert.equal(rails.length, 10);
  for (const [mid, radius] of [[30,9], [70,7]]) {
    for (const [x,z] of posts) assert.ok(Math.hypot(x-mid,z-mid) >= radius - .001);
    for (const [x,z,u,v] of rails) if (x === z && u === v)
      assert.ok(u <= mid-radius/Math.SQRT2+.001 || x >= mid+radius/Math.SQRT2-.001);
  }
});

test('indexed shorelines preserve edge, vertex and concave-cove crossings', () => {
  const ring = [[-43, -32], [0, -32], [4, -7], [20, -32], [55, -32], [60, 12],
    [55, 18], [34, 0], [33, 12], [21, 26], [15, 13], [5, 13], [-21, 31], [-43, 12]];
  function crossing(points, x, z) {
    let count = 0;
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i], [u, v] = points[(i + points.length - 1) % points.length];
      if ((b > z) !== (v > z) && x < a + (u - a) * (z - b) / (v - b)) count++;
    }
    return count % 2 === 1;
  }
  for (const points of [ring, [...ring].reverse(), [...ring, ring[0]]]) {
    const width = 5.7, distance = beachDistance(points, width);
    for (let z = -38; z < 38; z += .5) for (let x = -50; x < 68; x++) {
      assert.equal(inside(points, x, z), crossing(points, x, z));
      let expected = width;
      for (let i = 0; i < points.length; i++) {
        const [ax, az] = points[i], [bx, bz] = points[(i + 1) % points.length];
        const u = bx - ax, v = bz - az;
        const t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)));
        expected = Math.min(expected, Math.hypot(x - ax - u * t, z - az - v * t));
      }
      assert.equal(distance(x, z), expected);
    }
  }
});

test('rotated blocks leave street junctions and existing houses clear', () => {
  const bounds = parcels(), local = {where: (x, z) => [x, z]};
  assert.equal(bounds.street([-50, -30], [210, 100], 6), true);
  assert.equal(bounds.street([80, 0], [80, 90], 5), true);
  assert.equal(bounds.frontage([80, 35]), true);
  assert.equal(bounds.frontage([116, 90]), false);
  assert.equal(bounds.house(local, 89, 49, 16, 14, Math.PI / 3), false, 'a rotated corner reaches the junction');
  assert.equal(bounds.house(local, 100, 86, 16, 13, Math.PI / 3), true);
  assert.equal(bounds.house(local, 107, 90, 10, 8, .07), false);
  assert.equal(bounds.street([80, 86], [121, 88], 5), false);
  assert.equal(bounds.parking([102, 88, .42, 0, .86]), false);
  assert.equal(bounds.parking([133, 89, -.73, 0, .65]), true);
  assert.equal(bounds.pole([103, 86]), false);
  assert.equal(bounds.pole([80, 59]), false);
  assert.equal(bounds.pole([84, 73]), true);
});

test('the side walks join adjacent office rows in their rotated site frame', () => {
  const d = draft();
  const between = [];
  let clear;
  d.in(795, -352, .59, () => {
    for (const z of [68,157,34,0]) office(d,0,z,84,14,2);
    for (const x of [-43.97,43.97]) for (const z of [17,51]) between.push(d.where(x,z));
    clear = d.where(43.97,118);
  });
  const before = d.claims.length;
  assert.ok(between.every(p=>!d.taken(...p)));
  connectOffices(d);
  assert.equal(d.claims.length-before,4);
  assert.ok(between.every(p=>d.taken(...p)));
  assert.ok(!d.taken(...clear));
});

test('small fittings can opt out of a wide plan and return with exactly the same transforms', () => {
  const root = new THREE.Group();
  const camera = new THREE.OrthographicCamera(-200,200,140,-140,.2,8000);
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),2);
  const other = new THREE.InstancedMesh(mesh.geometry,mesh.material,2);
  for (const m of [mesh,other]) for (let i=0;i<2;i++)
    m.setMatrixAt(i,new THREE.Matrix4().makeTranslation(i * 12,0,-64));
  mesh.userData.planHeight=145;
  addBlocks(root,mesh);
  addBlocks(root,other);
  root.updateMatrixWorld(true);
  const lod = mesh.parent, version=mesh.instanceMatrix.version;
  const original = mesh.instanceMatrix.array.slice();
  assert.ok(lod.isLOD);
  assert.equal(other.parent,root);
  for (let i=0;i<2;i++) lod.update(camera);
  assert.equal(mesh.count,0);
  assert.equal(mesh.instanceMatrix.version,version);
  assert.equal(other.count,2);
  camera.zoom=2;
  camera.updateProjectionMatrix();
  lod.update(camera);
  assert.equal(mesh.count,2);
  assert.deepEqual(mesh.instanceMatrix.array,original);
  camera.zoom=.5;
  camera.updateProjectionMatrix();
  lod.update(camera);
  assert.equal(mesh.count,0);
  lod.update(new THREE.PerspectiveCamera(63,1,.2,8000));
  assert.equal(mesh.count,2);
  assert.deepEqual(mesh.instanceMatrix.array,original);
  mesh.dispose();
  other.dispose();
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('neighbourhood culling keeps material attributes and positions matched across camera changes', () => {
  const root = new THREE.Group(), camera = new THREE.PerspectiveCamera(47, 1.4, .2, 9000);
  const shape = new THREE.BoxGeometry(), mesh = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial(), 192);
  const values = new THREE.InstancedBufferAttribute(new Int8Array(192), 1, true);
  shape.setAttribute('wfSide', values);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 192; i++) {
    const s = i % 2 ? 1 : -1;
    mesh.setMatrixAt(i, m.makeTranslation(s * 1740, 0, 2 * (i >> 1)));
    mesh.setColorAt(i, c.setRGB(.5 * (1 + s), 0, 0));
    values.setX(i, s);
  }
  addBlocks(root, mesh);
  root.position.y = 412;
  root.updateMatrixWorld(true);
  const lod = mesh.parent;
  for (const side of [0, 1, -1, 1, 0, -1]) {
    camera.position.set(side * 1740, 420, 250);
    camera.updateMatrixWorld(true);
    lod.update(camera);
    assert.equal(mesh.count, side === 0 ? 0 : 96);
    assert.equal(mesh.visible, !!side);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      mesh.getColorAt(i, c);
      assert.equal(m.elements[12], side * 1740);
      assert.equal(c.r * 2 - 1, side);
      assert.equal(values.getX(i), side);
    }
  }
  camera.position.set(0, 420, 5800);
  camera.updateMatrixWorld(true);
  lod.update(camera);
  assert.equal(mesh.count, 192);
  assert.equal(new Set(Array.from(values.array)).size, 2);
  mesh.dispose(); mesh.material.dispose(); shape.dispose();
});

test('an oblique runway shares one sequenced point draw with the surrounding street lamps', () => {
  const lamps = [], lights = {lamps, lamp(x, z, kind, size, y) {
    lamps.push(x, y, z, 1, 1, 1, size);
  }};
  lights.lamp(5, 9, 'amber', 1, 7.2);
  runwayLights(lights, [27, 21], [27, 21], 20);
  assert.equal(lamps.length, 7);
  runwayLights(lights, [27, 21], [627, 821], 32, {y: 4.3, reach: [360, 0], phase: .83});
  const geometry = new THREE.BufferGeometry(), count = lamps.length / 7;
  geometry.setAttribute('size', new THREE.BufferAttribute(new Float32Array(count).fill(1), 1));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial());
  let calls = 0;
  points.onBeforeRender = () => calls++;
  const tick = sequenceLights(points, lights);
  assert.equal(sequenceLights(points, lights), tick);
  const {wfPulse, radius} = geometry.attributes;
  assert.equal(wfPulse.count, count);
  assert.equal(radius.count, count);
  assert.equal(wfPulse.getY(0), 0);
  let steps = 0, markers = 0;
  for (let i = 1; i < count; i++) {
    const x = lamps[7 * i] - 27, z = lamps[7 * i + 2] - 21;
    assert.equal(lamps[7 * i + 1], 4.3);
    const phase = wfPulse.getX(i);
    assert.ok(phase >= 0 && phase < 1);
    const u = .6 * x + .8 * z, v = -.8 * x + .6 * z;
    if (wfPulse.getY(i) === 1) {
      assert.ok(Math.abs(u - (-360 + 60 * steps)) < 1e-5 && Math.abs(v) < 1e-5);
      assert.ok(Math.abs(phase - (.83 + .595 * steps / 6) % 1) < 1e-6);
      steps++;
    } else if (wfPulse.getY(i) === 2) {
      assert.ok(Math.abs(u - (markers < 2 ? -5 : 1005)) < 1e-6);
      assert.ok(Math.abs(Math.abs(v) - 22) < 1e-6);
      markers++;
    } else assert.equal(wfPulse.getY(i), 3);
  }
  assert.equal(steps, 6);
  assert.equal(markers, 4);
  points.onBeforeRender({getCurrentViewport: v => v.set(8, 8, 720, 338)}, null, null, geometry, points.material);
  assert.equal(points.material.uniforms.wfPixels.value, 338);
  assert.equal(calls, 1);
  assert.equal(points.material.uniforms.wfLampTime, lightTime);
  for (const t of [1.25, -2.5, 0, 3600.5, 250002.125, 1.25]) {
    tick(t);
    assert.equal(points.material.uniforms.wfLampTime.value, t - 3600 * Math.floor(t / 3600));
  }
  assert.equal(wfPulse.version, 0, 'the sequence uses the watch clock and a static vertex buffer');
  points.material.dispose();
  geometry.dispose();
});

test('a scenic airport can share a local lighting map across material instances without changing the shared paint', () => {
  const group = new THREE.Group(), geometry = new THREE.BoxGeometry(), paint = new THREE.MeshStandardMaterial();
  paint.defines.WF_OWN_GLAZING = 1;
  for (const enabled of [true, true, false]) {
    const mesh = new THREE.Mesh(geometry, paint);
    mesh.userData.apronLighting = enabled;
    group.add(mesh);
  }
  const lights = {lamps: [10,.4,10,1,1,1,1], night: {value: 0}};
  const world = new THREE.Group();
  world.position.set(1291, -342, -721);
  world.rotation.y = .754;
  world.add(group);
  group.position.set(4000, 110, 754);
  const map = installSpill(group, lights, {elevation: 3, relative: true});
  const [a, b, c] = group.children;
  assert.equal(a.material, b.material);
  assert.notEqual(a.material, paint);
  assert.equal(a.material.defines.WF_OWN_GLAZING, 1);
  assert.notEqual(a.material.defines, paint.defines);
  assert.equal(c.material, paint);
  map.prepare(true);
  const shader = {...THREE.ShaderLib.standard, uniforms: {}};
  a.material.onBeforeCompile(shader);
  assert.ok(shader.uniforms.wfSensor && shader.uniforms.wfApronMap.value);
  assert.equal(shader.uniforms.wfDusk, lights.night);
  const at = new THREE.Vector3(10, 3.4, 10).applyMatrix4(shader.uniforms.wfLocal.value);
  assert.ok(at.distanceTo(new THREE.Vector3(10, .4, 10)) < 1e-8);
  assert.match(shader.fragmentShader, /uniform float wfSensor/);
  assert.ok(shader.fragmentShader.includes('wfLitAt.xz * wfLampUV.xy'));
  let releases = 0;
  a.material.addEventListener('dispose', () => releases++);
  map.dispose();
  assert.equal(releases, 1);
  assert.equal(shader.uniforms.wfApronMap.value, null);
  geometry.dispose();
  paint.dispose();
});

function checkFootTraffic(scene, F) {
  const view = {x:0,z:0,radius:25000,pixel:.19};
  scene.animate(42.75,view);
  const layer = scene.group.getObjectByName('foot traffic');
  assert.ok(layer?.visible);
  const walkers = layer.children.filter(o=>o.name==='pedestrians');
  assert.ok(walkers.length>2 && walkers.length<=6);
  const total = () => walkers.reduce((sum,o)=>sum+o.count,0);
  assert.ok(total()>90);
  let distance=0, x=0, z=0, nearDoor=0, nearStreet=0;
  for (const mesh of walkers) {
    assert.ok(mesh.geometry.attributes.wfStride.array.every(Number.isFinite));
    for (let i=0;i<mesh.count;i++) {
      const at = 16*i+12, m = mesh.instanceMatrix.array;
      const radius = Math.hypot(m[at],m[at+2]);
      assert.ok(Number.isFinite(m[at+1]) && radius<=scene.activityExtent);
      if (F.civil) {
        // The station has two separated walking lanes beneath the canopy,
        // both level with the raised pavers in front of the sliding doors.
        const [u,v] = toField(F,[m[at],m[at+2]]);
        const curb = F.civil.apron.far - v;
        if (Math.abs(u+440) < 126 && curb>100.5 && curb<108.5) {
          assert.ok(Math.abs(m[at+1] - F.elevation - .051) < .005);
          if (curb < 103) nearDoor++;
          if (curb > 105) nearStreet++;
        }
      }
      if (radius>distance) {
        x=m[at];
        z=m[at+2];
        distance=radius;
      }
    }
  }
  if (F.civil) assert.ok(nearDoor>=4 && nearStreet>=4);
  // An outermost pavement can lie beyond the field's own plan view.
  const outward = {...view,x,z,radius:30,cone:{x,z,dx:x/distance,dz:z/distance,pad:1,slope:.9}};
  const local = localObservation(outward,0,0,scene.activityExtent);
  scene.animate(42.75,local);
  assert.ok(total()>=1 && total()<8);
  const snapshot = () => walkers.map(o=>[o.instanceMatrix.array.slice(0,16*o.count),
    o.geometry.attributes.wfStride.array.slice(0,2*o.count)]);
  const first = snapshot();
  scene.animate(50,local);
  assert.notDeepEqual(snapshot(),first);
  scene.animate(180,{...view,pixel:1});
  assert.equal(layer.visible,false);
  const versions = walkers.map(o=>o.instanceMatrix.version);
  scene.animate(3904,null);
  assert.deepEqual(walkers.map(o=>o.instanceMatrix.version),versions);
  scene.animate(42.75,local);
  assert.deepEqual(snapshot(),first);
}

// Exercise the field's own animate hook. The street layer can be shared
// between a close gaze and a wide photograph without saving any actor.
function checkCommuters(scene, F) {
  const district = {x:0,z:0,radius:24000,pixel:.88};
  const at = {ANDERSEN:[-1300,1090],BASA:[-720,-520],BAUTISTA:[-360,500]}[F.id];
  const [x,z] = toSite(F,at);
  const block = {x,z,radius:320,pixel:.23};
  scene.animate(111,district);
  const traffic = scene.group.getObjectByName('passing traffic');
  assert.ok(traffic?.visible);
  const batches = () => traffic.children.filter(o => o.isInstancedMesh && o.name.startsWith('passing '));
  const count = () => batches().reduce((n,o) => n + o.count, 0);
  const fleet = count();
  assert.ok(fleet>100);
  const snapshot = () => batches().map(o => [o.name,o.instanceMatrix.array.slice(0,16*o.count)]);
  scene.animate(871.5,block);
  assert.ok(count()>0 && count()<fleet/2);
  const first = snapshot();
  for (const cars of batches()) for (let i=0;i<cars.count;i++) {
    const m = cars.instanceMatrix.array, j = 16*i;
    assert.ok(Math.hypot(m[j+12]-x,m[j+14]-z)<block.radius+4.01);
    assert.ok(Number.isFinite(m[j+13]));
  }
  scene.animate(873,block);
  assert.notDeepEqual(snapshot(),first);
  scene.animate(22);
  const uploads = batches().map(o => o.instanceMatrix.version);
  scene.animate(27193,null);
  assert.equal(traffic.visible,false);
  assert.deepEqual(batches().map(o => o.instanceMatrix.version), uploads);
  scene.animate(871.5,block);
  assert.deepEqual(snapshot(),first);
  scene.animate(871.5,{...block,pixel:4});
  assert.equal(traffic.visible,false);
}

function checkSurface(geometry, terrain=false) {
  const {position, normal}=geometry.attributes, index=geometry.index;
  const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
  for(let i=0;i<normal.count;i++) {
    a.fromBufferAttribute(normal,i);
    assert.ok(a.lengthSq()>.98 && Number.isFinite(a.lengthSq()));
  }
  for(let i=0;i<(index?.count??position.count);i+=3) {
    a.fromBufferAttribute(position,index?index.getX(i):i);
    b.fromBufferAttribute(position,index?index.getX(i+1):i+1);
    c.fromBufferAttribute(position,index?index.getX(i+2):i+2);
    b.sub(a).cross(c.sub(a));
    assert.ok(b.lengthSq()>0, 'no collapsed faces at the precision used by the renderer');
    if(terrain) assert.ok(b.y>=0,'hill slope faces upwards');
  }
}

function checkBuildingLens(lod) {
  const lens=new THREE.PerspectiveCamera(61,1.7,.1,40000);
  const plan=new THREE.OrthographicCamera(-350,350,200,-200,.1,40000);
  const centre=new THREE.Vector3().setFromMatrixPosition(lod.matrixWorld);
  const range=lod.levels[1].distance;
  function take(camera, distance, expected) {
    camera.position.copy(centre);
    camera.position.z+=distance;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    lod.update(camera);
    assert.equal(lod.levels[0].object.visible, expected);
    assert.equal(lod.getCurrentLevel(), Number(!expected));
  }
  take(lens,range*.946,true);
  take(lens,range*3.2,false);
  take(lens,range*.946,true);
  lens.fov=4.2;
  take(lens,range*3.2,true);
  take(plan,17500,true);
  plan.zoom=.025;
  take(plan,17500,false);
  plan.zoom=1;
  take(plan,17500,true);
}

for (const F of Object.values(FIELDS)) test(F.id + ' keeps wheel-height detail at both holding bays and releases the canopy', () => {
  const scene = buildBaseScene({base: F.id, lat: 12, lon: 120, extent_m: F.id === 'ANDERSEN' ? 16000 : 7000},
    {epoch: '2026-12-21T00:00:00Z'});
  const g = scene.group, camera = new THREE.PerspectiveCamera(26);
  g.updateMatrixWorld(true);
  const sleeves = g.getObjectByName('windsocks');
  checkSurface(sleeves.geometry);
  for (const name of ['apron vans','utility trucks']) checkSurface(g.getObjectByName(name).geometry);
  scene.animate(91.5, {x:0, z:0, radius:1800, pixel:.33},
    {wind:{x:1,z:0,speed:9}, rain:.2, wetness:.63, daylight:.8});
  assert.equal(sleeves.count,2);
  const detail = g.children.filter(o => o.name === 'holding bay detail');
  assert.equal(detail.length, 2);
  const night = g.getObjectByName('airfield lights').material.uniforms.uNight;
  let spill;
  for (const dir of [1, -1]) {
    const bay = padOf(F, dir), [x, z] = toSite(F, [bay.link, bay.lane]);
    const found = detail.find(o => Math.hypot(x - o.position.x, z - o.position.z) < .001);
    assert.ok(found?.isLOD);
    checkBuildingLens(found);
    const pad = g.userData.ground.lands.find(l => l.mesh.userData.holdingPad === dir);
    const shader = {...THREE.ShaderLib.standard, uniforms: {}};
    pad.mesh.material.onBeforeCompile(shader);
    assert.ok(shader.uniforms.wfSensor && shader.fragmentShader.includes('wfSpacing.z'));
    assert.match(shader.fragmentShader, /roughnessFactor = clamp\([^;]+wear/);
    assert.ok(!shader.fragmentShader.includes('/*wf-site-finish*/'));
    assert.ok(shader.fragmentShader.indexOf('float wear =') < shader.fragmentShader.indexOf('roughnessFactor ='));
    assert.deepEqual(shader.uniforms.wfAirRain.value.toArray(), [.63,.2,91.5,.8]);
    assert.equal(shader.uniforms.wfSpacing.value.z, F.pad.pitch);
    const origin = shader.uniforms.wfBay.value;
    const [u, v] = toSite(F, [bay.bays[0].u, bay.bayV]);
    assert.ok(Math.hypot(origin.x - u, origin.y - v) < .001);
    camera.position.set(u, F.surface + 1.15, v);
    camera.updateMatrixWorld(true);
    found.update(camera);
    assert.equal(found.levels[0].object.visible, true);
    assert.ok(found.getObjectByName('grass verge').geometry.attributes.position.count > 1000);
    const yard = found.levels[0].object.getObjectByName('yard detail');
    assert.ok(yard?.isMesh && yard.castShadow && yard.receiveShadow);
    const {wfPart, position} = yard.geometry.attributes;
    assert.equal(wfPart.count, position.count);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(wfPart.array.includes(1), 'there should be glazing at every forecourt');
    assert.ok(wfPart.array.includes(0), 'the painted members retain their own tones');
    const facade = {...THREE.ShaderLib.standard, uniforms: {}};
    yard.material.onBeforeCompile(facade);
    assert.ok(facade.uniforms.wfSensor && facade.uniforms.wfMill);
    assert.equal(facade.uniforms.wfApronMap, shader.uniforms.wfApronMap);
    assert.equal(facade.uniforms.wfDusk, night);
    assert.equal(shader.uniforms.wfDusk, night);
    assert.ok(facade.uniforms.wfLocal.value.elements.every(Number.isFinite));
    assert.ok(wfPart.array.includes(5), 'lit signs and task lights should have a separate finish');
    spill = shader.uniforms.wfApronMap;
    assert.match(facade.fragmentShader, /wfSensor < \.5 && wfFace.z/);
    camera.position.y += 5000;
    camera.updateMatrixWorld(true);
    found.update(camera);
    assert.equal(found.levels[0].object.visible, false);
  }
  scene.animate(4 * 3600);
  assert.equal(night.value, 0);
  assert.equal(spill.value, null, 'building a day scene does not allocate its light map');
  scene.animate(16 * 3600);
  const map = spill.value;
  assert.equal(night.value, 1);
  assert.ok(map.isDataTexture && map.generateMipmaps);
  assert.ok(map.image.width * map.image.height <= 1024 ** 2);
  assert.ok(map.image.data.some(t => t > 100));
  const roads = g.getObjectByName('residential streets'), surface = {...THREE.ShaderLib.standard, uniforms: {}};
  roads.material.onBeforeCompile(surface);
  assert.equal(surface.uniforms.wfApronMap, spill);
  assert.equal(surface.uniforms.wfDusk, night);
  assert.ok(surface.uniforms.wfAirRain && surface.uniforms.wfLaneNoise);
  assert.match(surface.fragmentShader, /wfSensor < \.5 && wfAirRain/);
  assert.match(surface.fragmentShader, /wfCourse.y >= -\.5/);
  assert.doesNotMatch(surface.fragmentShader,/WF_PAVED|WF_ROUGH/);
  const treatment = new Set(), lanes = new Set();
  const drives = new Map(), ends = new Map();
  for (const street of g.getObjectsByProperty('name', 'residential streets')) {
    const {position: kerb, wfStyle, wfRoad} = street.geometry.attributes;
    assert.ok(kerb.array.every(Number.isFinite));
    const paths = [];
    drives.set(Math.fround(street.position.y), paths);
    for (let i = 0; i < kerb.count; i += 4) {
      treatment.add(wfStyle.getY(i));
      for (let j = i; j < i + 4; j++) {
        const local = g.userData.ground.heightAt(kerb.getX(j), kerb.getZ(j));
        const ground = local || (F.id === 'BASA' ? plainFloor : 0);
        const rise = street.position.y + kerb.getY(j) - ground;
        assert.ok(rise >= 0 && rise < .16, 'approach and plot corners follow the level of the land');
      }
      if (wfStyle.getY(i) === -1) {
        paths.push([.5 * (kerb.getX(i) + kerb.getX(i + 1)), .5 * (kerb.getZ(i) + kerb.getZ(i + 1))]);
      }
      const run = Math.hypot(kerb.getX(i + 2) - kerb.getX(i), kerb.getZ(i + 2) - kerb.getZ(i));
      if (wfStyle.getY(i) >= 5) {
        for (const j of [i, i+2]) {
          const x = (kerb.getX(j)+kerb.getX(j+1))/2, z = (kerb.getZ(j)+kerb.getZ(j+1))/2;
          const key = toField(F, [x,z]).map(Math.round).join(',');
          ends.set(key, (ends.get(key) ?? 0) + 1);
        }
        const flags = wfStyle.getY(i) - 5;
        lanes.add(flags & 1);
        assert.ok(run <= 175.01);
        assert.ok(Math.abs(kerb.getY(i) - .05) <= .0021, 'the service route stays at wheel height');
        assert.ok(wfRoad.getZ(i) >= 2.5);
        assert.equal(wfRoad.getX(i) > 0, !!(flags & 2));
        assert.equal(wfRoad.getX(i + 2) < wfRoad.getW(i), !!(flags & 4));
      }
      // A service section and its grass verge measure distance from the
      // real junction, including any preceding cuts on a long street.
      if (wfStyle.getY(i) >= 5 || wfStyle.getY(i) === -9) {
        const start = wfRoad.getX(i), end = wfRoad.getX(i + 2);
        assert.ok(start >= 0 && end <= wfRoad.getW(i));
        assert.ok(Math.abs(run - (end - start)) < .002);
      } else assert.ok(Math.abs(run - wfRoad.getW(i)) < .002);
      assert.ok(wfRoad.getZ(i) > 0 && run > .5);
      assert.ok(kerb.getY(i) > 0 && kerb.getY(i) < F.surface - F.elevation);
    }
  }
  if (F.id === 'ANDERSEN') assert.ok(drives.get(3).length > 1000 && drives.get(F.elevation).length > 1000);
  for (const style of [-2, -1, 0, 1]) assert.ok(treatment.has(style));
  // Only the transitions onto gravel, a gate pad or a different
  // pavement mesh can end without a second service segment.
  const transfers = {
    ANDERSEN: ['2100,1090'],
    BASA: ['-1000,-930','-700,-930','-400,-930','-100,-930','200,-930','500,-930','800,-930','1100,-930','1530,-930','1600,-700'],
    BAUTISTA: ['420,800','-740,600','-780,-544','-80,-470'],
  };
  const loose = [...ends.keys()].filter(key => ends.get(key) === 1);
  assert.deepEqual(loose.sort(), transfers[F.id].sort());
  assert.ok(lanes.has(0) && lanes.has(1));
  assert.match(surface.fragmentShader,/float gully =/);
  const grid = surface.uniforms.wfLampUV.value, posts = g.getObjectByName('residential lamps');
  const lamps = g.getObjectByName('airfield lights');
  const {position: bulbs, radius, wfPulse} = lamps.geometry.attributes;
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < bulbs.count; i++) {
    const kind = wfPulse.getY(i);
    counts[kind]++;
    if (!kind || bulbs.getY(i) > 1) continue;
    const [x, z] = toSite(F, [bulbs.getX(i), bulbs.getZ(i)]);
    const rise = bulbs.getY(i) + lamps.parent.position.y - g.userData.ground.heightAt(x, z);
    if (radius.getX(i)) {
      assert.equal(kind,3);
      assert.equal(radius.getX(i),Math.fround(.103));
      assert.ok(Math.abs(rise-.677)<.002,'raised edge emitter is inside the lens');
      continue;
    }
    assert.ok(Math.min(Math.abs(rise - .046), Math.abs(rise - .772)) < .002, 'fixture sits on pavement or a pedestal');
  }
  assert.equal(counts[1], 18 * F.runways.length);
  assert.equal(counts[2], 4 * F.runways.length);
  assert.ok(counts[3] > 150);
  for (const t of [17.25, 3600, 236712.5, 17.25]) {
    scene.animate(t);
    assert.equal(lamps.material.uniforms.wfLampTime.value, t % 3600);
  }
  scene.animate(16 * 3600);
  assert.ok(posts.isInstancedMesh && posts.count > 300);
  const diffuser = {...THREE.ShaderLib.standard, uniforms: {}};
  posts.material.onBeforeCompile(diffuser);
  assert.equal(diffuser.uniforms.wfDusk,lamps.material.uniforms.uNight);
  assert.match(diffuser.fragmentShader,/if \(wfSensor < \.5\).*wfStreetLens/);
  assert.ok(posts.geometry.attributes.wfBulb.array.includes(1));
  const temperature = posts.geometry.attributes.wfWarmth;
  assert.equal(temperature.count,posts.count);
  const postMatrix = new THREE.Matrix4(), fixture = new THREE.Vector3();
  let street = 0;
  for (let i = 0; i < bulbs.count; i++) {
    const u = bulbs.getX(i) * grid.x + grid.z, v = bulbs.getZ(i) * grid.y + grid.w;
    assert.ok(Math.max(Math.abs(u - .5), Math.abs(v - .5)) < .478, 'lamp outside the night map');
    if (!radius.getX(i) || wfPulse.getY(i)) continue;
    assert.equal(radius.getX(i),Math.fround(.38));
    const tint=lamps.geometry.attributes.color;
    assert.equal(temperature.getX(street),Number(tint.getX(i)>tint.getZ(i)));
    posts.getMatrixAt(street++, postMatrix);
    fixture.set(1.58, 7.33, 0).applyMatrix4(postMatrix);
    assert.ok(Math.hypot(fixture.x - bulbs.getX(i), fixture.z - bulbs.getZ(i)) < .002);
    assert.ok(fixture.y > bulbs.getY(i) && fixture.y - bulbs.getY(i) < .08);
  }
  assert.equal(street, posts.count);
  scene.animate(17 * 3600);
  assert.equal(map, spill.value, 'the map is reused as the clock advances');
  let mapReleased = 0;
  map.addEventListener('dispose', () => mapReleased++);
  const hills = g.getObjectByName('airfield skyline');
  if (F.id === 'ANDERSEN') {
    const ground = g.userData.ground, main = mainlandOf(ground);
    assert.deepEqual(main.cut, [true, false, false, true]);
    const [west, , , south] = main.box;
    const point = {id: 'island overlap', lat: 13.55, lon: 144.9};
    const frame = frameFor({pirs: [point]}, point), aim = {x: 0, z: 0};
    const scenes = [{key: F.id, x: 0, z: 0, ground}];
    const world = createWorldGround(), args = {frame, aim, scenes};
    world.land.visible = world.sea.visible = false;
    world.chart(args);
    assert.ok(!world.land.visible && !world.sea.visible);
    const regional = world.field();
    assert.ok(regional.at(4590, -720).shore > 0 && regional.at(-6400, -8540).shore > 0,
      'no extra dry land north or east of the local coast at wide zoom');
    const version = world.coast.wfField.value.version;
    world.update({...args, footprint: {...aim, size: 5000}, t: 0});
    assert.equal(world.field(), regional);
    assert.equal(world.coast.wfField.value.version, version, 'the close mesh reuses the wide chart');
    world.dispose();
    // Both charts must stay inland across both seams. Extrapolating the
    // former straight cut produced a false strip of beach across the island.
    for (const d of [-300, -15, 15, 300]) {
      for (const [x, z] of [[west + d, 9050], [-13900, south + d]]) {
        assert.ok(ground.chart.at(x, z).shore < -1000 && regional.at(x, z).shore < -1000);
        if (x > west && z < south) assert.equal(ground.heightAt(x, z), 3);
      }
    }
    const rim = g.userData.ground.lands.find(l => l.surface);
    checkSurface(rim.mesh.geometry,true);
    assert.ok(rim?.surface);
    // The five-metre perimeter road has a two-metre reserve on each side.
    // Check both verges right through the bends where the bluff falls away.
    const patrol = scene.claims.filter(([, , half, width]) => half > 400 && width === 4.5);
    assert.equal(patrol.length, 6);
    for (const [x, z, half, , yaw] of patrol) {
      const c = Math.cos(yaw), s = Math.sin(yaw), steps = Math.ceil(2 * half / 9);
      for (let i = 0; i <= steps; i++) {
        const along = (half - 2) * (2 * i / steps - 1);
        const u = x + c * along, v = z - s * along;
        assert.ok(Math.abs(rim.surface.heightAt(u, v) - F.elevation) < .01, 'bluff supports the fence line');
        for (const side of [-2.5, 2.5]) {
          const y = ground.heightAt(u + s * side, v + c * side);
          assert.ok(Math.abs(y - F.elevation) < .01, 'patrol road and fence stay on the plateau');
        }
      }
    }
    const {grade, position, normal} = rim.mesh.geometry.attributes;
    assert.equal(grade.count, position.count);
    let ledges = 0;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      assert.ok(y >= 3 && y <= F.elevation && normal.getY(i) >= 0);
      if (y > 4 && y < F.elevation - 1) {
        ledges++;
        if (i % 21 === 0) {
          const h = rim.heightAt(position.getX(i), position.getZ(i));
          assert.ok(Math.abs(y - h) < .02, 'tree roots should follow the graded surface');
        }
      }
    }
    assert.ok(ledges > 1000);
    for (const [x, z] of rim.surface.outline) assert.ok(ground.chart.at(x, z).shore < 0);
    assert.ok(rim.surface.stations.some(q => q.span > 1200 && q.nz > .7));
    for (const edge of rim.surface.rails) {
      assert.ok(edge.length > 10);
      for (const [x, z, y] of edge) assert.ok(Math.abs(rim.heightAt(x, z) - y) < .01);
    }
    const woods = g.getObjectByName('woodland');
    assert.ok(woods.isInstancedMesh && woods.count > 100);
    assert.equal(woods.material, g.getObjectByName('outer foliage').material);
  }
  if (F.id === 'BAUTISTA') {
    const hall = g.getObjectByName('passenger hall');
    checkBuildingLens(hall);
    const trim = hall.getObjectByName('terminal detail');
    assert.ok(hall.isLOD && hall.levels.length === 2 && hall.levels[1].distance > 1100);
    const [x,z] = toSite(F,[-440,F.civil.apron.far]);
    assert.ok(hall.position.distanceTo(new THREE.Vector3(x,F.elevation,z)) < 1e-6);
    const {position: vertices, wfPart} = trim.geometry.attributes;
    assert.ok(vertices.array.every(Number.isFinite));
    assert.equal(vertices.count,wfPart.count);
    assert.ok(wfPart.array.includes(1) && wfPart.array.includes(5), 'glazing and illuminated signs');
    const finish = {...THREE.ShaderLib.standard, uniforms: {}};
    trim.material.onBeforeCompile(finish);
    assert.ok(finish.uniforms.wfSensor && finish.uniforms.wfDusk && finish.uniforms.wfApronMap);
    const ground = g.userData.ground, main = mainlandOf(ground);
    assert.deepEqual(main.cut, [true, true, false, true]);
    const chart = (x, z) => ground.chart.at(x, z);
    for (const p of [[-10600,-2200],[-7000,-7335],[-2150,6900]])
      assert.ok(chart(...p).shore < -200, 'dry ground continues across the regional handoff');
    assert.ok(chart(-3900, -3320).shore > 40 && chart(-4500, -3610).shore < -180);
    const head = chart(-5490, -1010), shelf = chart(2260, 720);
    assert.ok(head.shore > 300 && head.turbid > 0 && !head.reef);
    assert.ok(shelf.shore > 200 && shelf.reef > .5 && !shelf.turbid);
    const shore = ground.lands.find(l => l.mainland);
    const shader = {...THREE.ShaderLib.standard, uniforms: {}};
    shore.mesh.material.onBeforeCompile(shader);
    assert.ok(shader.vertexShader.includes('wfFloodplain = position.xz'));
    assert.ok(shader.fragmentShader.includes('col = mix(col,grass,mown)'));
    // In the exposed strips between pavements the peninsula itself
    // carries the turf. A second skin can intersect the coast on final.
    for (const point of [[-490,175],[355,180],[635,95],[1500,70]])
      assert.equal(ground.heightAt(...toSite(F, point)), F.elevation);
    assert.equal(ground.chart.chart.userData.wf.estuary, true);
    assert.ok(chart(-6200, -3990).turbid > .27);
    const hills = g.getObjectByName('western watershed');
    assert.equal(hills.material, shore.mesh.material);
    checkSurface(hills.geometry,true);
    const {position} = hills.geometry.attributes, triangles = hills.geometry.index;
    let high = 0;
    for (let i = 0; i < triangles.count; i += 81) {
      const centre = attr => (attr(triangles.getX(i)) + attr(triangles.getX(i+1)) + attr(triangles.getX(i+2))) / 3;
      const x = centre(j => position.getX(j)), y = centre(j => position.getY(j)), z = centre(j => position.getZ(j));
      assert.ok(inside(shore.points, x, z) && chart(x, z).shore < 0, 'foothills stop before the tidal banks');
      const query = ground.heightAt(x, z);
      assert.ok(Math.abs(Math.max(y, shore.top) - query) < .001);
      if (y > 50) high++;
    }
    assert.ok(high > 10, 'the valley rises above the flat plain');
    for (const [x, z] of scene.claims)
      if (x < -3700) assert.ok(ground.heightAt(x, z) <= F.elevation + .001,
        'the rising watershed leaves bridge approaches and villages level');
    // A stand is two meshes, near models and far ones. Every tree is in one.
    const palms = g.getObjectsByProperty('name', 'coconut palms');
    const pier = new THREE.PerspectiveCamera(53, 1.5, .2, 6500);
    pier.position.set(-3910, 149, 24); pier.lookAt(-3380, F.elevation, 78);
    pier.updateMatrixWorld(true);
    palms[0].parent.update(pier);
    assert.ok(palms.reduce((n, o) => n + o.count, 0) > 30, 'the waterfront trees remain visible from beyond the harbour');
    assert.ok(hills.receiveShadow && !hills.castShadow);
    assert.ok(shader.fragmentShader.includes('vec3 peat') && shader.uniforms.wfSensor);
    assert.ok(!/NaN|Infinity|\$\{/.test(shader.fragmentShader));
  }
  if (F.id === 'BASA') {
    // The main apron, alert apron and helicopter extension share one
    // finish. Neither the fresh transport ramp nor runway has fighter wear.
    const finishes = [];
    for (const {mesh} of g.userData.ground.lands) {
      if (!mesh.material.customProgramCacheKey().includes('wf-basa-apron')) continue;
      const shader = {...THREE.ShaderLib.standard, uniforms:{}};
      mesh.material.onBeforeCompile(shader);
      const [x,z] = toSite(F,[40,F.lane]);
      const axis = shader.uniforms.wfBasaAxis.value;
      assert.ok(Math.abs(x * axis.x - z * axis.y - 40) < 1e-6);
      assert.ok(Math.abs(x * axis.y + z * axis.x - F.lane) < 1e-6);
      assert.ok(shader.uniforms.wfSensor && shader.uniforms.wfAirRain);
      assert.ok(shader.fragmentShader.includes('fract(along / 7.5)'));
      finishes.push(mesh);
    }
    assert.equal(finishes.length,3);
    assert.ok(finishes.includes(g.getObjectByName('Basa helicopter stand')));
    // The fixture starts at 00:00 UTC. Check all four faces at morning,
    // noon, after a day jump, and after seeking back to an earlier minute.
    const hands = g.getObjectByName('town clock hands');
    assert.ok(hands.isInstancedMesh && hands.count === 8);
    const axis = new THREE.Vector3(), frame = new THREE.Matrix4();
    for (const [t, hour, minute] of [[0,8,0],[59.99,8,0],[60,8,1],[14400,0,0],
      [86400 + 10500,10,55],[83700,7,15],[10801,11,0],[0,8,0]]) {
      scene.animate(t);
      for (let j = 0; j < 8; j++) {
        hands.getMatrixAt(j, frame);
        const turn = Math.floor(j / 2) * Math.PI / 2;
        axis.setFromMatrixColumn(frame, 1).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn);
        const theta = Math.PI * (j % 2 ? minute / 30 : (hour + minute / 60) / 6);
        assert.ok(Math.abs(axis.x - Math.sin(theta)) < 1e-6);
        assert.ok(Math.abs(axis.y - Math.cos(theta)) < 1e-6);
        assert.ok(Math.abs(axis.z) < 1e-6);
      }
    }
    const updates = hands.instanceMatrix.version;
    scene.animate(28);
    assert.equal(hands.instanceMatrix.version, updates);

    const river = g.getObjectByName('braided river');
    const origin = riverOrigin(1785, -693);
    for (let i = 0; i < 2; i++) {
      const centre = (BASA_BED[0][i] + BASA_BED.at(-1)[i]) * .5;
      assert.equal(origin[i] - [1785, -693][i], centre);
    }
    const shader = {...THREE.ShaderLib.standard, uniforms: {}};
    river.material.onBeforeCompile(shader);
    assert.ok(shader.fragmentShader.includes(riverGLSL) && fieldsGLSL.includes(riverGLSL));
    assert.ok(!/NaN|Infinity|\$\{/.test(shader.fragmentShader));
    assert.ok(shader.uniforms.wfSensor && shader.vertexShader.includes('wfBed = position.xz'));
    assert.ok(river.userData.underBridge);
    assert.ok(!shader.uniforms.wfApronMap, 'the bridge intercepts its streetlights above the water');
    const channel = g.getObjectByName('irrigation and riverbanks');
    assert.equal(channel.position.y, plainFloor);
    const {position, normal, wfChannel} = channel.geometry.attributes;
    assert.equal(wfChannel.count, position.count);
    let wet = 0;
    for (let i = 0; i < position.count; i++) {
      assert.ok(normal.getY(i) >= 0);
      if (wfChannel.getX(i) === 0) continue;
      const x = position.getX(i), z = position.getZ(i);
      const [u, v] = toField(F, [x, z]);
      assert.ok(!inside(basaFence, u, v), 'irrigation water clear of the field');
      assert.ok(floodClearance(x, z) > 0 && normal.getY(i) > .99);
      wet++;
    }
    assert.ok(wet > 100);
    const banks = {...THREE.ShaderLib.standard, uniforms: {}};
    channel.material.onBeforeCompile(banks);
    assert.ok(banks.uniforms.wfWaterGrain && banks.fragmentShader.includes('surfaceWater'));
  }
  if (F.id !== 'ANDERSEN') {
    assert.ok(hills?.isLOD);
    const reach = hills.levels[1].distance, mesh = hills.levels[0].object;
    assert.ok(reach > 3500);
    camera.position.set(.8 * reach, 100, 0); camera.updateMatrixWorld(true);
    hills.update(camera);
    assert.ok(mesh.scale.y > 0 && mesh.scale.y < 1);
    camera.position.x = reach * 1.1; camera.updateMatrixWorld(true);
    hills.update(camera);
    assert.equal(mesh.visible, false, 'the horizon backdrop must never cover the farms underneath');
    camera.position.x = 10; camera.updateMatrixWorld(true);
    hills.update(camera);
    assert.equal(mesh.visible, true);
    assert.equal(mesh.scale.y, 1);
  }
  let released = 0, textures = 0;
  let releases = 0;
  const houses = g.getObjectByName('gable roofs');
  const doors = g.getObjectByName('household entrances');
  assert.equal(doors.count, houses.count + g.getObjectByName('hip roofs').count + g.getObjectByName('shop houses').count);
  for (const name of ['eaves and gutters', 'porch brackets', 'window units', 'roof plant']) {
    const detail = g.getObjectByName(name);
    assert.ok(detail.count && detail.userData.instanceReach && detail.userData.planHeight);
    assert.equal(detail.material, doors.material);
  }
  const glazing = {...THREE.ShaderLib.standard, uniforms: {}};
  houses.material.onBeforeCompile(glazing);
  assert.equal(glazing.uniforms.wfDusk, g.getObjectByName('airfield lights').material.uniforms.uNight);
  assert.ok(glazing.uniforms.wfSensor);
  assert.equal(glazing.uniforms.wfAirRain, surface.uniforms.wfAirRain);
  assert.match(glazing.fragmentShader,/float damp = min/);
  assert.equal(glazing.uniforms.wfApronMap, spill);
  const parked = g.getObjectByName('ramp aircraft');
  assert.ok(parked?.children.length);
  for (const mesh of [...parked.children, g.getObjectByName('utility trucks'), houses, doors]) {
    const shader = {...THREE.ShaderLib.standard, uniforms: {}};
    mesh.material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfApronMap, spill);
    assert.equal(shader.uniforms.wfDusk, night);
    assert.match(shader.vertexShader, /instanceMatrix \* lampPoint/);
    assert.equal(shader.fragmentShader.match(/uniform float wfSensor/g)?.length, 1);
    assert.equal(shader.fragmentShader.match(/uniform float wfDusk/g)?.length, 1);
  }
  houses.material.addEventListener('dispose', () => releases++);
  let entranceStart = 0;
  const doorFrame = new THREE.Vector3();
  for (const name of ['gable roofs', 'hip roofs', 'shop houses']) {
    const homes = g.getObjectByName(name);
    assert.equal(houses.material, homes.material);
    assert.ok(homes.isInstancedMesh && homes.count > 2);
    assert.equal(homes.geometry.attributes.wfTiles.count, homes.count);
    const access = homes.geometry.attributes.wfEntrance;
    assert.equal(access.count, homes.count);
    const wall = new THREE.Vector3(), m = new THREE.Matrix4();
    for (let i = 0; i < homes.count; i += 93) {
      homes.getMatrixAt(i, m);
      const x = access.getX(i), z = access.getY(i), offset = access.getZ(i);
      assert.equal(Math.hypot(x, z), 1);
      assert.ok(Math.abs(offset) <= .26);
      wall.set(x ? .5 * x : offset, 0, z ? .5 * z : offset).applyMatrix4(m);
      doors.getMatrixAt(entranceStart + i, m);
      assert.ok(doorFrame.setFromMatrixPosition(m).distanceTo(wall) < .004);
      const match = drives.get(wall.y)?.some(([u, v]) => Math.hypot(wall.x - u, wall.z - v) < .14);
      assert.ok(match, 'the door should face its driveway');
    }
    entranceStart += homes.count;
    const {wfLot, wfPanel, position} = homes.geometry.attributes;
    assert.equal(wfLot.count, position.count);
    assert.equal(wfPanel.count, position.count);
    assert.ok(wfPanel.array.includes(1), 'the roof is coloured separately');
    assert.ok(homes.instanceMatrix.array.every(Number.isFinite));
    assert.ok(homes.instanceColor.array.every(Number.isFinite));
    homes.addEventListener('dispose', () => released++);
  }
  const cars = g.getObjectByName('residential cars');
  assert.ok(cars.isInstancedMesh && cars.count > 100);
  assert.ok(cars.geometry.userData.shared && cars.geometry.attributes.position.count > 120);
  assert.ok(cars.instanceMatrix.array.every(Number.isFinite) && cars.instanceColor.array.every(Number.isFinite));
  assert.equal(cars.position.y, F.elevation + .071);
  for (const name of ['apron vans', 'utility trucks']) {
    const fleet = g.getObjectByName(name);
    assert.ok(fleet.isInstancedMesh && fleet.count > 2);
    assert.ok(fleet.geometry.userData.shared);
    assert.ok(fleet.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(fleet.instanceMatrix.array.every(Number.isFinite));
    const m = new THREE.Matrix4();
    for (let n = 0; n < fleet.count; n++) {
      fleet.getMatrixAt(n, m);
      assert.ok(Math.abs(m.determinant() - 1) < 1e-6);
      assert.ok(m.elements[13] > 0 && m.elements[13] <= .32);
    }
    fleet.addEventListener('dispose', () => released++);
  }
  const atlas = g.getObjectByName('outer foliage').material.map;
  assert.equal(leafMap.value, atlas);
  assert.equal(atlas.image.width, 2048);
  assert.equal(atlas.image.height, 2048);
  const crown = {...THREE.ShaderLib.standard, uniforms: {}};
  g.getObjectByName('outer foliage').material.onBeforeCompile(crown);
  assert.match(crown.fragmentShader, /#ifdef USE_MAP/);
  assert.doesNotMatch(crown.fragmentShader, /#ifdef USE_INSTANCING/);
  // Foliage controls its own fine contact shading on the plan sheet.
  // Reusing that same material in a free view must restore full alpha.
  const paint = g.getObjectByName('outer foliage').material;
  let current;
  const renderer = {capabilities: {maxSamples: 4}, setRenderTarget(t) { current = t; }, getRenderTarget: () => current, render() {}};
  const film = createFilm(renderer);
  const strength = () => {
    paint.onBeforeRender(renderer);
    return crown.uniforms.wfBranchContact.value;
  };
  film.expose(() => assert.ok(strength() < 1), camera, 400, 280, false, false);
  assert.equal(strength(), 1);
  current = new THREE.WebGLRenderTarget(400, 280);
  assert.equal(strength(), 1);
  current.dispose();
  film.dispose();
  const gardens = g.getObjectsByProperty('name', 'woodland')
    .filter(o => o.parent.name === 'woodland blocks');
  assert.ok(gardens.length > 0);
  assert.equal(g.getObjectByName('woodland sector'), undefined);
  const orchard=gardens.find(o=>o.userData.planHeight);
  assert.ok(orchard);
  const first=new THREE.Vector3().fromArray(orchard.instanceMatrix.array,12);
  const plate=new THREE.OrthographicCamera(-260,260,175,-175,.1,40000);
  plate.position.copy(first);
  plate.position.y+=17500;
  plate.rotation.x=-Math.PI/2;
  plate.updateMatrixWorld(true);
  const sample=zoom=>{
    plate.zoom=zoom;
    plate.updateProjectionMatrix();
    orchard.parent.update(plate);
    return orchard.instanceMatrix.array.slice(0,16*orchard.count);
  };
  const closeTrees=sample(1);
  assert.ok(closeTrees.length);
  assert.equal(sample(.01).length,0);
  assert.deepEqual(sample(1),closeTrees);
  assert.ok(gardens.some(o => o.geometry.attributes.uv.array.some((v, i) => i % 2 && v > .5)));
  assert.ok(atlas.generateMipmaps);
  atlas.addEventListener('dispose', () => textures++);
  for (const name of ['outer foliage', 'coconut palms']) {
    const trees = g.getObjectByName(name);
    assert.ok(trees.isInstancedMesh && g.getObjectsByProperty('name', name).reduce((n, o) => n + o.count, 0) > 1);
    assert.equal(trees.material.map, atlas);
    assert.equal(trees.material.alphaTest, leafCut);
    assert.equal(trees.geometry.attributes.wfLeafUV, trees.geometry.attributes.uv);
    assert.equal(trees.geometry.attributes.uv.count, trees.geometry.attributes.position.count);
    assert.ok(trees.geometry.attributes.uv.array.every(t => t >= 0 && t <= 1));
    assert.ok(trees.instanceMatrix.array.every(Number.isFinite));
    assert.ok(trees.geometry.attributes.position.array.every(Number.isFinite));
    trees.addEventListener('dispose', () => released++);
  }
  if (F.id === 'BAUTISTA' || F.id === 'ANDERSEN') {
    const coast = g.userData.ground.lands.find(l => l.mainland).mesh;
    coast.updateMatrixWorld();
    followCurve(coast, 420);
    const geo = coast.geometry, source = geo.index.array.slice(), update = sceneryBlocks(coast);
    const near = new THREE.PerspectiveCamera(26, 1.6, .1, 76000);
    near.position.set(1000, F.surface + 1.5, 0);
    near.lookAt(1100, F.surface, -100);
    near.updateMatrixWorld();
    update(new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(near.projectionMatrix, near.matrixWorldInverse)));
    assert.ok(geo.drawRange.count > 0 && geo.drawRange.count < source.length / 2);
    update(null);
    assert.equal(geo.drawRange.count, source.length);
    assert.deepEqual(geo.index.array, source, 'plan view restores the whole coastline');
  }
  checkCommuters(scene, F);
  checkFootTraffic(scene, F);
  scene.dispose();
  assert.equal(released, 7);
  assert.equal(releases, 1);
  assert.equal(mapReleased, 1);
  assert.equal(textures, 1);
  assert.equal(leafMap.value, null);
});
