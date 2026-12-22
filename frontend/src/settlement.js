// Re-registering a hand-built yard. A yard was laid out in metres of its own, on a harbour that was not the real one. Here its
// ground is divided into blocks (a wharf, a pier, a workshop row) and each block is moved and turned as one piece onto the
// place where the real quay, pier or flat ground is mapped (yulin-plan.js). Nothing inside a block changes: a shed keeps
// its size, its doors and its distance from the next, and a berth keeps the ship, brow and fenders that belong together.
//
//   blocks   [{name, box: [x0, z0, x1, z1], from: [x, z], to: [X, Z], yaw}]: the block's ground in the yard's metres, a point of it,
//            where that point goes, and the turn about it in radians (anticlockwise seen from above, as three.js turns).
//            The first box that holds a point decides. What stands in no block is not built.
//
// A draft given a settlement (target-works.js draft({settle})) puts every part it draws through it: a part goes with the block
// its middle stands in, and everything drawn inside a d.in() goes with the block that frame's origin stands in, so
// that a crane whose jib hangs over the next block stays in one piece.
import * as THREE from 'three';

export function settlement(blocks) {
  const made = blocks.map(b => {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), [fx, fz] = b.from, [tx, tz] = b.to;
    const map = (x, z) => [tx + (x - fx) * c + (z - fz) * s, tz - (x - fx) * s + (z - fz) * c];
    const [ox, oz] = map(0, 0);
    return {...b, map, matrix: new THREE.Matrix4().makeRotationY(b.yaw).setPosition(ox, 0, oz)};
  });
  const named = name => { const b = made.find(q => q.name === name); if (!b) throw new Error('no block ' + name); return b; };
  const at = (x, z) => made.find(({box: [x0, z0, x1, z1]}) => x >= x0 && x <= x1 && z >= z0 && z <= z1) || null;
  // An outline of the yard as it lies on the real ground, going with one block (its middle's, or the one named).
  function outline(points, name) {
    const n = points.length, b = name ? named(name) : at(points.reduce((q, p) => q + p[0] / n, 0), points.reduce((q, p) => q + p[1] / n, 0));
    return b && points.map(([x, z]) => b.map(x, z));
  }
  // A road or a walk: cut where it leaves a block, each length in a block carried with it. [x, z, height] keeps its height.
  // Lengths shorter than `least` metres are left out.
  function runs(points, {least = 24, closed = false} = {}) {
    const out = [], line = closed ? [...points, points[0]] : points;
    let run = null, block = null, long = 0;
    const end = () => { if (run && run.length > 1 && long >= least) out.push(run); run = null; long = 0; };
    const go = (x, z, h) => { const [X, Z] = block.map(x, z); run.push(h == null ? [X, Z] : [X, Z, h]); };
    for (let i = 1; i < line.length; i++) {
      const [ax, az, ah] = line[i - 1], [bx, bz, bh] = line[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2));
      const h = t => ah == null && bh == null ? null : (ah ?? bh) + ((bh ?? ah) - (ah ?? bh)) * t;
      for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n, b = at(ax + (bx - ax) * (t0 + t1) / 2, az + (bz - az) * (t0 + t1) / 2);
        if (b !== block) { end(); block = b; if (b) { run = []; go(ax + (bx - ax) * t0, az + (bz - az) * t0, h(t0)); } }
        if (b) { long += l / n; if (k === n - 1) go(bx, bz, h(1)); else { const c = at(ax + (bx - ax) * (t1 + .5 / n), az + (bz - az) * (t1 + .5 / n)); if (c !== b) go(ax + (bx - ax) * t1, az + (bz - az) * t1, h(t1)); } }
      }
    }
    // (a loop that never left its block is closed by whoever drives it)
    if (closed && !out.length && run) run.pop();
    end();
    return out;
  }
  // Straight lengths [x0, z0, x1, z1, ...] of the yard cut where they pass from one block to the next, still in its own metres.
  function cut(links) {
    return links.flatMap(([ax, az, bx, bz, ...rest]) => {
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2)), out = [], p = t => [ax + (bx - ax) * t, az + (bz - az) * t];
      let from = 0, block = at(...p(.5 / n));
      for (let k = 1; k <= n; k++) {
        const next = k < n ? at(...p((k + .5) / n)) : undefined;
        if (next === block) continue;
        if (block && k - from > 2) out.push([...p((from + (from ? .6 : 0)) / n), ...p((k - (k < n ? .6 : 0)) / n), ...rest]);
        from = k; block = next;
      }
      return out;
    });
  }
  return {
    blocks: made, at, named, outline, runs, cut,
    point(x, z, name) { const b = name ? named(name) : at(x, z); return b ? b.map(x, z) : null; },
    // Back again: where a point of the real ground lies in the yard's own metres, and the turn of its block. (`holds` is the ground a
    // block has that no box of the yard gives it: a berth, which goes where its ship goes.) Null on ground no block stands on.
    undo(X, Z) {
      for (const b of made) {
        const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = X - b.to[0], dz = Z - b.to[1], x = b.from[0] + dx * c - dz * s, z = b.from[1] + dx * s + dz * c, [x0, z0, x1, z1] = b.holds || b.box;
        if (x >= x0 - .01 && x <= x1 + .01 && z >= z0 - .01 && z <= z1 + .01) return {x, z, yaw: b.yaw, name: b.name};
      }
      return null;
    },
    // A compass heading of the yard, in degrees, as it is on the real ground.
    heading: (degrees, name) => ((degrees - named(name).yaw * 180 / Math.PI) % 360 + 360) % 360,
    // A holder in which things can be stood in the yard's own metres.
    holder(group, name, y = 0) { const b = named(name), g = new THREE.Group(), [x, z] = b.map(0, 0); g.position.set(x, y, z); g.rotation.y = b.yaw; g.name = 'block ' + name; group.add(g); return g; },
    // The street lamps' road (coastal-lighting.js litStreet), its points put through the settlement.
    street: lay => (lights, points, options) => { for (const run of runs(points)) lay(lights, run, options); },
  };
}

// What a block's ground is to the surveyed terrain (geo-terrain.js padsOf): a rectangle on the real ground, turned, held level.
// `sea` is how far off its southern edge, a quay's face, the terrain is cut away too: the ten-metre survey smears a quay over the water.
export function levelled(site, name, [x0, z0, x1, z1], level, apron = 70, sea = 0) {
  const b = site.named(name), [x, z] = b.map((x0 + x1) / 2, (z0 + z1) / 2);
  return {x, z, half: [(x1 - x0) / 2, (z1 - z0) / 2], yaw: b.yaw, level, apron, sea};
}
// The same for a pier out in the water: the terrain bends for it nowhere and is cut away `around` metres about it, where the
// survey's cells hold the ships that lay alongside when they were read.
export function overWater([x, z], long, wide, yaw, level, around = 34) { return {x, z, half: [long / 2, wide / 2], yaw, level, apron: 1, around}; }
