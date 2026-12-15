import test from 'node:test';
import assert from 'node:assert/strict';
import {photoRecapHTML} from '../src/photo-recap.js';

const world = {duration:600,assets:[{name:'Unseen subject'}]};
const shot = {alias:'Contact 04',t:120,answer:'Survey vessel',expected:'Survey vessel',
  correct:true,quality:.818,source:'Blue 01',mode:'EO'};

test('photo highlights count checks and distinct matches up to the replay time', () => {
  const rows=[{...shot,t:300,quality:1,source:'Future camera'}, shot,
    {...shot,t:100,quality:.5}, {...shot,t:42,quality:.65,answer:'Shipyard',expected:'Shipyard'},
    {...shot,t:40,quality:.63,answer:'Boat repair yard',expected:'Boat repair yard'},
    {...shot,t:85,correct:false,quality:.2}];
  const saved=structuredClone(rows);
  const html=photoRecapHTML(world,120,rows);
  assert.match(html,/4 of 5<\/b> correct/);
  assert.match(html,/2<\/b> subject types identified/);
  assert.match(html,/82%<\/b><span>Clarity/);
  assert.match(html,/Survey vessel<\/strong>Contact 04 · Blue 01 · EO · 00:02:00 UTC/);
  assert.doesNotMatch(html,/Unseen subject|Future camera/);
  assert.deepEqual(rows,saved);
  assert.match(photoRecapHTML(world,300,rows),/Future camera/);
  assert.equal(photoRecapHTML(world,120,rows),html);
});

test('a clear missed shot shows the observed alias without revealing the correct answer', () => {
  const html=photoRecapHTML(world,600,[shot,{...shot,correct:false,t:130,quality:.95,
    alias:'Contact <42>',expected:'Hidden answer',source:'<b>Blue & red</b>',mode:'"EO"'}]);
  assert.match(html,/95%<\/b>/);
  assert.match(html,/Contact &lt;42&gt;.*Identification missed/);
  assert.match(html,/&lt;b&gt;Blue &amp; red&lt;\/b&gt; · &quot;EO&quot;/);
  assert.doesNotMatch(html,/Hidden answer|<42>|<b>Blue/);
  assert.match(html,/1 of 2<\/b> correct/);
  assert.match(html,/1<\/b> subject type identified/);
});

test('unscored checks still count and an empty recap always offers the roll', () => {
  const empty=photoRecapHTML(world,0,[shot]);
  assert.match(empty,/Check a photo match/);
  assert.match(empty,/<button type="button" data-open-roll="true">Open photo roll/);
  assert.doesNotMatch(empty,/Clearest frame|Survey vessel/);
  const legacy=photoRecapHTML(world,600,[{...shot,quality:undefined},{...shot,quality:NaN}]);
  assert.match(legacy,/2 of 2<\/b> correct/);
  assert.doesNotMatch(legacy,/Clearest frame|NaN/);
});
