// Field and service yards on the western causeway. Everything in this
// draft shares one local runway axis, including the paint and lamps.
import {draft, P} from './target-works.js';
import {airportFinish, hardstand, stripe, centre} from './airport-pavement.js';
import {random} from './target-ground.js';
import {runwayLights} from './airfield-lighting.js';
import {lightsOf, apronBank} from './coastal-lighting.js';
import {ground} from './subi-coast.js';
import {windsock} from './airfield-detail.js';
import {parkBays} from './subi-activity.js';

export {yaw as fieldYaw};
export const sleeveSites = [[-1170,-68],[1170,-68]];
const yaw = 59.5 * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw);
const origin = [-1005, 300];
const end = 1410, lane = 98, ends = [-1, 1];
export function fieldAt(x, z) {
  return [origin[0] + c*x + s*z, origin[1] - s*x + c*z];
}

function runway(d, lights) {
  const rnd = random('subi/pavement');
  // Shoulder, slabs, seal and a string of repaired patches. The worn
  // tyre marks taper out along the centreline towards the midfield.
  d.plate(0, 0, 2*end + 142, 74, P.old, .098);
  d.plate(0, 0, 2*end + 2, 54, P.old, .129);
  d.plate(0, 0, 2*end, 46, {...P.concrete, color: 0x838386}, .137);
  d.line(-end+85, 0, end-85, 0, .69, stripe, .168, 29.5, 30.5);
  for (let i = 0; i < 119; i++) {
    const x = (Math.floor(rnd()*502)-251)*5.5 + 1.38, z = (Math.floor(rnd()*10)-4.5)*4.6;
    d.plate(x, z, 5.39, 4.49, rnd() > .78 ? P.fresh : P.old, .149);
  }
  for (const side of ends) {
    d.plate(0, side*22.4, 2*end, .77, stripe, .167);
    const x = side*end, dir = -side;
    d.plate(x, 0, 1.16, 45, stripe, .166);
    d.figures(side < 0 ? '03' : '21', x + 65*dir, 0, 19, stripe, .168, dir * Math.PI / 2);
    for (const sign of ends) {
      for (let i = 0; i < 7; i++) d.plate(x + 25*dir, sign*(2.6 + 2.76*i), 30, 1.72, stripe, .168);
      for (let i = 1; i <= 6; i++) {
        const n = i < 2 ? 3 : i < 4 ? 2 : 1;
        if (i === 2) d.plate(x + i*150*dir, sign*13.7, 46, 6.8, stripe, .168);
        else for (let k = 0; k < n; k++) d.plate(x + i*150*dir, sign*(11 + 2.7*k), 22, 1.38, stripe, .168);
      }
      for (let i = 0; i < 3; i++)
        d.run(x - (8 + i*21)*dir, 0, x - (20 + i*21)*dir, sign*18, .95, 0, centre, .125);
    }
    for (let i = 0; i < 83; i++) {
      const z = (rnd() - .5)*13;
      d.stain('rubber', x + (128 + rnd()*395)*dir, z, 23 + rnd()*81, .12 + rnd()*.68,
        .008*(rnd()-.5), true, .175);
    }
  }
  // Rounded returns from the taxiway, with lamp rows on the long
  // shoulders. Keep an opening at each turn and next to both aprons.
  d.plate(0, lane, 2*end-70, 32, P.joint, .09);
  d.plate(0, lane, 2*end-76, 23, P.old, .112);
  d.plate(0, lane, 2*end-110, .28, centre, .158);
  const links = [-1352,-975,-168,602,1100,1352];
  for (const u of links) {
    d.plate(u, 61, 23, 77, P.old, .123);
    d.plate(u, 49, .29, 58, centre, .164);
    for (const sign of ends) {
      const inner = u + 21*sign;
      for (let i = 0; i < 10; i++) {
        const w = 10.1 - Math.sqrt(100 - (i+.5)**2);
        d.plate(u + sign*(11.43 + w/2), 76.8+i, w, 1.033, P.concrete, .123);
        d.plate(u + sign*(11.43 + w/2), 36.5-i, w, 1.033, P.concrete, .123);
      }
      if (Math.abs(inner) < 1365) d.arc(inner, 77, 21, Math.PI/2, sign < 0 ? 0 : Math.PI, .33, centre, .164);
      for (const v of [42,70]) d.bulb(u + 12*sign, v, 'blue', .81, .37);
    }
    for (const v of [53,54.1]) d.plate(u, v, 22.6, .47, centre, .169);
  }
  for (let x = -1350; x < 1360; x += 34) {
    if (!links.some(u => Math.abs(x-u) < 22)) d.bulb(x, lane-12.6, 'blue', .83, .34);
    if (x > -867 && x < 1050) d.bulb(x, lane+12.6, 'blue', .83, .34);
  }
  runwayLights(lights, [-end,0], [end,0], 46, {reach: [328,218], bars: 7, y: .46});
  for (const [i] of lights.pulses) {
    const x = lights.lamps[7*i], z = lights.lamps[7*i+2];
    if (Math.abs(x) < end+72 && Math.abs(z) < 37) {
      d.plate(x, z, .53, .42, P.dark, .178);
      lights.lamps[7*i+1] = .228;
    } else {
      d.box(x, z, .54, .49, .12, P.concrete);
      d.pole(x, z, .079, .21, P.galv, .12);
      d.pole(x, z, .116, .11, P.white, .33);
    }
  }
}

// The four vaulted sheds face the apron. Their street entrances share a
// raised walk but alternate between a locker room and a delivery shutter.
// Work in the rear wall's frame so the nearest car stays 5 m off the walk.
function shedEntrances(d, lights, u, i, paths) {
  const deck = .18;
  const side = i % 2 ? -1 : 1, tint = [P.roofBlue,P.door,P.roofGreen,P.steel][i];
  d.in(u,351.5,0,() => {
    d.box(0,1.68,90,3.36,deck,P.concrete);
    d.box(0,3.29,90,.15,deck+.026,P.kerb);
    d.box(0,.17,91.4,.75,.32,P.galv,16.83);
    d.box(0,.074,90,.129,.14,P.galv,13.49);
    for (let x = -42; x <= 42; x += 7)
      d.box(x,.085,5.29,.087,.084,P.steel,15.01);

    // Grated drains and downpipes at the feet of alternate wall ribs.
    for (let j = -6; j <= 6; j++) {
      const x = j * 7;
      d.plate(x,1.69,.036,3.13,P.joint,deck+.009);
      if (j % 3) continue;
      d.box(x,.19,.23,.28,16.66,P.pipe,deck);
      for (const h of [.24,5.6,12.3]) d.box(x,.21,.31,.32,.14,P.steel,h);
      d.plate(x,.51,.57,.68,P.dark,deck+.022);
      for (let k = -1; k <= 1; k++) d.plate(x+.145*k,.55,.048,.53,P.steel,deck+.037);
    }

    const porch = 14 * side, dock = -28 * side;
    // Walk between the cabinets and the kerb, then turn in under the
    // awning before the first column. The door and guard posts stay clear.
    paths.push([[dock,2.37],[0,2.37],[6*side,1.94],[porch,1.94]]
      .map(([a,b])=>[...fieldAt(...d.where(a,b)),ground+deck+.002]));
    d.box(porch,.47,9.6,1.13,3.56,P.cream,deck);
    d.box(porch,.93,10.2,2.52,.19,P.roofDark,3.74);
    d.box(porch,3.03,10.35,.16,.46,tint,3.57);
    d.box(porch,2.06,10.4,2.02,.15,P.galv,3.84);
    d.box(porch,1.076,2.42,.17,2.72,P.dark,deck);
    for (const s of ends) {
      d.box(porch+s*4.59,2.65,.16,.16,3.69,P.steel,deck);
      d.box(porch+s*.58,1.163,1.09,.094,2.58,tint,deck);
      d.box(porch+s*.58,1.218,.81,.034,1.21,P.glass,1.29);
      d.box(porch+s*.158,1.267,.055,.074,.45,P.galv,1.13);
      d.box(porch+s*3.01,1.079,2.5,.17,1.48,P.glass,1.17);
      d.box(porch+s*3.01,1.163,.096,.104,1.48,P.white,1.17);
      d.box(porch+s*3.01,1.19,2.76,.38,.098,P.kerb,1.11);
    }
    d.box(porch,2.1,1.32,.27,.11,P.white,3.71);
    const kind = i === 2 ? 'cool' : 'warm';
    d.bulb(porch,2.1,kind,.88,3.57);
    lights.pool(...d.where(porch,2.95),5.6,{kind,gain:.27});
    d.box(porch,3.72,4,.76,.134,P.kerb);
    d.plate(porch,3.91,3.93,.11,centre,.148);

    d.box(dock,.17,5.7,.38,4.76,P.door,deck);
    d.box(dock,.75,6.4,1.61,.26,tint,4.93);
    for (let j = 0; j < 9; j++) d.box(dock,.365,5.64,.047,.058,P.steel,.58+.49*j);
    for (const s of ends) {
      d.box(dock+2.94*s,.28,.28,.58,4.75,P.galv,deck);
      d.box(dock+3.31*s,3.02,.24,.24,.98,P.plant,deck);
      d.box(dock+3.31*s,3.02,.25,.25,.19,P.dark,.8);
    }
    d.box(dock,3.84,6.28,1.12,.132,P.joint);
    for (const j of [7,35]) {
      const x = -side*j;
      d.box(x,.94,3.66,1.68,.41,P.kerb,deck);
      d.box(x,.89,3.21,1.28,1.82,P.galv,.59);
      d.box(x,1.564,2.92,.125,1.32,P.dark,.83);
      for (let k = 0; k < 5; k++) d.box(x,1.632,2.92,.12,.078,P.steel,1+.23*k);
      d.box(x,.12,2.12,.31,.18,P.pipe,2.77);
      d.box(x,.48,.21,.86,.43,P.pipe,2.39);
    }
  });
}

function westernAprons(d, lights, paths) {
  const rnd = random('subi/airside');
  for (const [a,b,w] of [[-1460,-890,153],[1075,1490,76]]) {
    const fore = lane + 13, back = fore + w, n = a < 0 ? 7 : 5;
    hardstand({d,rnd}, (a+b)/2, (fore+back)/2, b-a, w);
    for (let i = 0; i < n; i++) {
      const x = a + (b-a)*(i+.5)/n;
      d.plate(x, lane + .42*w, .32, .84*w, centre, .168);
      d.plate(x, lane + .77*w, 8, .39, centre, .169);
      d.figures(String(11+i), x-4.3, fore+9, 3, stripe, .166);
      d.bulb(x-16, fore, 'blue', .8, .31);
      if (i%2 === 0) apronBank(d, lights, x - 27, back + 2, 17, back - .43*w, 46);
    }
  }
  for (const [i, u] of [-1395,-1262,-1130,-997].entries()) {
    d.hall(u, 316, 91, 71, 17, {yaw:Math.PI, open:i%2 === 0 ? .4 : 0,
      roof: i === 1 ? P.roofGrey : P.fresh});
    d.plate(u, 272, 85, 16, P.old, .097);
    d.bulb(u-21, 278, 'cool', 1.37, 9.4);
    d.bulb(u+21, 278, 'warm', 1.37, 9.4);
    shedEntrances(d, lights, u, i, paths);
    d.carPark(u, 363, 7, 1, {seed: 751+i, fill: .65});
  }
  d.tower(-852, 169, 27, {yaw:Math.PI});
  d.bulb(-852, 169, 'red', 1.16, 29);
  d.shed(-829, 203, 34, 18, 7, {doors: 2, seed: 18, roof:P.roofGrey});
  for (const [u,w,z] of [[1192,65,203],[1310,63,209],[1420,49,209]]) {
    d.shed(u, z, w, 21, 8.5, {doors:3, yaw:Math.PI, roof:P.roofFlat, seed:u});
    d.bulb(u-9, z-13, 'white', 1.2, 7.1);
  }
}

export function addField(group, all, night, parked, paths = []) {
  const lights = lightsOf(), d = draft({lights});
  parkBays(d,parked,fieldAt);
  runway(d, lights);
  for (const [x,z] of sleeveSites) windsock(d,x,z);
  westernAprons(d, lights, paths);
  const offset = all.lamps.length / 7;
  for (let i = 0; i < lights.lamps.length; i += 7) {
    const [x,z] = fieldAt(lights.lamps[i], lights.lamps[i+2]);
    all.lamps.push(x, lights.lamps[i+1], z, ...lights.lamps.slice(i+3,i+7));
  }
  for (const [index,phase,style] of lights.pulses) all.pulses.push([index + offset,phase,style]);
  for (const [x,z,r,options] of lights.pools)
    all.pool(...fieldAt(x,z),r, options && {...options, yaw: yaw + (options.yaw ?? 0)});
  const finish = airportFinish(0, true, night);
  const field = d.build(group, ground, finish);
  field.position.set(origin[0], ground, origin[1]);
  field.rotation.y = yaw;
  field.name = 'western apron';
  return () => finish.dispose();
}
