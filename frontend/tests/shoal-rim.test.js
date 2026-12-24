import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {banks} from '../src/bank-places.js';
// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
import {buildBankScene} from '../src/scenes-north-banks.js';
import {shoal, SCARBOROUGH} from '../src/scenes-sea.js';

function instances(group,name) {
  const mesh=group.getObjectByName(name);
  assert.ok(mesh?.userData.siteDetail && mesh.count>0);
  assert.ok(mesh.geometry.index.count<1500);
  return Array.from({length:mesh.count},(_,i)=>{
    const m=new THREE.Matrix4();
    mesh.getMatrixAt(i,m);
    assert.ok(m.determinant()>0);
    return new THREE.Vector3().setFromMatrixPosition(m);
  });
}

test('bank clusters sit on the beach slope and rocky toes',()=>{
  for (const place of banks) {
    const {group,dispose}=buildBankScene(place);
    try {
      const points=instances(group,place.bank==='LOAITA'?'Loaita coral shingle':'North Danger storm blocks');
      assert.ok(points.length<110);
      if (place.bank!=='LOAITA') {
        assert.ok(points.some(p=>p.x < -2000));
        assert.ok(points.some(p=>p.x > -200 && p.z>0));
      }
      for (const p of points) assert.ok(p.y<=group.userData.ground.heightAt(p.x,p.z));
    } finally { dispose(); }
  }
});

test('Scarborough ledges remain stationary across the two site origins',()=>{
  const views=['MILITIA','DREDGE'].map(key=>{
    const g=new THREE.Group(), at=SCARBOROUGH.sites[key];
    shoal(g,key,false);
    return instances(g,'Scarborough tide ledges').map(p=>p.add(new THREE.Vector3(at.x,0,at.z)));
  });
  assert.equal(views[0].length,views[1].length);
  views[0].forEach((p,i)=>assert.ok(p.distanceTo(views[1][i])<.003));
});
