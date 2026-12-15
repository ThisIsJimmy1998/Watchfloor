import test from 'node:test';
import assert from 'node:assert/strict';
import {photoName,earlierExposures,canAnalyzeArtwork,PHOTO_ART_REVISION} from '../src/photo-history.js';

const previousExposure=(rows,shot)=>earlierExposures(rows,shot)[0];
const shot = (id, t=123, alias='Contact 06') => ({shotId:id,mode:'EO',t,alias});

test('paused exposures compare backwards, even with a different subject in between',()=>{
  const rows=[shot('third'),shot('second'),shot('first',123,'Other'),shot('original',122)];
  assert.equal(previousExposure(rows,rows[0]),rows[1]);
  assert.deepEqual(earlierExposures(rows,rows[0]),[rows[1],rows[3],rows[2]]);
  assert.equal(previousExposure(rows,rows[1]),rows[3]);
  assert.equal(previousExposure(rows,rows[3]),undefined);
  assert.equal(previousExposure(rows,{...shot('evicted'),archived:true}),rows[3]);
  assert.equal(previousExposure(rows,{...shot('',122),archived:true}),undefined);
  assert.equal(previousExposure(rows,shot('failed')),rows[0]);
});

test('output names are unique for retakes from UUIDs and the file browser fallback',()=>{
  const names=['12345-aaaaaaa11','12345-bbbbbbb22','session-1','session-2'].map(id=>photoName(shot(id)));
  assert.equal(new Set(names).size,4);
  assert.equal(photoName(shot('xyz',86400)),'Watchfloor-Contact-06-EO-240000Z-xyz');
  assert.match(photoName(shot('../!?',0,'A/B')),/^Watchfloor-A-B-EO-000000Z$/);
});


test('only archived artwork with a potentially different answer loses the matching action',()=>{
  const old=Object.freeze(shot('old'));
  const recent={...shot('recent'),artRevision:PHOTO_ART_REVISION};
  const changed=[
    ...['R-SURF-01','R-SURF-03','R-SURF-04','R-SURF-05','R-SURF-06',
      'R-SOUTH-01','R-SOUTH-03','R-SOUTH-04'].map(id=>({id,kind:'ship'})),
    {id:'R-AIR-01',kind:'aircraft'},{id:'R-PATROL-01',kind:'aircraft'},
    {id:'COAST-1',kind:'shore',theme:'yard'}
  ];
  const same=[{id:'R-SURF-02',kind:'ship'},{id:'R-SOUTH-02',kind:'ship'},
    {id:'R-CARGO-01',kind:'transport'},{id:'R-LOG-01',kind:'logistics'},
    {id:'COAST-2',kind:'shore',theme:'solar'},{id:'COAST-3',kind:'shore',theme:'wind'}];
  for(const asset of changed){
    assert.equal(canAnalyzeArtwork(old,asset),false,asset.id);
    assert.equal(canAnalyzeArtwork({...old,artRevision:'1'},asset),false,asset.id);
  }
  for(const asset of same)assert.ok(canAnalyzeArtwork(old,asset),asset.id);
  for(const asset of [...changed,...same])assert.ok(canAnalyzeArtwork(recent,asset),asset.id);
  assert.deepEqual(earlierExposures([recent,old],recent),[old]);
});
