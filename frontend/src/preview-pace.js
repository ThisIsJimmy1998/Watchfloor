// Live sensor pacing. A WebGL draw can return long before it reaches the
// screen. Poll one fence from the normal animation loop, never wait on the
// main thread, and let the next frame use the newest simulation and input.
const STEPS = [1,.86,.72,.60,.50,.42,.35,.30];

export function previewPace(gl, balanced = false) {
  let fence = null, start = 0, waiting = false, active = false;
  let level = -1, slow = 0, fast = 0, floor = 0, preferred = 0, ceiling = 0, cost = 0;
  let recoveryTime = 0;
  function release() {
    if (fence) gl.deleteSync(fence);
    fence = null;
    waiting = false;
  }

  // Only change sizes after a run of comparable frames. This avoids
  // reallocating every offscreen target in response to timing noise.
  function sample(ms) {
    cost = .75 * (cost || ms) + .25 * ms;
    if (!active) return;
    // Metal may report the fence one refresh late during a tile upload.
    // Below the usual moving resolution, require sustained pressure
    // before thinning again. Keep the emergency steps for slow devices.
    const constrained = !balanced && level >= preferred;
    slow = ms > (constrained ? 44 : 43) ? slow + 1 : 0;
    // At 120 Hz, a 30 fps stream can alternate 25 and 42 ms.
    // Recover from emergency scaling on sustained throughput, without
    // demanding eighteen consecutive perfectly timed refreshes.
    const recovering = !balanced && level > preferred;
    if (ms < (recovering ? 48 : 25)) {
      fast++;
      recoveryTime += ms;
    } else fast = recoveryTime = 0;
    if (slow >= (constrained && ms<75 ? 3 : 2)) {
      const limit = level < preferred ? preferred : floor;
      level = Math.min(limit,level+(ms>85 ? 2 : 1));
      slow = fast = recoveryTime = 0;
    } else if (fast >= 18) {
      if (!recovering || recoveryTime <= 34 * fast) level = Math.max(ceiling,level-1);
      fast = recoveryTime = 0;
    }
  }
  function ready(now) {
    if (!waiting) return true;
    const elapsed = now-start;
    if (fence && elapsed < 1500 &&
        gl.clientWaitSync(fence,0,0) === gl.TIMEOUT_EXPIRED) return false;
    // Even a multi-second frame should back off on a slow machine. Ignore
    // long interruptions and bound the influence of one compilation stall.
    if (!globalThis.document?.hidden && elapsed < 8000) sample(Math.min(250,elapsed));
    release();
    return true;
  }
  function submitted(from, moving) {
    release();
    start = from;
    active = moving;
    waiting = true;
    if (gl?.fenceSync && !gl.isContextLost()) {
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if (fence) gl.flush();
    }
  }
  function scale({width,height}, moving) {
    if (!moving) return 1;
    const pixels = width*height;
    const tier = cap => {
      const index = STEPS.findIndex(k => pixels*k*k <= cap);
      return index === -1 ? STEPS.length-1 : index;
    };
    ceiling = balanced ? tier(950000) : 0;
    // Keep enough samples to follow a moving subject on small screens.
    floor = Math.max(ceiling,tier(balanced ? 210000 : 320000));
    preferred = balanced ? floor : Math.min(floor,tier(600000));
    if (level < 0) level = tier(balanced ? 640000 : 1450000);
    level = Math.min(floor, Math.max(ceiling, level));
    return STEPS[level];
  }
  // How much of the finest shading a frame is worth (1 all of it, .5, 0): what a machine that falls behind gives up
  // before the picture gets much coarser. A still picture has all of it, unless the player asked for the balanced one.
  function detail(moving) {
    const most = balanced ? .5 : 1;
    if (!moving || level < 0) return most;
    const behind = level - ceiling;
    return Math.min(most, behind <= 0 ? 1 : behind < 3 ? .5 : 0);
  }
  return {ready,submitted,scale,detail,dispose:release,get cost(){return cost;}};
}
