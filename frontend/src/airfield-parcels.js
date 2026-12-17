// A district can meet an older one at any angle. Four projections tell us
// whether a whole building fits between the roads, including its corners.
// The short blocks share the same small spatial index as their houses.
export function parcels() {
  const cells = new Map(), pitch = 80;
  function footprint(x, z, dx, dz, length, width, street = false) {
    const halfX = Math.abs(dx) * length + Math.abs(dz) * width;
    const halfZ = Math.abs(dz) * length + Math.abs(dx) * width;
    return {x, z, dx, dz, length, width, street,
      left: Math.floor((x - halfX) / pitch), right: Math.floor((x + halfX) / pitch),
      near: Math.floor((z - halfZ) / pitch), far: Math.floor((z + halfZ) / pitch)};
  }
  function overlaps(a, b) {
    if (a.street && b.street) return false;
    const x = a.x - b.x, z = a.z - b.z;
    const c = Math.abs(a.dx * b.dx + a.dz * b.dz);
    const s = Math.abs(a.dx * b.dz - a.dz * b.dx);
    return Math.abs(x * a.dx + z * a.dz) < a.length + b.length * c + b.width * s
        && Math.abs(z * a.dx - x * a.dz) < a.width + b.length * s + b.width * c
        && Math.abs(x * b.dx + z * b.dz) < b.length + a.length * c + a.width * s
        && Math.abs(z * b.dx - x * b.dz) < b.width + a.length * s + a.width * c;
  }
  function fits(a, streetsOnly = false) {
    for (let i = a.left; i <= a.right; i++) for (let j = a.near; j <= a.far; j++) {
      const entries = cells.get(i * 4096 + j);
      if (entries) for (const b of entries) if ((!streetsOnly || b.street) && overlaps(a, b)) return false;
    }
    return true;
  }
  function reserve(a) {
    if (!fits(a)) return false;
    for (let i = a.left; i <= a.right; i++) for (let j = a.near; j <= a.far; j++) {
      const key = i * 4096 + j;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(a);
    }
    return true;
  }
  return {
    street([x, z], [u, v], width) {
      const length = Math.hypot(u - x, v - z);
      if (!length) return false;
      return reserve(footprint((x + u) / 2, (z + v) / 2, (u - x) / length,
        (v - z) / length, length * .5, width * .5 + .16, true));
    },
    walkway(x, z, dx, dz, length) {
      // The feet and shoulders must stay clear of junctions and walls,
      // with enough room for a person to turn at either end.
      return fits(footprint(x, z, dx, dz, length * .5 + .4, .31));
    },
    frontage([x, z]) {
      return !fits(footprint(x, z, 1, 0, .53, .53), true);
    },
    house(d, x, z, length, width, yaw) {
      const [a, b] = d.where(x, z), [u, v] = d.where(x + Math.cos(yaw), z - Math.sin(yaw));
      return reserve(footprint(a, b, u - a, v - b, length * .5 + .08, width * .5 + .08));
    },
    parking([x, z, yaw, , length]) {
      return fits(footprint(x, z, Math.cos(yaw), -Math.sin(yaw), 2.28 * (.85 + .19 * length), .99));
    },
    planting(x, z, clearance) {
      // Roots and the lowest branches need room, but the tree should
      // not reserve a plot or move a future driveway or lamp.
      return fits(footprint(x, z, 1, 0, clearance, clearance));
    },
    pole([x, z]) {
      return fits(footprint(x, z, 1, 0, .12, .12));
    },
  };
}
