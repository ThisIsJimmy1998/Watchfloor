import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3} from 'three';
import {createShoreScene, shoreline} from '../src/shore-scene.js';
import {shoreLens, shoreOrbit} from '../src/shore-orbit.js';

for (const theme of ['solar', 'wind']) {
  test(theme + ' woodland fills one textured batch above the shore, clear of roads and paved pads', () => {
    const shore = shoreline(theme), scene = createShoreScene(theme);
    const fans = scene.children.filter(o => o.name === 'Coastal foliage');
    assert.equal(fans.length, 1);
    const [{geometry: g, material: m}] = fans;
    const {position: p, normal, uv} = g.attributes;
    assert.ok(m.map.generateMipmaps && m.alphaTest > 0);
    assert.equal(m.map.image.width, m.map.image.height);
    assert.equal(m.map.image.data.length, m.map.image.width ** 2 * 4);
    const bytes = Object.values(g.attributes).reduce((n, a) => n + a.array.byteLength, g.index.array.byteLength);
    assert.ok(bytes < 5 * 1024 ** 2);
    const cells = new Uint8Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      assert.ok(shore.height(x,z) > 0);
      assert.ok(Math.abs(z - shore.road(x)) > .63);
      assert.ok(!shore.clear.some(([a,b,c,d]) => x > a && x < c && z > b && z < d));
      const len = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i));
      assert.ok(Math.abs(len - 1) <= .008);
      cells[i] = Math.floor(2 * uv.getX(i)) + 2 * Math.floor(2 * uv.getY(i));
    }
    assert.equal(new Set(cells).size, 4);
    for (let i = 0; i < g.index.count; i += 3) {
      const first = cells[g.index.getX(i)];
      assert.equal(cells[g.index.getX(i + 1)], first);
      assert.equal(cells[g.index.getX(i + 2)], first);
    }
  });
}

test('the roots and their contact shadows follow the triangulated hillside', () => {
  const scene = createShoreScene('wind');
  const coast = scene.getObjectByName('Waterfront').geometry;
  const {position, shoreKind} = coast.attributes;
  const ground = new BufferGeometry();
  ground.setAttribute('position', position);
  const faces = [];
  for (let i = 0; i < coast.index.count; i += 3) {
    if (shoreKind.getX(coast.index.getX(i)) === 7) faces.push(coast.index.getX(i), coast.index.getX(i+1), coast.index.getX(i+2));
  }
  ground.setIndex(faces);
  const hill = new Mesh(ground, new MeshBasicMaterial({side: DoubleSide}));
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const shadow = scene.getObjectByName('Contact shadows').geometry.attributes.position;
  let checked = 0;
  for (let i = 0; i < shadow.count; i += 21 * 13) {
    const x = shadow.getX(i), y = shadow.getY(i), z = shadow.getZ(i);
    if (z > -11 || Math.abs(x) > 19) continue;
    ray.ray.origin.set(x, 6, z);
    const contact = ray.intersectObject(hill)[0];
    assert.ok(Math.abs(contact.point.y + .006 - y) < .00001);
    checked++;
  }
  assert.ok(checked > 25);
});

for (const theme of ['solar', 'wind', 'yard']) {
  test(theme + ' gallery orbit clears the backdrop while retaining the low quay view', () => {
    const scene = createShoreScene(theme), bounds = scene.userData.photoBounds;
    const centre = bounds.getCenter(new Vector3());
    centre.y = (bounds.min.y + bounds.max.y) * .35;
    const reach = bounds.getSize(new Vector3()).length() * 1.55;
    const orbit = shoreOrbit(scene, centre, reach / .6, theme);
    const scenery = ['Waterfront', 'Coastal foliage'].map(name => scene.getObjectByName(name)).filter(Boolean);
    const cast = new Raycaster();
    assert.equal(shoreLens(theme, 1), 1);
    const lens = shoreLens(theme, 4.5), distance = reach * lens / 4.5;
    const radius = bounds.getSize(new Vector3()).length() * .5;
    assert.ok(distance > radius, 'camera stays outside the subject');
    assert.ok(Math.abs(distance / lens - reach / 4.5) < 1e-6, 'image scale is preserved');
    if (theme === 'solar') assert.ok(orbit(Math.PI, .08, distance) > .2);
    for (const zoom of [.6, 1]) {
      const d = reach / zoom;
      assert.equal(orbit(0, .08, d), .08);
      assert.equal(orbit(.7, .42, d), .42);
      for (let j = -360; j <= 360; j++) {
        const a = Math.PI * j / 180;
        const h = orbit(a, .08, d);
        assert.ok(h >= .08 && h <= .65);
        assert.ok(Math.abs(orbit(a + .01746, .08, d) - h) < .054);
        assert.ok(Math.abs(orbit(a + 2 * Math.PI, .08, d) - h) < 1e-6);
        assert.equal(orbit(a, 1.23, d), 1.23);
      }
      const back = theme === 'yard' ? [150, 180, 195, 225, 270, 285] : [150, 165, 180, 195, 210];
      for (const bearing of back) {
        const yaw = bearing * Math.PI / 180, h = orbit(yaw, .08, d);
        const v = new Vector3(Math.sin(yaw) * Math.cos(h), Math.sin(h), Math.cos(yaw) * Math.cos(h));
        cast.set(centre.clone().addScaledVector(v, d), v.negate());
        const hit = cast.intersectObjects(scenery)[0];
        assert.ok(!hit || hit.distance > d - 4.35, theme + ' at ' + bearing + '°');
      }
    }
  });
}
