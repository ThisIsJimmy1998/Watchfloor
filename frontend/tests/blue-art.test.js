import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Color, ShaderLib, Vector3} from 'three';
import {blueMiniature, paletteFor} from '../src/blue-art.js';
import {galleryAircraft} from '../src/gallery-aircraft.js';
import {detailedModel, updateDetailedModel} from '../src/models.js';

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
  for (const [id, style] of [['sample', 'cloud'], ['MQ4C-sample', 'mist'], ['RQ4-sample', 'dusk']]) {
    const expected = artwork(blueMiniature(style)).material.color.getHex();
    colors.add(expected);
    for (const kind of ['aircraft', 'drone']) {
      const asset = {id: 'art-test', side: 'blue', kind, roster: {id}};
      assert.equal(paletteFor(asset), style);
      const group = detailedModel(asset);
      assert.equal(artwork(group).material.color.getHex(), expected);
      assert.equal(group.getObjectByName('paint'), undefined);
      assert.equal(group.getObjectByName('glazing'), undefined);
      group.traverse(object => assert.equal(object.userData.assetId, asset.id));
    }
  }
  assert.equal(colors.size, 3);
});

test('Blue artwork still uses cloud when no roster entry is available', () => {
  const group = detailedModel({id: 'art-test', side: 'blue', kind: 'aircraft'});
  assert.equal(artwork(group).material.color.getHex(), artwork(blueMiniature('cloud')).material.color.getHex());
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

test('dusk gallery and chart models retain both wings and raised tail in the same frame', () => {
  const preview = artwork(blueMiniature('dusk'));
  const live = artwork(detailedModel({id:'blue', side:'blue', kind:'aircraft', roster:{id:'RQ4-01'}}));
  const positions = preview.geometry.attributes.position;
  assert.deepEqual(positions.array, live.geometry.attributes.position.array);
  for (const side of [-1,1]) {
    let tip = false, tail = false;
    for (let i=0; i<positions.count; i++) {
      const x=side*positions.getX(i), y=positions.getY(i), z=positions.getZ(i);
      if (x>2 && Math.abs(y)<.1 && Math.abs(z)<.4) tip=true;
      // The tail moved forward when the fuselage took its real length.
      if (x>.25 && y>.3 && z<-.8) tail=true;
    }
    assert.ok(tip && tail, 'missing sculpted surfaces on side '+side);
  }
});

test('cloud spinning art follows playback time exactly across repeated frames and rewinds', () => {
  const group = blueMiniature('cloud');
  const prop = group.getObjectByName('spinning-art');
  assert.ok(prop?.isMesh);
  const rotationAt = time => {
    updateDetailedModel(group, time);
    return prop.rotation.z;
  };
  const start = rotationAt(0);
  const middle = rotationAt(1.25);
  assert.ok(Number.isFinite(middle));
  assert.notEqual(middle, start);
  assert.equal(rotationAt(1.25), middle);
  assert.notEqual(rotationAt(6), middle);
  assert.equal(rotationAt(1.25), middle);
  assert.equal(rotationAt(0), start);
});

test('graphite and pearl previews have different shapes and finishes', () => {
  const graphite = artwork(blueMiniature('graphite'));
  const pearl = artwork(blueMiniature('pearl'));
  assert.notDeepEqual(graphite.geometry.attributes.position.array, pearl.geometry.attributes.position.array);
  assert.notEqual(graphite.material.color.getHex(), pearl.material.color.getHex());
});

test('civilian artwork keeps the passenger paint and glazing meshes', () => {
  const group = detailedModel({id: 'civilian', side: 'neutral', kind: 'aircraft'});
  assert.ok(group.getObjectByName('paint')?.isMesh);
  assert.ok(group.getObjectByName('glazing')?.isMesh);
  assert.equal(group.getObjectByName('blue-miniature'), undefined);
  checkGeometry(group);
});

test('Blue preview, map and detailed model agree on display types when a compact key is missing', () => {
  for (const [type,style] of [['MQ-9A','cloud'],['MQ-4C','mist'],['RQ-4B','dusk']]) {
    const asset={id:'preview',kind:'drone',side:'blue',roster:{type}};
    assert.equal(paletteFor(asset),style);
    assert.equal(paletteFor({id:type}),style);
    const preview=blueMiniature(style);
    const live=detailedModel(asset);
    assert.deepEqual(artwork(live).geometry.attributes.position.array,
      artwork(preview).geometry.attributes.position.array);
    const prop=preview.getObjectByName('spinning-art');
    if(style==='cloud')assert.ok(prop.material.opacity>.8);
    else assert.equal(prop,undefined);
  }
});

test('the three roster models keep the proportions of the aircraft they are named for', () => {
  const size = style => {
    const group = galleryAircraft(style, 'scale');
    const box = new Box3();
    for (const name of ['enamel-shell','sculpted-wing']) box.expandByObject(group.getObjectByName(name));
    return box.getSize(new Vector3());
  };
  // MQ-9A: 20 m span and 11 m long. RQ-4B and MQ-4C: 39.9 m span and 14.5 m long.
  const reaper = size('cloud');
  assert.ok(Math.abs(reaper.x/reaper.z-20/11) < .15, 'Reaper span to length '+reaper.x/reaper.z);
  for (const style of ['mist','dusk']) {
    const hale = size(style);
    assert.ok(Math.abs(hale.x/hale.z-39.9/14.5) < .2, style+' span to length '+hale.x/hale.z);
    assert.ok(hale.x > 4.5 && hale.x < 5, style+' span');
  }
});

test('each named aircraft carries its recognition features with port red and starboard green', () => {
  const shade = new Color(), point = new Vector3();
  const find = (group, name, test) => {
    const {position,color} = group.getObjectByName(name).geometry.attributes;
    for (let i=0; i<position.count; i++) {
      if (test(point.fromBufferAttribute(position,i), shade.fromBufferAttribute(color,i))) return true;
    }
    return false;
  };
  const cloud = galleryAircraft('cloud','features');
  // Sensor turret under the Reaper's chin, a ventral fin and a tall Y-tail.
  assert.ok(find(cloud,'trim-inlays',p => Math.abs(p.x)<.06 && p.y<-.15 && p.z>.74 && p.z<.86));
  assert.ok(find(cloud,'sculpted-wing',p => Math.abs(p.x)<.02 && p.y<-.2 && p.z<-.8));
  for (const side of [-1,1]) assert.ok(find(cloud,'sculpted-wing',p => side*p.x>.3 && p.y>.3 && p.z<-.85));
  // Chin turret and belly radome on the Triton; a long ventral fairing on the Global Hawk.
  const mist = galleryAircraft('mist','features'), dusk = galleryAircraft('dusk','features');
  assert.ok(find(mist,'trim-inlays',p => Math.abs(p.x)<.04 && p.y<-.12 && p.z>.7));
  assert.ok(find(mist,'enamel-shell',p => Math.abs(p.x)<.03 && p.y<-.135 && p.z>.2 && p.z<.34));
  assert.ok(!find(dusk,'trim-inlays',p => Math.abs(p.x)<.04 && p.y<-.12 && p.z>.7));
  assert.ok(find(dusk,'enamel-shell',p => Math.abs(p.x)<.03 && p.y<-.112 && p.z>.3 && p.z<.42));
  // The dorsal intake of both HALE models opens above and behind the wing's leading edge.
  for (const group of [mist,dusk]) {
    assert.ok(find(group,'trim-inlays',(p,c) => p.y>.1 && p.z<-.25 && p.z>-.35 && c.r<.05));
    for (const side of [-1,1]) {
      assert.ok(find(group,'trim-inlays',(p,c) => side*p.x>2.4 && (side>0 ? c.r>c.g : c.g>c.r)), 'tip lens on side '+side);
    }
  }
});

test('the wing of each roster model has a dark gap at the ends of its flaps and ailerons', () => {
  for (const style of ['cloud','mist','dusk']) {
    const {position,color} = galleryAircraft(style,'cuts').getObjectByName('sculpted-wing').geometry.attributes;
    // Darkest paint in each twentieth of a unit along the span. The hinge
    // line is the same everywhere, so a gap is a band darker than that.
    const darkest = new Map();
    for (let i=0; i<position.count; i++) {
      const x = position.getX(i), band = Math.round(x*20);
      if (position.getY(i)<.2 && x>.2 && x<2.4) darkest.set(band,Math.min(darkest.get(band)??1,color.getX(i)));
    }
    const levels = [...darkest.values()].sort((a,b) => a-b), hinge = levels[levels.length>>1];
    const gaps = [...darkest].filter(([,level]) => level<.87*hinge).length;
    assert.ok(gaps>=3, style+' has '+gaps+' gaps');
  }
});
