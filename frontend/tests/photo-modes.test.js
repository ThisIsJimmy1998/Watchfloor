import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {acceptsMode,filterLabel,modesFor,renderMode,rosterSensor} from '../src/photo-modes.js';

const scenario=JSON.parse(readFileSync(new URL('../../watchfloor/data/scenario_scs.json',import.meta.url),'utf8'));
const camera={side:'blue',kind:'aircraft',route:[{t:0}]};

test('every camera has exactly its original scenario label despite stale slot hints',()=>{
  const {airborne_assets,satellites}=scenario;
  assert.deepEqual([airborne_assets.length,satellites.length],[5,8]);
  for(const {id,type,sensor} of airborne_assets) {
    const asset={...camera,id:'legacy',sensor:'RF',roster:{id,type}};
    assert.deepEqual(modesFor(asset),[sensor]);
    const restored={...asset,kind:'drone',roster:{id:id.replace('-','-0'),type}};
    assert.equal(rosterSensor(restored),sensor);
    assert.equal(asset.sensor,'RF');
  }
  for(const {id,sensor} of satellites) {
    const asset={...camera,kind:'satellite',id,sensor:'RF'};
    assert.deepEqual(modesFor(asset),[sensor]);
  }
});

test('unsupported cameras cannot gain a filter through saved hints',()=>{
  const {id,type}=scenario.airborne_assets[0];
  const known={...camera,roster:{id,type},sensor:'EO'};
  for(const asset of [null, camera, {...known,route:[]}, {...known,side:'red'},
    {...known,roster:{id,type:'Other'}}, {...known,kind:'satellite',id:'unknown'}]){
    assert.deepEqual(modesFor(asset),[]);
    assert.equal(rosterSensor(asset),null);
  }
});

test('RADAR keeps its own label and shares only the monochrome art and legacy brief option',()=>{
  assert.deepEqual(['EO','SAR','RADAR'].map(filterLabel),['EO (color)','SAR (monochrome)','RADAR (monochrome)']);
  assert.deepEqual(['EO','SAR','RADAR'].map(renderMode),['EO','SAR','SAR']);
  assert.ok(acceptsMode(['EO','SAR'],'RADAR'));
  assert.ok(acceptsMode(['RADAR'],'RADAR'));
  assert.ok(acceptsMode(['RF'],'RF'));
  assert.equal(acceptsMode(['EO'],'RADAR'),false);
  assert.equal(acceptsMode(['RADAR'],'SAR'),false);
  assert.equal(acceptsMode(['SAR'],'EO'),false);
  assert.equal(acceptsMode(undefined,'SAR'),false);
});
