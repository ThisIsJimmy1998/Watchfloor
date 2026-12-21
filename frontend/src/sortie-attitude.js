// Visual attitude only. The programme still supplies every position and heading.
import {AIRFRAMES, WING_DELAY, sortiePose} from './sorties.js';

const RAD = Math.PI / 180;
function smooth(x, start, end) {
  const u = Math.max(0, Math.min(1, (x - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

export function sortieAttitude(a, spot, sortie, t) {
  if (!sortie || !['roll', 'air', 'landing'].includes(a.phase)) return {pitch: 0, bank: 0, gear: 1};
  const count = sortie.slots.length, jet = count === 2, wing = sortie.slots.indexOf(a.slot);
  const air = AIRFRAMES[count], delay = wing * WING_DELAY;
  const lift = sortie.off + air.unstick / air.push + delay, touch = sortie.on + delay;
  const rotation = (jet ? 8 : 6) * RAD, flare = rotation / 2;
  if (a.phase === 'roll') return {pitch: rotation * smooth(t - lift, jet ? -3.5 : -4, 0), bank: 0, gear: 1};
  if (a.phase === 'landing') return {pitch: flare * (1 - smooth(t - touch, 0, 4)), bank: 0, gear: 1};

  // Sample the watch clock, including the changing lag as the pair closes
  // up. Sum segment lengths so a tight corner cannot erase forward speed.
  // Wrap each heading change separately across the +/-180 degree seam.
  const second = Math.floor(t), fraction = t - second;
  let prev = sortiePose(sortie, wing, second - 6, spot);
  let rise = 0, distance = 0, turn = 0, weight = 0;
  for (let i = -5; i <= 7; i++) {
    const next = sortiePose(sortie, wing, second + i, spot);
    const delta = (next.heading - prev.heading) * RAD;
    // Anchor the samples at whole watch seconds and slide the window
    // between them. A near reversal at the start of final should roll
    // in smoothly as it enters the sampled interval.
    const offset = Math.abs(i - .5 - fraction);
    const w = Math.max(0, 1 - (offset / 6) ** 2) ** 3;
    turn += w * Math.atan2(Math.sin(delta), Math.cos(delta));
    weight += w;
    const duration = Math.min(1, 6.5 - offset);
    rise += duration * (next.y - prev.y);
    distance += duration * Math.hypot(next.u - prev.u, next.v - prev.v);
    prev = next;
  }
  const limit = (jet ? 35 : 25) * RAD;
  // Positive X rotation lowers the starboard (+Z) wing in a right turn.
  const bank = Math.max(-limit, Math.min(limit, Math.atan((distance / 12) * (turn / weight) / 9.81)))
    * smooth(a.y, 20, 100);
  const slope = Math.atan2(rise, distance);
  const pitch = Math.min((jet ? 13 : 8) * RAD, slope + 2 * RAD);
  if (t < (lift + touch) / 2) {
    const up = smooth(a.y, 3, 18);
    return {pitch: rotation + (pitch - rotation) * up, bank, gear: 1 - up};
  }
  const final = smooth(t - touch, -6, -1);
  return {pitch: pitch + (flare - pitch) * final, bank, gear: 1 - smooth(a.y, 150, 300)};
}
