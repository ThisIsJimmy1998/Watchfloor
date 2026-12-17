// Small craft for the target scenes, in metres: the steel militia trawler (one type throughout, clean decks),
// the mixed fishing boats it must be told from (nets and floats on deck), and the workboat that tends
// barriers and pens or lays mines from a stern rack. Forty of these lie in one scene, so each is light.
import {tone} from './target-core.js';
import {railing, lifeRing, sideDoor, cabinAccess, vent, hawser, deckCrate, deckLine} from './ship-outfit.js';
import {Coat, loft, shade, painted, seeded, funnel, poleMast, boat, windows, tyre} from './target-shipyard.js';

const wrap = (v, n) => ((Math.round(v || 0) % n) + n) % n;
const T = {
  white: tone(0xe4e6e2, .9, .6), roof: tone(0xb4b8b3, .75, .55), glass: tone(0x18222b, .9, .5), dark: tone(0x25282b, .9, .5), cream: tone(0xcfcfc2, .9, .5), stack: tone(0x2c2e30, .9, .95),
  boot: tone(0x15171a, .85, .5), anti: tone(0x6a2620, .8, .45), rust: tone(0x7d4a34, .88, .55), tarp: {...tone(0x6f7558, .8, .5), coat: Coat.canvas}, rope: tone(0xb8a77a, .3, .5), tyre: tone(0x1a1b1d, .5, .5),
};

// The floats need a smoothly lit rim in a close view, even on a
// crowded deck. A pale cap sits above three rings of shared normals.
function cork(m,[x,y,z],r,paint) {
  const n = 6, cap = painted(0xe4c285,paint);
  const point = normal => [x+r*normal[0],y+r*normal[1],z+r*normal[2]];
  const ring = i => {
    const angle = i*2*Math.PI/n, a = Math.cos(angle), b = Math.sin(angle);
    return [[0,-1,0],[a*.8,-.6,b*.8],[a,0,b],[a*.6,.8,b*.6],[0,1,0]];
  };
  let last = ring(0);
  for (let i=1; i<=n; i++) {
    const row = ring(i);
    for (let j=0; j<4; j++) {
      const a = last[j], b = row[j], c = row[j+1], d = last[j+1];
      if (j) m.tri(j===3 ? cap : paint,point(a),point(b),point(c),a,b,c);
      if (j<3) m.tri(paint,point(a),point(c),point(d),a,c,d);
    }
    last = row;
  }
}

// The pile settles to the sheer of the timber deck. Reuse its folds
// for the string of floats, so each one rests on the cloth rather than
// passing through a gunwale or hovering above the mesh.
function seine(m, hull, x, length, net, floats, rnd) {
  const rows = [], base = shade(net,.72), size = hull.B;
  for (let i = 0; i <= 16; i++) {
    const t = i/16, u = x+(t-.5)*length;
    const width = Math.min(hull.half(u)-.76,size*.318);
    const row = [], fold = Math.sin(t*17+1.1);
    const end = Math.min(1, Math.sin(Math.PI*t)*2.1);
    const r = width * (.62+.28*end+.081*fold);
    const dz = width * (.09*Math.sin(t*8.7) + .068*(rnd()-.5));
    const rise = size * (.12+.034*fold+.05*rnd()) * end;
    for (let j=0; j<=8; j++) {
      const a = j*Math.PI/8, skirt = !i || i === 16 || !j || j === 8;
      const y = skirt ? -.08 : .064 + rise*Math.sin(a)*(.84 + .26*rnd());
      row.push([u, hull.deckY(u)+y, dz+r*Math.cos(a)]);
    }
    if (i) {
      const last = rows[i-1];
      for (let j=1; j<row.length; j++) {
        const tint = j === 1 || j === 8 ? base : shade(net,.71 + .43*rnd());
        m.face({...tint,coat:Coat.net},[last[j-1],row[j-1],row[j],last[j]],[u,hull.deckY(u)-2,0]);
      }
    }
    rows.push(row);
  }
  function string(points, radius) {
    for (let i=0; i<points.length; i++) {
      cork(m,points[i],radius,floats[i%3 ? 0 : 1]);
      if (i) m.tube(points[i-1],points[i],.047,T.rope,3);
    }
  }
  string(Array.from({length:9},(_,i) => {
    const j = 1+Math.round(i*14/8);
    const [u,y,z] = rows[j][4+Math.round(1.22*Math.sin(i*1.77))];
    return [u,y+.213,z];
  }),.32);
  // A second short string lies along the inside edge of the rail.
  string(Array.from({length:5},(_,i) => {
    const u = x + (.022*i+.083)*length + .465*i;
    return [u,hull.deckY(u)+.378,.679-hull.half(u)];
  }),.29);
}

// The small boats have a low stern locker under a lifting lid and
// handholds beside the cabin. Leave the companionway and side decks open.
function afterLocker(m,h,cabin,house,deck,dark) {
  const x = -.445*h.L, length = h.L*.058;
  const y = h.deckY(x), width = .41*h.B, top = y+.38;
  const metal = shade(house,.77), rim = painted(0x543c2a,deck);
  m.box(x,0,length,width,.515,metal,top-.55);
  m.box(x,0,length+.09,width+.089,.121,rim,top-.04);
  m.box(x,0,length-.093,width-.083,.082,shade(deck,1.24),top+.064);
  for (const side of [-1,1]) {
    m.box(x-.39*length,side*width*.31,.28,.132,.052,metal,top+.13);
    m.box(x+.35*length,side*width*.29,.12,.29,.044,dark,top+.138);
    const z = side*.33*h.B;
    m.post(x,z,.105,.558,dark,y-.067,6);
    m.post(x,z,.147,.103,metal,y+.476,6);
    // A weathered handrail over the transom returns along each quarter.
    const start = -.488*h.L, end = -.375*h.L;
    const aft = [start,h.deckY(start)+1.04,side*(h.half(start)-.17)];
    const fore = [end,h.deckY(end)+1.04,side*(h.half(end)-.17)];
    for (const p of [aft,fore]) m.tube([p[0],p[1]-.401,p[2]],p,.058,metal,4);
    m.tube(aft,fore,.055,metal,4);
    const u = cabin-.12, a = side*1.19, b = h.deckY(cabin)+.61;
    m.tube([u,b,a],[u,b+1.08,a],.045,metal,4);
    for (const y of [b,b+1.08]) m.tube([u,y,a],[cabin,y,a],.045,metal,3);
  }
}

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
      for (let i = 0; i < 7; i++) tyre(m, h, -17.5 + i * 5.4, d * .53, s, .67, T.tyre, 1);   // tyre fenders for rafting up
      h.decal(T.rust, L / 2 - 6.2, L / 2 - 5.6, d * .5, y(L / 2 - 6) * .8, s);
    }
    m.box(19.4, 0, 1.6, 2.8, .9, T.dark, y(19.4)); for (const s of [-1, 1]) m.post(21.6, s * .8, .22, .8, T.dark, y(21.6), 6);
    const xm = cargo ? 16.4 : 9;
    poleMast(m, xm, 0, y(xm), 9.5, T.cream, {yard: 3.2, scanner: 0, r: .32}); m.tube([xm - .4, y(xm) + 1.6, 0], [xm - 8.6, y(xm) + 4.6, 0], .16, T.cream, 5); m.box(xm, 0, 1.2, 1.2, .2, T.cream, y(xm) + 6.4);
    if (cargo) {                                                                                 // covered deck cargo, lashed
      m.house(1.6, 14.8, 3.1, y(8), 2.5, T.tarp, {f: .6, a: .6, s: .6, top: {...shade(T.tarp, 1.12), coat: Coat.canvas}});
      for (let i = 0; i < 4; i++) {
        const x = 3.6+i*3.1, top = y(8)+2.54;
        m.box(x,0,.14,5.1,.082,T.rope,top-.072);
        for (const s of [-1,1]) {
          const point = (off,h,wide) => [x+off,h,s*wide];
          const foot = y(x)+.08;
          m.face(T.rope,[point(-.07,foot,3.18),point(.07,foot,3.18),
            point(.07,top,2.55),point(-.07,top,2.55)],[x,foot,0]);
          m.box(x,3.18*s,.31,.28,.18,T.dark,foot-.13);
        }
      }
    } else for (const x of [15, 3.4]) { m.box(x, 0, 4.6, 3.6, .55, shade(deck, .82), y(x)); m.box(x, 0, 4.2, 3.2, .12, shade(deck, 1.25), y(x) + .55); }
    // the house and wheelhouse, funnel abaft it, a boat on the house top
    m.house(-15.5, -2.5, 3.3, d, 2.5, T.white, {cut: .5, top: T.roof}); windows(m, -15.5, -2.5, 3.3, d + 1.3, T.glass, {h: .6, aft: true});
    m.house(-11, -3.2, 2.9, d + 2.5, 2.4, T.white, {f: .4, s: .2, cut: .5, top: T.roof, glazing: {glass: T.glass, sill: 1.1, h: .85}});
    poleMast(m, -7.4, 0, d + 4.9, 4.6, T.white, {yard: 2.6, scanner: 1.8, r: .18}); m.box(-4.6, 0, .5, .5, .7, T.dark, d + 4.9);
    funnel(m, -13.4, 0, d + 2.5, 2, 1.6, 2.8, tone(side.color, .9, .9), {rake: .1, cap: T.stack});
    boat(m, -13.6, 2.1, d + 2.5, 3.6, tone(0xd2641f, .7, .5), {yaw: 0});
    m.tube([xm, y(xm) + 8.7, 0], [xm - 8.6, y(xm) + 4.6, 0], .057, T.dark, 3);
    for (const s of [-1, 1]) {
      m.tube([xm, y(xm) + 7.4, 0], [xm + 2, y(xm + 2) + 1, s * (h.half(xm + 2) - .2)], .047, T.dark, 3);
      m.box(-8, 3.4 * s, 9, .5, .2, T.white, d + 2.5);
      railing(m, -12.4, -3.6, 3.55 * s, d + 2.7, T.cream, 2.95);
      vent(m, -9.6, 1.46 * s, d + 4.9, 1.64, 1.37, shade(T.roof, .74), .31);
      m.plate(-8, s * 3.97, 13.4, .118, T.cream, d + .044);
    }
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
    const side = tone([0x7a5a3a, 0x3f6b4f, 0x9a3b32, 0x2e6a83, 0x8a7a55][t % 5], .4, .5), deck = {...tone(0x8d7b5e, .3, .5), coat: Coat.timber}, house = tone([0xe4e6e2, 0xd8d2b8, 0x9fc0c9][t % 3], .5, .55);
    const net = tone([0x3d5a4a, 0x2f4f5e, 0x4f4a36][t % 3], .3, .5), floats = [tone(0xd96a1f, .2, .5), tone(0xd9a927, .2, .5)];
    // a wooden or light steel boat returns little to radar: nothing aboard is brighter than its wheelhouse
    const glass = tone(0x18222b, .45, .5), dark = tone(0x25282b, .45, .5), rubber = tone(0x1a1b1d, .3, .5), stack = tone(0x2c2e30, .45, .9);
    const h = loft(m, {L, B, D: d, timber: true, bow: .4, bp: 1.8, bq: .85, stern: .16, tw: .66, sp: 2, sq: .6, rake: L * .07, aftRake: .6, flare: .45, sheerF: 1.5, sheerA: .5, boot: .35, below: 1,
      bulwark: [{from: -L / 2, to: L / 2, h: .7}], count: 4, bowCount: 7, sternCount: 4}, {side, low: side, boot: shade(side, .45), anti: shade(side, .45), deck, inner: shade(side, 1.25)}), y = h.deckY;
    for (const s of [-1, 1]) { h.decal(painted([0xd9dcd8, 0xd0b040, 0xd9dcd8][t % 3], side), -L / 2 + .5, L / 2 - 3, d * .7, d * .92, s, .03); for (let i = 0; i < 3; i++) tyre(m, h, -L * .3 + i * L * .22 + .45, d * .47, s, .44, rubber, .7); }
    const aftHouse = n < 2, hx = aftHouse ? -L * .22 : L * .12, hl = L * .22, gx = aftHouse ? L * .16 : -L * .22, gl = L * .3;
    // the wheelhouse, its mast and exhaust
    m.house(hx - hl / 2, hx + hl / 2, B * .35, d, 2.2, house, {cut: .3, top: shade(house, .8)}); windows(m, hx - hl / 2, hx + hl / 2, B * .35, d + 1.1, glass, {h: .6, aft: !aftHouse});
    if (n > 0) { m.house(hx - hl * .3, hx + hl * .4, B * .3, d + 2.2, 1.9, house, {f: .3, cut: .3, top: shade(house, .8), glazing: {glass, sill: .8, h: .6}}); }
    const ht = d + 2.2 + (n > 0 ? 1.9 : 0);
    poleMast(m, hx, 0, ht, 3.2 + n, tone(0x7a5a3a, .4, .5), {yard: 2, scanner: n ? 1.4 : 0, r: .14}); m.post(hx - hl * .36, B * .2, .2, 1.6, stack, ht - (n > 0 ? 1.9 : 0), 5);
    if (aftHouse) {
      cabinAccess(m,hx-hl/2,0,d+.1,house);
      afterLocker(m,h,hx-hl/2,house,deck,dark);
    }
    // The shallow roof overhang carries a strip of the hull paint.
    const fascia = painted(side.color, house);
    m.house(hx - hl * .52, hx + hl * .52, B * .374, d + 2.13, .14, fascia, {cut: .28, top: shade(house, .79)});
    for (const s of [-1, 1]) {
      if (n) lifeRing(m, hx - hl * .4, s * B * .358, d + .68, house, .41);
      m.box(hx, B * .352 * s, hl * .91, .11, .17, fascia, d + .3);
      m.tube([hx, ht + 2.1 + n, 0], [hx + hl * .29, ht, s * B * .22], .031, dark, 3);
    }
    if (!n) lifeRing(m, hx + hl * .26, B * .358, d + .68, house, .42);
    m.post(hx - hl * .36, B * .2, .26, .21, dark, d + 3.65, 8);
    vent(m, hx + hl * .21, -B * .13, ht, 1.08, .91, shade(house, .58), .34);
    // Coiled line and narrow timber planks still visible around the net.
    for (const s of [-1, 1]) {
      deckLine(m,gx-.79,s*B*.35,y,.18,.56,T.rope);
      m.tube([hx, ht + 2.7 + n, 0], [hx, ht, s * B * .28], .04, dark, 3);
    }
    seine(m,h,gx,gl,net,floats,rnd);
    // a mast and boom over the gear, fish boxes, and on the stern-worker a net drum
    const mx = aftHouse ? gx + gl * .524 : gx - gl * .513;
    poleMast(m, mx, 0, y(mx), 5 + n, tone(0x7a5a3a, .4, .5), {yard: 0, scanner: 0, r: .16}); m.tube([mx, y(mx) + 1.2, 0], [mx + (aftHouse ? -1 : 1) * gl * .7, y(mx) + 3.4 + n * .5, .4], .1, tone(0x7a5a3a, .4, .5), 4);
    for (let i=0; i<2+n; i++) {
      const u = hx + (aftHouse ? 1 : -1) * (hl/2 + .9 + (i>>1)*1.3);
      const tint = tone(i%2 ? 0x3c78a8 : 0xd8dad6,.3,.5);
      deckCrate(m,u,(i%2 ? 1 : -1)*B*.2,y(u)-.02,1.1,.8,.5+.3*(i%2),tint);
    }
    const boom = [mx + (aftHouse ? -1 : 1) * gl * .7, y(mx) + 3.4 + n * .5, .4];
    m.tube([mx, y(mx) + 4.94 + n, 0], boom, .056, dark, 3);
    m.tube(boom, [boom[0], y(gx) + .6, .4], .044, T.rope, 3);
    if (!aftHouse) hawser(m, -L / 2 + 2.4, 0, y(-L / 2 + 2.4), 3.29, 1, dark, net);
    const bit = L*.34;
    m.box(bit,0,.81,1.41,.4,dark,y(bit)-.063);
    for (const z of [-.41,.41]) {
      m.post(bit,z,.152,.313,shade(dark,.74),y(bit)+.32,5);
      m.post(bit,z,.22,.083,shade(dark,2.54),y(bit)+.617,5);
    }
    return {L, B, deck: d};
  },
  // ---- A workboat of about 18 m: a small wheelhouse forward of an open after deck. `spheres` fits a rack on the after deck
  // with six moored mines in two rows, ready to roll over the stern.
  workboat(m, {spheres = false} = {}) {
    const L = 18, B = 5.4, d = 1.5, side = tone(0x30465c, .9, .55), deck = tone(0x8a949a, .7, .5);
    const h = loft(m, {L, B, D: d, bow: .42, bp: 1.8, bq: .85, stern: .12, tw: .86, rake: 1.6, aftRake: .3, flare: .45, sheerF: 1, boot: .3, below: .9,
      bulwark: [{from: -L / 2, to: L / 2, h: .6}], count: 3, bowCount: 7, sternCount: 3}, {side, low: side, boot: T.boot, anti: T.anti, deck, inner: shade(side, 1.3)}), y = h.deckY;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tyre(m, h, -5.05 + i * 3.2, d * .63, s, .4, T.tyre, .6, 8);
    m.house(.4, 5.4, 1.9, d, 2.3, T.white, {f: .5, a: .2, s: .2, cut: .4, top: T.roof, glazing: {glass: T.glass, sill: 1.2, h: .65}});
    poleMast(m, 2.2, 0, d + 2.3, 2.8, T.white, {yard: 1.6, scanner: 1.1, r: .09}); m.post(.9, 1.2, .16, 1.1, T.stack, d + 2.3, 5);
    m.post(6.9, 0, .16, .7, T.dark, y(6.9), 5); m.box(7.6, 0, .7, 1, .4, T.dark, y(7.6));
    cabinAccess(m, .41, 0, d+.11, T.white, {lean:.2/2.3});
    // A shallow visor above the windows and access along the cabin sides.
    m.house(.52, 5.08, 1.92, d + 2.26, .16, T.white, {cut: .4, top: T.roof});
    for (const s of [-1, 1]) {
      m.box(2.92, s * 1.87, 4.7, .12, .12, side, d + .26);
      lifeRing(m, 3.81, s * 1.87, d + .818, T.cream, .4);
      sideDoor(m, 1.36, s * 1.888, d + .14, T.white, 1.82, s, .2/2.3);
      railing(m, 1, 4.64, s * 1.8, d + 2.42, T.white, 1.83);
    }
    vent(m, 3.6, -.57, d + 2.42, 1.14, 1.26, shade(T.roof, .72), .24);
    if (spheres) {
      // the rack: two inclined rails on a frame, three mines on each, a tipping chute at the transom
      for (const z of [-.95, .95]) { m.box(-5.2, z, 6.6, 1.5, .18, tone(0xb9bdb7, .9, .5), d + .5); for (const dz of [-.62, .62]) m.box(-5.2, z + dz, 6.6, .1, .5, tone(0x5a6066, .9, .5), d + .5); }
      for (const z of [-.95, .95]) for (let i = 0; i < 3; i++) m.ball(-3.2 - i * 1.9, d + 1.3, z, .62, tone(0x111214, .9, .4), 1);
      m.box(-8.7, 0, .5, 3.6, .5, tone(0x5a6066, .9, .5), d + .3);
      m.post(-1.4, -2, .1, 2.2, T.dark, d, 4); m.tube([-1.4, d + 2.2, -2], [-3, d + 2.6, -1], .08, T.dark, 4);
    } else {
      m.post(-2.2, 0, .2, 1, T.dark, d, 6); m.box(-2.2, 0, .3, 1.4, .25, T.dark, d + .7);
      deckLine(m,-5.4,.8,y,.22,.91,T.rope);
      deckCrate(m,-6.6,-1.3,d,1.3,1,.7,tone(0x3c78a8,.5,.5));
      const drum = tone(0xb5372c,.9,.5);
      m.post(-4,-1.6,.3,.9,drum,d,9);
      m.post(-4,-1.6,.329,.067,shade(drum,.55),d+.86,9);
      m.disc(-4,-1.6,.265,shade(drum,1.36),d+.944,9);
      m.disc(-4.14,-1.6,.071,T.dark,d+.961,6);
    }
    return {L, B, deck: d};
  },
};
