// The plants are scenery with a budget. Check their shape, their share of the
// leaf sheet and what each level costs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TILE, GRID, broadleaf, coconut, casuarina, banana, bamboo, shrub, impostor, thicket} from '../src/plant-models.js';
import {atlasPixels, CELL, SIZE} from '../src/leaf-atlas.js';
import {plantLevels, plantMesh} from '../src/airfield-foliage.js';
import {fieldLeaves} from '../src/field-leaves.js';
import {paintMaterial} from '../src/target-core.js';

// The street and boulevard limits are what those trees cost before the rebuild. The island scenes are budgeted on them.
const models = {
  dome: [broadleaf('dome', 1, 1), 1100, 2.4], umbrella: [broadleaf('umbrella', 1, 2), 1100, 2.4], tiered: [broadleaf('tiered', 1, 3), 1100, 2.4],
  street: [broadleaf('umbrella', 0, 1), 146, 2.4], palm: [coconut(1, 4), 1250, 1.5], boulevard: [coconut(0, 1), 412, 1.5], roadside: [coconut(-1, 1), 190, 1.5],
  casuarina: [casuarina(1, 1), 600, 2.5], banana: [banana(1, 1), 750, 1.6], bamboo: [bamboo(1, 1), 600, 2.6], shrub: [shrub(1, 1), 60, 1.5],
  impostor: [impostor(), 12, 2.5], thicket: [thicket(), 10, 2.5],
};
test('every plant is rooted, finite, inside its height and inside its triangle budget', () => {
  for (const [name, [g, most, height]] of Object.entries(models)) {
    const {position: p, normal: n, uv, color, tone} = g.attributes;
    assert.ok(g.index.count / 3 <= most, name + ' ' + g.index.count / 3);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.max.y < height && g.boundingBox.min.y > -.95, name + ' stands ' + g.boundingBox.max.y);
    assert.equal(g.attributes.wfLeafUV, uv);
    for (const a of [p, n, uv, color, tone]) assert.ok(a.array.every(Number.isFinite), name);
    assert.ok(uv.array.every(v => v >= 0 && v <= 1), name);
    assert.ok(tone.array.every(v => v > .35 && v < .45), name + ' keeps the sensor tones');
    // A face never spans two pictures of the sheet.
    const cell = i => Math.floor(uv.getX(i) * GRID) + GRID * Math.floor(uv.getY(i) * GRID);
    for (let i = 0; i < g.index.count; i += 3)
      assert.equal(new Set([0, 1, 2].map(j => cell(g.index.getX(i + j)))).size, 1, name);
  }
});

test('the sheet holds sixteen pictures, each clear of its neighbours and none empty', () => {
  const px = atlasPixels();
  assert.equal(px.length, SIZE * SIZE * 4);
  assert.equal(atlasPixels(), px);
  for (let tile = 0; tile < GRID * GRID; tile++) {
    const ox = tile % GRID * CELL, oy = Math.floor(tile / GRID) * CELL;
    let cover = 0;
    for (let y = 0; y < CELL; y += 4) for (let x = 0; x < CELL; x += 4) if (px[4 * ((oy + y) * SIZE + ox + x) + 3]) cover++;
    cover /= (CELL / 4) ** 2;
    assert.ok(cover > (tile === TILE.SIDE + 3 || tile === TILE.TOP + 3 ? .03 : .15), tile + ' covers ' + cover);
    if (tile === TILE.BARK) continue;
    for (let i = 0; i < CELL; i++) for (const [x, y] of [[0, i], [CELL - 1, i], [i, CELL - 1]])
      assert.equal(px[4 * ((oy + y) * SIZE + ox + x) + 3], 0, 'tile ' + tile + ' touches its border');
  }
});

test('each tree of a stand is drawn once, as a model near the lens and a picture far from it', () => {
  const group = new THREE.Group(), leaves = fieldLeaves(paintMaterial({roughness: .9, side: THREE.DoubleSide})), n = 60;
  const near = plantMesh(broadleaf('dome', 1, 1), leaves, n), far = plantMesh(impostor(), leaves, n), m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) for (const mesh of [near, far]) {
    mesh.setMatrixAt(i, m.makeScale(6, 6, 6).setPosition(0, 0, -40 - 60 * i));
    mesh.setColorAt(i, new THREE.Color(1, 1, 1));
  }
  const lod = plantLevels(group, [{near, far}]), camera = new THREE.PerspectiveCamera(26, 1.6, .1, 9000);
  camera.position.y = 4;
  const look = zoom => {
    camera.zoom = zoom; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); lod.update(camera);
    const roots = [near, far].flatMap(o => Array.from({length: o.count}, (_, i) => o.instanceMatrix.array[16 * i + 14]));
    assert.equal(new Set(roots).size, roots.length);
    return [near.count, far.count];
  };
  try {
    const [a, b] = look(1);
    assert.ok(a > 0 && b > 0 && a + b === n);
    assert.ok(Math.max(...near.instanceMatrix.array.filter((_, i) => i % 16 === 14).slice(0, a).map(Math.abs)) < Math.abs(far.instanceMatrix.array[14]));
    assert.ok(look(8)[0] > a);
    look(.05);
    // Coming back in and going out again must not flicker at the hand-over.
    assert.deepEqual(look(1), [a, b]);
    camera.rotation.y = Math.PI;
    assert.deepEqual(look(1).map(k => k <= 2), [true, true]);
  } finally { near.dispose(); far.dispose(); near.geometry.dispose(); far.geometry.dispose(); }
});
