import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {maintenanceHalls} from '../src/maintenance-hall.js';
import {draft} from '../src/target-works.js';
import {FIELDS,toSite} from '../src/blue-bases.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {COAT} from '../src/lacquer.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b);

test('the camera sees through an open bay, up to a closed leaf and down to the slab',()=>{
  const d=draft(), group=new THREE.Group(), field=FIELDS.BASA;
  const place=maintenanceHalls(group,field,d,0);
  place(0,0,86,60,18,{open:.4});
  place(250,0,70,56,16);
  place.build();
  group.updateMatrixWorld(true);
  assert(d.taken(42,29) && !d.taken(100,0));
  const shell=group.getObjectByName('maintenance halls'), doors=group.getObjectByName('sliding doors');
  const ray=new THREE.Raycaster();
  function trace(x,y,z,direction) {
    ray.set(new THREE.Vector3(x,field.surface+y,z),direction);
    return ray.intersectObjects([shell,doors])[0];
  }
  const look=new THREE.Vector3(0,0,-1);
  for (const sign of [-1,1]) {
    const gap=.9*.4*(86-4)/4;
    const inside=trace(sign*(gap-.10),3,60,look);
    assert.equal(inside.object,shell);
    assert.ok(inside.point.z<-20,'the clear opening should reach the workshop');
    const stopped=trace(sign*(gap+.10),3,60,look);
    assert.equal(stopped.object,doors);
    assert.ok(stopped.point.z>30 && stopped.point.z<31);
    assert.equal(trace(250+sign*.02,3,60,look).object,doors);
  }
  close(trace(0,2,0,new THREE.Vector3(0,-1,0)).point.y,field.surface+.015);
  assert.ok(trace(0,30,0,new THREE.Vector3(0,-1,0)).point.y>field.surface+24);
  assert.ok(shell.castShadow && doors.castShadow && shell.receiveShadow && doors.receiveShadow);
  const bytes=Buffer.from(encodeMesh(shell.geometry,shell.material));
  const {position,sheet,tone}=shell.geometry.attributes;
  let bulbs=0;
  for (let i=0;i<position.count;i++) {
    const j=12+24*i, lamp=sheet.getX(i)===16;
    assert.equal(bytes[j+22],0);
    assert.equal(bytes[j+23],lamp ? COAT.marker : 0);
    assert.equal(bytes[j+15],Math.round(255*tone.getX(i)));
    assert.equal(bytes[j+19],Math.round(255*tone.getY(i)));
    if (lamp) bulbs++;
  }
  assert.ok(bulbs>0);
  shell.dispose(); doors.dispose();
});

const sites={
  BASA:[[-250,-472,86,60,.4],[-110,-470,70,56],[900,-470,110,64,.3]],
  BAUTISTA:[[-180,439,80,58,.3],[800,396,90,56]],
  ANDERSEN:[[-1170,984,100,74,.5],[-930,984,100,74],[-520,982,96,70],[-330,982,96,70],
    [200,982,130,70],[420,982,96,70],[900,982,110,70],[-520,-910,80,60],[-300,-910,80,60]]
};

for (const F of Object.values(FIELDS)) test(F.id+' has four aligned doors per hall in overview, close-up and replay',t=>{
  const scn=buildBaseScene({base:F.id, lat:12,lon:120,extent_m:F.north?16000:7000});
  t.after(()=>scn.dispose());
  const root=scn.group, locations=sites[F.id];
  const shell=root.getObjectByName('maintenance halls'), doors=root.getObjectByName('sliding doors');
  const skin=shell.geometry, leaf=doors.geometry;
  assert.equal(shell.count,locations.length);
  assert.equal(doors.count,4*locations.length);
  assert.equal(shell.parent,doors.parent);
  assert.ok((skin.index.count+leaf.index.count)/3<=3300);
  root.updateMatrixWorld(true);
  for (const [i,[u,v,l,w,open=0]] of locations.entries()) {
    const centre=new THREE.Matrix4(), panel=new THREE.Matrix4();
    shell.getMatrixAt(i,centre);
    const sign=v>0 ? -1 : 1;
    const expected=toSite(F,[u,v]);
    const origin=new THREE.Vector3().setFromMatrixPosition(centre).applyMatrix4(shell.matrixWorld);
    close(origin.x,expected[0]); close(origin.z,expected[1]);
    for (let j=0;j<4;j++) {
      doors.getMatrixAt(4*i+j,panel);
      const x=(j-1.5)*.24*l+Math.sign(j-1.5)*open*.9*(l-4)/4;
      close(panel.elements[12],u+sign*x);
      close(panel.elements[14],v+sign*w*(32.3+.35*(j%2))/64);
      close(panel.elements[13],centre.elements[13]);
    }
  }
  const lens=new THREE.PerspectiveCamera(40,1,.1,20000);
  function capture(x,y,z) {
    lens.position.set(x,y,z+.01);
    lens.lookAt(x,F.surface,z);
    lens.updateMatrixWorld();
    const ids=[];
    shell.parent.updateRamp(lens,(mesh,matrix)=>ids.push([mesh.name,...matrix.elements]));
    assert.equal(skin,shell.geometry);
    assert.equal(leaf,doors.geometry);
    return ids;
  }
  const full=capture(0,6500,0);
  assert.equal(full.length,locations.length*5);
  assert.equal(capture(4500,F.surface+70,4500).length,0);
  const [x,z]=toSite(F,locations[0]);
  assert.equal(capture(x,F.surface+130,z).length,5);
  assert.deepEqual(capture(0,6500,0),full);
});
