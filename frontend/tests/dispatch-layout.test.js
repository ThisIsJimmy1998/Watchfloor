import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css = readFileSync(new URL('../src/immersive.css', import.meta.url), 'utf8');

test('the chart and both task steps fit the visible viewport on short screens', () => {
  assert.match(css, /\.wf-shell\s*\{\s*height:\s*100dvh\s*;/, 'no fixed minimum can push playback below the screen');
  const start = css.indexOf('@media(max-height:570px)');
  assert.notEqual(start, -1, 'short-screen rules cover landscape screens');
  const short = css.slice(start,css.indexOf('\n}',start));
  const rule = selector => {
    const match = short.split('}').find(block => block.split('{').at(-2)?.includes(selector));
    assert.ok(match,selector);
    return match.split('{').at(-1);
  };
  for (const selector of ['.wf-modal-layer:has(> .wf-dispatch)', '.is-assigning .wf-space']) {
    assert.match(rule(selector),/position:\s*fixed/);
    assert.match(rule(selector),/height:\s*100dvh/);
  }
  for (const selector of ['.wf-modal.wf-dispatch', '.wf-pick-area .wf-stop-list']) {
    assert.match(rule(selector),/overscroll-behavior:\s*contain/);
    assert.match(rule(selector),/scroll-padding-block:\s*[1-9]/);
  }
});
