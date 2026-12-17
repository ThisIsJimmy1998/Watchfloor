// Living and working spaces on the fictional offshore platform. Everything
// here shares one local frame and the static mesh of the main deck.
import {painted, shade} from './target-shipyard.js';
import {deckSteps, hawser, lifeRing, mooringBitts, sideDoor, vent} from './ship-outfit.js';

const sides = [-1, 1], tau = Math.PI * 2;

// Flanged pile sleeves, the trestle under the working deck and the low
// boat landing. Keep the wet strip dark on the seaward faces.
function trestle(m, deck, pile, steel) {
  const ochre = shade(pile, .72), damp = painted(0x615338, pile), dark = shade(steel, .28);
  for (const z of [-18, 18]) {
    for (const x of [-18, 0, 18]) {
      m.post(x, z, 1.3, deck + 5, pile, -5, 24);
      m.post(x, z, 1.351, 3.04, damp, -2, 20);
      for (const y of [1.05, 3.1, 8.14, deck - 1.16]) {
        m.post(x, z, 1.398, .5, ochre, y, 16);
        m.post(x, z, 1.508, .11, pile, y + .45, 16);
      }
      for (const s of sides) m.tube([x, deck - 3.11, z], [x + s * 3.51, deck - .19, z], .274, steel, 6);
    }
    for (const x of [-18, 0]) {
      for (const y of [3.6, 8.59]) m.tube([x, y, z], [x + 18, y, z], .42, pile, 10);
      for (const s of sides) m.tube([x + 9 + s * 8.4, 3.62, z], [x + 9 - s * 8.4, 8.6, z], .24, ochre, 6);
    }
    m.box(0, z, 43, 2, 1.23, dark, deck - 1.23);
  }
  for (const x of [-18, 18]) {
    for (const y of [3.6, 8.59]) m.tube([x, y, -18], [x, y, 18], .454, pile, 10);
    for (const s of sides) {
      m.tube([x, 1.15, s * 18], [x, deck, 0], .32, ochre, 8);
      m.tube([x, deck, s * 18], [x, 3.6, 0], .31, pile, 8);
    }
  }
  for (let j = -4; j <= 4; j++) {
    m.box(4.84 * j, 0, .51, 43, .98, shade(steel, .62), deck - .98);
    m.box(4.84 * j, 0, 1.04, 43, .18, dark, deck - 1.12);
  }

  m.box(6, 23.5, 12, 3, .5, dark, 1.6);
  m.plate(6, 23.5, 11.81, 2.72, steel, 2.117);
  for (let j = 0; j < 12; j++) m.plate(.5 + j, 24.69, .57, .29, pile, 2.136, .34);
  for (let j = 0; j < 7; j++) {
    const x = .55 + j * 1.81;
    m.post(x, 24.67, .31, 3.15, dark, -.76, 10);
    m.post(x, 24.67, .325, .16, painted(0x39342d, steel), .39, 10);
  }
  for (const x of [1.2, 11.3]) {
    m.post(x, 22.42, .32, 11.37, pile, 1.49);
    m.tube([x, 2.13, 22.42], [x < 5 ? 0 : 18, 3.6, 18], .23, ochre, 8);
    m.tube([x, 9.13, 22.42], [x, deck + .6, 19.4], .18, steel, 6);
    mooringBitts(m, x, 23.4, 2.129, dark, .65);
  }
  for (const x of [5.55, 6.51]) m.post(x, 22.26, .09, 13.5, pile, 2.1);
  for (let i = 1; i <= 38; i++) {
    const y = 2.12 + i * .317;
    m.tube([5.55, y, 22.26], [6.51, y, 22.26], .073, steel, 5);
  }
  for (const y of [4.2, 8.52, 12.72]) {
    if (y < deck) m.tube([1.2, y, 22.07], [11.3, y, 22.07], .235, ochre, 6);
    for (const x of [5.55, 6.51]) m.tube([x, y, 22.26], [x, y, 21.88], .102, pile, 5);
  }
  // Hoops and back straps on the exposed ladder. Its first and last
  // metres stay clear of the edge rails and the mooring deck.
  const loop = (i, y) => [6.03 + .53 * Math.cos(i*tau/16), y, 22.26 + .86 * Math.sin(i*tau/16)];
  for (let j = 0; j <= 7; j++) {
    const y = 4.64 + 1.36 * j;
    for (let i = 0; i < 8; i++) m.tube(loop(i,y),loop(i+1,y),.039,pile,4);
  }
  for (const i of [2,4,6]) m.tube(loop(i,4.64),loop(i,14.16),.037,steel,4);
  edgeRail(m, .55, 22.22, 5.52, 22.22, 2.13, pile);
  edgeRail(m, 6.51, 22.22, 11.47, 22.22, 2.13, pile);
  lifeRing(m, 8.38, 22.31, 2.84, steel);
}

function edgeRail(m, x0, z0, x1, z1, y, colour) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2.52);
  const point = (t, h) => [x0 + (x1 - x0) * t, y + h, z0 + (z1 - z0) * t];
  for (const h of [.53, 1.08]) m.tube(point(0,h), point(1,h), .063, colour, 6);
  for (let j = 0; j <= n; j++) m.tube(point(j/n,0), point(j/n,1.1), .058, colour, 5);
}

function cargo(m, x, z, y, l, colour) {
  const h = 2.6, w = 2.4, rim = shade(colour, 1.51), fold = shade(colour, .59);
  m.box(x, z, l, w, h, colour, y);
  const n = Math.floor(l / .4);
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * (l - .43) / n;
    m.plate(u, z, .17, w - .26, fold, y + h + .029);
    for (const s of sides) m.box(u, z + s * 1.18, .12, .148, h - .25, rim, y + .134);
  }
  for (const s of sides) {
    const u = x + s * (l * .5 - .09);
    m.box(u, z, .21, w + .046, h + .052, rim, y);
    for (const edge of [-.84, -.22, .22, .84])
      m.post(u + .124 * s, z + edge, .039, h * .93, painted(0xb0ac98, colour), y + h * .035, 5);
  }
}

function lockers(m, y, white, steel, dark, pile) {
  const top = y + 6.4;
  m.box(-9, -8, 18, 13, 6.4, white, y);
  m.box(-9, -8, 18.28, 13.31, .23, shade(steel, .75), top);
  const roof = top + .23;
  m.plate(-9, -8, 17.8, 12.82, shade(white, .64), roof + .022);
  m.house(-16.5, -11.5, 4.5, roof, 2.6, shade(white, .91), {z:-8, cut:.21, top:steel});
  // Twin air conditioning units over the crew accommodation. Each
  // cylinder sits in a raised curb with three shallow fan guards.
  const motor = shade(steel,.52), recess = shade(dark,.74);
  for (const x of [-15.04, -13.1]) {
    m.box(x,-8.07,1.68,5.8,.33,white,roof+2.6);
    for (const z of [-10.01,-8.07,-6.13]) {
      m.post(x,z,.77,.18,steel,roof+2.93,16);
      m.disc(x,z,.665,recess,roof+3.13,16);
      for (let i = 0; i < 6; i++) {
        const a = i*tau/6;
        m.plate(x + .36*Math.cos(a), z + .36*Math.sin(a), .49, .145, motor, roof+3.145, .29-a);
      }
      m.post(x,z,.15,.1,white,roof+3.11);
      m.ring(x,z,.487,.525,steel,roof+3.19,16);
      for (const a of [0, tau/4]) m.plate(x,z,1.43,.067,steel,roof+3.192,a);
    }
  }
  for (const z of [-12.9, -3.08]) {
    for (const x of [-9.3, -5.96, -2.51]) vent(m, x, z, roof, 2.46, 1.31, white);
  }
  for (let i = 0; i < 3; i++) {
    const z = -6.78 - i * 1.11;
    m.tube([-12.07,roof+.37,z],[-6.05,roof+.37,z],.26, steel, 8);
    m.tube([-2.21,roof+.37,z],[-6.05,roof+.37,z],.14, dark, 8);
    m.post(-2.21,z,.14,.44,dark,roof,8);
  }
  for (const dx of [-9.76, -6.73, -3.44]) m.box(dx, -7.85, .37, 4.3, .15, dark, roof);
  for (const z of [-14.54,-1.46]) {
    const s = z < -8 ? -1 : 1;
    for (const h of [.33, 3.14, 6.13]) m.box(-9, z, 18.18, .17, .21, shade(steel, .77), y + h);
    for (const x of [-16, -12.69, -9.23, -5.96, -2.62]) {
      for (const h of [1.24, 4.18]) {
        m.box(x, z, 1.65, .18, 1.21, dark, y + h);
        m.box(x, z + s * .106, 1.46, .054, .85, painted(0x455e6c, dark), y + h + .192);
        m.box(x, z + s * .18, 1.89, .42, .1, white, y + h + 1.23);
        m.box(x, z + s * .149, .077, .047, .99, white, y + h + .11);
      }
      if (s < 0 || x < -6) m.post(x + 1.46, z + s * .09, .075, 6.4, steel, y, 6);
    }
    if (s < 0) edgeRail(m, -17.81, z, -.28, z, roof, pile);
    else {
      edgeRail(m, -17.81, z, -8.11, z, roof, pile);
      edgeRail(m, -7.01, z, -.28, z, roof, pile);
    }
  }
  for (const x of [-18.06, .06]) {
    const s = x < -9 ? -1 : 1;
    for (const z of [-13.23,-10.68,-8,-5.34,-2.7]) {
      for (const h of [1.24, 4.18]) {
        m.box(x, z, .17, 1.52, 1.22, dark, y + h);
        m.box(x + s * .101, z, .071, 1.27, .88, painted(0x385464, dark), y + h + .18);
        m.box(x + s * .155, z, .31, 1.88, .085, white, y + h + 1.22);
      }
    }
    edgeRail(m, x, -14.35, x, -1.67, roof, pile);
  }
  // A service gallery along the sunlit face and stairs at one end.
  m.box(-9, -.68, 18.2, 1.56, .19, steel, y + 3.03);
  edgeRail(m, -17.84, -.013, -5.31, -.013, y + 3.22, pile);
  edgeRail(m, -4.22, -.013, -.13, -.013, y + 3.22, pile);
  for (const x of [-7.97, -7.15]) {
    m.post(x, -.95, .059, 4.48, pile, y + 3.22, 6);
    for (const h of [4.55,6.49]) m.tube([x,y+h,-.95], [x,y+h,-1.52], .06, steel, 5);
  }
  for (let i = 1; i <= 10; i++) {
    const h = y + 3.22 + .325 * i;
    m.tube([-7.97,h,-.95], [-7.15,h,-.95], .049, steel, 4);
  }
  for (const x of [-17.55,-14.56,-11.18,-7.66,-4.32,-1.74]) {
    m.tube([x, y + 1.28, -1.52], [x, y + 3.1, -.16], .098, steel, 5);
  }
  deckSteps(m, 1.9, .86, y, -6.27, 3.22, steel, 1.24);
  m.box(-4.75,.59,1.16,1.47,.21,steel,y+3.01);
  edgeRail(m,-5.24,1.38,-5.24,-.016,y+3.22,pile);
  for (const h of [3.75,4.26]) m.tube([-5.24,y+h,1.38],[-4.37,y+h,1.48],.063,pile,6);
  m.tube([-5.23,y+.46,-1.52],[-5.23,y+3.08,1.11],.095,steel,5);
  lifeRing(m,-12.45,.122,y+3.87,steel,.5);
  sideDoor(m,-1.04,-1.42,y+.17,white,1.95,1);
  sideDoor(m,-4.1,-1.42,y+3.24,white,1.95,1);
}

function pad(m, top, steel, white, dark, pile) {
  const y = top + 4.6;
  const deck = painted(0x4b6060, steel);
  // Cantilever above the two containers. Long diagonal knees continue
  // to the corner where the main deck ends, under the panel beams.
  for (const x of [14.52, 18.4, 21.39]) {
    for (const z of [-16.28, -21.37]) {
      m.post(x, z, .29, 3.95, steel, top, 8);
      m.box(x, z, .94, .94, .19, dark, top);
    }
    m.tube([x,top+.14,-21.37],[x,y-.75,-33.17],.23,shade(steel,.87),5);
  }
  for (const z of [-14.4, -18.4, -22.4]) {
    m.tube([21.39,top+.14,z < -19 ? -21.37 : -16.28],[33.17,y-.75,z],.23,shade(steel,.87),5);
  }
  for (const a of [14.4, 18.4, 22.4, 26.4, 30.4, 33.44]) {
    m.box(a,-24,.28,19.5,.46,steel,y - 1.08);
    m.box(24,-a,19.5,.28,.46,steel,y - 1.08);
  }
  m.tube([21.49,top,-21.49],[33.54,y-.9,-33.54],.28,steel,6);
  m.box(24,-24,20,20,.6,deck,y - .6);
  m.box(24,-24,20,.24,.23,steel,y-.73);
  // Inset line, perimeter drain and rail teeth, leaving the central
  // painted ring and letter free of seams.
  for (const s of sides) {
    m.plate(24,-24 + s*9.46,19.13,.19,white,y+.05);
    m.plate(24+s*9.46,-24,.19,19.13,white,y+.05);
    for (let i = -9; i <= 9; i++) {
      const c = (i + 9) % 2 ? pile : dark;
      m.plate(24+i,-24+s*9.83,.97,.32,c,y+.027);
      m.plate(24+s*9.83,-24+i,.32,.97,c,y+.027);
    }
    for (let i = -3; i <= 3; i++) {
      for (const [x,z] of [[24 + i*2.9,-24 + s*9.38],[24+s*9.38,-24 + i*2.9]]) {
        m.post(x,z,.128,.153,dark,y+.02);
        m.post(x,z,.096,.12,white,y+.173);
      }
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = (i + .5) * tau / 24;
    m.plate(24 + Math.cos(a)*8.34, -24 + Math.sin(a)*8.34, .17,.55,pile,y+.05,-a);
  }
  m.ring(24,-24,6.4,7.2,white,y+.053,64);
  for (const side of sides) m.plate(24+1.7*side,-24,.8,5,white,y+.038);
  m.plate(24,-24,3.4,.8,white,y+.038);
  deckSteps(m,7.71,-18.51,top,6.48,4.6,steel,1.43);
}

function freightCrane(m, top, pile, steel, dark) {
  const orange = painted(0xe69323, pile), shadow = shade(pile,.67), cable = shade(dark,.53);
  m.box(-18,12,1.5,1.52,.2,shadow,top);
  for (const dx of sides) for (const dz of sides) m.post(-18+.632*dx,12+.632*dz,.09,.27,steel,top,6);
  m.post(-18,12,.71,2.79,pile,top,16);
  m.post(-18,12,.71,.51,pile,top+2.79,16,1.1);
  m.post(-18,12,1.1,3.7,pile,top+3.3,16);
  for (const height of [3.32,5.42,6.45]) {
    m.post(-18,12,1.25,.2,shadow,top+height,16);
    m.post(-18,12,1.29,.09,steel,top+height+.18,16);
  }
  m.post(-18,12,2.42,.21,dark,top+6.72,24);
  m.box(-18,12,3.2,3,2.61,pile,top+6.91);
  m.box(-16.86,12.08,1.68,3.43,1.81,orange,top+7.1);
  for (const s of sides) {
    const z = 12+s*1.54;
    for (let j = -2; j <= 2; j++) m.box(-16.71+.221*j,z+s*.211,.134,.063,1.18,dark,top+7.47);
  }
  m.box(-19.54,13.39,1.73,1.71,2.37,orange,top+7.18);
  m.box(-19.54,13.39,1.83,1.79,1.24,painted(0x2e4452,steel),top+8.12);
  m.box(-19.54,13.39,1.98,1.94,.19,pile,top+9.54);
  for (const s of sides) for (const u of sides)
    m.post(-19.54 + s*.89,13.39 + u*.86,.08,1.49,pile,top+8.09,5);

  for (const s of sides) m.post(-19.54+.33*s,14.29,.054,1.47,orange,top+8.1,5);
  m.post(-20.44,13.39,.066,1.49,orange,top+8.09,5);
  m.box(-20.44,13.39,.093,1.76,.079,orange,top+8.43);

  // Open lattice jib, its four chords sharing a set of diagonal webs.
  const point = (t, s, h) => [
    -18.47 - 18.31*t, top + 8.89 + t*7.35 + h*(.7-.31*t),
    11.56 - 5.84*t + s*(.7-.34*t),
  ];
  for (const s of sides) for (const h of sides)
    m.tube(point(0,s,h),point(1,s,h),.104,pile,6);
  for (let j = 0; j < 10; j++) {
    const a = j/10, b = (j+1)/10, u = j % 2 ? 1 : -1;
    for (const s of sides) {
      m.tube(point(a,s,1),point(a,s,-1),.058,orange,4);
      m.tube(point(a,s,u),point(b,s,-u),.077,orange,4);
      m.tube(point(a,u,s),point(b,-u,s),.062,shadow,4);
    }
  }
  for (const s of sides) {
    const up = [-17,top+14.22,12+.69*s];
    m.tube([-19,top+9.43,12+1.01*s],up,.137,pile,6);
    m.tube([-16.6,top+9.43,12+1.01*s],up,.137,pile,6);
    m.tube(up,point(.53,s,1),.045,cable,5);
    m.tube(up,point(1,s,1),.058,cable,5);
    m.tube(point(1,s,0),[-36.78,top+8.37,5.72+s*.183],.052,cable,4);
  }
  m.tube([-17,top+14.22,11.31],[-17,top+14.22,12.69],.18,orange,6);
  m.tube(point(1,-1,.39),point(1,1,.39),.27,shadow,10);
  m.box(-36.78,5.72,.51,.61,.84,orange,top+7.68);
  const hook = [-36.78,top+7.15,5.72];
  m.tube([-36.78,top+7.69,5.72],hook,.107,cable,6);
  m.tube(hook,[-36.42,top+7.14,5.72],.107,cable,6);
  m.tube([-36.42,top+7.14,5.72],[-36.33,top+7.43,5.72],.085,cable,6);
}

function stores(m, y, white, steel, dark, pile) {
  for (const x of [-6, -1]) {
    m.post(x,15,2,3.4,white,y,24);
    m.post(x,15,2.05,.14,dark,y+3.31,24);
    m.post(x,15,2.03,.43,steel,y+3.44,24,.38);
    m.post(x,15,.42,.22,dark,y+3.79,12);
    for (const h of [.34,1.9]) m.post(x,15,2.044,.129,steel,y+h,24);
    for (const s of sides) m.post(x+s*.4,17.21,.048,3.78,pile,y,6);
    for (let i = 0; i < 11; i++) {
      const h = y + .28 + i*.32;
      m.tube([x-.4,h,17.21],[x+.4,h,17.21],.043,steel,4);
    }
    m.tube([x,y+1.17,13.19],[x,y+1.17,11.67],.17,steel,8);
  }
  m.tube([-6,y+1.17,11.67],[4,y+1.17,11.67],.17,steel,8);
  for (const x of [-5, -.2, 3.76]) {
    m.post(x,11.67,.161,.97,dark,y,8);
    m.box(x,11.67,.64,.7,.17,steel,y+.88);
  }
  m.post(4,11.67,.31,1.38,steel,y,10);
  m.post(4,11.67,.154,.49,dark,y+1.33);
  m.ring(4,11.67,.31,.49,painted(0xad3f21,steel),y+1.84,18);
  for (const s of sides) m.tube([4,y+1.83,11.67],[4+.43*s,y+1.83,11.67],.035,dark,4);
  for (let j = 0; j < 5; j++) {
    const x = 12.6+j*1.53, height = j === 1 ? 2 : 1;
    for (let i = 0; i < height; i++) {
      const floor = y+1.31*i;
      m.box(x,16,1.45,2.29,1.29,steel,floor);
      m.plate(x,16,1.31,2.17,painted(0xb48e59,steel),floor+1.322);
      for (const dx of sides) m.plate(x+dx*.44,16,.096,2.19,dark,floor+1.347);
    }
  }
  hawser(m,-12.41,7.48,y,1.76,.89,steel,painted(0x886c4c,steel));
  hawser(m,-8.67,7.48,y,1.76,.87,steel,painted(0x5b7069,steel));
  for (let i = 0; i < 7; i++) {
    const z = 1.13 + i*.61;
    m.tube([8.71,y+.43,z],[18.63,y+.43,z],.277,i % 2 ? steel : white,8);
    m.tube([8.684,y+.43,z],[8.77,y+.43,z],.231,dark,8);
  }
  for (const x of [9.82,13.53,17.84]) {
    m.box(x,2.97,.44,4.76,.17,dark,y);
    m.box(x,2.97,.23,4.13,.069,pile,y+.69);
  }
}

export function workingDeck(m, deck, top, {steel, pile, grating, white, dark}) {
  trestle(m, deck, pile, steel);
  m.box(0,0,44,44,2.4,grating,deck);
  for (const s of sides) {
    for (const h of [.16,1.96]) {
      m.box(22*s,0,.19,44,.24,steel,deck+h);
      m.box(0,22*s,44,.19,.24,steel,deck+h);
    }
    for (let i = -7; i <= 7; i++) {
      m.box(22*s,i*2.98,.26,.25,2.11,steel,deck+.12);
      m.box(i*2.98,22*s,.25,.26,2.11,steel,deck+.12);
    }
  }
  const deckPaint = painted(0x717c77,grating);
  for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) {
    const k = .82 + .18 * (.5 + .5 * Math.sin(i*29.53 + j*17.11));
    m.plate((i+.5)*5.5,(j+.5)*5.5,5.46,5.46,shade(deckPaint,k),top+.028);
  }
  for (const x of [-20.96,3.65,5.82,20.96]) m.plate(x,0,.18,41.97,pile,top+.063);
  for (const z of [-20.96,20.96,-4.26,-2.14])
    m.plate(z>-6 && z<0 ? 12.58 : 0,z,z>-6 && z<0 ? 16.83 : 41.97,.16,pile,top+.064);
  for (const x of [-21.67,21.67]) edgeRail(m,x,-21.66,x,21.66,top,pile);
  edgeRail(m,-21.78,-21.66,21.78,-21.66,top,pile);
  edgeRail(m,-21.78,21.66,5.44,21.66,top,pile);
  edgeRail(m,6.66,21.66,21.78,21.66,top,pile);
  for (const x of [-16.3, -7.41, 14]) lifeRing(m,x,21.78,top+.67,steel,.51);
  lockers(m,top,white,steel,dark,pile);
  stores(m,top,white,steel,dark,pile);
  cargo(m,12,-14,top,12.2,painted(0x2e6a83,white));
  cargo(m,12,-11,top,12.2,painted(0x9a3b32,white));
  cargo(m,-17,14,top,6,painted(0x8a7a55,white));
  pad(m,top,steel,white,dark,pile);
  freightCrane(m,top,pile,steel,dark);
}
