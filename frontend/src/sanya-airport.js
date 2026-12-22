// The civilian terminal, apron and station approach. All frontage,
// fixtures, streets and markings here are invented for the scenery.
import {tone} from './target-core.js';
import {hash, P, paint} from './target-works.js';
import {runwayLights} from './airfield-lighting.js';
import {apronBank} from './coastal-lighting.js';

const TURF = tone(0x56633f,.35,.5);
export function airportLinks([x,z], turn) {
  const c = Math.cos(turn), s = Math.sin(turn);
  const at = (u,v) => [x+c*u+s*v, z-s*u+c*v];
  function onField(east,south) {
    const dx = east-x, dz = south-z;
    const u = dx*c-dz*s, v = dx*s+dz*c;
    return Math.abs(u) < 2140 && v > -825 && v < 305;
  }
  // The city boulevard skirts the eastern end, then swings west
  // to the forecourt. The railway stays on the landward side of it.
  const access = [at(2520,1290),at(2380,484),at(2360,-142),at(2290,-353),
    at(2176,-486),at(1880,-578),at(1460,-600),at(450,-600)];
  const rail = [at(850,-1110),at(1840,-1120),at(2400,-945),at(2850,-690)];
  return {at,onField,access,rail};
}

export function phoenixAirport(d,lights,lamps,local,planes) {
  const [x,z] = local(0,0), [u,v] = local(1,0);
  const turn = Math.atan2(z-v,u-x);
  d.plate(0, -260, 4200, 1050, TURF, .03);
  d.plate(0, 0, 3400, 45, P.tarmac, .06);
  // This runway stands on a raised plate. Keep paint and rubber above it.
  d.runway(-1700, 1700, 0, 45, {surface: P.tarmac, numbers: ['08', '26'], seed: 5, y: .12});
  for (const e of [-1, 1]) d.plate(e * 1775, 0, 150, 45, P.tarmac, .06);
  d.plate(0, -180, 3300, 23, P.concrete, .06); d.line(-1650, -180, 1650, -180, .3, paint(0xd8a820, P.concrete), .08);
  for (const u of [-1650, -900, -300, 300, 900, 1650]) { d.plate(u, -90, 23, 160, P.concrete, .06); d.line(u, -170, u, -10, .3, paint(0xd8a820, P.concrete), .08); }
  d.plate(-200, -330, 1200, 240, P.concrete, .065); d.plate(800, -320, 500, 200, P.concrete, .065);
  for (let i = 0; i < 12; i++) { const u = -700 + i * 85; d.line(u, -300, u, -440, .3, paint(0xd8a820, P.concrete), .08); if (hash(i, 77) < .7) planes.push([u, -385, i % 4]); }
  // the terminal: two long halls with curved roofs, piers with their bridges, the forecourt, car parks and the road loop
  d.shed(-420, -520, 600, 90, 18, {roof: tone(0xc3c8c9,.9,.7), style: 'vault', seed: 3}); d.shed(200, -515, 380, 80, 16, {roof: tone(0xc3c8c9,.9,.7), style: 'vault', seed: 4});
  for (let i = 0; i < 12; i++) d.box(-700 + i * 85, -470, 4, 40, 4, P.galv, 3);
  d.plate(-200, -600, 1300, 40, P.tarmac, .06); d.carPark(-450, -650, 60, 3, {seed: 8, fill: .7}); d.carPark(250, -650, 40, 3, {seed: 9, fill: .6});
  d.tower(560, -420, 62); d.shed(900, -470, 180, 60, 12, {roof: P.roofBlue, doors: 6, seed: 11, apron: 10}); d.tankFarm(1400, -470, 3, 2, 9, 10);
  d.shed(-1300, -420, 120, 50, 9, {roof: P.roofRed, doors: 4, seed: 12, apron: 8});
  for (let u = -1700; u <= 1700; u += 60) for (const s of [-1, 1]) lights.lamp(...local(u,s*24), 'white', 1.07, .5);
  for (const u of [-1650, 1650]) for (let s = -20; s <= 20; s += 4) lights.lamp(...local(u,s), u < 0 ? 'green' : 'red', 1.12, .5);

  runwayLights(lights, local(-1700, 0), local(1700, 0), 45,
    {edges: false, ends: false, reach: 360, phase: .41});
  for (const side of [-1, 1]) {
    for (let x = -1630; x < 1640; x += 51) {
      if ([-900, -300, 300, 900].every(j => Math.abs(j - x) > 19))
        lights.bulb(...local(x, -180 + side * 12.6), 'blue', .91, .46);
    }
    for (const x of [-1650, -900, -300, 300, 900, 1650])
      for (const v of [-43, -79, -116, -152])
        lights.bulb(...local(x + side * 12.41, v), 'blue', .78, .46);
  }
  for (let i=0; i<=12; i++)
    apronBank(d,lamps,-742.5+i*85,-443,22,-385,79);
  for (let u = -689; u <= 352; u += 54) {
    lights.bulb(...local(u, -589), 'street', 1.36, 9);
    lights.pool(...local(u, -600), 39, {kind: 'street', gain: .132, yaw: turn, aspect: .72});
    lights.bulb(...local(u, -452), 'warm', 1.23, 6.2);
  }
  for (let u=627; u<=1050; u+=133)
    apronBank(d,lamps,u,-417,18,-349,81);
}
