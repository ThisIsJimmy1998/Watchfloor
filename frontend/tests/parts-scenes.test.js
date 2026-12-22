// The scenes of a requirement asked in two parts (watchfloor/tracks.py MIXED): the place built without what has left
// it, and what has left built without the place, so that nothing carries Yulin's ground or the entrance's island
// out to sea. With no part asked for, each scene is whole, as it was (base-scenes.test.js and sea-scenes hold that).
import test from 'node:test';
import assert from 'node:assert/strict';
import {eastSite, STANDS} from '../src/yulin-plan.js';
import {readFileSync} from 'node:fs';

const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene} = await import('../src/target-scenes.js');
const {standing} = await import('../src/sensor-view.js');
const T = await import('../src/tracks.js');
const {km,destination} = await import('../src/geo.js');
const {harbourPassage} = await import('../src/yulin-harbour.js');
const {inside} = await import('../src/land-outlines.js');

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const req = world.pirs.find(p => p.key === 'SORTIE'), part = T.movingPart(world, req);
const ships = (scene, kind) => { const out = []; scene.group.traverse(o => { if (o.userData.kind && o.userData.L && (!kind || o.userData.kind === kind)) out.push(o); }); return out; };
const lands = scene => scene.group.userData.ground.lands.length;
// the same requirement in another variant, as it is compiled; and a made-up requirement of the other key in parts
const variantOf = (p, variant) => ({...p, variant, parts: {...p.parts, moving: variant === 'benign' && p.key === 'SORTIE' ? {...p.parts.moving, track: null, leaves: null, axis: null} : p.parts.moving}});
const barrier = variant => ({...req, id: 'PIR-9', key: 'BARRIER', variant, extent_m: 3200, deceivable: false, lat: 21.82, lon: 121.28,
  parts: {fixed: {id: 'entrance', name: 'the entrance'}, shows: {},
    moving: {id: 'line', name: 'the line reported', target: 'PIR-9b', title: 'the line', extent_m: 3200, motion: req.parts.moving.motion, reports: req.parts.moving.reports, leaves: null,
      axis: variant === 'true' ? null : variant === 'benign' ? 226 : 90,
      track: variant === 'true' ? [{t: -25200, lat: 21.82, lon: 121.28}, {t: 86400, lat: 21.82, lon: 121.28}] : [{t: -25200, lat: 21.9, lon: 121.4}, {t: 0, lat: 21.82, lon: 121.28}, {t: 86400, lat: 21.2, lon: 120.6}]}}});

test('SORTIE in two parts: the harbour without the column, and the column without the harbour', () => {
  const harbour = buildTargetScene(req, false, {world}), column = buildTargetScene(part, false, {world});
  // the place: Yulin's ground, the ships alongside until they sail and gone after
  assert.ok(lands(harbour) > 3, 'the harbour is laid');
  const alongside = ships(harbour, 'lhd');
  assert.equal(alongside.length, 4);
  harbour.animate(part.leaves - 600); assert.ok(alongside.every(s => s.visible), 'alongside before they sail');
  harbour.animate(part.leaves + 600); assert.ok(alongside.every(s => !s.visible), 'the pier is empty once they have');
  assert.deepEqual(harbour.evidence, [{x: 0, z: -1127, r: 500}, {x: 0, z: -420, r: 650}]);
  // what has left: four large ships in column, turned to their course, and no ground at all
  assert.equal(lands(column), 0, 'the column carries no land with it');
  assert.equal(ships(column, 'lhd').length, 4);
  assert.equal(column.extent, part.extent_m);
  assert.deepEqual(column.evidence.map(e => e.r), [700]); assert.ok(Math.hypot(column.evidence[0].x, column.evidence[0].z) < 1);
  const t = 3600, heading = T.headingAt(part.track, t);
  column.animate(t);
  for (const s of ships(column)) assert.ok(Math.abs(s.userData.heading - heading) < 1e-9 && s.children.some(o => o.name === 'wake'), 'on her course, with her wake');
  // in column along the course: spread a kilometre fore and aft, a few metres abeam
  const axis = part.axis * Math.PI / 180, along = ships(column).map(s => s.position.x * Math.sin(axis) - s.position.z * Math.cos(axis)), abeam = ships(column).map(s => s.position.x * Math.cos(axis) + s.position.z * Math.sin(axis));
  assert.ok(Math.max(...along) - Math.min(...along) > 1000 && Math.max(...abeam.map(Math.abs)) < 10);
  // the other two variants: ships on the moorings and nothing at sea; ships alongside and eight fast craft at sea
  const moored = buildTargetScene(variantOf(req, 'benign'), false, {world});
  assert.ok(ships(moored, 'lhd').length === 4 && ships(moored, 'lhd').every(s => s.position.z < 0 && s.position.z > -1000));
  assert.deepEqual(moored.evidence, harbour.evidence, 'the same of the harbour must be seen whatever is in it');
  const ruse = buildTargetScene(variantOf(req, 'different'), false, {world}), craft = buildTargetScene(T.movingPart(world, variantOf(req, 'different')), false, {world});
  assert.ok(ships(ruse, 'lhd').length === 4 && ships(ruse, 'fac').every(s=>!s.visible) && ships(craft, 'fac').length === 8 && ships(craft, 'lhd').length === 0 && lands(craft) === 0);
  // camouflage is over the harbour and its evidence is still the harbour's
  assert.deepEqual(buildTargetScene(req, true, {world}).evidence, harbour.evidence);
  // with no world (a tool, the gallery) and with the switch off, the scene is whole
  const whole = buildTargetScene({...req, parts: null}, false, {world});
  assert.ok(ships(whole, 'lhd').length === 4 && ships(whole, 'lhd').every(s => s.position.z > 300) && whole.evidence.length === 2 && whole.evidence[0].z === 900);
});

test('BARRIER in two parts: the entrance and its islands are the place; the line reported is what moves, or does not', () => {
  for (const variant of ['true', 'benign', 'different']) {
    const pir = barrier(variant), line = T.movingPart(world, pir), place = buildTargetScene(pir, false, {world}), subject = buildTargetScene(line, false, {world});
    assert.ok(lands(place) >= 2 && lands(subject) === 0, `${variant}: the island is the place's alone`);
    assert.deepEqual(place.evidence, [{x: -640, z: -200, r: 700}], 'the water where a barrier would lie');
    assert.equal(ships(place).length, 0, `${variant}: no vessel is the place's`);
    assert.equal(ships(subject, 'workboat').length, 2, `${variant}: two vessels with the line`);
  }
  // anchored: the line lies in the entrance, so one picture shows both parts
  const laid = buildTargetScene(T.movingPart(world, barrier('true')), false, {world});
  assert.deepEqual(laid.evidence, [{x: -640, z: -200, r: 700}]);
  // under tow: the string turns to its course about its own middle
  const tow = barrier('benign'), towed = buildTargetScene(T.movingPart(world, tow), false, {world});
  assert.deepEqual(towed.evidence, [{x: 0, z: 0, r: 640}]);
  const string = towed.group.children.find(o => o.isGroup && o.children.some(c => c.name === 'pen'));
  assert.equal(string.children.filter(c => c.name === 'pen').length, 10);
  towed.animate(3600);
  assert.ok(Math.abs(string.rotation.y + (T.headingAt(tow.parts.moving.track, 3600) - 51) * Math.PI / 180) < 1e-9);
  // laying: the two craft work in company and turn together
  const laying = buildTargetScene(T.movingPart(world, barrier('different')), false, {world});
  laying.animate(3600);
  assert.ok(ships(laying).every(s => Math.abs(s.userData.heading - T.headingAt(barrier('different').parts.moving.track, 3600)) < 1e-9));
});

test('in the world the two parts stand as two scenes, each where it truly is; what is not there does not stand', () => {
  const scenes = world.pirs.map(pir => ({pir, ccd: false})), t = 3600, at = T.truthAt(world, part, t);
  assert.ok(km(at, req) > 60, 'the column is well out to sea');
  const atSea = standing(world, {at, scenes}, t).map(x => x.pir.id), atYulin = standing(world, {at: req, scenes}, t).map(x => x.pir.id);
  assert.ok(atSea.includes(part.id) && !atSea.includes(req.id), 'a picture of the column has the column and not the harbour');
  assert.ok(atYulin.includes(req.id) && !atYulin.includes(part.id), 'a picture of the harbour has the harbour and not the column');
  // before it sails it is the harbour's; where nothing sailed there is nothing to stand
  assert.ok(!standing(world, {at: req, scenes}, part.leaves - 60).some(x => x.pir.id === part.id));
  assert.ok(standing(world, {at: req, scenes}, part.leaves + 60).some(x => x.pir.id === part.id), 'as it clears the mouth both are in the picture');
  const empty = {...world, pirs: world.pirs.map(p => p.id === req.id ? variantOf(req, 'benign') : p)};
  assert.ok(!standing(empty, {at, scenes: empty.pirs.map(pir => ({pir, ccd: false}))}, t).some(x => x.pir.of));
});

test('Yulin keeps a real watch alongside and only shows decoys during deception after departure', () => {
  const normal = buildTargetScene(req, false, {world});
  const covered = buildTargetScene(req, true, {world});
  for (const scene of [normal, covered]) {
    const visible = () => ships(scene).filter(s => s.visible);
    const fakes = () => scene.group.children.filter(o => o.name === 'netted pontoon' && o.visible);
    const early = part.leaves - 1800;
    scene.animate(early);
    assert.equal(visible().length,6);
    assert.equal(fakes().length,0);
    const alongside = visible().map(h=>h.position.toArray());
    scene.animate(part.leaves - 120);
    assert.ok(visible().some(s => s.userData.departing && s.userData.speed > 0 && s.getObjectByName('wake')));
    scene.animate(part.leaves);
    assert.deepEqual(visible().map(s=>s.userData.kind), ['frigate','auxiliary']);
    const site = eastSite(STANDS.SORTIE.point);
    const [inner,outer] = visible().map(s => { const p = site.undo(s.position.x, s.position.z); return {...s.userData, x: p.x, z: +p.z.toFixed(6), heading: +(s.userData.heading + p.yaw * 180 / Math.PI).toFixed(6)}; });
    assert.equal(inner.heading,outer.heading);
    assert.equal(inner.z,outer.z);
    const gap = inner.x-outer.x-(inner.B+outer.B)/2;
    assert.ok(gap >= 3 && gap <= 4, 'a fender fits between the two moored ships');
    for (const hull of [inner,outer]) {
      assert.ok(hull.x+hull.B/2 < 917, 'clear of the innermost pier');
      assert.ok(hull.z-hull.L/2 > -135, 'clear of the quay');
    }
    assert.equal(fakes().length,scene===covered ? 2 : 0);
    for (const fake of fakes()) {
      assert.ok(!fake.userData.L && !fake.getObjectByName('wake'));
      fake.traverse(o=>assert.ok(!o.userData.L));
    }
    assert.deepEqual(scene.evidence,normal.evidence);
    scene.animate(early);
    assert.deepEqual(visible().map(h=>h.position.toArray()),alongside);
    assert.ok(!visible().some(s=>s.getObjectByName('wake')));
    assert.equal(fakes().length,0);
    scene.dispose();
  }
});

// Project both hull rectangles onto each ship's longitudinal and transverse
// axes. A gap on any axis means the ships are clear, even mid-turn.
function hullsClear(a, b, length, beam) {
  const delta = (a.heading - b.heading) * Math.PI / 180;
  const c = Math.abs(Math.cos(delta)), s = Math.abs(Math.sin(delta));
  const dx = a.x - b.x, dz = a.z - b.z;
  return [a, b].some(ship => {
    const angle = ship.heading * Math.PI / 180, x = Math.sin(angle), z = Math.cos(angle);
    return 2 * Math.abs(dx * x - dz * z) > length * (1 + c) + beam * s ||
           2 * Math.abs(dx * z + dz * x) > beam * (1 + c) + length * s;
  });
}

test('departures clear the piers and join the offshore track at its position and speed', () => {
  const harbour = buildTargetScene(req, false, {world}), lands = harbour.group.userData.ground.lands;
  for (const variant of ['true','different']) for (const axis of [168,179.5,190]) {
    const large=variant==='true', speed=large?16:27, L=large?237:43, B=large?36:8;
    const moving = {...req.parts.moving,axis,leaves:0,
      track:[{t:0,lat:req.lat,lon:req.lon},{t:3600,...destination(req,axis,speed*1.852)}]};
    const paths=harbourPassage(variant,moving,eastSite(STANDS.SORTIE.point));
    for (let t = Math.floor(Math.min(...paths.map(p => p.leave))); t <= 0; t += 2) {
      const fleet = paths.map(p => p.at(t));
      for (let i = 0; i < fleet.length; i++) for (let j = 0; j < i; j++)
        assert.ok(hullsClear(fleet[i], fleet[j], L, B), `${variant} ships ${i} and ${j} overlap at ${t} on ${axis}`);
    }
    const fixed = {...req, variant, parts:{...req.parts,moving}};
    const column = buildTargetScene(T.movingPart(world,fixed),false,{world});
    column.animate(0);
    const company=ships(column);
    assert.equal(company.length,large?4:8);
    for(const [i,path] of paths.entries()) {
      const end=path.at(0), real=company[i];
      assert.ok(Math.hypot(end.x-real.position.x,end.z-real.position.z)<.01);
      assert.ok(Math.abs(end.kn-real.userData.speed)<.001 && Math.abs(end.kn-speed)<.001);
      assert.ok(Math.abs(end.heading-real.userData.heading)<.1);
      for(let t=Math.floor(path.leave);t<0;t+=2) {
        const p=path.at(t), next=path.at(t+.1);
        const measured = Math.hypot(next.x-p.x,next.z-p.z)*36000/1852;
        assert.ok(Math.abs(measured-p.kn)<.38, 'visual speed follows distance travelled');
        assert.ok(p.kn<=speed+.01);
        const a=p.heading*Math.PI/180, sn=Math.sin(a),cs=Math.cos(a);
        for (const u of [-L/2,0,L/2]) for (const v of [-B/2,B/2]) {
          const x=p.x+u*sn+v*cs, z=p.z-u*cs+v*sn;
          for (const l of lands) {
            const [x0,z0,x1,z1]=l.shape.bounds;
            if(x>=x0 && x<=x1 && z>=z0 && z<=z1)
              assert.ok(!inside(l.points,x,z),`${variant} ${i} grounded at ${t} on ${axis}`);
          }
        }
      }
    }
    column.dispose();
  }
  harbour.dispose();
});
