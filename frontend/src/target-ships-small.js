// Small craft for the target scenes, in metres: the steel militia trawler (one type throughout, clean decks),
// the mixed fishing boats it must be told from (nets and floats on deck), and the workboat that tends
// barriers and pens or lays mines from a stern rack. Forty of these lie in one scene, so each is light.
import {tone} from './target-core.js';
import {loft, shade, painted, seeded, funnel, poleMast, boat, windows} from './target-shipyard.js';

const wrap = (v, n) => ((Math.round(v || 0) % n) + n) % n;
const T = {
  white: tone(0xe4e6e2, .9, .6), roof: tone(0xb4b8b3, .75, .55), glass: tone(0x18222b, .9, .5), dark: tone(0x25282b, .9, .5), cream: tone(0xcfcfc2, .9, .5), stack: tone(0x2c2e30, .9, .95),
  boot: tone(0x15171a, .85, .5), anti: tone(0x6a2620, .8, .45), rust: tone(0x7d4a34, .88, .55), tarp: tone(0x6f7558, .8, .5), rope: tone(0xb8a77a, .3, .5), tyre: tone(0x1a1b1d, .5, .5),
};

export const small = {
  // ---- The militia trawler: a 50 m steel stern trawler with a high flared bow, a foremast and derrick over two hatches,
  // the house abaft midships and a gallows aft. No nets, floats or fishing gear on deck. `cargo` lashes a tarpaulined
  // stack down on the foredeck; `tint` is one of three blues from the same yard.
  trawler(m, {cargo = false, tint = 0} = {}) {
    const L = 50, B = 9, d = 2.8, side = tone([0x2f5d8a, 0x2c5576, 0x35628c][wrap(tint, 3)], .9, .55), deck = tone(0x5f6f72, .8, .5);
    const h = loft(m, {L, B, D: d, bow: .36, bp: 1.7, bq: .9, stern: .16, tw: .7, sp: 2, sq: .6, rake: 3.6, aftRake: 1.2, flare: .5, sheerF: 2.6, sheerA: .5, boot: .5, below: 1.2,
      bulwark: [{from: -L / 2, to: L / 2, h: 1}], count: 5, bowCount: 9, sternCount: 5}, {side, low: side, boot: T.boot, anti: T.anti, deck, inner: T.cream}), y = h.deckY;
    for (const s of [-1, 1]) {
      h.decal(painted(0xd9dcd8, side), -L / 2 + .6, L / 2 - 5, d * .74, d * .9, s);               // the white rubbing band
      for (let i = 0; i < 7; i++) h.decal(T.tyre, -18 + i * 5.4, -17 + i * 5.4, d * .3, d * .72, s, .07);   // tyre fenders for rafting up
      h.decal(T.rust, L / 2 - 6.2, L / 2 - 5.6, d * .5, y(L / 2 - 6) * .8, s);
    }
    m.box(19.4, 0, 1.6, 2.8, .9, T.dark, y(19.4)); for (const s of [-1, 1]) m.post(21.6, s * .8, .22, .8, T.dark, y(21.6), 6);
    const xm = cargo ? 16.4 : 9;
    poleMast(m, xm, 0, y(xm), 9.5, T.cream, {yard: 3.2, scanner: 0, r: .32}); m.tube([xm - .4, y(xm) + 1.6, 0], [xm - 8.6, y(xm) + 4.6, 0], .16, T.cream, 5); m.box(xm, 0, 1.2, 1.2, .2, T.cream, y(xm) + 6.4);
    if (cargo) {                                                                                 // covered deck cargo, lashed
      m.house(1.6, 14.8, 3.1, y(8), 2.5, T.tarp, {f: .6, a: .6, s: .6, top: shade(T.tarp, 1.12)});
      for (let i = 0; i < 4; i++) m.box(3.6 + i * 3.1, 0, .14, 6.3, .1, T.rope, y(8) + 2.46);
    } else for (const x of [15, 3.4]) { m.box(x, 0, 4.6, 3.6, .55, shade(deck, .82), y(x)); m.box(x, 0, 4.2, 3.2, .12, shade(deck, 1.25), y(x) + .55); }
    // the house and wheelhouse, funnel abaft it, a boat on the house top
    m.house(-15.5, -2.5, 3.3, d, 2.5, T.white, {cut: .5, top: T.roof}); windows(m, -15.5, -2.5, 3.3, d + 1.3, T.glass, {h: .6, aft: true});
    m.house(-11, -3.2, 2.9, d + 2.5, 2.4, T.white, {f: .4, s: .2, cut: .5, top: T.roof}); windows(m, -10.6, -3.8, 2.72, d + 3.6, T.glass, {h: .85});
    poleMast(m, -7.4, 0, d + 4.9, 4.6, T.white, {yard: 2.6, scanner: 1.8, r: .18}); m.box(-4.6, 0, .5, .5, .7, T.dark, d + 4.9);
    funnel(m, -13.4, 0, d + 2.5, 2, 1.6, 2.8, tone(side.color, .9, .9), {rake: .1, cap: T.stack});
    boat(m, -13.6, 2.1, d + 2.5, 3.6, tone(0xd2641f, .7, .5), {yaw: 0});
    // the after deck, clear, under the gallows
    for (const s of [-1, 1]) m.tube([-19.5, y(-19.5), s * 3.5], [-20.3, y(-19.5) + 5.4, s * 2.6], .26, T.cream, 5);
    m.box(-20.3, 0, .5, 5.6, .5, T.cream, y(-19.5) + 5.1); m.box(-23.6, 0, .7, 4.4, .6, T.dark, y(-23.6));
    m.box(-17.4, 0, 1.6, 2.6, 1.1, T.dark, d);
    return {L, B, deck: d};
  },
  // ---- Fishing boats: wood and steel of 24, 30 and 38 m in five hull colours, with nets heaped on deck and strings of
  // orange and yellow floats. The largest carries her house forward and works her gear over the stern.
  fishing(m, {tint = 0, size = 0} = {}) {
    const n = wrap(size, 3), t = wrap(tint, 15), L = [24, 30, 38][n], B = [6, 7, 8][n], d = [1.5, 1.8, 2.1][n], rnd = seeded(31 + t * 7 + n);
    const side = tone([0x7a5a3a, 0x3f6b4f, 0x9a3b32, 0x2e6a83, 0x8a7a55][t % 5], .4, .5), deck = tone(0x8d7b5e, .3, .5), house = tone([0xe4e6e2, 0xd8d2b8, 0x9fc0c9][t % 3], .5, .55);
    const net = tone([0x3d5a4a, 0x2f4f5e, 0x4f4a36][t % 3], .3, .5), floats = [tone(0xd96a1f, .2, .5), tone(0xd9a927, .2, .5)];
    // a wooden or light steel boat returns little to radar: nothing aboard is brighter than its wheelhouse
    const glass = tone(0x18222b, .45, .5), dark = tone(0x25282b, .45, .5), tyre = tone(0x1a1b1d, .3, .5), stack = tone(0x2c2e30, .45, .9);
    const h = loft(m, {L, B, D: d, bow: .4, bp: 1.8, bq: .85, stern: .16, tw: .66, sp: 2, sq: .6, rake: L * .07, aftRake: .6, flare: .45, sheerF: 1.5, sheerA: .5, boot: .35, below: 1,
      bulwark: [{from: -L / 2, to: L / 2, h: .7}], count: 4, bowCount: 7, sternCount: 4}, {side, low: side, boot: shade(side, .45), anti: shade(side, .45), deck, inner: shade(side, 1.25)}), y = h.deckY;
    for (const s of [-1, 1]) { h.decal(painted([0xd9dcd8, 0xd0b040, 0xd9dcd8][t % 3], side), -L / 2 + .5, L / 2 - 3, d * .7, d * .92, s, .03); for (let i = 0; i < 3; i++) h.decal(tyre, -L * .3 + i * L * .22, -L * .3 + i * L * .22 + .9, d * .2, d * .7, s, .05); }
    const aftHouse = n < 2, hx = aftHouse ? -L * .22 : L * .12, hl = L * .22, gx = aftHouse ? L * .16 : -L * .22, gl = L * .3;
    // the wheelhouse, its mast and exhaust
    m.house(hx - hl / 2, hx + hl / 2, B * .35, d, 2.2, house, {cut: .3, top: shade(house, .8)}); windows(m, hx - hl / 2, hx + hl / 2, B * .35, d + 1.1, glass, {h: .6, aft: !aftHouse});
    if (n > 0) { m.house(hx - hl * .3, hx + hl * .4, B * .3, d + 2.2, 1.9, house, {f: .3, cut: .3, top: shade(house, .8)}); windows(m, hx - hl * .3, hx + hl * .4 - .3, B * .3, d + 3, glass, {h: .6}); }
    const ht = d + 2.2 + (n > 0 ? 1.9 : 0);
    poleMast(m, hx, 0, ht, 3.2 + n, tone(0x7a5a3a, .4, .5), {yard: 2, scanner: n ? 1.4 : 0, r: .14}); m.post(hx - hl * .36, B * .2, .2, 1.6, stack, ht - (n > 0 ? 1.9 : 0), 5);
    // the working deck: the net in a heap with its float line laid over it, more floats in a string along the rail
    m.plate(gx, 0, gl * 1.05, B * .7, shade(net, .8), y(gx) + .06);
    for (let i = 0; i < 3; i++) m.ball(gx + (i - 1) * gl * .3 + (rnd() - .5), y(gx) + .25, (rnd() - .5) * B * .2, gl * .2 + rnd() * .5, i % 2 ? shade(net, 1.2) : net, 1, .42);
    for (let i = 0; i < 9; i++) m.ball(gx - gl * .42 + i * gl * .105, y(gx) + .95 + .25 * Math.sin(i * 1.9), Math.sin(i * 1.3) * B * .16, .36, floats[i % 3 ? 0 : 1], 0);
    for (let i = 0; i < 5; i++) m.ball(gx + gl * .1 + i * .78, y(gx) + .42, -B * .33, .34, floats[i % 2], 0);
    // a mast and boom over the gear, fish boxes, and on the stern-worker a net drum
    const mx = aftHouse ? gx + gl * .52 : gx - gl * .3;
    poleMast(m, mx, 0, y(mx), 5 + n, tone(0x7a5a3a, .4, .5), {yard: 0, scanner: 0, r: .16}); m.tube([mx, y(mx) + 1.2, 0], [mx + (aftHouse ? -1 : 1) * gl * .7, y(mx) + 3.4 + n * .5, .4], .1, tone(0x7a5a3a, .4, .5), 4);
    for (let i = 0; i < 2 + n; i++) m.box(hx + (aftHouse ? 1 : -1) * (hl / 2 + .9 + (i >> 1) * 1.3), (i % 2 ? 1 : -1) * B * .2, 1.1, .8, .5 + .3 * (i % 2), tone(i % 2 ? 0x3c78a8 : 0xd8dad6, .3, .5), d);
    if (!aftHouse) { m.tube([-L / 2 + 2.4, d + 1.3, -1.6], [-L / 2 + 2.4, d + 1.3, 1.6], 1, net, 8); for (const s of [-1, 1]) m.box(-L / 2 + 2.4, s * 1.9, .5, .3, 1.6, dark, d); }
    m.box(L / 2 - L * .16, 0, .8, 1.4, .6, dark, y(L / 2 - L * .16));
    return {L, B, deck: d};
  },
  // ---- A workboat of about 18 m: a small wheelhouse forward of an open after deck. `spheres` fits a rack on the after deck
  // with six moored mines in two rows, ready to roll over the stern.
  workboat(m, {spheres = false} = {}) {
    const L = 18, B = 5.4, d = 1.5, side = tone(0x30465c, .9, .55), deck = tone(0x8a949a, .7, .5);
    const h = loft(m, {L, B, D: d, bow: .42, bp: 1.8, bq: .85, stern: .12, tw: .86, rake: 1.6, aftRake: .3, flare: .45, sheerF: 1, boot: .3, below: .9,
      bulwark: [{from: -L / 2, to: L / 2, h: .6}], count: 3, bowCount: 7, sternCount: 3}, {side, low: side, boot: T.boot, anti: T.anti, deck, inner: shade(side, 1.3)}), y = h.deckY;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) h.decal(T.tyre, -5.4 + i * 3.2, -4.7 + i * 3.2, d * .3, d * .95, s, .04);
    m.house(.4, 5.4, 1.9, d, 2.3, T.white, {f: .5, a: .2, s: .2, cut: .4, top: T.roof}); windows(m, .8, 4.8, 1.74, d + 1.2, T.glass, {h: .65, aft: true});
    poleMast(m, 2.2, 0, d + 2.3, 2.8, T.white, {yard: 1.6, scanner: 1.1, r: .09}); m.post(.9, 1.2, .16, 1.1, T.stack, d + 2.3, 5);
    m.post(6.9, 0, .16, .7, T.dark, y(6.9), 5); m.box(7.6, 0, .7, 1, .4, T.dark, y(7.6));
    if (spheres) {
      // the rack: two inclined rails on a frame, three mines on each, a tipping chute at the transom
      for (const z of [-.95, .95]) { m.box(-5.2, z, 6.6, 1.5, .18, tone(0xb9bdb7, .9, .5), d + .5); for (const dz of [-.62, .62]) m.box(-5.2, z + dz, 6.6, .1, .5, tone(0x5a6066, .9, .5), d + .5); }
      for (const z of [-.95, .95]) for (let i = 0; i < 3; i++) m.ball(-3.2 - i * 1.9, d + 1.3, z, .62, tone(0x111214, .9, .4), 1);
      m.box(-8.7, 0, .5, 3.6, .5, tone(0x5a6066, .9, .5), d + .3);
      m.post(-1.4, -2, .1, 2.2, T.dark, d, 4); m.tube([-1.4, d + 2.2, -2], [-3, d + 2.6, -1], .08, T.dark, 4);
    } else {
      m.post(-2.2, 0, .2, 1, T.dark, d, 6); m.box(-2.2, 0, .3, 1.4, .25, T.dark, d + .7);
      m.ring(-5.4, .8, .35, .85, T.rope, d + .08, 10); m.box(-6.6, -1.3, 1.3, 1, .7, tone(0x3c78a8, .5, .5), d); m.post(-4, -1.6, .3, .9, tone(0xb5372c, .9, .5), d, 8);
    }
    return {L, B, deck: d};
  },
};
