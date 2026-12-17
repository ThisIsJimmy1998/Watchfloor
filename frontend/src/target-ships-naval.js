// Warships, naval auxiliaries and submarines for the target scenes, in metres, modelled on the PLA Navy classes
// an analyst would expect at these places: Type 052D destroyer, 054A frigate, 055 cruiser, 075 assault ship,
// 022 missile catamaran, a minelayer, an ammunition ship, a 903 replenishment ship, a submarine tender, and
// the 094, 093 and diesel boats. Each lays its class's deck features out where the real ship has them: that
// order along the deck, with the length and beam, is what the recognition keys ask the player to read.
import {tone} from './target-core.js';
import {loft, rail, pressureHull, fairing, shade, painted, seeded, gun, ciws, cells, funnel, latticeMast, poleMast, deckCrane, boat, helicopter, landingSpot, kingposts, wall, rafts} from './target-shipyard.js';

// Navy paint: haze-grey sides and upperworks, darker non-skid decks, black boot-topping. Steel is bright on
// radar; decks, which turn the beam away, less so. Funnels and uptakes are the hot parts.
const N = {
  side: tone(0xa0afbb, .88, .55), low: tone(0x889ba7, .88, .55), deck: tone(0x596671, .38, .5), house: tone(0xb2bfc9, .95, .6), roof: tone(0x74818b, .8, .55),
  flight: tone(0x444e57, .36, .52), boot: tone(0x212b32, .85, .5), anti: tone(0x8d4539, .8, .45), dark: tone(0x2a2e32, .9, .5), glass: tone(0x182b38, .9, .5),
  panel: tone(0x81909a, .97, .6), dome: tone(0xdcdfdd, .7, .55), stack: tone(0x868e95, .95, .8), rust: tone(0x896c59, .88, .55), stain: tone(0x82919a, .88, .55),
  inner: tone(0x7d868d, .88, .55), bulkhead: tone(0x8a949c, .88, .55),
};
const panes = (sill, h = 1, aft = false) => ({glass: N.glass, sill, h, aft});
const white = on => painted(0xe4e6e2, on), yellow = on => painted(0xc9a437, on);
// Submarines: black anechoic tiles, a weak radar return and little heat; weed and salt along the waterline.
const S = {
  hull: tone(0x17191c, .2, .35), line: tone(0x2e3029, .2, .35), anti: tone(0x4a2622, .2, .35), deck: tone(0x23272b, .22, .35), sail: tone(0x1c1f22, .36, .36),
  hatch: tone(0x3c4147, .26, .38), rim: tone(0x596067, .26, .38), tile: tone(0x25292d, .2, .35), mast: tone(0x4a4f55, .5, .4), mark: tone(0xc9ccc8, .2, .35), bronze: tone(0x7a6a3c, .7, .4),
};
// Naval auxiliaries: the same grey with fuller hulls and working decks.
const A = {...N, deck: tone(0x60696e, .38, .5), hatch: tone(0x747b81, .8, .5), mine: tone(0x16181a, .9, .5), rail: tone(0x33373b, .8, .5), hose: tone(0x1d1e20, .5, .5), canvas: tone(0x8b8e7c, .5, .5)};

// What every escort carries forward of its gun: a breakwater, capstans and cables, the anchors and their rust.
function foredeck(m, h, L, at = .17) {
  const xb = L / 2 - L * at, w = h.half(xb) - .5, y = h.deckY(xb);
  for (const s of [-1, 1]) wall(m, xb + w * .45, 0, xb, s * w, 1, N.house, y);
  const xc = xb + L * .05, yc = h.deckY(xc);
  for (const s of [-1, 1]) { m.post(xc, s * 1.5, .55, .9, N.dark, yc, 8); m.plate(xc + L * .03, s * 1.3, L * .06, .28, N.dark, h.deckY(xc + L * .03) + .06, s * .05); }
  const xa = L / 2 - L * .085, top = h.deckY(xa);
  for (const s of [-1, 1]) { h.decal(N.dark, xa - 1.1, xa + 1.1, top * .52, top * .74, s); h.decal(N.rust, xa - .5, xa + .4, top * .16, top * .52, s); }
  m.post(L / 2 - 1.2, 0, .1, 3, N.house, h.deckY(L / 2 - 1.2), 4);                        // jackstaff
  return xb;
}
// Bitts in pairs at the deck edge at each station given, and the deck's patchwork of worn and fresh non-skid.
function seamanship(m, h, xs, seed, {count = 22, x0, x1} = {}) {
  for (const x of xs) for (const s of [-1, 1]) for (const dx of [-.5, .5]) m.post(x + dx, s * (h.half(x) - .7), .2, .55, N.dark, h.deckY(x), 6);
  h.wear(N.deck, seeded(seed), count, {x0, x1});
}
// A flat-faced array on a cut corner of a deckhouse, facing outward on the diagonal.
function arrays(m, x0, x1, hw, y, size, paint = N.panel) {
  for (const [x, dir] of [[x1, 1], [x0, -1]]) for (const s of [-1, 1]) m.box(x, s * hw, .3, size, size, paint, y, -s * (dir > 0 ? 1 : 3) * Math.PI / 4);
}
// A narrow gallery, access door, vents and handrails along the
// accommodation tier. Set the fittings into its sloping sides.
function gallery(m, x0, x1, z, hw, y, height, taper) {
  const span = x1 - x0, n = Math.ceil(span / 3.2);
  for (const side of [-1, 1]) {
    const edge = dy => z + side * (hw - dy / height * taper);
    const lip = edge(height) + side * .39;
    m.box((x0 + x1) * .5, lip - side * .37, span, .84, .21, N.panel, y + height - .21);
    const point = i => [x0 + span * i / n, y + height, lip];
    for (let i = 0; i < n; i++) rail(m, point(i), point(i + 1), N.house, i === n - 1);
    const panel = (x, w, bottom, h, paint, offset = .055) => {
      const p = (u, v) => [x + u * w, y + v, edge(v) + side * offset];
      m.face(paint, [p(0, bottom), p(1, bottom), p(1, bottom + h), p(0, bottom + h)], [x, y, z]);
    };
    panel(x0 + .4, 1.45, .23, 2.23, N.inner);
    panel(x0 + .53, 1.19, .34, 2.01, N.house, .085);
    panel(x0 + .85, .56, 1.73, .36, N.glass, .115);
    for (let i = 0; i < Math.floor((span - 3.6) / 5); i++) {
      const x = x0 + 3.6 + i * 5;
      panel(x, 3.3, 1.45, 1.04, N.inner);
      for (let j = 0; j < 3; j++) panel(x, 3.3, 1.6 + j * .31, .14, N.panel, .083);
      m.box(x + 1.65, edge(2.51), 3.56, .57, .13, N.house, y + 2.5);
    }
  }
}
// The hangar, its door, and the flight deck from it to the stern with the landing circle and deck-edge lines.
function aviation(m, h, L, x0, x1, hw, hh, o, {door = 6.6, doors = [0], spot = 5.6} = {}) {
  const d = h.deckY(x1), aft = -L / 2, mid = (x0 + aft) / 2 - .5, y = h.deckY(mid);
  m.house(x0, x1, hw, d, hh, N.house, {s: .5, a: .4, top: N.roof, cut: .7});
  // Recessed shutters, louvred vents, a weather door and the narrow walkway
  // on either side of the roof. Paint follows the batter of the walls.
  for (const z of doors) {
    m.box(x0 + .02, z, .2, door, hh - 1.4, N.dark, d + .2);
    for (let i = 0; i < 8; i++) {
      const dy = (hh - 1.6) / 8;
      m.box(x0 - .08, z, .07, door - .36, dy - .09, N.roof, d + .3 + i * dy);
    }
    m.box(x0 - .05, z, .1, door, .25, N.panel, d + hh - 1.5);
  }
  for (const side of [-1, 1]) {
    const panel = (x, bottom, width, height, color, lift = .06) => {
      const p = (a, b) => [x + width * a, bottom + b + d, side * (hw - (bottom + b) * .5 / hh + lift)];
      m.face(painted(color, N.house), [p(0, 0), p(1, 0), p(1, height), p(0, height)], [x, d + bottom, 0]);
    };
    panel(x0 + 2, .2, 1.28, 2.25, 0x637683);
    panel(x0 + 2.11, .31, 1.06, 2.03, 0x9aabb8, .085);
    panel(x0 + 2.42, 1.67, .44, .39, N.glass.color, .11);
    for (const x of [x1 - 9, x1 - 5.5]) {
      panel(x, hh - 2.45, 2.85, 1.42, 0x475660);
      for (let j = 0; j < 4; j++) panel(x, hh - 2.28 + .33 * j, 2.85, .13, 0x8395a2, .09);
    }
    m.plate((x0 + x1) / 2, side * (hw - 1.33), x1 - x0 - 2, .86, shade(N.roof, .72), d + hh + .04);
    for (let i = 0; i < 6; i++) {
      const x = aft + 2 + i * (x0 - aft - 4) / 5;
      m.plate(x, side * (h.half(x) - 1.44), .66, .24, yellow(N.flight), y + .08);
    }
  }
  // Gallery above the hangar doors, grab rails and raised service hatches.
  for (const s of [-1, 1]) {
    const z = s * (hw - .81), roof = d + hh;
    for (let i = 0; i < 6; i++) {
      const point = j => [x0 + 1 + j * (x1 - x0 - 2) / 6, roof, z];
      rail(m, point(i), point(i + 1), N.house, i === 5);
    }
    for (const x of [x0 + 3.5, x0 + 6.5]) {
      m.box(x, z * .57, 1.86, 1.34, .19, N.panel, roof);
      m.box(x, z * .57, 2, 1.46, .14, N.house, roof + .19);
    }
    for (let j = 0; j < 3; j++) {
      const x = x0 + 1.5 + j * 3;
      m.box(x, z, .43, .46, .42, N.inner, roof);
      m.box(x, z, .32, .32, .28, j === 1 ? N.dome : N.glass, roof + .42);
    }
  }
  h.patch(N.flight, aft + .35, x0, {inset: .35});
  h.edge(white(N.flight), aft + .8, x0 - .6, .7, .28);
  m.plate(aft + 1.1, 0, .3, h.half(aft + 1.1) * 2 - 1.6, white(N.flight), y + .08); m.plate(x0 - .9, 0, .3, hw * 2 - 1, white(N.flight), y + .08);
  landingSpot(m, mid, 0, spot, y + .09, white(N.flight));
  m.plate((x0 + mid) / 2 + spot * .25, 0, x0 - mid - spot * .5 - 1, .28, white(N.flight), y + .08);
  m.disc(mid, 0, 1.1, shade(N.flight, 1.5), y + .1, 12);                                 // the landing grid
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.box(aft + 3 + i * (x0 - aft - 5) / 3, s * (h.half(mid) + .1), (x0 - aft) / 4, .12, .12, N.inner, y - .35);   // safety nets, lowered
  if (o.helicopter) helicopter(m, mid + 1.2, 0, y + .06);
  m.post(aft + .5, 0, .08, 2.6, N.house, h.deckY(aft + .5), 4);                           // ensign staff
  return {mid, y};
}
// Pennant numbers on the bow and the weathering every hull carries.
function weather(m, h, L, seed, {numbers = 3, count = 14} = {}) {
  const rnd = seeded(seed), x = L / 2 - L * .2, top = h.deckY(x);
  // Fictional painted numerals with stencil breaks and a fine dark offset.
  // Mirror the reading order on the far side, not the characters.
  const strokes = [[0, 2], [1, 1], [1, 0], [0, 0], [0, 0], [0, 1], [0, 1]];
  const digits = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  const scale = Math.min(1.22, top * .155), code = String(700 + (seed * 17) % 280);
  for (const side of [-1, 1]) {
    for (let i = 0; i < numbers; i++) {
      const centre = x + scale * 1.62 * (side === 1 ? i : numbers - i - 1);
      for (let j = 0; j < strokes.length; j++) {
        if (!(digits[code[i]] & (1 << j))) continue;
        const [u, v] = strokes[j], vertical = j % 3 !== 0;
        const left = centre + scale * (u - .5 + (vertical ? -.1 : .04)), bottom = top * .46 + scale * (v + (vertical ? .12 : -.1));
        for (const shadow of [true, false]) {
          const a = left + (shadow ? .09 * side : 0), b = bottom - (shadow ? .08 : 0);
          h.decal(shadow ? painted(N.dark.color, N.side) : white(N.side), a, a + scale * (vertical ? .2 : .92), b, b + scale * (vertical ? .76 : .2), side, shadow ? .075 : .105);
        }
      }
    }
    if (L < 80) continue;
    for (const at of [-.42 * L, .37 * L]) for (let j = 0; j < 6; j++) {
      const y = .48 + j * .32;
      h.decal(white(N.side), at, at + (j % 2 ? .22 : .42), y, y + .095, side);
    }
    // Recessed mooring fairleads beneath the deck edge.
    for (const at of [-.455, -.39, .33, .366]) {
      const a = at * L, y = h.deckY(a) - 1.36;
      h.decal(N.inner, a - .68, a + .68, y, y + .62, side);
      h.decal(painted(N.dark.color, N.side), a - .51, a + .51, y + .11, y + .51, side, .09);
    }
  }
  h.streaks(N.rust, rnd, Math.round(count * .6), {len: [.15, .45], width: [.12, .3]});
  h.streaks(N.stain, rnd, count, {len: [.3, .8], width: [.4, 1.1]});
}

export const naval = {
  // ---- Type 052D destroyer: gun, 32 cells, bridge with four arrays under an integrated mast, funnel, 32 cells, hangar, flight deck.
  destroyer(m, o = {}) {
    const L = 157, B = 17, h = loft(m, {L, B, D: 6.2, bow: .36, bp: 1.5, stern: .13, tw: .8, rake: 8.5, aftRake: 1.4, flare: .5, sheerF: 3.2, boot: .55, antiRise: .22}, N), y = h.deckY, d = 6.2;
    foredeck(m, h, L);
    h.edge(shade(N.deck, 1.3), -L / 2 + 22, L / 2 - 10, 0, .4);
    seamanship(m, h, [64, 44, 30, -23, -63, -76], 1052, {x0: 28, x1: 70});
    gun(m, 50, 0, y(50), N.house, {l: 6.8, w: 5, h: 3, barrel: 8.5});
    cells(m, 38.6, 0, y(38.6), o.big ? 6 : 4, 8, {pitch: 1.3});                                   // `big`: the later ships' longer fields
    m.house(27.4, 31.6, 4.4, y(29.5), 2.7, N.house, {f: 1, s: .5, top: N.roof}); ciws(m, 29.3, 0, y(29.5) + 2.7, N.house);
    m.house(2, 27.5, 7.7, d, 5.4, N.house, {f: 1.2, a: .6, s: .7, cut: 1.2, top: N.roof, glazing: panes(3.7, 1)});
    gallery(m, 4, 24, 0, 7.7, d, 5.4, .7);
    m.house(6, 25.4, 6.6, d + 5.4, 4.8, N.house, {f: 2.2, a: 1, s: 1, cut: 2.8, top: N.roof});
    arrays(m, 7.9, 23.4, 5.05, d + 5.9, 3.5);
    m.house(9.5, 19.5, 3.6, d + 10.2, 3.4, N.house, {f: 1, a: .8, s: .7, cut: 1, top: N.roof});
    m.house(11.4, 17.2, 2.4, d + 13.6, 8.6, N.house, {f: 1.5, a: 1.3, s: 1.1, cut: .8, top: N.roof});
    m.tube([14.2, d + 19.4, -3.8], [14.2, d + 19.4, 3.8], .14, N.house, 4); m.box(14.2, 0, 1.6, 1.6, 1.2, N.panel, d + 22.2); m.post(14.2, 0, .12, 4, N.house, d + 23.4, 4);
    m.dome(21.5, 0, 1.2, N.dome, d + 10.2); m.dome(8.6, 3, .9, N.dome, d + 10.2); m.dome(8.6, -3, .9, N.dome, d + 10.2);
    // boat deck and funnel
    m.house(-21, 2, 6.5, d, 3.2, N.house, {s: .4, top: N.roof});
    gallery(m, -19.5, -7, 0, 6.5, d, 3.2, .4);
    funnel(m, -11.5, 0, d + 3.2, 10, 6.6, 9.6, N.stack, {rake: .1});
    for (const s of [-1, 1]) { boat(m, -1.5, s * 4.6, d + 3.2, 7.2, tone(0x3b4046, .8, .5), {cover: tone(0x2a2d31, .8, .5)}); rafts(m, -20, s * 5.8, d + 3.2, 4); m.box(-.6, s * 6.56, 8.5, .12, 2.2, N.dark, d + .5); }
    m.box(-23.5, 0, 2.6, 4, 1.6, N.house, d);
    // after cells on their deckhouse, the long-range radar mast, hangar and flight deck
    m.house(-41, -25.5, 7, d, 3.2, N.house, {s: .4, cut: .8, top: N.roof}); cells(m, -33, 0, d + 3.2, o.big ? 6 : 4, 8, {pitch: 1.3});
    aviation(m, h, L, -61, -41, 7.6, 6.4, o, {doors: [-1.2]});
    latticeMast(m, -44.5, 0, d + 6.4, 8.5, N.house, {spread: 1.5, yard: 0});
    for (const dx of [-.9, .9]) m.tube([-44.5 + dx, d + 15.4, -4.4], [-44.5 + dx, d + 15.4, 4.4], .1, N.dark, 4);
    for (let i = 0; i < 6; i++) m.tube([-45.6, d + 15.4, -4.2 + i * 1.68], [-43.4, d + 15.4, -4.2 + i * 1.68], .07, N.dark, 3);
    m.post(-56.5, 0, .7, 1, N.house, d + 6.4, 8); m.box(-56.5, 0, 2.4, 2.8, 1.9, N.panel, d + 7.4); m.dome(-50.5, 0, 1.1, N.dome, d + 6.4, 1.2);
    for (const s of [-1, 1]) rafts(m, -40, s * 6.2, d + 3.2, 5);
    weather(m, h, L, 52);
    return {L, B, deck: d};
  },
  // ---- Type 054A frigate: 76 mm gun, one field of 32 cells before the bridge, canisters amidships, one funnel, hangar, flight deck.
  frigate(m, o = {}) {
    const L = 134, B = 16, h = loft(m, {L, B, D: 5.6, bow: .37, bp: 1.5, stern: .13, tw: .8, rake: 7.4, aftRake: 1.2, flare: .5, sheerF: 3, boot: .55, antiRise: .22}, N), y = h.deckY, d = 5.6;
    foredeck(m, h, L, .15);
    h.edge(shade(N.deck, 1.3), -L / 2 + 26, L / 2 - 9, 0, .4);
    seamanship(m, h, [56, 42, 33, -24, -50, -64], 1054, {x0: 30, x1: 60});
    gun(m, 46.5, 0, y(46.5), N.house, {l: 4.6, w: 3.7, h: 2.4, barrel: 4.8});
    m.house(31, 41.6, 5.6, y(36), 1.8, N.house, {f: 1, s: .5, top: N.deck}); cells(m, 36.4, 0, y(36) + 1.8, 4, 8, {pitch: 1.2});
    m.house(9, 31, 7.1, d, 4.6, N.house, {f: .9, a: .5, s: .6, cut: 1, top: N.roof});
    gallery(m, 11, 28, 0, 7.1, d, 4.6, .6);
    m.house(13, 28.6, 5.9, d + 4.6, 3.3, N.house, {f: .7, a: .4, s: .5, cut: 1.3, top: N.roof, glazing: panes(1.8, 1)});
    m.dome(25.4, 0, 1.3, N.dome, d + 7.9, 1.2);
    m.house(15.2, 22, 2.7, d + 7.9, 9.4, N.house, {f: 1.6, a: 1.4, s: 1.3, cut: .8, top: N.roof});
    m.box(18.4, 0, .6, 5.4, 2.4, N.panel, d + 17.6); m.post(18.4, 0, .5, .5, N.dark, d + 17.2, 6); m.post(18.4, 0, .1, 3, N.house, d + 20, 4);
    m.tube([18.4, d + 14.6, -3.4], [18.4, d + 14.6, 3.4], .12, N.house, 4);
    // anti-ship canisters in two crossed packs of four, between the masts
    m.house(-19, 9, 6.2, d, 2.8, N.house, {s: .3, top: N.roof});
    gallery(m, -17, 7, 0, 6.2, d, 2.8, .3);
    for (const [x, s] of [[3.6, 1], [-.4, -1]]) for (let i = 0; i < 4; i++)
      m.tube([x + (i >> 1) * 1.15 - .55, d + 3.5 + (i & 1) * 1, s * 3.4], [x + (i >> 1) * 1.15 - .55, d + 5 + (i & 1) * 1, -s * 2.6], .46, N.panel, 6);
    funnel(m, -10.5, 0, d + 2.8, 8.6, 5.8, 8.2, N.stack, {rake: .1});
    for (const s of [-1, 1]) { boat(m, -4, s * 5.2, d + 2.8, 6.5, tone(0x3b4046, .8, .5), {cover: tone(0x2a2d31, .8, .5)}); rafts(m, -18, s * 5.5, d + 2.8, 4); }
    m.house(-23.4, -19.6, 1.7, d + 2.8, 6.4, N.house, {f: .5, a: .5, s: .5, cut: .4}); m.dome(-21.5, 0, 1.9, N.dome, d + 9.2, 1.1);
    aviation(m, h, L, -44.5, -26, 7.2, 6, o, {spot: 5.2});
    for (const s of [-1, 1]) ciws(m, -40.5, s * 3.9, d + 6, N.house, -1);
    m.dome(-31, 0, 1, N.dome, d + 6, 1.2);
    weather(m, h, L, 54);
    return {L, B, deck: d};
  },
  // ---- Type 055 cruiser: gun, 64 cells, a slab-sided bridge with a tall integrated mast, twin uptakes, 48 cells, double hangar, flight deck.
  cruiser(m, o = {}) {
    const L = 180, B = 20, h = loft(m, {L, B, D: 7, bow: .36, bp: 1.5, stern: .13, tw: .82, rake: 10, aftRake: 1.6, flare: .52, sheerF: 3.6, boot: .6, antiRise: .26}, N), y = h.deckY, d = 7;
    foredeck(m, h, L, .15);
    h.edge(shade(N.deck, 1.3), -L / 2 + 26, L / 2 - 11, 0, .45);
    seamanship(m, h, [76, 56, 40, -35, -72, -87], 1055, {x0: 37, x1: 82});
    gun(m, 62, 0, y(62), N.house, {l: 7, w: 5.2, h: 3.1, barrel: 8.6});
    cells(m, 48.5, 0, y(48.5), 8, 8, {pitch: 1.36});
    m.house(35.6, 40.4, 5, y(38), 3, N.house, {f: 1.1, s: .6, top: N.roof}); ciws(m, 38, 0, y(38) + 3, N.house);
    m.house(-2, 36, 9.3, d, 5.6, N.house, {f: 1.4, a: .6, s: .8, cut: 1.4, top: N.roof, glazing: panes(3.9, 1)});
    gallery(m, 0, 32, 0, 9.3, d, 5.6, .8);
    m.house(3, 33.4, 8.1, d + 5.6, 5.4, N.house, {f: 2.6, a: 1.2, s: 1.1, cut: 3.4, top: N.roof});
    arrays(m, 5.4, 30.8, 6.2, d + 6.1, 4.3);
    m.house(8, 27, 5, d + 11, 3.6, N.house, {f: 1.2, a: 1, s: .9, cut: 1.4, top: N.roof});
    m.house(11.5, 21, 3.3, d + 14.6, 11.5, N.house, {f: 2.2, a: 2, s: 1.6, cut: 1.1, top: N.roof});
    arrays(m, 13.6, 18.8, 2.2, d + 16.4, 1.9);
    m.tube([16.2, d + 22.6, -4.6], [16.2, d + 22.6, 4.6], .15, N.house, 4); m.box(16.2, 0, 1.8, 1.8, 1.3, N.panel, d + 26.1); m.post(16.2, 0, .13, 4.6, N.house, d + 27.4, 4);
    m.dome(24.6, 0, 1.3, N.dome, d + 14.6); m.dome(9.6, 3.2, 1, N.dome, d + 14.6); m.dome(9.6, -3.2, 1, N.dome, d + 14.6);
    // the midships house with its enclosed boat bays, and the two uptakes in one casing
    m.house(-34, -2, 8.3, d, 6, N.house, {s: .7, top: N.roof, cut: 1});
    for (const s of [-1, 1]) { m.box(-10, s * 8.05, 9.5, .12, 3.2, N.dark, d + .8); m.box(-25, s * 8.05, 7, .12, 3.2, N.dark, d + .8); rafts(m, -32, s * 6.8, d + 6, 5); }
    funnel(m, -11.5, 0, d + 6, 9.5, 7.4, 8.4, N.stack, {rake: .08}); funnel(m, -23.5, 0, d + 6, 9.5, 7.4, 8.4, N.stack, {rake: .08});
    m.house(-19.6, -15.4, 3.4, d + 6, 5, N.stack);
    m.house(-51, -36, 8.2, d, 3.4, N.house, {s: .5, cut: .9, top: N.roof}); cells(m, -43.5, 0, d + 3.4, 6, 8, {pitch: 1.36});
    aviation(m, h, L, -69, -51, 9.2, 7.2, o, {doors: [-4.3, 4.3], door: 6.4, spot: 6.4});
    m.post(-64.5, 0, .8, 1, N.house, d + 7.2, 8); m.box(-64.5, 0, 2.6, 3, 2, N.panel, d + 8.2); m.dome(-57, 0, 1.3, N.dome, d + 7.2, 1.2);
    m.house(-55.4, -52.2, 1.5, d + 7.2, 5.5, N.house, {f: .5, a: .5, s: .5, cut: .4}); m.dome(-53.8, 0, 1.4, N.dome, d + 12.7, 1.1);
    weather(m, h, L, 55, {count: 18});
    return {L, B, deck: d};
  },
  // ---- Type 075 assault ship: a flight deck the full length with six spots to port, the island to starboard,
  // two lifts, and a square stern closed by the well-dock gate.
  lhd(m) {
    const L = 237, B = 36, D = 15, F = N.flight, h = loft(m, {L, B, D, bow: .2, bp: 2, bq: .72, stern: .05, tw: .96, rake: 7, flare: .58, fe: 1.1, tuck: .04, mid: .9, curve: 2.2, boot: .8, antiRise: .28, count: 12},
      {...N, deck: F}), w = white(F), y = D + .06;
    // deck paint: the edge line, the tramline through the spots, the spots, the foul line along the island
    h.edge(w, -L / 2 + 1.5, L / 2 - 6, 1.1, .4);
    m.plate(-L / 2 + 1.6, 0, .4, B - 3.4, w, y); m.plate(-9, -7, 204, .5, w, y);
    for (let i = 0; i < 6; i++) { landingSpot(m, -92 + i * 34, -7, 7.6, y + .01, w, {line: .5}); m.plate(-92 + i * 34, -7, 3.2, 3.2, shade(F, .8), y - .02); }
    for (let i = 0; i < 40; i++) m.plate(-66 + i * 3.4, 6.6, 2, .35, i % 2 ? w : painted(0xb53a2e, F), y);
    m.plate(-60, 1.5, 80, .3, yellow(F), y);
    for (const [x, z, l, wd] of [[66, 9.5, 16, 12], [-109.5, 6, 17, 13]]) {                                  // the forward and after lifts
      m.plate(x, z, l, wd, shade(F, .78), y - .01);
      for (const s of [-1, 1]) { m.plate(x, z + s * wd / 2, l, .35, yellow(F), y + .01); m.plate(x + s * l / 2, z, .35, wd, yellow(F), y + .01); }
    }
    for (let i = 0; i < 9; i++) m.plate(-100 + i * 23 + (i % 3) * 4, 2 + (i % 4) * 2.6, 9 + (i % 3) * 3, 1.6, shade(F, i % 2 ? .9 : 1.12), y - .02, .05 * (i % 3 - 1));   // tyre and exhaust wear
    // Repainted sections of non-skid and long expansion joints retain
    // the deck markings above them. Tie-downs are flush with the surface.
    const wear = seeded(481);
    for (let i = 0; i < 27; i++) {
      const x = -112 + i * 7.5;
      m.plate(x, 0, .11, 32, shade(F, .76), D + .029);
      for (const z of [-13.7, -.7, 7.5]) {
        m.plate(x + 3.5, z, 6.96, 2.56, shade(F, .91 + wear() * .19), D + .024);
        m.plate(x + 2, z, .3, .3, shade(F, .45), D + .052);
      }
    }
    // the island: three tiers to starboard, two raked uptakes, an enclosed mast and a pole mast
    const z = 12.9, I = {z};
    m.house(-16, 48, 4.4, D, 6, N.house, {...I, f: 1, a: .6, s: .2, cut: .8, top: N.roof});
    gallery(m, 8, 31, z, 4.4, D, 6, .2);
    m.house(-12, 44, 4.1, D + 6, 5, N.house, {...I, f: 2, a: 1, s: .3, cut: .8, top: N.roof});
    m.house(22, 42, 4.3, D + 11, 3.6, N.house, {...I, f: 1.2, a: .6, s: .3, cut: 1, top: N.roof, glazing: panes(1.6, 1.1)});
    m.house(-11, 0, 4.2, D + 11, 3.2, N.house, {...I, f: .5, a: .8, s: .3, cut: .8, top: N.roof, glazing: panes(1.3, 1, true)});
    funnel(m, 14.5, z, D + 11, 8, 5.6, 7, N.stack, {rake: .16}); funnel(m, 4.5, z, D + 11, 7, 5.6, 6.4, N.stack, {rake: .16});
    m.house(28.5, 35, 2.2, D + 14.6, 9, N.house, {...I, f: 1.6, a: 1.4, s: 1, cut: .7}); arrays(m, 30.2, 33.4, 1.5, D + 16, 2.2);
    m.tube([31.8, D + 21, z - 4], [31.8, D + 21, z + 4], .14, N.house, 4); m.box(31.8, z, 1.6, 1.6, 1.1, N.panel, D + 23.6); m.post(31.8, z, .12, 5, N.house, D + 24.7, 4);
    latticeMast(m, -5.5, z, D + 14.2, 9, N.house, {spread: 1.3, yard: 6}); m.dome(-5.5, z, 1.5, N.dome, D + 23.4, 1.1);
    m.dome(40, z, 1.3, N.dome, D + 14.6); m.dome(19.5, z, 1, N.dome, D + 14.6); m.dome(-9.4, z - 2, .9, N.dome, D + 14.2); m.dome(44, z, 1.1, N.dome, D + 11);
    for (const s of [-1, 1]) { rafts(m, -4, z + s * 4.3, D + 6, 6); }
    // a fire tender and two tractors parked in the lee of the island
    m.box(-24, 13.5, 6.4, 2.8, 2, painted(0xb5372c, N.house), D); m.box(-21.8, 13.5, 1.8, 2.6, .8, N.dark, D + 2);
    for (const x of [-33, -37.5]) { m.box(x, 14.4, 3.2, 1.7, 1.1, yellow(N.house), D); m.box(x - .6, 14.4, 1, 1.3, .5, N.dark, D + 1.1); }
    // defensive mounts on the corners
    ciws(m, 100, 10.5, D, N.house); ciws(m, -113, -14, D, N.house, -1);
    for (const [x, zz] of [[104, -9], [-112, 14.6]]) { m.post(x, zz, .7, 1, N.house, D, 8); m.box(x, zz, 2.4, 2.8, 1.9, N.panel, D + 1); }
    // the well-dock gate across the stern, boat bays and openings in the sides, anchors
    m.box(-L / 2 - .06, 0, .3, 23, 8.6, N.dark, 1.4); for (const yy of [4.2, 7]) m.box(-L / 2 - .24, 0, .1, 23, .25, N.panel, yy);
    m.box(-L / 2 - .2, 0, .14, .3, 8.6, N.panel, 1.4); m.box(-L / 2 + .6, 0, 2, 26, .4, N.house, .9);
    for (const s of [-1, 1]) {
      // boat bays high in the side, and the two accommodation ports a brow is rigged to, their sills 6.5 m above the water
      for (const [x0, x1, y0, y1] of [[-90, -76, 8.6, 12.4], [-44, -32, 8.6, 12.4], [38, 50, 8.6, 12.4], [-67, -61, 6.5, 9.4], [27, 33, 6.5, 9.4], [60, 64, 9, 12]]) h.decal(N.dark, x0, x1, y0, y1, s);
      h.decal(N.low, -L / 2 + 4, L / 2 - 40, D - 2.1, D - 1.8, s);
      h.decal(N.dark, 96, 98.6, 9.4, 11.4, s); h.decal(N.rust, 96.9, 97.9, 3, 9.4, s);
    }
    weather(m, h, L, 75, {count: 26});
    return {L, B, deck: D};
  },
  // ---- Type 022 missile catamaran: twin wave-piercing hulls under one deck, a faceted bridge, a gun forward of it
  // and two box launchers aft. Blue-grey splinter camouflage.
  missileboat(m) {
    const L = 43, B = 12, blue = tone(0x5d7387, .9, .55), pale = tone(0x93a3ae, .9, .55), navy = tone(0x33485c, .9, .55), slate = tone(0x47586a, .95, .5), deck = tone(0x52677a, .4, .5);
    const paints = {side: blue, low: navy, deck, boot: tone(0x15171a, .85, .5), anti: tone(0x15171a, .85, .5)};
    for (const s of [-1, 1]) {                                                             // the two demi-hulls
      const zc = s * 4.3, half = 1.7, P = (x, yy, dz) => [x, yy, zc + dz];
      const xs = [-21.5, -8, 6, 13, 17.5, 20, 21.5], wd = [1, 1, 1, .8, .5, .26, .04].map(v => v * half), top = [2.7, 2.7, 2.7, 2.5, 2.1, 1.6, 1];
      for (let i = 0; i < xs.length - 1; i++) for (const side of [-1, 1]) {
        m.face(paints.boot, [P(xs[i], -1, side * wd[i] * .8), P(xs[i + 1], -1, side * wd[i + 1] * .8), P(xs[i + 1], .35, side * wd[i + 1] * .9), P(xs[i], .35, side * wd[i] * .9)], [xs[i], 0, zc]);
        m.face(i % 2 ? navy : blue, [P(xs[i], .35, side * wd[i] * .9), P(xs[i + 1], .35, side * wd[i + 1] * .9), P(xs[i + 1], top[i + 1], side * wd[i + 1]), P(xs[i], top[i], side * wd[i])], [xs[i], 0, zc]);
      }
      for (let i = 0; i < xs.length - 1; i++) m.face(deck, [P(xs[i], top[i], -wd[i]), P(xs[i], top[i], wd[i]), P(xs[i + 1], top[i + 1], wd[i + 1]), P(xs[i + 1], top[i + 1], -wd[i + 1])], [xs[i], 0, zc]);
      m.face(navy, [P(-21.5, -1, -half * .8), P(-21.5, -1, half * .8), P(-21.5, 2.7, half), P(-21.5, 2.7, -half)], [0, 1, zc]);
    }
    // the bridge deck between them, drawn in to a centre bow that stops short of the hull bows
    const plan = [[-21.5, -6], [9, -6], [14.5, -3.4], [18.6, 0], [14.5, 3.4], [9, 6], [-21.5, 6]], under = [[-21.5, -5.6], [9, -5.6], [13.5, -3], [16.4, 0], [13.5, 3], [9, 5.6], [-21.5, 5.6]];
    m.prism(under, plan, 1.5, 3.3, blue, deck);
    for (const s of [-1, 1]) {
      const path = [[-21, 5.8], [9, 5.8], [14.5, 3.2], [18.2, 0]];
      for (let i = 1; i < path.length; i++) {
        const [a, b] = path[i - 1], [c, d] = path[i], n = Math.ceil((c - a) / 1.95);
        const point = j => [a + (c - a) * j / n, 3.3, s * (b + (d - b) * j / n)];
        for (let j = 0; j < n; j++) rail(m, point(j), point(j + 1), pale, j === n - 1);
      }
      for (let i = 0; i < 12; i++) m.plate(-19 + 2.45 * i, s * 5.5, 1.4, .16, white(deck), 3.4);
      for (const x of [-19.4, -5.4, 8.6]) {
        m.box(x, s * 4.98, 1.34, .69, .19, navy, 3.3);
        for (const dx of [-.32, .32]) m.post(x + dx, s * 4.98, .17, .38, pale, 3.45, 8);
      }
      for (let i = 0; i < 9; i++) {
        const x = -20 + i * 3.27;
        m.box(x, s * 5.86, 1.6, .18, .32, navy, 2.64);
        m.box(x, s * 5.96, 1.68, .18, .1, pale, 2.96);
      }
    }
    for (const [x, z, l, w, c, yaw] of [[-2, -3.3, 7, 3, navy, .2], [8, 2.6, 7, 2.6, pale, -.4], [-15, 3.6, 6, 2.4, pale, .2], [-17, -3, 5, 3, navy, -.2], [13, -1.4, 4.4, 2, navy, .5]]) m.plate(x, z, l, w, painted(c.color, deck), 3.36, yaw);
    // the bridge, mast and gun
    m.house(-3.5, 9, 3.7, 3.3, 2.9, blue, {f: 2.8, a: .8, s: .9, cut: 1.1, top: tone(0x4b5f72, .8, .5), glazing: panes(2, 0.55)}); m.plate(1.5, -1.2, 4, 1.6, painted(navy.color, deck), 6.24, .4);
    m.house(-1.4, 2, 1.2, 6.2, 2.4, pale, {f: .7, a: .5, s: .5, cut: .3}); m.post(.3, 0, .09, 3.4, pale, 8.6, 4); m.dome(.3, 0, .55, N.dome, 8.6); m.tube([.3, 9.6, -1.8], [.3, 9.6, 1.8], .07, pale, 4);
    m.post(11.6, 0, .9, .6, slate, 3.3, 8); m.dome(11.6, 0, .85, slate, 3.9, .9); m.tube([12, 4.4, 0], [14.4, 4.8, 0], .16, N.dark, 5);
    // two launcher boxes aft, each four canisters behind a door that faces forward and up
    for (const s of [-1, 1]) {
      const z = s * 3;
      m.prism([[-18.5, z - 1.7], [-8.5, z - 1.7], [-8.5, z + 1.7], [-18.5, z + 1.7]], [[-18.2, z - 1.6], [-9.6, z - 1.6], [-9.6, z + 1.6], [-18.2, z + 1.6]], 3.3, 6.1, slate, tone(0x3c4b5b, .9, .5));
      m.box(-8.5, z, .14, 2.8, 2, N.dark, 3.6); m.plate(-14, z, 5, 1.2, painted(pale.color, slate), 6.14, s * .3);
    }
    m.box(-20.4, 0, 1.4, 5, .9, slate, 3.3); m.post(-21, 0, .06, 2, pale, 3.3, 4);
    return {L, B, deck: 3.3};
  },
  // ---- A fast attack craft of about 43 m: a fine grey hull, guns fore and aft, a small bridge and a lattice mast.
  fac(m) {
    const L = 43, B = 8, h = loft(m, {L, B, D: 2.6, bow: .46, bp: 1.5, stern: .1, tw: .86, rake: 3, flare: .5, sheerF: 1.5, boot: .35, below: 1, count: 5, bowCount: 9, sternCount: 3}, N), y = h.deckY, d = 2.6;
    h.edge(shade(N.deck, 1.3), -L / 2 + 2, L / 2 - 8, 0, .25);
    gun(m, 11.6, 0, y(11.6), N.house, {l: 3, w: 2.6, h: 1.7, barrel: 2.8});
    m.house(-6.5, 7.4, 3.2, d, 2.5, N.house, {f: .5, a: .3, s: .3, cut: .5, top: N.roof});
    gallery(m, -5, 5, 0, 3.2, d, 2.5, .3);
    m.house(.4, 6.2, 2.6, d + 2.5, 2.2, N.house, {f: .5, a: .3, s: .3, cut: .5, top: N.roof, glazing: panes(0.9, 0.7)});
    latticeMast(m, -.6, 0, d + 2.5, 7, N.house, {spread: .8, yard: 3.4}); m.dome(3.2, 0, .6, N.dome, d + 4.7);
    funnel(m, -4.4, 0, d + 2.5, 2.6, 1.8, 1.9, N.stack, {rake: .1});
    for (const s of [-1, 1]) { rafts(m, -6, s * 2.6, d + 2.5, 2); m.box(-11.4, s * 2.2, 4.6, 1.5, 1.1, N.dark, d + .2); m.box(-11.4, s * 2.2, 4.2, 1.2, .12, N.panel, d + 1.3); }
    gun(m, -17, 0, d, N.house, {l: 2.4, w: 2.2, h: 1.5, barrel: 2.2, dir: -1});
    m.post(L / 2 - .8, 0, .06, 1.6, N.house, y(L / 2 - .8), 4);
    weather(m, h, L, 37, {numbers: 3, count: 5});
    return {L, B, deck: d};
  },
  // ---- A minelayer: bridge and funnel forward, a crane amidships, and a long mine deck whose rails run out over the stern.
  minelayer(m) {
    const L = 115, B = 15, d = 5.4, h = loft(m, {L, B, D: d, bow: .3, bp: 1.6, stern: .12, tw: .84, rake: 5.5, aftRake: .6, flare: .45, sheerF: 2.6, boot: .6, antiRise: .21}, A), y = h.deckY;
    foredeck(m, h, L, .14);
    h.edge(shade(A.deck, 1.3), -L / 2 + 1, L / 2 - 9, 0, .35);
    seamanship(m, h, [48, 38, 4, -30, -54], 1081, {count: 16, x0: 36, x1: 50});
    gun(m, 40, 0, y(40), A.house, {l: 3.6, w: 3.2, h: 2, barrel: 3.4});
    m.house(7, 36, 6.4, d, 3, A.house, {f: .6, a: .4, s: .4, cut: .8, top: A.roof});
    gallery(m, 9, 32, 0, 6.4, d, 3, .4);
    m.house(16, 34, 5.6, d + 3, 2.8, A.house, {f: .5, a: .4, s: .4, cut: .8, top: A.roof});
    m.house(22, 33, 5, d + 5.8, 2.7, A.house, {f: .5, a: .3, s: .3, cut: .8, top: A.roof, glazing: panes(1.2, 0.9)});
    latticeMast(m, 24.5, 0, d + 8.5, 10, A.house, {spread: 1.3, yard: 5}); m.box(24.5, 0, .5, 3.6, 1.1, A.panel, d + 18.7); m.dome(30.5, 0, .9, A.dome, d + 8.5);
    funnel(m, 11.5, 0, d + 3, 5.4, 3.8, 6.4, A.stack, {rake: .12});
    for (const s of [-1, 1]) { boat(m, 11, s * 5.2, d + 3, 6, tone(0x3b4046, .8, .5)); rafts(m, 18.5, s * 5.2, d + 5.8, 3); }
    // the handling crane at the head of the mine deck, trained aft over the rails
    m.box(-4, 0, 5, 5, 1.2, A.house, d); deckCrane(m, -4, 0, d + 1.2, 6.5, 15, 180, A.house, {lift: .42, r: 1.1, cab: 3.2});
    // four rails from the crane to the stern, a mine on its trolley every 2.6 m on the inner pair, the after end clear for laying
    h.patch(shade(A.deck, .9), -L / 2 + .4, -9, {inset: .8});
    for (const z of [-5, -2.1, 2.1, 5]) for (const dz of [-.42, .42]) m.box((-9 - L / 2) / 2, z + dz, L / 2 - 9, .14, .16, A.rail, d + .05);
    for (const z of [-2.1, 2.1]) for (let i = 0; i < 13; i++) { const x = -12.5 - i * 2.6; m.box(x, z, 1.5, 1.3, .35, A.rail, d + .2); m.ball(x, d + 1.12, z, .6, A.mine, 1); }
    for (const z of [-5, 5]) for (let i = 0; i < 5; i++) { const x = -13 - i * 2.6; m.box(x, z, 1.5, 1.3, .35, A.rail, d + .2); m.ball(x, d + 1.12, z, .6, A.mine, 1); }
    for (const z of [-5, -2.1, 2.1, 5]) m.box(-L / 2 + .5, z, 1.4, 1.5, .5, A.house, d);      // the chutes at the transom
    m.box(-31, 6.6, 9, 1.2, 1.1, A.canvas, d); m.box(-24, -6.7, 6, 1, 1, A.house, d);
    weather(m, h, L, 81, {numbers: 3, count: 12});
    return {L, B, deck: d};
  },
  // ---- An ammunition ship: bridge and funnel aft, three holds forward of them worked by two pairs of kingposts.
  auxiliary(m) {
    const L = 125, B = 17, d = 6.4, h = loft(m, {L, B, D: d, bow: .22, bp: 1.9, bq: .8, stern: .13, tw: .7, sp: 2, sq: .7, rake: 4.5, aftRake: 1.5, flare: .4, sheerF: .6, raised: [{from: 44, to: L / 2, rise: 2.5}],
      bulwark: [{from: 44, to: L / 2, h: 1}], boot: .7, antiRise: .22}, A), y = h.deckY;
    h.edge(shade(A.deck, 1.3), -L / 2 + 2, 43.5, 0, .35);
    seamanship(m, h, [40, 14, -12, -30, -60], 1091, {count: 26, x0: -30, x1: 42});
    // forecastle: windlass, a store hatch, the foremast (no gun: she must not be taken for a combatant)
    m.box(55, 0, 2.4, 5, 1.2, A.dark, y(55)); for (const s of [-1, 1]) m.plate(58, s * 1.4, 5, .3, A.dark, y(58) + .05);
    m.box(49.5, 0, 3, 3.4, .9, A.hatch, y(49.5)); poleMast(m, 45.4, 0, y(45.4), 9, A.house, {yard: 3, scanner: 0});
    // the working deck: three hatches with their covers, kingposts between them with the booms lowered over the hatches
    for (const x of [31, 6.5, -18]) { m.box(x, 0, 15, 9.6, 1.2, A.house, d); m.box(x, 0, 15.4, 10, .35, A.hatch, d + 1.2); for (let i = 1; i < 4; i++) m.plate(x - 7.7 + i * 3.85, 0, .16, 9.8, shade(A.hatch, .7), d + 1.6); }
    for (const x of [18.8, -5.8]) { m.box(x, 0, 3.2, 12, 2.6, A.house, d); kingposts(m, x, d + 2.6, 13.5, 4.6, A.house, {boom: 12.5, lift: .32}); }
    for (const s of [-1, 1]) for (const x of [24, 0, -11]) m.box(x, s * 7, 1.6, 1.2, 1, A.dark, d);        // winches
    // the after house: three tiers, the bridge on top, the funnel at its after end
    m.house(-56, -31, 7.4, d, 3, A.house, {s: .2, cut: .6, top: A.roof});
    gallery(m, -54, -32.5, 0, 7.4, d, 3, .2);
    m.house(-53, -32, 6.6, d + 3, 2.8, A.house, {f: .3, s: .2, cut: .6, top: A.roof});
    m.house(-46, -33, 6.2, d + 5.8, 2.8, A.house, {f: .4, s: .2, cut: .6, top: A.roof, glazing: panes(1.2, 1)});
    for (const s of [-1, 1]) { m.box(-39.5, s * 7.4, 3, 2.4, .25, A.house, d + 8.4); boat(m, -50, s * 5.6, d + 3, 7, tone(0xc9652a, .8, .5)); rafts(m, -44, s * 5.9, d + 5.8, 3); }
    latticeMast(m, -40, 0, d + 8.6, 8, A.house, {spread: 1.1, yard: 5}); m.dome(-36, 0, .8, A.dome, d + 8.6);
    funnel(m, -50.5, 0, d + 5.8, 5.6, 4.4, 6.6, A.stack, {rake: .14});
    m.box(-59.5, 0, 2, 4.4, 1.1, A.dark, d); m.post(-L / 2 + .7, 0, .08, 2.6, A.house, d, 4);
    weather(m, h, L, 91, {numbers: 3, count: 14});
    return {L, B, deck: d};
  },
  // ---- Type 903 replenishment ship: bridge forward, three goalpost rigs with their hoses over the tank deck, the after
  // house and funnel, a hangar and flight deck aft.
  replenishment(m, o = {}) {
    const L = 178, B = 25, d = 7.4, h = loft(m, {L, B, D: d, bow: .2, bp: 2, bq: .72, stern: .13, tw: .74, sp: 2, sq: .7, rake: 5, aftRake: 2, flare: .42, sheerF: .5, raised: [{from: 58, to: L / 2, rise: 2.6}],
      bulwark: [{from: 58, to: L / 2, h: 1}], boot: .8, antiRise: .26}, A), y = h.deckY;
    h.edge(shade(A.deck, 1.3), -L / 2 + 24, 57.5, 0, .4);
    seamanship(m, h, [54, 40, 19, -3, -30, -70, -86], 1093, {count: 30, x0: -36, x1: 46});
    m.box(80, 0, 2.6, 6, 1.3, A.dark, y(80)); for (const s of [-1, 1]) m.plate(83.5, s * 1.6, 5, .3, A.dark, y(83) + .05);
    // the forward house and bridge
    m.house(47, 68, 10.4, d + 2.6 * 0, 5.6, A.house, {f: .5, s: .3, cut: .8, top: A.roof});
    gallery(m, 48, 66, 0, 10.4, d, 5.6, .3);
    m.house(49, 66, 9.6, d + 5.6, 3, A.house, {f: .5, a: .3, s: .3, cut: .8, top: A.roof});
    m.house(52, 65, 9, d + 8.6, 3, A.house, {f: .6, a: .3, s: .3, cut: 1, top: A.roof, glazing: panes(1.3, 1)});
    for (const s of [-1, 1]) m.box(60, s * 11, 3.4, 3, .3, A.house, d + 11.3);
    latticeMast(m, 56, 0, d + 11.6, 10, A.house, {spread: 1.3, yard: 6}); m.dome(62, 0, 1, A.dome, d + 11.6);
    // the tank deck: fore-and-aft mains with cross-connections, tank lids, and the three rigs
    m.box(11, 0, 66, 1.6, 1.1, A.hatch, d); for (const z of [-3.2, 3.2]) m.box(11, z, 66, .5, .6, A.hatch, d + .2);
    for (let i = 0; i < 8; i++) { m.box(-18 + i * 8.4, 0, .5, 19, .5, A.hatch, d + .3); for (const s of [-1, 1]) m.disc(-14 + i * 8.4, s * 7.4, .9, A.dark, d + .06, 10); }
    for (const [i, x] of [30, 8, -14].entries()) {
      for (const s of [-1, 1]) {
        m.post(x, s * 9.6, .75, 15, A.house, d, 8, .6); m.box(x, s * 9.6, 3.4, 3.4, 2.2, A.house, d);
        // the hose trough and the hoses hung in bights from the outriggers
        m.tube([x, d + 13.5, s * 9.6], [x, d + 12, s * 12.2], .26, A.house, 4);
        for (const dx of [-1.1, 1.1]) { m.tube([x + dx, d + 12.6, s * 10.5], [x + dx, d + 4.6, s * 11.1], .24, A.hose, 5); m.tube([x + dx, d + 4.6, s * 11.1], [x + dx, d + 10.4, s * 12], .24, A.hose, 5); }
      }
      m.box(x, 0, 1.6, 20.6, 1.5, A.house, d + 13.5); m.box(x, 0, 2.6, 4, 2.4, A.house, d + 15); m.post(x, 0, .16, 4, A.house, d + 17.4, 4);
      if (i === 2) for (const s of [-1, 1]) m.box(x - 6, s * 8, 6, 4.6, 2.5, A.canvas, d);              // stores on the after station
    }
    // the after house, funnel, hangar and flight deck
    m.house(-66, -38, 10.6, d, 5.6, A.house, {s: .3, cut: .8, top: A.roof});
    gallery(m, -64, -40, 0, 10.6, d, 5.6, .3);
    m.house(-52, -39, 9, d + 5.6, 3, A.house, {f: .5, a: .3, s: .3, cut: .8, top: A.roof, glazing: panes(1.2, 1)});
    funnel(m, -47, 0, d + 8.6, 8.5, 6, 8.5, A.stack, {rake: .12});
    for (const s of [-1, 1]) { boat(m, -44, s * 9.2, d + 5.6, 8, tone(0xc9652a, .8, .5)); rafts(m, -56, s * 9.4, d + 5.6, 4); m.box(-62, s * 6.5, 3, 3, 1.6, A.house, d + 5.6); }
    m.house(-66, -53, 7, d + 5.6, 1.6, A.house, {s: .3, top: A.roof}); m.box(-66.05, 0, .2, 7, 5.6, A.dark, d + .3);
    h.patch(A.flight, -L / 2 + .4, -66, {inset: .4}); h.edge(white(A.flight), -L / 2 + .9, -66.6, .8, .3);
    landingSpot(m, -77.5, 0, 6.6, d + .09, white(A.flight)); m.plate(-L / 2 + 1.2, 0, .3, h.half(-L / 2 + 1.2) * 2 - 1.8, white(A.flight), d + .08);
    if (o.helicopter) helicopter(m, -77.5, 0, d + .06);
    weather(m, h, L, 93, {numbers: 3, count: 20});
    return {L, B, deck: d};
  },
  // ---- A submarine tender: bridge forward, two heavy cranes over a long working deck amidships, a rescue vehicle in its
  // cradle, the after house and funnel.
  tender(m) {
    const L = 150, B = 20, d = 7, h = loft(m, {L, B, D: d, bow: .22, bp: 1.9, bq: .78, stern: .13, tw: .74, sp: 2, sq: .7, rake: 5, aftRake: 1.8, flare: .42, sheerF: .5, raised: [{from: 30, to: L / 2, rise: 2.5}],
      bulwark: [{from: 62, to: L / 2, h: 1}], boot: .8, antiRise: .26}, A), y = h.deckY, f = d + 2.5;
    h.edge(shade(A.deck, 1.3), -L / 2 + 2, 29.5, 0, .4);
    seamanship(m, h, [26, 6, -28, -40, -70], 1026, {count: 30, x0: -40, x1: 28});
    m.box(66, 0, 2.4, 5.4, 1.2, A.dark, y(66)); for (const s of [-1, 1]) m.plate(69, s * 1.5, 5, .3, A.dark, y(69) + .05);
    m.house(35, 61, 8.4, f, 3, A.house, {f: .6, s: .3, cut: .8, top: A.roof});
    m.house(37, 58, 7.8, f + 3, 3, A.house, {f: .5, a: .3, s: .3, cut: .8, top: A.roof});
    m.house(44, 57, 7.4, f + 6, 3, A.house, {f: .6, a: .3, s: .3, cut: 1, top: A.roof, glazing: panes(1.3, 1)});
    for (const s of [-1, 1]) { m.box(52, s * 8.6, 3.2, 2.6, .3, A.house, f + 8.7); boat(m, 40, s * 6.6, f + 3, 8, tone(0xc9652a, .8, .5)); }
    latticeMast(m, 47, 0, f + 9, 10, A.house, {spread: 1.3, yard: 6}); m.dome(54, 0, 1, A.dome, f + 9); m.dome(39.5, 0, 1.5, A.dome, f + 6, 1.1);
    // the working deck: two heavy cranes on tall pedestals, hatches, the rescue submersible, spare gear
    h.patch(shade(A.deck, .92), -40, 29, {inset: 1.2});
    deckCrane(m, 14, 0, d, 15, 27, 196, tone(0xa3abb1, .95, .6), {lift: .34, r: 1.9, cab: 5.2}); deckCrane(m, -18, 0, d, 15, 27, 16, tone(0xa3abb1, .95, .6), {lift: .3, r: 1.9, cab: 5.2});
    m.box(24, 0, 8, 9, 1.1, A.house, d); m.box(24, 0, 8.4, 9.4, .3, A.hatch, d + 1.1);
    m.box(-2, 3.6, 11, 4.4, .7, A.dark, d); m.tube([-7, d + 2.2, 3.6], [2.6, d + 2.2, 3.6], 1.5, tone(0xdcdcd4, .85, .5), 10); m.box(-1.6, 3.6, 2.6, 1.6, 1.2, tone(0xc9652a, .85, .5), d + 3.4);
    for (const [x, z] of [[-4, -5.6], [-34, 5.2], [-34, -5.2]]) m.box(x, z, 9, 3.2, 2.4, A.canvas, d);
    for (const z of [-7.4, 7.4]) for (let i = 0; i < 4; i++) m.tube([-30 + i * 11, d + .5, z], [-22 + i * 11, d + .5, z], .45, A.dark, 6);     // fenders stowed along the rail
    m.house(-64, -41, 8.4, d, 3.2, A.house, {s: .3, cut: .8, top: A.roof});
    m.house(-62, -43, 7.6, d + 3.2, 3, A.house, {s: .3, cut: .8, top: A.roof});
    funnel(m, -52, 0, d + 6.2, 7.6, 5.4, 8, A.stack, {rake: .12});
    for (const s of [-1, 1]) { boat(m, -48, s * 6.4, d + 3.2, 7, tone(0x3b4046, .8, .5)); rafts(m, -59, s * 6.6, d + 3.2, 4); }
    poleMast(m, -44.5, 0, d + 6.2, 9, A.house, {yard: 4.6});
    m.box(-69, 0, 2.2, 5, 1.2, A.dark, d); m.post(-L / 2 + .7, 0, .08, 2.6, A.house, d, 4);
    weather(m, h, L, 26, {numbers: 3, count: 18});
    return {L, B, deck: d};
  },
  // ---- Submarines. The classes differ in length, in where the sail stands, and in the missile deck abaft it.
  ssbn: (m, o = {}) => boatModel(m, o, {L: 135, B: 12.5, fb: 3.6, sail: {x: 27, l: 13.5, w: 3.3, h: 6.4}, hump: {from: 18.5, to: -23, hw: 4.2, h: 2}, walk: 1.2, rudder: 4.6}),
  ssn: (m, o = {}) => boatModel(m, o, {L: 110, B: 11, fb: 3.2, sail: {x: 22, l: 11, w: 3, h: 5.8}, walk: 1.1, rudder: 4.2}),
  submarine: (m, o = {}) => boatModel(m, o, {L: 75, B: 8, fb: 2.1, nose: .12, sail: {x: 9, l: 9.6, w: 2.3, h: 5.2}, casing: .75, walk: 1.5, rudder: 3.2, dome: true}),
};

function boatModel(m, o, c) {
  const {L, B, sail} = c, dry = !!o.dock, hull = pressureHull(m, {L, B, fb: c.fb, nose: c.nose ?? .1, tail: c.tail ?? .36, dock: dry}, S), top = hull.top, R = B / 2;
  const fore = L / 2 - (c.nose ?? .1) * L * .45, aft = -L / 2 + (c.tail ?? .36) * L * .5;
  // the casing: a low free-flooding deck along the back (deeper on a diesel boat), with the walkway on it
  const ch = c.casing ?? .14;
  fairing(m, hull, aft, fore, x => c.walk * (c.casing ? 1 + .7 * Math.min(1, (fore - x) / 6, (x - aft) / 10) : 1), x => ch * Math.min(1, (fore - x) / 4, (x - aft) / 4), S.hull, S.deck, 14);
  // the missile deck: a turtleback from the sail aft over the tubes, running down to the hull, with two rows of hatches
  if (c.hump) {
    const {from, to, hw, h} = c.hump;
    fairing(m, hull, to, from, x => hw * Math.min(1, .55 + (x - to) / 14), x => h * Math.min(1, (x - to) / 9), S.hull, S.tile, 12);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const x = from - 4.2 - i * 4.5, y = top(x) + h + .05;
      m.ring(x, s * 1.75, 1.0, 1.3, S.rim, y, 14); m.disc(x, s * 1.75, 1.0, S.hatch, y, 14);
    }
  }
  // the sail: a faired fin with its planes, a cockpit and masts
  const y0 = top(sail.x) - .3, st = y0 + sail.h + .3, fin = (l, w) => [[-l / 2, 0], [-l * .3, -w * .42], [l * .12, -w / 2], [l * .38, -w * .36], [l / 2, 0], [l * .38, w * .36], [l * .12, w / 2], [-l * .3, w * .42]].map(([dx, dz]) => [sail.x + dx, dz]);
  m.prism(fin(sail.l, sail.w), fin(sail.l * .94, sail.w * .9), y0, st, S.sail, S.deck);
  for (const s of [-1, 1]) m.box(sail.x + sail.l * .12, s * (sail.w * .45 + B * .16), sail.l * .24, B * .32, .28, S.sail, y0 + sail.h * .58);
  m.plate(sail.x + sail.l * .22, 0, sail.l * .16, sail.w * .5, S.hull, st + .02);
  for (const [dx, hh, r] of [[.06, 3.2, .16], [-.12, 2.2, .2], [-.26, 1.5, .12]]) m.post(sail.x + sail.l * dx, 0, r, hh, S.mast, st, 5);
  // hatches, the tile patchwork, draught marks and (on a diesel boat) the bow sonar dome
  const rnd = seeded(L * 7);
  for (const x of [fore - 6, sail.x - sail.l * .9, aft + 9]) { m.ring(x, 0, .5, .72, S.rim, top(x) + ch + .06, 10); m.disc(x, 0, .5, S.hatch, top(x) + ch + .06, 10); }
  for (let i = 0; i < 16; i++) {
    const x = aft + rnd() * (fore - aft - 4), z = (rnd() - .5) * R * 1.3, l = 1.2 + rnd() * 3.2;
    if (Math.abs(z) < c.walk + .4 || (c.hump && x < c.hump.from && x > c.hump.to && Math.abs(z) < c.hump.hw * 1.2) || Math.abs(x - sail.x) < sail.l * .7) continue;
    const y = (xx, zz) => hull.surface(xx, zz) + .05;
    m.face(S.tile, [[x, y(x, z), z], [x + l, y(x + l, z), z], [x + l, y(x + l, z + 1.1), z + 1.1], [x, y(x, z + 1.1), z + 1.1]], [x, -9, 0]);
  }
  if (c.dome) m.dome(L / 2 - 6.5, 0, 1.25, S.sail, top(L / 2 - 6.5) + ch - .1, .6);
  // the upper rudder standing out of the water at the tail; in dock the whole cruciform and the screw
  const xr = -L / 2 + L * .045, rud = (yb, yt) => m.prism([[xr - 2.4, 0], [xr - .4, -.35], [xr + 2.4, 0], [xr - .4, .35]], [[xr - 2, 0], [xr - .5, -.22], [xr + 1.2, 0], [xr - .5, .22]], yb, yt, S.sail);
  if (!dry) rud(-.8, c.rudder);
  else {
    rud(hull.axis, hull.axis + R * .92); m.prism([[xr - 2, 0], [xr - .5, -.22], [xr + 1.2, 0], [xr - .5, .22]], [[xr - 2.4, 0], [xr - .4, -.35], [xr + 2.4, 0], [xr - .4, .35]], hull.axis - R * .92, hull.axis, S.sail);
    for (const s of [-1, 1]) m.box(xr, s * R * .5, 4, R * .9, .35, S.sail, hull.axis - .17);
    m.tube([-L / 2 + .3, hull.axis, 0], [-L / 2 - 1.2, hull.axis, 0], .7, S.bronze, 8, .2);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; m.tube([-L / 2 - .5, hull.axis, 0], [-L / 2 - .2, hull.axis + Math.sin(a) * R * .42, Math.cos(a) * R * .42], .5, S.bronze, 3, .9); }
  }
  return {L, B, deck: top(0)};
}
