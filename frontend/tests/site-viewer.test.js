// Which OPFOR sites have a 3D reference scene, and that each scene is the one built for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneFor, viewableSites} from '../src/site-viewer.js';
import {createShoreScene, updateShoreScene} from '../src/shore-scene.js';
import {world} from './helpers.js';

test('HQ-9B batteries and laser sites have a scene; other threats do not borrow one', () => {
  const shown = viewableSites(world);
  assert.deepEqual(shown.filter(e => e.scene === 'sam').map(e => e.site.id).sort(), world.threats.filter(t => /HQ-9B battery/.test(t.name)).map(t => t.id).sort());
  assert.deepEqual(shown.filter(e => e.scene === 'laser').map(e => e.site.id).sort(), world.asat.filter(s => s.kind === 'asat_laser').map(s => s.id).sort());
  assert.equal(shown.filter(e => e.scene === 'sam').length, 3);
  assert.equal(shown.filter(e => e.scene === 'laser').length, 3);
  for (const site of [...world.threats, ...world.asat]) {
    if (/S-400|frigate|Fighter/i.test(site.name) || site.kind === 'asat_jammer') assert.equal(sceneFor(site), null, site.name);
  }
});

test('each reference scene builds, has bounds to frame, and is posed by the clock alone', () => {
  for (const theme of ['sam', 'laser']) {
    const scene = createShoreScene(theme), again = createShoreScene(theme);
    assert.ok(scene.userData.photoBounds && !scene.userData.photoBounds.isEmpty(), theme);
    const pose = group => { const out = []; group.traverse(o => out.push(o.rotation.x, o.rotation.y, o.rotation.z)); return out.join(); };
    updateShoreScene(scene, 5000, 1); updateShoreScene(scene, 40, 0); updateShoreScene(scene, 5000, 1);
    updateShoreScene(again, 5000, 1);
    assert.equal(pose(scene), pose(again), 'a seek restores the same pose');
    updateShoreScene(again, 5075, 1);
    assert.notEqual(pose(scene), pose(again), 'the site moves with the clock');
  }
  const laser = createShoreScene('laser'), beam = laser.getObjectByName('Laser beam');
  assert.ok(beam, 'the laser site has a beam');
  updateShoreScene(laser, 60, 1);
  const night = beam.material.opacity;
  updateShoreScene(laser, 60, 0);
  assert.ok(beam.visible && night > beam.material.opacity, 'the beam is brighter after dark');
  updateShoreScene(laser, 150, 1);
  assert.equal(beam.visible, false, 'and it is off between firings');
});
