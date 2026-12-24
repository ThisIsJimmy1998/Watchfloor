import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildTargetScene} from '../src/target-scenes.js';
import {eastSite,westSite,STANDS} from '../src/yulin-plan.js';

for (const key of ['AMPHIB','SORTIE','SUBS']) {
  test(key+' keeps Yulin workshops beside the service road and on the apron',()=>{
    const west=key==='SUBS', site=(west ? westSite : eastSite)(STANDS[key].point);
    const scene=buildTargetScene({key,variant:'true',id:'PIR-'+key,extent_m:2000});
    try {
      const mesh=scene.group.getObjectByName(west ? 'Yulin pump houses' : 'Yulin freight house');
      const xs=west ? [-330,-130] : [452];
      assert.equal(mesh.count,xs.length);
      assert.ok(mesh.userData.siteDetail && mesh.geometry.index.count/3<6000);
      const bounds=mesh.geometry.boundingBox;
      assert.equal(bounds.min.y,0);
      assert.ok(bounds.max.y<7);
      assert.ok(bounds.min.x> -14 && bounds.max.x<14);
      xs.forEach((x,i)=>{
        const m=new THREE.Matrix4();
        mesh.getMatrixAt(i,m);
        const p=site.undo(m.elements[12],m.elements[14]);
        assert.ok(Math.abs(p.x-x)<.002);
        assert.ok(Math.abs(p.z-(west ? -372 : -506))<.002);
        assert.ok(Math.abs(m.elements[13]-(west ? 4 : 4.2))<.001);
        assert.ok(Math.abs(Math.atan2(m.elements[8],m.elements[10])-p.yaw)<.0001);
        assert.ok(p.z+bounds.max.z<(west ? -360 : -490.8));
        assert.ok(p.z+bounds.min.z>(west ? -397.7 : -519.5));
      });
    } finally { scene.dispose(); }
  });
}
