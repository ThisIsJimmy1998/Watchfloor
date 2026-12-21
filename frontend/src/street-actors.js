import * as THREE from 'three';
import {COAT, aircraftKit as kit, aircraftMesh, aircraftStrut, aircraftTone as tone} from './aircraft-finish.js';
import {indexAirframe} from './aircraft-lod.js';
import {rainNow,lightTime} from './night-light.js';
import {headlightGeometry,headlights} from './model-lights.js';
import {pedestrianModel, strideLength} from './pedestrians.js';
import {footContact} from './foot-contact.js';
import {pedestrianDepth, pedestrianMaterial} from './airfield-civilian.js';

// Single roadside figures share the crowd shader. Each keeps a two-float
// animation channel and its own instancing buffer, including in shadows.
function walker(variant) {
  const geometry=pedestrianModel(variant).clone();
  geometry.userData.shared=false;
  const step=new THREE.InstancedBufferAttribute(new Float32Array(2),2);
  geometry.setAttribute('wfStride',step.setUsage(THREE.DynamicDrawUsage));
  const object=new THREE.InstancedMesh(geometry,pedestrianMaterial(),1);
  object.name='pedestrian';
  object.castShadow=object.receiveShadow=true;
  object.customDepthMaterial=pedestrianDepth();
  const contact=footContact(1,step);
  object.add(contact);
  function pose({distance=0,speed=1}) {
    const phase=(distance%strideLength)/strideLength*2*Math.PI;
    const stride=THREE.MathUtils.smoothstep(Math.abs(speed),0,.39);
    step.setXY(0,phase,stride);
    step.needsUpdate=true;
  }
  function dispose() {
    contact.dispose();
    contact.geometry.dispose();
    object.dispose();
    geometry.dispose();
  }
  return {object,pose,dispose};
}

const sides=[-1,1], vehicles=new Map();
const corner=[[0,0],[.019,.57],[.046,.82],[.094,.956],[.177,1]];
const paint=c=>tone(c,.79,.54,COAT.equipment);
const black=tone(0x242529,.29,.53,COAT.rubber);
const metal=tone(0x899196,.84,.56,COAT.alloy), inset=tone(0x333a3f,.64,.52,COAT.equipment);
const glass=tone(0x172630,.46,.48,COAT.glass);
const plate=paint(0xdedfd8), lamp=tone(0xdedfd8,.79,.54,COAT.headlamp);
const stop=tone(0xad302a,.79,.54,COAT.marker), amber=tone(0xd28b34,.79,.54,COAT.marker);
const colours={
  car:[0xdcdad1,0x3b535e,0x803f37,0x525953,0x939a9c,0x293139,0x756957,0x455e79],
  van:[0xd7d7d3,0xa1a8a9,0x7c9299,0xd2c8ac,0xa44f38,0xc9b469,0xd6d8cd,0x4c7268],
  truck:[0x417772,0xd9d0b7,0x506f8b,0x803831,0xc07c35,0x939393,0x405c5b,0xd6d5c6],
};

export const vehiclePaint=(kind,variant)=>colours[kind][variant&7];

// Horizontal profiles: height, fore and aft limits, half width, tint.
// Arc samples are concentrated near each corner of the coachwork.
function coach(k,finish,rows) {
  const points=[],indices=[],shade=[];
  for(let i=0;i<rows.length;i++) {
    const [y,front,rear,w,tint=1]=rows[i];
    const edge=(s,p)=>[s>0?front-p[0]:rear+p[0],y,s*p[1]*w];
    const ring=[];
    for(const s of sides) {
      for(const p of corner) ring.push(edge(s,p));
      for(let j=corner.length-1;j>0;j--) {
        const p=corner[j];
        ring.push(edge(-s,[p[0],-p[1]]));
      }
    }
    const n=ring.length;
    for(let j=0;j<n;j++) {
      points.push(...ring[j]);
      shade.push(tint);
      if(i) {
        const a=(i-1)*n+j, b=(i-1)*n+(j+1)%n;
        indices.push(a,a+n,b,b,a+n,b+n);
      }
    }
  }
  const n=shade.length/rows.length;
  for(const start of [0,n*(rows.length-1)]) {
    const cap=shade.length;
    points.push(...points.slice(start*3,(start+n)*3));
    shade.push(...shade.slice(start,start+n));
    for(let j=1;j<n-1;j++) {
      if(start) indices.push(cap,cap+j+1,cap+j);
      else indices.push(cap,cap+j,cap+j+1);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('shade',new THREE.Float32BufferAttribute(shade,1));
  g.setIndex(indices);
  g.computeVertexNormals();
  k.part(g,finish);
}

function glazing(k,kind,base,top,body) {
  const car=kind==='car', van=kind==='van';
  const wipers=[];
  const value=(i,t)=>THREE.MathUtils.lerp(base[i],top[i],t);
  const height=t=>value(0,t);
  function pane(at,wide=false) {
    for(const seal of [true,false]) {
      const g=new THREE.PlaneGeometry(1,1,wide?6:4,3), p=g.attributes.position, tint=[];
      for(let i=0;i<p.count;i++) {
        const q=p.getX(i)*2, v=p.getY(i)*2;
        const corner=Math.abs(q*v)===1;
        const f=q*(1.35-.35*q*q)*(corner? .958:1)*(seal?1:.968);
        const t=.5+v*(corner? .914:1)*(seal? .461:.427);
        p.setXYZ(i,...at(f,t,seal? .004:.009));
        tint.push(.61+.36*(1-v*v)-.07*q);
      }
      g.computeVertexNormals();
      g.setAttribute('shade',new THREE.Float32BufferAttribute(tint,1));
      k.part(g,seal?black:glass);
    }
  }
  const wind=(s,q,t,d)=>{
    const z=-s*q*.848, end=value(s>0?1:2,t);
    return [end+s*(d-.059*z*z),height(t),z*value(3,t)];
  };
  const paneStart=k.triangles*3;
  pane((q,t,d)=>wind(1,q,t,d),true);
  const paneEnd=k.triangles*3;
  if(car) pane((q,t,d)=>wind(-1,.933*q,t,d),true);
  for(const s of sides) {
    const panes=car?2:1;
    for(let i=0;i<panes;i++) pane((q,t,d)=>{
      const a=i===1?-.4:van? .243:value(2,t)+.187;
      const b=i===panes-1?value(1,t)-.188:-.482;
      return [THREE.MathUtils.lerp(a,b,(s*q+1)*.5),height(t),
        s*(value(3,t)+d+.019*(1-q*q))];
    });
    const x=value(1,.343)-.259, z=value(3,.343), y=height(.285);
    aircraftStrut(k,[x-.127,height(.165),s*z],[x,y,s*(z+.121)],.02,inset,5);
    const mirror=new THREE.BoxGeometry(1,1,1,1,2,2);
    const p=mirror.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=p.getX(i), v=p.getY(i), q=p.getZ(i);
      const taper=(q*v ? .817:1)*(1-.116*(u+.5));
      p.setXYZ(i,x+.126*u-s*q*.026,y+v*taper*(car? .096:.168),
        s*(z+.168)+q*taper*.217);
    }
    mirror.computeVertexNormals();
    k.part(mirror,car?body:inset);
    const back=new THREE.PlaneGeometry(.153,car? .066:.123);
    k.part(back.rotateY(-Math.PI/2+s*.125).translate(x-.066,y,s*(z+.168)),metal);
    const edge=s*.447-.368, lift=car ? .031 : .024;
    const pivot=wind(1,edge,.057,.008);
    const blade=wind(1,edge+.096,.127,lift), end=wind(1,edge+.788,.186,lift);
    const tilt=Math.atan2(base[1]-top[1],top[0]-base[0]);
    const first=k.triangles*3;
    const hub=blade.map((c,i)=>THREE.MathUtils.lerp(c,end[i],.454));
    const knuckle=[hub[0]+.024*Math.cos(tilt),hub[1]+.024*Math.sin(tilt),hub[2]];
    aircraftStrut(k,blade,end,.009,black,5);
    aircraftStrut(k,pivot,knuckle,.01,inset,4);
    aircraftStrut(k,knuckle,hub,.019,black,3);
    wipers.push({first,end:k.triangles*3,pivot,tilt});
  }
  return {arms:wipers,first:paneStart,end:paneEnd,span:value(3,.057)*.848};
}

function tyre(k,x,r,w,side,truck) {
  // Inboard faces stop at a dark brake disc. A rolled shoulder and
  // recessed rim meet the body just beneath the lip of the wheel arch.
  const track=w-r*.231, axle=side*track;
  const profile=[[.51,-.34],[.824,-.36],[1,-.21],[1,.194],[.912,.313],[.553,.328]];
  const tire=new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a*r,b*r)),18);
  k.part(tire.rotateX(side*Math.PI/2).translate(x,r,axle),black);
  const ring=(shape,z,c)=>{
    k.part(shape.rotateY(side<0?Math.PI:0).translate(x,r,side*z),c);
  };
  const outer=track+.334*r;
  ring(new THREE.CircleGeometry(r*.566,14).rotateY(Math.PI),track-.329*r,inset);
  ring(new THREE.CircleGeometry(r*.579,18),outer,metal);
  ring(new THREE.CircleGeometry(r*.474,16),outer+.002,black);
  ring(new THREE.RingGeometry(r*.888,r*1.123,12,1,0,Math.PI),w+.025,truck?inset:black);
  if(truck) k.box(x-1.056*r,axle,.047,r*.66,r*.875,black,r*.362);
}

// Only the hub faces need to rotate. Keep them together at the end
// of the vertex buffer for one short upload per moving actor.
function hub(k,x,r,w,side,truck) {
  const z=side*(w+.103*r+.005);
  const n=truck?6:5;
  for(let j=0;j<n;j++) {
    const shape=new THREE.RingGeometry(.138*r,.502*r,2,1,2*Math.PI*j/n,truck? .784:.511);
    k.part(shape.rotateY(side<0?Math.PI:0).translate(x,r,z),metal);
  }
  k.part(new THREE.CircleGeometry(r*(truck? .185:.203),10).rotateY(side<0?Math.PI:0)
    .translate(x,r,z+side*.003),truck?inset:metal);
}

function fittedTrim(k,levels,bonnet) {
  const top=levels.at(-1);
  // Follow the profile all the way up to the roof. The door pulls,
  // seals and lamps sit on curves, clear of the wheel arches.
  function section(y,field) {
    const i=levels.findIndex(row=>row[0]>y);
    if(i<0) return top[field];
    if(!i) return levels[0][field];
    const a=levels[i-1], b=levels[i];
    return THREE.MathUtils.lerp(a[field],b[field],(y-a[0])/(b[0]-a[0]));
  }
  function seam(x,side,low,high) {
    const stations=[high,...levels.map(row=>row[0]).filter(y=>y>low&&y<high).reverse(),low];
    const g=new THREE.PlaneGeometry(.011,1,1,stations.length-1);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const y=stations[i>>1];
      p.setXYZ(i,x+side*p.getX(i),y,side*(section(y,3)+.004));
    }
    g.computeVertexNormals();
    k.part(g,inset);
  }

  // Light clusters and door graphics follow each rounded end. The
  // same corner samples define both the glass and the steel beneath.
  function endPlate(end,y,z,height,width,offset,colour,rake=0) {
    const bezel=colour===inset&&height>.128&&width>.071;
    const rows=height>.317?3:height>.129?2:1, steps=width>.247?4:2;
    const g=bezel ? new THREE.BoxGeometry(1,1,1,1,rows,steps)
      :new THREE.PlaneGeometry(1,1,steps,rows);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=bezel ? -end*p.getZ(i):p.getX(i), v=p.getY(i);
      const lip=bezel ? .067*(end*p.getX(i)-.5):0;
      const round=Math.abs(u*v)===.25 ? .88:1;
      const side=z-end*u*width*round;
      const h=y+v*height*round+rake*(Math.abs(side)-Math.abs(z));
      const fraction=Math.min(1,Math.abs(side)/section(h,3));
      const j=corner.findIndex(pair=>pair[1]>=fraction);
      let depth=0;
      if(j>0) {
        const [a,s]=corner[j-1], [b,t]=corner[j];
        depth=THREE.MathUtils.lerp(a,b,(fraction-s)/(t-s));
      }
      // Keep the lens upright where the bonnet rolls away sharply.
      const x=end>0 ? section(Math.min(h,bonnet),1) : section(h,2);
      p.setXYZ(i,x+end*(offset+lip-depth),h,side);
    }
    g.computeVertexNormals();
    k.part(g,colour);
  }

  return {section,seam,endPlate};
}

function dryBox(k,box,body,painted) {
  // A dry box on a dark subframe with double doors, steps and
  // underfloor stowage between the front and rear mudguards.
  const cargo=painted?body:paint(0xdedcd5);
  box(-1.18,.802,0,4.472,.329,1.687,inset);
  box(-1.18,1.988,0,4.468,1.994,2.263,cargo);
  box(-1.18,.96,0,4.558,.109,2.289,metal);
  box(-1.18,2.989,0,4.561,.108,2.298,metal);
  box(-3.381,.753,0,.158,.441,2.053,black);
  // Wind deflector over the cab. The small gap between the two bodies
  // is open at the sides, clear of the box corner pillars.
  coach(k,body,[
    [2.439,2.981,1.497,.791],[2.561,2.835,1.513,.82],
    [2.841,1.956,1.526,.875],[2.89,1.927,1.555,.803],
  ]);
  box(3.506,.762,0,.058,.101,1.983,metal);
  for(const s of sides) {
    for(const y of [1.432,2.689]) box(-3.445,y,s*.991,.049,.071,.234,metal);
    for(const x of [-3.277,.935]) box(x,.96,s*1.147,.144,.047,.018,amber);
    for(const x of [-2.577,-1.745,-.912,-.08])
      box(x,1.964,s*1.127,.016,1.968,.018,metal);
    box(-.613,.618,s*.874,1.438,.512,.239,inset);
    for(const x of [-1.172,-.053]) box(x,.636,s*.991,.058,.492,.024,metal);
    for(const x of [-3.4,1.045]) box(x,1.976,s*1.126,.079,1.993,.074,metal);
    box(-1.18,1.315,s*1.134,4.413,.076,.017,body);
    box(-3.43,1.963,s*.538,.041,1.76,1.013,cargo);
    box(-3.47,1.964,s*.447,.043,1.693,.048,metal);
    box(-3.491,1.492,s*.315,.049,.046,.317,inset);
  }
}

// Mounts and loads are part of the opaque body, including its shadow.
// The vans carry a stepladder on one side of a pair of crossbars.
function roofLoad(box,car) {
  const top=car?1.533:2.161, mid=car?-.63:-.45;
  for(const end of sides) {
    const x=mid+end*(car?.5:1.12);
    for(const side of sides) box(x,top+.03,side*(car?.51:.66),.16,.14,.081,black);
    box(x,top+.118,0,.085,.049,car?1.24:1.58,metal);
  }
  if(car) {
    box(mid,top+.19,0,1.48,.106,.76,black);
    box(mid,top+.29,0,1.37,.14,.734,inset);
    box(mid,top+.362,0,1.19,.044,.64,black);
  } else {
    for(const z of [-.57,-.11]) box(mid,top+.19,z,3.49,.096,.044,metal);
    for(let i=-5;i<=5;i++) box(mid+i*.302,top+.19,-.34,.051,.035,.44,metal);
    for(const end of sides) box(mid+end*1.12,top+.24,-.34,.085,.019,.61,paint(0xae5c31));
  }
}

function chassis(k,kind,body,equipped) {
  const truck=kind==='truck', car=kind==='car';
  const [r,w,axles]=truck?[.484,1.093,[2.163,-2.016]]:
    car?[.324,.878,[1.338,-1.293]]:[.368,.979,[1.662,-1.525]];
  const lower=car?[
    [.228,1.936,-1.979,.782,.53],[.317,2.068,-2.055,.853,.91],
    [.419,2.115,-2.098,w],[.643,2.105,-2.063,w],
    [.731,2.032,-2.044,.872],[.826,1.718,-2.036,.856],
    [.899,.992,-1.976,.829],
  ]:truck?[
    [.529,3.478,1.327,1.024,.73],[.678,3.549,1.294,w],
    [1.391,3.527,1.264,w],[1.439,3.497,1.28,1.083],
  ]:[
    [.271,2.398,-2.461,.899,.62],[.375,2.529,-2.51,w],
    [.821,2.507,-2.529,w],[1.034,2.373,-2.512,.96],
    [1.122,2.077,-2.501,.952],
  ];
  const top=car?[1.427,.254,-1.566,.695]:
    truck?[2.354,3.274,1.324,.998]:[2.019,1.548,-2.483,.872];
  const [h,f,a,b]=top;
  const base=lower.at(-1);
  coach(k,body,[...lower,top,[h+.057,f-.04,a+.045,b-.014],
    [h+(car? .106:.124),f-.153,a+.173,b-.099]]);
  const wipers=glazing(k,kind,base,top,body);
  const [front,tail]=truck?[3.54,-3.474]:car?[2.104,-2.076]:[2.515,-2.511];
  const lamps=truck?1.077:car? .572:.754;
  const box=(x,y,z,l,h,w,c)=>k.box(x,z,l,w,h,c,y-h*.5);

  const {section,seam,endPlate}=fittedTrim(k,[...lower,top],car ? .643 : truck ? 1.391 : .821);

  // A solid beam between the axles, rolled bumpers and blank plates.
  box((front+tail)*.5,r*.966,0,front-tail-.11,r*.754,1.51,black);
  for(const end of [front,tail]) {
    const sign=end>0?1:-1;
    const g=new THREE.BoxGeometry(1,1,1,1,1,8), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=2*p.getZ(i);
      p.setXYZ(i,end+.234*x-sign*(.063+.121*z**4),r*(1.123+.436*y),w*.952*z);
    }
    g.computeVertexNormals();
    k.part(g,inset);
    box(end+.061*sign,r*1.151,0,.027,.112,.396,plate);
  }

  // Recessed grille and lamp bezels.
  const mid=section(lamps,1), bars=truck?4:2;
  box(mid-.038,lamps,0,.146,truck? .458:.203,w*.887,black);
  for(let j=0;j<bars;j++) box(mid+.039,lamps+(j-(bars-1)*.5)*(truck? .097:.067),
    0,.025,.019,w*.84,metal);
  for(const s of sides) {
    const z=.721*w*s, beam=truck? .22:car? .136:.186;
    const slope=car? .18:.064;
    const frontLamp=(width,height,d,c,shift=0)=>
      endPlate(1,lamps+shift*slope,z+s*shift,height,w*width,d,c,slope);
    frontLamp(.475,beam+.046,.013,inset);
    frontLamp(.414,beam,.018,lamp);
    frontLamp(.064,beam-.032,.022,amber,.151*w);
    if(truck) {
      box(-3.45,1.14,s*.878,.066,.188,.278,stop);
      box(-3.482,1.173,s*.878,.013,.046,.249,amber);
    } else {
      const y=car? .634:1.077;
      const height=car? .203:.561, width=car? .348:.176;
      endPlate(-1,y,z,height+.038,width+.032,.012,inset,-.024);
      endPlate(-1,y,z,height,width,.017,stop,-.024);
      endPlate(-1,y+height*.11,z,height*.205,width-.033,.021,amber,-.024);
    }
    const jamb=truck?1.523:car?-.438:.18;
    seam(jamb,s,(truck?1.43:1.218)*r,base[0]);
    const handle=(x,y)=>box(x,y,s*(section(y,3)+.009),.164,.034,.052,black);
    handle(jamb+.184,base[0]-.084);
    if(truck) {
      box(1.552,.544,s*1.008,.496,.104,.248,inset);
      box(1.533,.61,s*1.04,.424,.046,.185,metal);
    } else {
      const n=car? .894:1.217;
      box(.033,r*.931,s*(w-.053),2*n,.102,.076,black);
      box(-.019,.458,s*(w+.004),2*n,.032,.025,inset);
      handle(car?-1.363:-.077,base[0]-.091);
      if(car) {
        seam(.819,s,.418,.879);
        seam(-1.553,s,.606,.884);
      } else {
        seam(-1.471,s,.773,1.91);
        seam(.128,s,.421,1.91);
        box(-1.192,1.246,s*(section(1.246,3)-.003),2.158,.049,.039,inset);
        box(-1.191,1.249,s*(section(1.249,3)+.014),2.15,.018,.012,metal);
        for(const y of [.569,1.662]) {
          box(section(y,2)+.026,y,s*.765,.082,.092,.113,metal);
        }
      }
    }
  }
  if(truck) {
    dryBox(k,box,body,equipped);
  } else if(!car) {
    // Split rear door and pull.
    endPlate(-1,1.241,0,1.468,.017,.009,inset);
    endPlate(-1,1.966,0,.013,1.523,.01,inset);
    box(-2.527,1.001,-.134,.062,.042,.174,black);
    for(let i=-2;i<=2;i++) box(-.539,2.142,i*.267,3.164,.037,.07,body);
    for(const s of sides) {
      box(-2.451,1.899,s*.647,.076,.055,.142,stop);
      box(-.696,1.914,s*(section(1.914,3)+.002),1.648,.014,.012,inset);
    }
  }
  if(car) {
    box(-1.543,1.49,0,.21,.033,1.216,body);
    box(-1.644,1.477,0,.024,.017,.411,stop);
    endPlate(-1,.654,0,.063,.514,.005,inset);
    endPlate(-1,.659,0,.026,.497,.009,metal);
    aircraftStrut(k,[-1.934,.975,.121],[-1.862,1.038,-.468],.014,black,5);
  }
  if(equipped && !truck) roofLoad(box,car);
  for(const x of axles) for(const s of sides) tyre(k,x,r,w,s,truck);
  const rearY=truck ? 1.14 : car ? .634:1.077;
  const glow=headlightGeometry(
    [mid+.052,lamps,w*.721],
    [truck ? -3.514 : section(rearY,2)-.07,rearY,truck ? .878 : w*.721],axles,w,r);
  return {axles,r,w,glow,wipers};
}

function vehicleModel(kind,equipped) {
  const key=equipped?kind+'-loaded':kind;
  if(vehicles.has(key)) return vehicles.get(key);
  const k=kit(COAT.equipment);
  // One neutral body per shape. Only the trim finish takes the new
  // colour so glazing, plates and lights survive the repaint.
  const {axles,r,glow,w,wipers}=chassis(k,kind,tone(0xffffff,.79,.54,COAT.trim),equipped);
  const caps=[];
  for(const x of axles) {
    const first=k.triangles*3;
    for(const s of sides) hub(k,x,r,w,s,kind==='truck');
    caps.push({x,first,end:k.triangles*3});
  }
  const geometry=indexAirframe(k.geometry());
  for(const cap of caps) {
    const indices=geometry.index.array.subarray(cap.first,cap.end);
    cap.first=Math.min(...indices);
    cap.end=Math.max(...indices)+1;
  }
  const panels=[], coat=geometry.attributes.coat;
  for(let i=0;i<coat.count;i++) if(coat.getX(i)===COAT.trim) panels.push(i);
  const model={geometry,caps,r,glow,panels,wipers};
  vehicles.set(key,model);
  return model;
}

// Each blade carries its pivot in model space and the rake of the
// windshield. Fold an integer phase into that angle so adjacent cars
// need not start their stroke together. One opaque draw, as in dry air.
const bladeShader=/* glsl */ `
  attribute vec4 wfBlade;
  uniform float wfRainNow, wfWaterTime;

  vec3 wfTurnBlade(vec3 p,vec3 axis,float c,float s) {
    return p*c+cross(axis,p)*s+axis*dot(axis,p)*(1.-c);
  }

  float wfStroke(float code) {
    float phase=wfWaterTime+.296*floor(code*.5)+.511*mod(code,2.);
    // One cycle every three seconds in a drizzle. Increase the
    // number of strokes with rain intensity, keeping the same clock.
    float start=.025+.321*mod(floor(phase),3.);
    return .628*(1.-cos(6.2831853*fract(phase)))*smoothstep(start,start+.092,wfRainNow);
  }

  void wfSweep(inout vec3 p, inout vec3 n) {
    if (wfBlade.w<=.01 || wfRainNow<=.025) return;
    vec4 hinge=wfBlade*8.;
    float tilt=mod(hinge.w,2.);
    float turn=wfStroke(hinge.w);
    float c=cos(turn), s=sin(turn);
    vec3 axis=vec3(cos(tilt),sin(tilt),0.);
    // Unbend the camber before rotating and restore it on the way up.
    float curve=.036+.067*tilt;
    p.x+=curve*(p.z*p.z-hinge.z*hinge.z);
    p=wfTurnBlade(p-hinge.xyz,axis,c,s)+hinge.xyz;
    p.x-=curve*(p.z*p.z-hinge.z*hinge.z);
    n=wfTurnBlade(n,axis,c,s);
  }
`;

const finishes=new WeakMap();
function vehicleMaterial(source) {
  if(finishes.has(source)) return finishes.get(source);
  const material=source.clone();
  material.customProgramCacheKey=()=>'wf-car-body';
  material.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader);
    const pane='varying vec3 wfPane;\n';
    shader.fragmentShader=pane+/* glsl */ `
      #define WF_WIPERS
      float wfCleared(float rain) {
        if(wfPane.z<=0.) return 0.;
        vec2 q=vec2(wfPane.x-(wfPane.x<.03 ? -.815 : .079),wfPane.y);
        float r=length(q), a=atan(q.y,q.x);
        float swept=smoothstep(.11,.18,r)*(1.-smoothstep(.733,.784,r))*
                    smoothstep(.119,.258,a)*(1.-smoothstep(1.358,1.486,a));
        return swept*(.52+.467*exp(-2.62*abs(a-wfPane.z)))*smoothstep(.025,.192,rain);
      }
    `+shader.fragmentShader;
    shader.vertexShader=pane+bladeShader+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        wfPane=wfBlade.w<-.01 ? vec3(wfBlade.xy*2.,.213+wfStroke(-8.*wfBlade.w)) : vec3(0.);
        vec3 swept=position;
        wfSweep(swept,objectNormal);`)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed=swept;`);
  };
  finishes.set(source,material);
  return material;
}

let depth;
function vehicleDepth() {
  if(depth) return depth;
  depth=new THREE.MeshDepthMaterial();
  depth.customProgramCacheKey=()=>'wf-car-depth';
  depth.onBeforeCompile=shader=>{
    shader.uniforms.wfRainNow=rainNow;
    shader.uniforms.wfWaterTime=lightTime;
    shader.vertexShader=bladeShader+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 bladeNormal=normal;
      wfSweep(transformed,bladeNormal);`);
  };
  return depth;
}

function drive(kind,variant) {
  const {geometry:source,caps,r,glow,panels,wipers}=vehicleModel(kind,(variant&7)>=(kind==='car'?7:6));
  const geometry=source.clone();
  geometry.userData.shared=false;
  const tint=new THREE.Color(vehiclePaint(kind,variant)), color=geometry.attributes.color;
  for(const i of panels) {
    const scale=color.getX(i);
    color.setXYZ(i,scale*tint.r,scale*tint.g,scale*tint.b);
  }
  const blade=new THREE.BufferAttribute(new Int16Array(color.count*4),4,true);
  for(const {first,end,pivot,tilt} of wipers.arms) {
    const [x,y,z]=pivot;
    for(const i of geometry.index.array.subarray(first,end))
      blade.setXYZW(i,x/8,y/8,z/8,(tilt+2*(variant&3))/8);
  }
  // Glass carries negative phase codes and its two coordinates in
  // the plane of the sweep. The seal and side windows stay wet.
  const {first:sill,end:edge,span,arms}=wipers;
  const {tilt,pivot}=arms[0], {position,coat}=geometry.attributes;
  for(const i of geometry.index.array.subarray(sill,edge)) if(coat.getX(i)===COAT.glass) {
    blade.setXYZW(i,-position.getZ(i)/(2*span),(position.getY(i)-pivot[1])/(2*span*Math.cos(tilt)),0,
      -(tilt+2*(variant&3))/8);
  }
  geometry.setAttribute('wfBlade',blade);
  const object=aircraftMesh(geometry);
  object.material=vehicleMaterial(object.material);
  object.customDepthMaterial=vehicleDepth();
  object.name=kind;
  object.userData.trafficBody=kind;
  object.add(headlights(glow));
  const vertices=geometry.attributes.position, bind=source.attributes.position;
  const first=caps[0].first, end=caps.at(-1).end;
  vertices.setUsage(THREE.DynamicDrawUsage);
  let last=0;
  function pose({distance=0}) {
    if(distance===last) return;
    last=distance;
    const t=-distance/r, c=Math.cos(t), s=Math.sin(t);
    for(const cap of caps) {
      for(let i=cap.first;i<cap.end;i++) {
        const x=bind.getX(i)-cap.x, y=bind.getY(i)-r;
        vertices.setXY(i,cap.x+c*x-s*y,r+s*x+c*y);
      }
    }
    vertices.clearUpdateRanges();
    vertices.addUpdateRange(first*3,(end-first)*3);
    vertices.needsUpdate=true;
  }
  return {object,pose,dispose:()=>geometry.dispose()};
}

// Distances in metres. The caller owns the route and +X is forward.
export function actor(kind,{variant=0}={}) {
  if(kind==='pedestrian') return walker(variant);
  if(Object.hasOwn(colours,kind)) return drive(kind,variant);
  throw new RangeError('Unknown street actor '+kind);
}
