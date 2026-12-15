import {Color} from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {detailedModel} from '../src/models.js';
import {vesselClass} from '../src/vessel-class.js';
import {redFlight,redSurface} from '../src/red-fleet.js';
import {photoSubjects} from '../src/photo-subjects.js';

const manifest=JSON.parse(readFileSync(new URL('../../watchfloor/data/continuous_scenario.json',import.meta.url)));
const fleet=manifest.fleet.filter(a=>a.side==='red').flatMap(a=>
  Array.from({length:a.count},(_,i)=>({kind:a.kind,side:'red',id:a.prefix+'-'+String(i+1).padStart(2,'0')})));

test('all five Red air contacts use single fighter artwork, never the Blue camera or passenger meshes',()=>{
  const air=fleet.filter(a=>a.kind==='aircraft');
  assert.equal(air.length,5);
  assert.equal(air.filter(a=>redFlight(a)==='kestrel').length,3);
  assert.equal(air.filter(a=>redFlight(a)==='morrow').length,2);
  for(const asset of air){
    const model=detailedModel(asset);
    assert.equal(model.name,'Red fighter');
    assert.equal(model.children.length,1);
    assert.equal(model.children[0].userData.variant,redFlight(asset));
    assert.equal(model.getObjectByName('glazing'),undefined);
    assert.equal(redFlight({...asset,side:'blue'}),null);
    assert.equal(redFlight({...asset,side:'neutral'}),null);
  }
});

test('four Red surface contacts have flush slate afterdecks, distinct from service boats and cargo traffic',()=>{
  const ships=fleet.filter(a=>a.kind==='ship');
  assert.equal(ships.length,10);
  const grey=ships.filter(a=>redSurface(vesselClass(a)));
  assert.deepEqual(grey.map(a=>a.id),['R-SURF-01','R-SURF-05','R-SOUTH-01','R-SOUTH-04']);
  for(const ship of ships){
    const art=detailedModel(ship), type=vesselClass(ship);
    const deck=art.getObjectByName('Afterdeck');
    assert.equal(!!deck,redSurface(type));
    if(!deck)continue;
    assert.equal(deck.parent.parent.name.toLowerCase(),type);
    assert.equal(art.getObjectByName('Cargo hoist'),undefined);
    assert.equal(art.getObjectByName('Survey gantry'),undefined);
    assert.equal(deck.userData.assetId,ship.id);
    const {position,color}=deck.geometry.attributes;
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(position.array.every((n,i)=>i%3!==1 || Math.abs(n)<.01));
    assert.ok(deck.material.roughness>.8 && deck.material.metalness<.1);
    assert.ok(color.array.every(channel=>channel>.035 && channel<.12));
    const paint=art.getObjectByName('Painted metal').geometry.attributes.color;
    const fadedRed=new Color(0xa64c42);
    let cloth=0;
    for(let i=0;i<paint.count;i++){
      if(Math.abs(paint.getX(i)-fadedRed.r)<1e-6 &&
         Math.abs(paint.getY(i)-fadedRed.g)<1e-6 &&
         Math.abs(paint.getZ(i)-fadedRed.b)<1e-6) cloth++;
    }
    assert.ok(cloth>0);
  }
});

test('a flight cycles through visible art without creating a fighter or revealing hidden ships',()=>{
  const world={assets:fleet,pirs:manifest.pirs};
  const sources=['R-CARGO-01','R-AIR-02','R-SOUTH-01','R-AIR-01','R-SURF-01'];
  const frames=new Map(sources.map(id=>[id,{alias:'Existing contact'}]));
  const selected=photoSubjects(world,frames,{arrived:true,pirId:'PIR-01'});
  assert.equal(selected.keys().next().value,'R-SURF-01');
  assert.deepEqual(new Set(selected.keys()),new Set(sources));
  assert.equal(photoSubjects(world,frames,{arrived:true,pirId:'PIR-05'}).keys().next().value,'R-AIR-02');
  const shipOnly=new Map([...frames].filter(([id])=>!id.startsWith('R-AIR')));
  assert.deepEqual(new Set(photoSubjects(world,shipOnly,{arrived:true,pirId:'PIR-05'}).keys()),new Set(shipOnly.keys()));
});

test('the Red hulls have distinct superstructures and leave the service ship designs untouched',()=>{
  const sample=id=>detailedModel({id,kind:'ship',side:'red'});
  const painted=group=>group.getObjectByName('Painted metal').geometry.getAttribute('position');
  const onyx=sample('R-SURF-01'),ember=sample('R-SOUTH-01'),civilian=sample('R-SURF-02');
  assert.ok(painted(onyx).count>painted(civilian).count);
  const tenders=ember.getObjectByName('Painted metal').geometry.getAttribute('color');
  assert.ok(Array.from({length:tenders.count},(_,i)=>i).some(i=>
    tenders.getX(i)>.55 && tenders.getY(i)<.12 && tenders.getZ(i)<.04));
  assert.ok(onyx.getObjectByName('Onyx').scale.z<ember.getObjectByName('Ember').scale.z);
  assert.equal(civilian.getObjectByName('Onyx').scale.z,.62);
});
