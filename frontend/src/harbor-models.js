import {buildSable} from './sable.js';
import {weatherHull} from './marine-steel.js';
import * as THREE from 'three';

const sides = [-1, 1];
const ink = 0x131e29, slate = 0x43505a, silver = 0x9fabb1, cream = 0xd1cec1;
const amber = new THREE.Color(.77, .395, .145);
const mix = THREE.MathUtils.lerp;
const between = (a,b,t) => a.map((v,i) => mix(v,b[i],t));
const lift = ([x,y,z],h) => [x,y+h,z];

// All plates and fittings share a single draw per finish. Use individual
// vertices at folded edges so that even small bevels pick up the low sun.
function finish() {
  const vertices = [], colors = [], indices = [];
  const paint = new THREE.Color();
  function face(color, a,b,c,d) {
    const base = vertices.length/3;
    paint.set(color);
    for (const p of d ? [a,b,c,d] : [a,b,c]) {
      vertices.push(...p);
      colors.push(paint.r,paint.g,paint.b);
    }
    indices.push(base,base+1,base+2);
    if (d) indices.push(base,base+2,base+3);
    return base;
  }
  function join(color, lower, upper) {
    lower.forEach((p,i) => {
      const j = (i+1)%lower.length;
      face(color,p,lower[j],upper[j],upper[i]);
    });
  }
  function cap(color,ring) {
    for (let i=2;i<ring.length;i++) face(color,ring[0],ring[i-1],ring[i]);
  }
  // A pair of clipped rectangular plans, independently offset at each level.
  function deck(color,x,y,z,l,h,w,cut=0,shift=0,grow=0) {
    function rim(dx,dy,extra) {
      const a=x+dx-l/2-extra, b=x+dx+l/2+extra, r=w/2+extra;
      const outline = cut ? [[a,-r+cut],[a+cut,-r],[b-cut,-r],[b,-r+cut],
        [b,r-cut],[b-cut,r],[a+cut,r],[a,r-cut]] : [[a,-r],[b,-r],[b,r],[a,r]];
      return outline.map(([u,v]) => [u,y+dy,z+v]);
    }
    const low=rim(0,0,0), high=rim(shift,h,grow);
    join(color,low,high);
    cap(color,low);
    cap(color,high);
  }
  function rod(color,a,b,r,n=5) {
    const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
    const u = new THREE.Vector3(Math.abs(axis.y)>.9 ? 1 : 0,Math.abs(axis.y)>.9 ? 0 : 1,0);
    u.cross(axis).normalize();
    const v = axis.clone().cross(u);
    const low=[], high=[];
    for (let i=0;i<n;i++) {
      const angle=i*2*Math.PI/n;
      const p=u.clone().multiplyScalar(r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle)).toArray();
      low.push(p.map((d,j)=>a[j]+d));
      high.push(p.map((d,j)=>b[j]+d));
    }
    join(color,low,high);
    cap(color,low);
    cap(color,high);
  }
  function mount(group,lit) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    const options={vertexColors:true,side:THREE.DoubleSide};
    if (lit) geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry,lit ?
      new THREE.MeshStandardMaterial({...options,roughness:.62,metalness:.16}) :
      new THREE.MeshBasicMaterial({...options,toneMapped:false}));
    mesh.name=lit ? 'Painted metal' : 'Cabin lights';
    mesh.castShadow=mesh.receiveShadow=lit;
    group.add(mesh);
    return geometry;
  }
  return {face,deck,rod,mount,join,cap};
}

export function buildHull(variant, squadron=variant==='onyx'||variant==='ember') {
  if (variant==='sable') return buildSable({finish,weatherHull});
  const large=variant==='onyx';
  const group=new THREE.Group(), hull=finish(), lights=finish();
  group.name=large ? 'Onyx' : 'Ember';
  const {face,deck,rod}=hull;
  const skin=squadron ? (large ? 0x859398 : 0xb1bcca) : (large ? 0x82919b : 0xb4bdc6), accent=large ? 0xa7b1af : 0xd3d5d8;
  const beam=large ? .814 : .662, floor=large ? .562 : .425;
  const railH=large ? .102 : .108;
  function rail(path,h=railH) {
    for (let i=0;i<path.length;i++) {
      const a=path[i], b=path[i+1];
      rod(silver,a,lift(a,h),.009);
      if (!b) break;
      for (const dy of [h*.5,h]) rod(dy===h ? silver : slate,lift(a,dy),lift(b,dy),dy===h ? .006 : .003);
      const count=Math.ceil(Math.hypot(...a.map((v,j)=>b[j]-v))/.235);
      for (let j=1;j<count;j++) {
        const p=between(a,b,j/count);
        rod(silver,p,lift(p,h),.007);
      }
    }
  }

  // Stations specify half beam, sheer and stem rake at the gunwale.
  const profile=[[-4,.66,0,-.13],[-3.9,.83,0,-.07],[-3.6,.94,0,-.02],
    [-3,.99,0,0],[-2.4,1,0,0],[1.61,1,0,0],[2.04,.969,.018,.025],
    [2.54,.89,.061,.06],[2.97,.762,.125,.125],[3.39,.57,.20,.2],
    [3.7,.331,.26,.31],[4,.011,.335,large ? .17 : .46]];
  function point([x,w,rise,rake],s,t,offset=0) {
    const flare=t<0 ? .904+.68*t : .904+.127*t-.29*Math.max(0,t-.75);
    const depth=t<0 ? (large ? .68 : .49) : floor;
    return [x-rake*(1-t),t*(depth+rise),s*(w*beam*flare+offset)];
  }
  const paintBands=[[-.69,-.035,0x46393b],[-.035,.069,0x713d34],[.069,.093,ink],
    [.093,.155,large?0x606e78:0x858d97],[.155,.75,skin],[.75,.935,skin],[.935,.966,slate],[.966,1,0x879196]];
  // Record only joins along each painted side. The ends, deck, fittings
  // and folds between bands keep their own vertices and flat normals.
  const sideJoins=[];
  for (const [lo,hi,color] of paintBands) {
    const previous=new Map();
    for (const station of [profile[0],profile.at(-1)]) {
      face(color,point(station,1,lo),point(station,-1,lo),point(station,-1,hi),point(station,1,hi));
    }
    for (let i=1;i<profile.length;i++) {
      const a=profile[i-1], b=profile[i];
      for (const s of sides) {
        const first=face(color,point(a,s,lo),point(b,s,lo),point(b,s,hi),point(a,s,hi));
        if(previous.has(s))sideJoins.push([previous.get(s),first]);
        previous.set(s,first);
      }
      if (hi===1 || lo===-.69) {
        const t=hi===1 ? 1 : lo;
        face(hi===1 ? 0x434b50 : ink,point(a,1,t),point(a,-1,t),point(b,-1,t),point(b,1,t));
      }
    }
  }
  rail(sides.map(s=>[-3.97,floor,s*(beam*.66-.035)]));
  for (const s of sides) {
    rail(profile.map(st=>{
      const p=point(st,s,1,-Math.min(.032,st[1]*beam));
      p[0]=THREE.MathUtils.clamp(p[0],-3.97,3.98);
      return p;
    }));
    // Sparse recessed openings and the welds along the chine.
    for (const x of [-2.12,-1.98,-1.84,.92,1.06]) {
      const y=floor*.69, z=s*beam*.992;
      rod(slate,[x,y,z-s*.006],[x,y,z+s*.006],.028,10);
      rod(ink,[x,y,z+s*.005],[x,y,z+s*.011],.020,10);
    }
    for (let i=0;i<9;i++) {
      const st=[-2.34+i*.48,1,0,0];
      const a=point(st,s,.27,.001), b=point(st,s,.75,.001);
      rod(0x64737b,a,b,.003);
      for(const t of [.04,.86,.96]) {
        const p=between(a,b,t);
        rod(silver,p,[p[0],p[1],p[2]+s*.005],.005);
      }
    }
    if(!squadron) for (const [u,color] of [[.08,accent],[.41,slate]]) {
      const mark=(v,t)=>between(point(profile[7],s,t,.004),point(profile[8],s,t,.004),v);
      face(color,mark(u,.49),mark(u+.126,.49),mark(u+.421,.75),mark(u+.295,.75));
    }
    // Painted lanes are reserved for the civilian working boats.
    if(!squadron) for(let i=1;i<profile.length;i++) {
      const line=st=>[THREE.MathUtils.clamp(st[0],-3.968,3.974),floor+st[2]+.004,s*beam*st[1]*.771];
      const a=line(profile[i-1]), b=line(profile[i]);
      rod(0xb9b59e,a,b,.007);
      if(i===5) {
        for(let j=0;j<15;j++) {
          const p=between(a,b,j/15);
          rod(silver,p,[p[0]+.04,p[1],p[2]+s*.042],.006);
        }
      }
    }
    for (const x of [-3.64,-3.25,2.48,3.03]) {
      const y=floor+(x>3 ? .124 : x>2 ? .055 : 0), z=s*beam*(x>3 ? .47 : .69);
      deck(ink,x,y-.01,z,.22,.029,.086);
      for (const dx of [-.062,.062]) {
        rod(slate,[x+dx,y,z],[x+dx,y+.09,z],.026,8);
        rod(silver,[x+dx,y+.09,z],[x+dx,y+.102,z],.034,8);
      }
    }
  }

  // Two overlapping wedges lead into a narrow bridge. The lower edges
  // continue the longitudinal lines in the hull plating.
  const bridgeX=large ? .944 : (squadron?.728:.552);
  const aft=large ? -2.12 : -1.734;
  const front=large ? 1.78 : 1.44;
  const width=beam*1.523, length=front-aft;
  const center=(front+aft)/2, base=floor+(large ? .277 : .211);
  const bridge=base+(large ? .235 : .178);
  const roof=bridge+.133;
  deck(slate,center,floor,0,length+.031,.027,width+.05,.201);
  deck(skin,center,floor+.027,0,length,base-floor-.027,width,.201,-.041,-.104);
  deck(slate,center-.041,base,0,length-.197,.016,width-.188,.194);

  const brow=large ? 1.208 : (squadron?.84:1.034);
  const span=large ? 1.105 : .935;
  deck(skin,bridgeX-.257,base+.014,0,brow+.391,bridge-base-.014,span,.195,.059,-.111);
  deck(0x819096,bridgeX,bridge-.128,0,brow-.074,.128,span-.146,.127,.052,.057);
  deck(ink,bridgeX+.052,bridge,0,brow+.04,.094,span-.032,.127,.047,.017);
  deck(slate,bridgeX+.099,bridge+.094,0,brow+.153,.018,span+.075,.159);
  deck(0x8e999d,bridgeX+.099,bridge+.112,0,brow+.147,.021,span+.069,.159,0,-.016);

  for (const s of sides) {
    // Glazing and narrow steel mullions. Just one dim cabin on each side.
    function pane(u,v) {
      return [bridgeX+.052+u+.047*v,bridge+v*.094,s*(span/2-.013+.017*v)];
    }
    for (let i=0;i<4;i++) {
      const x=.062+i*.151-(large ? .201 : .261);
      face(i===2 ? 0x374753 : 0x233444,pane(x,.14),pane(x+.136,.14),pane(x+.136,.89),pane(x,.89));
      rod(silver,pane(x,0),pane(x,1),.007);
      if (i===1) lights.face(0x9c7d58,pane(x+.012,.14),pane(x+.126,.14),
        pane(x+.126,.45),pane(x+.012,.45));
    }
    for(let i=0;i<3;i++) {
      const z=s*i*.112, x=bridgeX+.074+brow/2;
      rod(silver,[x,bridge,z],[x+.065,bridge+.094,z],.008);
    }
    // Narrow open bridge wings with a folded windbreak at the leading edge.
    const wing=beam+.1685, x=bridgeX-.02, y=bridge-.097;
    deck(slate,x,y-.034,s*(wing-.328),.412,.034,.656,.086);
    const a=[x+.197,y,s*(wing-.453)], b=[x+.197,y,s*(wing-.095)], c=[x+.115,y,s*wing];
    const d=[x-.117,y,s*wing];
    face(skin,a,b,lift(b,.088),lift(a,.088));
    face(skin,b,c,lift(c,.088),lift(b,.088));
    face(skin,c,d,lift(d,.088),lift(c,.088));
    face(slate,[x-.108,base,s*(width*.5-.1)],b,a);
    face(skin,[x-.108,base,s*(width*.5-.1)],d,b);
    rail([[x-.199,y,s*(wing-.367)],[x-.199,y,s*(wing-.101)],[x-.117,y,s*(wing-.011)]],.08);
    lights.rod(s>0 ? 0x6bbaa2 : 0xd85738,lift(b,.088),lift(b,.107),.014);

    // Hinged doors and louvers sit on the sloping deckhouse sides.
    const panel=(x,t,offset=.003)=>[x,mix(floor+.027,base,t),s*(width/2-.104*t+offset)];
    function plate(color,x,w,a,b,d) {
      face(color,panel(x,a,d),panel(x+w,a,d),panel(x+w,b,d),panel(x,b,d));
    }
    for(const x of [aft+.266,front-.68]) {
      plate(slate,x,.169,.014,.944,.003);
      plate(0x909b9f,x+.013,.142,.051,.887,.006);
      rod(ink,panel(x+.029,.46,.012),panel(x+.074,.46,.012),.008);
      for(const t of [.26,.77]) rod(silver,panel(x+.155,t,.012),panel(x+.155,t+.117,.012),.011);
    }
    for(let i=0;i<(large ? 3 : 2);i++) {
      const x=aft+.636+i*.327;
      plate(ink,x,.274,.25,.81,.004);
      for(let j=0;j<5;j++) {
        const t=.291+j*.107;
        plate(slate,x+.009,.256,t,t+.033,.01);
        rod(0x839297,panel(x+.009,t,.014),panel(x+.265,t,.014),.004);
      }
    }
    const ladderX=large ? -.336 : -.377;
    for(const dx of [-.061,.061]) {
      rod(silver,panel(ladderX+dx,0,.024),panel(ladderX+dx,1.241,.024),.009);
    }
    for(let j=0;j<6;j++) {
      rod(cream,panel(ladderX-.061,.123+j*.184,.024),panel(ladderX+.061,.123+j*.184,.024),.006);
    }
  }

  // Sloped mast with a narrow waist and an offset crown. Onyx has a tall
  // split profile. Ember carries a shorter, swept tower ahead of its vents.
  const towerX=bridgeX-.358;
  const towerH=large ? .531 : .348, crown=roof+towerH;
  const rake=large ? .136 : .239;
  const mast=towerX-rake;
  deck(slate,towerX,roof,0,.646,.043,.596,.104);
  deck(skin,towerX,roof+.043,0,.612,towerH-.043,.566,.091,-rake,-.153);
  deck(ink,mast,crown,0,.347,.048,.294,.064);
  deck(silver,mast,crown+.048,0,.404,.021,.338,.076);
  deck(skin,mast,crown+.069,0,.309,.095,.272,.051,-.027,-.062);
  const peak=large ? 2.386 : 1.777;
  const post=mast-.026;
  rod(slate,[post,crown+.164,0],[post,peak-.046,0],.019,8);
  rod(silver,[post,peak-.046,0],[post,peak-.015,0],.012);
  lights.rod(amber,[post,peak-.015,0],[post,peak,0],.011);
  for (const s of sides) {
    const edge=t=>[towerX-rake*t+.149-.078*t,mix(roof+.043,crown,t),s*(.283-.153*t+.003)];
    rod(slate,edge(.01),edge(.99),.009);
    rod(silver,[post,peak-.11,0],[mast-.103,crown+.069,s*.093],.005);
    rod(slate,[mast,crown+.066,0],[mast-.107,crown+.066,s*.269],.013);
    const a=[mast-.107,crown+.066,s*.269], b=[aft+.405,base+.014,s*.407];
    const mid=lift(between(a,b,.475),-.085);
    rod(ink,a,mid,.004);
    rod(ink,mid,b,.004);
    rod(slate,[towerX,roof+.104,s*.194],[bridgeX+.371,roof,s*.394],.022);
  }

  function cowl(x,z,w,h) {
    const y=base+.016;
    deck(slate,x,y,z,.723,.078,w,.089,-.031,-.013);
    deck(skin,x-.031,y+.078,z,.697,h-.078,w-.026,.078,-.18,-.063);
    deck(ink,x-.211,y+h,z,.571,.069,w-.152,.054,-.031);
    for (let i=0;i<6;i++) {
      deck(0x78858b,x-.436+i*.078,y+h+.069,z,.019,.019,w-.213);
    }
    for(const s of sides) {
      for(let i=0;i<4;i++) {
        const t=.411+.13*i, dy=.078+(h-.078)*t;
        const oz=z+s*(w*.5-.011-.063*t);
        rod(slate,[x-.193-.183*t,y+dy,oz],[x+.132-.183*t,y+dy,oz],.011);
      }
    }
  }
  if (large) {
    for (const s of sides) cowl(-1.081,s*.227,.423,.427);
    deck(slate,-.201,base+.016,0,.834,.124,.791,.112,-.072,-.066);
  } else cowl(-.918,0,.562,.316);

  // A recessed access cover with retaining strips, hinge pins and dog ears.
  function hatch(x,y,w,l) {
    deck(ink,x,y,0,l,.026,w,.061);
    deck(0x7c898e,x,y+.026,0,l-.024,.033,w-.024,.051,0,-.018);
    deck(slate,x,y+.059,0,l-.128,.009,w-.107,.032);
    for (const s of sides) {
      const z=s*(w/2-.062);
      for (const dx of [-.24,.24]) {
        rod(silver,[x+dx*l-.054,y+.066,z],[x+dx*l+.054,y+.066,z],.012,7);
      }
      deck(skin,x+s*.138*l,y+.068,0,.027,.013,w-.129);
    }
  }
  if(!squadron)hatch(-2.412,floor,.532,.442);
  if(squadron && large) {
    // A wide, enclosed boat shed. The end wall folds back from two inset
    // shutter doors, leaving a long, continuous ledge beneath the roof.
    deck(0x5a6569,-2.106,floor+.003,0,1.022,.024,1.339,.076);
    deck(skin,-2.106,floor+.025,0,1.01,.442,1.324,.074,.037,-.084);
    deck(slate,-2.069,floor+.467,0,.891,.018,1.194,.069);
    deck(0x778284,-2.069,floor+.485,0,.858,.022,1.149,.057);
    for(const side of sides) {
      const roller=(u,t,d=0)=>[-2.615+.121*t-d,floor+.025+t*.442,side*(.266+u)];
      const panel=(u0,u1,t0,t1,d,color)=>face(color,roller(u0,t0,d),roller(u1,t0,d),
        roller(u1,t1,d),roller(u0,t1,d));
      panel(-.238,.238,.01,.868,.004,ink);
      panel(-.202,.202,.02,.81,.009,0x616b6f);
      for(let i=1;i<=10;i++)rod(0x879296,roller(-.201,i*.071,.012),roller(.201,i*.071,.012),.004);
      rod(silver,roller(-.224,.85,.019),roller(.224,.85,.019),.013);
      for(let i=0;i<4;i++){
        const x=-2.331+i*.131;
        deck(slate,x,floor+.507,side*.374,.079,.012,.191,.01);
        for(const dx of [-.022,0,.022])deck(silver,x+dx,floor+.519,side*.374,.007,.006,.14);
      }
      rail([[-2.405,floor+.51,side*.529],[-1.745,floor+.51,side*.529]],.057);
    }
  } else if(squadron) {
    // Ember has an open afterdeck. Two orange tenders are slung in
    // white davits on either side of a slatted steel walkway.
    deck(slate,-2.134,floor+.004,0,.945,.034,.297,.026);
    for(let i=0;i<22;i++)deck(0x768287,-2.565+i*.041,floor+.038,0,.025,.006,.268);
    for(const side of sides){
      const z=side*.332;
      deck(ink,-2.164,floor+.086,z,.686,.057,.225,.066);
      deck(0xcd5325,-2.164,floor+.143,z,.706,.075,.242,.082,0,.021);
      deck(0x4d504f,-2.16,floor+.218,z,.618,.021,.216,.078);
      deck(cream,-2.086,floor+.239,z,.19,.078,.145,.026,-.012,-.014);
      deck(0x294052,-2.098,floor+.317,z,.16,.044,.125,.018,-.008,-.006);
      deck(cream,-2.106,floor+.361,z,.172,.011,.133,.018);
      for(const x of [-2.391,-1.945]){
        const arm=[x,floor+.452,side*.143];
        rod(silver,[x,floor,side*.129],arm,.025,8);
        rod(cream,arm,[x,floor+.426,z],.021,8);
        rod(ink,[x,floor+.426,z],[x,floor+.239,z],.006);
        deck(0xb8c0bb,x,floor+.235,z,.034,.012,.223);
      }
    }
  }
  if(squadron) {
    // An inert silhouette baked into the hull's existing batch. Nothing here
    // is a separate object, moving part, selectable subject or gameplay state.
    const x=large?2.68:2.58, y=floor+.102;
    const paint=large?0x98a4a6:0xc0c6ca;
    const facets=large?8:24;
    const ring=(h,l,w,dx=0)=>Array.from({length:facets},(_,j)=>{
      const a=(j+.5)*Math.PI*2/facets;
      const bend=t=>large?Math.sign(t)*Math.pow(Math.abs(t),.83):t;
      return [x+dx+l*bend(Math.cos(a)),y+h,w*bend(Math.sin(a))];
    });
    const outline=large
      ? [[-.078,.229,.268,0,slate],[.018,.229,.268,0,ink],[.039,.245,.294,-.015,slate],
         [.088,.286,.318,-.031,paint],[.239,.255,.285,-.048,paint],
         [.335,.184,.202,-.074,paint],[.346,.178,.196,-.074,silver]]
      : [[-.082,.195,.205,0,slate],[.024,.195,.205,0,ink],[.047,.196,.22,0,slate],
         [.094,.225,.257,-.012,paint],[.182,.218,.243,-.019,paint],[.218,.197,.218,-.03,paint],
         [.266,.141,.167,-.043,paint],[.282,.11,.131,-.045,silver]];
    let prev;
    for(const [h,l,w,dx,color] of outline){
      const next=ring(h,l,w,dx);
      if(prev)hull.join(color,prev,next);
      prev=next;
    }
    hull.cap(paint,prev);
    const mid=large?.204:.166;
    const line=t=>[x+t,y+mid+.071*t,0];
    rod(paint,line(.13),line(.38),.037,12);
    rod(0x68737a,line(.37),line(large?.827:.722),.022,12);
  } else {
    hatch(2.248,floor+.06,.446,.578);
    deck(slate,2.248,floor,0,.586,.061,.453,.068);
  }
  for (const s of sides) {
    const z=s*beam*.64;
    const route=[[-3.65,floor+.073,s*beam*.69],[-3.52,floor+.051,z],[-3.236,floor+.071,s*beam*.69]];
    for (let i=0;i<2;i++) rod(0xae9f87,route[i],route[i+1],.012);
    rail([[aft+.218,base+.016,s*(width/2-.109)],[-.599,base+.016,s*(width/2-.109)]],.077);
    for(let i=0;i<3;i++) {
      const x=-3.18+.134*i;
      deck(slate,x,floor,z,.094,.059,.092,.019);
      deck(ink,x,floor+.059,z,.089,.021,.086,.019);
      deck(skin,x,floor+.08,z,.114,.016,.114,.027);
    }
  }

  // Glazed lookout windows, safety rings, drying lines and cork floats.
  // The extra colours stay in the same two batches, even in the gallery.
  for(const side of sides){
    const x0=large ? -.358 : -.31;
    const outer=s=>side*(width*.5-.104*s+.009);
    const z=side*(width*.5+.007),y=floor+(base-floor)*.645;
    for(let i=0;i<5;i++){
      const x=x0+i*.14;
      const p=(dx,t)=>[x+dx,mix(floor+.027,base,t),outer(t)];
      face(ink,p(0,.38),p(.1,.38),p(.1,.8),p(0,.8));
      if(i===1||i===4)lights.face(0xad8458,p(.009,.46),p(.091,.46),p(.091,.69),p(.009,.69));
      rod(cream,p(0,.8),p(.1,.8),.006);
    }
    const ringCenter=a=>[aft+.499+.062*Math.cos(a),y+.062*Math.sin(a),z];
    for(let i=0;i<16;i++)rod(i%4===0?0xf8ebd9:0xcd4b22,
      ringCenter(Math.PI*i/8),ringCenter(Math.PI*(i+1)/8),.015,7);
    for(const x of [aft+.452,aft+.546])rod(slate,[x,y-.044,z],[x,y+.041,outer(.7)],.008);
    const ropeX=large ? -1.68 : -1.34;
    for(let i=0;i<4;i++){
      const path=u=>[ropeX+.128*Math.cos(u),base+.028+i*.011,side*(.214+.079*Math.sin(u))];
      for(let j=0;j<12;j++)rod(i===3?0xb6a58a:0x8e7d63,path(Math.PI*j/6),path(Math.PI*(j+1)/6),.007);
    }
  }

  // Faded red cloth. The folds catch light without a printed pattern.
  function pennant(x,top,length) {
    const cloth=(u,v)=>[x-length*u,top-.035*u-length*.531*v+.016*Math.sin(7*u),
      u*.074*Math.sin(9*u+v)];
    for (let i=0;i<12;i++) {
      const a=i/12,b=(i+1)/12;
      for(let j=0;j<3;j++){
        const v=j/3, next=(j+1)/3;
        face(0xa64c42,cloth(a,v),cloth(b,v),cloth(b,next),cloth(a,next));
      }
    }
  }
  pennant(post,peak-.059,.342);
  const {normal}=hull.mount(group,true).attributes;
  // Blend unit normals so a long straight panel cannot dominate a short
  // curved one. Each duplicated edge belongs to exactly one pair.
  const left=new THREE.Vector3(), right=new THREE.Vector3();
  function soften(a,b) {
    left.fromBufferAttribute(normal,a);
    right.fromBufferAttribute(normal,b);
    left.add(right).normalize();
    normal.setXYZ(a,left.x,left.y,left.z);
    normal.setXYZ(b,left.x,left.y,left.z);
  }
  for(const [a,b] of sideJoins){
    soften(a+1,b);
    soften(a+2,b+3);
  }
  lights.mount(group,false);
  group.userData.deckHeight=floor;
  return weatherHull(group);
}
