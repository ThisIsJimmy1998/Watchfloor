import {applyLacquer} from './lacquer.js';
import * as THREE from 'three';

// Local +X points forward, with the dark glass on top (+Y). Port is -Z.
// Both jets are fictional twin-engine fighters about 2.26 units long:
// "kestrel" has shoulder extensions, a clipped diamond wing, tailplanes and
// widely spaced engines; "morrow" is a two-seat canard delta with its engines
// side by side. Neither follows one real type.
const sides = [-1, 1];
const lerp = THREE.MathUtils.lerp;
const profile = v => 2.598*Math.sqrt(v)*(1-v);

// Monotone interpolation of hand-drawn stations [x,y,w,up,down,ez,eu,ed,z],
// so a narrow radius never overshoots between two of them.
function spline(stations) {
  const rows = stations.map(r => [...r, ...[0,0,0,0,0,1,1,1,0].slice(r.length)]).sort((a,b) => a[0]-b[0]);
  const slopes = rows.map((row,i) => row.map((v,k) => {
    const a = i ? (v-rows[i-1][k])/(row[0]-rows[i-1][0]) : null;
    const b = i<rows.length-1 ? (rows[i+1][k]-v)/(rows[i+1][0]-row[0]) : null;
    return a === null ? b : b === null ? a : a*b <= 0 ? 0 : 2*a*b/(a+b);
  }));
  return x => {
    let i = 0;
    while (i < rows.length-2 && x > rows[i+1][0]) i++;
    const h = rows[i+1][0]-rows[i][0], t = THREE.MathUtils.clamp((x-rows[i][0])/h,0,1);
    return rows[i].map((v,k) => k ? (2*t*t*t-3*t*t+1)*v + (t*t*t-2*t*t+t)*h*slopes[i][k]
      + (3*t*t-2*t*t*t)*rows[i+1][k] + (t*t*t-t*t)*h*slopes[i+1][k] : x);
  };
}

// Evenly spaced samples plus named cuts, and a thin band around each line.
function ticks(from, to, count, cuts = [], lines = [], half = 0) {
  const values = Array.from({length:count+1}, (_,i) => lerp(from,to,i/count));
  for (const v of cuts) values.push(v);
  for (const v of lines) values.push(v-half, v+half);
  const low = Math.min(from,to), high = Math.max(from,to);
  const sorted = values.filter(v => v >= low-1e-9 && v <= high+1e-9).sort((a,b) => a-b)
    .filter((v,i,all) => !i || v-all[i-1] > 1e-6);
  return from > to ? sorted.reverse() : sorted;
}

// Every quad owns its corners, so a panel line or a marking is a crisp change
// of colour in the skin itself. Normals are then welded by position within
// each smoothing group, which keeps the curved skins smooth across them.
function airframe(base) {
  const points = [], colors = [], glass = [], lamps = [], smoothing = [], triangles = [];
  let group = 0;
  const paint = (hex, gain = 1) => {
    const c = new THREE.Color(hex).multiplyScalar(gain);
    return new THREE.Color(c.r/base.r, c.g/base.g, c.b/base.b);
  };
  const glow = hex => new THREE.Color(hex);
  function quad(a, b, c, d, color, glazed = 0, lamp = 0) {
    const i = points.length/3;
    for (const p of [a,b,c,d]) {
      points.push(p[0],p[1],p[2]);
      colors.push(color.r,color.g,color.b);
      glass.push(glazed);
      lamps.push(lamp);
      smoothing.push(group);
    }
    triangles.push(i,i+1,i+2,i,i+2,i+3);
  }

  // A lofted body. Each half ring runs from the crown (0) to the keel (pi)
  // and is mirrored exactly. `joins` are circumferential panel lines and
  // `seams` [angle,from,to] run along the body.
  function hull(stations, {from, to, step = .045, joins = [], seams = [], cuts = [], around = 12,
    angles = [], tone, rake = 0, mirror = 1, line, lineWidth = .0013}) {
    const at = spline(stations), dark = line;
    const xs = ticks(from,to,Math.max(1,Math.round(Math.abs(from-to)/step)),cuts,joins,lineWidth);
    const half = ticks(0,Math.PI,around,angles,seams.map(s => s[0]),.011);
    const ring = x => {
      const [, y, w, up, down, ez, eu, ed, z] = at(x);
      const fade = Math.max(0,1-Math.abs(from-x)/.2);
      const point = (a, flip) => {
        const s = Math.sin(a), c = Math.cos(a);
        const h = c >= 0 ? up*Math.abs(c)**eu : -down*Math.abs(c)**ed;
        return [x+rake*fade*c, y+h, mirror*(z+flip*w*Math.abs(s)**ez)];
      };
      const right = half.map(a => point(a,1));
      return [...right, ...half.slice(1,-1).reverse().map(a => point(a,-1))];
    };
    const rings = xs.map(ring), n = rings[0].length;
    group++;
    for (let i = 0; i < xs.length-1; i++) {
      const x = (xs[i]+xs[i+1])/2;
      const join = joins.some(j => Math.abs(j-x) < lineWidth);
      for (let j = 0; j < n; j++) {
        const k = (j+1)%n, cell = Math.min(j,n-1-j);
        const a = (half[cell]+half[cell+1])/2, flip = j < half.length-1 ? 1 : -1;
        const seam = seams.some(([s,start,end]) => Math.abs(s-a) < .011 && x < Math.max(start,end) && x > Math.min(start,end));
        const finish = tone(x,a,flip*mirror);
        const [color, glazed = 0, lamp = 0] = Array.isArray(finish) ? finish : [finish];
        const marked = (join || seam) && !lamp && dark;
        if (mirror > 0) quad(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],marked ? dark : color,marked ? 0 : glazed,lamp);
        else quad(rings[i][k],rings[i+1][k],rings[i+1][j],rings[i][j],marked ? dark : color,marked ? 0 : glazed,lamp);
      }
    }
    return {first:rings[0], last:rings.at(-1)};
  }

  // Close a ring with a recessed, shaded duct: an intake or a jet pipe.
  function duct(ring, depth, lip, wall, floor, inset = .12) {
    const centre = [0,1,2].map(k => ring.reduce((sum,p) => sum+p[k],0)/ring.length);
    const toward = (p,t,dx) => [lerp(p[0],centre[0],t)+dx,lerp(p[1],centre[1],t),lerp(p[2],centre[2],t)];
    const inner = ring.map(p => toward(p,inset,0)), deep = ring.map(p => toward(p,inset+.16,depth));
    const hub = toward(centre,0,depth);
    for (const [a,b,color] of [[ring,inner,lip],[inner,deep,wall]]) {
      group++;
      for (let j = 0; j < ring.length; j++) {
        const k = (j+1)%ring.length;
        quad(a[j],a[k],b[k],b[j],color);
      }
    }
    group++;
    for (let j = 0; j < ring.length; j++) quad(deep[j],deep[(j+1)%ring.length],hub,hub,floor);
  }

  // A wing, tailplane or fin between spanwise stations [s,lead,trail,thick,lift].
  // `tilt` turns the span about the X axis. Lines {u:[a,b],v} follow a
  // constant fraction of the chord and lines {u,v:[a,b]} run along it.
  function surface(side, {at:[z0,y0], tilt = 0, stations, across = 8, cuts = {}, lines = [], tone, edge, line, gap}) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt), span = stations.at(-1)[0];
    const chord = (stations[0][1]-stations[0][2]+stations.at(-1)[1]-stations.at(-1)[2])/2;
    const hu = .0013/span, hv = .0013/chord;
    const station = u => {
      const s = u*span;
      let i = 0;
      while (i < stations.length-2 && s > stations[i+1][0]) i++;
      const a = stations[i], b = stations[i+1], t = (s-a[0])/(b[0]-a[0]);
      return [s, lerp(a[1],b[1],t), lerp(a[2],b[2],t), lerp(a[3],b[3],t), lerp(a[4]??0,b[4]??0,t)];
    };
    const point = (u,v,k) => {
      const [s,lead,trail,thick,lift] = station(u);
      const h = lift+k*.5*thick*profile(v);
      return [lerp(lead,trail,v), y0+s*sin+h*cos, side*(z0+s*cos-h*sin)];
    };
    const us = ticks(0,1,across,[...stations.map(s => s[0]/span),...(cuts.u ?? []),...lines.flatMap(l => Array.isArray(l.u) ? l.u : [])],
      lines.filter(l => !Array.isArray(l.u)).map(l => l.u),hu);
    const vs = ticks(0,1,1,[.012,.045,.11,.22,.36,.5,.64,.78,.9,...(cuts.v ?? []),...lines.flatMap(l => Array.isArray(l.v) ? l.v : [])],
      lines.filter(l => !Array.isArray(l.v)).map(l => l.v),hv);
    const inside = (range,x) => x > range[0] && x < range[1];
    for (const k of [1,-1]) {
      group++;
      for (let i = 0; i < us.length-1; i++) for (let j = 0; j < vs.length-1; j++) {
        const u = (us[i]+us[i+1])/2, v = (vs[j]+vs[j+1])/2;
        let color = tone(u,v,k>0);
        for (const l of lines) {
          if (l.top !== undefined && l.top !== (k>0)) continue;
          const hit = Array.isArray(l.u) ? inside(l.u,u) && Math.abs(v-l.v) < hv : Math.abs(u-l.u) < hu && inside(l.v,v);
          if (hit) color = l.gap ? gap : line;
        }
        const corners = [point(us[i],vs[j],k),point(us[i+1],vs[j],k),point(us[i+1],vs[j+1],k),point(us[i],vs[j+1],k)];
        if (k*side > 0) corners.reverse();
        quad(...corners,color);
      }
    }
    group++;
    for (let j = 0; j < vs.length-1; j++)
      quad(point(1,vs[j],1),point(1,vs[j+1],1),point(1,vs[j+1],-1),point(1,vs[j],-1),edge);
    return point;
  }

  // Overlapping convergent petals around a dark pipe, one flat facet each.
  function nozzle(z, y, front, rear, wide, narrow, petals, shades, pipe) {
    const at = (x,r,a) => [x, y+r*Math.cos(a), z+r*Math.sin(a)];
    const count = petals*2, ring = [];
    for (let i = 0; i < count; i++) {
      const a = 2*Math.PI*i/count, b = 2*Math.PI*(i+1)/count;
      group++;
      // Alternate petals sit a little proud of their neighbours.
      const lift = i%2 ? 1 : 1.035;
      quad(at(front,wide*lift,a),at(rear,narrow*lift,a),at(rear,narrow*lift,b),at(front,wide*lift,b),shades[i%2]);
      ring.push(at(rear,narrow,a));
    }
    duct(ring,front-rear+.03,shades[1],pipe[0],pipe[1],.07);
  }

  function rod(a, b, r, tip, color, n = 6, lamp = 0) {
    const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
    const u = new THREE.Vector3(0,1,0).cross(axis);
    if (u.lengthSq() < 1e-6) u.set(0,0,1);
    u.normalize();
    const v = new THREE.Vector3().crossVectors(axis,u);
    const at = (p,radius,i) => {
      const t = 2*Math.PI*i/n;
      return [0,1,2].map(k => p[k]+radius*(Math.cos(t)*u.getComponent(k)+Math.sin(t)*v.getComponent(k)));
    };
    group++;
    for (let i = 0; i < n; i++) quad(at(a,r,i),at(a,r,i+1),at(b,tip,i+1),at(b,tip,i),color,0,lamp);
  }

  function bulb(centre, radii, color, lamp = 0, glazed = 0) {
    const [x,y,z] = centre, [a,b,c] = radii;
    hull([[x+a,y,0,0,0],[x+.7*a,y,.72*c,.72*b,.72*b],[x,y,c,b,b],[x-.7*a,y,.72*c,.72*b,.72*b],[x-a,y,0,0,0]]
      .map(r => [...r,1,1,1,z]),{from:x+a,to:x-a,step:a/2,around:6,tone:() => [color,glazed,lamp]});
  }

  function geometry() {
    const count = points.length/3, normals = new Float32Array(points.length), sums = new Map(), keys = new Array(count);
    for (let i = 0; i < count; i++) {
      keys[i] = smoothing[i]+'|'+Math.round(points[3*i]*2e4)+'|'+Math.round(points[3*i+1]*2e4)+'|'+Math.round(points[3*i+2]*2e4);
      if (!sums.has(keys[i])) sums.set(keys[i],new THREE.Vector3());
    }
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < triangles.length; i += 3) {
      a.fromArray(points,3*triangles[i]);
      b.fromArray(points,3*triangles[i+1]).sub(a);
      c.fromArray(points,3*triangles[i+2]).sub(a);
      b.cross(c);
      for (let k = 0; k < 3; k++) sums.get(keys[triangles[i+k]]).add(b);
    }
    for (const sum of sums.values()) if (sum.lengthSq() > 0) sum.normalize(); else sum.set(0,1,0);
    for (let i = 0; i < count; i++) sums.get(keys[i]).toArray(normals,3*i);
    const mesh = new THREE.BufferGeometry();
    mesh.setAttribute('position', new THREE.Float32BufferAttribute(points,3));
    mesh.setAttribute('normal', new THREE.BufferAttribute(normals,3));
    mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
    mesh.setAttribute('glazed', new THREE.Float32BufferAttribute(glass,1));
    mesh.setAttribute('lamp', new THREE.Float32BufferAttribute(lamps,1));
    mesh.setIndex(triangles);
    return mesh;
  }
  return {paint, glow, quad, hull, duct, surface, nozzle, rod, bulb, geometry};
}

const silver = 0xaab1b5, graphite = 0x454c50;
const liveries = {
  // Dark sea grey with a paler underside.
  kestrel: {skin:0x434a4f, second:0x4a5258, belly:0x5f6a72, radome:0x383e43, edge:0x33393e, line:0x262b2f,
    gap:0x171a1d, metal:0x565453, hot:0x413d3b, petals:[0x302e2d,0x232222], frame:0x23282c, mark:0x66727a,
    red:0x93382f, white:0xb4bcc1, dark:0x0d1013, antiglare:0x2a2f33},
  // Pale air-superiority grey with a darker radome and bare metal aft.
  morrow: {skin:0x9ea6ab, second:0x939ba1, belly:0xb2b9be, radome:0x868e94, edge:0x899197, line:0x71787d,
    gap:0x474d52, metal:0x7c7976, hot:0x635d59, petals:[0x4f4b48,0x3b3938], frame:0x4e555b, mark:0x77818a,
    red:0xa9443a, white:0xe4e8ea, dark:0x14181c, antiglare:0x4d555c}
};
const lampRed = 0xff2a1a, lampGreen = 0x1dff9a, lampWhite = 0xfff4dd, lampStrip = 0xa9bf62;

function kestrel(kit, c) {
  const {hull, duct, surface, nozzle, rod, bulb} = kit;
  const upper = a => a < 1.75;
  // Forebody, dorsal spine and the sting between the engines.
  hull([[1.15,-.004,0,0,0,1,1,1],[1.13,-.004,.011,.01,.011],[1.04,-.004,.036,.031,.036],[.93,-.004,.059,.05,.058],
    [.8,-.002,.08,.064,.07,.95,1.12,1],[.66,0,.1,.074,.078,.9,1.2,1],[.5,.002,.118,.084,.082,.9,1.25,1],
    [.4,.004,.127,.104,.083,.9,1.3,1],[.3,.006,.134,.112,.082,.9,1.35,1],[.1,.008,.14,.108,.078,.9,1.4,1],
    [-.2,.008,.135,.093,.07,.9,1.4,1],[-.5,.006,.112,.072,.06,.9,1.3,1],[-.8,.004,.07,.048,.044,1,1.1,1],
    [-.97,.002,.036,.03,.028],[-1.045,.002,.014,.012,.012],[-1.062,.002,0,0,0]], {
    from:1.15, to:-1.062, step:.05, around:14, joins:[.93,.34,.1,-.2,-.5,-.82], cuts:[.84,.7,.8,.955],
    angles:[.5,1.28,1.46,1.75], seams:[[1.05,.9,.4]], line:c.line,
    tone:(x,a) => x > .93 ? c.radome : x > .8 && x < .955 && a < .5 ? c.antiglare :
      x < .84 && x > .7 && a > 1.28 && a < 1.46 ? [c.strip,0,.4] : x < -.82 ? c.metal : upper(a) ? c.skin : c.belly});
  rod([1.14,-.004,0],[1.19,-.004,0],.004,.0015,c.frame,5);
  // The broad lifting body that carries the wing and shoulder extensions.
  hull([[.74,.004,.07,.02,.02,1,1.7,1.7],[.62,.004,.108,.026,.03,1,1.7,1.7],[.45,.004,.152,.032,.034,1,1.7,1.7],
    [.3,.004,.2,.036,.036,1,1.7,1.7],[.2,.004,.236,.038,.036,1,1.7,1.7],[.05,.004,.245,.038,.036,1,1.6,1.6],
    [-.55,.004,.245,.036,.034,1,1.6,1.6],[-.82,.004,.215,.03,.03,1,1.5,1.5],[-.93,.004,.15,.02,.02,1,1.5,1.5]], {
    from:.74, to:-.93, step:.07, around:10, joins:[.34,-.2,-.55], angles:[1.3,1.57], line:c.line,
    tone:(x,a) => a > 1.3 && a < 1.57 && x > .2 ? c.edge : a < 1.57 ? c.skin : c.belly});
  for (const side of sides) {
    // Engine nacelle from a raked intake under the extension to the jet pipe.
    const nacelle = hull([[.3,-.075,.07,.045,.055,.5,.5,.55,.142],[.16,-.07,.074,.055,.06,.6,.6,.6,.14],
      [-.1,-.045,.082,.07,.07,.85,.9,.8,.137],[-.4,-.018,.086,.086,.08,1,1,.9,.135],[-.7,-.004,.086,.086,.082,1,1,1,.135],
      [-.9,0,.082,.082,.08,1,1,1,.135],[-.935,0,.079,.079,.079,1,1,1,.135]], {
      from:.3, to:-.935, step:.06, around:12, mirror:side, rake:.05, joins:[.12,-.3,-.6,-.86], cuts:[.27], line:c.line,
      tone:(x,a) => x > .27 ? c.edge : x < -.86 ? c.hot : x < -.6 ? c.metal : a < 1.75 ? c.skin : c.belly});
    duct(nacelle.first,-.09,c.edge,c.dark,c.dark,.1);
    nozzle(side*.135,0,-.935,-1.062,.079,.061,9,c.petals,[c.dark,c.hot]);

    const lines = [
      {u:[.04,.96],v:.13},{u:[.05,.58],v:.74,gap:true},{u:[.6,.94],v:.76,gap:true},
      {u:.05,v:[.74,1],gap:true},{u:.59,v:[.74,1],gap:true},{u:.94,v:[.76,1],gap:true},
      {u:[.04,.8],v:.42},{u:.3,v:[.13,.74]},{u:.62,v:[.13,.76]}
    ];
    surface(side,{at:[.2,.006],tilt:-.025,across:8,lines,line:c.line,gap:c.gap,edge:c.edge,cuts:{u:[.52,.74],v:[.3,.37,.45,.52]},
      stations:[[0,.215,-.565,.04],[.5,-.335,-.515,.012],[.514,-.37,-.505,.006]],
      tone:(u,v,top) => v < .045 ? c.edge : !top ? c.belly :
        u > .52 && u < .74 && ((v > .3 && v < .37) || (v > .45 && v < .52)) ? c.mark :
        v > .75 && u > .05 && u < .94 ? c.second : c.skin});
    // All-moving tailplanes reach just past the jet pipes.
    surface(side,{at:[.2,-.004],tilt:-.03,across:5,line:c.line,gap:c.gap,edge:c.edge,
      lines:[{u:[.1,.95],v:.16},{u:.1,v:[0,1],gap:true}],
      stations:[[0,-.6,-.97,.026],[.27,-.925,-1.058,.008],[.28,-.955,-1.05,.004]],
      tone:(u,v,top) => v < .06 ? c.edge : top ? c.skin : c.belly});
    // Outward-canted fin with a rudder, a pale tip and the red and white flash.
    surface(side,{at:[.2,.034],tilt:1.13,across:6,line:c.line,gap:c.gap,edge:c.edge,
      lines:[{u:[.12,.86],v:.68,gap:true},{u:.12,v:[.68,1],gap:true},{u:.86,v:[0,1]}],
      cuts:{u:[.56,.63,.66,.73],v:[.2,.56]},
      stations:[[0,-.43,-.93,.03],[.275,-.77,-.955,.01],[.285,-.795,-.95,.005]],
      tone:(u,v) => v < .05 ? c.edge : u > .86 ? c.radome :
        v > .2 && v < .56 && u > .56 && u < .73 ? (u > .63 && u < .66 ? c.white : c.red) : c.skin});
    bulb([-.47,.012,side*.716],[.011,.005,.005],side < 0 ? c.portLamp : c.starboardLamp,1);
    // A short probe under each intake duct.
    rod([.03,-.07,side*.12],[.03,-.1,side*.12],.004,.003,c.frame,4);
  }
  // Single-seat canopy: a windscreen arch, a sill and a rear hoop.
  hull([[.815,.064,0,0,0],[.79,.066,.03,.02,.02],[.7,.071,.056,.047,.03],[.6,.076,.065,.061,.03],
    [.5,.079,.062,.058,.03],[.42,.083,.049,.036,.03],[.375,.088,.03,.014,.02],[.36,.09,0,0,0]], {
    from:.815, to:.36, step:.03, around:10, cuts:[.7,.685,.43], angles:[1.12,1.3],
    tone:(x,a) => a > 1.12 || (x < .7 && x > .685) || x < .43 ? c.frame : [c.skin,1]});
  // Search-and-track ball ahead of the windscreen, blade aerials and beacons.
  bulb([.845,.062,.018],[.016,.014,.014],c.dark,0,1);
  surface(1,{at:[0,.1],tilt:Math.PI/2,across:2,line:c.line,gap:c.gap,edge:c.frame,
    stations:[[0,.14,.07,.006],[.035,.1,.075,.003]],tone:() => c.frame});
  bulb([-.05,.107,0],[.009,.006,.006],c.beacon,1);
  bulb([-1.062,.002,0],[.008,.007,.007],c.tailLamp,1);
}

function morrow(kit, c) {
  const {hull, duct, surface, nozzle, rod, bulb} = kit;
  // One broad fuselage: a chined nose, a waisted centre and a flat tail.
  hull([[1.16,-.002,0,0,0,1,1,1],[1.14,-.002,.012,.01,.011],[1.05,-.002,.036,.029,.034,1,1.1,1],[.94,-.001,.058,.045,.055,1,1.2,1],
    [.8,0,.078,.06,.068,.95,1.3,1],[.62,.002,.098,.074,.08,.9,1.35,1],[.44,.004,.11,.09,.088,.85,1.3,.9],
    [.28,.006,.118,.118,.09,.8,1.2,.8],[.1,.008,.13,.116,.092,.75,1.2,.7],[-.2,.008,.15,.1,.092,.7,1.1,.6],
    [-.55,.006,.165,.082,.088,.65,1,.6],[-.8,.004,.16,.066,.08,.62,.9,.6],[-.925,.002,.152,.06,.074,.62,.85,.6]], {
    from:1.16, to:-.925, step:.05, around:14, joins:[.94,.25,-.05,-.4,-.72], cuts:[.84,.68,.8,.965],
    angles:[.5,1.2,1.36,1.75], seams:[[1.02,.92,.3]], line:c.line,
    tone:(x,a) => x > .94 ? c.radome : x > .8 && x < .965 && a < .5 ? c.antiglare :
      x < .84 && x > .68 && a > 1.2 && a < 1.36 ? [c.strip,0,.4] : x < -.72 ? c.metal : a < 1.75 ? c.skin : c.belly});
  rod([1.15,-.002,0],[1.19,-.002,0],.004,.0015,c.frame,5);
  for (const side of sides) {
    // Cheek intake with a swept lip, fairing into the fuselage side.
    const cheek = hull([[.44,-.03,.05,.055,.06,.55,.6,.55,.135],[.3,-.03,.058,.062,.064,.6,.65,.6,.14],
      [.05,-.024,.06,.066,.066,.7,.8,.7,.135],[-.3,-.02,.05,.06,.06,.9,1,.9,.12],[-.6,-.02,.03,.04,.04,1,1,1,.11]], {
      from:.44, to:-.6, step:.07, around:10, mirror:side, rake:-.045, joins:[.2], cuts:[.41], line:c.line,
      tone:(x,a) => x > .41 ? c.edge : a < 1.75 ? c.skin : c.belly});
    duct(cheek.first,-.08,c.edge,c.dark,c.dark,.1);
    // Engine fairing over the flat tail, and the jet pipe.
    hull([[-.3,.01,.05,.05,.04,1,1,1,.086],[-.55,.004,.078,.082,.07,1,1,1,.086],[-.8,0,.08,.082,.08,1,1,1,.086],
      [-.93,0,.077,.077,.077,1,1,1,.086]], {
      from:-.3, to:-.93, step:.07, around:12, mirror:side, joins:[-.72,-.87], line:c.line,
      tone:x => x < -.87 ? c.hot : x < -.72 ? c.metal : c.skin});
    nozzle(side*.086,0,-.93,-1.055,.077,.059,9,c.petals,[c.dark,c.hot]);

    // Close-coupled canard above and ahead of the wing.
    surface(side,{at:[.105,.05],tilt:.07,across:4,line:c.line,gap:c.gap,edge:c.edge,
      lines:[{u:.12,v:[0,1],gap:true}],
      stations:[[0,.43,.17,.022],[.275,.15,.07,.007],[.285,.125,.075,.004]],
      tone:(u,v,top) => v < .07 ? c.edge : top ? c.skin : c.belly});
    // Cropped delta with two elevons on each side.
    surface(side,{at:[.15,-.012],tilt:-.02,across:10,line:c.line,gap:c.gap,edge:c.edge,
      lines:[{u:[.03,.97],v:.1},{u:[.05,.5],v:.82,gap:true},{u:[.52,.95],v:.8,gap:true},
        {u:.05,v:[.82,1],gap:true},{u:.51,v:[.8,1],gap:true},{u:.95,v:[.8,1],gap:true},
        {u:[.03,.75],v:.46},{u:.27,v:[.1,.82]},{u:.55,v:[.1,.8]}],
      cuts:{u:[.36,.5],v:[.5,.56,.6,.66]},
      stations:[[0,.13,-.815,.044],[.535,-.585,-.75,.012],[.55,-.625,-.74,.006]],
      tone:(u,v,top) => v < .035 ? c.edge : !top ? c.belly :
        u > .36 && u < .5 && ((v > .5 && v < .56) || (v > .6 && v < .66)) ? c.mark :
        v > .81 && u > .05 && u < .95 ? c.second : c.skin});
    // Small all-moving fin and a ventral strake below it.
    surface(side,{at:[.155,.05],tilt:1.05,across:5,line:c.line,gap:c.gap,edge:c.edge,
      lines:[{u:.1,v:[0,1],gap:true},{u:.84,v:[0,1]}],cuts:{u:[.5,.57,.6,.67],v:[.24,.6]},
      stations:[[0,-.5,-.885,.028],[.265,-.775,-.93,.009],[.275,-.8,-.925,.004]],
      tone:(u,v) => v < .05 ? c.edge : u > .84 ? c.radome :
        v > .24 && v < .6 && u > .5 && u < .67 ? (u > .57 && u < .6 ? c.white : c.red) : c.skin});
    surface(side,{at:[.16,-.06],tilt:-1.05,across:2,line:c.line,gap:c.gap,edge:c.edge,
      stations:[[0,-.6,-.9,.016],[.08,-.76,-.9,.005]],tone:() => c.belly});
    bulb([-.68,-.02,side*.702],[.011,.005,.005],side < 0 ? c.portLamp : c.starboardLamp,1);
  }
  // Tandem canopy with a windscreen arch and a hoop between the two seats.
  hull([[.86,.058,0,0,0],[.835,.06,.028,.018,.02],[.75,.066,.053,.046,.03],[.64,.074,.064,.064,.03],
    [.52,.082,.066,.068,.03],[.4,.092,.062,.058,.03],[.31,.1,.048,.034,.03],[.26,.104,.028,.012,.02],[.245,.105,0,0,0]], {
    from:.86, to:.245, step:.03, around:10, cuts:[.75,.735,.56,.545,.32], angles:[1.12,1.3],
    tone:(x,a) => a > 1.12 || (x < .75 && x > .735) || (x < .56 && x > .545) || x < .32 ? c.frame : [c.skin,1]});
  surface(1,{at:[0,.118],tilt:Math.PI/2,across:2,line:c.line,gap:c.gap,edge:c.frame,
    stations:[[0,.06,-.01,.006],[.035,.02,-.005,.003]],tone:() => c.frame});
  bulb([-.2,.11,0],[.009,.006,.006],c.beacon,1);
  bulb([-.93,.064,0],[.008,.007,.007],c.tailLamp,1);
}

function skin(variant) {
  const kit = airframe(new THREE.Color(variant === 'kestrel' ? graphite : silver));
  const colors = Object.fromEntries(Object.entries(liveries[variant]).map(([name,value]) =>
    [name, Array.isArray(value) ? value.map(v => kit.paint(v)) : kit.paint(value)]));
  Object.assign(colors,{portLamp:kit.glow(lampRed), starboardLamp:kit.glow(lampGreen), tailLamp:kit.glow(lampWhite),
    beacon:kit.glow(lampRed), strip:kit.glow(lampStrip)});
  (variant === 'kestrel' ? kestrel : morrow)(kit,colors);
  return kit.geometry();
}

function sculpture(geometry, variant) {
  const dark = variant === 'kestrel';
  const material = new THREE.MeshStandardMaterial({
    color:dark ? graphite : silver, vertexColors:true, side:THREE.DoubleSide,
    metalness:dark ? .18 : .27, roughness:dark ? .59 : .51,
  });
  applyLacquer(material,{joints:0});
  const paint = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'sky-matte-v8';
  // The painted sky has no environment map. Use a broad reflection of the
  // sky and a narrower horizon on the glass, both fixed in world space.
  material.onBeforeCompile = shader => {
    paint(shader);
    const varying = 'varying float vGlazed, vLamp;\n';
    shader.vertexShader = varying + 'attribute float glazed, lamp;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvGlazed = glazed; vLamp = lamp;');
    shader.fragmentShader = varying + shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      vec3 eye = normalize(vViewPosition);
      vec3 skyRay = reflect(-eye,normal);
      // The portrait studio is Y-up. Over the radius-100 globe, the local
      // vertical points out from Earth's centre. Keep directions in view space.
      vec3 skyUp = dot(cameraPosition,cameraPosition)>10000.
        ? normalize(cameraPosition) : vec3(0.,1.,0.);
      vec3 zenith = mat3(viewMatrix)*skyUp;
      float rim = pow(1.-saturate(dot(eye,normal)),3.);
      float height = dot(skyRay,zenith)-.055;
      float blur = mix(.24,.045,vGlazed) + min(.25,fwidth(height));
      float horizon = 1.-smoothstep(0.,blur,abs(height));
      float sky = smoothstep(-.35,.65,height);
      vec3 light = mix(vec3(.075,.082,.09),vec3(.36,.395,.43),sky);
      // Base reflections on the current fill and the visible daylight.
      vec3 skyFill = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        skyFill += hemisphereLights[0].skyColor;
      #endif
      float skyEnergy = dot(skyFill,vec3(.2126,.7152,.0722));
      float sunsetGlint = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 sunView = directionalLights[0].direction;
        float elevation = dot(sunView,zenith);
        float sunPower = saturate(directionalLights[0].color.r*.35);
        float dayWeight = smoothstep(-.13,.22,elevation);
        skyEnergy = max(skyEnergy,1.42*sunPower)*mix(.18,1.,dayWeight);
        float dusk = smoothstep(-.07,.04,elevation)*(1.-smoothstep(.06,.36,elevation));
        sunsetGlint = sunPower*dusk*smoothstep(.87,.998,dot(skyRay,sunView));
      #endif
      float skyStrength = smoothstep(0.,1.4,skyEnergy);
      vec3 warm = vec3(.08,.039,.015)*sunsetGlint;
      if (vGlazed > .5) {
        // Smoked glass catches the brighter sky near the curved edges.
        diffuseColor.rgb = mix(vec3(.009,.017,.024),vec3(.033,.054,.071),sky);
        metalnessFactor = .12;
        roughnessFactor = .18;
        totalEmissiveRadiance += skyStrength*(light*(.038+.43*rim) + vec3(.085,.092,.10)*horizon) + warm;
      } else {
        // A soft mottled wash over the existing lacquer seams. Use signed
        // coordinates so the paint varies continuously across the surface.
        vec2 paintUV = lacquerPosition.xz + lacquerPosition.y*vec2(.48,-.74);
        float footprint = length(fwidth(paintUV));
        float coat = lacquerNoise(paintUV*vec2(2.9,3.8)+.26*lacquerNoise(paintUV*8.));
        float wear = lacquerNoise(paintUV*vec2(27.,13.))
                   * (1.-smoothstep(.01,.04,footprint));
        float wash = smoothstep(-.16,.16,coat+.14*wear)-.5;
        diffuseColor.rgb *= 1. + vec3(.2,.19,.18)*wash + .081*wear;
        roughnessFactor = clamp(roughnessFactor+.08*wash+.09*wear,.28,.94);
        totalEmissiveRadiance += skyStrength*(light*(diffuseColor.rgb*.53+.009)
                               + vec3(.081,.089,.096)*rim + vec3(.026,.029,.032)*horizon)
                               + .21*warm;
      }
    `).replace('#include <opaque_fragment>', `
      // Couple the foreground to the same air colour as the distant view.
      // Leave a little scattered blue at night even on unlit faces.
      float airDepth = smoothstep(.6,4.5,length(vViewPosition));
      float veil = mix(.025,.079,airDepth);
      vec3 haze = mix(vec3(.003,.006,.016),vec3(.28,.4,.57),skyStrength);
      outgoingLight = mix(outgoingLight,haze,veil);
      // Navigation lamps and formation strips carry their own light.
      outgoingLight += vLamp * vColor.rgb * mix(2.6,.22,skyStrength);
      #include <opaque_fragment>
    `);
  };
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.variant = variant;
  return mesh;
}

// Standalone previews own their geometry so they can be disposed separately.
export function createRedJet(variant) {
  if (variant !== 'kestrel' && variant !== 'morrow') throw new RangeError('Unknown artwork variant');
  return sculpture(skin(variant),variant);
}

// The caller poses both children independently. Each has its own design.
export function createSkyPair() {
  const pair = new THREE.Group();
  pair.add(sculpture(skin('morrow'),'morrow'), sculpture(skin('kestrel'),'kestrel'));
  return pair;
}
