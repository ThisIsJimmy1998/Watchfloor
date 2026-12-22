// Registering a picture to the real berths. The rules hold a requirement's point (its latitude and longitude in the exercise) and
// never change it. Two of the points at Yulin lie farther from the real piers than the requirement's own frame reaches: the
// east pier's is a mile up the valley behind the quay, the submarine piers' a mile south of the middle of the base. The scene stands on the
// real piers (yulin-plan.js STANDS), and a picture of the point is a picture of them.
//
// It is the ground that is brought to the point, not the aim that is carried off it. The picture has two frames (world-frame.js): the
// rules' own, in which the aim, the sun, the cloud and its shadow, the laser and the evidence are worked out as if nothing were moved,
// and for the ground, the ships and what stands on it one whose origin is shifted so that the real berths have the rule's point's own coordinates.
// So the cloud over a berth in the picture is the cloud the rule counts over it.
//
// The shift is whole within NEAR of the point, dies away beyond it in STEPS and is nothing at FAR, so that a sensor steered off the
// target comes back to true ground. An aircraft's free look is not shifted: it sees the world where it is, and is pointed at the berths (trueAim).
import {registered} from './yulin-plan.js';
import {toLocal, toGeo, frameAt} from './world-frame.js';

export const NEAR = 3000, FAR = 6900, STEPS = 16;       // metres; the two points are fourteen kilometres apart, so one shift is in force at a time
// Where the scene of a requirement stands. (What has left its site, a requirement's second part, is where it truly is.)
export function standsAt(pir, truth) {
  const r = !pir.of && registered(pir);
  return r ? toGeo(r.at, r.east, r.south) : truth;
}
// How far, in metres east and south, a requirement's scene stands from its point: null where it is not moved.
export function offsetOf(pir) {
  const r = !pir.of && registered(pir);
  if (!r) return null;
  const at = standsAt(pir), d = toLocal(pir, at);
  return Math.hypot(d.x, d.z) > 5 ? d : null;
}
// The requirement whose shift is in force at an aim, and how many of the STEPS of it: null on ground that is not moved.
function shiftAt(world, at) {
  for (const pir of world?.pirs || []) {
    const by = offsetOf(pir);
    if (!by) continue;
    const p = toLocal(pir, at), f = Math.max(0, Math.min(1, (FAR - Math.hypot(p.x, p.z)) / (FAR - NEAR))), steps = Math.round(STEPS * f * f * (3 - 2 * f));
    if (steps) return {pir, east: by.x * steps / STEPS, south: by.z * steps / STEPS, steps};
  }
  return null;
}
// The frame the ground of a picture is drawn in: the picture's own, or that one shifted.
let last = null;
export function groundFrame(world, frame, view) {
  const s = !view.free && view.at && shiftAt(world, view.at);
  if (!s) return frame;
  const id = `${frame.id}~${s.pir.id}/${s.steps}`;
  if (last?.id === id && last.of === frame && last.pir === s.pir) return last.frame;
  // (the origin that gives the real place the coordinates the point has in the picture's own frame, to a centimetre)
  const want = toLocal(frame, s.pir), there = toGeo(s.pir, s.east, s.south);
  let at = toGeo(frame, s.east, s.south);
  for (let i = 0; i < 3; i++) { const got = toLocal(at, there); at = toGeo(at, got.x - want.x, got.z - want.z); }
  last = {id, of: frame, pir: s.pir, frame: frameAt(at.lat, at.lon, id)};
  return last.frame;
}
// The real ground a sensor told to look at `at` is shown: where a turret's free look must point to keep it in sight.
export function trueAim(world, at) {
  const s = shiftAt(world, at);
  return s ? {...at, ...toGeo(at, s.east, s.south)} : at;
}
