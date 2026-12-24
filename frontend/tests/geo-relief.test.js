import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readRelief, drawRelief} from '../src/geo-relief.js';
import {keyOf} from '../src/geo-tiles.js';

const data = readFileSync(new URL('../../watchfloor/web/assets/relief.bin',import.meta.url));
const bytes = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);

test('the packaged relief covers all home fields, high ground on Luzon and open sea without any streamed data', () => {
  const mesh = readRelief(bytes);
  for (const [lat,lon] of [[14.99,120.49],[9.74,118.75],[13.55,144.9]]) {
    assert.equal(mesh.water(lat,lon),0);
    assert(mesh.height(lat,lon) > 1 && mesh.height(lat,lon) < 300);
  }
  assert(mesh.height(15.15,120.35) > 800);
  assert.equal(mesh.height(15,118),0);
  assert.equal(mesh.water(15,118),1);
  assert.throws(() => readRelief(bytes.slice(0,32)),/Invalid flight terrain/);
  mesh.texture.dispose();
});

test('finer imagery only partitions existing triangles, even with a missing intermediate photograph', () => {
  const patch = {id:0,z:9,x:1924,y:1774,key:keyOf(9,1924,1774)};
  const mesh = {roots:[patch]}, nodes = new Map();
  function split(p) {
    p.children = Array.from({length:4},(_,i) => {
      const z = p.z+1, x = 2*p.x+(i&1), y = 2*p.y+1-(i>>1);
      const child = {x,y,z,slot:-1};
      nodes.set(keyOf(z,x,y), child);
      return child;
    });
  }
  function cells() {
    const used = new Uint8Array(1024), slots = new Set();
    drawRelief(mesh,nodes,()=>true,(patch,photo,part,u,v,size) => {
      slots.add(photo?.slot);
      for (let j=v*32; j<(v+size)*32; j++) for (let i=u*32; i<(u+size)*32; i++) used[j*32+i]++;
    });
    assert(used.every(n=>n===1));
    return [...slots].sort();
  }
  assert.deepEqual(cells(),[undefined]);
  const tile = {...patch, slot:2};
  nodes.set(patch.key, tile);
  split(tile); split(tile.children[1]);
  tile.children[1].children[2].slot = 4;
  tile.children[3].slot = 7;
  assert.deepEqual(cells(),[2,4,7]);
  tile.children[1].children[2].slot = -1;
  assert.deepEqual(cells(),[2,7]);
  nodes.clear();
  assert.deepEqual(cells(),[undefined]);
});
