// Two scenic airports. These original districts take their colours, broad
// layout, building styles and surrounding land use from the supplied
// aerial photographs. The positions, roads and dimensions are approximate.
import {siteDetail} from './site-detail.js';
import jianqiaoTower from './apron-tower-jianqiao.js';
import lingshuiTower from './apron-tower-lingshui.js';
import {localStreets} from './local-streets.js';
import * as THREE from 'three';
import {streetGlow} from './street-light.js';
import {tone, paintMaterial} from './target-core.js';
import {draft, hash, paint, P} from './target-works.js';
import {finishGround, land, random} from './target-ground.js';
import {lightsOf, lightMesh, bulk, fast} from './scenes-hainan.js';
import {fieldLeaves} from './scenes-blue.js';
import {woodland} from './airfield-foliage.js';
import {palmsOf} from './suburb-detail.js';
import {terminalFleet, entrance} from './terminal-detail.js';
import {sequenceLights} from './airfield-lighting.js';
import {van, serviceFleet, baggageTrain} from './airfield-vehicles.js';
import {weatheredWorks} from './surface-finish.js';
import {sunElevation} from './geo.js';
import {surroundings} from './airport-neighbourhood.js';
import {rampMesh, rampContact} from './ramp-aircraft.js';
import {strips, hardstand, apronLighting, stripe, centre, airportFinish, airportGround} from './airport-pavement.js';

const base = 3.28;

// A catchment, surrounded by streets and the generic country beyond.
// Following the edge of the fields avoids a square patch in wide views.
// The outermost buildings stand in individual courtyards over the same
// plain as the regional streets, so the hand-built area tapers into them.
function catchment(north) {
  const rx = north ? 2300 : 2010, rz = north ? 1800 : 2400;
  return Array.from({length: 336}, (_, i) => {
    const a = i * Math.PI * 2 / 336;
    const c = Math.cos(a), s = Math.sin(a);
    const r = .975 + .063 * Math.cos(5 * a) + .046 * Math.sin(11 * a) +
      .024 * Math.cos(23 * a) + .036 * Math.sin(35 * a) + .035 * hash(i, 813);
    return [c * rx * r, s * rz * r];
  });
}
export function buildAirfieldDistrict(place, world = null) {
  const group = new THREE.Group();
  group.name = place.key;
  const north = place.airport === 'JIANQIAO';
  const lights = lightsOf(), d = draft(), B = bulk(1 << 16), blocks = fast(d, B);
  const yaw = north ? .418 : -1;
  const uNight = {value: 0};
  const ctx = {routes:localStreets(),place, group, north, d, blocks, lights, yaw, elevation: base, night: uNight, rnd: random(place.key), trees: [], palms: [], cars: [], fleet: [], terminal: terminalFleet()};
  land(group, catchment(north), {h: base, color: north ? 0x495742 : 0x415f39,
    kind: 'scrub', edge: 'none'});
  finishGround(group, 0);
  group.userData.ground.levelRadius = 4040;
  group.userData.ground.cityBox = place.box;
  airportGround(group.userData.ground.lands[0].mesh.material, yaw, !north);
  layout(ctx);
  const finish = airportFinish(yaw, !north, uNight);
  d.build(group, base, finish);
  group.add(rampMesh(ctx.fleet, base + .118));
  serviceFleet(group, d, base);
  ctx.terminal.finish(group, base);
  if (B.count) {
    const district = B.mesh('neighbourhoods');
    district.material = weatheredWorks();
    district.position.y = base;
    group.add(district);
  }
  if (ctx.trees.length || ctx.palms.length) {
    const leaves = fieldLeaves(paintMaterial({roughness: .9, side: THREE.DoubleSide}));
    woodland(group, [ctx.trees], leaves, true, true);
    palmsOf(group, ctx.palms, leaves);
  }
  // Put spill on the surfaces themselves, including the wings and parked
  // vehicles. The light-map is allocated lazily at dusk and belongs to
  // this scene only. The separate point sprites represent visible lenses.
  const spill = streetGlow(group,lights,uNight,base,{scale:.87});
  const lighting = lightMesh({...lights, pools: []}, uNight);
  const points = lighting.getObjectByName('country lights');
  const tick=sequenceLights(points,lights);
  lighting.position.y = base;
  group.add(lighting);
  const epoch = world?.epoch && Date.parse(world.epoch);
  const activity = ctx.routes.build(group);
  function animate(t,observed) {
    activity.update(t,observed);
    group.userData.animate?.(t);
    tick(t);
    const angle = epoch ? sunElevation(place.lat, place.lon, epoch + t * 1000) : 43;
    uNight.value = 1 - THREE.MathUtils.smoothstep(angle, -6, 3);
    spill.prepare();
  }
  animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [], animate,
    dispose() {
      activity.dispose();
      spill.dispose();
      finish.dispose();
      ctx.facades.dispose();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
        if (o.material?.isShaderMaterial) o.material.dispose();
      });
    }};
}

function layout(ctx) {
  const {north, d, yaw} = ctx;
  d.in(0, 0, yaw, () => {
    strips(ctx);
    if (north) jianqiao(ctx);
    else lingshui(ctx);
    ctx.facades = surroundings(ctx);
  });
}

const sides = [-1, 1], tau = 2 * Math.PI;
const disc = new THREE.CircleGeometry(1, 80).rotateX(-Math.PI / 2).toNonIndexed();
const slate = tone(0x62787b, .8, .54), teal = tone(0x416672, .52, .45);
const porcelain = tone(0xcfcbc0, .85, .56), faded = tone(0x92a4a6, .76, .58);
const paleGreen = tone(0x6f8e7d, .92, .59);
const redLine = paint(0xb95038), oldPaint = paint(0xc5c3b6);

// The transform of each ramp also orients the tricycle gear and the nose
// mark below it. The heading follows the nose, including on the skewed bays.
function aircraft({fleet, d}, kind, x, z, direction = Math.PI / 2, offsetY = 0) {
  const [u, v] = d.where(x, z), [a, b] = d.where(x + Math.cos(direction), z - Math.sin(direction));
  rampContact(d, kind, x, z, direction, .181);
  fleet.push({kind, x: u, z: v, offsetY, heading: Math.atan2(a - u, v - b) * 180 / Math.PI});
}

function stand(ctx, x, z, radius, kind = null, yaw = 0) {
  const {d, rnd} = ctx;
  d.in(x, z, yaw, () => {
    d.line(0, radius + 6, 0, -radius * .72, .29, centre, .17);
    d.arc(0, 0, radius, Math.PI * .82, Math.PI * 2.18, .23, oldPaint, .167, 32);
    for (const i of [0, 1, 2]) d.plate(0, -radius * (.72 - i * .13), 3.2 - i * .5, .25, centre, .174);
    for (const s of sides) {
      d.line(s * radius, radius * .6, s * radius, -radius * .58, .22, redLine, .16);
      d.stain('rubber', radius * .21 * s, radius * .41, .55, radius * .84, rnd() * .04, true, .165);
      d.stain('grime', s * .33 * radius, 2, 2.4, 5, rnd(), true, .165);
    }
    if (kind) aircraft(ctx, kind, 0, 0);
  });
}

// An older domestic terminal, with a stepped roof, recessed curtain walls,
// a shaded arrivals level and a screened mechanical floor. The perimeter is
// read from both the terminal road and the apron.
function concourse({d, lights, north}, x, z, span) {
  d.in(x, z, 0, () => {
    d.claim(0, 0, span + 10, 58);
    const length = span / 2;
    entrance(d, span);
    d.box(0, 0, span + 6, 50, .66, P.concrete);
    d.box(0, 0, span, 34, 12.1, porcelain);
    d.box(0, 0, span + 2, 38, .74, P.render, 12.1);
    d.box(0, 0, span + 1, 37, .14, P.roofFlat, 12.85);
    d.box(0, 0, span * .69, 28, 3.7, slate, 12.96);
    d.vault(0, 0, span * .72, 32, 3.55, north ? faded : P.roofGrey, 16.65);
    for (let x = -span * .33; x <= span * .33; x += 8) {
      d.vault(x, 0, .28, 32.3, 3.64, P.galv, 16.73);
      for (const s of sides) {
        d.box(x, s * 14.12, 7.5, .24, 2.8, teal, 13.25);
        d.box(x, s * 14.29, 7.5, .14, .1, P.galv, 14.77);
      }
    }
    for (const s of sides) {
      for (const y of [2, 6.6]) {
        d.box(0, s * 17.06, span - 1.4, .16, 4, teal, y);
        d.box(0, s * 17.28, span, .51, .28, P.galv, y + 2.9);
        d.box(0, s * 17.45, span, .27, .08, P.dark, y + 3.17);
      }
      const bays = Math.round(span / 7.5), w = span / bays;
      for (let i = 0; i <= bays; i++) {
        const u = -length + i * w;
        d.box(u, s * 17.33, .67, .7, 11.78, P.cream, .65);
        if (i === bays) continue;
        for (let j = 1; j <= 3; j++) d.box(u + j * w / 4, s * 17.2, .1, .28, 9.22, P.steel, 1.87);
        if (i % 3 === 1) {
          d.box(u + w * .5, s * 17.48, 4.08, .35, 3.7, P.glass, .65);
          d.box(u + w * .5, s * 17.54, .14, .38, 3.73, P.galv, .65);
          for (let k = 1; k <= 4; k++) d.box(u + w * .5, s * (17.78 + .41 * k), 5.2, .42, .66 - .14 * k, P.kerb);
        }
        if (i % 2) {
          d.box(u, s * 22.4, .46, .46, 5.15, P.cream);
          d.box(u, s * 21.1, .34, 7.4, .39, slate, 5.53);
          lights.lamp(...d.where(u, s * 22.65), 'warm', .95, 5.17);
        }
        lights.lamp(...d.where(u + w / 2, s * 17.81), i % 4 ? 'warm' : 'cool', .79, 8.43);
      }
      d.box(0, s * 20.85, span + 1, 7.7, .43, P.galv, 5.14);
      d.box(0, s * 24.74, span + 1, .15, .72, slate, 5.02);
      for (let j = 0; j < 5; j++) {
        const u = s * (length - 7), v = (j - 2) * 5.4;
        d.box(u, v, 6.7, 3.8, 1.96, P.render, 13.03);
        d.box(u, v, 6.26, 3.4, .12, P.fresh, 14.98);
        for (const t of sides) {
          d.pole(u + t * 1.56, v, 1.14, .23, P.dark, 15.06);
          d.pole(u + t * 1.56, v, .48, .3, P.steel, 15.07);
        }
      }
      d.box(s * length, 0, .4, 25, 4, teal, 6.57);
      for (let i = -5; i <= 5; i++) d.box(s * (length + .12), i * 2.12, .45, .15, 4.01, P.steel, 6.57);
    }
  });
}

function apron(ctx, x, z, width, yaw, kinds) {
  const {d, lights} = ctx;
  d.in(x, z, yaw, () => {
    hardstand(ctx, 0, 0, width, 148, ctx.north ? P.concrete : P.fresh);
    d.line(-width / 2, -19, width / 2, -19, .33, redLine, .164);
    d.line(-width / 2, 54, width / 2, 54, .38, centre, .172);
    for (const dz of [-39, -31]) d.line(-width / 2, dz, width / 2, dz, .19, stripe, .158);
    d.line(-width / 2, -35, width / 2, -35, .17, stripe, .158, 2, 3);
    for (const s of sides) {
      for (let j = 0; j < 8; j++) d.plate(s * 29 + j * .9, -35, .42, 7, oldPaint, .172);
      for (let j = 0; j < 5; j++) {
        const u = s * (width / 2 - 18) - j * 3.6 * s;
        d.plate(u, -26, .18, 8, stripe, .162);
        if (j % 2) van(d, u + 1.8 * s, -26.8, -Math.PI / 2, j > 2, .14);
      }
    }
    apronLighting(ctx, 4, width * .91, -42);
    const step = (width - 44) / kinds.length;
    ctx.terminal.detail(d, width, step, kinds);
    kinds.forEach((kind, i) => {
      const u = (i - (kinds.length - 1) * .5) * step;
      stand(ctx, u, 13, 24, kind);
      d.line(u, 43, u, 54, .29, centre, .17);
      d.figures(String(i + 1), u + 4, 44, 2.7, oldPaint, .179);
      if (kind) {
        van(d, u + 19, -9, .04, i % 2 === 0, .146);
        lights.lamp(...d.where(u + 19, -9), 'warm', .37, 2.33);
      }
    });
    concourse(ctx, 0, -68, ctx.north ? 134 : 160);
    // Preserve the terminal annex and the footprint in the apron frame.
    // The access core, glass cab and gallery form one static instance.
    d.in(width * .37, -73, 0, () => {
      d.block(-11, 3, 26, 13, 2, {wall: P.cream, seed: 5});
      d.claim(0, 0, 10, 10);
      const [east,south] = d.where(0,0);
      siteDetail(ctx.group, ctx.place.airport + ' control tower',
        ctx.north ? jianqiaoTower : lingshuiTower, [[east,base,south,ctx.yaw+yaw]]);
    });
    d.in(-74, -24, .044, () => baggageTrain(d, 0, 0, 0, P.plant), .13);
    for (const s of sides) {
      d.run(s * (width * .5 - 31), 54, s * (width * .5 - 31), 122, 24, 0, P.concrete, .114);
      d.line(s * (width * .5 - 31), 54, s * (width * .5 - 31), 122, .37, centre, .172);
    }
  });
}

// Low individual service bays interleaved with a few larger spans. The
// Chinese fields have different roofs, alignments and apron arrangements.
function bays(ctx, x, z, n, width, depth, yaw, roof) {
  const {d, lights} = ctx;
  d.in(x, z, yaw, () => {
    hardstand(ctx, 0, depth * .63, n * width + 8, depth * 2.03, P.old);
    d.hangars(0, 0, n, width, depth, 10.6, {roof, open: [1]});
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * width;
      d.plate(u, depth * 1.04, .23, depth, centre, .161);
      for (const s of sides) {
        const p = u + s * (width / 2 - 3.8);
        d.plate(p, depth, .17, depth * .88, oldPaint, .156);
        lights.lamp(...d.where(p, depth * .5 + 1.91), 'warm', .89, 10.63);
      }
      if (i % 3 === 2) van(d, u - width / 2 + 2, depth - 8, .5 * Math.PI, i % 2 === 1, .133);
    }
    d.line(-n * width / 2, depth * 1.52, n * width / 2, depth * 1.52, .23, centre, .168);
  });
}

function jianqiao(ctx) {
  const {d, lights, yaw} = ctx;
  apron(ctx, -1202, -320, 334, .015, ['commuter', null, 'airlinerBlue', 'businessJet', null]);
  d.shed(-1397, -408, 39, 35, 9, {roof: slate, doors: 2});
  d.hall(-947, -379, 81, 58, 15, {yaw: .12, roof: paleGreen, open: .6});
  hardstand(ctx, -946, -316, 142, 119);
  d.run(-950, -283, -962, -206, 21, 0, P.concrete, .116);
  d.line(-950, -283, -962, -206, .32, centre, .173);
  d.in(-774, -219, -.018, () => {
    for (let j = 0; j < 4; j++) {
      const x = 47 * j;
      d.plate(x, -58, 12, 151, P.concrete, .118);
      d.put(disc, P.concrete, x, .129, -133, 17.6, 1, 17.6);
      d.line(x, -132, x, 10, .24, centre, .163);
      d.arc(x, -133, 12, -2.9, -.15, .28, oldPaint, .165, 12);
    }
  });
  // Historic dispersal strip at an angle to the newer runway.
  d.in(-386, -559, -yaw, () => {
    d.claim(0, 0, 659, 275, 1);
    d.plate(0, 0, 636, 24, P.concrete, .125);
    d.line(-313, 0, 313, 0, .34, centre, .165);
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * 46;
      for (const s of sides) {
        if (j > 10 && s > 0) continue;
        const z = s * (j % 2 ? 75 : 120);
        d.plate(x, z / 2, 12, Math.abs(z), P.fresh, .113);
        d.put(disc, P.concrete, x, .122, z, 16.8, 1, 16.8);
        d.arc(x, z, 16.1, 0, tau, .109, P.joint, .13, 56);
        for (let k = -2; k <= 2; k++) {
          const u = k * 5.1;
          const l = Math.sqrt(16.7**2 - u**2) * 2;
          d.plate(x + u, z, .095, l, P.joint, .137);
          d.plate(x, z + u, l, .093, P.joint, .141);
        }
        for (const t of sides) {
          d.stain('rubber', x + 1.67 * t, z - s * 5.5, 1.24, 16, -.038*t, true, .148);
          d.stain('grime', x + 11*t, z, 4, 9, t, true, .157);
          d.plate(x + t * 8.4, z - 3, 1.8, .19, oldPaint, .173);
        }
        d.line(x, 0, x, z, .24, centre, .176);
        d.arc(x, z, 13, 0, tau, .18, oldPaint, .16, 48);
        d.stain('grime', x, z, 9, 7, j, true, .166);
        if ((j + 3 * s + 2) % 5 === 0) aircraft(ctx, j % 3 ? 'lightProp' : 'businessJet', x, z, -s * 1.61, .004);
        lights.lamp(...d.where(x - 11, z), 'blue', .47, .54);
      }
    }
    d.line(-318, 0, -340, 12, 23, P.concrete, .116);
  });
  // Endpoints of the spur in runway coordinates.
  const u = -386 + Math.cos(yaw) * 318, v = -559 + Math.sin(yaw) * 318;
  d.path([[u, v], [u + 75, v + 35], [u + 123, -205]], 22, P.concrete, .12);
  d.path([[u, v], [u + 75, v + 35], [u + 123, -205]], .3, centre, .168);
  d.path([[-696, -686], [-865, -516], [-869, -346], [-902, -317]], 21, P.concrete, .108);
  bays(ctx, 295, -302, 8, 43, 41, 0, paleGreen);
  bays(ctx, 623, -305, 5, 47, 41, 0, slate);
  for (const x of [146, 379, 574, 712]) d.plate(x, -226, 18, 49, P.old, .109);
  for (let j = 0; j < 9; j++) d.shed(186 + j * 61, -395, 49, 26, 8.2, {doors: j % 3, roof: j % 2 ? faded : P.roofGrey, seed: 84 + j});
}

function lingshui(ctx) {
  const {d} = ctx;
  apron(ctx, -391, 323, 510, Math.PI, ['airlinerRed', null, 'businessJet', 'airlinerBlue', null, 'commuter', 'businessJet', null]);
  bays(ctx, 970, 354, 8, 46, 46, Math.PI, P.roofGrey);
  for (const x of [821, 991, 1119]) d.plate(x, 245, 19, 96, P.old, .102);
  hardstand(ctx, 327, 287, 680, 148, P.concrete);
  for (let i = 0; i < 12; i++) {
    const x = 29 + 54 * i;
    stand(ctx, x, 289, 23, i === 2 || i === 4 ? 'commuter' : i === 11 ? 'businessJet' : null, Math.PI);
    d.line(x, 260, x, 205, .3, centre, .167);
  }
  for (let j = 0; j < 5; j++) d.hall(66 + j * 125, 389, 80, 58, 15.7,
    {yaw: Math.PI, roof: j % 2 ? faded : P.roofGrey, open: j === 3 ? .75 : 0});
  d.in(340, 349, Math.PI, () => apronLighting(ctx, 6, 632, 0));
  d.plate(-989, 334, 587, 9, P.old, .087);
  for (let j = 0; j < 7; j++) {
    const x = -1220 + j * 80;
    d.shed(x, 367, 54, 29, 8.2, {yaw: Math.PI, roof: j === 1 || j === 5 ? P.roofBlue : faded, doors: 4, seed: 313 + j});
    d.plate(x, 341, 63, 24, P.concrete, .1);
    van(d, x - 15, 343, .02, j % 3 > 0);
  }
  bays(ctx, -1121, 512, 4, 51, 41, Math.PI, slate);
  for (const x of [-1260, -940]) d.plate(x, 322, 18, 241, P.old, .099);
  d.plate(-1100, 442, 329, 19, P.old, .108);
}
