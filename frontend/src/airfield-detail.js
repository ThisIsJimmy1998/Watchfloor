// Airside scenery in each field's u, v frame. All premises, numbers, colours
// and heights here are invented. The field and its aircraft own their paths.
import * as THREE from 'three';
import {padOf, toSite, toField, wayOn} from './blue-bases.js';
import {draft, P, hash, paint} from './target-works.js';
import {tone} from './target-core.js';
import {verge} from './airfield-verge.js';
import {seaTiles} from './target-water.js';
import {van} from './airfield-vehicles.js';
import {parking} from './airfield-district.js';
import {eastShop, workshopDrive, workshopBack, workshopLights} from './andersen-flightline.js';
import {architecture, buildingDetail} from './airfield-architecture.js';
import {completeTower} from './tower-detail.js';
import {runwayFinish} from './runway-paint.js';

const amber = paint(0xfac232), vermilion = tone(0xbe3825), blue = tone(0x305f99);
const porcelain = tone(0xd9d6ca), rust = tone(0x8f4837), ocean = tone(0x47687f);
const sill = tone(0x61625e);
const panel = new THREE.PlaneGeometry().toNonIndexed();

// Feed the infill the exact same runs as the rails, including partial
// spans where an approach road intersects the perimeter at an angle.
export function perimeter(d, outline, openings = []) {
  const spans = [], loop = [...outline, outline[0]];
  d.road(loop, 5, P.gravel, .04);
  for (let i = 1; i < loop.length; i++) {
    const [a, b] = loop[i - 1], [c, e] = loop[i];
    const length = Math.hypot(c - a, e - b);
    const dx = (c - a) / length, dz = (e - b) / length;
    // Keep the gravel patrol route continuous, but break both rails
    // and the post line where a road passes through the perimeter.
    const gaps = [];
    for (const [x, z, radius] of openings) {
      const along = (x-a)*dx + (z-b)*dz;
      const offset = (x-a)*dz - (z-b)*dx;
      if (Math.abs(offset) >= radius) continue;
      const half = Math.sqrt(radius*radius - offset*offset);
      if (along+half > 0 && along-half < length) gaps.push([along-half, along+half]);
    }
    gaps.sort((l,r) => l[0]-r[0]);
    let start = 0;
    for (const [end, next] of [...gaps, [length, length]]) {
      if (end > start) {
        const x = a + start*dx, z = b + start*dz;
        const u = a + end*dx, v = b + end*dz;
        spans.push([x, z, u, v]);
        d.run(x, z, u, v, .1, .12, P.joint, .03);
        d.run(x, z, u, v, .052, .045, sill, 2.24);
        const n = Math.ceil((end-start)/9);
        for (let j = 0; j < n; j++)
          d.box(x + (u-x)*j/n, z + (v-z)*j/n, .094, .094, 2.46, j % 7 ? sill : P.galv);
        if (end < length) d.box(u, v, .094, .094, 2.46, P.galv);
      }
      start = Math.max(start, next);
    }
  }
  return spans;
}

// Only the mast and footing stay in the static model. The two sleeves
// share a wind-driven geometry created by airfield-weather.
export function windsock(d, u, v) {
  d.hoop(u, v, 6, porcelain, .08);
  d.cyl(u, v, .72, .19, P.concrete);
  d.pole(u, v, .12, 7.1, porcelain);
  d.pole(u, v, .17, .23, P.steel, 6.82);
  d.pole(u, v, .18, .18, vermilion, 7.11);
}

// Painted vertical lettering made of strokes, using the same light and
// sensor material as the panel behind it. One stroke is two triangles.
const alphabet = {
  0: '0008686000', 1: '264840 2060', 2: '086864040060',
  3: '08686000 1464', 4: '080464 6860', 5: '680804646000',
  6: '680800606404', 7: '086820', 8: '00606808000464', 9: '006068080464',
  A: '003860 1454', L: '080060', R: '000858645404 3460', '-': '1454',
  P: '00085867655404', W: '0800346068', N: '00086068', B: '00085867655404 5463615000',
  C: '6758180701105061', H: '0800 6860 0464', M: '0008346860',
  K: '0800 680460', O: '581807011050616758', S: '675818070514546361501001', I: '0868 3830 0060',
  U: '080220406268', V: '083068', F: '000868 0454', Y: '083468 3430', ' ': '',
  G: '67581807011050616434', T: '0868 3830', E: '68080060 0454', D: '00084866624000',
};

// Each tower has its own ground anchor. A single transform for a whole
// district can move the roof several metres relative to the local depth pass.
const drum = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).toNonIndexed();
const disc = new THREE.CircleGeometry(1, 48).toNonIndexed();
const column = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).toNonIndexed();

// A single skin from the floor to the vent hood. Each open course starts
// on the previous one's last ring, so no second wall shows through a rim
// when the depth buffer loses precision at long range.
const tankRings = [
  // Height above the floor, outer radius, finish of the span up to here.
  [0, 10],
  [.065, 10.12, P.steel], [.24, 10.12, P.galv], [.31, 10, P.galv],
  [2.75, 10, tone(0xd8dbd8, .95, .5)],
  [5.3, 10, tone(0xdfe1dc, .95, .5)],
  [7.78, 10, P.tank],
  // Projecting drip edge and shallow pitched roof.
  [7.85, 10.16, P.steel], [8.03, 10.16, P.galv],
  [8.08, 10, P.white], [9.4, .61, P.tank],
  // Flashing, screened vent and its rain hood.
  [9.5, .48, P.galv], [9.73, .48, P.dark],
  [9.76, .82, P.steel], [9.87, .82, P.galv], [10, 0, P.white],
];
const tankSkin = tankRings.slice(1).map(([top, radius, finish], i) => {
  const [bottom, base] = tankRings[i];
  const shape = new THREE.CylinderGeometry(radius, base, 1, 48, 1, true).toNonIndexed();
  return {shape, finish, y:(bottom + top) / 2, height:top - bottom};
});

export function waterTower(group, site, elevation, u, v, h = 24) {
  const [x, z] = site.where(u, v), [east, south] = site.where(u + 1, v);
  const d = draft();
  // Open rims leave just the plinth top and the underside of the tank.
  d.put(drum, P.concrete, 0, 1.5, 0, 9, 3, 9);
  d.put(disc, P.concrete, 0, 3, 0, 9, 9, 1, 0, 0, -Math.PI / 2);
  d.put(disc, P.tank, 0, h, 0, 10, 10, 1, 0, 0, Math.PI / 2);
  for (const {shape, finish, y, height} of tankSkin)
    d.put(shape, finish, 0, h + y, 0, 1, height, 1);
  const leg = (a, b, r) => d.put(column, P.steel, a, (3 + h) / 2, b, r, h - 3, r);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    leg(8 * Math.cos(a), 8 * Math.sin(a), .5);
  }
  leg(0, 0, 1.2);
  const mesh = completeTower(d,h,u,v);
  mesh.name = 'airfield water tower';
  mesh.userData.waterTower = true;
  mesh.position.set(x, elevation + site.level, z);
  mesh.rotation.y = Math.atan2(z - south, east - x);
  group.add(mesh);
  site.claim(u, v, 26, 26);
  return mesh;
}

// A flat normal per facet lets windowCorners recover each real pair
// of mullions. Radial normals would turn a distant site's translation
// into hundreds of window bays across one sheet of glass.
const cab = new THREE.CylinderGeometry(1,1,1,16).toNonIndexed();
cab.computeVertexNormals();

// A maintenance balcony, steps up the shaft and window mullions seen
// at low altitude. All fixtures are part of the same static field mesh.
export function controlTower(d, x, z, height, yaw = 0) {
  d.tower(x, z, height, {yaw, cab});
  d.in(x, z, yaw, () => {
    const deck = height - 4.05;
    d.cyl(0, 0, 6.14, .34, P.concrete, deck - .34);
    d.cyl(0, 0, 6.18, .17, P.dark, deck - .22);
    d.cyl(0, 0, 5.05, .26, P.steel, height - 3.13);
    for (let i = 0; i < 16; i++) {
      d.in(0, 0, i * Math.PI / 8, () => {
        d.box(0, 4.91, .14, .17, 2.52, P.cream, height - 3.);
        for (const at of [0, .54, 1.06]) {
          const a = Math.PI / 8, r = 6.02;
          d.run(0, r, r * Math.sin(a), r * Math.cos(a), .078, .077, P.galv, deck + at);
        }
        d.box(0, 6.02, .092, .092, 1.08, P.steel, deck);
        if (i % 2 === 0) d.box(0, 4.6, .25, 2.65, .44, P.kerb, deck - .77);
      });
    }
    for (let y = 8.4; y < deck - 2; y += 3.27) {
      for (const side of [-1, 1]) {
        d.box(side * 2.97, 0, .12, 1.41, 1.72, P.glass, y);
        d.box(side * 3.06, 0, .43, 1.68, .12, P.white, y + 1.74);
        d.box(side * 3.04, 0, .08, .09, 1.73, P.steel, y);
      }
    }
    for (const side of [-1,1]) d.pole(side * .65, -3.44, .082, deck - .28, P.galv);
    for (let y = 1; y < deck - 1; y += 3) d.box(0, -3.36, 1.52, .28, .1, P.steel, y);
    // Concrete canopy over the entrance and the raised rooftop plant.
    d.box(-11, 11.2, 7.3, 3.9, .32, P.roofGrey, 3.27);
    for (const side of [-1,1]) d.pole(-11 + side * 3, 12.71, .14, 3.28, P.kerb);
    d.box(-11, 12.43, 3, .15, 2.54, P.glass, .12);
    d.box(-11, 12.53, .12, .08, 2.54, P.galv, .12);
    d.cyl(0, 0, 1.25, .45, P.kerb, height);
    d.pole(.28, 0, .065, 5.9, P.galv, height);
    for (const y of [height + 3.9, height + 4.3]) d.box(.28, 0, 2.67, .073, .081, P.steel, y);
  });
}

// Outline digits in a 6 by 8 letter box. The high corner is (6, 8).
export function lettering(d, word, x, y, z, height, color) {
  const k = height / 8;
  for (let i = 0; i < word.length; i++) {
    const ox = x + ((i - word.length / 2) * 9 + 1.5) * k;
    for (const path of alphabet[word[i]].split(' ')) {
      for (let j = 2; j < path.length; j += 2) {
        const a = +path[j - 2], b = +path[j - 1], dx = +path[j] - a, dy = +path[j + 1] - b;
        d.put(panel, color, ox + (a + dx / 2) * k, y + (b + dy / 2) * k, z,
          (Math.hypot(dx, dy) + .98) * k, 1.23 * k, 1, 0, Math.atan2(dy, dx));
      }
    }
  }
}

// Read from a cockpit facing the lettering. Reuse the sign stencils so
// suffixes, dashes and words survive on the pavement at either end.
export function pavementWord(d, word, u, v, yaw, height, colour, y) {
  d.in(u, v, yaw, () => {
    const k = height / 8;
    for (let i = 0; i < word.length; i++) {
      const x = ((i - word.length / 2) * 7.6 + .8) * k;
      for (const stroke of alphabet[word[i]].split(' ')) {
        for (let j = 2; j < stroke.length; j += 2) {
          d.line(x + stroke[j - 2] * k, (4 - stroke[j - 1]) * k,
            x + stroke[j] * k, (4 - stroke[j + 1]) * k, 1.25 * k, colour, y);
        }
      }
    }
  });
}

export function runwayEntries(d, F) {
  const rw = F.runways[0], s = F.side, edge = rw.v + s * rw.width / 2;
  const ink = paint(0x393937), red = paint(0xae3226), white = paint(0xece9d9);
  const yaw = s < 0 ? Math.PI : 0;
  for (const u of F.links) {
    const dir = u === F.links[0] ? 1 : u === F.links.at(-1) ? -1 : 0;
    // Follow the actual turn after the holding position. Stop before
    // the first white centreline stripe, which takes over from yellow.
    const path = [[u, F.taxiway]];
    if (dir) {
      const turn = wayOn(F, padOf(F, dir).bays[0], dir).points.slice(4, -1);
      const curve = new THREE.SplineCurve(turn.map(([x, z]) => new THREE.Vector2(x, z)));
      for (const p of curve.getPoints(5 * (turn.length - 1))) path.push([p.x, p.y]);
    } else path.push([u, rw.v + s * 2]);
    d.path(path, .49, ink, .032);
    d.path(path, .29, amber, .04);
    // The approaching aircraft encounters two solid bars first.
    d.plate(u, edge + s * 43.35, 22.3, 3.65, ink, .048);
    for (const offset of [0, .9, 1.8, 2.7]) {
      const v = edge + s * (42 + offset);
      d.line(u - 11, v, u + 11, v, .32, amber, .053, offset < 1 ? .9 : 0, .9);
    }
    if (!dir) continue;
    const label = dir > 0 ? rw.low + '-' + rw.high : rw.high + '-' + rw.low;
    for (const side of [-1, 1]) {
      const x = u + side * 5.7, z = edge + s * 48.5;
      d.plate(x, z, 8.9, 3.38, white, .022);
      d.plate(x, z, 8.6, 3.08, red, .028);
      pavementWord(d, label, x, z, yaw, Math.min(1.61, 8.2 / label.length), white, .036);
    }
  }
}

export function airside(d, F, lights) {
  yardAccess(d, F);
  for (const dir of [1, -1]) {
    directionSigns(d, F, dir);
    const pad = padOf(F, dir);
    for (let i = 0; i < 4; i++)
      lights.lamp(pad.link + dir * (22 + 42 * i), pad.lane - F.side * 14.4, 'blue', .68);
    lights.spills.push([pad.link + dir * 86, pad.lane, 222, 103, 0, .039, .27]);
    for (const bay of pad.bays)
      lights.spills.push([bay.u - dir * 18, bay.v, 43, 32, -.48, .029, .12]);
    serviceYard(d, F, dir, lights);
  }
  // Leave the full width of each tow path clear. The parking places
  // face two hangar doors at Basa and the middle bays at Bautista.
  const staging={BASA:[-343,-293,-184,-63],BAUTISTA:[54,184,231]}[F.id];
  for (let i = 0; i < F.stands.length; i++) {
    const x = staging?.[i] ?? F.stands[i][0] + F.side*14, z = F.apron.far - F.side * 7;
    d.in(x, z, F.side < 0 ? 0 : Math.PI, () => {
      // Equipment lives on a painted patch behind the rear taxi lane.
      d.plate(0, 0, 30, 9, P.old, .008);
      d.line(-15, 4.6, 15, 4.6, .15, amber, .015);
      for (const k of [-15, -5, 5, 15]) d.line(k, -4.5, k, 4.63, .15, porcelain, .018);
      van(d, -9, 0, -.03, i % 2 === 0, .31);
      stairs(d, 1, .2, i % 2 ? Math.PI : .14);
      for (const v of [-2, 1]) {
        d.box(9, v, 3.4, 1.61, .19, P.steel, .56);
        d.taper(9, v, 2.93, 1.53, 1.61, i % 2 ? P.door : P.wall, .75, 0, .95, .86);
        for (const side of [-1, 1]) {
          d.box(9, v + side * .76, 2.9, .06, .15, amber, .97);
          for (const x of [8, 10]) d.put(wheel, P.rubber, x, .36, v + side * .7, .32, .26, .32, 0, 0, Math.PI / 2);
        }
      }
      for (const x of [-13, -6, 5, 13]) cone(d, x, 3.37);
    }, .3);
  }
}
export function rampDetail(group, F, turn) {
  for (const dir of [1, -1]) {
    const pivot = padOf(F, dir), lod = new THREE.LOD(), detail = new THREE.Group();
    const pad = group.userData.ground.lands.find(l => l.mesh.userData.holdingPad === dir);
    rubberOnSlab(pad.mesh.material, F, pivot);
    const [x, z] = toSite(F, [pivot.link, pivot.lane]);
    // Andersen can share the yard draw and its local origin with the
    // drainage slots and tie-downs. Retain the weathered slab finish
    // on the two Philippine fields.
    if (F.id !== 'ANDERSEN') {
      const fixtures = draft();
      fixtures.in(-pivot.link, -pivot.lane, 0, () => padFixtures(fixtures, F, dir));
      weatherWorks(fixtures.build(detail));
    }
    architecture(detail, (d, parts) => d.in(-pivot.link, -pivot.lane, 0, () => {
      if (F.id === 'ANDERSEN') padFixtures(d, F, dir);
      yardBuildings(d, F, dir, parts);
      directionSigns(d, F, dir);
    }));
    detail.add(verge(F, dir));
    lod.position.set(x, F.elevation, z);
    lod.rotation.y = turn;
    buildingDetail(lod, detail, 1500);
    lod.name = 'holding bay detail';
    group.add(lod);
  }
}

// Lettering and reflectors stand proud of the inset faces. Thin galvanized
// return lips and small cable boxes cast their own edge shadows.
function directionSigns(d, F, dir) {
  const {link} = padOf(F, dir), rw = F.runways[0], s = F.side;
  const id = dir > 0 ? 'A1' : 'A' + F.links.length;
  const name = dir > 0 ? rw.low + '-' + rw.high : rw.high + '-' + rw.low;
  const at = rw.v + s * (rw.width / 2 + F.pad.lane * .6);
  board(d, link - dir * 17, at, (s < 0 ? Math.PI : 0) + s * dir * .3, id, name);
  board(d, link + dir * 17, at + 2 * s, s < 0 ? Math.PI : 0, id, name);
}

function board(d, u, v, yaw, id, text) {
  d.in(u, v, yaw, () => {
    const w = text.length * .57, span = w + 1.43;
    if (d.backlit) {
      // The panel and the narrow lettering are two surfaces. Both
      // belong to the near view, where the characters can be resolved.
      d.backlit(() => {
        d.put(panel, vermilion, .68, .96, .257, w - .023, .805, 1);
        lettering(d, id, -w / 2 - .04, .743, .289, .44, amber);
        lettering(d, text, .68, .738, .274, .45, P.white);
      });
      return;
    }
    d.plate(0, 0, span + 1, 1.95, P.old, .075);
    d.box(0, 0, span + .23, .45, .94, P.dark, .49);
    d.box(0, 0, span + .31, .57, .058, P.galv, 1.435);
    for (const x of [0, -.41 * span, .41 * span]) {
      d.box(x, 0, .19, .22, .53, P.steel);
      d.box(x, 0, .45, .51, .13, P.dark, .09);
    }
    d.box(span * .5 + .32, -.18, .45, .44, .48, P.joint, .08);
    d.box(.68, 0, w, .5, .82, vermilion, .55);
    d.box(-w / 2 - .04, 0, 1.32, .5, .82, amber, .55);
    d.box(-w / 2 - .04, 0, 1.25, .54, .75, P.black, .585);
  });
}

function padFixtures(d, F, dir) {
  const pad = padOf(F, dir), s = F.side;
  const across = pad.link, near = pad.lane - s * 13;
  // Drainage slots and concrete shoulders at the ends of the pad.
  for (let i = 1; i <= 10; i++) {
    const x = across + dir * (18 + i * 16);
    d.plate(x, near - s * .51, 15.93, .93, P.old, .225);
    d.plate(x, near - s * .45, 15.92, .23, P.dark, .233);
    for (let j = 0; j < 5; j++) d.plate(x + j * 3.2 - 6, near - s * .45, .17, .28, P.joint, .24);
  }
  for (const bay of pad.bays) {
    // Cast sockets in the slab are flush with the paving. A seal and an
    // inset steel eye are visible when the camera looks along the slab.
    for (const side of [-1, 1]) {
      const along = (side < 0 ? 18.4 : 21.15) * Math.SQRT1_2, width = 3.2 * side * Math.SQRT1_2;
      const u = bay.u - dir * along + s * width;
      const v = bay.v - s * along - dir * width;
      d.spot(u, v, .414, P.old, .304);
      d.spot(u, v, .245, P.dark, .307);
      d.hoop(u, v, .231, P.galv, .313);
      d.spot(u, v, .187, sill, .311);
      d.spot(u, v, .104, P.black, .314);
      d.plate(u, v, .217, .042, P.steel, .316, -.4);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        d.plate(u + .15 * Math.sin(a), v + .15 * Math.cos(a), .035, .029, P.joint, .317, a);
      }
    }
    d.in(bay.u - dir * 18, bay.v - s * 14, .1, () => {
      d.plate(0, 0, 1.3, 1.12, sill, .31);
      d.plate(0, 0, 1.14, 1, P.old, .314);
      for (const x of [-.27, .27]) {
        d.spot(x, 0, .24, P.dark, .319);
        d.spot(x, 0, .18, P.steel, .323);
        for (let j = -2; j <= 2; j++) d.plate(x, .048 * j, .22, .021, P.dark, .327);
      }
    });
  }
}


const brace = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
// A through shed. Its deep doors open on a shadowed interior with
// clerestory panes, rain gutters and a raised metal ridge.
function garage(d, x, z, count, h, roof, number, wheelContacts = false) {
  d.in(x, z, 0, () => {
    const bay = h * 1.52, l = bay * count, w = h * 2.4, e = w / 2;
    d.claim(0, 0, l, w);
    d.plate(0, 4, l + 5, w + 14, P.old, .105);
    d.box(0, -e, l, .36, h, P.dark);
    d.box(0, .2, l - .6, w, .16, sill);
    for (const sign of [-1, 1]) {
      const edge = sign * l / 2;
      d.box(edge, 0, .44, w, h, P.wall);
      d.box(edge + sign * .23, 0, .2, w, .94, P.joint, .05);
      d.box(edge + sign * .23, 0, .15, w - 3, 1.58, P.glass, h - 2.7);
      for (let j = 0; j < 13; j++) d.box(edge + sign * .28, w * (j / 13 - .46), .23, .22, h, porcelain);
    }
    d.taper(0, 0, l + 2.7, w + 3.6, 2.15, roof, h);
    d.box(0, 0, l - 5, .87, .36, P.galv, h + 1.98);
    for (let i = 0; i < count; i++) {
      const id = i + number, x = (i + .5 - count / 2) * bay, opening = id % 3 !== 1;
      d.box(x, e, bay, .4, 2.5, porcelain, h - 2.48);
      d.box(x, e + .3, bay - 2, .17, 1.27, ocean, h - 2.08);
      d.box(x, e + .11, bay, .73, .36, roof, h - 2.65);
      for (let j = -3; j <= 3; j++) d.box(x + j * (bay - 2) / 8, e + .4, .14, .17, 1.4, P.galv, h - 2.1);
      if (opening) {
        d.box(x, -e * .68, bay - .5, .2, h - 2, P.void);
        // The inner lining of the return walls is in deep shade, most
        // visible through the open bays at the ends of the workshop.
        for (const sign of [-1, 1]) d.box(x + sign * (bay * .5 - .31), -.05,
          .148, w - .83, h - 1, P.void);
        for (let j = -1; j <= 1; j++) d.box(x + j * 2.8, -1.3, 1.8, 2.7, 1.7, j ? P.steel : P.plant, .2);
      }
      for (const side of [-1, 1]) {
        const edge = x + side * bay * .5, width = opening ? bay * .118 : bay * .489;
        // Adjacent bays share the jamb and bollard. Rebuilding them from
        // both centres produced two coincident sets of faces per seam.
        const shared = i > 0 && side < 0;
        if (!shared) d.box(edge, e + .2, .45, .82, h, P.steel);
        d.box(edge - side * width / 2, e - .42, width, .2, h - 2.46, id % 2 ? P.door : P.render);
        for (let j = 1; j < 5; j++) d.box(edge - side * width * j / 5, e - .29, .089, .11, h - 2.46, P.steel);
        if (!shared) d.box(edge, e + .84, .22, .29, 1.2, amber);
      }
      d.box(x, e + .94, .83, .6, .34, sill, h - .25);
      d.box(x, e + .96, .64, .54, .1, P.white, h - .35);
      d.box(x, e - 1, 1.46, 2.3, .86, P.steel, h + .5);
    }
    d.box(0, e + 1.42, l + 2.65, .52, .49, roof, h - .18);
    d.box(0, e + 1.4, l + 2.78, .51, .11, P.white, h + .28);
    d.box(.29 * l, e + .72, 5.5, .24, 2.32, blue, h - 2.52);
    lettering(d, String(number), .29 * l, h - 2.12, e + .963, 1.48, porcelain);
    van(d, 1 - .42 * l, e + 6.3, .2, number % 2 === 0, .105, wheelContacts);
    van(d, 5 - .26 * l, e + 5.4, 1.9, number % 2 !== 0, .084, wheelContacts);
  });
}

// A two- or three-storey building with inset windows on both of its visible
// faces, an open gallery and an external staircase under the canopy.
function gallery(d, u, v, floors, trim, seed) {
  d.in(u, v, 0, () => {
    const l = floors * 8 + 8, h = floors * 3.65;
    d.claim(0, 0, l, 18);
    d.box(0, 0, l, 13, h, hash(seed) < .4 ? P.wall : P.cream);
    d.box(0, 0, l + .35, 13.32, .67, sill);
    for (let i = 0; i < floors; i++) {
      const y = i * 3.65;
      for (let j = 0; j < l / 4; j++) {
        const x = -l / 2 + j * 4 + 2, glass = hash(i * seed, j) > .46 ? ocean : P.glass;
        d.box(x, 6.57, 3.3, .16, 1.78, glass, y + .95);
        d.box(x + .19, 6.7, .086, .13, 1.78, P.galv, y + .95);
        d.box(x, 6.77, 3.62, .6, .14, porcelain, y + 2.75);
      }
      for (const side of [-1, 1]) {
        const x = side * l / 2;
        for (const z of [-4, -.2, 3.9]) {
          d.box(x, z, .21, 2.12, 1.65, P.glass, y + .95);
          d.box(x, z, 1.12, 2.65, .18, trim, y + 2.53);
        }
      }
      d.box(0, 7.65, l + .8, 2.38, .25, trim, y + 3.38);
      d.box(0, 8.5, l, .12, .11, P.galv, y + .87);
      if (i < floors - 1) {
        const x = (i % 2 ? 1 : -1);
        d.put(brace, sill, 0, y + 1.83, 9.9, 7.16, .33, 1.65, 0, x * .54);
        d.put(brace, trim, 0, y + 2.81, 10.73, 7.16, .1, .11, 0, x * .54);
        d.box(x * 3.4, 9.43, 1.52, 3.11, .22, P.concrete, y + 3.37);
      }
    }
    for (let x = -l / 2; x <= l / 2; x += 4) d.box(x, 8.6, .28, .28, h, porcelain);
    d.box(0, 1, l + 1.7, 16.1, .58, trim, h);
    if (floors === 2) {
      d.taper(0, 1, l + 1.6, 16, 2.2, trim, h + .57, 0, .48);
    } else {
      d.box(-5, -1, 7, 9.4, 2.82, porcelain, h + .58);
      d.box(-5, -1, 8.5, 10.65, .4, P.roofFlat, h + 3.35);
      d.pole(-3, 1, .13, 8.4, P.galv, h + 3.75);
      for (let i = 0; i < 3; i++) d.box(4 + 3 * i, 2, 1.97, 3, 1.3, P.steel, h + .58);
    }
  });
}

// Support yards on existing clearings near the ends of the strips. The
// Palawan side is suburban, the Pampanga workshops back onto fruit trees,
// and the Guam sheds are between the parallel strips, away from the ramps.
export function yardOf(F, dir) {
  const guam = F.id === 'ANDERSEN', luzon = F.id === 'BASA';
  const u = guam ? -dir * 1970 : luzon ? -dir * 1510 : dir < 0 ? 1190 : -1662;   // (at Puerto Princesa the eastern one ends where the real beach begins)
  return {u, v: guam ? 128 : luzon ? 210 : -180, guam, luzon};
}
const shells = {garage, gallery, canopyHall, depot};
function yardBuildings(d, F, dir, parts = shells) {
  const {u, v, guam, luzon} = yardOf(F, dir), s = F.side;
  d.in(u, v, s > 0 ? 0 : Math.PI, () => {
    const number = (dir < 0 ? 14 : 23) + (luzon ? 4 : 0);
    if (guam) {
      parts.garage(d, 9, 0, 4, 14, ocean, number);
      // The eastern workshop already has contact patches under every wheel.
      parts.garage(d, -95, 0, 3, 10, P.roofGrey, 25, dir < 0);
      parts.gallery(d, 86, -3, 2, ocean, number);
    } else if (luzon) {
      parts.garage(d, -15, 0, 3, 9, rust, number);
      parts.gallery(d, 45, -3, 2, rust, number);
    } else {
      parts.gallery(d, -93, -5, 3, rust, 32);
      parts.gallery(d, 45, -3, 3, ocean, number);
      parts.canopyHall(d, -13, 0, lettering);
    }
    if (!guam) parts.depot(d, luzon, lettering);
  });
  // A second, higher roof on the plateau beyond the main workshops.
  if (guam && dir < 0) d.in(eastShop.u, eastShop.v, eastShop.yaw, () => {
    parts.garage(d, 0, 0, 3, 18, P.roofBlue, 31);
    if (parts === shells) {
      d.claim(0, 14, 152, 98);
      d.plate(0, 14, 145, 88, P.old, .07);
      workshopDrive(d);
      workshopBack(d);
      d.shed(-57, 1, 17, 25, 9, {doors: 2, roof: P.roofGrey, seed: 2});
      stairs(d, 14, 27, .42);
    }
  });
}
// Continue the drives at the ends of both workshop yards. The route at
// Basa also picks up the old dispersal bays on the far side of the runway.
const driveHalf = 132, driveOffset = 33;
export function yardAccess(d, F) {
  const edge = (dir, sign) => {
    const {u,v} = yardOf(F, dir);
    return [u + sign * driveHalf, v + F.side * driveOffset];
  };
  const link = points => d.road(points, 6, P.tarmac, .117);
  if (F.id === 'BASA') {
    link([edge(1,1), [-1340,177], [-1210,122], [-1080,90], [1080,90], [1210,122], [1340,177], edge(-1,-1)]);
    link([edge(1,-1), [-1520,177]]);
    link([edge(-1,1), [1515,177]]);
  } else if (F.id === 'ANDERSEN') {
    link([edge(1,-1), [-2160,161], [-2280,205]]);
    link([edge(-1,1), [2177.68,161]]);
  } else {
    link([edge(1,-1), [-1850,-147], [-1910,-212], [-1938,-395], toField(F, [-1970,-570])]);
    link([edge(-1,-1), [1040,-160], [1040,-449]]);
  }
}

function serviceYard(d, F, dir, lights) {
  const {u, v, guam, luzon} = yardOf(F, dir), s = F.side;
  yardBuildings(d, F, dir);
  if (guam && dir < 0) workshopLights(lights);
  d.in(u, v, s > 0 ? 0 : Math.PI, () => {
    const number = (dir < 0 ? 14 : 23) + (luzon ? 4 : 0);
    d.plate(-9, 16, 238, 48, P.gravel, .057);
    d.plate(6, 9, 193, 51, P.old, .072);
    d.road([[-driveHalf, driveOffset], [driveHalf, driveOffset]], 6, P.tarmac, .118);
    if (guam) d.shed(-55, 3, 9, 12, 6, {roof: P.roofGrey, seed: 12});
    stairs(d, guam ? -63 : 76, 21, -.5);
    if (!guam) d.shed(-59, 2, 14, 17, 4, {roof: P.roofGrey, doors: 2, seed: 12});
    parking(d, guam ? 83 : 41, 15, 10, 1, {seed: number, fill: .85, paved: true});
    // Trees planted in the hardstanding have a low raised curb and soil.
    for (const x of guam ? [66.7] : [17.8, 66.7]) {
      d.box(x, 23.5, 12.1, 4.36, .17, P.kerb, .066);
      d.plate(x, 23.5, 11.54, 3.84, P.earth, .242);
      for (const end of [-1, 1]) {
        d.box(x + end * 5.84, 23.5, .42, 4.38, .055, P.fresh, .232);
        for (let i = -2; i <= 2; i++) d.box(x + i * 2.09, 23.5 + end * 2.037, .039, .272, .046, P.old, .191);
      }
    }
    if (!guam) d.containers(-91, 16, 3, 1, 1, {seed: 8});
    for (const x of [-116, guam ? 57 : 17, 113]) {
      const height = guam ? 21 : 13;
      d.box(x, 26, .85, .89, 1.23, P.concrete);
      d.pole(x, 26, .136, height, P.galv);
      d.box(x, 26, 2.53, .27, .15, P.steel, height - .62);
      for (const offset of [-.86, 0, .86]) {
        d.box(x + offset, 26.21, .77, .53, .55, P.dark, height - .65);
        d.box(x + offset, 26.53, .68, .1, .45, porcelain, height - .62);
      }
      // A small pool under each mast and an overlapping fan across the
      // service drive. Points sit just in front of their metal housings.
      for (const offset of [-.86, 0, .86])
        lights.lamp(u + s * (x + offset), v + s * 26.67, 'flood', .98, height - .69);
      lights.spills.push([u + s * x, v + s * 27, 52, 33, 0, .26, .18]);
      lights.spills.push([u + s * x, v + s * 39, 71, 47, .34, .15, .28]);
    }
    van(d, guam ? 56 : 37, 24, -.14, true, .072);
    lights.spills.push([u, v + s * 14, 114, 48, 0, .23, guam ? .34 : .64]);
    d.claim(0, 7, 258, 58);
  });
}

function depot(d, luzon) {
  const trim = luzon ? P.roofGreen : P.roofBlue;
  d.plate(92, 6, 40, 38, P.old, .079);
  d.shed(92, -4, 23, 16, 6, {style: 'hip', roof: trim, doors: 3, seed: 11});
  d.box(92, 6, 24, 4.2, .38, trim, 5.4);
  for (const x of [81, 88, 96, 103]) {
    d.box(x, 8, .21, .22, 5.54, P.steel);
    d.box(x, 8, .42, .43, 1.17, amber);
    cone(d, x + .6, 9);
  }
  for (const k of [-9, -5.3, -1.6, 2.1]) {
    d.box(80.43, k, .24, 2.72, 1.59, P.glass, 2);
    d.box(80.23, k, .9, 3.1, .19, porcelain, 3.61);
  }
  d.box(106.87, -3.4, 6.75, 11.6, 4.37, P.cream);
  d.box(106.87, -3.4, 7.33, 12.77, .38, trim, 4.35);
  d.box(106.88, 2.45, 5.33, .3, 1.66, P.glass, 1.49);
  d.box(110.31, -3.9, .29, 8.64, 1.66, P.glass, 1.49);
  d.claim(106.87, -3.4, 7.33, 12.77);
  van(d, luzon ? 106 : 102, 15, luzon ? 2.31 : -2.82, true, .079);
}

// Tie pairs of tire tracks to the centre of each slanting lead-in, with
// successive passes straying from the line and dropping less rubber as
// they run on. Use the slab's own shader so these marks stop at its edges.
function rubberOnSlab(material, F, pad) {
  const base = material.onBeforeCompile;
  const origin = toSite(F, [pad.bays[0].u, pad.bayV]);
  const axis = toSite(F, [1, 0]);
  material.customProgramCacheKey = () => 'wf-apron-tracks';
  material.onBeforeCompile = shader => {
    base(shader);
    shader.uniforms.wfBay = {value: new THREE.Vector4(...origin, ...axis)};
    shader.uniforms.wfSpacing = {value: new THREE.Vector3(pad.dir, F.side, F.pad.pitch)};
    shader.vertexShader = 'varying vec2 wfOffset; uniform vec4 wfBay;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 delta = position.xz - wfBay.xy;
      wfOffset = vec2(dot(delta, wfBay.zw), dot(delta, vec2(-wfBay.w, wfBay.z)));`);
    shader.fragmentShader = 'varying vec2 wfOffset; uniform vec3 wfSpacing;\n' +
      shader.fragmentShader.replace('/*wf-site-finish*/', `
      vec2 runway = wfOffset * wfSpacing.xy;
      float centre = mod(runway.x - runway.y + wfSpacing.z * .5, wfSpacing.z) - wfSpacing.z * .5;
      float lateral = centre * .7071;
      vec2 tire = vec2(abs(lateral) - 1.87, runway.y * 1.414);
      float lean = .08 * sin(.27 * tire.y) + .11 * sin(.06 * tire.y + 4. * n3.g);
      float footprint = abs(tire.x + lean);
      float smudge = texture2D(wfGrainMap, vec2(lateral * .043, tire.y * .0013)).b;
      float tread = texture2D(wfGrainMap, vec2(lateral * .183, tire.y * .0027)).r;
      float wheel = (1. - smoothstep(.04, .47, footprint)) * (.13 + .49 * smudge)
        + (1. - smoothstep(.02, .16, abs(tire.x + .37 - lean))) * .23;
      float scuff = (1. - smoothstep(.2, 1.1, abs(lateral))) * .1;
      col *= 1. - (wheel * (.63 + .72 * tread) + scuff) * (.27 + .92 * n1.g)
        * (1. - smoothstep(.2, 1.45, wfPixel));
      // Feathered marks from the individual tread blocks at wheel height.
      vec2 worn = vec2(tire.x + lean, tire.y);
      float groove = abs(fract(15.3 * worn.x + .087 * tread) - .5);
      float fade = 1. - smoothstep(.033, .094, fwidth(worn.x));
      float bands = smoothstep(.13, .27, groove) * fade * (1. - smoothstep(.12, .22, footprint));
      vec4 fine = texture2D(wfGrainMap, wfOffset / 1.65);
      vec4 patches = texture2D(wfGrainMap, wfOffset / 62.);
      float gravel = (1. - smoothstep(.022, .174, wfPixel)) * (fine.g - .5);
      float speck = smoothstep(.63, .89, patches.g * .29 + .71 * fine.r);
      float seal = smoothstep(.59, .89, .59 * n1.r + .21 * patches.b + .2 * n2.g);
      float wear = (.58 + .61 * patches.b) * (1. - smoothstep(.26, 1.3, wfPixel));
      col *= 1. + .44 * gravel - .27 * speck - .18 * bands * (.35 + tread);
      col *= 1. - (.21 * seal + .2 * wheel * smudge) * wear;
      col *= mix(vec3(1.), vec3(.93, .94, .95), wear * patches.a);`)
      .replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      // Polished tracks and old sealant catch more of the low sun.
      if (wfSensor < .5) roughnessFactor = clamp(.93 - wear * (.16 * wheel + .31 * seal)
        + .19 * gravel, .48, 1.);`);
  };
}

// Recover the actual jamb and sill coordinates of the small rectangular
// windows in a merged building. A single byte stores two corner bits and
// a stable room sample. Larger sheets retain their subdivided treatment.
function windowCorners(geometry) {
  const {position:p, normal:n, tone} = geometry.attributes;
  const stamp = new Uint8Array(p.count);
  for (let i=0; i+5<p.count; i+=3) {
    if (Math.abs(tone.getX(i)-.5)>.001 || Math.abs(tone.getY(i)-.42)>.001 ||
        Math.abs(n.getY(i))>.001) continue;
    const nx=n.getX(i), nz=n.getZ(i);
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    let left=0, right=0, base=0, top=0, valid=true;
    for (let j=i+1; j<i+6; j++) {
      const dx=p.getX(j)-x, dy=p.getY(j)-y, dz=p.getZ(j)-z;
      if (Math.abs(dx*nx+dz*nz)>.006 || n.getX(j)!==nx || n.getZ(j)!==nz ||
          tone.getX(j)!==tone.getX(i) || tone.getY(j)!==tone.getY(i)) {
        valid=false;
        break;
      }
      const u=dx*nz-dz*nx;
      left=Math.min(left,u);
      right=Math.max(right,u);
      base=Math.min(base,dy);
      top=Math.max(top,dy);
    }
    const w=right-left, h=top-base;
    if (!valid || w<.47 || w>5.6 || h<.81 || h>3.35 || y+top<2.24) continue;
    const pick=1+Math.floor(63*hash(x*5-z*13,y*31+x-z));
    let corners=0;
    for (let j=i; j<i+6; j++) {
      const u=(p.getX(j)-x)*nz-(p.getZ(j)-z)*nx, v=p.getY(j)-y;
      const a=u>left+w*.5, b=v>base+h*.5;
      if (Math.abs(u-(a?right:left))>.006 || Math.abs(v-(b?top:base))>.006) {
        valid=false;
        break;
      }
      const corner=Number(a)+2*Number(b);
      corners|=1<<corner;
      stamp[j]=4*pick+corner;
    }
    if (valid && corners===15) i+=3;
    else stamp.fill(0,i,i+6);
  }
  // Values below four are free of pane identifiers. Interpolate the
  // height fraction of each shaft without another attribute or overlay.
  for (const [first,end,base] of geometry.userData.towerShafts ?? [])
    for (let j=first;j<end;j++) if (Math.abs(n.getY(j))<.001)
      stamp[j]=p.getY(j)>base+.1 ? 2 : 1;
  geometry.setAttribute('wfPane',new THREE.BufferAttribute(stamp,1));
}

// Weather the building faces and painted markings on this field's merged
// works. Site-local metres keep the same paint chips through every turn.
let weathered;
export function weatherWorks(group) {
  const fixed = group.children[0], shared = fixed.material;
  windowCorners(fixed.geometry);
  if (!weathered) {
    weathered = shared.clone();
    weathered.customProgramCacheKey = () => 'wf-airfield-weathering';
    weathered.onBeforeCompile = shader => {
      shared.onBeforeCompile(shader);
      shader.uniforms.wfDirt = {value: seaTiles().grain};
      shader.uniforms.wfDusk = {value: 0};
      const wall = 'varying vec3 wfSite; varying vec4 wfFacade;\n';
      shader.vertexShader = wall + 'attribute float wfPane;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        wfSite = position;
        // The P.glass finish on vertical faces of the larger buildings.
        wfFacade = vec4(dot(position.xz, vec2(-normal.z,normal.x)),
          float(abs(normal.y) < .24 && distance(tone, vec2(.5, .42)) < .002), normal.y, 0.);
        if (wfPane >= 4.) {
          wfFacade.xw = vec2(mod(wfPane,2.),mod(floor(wfPane*.5),2.));
          wfFacade.y = 1. + floor(wfPane*.25);
        } else if (wfPane > .5) {
          wfFacade.y = -3.;
          wfFacade.w = wfPane-1.;
        }
        // Resolve the fall of each pitched roof before interpolation.
        // The rib direction follows the building, even on rotated hips.
        if (normal.y > .55 && position.y > 1. &&
            ((tone.x >= .89 && tone.y >= .67) || distance(tone,vec2(.6,.64)) < .002)) {
          vec2 fall = length(normal.xz) > .001 ? normalize(normal.xz) : vec2(0.,1.);
          wfFacade.xw = vec2(dot(position.xz,vec2(fall.y,-fall.x)),dot(position.xz,fall));
          wfFacade.y = -2.;
        }
        // White glass on the tilted faces of the apron floodlights.
        if (normal.y < -.19 && color.r > .58 && distance(tone, vec2(.5, .42)) < .002)
          wfFacade.y = -1.;
      `);
      shader.fragmentShader = wall + 'uniform sampler2D wfDirt; uniform float wfDusk;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        if (wfSensor < .5 && abs(wfFacade.z-.999388)<.00005 && distance(vTone,vec2(.10,.66))<.002) {
          // The shoulder drains 28 cm over eight metres. Shade it as
          // one slope, without crossing the service road's height bands.
          vec4 stone=texture2D(wfDirt,wfSite.xz/8.4);
          vec4 wear=texture2D(wfDirt,wfSite.xz/158.);
          vec4 stains=texture2D(wfDirt,wfSite.xz/1080.);
          float fringe=1.-smoothstep(.021,.07+.015*wear.b,wfSite.y);
          float dust=fringe*(.36+.4*stains.r)+.14*wear.g;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.117,.079),dust);
          diffuseColor.rgb*=.33+.52*stone.a+.38*wear.r+.44*stains.g;
        } else if (wfSensor < .5 && wfFacade.z > .975 && wfSite.y > .024 && wfSite.y < .096 && vTone.x < .22) {
          // The older service lanes are in the static works mesh.
          // Carry the same aggregate and chipped line paint onto them.
          vec4 grit = texture2D(wfDirt,wfSite.xz/7.);
          vec4 mottle = texture2D(wfDirt,wfSite.xz/58.);
          vec4 oil = texture2D(wfDirt,wfSite.xz/863.);
          float dust = .46*grit.b+.34*mottle.g+.2*oil.a;
          float sealer = smoothstep(.67,.83,.69*oil.b+.31*mottle.r);
          if (wfSite.y>.062)
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.084,.082,.079),smoothstep(.65,.85,dust));
          diffuseColor.rgb *= .61+.83*dust-.19*sealer;
        } else if (wfFacade.z > .975 && wfSite.y > .305 && wfSite.y < .39) {
          vec4 wear = texture2D(wfDirt, wfSite.xz / 37.);
          vec4 pits = texture2D(wfDirt, wfSite.xz / 5.8);
          vec4 grit = texture2D(wfDirt, wfSite.xz / 1.75);
          float chip = smoothstep(.6, .78, .53 * pits.g + .47 * wear.r + .36 * (grit.r - .5));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.279, .269, .25), chip * .92);
          diffuseColor.rgb *= .5 + .41 * wear.g + .23 * pits.r + .28 * grit.a;
        } else {
          // Rain streaks, weathered panels and contact darkening under the
          // skirt of a building or the shadow of a parked vehicle.
          vec2 siding = vec2(wfSite.x + .72 * wfSite.z, wfSite.y);
          float wash = texture2D(wfDirt, siding / vec2(103., 850.)).r;
          float age = texture2D(wfDirt, wfSite.xz / 570. + wfSite.y / 840.).a;
          float rust = smoothstep(.58, .85, .62 * wash + .38 * age);
          float bottom = 1. - smoothstep(.2, 1.33, wfSite.y);
          bottom *= 1. - smoothstep(.92, .98, wfFacade.z) * (1. - smoothstep(.36, .53, wfSite.y));
          diffuseColor.rgb *= (.77 + .3 * age + .18 * wash) * (1. - .39 * bottom);
          diffuseColor.rgb *= mix(vec3(1.), vec3(.83, .77, .68), rust);
        }
        if (wfSensor < .5 && wfFacade.y < -2.5) {
          // A shaded collar under the projecting gallery and rain trails
          // down the poured shaft. Plan coordinates wrap the six sides
          // continuously, even at grazing angles and after a replay cut.
          float rise = wfFacade.w;
          vec4 runoff = texture2D(wfDirt,wfSite.xz/89.);
          float shade = smoothstep(.887,.991,rise);
          float collar = smoothstep(.832,.846,rise)*(1.-smoothstep(.911,.926,rise));
          diffuseColor.rgb *= mix(vec3(1.),vec3(.53,.61,.67),collar);
          diffuseColor.rgb *= 1.-.38*shade-.23*runoff.r*smoothstep(.32,.95,rise);
          float joint = abs(fract((wfSite.y-8.)/3.27+.5)-.5)*3.27;
          float pixel = max(.001,fwidth(wfSite.y));
          float line = (1.-smoothstep(.019,.049+pixel,joint))*(1.-smoothstep(.04,.23,pixel));
          diffuseColor.rgb *= 1.-.23*line;
        } else if (wfSensor < .5 && wfFacade.y < -1.5) {
          // Rib, overlap and replacement panel are different sizes. Lose
          // their contrast separately as the lens ceases to resolve them.
          vec2 roof = wfFacade.xw;
          float pitch = roof.x / .914;
          float px = max(.001,fwidth(pitch));
          float overlap = abs(fract(pitch)-.5);
          float seam = (1.-smoothstep(.006,.024+.5*px,overlap)) * (1.-smoothstep(.043,.19,px));
          float ribs = cos(31.416*pitch)*(1.-smoothstep(.034,.115,px));
          vec4 patina = texture2D(wfDirt,roof/vec2(57.,760.));
          float roll = textureLod(wfDirt,(floor(vec2(pitch+.5,roof.y/7.3))+.5)/256.,0.).a;
          float sheet = (roll-.5)*(1.-smoothstep(.21,1.,max(px,fwidth(roof.y)/7.3)));
          float oxide = smoothstep(.62,.82,.63*patina.r+.37*patina.b+.14*seam);
          diffuseColor.rgb *= 1.+.21*sheet+.094*ribs-.34*seam+.23*(patina.g-.5);
          diffuseColor.rgb *= mix(vec3(1.),vec3(.84,.65,.51),oxide);
        } else if (wfSensor < .5 && wfFacade.z > .99 && wfSite.y > 1. &&
                   distance(vTone,vec2(.45,.62)) < .002) {
          // Dried runoff and patch repairs on the flat concrete roofs.
          vec4 repair = texture2D(wfDirt,wfSite.xz/490.);
          float pond = smoothstep(.58,.77,.61*repair.r+.39*repair.a);
          diffuseColor.rgb *= (1.04-.19*pond) * mix(vec3(1.),vec3(.84,.87,.77),repair.b*pond);
        } else if (wfSensor < .5 && abs(wfFacade.z) < .05 && abs(vTone.x-.7) < .002 &&
                   vTone.y > .53 && vTone.y < .56) {
          // Mineral staining on the render collects at the foot of a
          // wall. Project along its actual tangent rather than a fixed axis.
          vec2 wall = vec2(wfFacade.x,wfSite.y);
          vec4 drain = texture2D(wfDirt,wall/vec2(46.,680.));
          float skirt = 1.-smoothstep(.13,.66+.39*drain.g,wall.y);
          float bleed = smoothstep(.54,.89,drain.r)*(.6+.4*drain.a);
          diffuseColor.rgb *= (1.-.32*skirt-.17*bleed)*mix(vec3(1.),vec3(.84,.87,.72),skirt);
        } else if (wfFacade.y < -.5 && wfFacade.z < -.19 && wfSensor < .5) {
          totalEmissiveRadiance += wfDusk * vec3(.89,.84,.73);
        }
        // Framed openings all have their own coordinates. A long sheet of
        // glass in a concourse still resolves into several bays. Keep the
        // tops of the shades above eye height and vary them room by room.
        if (wfFacade.y > .5 && wfSensor < .5) {
          bool framed = wfFacade.y > 1.5;
          vec2 floorAt = vec2(wfFacade.x / 2.42, (wfSite.y - .45) / 3.58);
          vec2 uv = framed ? wfFacade.xw : fract(floorAt);
          vec2 lookup = (floor(floorAt * vec2(.5, 1.)) + .5) / 256.;
          if (framed) lookup = fract(vec2(.75218,.34915) * floor(wfFacade.y+.5));
          vec4 room = textureLod(wfDirt, lookup, 0.);
          vec2 measure = framed ? wfFacade.xw : floorAt;
          float span = max(length(dFdx(measure)), length(dFdy(measure)));
          float resolution = 1.-smoothstep(.08,.6,span);
          float lip = clamp(.6*span,.013,.09);
          float curtain = smoothstep(.09,.68,uv.y);
          float blind = framed ? smoothstep(.96-lip,.96+lip,
            uv.y + .43*smoothstep(.26,.82,room.g)) : 0.;
          float folds = .5+.5*cos(uv.y*145.);
          blind *= resolution*(.82+.18*folds*(1.-smoothstep(.013,.03,span)));
          // Reflect the horizon in view space. A plan lens has parallel
          // sight lines. Room finishes stay fixed as the camera moves.
          vec3 ray = isOrthographic ? vec3(0.,0.,-1.) : -normalize(vViewPosition);
          vec3 face = normalize(vNormal);
          vec3 up = (viewMatrix*vec4(0.,1.,0.,0.)).xyz;
          float sky = smoothstep(-.17,.23,dot(reflect(ray,face),up)+.18*(uv.y-.5)*resolution);
          float grazing = 1.-clamp(abs(dot(ray,face)),0.,1.);
          vec3 reflection = mix(vec3(.026,.046,.041),vec3(.157,.243,.315),sky);
          vec3 interiorTint = mix(vec3(.009,.017,.024),vec3(.068,.089,.104),room.a);
          vec3 pane = mix(interiorTint,vec3(.231,.212,.178),blind);
          pane = mix(pane,reflection,(.24+.46*grazing*grazing)*(1.-.82*wfDusk));
          vec2 border = min(uv,1.-uv);
          float recess = smoothstep(.012,.111+lip,min(border.x,border.y));
          float bevel = 1.-smoothstep(.006,.017+lip,min(border.x,border.y));
          float reveal = mix(1.,.47+.53*recess,resolution);
          pane = mix(pane*reveal,vec3(.213,.222,.218),bevel*resolution*.72);
          diffuseColor.rgb = mix(diffuseColor.rgb,pane,.82);
          if (wfDusk > .001) {
            float edge = max(abs(uv.x-.5),abs(uv.y-.5));
            float opening = 1.-smoothstep(.5-lip,.5,edge);
            vec3 tint = mix(vec3(1.,.56,.22),vec3(.67,.81,.94),room.b);
            float glow = smoothstep(.33,.57,room.r)*(.17+.29*curtain)*opening;
            glow *= 1.-.74*blind;
            glow = mix(glow,.127,smoothstep(.25,1.4,span));
            float interior = framed ? 1. : smoothstep(1.5,3.1,wfSite.y);
            totalEmissiveRadiance += wfDusk * tint * glow * interior;
          }
        }`);
    };
  }
  fixed.material = runwayFinish(fixed.geometry, weathered);
}

// A smaller general aviation concourse on Palawan, with a deep sunshade
// on forked supports, alternating window bays and a raised centre span.
function canopyHall(d, x, z) {
  d.in(x, z, 0, () => {
    d.box(0, 0, 62, 19, 7.2, P.cream);
    d.box(0, 9.5, 60.4, .3, 6.44, P.glass, .34);
    d.box(0, 9.7, 60.4, .3, .34, blue, 3.1);
    for (let i = -12; i <= 12; i++) {
      d.box(i * 2.43, 9.74, .18, .46, 6.72, i % 4 ? P.galv : P.wall, .32);
      d.box(i * 2.43, 11.2, .14, 3.5, .19, sill, 4);
    }
    for (const k of [-1, 0, 1]) {
      const y = k === 0 ? 9.3 : 7.1;
      d.box(k * 21, 0, 21, 18, y - 6.5, porcelain, 6.5);
      d.vault(k * 21, 2.3, 27, 22.5, 2.8, P.roofGrey, y, Math.PI / 2);
      d.box(k * 21, 15.3, 22, .96, .53, ocean, y - .2);
      for (const side of [-1, 1]) {
        const post = k * 21 + side * 6.5;
        d.pole(post, 14.3, .25, y - 2.6, P.wall);
        for (const sign of [-1, 1]) d.put(brace, P.steel, post + sign * 1.37, y - 1.32, 14.3,
          4.03, .29, .42, 0, sign * .79);
      }
    }
    d.box(0, 12.05, 63, 7.07, .285, P.old, .06);
    d.box(0, 16, 62, 3.27, .23, P.kerb);
    d.box(0, 11.5, 62, 4.2, .3, P.white, 4.16);
    van(d, -16, 21.6, -.32, true, .072);
    van(d, 5, 20.7, 2.96, false, .072);
    d.claim(0, 1.5, 67, 34);
  });
}

const wheel = new THREE.CylinderGeometry(1, 1, 1, 9).toNonIndexed();
function cone(d, x, z) {
  d.box(x, z, .44, .46, .084, P.rubber);
  d.cone(x, z, .2, .67, P.orange, .074);
  d.pole(x, z, .12, .104, porcelain, .37);
}

function stairs(d, x, z, yaw) {
  d.in(x, z, yaw, () => {
    d.box(0, 0, 6.2, 1.91, .29, P.dark, .54);
    for (let i = 0; i < 14; i++) d.box(-2.9 + .32 * i, 0, .36, 1.58, .13, P.steel, .84 + i * .22);
    d.box(2.14, 0, 1.62, 1.74, .26, P.door, 3.61);
    for (const s of [-1, 1]) {
      const v = s * .85;
      for (const u of [-2.4, 2.4]) {
        d.put(wheel, P.rubber, u, .4, v, .4, .39, .4, 0, 0, Math.PI / 2);
        d.put(wheel, P.steel, u, .4, v + s * .2, .2, .04, .2, 0, 0, Math.PI / 2);
      }
      d.box(2.4, v, .15, .16, 4, P.steel, .8);
      d.box(2.12, v, 1.73, .084, .08, amber, 4.78);
      d.put(brace, P.wall, -.8, 2.48, v, 5.35, .99, .12, 0, .595);
      d.put(brace, amber, -.8, 3.44, v, 5.29, .078, .11, 0, .595);
      for (let i = 0; i < 4; i++) d.box(-2.9 + 1.43 * i, v, .08, .11, .89, P.steel, 1.23 + i * .98);
    }
  });
}
