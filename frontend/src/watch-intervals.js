const PERIOD = 45;
const EPSILON = 1e-9; // Match the playback clock at fractional frame boundaries.

// blockAt(t) returns the active or next pause, ordered by start time.
// Query again after each callback, which can change the rest of this frame.
export function advanceWatch(elapsed, from, to, highWater, blockAt, callback) {
  let cursor = Math.max(from, highWater ?? from);
  if (!(to > cursor)) return elapsed;
  while (cursor < to || elapsed === PERIOD) {
    // Recover the interval's origin instead of summing rounded frame deltas.
    const start = cursor - elapsed;
    const due = elapsed === PERIOD ? cursor : start + PERIOD;
    const pause = blockAt(cursor);
    if (pause && (pause.untilClose || pause.end > cursor) && pause.t <= Math.min(to, due + EPSILON)) {
      // When a tick coincides with a pause, hold it until service resumes.
      if (pause.t > cursor) elapsed = due - pause.t <= EPSILON ? PERIOD : pause.t - start;
      if (pause.untilClose || pause.end > to) return elapsed;
      cursor = pause.end;
    } else {
      if (due - to > EPSILON) return to - start;
      cursor = Math.abs(due - to) <= EPSILON ? to : due;
      callback(cursor);
      elapsed = 0;
    }
  }
  return elapsed;
}
