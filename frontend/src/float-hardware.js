// Small steel pontoons, their rubber end cushions and floating markers.
// Fixed local meshes are packed before repetition down the whole line.
import {C, tone} from './target-core.js';
import {yard, painted, shade} from './target-shipyard.js';
import {compactKit} from './coastal-batches.js';
import {deckLight} from './hull-finish.js';

const sides = [-1,1];
const hull = tone(C.orange,.75,.5), plate = tone(0xb9581c,.75,.5);
const rubber = tone(C.black,.45,.5), steel = tone(C.dark,.8,.5);
const zinc = painted(0x878b86,steel), seal = shade(steel,.42);
const rust = painted(0x853f23,hull), worn = painted(0xe79848,hull);

function shell(m) {
  const outline = (x,z,c) => [[-x,-z+c],[-x+c,-z],[x-c,-z],[x,-z+c],
    [x,z-c],[x-c,z],[-x+c,z],[-x,z-c]];
  const bottom = outline(5.69,1.88,.268), lip = outline(5.753,1.945,.174);
  const side = outline(5.8,2,.191);
  m.face(rust,bottom.map(([x,z]) => [x,-.55,z]),[0,0,0]);
  m.prism(bottom,side,-.55,.103,rust);
  m.prism(side,side,.103,.886,hull);
  m.prism(side,lip,.886,.95,worn,hull);
  const inset = outline(5.43,1.67,.16), deck = outline(5.37,1.61,.158);
  m.prism(inset,deck,.95,1.01,rust,plate);
  for (const s of sides) {
    // The rubber blocks have shallow grooves and a painted retaining
    // strip crossing the backs. Their outer faces set the overall length.
    m.box(5.855*s,0,.113,3.6,.9,rubber,-.1);
    for (let j = -3; j <= 3; j++) {
      m.box(5.949*s,.511*j,.102,.481,.853,shade(rubber,1.71),-.074);
    }
    m.box(5.647*s,0,.187,3.44,.078,steel,.947);
    for (let i = -2; i <= 2; i++) {
      m.box(5.644*s,i*.713,.13,.12,.058,zinc,1.023);
    }
    m.box(0,s*1.827,10.978,.117,.084,hull,.95);
    for (let j = -3; j <= 3; j++) {
      const x = j*1.461;
      m.plate(x,s*1.552,1.373,.068,worn,1.039);
      m.plate(x,s*1.826,.55,.107,worn,1.047);
    }
    m.plate(.762*s,0,.038,3.112,rust,1.036);
    m.plate(3.71*s,0,.038,3.112,rust,1.036);
    for (const j of [-3,-1,1,3]) m.box(j*1.318,s*1.986,.112,.028,.677,rust,.156);
  }
}

function fittings(m) {
  for (const s of sides) {
    const x = 4.6*s;
    m.box(x,0,.805,.784,.127,steel,.997);
    m.post(x,0,.199,.28,steel,1.111,12);
    m.post(x,0,.245,.076,zinc,1.374,12);
    m.disc(x,0,.152,seal,1.457,12);
    const offset = 2.6*s;
    m.box(offset,0,1.137,1.128,.067,seal,1.009);
    m.box(offset,0,1.067,1.058,.067,steel,1.068);
    m.plate(offset,0,.871,.868,shade(steel,1.34),1.155);
    for (const u of sides) {
      m.box(offset+.274*u,s*.552,.199,.122,.107,zinc,1.08);
      m.plate(offset+.294*u,-s*.371,.103,.122,zinc,1.161);
    }
    m.box(offset,-s*.17,.38,.08,.063,zinc,1.136);
    // Rolled edge and scuffed chevrons beside the service panel.
    for (const u of sides) for (let j = -2; j <= 2; j++)
      m.plate(offset+j*.282,u*1.238,.121,.318,worn,1.038,.43*s);
  }
  const spar = tone(C.white,.6,.5), cap = tone(C.yellow,.7,.5);
  m.box(0,0,.569,.566,.073,rust,1.01);
  m.post(0,0,.192,.11,zinc,1.081,8);
  m.post(0,0,.137,.31,steel,1.177,8,.086);
  m.post(0,0,.09,1.201,spar,1.45,8);
  m.post(0,0,.098,.218,painted(0xe58c3c,spar),2.12,8);
  m.box(0,0,.4,.4,.062,shade(cap,.48),2.649);
  m.box(0,0,.363,.363,.187,cap,2.711);
  m.box(0,0,.4,.4,.052,shade(cap,1.22),2.898);
}

let pontoon, joint;
// 12 by 4 metres over the fenders. The deck inside the coaming
// stands just over one metre above water.
export function pontoonGeometry() {
  if (!pontoon) {
    const m = yard();
    shell(m);
    fittings(m);
    pontoon = compactKit(deckLight(m.geometry(),12,4));
  }
  return pontoon;
}

export function linkGeometry() {
  if (!joint) {
    const m = yard();
    m.tube([-.79,.25,0],[.79,.25,0],.128,steel,8);
    for (const s of sides) {
      m.box(.635*s,0,.33,.45,.3,seal,.1);
      m.box(.374*s,0,.136,.287,.28,zinc,.11);
    }
    joint = compactKit(m.geometry());
  }
  return joint;
}

// A rounded, two-part moulding with a fused seam, faded shoulder
// band and a recessed stopper. One profile serves a whole net.
export function buoyGeometry(radius, color) {
  const m = yard(), orange = tone(color,.9,.5);
  const base = shade(orange,.69), seam = shade(orange,.81);
  const stripe = painted(0xefcb96,orange), seal = painted(0x604026,orange);
  const profile = [[.102,-.75,base],[.714,-.439,base],[.954,.054,base],
    [.97,.182,orange],[1,.196,seam],[1,.283,seam],[.974,.3,orange],
    [.893,.637,orange],[.836,.745,stripe],[.65,.956,orange],
    [.346,1.104,orange],[.175,1.133,seam]];
  const steps = 16;
  const row = (r,y) => Array.from({length:steps},(_,i) => {
    const a = i * Math.PI * 2 / steps;
    const c = Math.cos(a), s = Math.sin(a), f = (y-.25)/r, k = 1/Math.hypot(1,f);
    return {p:[radius*r*c,radius*y,radius*r*s], n:[c*k,f*k,s*k]};
  });
  let prev;
  for (const [r,y,tint] of profile) {
    const next = row(r,y);
    if (!prev) m.face(base,next.map(v => v.p),[0,0,0]);
    else for (let j = 0; j < steps; j++) {
      const k = (j+1)%steps;
      const a = prev[j], b = prev[k], c = next[k], d = next[j];
      m.quad(tint,a.p,b.p,c.p,d.p,[a.n,b.n,c.n,d.n]);
    }
    prev = next;
  }
  m.post(0,0,radius*.205,radius*.12,seal,radius*1.112,10);
  m.post(0,0,radius*.142,radius*.024,orange,radius*1.226,8);
  return compactKit(deckLight(m.geometry(),radius*2,radius*2));
}
