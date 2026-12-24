// The block transformations from settlement.js, without mesh construction.
export function settlement(blocks) {
  const made = blocks.map(b => {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), [fx, fz] = b.from, [tx, tz] = b.to;
    const map = (x, z) => [tx + (x - fx) * c + (z - fz) * s, tz - (x - fx) * s + (z - fz) * c];
    return {...b, map};
  });
  const named = name => { const b = made.find(q => q.name === name); if (!b) throw new Error('no block ' + name); return b; };
  const at = (x, z) => made.find(({box: [x0, z0, x1, z1]}) => x >= x0 && x <= x1 && z >= z0 && z <= z1) || null;
  return {
    named,
    point(x, z, block) { return (block ? named(block) : at(x, z))?.map(x, z) || null; },
    heading: (degrees, name) => ((degrees - named(name).yaw * 180 / Math.PI) % 360 + 360) % 360,
  };
}
