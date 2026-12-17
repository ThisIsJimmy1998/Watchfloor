import test from 'node:test';
import assert from 'node:assert/strict';
import {frameFor, toLocal} from '../src/world-frame.js';
import {coastField} from '../src/world-ground.js';
import {canopyScale, grove, regionalWood} from '../src/regional-wood.js';
import {elevations, shoreInset} from '../src/regional-relief.js';
import {corridors} from '../src/regional-corridors.js';
import {addBlocks} from '../src/airfield-blocks.js';
import * as THREE from 'three';
import {regionAt} from '../src/region.js';
import {nearbyWorks, nearbyWays} from '../src/region-maps.js';

const land = {lat:13.344, lon:144.70};
const empty = {meta:{}, pirs:[], bases:[]};
const frame = frameFor(empty, land);
const point = toLocal(frame, land);
const chart = coastField(frame, 0, 0);
chart.relief = elevations(frame, chart);

test('Guam towns follow the waist and leave the southern uplands green', () => {
  assert.ok(regionAt(13.487,144.785).urban > .52);
  assert.ok(regionAt(13.451,144.798).urban > .77);
  assert.ok(regionAt(land.lat,land.lon).urban < .15);
  assert.ok(regionAt(30.26,120.181).urban > .7);
  assert.ok(regionAt(18.521,110.037).urban > .7);
});

test('a woodland tile is fixed to dry relief and leaves hand-built ground clear', () => {
  const i = Math.floor(point.x/768), j = Math.floor(point.z/768);
  const plants = grove(frame,chart,i,j,[]);
  assert.ok(plants.length > 350);
  const tile = [i*768,j*768,(i+1)*768,(j+1)*768];
  assert.deepEqual(grove(frame,chart,i,j,[tile]), []);
  const avoid = [tile[0],tile[1],tile[0]+410,tile[1]+260];
  const part = grove(frame,chart,i,j,[avoid]);
  assert.ok(part.length > 100 && part.length < plants.length);
  for (const [x,y,z,r] of part) {
    assert.ok(x>avoid[2] || z>avoid[3]);
    assert.ok(shoreInset(frame,chart,x,z)<-r);
    assert.ok(Math.abs(y + r*.12 - chart.relief.heightAt(x,z) - 3.02)<.001);
  }
  assert.deepEqual(grove(frame,chart,i,j,[avoid]),part);
});

test('woodland is culled at wide zoom and releases its instances on exit', () => {
  const scene = regionalWood();
  const options = {frame,chart,claims:[],aim:point,pixel:1,eye:{...point,alt:684},sync:true};
  scene.update(options);
  const seen = [], released = [];
  scene.group.traverse(o => {
    if (!o.isInstancedMesh) return;
    seen.push(o.uuid);
    o.addEventListener('dispose', () => released.push(o.uuid));
  });
  assert.ok(seen.length>5 && seen.length<=25);
  scene.update({...options,pixel:22});
  assert.equal(scene.group.visible,false);
  scene.update(options);
  assert.equal(scene.group.visible,true);
  assert.deepEqual(released,[]);
  scene.dispose();
  assert.deepEqual(seen,released);
  assert.equal(scene.group.children.length,0);
});

test('building setbacks preserve regional roads, runway pairs and the apron', () => {
  const near = {lat:15.186,lon:120.56}, f = frameFor(empty, near), p = toLocal(f,near);
  const reserved = corridors(f, p.x,p.z, 21000);
  const [x,z,a,b,len,count] = nearbyWorks(f,p).fields[0];
  for (let strip = 0; strip < count; strip++) {
    for (const t of [-len,0,len]) assert.ok(reserved(x+a*t-b*420*strip,z+b*t+a*420*strip,7));
  }
  assert.ok(reserved(x-.1*len*a+420*b,z-.1*len*b-420*a,12));
  for (const [x0,z0,x1,z1] of nearbyWays(f,p,3)) {
    const q = corridors(f,(x0+x1)/2,(z0+z1)/2,1200);
    assert.ok(q((x0+x1)/2,(z0+z1)/2));
  }
});

test('distant foliage fades by tree while colours and sizes survive a pan and zoom', () => {
  const root = new THREE.Group(), geometry = new THREE.BoxGeometry();
  const mesh = new THREE.InstancedMesh(geometry,new THREE.MeshBasicMaterial(),4);
  const matrix = new THREE.Matrix4(), tint = new THREE.Color();
  const view = mesh.userData.instanceView = canopyScale();
  for (let i=0; i<4; i++) {
    mesh.setMatrixAt(i,matrix.makeScale(3,5+i,2).setPosition(0,2,-50-510*i));
    mesh.setColorAt(i,tint.setRGB(.25*i,0,0));
  }
  addBlocks(root,mesh);
  root.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(60,1.3,1,7000);
  camera.updateMatrixWorld();
  const stare = (z,pixel=1) => {
    view.prepare({x:0,z:0,alt:1380},{x:0,z},pixel);
    mesh.parent.update(camera);
    const out = [];
    for (let i=0; i<mesh.count; i++) {
      mesh.getMatrixAt(i,matrix);
      mesh.getColorAt(i,tint);
      const {elements:a} = matrix;
      const id = (-50-a[14])/510;
      assert.equal(id,tint.r*4);
      assert.ok(a[5]>0 && a[5]<=5+id);
      assert.equal(a[13],2);
      out.push([id,a[5]]);
    }
    return out;
  };
  const back = stare(-1580);
  assert.deepEqual(back.map(row=>row[0]),[1,2,3]);
  assert.ok(back[0][1]<6);
  assert.deepEqual(stare(0,4),[]);
  assert.equal(stare(-50)[0][1],5);
  assert.deepEqual(stare(-1580),back);
  mesh.dispose();
  mesh.material.dispose();
  geometry.dispose();
});
