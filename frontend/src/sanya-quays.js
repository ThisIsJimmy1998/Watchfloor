// Civic riverfront. Distances here are local to the fictional harbour plan.
// Keep boats, walkways and the quay edge on the same meandering line.
import {marketActivity, marketLane, raftMarket} from './sanya-market.js';
export {marketBoats} from './sanya-market.js';
import {unitBox, tone} from './target-core.js';
import {P, hash, paint} from './target-works.js';

export const ISLAND_RISE=.195;
// Both the built shoreline and the path just inside the rail use this
// polygon. The narrow point loses width more rapidly beyond the towers.
export function islandHalfWidth(t) {
  const round=Math.sqrt(Math.sin(Math.PI*(.08+.84*t)));
  return 165*round*(t>.8 ? 1-(t-.8)*1.4 : 1);
}
const sides = [-1, 1];
const lane = paint(0xe7e5d9, P.tarmac), centreline = paint(0xd6a857, P.tarmac);

export function deck(d, half, w, rise, ramp, landmark, landing = .093, lights) {
  const y = rise + .075;
  const grade = [[-half - ramp, landing], [-half, y], [half, y], [half + ramp, .093]];
  d.claim(0,0,(half+ramp)*2,w+3,.48);
  // The road and parapets share one longitudinal profile.
  function interval(x0, y0, x1, y1) {
    const length = Math.hypot(x1 - x0, y1 - y0), angle = Math.atan2(y1 - y0, x1 - x0);
    const beam = (z, width, h, top, colour) => {
      d.put(unitBox, colour, (x0 + x1) / 2, (y0 + y1) / 2 + top - h / 2, z,
        length + .05, h, width, 0, angle);
    };
    beam(0, w + 3, 1.4, -.14, P.old);
    beam(0, w, .25, 0, P.tarmac);
    beam(0, .29, .06, .037, centreline);
    for (const s of sides) {
      beam(s * (w / 2 - .8), .24, .06, .038, lane);
      const foot = w / 2 + 1.43;
      beam(s * (w / 2 + .68), 1.72, .45, .24, P.fresh);
      beam(s * foot, .38, .78, .61, P.kerb);
      beam(s * foot, .45, .12, .72, P.cream);
      beam(s * foot, .13, .13, 1.35, P.galv);
      beam(s * foot, .09, .08, 1.01, P.steel);
      // Slab edge, lower flanges and short sections of safety rail.
      beam(s * (foot + .06), .17, .56, -.28, P.concrete);
      beam(s * (w / 2 - 1.71), 1.47, 1.24, -1.01, P.steel);
      beam(s * (w / 2 - 1.71), 1.87, .19, -2.18, P.joint);
      const posts = Math.ceil(length / 6.4);
      for (let j = 0; j < posts; j++) {
        const t = j / posts;
        d.box(x0 + t * (x1 - x0), s * foot, .12, .14, .61, P.steel, y0 + t * (y1 - y0) + .69);
      }
      // Carry both lanes down the ramp. A flat plate on an incline
      // would vanish into the asphalt at one end of each dash.
      if (w > 14 && y0 !== y1) for (let a = 4; a < length - 3; a += 11)
        d.put(unitBox, lane, x0 + (x1 - x0) * a / length, y0 + (y1 - y0) * a / length + .016,
          s * w * .23, 4, .036, .2, 0, angle);
    }
  }
  for (let j = 1; j < grade.length; j++) interval(...grade[j - 1], ...grade[j]);
  for (const s of sides) {
    const tip = (w / 2 + 1.43) * s;
    for (const [x, top] of [grade[0], grade.at(-1)]) {
      d.box(x, tip, .52, .48, 1.19, P.kerb, top + .2);
      d.box(x, tip, .58, .54, .14, P.fresh, top + 1.34);
    }
  }
  const n = landmark ? 3 : 2;
  for (const s of sides) for (let i = 0; i < n; i++) {
    const x = s * (half - 1.9) * (.37 + .63 * i / (n - 1));
    for (const j of sides) {
      d.box(x, j * w * .31, 2.1, 3.9, y + 1.8, P.render, -3.92);
      d.box(x, j * w * .31, 3.4, 5, 1.62, P.rockDark, -3.62);
      d.box(x, j * w * .31, 3.05, 4.71, .51, P.joint, -2.06);
      d.taper(x, j * w * .31, 2.1, 3.9, 1.23, P.kerb, y - 4.21, 0, 1.32, 1.65);
      d.box(x, j * w * .31, 2.17, 4.3, .42, P.dark, y - 3.09);
    }
    d.box(x, 0, 3.2, w - 1, 1.25, P.kerb, y - 2.75);
    d.plate(x, 0, .3, w - .51, P.patch, y + .014);
    d.plate(x, 0, .11, w - .52, P.dark, y + .021);
  }
  if (w > 14) for (const s of sides) d.line(-half, w * .23 * s, half, w * .23 * s, .2, lane, y + .03, 4, 7);
  // Include the ramps in the light rhythm. The deck itself catches
  // the reflected light, even where the bank stops below it.
  for (let j=1;j<grade.length;j++) {
    const [a,h]=grade[j-1], [b,k]=grade[j];
    const n=Math.round((b-a)/29);
    for (let i=0;i<n;i++) {
      const t=(i+.5)/n, x=a+(b-a)*t, level=h+(k-h)*t;
      for (const s of sides) {
        d.box(x, (w / 2 + 1.11) * s, .4, .41, .85, P.joint, level + .21);
        d.box(x, (w / 2 + 1.11) * s, .2, .21, 7.31, P.steel, level + .72);
        d.box(x, (w / 2 - .23) * s, .19, 2.93, .15, P.steel, level + 7.87);
        d.box(x, (w / 2 - 1.67) * s, .55, .97, .24, P.cream, level + 7.68);
        d.box(x, (w / 2 - 1.67) * s, .4, .77, .12, P.white, level + 7.59);
        d.bulb(x, (w / 2 - 1.67) * s, 'white', 1.24, level + 7.56);
      }
      lights?.pool(...d.where(x,0),36,{kind:'white',gain:.35});
    }
  }
  // A pair of pale tied arches over the main river's open centre span.
  if (landmark) {
    const tint = tone(0xc4d8d6, .81, .59), arch = half * .38;
    for (const s of sides) {
      const z = (w / 2 + 1.68) * s;
      for (let i = -12; i < 12; i++) {
        const a = i / 12, b = (i + 1) / 12;
        const ax = arch * a, bx = arch * b;
        const ay = 23.5 * (1 - a * a), by = 23.5 * (1 - b * b);
        d.put(unitBox, tint, (ax + bx) / 2, y + (ay + by) / 2, z,
          .64 + Math.hypot(bx - ax, by - ay), 1.51, 1.23, 0, Math.atan2(by - ay, bx - ax));
        if (i > -12) d.box(ax, z, .24, .19, ay, P.steel, y);
        if (i % 4 === 0 && Math.abs(i) <= 8 && s === 1)
          d.box(ax, 0, 1.17, z * 2, .77, tint, y + ay - .4);
      }
    }
  }
  return grade;
}

// On the free camera's curved ground a kilometre-long chord can dip
// through the field under the road. Short sections keep the road, paint
// and verges together. Work in the local direction of each section.
function roadPart(d, x0, z0, x1, z1, width, rail) {
  const dx = x1 - x0, dz = z1 - z0, length = Math.hypot(dx, dz);
  if (length < .01) return;
  const n = Math.ceil(length / 360), step = length / n, yaw = Math.atan2(-dz, dx);
  const divided = width >= 20;
  d.in(x0, z0, yaw, () => {
    for (let i = 0; i < n; i++) {
      const u = step * (i + .5);
      d.claim(u,0,step,width,.51);
      if (rail) {
        d.plate(u, 0, step + .03, width, P.gravel, .082);
        for (const line of [-2.18, 2.18]) {
          d.plate(u, line, step + .025, 3.33, P.rockDark, .11);
          for (const k of sides) d.plate(u, line + k * .76, step + .022, .24, P.steel, .145);
        }
      } else {
        d.plate(u, 0, step + .032, width + (divided ? 3.7 : 1.8), P.old, .067);
        d.plate(u, 0, step + .03, width, P.tarmac, .093);
        d.plate(u, 0, step + .024, divided ? 2.5 : .23, divided ? P.lawn : centreline, .128);
        for (const s of sides) {
          d.plate(u, s * (width / 2 - .6), step, .22, lane, .131);
          if (divided) d.plate(u, s * 1.58, step, .24, centreline, .132);
        }
      }
    }
    if (!rail && width >= 15 && length > 20) for (const s of sides) {
      const v = s * (.25 * width + (divided ? .6 : 0));
      d.line(6, v, length - 6, v, .21, lane, .129, 5, 11);
    }
  });
}

export function roadRibbons(d, path, width, rail = false) {
  for (let i = 1; i < path.length; i++) {
    roadPart(d, ...path[i - 1], ...path[i], width, rail);
    if (i > 1 && !rail) d.spot(...path[i - 1], width / 2, P.tarmac, .096);
  }
}

// Replace only the length of road over the water. Vary the span with the
// crossing angle so the ramps start behind the promenade on both sides.
export function avenue(d, path, width, river, lights) {
  // Return the same grade to the local traffic as the painted deck.
  const lane = [[...path[0],.093]];
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [ex, ez] = path[i];
    const l = Math.hypot(ex - x, ez - z), ux = (ex - x) / l, uz = (ez - z) / l;
    const at = t => [x + ux * t, z + uz * t];
    let start = 0;
    for (const arm of [river.main, river.east, river.west]) {
      const points = arm.centre, main = arm === river.main;
      for (let j = 1; j < points.length; j++) {
        const [a, b] = points[j - 1], [c, e] = points[j], dx = c - a, dz = e - b;
        const cross = ux * dz - uz * dx;
        if (!cross) continue;
        const t = ((a - x) * dz - (b - z) * dx) / cross;
        if (t <= start || t >= l) continue;
        const u = ((a - x) * uz - (b - z) * ux) / cross;
        if (u < 0 || u >= 1) continue;
        const half = (main ? 132 : 67) * Math.hypot(dx, dz) / Math.abs(cross);
        const ramp = Math.min(t - start - half, l - t - half, main ? 122 : 77);
        if (ramp <= 0) continue;
        if (t - half - ramp > start) roadPart(d, ...at(start), ...at(t - half - ramp), width);
        d.in(...at(t), Math.atan2(-uz, ux), () => {
          const grade=deck(d,half,width,main ? 8.6 : 5.2,ramp,main,.093,lights);
          for (const [s,h] of grade) lane.push([...at(t+s),h]);
        });
        start = t + half + ramp;
        break;
      }
    }
    if (l > start) roadPart(d, ...at(start), ex, ez, width);
    if (i>1) d.spot(x,z,width/2,P.tarmac,.096);
    lane.push([ex,ez,.093]);
  }
  return lane;
}

export function riverWalk(d, main, palms, activity) {
  for (const s of sides) {
    const bank = s > 0 ? main.right : main.left;
    for (let i = 1; i < bank.length; i++) {
      const [x, z] = bank[i - 1], dx = bank[i][0] - x, dz = bank[i][1] - z;
      const l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
      const ix = x + dx * .5, iz = z + dz * .5;
      const width = i < 26 && s > 0 ? 58 : 40;
      const market = i >= 29 && i < 58;
      if (i < 5 && s < 0) continue;
      d.in(ix, iz, Math.atan2(-dz, dx), () => {
        const distance = width / 2 - 4;
        d.box(0, s * distance, l + 2.8, width, 4.46, i % 4 ? P.old : P.concrete, -4.29);
        d.box(0, -s * 4.05, l + 1.1, .61, .34, P.fresh, -.09);
        d.box(0, -s * 4.04, l + 1.1, .4, 1.4, P.rockDark, -3.55);
        const path = s < 0 && i < 29, road = path ? 24 : width - 14;
        d.plate(0, s * road, l + 1.6, 10, P.tarmac, .199);
        d.plate(0, s * road, l - 3.5, .2, centreline, .213);
        for (const edge of [-1, 1]) d.plate(0, s * road + edge * 4.62, l - 1, .23, lane, .215);
        for (const dx of [-l * .33, 0, l * .33]) {
          d.box(dx, -s * 4.63, 1.75, 1.05, 2.9, P.rubber, -3.03);
          d.box(dx, -s * 1.21, 1.12, .93, .166, P.steel, .14);
          d.pole(dx,-s*1.21,.289,.372,P.dark,.296);
          d.pole(dx,-s*1.21,.394,.113,P.steel,.652);
          d.box(dx,-s*5.139,1.519,.147,2.752,P.dark,-2.941);
          for(const y of [-.783,-2.185])
            d.box(dx,-s*5.186,1.683,.153,.192,P.rubber,y);
          if (path) {
            d.box(dx, s * 9, 5.7, 3.1, .34, P.kerb, .17);
            d.plate(dx, s * 9, 5, 2.73, P.lawn, .52);
            palms.push([ix + ux * dx - uz * s * 9, iz + uz * dx + ux * s * 9]);
          }
        }
        if (market) {
          d.line(-l*.49,-s*3.507,l*.49,-s*3.507,.194,centreline,.207,1.66,.849);
          marketLane(d,s,i,l,activity);
        }
        else if (s<0 || i<9 || i>20)
          d.in(0,s*15.64,0,()=>d.lamps(0,0,0,0,1,8.6),.17);
        if (!market && i % 4 === 0 && (i < 23 || i > 29))
          d.in(0, s * (road - 2.5), 0, () => d.car(0, 0, s > 0 ? 0 : Math.PI, i % 5), .2);
      });
    }
    raftMarket(d, bank.slice(28, 59), s, activity.boats);
    marketActivity(d, bank.slice(28, 58), s, activity);
  }
}
