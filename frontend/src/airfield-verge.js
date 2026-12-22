// Tufts along the runway side of the holding bay, in metres from the
// end link. Each root fans into several bent leaves with clipped tips.
import * as THREE from 'three';
import {hash} from './target-works.js';
import {kitMesh} from './target-core.js';

const colours = {
  BASA: [0x4b5b37, 0x788949, 0x8e9349, 0x717938, 0xa39456],
  ANDERSEN: [0x5b6b43, 0x899953, 0x868749, 0xa18951, 0x586039],
  BAUTISTA: [0xa18d55, 0x947f4a, 0x93904c, 0xb49160, 0x756b41],
};

export function verge(field, dir) {
  const palette = colours[field.id].map(c => new THREE.Color(c));
  const position = [], normal = [], color = [], indices = [];
  const seed = field.bearing * dir;
  // Follow the length of each field’s bay row at the same planting density.
  const length = field.pad.first + field.pad.bays * field.pad.pitch;
  const patches = Math.round(length * 4.65);
  for (let i = 0; i < patches; i++) {
    const k = i + seed * 2048;
    const along = -40 + (length + 65) * hash(k, 4);
    // The pad stops 13 m from the lane and the end link has an
    // 11.5 m half width. Leave space for the signs and the blade tips.
    if (Math.abs(along) < 17) continue;
    const x = dir * along;
    const z = field.side * ((along < 0 ? 40 : 0) - 13.5 - 17 * hash(k, 2) ** 1.28);
    const tint = palette[Math.floor(hash(k, 50) * palette.length)];
    const height = .215 + .175 * hash(k, 31);
    const sweep = .09 * (hash(k, 11) - .3);
    const blades = 4 + Math.floor(3 * hash(k, 18));
    for (let j = 0; j < blades; j++) {
      const r = k * 8 + j;
      const a = j * 2.4 + hash(k, 17) * 6.28;
      const c = Math.cos(a), s = Math.sin(a);
      const spread = .025 + .15 * hash(r, 7);
      const h = height * (.63 + .44 * hash(r, 197));
      const width = .01 + .007 * hash(r, 1);
      const brightness = .75 + .48 * hash(r, 53);
      // Orient the lit face toward the holding pad. Keep the bend
      // direction independent of the ribbon's width axis.
      const angle = 1.2 * (hash(r, 21) - .5);
      const dx = field.side * Math.cos(angle), dz = Math.sin(angle);
      const start = position.length / 3;
      // Bend away from the shared root. The narrow, flat ends survive a
      // shallow view without turning each tuft into a solid triangle.
      // Reserve the bend for tips that can rise above the 30 cm slab.
      const segments = h > .32 ? 2 : 1;
      for (let row = 0; row <= segments; row++) {
        const t = row / segments;
        const radius = .032 + spread * (.28 * t + .72 * t * t);
        const u = x + c * radius + sweep * t * t;
        const v = z + s * radius;
        const w = width * (1 - .62 * t * t);
        const light = brightness * (.65 + .63 * t);
        for (const side of [-1, 1]) {
          position.push(u + side * dx * w, t * h * (1.32 - .32 * t) - .012, v + side * dz * w);
          normal.push(c * .28, .96, s * .28);
          color.push(tint.r * light, tint.g * light, tint.b * light);
        }
      }
      for (let n = start; n < start + 2 * segments; n += 2)
        indices.push(n, n+1, n+2, n+1, n+3, n+2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setAttribute('tone', new THREE.BufferAttribute(new Float32Array(position.length / 3 * 2).fill(.46), 2));
  const mesh = kitMesh(g, {side: THREE.DoubleSide, roughness: .95});
  mesh.name = 'grass verge';
  mesh.castShadow = false;
  return mesh;
}
