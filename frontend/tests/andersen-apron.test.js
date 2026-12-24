import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4, Raycaster, Vector3} from 'three';
import {buildBaseScene} from '../src/scenes-blue.js';

test('Andersen details follow all shell and leaf transforms and leave the open bay clear',t=>{
  const scene=buildBaseScene({base:'ANDERSEN',lat:12,lon:120,extent_m:16000});
  t.after(()=>scene.dispose());
  const root=scene.group;
  root.updateMatrixWorld(true);
  function world(row,i) {
    const m=new Matrix4();
    row.getMatrixAt(i,m);
    return m.premultiply(row.matrixWorld);
  }
  function aligned(source,name) {
    const original=root.getObjectByName(source), row=root.getObjectByName(name);
    assert.equal(row.count,original.count);
    for (let i=0;i<row.count;i++) {
      const a=world(original,i), b=world(row,i);
      assert.ok(a.elements.every((v,j)=>Math.abs(v-b.elements[j])<.001),name+' '+i);
    }
    return row;
  }
  const shell=aligned('maintenance halls','Andersen facade');
  const leaf=aligned('sliding doors','Andersen door hardware');
  assert.ok((shell.geometry.index.count+4*leaf.geometry.index.count)/3<=5600);
  leaf.geometry.computeBoundingBox();
  const {min,max}=leaf.geometry.boundingBox;
  assert.ok(min.x>=-12 && max.x<=12 && max.z<.35-.135);
  const m=world(shell,0), look=new Vector3(0,0,-1).transformDirection(m);
  for (const x of [-10.6,0,10.6]) {
    for (const y of [1,7,15.4]) {
      const r=new Raycaster(new Vector3(x,y,55).applyMatrix4(m),look,0,60);
      assert.equal(r.intersectObjects([shell,leaf]).length,0);
    }
  }
  const ray=new Raycaster(new Vector3(0,22,55).applyMatrix4(m),look,0,60);
  assert.ok(ray.intersectObject(shell).length>0);
});
