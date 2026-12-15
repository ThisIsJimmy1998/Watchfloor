// Merchant and working ships for the target scenes, in metres: the ferry, hospital ship, bulk carrier and tanker
// an analyst must tell from warships and auxiliaries, and the working craft of a reef: cable ship, heavy-lift
// ship, cutter-suction dredger, crane barge, deck barge, survey ship and tug. Merchant paint is not navy paint:
// black or white sides over red boot-topping, red-oxide or green decks, white houses, and rust where steel works.
import {tone} from './target-core.js';
import {loft, shade, painted, seeded, funnel, latticeMast, poleMast, deckCrane, boat, helicopter, landingSpot, kingposts, wall, rafts, windows, container} from './target-shipyard.js';

const W = {
  white: tone(0xe5e7e3, .9, .58), cream: tone(0xd9d6c6, .9, .58), roof: tone(0xb9bcb6, .75, .55), glass: tone(0x18222b, .9, .5), black: tone(0x1c1e21, .86, .55), redBoot: tone(0x7b2b24, .85, .5),
  anti: tone(0x6a2620, .8, .45), oxide: tone(0x71392e, .38, .5), green: tone(0x44705a, .38, .5), grey: tone(0x767c80, .6, .5), hatch: tone(0xa59e93, .85, .5), yellow: tone(0xd0a22a, .92, .5),
  orange: tone(0xd2641f, .8, .5), rust: tone(0x7d4a34, .86, .55), stain: tone(0x8f867c, .86, .55), dark: tone(0x2a2d31, .9, .5), pipe: tone(0xa9b0b6, .9, .5), red: tone(0xb5372c, .6, .5),
  blue: tone(0x2b5a8a, .88, .55), navy: tone(0x23405c, .9, .95), steel: tone(0x61676d, .38, .5), wood: tone(0x7b6142, .5, .5), cap: tone(0x1c1d1f, .9, .95),
};
const white = on => painted(0xe6e8e4, on), yellowOn = on => painted(0xcfa630, on);

// Windlasses, chain and a foremast on a forecastle whose after edge is at x0.
function forecastle(m, h, L, x0, paints = W) {
  const x = (x0 + L / 2) / 2, y = h.deckY(x);
  m.box(x, 0, 2.6, Math.min(8, h.half(x) * 1.2), 1.3, paints.dark, y);
  for (const s of [-1, 1]) { m.post(x + 2.4, s * 2.2, .6, 1, paints.dark, y, 8); m.plate(x + 4.6, s * 1.9, Math.min(7, L / 2 - x - 3), .32, paints.rust, y + .05, s * .08); }
  for (const s of [-1, 1]) for (const dx of [-3.5, 5]) m.box(x + dx, s * (h.half(x + dx) - 1.2), 1.4, .5, .6, paints.dark, y);
}
// An accommodation block: tiers of white decks with window bands, bridge wings to the full beam, a mast above.
function accommodation(m, x0, x1, hw, y0, tiers, beam, {paint = W.white, roof = W.roof, tier = 2.8, wings = true, mast = 8, z = 0} = {}) {
  let y = y0;
  for (let i = 0; i < tiers; i++) {
    const inset = i ? .5 + i * .25 : 0, front = i === tiers - 1 ? 1 : 0;
    m.house(x0 + inset * .6, x1 - inset - front, hw - inset, y, tier, paint, {top: roof, z});
    windows(m, x0 + inset * .6, x1 - inset - front, hw - inset, y + tier * .45, W.glass, {h: tier * .26, aft: true, z});
    y += tier;
  }
  const xb = x1 - (tiers - 1) * .75 - 1;
  if (wings) for (const s of [-1, 1]) { m.box(xb - 2.2, z + s * (hw + (beam - hw) / 2 - .6), 3.4, beam - hw + .6, .3, paint, y - tier); m.box(xb - 2.2, z + s * (beam - .15), 3.4, .25, 1.1, paint, y - tier + .3); }
  if (mast) { poleMast(m, xb - 4, z, y, mast, paint, {yard: 5, scanner: 3}); m.dome(xb - 7, z + 2, .8, tone(0xe2e4e0, .7, .55), y); }
  return y;
}

export const merchant = {
  // ---- A ro-ro passenger ferry: white, the house the full length and height of the hull, bridge forward, funnel aft, a stern ramp.
  roro(m) {
    const L = 185, B = 27, d = 9, paints = {side: W.white, low: W.white, boot: tone(0x23466b, .85, .5), anti: W.anti, deck: W.green, inner: W.white};
    const h = loft(m, {L, B, D: d, bow: .2, bp: 1.9, bq: .8, stern: .06, tw: .92, rake: 9, flare: .5, sheerF: 1.2, boot: 1.1, bulwark: [{from: 66, to: L / 2, h: 1.2}, {from: -L / 2, to: -84, h: 1.2}], count: 10}, paints);
    forecastle(m, h, L, 68);
    // the house: two vehicle and cabin tiers nearly the full beam, the bridge across the forward end, deckhouses and the funnel on top
    m.house(-84, 66, 13.1, d, 6.2, W.white, {f: 1.4, top: W.green}); m.house(-74, 62, 12.5, d + 6.2, 5.4, W.white, {f: 1.2, top: W.green});
    for (const [y, l] of [[d + 2.2, .9], [d + 4.3, .9], [d + 7.6, 1], [d + 9.8, 1]]) for (const s of [-1, 1]) m.box(y > d + 6 ? -6 : -8, s * (y > d + 6 ? 12.56 : 13.16), y > d + 6 ? 128 : 144, .12, l, W.glass, y);
    m.house(40, 60.5, 13.6, d + 11.6, 3.2, W.white, {f: 1, top: W.roof}); windows(m, 41, 59.5, 13.6, d + 13, W.glass, {h: 1.2});
    m.house(-52, 36, 8.6, d + 11.6, 3, W.white, {top: W.roof}); for (const s of [-1, 1]) m.box(-8, s * 8.66, 84, .12, 1, W.glass, d + 12.7);
    for (let i = 0; i < 9; i++) m.box(-44 + i * 9.4, i % 2 ? 3 : -3, 2.2, 2.2, 1.1, W.roof, d + 14.6);
    funnel(m, -62, 0, d + 11.6, 11, 8, 10.5, tone(0x23466b, .9, .95), {rake: .16, band: W.white});
    poleMast(m, 50, 0, d + 14.8, 9, W.white, {yard: 7, scanner: 4}); m.dome(44, 4, 1.2, W.white, d + 14.8, 1.1); m.dome(44, -4, 1.2, W.white, d + 14.8, 1.1); poleMast(m, -44, 0, d + 14.6, 6, W.white, {yard: 0, scanner: 0});
    // boats in davits along the upper deck edge, three a side; rafts between them
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { boat(m, -34 + i * 24, s * 11.4, d + 11.6, 9.5, W.orange, {cover: shade(W.orange, .85)}); rafts(m, -24 + i * 24, s * 11.6, d + 11.6, 5); }
    // the stern ramp, stowed upright in its frame, and the open mooring deck round it
    const hinge = [-L / 2 + 1.2, 3.4], top = [-L / 2 - 2, 18.4];
    for (const [z, w] of [[4.5, 10], [-7.5, 6]]) { m.face(W.cream, [[hinge[0], hinge[1], z - w / 2], [hinge[0], hinge[1], z + w / 2], [top[0], top[1], z + w / 2], [top[0], top[1], z - w / 2]], [0, 10, z]);
      m.face(shade(W.cream, .8), [[hinge[0] + .3, hinge[1], z - w / 2], [hinge[0] + .3, hinge[1], z + w / 2], [top[0] + .3, top[1], z + w / 2], [top[0] + .3, top[1], z - w / 2]], [-L, 10, z]);
      for (let i = 1; i < 5; i++) { const f = i / 5; m.box(hinge[0] + (top[0] - hinge[0]) * f - .2, z, .2, w, .25, W.grey, hinge[1] + (top[1] - hinge[1]) * f); } }
    for (const z of [-11.5, -1.5, 10.5]) m.box(-L / 2 + 1.2, z, 1.6, 1.4, 12.5, W.white, d);
    m.box(-L / 2 + 1.2, 0, 1.6, 23.4, 1.2, W.white, d + 12.5);
    // openings along the vehicle deck aft, the blue sheer stripe, and the two passenger doors a brow is rigged to (sills 6.5 m above the water)
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) if (i !== 2) h.decal(W.glass, -80 + i * 8.5, -75 + i * 8.5, 5.6, 7.6, s); h.decal(paints.boot, -L / 2 + 2, L / 2 - 14, 3.2, 3.9, s);
      for (const x of [30, -64]) h.decal(W.glass, x - 1.6, x + 1.6, 6.5, 8.9, s, .08); }
    h.streaks(W.rust, seeded(11), 14, {len: [.15, .4], width: [.2, .5]}); h.streaks(W.stain, seeded(12), 18, {len: [.3, .7], width: [.4, 1]});
    return {L, B, deck: d + 11.6};
  },
  // ---- A hospital ship: white, with red crosses on her sides, her upper deck, her foredeck and her helicopter deck.
  hospital(m, o = {}) {
    const L = 178, B = 25, d = 9, paints = {side: W.white, low: W.white, boot: tone(0x2f6e4a, .85, .5), anti: W.anti, deck: tone(0xbfc3be, .38, .5), inner: W.white};
    const h = loft(m, {L, B, D: d, bow: .22, bp: 1.8, bq: .85, stern: .1, tw: .8, rake: 8, aftRake: 1.5, flare: .48, sheerF: 1.6, boot: 1, bulwark: [{from: 56, to: L / 2, h: 1.1}], count: 10}, paints), y = h.deckY;
    const cross = (x, z, yy, r, on) => { m.plate(x, z, r * 2, r * .62, painted(W.red.color, on), yy); m.plate(x, z, r * .62, r * 2, painted(W.red.color, on), yy); };
    forecastle(m, h, L, 62); cross(64, 0, y(64) + .08, 5.2, paints.deck);
    m.box(52, 0, 7, 6, 1.1, W.white, d); m.box(52, 0, 7.4, 6.4, .25, tone(0x8f9692, .8, .5), d + 1.1);           // the stores hatch on the foredeck
    // the hospital block: three decks of wards nearly the full beam, the bridge forward, a deck of boats above
    m.house(-56, 46, 11.6, d, 5.8, W.white, {f: 1, top: paints.deck}); m.house(-50, 42, 10.8, d + 5.8, 3, W.white, {f: .8, top: paints.deck});
    for (const [yy, hh, l, x] of [[d + 1.6, 1, 96, -5], [d + 3.9, 1, 96, -5], [d + 6.8, 1.1, 86, -4]]) for (const s of [-1, 1]) m.box(x, s * (yy > d + 5.8 ? 10.86 : 11.66), l, .12, hh, W.glass, yy);
    m.house(24, 40, 12.4, d + 8.8, 3, W.white, {f: .8, top: W.roof}); windows(m, 25, 39.2, 12.4, d + 10.1, W.glass, {h: 1.1});
    m.house(-44, 20, 7.4, d + 8.8, 2.8, W.white, {top: paints.deck}); cross(4, 0, d + 11.68, 6.4, paints.deck);
    funnel(m, -24, 0, d + 11.6, 9, 6.4, 9, W.cream, {rake: .12}); for (const s of [-1, 1]) for (const [l, w] of [[3.2, 1], [1, 3.2]]) m.box(-24.6, s * 2.72, l, .1, w, painted(W.red.color, W.cream), d + 16 - w / 2);
    poleMast(m, 31, 0, d + 11.8, 10, W.white, {yard: 7, scanner: 4}); m.dome(27, 4, 1.2, W.white, d + 11.8, 1.1); m.dome(27, -4, 1.2, W.white, d + 11.8, 1.1); poleMast(m, -40, 0, d + 11.6, 7, W.white, {yard: 4, scanner: 0});
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { boat(m, -38 + i * 14, s * 9.4, d + 8.8, 9, W.orange, {cover: shade(W.orange, .85)}); if (i < 3) rafts(m, -33.5 + i * 14, s * 10, d + 8.8, 3); }
    // the hangar closing the after end of the block, and the helicopter deck with its cross
    m.box(-56.05, 0, .2, 8, 4.6, W.glass, d + .3);
    h.patch(tone(0x5a6066, .36, .5), -L / 2 + .5, -56, {inset: .5}); h.edge(white(tone(0x5a6066, .36, .5)), -L / 2 + 1, -56.6, .9, .3);
    landingSpot(m, -72, 0, 7, d + .1, white(tone(0x5a6066, .36, .5)), {cross: false}); cross(-72, 0, d + .1, 4.6, tone(0x5a6066, .36, .5));
    if (o.helicopter) helicopter(m, -72, 0, d + .06);
    for (const s of [-1, 1]) for (const x of [30, -64]) h.decal(W.glass, x - 1.6, x + 1.6, 6.5, 8.9, s, .08);                  // the side doors a brow is rigged to
    // three crosses on each side, and the weathering a white hull shows
    for (const s of [-1, 1]) for (const x of [-52, 2, 50]) { h.decal(W.red, x - 3.4, x + 3.4, 4.4, 6.5, s, .08); h.decal(W.red, x - 1.05, x + 1.05, 2.05, 8.85, s, .08); }
    h.streaks(W.rust, seeded(21), 12, {len: [.15, .4], width: [.2, .5]}); h.streaks(W.stain, seeded(22), 18, {len: [.3, .7], width: [.4, 1]});
    return {L, B, deck: d + 11.6};
  },
  // ---- A geared bulk carrier: five or six holds under side-rolling hatch covers, a crane between each pair, the house and funnel right aft.
  bulk(m, {L = 210} = {}) {
    const B = 32, d = 9, paints = {side: W.black, low: W.black, boot: W.redBoot, anti: W.anti, deck: W.oxide, inner: W.oxide};
    const h = loft(m, {L, B, D: d, bow: .13, bp: 2, bq: .58, stern: .1, tw: .62, sp: 2, sq: .55, rake: 3.5, aftRake: 2.5, flare: .3, sheerF: .4, boot: 2.2, tuck: .2,
      raised: [{from: L / 2 - 17, to: L / 2, rise: 2.8}], bulwark: [{from: L / 2 - 17, to: L / 2, h: 1.2}, {from: -L / 2, to: -L / 2 + 8, h: 1.1}], count: 10}, paints);
    const n = Math.round((L - 60) / 27), aft = -L / 2, rnd = seeded(L);
    forecastle(m, h, L, L / 2 - 17); poleMast(m, L / 2 - 15, 0, h.deckY(L / 2 - 15), 11, W.cream, {yard: 4, scanner: 0});
    h.edge(shade(W.oxide, .8), aft + 28, L / 2 - 18, .2, 1.1);                                  // the walkway and fire main along each side
    for (let i = 0; i < n; i++) {
      const x = aft + 44 + i * 27;
      m.box(x, 0, 19.6, 18.4, 1.5, shade(W.oxide, .9), d); m.box(x, 0, 20.2, 19, .5, W.hatch, d + 1.5);
      m.plate(x, 0, 20, .2, shade(W.hatch, .7), d + 2.05); for (const dx of [-5, 0, 5]) m.plate(x + dx, 0, .16, 18.6, shade(W.hatch, .82), d + 2.05);
      m.plate(x + (rnd() - .5) * 15, (rnd() - .5) * 14, 1.5 + rnd() * 3.5, 1 + rnd() * 2, painted(rnd() < .5 ? W.rust.color : 0x8f887e, W.hatch), d + 2.04);
      for (const s of [-1, 1]) m.box(x, s * 12.6, 1.2, 1.2, .9, W.dark, d);                       // hold access and vents
      if (i < n - 1) { m.box(x + 13.5, 0, 4.6, 6, 2.2, W.cream, d); deckCrane(m, x + 13.5, 0, d + 2.2, 11, 21, i % 2 ? 180 : 0, W.yellow, {lift: .1, r: 1.5, cab: 4.2, hook: false}); }
    }
    for (let i = 0; i < 10; i++) m.plate(aft + 34 + rnd() * (L - 60), (rnd() < .5 ? -1 : 1) * (10.6 + rnd() * 4), 3 + rnd() * 7, .8 + rnd() * 1.6, shade(W.oxide, .72 + rnd() * .5), d + .04);   // patched and rusted deck plating
    // the house right aft: five decks, bridge wings, the funnel abaft it, a free-fall boat over the stern
    const top = accommodation(m, aft + 13, aft + 28, 11.5, d, 5, B / 2);
    m.house(aft + 4.5, aft + 13, 6.4, d, 8.4, W.white, {top: W.roof});
    funnel(m, aft + 9, 0, d + 8.4, 6.4, 5.2, 9, W.navy, {rake: .1, band: W.cream});
    for (const s of [-1, 1]) { boat(m, aft + 20, s * 13.4, d + 5.6, 7, W.orange); m.box(aft + 8, s * 11, 3, 2, 2.2, W.cream, d); }
    m.tube([aft + 6, d + 5.4, 9.6], [aft - .6, d + 2.4, 9.6], 1.2, W.orange, 6); m.box(aft + 3, 9.6, 6, 2.8, .3, W.dark, d + 2.6, 0);
    m.box(aft + 3.4, -4, 2.4, 6, 1.2, W.dark, d);
    for (const s of [-1, 1]) { h.decal(white(W.black), L / 2 - 26, L / 2 - 14, d - 2.6, d - 1.2, s); h.decal(white(W.black), aft + 6, aft + 18, d - 2.4, d - 1.2, s); }
    h.streaks(W.rust, rnd, 30, {len: [.2, .6], width: [.3, .9]}); h.streaks(tone(0x3a3431, .86, .55), rnd, 20, {len: [.4, .8], width: [.6, 1.6]});
    return {L, B, deck: top};
  },
  // ---- A product tanker: a red deck carrying the cargo mains down the centreline, a manifold amidships with its hose derrick, house and funnel aft.
  // No deck cranes: those are what tells the bulk carriers from her.
  tanker(m) {
    const L = 180, B = 30, d = 8.2, paints = {side: tone(0x1e2a36, .86, .55), low: tone(0x1e2a36, .86, .55), boot: W.redBoot, anti: W.anti, deck: tone(0x783a30, .38, .5), inner: tone(0x783a30, .38, .5)};
    const h = loft(m, {L, B, D: d, bow: .13, bp: 2, bq: .58, stern: .1, tw: .62, sp: 2, sq: .55, rake: 3.5, aftRake: 2.4, flare: .3, sheerF: .4, boot: 2, tuck: .2,
      raised: [{from: L / 2 - 16, to: L / 2, rise: 2.6}], bulwark: [{from: L / 2 - 16, to: L / 2, h: 1.2}, {from: -L / 2, to: -L / 2 + 8, h: 1.1}], count: 10}, paints);
    const aft = -L / 2, rnd = seeded(180), x0 = aft + 36, x1 = L / 2 - 19;
    forecastle(m, h, L, L / 2 - 16); poleMast(m, L / 2 - 14, 0, h.deckY(L / 2 - 14), 10, W.cream, {yard: 4, scanner: 0});
    // the pipe rack: five mains on bents with the catwalk above them
    for (const [z, r] of [[-2.4, .42], [-1.2, .42], [0, .5], [1.2, .42], [2.4, .42]]) m.tube([x0, d + 1.3, z], [x1, d + 1.3, z], r, z ? W.pipe : shade(W.pipe, .8), 6);
    for (let x = x0 + 2; x < x1; x += 9) { m.box(x, 0, .4, 7, 1.1, W.dark, d); }
    m.box((x0 + x1) / 2, 4.4, x1 - x0, 1.3, .2, W.grey, d + 2.4); for (let x = x0 + 4; x < x1; x += 9) m.post(x, 4.4, .12, 2.4, W.grey, d, 4);
    // the manifold: cross-deck headers to both sides over the drip trays, two hose cranes
    for (let i = 0; i < 5; i++) { const x = 6 + i * 2.2; m.tube([x, d + 1.5, -12.6], [x, d + 1.5, 12.6], .36, i % 2 ? W.pipe : W.red, 6); }
    for (const s of [-1, 1]) { m.box(10.4, s * 13, 13, 2.6, .5, W.dark, d); m.box(10.4, s * 10.6, 12, 1.6, 1.6, W.grey, d); }
    poleMast(m, 3.4, 5.6, d, 9, W.cream, {yard: 0, scanner: 0, r: .3}); m.tube([3.8, d + 1.4, 5.6], [12.5, d + 5, 8.4], .18, W.cream, 5);    // the hose derrick, not a cargo crane
    // tank lids, vents and deck longitudinals in a grid over the cargo tanks
    for (let i = 0; i < 7; i++) {
      const x = x0 + 8 + i * (x1 - x0 - 12) / 6;
      m.plate(x + 5.5, 0, .35, B - 3, shade(paints.deck, .82), d + .05);
      for (const s of [-1, 1]) { m.post(x, s * 8.6, 1, .9, shade(paints.deck, .85), d, 10); m.post(x + 3, s * 11.2, .25, 2.6, W.pipe, d, 5); m.plate(x - 3, s * 9, 3 + rnd() * 5, 1 + rnd() * 2.4, shade(paints.deck, .75 + rnd() * .45), d + .04); }
    }
    for (const z of [-11.8, -6.2, 6.2, 11.8]) m.plate((x0 + x1) / 2, z, x1 - x0, .25, shade(paints.deck, .84), d + .05);
    const top = accommodation(m, aft + 13, aft + 29, 11, d, 5, B / 2);
    m.house(aft + 4.5, aft + 13, 6, d, 8.4, W.white, {top: W.roof});
    funnel(m, aft + 9, 0, d + 8.4, 6.2, 5, 8.6, tone(0x1e2a36, .9, .95), {rake: .1, band: W.red});
    for (const s of [-1, 1]) { boat(m, aft + 21, s * 12.6, d + 5.6, 7, W.orange); m.box(aft + 8, s * 10.4, 3, 2, 2.2, W.cream, d); }
    m.tube([aft + 6, d + 5.4, -8.6], [aft - .6, d + 2.4, -8.6], 1.2, W.orange, 6); m.box(aft + 3.4, 4, 2.4, 6, 1.2, W.dark, d);
    for (const s of [-1, 1]) { h.decal(white(paints.side), L / 2 - 26, L / 2 - 15, d - 2.4, d - 1.2, s); h.decal(white(paints.side), aft + 6, aft + 16, d - 2.2, d - 1.2, s); }
    h.streaks(W.rust, rnd, 26, {len: [.2, .6], width: [.3, .9]}); h.streaks(tone(0x3a4450, .86, .55), rnd, 18, {len: [.4, .8], width: [.6, 1.6]});
    return {L, B, deck: top};
  },
  // ---- A cable-laying ship: blue below and white above, a helideck over the bow, the house forward, three circular cable
  // tanks open in the working deck, and the big sheaves at the stern under their gantry.
  cable(m) {
    const L = 140, B = 21, d = 8, deckBlue = tone(0x2c4a63, .38, .5), paints = {side: W.white, low: W.blue, boot: W.blue, anti: W.anti, deck: deckBlue, inner: W.white};
    const h = loft(m, {L, B, D: d, bow: .22, bp: 1.9, bq: .82, stern: .1, tw: .86, rake: 6, aftRake: 1, flare: .45, sheerF: .5, boot: 1.4, raised: [{from: 20, to: L / 2, rise: 2.6}],
      bulwark: [{from: 52, to: L / 2, h: 1.1}, {from: -L / 2 + 6, to: 20, h: 1.2}], count: 10}, paints), f = d + 2.6;
    forecastle(m, h, L, 56);
    // the helideck on its trusses over the forecastle
    for (const [x, z] of [[52, -5], [52, 5], [62, -3], [62, 3]]) m.post(x, z, .35, 5.6, W.white, f, 6);
    m.prism([[49, -5], [53, -8.6], [61, -8.6], [66, -5], [66, 5], [61, 8.6], [53, 8.6], [49, 5]], [[49, -5], [53, -8.6], [61, -8.6], [66, -5], [66, 5], [61, 8.6], [53, 8.6], [49, 5]], f + 5.6, f + 6.1, W.white, tone(0x3f6b4f, .36, .5));
    landingSpot(m, 57.4, 0, 6.2, f + 6.16, white(tone(0x3f6b4f, .36, .5)), {line: .5});
    // the house and bridge, the funnel abaft them
    const top = accommodation(m, 24, 48, 9.4, f, 4, B / 2, {tier: 2.9, mast: 9});
    funnel(m, 20.5, 0, f + 5.8, 5.6, 4.6, 8.4, W.navy, {rake: .1, band: W.white}); m.house(17, 24, 6, f, 5.8, W.white, {top: W.roof});
    for (const s of [-1, 1]) boat(m, 30, s * 9, f + 2.9, 7.5, W.orange);
    m.dome(27, 0, 1.6, W.white, top, 1.1);
    // three cable tanks: coamings standing out of the deck, the cable coiled inside round the cone
    for (const x of [-2, -24, -46]) {
      m.post(x, 0, 7.4, 1.9, W.cream, d, 24); m.disc(x, 0, 6.9, tone(0x1e2225, .7, .5), d + 1.92, 24);
      for (const [r0, r1, k] of [[5.9, 6.6, 1], [4.6, 5.3, .86], [3.3, 4, 1], [2, 2.7, .86]]) m.ring(x, 0, r0, r1, shade(tone(0x56524a, .7, .5), k), d + 1.96, 20);
      m.post(x, 0, 1.2, 1.4, W.cream, d + 1.9, 10, .5);
    }
    // the cable highway to the stern: trough, cable engine, gantry and three sheaves
    m.box(-36, 5.4, 50, 1.2, .5, W.dark, d); m.box(-58.6, 0, 9, 4.4, 3.4, W.yellow, d); m.box(-52, 0, 4, 1.6, 1.2, W.dark, d);
    for (const z of [-2.7, 0, 2.7]) { m.tube([-L / 2 + 2.8, d + 1.6, z - .45], [-L / 2 + 2.8, d + 1.6, z + .45], 3.3, W.yellow, 16); m.tube([-L / 2 + 2.8, d + 1.6, z - .55], [-L / 2 + 2.8, d + 1.6, z + .55], .8, W.dark, 8); }
    for (const s of [-1, 1]) { m.tube([-L / 2 + 7, d, s * 6.6], [-L / 2 + 1.6, d + 9, s * 5.4], .55, W.yellow, 4); m.box(-L / 2 + 3, s * 4.4, 5, .5, 3.6, W.yellow, d); }
    m.box(-L / 2 + 1.6, 0, 1.1, 11.6, 1.1, W.yellow, d + 8.5);
    m.box(-36, -6.6, 9, 4, .5, W.dark, d);                                                     // (no deck crane: cranes are the tender's mark in the same scene)
    m.box(-36, -6.6, 7.6, 3, 2.4, W.yellow, d + .5); m.box(-33, -6.6, 2, 5, .5, W.yellow, d + 1.2);                // the sea plough on its skid
    for (const [x, z, c] of [[8, 7, W.white], [8, -7, tone(0x2e6a83, .9, .5)], [-60, 7.6, W.white]]) container(m, x, z, d, c, false);
    for (const s of [-1, 1]) h.decal(white(W.blue), 50, 58, 1.8, 3.4, s);
    h.streaks(W.rust, seeded(31), 12, {len: [.15, .45], width: [.2, .5]}); h.streaks(W.stain, seeded(32), 14, {len: [.3, .7], width: [.4, 1]});
    return {L, B, deck: top};
  },
  // ---- A semi-submersible heavy-lift ship: the bridge and funnels on a tall forecastle right forward, then a long, low, open
  // deck to two buoyancy casings on the stern corners.
  heavylift(m, {cargo = false} = {}) {
    const L = 170, B = 40, d = 5.4, paints = {side: tone(0x2c3136, .86, .55), low: tone(0x2c3136, .86, .55), boot: W.redBoot, anti: W.anti, deck: W.steel, inner: W.steel, bulkhead: W.white};
    const h = loft(m, {L, B, D: d, bow: .14, bp: 2, bq: .6, stern: .03, tw: .97, rake: 3, flare: .3, boot: 1.6, raised: [{from: 56, to: L / 2, rise: 7.6}], bulwark: [{from: 56, to: L / 2, h: 1.1}], count: 10}, paints), f = d + 7.6;
    forecastle(m, h, L, 74);
    const top = accommodation(m, 57, 73, 15, f, 3, B / 2 - 1, {tier: 2.9, mast: 9});
    for (const s of [-1, 1]) { funnel(m, 59.5, s * 12.4, f + 5.8, 4, 3, 6, W.navy, {rake: .08, band: W.white}); boat(m, 66, s * 16.4, f, 7, W.orange); }
    // the cargo deck: weld seams and guide marks, the cribbing left from the last load, the casings aft
    for (let x = -76; x < 56; x += 11) m.plate(x, 0, .3, B - 2, shade(W.steel, .85), d + .05);
    for (const z of [-13, 0, 13]) m.plate(-12, z, 134, .3, z ? yellowOn(W.steel) : shade(W.steel, .85), d + .05);
    h.edge(yellowOn(W.steel), -84, 55, .6, .35);
    const rnd = seeded(170);
    for (let i = 0; i < 14; i++) m.plate(-74 + rnd() * 120, (rnd() - .5) * 32, 5 + rnd() * 9, 2 + rnd() * 5, shade(W.steel, .8 + rnd() * .35), d + .04);
    if (!cargo) for (let i = 0; i < 6; i++) for (const z of [-11, 11]) m.box(-58 + i * 17, z, 7, 1.1, .5, W.wood, d);
    for (const s of [-1, 1]) { m.house(-81, -71, 3.2, d, 12, W.orange, {z: s * 16.4, s: .3, a: .4, f: .4, cut: .5, top: shade(W.orange, .8)}); m.post(-76, s * 16.4, .2, 3, W.white, d + 12, 4); }
    if (cargo) {                                                                              // a float-over module on its grillage
      for (let i = 0; i < 5; i++) m.box(-38 + i * 14, 0, 2, 30, 1, W.wood, d);
      m.box(-10, 0, 60, 30, 5, W.yellow, d + 1); for (const [x, z] of [[-30, -9], [-30, 9], [8, -9], [8, 9]]) m.box(x, z, 12, 9, 3, shade(W.yellow, .85), d + 6); m.box(-10, 0, 14, 8, 6, W.white, d + 6);
    }
    for (const s of [-1, 1]) h.decal(white(paints.side), 60, 74, f - 2.6, f - 1.2, s);
    h.streaks(W.rust, rnd, 22, {len: [.2, .6], width: [.3, .9]});
    return {L, B, deck: d};
  },
  // ---- A cutter-suction dredger: a pontoon with the ladder in a well between its bow arms, hung from a gantry and reaching
  // out ahead to the cutter; pump room and bridge amidships; the spud carriage and two spuds at the stern.
  dredger(m) {
    const L = 120, B = 22, d = 4.6, hullC = tone(0x25282c, .86, .55), deck = tone(0x7c3a2f, .38, .5), boot = W.redBoot, rnd = seeded(120);
    const slab = (x0, x1, z0, z1) => { m.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 2.6, boot, -1.6); m.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, d - 1, hullC, 1); m.plate((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, deck, d + .01); };
    slab(-60, 30, -11, 11); slab(30, 54, -11, -4.4); slab(30, 54, 4.4, 11);                       // the pontoon and its two bow arms
    slab(-60 + .01, -44, -1.6, 1.6);
    for (let i = 0; i < 12; i++) m.plate(-52 + rnd() * 98, (rnd() < .5 ? -1 : 1) * (5.4 + rnd() * 4.6), 3 + rnd() * 6, 1 + rnd() * 2.4, shade(deck, .72 + rnd() * .5), d + .05);
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) m.box(-54 + i * 11.6, s * 11.06, .5 + rnd() * .6, .1, 1.2 + rnd() * 2, W.rust, d - 3.2 + rnd());
    // the ladder: a box girder from its trunnion in the well down to the cutter at the waterline ahead, with the suction pipe on it
    m.tube([24, d + 1.2, 0], [58.4, .9, 0], 2.9, W.yellow, 4, 1.7); m.tube([26, d + 3, 0], [56, 2, 0], .8, W.dark, 6);
    m.tube([57, .7, 0], [60, .1, 0], 1.9, W.dark, 8, .7);
    // the gantry over the bow that carries the ladder hoist, its back-stays, and the swing-wire sheaves on the arms
    for (const s of [-1, 1]) { m.tube([40, d, s * 7.6], [51, d + 17, s * 3], .7, W.yellow, 4); m.tube([51, d + 17, s * 3], [30, d, s * 8], .35, W.yellow, 4); m.box(52, s * 7.6, 3, 3, 1.6, W.dark, d); m.tube([53, d + 1, s * 8], [59, .2, s * 15.5 * 0 + s * 9.5], .1, W.dark, 3); }
    m.box(51, 0, 1.4, 7.4, 1.4, W.yellow, d + 16.4);
    for (const z of [-1.2, 1.2]) m.tube([51, d + 16.4, z], [49, 5.2, z], .1, W.dark, 3);
    // pump room, deckhouse and the control cabin looking forward over the ladder
    m.house(-8, 24, 8.6, d, 5, tone(0xb9bcb8, .9, .75), {top: W.roof}); m.house(-26, -8, 8.6, d, 7, W.white, {top: W.roof});
    windows(m, -26, -8, 8.6, d + 4.2, W.glass, {h: 1, aft: true});
    m.house(8, 20, 5.2, d + 5, 3.2, W.white, {f: .6, top: W.roof}); windows(m, 8.6, 19.4, 5.2, d + 6.4, W.glass, {h: 1.1});
    funnel(m, -4, 4.6, d + 5, 3.6, 2.8, 6, W.navy, {rake: .05, band: W.yellow}); funnel(m, -4, -4.6, d + 5, 3.6, 2.8, 6, W.navy, {rake: .05, band: W.yellow});
    poleMast(m, 12, 0, d + 8.2, 7, W.white, {yard: 4, scanner: 2.4});
    m.box(-33, -6.5, 6, 3, 2.2, W.grey, d); m.box(-34, 5.5, 5, 4, 1.4, W.dark, d);
    // the discharge line from the pump room aft over the stern to the floating pipeline
    m.tube([-8, d + 1.4, 6.8], [-60, d + 1.4, 6.8], .7, W.dark, 8); for (let i = 0; i < 6; i++) m.box(-14 - i * 8.6, 6.8, .6, 2, 1.2, W.grey, d);
    // the spud carriage in its slot, the working spud in it and the auxiliary spud beside it
    m.box(-51, 0, 13, 6.4, .5, W.dark, d); m.box(-52, 0, 6, 5.6, 4.6, W.grey, d + .5);
    for (const [x, z] of [[-52, 0], [-56, -7.6]]) { m.post(x, z, 1.35, 34, tone(0x33373c, .95, .5), -4, 10); m.box(x, z, 4.4, 4.4, 3, W.yellow, d + (z ? 0 : 5.1)); m.post(x, z, 1.4, .6, W.yellow, 29.4, 10); }
    for (const s of [-1, 1]) for (const x of [-58, 28]) m.box(x, s * 10, 2.4, 1.4, 1.2, W.dark, d);
    return {L, B, deck: d};
  },
  // ---- A crane barge: a flat pontoon with one large revolving crane, its jib lowered onto a rest forward, and a small deckhouse.
  cranebarge(m) {
    const L = 80, B = 28, d = 4, deck = tone(0x777c82, .38, .5), paints = {side: tone(0x363b41, .86, .55), low: tone(0x363b41, .86, .55), boot: W.redBoot, anti: W.anti, deck};
    const h = loft(m, {L, B, D: d, bow: .05, bp: 2, bq: .35, stern: .05, tw: .88, rake: 3.5, aftRake: 2.6, flare: .05, tuck: .02, mid: 1, boot: 1.2, count: 5, bowCount: 5, sternCount: 3}, paints), rnd = seeded(80);
    for (let x = -32; x < 36; x += 8) m.plate(x, 0, .25, B - 1.5, shade(deck, .85), d + .05);
    for (let i = 0; i < 10; i++) m.plate(-34 + rnd() * 68, (rnd() - .5) * 22, 3 + rnd() * 6, 1.5 + rnd() * 3, shade(deck, .78 + rnd() * .4), d + .04);
    // the crane: tub, revolving machinery house with its counterweight, the A-frame, and a lattice jib lying forward on its rest
    m.post(-18, 0, 6, 3, W.dark, d, 20); m.house(-31, -11, 5.6, d + 3, 7, W.yellow, {top: shade(W.yellow, .8), cut: .8}); m.box(-30, 0, 4, 12.4, 4, W.dark, d + 3);
    m.house(-13, -9, 2, d + 4, 3.4, W.white, {z: -4.4, top: W.roof}); windows(m, -13, -9, 2, d + 5.6, W.glass, {z: -4.4, h: 1});
    for (const s of [-1, 1]) { m.tube([-26, d + 10, s * 4.4], [-18, d + 27, s * 1], .6, W.yellow, 4); m.tube([-18, d + 27, s * 1], [-12, d + 10, s * 4.4], .45, W.yellow, 4); }
    m.box(-18, 0, 1.6, 3.4, 1.4, W.yellow, d + 26.4);
    const foot = [-11.5, d + 6, 0], head = [33.5, d + 15.5, 0];
    for (const s of [-1, 1]) { m.tube([foot[0], foot[1], s * 2.4], [head[0], head[1], s * .7], .34, W.yellow, 4); m.tube([foot[0], foot[1] + 3.4, s * 2], [head[0], head[1] + 1.2, s * .6], .34, W.yellow, 4); }
    for (let i = 0; i <= 12; i++) { const f = i / 12, x = foot[0] + (head[0] - foot[0]) * f, y = foot[1] + (head[1] - foot[1]) * f, w = 2.4 - 1.7 * f, t = 3.4 - 2.2 * f;
      m.tube([x, y, -w], [x, y + t, w * .85], .16, W.yellow, 3); m.tube([x, y, w], [x, y + t, -w * .85], .16, W.yellow, 3); }
    m.tube([-18, d + 27, 0], [head[0], head[1] + 1, 0], .12, W.dark, 3); m.tube(head, [head[0], d + 6.5, 0], .1, W.dark, 3); m.box(head[0], 0, 1.6, 1.4, 2.2, W.red, d + 4.3);
    for (const s of [-1, 1]) m.tube([27, d, s * 4], [27, d + 13.2, s * 1.2], .4, W.dark, 4); m.box(27, 0, 1, 3.4, .6, W.dark, d + 13.2);
    // deckhouse, winches at the corners with their anchor wires, a generator, stores
    m.house(22, 36, 4.4, d, 3, W.white, {z: 8.4, top: W.roof}); windows(m, 22, 36, 4.4, d + 1.4, W.glass, {z: 8.4, h: .9, aft: true}); m.house(26, 34, 3.6, d + 3, 2.6, W.white, {z: 8.4, top: W.roof});
    for (const s of [-1, 1]) for (const x of [-36, 35]) { m.box(x, s * 11.4, 3, 2.4, 1.6, W.dark, d); m.tube([x - 1, d + .9, s * 11.4 - .9], [x - 1, d + .9, s * 11.4 + .9], .8, W.rust, 8); }
    container(m, 2, -10.5, d, tone(0x2e6a83, .9, .5), false); container(m, 9, -10.5, d, tone(0x8a7a55, .9, .5), false); m.box(-2, 10.6, 8, 3, 1.6, W.wood, d);
    h.streaks(W.rust, rnd, 16, {len: [.3, .8], width: [.3, .9]});
    return {L, B, deck: d};
  },
  // ---- A deck barge: a flat pontoon with raked ends carrying steel piles and crated stores, a towing bridle forward.
  barge(m) {
    const L = 60, B = 20, d = 3, deck = tone(0x6c7278, .38, .5), paints = {side: tone(0x30353a, .86, .55), low: tone(0x30353a, .86, .55), boot: W.redBoot, anti: W.anti, deck};
    const h = loft(m, {L, B, D: d, bow: .05, bp: 2, bq: .35, stern: .05, tw: .88, rake: 3.2, aftRake: 2.6, flare: .05, tuck: .02, mid: 1, boot: 1, count: 4, bowCount: 5, sternCount: 3}, paints), rnd = seeded(60);
    for (let x = -24; x < 28; x += 8) m.plate(x, 0, .25, B - 1.5, shade(deck, .85), d + .05);
    for (let i = 0; i < 8; i++) m.plate(-24 + rnd() * 48, (rnd() - .5) * 15, 3 + rnd() * 5, 1.5 + rnd() * 3, shade(deck, .78 + rnd() * .4), d + .04);
    // the load: tubular piles chocked in two tiers, with timber dunnage; crates and a generator aft
    for (const x of [-9, 0, 9, 18]) m.box(x, -1.5, .6, 12.6, .4, W.wood, d);
    for (let i = 0; i < 6; i++) m.tube([-13, d + 1.3, -6.5 + i * 2], [21, d + 1.3, -6.5 + i * 2], .9, i % 3 === 1 ? tone(0x74503c, .9, .5) : W.rust, 8);
    for (let i = 0; i < 5; i++) m.tube([-12, d + 2.9, -5.5 + i * 2], [20, d + 2.9, -5.5 + i * 2], .9, i % 2 ? W.rust : tone(0x6b5a4c, .9, .5), 8);
    m.box(-21, 5, 6, 3, 2.4, tone(0x2e6a83, .9, .5), d); m.box(-21, -3, 5, 4, 2, W.wood, d); m.box(-22, -7.5, 3, 2, 1.8, W.yellow, d); m.box(8, 8, 9, 2.2, 1.4, tone(0x6f7558, .5, .5), d);
    for (const s of [-1, 1]) for (const x of [-27, -9, 9, 27]) m.box(x, s * 9.2, 1.2, .5, .7, W.dark, d);
    for (const s of [-1, 1]) m.tube([27.6, d + .3, s * 6], [30.3, .5, 0], .09, W.dark, 3);
    h.streaks(W.rust, rnd, 14, {len: [.3, .8], width: [.3, .9]});
    return {L, B, deck: d};
  },
  // ---- A survey ship: white, the house forward on a raised forecastle, a green working deck aft with a crane, winch and
  // laboratory vans, and a yellow A-frame over the stern.
  survey(m) {
    const L = 70, B = 14, d = 4.4, paints = {side: W.white, low: W.white, boot: tone(0x23466b, .85, .5), anti: W.anti, deck: tone(0x4c7f6e, .38, .5), inner: W.white};
    const h = loft(m, {L, B, D: d, bow: .28, bp: 1.8, bq: .85, stern: .1, tw: .86, rake: 4, aftRake: .8, flare: .45, sheerF: .8, boot: .8, raised: [{from: -6, to: L / 2, rise: 2.4}],
      bulwark: [{from: 22, to: L / 2, h: 1}, {from: -L / 2 + 5, to: -6, h: 1}], count: 6, bowCount: 10, sternCount: 4}, paints), f = d + 2.4;
    forecastle(m, h, L, 26);
    const top = accommodation(m, -2, 21, 5.6, f, 3, B / 2, {tier: 2.6, mast: 7});
    m.dome(8, 0, 1.4, W.white, top, 1.1); m.dome(3, -2.4, .8, W.white, top);
    funnel(m, 1.5, 0, top, 3.4, 2.6, 4.6, W.orange, {rake: .1, cap: W.cap});
    for (const s of [-1, 1]) boat(m, 6, s * 5.4, f + 2.6, 5.5, W.orange);
    // the working deck
    m.box(-12, 0, 4, 3.4, 2, W.dark, d); m.tube([-12, d + 1.4, -1.9], [-12, d + 1.4, 1.9], 1.2, W.grey, 10);
    deckCrane(m, -9, 5, d, 4.5, 10, 190, W.yellow, {lift: .45, r: .6, cab: 2});
    container(m, -17, -4.6, d, W.white, false); container(m, -24, -4.6, d, tone(0x2e6a83, .9, .5), false); boat(m, -20, 4.6, d + .3, 5.2, tone(0x33383d, .6, .5), {cover: W.orange});
    for (const s of [-1, 1]) m.tube([-29.5, d, s * 5.4], [-34.2, d + 9, s * 4.6], .45, W.yellow, 4);
    m.box(-34.2, 0, .9, 10, .9, W.yellow, d + 8.6); m.tube([-34.2, d + 8.6, 0], [-34.2, d + 3, 0], .06, W.dark, 3); m.box(-34.2, 0, 1.1, .9, 1.1, W.dark, d + 2);
    for (const s of [-1, 1]) h.decal(paints.boot, -L / 2 + 2, L / 2 - 8, 2.2, 2.7, s);
    h.streaks(W.rust, seeded(70), 10, {len: [.2, .5], width: [.2, .5]}); h.streaks(W.stain, seeded(71), 8, {len: [.3, .7], width: [.3, .8]});
    return {L, B, deck: d};
  },
  // ---- A harbour tug: short and broad, a fendered bow, the wheelhouse forward, twin funnels, and a clear towing deck aft with its winch.
  tug(m) {
    const L = 38, B = 11, d = 2.4, paints = {side: W.black, low: W.black, boot: W.redBoot, anti: W.anti, deck: tone(0x7c3d30, .5, .5), inner: tone(0xb9bcb6, .86, .55)};
    const h = loft(m, {L, B, D: d, bow: .34, bp: 2, bq: .62, stern: .22, tw: .5, sp: 2, sq: .5, rake: 2.4, aftRake: 1.6, flare: .3, sheerF: 1.5, sheerA: .3, boot: .8, below: 1.2,
      bulwark: [{from: -L / 2, to: L / 2, h: .95}], count: 4, bowCount: 9, sternCount: 6}, paints), y = h.deckY;
    // tyre and cylinder fenders round the bow and quarters
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = L / 2 - .9 - i * 1.1, p = h.shell(x, .82, s); m.ball(p[0] - .25, p[1], s * Math.min(Math.abs(p[2]) + .1, B / 2 - .5), .5, W.dark, 0); }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) h.decal(tone(0x101112, .5, .5), -16 + i * 3.4, -15 + i * 3.4, d * .35, d * .95, s, .08);
    m.house(-2, 10.5, 3.7, d + .2, 2.6, W.white, {cut: .8, top: W.roof}); windows(m, -1.6, 10, 3.7, d + 1.4, W.glass, {h: .7});
    m.house(3, 9.6, 3, d + 2.8, 2.5, W.white, {f: .5, a: .3, s: .3, cut: .8, top: W.roof}); windows(m, 3.5, 8.9, 2.76, d + 3.9, W.glass, {h: .9, aft: true});
    poleMast(m, 5, 0, d + 5.3, 5.5, W.white, {yard: 3, scanner: 2}); m.box(9.4, 0, .5, .5, .9, W.red, d + 2.8);
    for (const s of [-1, 1]) funnel(m, -.4, s * 2.3, d + 2.8, 2, 1.5, 3.4, W.orange, {rake: .1, cap: W.cap});
    // the towing deck: winch, towing hook and H-bitt, the gob-rope arch, a coil of hawser
    m.box(-5.2, 0, 2.6, 3.6, 1.6, W.dark, d); m.tube([-5.2, d + 1, -1.5], [-5.2, d + 1, 1.5], .9, W.grey, 8);
    for (const s of [-1, 1]) m.post(-11.5, s * 1.1, .28, 1.3, W.dark, y(-11.5), 6); m.box(-11.5, 0, .5, 2.8, .35, W.dark, y(-11.5) + .8);
    for (const s of [-1, 1]) m.tube([-15.6, y(-15) + .9, s * 3.6], [-15.6, y(-15) + 2.2, 0], .14, W.dark, 4);
    m.ring(-8.6, 2.4, .5, 1.1, tone(0xb8a77a, .3, .5), d + .1, 12); m.ring(13.6, 0, .4, .9, tone(0xb8a77a, .3, .5), y(13.6) + .1, 12);
    m.box(14.6, 0, 1.6, 2.4, .9, W.dark, y(14.6));
    h.streaks(W.rust, seeded(38), 8, {len: [.3, .7], width: [.2, .5]});
    return {L, B, deck: d};
  },
};
