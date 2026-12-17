// A low watershed between the Palawan estuary and the regional ranges.
// Stop the slopes above the tidal banks, field boundaries and inhabited
// lots. The same triangulation carries the trees and the height query.
import * as THREE from 'three';
import {inside} from './land-outlines.js';
import {hash} from './target-works.js';
import {housing} from './airfield-district.js';
import {woodland} from './airfield-foliage.js';

const left = -10270, north = -7310, step = 68;
const cols = 102, rows = 206, size = cols * rows;
const smooth = t => { const u = Math.max(0, Math.min(1, t)); return u*u*(3-2*u); };

// While the layout is available, keep all grid squares touched by buildings,
// roads, field plots and existing gardens at their original elevation.
export function reserveValley(d) {
  const lots = housing(d), room = new Float32Array(size).fill(20);
  function level(x, z, w, h) {
    const start = Math.floor((x - w - left) / step), end = Math.ceil((x + w - left) / step);
    const near = Math.floor((z - h - north) / step), far = Math.ceil((z + h - north) / step);
    if (end < 0 || start >= cols) return;
    for (let j = Math.max(near, 0); j <= Math.min(rows - 1, far); j++)
      room.fill(0, cols*j + Math.max(start, 0), cols*j + Math.min(end + 1, cols));
  }
  for (const [x,z,w,h,yaw] of d.claims) {
    if (x > -3080) continue;
    const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
    level(x, z, c*w + s*h + 8, c*h + s*w + 8);
  }
  for (const [[x,z],[u,v],width] of lots.ways) {
    if (Math.min(x, u) > -3180) continue;
    level(.5 * (u + x), .5 * (v + z), .5 * (Math.abs(x - u) + width) + 9,
      .5 * (Math.abs(z - v) + width) + 9);
  }
  for (const [x,z,r] of lots.trees) if (x < -3300) level(x, z, r, r);
  return room;
}

function fillDistances(room) {
  // Two short sweeps over the grid approximate distance to the closest
  // level surface, in grid steps. Include diagonal neighbours at their
  // own distance to avoid square offsets at the corners of the clearings.
  const edge = Math.SQRT2;
  for (const s of [1, -1]) {
    const at = s === 1 ? 0 : size - 1;
    for (let k = cols + 1; k < size - cols - 1; k++) {
      const i = at + k*s, up = i - cols*s;
      room[i] = Math.min(room[i], room[i-s] + 1, room[up] + 1,
        room[up-1] + edge, room[up+1] + edge);
    }
  }
}

function ridge(x, z, room) {
  const u = .84*x - .54*z, v = .54*x + .84*z;
  const toe = Math.sin(x / 175 + z / 138) + Math.sin(x / 316 - z / 210);
  const weather = Math.sin(u / 775 + Math.sin(v / 824)) * Math.cos(v / 1470 + u / 1302);
  const roll = Math.sin(u / 240 + .55 * Math.cos(v / 370)) * Math.sin(v / 640);
  const spur = Math.abs(Math.cos(u / 132 - v / 540 + .72 * roll));
  const slope = smooth((room - .15) / (8.9 + 2.1 * toe));
  const valley = smooth(.31 - (x + 5660) / 2700);
  return slope * (17 + valley * (69 + 47 * weather + 22 * roll - 9 * spur));
}

export function valleyFinish(g, room, leaves) {
  const land = g.userData.ground.lands.find(l => l.mainland);
  for (let i = 0; i < size; i++) {
    if (!room[i]) continue;
    const u = i % cols, v = Math.floor(i / cols);
    const x = left + u*step, z = north + v*step;
    if (Math.min(u, v, cols - u - 1, rows - v - 1) < 2 ||
        land.chart.at(x, z).shore > -132 || !inside(land.points, x, z)) room[i] = 0;
  }
  fillDistances(room);
  const heights = new Float32Array(size), faces = [];
  const rise = k => heights[k] - land.top;
  for (let i = 0; i < size; i++) {
    const x = left + (i % cols) * step, z = north + Math.floor(i / cols) * step;
    heights[i] = land.top - .24 + ridge(x, z, room[i]);
    if (i < cols || i % cols === 0) continue;
    if (Math.max(rise(i), rise(i-1), rise(i-cols), rise(i-cols-1)) > 0)
      faces.push(i-cols-1, i-1, i-cols, i-cols, i-1, i);
  }
  // The height sampler still needs the complete rectangle. Send only
  // vertices on actual hillsides to the renderer, so each has a normal.
  const vertex = new Int32Array(size).fill(-1), xyz = [];
  for (let k = 0; k < faces.length; k++) {
    const i = faces[k];
    if (vertex[i] < 0) {
      vertex[i] = xyz.length / 3;
      xyz.push(left + (i % cols) * step, heights[i], north + Math.floor(i / cols) * step);
    }
    faces[k] = vertex[i];
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  shape.setAttribute('coast', new THREE.BufferAttribute(new Float32Array(xyz.length * 2 / 3), 2));
  shape.setIndex(faces);
  shape.computeVertexNormals();
  shape.userData.curved = true;
  const mesh = new THREE.Mesh(shape, land.mesh.material);
  mesh.name = 'western watershed';
  mesh.receiveShadow = true;
  g.add(mesh);
  const low = land.heightAt;
  land.heightAt = (x, z) => {
    const u = (x - left) / step, v = (z - north) / step;
    if (u < 0 || u >= cols - 1 || v < 0 || v >= rows - 1) return low(x,z);
    const i = Math.floor(u), j = Math.floor(v), k = j*cols + i;
    const a = u - i, b = v - j, t = a + b;
    const y = t <= 1 ? (1 - t) * rise(k) + a * rise(k+1) + b * rise(k+cols)
      : (t - 1) * rise(k+cols+1) + (1 - b) * rise(k+1) + (1 - a) * rise(k+cols);
    return y > 0 ? land.top + y : low(x,z);
  };
  valleyForest(g, room, land, leaves);
}

function valleyForest(g, room, land, leaves) {
  const trees = [];
  for (let i = 0; i < 1950; i++) {
    const col = 1 + Math.floor(hash(431, i) * (cols - 2));
    const row = 1 + Math.floor(hash(438, i) * (rows - 2));
    if (room[row * cols + col] < 1) continue;
    const x = left + col*step, z = north + row*step;
    const edge = Math.sin(x / 356 + .41 * Math.cos(z / 173)) + Math.cos(x / 212 + z / 415);
    const size = 66 + 11*edge + 32 * hash(493, i);
    const count = Math.round(28 + 12 * edge + 23 * hash(441, i));
    for (let j = 0; j < count; j++) {
      const id = i * 109 + j, a = hash(491, id) * Math.PI * 2;
      const r = size * Math.sqrt(hash(428, id));
      const u = x + Math.cos(a) * r - Math.sin(a) * r * .47;
      const v = z + Math.sin(a) * r * .76;
      const at = Math.round((u - left) / step) + cols * Math.round((v - north) / step);
      if (!room[at] || !inside(land.points, u, v)) continue;
      const h = land.heightAt(u, v), radius = 6.1 + 10.5 * hash(491, -id) + .023 * (h - land.top);
      trees.push([u, h - .21 * radius, v, radius]);
    }
  }
  woodland(g, [trees], leaves, true, false, 4550);
}
