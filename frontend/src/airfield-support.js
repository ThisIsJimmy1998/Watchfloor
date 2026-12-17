// Support vehicles, crew and fittings on a parked aircraft's stand.
// All parts use local metres with +X forward and +Z to starboard.
import * as THREE from 'three';
import {COAT, aircraftKit as kit, aircraftTone as tone, aircraftStrut, stencil} from './aircraft-finish.js';
import {indexAirframe} from './aircraft-lod.js';
import {technician} from './airfield-crew.js';
import {C} from './target-core.js';

const yellow = tone(0xe0a21c, .9, .6), white = tone(0xe7e8e3, .9, .52), dark = tone(0x33373b, .7, .5), rubber = tone(0x1d1e20, .3, .55, COAT.rubber), olive = tone(C.olive, .9, .6), red = tone(0xb5382c, .9, .55),
  orange = tone(0xd9661f, .5, .55), steel = tone(0x8a9096, .95, .58, COAT.alloy), glass = tone(0x2d3f4b, .5, .42, COAT.glass), tank = tone(0xa7aa9c, .9, .6), blue = tone(0x3d566e, .85, .58);
// Keep reflective tape, paint and safety cones separate from lamps.
// Only the lenses carry an optical night-light finish.
const redLamp={...red,coat:COAT.marker}, amberLamp={...orange,coat:COAT.marker};
const beacon={...orange,coat:COAT.beacon}, rotor={...yellow,coat:COAT.beacon};
const indicator=tone(0x83ad8e,.95,.58,COAT.marker);
// A small local frame per vehicle. Rounded castings, raked glass, tyres,
// mirrors, hoses and handrails still end up in one mesh per stand.
const sides = [-1,1];
function equipment(k,x,z,yaw=0) {
  const transform = new THREE.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
  const part = (g,paint) => k.part(g,paint,transform);
  const box = (a,y,b,l,h,w,paint,r=0,lean=0) => {
    const g = r ? new THREE.BoxGeometry(1,1,1,3,3,3) : new THREE.BoxGeometry(l,h,w);
    const p = g.attributes.position, n = g.attributes.normal;
    if (r) {
      // Four stations per dimension leave the flat centre panel intact.
      const q = new THREE.Vector3(), d = new THREE.Vector3();
      for (let i=0;i<p.count;i++) {
        q.fromBufferAttribute(p,i);
        d.copy(q).multiplyScalar(2).round().normalize();
        p.setXYZ(i,Math.sign(q.x)*(l*.5-r)+r*d.x,Math.sign(q.y)*(h*.5-r)+r*d.y,
          Math.sign(q.z)*(w*.5-r)+r*d.z);
        n.setXYZ(i,d.x,d.y,d.z);
      }
    }
    if (lean) g.applyMatrix4(new THREE.Matrix4().makeShear(0,0,lean,0,0,0));
    part(g.translate(a,y,b),paint);
  };
  const rod = (a,b,r,c) => aircraftStrut({part},a,b,r,c,r<.036 ? 6 : 8);
  // The inward face of a road wheel is a dark brake drum. Spend the
  // detail on the outward dish, with an inset lip and individual studs.
  function roadWheel(u,track,r,side) {
    const rim=(paint,profile,n)=>{
      const points=profile.map(([radius,z])=>new THREE.Vector2(r*radius,r*z));
      const wheel=new THREE.LatheGeometry(points,n);
      const shades=Array.from({length:wheel.attributes.position.count},(_,i)=>profile[i%profile.length][2]);
      wheel.setAttribute('shade',new THREE.Float32BufferAttribute(shades,1));
      part(wheel.rotateX(side*Math.PI/2).translate(u,r,side*track),paint);
    };
    rim(rubber,[[.504,-.277,.66],[.84,-.315,.77],[.946,-.26,.95],[1,-.143,1.06],
      [1,.139,1.09],[.973,.241,1.03],[.896,.306,.96],[.811,.326,.9],
      [.777,.323,.74],[.707,.322,.91],[.533,.273,.62]],24);
    rim(steel,[[.568,.282,.67],[.541,.323,1.08],[.496,.314,.96],[.457,.264,.61],
      [.416,.209,.36],[.264,.217,.82],[.216,.247,1.05],[.104,.314,.83]],18);
    const plate=(d,z,size,paint,n)=>{
      const x=u+r*d[0], y=r+r*d[1], b=side*(track+r*z);
      part(new THREE.CircleGeometry(size*r,n).rotateY(side<0?Math.PI:0).translate(x,y,b),paint);
    };
    plate([0,0],.314,.107,steel,16);
    plate([0,0],-.277,.561,dark,16);
    for(let i=0;i<6;i++) {
      const t=i*Math.PI/3, at=(a,d)=>[d*Math.cos(a),d*Math.sin(a)];
      plate(at(t,.353),.219,.071,rubber,8);
      plate(at(t+Math.PI/6,.291),.221,.037,white,6);
    }
  }
  // The inward face of a road wheel is a dark brake drum. Spend the
  // detail on the outward dish, with an inset lip and individual studs.
  function roadWheel(u,track,r,side) {
    const large=r>.34;
    const rim=(paint,profile,n)=>{
      const points=profile.map(([radius,z])=>new THREE.Vector2(r*radius,r*z));
      const wheel=new THREE.LatheGeometry(points,n);
      const shades=Array.from({length:wheel.attributes.position.count},(_,i)=>profile[i%profile.length][2]);
      wheel.setAttribute('shade',new THREE.Float32BufferAttribute(shades,1));
      part(wheel.rotateX(side*Math.PI/2).translate(u,r,side*track),paint);
    };
    if(large) rim(rubber,[[.52,-.272,.67],[.862,-.311,.82],[1,-.162,1.04],[1,.15,1.09],
      [.932,.278,.99],[.812,.326,.91],[.681,.321,.84],[.533,.273,.61]],24);
    else rim(rubber,[[.51,-.278,.71],[.893,-.305,.84],[1,-.17,1],[1,.151,1],
      [.889,.307,.95],[.51,.279,.67]],14);
    if(large) rim(steel,[[.568,.282,.67],[.541,.323,1.08],[.496,.314,.96],[.457,.264,.61],
      [.416,.209,.36],[.264,.217,.82],[.216,.247,1.05],[.104,.314,.83]],18);
    else rim(steel,[[.558,.29,.91],[.471,.305,.96],[.416,.235,.53],
      [.232,.235,.74],[.141,.323,1]],12);
    const plate=(d,z,size,paint,n)=>{
      const x=u+r*d[0], y=r+r*d[1], b=side*(track+r*z);
      part(new THREE.CircleGeometry(size*r,n).rotateY(side*z<0?Math.PI:0).translate(x,y,b),paint);
    };
    plate([0,0],large? .314:.323,large? .107:.143,steel,large?16:12);
    plate([0,0],-.271,.566,dark,large?16:12);
    if(!large) return;
    for(let i=0;i<6;i++) {
      const t=i*Math.PI/3, at=(a,d)=>[d*Math.cos(a),d*Math.sin(a)];
      plate(at(t,.349),.222,.067,rubber,8);
      plate(at(t+Math.PI/6,.291),.226,.037,white,6);
    }
  }
  function wheels(xs,track,r) {
    for (const u of xs) {
      rod([u,r,-track],[u,r,track],r*.27,dark);
      const truck=r>.34;
      if(truck) part(new THREE.SphereGeometry(1,8,5).scale(.264,.18,.212).translate(u,r,0),dark);
      for (const side of sides) roadWheel(u,track,r,side);
    }
  }
  // Both windscreen and body use the same taper. The rear wall of the
  // pickup leans inward, while the two work cabs have a flatter front.
  function cab(a,y,l,h,w,c,kind) {
    const pickup=kind==='pickup', truck=kind==='bowser';
    const aft=t=>a-l*.5+t*(pickup? .094:.047);
    const fore=t=>a+l*.5-t*(pickup? .448:truck? .108:.089);
    const half=t=>w*.5-t*(pickup? .148:truck? .072:.085);
    function shell(u,t,v) {
      const x=THREE.MathUtils.lerp(aft(t),fore(t),(u+1)*.5);
      const shoulder=.045*t*(1-t);
      return [x+u*(.066*(1-v*v)+shoulder),y+(t-.5)*h,
        v*(half(t)+.032*(1-u*u)+shoulder)];
    }
    const frame=new THREE.BoxGeometry(2,1,2,6,2,6), points=frame.attributes.position;
    const rounded=t=>Math.abs(t)>.5&&Math.abs(t)<1?Math.sign(t)*.927:t;
    for(let i=0;i<points.count;i++) {
      const u=rounded(points.getX(i)), v=rounded(points.getZ(i)), t=points.getY(i)+.5;
      const edge=Math.abs(u*v)===1;
      const p=shell(u,t,v);
      if(edge) {p[0]-=u*.018; p[2]-=v*.018;}
      points.setXYZ(i,...p);
    }
    frame.computeVertexNormals();
    part(frame,c);
    // Rubber inset under each pane. The curved glass catches a moving
    // strip of sky, and darkens where it meets the headliner and dash.
    function pane(surface) {
      for(const seal of [true,false]) {
        const g=new THREE.PlaneGeometry(1,1,6,3), p=g.attributes.position;
        const tint=[];
        for(let i=0;i<p.count;i++) {
          const u=pointsX(p.getX(i)*2), q=p.getY(i)*2;
          const corner=Math.abs(q*u)===1;
          const t=.5+q*(seal? .436:.41)*(corner? .925:1);
          const x=u*(seal?1:.968)*(corner? .978:1);
          p.setXYZ(i,...surface(x,t,seal? .003:.009));
          tint.push(.59+.37*(1-q*q)+.037*u);
        }
        g.computeVertexNormals();
        g.setAttribute('shade',new THREE.Float32BufferAttribute(tint,1));
        part(g,seal?rubber:glass);
      }
    }
    // The extra samples at each shoulder hold the curved corners.
    function pointsX(t) {return t*(1.47-.47*t*t);}
    const wind=(s,u,t,d)=>{
      const p=shell(s,t,-s*u);
      p[0]+=s*d;
      return p;
    };
    pane((u,t,d)=>wind(-1,u*.834,t,d));
    if(pickup) pane((u,t,d)=>wind(1,u*.902,t,d));
    const roof=.5*(fore(1)+aft(1)), top=y+h*.5;
    box(roof,top,0,fore(1)-aft(1)+.139,.116,2*half(1)+.101,c,.053);
    box(aft(1)-.074,top+.002,0,.027,.04,w*.186,redLamp);
    for(const s of sides) {
      // Vertical door posts stay in line with the door shuts below.
      const panes=pickup?2:1;
      for(let j=0;j<panes;j++) pane((u,t,d)=>{
        const l=j===0?aft(t)+.1:.344, r=j===panes-1?fore(t)-.09:.268;
        const x=THREE.MathUtils.lerp(l,r,(s*u+1)*.5);
        const p=shell(2*(x-aft(t))/(fore(t)-aft(t))-1,t,s);
        p[2]+=s*d;
        return p;
      });
      if(!pickup) pane((u,t,d)=>wind(1,.899*(s*.515+u*.485),t,d));
      // Both wipers sit on the curved front pane, including the pivots.
      const base=wind(1,s*.572,.057,.022), end=wind(1,s*.425,.239,.024);
      rod(base,end,.014,dark);
      rod(wind(1,s*.443-.301,.184,.023),wind(1,s*.443+.301,.273,.023),.013,rubber);
      const x=fore(.33)-.153, z=half(.33);
      rod([x-.12,y-.18,s*z],[x-.042,y-.102,s*(z+.212)],.024,dark);
      box(x,y-.068,s*(z+.204),.108,.204,.24,dark,.043);
      box(x-.057,y-.068,s*(z+.204),.012,.166,.21,steel);
      box(fore(1)+.063,top+.026,s*half(1)*.78,.043,.036,.1,amberLamp);
    }
    part(new THREE.CylinderGeometry(.094,.097,.063,12).translate(roof,top+.076,0),dark);
    part(new THREE.CylinderGeometry(.067,.084,.122,12).translate(roof,top+.16,0),beacon);
    part(new THREE.CylinderGeometry(.071,.073,.026,12).translate(roof,top+.188,0),rotor);
  }

  function arch(u,z,r,paint,side) {
    const tyre=z+.147*r;
    function lip(profile,c) {
      const shape=new THREE.LatheGeometry(profile.reverse().map(([a,b])=>new THREE.Vector2(r*a,b)),
        14,1.5*Math.PI,Math.PI);
      if(side<0) shape.rotateX(-Math.PI/2);
      else shape.rotateX(Math.PI/2).rotateZ(Math.PI);
      part(shape.translate(u,r,side*tyre),c);
    }
    // Inner rubber liner and a rolled fender projecting past the tyre.
    lip([[.879,-.062],[1.023,-.029],[1.035,.029]],rubber);
    lip([[1.033,.026],[1.111,.029],[1.161,.003],[1.228,-.113]],paint);
    box(u-r*1.142,r*.82,side*(z-.046),.047,r*.872,r*.647,dark);
  }

  function warning(a,y,b,l,h,s) {
    box(a,y,b,l,h,.022,white);
    const count=Math.max(1,Math.floor(l/h*.62));
    // Printed chevrons need only the outward face, including the long
    // runs along the bowser.
    const band=new THREE.PlaneGeometry(l*.47/count,h);
    band.applyMatrix4(new THREE.Matrix4().makeShear(0,0,.64,0,0,0));
    if(s<0) band.rotateY(Math.PI);
    for(let i=0;i<count;i++) {
      part(band.clone().translate(a+l*((i+.5)/count-.5),y,b+.013*s),red);
    }
  }

  function plate(u,y,w,s,code,h=.103,colour=dark) {
    part(stencil(code,h,(x,v)=>[u+s*x,y+v,w*s]),colour);
  }
  // Pressed front trim. A narrow chamfer keeps the lamp and radiator
  // surrounds readable well past the distance at which the bulbs vanish.
  function surround(a,y,z,w,h,d,paint,taper=0) {
    const shape=new THREE.Shape();
    const q=Math.min(h,w)*.153;
    shape.moveTo((-w*.5+q)*(1-taper*.5),-h*.5);
    for(const [u,v] of [[w*.5-q,-h*.5],[w*.5,-h*.5+q],[w*.5,h*.5-q],
      [w*.5-q,h*.5],[-w*.5+q,h*.5],[-w*.5,h*.5-q],[-w*.5,-h*.5+q]]) {
      shape.lineTo(u*(1+taper*v/h),v);
    }
    shape.closePath();
    const g=d?new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}):new THREE.ShapeGeometry(shape);
    part(g.rotateY(Math.PI/2).translate(a,y,z),paint);
  }
  function grille(a,y,w,kind) {
    const truck=kind==='bowser', tug=kind==='tug';
    const h=truck? .51:tug? .273:.371, centre=y+(truck? .16:0);
    const width=w*(truck? .578:tug? .47:.514), taper=truck?-.089:tug?0:.137;
    surround(a-.021,centre,0,width+.063,h+.047,.046,tug?dark:steel,taper);
    surround(a+.026,centre,0,width,h,.011,rubber,taper);
    const bars=truck?6:tug?5:3;
    for(let j=0;j<bars;j++) {
      const q=(j+.5)/bars-.5;
      box(a+.041,centre+h*q,0,.017,h/bars*.232,width*(.936+taper*q),steel);
    }
    if(!tug) {
      if(!truck) box(a+.049,centre,0,.025,h*.93,.034,dark);
      surround(a+.064,centre,0,truck? .303:.163,.086,.007,steel);
      box(a+.074,centre,0,.01,.044,truck? .239:.101,dark);
    }
    for(const s of sides) {
      const z=w*(truck? .399:tug? .358:.383)*s, beam=truck? .373:tug? .248:.327;
      const level=y+(truck? .016:tug? .003:.042);
      surround(a-.031,level,z,beam+.059,.235,.061,rubber);
      surround(a+.032,level,z,beam,.196,0,steel);
      // Square sealed lamps on the tug, paired lights on the pickup,
      // and a single large reflector on the taller service vehicle.
      if(tug) {
        surround(a+.034,level,z-.017*s,.173,.137,0,white);
        surround(a+.036,level,z-.017*s,.131,.091,0,glass);
      } else for(const i of truck?[0]:[-1,1]) {
        const size=beam*(truck? .224:i===1? .224:.164);
        const u=z+beam*(i*.23-(truck? .109:.057))*s;
        part(new THREE.CircleGeometry(size,12).rotateY(Math.PI/2)
          .translate(a+.036,level,u),white);
        part(new THREE.CircleGeometry(size*.457,8).rotateY(Math.PI/2)
          .translate(a+.039,level,u),glass);
      }
      box(a+.039,level,z+beam*(truck? .379:.448)*s,.017,.162,beam*(truck? .214:.142),amberLamp);
    }
    box(a,y-.281,0,.178,.179,w,tug?dark:steel,.057);
    if(!tug) {
      surround(a+.094,y-.282,0,w*.521,.103,0,dark,-.157);
      box(a+.103,y-.289,0,.021,.082,.317,white);
    }
    for(const s of sides) {
      box(a+.083,y-.275,s*w*.374,.022,.073,w*.133,tug?yellow:rubber);
      if(!tug) box(a+.096,y-.275,s*w*.374,.014,.051,w*.078,white);
    }
    if(truck) box(a+.033,y+.472,0,.039,.035,w*.826,dark);
  }
  const point=(a,y,b)=>new THREE.Vector3(a,y,b).applyMatrix4(transform).toArray();
  return {part,box,rod,wheels,cab,grille,point,arch,warning,plate};
}

function lead(k,points,r,paint,steps=4,segments=7) {
  const cable = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  k.part(new THREE.TubeGeometry(cable,points.length*steps,r,segments),paint);
}
function cart(k,x,z,yaw) {
  const {part,box,rod,wheels,point,plate,warning}=equipment(k,x,z,yaw);
  box(0,.44,0,2.71,.23,1.47,dark,.064);
  box(0,.976,0,2.6,.97,1.4,yellow,.092);
  box(.83,1.55,0,.61,.315,1.19,dark,.067);
  for (const s of sides) {
    box(-.49,.98,s*.701,1.19,.61,.052,dark,.022);
    for(let i=-4;i<5;i++) {
      const blade=new THREE.PlaneGeometry(1.13,.049);
      blade.rotateX(-.647).rotateY(s<0?Math.PI:0);
      part(blade.translate(-.49,.98+i*.063,s*.741),steel);
    }
    box(.67,.98,s*.701,.91,.66,.048,dark,.022);
    box(.67,.98,s*.731,.86,.62,.021,yellow);
    box(.94,1.18,s*.76,.21,.049,.048,dark);
    rod([-1.19,.49,s*.46],[-2.34,.3,0],.042,steel);
    box(.224,.98,s*.753,.047,.49,.031,steel);
    for(const h of [.748,1.205]) box(.231,h,.769*s,.093,.051,.027,steel);
    box(.932,1.173,.757*s,.27,.089,.029,rubber);
    warning(0,.426,s*.741,1.184,.117,s);
    plate(.664,.943,.744,s,'A 06',.137);
    for(const f of sides) {
      box(f*.91,.549,.721*s,.734,.086,.312,dark);
      box(f*1.219,.489,.724*s,.082,.181,.27,dark);
    }
    for(let j=0;j<6;j++) box(.646+j*.076,1.552,s*.594,.032,.153,.029,steel);
    rod([-.516,1.449,s*.481],[-.516,1.553,s*.481],.019,steel);
    rod([-.516,1.553,s*.481],[-.217,1.553,s*.481],.019,steel);
    rod([-.217,1.553,s*.481],[-.217,1.449,s*.481],.019,steel);
  }
  part(new THREE.TorusGeometry(.096,.024,6,13).rotateX(Math.PI/2).translate(-2.42,.298,0),steel);
  box(1.3,.97,0,.065,.611,1.037,dark);
  for(let i=-4;i<5;i++) {
    const blade=new THREE.PlaneGeometry(1.021,.044);
    blade.rotateX(-.649).rotateY(Math.PI/2);
    part(blade.translate(1.345,.97+i*.058,0),steel);
  }
  box(-1.299,.962,0,.059,.533,1.037,dark);
  for(let i=-3;i<4;i++) {
    const colour=i===3 ? red : i===-3 ? yellow : white;
    part(new THREE.CylinderGeometry(.041,.041,.047,8).rotateZ(Math.PI/2).translate(-1.334,1.027,i*.121),colour);
  }
  box(-1.336,.871,0,.042,.146,.579,blue);
  for(const s of sides) {
    box(-1.36,.874,.142*s,.015,.087,.21,rubber);
    box(-1.369,.889,.142*s,.009,.03,.168,indicator);
    box(-1.295,1.349,s*.413,.051,.083,.221,dark);
    box(-1.314,1.349,s*.413,.032,.051,.185,redLamp);
  }
  wheels([-.9,.9],.69,.25);
  box(.137,.667,-.752,.192,.187,.142,dark);
  return point(.137,.667,-.822);
}
function cones(k,places) {
  for (const [x,z] of places) {
    k.box(x,z,.36,.36,.046,dark);
    for (const [lo,hi,c] of [[.044,.28,orange],[.28,.39,white],[.39,.55,orange]]) {
      k.part(new THREE.CylinderGeometry(.156-hi*.244,.156-lo*.244,hi-lo,14,1,true)
        .translate(x,(lo+hi)*.5,z),c);
    }
  }
}
// A low moulded wedge follows the circular contact patch of each tyre.
// The two wedges are tied together on the exposed side of the wheel.
function chocks(k,contacts) {
  for (const {x,z,r,width} of contacts) {
    const side=Math.sign(z)||1, edge=z+side*width*.5;
    for (const direction of sides) {
      const profile=new THREE.Shape();
      for (const [n,[a,b]] of [[.235,.032],[.963,.032],[1.018,.09],[.897,.421],[.822,.458],
        [.753,.354],[.631,.224],[.479,.128],[.33,.057]].entries()) {
        profile[n?'lineTo':'moveTo'](a*r*direction,b*r);
      }
      profile.closePath();
      const wedge=new THREE.ExtrudeGeometry(profile,{depth:width,bevelEnabled:false});
      k.part(wedge.translate(x,0,z-width*.5),yellow);
      k.box(x+direction*.605*r,z,.773*r,width,.041*r,rubber);
      for(const t of [-.364,0,.364]) k.box(x+direction*.861*r,z+t*width,.096*r,.084*width,.022,orange,.369*r);
    }
    const at=(u,h,w)=>[x+r*u,r*h,edge+r*w*side];
    lead(k,[at(-.858,.22,-.046),at(-.849,.125,.19),at(-.491,.078,.276),
      at(.137,.079,.383),at(.801,.115,.221),at(.853,.22,-.046)],.039*r,dark,2,5);
  }
}
function bottle(k,x,z) {
  const {part,box,rod}=equipment(k,x,z);
  box(0,.06,0,.5,.12,.44,dark,.047);
  const wall = [[.145,.1],[.177,.16],[.177,.85],[.16,.95],[.1,1.015],[.056,1.022]];
  part(new THREE.LatheGeometry(wall.map(([r,y])=>new THREE.Vector2(r,y)),20),red);
  k.cyl(x,z,.18,.14,white,.49);
  k.cyl(x,z,.058,.11,dark,1.01);
  rod([-.1,1.13,0],[.18,1.15,0],.024,dark);
  lead(k,[[x,1.09,z],[x,1.02,z+.237],[x,.77,z+.22],[x,.38,z+.2]],.019,rubber);
}
function pickup(k,x,z,yaw,colour=white) {
  const {box,wheels,cab,grille,plate,arch,warning}=equipment(k,x,z,yaw);
  box(0,.48,0,5.12,.23,1.62,dark,.07);
  box(0,.81,0,5.2,.56,1.9,colour,.099);
  box(1.82,1.08,0,1.49,.19,1.82,colour,.082);
  box(-1.6,1.09,0,1.77,.04,1.6,dark);
  for(let j=-4;j<=4;j++) box(-1.6,1.118,j*.155,1.75,.023,.043,rubber);
  box(-.693,1.182,0,.142,.316,1.81,colour);
  box(-2.584,.657,0,.164,.167,1.884,steel);
  box(-2.61,.785,0,.108,.117,1.833,dark);
  for(const u of [-1,1]) {
    box(-2.602,1.043,u*.671,.024,.472,.018,dark);
    box(-2.603,.853,u*.541,.034,.041,.114,steel);
  }
  box(-2.593,1.271,0,.041,.066,.312,dark);
  box(-2.666,.734,0,.017,.113,.343,white);
  box(.445,1.122,0,1.904,.064,1.857,colour);
  box(-2.5,1.18,0,.15,.34,1.81,colour,.042);
  for (const s of sides) {
    box(-1.55,1.18,s*.873,2.03,.34,.13,colour,.047);
    box(-2.59,1.036,s*.807,.073,.316,.154,dark);
    box(-2.609,1,s*.807,.059,.216,.128,redLamp);
    box(-2.613,1.144,s*.807,.059,.067,.128,amberLamp);
    box(.13,.473,s*.93,2.21,.09,.17,dark,.034);
    box(.13,.968,s*.95,4.72,.093,.014,yellow);
    for(const u of [-.649,.31,1.429]) box(u,.813,s*.952,.012,.49,.014,steel);
    for (const u of [-.26,.61]) box(u,1.024,s*.964,.174,.046,.034,dark);
    plate(-.142,.803,.961,s,'07',.122,colour===white?dark:white);
    warning(-.005,.579,s*.956,1.08,.074,s);
    for (const u of [-1.59,1.59]) arch(u,.973,.396,steel,s);
    box(-2.595,1.19,s*.799,.067,.069,.111,white);
    box(2.232,.97,s*.959,.117,.039,.029,amberLamp);
    box(-1.578,1.358,s*.871,1.917,.036,.145,rubber);
  }
  cab(.454,1.465,2.048,.706,1.78,colour,'pickup');
  grille(2.6,.866,1.9,'pickup');
  wheels([-1.59,1.59],.898,.396);
}
function bowser(k,x,z,yaw) {
  const {part,box,wheels,cab,grille,rod,point,arch,warning,plate}=equipment(k,x,z,yaw);
  box(0,.821,0,9.19,.327,2.24,dark,.067);
  box(3.6,1.19,0,2.2,1.21,2.4,olive,.12);
  cab(3.58,2.19,2.074,.89,2.29,olive,'bowser');
  grille(4.7,1.13,2.4,'bowser');
  const wall=[[.016,-3.24],[.71,-3.22],[.93,-3.14],[1,-2.92],[1,2.92],[.93,3.14],[.71,3.22],[.016,3.24]];
  part(new THREE.LatheGeometry(wall.map(([r,a])=>new THREE.Vector2(r,a)),28)
    .rotateZ(Math.PI/2).scale(1,.96,1.16).translate(-.8,1.91,0),tank);
  for (const u of [-3.39,-1.72,.18,1.79]) {
    part(new THREE.CylinderGeometry(1,1,.109,28,1,true).rotateZ(Math.PI/2).scale(1,.973,1.174).translate(u,1.91,0),olive);
    part(new THREE.CylinderGeometry(.32,.32,.105,14).translate(u,2.881,0),steel);
  }
  // The stripe and fleet number sit on the actual facets of the
  // elliptical body, including the slight taper near the two ends.
  const sector=Math.PI*2/28;
  function tankSide(u,y) {
    const mid=(.22+2.92-Math.abs(u+.8))/.22;
    const r=.93+.07*THREE.MathUtils.clamp(mid,0,1);
    const v=(y-1.91)/(.96*r), a=sector*Math.floor(Math.asin(v)/sector);
    const t=(v-Math.sin(a))/(Math.sin(a+sector)-Math.sin(a));
    return 1.16*r*THREE.MathUtils.lerp(Math.cos(a),Math.cos(a+sector),t);
  }
  function stripe(s) {
    const xs=[-2.99,-2.92,2.92,2.99],ys=[1.588,1.91-.96*Math.sin(sector),1.732];
    const g=new THREE.PlaneGeometry(1,1,xs.length-1,ys.length-1);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=-.8+s*xs[i%xs.length], y=ys[ys.length-1-Math.floor(i/xs.length)];
      p.setXYZ(i,u,y,s*(tankSide(u,y)+.005));
    }
    g.computeVertexNormals();
    part(g,orange);
    part(stencil('26',.23,(x,v)=>{
      const u=.954+s*x, y=2.018+v;
      // The tallest stroke just overlaps the adjacent facets. Keep
      // the whole mark on the tangent of the centre facet.
      const width=1.16*(1-(y-1.91)/.96*Math.tan(sector*.5));
      return [u,y,s*(width+.004)];
    }),dark);
  }
  for(const s of sides) {
    stripe(s);
    box(-.8,.978,s*1.15,6.56,.073,.185,steel);
    box(-.811,2.858,s*.383,5.869,.073,.273,steel);
    rod([-3.77,3.19,s*.482],[2.13,3.19,s*.482],.029,olive);
    for(const a of [-3.643,-1.621,.157,2.021]) {
      rod([a,2.752,s*.482],[a,3.19,s*.482],.028,olive);
      box(a,2.11,s*1.15,.077,.116,.036,amberLamp);
    }
    rod([-4.21,.67,s*.259],[-4.21,2.95,s*.259],.028,steel);
    rod([-4.21,2.95,s*.259],[-3.583,2.85,s*.259],.028,steel);
    rod([-4.21,1.851,s*.259],[-3.922,1.851,s*.259],.028,steel);
    box(-4.577,.961,s*.847,.127,.156,.346,redLamp);
    box(-4.593,.954,s*.643,.133,.143,.173,amberLamp);
    box(-4.19,.579,s*.891,.183,.448,.425,dark);
    warning(-1.031,.975,s*1.252,5.866,.098,s);
    for (const a of [3.4,-1.6,-3]) arch(a,1.208,.5,olive,s);
    for (const a of [2.761,4.568]) box(a,1.487,s*1.201,.024,.53,.022,dark);
    box(2.988,1.658,s*1.217,.252,.059,.053,dark);
    for(let j=0;j<2;j++) box(4.316,.662+j*.194,s*1.19,.572,.069,.244,steel);
    plate(3.654,1.453,1.217,s,'26',.188,white);
    box(.209,.653,s*1.135,1.833,.481,.31,olive);
    for(let a=0;a<9;a++) box(.724,.48+a*.043,s*1.302,.521,.019,.027,dark);
  }
  for (let j=0;j<9;j++) rod([-4.21,.811+j*.26,-.259],[-4.21,.811+j*.26,.259],.025,steel);
  wheels([3.4,-1.6,-3],1.1,.5);
  box(0,.873,1.284,.659,.474,.21,dark);
  for (const s of sides) {
    for(let j=-1;j<=1;j++) {
      part(new THREE.CylinderGeometry(.059,.059,.041,10)
        .rotateX(Math.PI/2).translate(j*.165,1.003,1.394*s),j?white:yellow);
    }
    box(-.21,.749,1.394*s,.135,.091,.034,red);
    box(.21,.749,1.394*s,.135,.091,.034,steel);
  }
  box(0,.873,-1.284,.659,.474,.21,dark);
  return point(0,.812,1.398);
}
function stand(k,x,z,yaw,h=2.2) {
  const {box,rod,wheels}=equipment(k,x,z,yaw);
  box(0,h,0,2.4,.11,1.4,yellow,.037);
  for (const s of sides) {
    const b=s*.63;
    for(const a of [-1.1,1.1]) rod([a,.174,b],[a,h+1,b],.041,yellow);
    rod([-1.1,h+1,b],[1.1,h+1,b],.036,yellow);
    rod([-1.1,h+.52,b],[1.1,h+.52,b],.024,yellow);
    rod([-1.1,.24,b],[1.1,h,b],.032,steel);
    rod([1.1,.24,b],[-1.1,h,b],.032,steel);
    rod([-1.1,h,b],[-3.24,.072,b],.066,yellow);
    box(-3.24,.037,b,.201,.074,.146,rubber);
    rod([-1.1,h+1,b],[-3.24,1.055,b],.034,yellow);
    rod([-3.24,.071,b],[-3.24,1.055,b],.034,yellow);
  }
  for (let i=1;i<8;i++) {
    box(-1.1-i*.268,h-i*h/8,0,.297,.067,1.25,steel);
    box(-1.215-i*.268,h-i*h/8+.031,0,.053,.012,1.219,rubber);
  }
  box(0,h+.057,0,2.115,.013,1.161,dark);
  for(const s of sides) {
    box(0,h+.112,s*.624,2.147,.104,.044,steel);
    for(const t of sides) {
      box(t*1.1,.24,s*.633,.144,.184,.084,dark);
      box(t*1.097,h+.148,s*.631,.122,.186,.079,yellow);
    }
    rod([.07,h+1,s*.63],[.616,h+1,s*.63],.042,rubber);
  }
  for (let j=-4;j<=4;j++) box(j*.211,h+.064,0,.018,.009,1.13,steel);
  wheels([-1.1,1.1],.63,.14);
}
function trolley(k,x,z,yaw) {
  const {box,rod,wheels,plate}=equipment(k,x,z,yaw);
  box(0,.624,0,1.6,.75,.9,red,.059);
  box(0,1,0,1.7,.067,1,steel,.032);
  for (let j=0;j<5;j++) {
    box(0,.39+j*.123,.454,1.43,.116,.024,dark);
    box(0,.39+j*.123,.47,1.37,.104,.021,red);
    box(0,.417+j*.123,.488,1.09,.027,.024,steel);
    box(.599,.415+j*.123,.485,.078,.039,.019,white);
  }
  for(const s of sides) {
    rod([.791,.88,s*.323],[.946,.88,s*.323],.028,steel);
    for (const t of sides) {
      box(.798*s,.619,t*.428,.031,.618,.044,dark);
      box(s*.609,.238,t*.419,.097,.123,.122,steel);
    }
  }
  box(-.441,.799,-.455,.386,.138,.016,dark);
  plate(-.441,.799,.465,-1,'E 5',.075,white);
  for(const z of sides) box(0,.292,.432*z,1.531,.052,.057,dark);
  rod([.946,.88,-.37],[.946,.88,.37],.029,steel);
  rod([.946,.88,-.228],[.946,.88,.228],.036,rubber);
  wheels([-.6,.6],.414,.146);
}
function tug(k,x,z,yaw) {
  const {part,box,rod,wheels,cab,grille,plate,arch,warning}=equipment(k,x,z,yaw);
  box(0,.81,0,3.2,.89,1.8,white,.087);
  cab(-.47,1.615,1.337,.778,1.67,white,'tug');
  grille(1.607,.963,1.78,'tug');
  for (const s of sides) {
    rod([1.46,.423,s*.38],[3,.35,0],.063,yellow);
    warning(.1,.956,s*.904,2.87,.107,s);
    for(const a of [-1,1]) arch(a,.926,.41,dark,s);
    box(-1.604,.863,s*.591,.072,.201,.414,dark);
    box(-1.627,.863,s*.622,.047,.141,.273,redLamp);
    box(-1.629,.866,s*.471,.047,.138,.108,amberLamp);
    box(-.577,.519,s*.913,.796,.071,.18,dark);
    for(const u of [-.991,-.019]) box(u,1.122,s*.903,.013,.241,.016,steel);
    box(-.997,1.156,s*.905,.223,.041,.036,dark);
    plate(.059,1.1,.928,s,'E 21',.134);
    box(.926,1.262,s*.415,.721,.042,.514,steel);
    for(let i=0;i<8;i++) box(.657+i*.082,1.285,s*.415,.028,.021,.481,dark);
  }
  box(-1.583,.536,0,.151,.161,1.713,dark,.038);
  box(-1.652,.622,0,.123,.318,.197,steel);
  box(-1.691,.679,0,.128,.084,.25,dark);
  box(-1.605,1.102,0,.024,.108,.731,rubber);
  for(let j=-1;j<=1;j++) box(-1.622,1.102+j*.031,0,.015,.014,.706,steel);
  rod([3,.35,0],[5.21,.35,0],.067,yellow);
  for(const a of [3,4.61,5.13]) rod([a-.074,.35,0],[a+.074,.35,0],.087,steel);
  part(new THREE.TorusGeometry(.115,.033,6,14).rotateX(-Math.PI/2).translate(5.306,.35,0),steel);
  wheels([-1,1],.844,.41);
}
// Actual skin coordinates of the two service sockets. The port and starboard
// leads are drawn only while the associated piece of equipment is present.
const SOCKETS = {
  MQ9:[[3.68,2.013,.519],[2.32,1.87,.444]],
  MQ4:[[5.44,1.71,.774],[3.54,1.42,.55]],
  RQ4:[[5.44,1.71,.817],[3.54,1.42,.631]],
  RQ170:[[1.92,.972,.707],[1.73,.964,1.073]],
  RQ180:[[5.75,1.369,.692],[5.62,1.592,1.853]],
};

function connect(k,outlet,[x,y,z],side,r) {
  const [a,h,b]=outlet, length=Math.abs(b)-z;
  const pipe=(u,v,w)=>[u,v,side*w];
  const point=(f,lift,sway=0)=>pipe(x+(a-x)*f+sway,Math.max(r+.012,lift),z+length*f);
  const end=pipe(x,y,z+.188);
  const path=[end,pipe(x+.041,y-.142,z+.33),point(.21,.188,.137),point(.298,r+.012,.079),
    point(.446,r+.012,.427),point(.675,r+.012,-.09),point(.812,r+.012,-.086),
    point(.904,.218),[a,h-.126,b-.22*side],outlet];
  const cable=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)));
  // On a slack loop the spline can overshoot at floor level.
  const shell=new THREE.TubeGeometry(cable,39,r,7), p=shell.attributes.position;
  for(let i=0;i<p.count;i++) p.setY(i,Math.max(.004,p.getY(i)));
  k.part(shell,rubber);
  aircraftStrut(k,pipe(x,y,z-.047),pipe(x,y,z+.076),r*2.17,dark);
  aircraftStrut(k,pipe(x,y,z+.073),end,r*1.43,steel);
  aircraftStrut(k,pipe(x,y,z+.111),pipe(x,y,z+.137),r*1.57,yellow);
}

// Length and width of the part shading the ground, without tow bars.
const footprint=new Map([[cart,[2.72,1.52]],[pickup,[5.27,1.94]],[tug,[3.26,1.89]],
  [bowser,[9.46,2.41]],[trolley,[1.61,.94]],[stand,[2.41,1.4]]]);
const crews = new Map();
// Keep the working area forward of the wings, with the cart on the
// opposite side from the mobile steps. The eye of the parked camera is
// behind the nose, so leave a clear view down the taxi lane.
export function supportGeometry(type,state,model) {
  const key = type + '/' + state;
  if (crews.has(key)) return crews.get(key);
  const {nose,length,span,contacts}=model, half=span*.5, tail=nose-length, k=kit(COAT.equipment);
  const vehicles=[];
  function park(build,x,z,yaw,...args) {
    const [length,width]=footprint.get(build);
    vehicles.push({x,z,yaw,length,width});
    return build(k,x,z,yaw,...args);
  }
  const swept=type==='RQ170'||type==='RQ180';
  const [power,fuel]=SOCKETS[type]||SOCKETS.MQ9;
  if (state==='ready') {
    park(pickup,tail-9,half*.5+6,.6);
    bottle(k,tail-6,half*.5+4);
  } else {
    const repair=state==='repair', side=repair?-1:1;
    if (state!=='start') chocks(k,contacts);
    const outlet=park(cart,nose+(swept ? .967 : -.48),side*5.95,repair?Math.PI-.263:.263);
    connect(k,outlet,power,side,.036);
    bottle(k,nose+.415,-3.416);
    if (state!=='start') cones(k,[[swept?tail:0,half+1],[swept?tail:0,-half-1],[nose+2.38,1.84]]);
    if (state==='turnaround') {
      const outlet=park(bowser,nose+(swept?1.65:.67),-8.54,.156);
      connect(k,outlet,fuel,-1,.055);
      park(pickup,tail-5.2,5,2.2);
      technician(equipment(k,nose+1.68,-6.315,1.94),'stand');
      if (!swept) technician(equipment(k,power[0]-.162,power[2]+.514,Math.PI/2),'reach',power[1]);
      cones(k,[[tail-2,0],[nose+3.87,-6.35]]);
    }
    if (repair) {
      park(stand,nose+(swept ? .55 : -1.2),swept ? 2.61 : 2.941,Math.PI/2,type==='RQ170'?1.16:1.77);
      park(trolley,nose+1.89,-2.39,.3);
      park(trolley,nose-1.8,7.2,1.2);
      technician(equipment(k,nose+2.193,-1.413,Math.PI/2+.3),'check');
      technician(equipment(k,nose+5.61,4.98,.76),'stand');
      park(tug,nose+9,3.75,Math.PI-.15);
      park(pickup,tail-7,-4,.9,blue);
      cones(k,[[nose+3,-3],[nose+3,6],[tail-3,-3],[tail-3,3],[nose+.4,9]]);
    }
  }
  const geometry=indexAirframe(k.geometry());
  geometry.userData.vehicles=vehicles;
  crews.set(key,geometry);
  return geometry;
}
