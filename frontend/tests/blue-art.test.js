import test from 'node:test';
import assert from 'node:assert/strict';
import {Color, ShaderLib, Vector3} from 'three';
import {blueMiniature, paletteFor} from '../src/blue-art.js';
import {galleryAircraft} from '../src/gallery-aircraft.js';

function checkGeometry(group) {
  group.updateMatrixWorld(true);
  group.traverse(object => {
    if (!object.geometry) return;
    assert.ok(object.matrixWorld.elements.every(Number.isFinite));
    assert.ok(object.geometry.attributes.position.count > 0);
    for (const [name, attribute] of Object.entries(object.geometry.attributes)) {
      assert.ok(attribute.array.every(Number.isFinite), `${object.name || object.type} has invalid ${name}`);
    }
  });
}

function artwork(group) {
  assert.equal(group.name, 'blue-miniature');
  const mesh = group.getObjectByName('sculpted-wing');
  assert.ok(mesh?.isMesh);
  checkGeometry(group);
  return mesh;
}

test('Blue artwork selects three distinct palettes from roster keys', () => {
  const colors = new Set();
  for (const [id, style] of [['MQ9-1', 'cloud'], ['MQ4C-1', 'mist'], ['RQ4-1', 'dusk']]) {
    colors.add(artwork(blueMiniature(style)).material.color.getHex());
    assert.equal(paletteFor({id: 'art-test', side: 'blue', kind: 'aircraft', roster: {id}}), style);
  }
  assert.equal(paletteFor({id: 'art-test', side: 'blue', kind: 'aircraft'}), 'cloud');
  assert.equal(colors.size, 3);
});

test('all three roster sculptures have distinct surfaces with indexed geometry and lacquer', () => {
  const cloud = galleryAircraft('cloud', 'cloud-art');
  const mist = galleryAircraft('mist', 'mist-art');
  const dusk = blueMiniature('dusk', 'dusk-art');
  for (const [group, id] of [[cloud, 'cloud-art'], [mist, 'mist-art'], [dusk, 'dusk-art']]) {
    artwork(group);
    group.traverse(object => {
      assert.equal(object.userData.assetId, id);
      if (!object.isMesh) return;
      const {attributes, index} = object.geometry;
      assert.ok(index?.count > 0, object.name);
      assert.equal(index.count % 3, 0, object.name);
      assert.ok(index.array.every(i => Number.isInteger(i) && i >= 0 && i < attributes.position.count), object.name);
      assert.equal(attributes.color.count, attributes.position.count, object.name);
      assert.equal(object.material.vertexColors, true);

      const shader = {...ShaderLib.standard};
      object.material.onBeforeCompile(shader);
      assert.match(shader.vertexShader, /lacquerPosition\s*=\s*position/);
      assert.match(shader.fragmentShader, /lacquerNoise\(/);
      assert.match(shader.fragmentShader, /roughnessFactor\s*=\s*clamp\(/);
    });
  }
  for (const name of ['enamel-shell', 'sculpted-wing', 'trim-inlays']) {
    const positions = group => group.getObjectByName(name).geometry.attributes.position.array;
    assert.notDeepEqual(positions(cloud), positions(mist), name);
    assert.notDeepEqual(positions(dusk), positions(mist), name);
    assert.notDeepEqual(positions(dusk), positions(cloud), name);
  }
  assert.equal(mist.getObjectByName('spinning-art'), undefined);
  assert.equal(dusk.getObjectByName('spinning-art'), undefined);
});

test('gallery finishes stay subdued and rounded trim has valid normals at close zoom', () => {
  const shade = new Color(), direction = new Vector3();
  for (const style of ['cloud','mist','dusk']) {
    const group = galleryAircraft(style, 'studio');
    for (const mesh of group.children) {
      const {color,normal} = mesh.geometry.attributes;
      for (let i=0; i<color.count; i++) {
        const {r,g,b} = shade.fromBufferAttribute(color,i).convertLinearToSRGB();
        assert.ok(Math.max(r,g,b)-Math.min(r,g,b)<.2, style+' saturated paint on '+mesh.name);
        assert.ok(Math.abs(direction.fromBufferAttribute(normal,i).lengthSq()-1)<.001, mesh.name);
      }
    }
    const skin = group.getObjectByName('enamel-shell').material;
    const trim = group.getObjectByName('trim-inlays').material;
    assert.ok(skin.roughness > trim.roughness && skin.metalness < trim.metalness);
  }
});

test('graphite and pearl previews have different shapes and finishes', () => {
  const graphite = artwork(blueMiniature('graphite'));
  const pearl = artwork(blueMiniature('pearl'));
  assert.notDeepEqual(graphite.geometry.attributes.position.array, pearl.geometry.attributes.position.array);
  assert.notEqual(graphite.material.color.getHex(), pearl.material.color.getHex());
});

