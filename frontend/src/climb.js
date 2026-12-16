// How high an aircraft is: its climb from the runway to cruising height, and its descent home.
//
// The law and its figures are the exercise's (`asset.climb`, compiled by watchfloor/sentry.py `climb_law`, where
// each type's sources are named). The rate of climb is proportional to the height still to gain, plus a floor:
//     dh/dt = k (H - h) + r_top,   h <= H,
// so an aircraft climbs fastest leaving the runway and ever more slowly as it nears cruise. The solution is
// closed (u = H - h + r_top / k falls as exp(-k t)), so a height is the same function of the time since the climb
// began whatever step the watch is worked out in, and a climb resumed from any height carries on along the same
// curve. A descent is flown at a steady rate (`descent_mps`) so as to reach the runway as the aircraft reaches its
// base; one recalled too close to lose its height that way comes down faster (`fastest_mps`), and over the field
// if it must. Heights are in kilometres, times in seconds. sentry.py `climb_height` is the reference.
//
// An exercise compiled before the law was carried climbs as the rules always had it: to cruise in a straight
// line in ten minutes, and level until it lands.
const OLD_RAMP = 600;

export const lawOf = asset => asset.climb || {cruise_km: asset.cruise_alt_km, ramp: OLD_RAMP};

// The height `seconds` into a climb begun (or resumed) at `fromKm`.
export function climbHeight(law, fromKm, seconds) {
  const top = law.cruise_km;
  const h0 = Math.min(Math.max(fromKm, 0), top);
  if (h0 >= top || !(seconds > 0)) return h0;
  if (law.ramp) return Math.min(top, h0 + top * seconds / law.ramp);
  const H = top * 1000, k = law.k_per_s, end = law.top_mps / k, u0 = H - h0 * 1000 + end, u = u0 * Math.exp(-k * seconds);
  return u <= end ? top : (H + end - u) / 1000;
}
// How long a climb from `fromKm` takes to reach cruise.
export function secondsToCruise(law, fromKm = 0) {
  const top = law.cruise_km, h0 = Math.min(Math.max(fromKm, 0), top);
  if (h0 >= top) return 0;
  if (law.ramp) return (top - h0) / top * law.ramp;
  const H = top * 1000, k = law.k_per_s, end = law.top_mps / k;
  return Math.log((H - h0 * 1000 + end) / end) / k;
}
// The height of an aircraft flying home, `toGo` seconds from its base at its speed: no higher than its climb would
// have it (`climbing`), no higher than a steady descent that lands it on arrival, and no lower than the steepest
// descent from the height it had when it turned for home (`fromKm`, `since` seconds ago) allows. On its base with
// height still to lose it is over the field, coming down at that steepest rate. An exercise compiled before the
// law was carried keeps its height until it lands.
export function homeHeight(law, climbing, fromKm, since, toGo) {
  if (law.ramp) return climbing;
  const steady = law.descent_mps * Math.max(0, toGo) / 1000, steep = fromKm - law.fastest_mps * Math.max(0, since) / 1000;
  return Math.max(0, Math.min(climbing, Math.max(steady, steep)));
}
