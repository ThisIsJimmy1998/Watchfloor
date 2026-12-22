// Local airfield traffic. Like Blue's own aircraft these face +x with +z to starboard
// and y=0 through the tyre contact patches. Dimensions are in metres. The silhouettes,
// panel breaks and liveries are drawn by eye from the supplied aircraft photographs.
import * as THREE from 'three';
import {COAT, aircraftKit as kit, aircraftTone as tone,
  aircraftMesh as kitMesh, stencil, lampCover, landingLens, aircraftStrut, aircraftWheel, bogieWheel, gearLinkage, propellerBlur, canopyMesh} from './aircraft-finish.js';
import {aircraftLights} from './blue-aircraft.js';
import {afterburner} from './afterburner.js';
import {landingLight} from './model-lights.js';
import {airframeGroup, indexAirframe} from './aircraft-lod.js';

const sides = [-1, 1], tau = Math.PI * 2, lerp = THREE.MathUtils.lerp;
const dark = tone(0x343c45, .8, .52), recess = tone(0x151920, .65, .53), glass = tone(0x233447, .46, .38, COAT.glass);
const satin = tone(0xaeb5bb, .91, .55), bright = tone(0xd5d7d3, .92, .51), metal = tone(0x595757, .91, .68, COAT.alloy);
const slate = tone(0x656d76, .9, .57), grey = tone(0x858d95, .92, .55), pale = tone(0xbac3cb, .91, .55);
const skin35 = tone(0x636b74, .29, .55), skin22 = tone(0x889099, .26, .54), edge = tone(0xa1a8af, .29, .55);
const joint = tone(0x454d56, .55, .52), stripe = tone(0x873e37, .72, .52);
const ring = (n, point) => Array.from({length: n}, (_, i) => point(tau * i / n));

// Join successive closed sections, with smooth normals across paint changes but
// a hard crease where the end caps meet the skin. 'paint' may vary by panel.
function skin(k, rows, paint, flip = false, ends = null, loop = true) {
  const n = rows[0].length, cells = loop ? n : n-1, batches = new Map();
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < cells; j++) {
    const p = typeof paint === 'function' ? paint(i, j) : paint;
    if (!batches.has(p)) batches.set(p, []);
    const a = i * n + j, b = i * n + (j + 1) % n;
    if (flip) batches.get(p).push(a, b, a + n, b, b + n, a + n);
    else batches.get(p).push(a, a + n, b, b, a + n, b + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3));
  g.setIndex([...batches.values()].flat());
  g.computeVertexNormals();
  for (const [p, indices] of batches) k.part(g.setIndex(indices), p);
  if (ends) for (const end of [0, 1]) {
    if (!ends[end]) continue;
    const row=end ? rows.at(-1) : rows[0], v=[];
    const corners=loop ? row : row.slice(0,-1);
    const face=!!end !== flip ? corners.slice().reverse() : corners;
    for (let j=1;j<face.length-1;j++) v.push(...face[0], ...face[j], ...face[j + 1]);
    const cap = new THREE.BufferGeometry();
    cap.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    cap.computeVertexNormals();
    k.part(cap, ends[end]);
  }
}

// A rolled metal lip turns back under itself. Split the normals at
// the two edges of that rim without closing or doubling any surface.
function rimmedSkin(k,rows,paint,rim,ends) {
  const a=rows[rim], b=rows[rim+1], facets=[];
  for (let i=0;i<a.length;i++) {
    const j=(i+1)%a.length;
    facets.push(a[i],b[i],a[j],a[j],b[i],b[j]);
  }
  skin(k,rows.slice(0,rim+1),paint,false,[ends[0],null]);
  patch(k,facets,paint(rim,0));
  skin(k,rows.slice(rim+1),(i,j)=>paint(i+rim+1,j),false,[null,ends[1]]);
}

// Monotone cubic slopes keep the nose round while preserving the exact
// dimensions at every hand-drawn station. Interpolate the lower and upper
// contours separately. A pointed chine can then blend into a round tail.
function contour(rows,z,rounded=false) {
  const points = rows.map(([x, y, w, top, bottom = top, offset = z]) => [x, y, w, top, bottom, offset]);
  function slope(i, j) {
    const p = points[i], a = points[i-1], b = points[i+1];
    const u = a && (p[j]-a[j])/(p[0]-a[0]), v = b && (b[j]-p[j])/(b[0]-p[0]);
    return !a ? v : !b ? u : u*v <= 0 ? 0 : 2*u*v/(u+v);
  }
  const speeds = points.map((p,i) => p.map((_,j) => slope(i,j)));
  return x => {
    let i = 0;
    while (i < points.length-2 && x < points[i+1][0]) i++;
    const a = points[i], b = points[i+1], dx = b[0]-a[0], t = THREE.MathUtils.clamp((x-a[0])/dx, 0, 1);
    return a.map((v,j)=>{
      if (j===0) return x;
      // The blunt front of a transport is a paraboloid. In the first
      // interval advance in radius, preserving the rounded tip instead
      // of leaving a flat disk at the axis.
      if (rounded && i===0 && j>=2 && j<=4) return b[j]*Math.sqrt(Math.max(.0005,t));
      return lerp(v,b[j],t*t*(3-2*t))+t*(1-t)*dx*((1-t)*speeds[i][j]-t*speeds[i+1][j]);
    });
  };
}

// Stations run nose to tail: x, height of the belt line, half width, crown,
// depth below the belt (equal to crown unless specified), lateral offset.
export function hull(k, rows, paint, {n = 28, shape = 1, z = 0, front, rear, steps = 1, chine = 0, well, rounded=false} = {}) {
  const at=contour(rows,z,rounded);
  const point = ([x, y, w, top, bottom, offset], a, rise = 0) => {
    const v = Math.cos(a), u = Math.sin(a);
    const seam = chine * THREE.MathUtils.smoothstep(x, -5, 3);
    const r = v >= 0 ? top : bottom;
    const py=y+(r+rise)*Math.sign(v)*Math.pow(Math.abs(v),shape+seam);
    const pz=offset+(w+rise)*Math.sign(u)*Math.pow(Math.abs(u),shape+seam*.39);
    return [x,well && v>0 ? well(x,py,pz) : py,pz];
  };
  const loops = [];
  for (let i = 0; i < rows.length-1; i++) for (let j = 0; j < steps; j++) {
    const f=j/steps;
    const profile=at(lerp(rows[i][0],rows[i+1][0],rounded && i===0 ? f*f : f));
    loops.push(ring(n, a => point(profile, a)));
  }
  loops.push(ring(n, a => point(at(rows.at(-1)[0]), a)));
  const p = typeof paint === 'function' ? paint : () => paint;
  skin(k, loops, (i,j) => p(Math.floor(i/steps),j), false, [front || p(0, 0), rear || p(rows.length - 2, 0)]);
  // An exact coordinate system for the inlays, from the crown toward each side.
  return (x, angle, lift) => point(at(x), angle, lift);
}

// A thin strip following the curvature of a shell. Keeps narrow joins and
// painted markings continuous across the shoulder, including on the belly.
export function strip(k, at, x, a, length, arc, paint, lift = .009, steps = 8) {
  const points = [];
  for (let j=0; j<steps; j++) {
    const u = a + j*arc/steps, v = a + (j+1)*arc/steps;
    const p = at(x,u,lift), q = at(x,v,lift), r = at(x+length,v,lift), t = at(x+length,u,lift);
    if (arc*length > 0) points.push(p,q,r,p,r,t);
    else points.push(p,r,q,p,t,r);
  }
  patch(k, points, paint);
}

function inlays(k,at,start,end,radius,bays,subtle=false) {
  // Wrap narrow lips around the forward colour break and the tail cone.
  for (const x of [start, end]) {
    const cut=subtle ? .017 : .03*radius, lip=subtle ? .011 : .019*radius;
    strip(k,at,x,0,cut,tau,subtle ? slate : joint,.012,subtle ? 48 : 60);
    strip(k,at,x+cut,0,lip,tau,satin,.014,subtle ? 48 : 60);
  }
  for (const s of sides) {
    // Service covers and quarter-turn fasteners on each lower shoulder.
    for (const [x, a, width, sweep] of bays) {
      const cut = .015*radius;
      strip(k, at, x, s*a, cut, s*sweep, joint);
      strip(k, at, x+width, s*a, cut, s*sweep, joint);
      for (const v of [a,a+sweep]) {
        for (let i=0; i<5; i++) strip(k, at, x+width*i/5, s*v, width/5, s*.014, joint, .012, 1);
      }
      for (const u of [x+.07*width, x+.93*width]) for (const f of [.15,.5,.85]) {
        strip(k, at, u-cut, s*(a+f*sweep), cut*2, s*.026, satin, .017, 2);
      }
    }
  }
}

// Project narrow ribbons through a surface chart. Adjacent strips share
// a mitred corner, including at the closing edge of a hatch or a stencil.
// Mirroring the chart reverses its winding.
function tracing(k,at,path,breadth,paint,side=1) {
  const points=[], normal=[];
  for (let i=1;i<path.length;i++) {
    const x=path[i][0]-path[i-1][0], y=path[i][1]-path[i-1][1];
    const d=Math.hypot(x,y);
    normal.push(d ? [-y/d,x/d,d] : [0,0,0]);
  }
  const closed=path[0][0]===path.at(-1)[0] && path[0][1]===path.at(-1)[1];
  const rails=path.map(([x,y],i)=>{
    const a=normal[i-1] || (closed ? normal.at(-1) : normal[0]);
    const b=normal[i] || (closed ? normal[0] : normal.at(-1));
    const w=breadth*.5/Math.max(.42,1+a[0]*b[0]+a[1]*b[1]);
    return [x,y,(a[0]+b[0])*w*side,(a[1]+b[1])*w*side];
  });
  for (let i=0;i<normal.length;i++) {
    const n=Math.ceil(normal[i][2]/.126);
    const [x,y,dx,dy]=rails[i], [u,v,du,dv]=rails[i+1];
    const pt=(t,s)=>at(lerp(x,u,t)+s*lerp(dx,du,t),lerp(y,v,t)+s*lerp(dy,dv,t));
    for (let j=0;j<n;j++) {
      const a=j/n, b=(j+1)/n;
      const p=pt(a,-1), q=pt(a,1), r=pt(b,1), t=pt(b,-1);
      points.push(p,q,r,p,r,t);
    }
  }
  patch(k,points,paint);
}

function jetPanels(k,at,paint,nose) {
  const low=paint===skin35, tape=low ? tone(0x82878d,.29,.55) : edge;
  for (const side of sides) {
    const chart=(x,a)=>at(x,a*side,.021);
    const outline=(points,width,color=tape)=>tracing(k,chart,points,width,color,side);
    // Stepped forebody join, navigation stencil and low-contrast patches.
    outline([[nose+.021,.25],[nose+.021,.6],[nose-.139,.715],[nose-.139,.94],
      [nose+.019,1.049],[nose+.019,1.27],[nose-.155,1.39],[nose-.155,1.64]],.042);
    outline([[nose-.63,1.53],[nose-.8,1.68],[nose-.8,1.85],[nose-.939,1.989],
      [nose-1.23,1.989],[nose-1.23,2.11],[nose-.78,2.11]],.036);
    k.part(stencil(low ? '031' : '011',.121,(x,y)=>chart(nose-1.716+x*side,1.846-y*2.103)),low ? satin : slate);
    if (low) {
      // Uneven interlocking panels. The broad tape over the spine
      // narrows over the taper into the two aft shoulders.
      outline([[2.386,.044],[2.164,.14],[1.761,.14],[1.574,.238],[1.224,.238],
        [1.224,.341],[.913,.525],[.913,.711],[.612,.711],[.612,.406],
        [.761,.298],[.761,.142]],.051);
      outline([[.381,.158],[.381,.351],[.254,.433],[.254,.696],[.161,.752],
        [.161,.941],[-.326,.941],[-.439,.849],[-.84,.849],[-.84,.534],
        [-.624,.411],[-.624,.156]],.058);
      outline([[-1.038,.153],[-1.038,.338],[-1.226,.42],[-1.226,.743],
        [-1.338,.797],[-1.338,.989],[-2.424,.989],[-2.424,.739],[-2.215,.611],
        [-2.215,.492],[-2.094,.431],[-2.094,.157]],.068);
      outline([[-2.482,.16],[-2.482,.331],[-2.672,.463],[-2.672,.702],
        [-2.823,.808],[-2.823,1.101],[-3.337,1.101],[-3.337,.552],
        [-3.183,.441],[-3.183,.157]],.047);
      outline([[2.034,.091],[-3.551,.091],[-3.781,.32],[-3.781,.717],[-4.1,.877]],.061);
      outline([[-3.71,.923],[-3.89,1.032],[-4.34,1.032],[-4.72,1.32],[-5.38,1.32]],.041);
      for (const u of [.768,-.341,-1.791,-3.047]) {
        outline([[u,.228],[u-.097,.313],[u-.237,.313]],.022,slate);
        strip(k,at,u-.138,.246*side,.073,.056*side,edge,.023,2);
      }
      const badge=[[2.267,.044],[1.799,.394],[1.799,.236],[2.071,.044],[2.267,.044]];
      outline(badge,.043,edge);
      for (let j=0;j<3;j++) strip(k,at,1.923+.089*j,side*.043,.036,side*.081,pale,.034,3);
    } else {
      outline([[2.45,.09],[2.11,.33],[1.73,.334],[1.37,.18],[1.37,.08]],.041,slate);
      outline([[2.64,.061],[2.29,.267],[1.91,.268]],.057,pale);
      outline([[-1.28,.055],[-1.56,.126],[-3.74,.127],[-3.92,.07]],.025,slate);
      outline([[-.104,.294],[-.496,.327],[-.683,.405],[-1.611,.403],
        [-1.788,.366],[-1.788,.239],[-.721,.238],[-.621,.295]],.019,slate);
      for (const x of [.963,.754,.545]) {
        outline([[x,.023],[x-.077,.101],[x-.077,.178]],.077,edge);
        outline([[x-.031,.023],[x-.109,.101]],.031,pale);
      }
      outline([[.99,.213],[.317,.351],[.201,.321],[.201,.23],[.648,.202],[.99,.213]],.033,satin);
      outline([[2.125,.832],[1.533,.837],[1.413,.777],[.576,.777],[.332,.887]],.028,slate);
      strip(k,at,1.622,side*.683,.389,side*.057,satin,.025,3);
    }
  }
}

const tail22=[[1.746,-5.612,-8.431,2.024,.143],[1.868,-5.71,-9.1,2.022,.139],
    [2.507,-6.039,-9.45,2.02,.121],[4.39,-7.76,-8.41,2.01,.052],[4.42,-7.83,-8.35,2.01,.039]];
function borders(d,s) {
  return [.225+.041*Math.sin(3.55*d+s*.46)+.012*Math.cos(6.58*d),.839+.021*Math.cos(4.19*d+s*.29)];
}

// Clipped two-colour paint follows both wings without a UV seam at the
// fuselage. Store the blend in the vertex colour, never in a sensor tone.
function finishJet(geometry,type,stations) {
  const {color,position,normal}=geometry.attributes;
  const rgb=new THREE.Color(type==='F35' ? skin35.color : type==='F22' ? skin22.color : grey.color);
  const smooth=THREE.MathUtils.smoothstep;
  for (let i=0;i<color.count;i++) {
    if (Math.abs(color.getX(i)-rgb.r)>.0001 || Math.abs(color.getZ(i)-rgb.b)>.0001) continue;
    const x=position.getX(i), y=position.getY(i), z=Math.abs(position.getZ(i));
    let gain=1;
    if (type==='F22') {
      // Uneven arcs of grey overlap the shoulders and continue onto
      // the moving panels. Compute them in local chord coordinates for
      // a constant-width border, even at the swept and tapered tips.
      const s=position.getZ(i)>0 ? 1 : -1;
      const d=z+.149*Math.sin(x*2.6+z)+.054*Math.cos(x*5-z*3);
      const upward=smooth(normal.getY(i),.17,.81);
      const back=x<-5.6 && z>1.94 && z<4.4;
      const shoulder=(1-smooth(Math.abs(d-1.37),.18,.86))*(1-smooth(Math.abs(x-.11),2.17,4.93));
      gain=1.094-upward*.436*shoulder;
      if (back || (z>2.2 && z<6.67 && x>-5.6)) {
        const [,a,b]=section(back ? tail22 : stations,z), f=(a-x)/(a-b);
        const [lead,trail]=borders(z,s);
        const trim=smooth(f,lead-.027,lead+.02)*(1-smooth(f,trail-.019,trail+.029));
        const across=back ? smooth(d,1.88,2.39)*(1-smooth(d,3.92,4.26))
          : smooth(d,2.23,2.731)*(1-smooth(d,6.054,6.468));
        gain-=upward*trim*across*(.568+.032*Math.sin(z*3.9-x*1.7));
      }
    } else if (type==='F16') {
      const shoulder=smooth(y,1.827,2.271)*(1-smooth(x,.18,2.41))*(1-smooth(y,2.62,3.07));
      const outer=smooth(z,.943,1.752)*(1-smooth(z,4.285,4.873));
      gain=1-.447*shoulder-.165*outer*smooth(normal.getY(i),.1,.83);
    } else {
      gain=.94+.104*smooth(y,1.56,2.46);
    }
    color.setXYZ(i,gain*rgb.r,gain*rgb.g,gain*rgb.b);
  }
}

function jetTrim(k, at, nose, tail, size) {
  inlays(k, at, nose, tail, 1, [[nose-1.13, 1.15, .72, .4], [nose-1.82, 1.69, 1.08, .33],
    [tail+.54, 1.75, .88, .61], [tail+1.55, .19, .84, .4]]);
  for (const s of sides) {
    // Small rescue chevron, amber service tab and dark stencil under the canopy.
    const x = nose-1.89;
    for (let i=0; i<11; i++) strip(k, at, x+i*.024, s*(1.24+i*.01), .026, s*(.24-i*.021), satin, .019, 3);
    strip(k, at, x+.042, s*1.3, .066, s*.099, stripe, .024, 2);
    for (const v of [1.25,1.34,1.43]) strip(k, at, x-.36, s*v, .27, s*.026, dark, .016, 1);
    strip(k, at, nose-.85, s*.99, .3, s*.047, tone(0xceac65, .75, .5), .016, 1);
    // Slanted grilles along the spine.
    for (let i=0; i<9; i++) {
      const u = tail+1.61+i*.083;
      strip(k, at, u, s*.24, .034, s*.23, dark, .015, 4);
      strip(k, at, u+.034, s*.24, .02, s*.23, grey, .022, 4);
    }
  }
  // A raised spine between cockpit and engine.
  const x = nose-3.16;
  for (const u of [x-1.14, x-2.75]) {
    const h = at(u,0,0)[1];
    hull(k, [[u+.22,h-.012,.017,.04],[u+.1,h,.055,.072],[u-.22,h-.012,.032,.041]], grey, {n: 12});
    aircraftStrut(k, [u,h,0], [u-.14,h+size*.15,0], .024, dark);
  }
}

// [span station, leading edge x, trailing edge x, height, half thickness].
// On a fin the span station is vertical and the fourth value is the lateral offset.
const chord = [[0, 0], [.025, .48], [.1, .8], [.11, .83], [.38, 1], [.7, .65],
  [.712, .63], [.94, .17], [.96, .12], [1, 0], [.712, -.45], [.7, -.46], [.38, -.7], [.1, -.54], [.025, -.34]];
// Add samples only to the painted panels of the two-tone wings. The
// original stations and hinge boundaries stay at their exact coordinates.
function foilProfile(d,side) {
  const [lead,trail]=borders(d,side);
  const stops={3:[lead-.053,lead-.021,lead+.016,lead+.054],4:[.48,.59,.652],
    6:[trail-.059,trail-.019,trail+.019,trail+.063]};
  return chord.flatMap(([x,y],i)=>{
    const row=[[x,y,i]];
    if (stops[i]) {
      const [u,v]=chord[i+1];
      for (const f of stops[i]) row.push([f,lerp(y,v,(f-x)/(u-x)),i]);
    }
    return row;
  });
}
// The leading edge rolls over a short radius. The two extra points
// prevent the rake at a tapered fin tip from pulling its normal through
// the opposite face, and keep a continuous bright line along the edge.
const topLip=[.004,.219], bottomLip=[.004,-.154];
const rolled=profile=>[profile[0],[...topLip,0],...profile.slice(1),[...bottomLip,14]];
const plainProfile=rolled(chord.map(([f,r],i)=>[f,r,i]));

export function foil(k, stations, paint, trim, side, vertical = false) {
  const blend=paint===skin22 && !vertical;
  const profile=blend ? rolled(foilProfile(stations[0][0],side)) : plainProfile;
  // Each spanwise cut is a shallow inset with a lit edge. Break up the
  // long trailing surfaces and taper them down toward the end rib.
  const joins = new Set(), stations2 = [stations[0]];
  stations.slice(1).forEach((b,i) => {
    const a = stations[i], extent = b[0]-a[0];
    const count = Math.max(1, Math.min(8,Math.ceil(extent/(vertical ? .91 : 1.17))));
    const shades=blend ? Math.ceil(extent/count/.37) : 1;
    for (let j=1; j<=count; j++) {
      for (let p=1;p<shades;p++) {
        const t=(j-1+p/shades)/count;
        stations2.push(a.map((value,k)=>lerp(value,b[k],t)));
      }
      if (j===count) break;
      const f = j/count, gap = .012/extent;
      for (const t of [f-gap, f, f+gap]) {
        const mid = a.map((value,k) => lerp(value,b[k],t));
        if (t===f) { mid[4]-=Math.min(.004,mid[4]*.08); joins.add(stations2.length); }
        stations2.push(mid);
      }
    }
    stations2.push(b);
  });
  // End each open contour where the two skins meet at the sharp
  // trailing edge. Averaging the opposing normals across that crease
  // inverts the lighting on one side, especially on broad wings.
  const edgeIndex=profile.findIndex(([f])=>f===1);
  const rows=stations2.map(([d,a,b,h,t])=>{
    const cut=blend ? rolled(foilProfile(d,side)) : profile;
    const open=cut.slice(edgeIndex).concat(cut.slice(0,edgeIndex+1));
    return open.map(([f,r])=>vertical ?
      [lerp(a,b,f),d,side*h+t*r] : [lerp(a,b,f),h+t*r,side*d]);
  });
  const panel=(i,cell)=>{
    const j=profile[(cell+edgeIndex)%profile.length][2];
    if (j === 5 || j === 10 || ((j >= 6 || j <= 2) && joins.has(i))) return joint;
    if (j === 2 || joins.has(i+1)) return vertical ? grey : trim;
    if (vertical && i === rows.length - 2) return trim;
    if (j <= 1 || j === 8 || j === 14) return vertical ? grey : trim;
    if (blend && j===6) return paint;
    return j === 6 || j === 7 || j === 9 ? (paint === bright ? pale : paint === skin22 ? edge : grey) : paint;
  };
  skin(k,rows,panel,!vertical && side>0,[paint,trim],false);
}
function wings(k, stations, paint, trim) {
  for (const side of sides) foil(k, stations, paint, trim, side);
}

// Place a rib on either edge of each moving panel. The very narrow faces
// joining those ribs become the exposed ends when a flap swings down.
// Keeping those vertices together also bounds the buffer upload per pose.
function mainWing(k, stations, paint, trim, inner, outer, degrees, tracks=[], scale=1) {
  const ribs = [inner-.031,inner,outer,outer+.031].map(z=>section(stations,z));
  const start = k.triangles*3;
  wings(k,[...stations,...ribs].sort((a,b)=>a[0]-b[0]),paint,trim);
  for (const z of tracks) for (const s of sides) flapTrack(k,stations,s*z,scale);
  const end = k.triangles*3;
  wingMark(k,stations);
  return {stations,start,end,inner,outer,angle:degrees*Math.PI/180};
}

// Store the hinge in local metres at each span station. This covers swept,
// tapered and drooping wings and their underside fairings with the same
// operation. Only the actual moving vertices need visiting at run time.
function flapBinding(body,{stations,start,end,inner,outer,angle}) {
  const {position:p}=body.attributes, hinges=[];
  // The index has a fresh run of vertices at each wing boundary.
  start=body.index.getX(start);
  end=end===body.index.count ? p.count : body.index.getX(end);
  for (let i=start;i<end;i++) {
    const z=Math.abs(p.getZ(i));
    if (z<inner-.001 || z>outer+.001) continue;
    const [,lead,trail,h,t]=section(stations,z);
    const x=lerp(lead,trail,.706);
    if (p.getX(i)<x) hinges.push(i,x,h+.09*t);
  }
  return {data:new Float32Array(hinges),angle,start,end};
}

function flightControls(mesh,model) {
  const {start,end,data,angle}=model.flaps, base=model.body.attributes;
  const smooth=THREE.MathUtils.smoothstep;
  let active, amount=0;
  function update(a,down) {
    const speed=a.speed??0;
    const next=a.phase==='final' ? down :
      a.phase==='rollout' ? smooth(speed,12,43) :
      a.phase==='roll' ? .52*smooth(speed,0,24) :
      a.phase==='climb' ? .52*down : 0;
    if (next===amount) return;
    amount=next;
    if (!amount) {
      mesh.geometry=model.body;
      active?.dispose();
      active=null;
      return;
    }
    if (!active) {
      // The neutral model is shared by every stand and visit. A flying
      // copy owns its deformed attributes only when needed. The horizon,
      // depth and shadow passes receive the same silhouette as the paint.
      active=model.body.clone();
      // BufferGeometry.clone shares the userData object with its source.
      // Give only this deformed copy private ownership.
      active.userData={...model.body.userData,shared:false};
      active.attributes.position.setUsage(THREE.DynamicDrawUsage);
      active.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    }
    const {position,normal}=active.attributes;
    const c=Math.cos(angle*amount), s=Math.sin(angle*amount);
    for (let j=0;j<data.length;j+=3) {
      const i=data[j],x=data[j+1],y=data[j+2];
      const dx=base.position.getX(i)-x,dy=base.position.getY(i)-y;
      const nx=base.normal.getX(i),ny=base.normal.getY(i);
      position.setXY(i,x+c*dx-s*dy,y+s*dx+c*dy);
      normal.setXY(i,c*nx-s*ny,s*nx+c*ny);
    }
    for(const attribute of [position,normal]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(start*3,(end-start)*3);
      attribute.needsUpdate=true;
    }
    mesh.geometry=active;
  }
  return {update,dispose:()=>active?.dispose()};
}

// A point on a wing or a fin, for markings that should wrap over the
// camber and taper. Stations have the same layout as foil() above.
export function section(stations, d) {
  const i = stations.findIndex(row => row[0] >= d), a = stations[i-1], b = stations[i];
  return a.map((v,j) => lerp(v, b[j], (d-a[0])/(b[0]-a[0])));
}
const topside=[chord[0],topLip,...chord.slice(1,10)];
const underside=[chord[0],bottomLip,...chord.slice(9).reverse()];
export function surface(stations, d, x, face=1) {
  const [, a, b, h, t] = section(stations, d), f = (x-a)/(b-a);
  const profile = face > 0 ? topside : underside;
  const i = profile.findIndex(row => row[0] >= f), p = profile[i-1], q = profile[i];
  return h + face*t*lerp(p[1], q[1], (f-p[0])/(q[0]-p[0]));
}
function patch(k, points, paint) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  g.computeVertexNormals();
  k.part(g, paint);
}
// Stitch colour breaks and small bonded covers to the fixed part of
// the wing. Keep these ahead of the hinge so they stay on the skin
// throughout the landing animation. Span is measured in metres, chord
// from the leading edge towards the back of the panel.
function wingTrim(k,{stations,inner:root},paint) {
  const tip=stations.at(-1)[0], end=tip-.129;
  const patches=paint===skin22, light=paint===grey;
  const ink=patches ? grey : slate;
  for (const s of sides) {
    const point=(d,t,lift=.012)=>{
      const [,a,b]=section(stations,d), x=lerp(a,b,t/3);
      return [x,surface(stations,d,x)+lift,d*s];
    };
    const line=(path,width,colour)=>tracing(k,point,path.map(([d,t])=>[d,3*t]),width,colour,s);
    line([[root+.083,.117],[end-.153,.117],[end,.155],[end,.544]],.018,ink);
    line([[end-.07,.145],[end-.07,.344]],.034,patches ? edge : grey);
    line([[root+.119,.337],[root+.119,.592],[root+.243,.644],[end-.36,.644]],.021,ink);
    if (patches) continue;
    const d=lerp(root,end,.292);
    line([[d-.132,.278],[d+.095,.278],[d+.147,.312],[d+.147,.384],
      [d-.126,.384],[d-.154,.362],[d-.154,.296],[d-.132,.278]],.012,joint);
    for (const u of [d-.091,d+.091]) line([[u,.293],[u,.307]],.027,satin);
    for (let i=0;i<7;i++) {
      const u=root+.36+.29*i;
      line([[u,.147],[u+.169,.147]],.016,light ? satin : grey);
    }
    const w=end-.374;
    line([[w,.487],[w,.561],[w+.165,.561],[w+.165,.487],[w,.487]],.014,joint);
    line([[w+.026,.521],[w+.137,.521]],.027,tone(0xb49960,.82,.54));
    if (light) {
      line([[root+.348,.22],[root+.348,.563],[root+.505,.607],[end-.419,.607]],.021,satin);
      for (let i=0;i<3;i++) {
        const u=root+.546+.154*i;
        line([[u,.536],[u+.069,.563]],.031,satin);
      }
    }
  }
}

// Subdued stars and bars on the port wing.
function wingMark(k, stations) {
  const centre = stations.at(-1)[0]*.71, r = centre*.066;
  const [, le, te] = section(stations, centre), x = lerp(le, te, .42);
  function stamp(points, offset, paint) {
    const vertex = ([u, v]) => {
      const px = x + u*r, z = centre + v*r;
      return [px, surface(stations, z, px) + offset, -z];
    };
    const triangles = [], origin = vertex([0, 0]), vertices = points.map(vertex);
    for (let i = 0; i < vertices.length; i++) triangles.push(origin, vertices[i], vertices[(i+1)%vertices.length]);
    patch(k, triangles, paint);
  }
  stamp([[-.41,-1.84],[.41,-1.84],[.41,1.84],[-.41,1.84]], .017, joint);
  stamp(ring(24, a => [Math.cos(a), Math.sin(a)]), .027, joint);
  stamp(ring(10, a => { const f = Math.cos(5*a) > 0 ? .89 : .37; return [Math.cos(a)*f, Math.sin(a)*f]; }), .041, pale);
}

// Exercise markings on the two faces of a single fin, or on the
// outward-facing side of each splayed fin. Follow the fin's camber.
export function fin(k, stations, paint, trim, side = 1, number = '') {
  foil(k,stations,paint,trim,side,true);
  if (!number) return;
  const first=stations[0], last=stations.at(-1);
  const lettering=paint===bright || paint===skin22 ? joint : pale;
  const y=lerp(first[0],last[0],.568), [,a,b]=section(stations,y), unit=(a-b)*.177;
  for (const s of first[3] ? [side] : sides) {
    function print(text,yy,h,offset=.47) {
      const [,lead,trail]=section(stations,yy), start=lerp(lead,trail,offset);
      k.part(stencil(text,h,(u,v)=>{
        const x=start+u*s;
        return [x,yy+v,s*(surface(stations,yy+v,x,s)+.013)];
      }),lettering);
    }
    finPaint(k,stations,number,s);
    print(number,y,unit);
    print(number==='62' ? 'MARINES' : 'AF 0'+number,y-unit*.879,unit*.352);
    print('U.S.',y+unit*.887,unit*.268);
  }
}

// Flat, painted fin flashes using the same camber as the vertical surface.
// Values across the chord run from the leading edge to the rudder.
function finPaint(k, stations, number, side) {
  const navy=tone(0x293c56,.62,.51), mustard=tone(0xcaa545,.7,.51);
  const bottom=stations[0][0], top=stations.at(-1)[0], height=top-bottom;
  const band=(u,v,left,right,color,d=.022) => {
    const at=(f,t)=>{
      const h=bottom+f*height;
      const [,a,b]=section(stations,h);
      const x=lerp(a,b,t);
      return [x,h,side*(surface(stations,h,x,side)+d)];
    };
    const points=[];
    const columns=Math.ceil((right-left)*16);
    for (let i=0; i<columns; i++) {
      const p=lerp(left,right,i/columns), q=lerp(left,right,(i+1)/columns);
      const a=at(u,q), b=at(u,p), c=at(v,p), e=at(v,q);
      if (side>0) points.push(a,b,c,a,c,e);
      else points.push(a,c,b,a,e,c);
    }
    patch(k,points,color);
  };
  if (number==='21') {
    band(.909,.94,.049,.957,satin);
    for (let i=0;i<8;i++) band(.909,.94,.068+i*.11,.121+i*.11,stripe,.031);
  }
  if (number==='31' || number==='11') {
    band(.764,.796,.219,.695,number==='31' ? grey : slate);
    band(.211,.242,.562,.673,number==='31' ? satin : grey);
  }
  if (number==='62') {
    band(.09,.232,.004,.189,dark);
    band(.772,.902,.577,.599,satin);
    band(.761,.91,.6,.615,slate);
    band(.912,.933,.361,.67,slate);
  }
  if (number==='41') {
    band(.37,.407,.019,.973,navy);
    band(.37,.407,.563,.973,bright,.039);
    for (let i=0;i<5;i++) band(.37,.407,.593+i*.081,.631+i*.081,stripe,.054);
    band(.414,.43,.028,.702,mustard);
  }
  if (number==='51') {
    band(.854,.889,.035,.964,navy);
    band(.892,.906,.037,.952,mustard);
    band(.68,.767,.259,.595,bright);
    for(let i=0;i<6;i++) band(.68+i*.015,.687+i*.015,.259,.595,stripe,.033);
    band(.722,.767,side>0 ? .452 : .259,side>0 ? .595 : .402,navy,.052);
  }
}

function pilot(k,x,y,length,height) {
  const black=tone(0x151a1e,.57,.48,COAT.rubber), cloth=tone(0x59604d,.57,.53,COAT.fabric);
  const helmet=tone(0x898f90,.58,.53,COAT.trim), visor=tone(0x10151a,.57,.48,COAT.glass);
  const belt=tone(0x93947c,.57,.53,COAT.fabric), catchPlate=tone(0xb8b2a4,.8,.51,COAT.alloy);
  const a=x-length*.464, b=y+height*.668+.017, r=height*.209;
  // Cowl, seat, a padded back and a tapered shoulder line.
  const lip=x-length*.244;
  hull(k,[[lip+.388,y+.047,.125,.047,.138],[lip+.137,y+.118,.239,.143,.191],
    [lip-.016,y+.155,.312,.176,.222],[lip-.132,y+.181,.316,.157,.201],
    [lip-.181,y+.177,.307,.149,.248],[lip-.218,y+.174,.291,.143,.224],
    [lip-.258,y+.103,.259,.11,.195]],i=>i===3 ? joint : black,{n:16,steps:2,shape:.621});
  k.part(new THREE.BoxGeometry(.114,.524,.403).rotateZ(.196).translate(a-.228,b-.204,0),black);
  // Dark upholstery, bolsters and a recessed shelf behind the seat.
  const back=x-length*.907;
  hull(k,[[a-.285,b-.179,.217,.069],[a-.397,b-.228,.314,.112],
    [back+.15,b-.236,.223,.079],[back,b-.213,.106,.077]],black,{n:16,steps:2,shape:.584});
  hull(k,[[a-.184,b-.061,.15,.117],[a-.241,b-.053,.179,.158],
    [a-.334,b-.06,.142,.139]],black,{shape:.59,n:14,steps:2});
  const jacket=[[-.436,.164,.209,.031],[-.26,.164,.265,-.021],[-.19,.128,.222,-.037],
    [-.153,.099,.132,-.037],[-.065,.082,.082,-.017]];
  skin(k,jacket.map(([v,d,w,u])=>ring(24,t=>[a+u+d*Math.cos(t),b+v,w*Math.sin(t)])),cloth,false,[cloth,black]);
  // The front of the helmet narrows into the chin guard. Black glass is a
  // patch around each temple rather than a second sphere in front of the face.
  const head=[[.91,.18,.067,.32],[.84,.109,.54,.49],[.62,.098,.748,.733],[.319,.052,.89,.952],
    [0,.032,.901,1],[-.38,.044,.864,.934],[-.791,.08,.654,.71],[-.936,.133,.134,.315]];
  const hood=head.map(([u,v,w,h])=>ring(24,t=>{
    const c=Math.cos(t);
    return [a+r*(u+.039*c),b+r*(v+h*c),r*w*Math.sin(t)];
  }));
  skin(k,hood,(i,j)=>{
    const angle=Math.min(j,23-j);
    if (i<3 && (angle>=4 || i===0)) return visor;
    if (i===3 && angle>=5 && angle<7) return dark;
    return angle>8 ? cloth : helmet;
  },false,[black,helmet]);
  for (const side of sides) {
    // A bent sleeve, cuff and gloved hands give the seated figure a
    // continuous outline against the dark coaming, even in profile.
    const point=([u,v,d])=>new THREE.Vector3(a+u,b+v,side*d);
    hull(k,[[a+.62,b-.438,.085,.068],[a+.321,b-.451,.118,.071],
      [a+.162,b-.476,.103,.067],[a-.197,b-.43,.094,.113]],
      i=>i===1 ? dark : black,{n:10,steps:2,z:side*.225,shape:.541});
    k.part(new THREE.BoxGeometry(.593,.081,.046).translate(a+.056,b-.428,side*.347),black);
    const sleeve=new THREE.CatmullRomCurve3([[-.055,-.242,.184],[.002,-.285,.216],
      [.067,-.344,.231],[.147,-.373,.233],[.251,-.361,.195]].map(point));
    k.part(new THREE.TubeGeometry(sleeve,11,.057,9),cloth);
    aircraftStrut(k,point([.211,-.371,.207]).toArray(),point([.241,-.364,.198]).toArray(),.07,dark);
    hull(k,[[a+.365,b-.343,.029,.033],[a+.318,b-.35,.059,.052],
      [a+.244,b-.362,.052,.048]],black,{n:10,steps:2,z:side*.19});
    const line=([u,v,w],[j,l,m],r,p)=>aircraftStrut(k,[a+u,b+v,side*w],[a+j,b+l,side*m],r,p);
    line([-.132,-.216,.138],[-.003,-.18,.129],.033,belt);
    line([-.003,-.18,.129],[.088,-.258,.102],.032,belt);
    line([.088,-.258,.102],[.142,-.359,.047],.031,belt);
    line([.113,-.264,.107],[.125,-.294,.094],.032,catchPlate);
    line([-.26,-.009,.177],[-.186,-.403,.177],.027,joint);
    line([-.251,-.014,.179],[-.244,-.059,.179],.03,catchPlate);
    line([-.343,-.183,.209],[-.528,-.232,.227],.015,slate);
    k.part(new THREE.CylinderGeometry(r*.287,r*.283,r*.115,10).rotateX(Math.PI/2)
      .translate(a-.02,b-.026,side*r*.856),dark);
    k.part(new THREE.CylinderGeometry(r*.156,r*.153,r*.125,10).rotateX(Math.PI/2)
      .translate(a-.02,b-.026,side*r*.873),black);
    aircraftStrut(k,[a+r*.48,b+.03,side*r*.762],[a+.115,b-.034,side*.069],.008,black);
  }
  hull(k,[[a+.144,b-.049,.047,.052],[a+.123,b-.053,.064,.079],
    [a+.042,b-.073,.086,.074]],cloth,{n:10,steps:2});
  const hose=new THREE.CatmullRomCurve3([[.118,-.091,0],[.151,-.154,-.041],[.179,-.199,-.08],
    [.166,-.259,-.112],[.147,-.306,-.121]].map(([u,v,d])=>new THREE.Vector3(a+u,b+v,d)));
  k.part(new THREE.TubeGeometry(hose,13,.017,6),black);
}

// A tapering open shell sits inside a rubber seal. Define its upper
// contour and sill independently, in fractions of the glass height.
// A straight sill then climbs to the spine behind the seat. The wider
// bubble canopy retains a little more glass aft of the brace.
export function cockpit(k,x,y,length,width,height,{gold=false,glazing=k,brace=.66,frame=grey}={}) {
  const enclosed=gold || frame===skin35;
  const profile=enclosed ? [
    [0,.062,.073,.027],[.067,.451,.293,.061],[.185,.763,.704,.099],[.314,.922,.97,.11],
    [.462,1,1.071,.132],[.586,.984,1.057,.16],[.729,.886,.947,.297],
    [.819,.727,.812,.429],[.921,.463,.64,.528],[1,.152,.509,.473],
  ] : [
    [0,.057,.052,.015],[.052,.387,.275,.035],[.157,.733,.701,.045],[.297,.954,1.039,.058],
    [.425,1,1.115,.068],[.58,.937,1.036,.085],[.73,.789,.852,.154],
    [.86,.572,.621,.221],[.94,.397,.433,.266],[1,.128,.297,.264],
  ];
  const shape=contour(profile.map(([f,w,h,low])=>[x-f*length,y+low*height,w*width,(h-low)*height]),0);
  const at=(u,t,d=0)=>{
    const [,v,w,h]=shape(u);
    return [u,v+(h+d)*Math.cos(t),(w+d)*Math.sin(t)];
  };
  const tint=gold ? tone(0x40382f,.34,.42,COAT.glass) : tone(0x192738,.46,.4,COAT.glass);
  const seal=tone(0x212529,.65,.53,COAT.rubber), trim=tone(0x81817b,.89,.53,COAT.trim);
  const liner=tone(0x131619,.65,.53,COAT.fabric);
  const glass=[], sill=[];
  for (let i=0;i<=54;i++) {
    const u=x-length*i/54, [,v,w]=shape(u);
    glass.push(Array.from({length:37},(_,j)=>at(u,(j-18)*Math.PI/36)));
    // The return under the lip closes the glass, exposing the dark tub
    // inside and a broad, body-coloured fillet on the outside.
    const side=[[.72*w,-.052],[w-.018,-.014],[w-.013,.009],[w+.006,.009],
      [w+.013,.003],[w+.026,-.019],[w+.031,-.034],[w+.074,-.153],
      [w+.116,-.253],[w+.128,-.37],[w+.029,-.437]];
    sill.push([[u,v-.08,0], ...side.map(([z,d])=>[u,v+d,z]), [u,v-.448,0],
      ...side.reverse().map(([z,d])=>[u,v+d,-z])]);
  }
  // A shell has no transparent underside. The opaque sill and seat
  // render first and cover the bottom edge from both viewing directions.
  skin(glazing,glass,tint,false,null,false);
  skin(k,sill,(i,j)=>{
    const band=Math.min(j,23-j);
    if (band<=2) return liner;
    if (band<5) return seal;
    if (band===5) return trim;
    if (band===6 && i>6 && i<44) return joint;
    return frame;
  },false,[frame,frame]);
  if (!gold) {
    const u=x-brace*length;
    strip(k,at,u,-1.57,.061,3.14,seal,.006,38);
    strip(k,at,u+.014,-1.57,.029,3.14,trim,.009,38);
    strip(k,at,u+.017,-1.57,.009,3.14,satin,.011,38);
  }
  // A swept return encloses each end. The arc meets the windscreen
  // further back at its lower corners, tapering toward the centre.
  for (const end of [0,1]) {
    const sign=end ? -1 : 1;
    const cap=[0,.38,.73,.89,.95,1].map(f=>Array.from({length:37},(_,i)=>{
      const a=(i-18)*Math.PI/36;
      const edge=(end ? .066 : .047)+Math.abs(Math.sin(a))**2*(enclosed ? .078 : .051);
      const p=at(x-length*(end+sign*f*edge),a,f>.7 ? .015 : .012);
      if (f===0) {p[0]+=sign*.037;p[1]-=.047;}
      return p;
    }));
    skin(k,cap,i=>i===4 ? seal : i===3 ? trim : frame,end===1,null,false);
  }
  for (const s of sides) {
    // Fine retaining screws and the brushed catches along the sill.
    const rail=(f,d)=>{
      const [u,v,w]=shape(x-length*f);
      return [u,v-.052,s*(w+.041+d)];
    };
    for (let i=0;i<14;i++) {
      const a=rail(.112+i*.054,0);
      aircraftStrut(k,a,[a[0],a[1],a[2]+s*.007],.009,trim);
    }
    for (const f of [.16,.563,.713]) aircraftStrut(k,rail(f,.006),rail(f+.028,.006),.011,dark);
  }
  if (glazing!==k) pilot(k,x,y,length,height);

  // Recess the crown inside the cockpit. The main fuselage would
  // otherwise run through the seat and obscure the pilot's shoulders.
  function well(u,v,z) {
    const f=(x-u)/length;
    if (f<=0 || f>=1 || Math.abs(z)>width+.05) return v;
    const [,h,w]=shape(u);
    const smooth=THREE.MathUtils.smoothstep;
    const cut=smooth(f,0,.091)*(1-smooth(f,.91,1))*(1-smooth(Math.abs(z),w*.79,w+.042));
    return lerp(v,Math.min(v,h-.151),cut);
  }
  return {glass:at,well};
}

// Lay out the seam lines in the pressed facet just below each shoulder.
// The upper and lower edges have different rake at the front. Interpolate
// through the actual bevel vertices so the paint turns the corner with it.
function sidePanels(k,rows,side,wide) {
  const at=(x,t,lift=.012)=>{
    const edge=row=>row[11].map((v,j)=>lerp(v,row[12][j],t));
    let i=1, a=edge(rows[0]), b=edge(rows[i]);
    while (i<rows.length-1 && x<b[0]) {a=b; b=edge(rows[++i]);}
    const f=(x-a[0])/(b[0]-a[0]);
    return [x,lerp(a[1],b[1],f),lerp(a[2],b[2],f)+lift*side];
  };
  const seam=(points,d=.021,ink=joint)=>tracing(k,at,points,d,ink,side);
  const tape=tone(0x898e93,.29,.55);
  if (wide) {
    seam([[3.28,.102],[3.023,.756],[2.666,.756],[2.419,.873],
      [1.688,.873],[1.563,.467],[1.316,.467],[1.164,.098]],.021);
    seam([[2.621,.174],[2.31,.174],[2.281,.319],[2.178,.319]],.029,edge);
    seam([[.898,.122],[.761,.512],[.109,.516],[-.011,.861],[-1.779,.861],
      [-2.118,.616],[-2.36,.616]],.019);
  } else {
    seam([[2.93,.095],[2.486,.45],[2.967,.878]],.057,tape);
    seam([[2.578,.107],[2.12,.452],[2.411,.659]],.052,grey);
    seam([[1.906,.079],[1.552,.337],[1.552,.711],[1.419,.831],[.629,.831],
      [.276,.567],[.276,.287],[.112,.17]],.028);
    seam([[1.586,.334],[1.137,.334],[1.032,.253],[.781,.253]],.027,tape);
    seam([[-.045,.191],[-.287,.393],[-.387,.393],[-.387,.763],[-.664,.946],
      [-1.489,.946],[-1.697,.763],[-1.697,.322],[-1.86,.188],[-2.613,.188]],.052,tape);
    seam([[-1.962,.247],[-1.962,.557],[-2.347,.818],[-3.159,.818],
      [-3.431,.601],[-3.431,.364],[-3.694,.185]],.031);
    for (const v of [1.247,1.061,.875]) seam([[v,.477],[v-.11,.477]],.033,edge);
    for (const v of [.613,.695]) seam([[.726,v],[1.121,v]],.019,tape);
  }
  for (const x of [-.32,-1.018,-1.352,-2.628]) {
    seam([[x,.101],[x-.156,.101]],.036,wide ? edge : tape);
  }
}

// The two paired-inlet silhouettes differ most when viewed head-on or
// from above. The corners follow a raked lip into a broad, shallow upper
// shelf and a nearly flat belly. A short bevel keeps a highlight on each
// crease without rounding the intake into an oval.
function shoulders(k, side, paint) {
  const wide = paint === skin22;
  const edgeLoop = corners => corners.flatMap((p,i) => {
    const offset = d => p.map((v,j) => lerp(v,corners[(i+d+8)%8][j],.106));
    const prev = offset(-1), next = offset(1);
    return [prev,p.map((v,j) => lerp(v,(prev[j]+next[j])*.5,.37)),next];
  });
  const lip = wide ? [
    [3.59,2.36,.86],[3.92,2.32,1.42],[4.39,2.19,2.08],[4.31,2.04,2.04],
    [3.68,1.27,1.61],[3.53,1.19,1.53],[3.08,1.17,.55],[3.26,1.55,.59],
  ] : [
    [3.11,2.4,.69],[3.26,2.32,1.08],[3.68,2.12,1.55],[3.61,1.96,1.54],
    [3.23,1.24,1.31],[3.14,1.17,1.2],[2.82,1.16,.54],[2.88,1.62,.57],
  ];
  const rim = (dx,scale) => lip.map(([x,y,z]) =>
    [x+dx,lerp(1.69,y,scale),lerp(wide ? 1.23 : 1,z,scale)]);
  function shell(x,outer,inner,belt,belly,peak) {
    const span=outer-inner;
    return [[x,peak,inner],[x,lerp(peak,belt,.49),inner+.53*span],[x,belt,outer],
      [x,belt-(belt-belly)*.11,outer-.023],[x,belly+.164,outer-(wide ? .246 : .198)*span],
      [x,belly+.022,outer-.399*span],[x,belly+.01,inner],[x,lerp(belly,belt,.55),inner-.04]];
  }
  const shelf = wide ? [
    shell(2.7,2.19,.71,2.19,1.12,2.69),shell(1.64,2.39,.67,2.17,1.1,2.87),
    shell(-.3,2.56,.61,2.17,1.1,2.91),shell(-3.43,2.51,.67,2.13,1.14,2.84),
    shell(-5.47,2.24,.85,2.11,1.36,2.66),shell(-6.9,2.08,.9,2.06,1.69,2.47),
    shell(-7.57,1.77,.96,2.04,1.83,2.22),
  ] : [
    shell(2.41,1.665,.58,2.1,1.129,2.59),shell(1.65,1.768,.61,2.102,1.114,2.73),
    shell(.23,1.873,.64,2.09,1.09,2.75),shell(-1.21,1.913,.626,2.083,1.13,2.758),
    shell(-2.71,1.814,.59,2.05,1.19,2.72),shell(-4.74,1.54,.54,2.01,1.393,2.53),shell(-5.67,1.41,.53,1.99,1.66,2.27),
    shell(-6.28,1.14,.48,1.97,1.81,2.11),
  ];
  const rows = [rim(-1.089,.628),rim(-.753,.732),rim(-.382,.824),rim(-.131,.869),
    rim(-.023,.886),lip,rim(-.047,1.014),rim(-.164,1.02),...shelf]
    .map(c=>edgeLoop(c).map(([x,y,z])=>[x,y,side*z]));
  const wall=tone(0x242932,.65,.53,COAT.trim), lipPaint=[recess,wall,dark,joint,edge];
  const facet=wide ? tone(0x747d86,.26,.54) : tone(0x565e67,.29,.55);
  skin(k,rows,(i,j)=>{
    if (i<5) return lipPaint[i];
    if (i===5 || j===10) return wide ? edge : grey;
    if (i===6 || j===11 || j===12) return wide ? grey : slate;
    if (j>=13 && j<=15) return facet;
    return paint;
  },side<0,[recess,paint]);
  sidePanels(k,rows.slice(7),side,wide);
  if (!wide) {
    const z=1.23*side;
    // Low teardrop fairings break up the shoulder highlights.
    hull(k,[[2.84,2.269,.018,.018],[2.48,2.308,.196,.113,.181],[1.84,2.369,.242,.131,.218],
      [.69,2.441,.19,.118,.216],[-.04,2.39,.086,.065,.144]],i => i===2 ? slate : paint,{z,n:16,steps:3});
  }
}

// The single chin intake has a narrow slot above its rolled upper edge
// and a much fuller lower arc. The lip turns inward into the dark cavity.
function chin(k) {
  const cross=(x,y,w,u,d,rake=0) => ring(40,a => {
    const v=Math.cos(a),z=Math.sin(a);
    return [x+rake*v,y+(v>=0 ? u*Math.pow(v,.57) : -d*Math.pow(-v,.92)),w*z];
  });
  const rows=[
    cross(2.053,1.107,.418,.06,.265),cross(2.682,1.146,.573,.103,.363,.048),
    cross(3.126,1.157,.638,.129,.391,.079),cross(3.401,1.151,.659,.145,.404,.101),
    cross(3.442,1.149,.678,.156,.424,.114),cross(3.447,1.149,.688,.164,.431,.116),
    cross(3.422,1.15,.701,.169,.443,.121),cross(3.344,1.154,.716,.187,.456,.109),
    cross(3.032,1.192,.732,.203,.463,.067),cross(2.688,1.239,.744,.225,.476),
    cross(2.406,1.317,.751,.256,.514),cross(2.377,1.323,.751,.267,.517),
    cross(1.362,1.477,.792,.428,.544),cross(.178,1.559,.797,.576,.561),
    cross(-1.513,1.679,.774,.596,.496),cross(-3.11,1.772,.62,.48,.414),
  ];
  const inner=[recess,tone(0x222831,.65,.53,COAT.trim),dark,joint,satin,edge,grey];
  skin(k,rows,(i,j)=>{
    if (i<inner.length) return inner[i];
    if (i===10) return slate;
    if (i<9 && (j<8 || j>32)) return dark;
    return i===7 && j>7 && j<33 ? edge : grey;
  },false,[recess,grey]);
  hull(k,[[3.41,1.359,.032,.068],[3.034,1.373,.151,.136],
    [2.624,1.413,.287,.165],[2.14,1.5,.349,.217]],dark,{n:16,steps:2});
  aircraftStrut(k,[3.336,1.308,0],[3.212,.721,0],.011,joint);
  // A thin, rounded seam follows the cowl back beneath the wing.
  for (const s of sides) {
    const path=[8,9,10,11,12,13].map(i=>{
      const [x,y,z]=rows[i][10];
      return new THREE.Vector3(x,y+.015,s*(z+.006));
    });
    k.part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),14,.009,6),joint);
    const x=2.827,y=1.197,z=.747*s;
    const points=[[x+.143,y,z],[x-.037,y+.041,z],[x-.006,y-.036,z]];
    patch(k,s>0 ? points : points.reverse(),stripe);
  }
}
// The metal nozzle and the exhaust volume share the same exit stations.
const outlets = {
  F35: [[-7.2, 2, 0, .75]],
  F16: [[-7.5, 1.92, 0, .63]],
  F22: sides.map(s => [-8.85, 2, .89*s, .83, true])
};
export function exhaust(k, x, y, z, r, flat = false) {
  const n = flat ? 48 : 64, h = flat ? r*.47 : r;
  const curve = u => flat ? Math.sign(u)*Math.abs(u)**.32 : u;
  const burns = [tone(0x595657,.9,.69,COAT.alloy), tone(0x433d3b,.92,.73,COAT.alloy), tone(0x363539,.9,.69,COAT.alloy)];
  // Staggered metallic facets, recessed annular throat and inner liner.
  const station = (d, width, scallop = 0) => ring(n, a => {
    const wave = Math.cos(n*a/4);
    const q = width + .015*scallop*wave;
    return [x+r*(d+scallop*(flat ? .041 : .085)*(1+wave)), y + h*q*curve(Math.cos(a)), z+r*q*curve(Math.sin(a))];
  });
  const rows = [station(1.82,.91),station(1.48,1.02),station(1.41,1.05),station(1.34,1.04),
    station(.98,1.07),station(.92,1.06),station(.86,1.05,.3),station(.6,1,.52),
    station(.07,.89,.84),station(0,.88,1),station(0,.83,1),station(.19,.78,.22),
    station(.36,.79),station(.42,.73),station(.47,.74),station(.76,.62),station(.81,.43)];
  rimmedSkin(k,rows,(i,j)=>i<2 || i===4 || i===9 ? metal : i<5 ? joint :
    i<9 ? burns[Math.floor(j/2)%3] : i===12 ? burns[1] : recess,9,[joint,recess]);
}

// Each model supplies its own wing plan, tail, fuselage, and wheel stations.
// The remaining moving parts are generated from the same stations for every copy.
function f35(k, glazing) {
  const {well}=cockpit(k, 5.94, 2.53, 3.32, .508, .68, {glazing,brace:.315,frame:skin35});
  const tip=tone(0x717982,.92,.55);
  const at = hull(k, [[7.85,1.79,.013,.017],[7.41,1.84,.244,.236],[6.24,1.955,.528,.472,.46],
    [5.12,2.021,.663,.645,.61],[3.9,2.058,.744,.731,.769],[3.01,2.064,.865,.799,.836],
    [2.34,2.063,1.05,.871,.937],[1.32,2.051,1.334,.905,.984],[-.61,2.031,1.418,.911,1.013],
    [-2.56,2.014,1.209,.876,.931],[-4.61,2.005,.991,.781,.861],[-6.31,2,.761,.704]],
    i => i < 2 ? tip : skin35, {shape:.78, chine:.78, n:56, steps:5,well});
  jetTrim(k, at, 6.24, -5.65, 1);
  jetPanels(k,at,skin35,6.24);
  // The flank is almost planar at the chine. Undo its exponent so the
  // insignia retains a circular centre when seen from the taxiway.
  const cheek=(x,a,d)=>{
    const v=Math.cos(a);
    return at(x,Math.sign(a)*Math.acos(Math.sign(v)*Math.abs(v)**(1/1.56)),d*.37);
  };
  roundel(k,cheek,5.748,1.682,.141,.561);
  const flaps=mainWing(k, [[.65, 2.42, -5.35, 2.13, .47], [1.52, 1.42, -4.69, 2.11, .27],
    [1.88, .77, -4.41, 2.11, .22], [5.31, -1.99, -3.59, 2.04, .069], [5.35, -2.06, -3.54, 2.04, .042]], skin35, edge, 1.965,4.644,24);
  wingTrim(k,flaps,skin35);
  wings(k, [[.87,-4.61,-7.85,1.953,.139],[1.49,-4.78,-7.66,1.952,.114],
    [3.61,-6.37,-7.22,1.936,.042]], skin35, grey);
  for (const s of sides) {
    shoulders(k,s,skin35);
    hull(k,[[-3.16,2.113,.129,.092],[-3.71,2.123,.241,.194],[-4.93,2.058,.246,.224],
      [-5.98,2.019,.171,.137],[-6.21,2,.079,.054]],skin35,{z:s*1.367,n:18,steps:3});
    fin(k, [[2.04,-3.54,-5.98,1.34,.143],[2.36,-3.81,-6.05,1.461,.131],
      [4.25,-5.11,-7.04,2.18,.061],[4.38,-5.2,-7.11,2.23,.038]], skin35, grey, s, '31');
  }
  exhaust(k, ...outlets.F35[0]);
  return {flaps, nose: [4.25, 1.67, .29], main: [-1.08, 1.54, .39, 1.52], lamps: [[-2.38, 2.105, 5.284], [-6.53, 4.38, 2.23], [0, 2.947, 0]]};
}

function f22(k, glazing) {
  const {well}=cockpit(k,6.85,2.65,3.76,.569,.741,{gold:true,glazing,frame:skin22});
  // A shallow saddle separates the two raised shoulders, rolling out
  // at the back so each fairing has its own highlight from above.
  const crown=(x,y,z)=>{
    const smooth=THREE.MathUtils.smoothstep;
    const saddle=smooth(-x,.61,4.23)*(1-smooth(-x,5.71,7.59));
    return well(x,y,z)-.283*saddle*(1-smooth(Math.abs(z),.147,1.47));
  };
  const at = hull(k, [[9.45,1.927,.015,.014],[8.85,1.983,.287,.243],[7.71,2.06,.59,.491,.519],
    [6.72,2.116,.748,.663,.68],[5.06,2.155,.879,.741,.815],[4.02,2.177,.961,.781,.922],
    [3.32,2.18,1.038,.812,.96],[2.7,2.179,1.283,.855,1.032],[1.03,2.17,1.957,.892,1.063],
    [-2.91,2.14,2.06,.87,.99],[-5.5,2.08,1.9,.76,.72],[-7.6,2,1.69,.45,.43]],
    i => i < 2 ? edge : skin22, {shape:.762,chine:.728,n:56,steps:5,well:crown});
  jetTrim(k, at, 6.72, -6.45, 1.15);
  jetPanels(k,at,skin22,6.72);
  const flaps=mainWing(k, [[.88, 2.79, -6.81, 2.16, .46], [2.15, 2.2, -5.7, 2.17, .34],
    [6.26, -1.57, -4.56, 2.09, .11], [6.8, -2.07, -3.66, 2.06, .063]], skin22, pale, 2.536,5.697,25);
  wingTrim(k,flaps,skin22);
  wings(k, tail22, skin22, pale);
  for (const s of sides) {
    shoulders(k,s,skin22);
    fin(k, [[2.08, -3.1, -7.64, 1.85, .18], [2.82, -3.88, -7.8, 2.18, .148],
      [4.94, -6.01, -7.48, 3.16, .068], [5.1, -6.2, -7.43, 3.24, .036]], skin22, edge, s, '11');
    hull(k,[[-2.92,2.182,.119,.057],[-3.61,2.252,.324,.263],[-5.72,2.179,.309,.241],
      [-7.368,2.041,.18,.136],[-7.918,2.022,.046,.041]],skin22,{z:1.888*s,n:16,steps:3});
    hull(k,[[.57,2.34,.12,.05],[-.48,2.33,.36,.39],[-1.977,2.31,.626,.578],
      [-4.35,2.221,.925,.736],[-5.391,2.188,.89,.669],[-6.14,2.16,.832,.513],[-7.634,2.076,.807,.411]],
      skin22,{z:.89*s,n:24,steps:4});
    exhaust(k, ...outlets.F22[s < 0 ? 0 : 1]);
  }
  return {flaps, nose: [4.56, 1.67, .3], main: [-1.46, 1.83, .405, 1.69], lamps: [[-2.5, 2.128, 6.736], [-7.13, 5.1, 3.24], [.2, 3.056, 0]]};
}

function f16(k, glazing) {
  const {well}=cockpit(k,4.93,2.399,3.48,.495,.716,{glazing,frame:satin});
  const at=hull(k,[[7.5,1.783,.017,.014],[7.062,1.803,.172,.16],
    [6.284,1.864,.398,.366,.383],[5.26,1.93,.56,.503,.51],[3.49,2.02,.69,.55,.6],
    [2.53,1.998,.748,.596,.729],[1.03,1.98,.82,.724,.92],[-1.97,1.9,.87,.76,.89],
    [-4.73,1.89,.76,.706],[-6.54,1.92,.6,.59]],
    i=>i<3 ? slate : i<6 ? satin : grey,{n:48,steps:6,well});
  jetTrim(k, at, 5.26, -5.67, .85);
  roundel(k,(x,a,d)=>at(x,a,d*.341),3.926,1.408,.138,.548);
  // Matte coaming extends ahead of the clear windscreen. Narrow diagonal
  // breaks connect the pale forward paint and the darker dorsal surface.
  for (let j=0;j<13;j++) {
    const x=4.361+.068*j, arc=.529-.024*j;
    strip(k,at,x,-arc,.069,arc*2,slate,.009,12);
  }
  for (const s of sides) {
    const chart=(x,a)=>at(x,s*a,.012);
    tracing(k,chart,[[1.308,.251],[1.103,.467],[1.106,.764],[1.368,1.051],
      [1.366,1.474],[1.702,1.71],[1.763,2.018]],.027,slate,s);
    for (let i=0;i<7;i++) strip(k,at,.12+.077*i,s*.913,.039,.209*s,joint,.014,3);
    const seam=(points,d=.018,colour=slate)=>tracing(k,chart,points,d,colour,s);
    seam([[.898,.204],[.683,.406],[.363,.406],[.19,.55],[-1.331,.55],
      [-1.601,.418],[-1.601,.173]],.023,grey);
    seam([[.899,1.225],[.719,1.343],[.264,1.343],[.118,1.234]],.016,joint);
    seam([[-1.739,.592],[-2.252,.592],[-2.457,.847],[-3.494,.847],
      [-3.68,.998],[-3.68,1.201]],.016,joint);
    seam([[-.462,.973],[-.462,.756],[-1.15,.756],[-1.363,.933],
      [-1.363,1.176],[-.462,1.176],[-.462,.973]],.017,joint);
    for (const x of [-.557,-1.237]) strip(k,at,x,.836*s,.041,s*.031,edge,.017,3);
    for (const x of [.622,.542,.462]) strip(k,at,x,.522*s,.035,s*.193,satin,.019,6);
    for (const x of [-4.381,-4.636,-5.331,-5.398]) {
      strip(k,at,x,.424*s,.018,1.072*s,joint,.014,19);
    }
    for (const x of [-4.38,-4.262,-4.144]) strip(k,at,x,.478*s,.089,.042*s,satin,.022,3);
    k.part(stencil('021',.109,(u,v)=>at(4.969+s*u,s*(1.836-v/.574),.022)),slate);
    // Swept paint break and a row of small recessed vents on the
    // underside, just ahead of the rear skin panels.
    seam([[-2.69,2.164],[-3.178,2.164],[-3.267,2.281],[-3.981,2.281],
      [-4.212,2.419],[-5.253,2.419]],.023);
    for (let j=0;j<6;j++) strip(k,at,-2.047+j*.071,s*2.338,.031,s*.203,joint,.018,4);
  }
  chin(k);
  const flaps=mainWing(k, [[.392,4.292,-5.137,1.953,.263],[.714,3.692,-4.97,1.962,.19],
    [.987,2.388,-4.323,1.991,.157],[1.29,1.242,-3.108,2.016,.16],
    [4.9, -1.56, -2.94, 2.01, .055], [5, -1.71, -2.89, 2.01, .033]], grey, satin, 1.34,4.493,21);
  wingTrim(k,flaps,grey);
  wings(k, [[.678,-3.88,-7.38,1.95,.11],[1.02,-4.17,-7.31,1.904,.094],[2.83,-5.99,-7.21,1.67,.046]], grey, satin);
  hull(k,[[-1.356,2.578,.116,.046],[-1.973,2.576,.33,.104],
    [-3.882,2.553,.379,.176],[-5.776,2.486,.258,.177],[-6.386,2.458,.191,.129],
    [-6.573,2.439,.079,.097]],i=>i===4 ? slate : grey,{n:18,steps:4,shape:.638});
  fin(k, [[2.33,-1.61,-6.53,0,.24],[2.56,-1.78,-6.61,0,.229],
    [2.82,-2.15,-6.32,0,.19],[2.946,-2.44,-5.72,0,.17],[4.72,-4.65,-6.83,0,.066],
    [4.88,-4.832,-6.925,0,.04]], grey, stripe, 1, '21');
  for (const s of sides) fin(k, [[.74, -4.79, -5.32, 1.11, .04], [.81, -4.73, -5.3, 1.07, .04],
    [1.83, -3.33, -4.86, .74, .086]], grey, grey, s);
  exhaust(k, ...outlets.F16[0]);
  return {flaps, nose: [2.422, .823, .25], main: [-1.05, 1.37, .36, 1.19], lamps: [[-1.94, 2.053, 4.939], [-6.116, 4.88, 0], [-.579, 2.75, 0]]};
}

// Each pair of stations defines a pane from sill to brow. Map the glazing
// directly onto the nose and bevel the edge into its rubber seal. The front
// windows need intermediate samples to stay flush on the compound curve.
export function windshield(k, at, panes, {upper = false, wipers = true} = {}) {
  const seal = [], trim = [];
  const uGrid = [0,.065,.147,.38,.62,.853,.935,1], vGrid = [0,.083,.171,.5,.829,.917,1];
  for (const s of sides) for (let i=1; i<panes.length; i++) {
    const map = (u,v,d=.036) => {
      const [a,p,b,q] = panes[i-1].map((value,j) => lerp(value,panes[i][j],u));
      return at(lerp(a,b,v),s*lerp(p,q,v)*Math.PI/180,d);
    };
    // Pull each sill toward the chord of the pane. The windows still
    // follow the curve in plan, but no longer bow up between the posts.
    const glazing=[], tint=new Map();
    const pane = vGrid.map((row,t) => uGrid.map((u,j) => {
      let v=row;
      const edgeV=Math.min(t,vGrid.length-1-t), edgeU=Math.min(j,uGrid.length-1-j);
      const edge=Math.min(edgeV,edgeU);
      // Round only the glass and the outer ends of the frame. Adjacent
      // housings meet against a common mullion with no notch in the sill.
      const outer=(u===0 && i===1 && panes[0][1]>0) || (u===1 && i===panes.length-1);
      if (edgeU===edgeV && (edge===1 || (!edge && outer))) {
        const roll=edge ? .026 : .038;
        u+=u<.5 ? roll : -roll;
        v+=v<.5 ? roll : -roll;
      }
      const d=edge ? .056 : .037;
      const height=map(u,1,d)[1]-map(u,0,d)[1];
      if (height>.33) {
        const chord=lerp(map(0,v,d)[1],map(1,v,d)[1],u);
        v+=THREE.MathUtils.clamp(.87*(chord-map(u,v,d)[1])/height,-.11,.11);
      }
      const point=map(u,v,d);
      tint.set(point,edge===1 ? .315 : (edge===2 ? 1.08 : 1.38)*(1.265-.53*v));
      return point;
    }));
    for (let v=0;v<pane.length-1;v++) for (let u=0;u<pane[0].length-1;u++) {
      const surround = !v || !u || u===uGrid.length-2 || v===vGrid.length-2;
      const paint = surround ? (v===vGrid.length-2 ? trim : seal) : glazing;
      const a=pane[v][u], b=pane[v+1][u], c=pane[v+1][u+1], d=pane[v][u+1];
      if (s>0) paint.push(a,b,c,a,c,d);
      else paint.push(a,c,b,a,d,c);
    }
    // Flat glass panes sit in a rounded housing. Give each pane a single
    // reflection direction so it catches the sky as one piece at grazing angles.
    const p=new THREE.Vector3(...map(0,0)), q=new THREE.Vector3(...map(.5,1));
    const a=new THREE.Vector3(...map(1,0)), b=new THREE.Vector3(...map(.5,0));
    const normal=q.sub(b).cross(a.sub(p)).normalize().multiplyScalar(s);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(glazing.flat(),3));
    g.setAttribute('shade',new THREE.Float32BufferAttribute(glazing.map(p=>tint.get(p)),1));
    const n=new THREE.Float32BufferAttribute(new Float32Array(glazing.length*3),3);
    for (let j=0;j<n.count;j++) n.setXYZ(j,normal.x,normal.y,normal.z);
    g.setAttribute('normal',n);
    k.part(g,i%3===0 || upper ? tone(0x192a38,.46,.38,COAT.glass) : glass);
    if (wipers && i===1) {
      aircraftStrut(k,map(.78,-.06,.076),map(.39,.375,.11),.018,dark);
      aircraftStrut(k,map(.21,.687,.11),map(.538,.06,.098),.017,recess);
      aircraftStrut(k,map(.78,-.084,.03),map(.78,-.084,.101),.051,joint);
    }
  }
  patch(k,seal,recess);
  patch(k,trim,satin);
}

// Round windows have a recessed centre and a very narrow bright bezel.
// Distance in the chart is in metres along the local circumference.
export function porthole(k, chart, x, y, r, brightRim = satin) {
  const rims = [[1,.022],[.902,.044],[.811,.035]].map(([size,lift]) =>
    ring(18,t=>chart(x+size*r*Math.cos(t),y+size*r*Math.sin(t),lift)));
  skin(k,rims,i=>i===0 ? brightRim : joint,true);
  const points=[];
  const inside=rims.at(-1);
  for (let i=0; i<inside.length; i++) points.push(chart(x,y,.023),inside[i],inside[(i+1)%inside.length]);
  patch(k,points,glass);
}

export function crewAccess(k,at,station,radius,w,h,angle=Math.PI/2,ink=joint) {
  for (const s of sides) {
    const chart=(x,y,d=.025)=>at(station+x*s,s*(angle-y/radius),d);
    // Coordinates are relative to the centre of the crew door. The latch
    // and small bright hinges stay tangent even at the lower corners.
    const path=[[-.417,-.5],[-.5,-.454],[-.5,.454],[-.417,.5],[.417,.5],[.5,.454],
      [.5,-.454],[.417,-.5],[-.417,-.5]].map(([x,y])=>[x*w,y*h]);
    tracing(k,chart,path,.035,ink,-1);
    tracing(k,(x,y)=>chart(x,y,.041),path.slice(0,3),.012,satin,-1);
    porthole(k,chart,0,.224*h,Math.min(.19,.183*w));
    for (const f of [-.29,.035,.34]) {
      const pos=chart(-.481*w,h*f,.032);
      aircraftStrut(k,pos,chart(-.481*w,h*f+.081,.046),.037,slate);
    }
    for (const [x,y,d] of [[.32,-.042,.049],[.356,-.08,.027]]) {
      aircraftStrut(k,chart(x*w,y*h,.044),chart((x-.124)*w,y*h,.054),d,dark);
    }
    for (let i=0;i<4;i++) {
      const y=-h*(.397-.053*i);
      tracing(k,chart,[[-.31*w,y],[.12*w,y]],.021,slate,-1);
    }
  }
}
export function nacelle(k, x, y, z, r, paint, n = 40, slim = false) {
  // The fan sits well behind the polished lip. The inner wall and the hub
  // remain visible as the camera pans from directly ahead to a grazing view.
  const rows = slim ? [[-.49,.81],[-.21,.83],[-.045,.86],[.018,.91],[.021,.95],[-.045,1],
    [-.44,1.03],[-1.12,1.043],[-1.16,1.032],[-3.6,.996],[-3.642,.991],[-4.37,.966],
    [-4.53,.915],[-4.59,.901],[-5.33,.833],[-5.37,.771],[-5.82,.684],[-5.847,.589],[-5.44,.565]] :
    [[-.49,.81],[-.21,.83],[-.045,.86],[.018,.91],[.021,.95],[-.045,1],
    [-.44,1.05],[-.72,1.06],[-.74,1.05],[-1.89,1],[-1.94,.996],[-2.8,.84],
    [-2.86,.82],[-2.93,.84],[-3.04,.76],[-3.06,.52],[-3.9,.42],[-3.94,.386],[-3.64,.36]];
  const shell = rows.map(([d,w]) => ring(n, a => [x+r*d, y+r*w*Math.cos(a),z+r*w*Math.sin(a)]));
  rimmedSkin(k,shell,i=>i<2 ? joint : i<6 ? satin : i===7 || i===9 ? joint :
    i>13 ? metal : i>10 ? slate : paint,16,[recess,dark]);
  hull(k, [[x-r*.13,y,r*.025,r*.025],[x-r*.24,y,r*.137,r*.137],[x-r*.47,y,r*.186,r*.186]], dark, {z,n:16,steps:2});
  const front = (d, a, depth) => [x-r*depth,y+d*r*Math.cos(a),z+d*r*Math.sin(a)];
  const faces = [], edges = [];
  for (let i=0; i<24; i++) {
    const a = tau*i/24;
    let prev;
    for (let j=0; j<=3; j++) {
      const f = j/3, u = a + .24*f*f, d = .166 + .65*f;
      const row = [front(d,u,.364), front(d,u+.039,.369), front(d,u+.241,.47)];
      if (prev) for (let l=0; l<2; l++) {
        (l ? faces : edges).push(prev[l],row[l],row[l+1],prev[l],row[l+1],prev[l+1]);
      }
      prev = row;
    }
  }
  patch(k,faces,dark);
  patch(k,edges,grey);
}

// Markings on the cargo door and tail taper follow both curvature and
// upsweep. The stars have their own dark backing and two short wing bars.
export function roundel(k, at, x, angle, r, radius) {
  for (const side of sides) {
    const place=(u,v,d)=>at(x+side*u*r,side*(angle-v*r/radius),d);
    function stamp(outline,d,ink) {
      const vertices=outline.map(([u,v])=>place(u,v,d));
      const points=[];
      for (let i=0;i<vertices.length;i++) points.push(place(0,0,d),vertices[i],vertices[(i+1)%vertices.length]);
      patch(k,points,ink);
    }
    for (const s of sides) {
      for (const [length,h,d,ink] of [[1.975,.44,.027,joint],[1.79,.3,.041,satin],[1.8,.117,.055,slate]]) {
        const u=s*.786, v=s*length;
        const a=place(u,-h,d), b=place(v,-h,d), c=place(v,h,d), e=place(u,h,d);
        patch(k,s>0?[a,b,c,a,c,e]:[a,c,b,a,e,c],ink);
      }
    }
    stamp(ring(24,t=>[Math.cos(t),Math.sin(t)]),.067,joint);
    stamp(ring(10,t=>{
      const d=Math.cos(5*t)>0 ? .899 : .379;
      return [-d*Math.sin(t),d*Math.cos(t)];
    }),.092,satin);
  }
}

function freightTrim(k, profile, at, size, word, x, h, code,serialX) {
  const sample = contour(profile,0);
  const last = profile.at(-3)[0];
  inlays(k,at,profile[2][0],last,size,[[x-size*1.16,1.68,.76*size,.33],
    [last+2*size,.89,.7*size,.52],[last+2*size,1.57,.5*size,.3]],true);
  for (const side of sides) {
    const label = (name, u, v, s, ink) => {
      const [, , , radius] = sample(u);
      k.part(stencil(name,s,(du,dv) => at(u+du*side,side*(v-dv/radius),.043)),ink);
    };
    label(word,x,h,size*.195,dark);
    label(code,serialX,1.589,size*(code==='062' ? .184 : .151),joint);
    label(code,last+size*2.31,1.05,size*.12,slate);
    // Rectangular access hatches, ventilation slots and static ports.
    for (let i=0; i<7; i++) strip(k,at,last+size*(1.9+i*.086),side*1.4,size*.042,side*.11,joint,.019,4);
    // Flush access plate and small placards beneath each cockpit.
    const chart=(u,v)=>at(serialX+u,side*v,.025);
    tracing(k,chart,[[-1.69,1.31],[-1.69,1.66],[-1.541,1.737],[-1.211,1.738],[-1.211,1.329],[-1.69,1.31]],.021,slate,side);
    for (const a of [1.407,1.466,1.524]) strip(k,at,serialX-1.58,side*a,.27,.022*side,dark,.031,3);
    if (code==='041') {
      // Warm, worn identification plaque and two lines of small print.
      const gold=tone(0xa19372,.75,.52), border=tone(0x6e6656,.75,.52);
      strip(k,at,serialX-.186,side*1.133,.792,.168*side,border,.036,7);
      strip(k,at,serialX-.146,side*1.149,.712,.134*side,gold,.048,6);
      for (const width of [.447,.277]) {
        strip(k,at,serialX+.450-width,side*(1.26-.149*width),width,.017*side,border,.055,1);
      }
      for (const [a,word] of [[1.725,'USAF'],[1.801,'AMC']]) {
        label(word,serialX,a,.151,joint);
      }
      strip(k,at,x-3.951,side*1.283,2.182,.044*side,tone(0xc7bc9b,.75,.5),.036,4);
    } else {
      for (const [u,w] of [[-.52,.45],[.19,.26]]) strip(k,at,serialX+u,side*1.324,w,.039*side,slate,.037,4);
    }
    // Two rows of inspection lines beside the cabin floor.
    for (const a of [1.959,2.002]) {
      for (let u=-3;u<serialX-1;u+=1.23) strip(k,at,u,side*a,1.214,.0087*side,slate,.009,1);
    }
  }
  for (const u of [x-size, -size*2.2]) {
    const y = sample(u)[1]+sample(u)[3];
    hull(k,[[u+.32,y-.01,.025,.03],[u+.09,y,.11,.09],[u-.43,y-.01,.028,.04]],grey,{n:14,steps:2});
    k.box(u-.04,0,.32,.039,.22,grey,y+.02);
  }
}
// Flared, nearly flat-bottomed wheel housings. The outer panel has a long
// shallow leading ramp and a much shorter upsweep aft of the wheel bay.
export function sponson(k, z, h, length, r, paint) {
  for (const s of sides) {
    const shape=[
      [.54,-.046,.026,.103,.261,-.462],[.48,-.069,.406,.263,.427,-.231],
      [.421,.05,.619,.442,.569,-.103],[.318,.036,.877,.646,.672,-.023],
      [.221,.022,.98,.75,.722,0],[.04,.018,1,.831,.797,0],
      [-.115,.02,1,.889,.799,0],[-.28,.019,.988,.887,.801,0],
      [-.334,.042,.978,.838,.808,0],[-.408,.146,.856,.672,.774,-.019],
      [-.496,.279,.624,.447,.632,-.181],[-.603,.397,.107,.12,.151,-.48]
    ];
    const at=hull(k,shape.map(([x,y,w,t,b,d])=>[x*length,h+r*y,r*w,r*t,r*b,s*(z+r*d)]),
      (i,j)=>i===0 && j>5 && j<18 ? slate : paint,{n:24,shape:.719});
    // Two fastened perimeter strips, a sprung latch, a short bank of
    // cooling slots and the double seam of the closing panel under the pod.
    for (const f of [.236,.056,-.143,-.33]) {
      strip(k,at,length*f,s*.59,.024,s*2.04,slate,.022,14);
      strip(k,at,length*f+.024,s*1.06,.021,s*.941,grey,.025,7);
    }
    const chart=(u,v)=>at(u,v*s,.027);
    tracing(k,chart,[[-.333,1.811],[.034,1.811],[.06,1.939],[.06,2.464],
      [.018,2.677],[-.313,2.677],[-.337,2.459],[-.337,1.8]].map(([u,v])=>[u*length,v]),.028,joint,s);
    for (const f of [-.084,-.178,-.268]) {
      strip(k,at,f*length,1.715*s,.12*r,.079*s,joint,.039,2);
      strip(k,at,f*length+.032,1.736*s,.075*r,.038*s,satin,.043,1);
    }
    for (let i=0;i<7;i++) {
      const x=(.111+.013*i)*length;
      strip(k,at,x,1.46*s,length*.0044,.204*s,joint,.026,3);
    }
  }
}

// A tapered fairing is built from the local chord so the upper lip always
// intersects the wing. The aft half will follow its flap on approach.
export function flapTrack(k,stations,z,scale) {
  const [,a,b,h,t]=section(stations,Math.abs(z));
  const x=lerp(a,b,.706), y=h-.31*t;
  const r=scale*(.782+.247*t);
  const at=hull(k,[[x+.89*r,y,.044*r,.118*r,.121*r],
    [x+.56*r,y,.152*r,.178*r,.431*r],
    [x+.039*r,y,.189*r,.214*r,.582*r],
    [x-.039*r,y,.189*r,.214*r,.582*r],
    [lerp(x,b,.53),y-.037*r,.207*r,.191*r,.518*r],
    [b,y-.111*r,.183*r,.231*r,.385*r],
    [b-.986*r,y-.204*r,.101*r,.143*r,.264*r],
    [b-1.578*r,y-.217*r,.032*r,.045*r,.096*r]],
    i=>i===2 ? joint : i===6 ? slate : grey,{n:12,z,shape:.777});
  strip(k,at,b+.176*r,.904,.053*r,4.39,slate,.025,16);
}

function turboprop(k,y,z) {
  const at=hull(k,[[7.667,y,.469,.46,.543],[7.539,y,.609,.629,.716],[7.2,y,.673,.71,.769],
    [6.63,y,.679,.708,.763],[5.894,y,.663,.688,.726],[5.21,y,.654,.665,.699],
    [3.436,y+.146,.55,.47,.613],[2.273,y+.196,.447,.39,.426],[1.473,y+.201,.092,.131,.169]],
    grey,{z,n:24,front:dark,shape:.884});
  for (const x of [7.231,6.113,5.336]) strip(k,at,x,-.132,.027,tau,joint,.017,28);
  hull(k,[[8.489,y,.045,.045],[8.385,y,.178,.178],[8.226,y,.265,.265],[7.988,y,.296,.296],
    [7.819,y,.311,.311],[7.684,y,.307,.307],[7.649,y,.295,.295]],
    i=>i<2 ? grey : i===4 ? metal : slate,{z,n:20,steps:2});
  const low=y-.477;
  // Recessed oval inlet in the chin, a curved sill and a heat-stained
  // exhaust cowl with its dark opening below the trailing shoulder.
  const opening=[[-.184,.369,.121],[-.043,.398,.149],[.02,.438,.206],
    [-.054,.467,.245],[-.382,.506,.291],[-1.207,.38,.239]];
  skin(k,opening.map(([u,w,d])=>ring(16,a=>[7.749+u,low+d*Math.cos(a),z+w*Math.sin(a)])),
    i=>i<2 ? recess : i===2 ? satin : grey,false,[recess,dark]);
  hull(k,[[6.531,y-.496,.172,.157],[5.458,y-.639,.243,.223],
    [4.632,y-.757,.234,.214],[4.186,y-.785,.231,.187]],
    i=>i===2 ? metal : slate,{z,n:16,rear:recess});
  for (let i=0;i<7;i++) {
    const a=(z>0?1:-1)*1.474;
    strip(k,at,5.542+.073*i,a,.032,.296*Math.sign(z),joint,.017,3);
  }
}

// Set the lettering along the sweep so the ends stay on the wing.
function wingCode(k,wing,station,h,ink) {
  k.part(stencil('USAF',h,(u,v)=>{
    const z=station+u, [,lead,trail]=section(wing,z), x=lerp(lead,trail,.411)+v;
    return [x,surface(wing,z,x)+.046,z];
  }),ink);
}

function c17(k) {
  const skin = tone(0x78818b, .95, .58);
  const profile = [[26.5,3.49,.08,.11],[26.334,3.516,.807,.68],[25.683,3.587,1.593,1.29,1.458],
    [24.641,3.629,2.234,1.778,2.021],[23.875,3.721,2.586,2.376,2.344],
    [22.509,3.77,2.987,2.941,2.746],[21.408,3.801,3.191,3.174,2.978],
    [18.7,3.82,3.31,3.23,3.09],[9,3.82,3.33,3.23,3.09],[-7.4,3.82,3.33,3.23,3.09],
    [-11.7,4.21,3.09,2.87,2.96],[-16.5,5.37,2.34,1.84,2.19],
    [-21,6.21,1.61,1.05,1.34],[-24,6.6,1.04,.68],[-26.5,6.82,.19,.19]];
  const tip=tone(0x7d858e,.92,.55);
  const at=hull(k,profile,i=>i<2 ? tip : skin,{n:48,steps:4,rounded:true});
  freightTrim(k,profile,at,3.2, 'U.S. AIR FORCE', 13.328, 1.116, '041', 22.421);
  windshield(k,at,[[24.741,0,23.957,0],[24.585,24,23.716,19],[24.125,42,23.315,34],
    [23.521,53,22.92,41],[22.582,59,22.31,44],[21.588,62,21.588,47]]);
  windshield(k,at,[[23.104,33,22.975,27],[22.481,39,22.498,33]],{upper:true,wipers:false});
  sponson(k, 2.936, 1.932, 15.42, 1.292, skin);
  hull(k, [[9.63, 6.44, .65, .31], [6.93, 6.51, 3.79, .86], [1.2, 6.54, 4.27, 1.07],
    [-4.71, 6.54, 3.68, .88], [-9.62, 6.31, .72, .63]], grey);
  const wing=[[1.45,7.44,-6.75,6.86,.97],[6.81,4.89,-6.64,6.64,.79],
    [14.52,1.06,-7.65,6.09,.55],[24.62,-4.12,-8.37,5.57,.23],[25.31,-4.53,-8.36,5.74,.19]];
  const flaps=mainWing(k,wing,skin,grey,4.327,21.454,31,[5.53,10.43,13.17,17.46,20.75]);
  wingCode(k,wing,18.845,1.762,slate);
  for (const s of sides) {
    // Upswept tips and the two sculpted, staggered engine pylons.
    fin(k, [[5.64, -4.48, -8.35, 25.2, .16], [6.94, -5.99, -8.22, 25.69, .095], [7.72, -7.16, -8.13, 25.87, .03]], skin, dark, s);
    for (const [x, y, z] of [[8.62, 3.89, 7.86], [4.53, 3.48, 15.53]]) {
      fin(k, [[y + .67, x - .6, x - 5.6, z, .26], [y + 2.12, x - 1.62, x - 6.33, z, .31],
        [y + 2.86, x - 3.42, x - 7.47, z, .23]], skin, grey, s);
      nacelle(k, x, y, s*z, 1.49, skin);
    }
  }
  fin(k,[[6.412,-9.786,-20.749,0,.868],[7.441,-12.45,-20.942,0,.758],
    [8.154,-13.765,-21.337,0,.665],[15.802,-20.437,-25.836,0,.32],
    [16.611,-21.101,-26.242,0,.225]],skin,dark,1,'41');
  wings(k,[[0,-19.211,-26.345,16.274,.446],[9.9,-23.369,-26.5,15.973,.146]],skin,grey);
  crewAccess(k,at,15.969,3.22,1.218,2.103,1.676);
  roundel(k,at,-10.56,1.423,.859,2.8);
  return {flaps, rise:.936, nose: [19.63, 1.59, .55, 2, 1.324], main: [-2.36, 1.95, .63, 3.36, 3, 2], lamps: [[-7.622, 7.72, 25.861], [-25.046, 16.611, 0], [3, 7.535, 0]]};
}

function e3(k) {
  const profile = [[23.3, 3.45, .07, .09], [23.12, 3.46, .53, .44], [22.31, 3.52, 1.08, .81, 1.01],
    [21.08, 3.63, 1.51, 1.06, 1.47], [20.38, 3.7, 1.66, 1.66], [19.41, 3.71, 1.81, 1.88],
    [17.17, 3.71, 1.88, 1.99], [-10.01, 3.71, 1.88, 1.99], [-14.51, 3.97, 1.68, 1.77],
    [-19.01, 4.5, 1.11, 1.31], [-22.14, 4.91, .61, .72], [-23.3, 5, .15, .19]];
  const tip=tone(0xcbd1d2,.91,.55);
  const at=hull(k,profile,i=>i<2 ? tip : bright,{n:48,steps:4,rounded:true});
  freightTrim(k,profile,at,1.93, 'U.S. AIR FORCE', 7.828, 1.17, '051', 19.563);
  windshield(k, at, [[21.1, 0, 20.43, 0], [20.95, 27, 20.38, 23], [20.49, 52, 20.08, 39],
    [19.87, 60, 19.62, 47], [19.11, 64, 19.1, 51]]);
  // The black anti-glare paint narrows to a point at the nose.
  const nosePaint=[];
  const point=(x,f)=>at(x,.81*f*(1-THREE.MathUtils.smoothstep(x,21.06,23.41)),.026);
  for (let i=0;i<24;i++) for (let j=0;j<10;j++) {
    const x=20.53+i*.109, f=j/5-1, next=(j+1)/5-1;
    const a=point(x,f), b=point(x,next), c=point(x+.109,next), d=point(x+.109,f);
    nosePaint.push(a,b,c,a,c,d);
  }
  patch(k,nosePaint,dark);
  const wing=[[1.2,8.11,-3.87,2.56,.7],[8.61,3.11,-4.99,3.17,.46],
    [16.65,-2.62,-7.49,4.03,.28],[22.2,-6.52,-8.83,4.81,.12]];
  // The inner panel above the wheel housing stays level. Beginning
  // the moving flap here keeps the raised legs beneath the wing.
  const flaps=mainWing(k,wing,bright,satin,4.026,15.933,30);
  wingCode(k,wing,15.148,1.713,dark);
  hull(k, [[7.46, 2.31, .46, .52], [4.72, 2.31, 2.25, .84], [-3.11, 2.28, 2.11, .73],
    [-5.51, 2.31, .82, .51]], pale);
  for (const s of sides) {
    for (const [x, y, z] of [[7.77, 1.82, 7.28], [2.99, 2.4, 14.2]]) {
      fin(k, [[y + .32, x - .78, x - 4.29, z, .14], [y + 1.06, x - 1.66, x - 5.29, z, .2],
        [y + 1.48, x - 3.37, x - 6.24, z, .18]], pale, satin, s);
      nacelle(k,x,y,s*z,.791,bright,36,true);
      hull(k,[[x+.052,y+.721,.113,.163],[x-.13,y+.762,.219,.223],
        [x-.75,y+.776,.254,.317],[x-1.836,y+.847,.257,.361],
        [x-2.687,y+.871,.177,.201]],bright,{z:s*z,front:dark,n:12,shape:.743});
    }
    const fairing=hull(k,[[17.573,4.064,.046,.043],[17.424,4.081,.186,.154],
      [17.116,4.094,.324,.253],[16.72,4.097,.362,.289],[13.109,4.087,.361,.289],
      [12.692,4.057,.32,.252],[12.147,4.026,.213,.159],[11.861,4.007,.052,.076]],
      pale,{z:1.814*s,n:16,steps:2,shape:.882,rounded:true});
    for (const x of [12.76,16.784]) strip(k,fairing,x,.319*s,.023,2.619*s,grey,.009,12);
    fin(k, [[5.06, -4.76, -8.39, 1.04, .17], [7.28, -5.44, -8.04, 1.3, .15],
      [9.33, -5.78, -7.66, 1.59, .12]], pale, grey, s);
  }
  fin(k, [[5.32, -9.14, -21.72, 0, .47], [6.37, -14.25, -21.51, 0, .39],
    [12.21, -18.87, -22.41, 0, .24], [12.73, -19.28, -22.51, 0, .15]], bright, dark, 1, '51');
  wings(k, [[.42, -15.86, -21.18, 4.92, .34], [7.26, -20.16, -22.77, 5.69, .13]], bright, satin);
  const ochre=tone(0xc39b4c,.9,.52);
  crewAccess(k,at,11.156,1.96,.99,1.803,1.589,ochre);
  crewAccess(k,at,-9.1,1.96,.99,1.803,1.589,ochre);
  roundel(k,at,-11.445,1.508,.627,1.896);
  return {flaps, nose: [17.78, 2.11, .46, 2], main: [-1.43, 2.69, .59, 3.34, 2, 2], dome: [-6.73, 9.83, 0],
    lamps: [[-6.995, 4.904, 22.065], [-21.615, 12.73, 0], [1.14, 5.7, 0]]};
}

function kc130(k) {
  const profile = [[14.9,2.067,.118,.097],[14.798,2.102,.561,.424],[14.309,2.163,.949,.687,.734],
    [13.731,2.294,1.261,.804,1.148],[13.266,2.432,1.457,.901,1.389],[12.79,2.538,1.63,1.311,1.519],
    [12.245,2.603,1.797,1.811,1.706],[11.718,2.667,1.96,1.986,1.9],
    [10.31,2.67,2.07,2.161,2.061],[-3.86,2.67,2.07,2.161,2.061],[-5.56,2.95,1.99,1.92,2.18],
    [-8.42,3.94,1.55,1.02,1.58],[-12.91,4.56,.94,.64,.83],[-14.9,4.77,.18,.29]];
  const at=hull(k,profile,i=>i<3 ? slate : grey,{n:48,steps:4,rounded:true});
  freightTrim(k,profile,at,2.1, 'MARINES', 5.45, 1.266, '062', 10.524);
  // Tiered glazing: round nose below the main row, small overhead lights
  // and a pair of low panes at the navigator's station on either side.
  windshield(k,at,[[13.29,0,12.79,0],[13.147,26,12.7,22],[12.722,53,12.425,39],
    [12.245,65,12.02,49],[11.734,70,11.6,55],[11.132,71,11.121,56]]);
  windshield(k,at,[[12.706,3,12.428,3],[12.589,21,12.314,19],[12.311,36,12.073,33],
    [11.901,46,11.758,41],[11.497,51,11.463,46]],{upper:true,wipers:false});
  windshield(k,at,[[12.576,81,12.484,66],[12.196,84,12.103,70]],{wipers:false});
  windshield(k,at,[[11.918,88,11.854,75],[11.551,88,11.5,76]],{wipers:false});
  sponson(k, 1.846, 1.659, 9.21, .912, grey);
  const wing=[[.58,5.13,-.13,4.6,.54],[7.94,5.13,-.13,4.6,.44],[18.97,4.34,1.59,4.72,.19],
    [20.2,4.14,1.98,4.75,.13]];
  const flaps=mainWing(k,wing,grey,satin,2.51,13.687,28,[3.397,6.71,8.93,12.537],.437);
  fin(k,[[4.41,-3.55,-14.822,0,.53],[5.079,-8.013,-14.899,0,.46],
    [5.55,-8.722,-14.899,0,.415],[10.958,-11.217,-14.682,0,.209],
    [11.464,-11.555,-14.583,0,.171],[11.702,-11.858,-14.319,0,.147],
    [11.781,-12.217,-14.049,0,.126]],grey,slate,1,'62');
  wings(k, [[.51, -9.78, -14.7, 4.79, .35], [7.86, -11, -13.51, 4.91, .17],
    [8.06, -11.2, -13.41, 4.91, .085]], grey, satin);
  const hubs = [];
  for (const s of sides) {
    for (const z of [5.16, 10.29]) {
      const y = z < 8 ? 4.15 : 4.24;
      turboprop(k,y,s*z);
      hubs.push([7.91, y, s*z]);
    }
    for (const x of [7.44,5.56,-3.07]) {
      porthole(k,(u,v,d)=>at(x+u*s,s*(1.56-v/2.19),d),0,.17,.172);
    }
    // A fairing outboard of the engines and a small fuel tank between them.
    for (const [z, r, y] of [[7.91, .53, 3.1], [15.54, .36, 3.97]]) {
      k.box(3.18, s*z, 2.14, .18, 4.49-y, slate, y);
      hull(k, [[6.77, y, .09, .08], [6.07, y, r*.85, r*.85], [4.67, y, r, r], [1.32, y, r*.96, r*.96],
        [-.08, y, .15, .17]], grey, {z: s*z, n: 14, rear: dark});
    }
  }
  crewAccess(k,at,8.34,2.117,.876,1.766,1.754);
  roundel(k,at,-6.822,1.552,.563,1.686);
  return {flaps, rise:.627, nose: [10.29, 1.42, .44, 2, 1.067], main: [-.94, 1.68, .58, 2.11, 1, 2], hubs,
    lamps: [[3.619, 4.872, 20.076], [-13.42, 11.781, 0], [7.19, 4.831, 0]]};
}

export function propellerBlades(k,x=0,y=0,z=0,scale=1,clocking=0,blades=6) {
  for (let blade = 0; blade < blades; blade++) {
    const a = clocking + tau * blade / blades, cs = Math.cos(a), sn = Math.sin(a);
    const rows = [[.19, 0, .07], [.69, -.02, .18], [1.23, .03, .21], [1.79, .14, .146],
      [1.94, .23, .113], [2.04, .32, .041]].map(([r, sweep, half]) => ring(12, b => {
        const v = half * Math.sin(b), d = sweep*(blades===3 ? .22 : 1) + v;
        return [x+scale*(.04*Math.cos(b)+v*(1-r*.45)), y+scale*(r*cs-d*sn), z+scale*(r*sn+d*cs)];
      }));
    skin(k, rows, i => i === 4 ? satin : recess, false, [metal, satin]);
  }
}

function propeller() {
  const k = kit();
  propellerBlades(k);
  return k.geometry();
}

function rotodome() {
  const k = kit();
  // Sample across the stripe so both edges remain straight as the disc turns.
  const profile = [4.56, 4.48, 4.22, 3.76, 3, 2.1, 1.16, 0, -1.16, -2.1, -3, -3.76, -4.22, -4.48, -4.56];
  hull(k, profile.map(x => {
    const f = Math.sqrt(1 - (x/4.57)**2);
    return [x, 0, 4.57*f, .87*f, .78*f];
  }), i => i === 6 || i === 7 ? bright : recess, {n:48,steps:2});
  k.part(new THREE.TorusGeometry(4.563,.033,6,92).rotateX(Math.PI/2),dark);
  // Short ribs interrupt the white stripe and flash as the disc turns.
  for (let i=-8;i<=8;i++) {
    const z=.507*i, dx=Math.sqrt(4.567**2-z*z);
    const path=[];
    for(let j=0;j<=9;j++) {
      const x=lerp(-Math.min(dx*.89,3.378),Math.min(dx*.746,1.72),j/9);
      const y=.87*Math.sqrt(1-(x*x+z*z)/4.57**2);
      path.push([x,y+.024,z]);
    }
    const points=[];
    for (let j=1;j<path.length;j++) {
      const a=path[j-1], b=path[j];
      const c=[b[0],b[1],z+.025],d=[a[0],a[1],z+.025];
      points.push(a,d,c,a,c,b);
    }
    patch(k,points,slate);
  }
  return k.geometry();
}

// Hinge travel into each bay, in metres [forward, up, outboard]. The
// F-16 nose leg clears the intake lip aft and the E-3 bogies draw into
// the thicker wing root ahead of the flap.
const bayTravel = {
  F16:   {nose:[-.72,.94,0], main:[0,.49,-.61]},
  F22:   {nose:[0,.42,0],   main:[0,0,0]},
  F35:   {nose:[0,.5,0],    main:[0,.24,0]},
  C17:   {nose:[0,.15,0],   main:[0,.25,0]},
  E3:    {nose:[0,.55,0],   main:[1.6,.20,-.26]},
  KC130: {nose:[0,.2,0],    main:[0,1.76,-1.08]}
};

// One rigid wheel assembly per pivot. The geometry is in aircraft coordinates
// in the extended position so a stationary example can use the same parts.
function undercarriage(type,{nose, main}) {
  function leg(x, y, r, z, across, axles) {
    const k = kit(), into = z && y < 2 && Math.abs(z) < 2 ? .66 : .94;
    const pivot = [x + .11, y, z*into];
    const tyres = [];
    for (let i = 0; i < axles; i++) {
      const station = x + (i - (axles-1)/2)*r*2.29;
      aircraftStrut(k, [station + .11, y, z*into], [station, r, z], r*.21);
      aircraftStrut(k, [station + r*(x>0 ? -.95 : 1.65), y, z*into], [station, r*1.42, z], r*.12);
      aircraftStrut(k, [station, r, z], [station + .04, lerp(r, y, .39), lerp(z, z*into, .39)], r*.29, metal);
      gearLinkage(k,station,z,r,[station+.11,y,z*into]);
      if (across > 1) aircraftStrut(k, [station, r, z - r*.46*across], [station, r, z + r*.46*across], r*.2, metal);
      for (let j = 0; j < across; j++) {
        const track = z + (j - (across-1)/2)*r*.93;
        tyres.push([station, track, r]);
        if (across===3) bogieWheel(k,station,track,r,j-1);
        else aircraftWheel(k,station,track,r,r*.72,across<3);
      }
    }
    const side = Math.sign(z) || 1, d = z*into+side*r*.51;
    // A tapered, canted cover. The plain side faces outwards, the hinged
    // stiffener and hinge pins are visible from across the centreline.
    const panels = [[0,1.16,1.25],[.16,1.22,1.25],[.84,1.01,1.25],[1,.47,.98]];
    const corners = panels.map(([f,a,b]) => {
      const h = y*(1.018-.51*f), w = d+side*.26*f;
      return [[x+a*r,h,w-.024],[x+a*r,h,w+.024],[x-b*r*axles,h,w+.024],[x-b*r*axles,h,w-.024]];
    });
    skin(k,corners,i => i === 2 ? slate : grey,false,[joint,grey]);
    for (const dx of [-.76,.66]) aircraftStrut(k,[x+r*dx,y,d],[x+r*dx*.8,y*.61,d+side*.2],.032,satin);
    let lamp;
    if (!z) {
      const add=(shape,shade,coat)=>k.part(shape,tone(shade,.72,.52,coat));
      const height=nose[4]??Math.max(y*.69,r*2.36);
      lamp=landingLens(add,[x+.116,height,0],r*.291);
    }
    // The Hercules lifts its tandem bogies upright. The F-16 folds
    // forward beside the intake. Only the wider stealth fighters need
    // the diagonal hinge to keep their paired wheels apart.
    const diagonal = !!z && (type==='F22' || type==='F35');
    const sweep = diagonal ? THREE.MathUtils.degToRad(55) : 0;
    const axis = !z || type==='F16' ? new THREE.Vector3(0,0,1)
      : new THREE.Vector3(side*Math.cos(sweep),0,Math.sin(sweep));
    const angle = THREE.MathUtils.degToRad(diagonal ? 110 : z && type==='KC130' ? 0 : 90);
    const shift = new THREE.Vector3(...bayTravel[type][z ? 'main' : 'nose']);
    shift.z *= side;
    return {pivot, lamp, geometry: indexAirframe(k.geometry()), axis, angle, shift, tyres, tandem:axles>1};
  }
  const [x, y, r, track, across = 1, axles = 1] = main;
  return [leg(nose[0], nose[1], nose[2], 0, nose[3] || 1, 1), ...sides.map(s => leg(x, y, r, s*track, across, axles))];
}

// Local seats are on the finished wing, fin and fuselage. Keep the
// centreline of the white cap within the narrow top of each swept fin.
function navigationLamps(k,[wing,tail,crown]) {
  const add=(shape,colour,coat)=>k.part(shape,tone(colour,.58,.45,coat));
  const [x,y,z]=wing, heavy=z>10, tall=z>25;
  const tip=tall ? [.128,.081,.022] : heavy ? [.174,.083,.107] : [.089,.048,.048];
  lampCover(add,[x,y,-z],tip,0x9a443d);
  return [
    lampCover(add,wing,tip,0x348274),
    lampCover(add,tail,heavy?[.139,.072,.068]:[.091,.045,.019],0xddd9c6),
    lampCover(add,crown,heavy?[.157,.098,.095]:[.081,.058,.049],0xb03d35)
  ];
}

// Keep the transport belly above the tread. Raise the nacelles, light
// seats, hinge axes and gear sockets together. Tyre contacts stay at y=0.
function wheelClearance(body,{rise,lamps,flaps,hubs,nose,main}) {
  if(!rise) return;
  body.translate(0,rise,0);
  for(const lamp of lamps) lamp[1]+=rise;
  for(const station of flaps.stations) station[3]+=rise;
  for(const hub of hubs||[]) hub[1]+=rise;
  nose[1]+=rise;
  main[1]+=rise;
}

const build = {F16: f16, F22: f22, F35: f35, C17: c17, E3: e3, KC130: kc130};
const cache = new Map();
export function trafficModel(type) {
  if (!cache.has(type)) {
    const k = kit(), glass = kit(), detail = build[type](k, glass);
    const lamps=navigationLamps(k,detail.lamps), body=k.geometry();
    wheelClearance(body,{...detail,lamps});
    if (type.startsWith('F')) finishJet(body,type,detail.flaps.stations);
    indexAirframe(body,detail.flaps);
    body.computeBoundingBox();
    const {min, max} = body.boundingBox;
    const gear=undercarriage(type,detail);
    // The contact patch moves to the next tread facet as the nose rises.
    // Sample once from one main leg, including both axles on transports.
    const tread=new Map(), p=gear[1].geometry.attributes.position;
    for (let i=0;i<p.count;i++) if (p.getY(i)<.1) {
      const x=p.getX(i);
      tread.set(x,Math.min(p.getY(i),tread.get(x)??Infinity));
    }
    cache.set(type, {body, flaps:flapBinding(body,detail.flaps), canopy: glass.triangles ? indexAirframe(glass.geometry()) : null, span: max.z - min.z, length: max.x - min.x, nose: max.x,
      gear, tread:[...tread], landingLight:gear[0].lamp, lamps, hubs: detail.hubs, dome: detail.dome,
      prop: detail.hubs && indexAirframe(propeller()), dish: detail.dome && indexAirframe(rotodome())});
  }
  return cache.get(type);
}

// The renderer positions the group and supplies pitch and bank. Every moving
// part reads simulation time directly so pausing or scrubbing is deterministic.
export function trafficAircraft(type) {
  const model = trafficModel(type), gear = new THREE.Group();
  const body=kitMesh(model.body), group=airframeGroup(body), flaps=flightControls(body,model);
  group.name = type;
  group.rotation.order = 'ZYX';
  const lamps = aircraftLights(...model.lamps);
  body.name='airframe';
  const plume = outlets[type] && afterburner(outlets[type]);
  if (plume) group.add(plume.mesh);
  group.add(body, gear, lamps.lights);
  if (model.canopy) group.add(canopyMesh(model.canopy));
  for (const {geometry, pivot} of model.gear) {
    const joint = new THREE.Group(), part = kitMesh(geometry);
    joint.position.set(...pivot);
    part.position.copy(joint.position).negate();
    joint.add(part);
    gear.add(joint);
  }
  const noseLamp=landingLight(model.landingLight,gear.children[0]);
  group.add(noseLamp);
  const rotors = (model.hubs || []).map(hub => {
    const rotor = kitMesh(model.prop);
    const blur = propellerBlur(6,2.06);
    rotor.position.set(...hub);
    blur.position.copy(rotor.position);
    blur.visible = false;
    group.add(rotor,blur);
    return {rotor,blur};
  });
  const dish = model.dish && kitMesh(model.dish);
  if (dish) { dish.position.set(...model.dome); group.add(dish); }
  function update(a, t, world) {
    const down = THREE.MathUtils.clamp(a.gear ?? (a.ground ? 1 : 0), 0, 1);
    // Tandem bogies ride level on the runway. Let them follow the body
    // again over the first three metres clear of the pavement. Articulate
    // around the aft axle so the rear cover stays below the wing skin.
    const pitch=THREE.MathUtils.degToRad(a.pitch || 0);
    const main=model.gear[1];
    const level=main.tandem ? pitch*down*(1-THREE.MathUtils.smoothstep(a.agl ?? (a.ground ? 0 : 3),0,3)) : 0;
    const s=Math.sin(pitch-level), c=Math.cos(pitch-level);
    let low=Infinity;
    for (const [x,y] of model.tread) low=Math.min(low,x*s+y*c);
    if (level) {
      const [x,,r]=main.tyres[0];
      low+=x*(Math.sin(pitch)-s)+r*(Math.cos(pitch)-c);
    }
    group.position.y = -low * down;
    gear.visible = down > .001;
    for (let i=0;i<gear.children.length;i++) {
      const joint=gear.children[i], {axis,angle,shift,pivot}=model.gear[i];
      // Keep the illuminated nose hinge fixed until its lamp is off.
      // Complete the slide while the last few degrees still fold.
      const slide=1-THREE.MathUtils.smoothstep(down,.06,i ? 1 : .8);
      joint.position.set(...pivot).addScaledVector(shift,slide);
      joint.quaternion.setFromAxisAngle(axis,angle*(1-down));
      if (model.gear[i].tandem) {
        const part=joint.children[0], [x,,r]=main.tyres[0];
        part.rotation.z=-level;
        part.position.set(-x,-r,0).applyQuaternion(part.quaternion);
        part.position.x+=x-pivot[0];
        part.position.y+=r-pivot[1];
        part.position.z=-pivot[2];
      }
    }
    flaps.update(a,down);
    lamps.update(a, t, world);
    plume?.update(a, t);
    const running = lamps.lights.visible;
    noseLamp.pose(a,running);
    if (dish) dish.rotation.y = running ? t * .59 : 0;
    rotors.forEach(({rotor,blur},i) => {
      rotor.visible = !running;
      blur.visible = running;
      rotor.rotation.x = blur.rotation.x = .44*i + (running ? t*(38+.021*i) : 0);
    });
  }
  return {group, gear, model, update, dispose() { flaps.dispose(); lamps.dispose(); plume?.dispose(); }};
}
