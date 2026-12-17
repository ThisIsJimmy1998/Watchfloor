import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {islandPlaces,airfieldPlaces,ilocos,laUnion,romblon} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {strandAt} from '../src/scenes-la-union.js';

const [batan,itbayat,mavulis]=islandPlaces(), [jianqiao,lingshui]=airfieldPlaces();
function turned(yaw,x,z){
  return [x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw)];
}
function positions(group,name) {
  const result=[];
  group.getObjectByName(name)?.traverseVisible(mesh=>{
    if(!mesh.isInstancedMesh || !mesh.count) return;
    const a=mesh.instanceMatrix.array;
    for(let i=0;i<mesh.count;i++) {
      const p=Array.from(a.slice(i*16+12,i*16+15));
      assert.ok(p.every(Number.isFinite));
      result.push(p);
    }
  });
  return result;
}
for(const [place,x,z,radius] of [
  [batan,0,0,850], [itbayat,-1350,3000,810], [mavulis,25,8,50],
  [romblon,493,-588,102], [laUnion,strandAt(-960)+65,-960,476],
  [ilocos,5012.5,-3395,458], [jianqiao,...turned(.418,130,-1082),431],
  [lingshui,...turned(-1,210,-1079),432]
]){
  test(place.name+' samples local street life only under observation',()=>{
    const scene=buildTargetScene(place,false,{world});
    try{
      const sample=(t,view)=>{
        scene.animate(t,view);
        return [positions(scene.group,'foot traffic'),positions(scene.group,'passing traffic')];
      };
      const view={x,z,radius,pixel:.16};
      const t=9015, a=sample(t,view),b=sample(t+1,view);
      assert.ok(a[0].length,'pedestrians in the local view');
      assert.notDeepEqual(a[0],b[0]);
      if(place!==mavulis) {
        assert.ok(a[1].length,'traffic in the local view');
        assert.notDeepEqual(a[1],b[1]);
      }
      if(place===ilocos) {
        for(const [,y] of a[1]) assert.ok(Math.abs(y-3.2)<.11,'traffic at bridge height');
      }
      assert.deepEqual(sample(t+30,null),[[],[]]);
      assert.deepEqual(sample(t+90,{...view,pixel:4.5}),[[],[]]);
      assert.deepEqual(sample(t,view),a,'seeking back to a photograph restores the same positions');
    }finally{scene.dispose();}
  });
}
