// WFR1 is independent of the streaming pool. A patch's 32 by 32 triangles
// always meet the same neighbours. Only the UVs can follow a sharper picture.
import * as THREE from 'three';
import {WEST, SOUTH, TOP_DEPTH, sideOf, keyOf, heightIn} from './geo-tiles.js';

const ROW = 96, N = 33, SAMPLES = N * N, MAX = ROW * Math.floor(4096 / N);
export const reliefWidth = ROW * N;

export function readRelief(bytes) {
  const head = new DataView(bytes), count = head.getUint32(4, true);
  if (head.getUint32(0, true) !== 0x31524657 || count < 1 || count > MAX ||
      bytes.byteLength !== 8 + count * (8 + 4 * SAMPLES)) throw Error('Invalid flight terrain');
  const data = new Uint8Array(Math.ceil(count / ROW) * ROW * SAMPLES * 4);
  data.set(new Uint8Array(bytes, 8 + count * 8));
  const texture = new THREE.DataTexture(data, reliefWidth, data.length / (4 * reliefWidth));
  texture.needsUpdate = true;
  const roots = new Map(), rootList = [];
  const make = (z, x, y) => {
    const size = sideOf(z);
    return {key:keyOf(z,x,y), z, x, y, size, west:WEST+x*size, south:SOUTH+y*size,
      children:[], high:0, id:-1, heights:null};
  };
  for (let id = 0; id < count; id++) {
    const o = 8 + id * 8, depth = head.getUint16(o, true), x = head.getUint16(o+2,true), y = head.getUint16(o+4,true);
    const high = head.getUint16(o+6, true) / 4;
    if (depth < 5 || depth > 9 || !high) throw Error('Invalid flight patch');
    let node;
    for (let z = TOP_DEPTH; z <= depth; z++) {
      const i = x >> (depth-z), j = y >> (depth-z);
      if (z === TOP_DEPTH) {
        const key = i + j*65536;
        node = roots.get(key);
        if (!node) { node = make(z,i,j); roots.set(key,node); rootList.push(node); }
      } else {
        if (node.id >= 0) throw Error('Overlapping flight patches');
        node = node.children[(i&1) + 2*(j&1)] ??= make(z,i,j);
      }
      node.high = Math.max(node.high, high);
    }
    if (node.children.length || node.id >= 0) throw Error('Overlapping flight patches');
    node.id = id;
  }

  // Read back from the same packed bytes as the shader. Only unpack patches
  // that a ground probe, a building, or a coast chart actually touches.
  function under(lat, lon) {
    let u = (lon-WEST)/sideOf(TOP_DEPTH), v = (lat-SOUTH)/sideOf(TOP_DEPTH);
    let n = roots.get(Math.floor(u) + 65536*Math.floor(v));
    while (n && n.id < 0) {
      u *= 2; v *= 2;
      n = n.children[(Math.floor(u)&1) + 2*(Math.floor(v)&1)];
    }
    if (n && !n.heights) {
      n.heights = new Float32Array(SAMPLES);
      for (let i = 0, o = n.id*SAMPLES*4; i < SAMPLES; i++, o += 4) n.heights[i] = (data[o] + 256*data[o+1]) / 4;
    }
    return n;
  }
  function height(lat, lon) {
    const n = under(lat,lon);
    return n ? heightIn(n,lat,lon) : 0;
  }
  function water(lat, lon) {
    const n = under(lat, lon);
    if (!n) return 1;
    const x = Math.round((lon-n.west)/n.size*32), y = Math.round((n.south+n.size-lat)/n.size*32);
    return n.heights[y*N+x] === 0 ? 1 : 0;
  }
  return {roots:rootList, texture, height, water, count};
}

// Only the site patches can have imagery finer than their address. Divide
// their draw into 16 or 8 cell sections when needed, always using the same
// vertices, diagonal, projection and exterior skirt of the original patch.
export function drawRelief(relief, nodes, visible, emit) {
  let patches = 0;
  function visit(p, image) {
    if (!visible(p)) return;
    const tile = nodes.get(p.key);
    if (tile?.slot >= 0) image = tile;
    if (p.id < 0) {
      for (const child of p.children) if (child) visit(child, image);
      return;
    }
    patches++;
    function section(z, x, y, picture, i, j, size, piece) {
      if (z < 11 && (z !== 9 || tile?.children)) {
        const parent = z === 9 ? tile : nodes.get(keyOf(z,x,y));
        if (parent?.children?.some(n => n.slot >= 0 || n.children?.some(m => m.slot >= 0))) {
          for (let k = 0; k < 4; k++) {
            const next = parent.children[k], a = 2*i+(k&1), b = 2*j+(k>>1);
            section(z+1, next.x, next.y, next.slot >= 0 ? next : picture, a,b,size/2,
              (z === 9 ? 1 : 5) + a + (z === 9 ? 2 : 4)*b);
          }
          return;
        }
      }
      emit(p, picture, piece, i*size, j*size, size);
    }
    if (p.z === 9 && tile?.children) section(9,p.x,p.y,image,0,0,1,0);
    else emit(p,image,0,0,0,1);
  }
  for (const root of relief.roots) visit(root, null);
  return patches;
}
