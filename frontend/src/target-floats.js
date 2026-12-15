// Things that float or stand in the water, in metres: barrier pontoons, fish pens, dredge pipelines,
// patches on the surface (plumes, slicks, shallows) and the piled platform.
import * as THREE from 'three';
import {M, C, add, box, cyl, disc, ring, flat, crane, unitBox, unitCyl, unitDisc, unitRing, unitSphere} from './target-core.js';

export const floats = {
  pontoon(g, x, z, rot) { const p = box(g, x, z, 12, 4, 1.4, M(C.orange, .75, .5), 0); p.rotation.y = rot; },
  pen(g, x, z) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(14, .7, 6, 28).rotateX(Math.PI / 2), M(C.black, .45, .5)); t.position.set(x, .5, z); g.add(t);
    disc(g, x, z, 13.4, M(0x1f4a52, .05, .3, {transparent: true, opacity: .55}), .25);
  },
  pipeline(g, points) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 12));
      for (let k = 0; k < n; k++) { const f = (k + .5) / n; const p = box(g, ax + (bx - ax) * f, az + (bz - az) * f, 10, 1.6, 1.2, M(k % 2 ? C.orange : C.black, .7, .5), 0);
        p.rotation.y = -Math.atan2(bz - az, bx - ax); }
    }
  },
  patch(g, x, z, rx, rz, color, opacity, y = .12, sar = .05) { const d = disc(g, x, z, 1, M(color, sar, .3, {transparent: true, opacity, depthWrite: false}), y); d.scale.set(rx, rz, 1); return d; },
  platform(g, x, z) {
    for (const [dx, dz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) cyl(g, x + dx, z + dz, 1.6, 16, M(C.yellow, .95, .5), -4);
    box(g, x, z, 44, 44, 2.4, M(0x8a9198, .95, .55), 12); box(g, x - 8, z - 6, 16, 12, 6, M(C.white, .9, .6), 14.4);
    box(g, x + 12, z + 10, 1.6, 1.6, 26, M(C.light, .95, .5), 14.4); const a = box(g, x + 12, z + 10, 8, .8, 3, M(C.white, 1, .6), 40); a.userData.spin = .5;
  },
};
