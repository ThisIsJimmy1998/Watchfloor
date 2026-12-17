import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frameFor,toLocal} from '../src/world-frame.js';
import {coastField} from '../src/world-ground.js';
import {elevations,shoreInset} from '../src/regional-relief.js';
import {corridors} from '../src/regional-corridors.js';
import {canopyScale} from '../src/regional-wood.js';
import {roadside,roadDistance,villageMesh} from '../src/regional-village.js';
import {cityMaterial} from '../src/city-build.js';
import {world} from './helpers.js';

const place={lat:15.379,lon:120.227}, frame=frameFor(world,place), p=toLocal(frame,place);
const field=coastField(frame,p.x,p.z);
field.relief=elevations(frame,field);
const i=28,j=18, home=world.bases.BASA, houses=roadside(frame,field,i,j,[],home);

test('the same hillside plots stand at grade clear of lanes and the edge of the map water',()=>{
  assert.ok(houses.length>90);
  const reserved=corridors(frame,(i+.5)*768,(j+.5)*768,768);
  const seen=new Set();
  for(const {x,z,l,w,h} of houses) {
    assert.ok(shoreInset(frame,field,x,z)<-15 && !reserved(x,z,8));
    assert.ok(roadDistance(x,z)>.5*Math.hypot(l,w)+5);
    assert.ok(field.relief.heightAt(x,z)>55);
    assert.ok(l>8 && w>5 && h>3);
    const id=x+'/'+z;
    assert.ok(!seen.has(id));
    seen.add(id);
  }
  assert.deepEqual(houses,roadside(frame,field,i,j,[],home));
  assert.deepEqual(roadside(frame,field,i,j,[[i*768,j*768,(i+1)*768,(j+1)*768]],home),[]);
});

test('dwellings meet the underlying surface and recover their exact height after changing the view',()=>{
  const material=cityMaterial({value:0});
  const mesh=villageMesh(houses,field,material),view=canopyScale();
  const focus={x:houses[0].x,z:houses[0].z,alt:680};
  const attr=mesh.geometry.attributes.position;
  assert.ok(attr.count>=houses.length*42);
  assert.ok(attr.array.every(Number.isFinite));
  view.prepare(focus,focus,.4);
  mesh.userData.zoom(view);
  assert.ok(mesh.visible);
  const initial=attr.array.slice();
  const y=field.relief.heightAt(focus.x,focus.z)+3.02;
  assert.ok(Math.abs(attr.getY(0)-y-houses[0].h)<.001);
  view.prepare(focus,focus,10);
  mesh.userData.zoom(view);
  assert.equal(mesh.visible,false);
  assert.ok(attr.getY(0)<y);
  view.prepare(focus,focus,.4);
  mesh.userData.zoom(view);
  assert.deepEqual(attr.array,initial);
  mesh.geometry.dispose();
  material.dispose();
});
