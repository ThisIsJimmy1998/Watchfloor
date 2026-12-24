// Loaded only by the isolated --smoke-test window and the player integration
// test. Inspect a copy of each reply, leaving the game's own decoder intact.
(() => {
  const fetch = window.fetch.bind(window);
  const context = HTMLCanvasElement.prototype.getContext;
  const samples = new Map();
  let launched = false, globe = 0, failed = '', result = '';

  HTMLCanvasElement.prototype.getContext = function(type, ...args) {
    if (/webgl/i.test(type)) {
      failed = 'A canvas requested ' + type;
      return null;
    }
    return context.call(this, type, ...args);
  };

  function inspect(packet, raw) {
    const {seq, width, height, depth, presentation, objects} = packet;
    const pixels = width * height;
    if (presentation !== 2 || !depth || !objects?.length || !seq ||
        raw.byteLength !== 4 + pixels * 8 || new DataView(raw).getUint32(0, true) !== seq)
      return 'Unexpected renderer reply';
    const rgb = new Uint32Array(raw, 4, pixels);
    const metres = new Float32Array(raw, 4 + 4 * pixels, pixels);
    let nearest = Infinity, farthest = 0, count = 0;
    const colours = new Set();
    for (let i = 0; i < pixels; i += Math.max(1, Math.floor(pixels / 8192))) {
      const z = metres[i];
      if (!Number.isFinite(z) || z < 0) return 'Invalid depth';
      if (!z || !(rgb[i] >>> 24)) continue;
      nearest = Math.min(nearest, z);
      farthest = Math.max(farthest, z);
      if (colours.size < 16) colours.add(rgb[i] & 0xffffff);
      count++;
    }
    if (count < 32 || farthest <= nearest) return 'Missing or flat depth';
    if (colours.size < 8) return 'Missing or flat colour';
    return '';
  }

  window.fetch = async (path, options) => {
    const response = await fetch(path, options);
    if (path === '/api/unreal/frame' && response.ok) {
      const packet = JSON.parse(options.body);
      const kind = packet.globe ? 'globe' : packet.sensor ? 'sensor' : null;
      if (kind) {
        const problem = inspect(packet, await response.clone().arrayBuffer());
        samples.set(packet.seq, {kind, problem});
        if (samples.size > 32) samples.delete(samples.keys().next().value);
      }
    }
    return response;
  };

  window.watchfloorSmoke = () => {
    if (failed) return 'FAIL ' + failed;
    if (result) return result;
    const test = window.CA?.test;
    if (!test?.world()?.satellites?.length) return 'Waiting for the watch';
    if (!launched) {
      launched = true;
      test.skip();
      test.pause();
    }
    if (!globe) {
      const canvas = document.querySelector('canvas[data-renderer="unreal"]');
      const seq = Number(canvas?.dataset.frame);
      const frame = samples.get(seq);
      if (frame?.kind !== 'globe' || !test.state().nativeGlobe)
        return canvas?.dataset.error || 'Waiting for globe';
      if (frame.problem) return 'FAIL Globe · ' + frame.problem;
      globe = seq;
      test.seek(51);
      test.openCamera('RQ170-1');
    }
    const stats = test.sensor()?.stats();
    const frame = samples.get(stats?.nativeSample);
    if (frame?.kind !== 'sensor' || !stats.nativeSettled)
      return stats?.nativeError || 'Waiting for aircraft camera';
    if (frame.problem) return 'FAIL Aircraft · ' + frame.problem;
    result = 'PASS Unreal globe frame ' + globe + ' and aircraft frame ' + stats.nativeSample;
    return result;
  };
})();
