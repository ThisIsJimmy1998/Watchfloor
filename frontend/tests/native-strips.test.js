import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS, toField, toSite} from '../src/blue-bases.js';
import {northTaxiway,northEntries,rotorLinks} from '../src/andersen-flightline.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {prepareTerrain, visibleTerrain} from '../src/unreal-terrain.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {CURVE, followCurve, setCurve} from '../src/earth-curve.js';

function close(value, expected, tolerance = .0005) {
  assert.ok(Math.abs(value - expected) < tolerance, `${value} expected ${expected}`);
}

function budget(root) {
  let draws = 0, triangles = 0;
  root.traverse(o => {
    if (!o.isMesh && !o.isPoints) return;
    draws++;
    triangles += (o.geometry.index || o.geometry.attributes.position).count / 3;
  });
  return {draws, triangles};
}

function checkShoulders(root,F) {
  root.updateMatrixWorld(true);
  const corners=[];
  for (const {a,b,v,width} of F.runways) for (const side of [-1,1])
    for (const u of [a-150,b+150]) for (const offset of [0,8])
      corners.push([u,v+side*(width/2+offset),F.elevation+(offset ? .01 : .29)]);
  const found=new Set();
  root.traverse(o=>{
    if (!o.isMesh || o.isInstancedMesh) return;
    const {wfPane,normal,position,tone}=o.geometry.attributes;
    if (!wfPane || !normal || !tone) return;
    for (let i=0;i<normal.count;i++) {
      if (Math.abs(tone.getX(i)-.1)>.001 || Math.abs(tone.getY(i)-.66)>.001 ||
          Math.abs(normal.getY(i)-8/Math.hypot(8,.28))>.00001) continue;
      const p=new THREE.Vector3().fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
      const [u,v]=toField(F,[p.x,p.z]);
      const corner=corners.find(([a,b])=>Math.hypot(a-u,b-v)<.001);
      assert.ok(corner,'shoulder extends beyond runway or overrun at '+[u,v]);
      close(p.y,corner[2]);
      found.add(corner);
    }
  });
  assert.equal(found.size,corners.length,'shoulders slope across the runway at both ends');
}

function checkLights(root,F) {
  const row=root.getObjectByName('raised runway lights');
  const {position:emitters,radius}=root.getObjectByName('airfield lights').geometry.attributes;
  const matrix=new THREE.Matrix4(), mounted=new Set();
  assert.equal(row.geometry.index.count,888*3);
  const bytes=Buffer.from(encodeMesh(row.geometry,row.material));
  const p=row.geometry.attributes.position;
  for (let i=0;i<p.count;i++) {
    const light=bytes[12+24*i+23];
    assert.ok(light===0 || light===10);
    assert.ok(light ? p.getY(i)>=.5839 : p.getY(i)<=.5841,'only the optical lens can glow');
  }
  // Every elevated edge light has exactly one halo. A crossing must
  // retain only its inset light so a taxiing wheel can roll over it.
  const key=(u,v)=>[u.toFixed(2),v.toFixed(2)].join('/');
  for (let i=0;i<row.count;i++) {
    row.getMatrixAt(i,matrix);
    const [u,y,v]=matrix.elements.slice(12);
    close(y,F.elevation-F.surface);
    mounted.add(key(u,v));
  }
  assert.equal(mounted.size,row.count);
  for (const {a,b,v,width} of F.runways) for (const side of [-1,1]) {
    const n=Math.round((b-a)/60), z=v+side*(width/2+2);
    for (let j=1;j<n;j++) {
      const u=a+j*(b-a)/n;
      const h=root.userData.ground.heightAt(...toSite(F,[u,z]));
      const raised=h<=F.surface-.05;
      assert.equal(mounted.delete(key(u,z)),raised,'edge fixture at '+[u,z]);
      let aligned=0;
      for (let i=0;i<emitters.count;i++)
        if (Math.abs(emitters.getX(i)-u)<.001 && Math.abs(emitters.getZ(i)-z)<.001 &&
            Math.abs(emitters.getY(i)-(h-F.surface+(raised ? .677 : .046)))<.001) {
          close(radius.getX(i),raised ? .103 : 0);
          aligned++;
        }
      assert.equal(aligned,1,'emitter at '+[u,z]);
    }
  }
  assert.equal(mounted.size,0);
}

function checkConnectors(root,F,links) {
  const rw=F.runways[0], service=F.id==='BASA' ? 7 : 6;
  function lane(u,a,b,kind=6,flare=16,half=11.5) {
    const [x,z]=toSite(F,[u,(a+b)/2]);
    const at=new THREE.Vector3(x,F.surface,z).add(root.position);
    const lens=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4()
      .makeScale(.5,.01,.5).multiply(new THREE.Matrix4().makeTranslation(-at.x,-at.y,-at.z)));
    const seen=visibleTerrain(root,lens).filter(p=>p.model.userData.paving?.connector);
    const aim=new THREE.Vector3(x,F.surface,z);
    const i=links.findIndex(p=>aim.clone().applyMatrix4(p.pose.clone().invert())
      .distanceTo(new THREE.Vector3(Math.abs(b-a)/2,F.surface,11.5))<.001);
    assert.ok(i>=0,'missing cross taxiway at '+[u,a,b]);
    const [{model,pose,geometry}]=links.splice(i,1);
    const match=seen.find(s=>s.model===model);
    assert.ok(match?.elevated,'the link needs registered depth in its own lens');
    assert.equal(geometry.surfaceKind,kind);
    const p=geometry.attributes.position, index=geometry.index;
    const vertices=[], corners=new Set(), tri=new THREE.Triangle();
    const data=Buffer.from(encodeMesh(geometry,match.material));
    let area=0;
    for (let j=0;j<p.count;j++) {
      const local=new THREE.Vector3().fromBufferAttribute(p,j);
      const site=local.clone().applyMatrix4(pose);
      const [along,across]=toField(F,[site.x,site.z]);
      close(across,Math.min(a,b)+local.x);
      close(along,u+11.5-local.z);
      assert.equal(data.readUInt16LE(12+j*24+22),kind);
      if (Math.abs(site.y-F.surface)<.0001) {
        const d=Math.min(Math.abs(across-a),Math.abs(across-b));
        if (d<.001) close(Math.abs(along-u),half+flare);
        if (d<.001 || Math.abs(d-flare)<.001)
          corners.add([along.toFixed(2),across.toFixed(2)].join('/'));
      }
      vertices.push(local);
    }
    assert.equal(corners.size,8,'keep both flares and their four endpoints');
    for (let j=0;j<index.count;j+=3) {
      const face=[0,1,2].map(k=>vertices[index.getX(j+k)]);
      if (face.every(v=>Math.abs(v.y-F.surface)<.0001)) area+=tri.set(...face).getArea();
    }
    close(area,2*half*Math.abs(a-b)+2*flare**2,.25);
  }
  for (const u of F.links) lane(u,rw.v+F.side*rw.width/2,F.taxiway-F.side*11.5,service);
  for (const u of F.throats) lane(u,F.taxiway+F.side*11.5,F.apron.near,service,14);
  if (F.north) {
    const other=F.runways[1], N=F.north;
    for (const u of N.cross) lane(u,other.v+30.5,rw.v-30.5);
    for (const u of northEntries(N)) lane(u,N.taxiway+11.5,other.v-30.5);
    for (const u of rotorLinks) lane(u,N.apron.near,N.taxiway-11.5,6,12);
    lane(1560,F.taxiway+11.5,640,6,14);
  } else if (F.civil) {
    for (const u of F.civil.links) lane(u,F.civil.apron.near,rw.v-rw.width/2);
    lane(800,F.taxiway+11.5,200,6,14);
    lane(482,-145,-22.5,7,13,10);
  } else {
    for (const u of [-830,760,1140]) lane(u,F.taxiway-11.5,-225,6,14);
  }
  assert.equal(links.length,0,'no duplicate links');
}

function checkAprons(root,F) {
  const lanes={
    ANDERSEN:[[-900,0],[900,0],[-1170,F.lane],[1400,F.lane],[-300,F.north?.apron.near-22]],
    BASA:[[900,-250]],
    BAUTISTA:[[-180,F.lane],[800,226],[-300,-180],[482,-167],[1110,250]]
  }[F.id];
  const aprons=prepareTerrain(root).filter(p=>p.model.userData.paving?.apron);
  assert.equal(aprons.length,lanes.length);
  const aim=new THREE.Vector3(), box=new THREE.Box3();
  for (const [u,v] of lanes) {
    const [x,z]=toSite(F,[u,v]);
    aim.set(x,F.surface,z);
    const i=aprons.findIndex(({geometry,pose})=>{
      const local=aim.clone().applyMatrix4(pose.clone().invert());
      return Math.abs(local.z-82)<.001 && box.setFromBufferAttribute(geometry.attributes.position)
        .expandByScalar(.001).containsPoint(local);
    });
    assert.ok(i>=0,'missing apron at '+[u,v]);
    const [{geometry,pose,model}]=aprons.splice(i,1);
    const bytes=Buffer.from(encodeMesh(geometry,{roughness:.88}));
    assert.equal(geometry.surfaceKind,4);
    assert.ok(model.userData.paving.airfield);
    const {position,normal}=geometry.attributes;
    let tops=0;
    for (let j=0;j<position.count;j++) {
      const vertex=aim.fromBufferAttribute(position,j).applyMatrix4(pose);
      // Ground meshes retain their vertical edges below the slab.
      if (normal.getY(j)>.99) { close(vertex.y,F.surface); tops++; }
      else assert.ok(vertex.y>=-.001 && vertex.y<=F.surface+.001);
      assert.equal(bytes[12+24*j+22],4);
    }
    assert.ok(tops>=3);
  }
}

for (const F of Object.values(FIELDS)) test(F.id + ' native strips follow the field, pavement and curved horizon', t => {
  const scene = buildBaseScene({base:F.id, lat:12, lon:120, extent_m:F.north ? 16000 : 7000});
  t.after(() => { setCurve(); scene.dispose(); });
  const root = scene.group, original = budget(root);
  assert.ok(original.draws <= 105 && original.triangles < 800000);
  checkShoulders(root,F);
  checkLights(root,F);
  // A free look can split the browser mesh before the native request.
  // Leave the other fields flat to exercise both orders of preparation.
  if (F.north) for (const {mesh} of root.userData.ground.lands)
    if (mesh.userData.paving) followCurve(mesh,420);
  const before = budget(root);
  const localFlags=()=>root.userData.ground.lands.map(({mesh})=>mesh.geometry.userData.curved);
  const cuts=localFlags();
  const paving = prepareTerrain(root).filter(p => p.model.userData.paving && p.geometry.surfaceKind >= 5);
  checkAprons(root,F);
  const parts = paving.filter(p=>!p.model.userData.paving.connector);
  assert.deepEqual(localFlags(),cuts,'native subdivisions must not change browser curve flags');
  assert.equal(parts.length, 3 * F.runways.length + (F.north ? 2 : 1));
  root.position.set(12500, 0, -8300);
  root.updateMatrixWorld(true);
  setCurve(-5800, 3300, 1 / 12742000);
  checkConnectors(root,F,paving.filter(p=>p.model.userData.paving.connector));

  function strip(a, b, v, width, kind, north = false) {
    // A tight view over the centreline should see only this strip.
    const [x,z] = toSite(F, [(a+b)/2,v]);
    const aim = new THREE.Vector3(x, F.surface, z).add(root.position);
    const lens = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4()
      .makeScale(.1,.01,.1).multiply(new THREE.Matrix4().makeTranslation(-aim.x,-aim.y,-aim.z)));
    const seen = visibleTerrain(root,lens).filter(p => paving.some(item => item.model === p.model) && !p.model.userData.paving.connector);
    assert.equal(seen.length, 1, 'visible strips at ' + [a,b,v]);
    const [{model,geometry,m,curve}] = seen;
    const i = parts.findIndex(p => p.model === model);
    assert.ok(i >= 0, 'each local pavement needs its own native part');
    const [{pose}] = parts.splice(i,1);
    assert.equal(geometry.surfaceKind, kind);
    const p = geometry.attributes.position, index = geometry.index;
    assert.notEqual(p,model.geometry.attributes.position);
    const local = new THREE.Box3().setFromBufferAttribute(p);
    const centre = new THREE.Vector3(x,F.surface,z).applyMatrix4(pose.clone().invert());
    const scale = new THREE.Vector3().setFromMatrixScale(pose);
    close(scale.x, kind === 5 ? (b-a)/3000 : 1);
    close(local.max.x - local.min.x, kind === 5 ? 3000 : b-a);
    close(local.min.x,0);
    close(scale.z,1);
    close(centre.z,width === 23 ? 11.5 : 30);
    const bytes = Buffer.from(encodeMesh(geometry,seen[0].material));
    assert.equal(bytes.toString('ascii',0,4),'WFR1');
    assert.equal(bytes.length,12 + 24*p.count + 4*index.count);
    const world = new THREE.Matrix4().fromArray(m);
    const [cx,cz,k] = CURVE, [dx,dz,xx,zz] = curve;
    const bounds = new THREE.Box3(), vertices = [];
    for (let j=0; j<p.count; j++) {
      const off = 12 + 24*j;
      assert.equal(bytes.readUInt16LE(off+22),kind);
      assert.equal(bytes[off+15],Math.round(255*(kind === 7 ? .1 : .16)));
      assert.equal(bytes[off+19],Math.round(255*(kind === 7 ? .64 : .56)));
      const q = new THREE.Vector3().fromBufferAttribute(p,j);
      const site = q.clone().applyMatrix4(pose);
      vertices.push(site);
      const [u,w] = toField(F,[site.x,site.z]);
      bounds.expandByPoint(new THREE.Vector3(u,site.y,w));
      const curved = q.clone().applyMatrix4(world);
      curved.y -= dx*q.x + dz*q.z + xx*q.x**2 + zz*q.z**2;
      close(curved.x, site.x + root.position.x);
      close(curved.z, site.z + root.position.z);
      close(curved.y, site.y - k*((curved.x-cx)**2 + (curved.z-cz)**2), 1e-6);
    }
    close(bounds.min.x,a);
    close(bounds.max.x,b);
    close(bounds.max.y,F.surface);
    const outline = north && northTaxiway(F.north).map(([u,w]) => new THREE.Vector2(u,w));
    close(bounds.min.z,north ? Math.min(...outline.map(point => point.y)) : v-width/2);
    close(bounds.max.z,v+width/2);
    // The land mesh includes vertical sides. Count only the paved top.
    let area = 0;
    const triangle = new THREE.Triangle();
    for (let j=0; j<index.count; j+=3) {
      const corners = [0,1,2].map(edge => vertices[index.getX(j+edge)]);
      if (corners.every(p => Math.abs(p.y - F.surface) < .0001))
        area += triangle.set(...corners).getArea();
      // Limit the chord error in actual metres, after the paving scale.
      for (let edge=0; edge<3; edge++) {
        const start = corners[edge], end = corners[(edge+1)%3];
        assert.ok(k*((start.x-end.x)**2 + (start.z-end.z)**2)/4 < .001);
      }
    }
    close(area,north ? Math.abs(THREE.ShapeUtils.area(outline)) : (b-a)*width,1);
  }

  for (const {a,b,v,width} of F.runways) {
    strip(a,b,v,width,F.id === 'BAUTISTA' ? 7 : 5);
    strip(a-150,a,v,width,7);
    strip(b,b+150,v,width,7);
  }
  strip(F.links[0]-11.5,F.links.at(-1)+11.5,F.taxiway,23,F.id === 'BASA' ? 7 : 6);
  if (F.north) strip(F.north.cross[0]-11.5,F.north.cross.at(-1)+11.5,F.north.taxiway,23,6,true);
  assert.equal(parts.length,0);
  assert.deepEqual(budget(root),before);
});
