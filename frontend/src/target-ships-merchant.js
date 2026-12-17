// Merchant and working ships for the target scenes, in metres: the ferry, hospital ship, bulk carrier and tanker
// an analyst must tell from warships and auxiliaries, and the working craft of a reef: cable ship, heavy-lift
// ship, cutter-suction dredger, crane barge, deck barge, survey ship and tug. Merchant paint is not navy paint:
// black or white sides over red boot-topping, red-oxide or green decks, white houses, and rust where steel works.
import {tone} from './target-core.js';
import {railing, lifeRing, sideDoor, deckSteps, vent, hawser, mooringBitts, cabinAccess, deckLine, inspectionHatch, fairlead} from './ship-outfit.js';
import {Coat, loft, shade, glazed, painted, seeded, funnel, latticeMast, poleMast, deckCrane, boat, helicopter, landingSpot, kingposts, wall, rafts, windows, rail, tyre} from './target-shipyard.js';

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
  const reach = Math.min(7, L / 2 - x - 1.8);
  const half = Math.min(3.65, h.half(x) * .54);
  m.box(x, 0, 2.6, half * 2, 1.3, paints.dark, y);
  for (const s of [-1, 1]) {
    const z = s * Math.min(half * .72, h.half(x + 2.4) * .52);
    m.post(x + 2.4, z, .6, 1, paints.dark, h.deckY(x + 2.4), 8);
    m.post(x + 2.4, z, .72, .12, paints.grey, h.deckY(x + 2.4) + .95, 8);
    const target = x + reach;
    m.tube([x + 1.31, y + .44, z], [target, h.deckY(target) + .17, s * h.half(target) * .54], .14, paints.rust, 5);
    for (const dx of [-3.5, Math.min(reach, 5)]) {
      const width = h.half(x + dx + .64);
      if (width > 1.35) m.box(x + dx, s * (width - .65), 1.4, .5, .6, paints.dark, h.deckY(x + dx));
    }
  }
}
// An accommodation block: tiers of white decks with window bands, bridge wings to the full beam, a mast above.
function accommodation(m, x0, x1, hw, y0, tiers, beam, {paint = W.white, roof = W.roof, tier = 2.8, wings = true, mast = 8, z = 0} = {}) {
  let y = y0;
  for (let i = 0; i < tiers; i++) {
    const inset = i ? .5 + i * .25 : 0, front = i === tiers - 1 ? 1 : 0;
    m.house(x0 + inset * .6, x1 - inset - front, hw - inset, y, tier, paint, {top: roof, z});
    windows(m, x0 + inset * .6, x1 - inset - front, hw - inset, y + tier * .45, W.glass, {h: tier * .26, aft: true, z});
    for (const side of [-1, 1]) {
      const end = x1 - inset - front, start = x0 + inset * .6;
      const zz = z + side * (hw - inset + .23);
      m.box((start + end) / 2, zz, end - start, .7, .24, shade(paint, .9), y + tier - .21);
      if (front) for (let j = 0; j < 4; j++) {
        const point = k => [start + k / 4 * (end - start), y + tier, zz + .19 * side];
        rail(m, point(j), point(j + 1), paint, j === 3);
      }
    }
    y += tier;
  }
  const xb = x1 - (tiers - 1) * .75 - 1;
  if (wings) for (const s of [-1, 1]) {
    // The enclosed end of each wing is supported by diagonal knee braces.
    const inner = hw - .5 - .25 * (tiers - 1), edge = z + s * (beam - .15);
    const a = y - tier, walk = z + s * inner;
    m.box(xb - 2.2, z + s * (inner + beam) / 2, 3.44, beam - inner, .3, paint, a);
    m.box(xb - 2.2, edge, 3.4, .25, 1.1, paint, a + .3);
    for (const x of [xb - .59, xb - 3.81]) {
      m.tube([x, a - 2, walk], [x, a + .04, edge], .139, paint, 4);
      rail(m, [x, a + .3, walk], [x, a + .3, edge], paint);
    }
    lifeRing(m, xb - 2.18, edge + .161 * s, a + .86, paint);
    vent(m, xb - 1.86, z + s * (inner - 1.66), y, 2.05, 1.75, shade(roof, .8), .68);
    m.box(xb - 1.35, z + s * (beam - .48), .62, .6, .93, shade(roof, .73), a + .3);
  }
  if (mast) { poleMast(m, xb - 4, z, y, mast, paint, {yard: 5, scanner: 3}); m.dome(xb - 7, z + 2, .8, tone(0xe2e4e0, .7, .55), y); }
  return y;
}

// Multiple rows of private cabins. At a distance these read as long bands
// of glass. At closer range each bay has its own mullion, sill and blind.
function cabinBand(m, x, z, y, len, height) {
  const s = Math.sign(z), n = Math.round(len / 2.42);
  const pane = (x0, x1, bottom, h, paint, step) => {
    const zz = z + s * step;
    m.face(paint, [[x0, bottom, zz], [x1, bottom, zz], [x1, bottom + h, zz], [x0, bottom + h, zz]], [x, bottom, 0]);
  };
  for (let i = 0; i < n; i++) {
    const x0 = x + len * (i / n - .5), x1 = x0 + len / n;
    const room = Math.sin(i * 7.5987 + y * 86.73 + s);
    const inset = (i % 7 === 0 ? .48 : .18);
    pane(x0 + inset, x1 - .15, y, height, room > .97 ? W.stain : glazed(W.glass), .02);
    pane(x0 + inset, x1 - .15, y + height * .76, height * .24,
      room > .69 ? W.hatch : painted(room > .46 ? 0x587280 : 0x415968, W.glass), .049);
  }
  m.box(x, z, len, .18, .117, W.cream, y - .107);
}


// Work in the frame of a transverse bulkhead. Local y=0 is the bottom
// of this tier. The bridge above it can rake inwards by several metres,
// so fittings at sill and lintel have distinct longitudinal positions.
function bulkhead(m,x,y,sign=1,lean=0) {
  const point = (z,v,offset) => [x+sign*(offset-v*lean),y+v,z];
  const rect = (z,v,w,h,paint,offset=.052) => {
    const a=z-w*.5, b=z+w*.5;
    m.face(paint,[point(a,v,offset),point(b,v,offset),point(b,v+h,offset),point(a,v+h,offset)],
      [x-sign*8,y,z]);
  };
  function row(v,span,count,h=.91,z=0) {
    const pitch=span/count;
    rect(z,v-.141,span+.14,.143,W.hatch);
    rect(z,v+h,span+.28,.115,W.cream);
    for (let i=0; i<count; i++) {
      const u=z+span*((i+.5)/count-.5), width = pitch*.756;
      rect(u,v,width,h,glazed(W.glass));
      rect(u,v+h*.74,width,h*.266,i%5===1 ? W.hatch : painted(0x526879,W.glass),.075);
    }
  }
  function grille(z,v,w,h) {
    rect(z,v,w,h,W.dark);
    for (let i=0;i<6;i++) rect(z,v+h*(i+.21)/6,w-.165,h*.084,W.roof,.09);
  }
  return {rect,row,grille};
}
// Overhead falls and stays either side of a covered boat on a promenade.
function davits(m, x, z, y) {
  const s = Math.sign(z);
  m.box(x, z, 8, 1.9, .32, W.grey, y);
  for (const xx of [x - 3.1, x + 3.1]) {
    const root = [xx, y, z - s * 1.64], shoulder = [xx, y + 2.54, z - s * 1.52];
    const tip = [xx, y + 3.1, z + s * .14];
    m.tube(root, shoulder, .142, W.cream, 4);
    m.tube(shoulder, tip, .142, W.cream, 4);
    m.tube(tip, [xx, y + .96, z + s * .14], .046, W.dark, 3);
  }
}


// Recessed fairleads and streaks under a merchantman's after rail.
// Follow the transom's rake at each height so the marks never stand
// clear of a steeply sloping plate or disappear below the waterline.
function merchantStern(m, h, paint, hatch) {
  const x = -h.L / 2, deck = h.deckY(x), half = h.half(x);
  const raised = (z,y,offset) => [h.shell(x, y / deck, 1)[0] - offset, y, z];
  const runoff = painted(0x71412a, paint), worn = painted(0x544942, paint);
  const deep = painted(0x10151b, paint), lip = painted(0xb5ab95, paint);
  for (const s of [-1, 1]) {
    const z = s * half * .73, y = deck + .56;
    const oval = (w,b,coat,offset) => {
      const corners = Array.from({length:10}, (_,i) => {
        const a = (i+.5)*Math.PI*.2;
        return [x-offset,y+Math.cos(a)*b,z+Math.sin(a)*w];
      });
      m.face(coat,corners,[x+1,y,z]);
    };
    oval(.87,.425,worn,.045);
    oval(.77,.34,lip,.077);
    oval(.68,.27,deep,.103);
    for (let i=0; i<4; i++) {
      const a=z+s*(i*.321-.55), b=a+s*.087, d=deck*(.54+.27*Math.sin(i*4.3+s*3.4));
      const top=deck-.11*(i%3);
      const w=.09+.026*i;
      m.face(i%3 ? runoff : worn,[raised(a-w,top,.016),raised(a+w,top,.016),
        raised(b+.015,d,.016),raised(b-.015,d,.016)],[x+6,deck,0]);
    }
    // White paint at the water has faded and chipped along the lower ticks.
    for (let j=0; j<9; j++) {
      const a = .38 + .29*j, z = s*half*.51, w = j%3 === 2 ? .41 : .22;
      m.face(j<3 ? worn : lip, [raised(z,a,.046),raised(z+w*s,a,.046),
        raised(z+w*s,a+.083,.046),raised(z,a+.083,.046)],[x+6,a,0]);
    }
    const edge = s * half * .4;
    m.face(worn, [raised(edge-.29,deck-.3,.044),raised(edge+.29,deck-.3,.044),
      raised(edge+.11,deck-1.93,.044),raised(edge-.07,deck-1.93,.044)],[x+6,deck,0]);
    m.face(deep,[[x-.053,deck+.07,edge-.41],[x-.053,deck+.07,edge+.41],
      [x-.053,deck+.29,edge+.41],[x-.053,deck+.29,edge-.41]],[x+2,deck,0]);
  }
  // Ribbed coaming and pale clips on the after hatch.
  const coaming = x + 3.1;
  m.box(coaming,hatch,2.4,6,1.2,W.dark,deck);
  m.plate(coaming,hatch,2.19,5.72,W.steel,deck+1.22);
  for (let i=-2; i<=2; i++) m.plate(coaming,hatch+i*.99,2.14,.12,W.dark,deck+1.24);
  for (const s of [-1,1]) for (const end of [-1,1])
    m.plate(coaming+s*1.02,hatch+end*2.63,.27,.261,W.stain,deck+1.284);
}

// Shelves under the two wing boats and a compact enclosed boat on
// the after slip. The cradles actually join the accommodation block.
function merchantBoats(m,aft,y,offset,r,slip,half) {
  const z = Math.abs(slip), x = aft+offset;
  for (const s of [-1,1]) {
    boat(m,x,s*r,y+5.6,7,W.orange);
    m.box(x,s*(r-.73),7.1,4.42,.241,W.roof,y+5.36);
    for (const dx of [-2.48,2.48]) {
      const post = x+dx;
      m.tube([post,y+3.53,s*(r-3.07)],[post,y+5.4,s*(r+1.14)],.173,W.white,4);
      m.tube([post,y+5.51,s*(r-1.89)],[post,y+8.05,s*(r-.71)],.112,W.cream,4);
    }
    vent(m,aft+8,s*(z+1.55),y,3,2,W.cream,2.2);
  }
  // Taper the enclosed boat toward the slip, with a black rubbing
  // strip, a row of small lights and contrasting top panels.
  const along = (u,v,w) => [aft+2.7+u*.91-w*.414,y+3.9+u*.414+w*.91,slip+v];
  let last;
  for (const [u,r] of [[-3.71,.18],[-2.63,1.04],[1.6,1.19],[3.63,.84]]) {
    const row = Array.from({length:8},(_,i) => {
      const a=(i+.5)*Math.PI/4;
      return along(u,r*Math.sin(a),r*Math.cos(a));
    });
    if (last) for (let i=0; i<8; i++) {
      const j=(i+1)%8;
      const tint = i===3 ? shade(W.orange,.62) : W.orange;
      m.face(tint,[last[i],last[j],row[j],row[i]],along(0,0,0));
    }
    if (!last || u>3) m.face(W.orange,row,along(0,0,0));
    last=row;
  }
  const panel = (side,a,b,tint) => {
    const point = (u,v) => {
      const r = 1.04 + .15*(u+2.63)/4.23;
      // Tangent to the sloping octagonal face at the local radius.
      const w = r*(Math.sin(Math.PI/8)+Math.cos(Math.PI/8))+.053-v;
      return along(u,side*v,w);
    };
    m.face(tint,[point(a,.506),point(a,.99),point(b,.99),point(b,.506)],along(0,0,0));
  };
  for (const s of [-1,1]) {
    for (let j=0; j<3; j++) panel(s,-.877+j*.797,-.267+j*.797,glazed(W.glass));
    const foot = along(-2.86,s*.789,-1.04), head = along(3.21,s*.789,-1.04);
    m.tube(foot,head,.152,W.grey,4);
    m.tube([aft+2.3,y,slip+s*.79],head,.172,W.steel,4);
    m.tube([aft+2.3,y,slip+s*.79],foot,.172,W.steel,4);
  }
  for (const side of [-1,1]) {
    const z = side*half;
    const rect = (h,w,high,p,offset) => {
      const point = (a,b) => [aft+8.83+a,y+h+b,z+side*offset];
      m.face(p,[point(-w/2,0),point(w/2,0),point(w/2,high),point(-w/2,high)],[aft+8,y,0]);
    };
    rect(4.76,4.2,1.87,W.dark,.06);
    for (let j=0; j<7; j++) rect(4.84+.243*j,4.037,.131,W.roof,.105);
    rect(1.29,5.7,.125,W.stain,.062);
  }
  const wall = bulkhead(m,aft+4.5,y,-1);
  wall.row(6.09,10.1,5);
  for (const s of [-1,1]) wall.grille(s*3.66,2.64,3.47,1.71);
  wall.rect(0,.23,1.57,2.45,W.stain);
  wall.rect(0,.33,1.33,2.26,W.cream,.094);
  wall.rect(0,1.69,.863,.589,glazed(W.glass),.128);
}

// A corrugated twenty-foot van. The pressing continues across the
// roof. The end is a pair of plain doors with hinges and locking bars.
function deckVan(m,x,z,y,paint,{length=6.1,width=2.44,height=2.6}={}) {
  const a=length*.5, b=width*.5, shadeSide=shade(paint,.76);
  const rib = shade(paint,1.17), trim = shade(paint,.84);
  m.box(x,z,length-.145,width-.146,height-.071,paint,y);
  for (let i=0; i<14; i++) {
    const u=x+(length-.545)*(i/13-.5);
    m.box(u,z,.149,width-.05,height-.017,i%3 ? rib : paint,y);
  }
  for (const s of [-1,1]) {
    const u=x+s*(a-.077);
    m.box(u,z,.18,width,height,trim,y);
    const panel = (v,h,w,l,color,offset) => {
      const p = (du,dh) => [x+s*(a+offset),y+h+dh,z+v+du];
      m.face(color,[p(-w*.5,0),p(w*.5,0),p(w*.5,l),p(-w*.5,l)],[x,y,z]);
    };
    panel(0,.104,width-.13,height-.19,shadeSide,.025);
    if (s<0) {
      for (let j=0; j<6; j++) panel(0,.17+(height-.21)*j/6,width-.36,.23,paint,.052);
    } else for (const side of [-1,1]) {
      panel(side*.48*b,.158,b-.172,height-.271,paint,.047);
      for (const dz of [.19,.72]) panel(side*dz*b,.194,.066,height-.375,W.pipe,.087);
      for (const v of [.31,height-.442]) panel(side*.902*b,v,.239,.127,W.steel,.069);
      panel(side*.401*b,.864,.47,.078,W.dark,.091);
    }
    for (const yy of [.036,height-.184]) m.box(x,z+s*(b-.052),length,.112,.148,trim,y+yy);
  }
}

// A weathered open pile. The rolled lip has its own normal and the
// shaded bore continues past it to a darker stop. Seen from an angle,
// the inside edge now moves against the sunlit rim.
function openPile(m,back,fore,z,y,steel) {
  const n=18, inside = shade(steel,.32), dark = shade(W.dark,.41);
  const radial = Array.from({length:n},(_,i) => {
    const a=i*Math.PI*2/n;
    return [0,Math.cos(a),Math.sin(a)];
  });
  const ring = (x,r) => radial.map(([,c,s]) => [x,y+r*c,z+r*s]);
  function span(tint,a,b,normals) {
    for (let i=0; i<n; i++) {
      const j=(i+1)%n;
      m.quad(tint,a[i],a[j],b[j],b[i],[normals[i],normals[j],normals[j],normals[i]]);
    }
  }
  span(steel,ring(back,.91),ring(fore,.91),radial);
  const inner = radial.map(([,c,s]) => [0,-c,-s]);
  for (const side of [-1,1]) {
    const x=side>0 ? fore : back;
    const front = radial.map(()=>[side,0,0]);
    const lip = ring(x+side*.052,.927), mouth = ring(x+side*.052,.79);
    const edge = ring(x-side*.182,.927), throat = ring(x-side*1.23,.79);
    span(W.stain,edge,lip,radial);
    span(W.hatch,lip,mouth,front);
    span(inside,mouth,throat,inner);
    m.face(dark,throat,[(back+fore)*.5,y,z]);
  }
}


// The blades share a slanted face. Facing them slightly upward catches
// light on every strip and leaves dark air between them.
function sideLouver(m,x,z,y,w,h,metal,count=6,s=Math.sign(z)) {
  m.box(x,z,w,.134,h,shade(W.steel,.57),y);
  const point = (u,v,delta) => [x+u,y+v,z+s*(.108+delta)];
  for (let i=0; i<count; i++) {
    const a=(i+.16)*h/count, b=a+.51*h/count, r=w*.48;
    m.face(metal,[point(-r,a,.089),point(r,a,.089),point(r,b,0),point(-r,b,0)],[x,y,z-s]);
  }
}
// The raised offshore module is one load. Dark gaps between skids,
// bleached casing panels and piping break up the broad yellow surfaces.
// All of the trim stays on the same deck and inside the existing cargo.
function liftModule(m,d) {
  const main = {...W.yellow,coat:Coat.steel}, rib = shade(W.yellow,1.3);
  const feet = shade(W.yellow,.56), top = d+6, mid = -10;
  m.house(-40,20,15,d+1,5,main,{cut:.48,top:{...shade(W.yellow,1.1),coat:Coat.steel}});
  for (let i=0; i<5; i++) {
    const x=-38+i*14;
    m.box(x,0,2,30,1,W.wood,d);
    for (const side of [-1,1]) m.box(x,side*14.77,2.45,1.41,.38,W.steel,d+.61);
  }
  for (const s of [-1,1]) {
    for (const h of [1.14,5.61]) m.box(mid,s*14.95,59.76,.448,.29,feet,d+h);
    for (let i=0; i<=9; i++) {
      const x=-38.96+i*6.44;
      m.box(x,s*15.017,.238,.373,4.51,rib,d+1.31);
      if (i<9) {
        const a = i%2===0 ? 1.55 : 5.66;
        m.tube([x,d+a,s*15.133],[x+6.44,d+7.21-a,s*15.133],.134,W.yellow,4);
      }
    }
    for (const x of [-30,8]) {
      const z=s*9, wall = z+s*4.5;
      m.house(x-6,x+6,4.5,top,3,shade(W.yellow,.85),{z,cut:.29,top:main});
      for (const dx of [-2.8,2.8]) {
        vent(m,x+dx,z,top+3,4.61,6.96,feet,.313);
        sideLouver(m,x+dx,wall,top+.522,4.92,1.93,W.yellow,5);
      }
      for (const dx of [-5.61,5.61]) m.box(x+dx,z,.251,8.69,3.12,rib,top);
    }
    // Connecting ducts stand on low cross ties, visible in silhouette.
    for (const offset of [6.2,7.67,9.14]) {
      m.tube([-24.01,top+1.41,s*offset],[2.02,top+1.41,s*offset],.29,W.pipe,8);
    }
    for (let i=0;i<5;i++) m.box(-22+i*5.41,s*7.59,.516,4.16,1.147,feet,top);
    m.plate(mid,s*11.36,24,.19,W.white,top+.056);
  }
  m.house(-17,-3,4,top,6,W.white,{cut:.32,top:W.roof});
  windows(m,-17,-3,4,top+4.13,W.glass,{aft:true,inset:.72});
  for (const s of [-1,1]) {
    m.box(mid,s*4,13.71,.209,.213,W.grey,top+.29);
    m.plate(mid,s*2.96,12.88,.16,W.cream,top+6.046);
  }
  for (const x of [-13.28,-6.72]) vent(m,x,0,top+6,4.61,4.91,W.grey,.607);
}

// Wire falls meet a metal block under a sheave. Both cheeks, the
// spindle and the curved hook are visible from a low viewing angle.
function hoistBlock(m,x,z,y,tip,metal,r=.52) {
  const dark=shade(metal,.38), rim=shade(metal,1.28);
  for (const s of [-1,1]) {
    const a = [x,y+r*.14,z+s*.38*r];
    m.tube([tip[0],tip[1],tip[2]+s*.419*r],a,.116*r,W.dark,4);
    m.tube(a,[x,a[1],z+s*.67*r],r,metal,12);
    m.tube([x,a[1],z+s*.68*r],[x,a[1],z+s*.82*r],r*.326,dark,8);
  }
  m.box(x,z,r*1.37,r*1.23,r*.814,metal,y-1.14*r);
  m.post(x,z,.381*r,.737*r,rim,y-1.61*r,7);
  const hook=[[0,-1.62],[-.22,-1.88],[-.29,-2.27],[-.078,-2.56],[.297,-2.69],
    [.683,-2.48],[.744,-2.11],[.565,-1.853]];
  for (let i=1; i<hook.length; i++) {
    const p=j=>[x+hook[j][0]*r,y+hook[j][1]*r,z];
    m.tube(p(i-1),p(i),r*(i===7?.144:.21),W.steel,6,r*(i===7?.064:.21));
  }
}
export const merchant = {
  // ---- A ro-ro passenger ferry: white, the house the full length and height of the hull, bridge forward, funnel aft, a stern ramp.
  roro(m) {
    const L = 185, B = 27, d = 9, paints = {side: W.white, low: W.white, boot: tone(0x23466b, .85, .5), anti: W.anti, deck: W.green, inner: W.white};
    const h = loft(m, {L, B, D: d, bow: .2, bp: 1.9, bq: .8, stern: .06, tw: .92, rake: 9, flare: .5, sheerF: 1.2, boot: 1.1, bulwark: [{from: 66, to: L / 2, h: 1.2}, {from: -L / 2, to: -84, h: 1.2}], count: 10}, paints);
    forecastle(m, h, L, 68);
    // the house: two vehicle and cabin tiers nearly the full beam, the bridge across the forward end, deckhouses and the funnel on top
    m.house(-84, 66, 13.1, d, 6.2, W.white, {f: 1.4, top: W.green}); m.house(-74, 62, 12.5, d + 6.2, 5.4, W.white, {f: 1.2, top: W.green});
    for (const [y, l] of [[d + 2.2, .9], [d + 4.3, .9], [d + 7.6, 1], [d + 9.8, 1]]) for (const s of [-1, 1]) cabinBand(m, y > d + 6 ? -6 : -8, s * (y > d + 6 ? 12.56 : 13.16), y, y > d + 6 ? 128 : 144, l);
    m.house(40, 60.5, 13.6, d + 11.6, 3.2, W.white, {f: 1, top: W.roof, glazing: {glass: W.glass, brow: .1, sill: 1.4, h: 1.2}});
    m.house(-52, 36, 8.6, d + 11.6, 3, W.white, {top: W.roof}); for (const s of [-1, 1]) cabinBand(m, -8, s * 8.66, d + 12.7, 84, 1);
    for (let i = 0; i < 9; i++) vent(m, -44 + i * 9.4, i % 2 ? 3 : -3, d + 14.6, 2.2, 2.2, shade(W.roof, .8), 1.1);
    for (const side of [-1, 1]) {
      railing(m, 40.3, 59.1, side * 13.42, d + 14.8, W.cream);
      for (let i = 0; i < 3; i++) davits(m, -34 + i * 24, side * 11.4, d + 11.6);
      for (const x of [-64, -50, 32]) lifeRing(m, x, side * 12.67, d + 11.43, W.white, .51);
      for (let i = 0; i < 7; i++) {
        const x = -38 + 10.5 * i;
        m.box(x, side * 6.48, 6.98, 1.98, .33, W.white, d + 14.6);
        for (let j = 0; j < 4; j++) m.plate(x + 1.7 * (j - 1.5), side * 6.48, 1.57, 1.68, W.glass, d + 14.96);
      }
    }
    funnel(m, -62, 0, d + 11.6, 11, 8, 10.5, tone(0x23466b, .9, .95), {rake: .16, band: W.white});
    poleMast(m, 50, 0, d + 14.8, 9, W.white, {yard: 7, scanner: 4}); m.dome(44, 4, 1.2, W.white, d + 14.8, 1.1); m.dome(44, -4, 1.2, W.white, d + 14.8, 1.1); poleMast(m, -44, 0, d + 14.6, 6, W.white, {yard: 0, scanner: 0});
    // boats in davits along the upper deck edge, three a side; rafts between them
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { boat(m, -34 + i * 24, s * 11.4, d + 11.6, 9.5, W.orange, {cover: shade(W.orange, .85)}); rafts(m, -24 + i * 24, s * 11.6, d + 11.6, 5); }
    // The decks step back below the bridge. A sheltered observation
    // lounge looks out over the mooring deck. Keep the sill ribbons
    // continuous round the turns instead of leaving blank end walls.
    const lower = bulkhead(m,66,d,1,1.4/6.2);
    const upper = bulkhead(m,62,d+6.2,1,1.2/5.4);
    for (const z of [-8,8]) lower.grille(z,1.46,4.5,1.63);
    lower.row(4.3,23,11);
    upper.row(1.3,21,9,1.07);
    upper.row(3.6,21,9,1.1);
    lower.rect(0,.23,5.72,3.31,W.stain);
    lower.rect(0,.36,5.23,3.1,W.roof,.087);
    lower.rect(0,.36,.101,3.1,W.grey,.122);
    for (const z of [-1.36,1.36]) lower.rect(z,2.04,1.09,.728,glazed(W.glass),.11);
    const stern = bulkhead(m,-84,d,-1);
    stern.rect(0,.15,19.9,5.78,W.dark);
    stern.rect(0,.15,19.2,5.53,W.grey,.087);
    for (let j=0; j<13; j++) stern.rect(0,.26+j*.423,19,.063,W.stain,.119);
    for (const z of [-6,-1.3,4]) m.plate(-87.6,z,6.7,.127,W.yellow,d+.06);
    const walk = bulkhead(m,-74,d+6.2,-1);
    walk.row(3.48,21.4,11);
    for (const side of [-1,1]) {
      walk.grille(side*7,.91,4.6,1.53);
      railing(m,-82.4,-74.3,side*12.52,d+6.2,W.white,3.2);
      vent(m,-61.28,side*7,d+11.6,3.28,2.71,W.grey,.77);
      // The low balustrade across the promenade steps.
      rail(m,[-73.8,d+11.6,side*2],[-73.8,d+11.6,side*11.91],W.white);
      for (const dz of [5,9]) m.post(-73.8,side*dz,.066,.96,W.white,d+11.6,3);
      m.plate(-78.89,side*9.63,7.84,.171,W.cream,d+6.243);
    }
    cabinAccess(m,-74,0,d+6.66,W.white,{height:2.12});
    const lounge = bulkhead(m,-52,d+11.6,-1);
    lounge.row(1.1,14.41,6,1.1);
    // the stern ramp, stowed upright in its frame, and the open mooring deck round it
    // Keep the lower hinges proud of the transom. Setting them
    // inside it hides the lower third of the ramp behind the hull.
    const hinge = [-L/2-.122,3.4], top = [-L/2-2,18.4];
    for (const [z,w] of [[4.5,10],[-7.5,6]]) {
      const point = (f,dz,offset=0) => [hinge[0]+(top[0]-hinge[0])*f-offset,
        hinge[1]+(top[1]-hinge[1])*f,z+dz];
      const a=w*.5;
      m.face(W.cream,[point(0,-a),point(0,a),point(1,a),point(1,-a)],[0,10,z]);
      m.face(shade(W.cream,.8),[point(0,-a,-.3),point(0,a,-.3),point(1,a,-.3),
        point(1,-a,-.3)],[-L,10,z]);
      for (let i=0; i<=5; i++) {
        const [x,y] = point(i/5,0,.102);
        m.box(x,z,.31,w,.225,i ? W.grey : W.dark,y-.105);
      }
      for (const s of [-1,1]) {
        m.tube(point(0,s*(a-.14),.23),point(1,s*(a-.14),.23),.182,W.stain,4);
        m.tube(point(.67,s*a),[-L/2+1.2,d+12.72,z+s*(a+.72)],.103,W.dark,4);
        m.face(W.hatch,[point(0,s*a),point(0,s*a,-.3),point(1,s*a,-.3),point(1,s*a)],
          [hinge[0],hinge[1],z]);
        m.face(W.yellow,[point(.01,s*a*.64,.072),point(.01,s*a*.72,.072),
          point(.99,s*a*.72,.072),point(.99,s*a*.64,.072)],[0,10,z]);
      }
    }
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
    const cross = (x,z,yy,r,on,ground=()=>yy) => {
      const paint = painted(W.red.color,on);
      for (const [a,b] of [[r,r*.31],[r*.31,r]]) {
        const point = (dx,dz) => [x+dx,ground(x+dx),z+dz];
        m.face(paint,[point(-a,-b),point(a,-b),point(a,b),point(-a,b)],[x,0,z]);
      }
    };
    forecastle(m,h,L,62);
    cross(64,0,y(64)+.08,5.2,paints.deck,x=>y(x)+.08);
    m.box(52, 0, 7, 6, 1.1, W.white, d); m.box(52, 0, 7.4, 6.4, .25, tone(0x8f9692, .8, .5), d + 1.1);           // the stores hatch on the foredeck
    // the hospital block: three decks of wards nearly the full beam, the bridge forward, a deck of boats above
    m.house(-56, 46, 11.6, d, 5.8, W.white, {f: 1, top: paints.deck}); m.house(-50, 42, 10.8, d + 5.8, 3, W.white, {f: .8, top: paints.deck});
    for (const [yy, hh, l, x] of [[d + 1.6, 1, 96, -5], [d + 3.9, 1, 96, -5], [d + 6.8, 1.1, 86, -4]]) for (const s of [-1, 1]) cabinBand(m, x, s * (yy > d + 5.8 ? 10.86 : 11.66), yy, l, hh);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) davits(m, -38 + i * 14, s * 9.4, d + 8.8);
      railing(m, -43.8, 19.82, s * 7.21, d + 11.6, W.cream, 2.76);
      railing(m, 24.3, 39, s * 12.14, d + 11.8, W.cream);
      for (const x of [-37, -31, -17, -11, -5, 15]) vent(m, x, s * 4.94, d + 11.6, 3.23, 2.04, W.roof, .74);
      for (const x of [-40, -22, -9, 17]) sideDoor(m, x, s * 7.4, d + 8.99, W.white);
      for (const x of [-36, -16, 13]) lifeRing(m, x, s * 7.55, d + 10.14, W.white, .56);
      deckSteps(m, 50.2, s * 8.87, d, -5.13, 5.8, W.cream, 1.21);
    }
    m.house(24, 40, 12.4, d + 8.8, 3, W.white, {f: .8, top: W.roof, glazing: {glass: W.glass, brow: .22, sill: 1.3, h: 1.1}});
    m.house(-44, 20, 7.4, d + 8.8, 2.8, W.white, {top: paints.deck}); cross(4, 0, d + 11.68, 6.4, paints.deck);
    funnel(m, -24, 0, d + 11.6, 9, 6.4, 9, W.cream, {rake: .12}); for (const s of [-1, 1]) for (const [l, w] of [[3.2, 1], [1, 3.2]]) m.box(-24.6, s * 2.72, l, .1, w, painted(W.red.color, W.cream), d + 16 - w / 2);
    poleMast(m, 31, 0, d + 11.8, 10, W.white, {yard: 7, scanner: 4}); m.dome(27, 4, 1.2, W.white, d + 11.8, 1.1); m.dome(27, -4, 1.2, W.white, d + 11.8, 1.1); poleMast(m, -40, 0, d + 11.6, 7, W.white, {yard: 4, scanner: 0});
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { boat(m, -38 + i * 14, s * 9.4, d + 8.8, 9, W.orange, {cover: shade(W.orange, .85)}); if (i < 3) rafts(m, -33.5 + i * 14, s * 10, d + 8.8, 3); }
    const lower = bulkhead(m,46,d,1,1/5.8);
    lower.row(3.86,17.11,8);
    for (const z of [-5.41,5.41]) lower.grille(z,.91,3.45,1.76);
    bulkhead(m,42,d+5.8,1,.8/3).row(1.09,18.6,8,1.08);
    bulkhead(m,-50,d+5.8,-1).row(1.09,18.6,9,1.07);
    bulkhead(m,-44,d+8.8,-1).row(1.09,12.6,6,.93);
    const rear = bulkhead(m,-56,d,-1);
    for (const z of [-7.4,7.4]) {
      rear.grille(z,.68,2.91,1.65);
      rear.row(3.48,5.21,2,1.01,z);
    }
    // Horizontal slats and the returns on both sides of the shutter.
    for (let i=0; i<11; i++) rear.rect(0,.47+.39*i,7.66,.269,W.grey,.188);
    for (const z of [-4.18,4.18]) m.box(-56.26,z,.536,.32,4.89,W.white,d+.21);
    m.box(-56.24,0,.767,8.81,.327,W.roof,d+5.04);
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
      m.plate(x,0,20.17,18.97,{...W.hatch,coat:Coat.steel},d+2.022);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 8; j++) m.plate(x - 8.7 + j * 2.48, side * 4.69, .31, 8.95, shade(W.hatch, 1.25), d + 2.08);
        for (const dx of [-7.5, 0, 7.5]) m.box(x + dx, side * 9.47, .65, .7, .6, W.dark, d + .96);
      }
      m.plate(x, 0, 20, .2, shade(W.hatch, .7), d + 2.05); for (const dx of [-5, 0, 5]) m.plate(x + dx, 0, .16, 18.6, shade(W.hatch, .82), d + 2.05);
      m.plate(x + (rnd() - .5) * 15, (rnd() - .5) * 14, 1.5 + rnd() * 3.5, 1 + rnd() * 2, painted(rnd() < .5 ? W.rust.color : 0x8f887e, W.hatch), d + 2.04);
      for (const s of [-1, 1]) vent(m,x,s*12.6,d,1.35,1.22,W.grey,.94);
      // Let opposing crane jibs pass on either side of one another.
      if (i < n - 1) { m.box(x + 13.5, 0, 4.6, 6, 2.2, W.cream, d); deckCrane(m, x + 13.5, 0, d + 2.2, 11, 21, i % 2 ? 188 : 8, W.yellow, {lift: .1, r: 1.5, cab: 4.2, hook: false}); }
    }
    for (let i = 0; i < 10; i++) m.plate(aft + 34 + rnd() * (L - 60), (rnd() < .5 ? -1 : 1) * (10.6 + rnd() * 4), 3 + rnd() * 7, .8 + rnd() * 1.6, shade(W.oxide, .72 + rnd() * .5), d + .04);   // patched and rusted deck plating
    // the house right aft: five decks, bridge wings, the funnel abaft it, a free-fall boat over the stern
    const top = accommodation(m, aft + 13, aft + 28, 11.5, d, 5, B / 2);
    m.house(aft + 4.5, aft + 13, 6.4, d, 8.4, W.white, {top: W.roof});
    funnel(m, aft + 9, 0, d + 8.4, 6.4, 5.2, 9, W.navy, {rake: .1, band: W.cream});
    merchantBoats(m,aft,d,20,13.4,9.6,6.4);
    merchantStern(m, h, paints.side, -4.6);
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
    for (const [z, r] of [[-2.4, .42], [-1.2, .42], [0, .5], [1.2, .42], [2.4, .42]]) m.tube([x0,d+1.167,z],[x1,d+1.167,z],r,z?W.pipe:shade(W.pipe,.8),10);
    for (let x = x0 + 2; x < x1; x += 9) { m.box(x, 0, .4, 7, 1.1, W.dark, d); }
    m.box((x0 + x1) / 2, 4.4, x1 - x0, 1.3, .2, W.grey, d + 2.4);
    // Land the catwalk supports in the gaps between transverse pipes.
    for (let x=x0+4; x<x1; x+=9) {
      const post = x>5 && x<16 ? 7.1 + 2.2*Math.round((x-7.1)/2.2) : x;
      m.post(post,4.4,.12,2.4,W.grey,d,4);
    }
    for (const s of [-1, 1]) {
      railing(m, x0, x1, 4.4 + s * .62, d + 2.6, W.pipe, 4.4);
      for (let i = 0; i < 7; i++) {
        const x = x0 + 8 + i * (x1 - x0 - 12) / 6;
        m.ring(x, s * 8.6, .73, .96, W.rust, d + .926, 12);
        m.post(x + 3, s * 11.2, .38, .24, W.dark, d + 2.52, 6);
        m.plate(x-3.82,s*12.2,4.43,.18,W.yellow,h.deckY(x-3.82)+.11);
      }
    }
    deckSteps(m, x0 - 3.73, 4.4, d, 3.71, 2.6, W.pipe);
    // the manifold: cross-deck headers to both sides over the drip trays, two hose cranes
    // Cross pipes run above the centre pipes, below the walkway.
    // An enlarged flange and blind cap are visible at each end.
    for (let i=0; i<5; i++) {
      const x=6+i*2.2, metal=i%2?W.pipe:W.red;
      const p = z => [x,d+2.04,z];
      m.tube(p(-12.62),p(12.62),.324,metal,10);
      for (const side of [-1,1]) {
        m.tube(p(side*12.43),p(side*12.68),.459,shade(metal,.73),9);
        m.tube(p(side*12.69),p(side*12.78),.327,W.steel,8);
      }
    }
    for (const s of [-1,1]) {
      m.box(10.4,s*13,13,2.6,.5,W.dark,d);
      m.box(10.4,s*10.6,12,1.6,1.763,W.grey,d);
      for (let i=0; i<6; i++) m.plate(5.12+i*2.1,s*13.97,1.16,.204,W.yellow,d+.538);
    }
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
    merchantBoats(m,aft,d,21,12.6,-8.6,6);
    merchantStern(m, h, paints.side, 4.6);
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
      deckLine(m,x,0,()=>d+1.917,1.18,6.91,tone(0x56524a,.7,.5),6,18);
      m.post(x, 0, 1.2, 1.4, W.cream, d + 1.9, 10, .5);
    }
    // Radial deck brackets on the outside of the coamings and a narrow
    // brass wear strip following the upper lip of each coil.
    for (const x of [-2, -24, -46]) {
      m.ring(x, 0, 7.25, 7.52, W.yellow, d + 1.94, 32);
      for (let j = 0; j < 16; j++) {
        const a = j * Math.PI / 8, ca = Math.cos(a), sa = Math.sin(a);
        m.tube([x + 7.66 * ca, d, 7.66 * sa], [x + 7.38 * ca, d + 1.92, 7.38 * sa], .148, W.cream, 4);
      }
    }
    for (const s of [-1, 1]) {
      m.plate(-24, s * 9.45, 74, .12, W.yellow, d + .064);
      for (let i = 0; i < 9; i++) m.plate(-54 + i * 8, s * 8.81, 2.45, .19, W.white, d + .067);
      deckSteps(m, 16.42, s * 7.31, d, 3.57, 2.6, W.grey);
      m.tube([17.32, d, s * 5.1], [17.32, f, s * 5.1], .37, W.white, 6);
      m.tube([52, f, s * 5], [62, f + 5.6, s * 3], .24, W.cream, 5);
      m.tube([62, f, s * 3], [52, f + 5.6, s * 5], .24, W.cream, 5);
      m.tube([52, f, s * 5], [53, f + 5.6, s * 8.44], .24, W.cream, 5);
      m.tube([62, f, s * 3], [61, f + 5.6, s * 8.44], .24, W.cream, 5);
      for (const x of [29.8, 34.2]) vent(m, x, s * 5.66, top, 3.38, 2.37, W.grey, 1.01);
      sideDoor(m, 20.94, s * 6, f + .18, W.white);
      lifeRing(m, 22.67, s * 6.09, f + 1.45, W.white);
      mooringBitts(m, -57.4, s * 4.09, d, W.steel);
    }
    hawser(m, 11.2, 0, d, 5.5, 1.28, W.grey, W.hatch);
    // the cable highway to the stern: trough, cable engine, gantry and three sheaves
    // Run beside the circular tanks, clear of their walls.
    m.box(-36, 8.03, 50, .89, .5, W.dark, d);
    for (let i = 0; i < 18; i++) {
      const x = -60.38 + i * 2.84;
      m.box(x, 8.03, .16, 1.13, .21, W.yellow, d + .48);
    }
    m.tube([-61, d + .41, 8.03], [-62, d + .41, 1.96], .34, W.dark, 8);
     m.box(-58.6, 0, 9, 4.4, 3.4, W.yellow, d); m.box(-52, 0, 4, 1.6, 1.2, W.dark, d);
    for (const z of [-2.7, 0, 2.7]) { m.tube([-L / 2 + 2.8, d + 1.6, z - .45], [-L / 2 + 2.8, d + 1.6, z + .45], 3.3, W.yellow, 16); m.tube([-L / 2 + 2.8, d + 1.6, z - .55], [-L / 2 + 2.8, d + 1.6, z + .55], .8, W.dark, 8); }
    for (const s of [-1, 1]) { m.tube([-L / 2 + 7, d, s * 6.6], [-L / 2 + 1.6, d + 9, s * 5.4], .55, W.yellow, 4); m.box(-L / 2 + 3, s * 4.4, 5, .5, 3.6, W.yellow, d); }
    m.box(-L / 2 + 1.6, 0, 1.1, 11.6, 1.1, W.yellow, d + 8.5);
    m.box(-36, -6.6, 9, 4, .5, W.dark, d);                                                     // (no deck crane: cranes are the tender's mark in the same scene)
    m.box(-36, -6.6, 7.6, 3, 2.4, W.yellow, d + .5); m.box(-33, -6.6, 2, 5, .5, W.yellow, d + 1.2);                // the sea plough on its skid
    for (const [x, z, c] of [[8, 7, W.white], [8, -7, tone(0x2e6a83, .9, .5)], [-61.2, -7.83, W.white]]) deckVan(m,x,z,d,c);
    vent(m, -58.6, 0, d + 3.4, 5.11, 3.62, shade(W.yellow, .73), .38);
    for (const z of [-2.7, 0, 2.7]) {
      for (const side of [-1, 1]) {
        const point = a => [-L / 2 + 2.8 + 3.06 * Math.cos(a), d + 1.6 + 3.06 * Math.sin(a), z + .48 * side];
        for (let i = 0; i < 8; i++) m.tube([-L / 2 + 2.8, d + 1.6, z + .48 * side], point(i * Math.PI / 4), .12, W.cream, 4);
      }
    }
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
    if (!cargo) for (let i=0; i<6; i++) for (const z of [-11,11]) {
      const x=-58+i*17, wood=shade(W.wood,i%3===2 ? 1.17 : .87);
      m.box(x,z,7,1.1,.5,wood,d);
      m.plate(x,z,6.96,1.094,{...W.wood,coat:Coat.timber},d+.511);
      for (const side of [-1,1]) {
        // Angled stops retain the timber where it sits proud of the deck.
        const end=x+side*3.59, foot=x+side*4.37;
        m.box(end,z,.25,1.382,.542,W.steel,d);
        m.box(x+side*3.99,z,1.27,1.35,.127,W.grey,d);
        for (const dz of [-.37,.37]) {
          m.tube([end,d+.49,z+dz],[foot,d+.127,z+dz],.083,W.steel,4);
          m.post(foot,z+dz,.096,.159,W.hatch,d+.092,5);
        }
      }
    }
    for (const s of [-1, 1]) { m.house(-81, -71, 3.2, d, 12, W.orange, {z: s * 16.4, s: .3, a: .4, f: .4, cut: .5, top: shade(W.orange, .8)}); m.post(-76, s * 16.4, .2, 3, W.white, d + 12, 4); }
    for (const s of [-1, 1]) {
      const z = s * 16.4;
      deckSteps(m, 46.88, s * 17.84, d, 9.13, 7.6, W.pipe, 1.31);
      for (const x of [-78.46, -73.54]) vent(m, x, z, d + 12, 2.53, 3.86, W.steel, .61);
      for (const e of [-1, 1]) {
        const zz = z + e * 3.21;
        for (const h of [3.1, 7.9, 11.22]) m.box(-76, zz - e * h * .024, 9.29, .21, .23, W.cream, d + h);
        m.box(-76, zz - e * .17, 5.17, .18, 2.79, W.dark, d + 5.01);
        for (let j = 0; j < 7; j++) m.box(-76, zz, 5.09, .22, .16, W.grey, d + 5.2 + j * .39);
        railing(m, -80.41, -71.68, z + e * 2.64, d + 12, W.cream, 2.27);
      }
      sideDoor(m, -78.3, s * 19.59, d + .4, W.orange, 2.17);
      mooringBitts(m, -67.42, z, d, W.dark, 1.16);
      mooringBitts(m, 42.03, z, d, W.dark, 1.16);
      vent(m, 60.43, s * 7.57, top, 3.78, 4.13, W.grey, .74);
      for (let i = 0; i < 15; i++) {
        const x = -66 + i * 7.8;
        m.plate(x, s * 15.78, 4.1, .22, W.yellow, d + .075);
        m.plate(x, s * 14.34, 1.46, 1.04, W.dark, d + .087);
        m.plate(x, s * 14.34, .32, 1.06, W.hatch, d + .112);
        m.plate(x, s * 17.68, .35, 1.27, W.white, d + .099);
      }
    }
    for (let i = 0; i < 24; i++) {
      const x = -68 + i * 5.1;
      m.plate(x, 0, 2.61, .179, W.cream, d + .092);
      m.plate(x, 0, .15, 2.32, W.cream, d + .102);
    }
    const trunk = bulkhead(m,56,d,-1);
    for (const s of [-1,1]) {
      trunk.grille(s*11.8,3.41,6.11,2.47);
      trunk.rect(s*4.71,.61,5.26,4.67,W.grey);
      trunk.rect(s*4.71,.74,4.94,4.37,W.roof,.089);
      for (let j=0; j<10; j++) trunk.rect(s*4.71,.87+j*.417,4.89,.085,W.steel,.124);
      const aft = bulkhead(m,-81,d,-1,.4/12);
      aft.grille(s*16.4,5.23,3.78,2.61);
      for (const u of [3.1,7.9,11.22]) aft.rect(s*16.4,u,5.31,.23,W.cream);
    }
    cabinAccess(m,56,0,d+.339,W.white,{height:2.13});
    if (cargo) liftModule(m,d);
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
    for (const s of [-1, 1]) {
      for (let i = 0; i < 38; i++) {
        const x = -59.7 + i * 2.98, z = s * 10.78;
        rail(m, [x, d, z], [x + 2.98, d, z], W.yellow, i === 37);
        m.plate(x + 1.49, s * 10.2, 1.55, .19, white(deck), d + .09);
      }
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 2.6;
        rail(m, [x, d, s * 4.63], [x + 2.6, d, s * 4.63], W.yellow, i === 8);
      }
      m.tube([-49, d + .68, s * 9.2], [19, d + .68, s * 9.2], .28, W.pipe, 8);
      for (let i = 0; i < 10; i++) m.box(-48 + 7.25 * i, s * 9.2, .34, 1.22, .48, W.grey, d);
      for (let i = 0; i < 8; i++) {
        const x = -6 + 3.7 * i;
        m.box(x, s * 8.64, 2.65, .22, 1.8, W.dark, d + 2);
        for (let j = 0; j < 4; j++) m.box(x, s * 8.76, 2.64, .18, .17, W.grey, d + 2.24 + .42 * j);
      }
    }
    // the ladder: a box girder from its trunnion in the well down to the cutter at the waterline ahead, with the suction pipe on it
    m.tube([24, d + 1.2, 0], [58.4, .9, 0], 2.9, W.yellow, 4, 1.7); m.tube([26, d + 3, 0], [56, 2, 0], .8, W.dark, 6);
    m.tube([57, .7, 0], [60, .1, 0], 1.9, W.dark, 8, .7);
    // the gantry over the bow that carries the ladder hoist, its back-stays, and the swing-wire sheaves on the arms
    for (const s of [-1, 1]) { m.tube([40, d, s * 7.6], [51, d + 17, s * 3], .7, W.yellow, 4); m.tube([51, d + 17, s * 3], [30, d, s * 8], .35, W.yellow, 4); m.box(52, s * 7.6, 3, 3, 1.6, W.dark, d); m.tube([53, d + 1, s * 8], [59, .2, s * 9.5], .1, W.dark, 3); }
    m.box(51, 0, 1.4, 7.4, 1.4, W.yellow, d + 16.4);
    for (const z of [-1.2, 1.2]) m.tube([51, d + 16.4, z], [49, 5.2, z], .1, W.dark, 3);
    // pump room, deckhouse and the control cabin looking forward over the ladder
    m.house(-8, 24, 8.6, d, 5, tone(0xb9bcb8, .9, .75), {top: W.roof}); m.house(-26, -8, 8.6, d, 7, W.white, {top: W.roof});
    windows(m, -26, -8, 8.6, d + 4.2, W.glass, {h: 1, aft: true});
    m.house(8, 20, 5.2, d + 5, 3.2, W.white, {f: .6, top: W.roof, glazing: {glass: W.glass, sill: 1.4, h: 1.1}});
    funnel(m, -4, 4.6, d + 5, 3.6, 2.8, 6, W.navy, {rake: .05, band: W.yellow}); funnel(m, -4, -4.6, d + 5, 3.6, 2.8, 6, W.navy, {rake: .05, band: W.yellow});
    poleMast(m, 12, 0, d + 8.2, 7, W.white, {yard: 4, scanner: 2.4});
    m.box(-33, -6.5, 6, 3, 2.2, W.grey, d); m.box(-34, 5.5, 5, 4, 1.4, W.dark, d);
    // Grated engine room roof, boxed intake trunks and inspection hatches.
    // Two levels of walkways meet at the forward wall of the deckhouse.
    for (const s of [-1, 1]) {
      const zz = s * 8.27;
      railing(m, -25.78, -8.16, zz, d + 7, W.cream, 2.16);
      railing(m, -7.74, 23.8, zz, d + 5, W.yellow, 2.36);
      deckSteps(m, -5.52, s * 6.93, d + 5, -2.5, 2, W.grey);
      deckSteps(m, 29.75, s * 6.59, d, -5.73, 5, W.steel, 1.27);
      deckSteps(m, -34.32, s * 2.72, d, 8.34, 7, W.steel, 1.14);
      for (const x of [-23, -17, -11]) {
        vent(m, x, s * 4.89, d + 7, 4.1, 3.46, shade(W.grey, 1.07), .78);
        m.box(x, s * 2.12, 4.21, .41, .59, W.pipe, d + 7);
      }
      vent(m, 3, s * 3.27, d + 5, 4.2, 3.81, W.grey, 1.17);
      vent(m, 10.32, s * 2.88, d + 8.2, 2.93, 1.86, W.grey, .53);
      m.box(14.1, s * 5.23, 12.42, .29, .18, W.cream, d + 8.2);
      railing(m, 8.46, 18.8, s * 5, d + 8.34, W.cream);
      for (const x of [-21.6, -12.37]) {
        sideDoor(m, x, s * 8.66, d + .19, W.white);
        lifeRing(m, x + 1.34, s * 8.78, d + 1.55, W.cream);
      }
      // Recessed vent slots and one row of engine room portlights.
      for (let i = 0; i < 5; i++) {
        const x = -22.4 + i * 2.21;
        m.box(x, s * 8.69, 1.13, .16, .68, W.glass, d + 2.85);
      }
      mooringBitts(m, -43.72, s * 8.3, d, W.steel, 1.08);
      hawser(m, 35.38, s * 7.19, d, 3.82, 1.01, W.grey, W.rust);
      m.tube([35.38, d + 2.31, s * 7.19], [51, d + 17, s * 3], .093, W.dark, 5);
      m.tube([40, d + 8.11, s * 5.5], [45.2, d + 8.11, s * 5.46], .26, W.yellow, 4);
      for (let i = 0; i < 11; i++) {
        m.plate(-55 + i * 2.42, s * 4.14, 1.43, .15, W.yellow, d + .064);
        m.plate(27 + i * 2.4, s * 5.11, 1.54, .21, W.yellow, d + .069);
      }
    }
    m.box(-17, 0, 16.2, 2.03, .22, W.steel, d + 7);
    for (let i = 0; i < 16; i++) m.plate(-24.6 + i, 0, .4, 1.89, W.hatch, d + 7.24);
    m.tube([-25, d + 7.42, 2.88], [-9, d + 7.42, 2.88], .19, W.yellow, 6);
    m.house(20.5, 22.7, 5.2, d + 5, .63, W.grey, {top: W.steel});
    for (let i = 0; i < 6; i++) m.plate(21.6, (i - 2.5) * 1.67, 1.87, 1.47, W.pipe, d + 5.68);
    vent(m, -33, -6.5, d + 2.2, 4.9, 2.5, W.steel);
    m.box(-37.7, -6.5, .26, 3.2, 3.12, W.grey, d);
    // the discharge line from the pump room aft over the stern to the floating pipeline
    m.tube([-8, d + 1.4, 6.8], [-60, d + 1.4, 6.8], .7, W.dark, 8); for (let i = 0; i < 6; i++) m.box(-14 - i * 8.6, 6.8, .6, 2, 1.2, W.grey, d);
    for (let i = 0; i < 6; i++) {
      const x = -30 - i * 5.7;
      m.tube([x - .11, d + 1.4, 6.8], [x + .11, d + 1.4, 6.8], .89, W.grey, 12);
    }
    // the spud carriage in its slot, the working spud in it and the auxiliary spud beside it
    m.box(-51, 0, 13, 6.4, .5, W.dark, d); m.box(-52, 0, 6, 5.6, 4.6, W.grey, d + .5);
    for (const [x, z] of [[-52, 0], [-56, -7.6]]) { m.post(x, z, 1.35, 34, tone(0x33373c, .95, .5), -4, 10); m.box(x, z, 4.4, 4.4, 3, W.yellow, d + (z ? 0 : 5.1)); m.post(x, z, 1.4, .6, W.yellow, 29.4, 10); }
    for (const [x, z, base] of [[-52, 0, d + 5.1], [-56, -7.6, d]]) {
      for (let j = 0; j < 5; j++) m.post(x, z, 1.425, .16, W.grey, 13.3 + j * 3.62, 10);
      for (const side of [-1, 1]) m.box(x + side * 2.07, z, .44, 4.84, .37, W.dark, base + 2.83);
      m.box(x, z, 4.82, 4.82, .31, W.dark, base);
      m.ring(x, z, 1.41, 1.87, W.grey, base + 3.07, 20);
    }
    // Access to the pump room and to the two spud housings.
    // Follow the walls, leaving the ladder hoist and pipe free.
    cabinAccess(m,-26,0,d+.19,W.white);
    cabinAccess(m,8,0,d+5.13,W.white);
    sideDoor(m,9.53,5.223,d+5.21,W.white,2.11);
    for (const s of [-1,1]) {
      sideLouver(m,-52,s*2.84,d+2.18,3.87,1.898,W.grey);
      sideLouver(m,-52,s*2.223,d+5.87,2.87,1.63,W.yellow,5);
      sideLouver(m,-56,-7.6+s*2.22,d+.818,2.93,1.69,W.yellow,5,s);
      // The line high on each casing repeats around its two ends.
      for (const x of [-56,-52]) {
        const z=x===-52 ? 0 : -7.6, y=x===-52 ? d+5.1 : d;
        m.box(x+s*2.221,z,.127,4.48,.178,W.hatch,y+1.92);
        for (const dz of [-1.51,1.51]) m.box(x+s*2.24,z+dz,.22,.19,2.81,W.steel,y+.23);
      }
      m.post(40,s*7.6,.951,.351,W.steel,d,12);
      m.post(30,s*8,.696,.362,W.grey,d,10);
      m.tube([37.578,d+6.136,s*6.19],[43.97,d+6.136,s*5.94],.126,W.yellow,4);
      for (const x of [41.76,46.37]) inspectionHatch(m,x,s*8.31,d+.046,1.48,1.11,deck);
      m.box(51.97,s*7.62,2.782,2.79,.133,W.steel,d+1.591);
      for (let i=0;i<7;i++) m.plate(50.829+i*.386,s*7.62,.186,2.27,W.dark,d+1.77);
      m.post(52.01,s*7.62,.71,.21,W.grey,d+1.743,12);
      m.post(52.01,s*7.62,.454,.081,W.dark,d+1.932,10);
    }
    // A grated landing alongside the hose and a raised step at the
    // rear access. Bracing closes the gap under the older trunk.
    for (let i=0;i<10;i++) m.plate(-27.07-i*1.7,.16,.387,1.34,W.cream,d+.086);
    for (const dz of [-1.29,1.29]) {
      m.tube([-37.676,d+2.85,-6.5+dz],[-35.89,d+1.2,-6.5+dz],.144,W.steel,4);
      m.tube([-37.676,d+.31,-6.5+dz],[-35.89,d+.31,-6.5+dz],.144,W.steel,4);
    }
    bulkhead(m,-37.83,d,-1).grille(-6.5,.59,2.56,1.96);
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
    // Triangulate both side faces of the jib. Roof, lower chords and side
    // rails are independent, so that the sky remains visible between them.
    for (const s of [-1, 1]) {
      const point = (i, up) => {
        const f = i / 12;
        return [foot[0] + 45 * f, foot[1] + 9.5 * f + (up ? 3.4 - 2.2 * f : 0),
          s * (up ? 2 - 1.4 * f : 2.4 - 1.7 * f)];
      };
      for (let i = 0; i < 12; i++) {
        m.tube(point(i, i % 2), point(i + 1, !(i % 2)), .137, W.yellow, 4);
        const a = point(i, true), b = point(i + 1, true);
        if (i % 2) a[2] *= -1; else b[2] *= -1;
        m.tube(a, b, .114, W.yellow, 4);
      }
      const side = s * 5.66;
      for (let i = 0; i < 4; i++) {
        const xx = -26.44 + i * 3.49;
        m.box(xx, side, 3.1, .16, 2.23, W.steel, d + 5.99);
        for (let j = 0; j < 6; j++) m.box(xx, side + s * .12, 3.07, .1, .087, W.yellow, d + 6.17 + j * .37);
      }
      m.box(-20.3, side, 17.46, 1.49, .2, W.dark, d + 4.03);
      railing(m, -28.94, -12.04, s * 6.31, d + 4.23, W.yellow);
      deckSteps(m, -29.02, s * 7.03, d, 5.51, 4.23, W.grey, 1.11);
      m.plate(-17.5, s * 8.72, 37.83, .23, W.yellow, d + .07);
      vent(m, -27.72, s * 2.29, d + 10, 3.57, 3.31, shade(W.yellow, .72));
      vent(m, -14.5, s * 2.22, d + 10, 3.26, 2.36, shade(W.yellow, .72));
      m.tube([-18, d + 27, s * .91], [head[0], head[1] + 1.14, s * .45], .09, W.dark, 4);
      m.tube([foot[0], foot[1], s * 2.4], [-17.8, d + 3.2, s * 4.7], .16, W.yellow, 4);
      for (let i = 0; i < 10; i++) {
        const x = -8.8 + i * 3.48;
        m.plate(x, s * 7.48, 1.46, .25, W.white, d + .08);
        m.plate(x, s * 6.87, .28, 1.31, W.white, d + .085);
      }
      for (const x of [-32.98, 19.82]) mooringBitts(m, x, s * 12.56, d, W.dark, .92);
    }
    m.post(-18, 0, 6.21, .29, W.grey, d + .86, 24);
    m.post(-18, 0, 6.21, .21, W.grey, d + 2.56, 24);
    hawser(m, -20.68, 0, d + 10, 3.8, 1.31, W.steel, W.grey);
    m.tube([-20.68, d + 12.93, 0], [-18, d + 27, 0], .119, W.dark, 5);
    m.tube([-18, d + 27, 0], [head[0], head[1] + 1, 0], .12, W.dark, 3); hoistBlock(m,head[0],0,d+5.99,head,W.red,.88);
    for (const s of [-1, 1]) m.tube([27, d, s * 4], [27, d + 13.2, s * 1.2], .4, W.dark, 4); m.box(27, 0, 1, 3.4, .6, W.dark, d + 13.2);
    // deckhouse, winches at the corners with their anchor wires, a generator, stores
    m.house(22, 36, 4.4, d, 3, W.white, {z: 8.4, top: W.roof}); windows(m, 22, 36, 4.4, d + 1.4, W.glass, {z: 8.4, h: .9, aft: true}); m.house(26, 34, 3.6, d + 3, 2.6, W.white, {z: 8.4, top: W.roof});
    windows(m, 26, 34, 3.6, d + 4.27, W.glass, {z: 8.4, h: .89, aft: true});
    for (const s of [-1, 1]) {
      hawser(m, -36, s * 11.4, d, 2.71, .91, W.steel, W.rust);
      hawser(m, 37.45, s * 6.82 - 3, d, 2.02, .74, W.steel, W.rust);
      vent(m, 29.74, 8.4 + s * 1.93, d + 5.6, 3.42, 2.04, W.grey, .59);
      railing(m, 26.31, 33.59, 8.4 + s * 3.46, d + 5.6, W.white);
    }
    deckSteps(m, 18.17, 9.16, d, 3.94, 3, W.grey, 1.15);
    for (const x of [24.44, 33.83]) lifeRing(m, x, 12.97, d + .83, W.white, .49);
    m.box(-2, 10.6, 8.1, 3.09, .47, W.grey, d + 1.58);
    vent(m, -2, 10.6, d + 2.05, 6.86, 2.76, W.steel, .34);
    deckVan(m,2,-10.5,d,tone(0x2e6a83,.9,.5));
    deckVan(m,9,-10.5,d,tone(0x8a7a55,.9,.5));
    m.box(-2,10.6,8,3,1.6,W.wood,d);
    // Ballast plates on the crane casing. Keep sight of the air
    // beneath the counterweight and of the support beneath the cab.
    for (let i=0; i<5; i++) {
      const y=d+3.48+.692*i;
      m.box(-32.04,0,.161,12.31,.089,W.steel,y);
      for (const s of [-1,1]) m.box(-30,s*6.246,3.89,.111,.089,W.steel,y);
    }
    for (const z of [-4.82,4.82]) m.box(-32.18,z,.226,.416,4.027,W.steel,d+3);
    const end = bulkhead(m,-31,d+7,-1);
    for (const z of [-2.38,2.38]) end.grille(z,.498,3.57,1.922);
    for (const s of [-1,1]) {
      m.tube([-18,d+1.52,s*4.02],[-29.82,d+3.12,s*4.28],.312,W.dark,5);
      m.tube([-17,d+1.79,s*3.94],[-10.26,d+3.82,s*4.87],.27,W.steel,5);
      railing(m,-29.83,-12.27,s*5.26,d+10,W.yellow,2.61);
      rail(m,[-30.17,d+10,s*4.47],[-30.17,d+10,0],W.yellow);
      sideLouver(m,-28.32,s*5.67,d+7.19,1.32,1.57,W.yellow);
      for (const x of [-24,-15.05]) {
        m.box(x,s*5.984,.99,.613,.18,W.yellow,d+4.21);
        m.tube([x,d+4.31,s*5.96],[x,d+5.83,s*5.89],.116,W.grey,6);
      }
      m.post(27,s*4,.703,.318,W.steel,d,10);
      m.tube([27,d+.314,s*4.218],[27,d+3.51,s*3.426],.222,W.yellow,5);
    }
    m.box(-10.87,-4.39,4.74,4.86,.297,W.steel,d+3.871);
    m.box(-10.85,-4.39,4.61,4.61,.21,W.white,d+7.36);
    m.box(-10.84,-6.48,4.23,.21,.218,W.yellow,d+4.24);
    sideDoor(m,-11.92,-6.425,d+4.22,W.white,1.901,-1);
    lifeRing(m,-10.11,-6.492,d+5.04,W.cream,.378);
    for (const x of [-9.38,-11.69]) m.box(x,-4.43,.146,3.67,.097,W.hatch,d+7.532);
    // Upper cabin access opens onto a clear walkway with
    // painted treads where the lower handrail meets the stairs.
    cabinAccess(m,26,8.163,d+3.127,W.white,{height:1.963});
    rail(m,[22.37,d+3,4.38],[22.37,d+3,7.95],W.cream);
    rail(m,[22.37,d+3,10.21],[22.37,d+3,12.36],W.cream);
    for (const x of [16.83,17.332,17.833]) m.plate(x,9.16,.247,1.39,W.yellow,d+.071);
    for (const side of [-1,1]) {
      sideLouver(m,-2,10.6+side*1.55,d+.296,6.91,1.11,W.wood,5,side);
      inspectionHatch(m,-33.83,side*6.63,d+.053,1.66,1.27,W.grey);
    }
    inspectionHatch(m,14.33,10.1,d+.053,1.75,1.23,W.grey);
    inspectionHatch(m,15.51,-10.46,d+.053,1.75,1.23,W.grey);
    deckLine(m,-10.21,10.98,()=>d+.047,.46,1.37,W.hatch,4,16);
    deckLine(m,22.21,-8.73,()=>d+.047,.41,1.34,W.hatch,4,16);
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
    for (let i=0; i<6; i++) openPile(m,-13,21,-6.5+i*2,d+1.3,i%3===1?tone(0x74503c,.9,.5):W.rust);
    for (let i=0; i<5; i++) openPile(m,-12,20,-5.5+i*2,d+2.82,i%2?W.rust:tone(0x6b5a4c,.9,.5));
    deckVan(m,-21,5,d,tone(0x2e6a83,.9,.5),{length:6,width:3,height:2.4});
    m.box(-21, -3, 5, 4, 2, W.wood, d); m.box(-22, -7.5, 3, 2, 1.8, W.yellow, d); m.box(8, 8, 9, 2.2, 1.4, tone(0x6f7558, .5, .5), d);
    for (const x of [-9, 0, 9, 18]) {
      m.box(x, -1.5, .26, 8.95, .18, W.steel, d + 3.702);
      for (const s of [-1, 1]) {
        const z = -1.5 + s * 6.7;
        m.tube([x, d + 3.79, -1.5 + s * 4.41], [x, d + 2.23, z - s * .78], .135, W.steel, 4);
        m.tube([x, d + 2.23, z - s * .78], [x, d + .21, z], .135, W.steel, 4);
        m.box(x, z, 1.13, .38, .56, W.yellow, d);
      }
    }
    m.box(-21, -3, 5.18, 4.18, .21, W.hatch, d + 1.92);
    for (const z of [-4.56, -3.8, -3, -2.2, -1.44]) m.plate(-21, z, 4.93, .6, W.wood, d + 2.164);
    for (const x of [-22.89, -19.11]) m.box(x, -3, .23, 4.29, 2.19, W.steel, d);
    for (const s of [-1, 1]) {
      m.plate(0, s * 8.73, 45, .18, W.yellow, d + .094);
      for (const x of [-27, -9, 9, 27]) mooringBitts(m, x, s * 9.2, d, W.dark);
    }
    vent(m, -22, -7.5, d + 1.78, 2.67, 1.71, W.grey, .24);
    vent(m, 8, 8, d + 1.37, 8, 1.86, W.steel, .34);
    // The bridle runs over a pair of rollers at the bow, not
    // through the foredeck. A steel shoe spreads the load of each eye.
    for (const s of [-1,1]) {
      const a = [26.82,d+.34,s*6.36], b = [29.42,d+.81,s*3.46];
      const c = [30.16,d+.626,s*3.23], end = [30.3,.5,0];
      m.box(a[0],a[2],1.8,.96,.22,W.grey,d);
      m.post(a[0],a[2],.274,.56,W.dark,d+.211,8);
      m.post(a[0],a[2],.379,.144,W.steel,d+.723,8);
      m.tube(a,b,.11,W.dark,6);
      m.tube(b,c,.11,W.dark,6);
      m.tube(c,end,.11,W.dark,6);
      m.tube([29.4,d+.39,s*2.81],[29.4,d+.39,s*4.16],.329,W.steel,10);
      for (const v of [2.74,4.23]) m.box(29.37,s*v,.62,.207,.679,W.dark,d);
      inspectionHatch(m,23.89,s*6.41,d+.053,1.6,1.19,W.steel);
      inspectionHatch(m,-26.9,s*4.18,d+.053,1.56,1.22,W.steel);
      fairlead(m,-18.6,s*9.213,d+.046,W.steel,1.11);
      // Bright pads and short bolted anchors interrupt the pipe rack.
      for (const x of [-9,0,9,18]) {
        const z=-1.5+s*6.7;
        for (const dx of [-.347,.347]) m.post(x+dx,z,.091,.1,W.dark,d+.516,5);
      }
      // Timber staves and sliding dog bolts on the smaller packing case.
      for (let i=0; i<7; i++) {
        const x = -23.24+i*.749;
        m.box(x,-3+s*2,.066,.116,1.91,W.hatch,d+.012);
      }
      for (const x of [-23.54,-18.46]) {
        for (let j=0; j<4; j++) {
          m.box(x,-3+s*(.28+j*.479),.153,.063,1.95,shade(W.wood,.62),d);
        }
      }
    }
    deckLine(m,-17.6,1.25,()=>d+.063,.35,1.27,W.hatch,5,18);
    deckLine(m,24.84,.49,()=>d+.076,.38,1.53,W.hatch,5,18);
    // Extra quarter guards protect the long square ends.
    for (const z of [-5.61,5.61]) {
      for (const dz of [-1.81,1.81]) m.post(-29.65,z+dz,.117,.864,W.dark,d,7);
      m.tube([-29.65,d+.814,z-1.81],[-29.65,d+.814,z+1.81],.104,W.grey,6);
    }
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
    hawser(m, -12, 0, d, 4.18, 1.25, W.steel, W.grey);
    for (const s of [-1, 1]) {
      // The covered launches sit on paired raised chocks.
      for (const x of [4.6, 7.45]) {
        m.box(x, s * 5.5, .48, 1.2, 1.72, W.cream, f + .91);
        m.tube([x, f + .47, s * 5.46], [x, f + 2.52, s * 6.01], .143, W.white, 5);
      }
      sideDoor(m, .94, s * 5.6, f + .14, W.white);
      lifeRing(m, 2.43, s * 5.78, f + 1.49, W.white);
      m.box(11.5, s * 5.59, 18.8, .24, .41, W.green, f);
      deckSteps(m, -9.48, s * 3.05, d, 3.49, 2.4, W.grey);
      mooringBitts(m,-28.53,s*4.236,d,W.steel);
      for (const dx of [-23, -19.6, -16.2]) m.plate(dx, s * 2.42, 2.13, .18, W.yellow, d + .045);
      vent(m, 12.6, s * 2.51, top, 2.81, 1.97, W.grey);
      m.tube([-27.6, d, s * 5.29], [-32.7, d + 6, s * 4.87], .17, W.grey, 5);
      m.tube([-26.13, d, s * 2.92], [-34.2, d + 8.6, s * 2.54], .072, W.dark, 4);
    }
    for (let i = 0; i < 8; i++) {
      m.plate(-25.9 + i * 1.29, 0, .64, 3.51, shade(paints.deck, .71), d + .036);
      m.box(-34.2, -4.59 + i * 1.28, .98, .23, 1.01, W.dark, d + 8.52);
    }
    m.box(-30.56, 0, 7.94, 4.31, .24, W.steel, d);
    for (const x of [-33.17, -29.72]) for (const s of [-1, 1]) m.plate(x, s * 1.83, 3.11, .21, W.yellow, d + .27);
    const tip = deckCrane(m,-9,5,d,4.5,10,190,W.yellow,{lift:.45,r:.6,cab:2,hook:false});
    hoistBlock(m,tip[0],tip[2],d+3.66,tip,W.yellow,.466);
    deckVan(m,-17,-4.6,d,W.white);
    deckVan(m,-24,-4.6,d,tone(0x2e6a83,.9,.5));
    boat(m,-20,4.6,d+.3,5.2,tone(0x33383d,.6,.5),{cover:W.orange});
    for (const x of [-21.38,-18.72]) {
      m.box(x,4.6,.48,2.24,.376,W.grey,d);
      for (const z of [3.76,5.44]) m.box(x,z,.33,.216,.742,W.white,d+.36);
    }
    for (const s of [-1, 1]) m.tube([-29.5, d, s * 5.4], [-34.2, d + 9, s * 4.6], .45, W.yellow, 4);
    m.box(-34.2, 0, .9, 10, .9, W.yellow, d + 8.6); hoistBlock(m,-34.2,0,d+2.84,[-34.2,d+8.6,0],W.dark,.59);
    // The house steps down onto the working deck through a shallow
    // breakwater. The stern gear is accessible from either grated walk.
    cabinAccess(m,-6,0,d+.118,W.white,{height:1.94});
    rail(m,[-5.81,f,-2.12],[-5.81,f,2.12],W.cream);
    for (const s of [-1,1]) {
      rail(m,[-5.78,f,s*3.99],[-5.78,f,s*5.71],W.cream);
      sideLouver(m,16.91,s*5.637,f+.302,3.08,.759,W.roof,4);
      fairlead(m,24.53,s*(h.half(24.53)-.19),h.deckY(24.53)+.918,W.grey,.79);
      mooringBitts(m,25.55,s*3.11,h.deckY(25.55)-.029,W.dark,.774);
      inspectionHatch(m,22.38,s*2.76,h.deckY(22.38),1.39,1.15,W.green);
      m.post(-29.5,s*5.4,.612,.54,W.grey,d,10);
      m.tube([-29.5,d+.394,s*4.83],[-29.5,d+.394,s*5.97],.256,W.dark,9);
      m.box(-26.42,s*2.92,1.03,.44,.423,W.steel,d);
      m.tube([-26.42,d+.24,s*2.92],[-30.3,d+4.39,s*2.72],.201,W.grey,8);
      // Steel access plates and the edges of the launch skid.
      for (let i=0; i<7; i++) {
        const x=-33.88+i*1.11;
        m.plate(x,s*.83,.963,1.38,shade(W.grey,i%2 ? .73 : .84),d+.281);
      }
      m.box(-30.66,s*2.14,7.63,.181,.23,W.hatch,d+.19);
      railing(m,-33.64,-30.06,s*5.79,d,W.white,1.88);
      // Feet and protective handrail for each side boat.
      m.box(6,s*5.511,5.71,1.691,.142,W.white,f+2.47);
      for (const x of [3.86,8.11]) {
        const shoulder=[x,f+4.46,s*5.49];
        m.tube([x,f+2.51,s*5.06],shoulder,.127,W.cream,5);
        m.tube(shoulder,[x,f+4.46,s*6.111],.111,W.cream,5);
        m.tube([x,f+4.46,s*5.962],[x,f+3.28,s*5.962],.038,W.steel,4);
      }
    }
    deckLine(m,24.95,0,h.deckY,.35,1.291,W.hatch,4,16);
    deckLine(m,-15.69,4.63,()=>d+.055,.33,1.11,W.hatch,4,14);
    // Slatted side panels and clear top lights on the two mobile labs.
    for (const x of [-17,-24]) {
      const shell = x===-17 ? W.white : W.blue;
      vent(m,x-.78,-4.59,d+2.61,2.31,1.67,W.grey,.406);
      m.box(x+1.46,-4.63,1.66,1.713,.178,W.cream,d+2.576);
      for (const s of [-1,1]) {
        m.plate(x+1.46+s*.357,-4.63,.583,1.51,glazed(W.glass),d+2.79);
        sideLouver(m,x+1.451,-4.6+s*1.23,d+.611,1.907,1.29,shell,6,s);
      }
    }
    sideDoor(m,-17.347,-3.369,d+.175,W.white,2.02,1);
    sideDoor(m,-24.347,-3.369,d+.175,W.blue,2.02,1);
    // A shaped beam and pair of grating covers around the forward winch.
    for (const z of [-.852,.852]) {
      m.box(30.5,z,2.29,1.06,.167,W.grey,h.deckY(30.5)+1.236);
      for (let i=0; i<6; i++) m.plate(29.56+i*.37,z,.201,.886,W.dark,h.deckY(30.5)+1.436);
    }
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
    const rubber = tone(0x191c20, .5, .5);
    for (const s of [-1, 1]) {
      const shell = (x, frac) => {
        const p = h.shell(x, frac, s);
        p[2] = s * Math.min(Math.abs(p[2]) + .074, B / 2 - .34);
        return p;
      };
      // Two rows of scuffed rubber roll round the stem. Pale bands
      // interrupt the rows where their retaining straps are secured.
      for (const frac of [.64, .86]) {
        for (let i = 0; i < 13; i++) {
          const x = 7.95 + i * .847, point = t => shell(x + t * .847, frac);
          m.tube(point(0), point(1.04), .402, rubber, 10);
          m.tube(point(.42), point(.5), .426, i % 3 === 1 ? W.grey : W.dark, 10);
        }
      }
      for (let k=0; k<4; k++) {
        const x = 7.95 + (3*k+1.46)*.847;
        const top = shell(x,.86), bottom = shell(x,.64);
        for (const p of [top,bottom]) p[2]=s*Math.min(5.51,Math.abs(p[2])+.417);
        const end = [x,y(x)+.95,s*(h.half(x)-.053)];
        const neck = [x,y(x)+.44,s*Math.min(h.half(x)+.066,5.51)];
        m.tube(bottom,top,.063,W.dark,4);
        m.tube(top,neck,.063,W.grey,4);
        m.tube(neck,end,.063,W.grey,4);
        m.box(x,end[2]-s*.131,.32,.342,.128,W.steel,end[1]-.034);
      }
      for (let i = 0; i < 7; i++) {
        const x = -15.5 + i * 3.4;
        tyre(m, h, x, d * .65, s, .87, rubber, .95, 16);
        const end = [x, y(x) + .89, s * Math.min(5.53, h.half(x) + .04)];
        const tyreTop = h.shell(x, 2.24 / y(x), s);
        tyreTop[2] = s * Math.min(5.55, Math.abs(tyreTop[2]) + .18);
        m.tube(end, tyreTop, .055, W.grey, 4);
        m.box(x, end[2] - s * .071, .31, .13, .17, W.dark, end[1] - .13);
      }
    }
    // Two cylindrical rubbers turn across the sloping transom.
    // Move their centres with the rake, so the lower one does not
    // float behind the hull. Short vertical straps return to the cap.
    const stern = -L/2, top = y(stern);
    for (const t of [.577,.824]) {
      const edge = h.shell(stern,t,1), x = edge[0]-.14;
      const along = z => [x,edge[1],z*2.37];
      m.tube(along(-1),along(1),.34,rubber,14);
      for (const f of [-.94,-.62,.62,.94]) {
        m.tube(along(f-.024),along(f+.024),.359,shade(rubber,2.18),12);
      }
    }
    for (const s of [-1,1]) {
      const z = 1.47*s;
      const lug = [stern-.013,top+.916,z];
      m.box(stern+.056,z,.237,.301,.142,W.grey,top+.828);
      m.tube(lug,[stern-.155,top-.074,z],.062,W.grey,4);
      m.tube([stern-.155,top-.074,z],[stern-.229,top*.824,z],.062,W.grey,4);
      m.tube([stern-.229,top*.824,z],[stern+.155,top*.577,z],.062,W.grey,4);
    }
    // Close the gap between the port and starboard bow pads.
    for (const t of [.64,.86]) {
      const end = h.shell(L/2,t,1), z = t>.8 ? .58 : .47;
      m.tube([end[0],end[1],-z],[end[0],end[1],z],.394,rubber,10);
      m.tube([end[0],end[1],-.073],[end[0],end[1],.073],.419,W.dark,10);
    }
    m.house(-2, 10.5, 3.7, d, 2.8, W.white, {cut: .8, top: W.roof});
    windows(m, 1.13, 10.5, 3.7, d + 1.4, W.glass, {h: .7, inset: .84});
    m.house(-2.22, 10.7, 3.94, d + 2.66, .18, W.cream, {cut: .83, top: W.green});
    m.house(3, 9.6, 3, d + 2.8, 2.5, W.white, {f: .5, a: .3, s: .3, cut: .8, top: W.roof, glazing: {glass: W.glass, sill: 1.1, h: .9}});
    poleMast(m, 5, 0, d + 5.3, 5.5, W.white, {yard: 3, scanner: 2}); m.box(9.4, 0, .5, .5, .9, W.red, d + 2.8);
    m.house(3.05, 9.38, 2.95, d + 5.23, .19, W.cream, {cut: .66, top: W.roof});
    for (const s of [-1, 1]) {
      funnel(m, .024, s * 2.3, d + 2.8, 2, 1.5, 3.4, W.orange, {rake: .1, cap: W.cap, band: W.white});
      deckSteps(m, -5.2, s * 2.66, d, 3.1, 2.8, W.grey);
      sideDoor(m, -.4, s * 3.7, d + .15, W.white);
      lifeRing(m, .88, s * 3.83, d + 1.63, W.cream);
      m.box(4.05, s * 3.69, 10.19, .18, .26, W.green, d + .03);
      railing(m, -1.31, 9.69, s * 3.77, d + 2.84, W.cream, 1.63);
      railing(m, 3.84, 8.66, s * 2.83, d + 5.42, W.white, 1.8);
      vent(m, 4.4, s * 1.44, d + 5.42, 1.38, 1, W.grey, .39);
      // Walkways are edged in worn yellow paint and drain over the side.
      for (let i=0; i<12; i++) {
        const x = -10.5+1.76*i;
        m.plate(x,s*4.73,1.59,.127,i%4===0 ? shade(W.yellow,.63): W.yellow,y(x)+.067);
      }
      for (let i=0; i<6; i++) {
        const x = -9+i*3.6;
        m.box(x,s*(h.half(x)-.39),.84,.22,.092,W.dark,y(x)+.017);
      }
      mooringBitts(m, 12.1, s * 2.54, y(12.1), W.dark, .87);
      mooringBitts(m, -12.1, s * 3.58, y(-12.1), W.dark, .87);
      m.tube([5, d + 8.6, 0], [4.21, d + 5.42, s * 2.4], .026, W.grey, 3);
    }
    // Rear access stays between the twin stairs, below the bridge.
    cabinAccess(m,-2,0,d+.17,W.white,{height:2.01});
    cabinAccess(m,3.015,0,d+2.935,W.white,{height:1.96,lean:.12});
    rail(m,[-2.02,d+2.84,-1.9],[-2.02,d+2.84,1.9],W.cream);
    rail(m,[3.21,d+5.42,-1.87],[3.21,d+5.42,1.87],W.cream);
    vent(m, .1, 0, d + 2.83, 1.9, 1.87, W.grey, .62);
    m.box(7.96, 0, .8, 3.8, .24, W.white, d + 5.4);
    for (let i = 0; i < 4; i++) m.plate(7.96, -1.35 + .9 * i, .58, .73, W.glass, d + 5.68);
    rail(m, [9.95, d + 2.84, -2.94], [9.95, d + 2.84, 2.94], W.cream);
    // the towing deck: winch, towing hook and H-bitt, the gob-rope arch, a coil of hawser
    hawser(m, -5.2, 0, d, 3.42, .88, W.steel, W.hatch);
    for (const s of [-1, 1]) {
      for (let i=0; i<3; i++) {
        const x = -6.63-i*.791;
        m.plate(x,s*1.48,.693,.115,W.yellow,y(x)+.047);
      }
      m.tube([-13.55, y(-14), s * 3.6], [-15.6, y(-15) + .9, s * 3.6], .13, W.dark, 6);
      m.post(-15.6, s * 3.6, .18, 1.1, W.grey, y(-15), 6);
    }
    // A short length of the tow lies slack on the deck. Small
    // keeper plates surround the sockets at the base of each bollard.
    const run = [[-5.2,d+2.13,0],[-6.03,d+1.683,-.082],[-7.13,d+1.01,-.202],
      [-8.48,y(-8.48)+.266,-.283],[-9.06,y(-9.06)+.123,-.302],
      [-9.85,y(-9.85)+.115,-.077],[-10.69,y(-10.69)+.185,.566],
      [-11.14,y(-11.14)+.32,1.197],[-11.442,y(-11.44)+.423,1.45],
      [-11.699,y(-11.7)+.465,1.377],[-11.866,y(-11.87)+.488,1.105]];
    for (let i=1; i<run.length; i++) m.tube(run[i-1],run[i],.079,W.hatch,6);
    for (const s of [-1,1]) {
      m.post(-11.5,s*1.1,.417,.145,W.steel,y(-11.5)-.015,9);
      m.post(-11.5,s*1.1,.28,1.3,W.dark,y(-11.5),9);
      m.post(14.8,s*2.02,.416,.14,W.steel,y(14.8)+.753,8);
    }
    m.box(-11.5,0,.5,2.8,.35,W.dark,y(-11.5)+.8);
    for (const s of [-1, 1]) m.tube([-15.6, y(-15) + .9, s * 3.6], [-15.6, y(-15) + 2.2, 0], .14, W.dark, 4);
    const line = tone(0xb8a77a, .3, .5);
    deckLine(m,-8.6,2.83,y,.32,1.18,line,4,16);
    deckLine(m,12.12,-.33,y,.21,.94,line,3,14);
    hawser(m, 14.6, 0, y(14.6), 2.16, .62, W.dark, W.steel);
    for (const s of [-1, 1]) {
      m.post(-11.5, s * 1.1, .37, .18, W.yellow, y(-11.5) + 1.3, 8);
      m.post(14.8, s * 2.02, .36, .84, W.dark, y(14.8), 8);
    }
    // The inspection covers sit on the spare side of the winch
    // and aft of the H-bitt, clear of the hawser and the steps.
    const oxide = shade(paints.deck,1.21);
    inspectionHatch(m,-8.37,-2.74,y(-8.37),1.69,1.14,oxide);
    inspectionHatch(m,-13.77,0,y(-13.77),1.28,1.77,oxide);
    for (const s of [-1,1]) {
      for (const x of [-13.26,8.03]) fairlead(m,x,s*(h.half(x)-.183),y(x)+.912,W.dark,.83);
      // Louvered uptakes at the foot of each casing.
      const offset = s*2.3, panel = (u,v,dz) => [-.976-v*.018+dz,d+2.8+v,offset+u];
      const slat = (v0,v1,p,depth) => m.face(p,[panel(-.29,v0,depth),panel(.29,v0,depth),
        panel(.29,v1,depth),panel(-.29,v1,depth)],[-.4,d+3.2,offset]);
      slat(.28,1.376,W.dark,-.044);
      for (let i=0; i<6; i++) slat(.376+i*.165,.46+i*.165,W.orange,-.069);
      m.tube([1.155,d+2.85,s*2.85],[.748,d+5.44,s*2.75],.093,W.pipe,6);
      m.tube([.748,d+5.44,s*2.75],[.114,d+5.44,s*2.39],.093,W.pipe,6);
      // Stepping treads and a marked border at the two ladders.
      for (let j=0; j<9; j++) {
        const u = -5.2+(j+.07)*3.1/9;
        m.plate(u,s*2.66,.069,.966,j===0||j===8?W.yellow:W.roof,d+(j+1)*2.8/9+.026);
      }
    }
    h.streaks(W.rust, seeded(38), 8, {len: [.3, .7], width: [.2, .5]});
    return {L, B, deck: d};
  },
};
