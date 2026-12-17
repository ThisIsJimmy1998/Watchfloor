// The viewer can orbit all the way around a diorama. Keep the low,
// water-level angle wherever it fits, easing the orbit over the roofs
// and trees only as the eye moves behind them.
import {MathUtils} from 'three';

// A strong zoom on a close subject used to push the eye straight into
// the hull, photovoltaic tables or turbine legs. Keep the remaining
// magnification optical so image scale at the orbit centre is unchanged.
export function shoreLens(scene, zoom) {
  if (scene !== 'yard' && scene !== 'solar' && scene !== 'wind') return 1;
  return Math.max(1, zoom / 1.95);
}

export function shoreOrbit(group, centre, far, scene) {
  const yard = scene === 'yard';
  const sectors = 72, scale = sectors / (2 * Math.PI);
  const rings = Math.ceil(far * 2) + 2;
  const angles = new Float32Array(sectors * rings);
  // The static scenery is already in the same space as the orbit. Bin
  // its upper profile once. Leave the subject and its apron out so the
  // close view can still swing down to the deck of the boat.
  for (const name of ['Waterfront', 'Coastal foliage']) {
    const p = group.getObjectByName(name)?.geometry.attributes.position;
    if (!p) continue;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) - centre.y;
      if (y <= .09) continue;
      const x = p.getX(i) - centre.x, z = p.getZ(i) - centre.z;
      const r = Math.sqrt(x*x + z*z);
      // The fabrication hall backs right up to the slip. On open
      // shores the first background buildings lie beyond the road.
      if (r > far + .5) continue;
      if (yard ? r < 3.7 && z > -1.95 : name === 'Waterfront' && z > -5.96) continue;
      const sector = (Math.round(Math.atan2(x,z) * scale) + sectors) % sectors;
      const index = sector * rings + Math.floor(r * 2);
      angles[index] = Math.max(angles[index], Math.atan2(y + .076, r) + (yard ? .069 : .053));
    }
  }

  // Give the eye room to pass each object. The small angular shoulders
  // prevent the orbit from abruptly dropping between neighbouring trees.
  const profile = new Float32Array(angles.length);
  for (let i = 0; i < sectors; i++) for (let j = 0; j < rings; j++) {
    const height = angles[i * rings + j];
    if (!height) continue;
    for (let off = -5; off <= 5; off++) {
      const at = ((i + off + sectors) % sectors) * rings + j;
      const fade = 1 - MathUtils.smoothstep(Math.abs(off), yard ? 2 : 1, 5.25);
      profile[at] = Math.max(profile[at], fade * height);
    }
  }

  return (yaw, tilt, distance) => {
    const slot = MathUtils.euclideanModulo(yaw * scale, sectors);
    const i = Math.round(slot), t = slot - i + .5;
    const a = ((i + sectors - 1) % sectors) * rings, b = i % sectors * rings, c = (i + 1) % sectors * rings;
    let left = 0, mid = 0, right = 0;
    for (let j = 0; j < rings; j++) {
      const r = j * .5, k = MathUtils.smoothstep(distance, r * .79 - .27, r);
      left = Math.max(left, profile[a+j] * k);
      mid = Math.max(mid, profile[b+j] * k);
      right = Math.max(right, profile[c+j] * k);
    }
    // Quadratic interpolation avoids a change in speed at a bin edge.
    const floor = mid + (left - mid) * .5 * (1 - t)**2 + (right - mid) * .5 * t*t;
    const tables = scene === 'solar' ? .24 * (1 - MathUtils.smoothstep(distance, 5, 6.7)) : 0;
    return Math.max(tilt, floor, tables);
  };
}
