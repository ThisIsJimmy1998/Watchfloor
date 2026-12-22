// Registering a picture to the real berths. The rules hold a requirement's point (its latitude and longitude in the exercise) and
// never change it. Two of the points at Yulin lie farther from the real piers than the requirement's own frame reaches: the
// east pier's is a mile up the valley behind the quay, the submarine piers' a mile south of the middle of the base. The scene stands on the real
// piers (yulin-plan.js STANDS), and a sensor told to look at the point looks at the piers instead: the aim is carried by the
// same vector within NEAR of the point and by less and less beyond it, to nothing at FAR, so that steering off the target is smooth and
// everywhere else the picture is of the ground it is aimed at. An aircraft's free look is not carried: it sees the world where it is.
import {registered} from './yulin-plan.js';
import {toLocal, toGeo} from './world-frame.js';

export const NEAR = 3000, FAR = 13500;                  // metres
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
function carried(world, at) {
  let east = 0, south = 0;
  for (const pir of world?.pirs || []) {
    const by = offsetOf(pir);
    if (!by) continue;
    const p = toLocal(pir, at), f = Math.max(0, Math.min(1, (FAR - Math.hypot(p.x, p.z)) / (FAR - NEAR))), w = f * f * (3 - 2 * f);
    east += by.x * w; south += by.z * w;
  }
  return east || south ? toGeo(at, east, south) : at;
}
// The view with its aim on the real ground (the same view where nothing is moved). `registered` marks one already carried.
export function aimedAt(world, view) {
  if (view.free || !view.at || view.registered) return view;
  const at = carried(world, view.at);
  return at === view.at ? view : {...view, registered: true, at, ...(view.flare ? {flare: carried(world, view.flare)} : {})};
}
