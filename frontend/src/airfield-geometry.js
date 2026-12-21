// Fixed works standing on level airfield ground. Keep the entire shell on
// raised decks, suspended fittings and structures below the local datum.
import * as THREE from 'three';

function aboveGround(shape) {
  const normals = shape.attributes.normal;
  shape.setIndex(Array.from(shape.index.array).filter(i => normals.getY(i) !== -1));
  return shape.toNonIndexed();
}

const box = aboveGround(new THREE.BoxGeometry());
const drum = aboveGround(new THREE.CylinderGeometry(1, 1, 1, 16));
const post = aboveGround(new THREE.CylinderGeometry(1, 1, 1, 6));

export function onAirfield(d, turn, build) {
  const original = {box: d.box, cyl: d.cyl, pole: d.pole};
  d.box = (x, z, l, w, h, paint, y = 0, yaw = 0) => y === 0 && d.level === 0 && h > 0
    ? d.put(box, paint, x, h / 2, z, l, h, w, yaw)
    : original.box(x, z, l, w, h, paint, y, yaw);
  for (const [name, geometry] of [['cyl', drum], ['pole', post]]) {
    d[name] = (x, z, r, h, paint, y = 0) => y === 0 && d.level === 0 && h > 0
      ? d.put(geometry, paint, x, h / 2, z, r, h, r)
      : original[name](x, z, r, h, paint, y);
  }
  try {
    return d.in(0, 0, turn, build);
  } finally {
    Object.assign(d, original);
  }
}
