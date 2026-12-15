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

// Onyx and Ember are fictional surface combatants. The same two hulls, without
// the squadron fit, carry a civilian deckhouse for the working boats.
export function buildHull(variant, squadron=variant==='onyx'||variant==='ember') {
  if (variant==='sable') return buildSable({finish,weatherHull});
  const large=variant==='onyx';
  const group=new THREE.Group(), hull=finish(), lights=finish();
  group.name=large ? 'Onyx' : 'Ember';
  const {face,deck,rod,join,cap}=hull;
  const skin=squadron ? (large ? 0x859398 : 0xb1bcca) : (large ? 0x82919b : 0xb4bdc6), accent=large ? 0xa7b1af : 0xd3d5d8;
  const beam=large ? .814 : .662, floor=large ? .562 : .425;
  const railH=large ? .102 : .108;
  const lamps=[];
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

  // Stations specify half beam, sheer and stem rake at the gunwale. The
  // squadron hulls are finer forward, with a long raked stem and a wide transom.
  const profile=squadron ? [[-4,.72,0,-.13],[-3.9,.85,0,-.07],[-3.6,.94,0,-.02],
    [-3,.99,0,0],[-2.2,1,0,0],[.5,1,0,0],[1.2,.975,.012,.02],[1.8,.92,.04,.05],
    [2.4,.815,.085,.1],[2.9,.67,.14,.16],[3.35,.47,.205,.25],[3.7,.262,.268,.35],
    [4,.011,.335,large ? .56 : .5]]
  : [[-4,.66,0,-.13],[-3.9,.83,0,-.07],[-3.6,.94,0,-.02],
    [-3,.99,0,0],[-2.4,1,0,0],[1.61,1,0,0],[2.04,.969,.018,.025],
    [2.54,.89,.061,.06],[2.97,.762,.125,.125],[3.39,.57,.20,.2],
    [3.7,.331,.26,.31],[4,.011,.335,large ? .3 : .46]];
  function point([x,w,rise,rake],s,t,offset=0) {
    const flare=t<0 ? .904+.68*t : .904+.127*t-.29*Math.max(0,t-.75);
    const depth=t<0 ? (large ? .68 : .49) : floor;
    // Hollow the waterlines toward the stem so the bow flares up to the deck.
    const entry=squadron ? 1-.3*THREE.MathUtils.smoothstep(x,1.2,3.7)*(1-THREE.MathUtils.clamp(t,0,1)) : 1;
    return [x-rake*(1-t),t*(depth+rise),s*(w*beam*flare*entry+offset)];
  }
  // Any frame between two stations, for fittings that follow the shell.
  function station(x) {
    const i=Math.max(1,profile.findIndex(st=>st[0]>=x));
    const a=profile[i-1], b=profile[i];
    return between(a,b,(x-a[0])/(b[0]-a[0]));
  }
  const halfDeck=x=>point(station(x),1,1)[2];
  const deckY=x=>floor+station(x)[2];
  const bootTop=squadron ? .045 : .069, bootEdge=squadron ? .115 : .093;
  const paintBands=[[-.69,-.035,0x46393b],[-.035,bootTop,0x713d34],[bootTop,bootEdge,ink],
    [bootEdge,.155,large?0x606e78:0x858d97],[.155,.75,skin],[.75,.935,skin],[.935,.966,slate],[.966,1,0x879196]];
  // Record only joins along each painted side. The ends, deck, fittings
  // and folds between bands keep their own vertices and flat normals.
  const sideJoins=[];
  for (const [lo,hi,color] of paintBands) {
    const previous=new Map();
    for (const st of [profile[0],profile.at(-1)]) {
      face(color,point(st,1,lo),point(st,-1,lo),point(st,-1,hi),point(st,1,hi));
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
  // Guard rails follow the gunwale between two frames.
  function gunwale(x0,x1,s) {
    const xs=[x0,...profile.map(st=>st[0]).filter(x=>x>x0+.05 && x<x1-.05),x1];
    rail(xs.map(x=>{
      const st=station(x), p=point(st,s,1,-Math.min(.032,st[1]*beam));
      p[0]=THREE.MathUtils.clamp(p[0],-3.97,3.98);
      return p;
    }));
  }
  // A plate laid on the shell between two frames and two heights.
  function shellPlate(color,s,x0,x1,t0,t1,off=.004) {
    const a=station(x0), b=station(x1);
    face(color,point(a,s,t0,off),point(b,s,t0,off),point(b,s,t1,off),point(a,s,t1,off));
  }
  rail(sides.map(s=>[-3.97,floor,s*(beam*profile[0][1]-.035)]));
  for (const s of sides) {
    // Sparse recessed openings and the welds along the chine.
    for (const x of [-2.12,-1.98,-1.84,.92,1.06]) {
      const y=floor*.69, z=s*point(station(x),1,.69)[2];
      rod(slate,[x,y,z-s*.006],[x,y,z+s*.006],.028,10);
      rod(ink,[x,y,z+s*.005],[x,y,z+s*.011],.020,10);
    }
    for (let i=0;i<9;i++) {
      const st=station(-2.34+i*.48);
      const a=point(st,s,.27,.001), b=point(st,s,.75,.001);
      rod(0x64737b,a,b,.003);
      for(const t of [.04,.86,.96]) {
        const p=between(a,b,t);
        rod(silver,p,[p[0],p[1],p[2]+s*.005],.005);
      }
    }
    // Draught marks at the stem and the quarter, and a stockless anchor
    // drawn up into its hawse pipe under the flare of the bow.
    for (const x of [3.02,-3.72]) for (let i=0;i<6;i++) {
      shellPlate(0xc3c9c6,s,x,x+.045,.17+i*.075,.2+i*.075);
    }
    const k=squadron ? .62 : 1, hawse=point(station(3.22),s,.8);
    rod(slate,[hawse[0],hawse[1],hawse[2]-s*.02],[hawse[0],hawse[1],hawse[2]+s*.018],.052*k,10);
    rod(ink,[hawse[0],hawse[1],hawse[2]+s*.016],[hawse[0],hawse[1],hawse[2]+s*.024],.036*k,10);
    const fluke=point(station(3.2),s,.8-.2*k,.03), shank=[hawse[0],hawse[1]-.01,hawse[2]+s*.03];
    rod(ink,shank,fluke,.013*k,6);
    rod(ink,[fluke[0]-.07*k,fluke[1]+.012,fluke[2]],[fluke[0]+.07*k,fluke[1]+.012,fluke[2]],.02*k,6);
  }

  // Faceted solids. Each level lists the starboard half of its plan from
  // the stern to the bow. The top is capped and the base stands on a deck.
  const loop=(half,y)=>[...half.map(([x,z])=>[x,y,z]),...half.slice().reverse().map(([x,z])=>[x,y,-z])];
  function tower(color,levels,top=color) {
    const rings=levels.map(([y,half])=>loop(half,y));
    for (let i=1;i<rings.length;i++) join(Array.isArray(color) ? color[i-1] : color,rings[i-1],rings[i]);
    cap(top,rings.at(-1));
    return rings;
  }
  // A point on one wall of a faceted solid, lifted slightly off the plate.
  function wall(low,high,i) {
    const j=(i+1)%low.length;
    const [a,b,c,d]=[low[i],low[j],high[j],high[i]].map(p=>new THREE.Vector3(...p));
    const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const centre=low.reduce((sum,p)=>sum.add(new THREE.Vector3(...p)),new THREE.Vector3()).divideScalar(low.length);
    if (normal.dot(a.clone().add(b).multiplyScalar(.5).sub(centre))<0) normal.negate();
    return (u,v,off=0)=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v).addScaledVector(normal,off).toArray();
  }
  function plate(color,on,u0,u1,v0,v1,off=.004,batch=hull) {
    return batch.face(color,on(u0,v0,off),on(u1,v0,off),on(u1,v1,off),on(u0,v1,off));
  }
  // Mooring bitts on a dark doubler plate.
  function bitts(x,y,z,k=squadron ? .6 : 1) {
    deck(ink,x,y-.01,z,.22*k,.029,.086*k);
    for (const dx of [-.062*k,.062*k]) {
      rod(slate,[x+dx,y,z],[x+dx,y+.09*k,z],.026*k,8);
      rod(squadron ? 0x7c898e : silver,[x+dx,y+.09*k,z],[x+dx,y+.102*k,z],.034*k,8);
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
  const fit={hull,lights,lamps,large,skin,accent,floor,beam,profile,rail,gunwale,tower,wall,plate,bitts,pennant,point,halfDeck,deckY};
  const bridge=squadron ? navalFit(fit) : civilFit(fit);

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
  // The glazing band and the running lights, for the finish and the camera.
  group.userData.bridge=bridge;
  group.userData.lamps=lamps;
  group.userData.pools=bridge.pools;
  return weatherHull(group);
}

// A wall of a mirrored solid, with u running from the stern to the bow on
// either side of the ship.
function mirrored(wall,low,high,k,s) {
  const on=wall(low,high,s>0 ? k : low.length-2-k);
  return s>0 ? on : (u,v,off)=>on(1-u,v,off);
}

// Squadron fit: a faceted superstructure flush with the ship's side, an
// integrated mast, a gun and vertical-launch cells forward. Onyx ends in a
// hangar and flight deck, Ember in an open boat deck.
function navalFit({hull,lights,lamps,large,skin,floor,rail,gunwale,tower,wall,plate,bitts,pennant,halfDeck,deckY}) {
  const {face,deck,rod,join,cap}=hull;
  const base=floor+(large ? .277 : .211), sill=base+(large ? .235 : .178);
  const head=sill+.094, roof=head+.04;
  const deckPaint=0x434b50, panel=large ? 0x56636a : 0x6a777f, glass=[0x233444,0x374753];
  const A=large ? {aft:-1.62,fore:1.62,wheel:[.27,1.344],mast:.7,crown:1.92,peak:2.386,
      stack:[-1.26,-.46],stackTop:1.37,cells:[1.86,2.37,.3,6,4],gun:2.68,size:1,wing:.89}
    : {aft:-1.72,fore:1.5,wheel:[.15,1.172],mast:.58,crown:1.45,peak:1.777,
      stack:[-1.32,-.6],stackTop:1.04,cells:[1.74,2.16,.24,5,3],gun:2.58,size:.84,wing:.77};
  const slope=.18, size=A.size;
  const flush=x=>halfDeck(x)-.014;
  // Plans are drawn at the main deck. Every wall leans inboard as it rises
  // and the end walls rake by their own amount, so stacked blocks stay flush.
  const raise=(plan,y)=>plan.map(([x,z,rake=0])=>[x-rake*(y-floor),Math.max(.02,z-slope*(y-floor))]);
  const block=(color,plan,y0,y1,top=color)=>tower(color,[[y0,raise(plan,y0)],[y1,raise(plan,y1)]],top);
  const side=(solid,k,s)=>mirrored(wall,solid[0],solid[1],k,s);

  // Close-in weapon: a drum, a slab-sided mount, its tracking set and barrels.
  function closeIn(x,y,aim=1,z=0) {
    rod(slate,[x,y,z],[x,y+.04*size,z],.078*size,8);
    deck(skin,x,y+.04*size,z,.14*size,.115*size,.17*size,.035*size,0,-.014);
    deck(slate,x-aim*.03*size,y+.155*size,z,.065*size,.05*size,.075*size);
    rod(ink,[x+aim*.05*size,y+.1*size,z],[x+aim*.21*size,y+.128*size,z],.017*size,6);
  }

  // 01 level, from the hangar or boat deck to the sloped front under the bridge.
  const house=block(skin,[[A.aft,flush(A.aft)],[.5,flush(.5)],[A.fore-.52,flush(A.fore-.52),.5],
    [A.fore-.17,.44,.5],[A.fore,.24,.5]],floor,base,deckPaint);
  const [w0,w1]=A.wheel, width=flush(w1-.36);
  const wheel=block(skin,[[w0,.46,-.12],[w0+.2,width,-.12],[w1-.36,width,.34],[w1,.3,.34]],base,roof,deckPaint);
  const span=roof-base, v0=(sill+.008-base)/span, v1=(head-.008-base)/span;
  function glaze(on,count,u0,u1,lit=-1) {
    const step=(u1-u0)/count;
    for (let i=0;i<count;i++) {
      plate(glass[i%3===1 ? 1 : 0],on,u0+step*(i+.1),u0+step*(i+.9),v0,v1);
      if (i===lit) plate(0x9c7d58,on,u0+step*(i+.18),u0+step*(i+.82),v0+.02,mix(v0,v1,.42),.007,lights);
    }
  }
  glaze(wall(wheel[0],wheel[1],3),large ? 7 : 5,.04,.96);
  for (const s of sides) {
    glaze(side(wheel,2,s),large ? 4 : 3,.05,.95);
    glaze(side(wheel,1,s),3,.42,.98,1);
    // Flat array faces on the four diagonals. Ember carries hers on the mast.
    if (large) for (const k of [0,2]) {
      const on=side(wheel,k,s);
      plate(slate,on,.13,.87,.07,.6,.003);
      plate(panel,on,.17,.83,.1,.57,.006);
    }
    // Watertight doors, shuttered replenishment bays and a few lit scuttles
    // are the only breaks in the long sloping side.
    const on=side(house,0,s);
    for (const u of [.1,.8]) {
      plate(slate,on,u,u+.04,.05,.8,.003);
      plate(0x909b9f,on,u+.005,u+.035,.09,.76,.006);
      rod(ink,on(u+.009,.45,.012),on(u+.019,.45,.012),.006);
    }
    for (const u of [.27,.9]) plate(0x9c7d58,on,u,u+.012,.52,.66,.005,lights);
    if (large) {
      plate(slate,on,.36,.62,.1,.88,.003);
      for (let j=0;j<6;j++) plate(0x78858b,on,.366,.614,.13+j*.125,.15+j*.125,.007);
    }
    // Open bridge wings with a folded windbreak, a brace and the side lights.
    const y=sill-.07, inner=width-slope*(y-floor)-.03, tip=A.wing, x=w1-.62;
    deck(slate,x,y-.03,s*(inner+tip)/2,.3,.03,tip-inner);
    const a=[x+.15,y,s*inner], b=[x+.15,y,s*tip], c=[x-.02,y,s*tip];
    face(skin,a,b,lift(b,.075),lift(a,.075));
    face(skin,b,c,lift(c,.075),lift(b,.075));
    face(slate,[x,base+.04,s*(inner+.03)],[x-.1,y-.03,s*tip],[x+.1,y-.03,s*tip]);
    rail([[x-.15,y,s*(inner+.02)],[x-.15,y,s*(tip-.01)],[x-.03,y,s*(tip-.01)]],.075);
    lights.rod(s>0 ? 0x6bbaa2 : 0xd85738,lift(b,.075),lift(b,.1),.014);
    lamps.push([b[0],b[1]+.09,b[2],...(s>0 ? [.15,1,.62] : [1,.17,.09]),.1]);
    // Raft canisters in racks and a guard rail along the open 01 deck.
    const edge=flush(0)-slope*(base-floor)-.035;
    for (let i=0;i<3;i++) {
      const x=A.stack[0]+.14+i*.13;
      deck(slate,x,base,s*(edge-.06),.03,.03,.075);
      rod(cream,[x-.048,base+.055,s*(edge-.06)],[x+.048,base+.055,s*(edge-.06)],.03,8);
    }
    rail([[A.aft+(large ? .06 : .03),base,s*edge],[w0-.04,base,s*edge]],.075);
    gunwale(A.fore-.5,4,s);
    if (!large) gunwale(-3.96,A.aft-.02,s);
  }

  // Integrated mast: a tapered octagon with a sensor platform, a yard, a
  // navigation radar and a slender pole for the lights and the ensign.
  const m=A.mast, mh=.3*size, taper=.35, back=.07*size, zs=1.35;
  const foot=[[m-mh,mh*.53*zs],[m-mh*.47,mh*zs],[m+mh*.47,mh*zs],[m+mh,mh*.53*zs]];
  const mast=tower(skin,[[roof,foot],[A.crown,foot.map(([x,z])=>[m+(x-m)*taper-back,z*taper])]],slate);
  for (const s of sides) for (const k of [0,2]) {
    const on=side(mast,k,s);
    plate(slate,on,.14,.86,.05,large ? .4 : .5,.003);
    plate(panel,on,.19,.81,.08,large ? .37 : .47,.006);
  }
  const mx=m-back, top=A.crown;
  deck(slate,mx,top,0,.3*size,.018,.4*size,.05*size);
  tower(skin,[[top+.018,[[mx-.06*size,.08*size],[mx+.06*size,.08*size]]],
    [top+.2*size,[[mx-.045*size,.05*size],[mx+.02*size,.05*size]]]],slate);
  rod(slate,[mx,top+.11*size,-.44*size],[mx,top+.11*size,.44*size],.009,5);
  for (const s of sides) {
    rod(silver,[mx,top+.11*size,s*.43*size],[mx-.02,top+.3*size,s*.43*size],.004,4);
    rod(slate,[mx,top+.03,s*.07*size],[mx,top+.11*size,s*.3*size],.006,4);
  }
  deck(slate,mx+.13*size,top+.018,0,.1*size,.012,.07*size);
  deck(silver,mx+.15*size,top+.04,0,.03,.024,.36*size);
  const post=mx-.02;
  rod(slate,[post,top+.2*size,0],[post,A.peak-.046,0],.016,8);
  rod(silver,[post,A.peak-.046,0],[post,A.peak-.015,0],.012);
  lights.rod(amber,[post,A.peak-.015,0],[post,A.peak,0],.011);
  lights.rod(0xf2ead8,[mx+.07*size,top+.14*size,0],[mx+.07*size,top+.165*size,0],.012);
  lamps.push([mx+.08*size,top+.15*size,0,1,.9,.74,.13],[post,A.peak-.005,0,1,.59,.3,.11]);
  pennant(post,A.peak-.059,.3);
  // A director ahead of the mast and whip aerials at the after corners.
  const director=m+mh+.17*size;
  deck(skin,director,roof,0,.11*size,.07*size,.16*size,.02);
  rod(slate,[director+.01,roof+.07*size,0],[director+.01,roof+.13*size,0],.05*size,8);
  for (const s of sides) rod(silver,[w0+.16,roof,s*.4*size],[w0+.1,roof+.36*size,s*.4*size],.004,4);

  // Raked funnel with a sooted cap, paired uptakes and intake louvres.
  const [s0,s1]=A.stack, st=A.stackTop;
  const crown=[[s0+.1,.27*size],[s1-.24,.27*size]];
  const stack=tower(skin,[[base,[[s0,.42*size],[s1,.42*size]]],[st,crown]],ink);
  tower(0x2b3134,[[st,crown.map(([x,z],i)=>[x+(i ? .012 : -.012),z+.012])],
    [st+.05,crown.map(([x,z],i)=>[x+(i ? -.03 : .02),z-.02])]],0x1b2023);
  const flue=(s0+s1)/2-.07;
  for (const s of sides) {
    const z=s*.11*size;
    rod(0x3a3f41,[flue,st+.04,z],[flue-.03,st+.12,z],.07*size,10);
    rod(0x0e1113,[flue-.03,st+.118,z],[flue-.031,st+.124,z],.054*size,10);
    const on=side(stack,0,s);
    plate(ink,on,.3,.74,.16,.52,.004);
    for (let j=0;j<4;j++) plate(slate,on,.31,.73,.19+j*.08,.225+j*.08,.008);
  }
  // Inclined canisters in the well between the bridge and the funnel.
  const well=(w0+s1)/2;
  for (const [i,dx] of (large ? [-.17,.17] : [0]).entries()) {
    const x=well+dx, aim=i ? 1 : -1;
    deck(slate,x,base,-aim*.1,.2,.05,.52*size);
    for (const u of [-.052,.052]) for (const v of large ? [0,.09] : [0]) {
      const a=[x+u,base+.08+v,-aim*.34*size], b=[x+u,base+.2+v,aim*.14*size];
      rod(skin,a,b,.038,8);
      rod(ink,b,between(a,b,1.012),.03,8);
    }
  }
  closeIn(A.fore-.5*(base-floor)-.14,base);

  if (large) {
    // Air-search antenna on a pedestal abaft the funnel.
    const x=s0-.2;
    deck(skin,x,base,0,.2,.26,.26,.04,0,-.03);
    rod(slate,[x,base+.26,0],[x,base+.31,0],.04,8);
    deck(slate,x+.02,base+.31,0,.05,.17,.62);
    deck(0x9aa5a8,x+.046,base+.325,0,.008,.14,.58);
    rod(slate,[x-.05,base+.33,-.2],[x-.05,base+.33,.2],.012,4);

    // Hangar. The end wall folds back from two inset shutter doors under a
    // broad flat roof that overhangs the flight deck.
    const top=floor+.467, wide=flush(-2.4);
    const shed=block(skin,[[-2.61,wide,-.26],[A.aft+.02,wide]],floor,top,slate);
    const eave=wide-slope*(top-floor);
    deck(slate,-2.07,top,0,.9,.02,2*eave+.03,.06);
    deck(0x778284,-2.06,top+.02,0,.84,.02,2*eave-.06,.05);
    const end=wall(shed[0],shed[1],3);
    for (const u of [.06,.53]) {
      plate(ink,end,u,u+.41,.01,.88,.004);
      plate(0x616b6f,end,u+.03,u+.38,.02,.81,.009);
      for (let i=1;i<=10;i++) plate(0x879296,end,u+.03,u+.38,i*.074-.007,i*.074+.007,.013);
      plate(silver,end,u+.012,u+.398,.83,.875,.018);
    }
    for (const s of sides) {
      const on=side(shed,0,s);
      plate(slate,on,.62,.67,.04,.5,.003);
      plate(0x909b9f,on,.626,.664,.07,.47,.006);
      plate(ink,on,.2,.44,.55,.8,.004);
      for (let j=0;j<4;j++) plate(slate,on,.21,.43,.57+j*.058,.6+j*.058,.008);
      for (let i=0;i<4;i++) {
        const x=-2.331+i*.131;
        deck(slate,x,top+.04,s*.42,.079,.012,.191,.01);
        for (const dx of [-.022,0,.022]) deck(silver,x+dx,top+.052,s*.42,.007,.006,.14);
      }
      rail([[-2.44,top+.04,s*(eave-.05)],[-1.72,top+.04,s*(eave-.05)]],.057);
      // Deck-edge nets in place of rails, and the painted edge of the landing area.
      const xs=[-3.93,-3.6,-3.3,-3,-2.68];
      const inner=xs.map(x=>[x,floor-.004,s*(halfDeck(x)-.01)]);
      const outer=xs.map(x=>[x,floor+.02,s*(halfDeck(x)+.075)]);
      for (let i=0;i<xs.length;i++) {
        rod(slate,inner[i],outer[i],.006,4);
        if (!i) continue;
        rod(slate,outer[i-1],outer[i],.007,4);
        rod(0x64737b,between(inner[i-1],outer[i-1],.5),between(inner[i],outer[i],.5),.004,4);
        const line=j=>[xs[j],floor+.012,s*(halfDeck(xs[j])-.1)];
        const p=line(i-1), q=line(i);
        face(0xbfc4c0,p,q,[q[0],q[1],q[2]-s*.022],[p[0],p[1],p[2]-s*.022]);
      }
    }
    closeIn(-1.83,top+.04,-1);
    // Touchdown circle, line-up line and the hangar threshold, a little
    // above the nonslip coating so neither surface flickers.
    const y=floor+.012, paint=0xbfc4c0, cx=-3.3, rx=.26, rz=rx*1.5;
    for (let i=0;i<32;i++) {
      const a=i*Math.PI/16, b=(i+1)*Math.PI/16;
      const ring=(angle,r)=>[cx+rx*r*Math.cos(angle),y,rz*r*Math.sin(angle)];
      face(paint,ring(a,1),ring(b,1),ring(b,.87),ring(a,.87));
    }
    face(paint,[-3.92,y,-.013],[-2.72,y,-.013],[-2.72,y,.013],[-3.92,y,.013]);
    face(paint,[-2.72,y,-.6],[-2.695,y,-.6],[-2.695,y,.6],[-2.72,y,.6]);
    for (const s of sides) bitts(-3.6,floor,s*(halfDeck(-3.6)-.1));
  } else {
    closeIn(A.aft+.26,base,-1);
    // Ember has an open afterdeck. Two orange tenders are slung in
    // white davits on either side of a slatted steel walkway.
    deck(slate,-2.134,floor+.004,0,.945,.034,.297,.026);
    for(let i=0;i<22;i++)deck(0x768287,-2.565+i*.041,floor+.038,0,.025,.006,.268);
    for(const s of sides){
      const z=s*.332;
      for (const x of [-2.38,-1.95]) deck(ink,x,floor,z,.05,.1,.2,.01,0,-.01);
      // Pointed tenders with a flared collar round a dark cockpit.
      const boat=(y,k)=>[[-.353,-.105],[-.353,.105],[.16,.124],[.3,.066],[.37,0],[.3,-.066],[.16,-.124]]
        .map(([x,w])=>[-2.164+x*k,y,z+w*k]);
      join(0xcd5325,boat(floor+.143,.8),boat(floor+.226,1));
      cap(0xcd5325,boat(floor+.143,.8));
      join(0xcd5325,boat(floor+.226,1),boat(floor+.226,.84));
      cap(0x4d504f,boat(floor+.222,.84));
      deck(cream,-2.086,floor+.239,z,.19,.078,.145,.026,-.012,-.014);
      deck(0x294052,-2.098,floor+.317,z,.16,.044,.125,.018,-.008,-.006);
      deck(cream,-2.106,floor+.361,z,.172,.011,.133,.018);
      for(const x of [-2.391,-1.945]){
        const arm=[x,floor+.452,s*.143];
        rod(silver,[x,floor,s*.129],arm,.025,8);
        rod(cream,arm,[x,floor+.426,z],.021,8);
        rod(ink,[x,floor+.426,z],[x,floor+.239,z],.006);
        deck(0xb8c0bb,x,floor+.235,z,.034,.012,.223);
      }
      for (const x of [-3.64,-3.0]) bitts(x,floor,s*(halfDeck(x)-.1));
    }
    // After capstan and a flush hatch on the quarterdeck.
    rod(slate,[-3.72,floor,0],[-3.72,floor+.055,0],.036,8);
    rod(0x7c898e,[-3.72,floor+.055,0],[-3.72,floor+.068,0],.045,8);
  }

  // Vertical-launch cells: a low coaming with a grid of hatch lids.
  const [c0,c1,cz,nx,nz]=A.cells, cy=deckY(c0)-.01, ch=deckY(c1)+.04-cy;
  deck(slate,(c0+c1)/2,cy,0,c1-c0,ch,2*cz,.02);
  deck(ink,(c0+c1)/2,cy+ch,0,c1-c0-.03,.006,2*cz-.03);
  for (let i=0;i<nx;i++) for (let j=0;j<nz;j++) {
    const l=(c1-c0-.05)/nx, w=(2*cz-.05)/nz;
    deck((i+j)%2 ? 0x8e999d : 0x86929a,c0+.025+l*(i+.5),cy+ch+.006,-cz+.025+w*(j+.5),l*.82,.01,w*.82);
  }
  // Gun: a barbette and a slab-sided shield, raked back from the barrel.
  const gx=A.gun, gy=deckY(gx)-.01, paint=large ? 0x98a4a6 : 0xc0c6ca;
  const round=Array.from({length:10},(_,i)=>{
    const a=(i+.5)*Math.PI/5;
    return [gx+.2*size*Math.cos(a),.27*size*Math.sin(a)];
  });
  join(slate,round.map(([x,z])=>[x,gy,z]),round.map(([x,z])=>[x,gy+.05,z]));
  cap(ink,round.map(([x,z])=>[x,gy+.05,z]));
  const shield=(y,h)=>[y,h.map(([x,z])=>[gx+x*size,z*size])];
  tower(paint,[shield(gy+.05,[[-.2,.13],[-.09,.24],[.1,.24],[.22,.09]]),
    shield(gy+.05+.21*size,[[-.15,.07],[-.07,.13],[.02,.13],[.07,.05]])],paint);
  const bore=t=>[gx+t*size,gy+.05+(.105+.07*t)*size,0];
  rod(paint,bore(.08),bore(.36),.036*size,10);
  rod(0x68737a,bore(.35),bore(.8),.02*size,10);
  // Forecastle: breakwater, twin capstans, cables to the hawse and a jackstaff.
  for (const s of sides) {
    const a=[3.14,deckY(3.14),0], b=[2.97,deckY(2.97),s*(halfDeck(2.97)-.09)];
    face(skin,a,b,lift(b,.07),lift(a,.085));
    const y=deckY(3.42);
    rod(slate,[3.42,y,s*.1],[3.42,y+.05,s*.1],.034,8);
    rod(0x7c898e,[3.42,y+.05,s*.1],[3.42,y+.062,s*.1],.042,8);
    rod(ink,[3.42,y+.02,s*.1],[3.68,deckY(3.68)+.012,s*.06],.011,4);
    for (const x of [2.2,3.05]) bitts(x,deckY(x),s*(halfDeck(x)-.1));
  }
  rod(silver,[3.9,deckY(3.9),0],[3.9,deckY(3.9)+.2,0],.006,4);
  lights.rod(0xf2ead8,[-3.96,floor+.105,0],[-3.96,floor+.125,0],.012);
  lamps.push([-3.96,floor+.12,0,1,.86,.66,.09]);
  // The centre of the glazing band, its sill and the deck below it.
  return {x:(w0+w1)/2+.08,sill,base,pools:large ? [[-3.3,0,.75,.3]] : [[-2.16,0,.55,.4]]};
}

// Civilian fit: a white three-tier deckhouse with open side decks, bridge
// wings, a funnel and a pole mast. The afterdeck is left clear for work gear.
function civilFit({hull,lights,lamps,large,skin,accent,floor,beam,profile,rail,gunwale,tower,wall,plate,bitts,pennant,point,halfDeck,deckY}) {
  const {face,deck,rod}=hull;
  const white=0xd9dad2, trim=0x9a4a3f, deckPaint=0x4d585c;
  const base=floor+(large ? .277 : .211), second=base+(large ? .22 : .175);
  const sill=second+.068, head=sill+.094, roof=head+.045;
  const peak=large ? 2.386 : 1.777;
  const aft=large ? -1.5 : -1.25, front=large ? 1.72 : 1.4;
  const half=halfDeck(.5)-(large ? .2 : .17), mid=large ? -.18 : -.14;
  const side=(solid,k,s)=>mirrored(wall,solid[0],solid[1],k,s);
  const prism=(color,plan,y0,y1,top=color)=>tower(color,[[y0,plan],[y1,plan]],top);

  // Hatch covers with retaining strips, hinge pins and dog ears.
  function hatch(x,y,w,l) {
    deck(ink,x,y,0,l,.026,w,.061);
    deck(0x7c898e,x,y+.026,0,l-.024,.033,w-.024,.051,0,-.018);
    deck(slate,x,y+.059,0,l-.128,.009,w-.107,.032);
    for (const s of sides) {
      const z=s*(w/2-.062);
      for (const dx of [-.24,.24]) rod(silver,[x+dx*l-.054,y+.066,z],[x+dx*l+.054,y+.066,z],.012,7);
      deck(skin,x+s*.138*l,y+.068,0,.027,.013,w-.129);
    }
  }
  hatch(-2.412,floor,.532,.442);
  hatch(2.248,deckY(2.248)+.004,.446,.5);

  // 01 level: accommodation with a row of square windows and two doors a side.
  const house=prism(white,[[aft,half-.12],[aft+.12,half],[front-.3,half],[front,half-.34]],floor+.02,base,deckPaint);
  deck(slate,(aft+front)/2,floor,0,front-aft+.03,.022,2*half+.03,.12);
  const count=large ? 14 : 10;
  for (const s of sides) {
    const on=side(house,1,s);
    for (let i=0;i<count;i++) {
      const u=.05+i*.9/count, door=i===2 || i===count-3;
      if (door) {
        plate(slate,on,u,u+.04,.03,.86,.003);
        plate(0xc2c6bf,on,u+.005,u+.035,.06,.82,.006);
        plate(ink,on,u+.012,u+.028,.56,.72,.009);
      } else {
        plate(ink,on,u,u+.036,.48,.78,.004);
        if (i%5===1) plate(0xad8458,on,u+.004,u+.032,.52,.74,.007,lights);
      }
    }
    // Side deck rail on the 01 level and a raft canister in its cradle.
    rail([[aft+.02,base,s*(half-.03)],[mid-.02,base,s*(half-.03)]],.08);
    for (let i=0;i<2;i++) {
      const x=aft+.25+i*.16;
      deck(slate,x,base,s*(half-.1),.03,.03,.075);
      rod(0xe6e6df,[x-.05,base+.055,s*(half-.1)],[x+.05,base+.055,s*(half-.1)],.032,8);
    }
  }
  // 02 level and the wheelhouse above it, each stepped back from the one below.
  const wide=half-.07;
  const upper=prism(white,[[mid,wide-.1],[mid+.1,wide],[front-.5,wide],[front-.32,wide-.2]],base,second,deckPaint);
  const wa=front-1.2, wf=front-.5, hw=wide-.09;
  const wheel=prism(white,[[wa,hw],[wf-.16,hw],[wf,hw-.2]],second,roof,deckPaint);
  const span=roof-second, v0=(sill+.008-second)/span, v1=(head-.008-second)/span;
  function glaze(on,panes,u0,u1,lit=-1) {
    const step=(u1-u0)/panes;
    for (let i=0;i<panes;i++) {
      plate(i%3===1 ? 0x374753 : 0x233444,on,u0+step*(i+.1),u0+step*(i+.9),v0,v1);
      if (i===lit) plate(0x9c7d58,on,u0+step*(i+.18),u0+step*(i+.82),v0+.02,mix(v0,v1,.45),.007,lights);
    }
  }
  glaze(wall(wheel[0],wheel[1],2),5,.04,.96);
  glaze(wall(wheel[0],wheel[1],5),4,.1,.9);
  for (const s of sides) {
    glaze(side(wheel,1,s),2,.06,.94);
    glaze(side(wheel,0,s),4,.06,.97,2);
    const on=side(upper,1,s);
    for (let i=0;i<(large ? 7 : 5);i++) {
      const u=.08+i*.13;
      plate(ink,on,u,u+.07,.4,.76,.004);
      if (i===3) plate(0xad8458,on,u+.006,u+.064,.45,.71,.007,lights);
    }
    // Bridge wings reach just past the ship's side, with a dodger forward,
    // a rail aft, a lifebuoy and the side light.
    const tip=large ? .89 : .77, x=wf-.34, y=second;
    deck(slate,x,y-.028,s*(hw+tip)/2,.36,.028,tip-hw);
    const a=[x+.18,y,s*hw], b=[x+.18,y,s*tip], c=[x-.02,y,s*tip];
    face(white,a,b,lift(b,.085),lift(a,.085));
    face(white,b,c,lift(c,.085),lift(b,.085));
    face(slate,[x,base+.06,s*wide],[x-.1,y-.028,s*tip],[x+.1,y-.028,s*tip]);
    rail([[x-.18,y,s*(hw+.02)],[x-.18,y,s*(tip-.01)],[x-.03,y,s*(tip-.01)]],.08);
    lights.rod(s>0 ? 0x6bbaa2 : 0xd85738,lift(b,.085),lift(b,.11),.014);
    lamps.push([b[0],b[1]+.1,b[2],...(s>0 ? [.15,1,.62] : [1,.17,.09]),.11]);
    for (let i=0;i<12;i++) {
      const p=k=>[x-.12+.03*Math.cos(k*Math.PI/6),y+.045+.03*Math.sin(k*Math.PI/6),s*(tip+.004)];
      rod(i%3 ? 0xcd4b22 : 0xf8ebd9,p(i),p(i+1),.008,5);
    }
    rail([[mid+.03,second,s*(wide-.03)],[wa-.03,second,s*(wide-.03)]],.08);
  }
  rail(sides.map(s=>[mid+.03,second,s*(wide-.13)]),.08);
  // Overhanging visor and roof, with a searchlight and a magnetic compass.
  deck(slate,(wa+wf)/2+.02,roof,0,wf-wa+.1,.016,2*hw+.07,.1);
  deck(white,(wa+wf)/2+.01,roof+.016,0,wf-wa+.04,.014,2*hw+.02,.09);
  const top=roof+.03;
  rod(slate,[wf-.14,top,.2],[wf-.14,top+.06,.2],.016,6);
  rod(silver,[wf-.17,top+.075,.2],[wf-.11,top+.075,.2],.03,8);
  rod(slate,[wf-.2,top,0],[wf-.2,top+.07,0],.022,8);
  rod(0xb99a55,[wf-.2,top+.07,0],[wf-.2,top+.095,0],.03,8);

  // Pole mast with braces, two radar scanners, a signal yard and the lights.
  const mx=wa+.26, post=mx-.08;
  rod(white,[mx,top,0],[post,peak-.3,0],.03,8);
  rod(white,[post,peak-.3,0],[post,peak-.046,0],.014,6);
  rod(silver,[post,peak-.046,0],[post,peak-.015,0],.012);
  lights.rod(amber,[post,peak-.015,0],[post,peak,0],.011);
  for (const s of sides) {
    rod(white,[mx-.24,top,s*.2],[mx-.04,top+.5,0],.013,5);
    rod(silver,[post,peak-.42,s*.42],[post-.02,peak-.2,s*.42],.004,4);
    rod(ink,[post,peak-.32,0],[wf-.08,top,s*(hw-.04)],.003,4);
  }
  const mastAt=y=>mx-.08*(y-top)/(peak-.3-top);
  deck(slate,mastAt(top+.3)+.07,top+.3,0,.2,.014,.22,.03);
  deck(white,mastAt(top+.3)+.09,top+.33,0,.034,.03,.46);
  rod(slate,[mastAt(top+.3)+.09,top+.314,0],[mastAt(top+.3)+.09,top+.33,0],.02,6);
  deck(slate,mastAt(top+.52)+.06,top+.52,0,.14,.012,.16,.02);
  deck(white,mastAt(top+.52)+.07,top+.545,0,.03,.026,.3);
  rod(white,[post,peak-.42,-.42],[post,peak-.42,.42],.009,5);
  lights.rod(0xf2ead8,[mastAt(top+.62)+.04,top+.62,0],[mastAt(top+.62)+.04,top+.645,0],.012);
  lamps.push([mastAt(top+.62)+.05,top+.63,0,1,.9,.74,.14],[post,peak-.005,0,1,.59,.3,.11]);
  pennant(post,peak-.059,.342);

  // Funnel on the 01 deck abaft the bridge: white casing, a painted band
  // and a sooted top with two exhaust pipes.
  const fa=mid-.62, ff=mid-.14, fz=large ? .22 : .18;
  const flue=h=>[base+h,[[fa-.16*h,fz-.07*h],[ff-.3*h,fz-.07*h]]];
  tower([white,trim,0x2b3134],[flue(0),flue(.27),flue(.39),flue(.5)],0x1b2023);
  for (const s of sides) {
    const x=(fa+ff)/2-.12;
    rod(0x3a3f41,[x,base+.48,s*.07],[x-.04,base+.6,s*.07],.045,8);
    rod(0x0e1113,[x-.04,base+.598,s*.07],[x-.041,base+.604,s*.07],.034,8);
    // Mushroom ventilators either side of the casing.
    const vx=fa-.2, vz=s*(half-.22);
    rod(white,[vx,base,vz],[vx,base+.09,vz],.03,8);
    rod(white,[vx,base+.09,vz],[vx,base+.11,vz],.055,8);
  }

  // Foredeck: a solid bulwark round the bow, windlass, cables and a short
  // foremast for the forward masthead light.
  const bow=profile.filter(st=>st[0]>=2.5);
  for (const s of sides) {
    const crest=st=>{
      const p=point(st,s,1);
      return [p[0],p[1]+.1,p[2]*.985];
    };
    for (let i=1;i<bow.length;i++) {
      const a=bow[i-1], b=bow[i];
      face(skin,point(a,s,1),point(b,s,1),crest(b),crest(a));
      const u=crest(a), v=crest(b);
      face(0x879196,u,v,[v[0],v[1],v[2]*.95],[u[0],u[1],u[2]*.95]);
    }
    gunwale(-3.96,2.5,s);
    const y=deckY(3.05);
    rod(slate,[3.05,y+.05,s*.11],[3.05,y+.05,s*.2],.06,10);
    deck(ink,3.05,y,s*.15,.16,.05,.16);
    rod(ink,[3.1,y+.06,s*.15],[3.5,deckY(3.5)+.012,s*.07],.012,4);
    for (const x of [-3.64,-3.25,2.48,3.03]) bitts(x,deckY(x),s*(halfDeck(x)-.11-(x>3 ? .08 : 0)));
    // Painted walkway lane along each side deck.
    for (let i=1;i<profile.length;i++) {
      const line=st=>[THREE.MathUtils.clamp(st[0],-3.968,3.974),floor+st[2]+.004,s*beam*st[1]*.771];
      rod(0xb9b59e,line(profile[i-1]),line(profile[i]),.007);
    }
    // Slanted bands on the flare of the bow.
    for (const [u,color] of [[.08,accent],[.41,slate]]) {
      const mark=(v,t)=>between(point(profile[7],s,t,.004),point(profile[8],s,t,.004),v);
      face(color,mark(u,.49),mark(u+.126,.49),mark(u+.421,.75),mark(u+.295,.75));
    }
  }
  const tip=bow.at(-1);
  face(skin,point(tip,-1,1),point(tip,1,1),lift(point(tip,1,1),.1),lift(point(tip,-1,1),.1));
  rod(white,[3.3,deckY(3.3),0],[3.26,deckY(3.3)+.42,0],.014,5);
  lights.rod(0xf2ead8,[3.27,deckY(3.3)+.4,0],[3.27,deckY(3.3)+.425,0],.012);
  lamps.push([3.28,deckY(3.3)+.41,0,1,.9,.74,.11],[-3.96,floor+.13,0,1,.86,.66,.09]);
  lights.rod(0xf2ead8,[-3.96,floor+.1,0],[-3.96,floor+.125,0],.012);
  return {x:(wa+wf)/2+.05,sill,base:second,pools:[[-3.15,0,.85,1],[3,0,.5,.55]]};
}
