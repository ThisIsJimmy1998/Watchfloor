import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css = readFileSync(new URL('../src/immersive.css', import.meta.url), 'utf8');

test('both task steps use the viewport below the chart minimum height', () => {
  const [,minimum] = css.match(/\.wf-shell\s*\{\s*height:\s*max\((\d+)px,\s*100dvh\)/);
  const start = css.indexOf('@media(max-height:' + minimum + 'px)');
  assert.notEqual(start, -1, 'short-screen rules cover the full gap below the chart minimum');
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
