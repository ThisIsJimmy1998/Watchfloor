import test from 'node:test';
import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {withFrameDeadline} from '../src/native-view.js';

test('the Unreal request drops timeout and close handlers after a completed sample', async () => {
  const owner = new AbortController();
  const signal = await withFrameDeadline(owner.signal, 500, signal => signal);
  assert.equal(getEventListeners(owner.signal, 'abort').length, 0);
  owner.abort();
  assert.equal(signal.aborted, false);
  await assert.rejects(withFrameDeadline(owner.signal, 500, () => assert.fail('closed view submitted a frame')),
    {name:'AbortError'});
});

test('the Unreal request discards late replies after camera close or timeout', async () => {
  const owner = new AbortController();
  const pending = withFrameDeadline(owner.signal, 500, () => 'stale');
  owner.abort();
  await assert.rejects(pending, {name:'AbortError'});
  const next = new AbortController();
  await assert.rejects(withFrameDeadline(next.signal, 5, signal => new Promise(resolve => {
    signal.addEventListener('abort', () => resolve('late'));
  })), {name:'TimeoutError'});
  assert.equal(next.signal.aborted, false);
  assert.equal(getEventListeners(next.signal, 'abort').length, 0);
});
