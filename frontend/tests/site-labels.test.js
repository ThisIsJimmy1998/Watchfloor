import test from 'node:test';
import assert from 'node:assert/strict';
import {cueLabel} from '../src/site-layer.js';

const locate = (x,y,list,w=1024) => cueLabel(x, y, 'PIR-2b · Priority 1 · ESTIMATE', '185° 13 kt · within 37 km · LTIOV 0730Z', w, 660, list);

test('separate labels at coincident fixed and moving cues without covering the panel', () => {
  for (const width of [1024, 1280, 1366, 1920]) {
    const x = width * .25, panel = {left:width-370, right:width, cy:300, half:160, hud:true};
    const fixed = cueLabel(x, 277, 'PIR-2 · Priority 1', 'LTIOV 0730Z', width,660,[panel]);
    for(const delta of [0,7,-4]) {
      const other=locate(x-4,277+delta,[panel, fixed],width);
      assert.ok(other.left>=0 && other.right<panel.left);
      assert.ok(other.left>=fixed.right || other.right<=fixed.left || Math.abs(other.cy-fixed.cy)>32);
    }
  }
});

test('off-centre, crowded or hidden map labels stay within the viewport', () => {
  assert.equal(locate(1010,301,[]).side,-1);
  assert.equal(locate(1,12,[]).side,1);
  assert.equal(locate(0,12,[],30),undefined);
  assert.ok(locate(160,150,[],320).compact);
});
