// Small-scale fittings around bridge wings and the decks of working boats.
// The same routines take the material of the surrounding structure, so paint
// and brightly coloured trim never override the vessel's underlying tones.
import {glazed, painted, rail, shade} from './target-shipyard.js';

const sides = [-1, 1], tau = 2 * Math.PI;

export function railing(m, x0, x1, z, y, metal, spacing = 2.55) {
  const n = Math.max(1, Math.ceil((x1 - x0) / spacing));
  const point = i => [x0 + (x1 - x0) * i / n, y, z];
  for (let i = 0; i < n; i++) rail(m, point(i), point(i + 1), metal, i === n - 1);
}

// A painted ring with four white tape bands and a small bracket.
// Each segment shares its two corners with the next one.
export function lifeRing(m, x, z, y, metal, radius = .48) {
  const bright = painted(0xe46b25, metal), white = painted(0xe9e5d9, metal);
  const point = (i, r, depth) => {
    const a = (i - .5) * tau / 16;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z + Math.sign(z) * depth];
  };
  m.box(x, z, radius * .83, .12, radius * .23, white, y - radius * .81);
  for (let i = 0; i < 16; i++) {
    const a = point(i, radius * .94, .081), b = point(i + 1, radius * .94, .081);
    const tape = i % 4 ? bright : white;
    m.face(tape, [a, b, point(i + 1, radius * .55, .081), point(i, radius * .55, .081)],
      [x, y, 0]);
    m.face(shade(tape, .88), [a, b, point(i + 1, radius, -.062), point(i, radius, -.062)], [x, y, z]);
  }
}

// Raised hatch with visible rounded corners, rubber gasket and paired
// external hinges. The little inset is where the glazing catches light.
export function sideDoor(m, x, z, y, metal, height = 1.95, side = Math.sign(z), lean = 0) {
  const width = height * .52;
  const panel = (h, depth) => z + side * (depth - h * lean);
  function outline(w, h, depth, colour, mid=height/2) {
    const a = w / 2, b = h / 2, r = w * .13;
    const path = [[-a, -b + r], [-a + r, -b], [a - r, -b], [a, -b + r],
      [a, b - r], [a - r, b], [-a + r, b], [-a, b - r]];
    m.face(colour, path.map(([u, v]) => [x + u, y + v + mid, panel(v+mid,depth)]), [x, y, z - side]);
  }
  outline(width, height, .067, shade(metal, .24));
  outline(width * .88, height * .94, .094, shade(metal, .84));
  outline(width * .46, height * .24, .119, glazed(painted(0x263b45, metal)), height*.73);
  m.box(x + width * .26, panel(height*.46,.147), .22, .1, .067, shade(metal, .36), y + height * .46);
  for (const h of [.14, .72]) m.box(x - width * .45, panel(height*h,.127), .15, .086, .17, metal, y + height * h);
}

// A shallow companionway on the back of a cabin. The inclined
// coaming, its recessed panel and the round light follow the wall's
// actual rake, including on the smallest boats.
export function cabinAccess(m, x, z, y, metal, {height=1.87, lean=0, side=-1}={}) {
  const surface = (u, v, offset) => [x + lean*v + side*offset, y + v, z + u];
  const back = [x - side,y,z];
  const dark = shade(metal,.24), glass = glazed(painted(0x1b3541,metal));
  const panel = (u,v,w,h,offset,tint) => {
    const a = w*.5, b = h*.5, r = .13*Math.min(w,h);
    const points = [[-a,-b+r],[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r]];
    m.face(tint,points.map(([du,dv]) => surface(u+du,v+dv,offset)),back);
  };
  panel(.41,height*.5,.91,height,.048,dark);
  panel(.41,height*.5,.812,height-.095,.079,shade(metal,.85));
  panel(.41,height*.69,.57,.51,.098,dark);
  panel(.41,height*.69,.49,.42,.111,glass);
  m.box(x + height*.41*lean + side*.116,z+.145,.109,.21,.067,dark,y+height*.41);
  for (const f of [.18,.79]) m.box(x+height*f*lean+side*.114,z+.824,.09,.13,.18,metal,y+height*f);
  const light = (r,o) => Array.from({length:12},(_,i) => {
    const a = tau*i/12;
    return surface(-.63+Math.cos(a)*r,height*.67+Math.sin(a)*r,o);
  });
  m.face(dark,light(.347,.051),back);
  m.face(shade(metal,.84),light(.312,.076),back);
  m.face(glass,light(.253,.09),back);
  const sill = x+height*lean+side*.12;
  m.box(sill,z,.21,2.22,.083,metal,y+height+.03);
}

export function deckSteps(m, x, z, y, run, rise, metal, width = .97) {
  const n = Math.max(4, Math.round(rise / .315)), railPaint = shade(metal, 1.21);
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n;
    m.box(x + run * u, z, Math.abs(run) / n + .05, width, .073, metal, y + (i + 1) * rise / n - .073);
  }
  for (const side of sides) {
    const dz = z + side * width * .5, point = (i, h) => [x + run * i, y + rise * i + h, dz];
    m.tube(point(0, .03), point(1, .03), .105, metal, 4);
    m.tube(point(0, 1.04), point(1, 1.04), .055, railPaint, 4);
    for (const p of [0, .5, 1]) m.tube(point(p, .03), point(p, 1.04), .04, railPaint, 3);
  }
}

export function vent(m, x, z, y, l, w, metal, h = .53) {
  const recess = shade(metal, .22), rim = shade(metal, 1.38);
  m.box(x, z, l, w, h, metal, y);
  m.plate(x, z, l - .16, w - .13, recess, y + h + .024);
  const n = Math.max(4, Math.round(l / .19));
  for (let i = 0; i < n; i++)
    m.plate(x + l * .86 * ((i + .5) / n - .5), z, .079, w - .08, rim, y + h + .056);
}

// The tow cable is laid up on a ribbed reel, with cheeks at both ends and
// a gap under the roll. Its two feet sit on a single base plate.
export function hawser(m, x, z, y, l, r, metal, rope) {
  const frame = shade(metal, .59), light = shade(metal, 1.36), dy = y + 1.39 * r;
  m.box(x, z, 2.73 * r, l + .62, .18, frame, y);
  const axis = a => [x, dy, z + a * l];
  m.tube(axis(-.46), axis(.46), r, rope, 14);
  for (let i = 0; i < 9; i++) {
    const a = .092 * (i - 4);
    m.tube(axis(a - .008), axis(a + .008), r * 1.024, shade(rope, .61), 8);
  }
  for (const s of sides) {
    m.tube(axis(.417 * s), axis(.47 * s), r * 1.26, light, 12);
    m.tube(axis(.47 * s), axis(.49 * s), r * .91, frame, 10);
    m.tube(axis(.49 * s), axis(.61 * s), r * .34, metal, 8);
    m.box(x, z + s * l * .53, 1.24 * r, .18, r * 1.54, metal, y + .13);
    for (const t of sides) m.tube([x + t * r, y + .13, z + s * l * .53],
      [x, dy + r * .1, z + s * l * .53], r * .16, frame, 4);
  }
}

export function mooringBitts(m, x, z, y, metal, height = .72) {
  m.box(x, z, 1.57 * height, .8 * height, .15, shade(metal, .59), y);
  for (const s of sides) {
    const dx = x + s * height * .42;
    m.post(dx, z, height * .225, height, metal, y + .12, 6);
    m.post(dx, z, height * .328, .11, shade(metal, 1.47), y + height + .09, 6);
  }
}

// A reusable fish tote with a projecting rim, a darker inset top and
// hand grips. The edge catches the sun even when seen from down the pier.
export function deckCrate(m,x,z,y,l,w,h,paint) {
  const rim = shade(paint,1.34), inside = shade(paint,.36);
  m.box(x,z,l,w,h-.079,paint,y);
  m.box(x,z,l+.082,w+.082,.089,rim,y+h-.081);
  m.plate(x,z,l-.113,w-.113,inside,y+h+.021);
  for (const side of sides) {
    const point = (dx,dy) => [x+dx,y+h+dy,z+side*(w*.5+.029)];
    m.face(shade(paint,.24),[point(-.16,-.228),point(.16,-.228),
      point(.16,-.121),point(-.16,-.121)],[x,y,z]);
  }
}

// A length of laid line curling toward the outside. Two bright ridges
// and a dark valley between neighbouring turns give depth without a
// cylinder mesh per segment. Each point uses the local deck height.
export function deckLine(m,x,z,deck,inside,outside,paint,turns=3,count=12) {
  const n = turns*count, width = (outside-inside)/(turns+1);
  let last;
  for (let i=0; i<=n; i++) {
    const a = tau*i/count, c = Math.cos(a), s = Math.sin(a);
    const r = inside+width*(i/count+.5);
    const p = (t, rise) => {
      const u = x+(r+width*t)*c;
      return [u,deck(u)+.039+rise*width,z+(r+width*t)*s];
    };
    const row = [p(-.45,.07),p(0,.81),p(.45,.07)];
    const normals = [[-.92*c,.392,-.92*s],[0,1,0],[.92*c,.392,.92*s]];
    if (i) for (let j=0; j<2; j++) {
      m.quad(paint,last.row[j],last.row[j+1],row[j+1],row[j],
        [last.normals[j],last.normals[j+1],normals[j+1],normals[j]]);
    }
    last = {row,normals};
  }
}

// Shallow service hatch, set into the deck with a gasket and two dogs.
// Corners are clipped in the same plane as the raised coaming.
export function inspectionHatch(m,x,z,y,length,width,metal) {
  const a = length*.5, b = width*.5;
  const base = shade(metal,.38), hinge = shade(metal,1.53);
  m.house(x-a,x+a,b,y-.066,.191,base,{z,cut:.117});
  m.house(x-a+.066,x+a-.066,b-.066,y+.123,.093,metal,{z,cut:.092});
  for (const side of sides) {
    m.box(x-.82*a,z+side*.53*b,.22,.132,.09,hinge,y+.198);
    m.box(x+.76*a,z+side*.51*b,.079,.223,.086,base,y+.201);
  }
  for (const side of sides) m.post(x+.32*a,z+side*.172,.036,.136,hinge,y+.2,4);
  m.box(x+.32*a,z,.081,.411,.068,hinge,y+.302);
}

// A fairlead at the top of a bulwark. The drums turn on a shadowed
// bed and the crossbar bridges the opening for the line.
export function fairlead(m,x,z,y,metal,scale=1) {
  const dark = shade(metal,.37), rim = shade(metal,1.56);
  m.box(x,z,1.66*scale,.584*scale,.138*scale,dark,y);
  for (const side of sides) {
    const u = x+side*.539*scale;
    m.post(u,z,.172*scale,.516*scale,metal,y+.128*scale,8);
    m.post(u,z,.192*scale,.118*scale,rim,y+.596*scale,8);
  }
  m.tube([x-.59*scale,y+.622*scale,z],[x+.59*scale,y+.622*scale,z],.09*scale,metal,6);
}
