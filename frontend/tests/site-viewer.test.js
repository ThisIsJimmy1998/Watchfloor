// Which OPFOR sites have a 3D scene, that each scene is the one built for it, and that a scene
// handed the watch's state shows that state.
import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneFor, viewableSites, driveFor} from '../src/site-viewer.js';
import {heading} from '../src/defence-sites.js';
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

test('driven by the watch, a battery stands its launchers by readiness and turns its radar to its track', () => {
  const scene = createShoreScene('sam'), packs = [];
  scene.traverse(o => { if (o.name === 'Launch canisters') packs.push(o); });
  assert.equal(packs.length, 4);
  const erected = () => packs.filter(p => Math.abs(p.rotation.x) < 1e-6).length, stowed = () => packs.filter(p => Math.abs(p.rotation.x - Math.PI / 2) < 1e-6).length;
  for (const n of [4, 3, 2, 1]) {
    updateShoreScene(scene, 1000 * n, 0, {erected: n, bearing: null});     // a jump in the clock snaps the site into its state
    assert.equal(erected(), n, `${n} erected`);
    assert.equal(stowed(), 4 - n, `${4 - n} in the travelling position`);
  }
  // a launcher comes up over several seconds, not in a frame
  updateShoreScene(scene, 5000, 0, {erected: 1, bearing: null});
  updateShoreScene(scene, 5000.1, 0, {erected: 4, bearing: null});
  assert.equal(erected(), 1);
  assert.ok(packs.some(p => p.rotation.x > 0 && p.rotation.x < Math.PI / 2), 'rising');
  for (let t = 5000.2; t < 5020; t += .1) updateShoreScene(scene, t, 0, {erected: 4, bearing: null});
  assert.equal(erected(), 4);
  // the engagement radar: north is up the page, bearings run clockwise
  assert.ok(Math.abs(heading(0) - Math.PI) < 1e-9 && Math.abs(heading(90) - Math.PI / 2) < 1e-9 && Math.abs(heading(180)) < 1e-9);
  const head = scene.getObjectByName('Engagement radar') || scene.children.find(o => o.name && /radar/i.test(o.name) && !/search|acquisition/i.test(o.name));
  assert.ok(head, 'the engagement radar is its own part');
  for (const bearing of [20, 135, 260]) {
    updateShoreScene(scene, 9000 + bearing * 100, 0, {erected: 4, bearing});
    assert.ok(Math.abs(Math.sin(head.rotation.y - heading(bearing))) < 1e-6 && Math.cos(head.rotation.y - heading(bearing)) > .99, `faces ${bearing}°`);
  }
  // handed nothing, the scene runs its own drill again
  updateShoreScene(scene, 100, 0);
  const free = createShoreScene('sam'); updateShoreScene(free, 100, 0);
  const pose = group => { const out = []; group.traverse(o => out.push(o.rotation.x, o.rotation.y)); return out.join(); };
  assert.equal(pose(scene), pose(free));
});

test('driven by the watch, a laser site follows its satellite and shows a beam only while it is dazzling', () => {
  const scene = createShoreScene('laser'), beam = scene.getObjectByName('Laser beam'), scope = scene.getObjectByName('Beam director');
  const mount = scope.parent;
  updateShoreScene(scene, 2000, 1, {bearing: 180, elevation: 40, firing: true});
  assert.equal(beam.visible, true);
  assert.ok(Math.abs(mount.rotation.y - heading(180)) < 1e-9, 'the slit faces the satellite\'s bearing');
  assert.ok(Math.abs(scope.rotation.x + 40 * Math.PI / 180) < 1e-9, 'and its elevation');
  const night = beam.material.opacity;
  updateShoreScene(scene, 4000, 0, {bearing: 180, elevation: 40, firing: true});
  assert.ok(beam.visible && beam.material.opacity < night, 'the beam is fainter by day');
  updateShoreScene(scene, 6000, 1, {bearing: 180, elevation: 40, firing: false});
  assert.equal(beam.visible, false, 'tracking without dazzling shows no beam');
  // at a time when the free-running scene would be firing, a parked site is dark and pointing high
  updateShoreScene(scene, 60, 1, {bearing: null, elevation: null, firing: false});
  assert.equal(beam.visible, false);
  assert.ok(-scope.rotation.x > 1.2, 'parked pointing high');
  // the beam comes on and the domes slew over time, not in a frame
  updateShoreScene(scene, 60.1, 1, {bearing: 90, elevation: 30, firing: true});
  assert.ok(beam.material.opacity > 0 && beam.material.opacity < night);
  assert.ok(Math.abs(mount.rotation.y - heading(90)) > .1, 'still slewing');
  for (let t = 60.2; t < 75; t += .1) updateShoreScene(scene, t, 1, {bearing: 90, elevation: 30, firing: true});
  assert.ok(Math.abs(mount.rotation.y - heading(90)) < 1e-6 && Math.abs(beam.material.opacity - night) < 1e-6);
});

test('the watch\'s state for a site becomes the scene\'s moving parts', () => {
  assert.equal(driveFor(null), null);
  assert.deepEqual(driveFor({kind: 'laser', tracking: {bearing: 200, elevation: 50}, firing: {sat: 'LEGION-4'}}), {bearing: 200, elevation: 50, firing: true});
  assert.deepEqual(driveFor({kind: 'laser', tracking: null, firing: null}), {bearing: null, elevation: null, firing: false});
  assert.deepEqual(driveFor({kind: 'sam', erected: 3, tracking: {bearing: 75}}), {erected: 3, bearing: 75});
  assert.deepEqual(driveFor({kind: 'sam', erected: 4, tracking: null}), {erected: 4, bearing: null});
  assert.equal(driveFor({kind: 'jammer'}), null);
});
