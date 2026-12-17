import * as THREE from 'three';
import {stencil, lampCover, landingLens, highAltitudeGear, HALE_GEAR} from './aircraft-finish.js';
import {COAT, applyLacquer} from './lacquer.js';

// Unarmed gallery models in arbitrary scene units, nose along +Z and port
// on +X. "cloud" follows the MQ-9A Reaper (20 m span, 11 m long); "mist" and
// "dusk" follow the MQ-4C Triton and RQ-4B Global Hawk (39.9 m span, 14.5 m
// long), so their span is 2.75 times their length. "graphite" and "pearl" are
// the two flying wings, the RQ-170 and the RQ-180, built by galleryWing at the
// end of this file. All shaping, inlays and paint are visual only. Nothing
// here is used by the simulation.
const tau=2*Math.PI, sides=[-1,1], lerp=THREE.MathUtils.lerp;
const ice=0xe1e4e5, chalk=0xc9caca, pewter=0x9ca4ab, shadow=0x626a72;
const charcoal=0x303843, seaGrey=0x98a2a9, aluminum=0xbec6ca;
const ink=0x19242e, rubber=0x242627;

function paintedBatch(){
  const points=[],rgb=[],triangles=[],smooth=[],coats=[];
  const shade=new THREE.Color();
  function vertex(p,color,gain=1,coat){
    points.push(...p);shade.set(color).multiplyScalar(gain);
    rgb.push(shade.r,shade.g,shade.b);
    coats.push(coat ?? (color===rubber || color===0x14181c ? COAT.rubber : null));
    return points.length/3-1;
  }
  // Build a skin from closed loops. Separate rings keep the colour breaks
  // crisp across the topcoat, belt line and lower colour. An open loop
  // leaves the two normals at a sharp trailing edge independent.
  function lathe(rows,n,fn,{reverse=false,open=false,startCap,endCap,coat}={}){
    const start=points.length/3;
    rows.forEach((r,i)=>{
      for(let j=0;j<n;j++){
        const [point,color,gain]=fn(r,tau*j/n,i,j);
        vertex(point,color,gain,coat);
        if(!i || (open && j===n-1))continue;
        const a=start+n*(i-1)+j,b=start+n*(i-1)+(j+1)%n;
        if(reverse)triangles.push(a,a+n,b,b,a+n,b+n);
        else triangles.push(a,b,a+n,b,b+n,a+n);
      }
    });
    // Close cut tips and the recess behind a rolled rim with their own
    // normals. Reusing the skin indices would pinch the rounded shoulder.
    function close(offset,colour,flip) {
      if(colour==null)return;
      const count=open?n-1:n, first=points.length/3, centre=[0,0,0];
      for(let j=0;j<count;j++) {
        const i=(offset+j)*3, p=points.slice(i,i+3);
        vertex(p,colour,1,coat);
        for(let a=0;a<3;a++) centre[a]+=p[a]/count;
      }
      const mid=vertex(centre,colour,1,coat);
      for(let j=0;j<count;j++) {
        const a=first+j,b=first+(j+1)%count;
        if(flip)triangles.push(mid,b,a);
        else triangles.push(mid,a,b);
      }
    }
    close(start,startCap,!reverse);
    close(start+(rows.length-1)*n,endCap,reverse);
  }
  function add(shape,color,p,axis,scale,coat){
    const start=points.length/3;
    if(scale)shape.scale(...scale);
    if(axis)shape.applyQuaternion(axis);
    shape.translate(...p);
    const {position,normal}=shape.attributes;
    // Preserve continuous normals across the UV split of rounded pieces.
    smooth.push([start,normal.array]);
    for(let i=0;i<position.count;i++)vertex([position.getX(i),position.getY(i),position.getZ(i)],color,1,coat);
    if(shape.index)for(const i of shape.index.array)triangles.push(start+i);
    else for(let i=0;i<position.count;i++)triangles.push(start+i);
    shape.dispose();
  }
  function seam(color,points,radius,closed=false) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
    add(new THREE.TubeGeometry(path,points.length*2,radius,6,closed),color,[0,0,0]);
  }
  function stud(color,p,r) {
    add(new THREE.SphereGeometry(r,8,4),color,p);
  }
  function ball(color,p,radii){
    add(new THREE.SphereGeometry(1,24,13),color,p,null,radii);
  }
  function rod(color,a,b,r,tip=r){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),axis=B.clone().sub(A);
    const turn=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize());
    add(new THREE.CylinderGeometry(tip,r,axis.length(),r>.014?32:14),color,A.lerp(B,.5).toArray(),turn);
  }
  // Thin paint and stepped inlays projected through the same surface
  // chart as the underlying skin. All paths wind counter-clockwise.
  function badge(chart,path,color,lift=0,curved=false) {
    const centre=path.reduce(([x,y],[u,v])=>[x+u/path.length,y+v/path.length],[0,0]);
    const first=vertex(chart(...centre,lift),color);
    const rim=path.map(([u,v])=>vertex(chart(u,v,lift),color));
    // Large painted emblems lie close to the metal. Sample the chart
    // between corners too, so a chord never disappears into the camber.
    const mid=([u,v],[a,b])=>vertex(chart((u+a)/2,(v+b)/2,lift),color);
    const half=curved ? path.map(p=>mid(centre,p)) : null;
    for(let i=0;i<path.length;i++) {
      const j=(i+1)%path.length;
      if(curved) {
        const m=mid(path[i],path[j]);
        triangles.push(first,half[i],half[j],half[i],rim[i],m,half[i],m,half[j],half[j],m,rim[j]);
      }else triangles.push(first,rim[i],rim[j]);
    }
  }
  function stripe(chart,path,color,width,lift=0) {
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[a,b]=path[i],x=a-u,y=b-v;
      const d=Math.hypot(x,y),r=width*.5/d,steps=Math.ceil(d/.028);
      const pt=(t,s)=>vertex(chart(u+x*t+s*y*r,v+y*t-s*x*r,lift),color);
      for(let j=0;j<=steps;j++){
        const p=pt(j/steps,1);pt(j/steps,-1);
        if(j)triangles.push(p-2,p,p+1,p-2,p+1,p-1);
      }
    }
  }
  function render(root,name,tint=0xffffff,joints=1){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(triangles);geo.computeVertexNormals();
    for(const [start,normals] of smooth)geo.attributes.normal.array.set(normals,start*3);
    const trim=name==='trim-inlays';
    const base=name==='display-wheels' ? COAT.alloy : trim || name==='spinning-art' ? COAT.trim : COAT.paint;
    geo.setAttribute('coat',new THREE.BufferAttribute(Uint8Array.from(coats,c=>c??base),1));
    const mat=new THREE.MeshStandardMaterial({color:tint,metalness:trim ? .18 : .045,roughness:trim ? .48 : .62,
      vertexColors:true,side:THREE.DoubleSide});
    applyLacquer(mat,{joints});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);return mesh;
  }
  return {lathe,ball,rod,render,add,seam,stud,badge,stripe,get count(){return triangles.length;}};
}

// A thin gasket and a teardrop cover set into the swept tip. Keep the
// lens and its bezel separate so the glint never bleeds into the paint.
function tipLight(root,trim,side,position,w,l,h) {
  const lens=side>0?0x775755:0x526964;
  const shape=([r,level,paint,gain],a)=>{
    const v=Math.sin(a), x=r*w*Math.cos(a)*(1-.246*v), s=r*l*v*(1+.223*v);
    return [position(x,s,h*level),paint,gain];
  };
  if(side<0) root.userData.wingLight=position(0,0,h*1.063);
  trim.lathe([[1.534,-.2,shadow],[1.495,.029,seaGrey],[1.211,.122,pewter],
    [1.076,.134,charcoal],[1,.191,ink]],22,shape);
  trim.lathe([[1,.191,lens,.513],[.947,.452,lens,.721],[.866,.678,lens,.89],
    [.61,.924,lens,1.16],[.23,.989,lens,1.24]],22,shape,{coat:COAT.glass,endCap:lens});
}

// Low beacon and tail glazing follow the dorsal curve. Pitch each seat
// along the surface of the pod, or the aft ramp on the flying wings.
function dorsalLights(root, trim, unit, tail, crown) {
  const add=(shape,colour,coat)=>trim.add(shape,colour,[0,0,0],null,null,coat);
  function mount([y,z,slope],radii,tint) {
    return lampCover(add,[0,y,z],radii.map(r=>unit*r),tint,-Math.atan(slope));
  }
  root.userData.tailLight=mount(tail,[.042,.047,.079],0xd2d2c3);
  root.userData.beacon=mount(crown,[.059,.059,.086],0x805451);
}

function roundel(batch,chart,r,unit,navy=charcoal,light=aluminum) {
  const place=(x,y,d)=>chart(x*r,y*r,unit*(.0032+1.72*d));
  for(const side of sides){
    for(const [span,h,color,d] of [[1.92,.418,navy,.0017],[1.754,.261,light,.0022],[1.756,.093,shadow,.0027]]){
      const left=side>0 ? .78 : -span,right=side>0 ? span : -.78;
      batch.badge(place,[[left,-h],[right,-h],[right,h],[left,h]],color,d,true);
    }
  }
  const radial=n=>Array.from({length:n},(_,i)=>{
    const a=tau*i/n,t=n===10 ? (i%2 ? .347 : .869) : 1;
    return [-Math.sin(a)*t,Math.cos(a)*t];
  });
  batch.badge(place,radial(28),navy,.0031,true);
  batch.badge(place,radial(10),light,.0047,true);
}

function samples(rows,n){
  // Interpolate a hand-drawn outline without overshooting narrow radii.
  const result=[];
  for(let i=0;i<rows.length-1;i++){
    for(let j=0;j<n;j++){
      const t=j/n;
      result.push(rows[i].map((v,k)=>{
        const w=rows[i+1][k];
        const a=v-(rows[i-1]?.[k]??v), b=w-v, c=(rows[i+2]?.[k]??w)-w;
        const slope=(x,y)=>x*y<=0?0:2*x*y/(x+y);
        return lerp(v,w,t*t*(3-2*t))+t*(1-t)*((1-t)*slope(a,b)-t*slope(b,c));
      }));
    }
  }
  result.push(rows.at(-1));
  return result;
}

function sectionAt(rows,value) {
  let j=1;
  while(j<rows.length-1 && rows[j][0]<value) j++;
  const a=rows[j-1], b=rows[j], t=THREE.MathUtils.clamp((value-a[0])/(b[0]-a[0]),0,1);
  return a.map((v,k)=>lerp(v,b[k],t));
}

export function galleryAircraft(style,id){
  const dusk=style==='dusk', marine=style==='mist'||dusk;
  const root=new THREE.Group();root.name='blue-miniature';
  const skin=paintedBatch(),wing=paintedBatch(),trim=paintedBatch();
  const unit=marine ? .1229 : .2099;
  const upper=dusk?0x647481:marine?ice:0xc6c9cd, belly=dusk?0x465868:marine?0x475d71:0x6e7983;
  // Each slit has a recessed shadow, a sloping blade and a return that
  // sits flush against the curve, including at the rounded corners.
  function louvres(side,point,first,spacing,width,low,high,lean) {
    const rows=[[-.49,.00043,charcoal],[-.362,.00073,ink],[-.177,.00128,shadow],
      [.091,.00203,pewter],[.22,.00207,aluminum],[.44,.00032,shadow]];
    for(let i=0;i<7;i++) {
      const z=first+i*spacing;
      trim.lathe(rows,7,([u,r,paint],_,k,j)=>{
        const v=j/6, end=j===0||j===6, edge=end?.682:1;
        const a=lerp(low,high,v);
        return [point(z+u*width*edge-lean*v,a,r*edge),paint,end?.74:1];
      },{open:true,reverse:side<0});
    }
  }
  // The lacquer shader supplies the fine panel joins on the continuous skin.
  function shell(profile,top,base){
    const steps=samples(profile,marine?6:7);
    const nacelle=profile[0][2]>.1;
    const crownSweep=nacelle ? .036 : 0;
    // The naval scheme dips around the tail and climbs toward the chin.
    // Reparameterise each section so the paint edge is a smooth sweep,
    // while every ring stays on its original elliptical profile.
    const curve=z=>dusk ? .06-.113*Math.exp(-((z-.39)**2)*9) :
      .119*Math.sin(5*z-.59)-.325*Math.exp(-((z+.461)**2)*17)+.176*Math.exp(-((z-.83)**2)*132);
    // The shoulders under the high dorsal housing are part of the same
    // casting as the fuselage. Ease the upper half into a fuller arc
    // there, returning to round sections on the tailcone and forebody.
    const power=z=>marine&&!nacelle ? 1-.317*THREE.MathUtils.smoothstep(-z,.354,.469)*
      (1-THREE.MathUtils.smoothstep(-z,.759,.895)) : 1;
    // Below the colour break the forward fuselage has shallow chamfered
    // sides and a flatter belly. The same contour locates the trim below.
    function contour([z,w,y,a,b],angle,lift=0) {
      let u=Math.cos(angle),v=Math.sin(angle);
      if(marine && v>0) {
        const p=power(z);
        u=Math.sign(u)*Math.abs(u)**p;
        v=v**p;
      }else if(!marine && v<0) {
        const nose=THREE.MathUtils.smoothstep(z,.328,.856);
        const q=Math.atan2(-v,Math.abs(u))*2/Math.PI;
        u=lerp(u,Math.sign(u)*(1-.773*q-.227*q**5),nose);
        v=lerp(v,-q*(2-q),nose);
      }
      const setback=crownSweep*v*THREE.MathUtils.smoothstep(z,-.461,profile.at(-1)[0]);
      return [(w+lift)*u,y+(lift+(v<0?b:a))*v,z-setback];
    }
    const angles=Array.from({length:64},(_,i)=>i*tau/64);
    angles.push(.009,Math.PI-.009,Math.PI+.009,tau-.009);
    angles.sort((a,b)=>a-b);
    // The light belly stripe fades into the dark chin before the final
    // stations. Carrying it to the very tip pinches it into a white wedge.
    const bellyPaint=marine&&!nacelle&&!dusk ? steps.map(([z])=>new THREE.Color(base)
      .lerp(new THREE.Color(0xa3b0b8),THREE.MathUtils.smoothstep(z,-.71,-.39)*
        (1-THREE.MathUtils.smoothstep(z,.528,.742)))) : null;
    skin.lathe(steps,nacelle ? 48 : angles.length,(row,angle,i,j)=>{
      if(!nacelle) angle=angles[j];
      const band=marine&&!nacelle, original=Math.sin(angle);
      const phi=band ? angle+Math.cos(angle)*curve(row[0]) : angle;
      let c=original<-.004?base:top;
      if(bellyPaint && original<-.79) c=bellyPaint[i];
      return [contour(row,phi),c,1-.045*Math.exp(-Math.abs(original)*7)];
    },nacelle ? {} : {startCap:base,endCap:top});
    // Sample the very same cross-sections for raised hatch rims, flush
    // glazing, stencil paint and fasteners. They follow both sides of the
    // compound curve around the beak, including in a close, low look.
    const profileAt=z=>sectionAt(steps,z);
    const rings=nacelle?[-.83,-.72,-.495,-.361]:
      marine?[-.69,-.31,.158,.48,.591,.821]:[-1,-.61,-.36,-.031,.435,.94];
    for(const z of rings){
      // Shallow recess bordered by a rolled lip.
      trim.lathe([[-.003,.0005],[-.001,.001],[.001,.0006],[.003,.0012]],52,([d,r],a,i)=>{
        return [contour(profileAt(z+d),a,r),i===1?shadow:i===2?pewter:Math.sin(a)<0?base:top];
      });
    }
    for(const side of sides){
      const point=(z,a,lift=.0012)=>{
        const p=contour(profileAt(z),a,lift);
        p[0]*=side;
        return p;
      };
      if(nacelle){
        louvres(side,point,-.699,.014,.0072,.049,.39,.006);
        continue;
      }
      const fastener=(z,a,r,outer,inner)=>{
        const [,w,,high,low]=profileAt(z);
        const ry=Math.hypot(w*Math.sin(a),(a>0?high:low)*Math.cos(a));
        const cap=(x,y,d)=>point(z-side*x,a+y/ry,d);
        const rim=size=>Array.from({length:10},(_,i)=>[size*Math.cos(i*tau/10),size*Math.sin(i*tau/10)]);
        trim.badge(cap,rim(r),outer,.00144);
        trim.badge(cap,rim(r*.609),inner,.00175);
      };
      const hatch=(z,a,l,h)=>{
        const [,w]=profileAt(z);
        const panel=(u,v,d)=>point(z+u*.5,a+v/(2*w),d);
        const outline=[[.1,0],[.87,0],[1,.18],[1,.84],[.89,1],[.11,1],[0,.85],[0,.18],[.1,0]];
        trim.stripe(panel,outline.map(([u,v])=>[u*l*2,v*h*w*2]),shadow,.0036,.00102);
        for(const u of [.09,.9])for(const v of [.16,.5,.85])fastener(z+u*l,a+v*h,.0021,shadow,pewter);
        const handle=(u,v,d)=>point(z+l*(.215+u),a+h*(.618+v),d);
        trim.badge(handle,[[-.094,0],[-.069,-.077],[.066,-.077],[.094,0],[.066,.077],[-.069,.077]],shadow,.0009);
        trim.stripe(handle,[[-.064,.002],[.061,.002]],ink,.066,.00147);
      };
      if(marine){
        // The rounded lip on the cheek sits just below the forward hump.
        const panel=(u,v,d)=>point(.711-side*u,(dusk ? 0 : -.033)+v/.099,.00078+d);
        const outline=samples([[-.101,-.008,-.002],[-.093,-.018,.008],[-.063,-.025,.017],
          [.053,-.025,.019],[.094,-.016,.005],[.104,-.008,-.002]],4);
        // Drape the paint over the cheek instead of spanning this convex
        // arc with a flat polygon. Keep the perimeter on the same chart.
        if(dusk)trim.lathe(outline,7,([u,lo,hi],_,i,j)=>
          [panel(u,lerp(lo,hi,j/6),.00027),0x404f5c],{reverse:true,open:true});
        const loop=outline.map(([u,lo])=>[u,lo]).concat(outline.map(([u,,hi])=>[u,hi]).reverse());
        trim.stripe(panel,[...loop,loop[0]],dusk?charcoal:shadow,.0014,.00078);
        for(const [du,dv] of [[-.084,-.012],[-.071,.009],[.086,-.009],[.073,.001]]) {
          fastener(.711-side*du,(dusk?0:-.033)+dv/.099,.00183,shadow,aluminum);
        }
        const stencilAt=(u,v,d)=>point(.578-side*u,v/.083,d);
        trim.badge(stencilAt,[[0,.01],[-.009,-.007],[.009,-.007]],0xb7aa8e,.0021);
        trim.badge(stencilAt,[[0,.006],[-.005,-.005],[.005,-.005]],charcoal,.0027);
        for(const f of [.377,.46,.539])fastener(f,-.42,.00188,shadow,pewter);
      }else{
        hatch(.49,.06,.172,.54);
        hatch(-.52,.12,.117,.59);
        const mark=(u,v,d)=>point(-.209-side*u,.306+v/.091,d);
        roundel(trim,mark,.024,unit);
      }
      hatch(.016,-.78,.133,.46);
      const label=(text,z,a,h,paint)=>{
        const [,w]=profileAt(z);
        trim.add(stencil(text,h,(du,dv)=>point(z-side*du,a+dv/w,.00136)),paint,[0,0,0]);
      };
      label(dusk?'U.S. AIR FORCE':marine?'NAVY':'U.S. AIR FORCE',marine?.319:.266,.31,marine?.02:.021,dusk?ink:charcoal);
      if(!marine)label('009',.878,.135,.018,shadow);
      // Tiny paired static ports on the nose.
      for(const z of marine?[.496,.525]:[.694,.72]) {
        fastener(z,.057,.0039,charcoal,dusk?pewter:aluminum);
      }
    }
    return (z,h)=>{
      const [,w,y,a,b]=profileAt(z), p=h>y?power(z):1;
      const f=Math.abs(h-y)/(h>y?a:b);
      return w*Math.max(0,1-f**(2/p))**(p/2);
    };
  }
  if(marine){
    // A slender fuselage under a bulbous satellite-antenna fairing. The
    // Triton's nose is a little finer and its belly a little deeper.
    const widthAt=shell(dusk ? [
      [-.905,.001,.03,.002,.002],[-.87,.032,.029,.052,.028],
      [-.813,.053,.025,.072,.042],[-.684,.075,.019,.106,.053],[-.527,.082,.013,.12,.069],
      [-.446,.083,.012,.104,.073],[-.399,.084,.01,.084,.075],[-.354,.085,.009,.077,.077],
      [-.1,.092,.004,.082,.088],[.15,.096,.004,.088,.094],
      [.33,.098,.006,.1,.098],[.47,.102,.01,.135,.1],[.6,.106,.012,.166,.102],
      [.69,.104,.012,.164,.1],[.77,.094,.011,.142,.094],[.83,.072,.008,.098,.076],
      [.865,.04,.006,.05,.044],[.88,.001,.006,.001,.002]
    ] : [[-.905,.002,.03,.002,.003],[-.868,.036,.026,.056,.032],
      [-.816,.056,.023,.074,.044],[-.687,.077,.017,.11,.056],[-.521,.085,.012,.121,.076],
      [-.448,.087,.011,.108,.079],[-.399,.088,.009,.087,.08],[-.36,.088,.008,.08,.08],[.1,.098,.004,.088,.098],[.32,.102,.008,.1,.106],
      [.48,.106,.012,.14,.11],[.6,.108,.014,.168,.112],[.7,.104,.013,.16,.106],
      [.78,.09,.01,.128,.094],[.84,.062,.008,.078,.07],[.87,.03,.008,.034,.036],
      [.885,.001,.01,.001,.002]],upper,belly);
    // The intake lip turns back inside a genuinely recessed opening. A
    // short fan behind the rim and a tapered tail pipe are visible from
    // opposite ends. Both share the main painted batches with the housing.
    const front=dusk ? -.291 : -.286, rear=dusk ? -.905 : -.9;
    const y=dusk ? .155 : .158, radius=dusk ? .074 : .076;
    const top=dusk ? .059 : .061, bottom=.053;
    shell(dusk ? [
      [rear,.052,.136,.05,.048],[-.84,.066,.134,.068,.064],
      [-.7,.078,.13,.08,.08],[-.52,.082,.135,.079,.078],[-.441,.081,.141,.073,.073],
      [-.378,.078,.149,.065,.061],
      [front,radius,y,top,bottom]
    ] : [[rear,.054,.138,.05,.048],[-.83,.07,.136,.07,.064],
      [-.68,.082,.132,.084,.082],[-.5,.085,.136,.082,.081],[-.445,.084,.143,.076,.074],
      [-.373,.08,.154,.065,.061],
      [front,radius,y,top,bottom]],dusk?0x73818c:0xd3d7d8,dusk?shadow:pewter);
    // The upper lip slopes back. The lower lip projects over a narrow
    // gap, with enough room behind the whole ring for the recessed fan.
    const rim=(r,a,z,sweep=0)=>[r*radius*Math.cos(a),y+r*(Math.sin(a)>0?top:bottom)*Math.sin(a),
      front+z-.036*sweep*r*Math.sin(a)];
    trim.lathe([[0,1,1],[.004,.975,1],[.006,.94,1],[.006,.885,.97],[.001,.852,.95],
      [-.023,.83,.82],[-.051,.82,.5],[-.079,.821,.193],[-.096,.823,0],[-.114,.768,0],[-.125,.056,0]],
      48,([z,r,sweep],a,i)=>[rim(r,a,z,sweep),i<2?upper:i<4?aluminum:i<5?shadow:i<6?charcoal:ink],{endCap:ink});
    // Broad roots, swept blades and a thin highlight along each lip.
    for(let i=0;i<19;i++){
      const start=tau*i/19;
      const sections=[[0,.0003,shadow],[.023,.00008,pewter],[.048,0,shadow],
        [.091,.0018,charcoal],[.213,.007,ink],[.276,.009,ink]];
      trim.lathe([.162,.334,.493,.659,.807],sections.length,(r,_,j,n)=>{
        const [offset,depth,colour]=sections[n];
        const a=start+.45*r*r+offset;
        return [rim(r,a,-.083-depth-.004*r),colour];
      },{reverse:true,open:true});
    }
    trim.lathe([[-.112,.172],[-.088,.176],[-.077,.139],[-.068,.097],[-.063,.049],[-.062,.007]],22,
      ([z,r],a,i)=>[rim(r,a,z),i<2?shadow:charcoal],{endCap:charcoal});
    const aftY=dusk ? .136 : .138, aftW=dusk ? .052 : .054;
    trim.lathe([[0,1],[-.004,.96],[-.011,.909],[-.017,.808],[-.016,.712],
      [-.011,.696],[.014,.692],[.018,.062]],48,([z,r],a,i)=>
      [[aftW*r*Math.cos(a),aftY+(Math.sin(a)>0 ? .05 : .048)*r*Math.sin(a),rear+z],
        i===0?pewter:i===2?0x423e3c:i<4?shadow:i===4?aluminum:ink],{reverse:true,endCap:ink});
    const rounded=t=>Math.sign(t)*Math.abs(t)**.668;
    for(const side of sides) {
      const sideWall=(u,v,d)=>{
        const z=-.516-u*side,y=.065+v;
        return [side*(widthAt(z,y)+d),y,z];
      };
      roundel(trim,sideWall,.032,unit,dusk?ink:0x334351,dusk?pewter:ice);
      const path=[[-.139,-.037],[-.086,-.038],[0,-.038],[.123,-.036]];
      trim.stripe(sideWall,path,dusk?shadow:pewter,.0023,.00131);
      for(const u of [-.115,-.083,.09,.124]) {
        const circle=r=>Array.from({length:9},(_,i)=>[u+r*Math.cos(tau*i/9),-.028+r*Math.sin(tau*i/9)]);
        trim.badge(sideWall,circle(.002),shadow,.00097);
        trim.badge(sideWall,circle(.0011),pewter,.00141);
      }
    }
    if(dusk){
      // The long ventral fairing tapers gently into the underside.
      skin.ball(belly,[0,-.086,.2],[.052,.034,.27]);
    }else{
      // The Triton's belly radome and the small turret under its chin.
      const blister=[[.163,.002,.001],[.175,.043,.023],[.199,.071,.036],
        [.226,.084,.046],[.294,.088,.05],[.328,.081,.044],[.361,.056,.03],[.371,.004,.002]];
      skin.lathe(samples(blister,3),32,([z,w,h],a)=>{
        const t=Math.sin(a);
        return [[w*rounded(Math.cos(a)),-.094+h*rounded(t),z],t<-.617?0xd7dada:pewter];
      },{startCap:pewter,endCap:pewter});
      for(const [z,w,h] of [[.226,.084,.046],[.294,.088,.05]]) {
        trim.lathe([z-.001,z+.001],28,(u,a)=>[[(w+.0008)*rounded(Math.cos(a)),
          -.094+(h+.0008)*rounded(Math.sin(a)),u],shadow]);
      }
      // A shallow cast rim and grey-painted swivel leave only a small
      // patch of dark glass under the front of the nose.
      trim.lathe([[-.136,.001],[-.135,.009],[-.13,.019],[-.121,.027],[-.111,.03],
        [-.099,.029],[-.098,.03],[-.095,.031],[-.091,.031],[-.086,.029],[-.082,.023],[-.073,.022]],
        28,([v,r],a,i)=>[[r*Math.cos(a),v,.735+r*Math.sin(a)],
          i<3 ? charcoal : i<5 ? 0x75828b : i===6||i===9 ? shadow : aluminum],{reverse:true,startCap:charcoal});
      trim.add(new THREE.TorusGeometry(.0126,.0021,7,22),shadow,[0,-.112,.762]);
      trim.add(new THREE.SphereGeometry(1,16,8),0x233746,[0,-.112,.762],null,[.011,.011,.005],COAT.glass);
      trim.stud(0x92acbb,[-.003,-.108,.766],.0022);
      for(const side of sides) trim.stud(pewter,[.029*side,-.105,.735],.0044);
    }
    // Blade aerials along the spine.
    for(const z of dusk?[.2,-.05]:[.26,.02,-.16])trim.rod(shadow,[0,.082,z],[0,.118,z-.022],.006,.003);
  }else{
    shell([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],
      [-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],
      [.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.174,.106],
      [.839,.104,.004,.177,.096],[.95,.094,.005,.148,.086],[1.047,.077,.007,.101,.073],
      [1.102,.047,.008,.049,.036],[1.127,.021,.009,.015,.011],[1.134,.002,.011,.002,.003]],upper,belly);
    // A low, divided intake in the top of the pusher cowling. Carry the
    // lip around into a dark recess and blend the aft end into the skin.
    const pod=[[-.966,.006,.116,.006],[-.911,.03,.119,.023],
      [-.853,.045,.124,.035],[-.783,.052,.127,.047],[-.706,.052,.131,.052],
      [-.666,.048,.138,.044],[-.646,.043,.146,.036]];
    const shape=t=>Math.sign(t)*Math.abs(t)**.81;
    skin.lathe(samples(pod,4),32,([z,w,y,r],a)=>
      [[w*shape(Math.cos(a)),y+r*shape(Math.sin(a)),z],aluminum],{startCap:aluminum});
    trim.lathe([[-.646,.043,.036],[-.638,.041,.034],[-.634,.036,.029],
      [-.637,.033,.026],[-.654,.032,.024],[-.67,.001,.002]],32,
      ([z,w,r],a,i)=>[[w*shape(Math.cos(a)),.146+r*shape(Math.sin(a)),z],i<3?chalk:ink],{endCap:ink});
    trim.rod(pewter,[0,.118,-.636],[0,.17,-.636],.0026);
    trim.badge((u,v)=>[u,.183-v*.102,-.69-v],
      [[-.019,-.015],[.019,-.015],[0,.034]],charcoal);
    trim.seam(pewter,[[-.041,.123,-.651],[-.044,.151,-.652],[-.033,.177,-.661],
      [0,.183,-.673],[.033,.177,-.661],[.044,.151,-.652],[.041,.123,-.651]],.0017);
    // Tapered hub, a contrasting gasket and a bright forward collar.
    trim.rod(ink,[0,.027,-1.076],[0,.027,-1.18],.048,.031);
    const cap=[[-1.254,.002],[-1.243,.014],[-1.222,.026],[-1.194,.039],
      [-1.17,.045],[-1.161,.0445],[-1.156,.043],[-1.152,.044],[-1.145,.042]];
    trim.lathe(cap,36,([z,r],a,i)=>[[r*Math.cos(a),.027+r*Math.sin(a),z],
      i===6?shadow:i<2?pewter:i<4?0xb7b6b0:aluminum],{startCap:pewter});
    trim.rod(0x747875,[0,.012,1.08],[0,.012,1.216],.005,.0016);
    // The recessed glazed face has a broad satin-painted bezel. A dark
    // central mask and concentric reflections read even in a close still.
    trim.rod(pewter,[0,-.081,.8],[0,-.111,.8],.036);
    const face=(x,v,z)=>[x,-.136+.985*v-.174*(z-.8),.8+.174*v+.985*(z-.8)];
    const bezel=[[.75,.002,shadow],[.752,.014,pewter],[.757,.026,pewter],
      [.766,.036,pewter],[.777,.044,pewter],[.789,.049,pewter],[.8,.05,pewter],
      [.812,.048,pewter],[.826,.043,pewter],[.834,.038,aluminum],[.839,.036,aluminum],
      [.842,.033,shadow],[.84,.031,ink],[.838,.03,ink]];
    trim.lathe(bezel,32,([z,r,c],a)=>[face(r*Math.cos(a),r*Math.sin(a),z),c],
      {startCap:shadow,endCap:ink});
    const pane=(u,v,w,glass)=>{
      const rim=([r,z,paint],a)=>[face(u+r*w*Math.cos(a),v+r*w*Math.sin(a),z),paint];
      trim.lathe([[1.083,.837,shadow],[1.028,.841,pewter],[.935,.842,aluminum],
        [.872,.841,ink]],20,rim);
      trim.lathe([[.872,.841,ink],[.757,.842,glass],[.489,.844,glass]],
        20,rim,{endCap:glass,coat:COAT.glass});
    };
    pane(-.0041,-.0059,.017,0x14323e);
    pane(.014,.0117,.0068,0x26343f);
    trim.badge((x,y)=>face(x,y,.839),[[-.015,.012],[.003,.014],
      [.002,.021],[-.012,.02]],0x66797d);
    for(let i=0;i<8;i++) {
      const a=tau*i/8;
      trim.stud(shadow,face(.032*Math.cos(a),.032*Math.sin(a),.842),.00124);
    }
    // The aft cowling has a slotted intake, two small cheek fairings and
    // paired louvres. The lips and dark recesses are visible in profile.
    for(const side of sides){
      const flare=[[-.99,.001,.003],[-.943,.014,.027],[-.87,.02,.034],
        [-.72,.017,.031],[-.678,.011,.023],[-.641,.001,.004]];
      const rows=samples(flare,4);
      trim.lathe(rows,22,([z,r,h],a)=>
        [[side*.081+r*Math.cos(a),.036+h*Math.sin(a),z],z<-.92 || z>-.72 ? pewter : shadow],
        {startCap:pewter,endCap:pewter});
      const casing=(z,a,lift)=>{
        const [,w,h]=sectionAt(rows,z);
        return [side*(.081+(w+lift)*Math.cos(a)),.036+(h+lift)*Math.sin(a),z];
      };
      louvres(side,casing,-.902,.024,.0136,-.665,.658,.009);
      // Wheel arch at the upper end of the strut.
      trim.ball(shadow,[side*.065,-.062,-.09],[.018,.012,.104]);
      trim.seam(pewter,[[-.17,-.058],[-.14,-.075],[-.085,-.078],[-.023,-.074],[.012,-.062]]
        .map(([z,y])=>[side*.073,y,z]),.0027);
    }
    // A narrow rolled collar, dark part line and two side pivots.
    trim.lathe([[-.112,.043,shadow],[-.109,.044,pewter],[-.106,.044,aluminum],
      [-.104,.042,ink],[-.102,.042,shadow],[-.1,.044,pewter],[-.096,.041,pewter]],
      32,([v,r,c],a)=>[[r*Math.cos(a),v,.8+r*Math.sin(a)],c],{reverse:true});
    for(const side of sides) trim.rod(shadow,[side*.048,-.136,.8],[side*.0503,-.136,.8],.008,.006);
    // Blade aerials on the spine and under the belly.
    for(const z of [.36,.05,-.3])trim.rod(shadow,[0,.079,z],[0,.118,z-.024],.006,.003);
    trim.rod(shadow,[0,-.078,.3],[0,-.112,.28],.006,.003);
  }

  // Cambered, continuously tapering surfaces with a dark, narrow joint along
  // the trailing inlay. A pair of extra points prevents rounded paint breaks.
  const ring=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],
    [.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],
    [.966,.46],[.995,.17],[.9993,.071],[1,0],[.9993,-.051],[.995,-.107],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],
    [.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13],[0,0]];
  // `cuts` are the spanwise ends of the flaps and ailerons: a narrow dark
  // gap across the trailing strip, between two unmarked rows on each side.
  function plane(rows,side,rot,base,cuts=[]){
    const cos=Math.cos(rot),sin=Math.sin(rot);
    const gap=.004;
    const at=d=>sectionAt(rows,d);
    const marked=rows.filter(r=>cuts.every(d=>Math.abs(r[0]-d)>2.5*gap)).map(r=>[...r,0]);
    for(const d of cuts)marked.push([...at(d-2*gap),0],[...at(d-gap),1],[...at(d+gap),1],[...at(d+2*gap),0]);
    marked.sort((p,q)=>p[0]-q[0]);
    wing.lathe(marked,ring.length,([d,y,a,b,h,cut],_,i,j)=>{
      const [u,v]=ring[j];
      const joint=(j===5||j===24)&&i>2;
      const gain=(i<2 ? .9:1)*(joint ? .73:cut&&(j<5||j>24) ? .6:j<5 ? .94:1);
      return [[side*(d*cos-h*v*sin),y+d*sin+h*v*cos,lerp(a,b,u)],base,gain];
    },{reverse:side<0,open:true,startCap:base,endCap:base});
    // Project the stencils and inspection panels onto both sides of this
    // airfoil. Coordinates here follow the span and the fraction of chord,
    // so canted tails and thin tips can reuse the very same paint chart.
    const back=ring.slice(16).reverse(), front=ring.slice(0,17);
    const deck=(s,u,top,lift=0)=>{
      const [d,y,a,b,h]=at(s),profile=top?front:back;
      const i=Math.max(1,profile.findIndex(([f])=>f>=u)),p=profile[i-1],q=profile[i];
      const t=h*lerp(p[1],q[1],(u-p[0])/(q[0]-p[0]))+(top?lift:-lift);
      return [side*(d*cos-t*sin),y+d*sin+t*cos,lerp(a,b,u)];
    };
    const chord=d=>{const [,,a,b]=at(d);return b-a;};
    if(rot===0) {
      const d=marine?2.436:2.071, span=chord(d);
      const lightAt=(u,v,h)=>deck(d+side*u,.586-v/span,true,h);
      tipLight(root,trim,side,lightAt,.0084,marine?.0138:.0224,marine?.0051:.0065);
    }
    if(rot>0){
      const onFin=(z,f,top=false)=>(u,v,d)=>deck(z+v,f+(top?1:-1)*u*side/chord(z+v),top,d);
      const finish=dusk?pewter:charcoal;
      const code=dusk?'046':marine?'169424':'009';
      const height=dusk ? .022:marine ? .014:.029;
      trim.add(stencil(code,height,(u,v)=>onFin(marine ? .178:.237,.51)(u,v,.0016)),finish,[0,0,0]);
      const end=rows.at(-1)[0];
      for(const top of [true,false]){
        const band=onFin(end-.047,.49,top);
        const w=chord(end-.036)*.453;
        trim.badge(band,[[-w,-.009],[w,-.009],[w,.009],[-w,.009]],dusk?0x806263:shadow,.0022);
        trim.stripe(band,[[-w,-.014],[w,-.014]],marine?pewter:aluminum,.003,.0024);
      }
      if(!marine){
        const fin=onFin(.318,.537);
        trim.add(stencil('AF',.033,(u,v)=>fin(u,v,.0017)),charcoal,[0,0,0]);
      }else{
        const fin=onFin(.311,.553);
        trim.add(stencil(dusk?'AF':'N',.028,(u,v)=>fin(u,v,.0018)),finish,[0,0,0]);
      }
    }
    if(!rot){
      const chart=(s,u,top=true)=>(x,y,d)=>deck(s+(top?-1:1)*side*x,u+y/chord(s),top,d);
      const port=side>0, mark=chart(marine?1.567:1.457,.617,port);
      roundel(trim,mark,marine ? .0345:.036,unit,dusk?ink:charcoal,dusk?pewter:aluminum);
      const seam=dusk?0x44505c:0x8c979e;
      for(const z of marine?[.326,.601,1.043,1.48,2.28]:[.263,.651,.994,1.322,1.928]){
        const patch=chart(z,.5), h=chord(z);
        const arc=[.14,.225,.285,.483,.679,.784,.905].map(t=>[0,(t-.5)*h]);
        trim.stripe(patch,arc,seam,.0026,.00129);
        for(const t of [.302,.627]){
          const cap=chart(z-.028,t);
          trim.badge(cap,[[-.008,-.005],[.008,-.005],[.008,.005],[-.008,.005]],pewter,.00138);
        }
      }
      for(const z of marine?[.424,.754,1.128]:[.346,.749,1.107]){
        const cap=chart(z,.59);
        trim.badge(cap,Array.from({length:14},(_,i)=>[.012*Math.cos(tau*i/14),.012*Math.sin(tau*i/14)]),
          marine?pewter:0x865e5c,.00193);
        trim.badge(cap,[[0,-.007],[.008,0],[0,.007],[-.008,0]],marine?shadow:0xa5817e,.00203);
      }
      // A long spoiler panel just ahead of the inboard flap with a thin
      // painted edge and a tiny square tab at each end.
      const a=marine ? .402:.361,b=marine ? .972:.937;
      const rect=chart((a+b)/2,.356),h=chord((a+b)/2)*.078,half=(b-a)/2;
      const rim=[[-half,-h],[0,-h],[half,-h],[half,0],[half,h],[0,h],[-half,h],[-half,0],[-half,-h]];
      trim.stripe(rect,rim,seam,.0029,.0012);
      for(const t of sides){
        const x=t*(half-.03);
        trim.badge(rect,[[x-.011,-h*.91],[x+.011,-h*.91],[x+.011,-h*.53],[x-.011,-h*.53]],shadow,.00155);
      }
      // The small hinge covers taper into the underside at both ends.
      for(const d of marine?[.38,.995,1.143,2.136]:[.364,.963,1.115,1.826]){
        trim.lathe([[.342,.0018,.0012,base],[.296,.0068,.0042,base],
          [.251,.0083,.009,shadow],[.212,.0085,.011,pewter],[.127,.0068,.011,shadow],
          [.064,.0042,.007,shadow],[.033,.0018,.0013,base]],
          10,([f,w,h,c],a)=>{
            const p=deck(d+side*w*Math.cos(a),f,false), t=Math.sin(a);
            p[1]+=t<0?t*h:.0006*t;
            return [p,c];
          },{reverse:true,startCap:base,endCap:base});
      }
    }
  }
  for(const side of sides){
    // Reaper: a straight, tapered wing set low on the fuselage. Global Hawk
    // and Triton: a very long thin wing with about six degrees of sweep.
    const shape=dusk?
      [[.04,-.052,-.115,.17,.034],[.2,-.054,-.112,.15,.03],[.6,-.05,-.118,.112,.024],
       [1.3,-.026,-.135,.04,.018],[2.1,.03,-.155,-.045,.011],[2.4,.06,-.162,-.078,.008],
       [2.44,.066,-.155,-.09,.005],[2.452,.068,-.14,-.105,.002]]:
      marine?
      [[.04,-.058,-.13,.18,.04],[.2,-.06,-.126,.158,.034],[.6,-.055,-.13,.118,.027],
       [1.3,-.03,-.146,.044,.02],[2.1,.024,-.166,-.042,.013],[2.4,.05,-.172,-.074,.009],
       [2.44,.056,-.165,-.088,.006],[2.452,.058,-.15,-.104,.002]]:
      [[.03,-.018,-.233,.177,.043],[.194,-.006,-.203,.144,.035],[.765,.014,-.156,.126,.024],
       [1.55,.048,-.118,.106,.017],[2.04,.084,-.089,.083,.012],[2.09,.091,-.08,.065,.008],[2.099,.092,-.018,-.012,.001]];
    plane(samples(shape,5),side,0,upper,marine?[.33,1.02,1.08,2.3]:[.26,.98,1.04,1.96]);
    // Ruddervators: a V of about fifty degrees on the Global Hawk and
    // Triton, and the upper pair of the Reaper's Y-tail.
    const tail=dusk?
      [[.02,.03,-.86,-.665,.022],[.12,.03,-.875,-.7,.018],[.36,.03,-.915,-.79,.011],
       [.44,.03,-.928,-.825,.007],[.447,.03,-.922,-.832,.002]]:
      marine?
      [[.02,.03,-.855,-.65,.024],[.13,.03,-.872,-.69,.019],[.37,.03,-.912,-.785,.012],
        [.45,.03,-.925,-.82,.008],[.457,.03,-.918,-.828,.002]]:
      [[.032,0,-1.041,-.686,.021],[.14,0,-1.05,-.72,.018],[.44,.013,-1.07,-.852,.011],
        [.535,.019,-1.078,-.905,.008],[.542,.019,-1.074,-.908,.002]];
    plane(samples(tail,4),side,dusk ? .87 : marine ? .87 : .76,upper,[dusk||marine ? .09 : .1]);
    // A rounded fairing on either side of the wing root.
    trim.ball(marine?pewter:0xb4b7b7,[(marine?.088:.1)*side,marine?-.056:-.012,marine?.02:-.05],
      marine?[.05,.036,.2]:[.04,.032,.21]);
    if(marine){
      // The main struts fit into rounded arch fairings under the wing.
      // Their trailing lips sit aft of the wing skin at this span station.
      const y=dusk?-.062:-.068;
      const rows=[[-.183,.002,.003],[-.163,.019,.012],[-.124,.032,.019],
        [-.102,.037,.024],[-.031,.039,.026],[.027,.036,.022],[.067,.024,.013],[.092,.004,.002]];
      trim.lathe(rows,20,([z,w,r],a,i)=>{
        const d=Math.sin(a),edge=i>2 && i<6 && d<-.707;
        return [[side*.19+w*Math.cos(a),y+r*d,z],edge ? shadow : belly];
      });
      for(const t of sides) trim.seam(pewter,[[-.122,.02,.015],[-.088,.026,.019],
        [-.025,.027,.02],[.013,.025,.016],[.046,.017,.012]]
        .map(([z,w,h])=>[side*.19+t*w,y-h,z]),.0019);
    }
  }
  if(!marine){
    // The graphic below the tail is its own solid surface, without a box seam.
    plane(samples([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],
      [.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,shadow);
    const fan=paintedBatch();
    for(let j=0;j<3;j++){
      const angle=tau*j/3;
      const p=(u,v,w)=>[Math.cos(angle)*u-Math.sin(angle)*v,Math.sin(angle)*u+Math.cos(angle)*v,w];
      const blade=[[.032,.012,0],[.062,.015,-.001],[.128,.021,.006],
        [.185,.022,.012],[.237,.016,.021],[.257,.014,.023],[.258,.014,.023],
        [.272,.011,.025],[.278,.008,.026],[.28,.002,.026]];
      fan.lathe(blade,12,([u,v,q],a)=>{
        const twist=.112+.534*(1-u/.28)**1.4, c=Math.cos(twist),s=Math.sin(twist);
        const x=v*Math.cos(a),y=v*(.147+.233*(1-u/.28))*Math.sin(a);
        return [p(u,q+c*x-s*y,s*x+c*y),u>.257?0xb6ab89:0x272e36];
      },{endCap:0xb6ab89});
    }
    fan.lathe([[-.024,.023],[-.018,.041],[-.014,.042],[.009,.041],[.012,.036]],36,([z,r],a,i)=>
      [[r*Math.cos(a),r*Math.sin(a),z],i===2?pewter:charcoal]);
    const rotor=fan.render(root,'spinning-art');
    rotor.position.set(0,.027,-1.137);
    // Keep the blades legible in the hangar, including reduced-motion
    // previews and stills. The moving miniature uses a softer finish.
    rotor.material.transparent=true;rotor.material.opacity=id==='studio' ? .92 : .62;
    rotor.material.depthWrite=false;
    rotor.castShadow=false;
    if(id==='studio'){
      const wheels=paintedBatch();
      const hinges=[];
      for(const s of [0,-1,1]){
        const x=s*.296,z=s?-.129:.612,y=s?-.351:-.36;
        const tire=s ? .051:.042;
        const upper=[.066*s,-.054,s?-.095:.534],joint=[x*.83,y+.118,z-.025];
        hinges.push({start:wheels.count,at:upper});
        wheels.rod(shadow,upper,joint,.016,.013);
        if(!s) {
          const add=(shape,shade,coat)=>wheels.add(shape,shade,[0,0,0],null,null,coat);
          const bracket=upper.map((u,i)=>lerp(u,joint[i],.831));
          hinges[0].lamp=landingLens(add,bracket,tire*.316,true);
        }
        const lower=[x,y+.031,z];
        const knee=[x*.93,y+.082,z+.027];
        wheels.rod(charcoal,knee,lower,.0047);
        wheels.rod(aluminum,knee,joint,.0051);
        wheels.stud(shadow,knee,.0076);
        wheels.seam(ink,[upper,joint,[x*.96,y+.067,z-.026],lower],.0027);
        for(const f of [.22,.28,.84]) {
          const along=t=>upper.map((u,i)=>lerp(u,joint[i],t));
          wheels.rod(charcoal,along(f),along(f+.024),.017);
        }
        // A supported sidewall and flattened shoulders blend into two
        // recessed tread grooves. The outer circle is shared by all three
        // tyres so every strut still meets the same pavement.
        const profile=[[-.0141,.53],[-.017,.654],[-.0178,.792],[-.0164,.878],
          [-.014,.954],[-.011,.996],[-.007,1],[-.0055,.972],[-.0041,1],
          [.0041,1],[.0055,.972],[.007,1],[.011,.996],[.014,.954],[.0164,.878],
          [.0178,.792],[.017,.654],[.0141,.53]];
        wheels.lathe(profile,40,([d,f],a,i)=>{
          const r=f*(tire+.015);
          return [[x+d,y+r*Math.cos(a),z+r*Math.sin(a)],i===7||i===10?0x14181c:rubber];
        });
        wheels.rod(aluminum,joint,[x,y+.031,z],.013,.009);
        wheels.rod(charcoal,[x,y+.031,z],[x,y,z],.012,.011);
        // The diagonal brace terminates on the inclined leg, inboard of
        // the tyre centre. Its upper lug sits inside the belly fairing.
        const lug=[s*.052,-.05,s ? .039:.577];
        const along=t=>joint.map((u,i)=>lerp(u,lug[i],t));
        wheels.rod(shadow,joint,along(.53),.0062);
        wheels.rod(aluminum,along(.53),lug,.0045);
        wheels.rod(charcoal,along(.51),along(.566),.0079);
        wheels.rod(pewter,[joint[0]-.017,joint[1],joint[2]],[joint[0]+.017,joint[1],joint[2]],.0067);
        wheels.rod(0x858584,[x-.014,y,z],[x+.014,y,z],tire-.012);
        wheels.rod(0x3c4042,[x-.015,y,z],[x+.015,y,z],tire*.52);
        wheels.rod(pewter,[x-.016,y,z],[x+.016,y,z],tire*.28);
        for(const side of sides)for(let i=0;i<6;i++){
          const angle=tau*i/6;
          wheels.stud(aluminum,[x+side*.015,y+tire*.40*Math.sin(angle),z+tire*.40*Math.cos(angle)],.0021);
        }
      }
      wheels.render(root,'display-wheels').geometry.userData.hinges=hinges;
    }
  }
  skin.render(root,'enamel-shell');
  wing.render(root,'sculpted-wing',dusk?0xe9eff3:marine?0xf8fcff:0xfbf9f5);
  if (dusk) dorsalLights(root,trim,unit,[.20848,-.75911,.048],[.17749,.58808,.067]);
  else if (marine) dorsalLights(root,trim,unit,[.21325,-.75511,.064],[.18202,.59208,.067]);
  else dorsalLights(root,trim,unit,[.12886,-.96775,.146],[.08227,.13213,.004]);
  trim.render(root,'trim-inlays');
  if(marine && id==='studio') {
    // Convert the real parking pose to the Hangar's scale, preserving each
    // indexed casting and its smoothed normals in a single display mesh.
    const type=dusk?'RQ4':'MQ4', gear=paintedBatch();
    const {min,max}=new THREE.Box3().setFromObject(root);
    const unit=(max.x-min.x)/39.9;
    const local=new THREE.Matrix4().set(0,0,-unit,0, 0,unit,0,min.y-unit*HALE_GEAR[type].leg,
      unit,0,0,(min.z+max.z)*.5, 0,0,0,1);
    highAltitudeGear({
      get triangles(){return gear.count/3;},
      part(shape,paint,transform) {
        if(transform) shape.applyMatrix4(transform);
        gear.add(shape.applyMatrix4(local),paint.color,[0,0,0],null,null,paint.coat);
      }
    },type);
    gear.render(root,'display-wheels',0xffffff,0).visible=false;
  }
  root.traverse(o=>{o.userData.assetId=id;});
  return root;
}

// ---------------------------------------------------------------- the two flying wings
// A flying wing is one lofted surface from tip to tip: every spanwise station
// is an aerofoil section whose chord, depth and height come from the planform
// below, so the centre-body is the same skin grown deep, not a pod set on a
// wing. Dimensions are in metres, `s` measured aft from the nose, and scaled
// to gallery units at the end.
//
// RQ-170 Sentinel ("graphite"). Public: a tailless flying wing, one engine,
// a dorsal intake, a deep centre-body about 2.4 m wide to which the wings
// bolt, two fairings on the upper wing, a blunt leading edge, tricycle gear,
// and photographs from Kandahar (2007 on), Iran (2011) and Creech. Its size is
// disputed: the Army's 2017 recognition manual gives 20 m by 4.5 m, and the
// aircraft measured beside an MQ-9 in satellite imagery spans about 11.6 m.
// The model follows the imagery: 11.6 m by 4.5 m. Estimated here: the exact
// sweep, section depths, intake and exhaust shapes, the belly sensor fairing,
// the control-surface split and everything about the undercarriage's detail.
//
// RQ-180 ("pearl"). Never officially acknowledged; no specification exists.
// Press reporting since 2013 gives a very low-observable, high-altitude,
// long-endurance flying wing of about 40 m span with a "cranked-kite"
// planform, and analysis of unofficial photographs in 2026 describes a
// widely spaced tricycle undercarriage that sits low, a bulge under the
// centre-body and two apertures behind the main gear. The model is a
// representative shape consistent with that reporting. Every dimension but
// the span, the number and place of its engines, and all its surface detail
// are estimates, and the Hangar says so.
const HINGE=.78;                                          // control surfaces are the last 22 percent of chord
const chordTop=[1,.985,.94,.86,HINGE+.012,HINGE+.004,HINGE-.004,HINGE-.012,.66,.54,.42,.31,.21,.13,.07,.03,.008,.00027];
// Round a section from the upper trailing edge, over the leading edge, to the
// lower trailing edge. The paired points at the hinge keep its line crisp.
const sectionRing=[...chordTop.map(c=>[c,1]),[0,0],...chordTop.slice().reverse().map(c=>[c,-1])];
// Thickness along the chord, 1 at its deepest. `blunt` is the classic
// round-nosed section; `keen` has the sharp edge of a very low-observable wing.
const blunt=c=>(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c**3-.1036*c**4)/.10003;
const keen=c=>c**.62*(1-c)**1.05/.3323;
// A deep centre-body wants its greatest depth further aft and a finer nose.
const full=c=>c**.8*(1-c)**1.15/.2671;
// A smooth curve through [x, value] pairs, flat beyond its ends.
const through=pairs=>x=>{
  if(x<=pairs[0][0])return pairs[0][1];
  for(let i=1;i<pairs.length;i++)if(x<=pairs[i][0]){
    const [a,p]=pairs[i-1],[b,q]=pairs[i],t=(x-a)/(b-a);
    return lerp(p,q,t*t*(3-2*t));
  }
  return pairs.at(-1)[1];
};

const wings={
  graphite:{
    span:11.58,length:4.5,scale:.4,upper:0x8d949a,lower:0x818990,edge:.86,tint:0xe9edef,
    // the round-nosed wing section fills out into the centre-body inboard of the wing joint
    shape:(c,x)=>{const t=THREE.MathUtils.smoothstep(x,.7,1.5);return lerp(full(c),blunt(c),t);},
    // 31 degrees of sweep behind a rounded apex with an angular clipped tip.
    le:x=>Math.hypot(x*.61,.2)-.2+.487*Math.max(0,(x-5.514)/.276),
    // The centre-body's trailing edge runs nearly straight across to the wing
    // joint, where the outer panels sweep aft.
    te:x=>(x<1.8?3.62-.2*x/1.8:3.42+1.2*(x-1.8)/3.99)-.283*Math.max(0,(x-5.514)/.276),
    up:through([[0,.6],[.5,.57],[.9,.45],[1.22,.3],[1.7,.21],[2.4,.17],[5.3,.075],[5.79,.012]]),
    down:through([[0,.42],[.5,.4],[.9,.33],[1.22,.24],[1.7,.17],[2.4,.14],[5.3,.06],[5.79,.01]]),
    rise:x=>.018*x,
    seams:[1.22],surfaces:[[1.9,3.15],[3.21,4.35],[4.41,5.3]]
  },
  pearl:{
    span:40,length:13.9,scale:.122,shape:c=>keen(c),upper:0x9da4a9,lower:0x8f979d,edge:.88,tint:0xeef1f3,
    // A straight 32-degree leading edge from a sharp nose to a clipped tip.
    le:x=>Math.hypot(x*.625,.12)-.12,
    // The kite: the centre-body's trailing edge runs aft to a point on the
    // centreline. Outboard of the crank the slender wing tapers to the tip.
    te:x=>x<6.2?11.5-4.03*Math.max(0,x-.55)/5.65:7.47+6.43*(x-6.2)/13.8,
    up:through([[0,1.18],[1.2,1.06],[2.6,.74],[4.2,.45],[6.2,.3],[10,.2],[19.4,.085],[20,.012]]),
    down:through([[0,.78],[1.2,.72],[2.6,.55],[4.2,.36],[6.2,.25],[10,.17],[19.4,.07],[20,.01]]),
    rise:x=>.012*x+.0009*x*x,
    seams:[],surfaces:[[.6,3.2],[3.3,6.05],[6.4,10.6],[10.7,15],[15.1,19.2]]
  }
};

// Spanwise stations: an even run for the shape, plus a narrow group at each
// seam and at each end of a control surface so those lines stay sharp.
function stations(plan){
  const half=plan.span/2,gap=plan.span*.0011,xs=new Map();
  const put=(x,flag)=>{if(x>=0&&x<=half)xs.set(Math.round(x*1e4)/1e4,flag);};
  for(let i=0;i<=78;i++){
    // closer stations at the centre and at the tip, where the skin curves most
    const t=i/78,x=half*(.42*t+.58*t*t*(3-2*t));
    if(![...plan.seams,...plan.surfaces.flat()].some(d=>Math.abs(x-d)<3*gap))put(x,0);
  }
  for(const d of plan.seams){put(d-2*gap,0);put(d-gap,2);put(d+gap,2);put(d+2*gap,0);}
  for(const d of new Set(plan.surfaces.flat())){put(d-2*gap,0);put(d-gap,1);put(d+gap,1);put(d+2*gap,0);}
  const rows=[...xs].sort((a,b)=>a[0]-b[0]).map(([x,flag])=>({x,flag,
    hinged:plan.surfaces.some(([a,b])=>x>a-gap&&x<b+gap),
    le:plan.le(x),te:plan.te(x),up:plan.up(x),down:plan.down(x),y:plan.rise(x)}));
  // Mirror to starboard (-X) so the skin is one strip with no centre seam.
  return [...rows.slice(1).reverse().map(r=>({...r,x:-r.x})),...rows];
}

export function galleryWing(style,id){
  const plan=wings[style],k=plan.scale,mid=plan.length/2;
  const root=new THREE.Group();root.name='blue-miniature';
  const skin=paintedBatch(),wing=paintedBatch(),trim=paintedBatch(),wheels=paintedBatch();
  // Metres aft of the nose, metres to port and metres up, to gallery units.
  const at=(x,y,s)=>[x*k,y*k,(mid-s)*k];
  const size=(...r)=>r.map(v=>v*k);
  // Height of the upper or lower skin at a point of the planform.
  const surface=(x,s,side=1)=>{
    const a=Math.abs(x),le=plan.le(a),c=THREE.MathUtils.clamp((s-le)/(plan.te(a)-le),0,1);
    return plan.rise(a)+(side>0?plan.up(a):-plan.down(a))*plan.shape(c,a);
  };
  const rows=stations(plan);
  for(const r of rows) r.section=sectionRing.map(([c,side])=>[
    lerp(r.le,r.te,c),r.y+(side>0?r.up:side<0?-r.down:0)*plan.shape(c,Math.abs(r.x))
  ]);
  wing.lathe(rows,sectionRing.length,(r,_,i,j)=>{
    const [c,side]=sectionRing[j], [s,y]=r.section[j];
    const hinge=r.hinged&&Math.abs(c-HINGE)<.006;
    const gain=r.flag===2 ? .7 : r.flag===1&&c>HINGE ? .554 : hinge ? .7 : c<.05 ? plan.edge : c>.985 ? .93 : 1;
    const shoulder=Math.abs(r.x)/(plan.span*.5);
    const tint=1-.082*THREE.MathUtils.smoothstep(shoulder,.173,.258)*
      (1-THREE.MathUtils.smoothstep(shoulder,.932,.99))*(c>.183&&c<HINGE ? 1 : .335);
    return [at(r.x,y,s),side<0?plan.lower:plan.upper,gain*tint];
  },{open:true,startCap:plan.lower,endCap:plan.lower});

  // Flush trim sits on the drawn triangles. The ideal curved profile can
  // be a few centimetres above the mesh on the widest, thinnest wings.
  function skinAt(x,s,side=1) {
    let lo=0,hi=rows.length-1;
    while(hi-lo>1) {
      const j=(lo+hi)>>1;
      if(rows[j].x<x) lo=j; else hi=j;
    }
    const p=rows[lo],q=rows[hi],t=(x-p.x)/(q.x-p.x);
    const le=lerp(p.le,q.le,t), chord=lerp(p.te,q.te,t)-le;
    const u=THREE.MathUtils.clamp((s-le)/chord,0,1);
    let j=0;
    while(j+1<chordTop.length && chordTop[j+1]>u) j++;
    if(side<0) j=sectionRing.length-j-2;
    // Intersect the edge of the strip and its shared diagonal at x,
    // then interpolate along the chord in the corresponding triangle.
    const a=p.section[j],b=p.section[j+1],c=q.section[j],d=q.section[j+1];
    const diagonal=lerp(b[0],c[0],t), y=lerp(b[1],c[1],t);
    const upper=(s-diagonal)*side>0;
    const edge=upper ? lerp(a[0],c[0],t) : lerp(b[0],d[0],t);
    const height=upper ? lerp(a[1],c[1],t) : lerp(b[1],d[1],t);
    return edge===diagonal ? y : lerp(y,height,THREE.MathUtils.clamp((s-diagonal)/(edge-diagonal),0,1));
  }
  // Tapered inspection panels and inset fasteners follow the actual wing
  // shape. The outline of each panel changes with the sweep and camber.
  for (const side of sides) {
    const chart=(top=true)=>(d,f,lift)=>{
      const x=side*d*plan.span*.5, u=Math.abs(x), h=top ? 1 : -1;
      const s=lerp(plan.le(u),plan.te(u),f);
      return at(x,skinAt(x,s,h)+h*lift,s);
    };
    const join=(path,top=true,col=shadow,w=.0016,lift=.0036)=>
      trim.stripe(chart(top),path,col,w,lift);
    const screw=(d,f,r)=>{
      const x=side*d*plan.span*.5, u=Math.abs(x),s=lerp(plan.le(u),plan.te(u),f);
      // A shallow countersink and a recessed centre. The edge stays
      // attached when looking across a wing almost level with the skin.
      const path=Array.from({length:8},(_,i)=>[Math.cos(tau*i/8),Math.sin(tau*i/8)]);
      const cap=(radius,y)=>(a,b)=>at(x+radius*a,skinAt(x+radius*a,s+radius*b)+y,s+radius*b);
      trim.badge(cap(r,.0029),path,0x5f676f);
      trim.badge(cap(r*.683,.0041),path,0xb3b9bf);
    };
    const radius=Math.min(.016,.00082*plan.span);
    for(const d of [.32,.43,.56,.72,.85]){
      join([[d,.095],[d,.765]],true,0x687179,.00118);
      for(const f of [.15,.24,.39,.57,.72]) screw(d+.0036,f,radius);
    }
    for (const d of [.23,.64]) {
      const corners=[[0,.1],[.12,0],[.91,0],[1,.11],[1,.89],[.89,1],[.13,1],[0,.89],[0,.1]];
      join(corners.map(([u,v])=>[d+.056*u,.398+.23*v]),true,0x666f79,.00192);
      for(const u of [.11,.89])for(const v of [.14,.83])screw(d+.056*u,.398+.23*v,radius*1.22);
    }
    // Fine diagonal joins and the low-contrast rim at each shoulder. The
    // darker underside strips follow the leading edge into the wing root.
    join([[.13,.166],[.214,.161],[.259,.182],[.32,.188],[.425,.171],
      [.572,.162],[.743,.183],[.86,.209],[.937,.222]],true,pewter,.0036);
    join([[.138,.284],[.18,.297],[.186,.592],[.206,.7],[.199,.821],[.148,.868]],true,0x656f79,.0025);
    join([[.26,.734],[.41,.741],[.57,.739],[.69,.736],[.831,.718]],true,0x757d84,.0025);
    join([[.28,.817],[.424,.816],[.628,.821],[.769,.821],[.902,.827]],false,shadow,.0032);
    join([[.186,.122],[.43,.124],[.674,.126],[.797,.132],[.899,.144],[.949,.151]],false,pewter,.0032);
    const lower=chart(false);
    // Split the underside wrap at the clipped tip. A badge spanning this
    // bend would wrinkle back across its centre even at a small scale.
    const rim=Array.from({length:41},(_,j)=>.161+.0201*j);
    if(style==='graphite') rim.splice(-1,0,5.514/(plan.span*.5));
    for(let j=1;j<rim.length;j++){
      const u=rim[j-1],v=rim[j];
      for(const [f,g] of [[.016,.041],[.041,.082],[.082,.121]]){
        const edge=[[u,f],[v,f],[v,g],[u,g]];
        trim.badge(lower,side>0?edge.reverse():edge,style==='graphite'?0x414a53:0x717d88,.0051);
      }
    }
    // A flush leading-edge strip and a narrow return along the hinge.
    // Follow every station so both wraps turn the corners of the planform.
    const spanRows=rows.filter(r=>r.x>.104*plan.span && r.x<.486*plan.span);
    const inlay=(profile,paint)=>trim.lathe(spanRows,profile.length,(row,_,i,j)=>{
      const [f,gain]=profile[j], x=side*row.x, s=lerp(row.le,row.te,f);
      return [at(x,skinAt(x,s)+.0038,s),paint,gain];
    },{reverse:side>0,open:true});
    inlay([[.008,.951],[.021,1.08],[.03,1.019],[.049,.979],[.07,.931]],plan.upper);
    inlay([[.768,.922],[.776,1.118],[.779,.427],[.781,.372],[.784,.967],[.792,.879]],plan.upper);
    for(const d of [.184,.34,.497,.663,.867]){
      join([[d,.164],[d,.36],[d-.012,.471],[d-.006,.664],[d,.746]],false,0x636a72,.0029);
    }
    if(style==='graphite'){
      join([[.081,.126],[.171,.208],[.224,.262],[.25,.329],[.272,.576],[.309,.702]],true,shadow,.0024);
      join([[.37,.148],[.282,.306],[.27,.433],[.268,.718]],true,pewter,.0029);
    }else{
      join([[.071,.615],[.084,.68],[.086,.834],[.121,.887],[.119,.942]],true,0x727b84,.002);
      join([[.166,.296],[.224,.279],[.285,.186],[.31,.219],[.31,.633],[.278,.671]],true,shadow,.002);
    }
    if(side>0 || style==='pearl'){
      const x=side*plan.span*(style==='graphite' ? .391 : .187), u=Math.abs(x);
      const s=lerp(plan.le(u),plan.te(u),style==='graphite' ? .469 : .517);
      roundel(trim,(du,dv,dh)=>at(x-du/k,skinAt(x-du/k,s-dv/k)+dh/k,s-dv/k),.037,k,
        style==='graphite'?shadow:0x747c81,style==='graphite'?pewter:0xc2c5c6);
    }
    // Flush formation strip and a small contrasting tip join.
    for (const d of [.88,.935]) join([[d,.1],[d,.7]],true,pewter,.0027);
  }
  // A faired body lofted along the aircraft: rows of [s, half-width, centre
  // height, radius above, radius below] at a spanwise offset.
  const shoulder=(x,u,s)=>style==='pearl' ? .91*(surface(x+u,s)-surface(x,s)) : 0;
  function body(batch,rows,x,top) {
    // The rolled openings meet circular sections at each end. Between
    // them, broaden the lower shoulder and ease it into the swept deck.
    const start=rows[0][0], end=rows.at(-1)[0], run=end-start;
    const blend=s=>THREE.MathUtils.smoothstep(Math.min(s-start,end-s),0,.247*run);
    const sections=samples(rows,4);
    function loft([s,w,y,a,b],angle) {
      const h=Math.sin(angle), c=Math.cos(angle), f=blend(s);
      const u=w*c*(1+.327*f*c*c);
      const ring=y+shoulder(x,u,s)+h*(h<0?b:a);
      const depth=y+a-skinAt(x,s);
      const fair=skinAt(x+u,s)+(h<0 ? h*b : depth*h**2.473)-.005;
      return at(x+u,lerp(ring,fair,f),s);
    }
    // A separate normal at the shoulder keeps the part of the casting
    // below the wing from darkening the edge that sweeps across the top.
    for(const half of [0,1]) batch.lathe(sections,21,(row,_,i,j)=>{
      const angle=Math.PI*(half+j/20), h=Math.abs(Math.sin(angle));
      return [loft(row,angle),top,1+.061*h**3-.046*(1-blend(row[0]))*Math.exp(-h*5)];
    },{reverse:true,open:true});
  }
  // A rolled trapezoidal lip with a recessed inner wall. Its outer row
  // joins the first cross-section of the ridge exactly. The central crease
  // and the sweep of the opening differ between the two designs.
  function intake(x,s,y,w,h,lower) {
    const wide=style==='pearl';
    const flare=[[.006,.166,ink],[.422,.158,ink],[.682,.118,ink],[.756,.057,ink],
      [.789,.007,charcoal],[.831,-.014,shadow],[.876,-.011,pewter,.989],
      [.939,.028,plan.upper,.84],[.976,.089,plan.upper,.52],
      [.996,.163,plan.upper,.204],[1,.22,plan.upper,0]];
    trim.lathe(flare,40,([r,d,c,bend=1],a)=>{
      const f=Math.cos(a),p=Math.sin(a);
      const curved=Math.sign(f)*Math.abs(f)**.768;
      const across=lerp(f,curved,bend);
      const edge=wide ? .78 : .43;
      const crown=Math.sign(p)*Math.abs(p)**.679*(p>0?1-edge*Math.abs(curved):1.16);
      const up=lerp(p,crown,bend);
      const u=w*r*across, tuck=r*(Math.abs(across)*(wide ? .149 : .116)+up*.094)*bend;
      return [at(x+u,y+shoulder(x,u,s)+r*(p>0?h:lower)*up,s+w*(d+tuck-.22)),c];
    },{reverse:true,startCap:ink});
    for(let i=-3;i<=3;i++) {
      const u=.158*i, height=1-Math.abs(u)*(wide ? .975 : .766);
      const back=y+shoulder(x,w*u,s),offset=s+w*(Math.abs(u)*(wide ? .149 : .116)-.125);
      trim.rod(0x34404c,at(x+w*u,back-.799*lower,offset-w*.094),
        at(x+w*u,back+.821*h*height,offset+w*.086*height),k*w*.0089);
    }
  }
  function outlet(x,s,y,w,h,lower) {
    trim.lathe([[1,0,plan.upper],[.959,.104,shadow],[.885,.187,0x4e535a],
      [.852,.219,0x59585a],[.811,.23,pewter],[.763,.211,shadow],
      [.728,.167,0x393f48],[.681,.076,ink],[.618,-.143,ink],[.023,-.173,ink]],
      40,([r,d,c],a,i)=>{
        const f=Math.sin(a),u=Math.cos(a),q=Math.sign(f)*Math.abs(f)**.592;
        const shape=lerp(f,q,Math.min(1,i/3));
        return [at(x+w*r*u,y+shoulder(x,w*r*u,s)+(f>0?h:lower)*r*shape,s+w*d*(style==='pearl' ? .42 : .76)),c];
      },{reverse:true,endCap:ink});
  }
  const lightAt=(x,s)=>(u,v,h)=>at(x+u,skinAt(x+u,s+v)+h,s+v);
  const across=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);
  // One undercarriage leg in the "wheels" pose: oleo, scissor link, one or
  // two wheels on an axle, and the bay it folds into drawn dark on the skin.
  const hinges=[];
  function leg(x,s,ground,tyre,{twin=0,rake=0,doors=[]}={}){
    const top=surface(x,s,-1)+.02,axle=ground+tyre;
    hinges.push({start:wheels.count,at:at(x,top,s)});
    wheels.rod(aluminum,at(x,top,s),at(x,axle+tyre*.9,s+rake),tyre*.2*k,tyre*.17*k);
    // A clevis and scissor brace on the leg.
    const knee=at(x,axle+tyre*1.18,s+rake-tyre*.53);
    wheels.rod(pewter,at(x,axle+tyre*.55,s+rake),knee,tyre*.061*k);
    wheels.rod(pewter,knee,at(x,axle+tyre*1.58,s),tyre*.061*k);
    wheels.stud(shadow,knee,tyre*.093*k);
    wheels.rod(charcoal,at(x,axle+tyre*.9,s+rake),at(x,axle,s+rake),tyre*.15*k,tyre*.13*k);
    wheels.rod(0x666b6c,at(x,top-.04,s-tyre*1.3),at(x,axle+tyre*.75,s+rake),tyre*.07*k);
    if(twin)wheels.rod(0x707678,at(x-twin,axle,s+rake),at(x+twin,axle,s+rake),tyre*.16*k);
    if(!x) {
      const add=(shape,shade,coat)=>wheels.add(shape,shade,[0,0,0],null,null,coat);
      const bracket=at(0,lerp(top-.04,axle+tyre*.75,.58),lerp(s-tyre*1.3,s+rake,.58));
      hinges[0].lamp=landingLens(add,bracket,tyre*.307*k,true);
    }
    for(const dx of twin?[-twin,twin]:[0]){
      const hub=at(x+dx,axle,s+rake),w=tyre*.34*k;
      const tyreProfile=[[.484,-.675],[.742,-.958],[.878,-1],[.976,-.738],
        [1,-.472],[1,-.361],[.976,-.298],[1,-.235],[1,.235],[.976,.298],
        [1,.361],[1,.472],[.976,.738],[.878,1],[.742,.958],[.484,.675]];
      const points=tyreProfile.map(([r,t])=>new THREE.Vector2(r*tyre*k,t*w));
      wheels.add(new THREE.LatheGeometry(points,36).rotateZ(Math.PI/2),rubber,hub);
      for(const side of sides) wheels.add(new THREE.TorusGeometry(tyre*.463*k,tyre*.029*k,6,22),
        aluminum,[hub[0]+side*w*.708,hub[1],hub[2]],across);
      wheels.rod(0x858584,[hub[0]-w*.7,hub[1],hub[2]],[hub[0]+w*.7,hub[1],hub[2]],tyre*.5*k);
      wheels.rod(0x3c4042,[hub[0]-w*.8,hub[1],hub[2]],[hub[0]+w*.8,hub[1],hub[2]],tyre*.26*k);
      for(const face of sides)for(let i=0;i<6;i++){
        const a=tau*i/6;
        wheels.stud(aluminum,[hub[0]+face*w*.81,hub[1]+tyre*.19*k*Math.sin(a),hub[2]+tyre*.19*k*Math.cos(a)],tyre*.041*k);
      }
    }
    const hose=[at(x+tyre*.101,top-.036,s),at(x+tyre*.15,lerp(top,axle,.42),s+tyre*.177),
      at(x+tyre*.13,lerp(top,axle,.612),s+tyre*.234),at(x+tyre*.101,axle+tyre*.417,s+rake)];
    wheels.seam(ink,hose,tyre*.026*k);
    // Open doors have a bevelled perimeter, clipped corners, two mounting
    // lugs and a stiffening rib on the inside face. Keep them on the leg
    // geometry so the studio pose and the moving undercarriage agree.
    for(const [dx,ds,length,drop] of doors){
      const dir=Math.sign(dx),thick=tyre*.071;
      const splay=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),dir*.38).multiply(across);
      const hinge=surface(x+dx,s+ds,-1)+.018, origin=at(x+dx,hinge,s+ds);
      const path=[[-.5,0],[-.5,-.648],[-.397,-.877],[-.082,-.997],[.372,-.977],
        [.452,-.787],[.5,-.488],[.5,0]];
      const panel=new THREE.Shape(path.map(([u,v])=>new THREE.Vector2(u*length*k,v*drop*k)));
      const wall=new THREE.ExtrudeGeometry(panel,{depth:thick*k,bevelSize:.24*thick*k,
        bevelThickness:.25*thick*k,bevelSegments:2,bevelEnabled:true});
      wheels.add(wall.translate(0,0,-thick*k*.5),plan.lower,origin,splay);
      const inset=(u,v,d)=>new THREE.Vector3(u*length*k,v*drop*k,-dir*d*thick*k)
        .applyQuaternion(splay).add(new THREE.Vector3(...origin)).toArray();
      for(const t of [-.297,.29]){
        wheels.rod(pewter,inset(t,-.067,.88),inset(t*.865,-.771,.88),thick*.361*k);
        wheels.rod(charcoal,inset(t-.065,0,0),inset(t+.065,0,0),thick*.994*k);
      }
      wheels.rod(shadow,inset(-.413,-.222,.811),inset(.425,-.222,.811),thick*.415*k);
    }
    wheels.ball(ink,at(x,top+.015,s),size(tyre*.8+twin,.03,tyre*1.5));
  }

  if(style==='graphite'){
    // Dorsal engine fairing from the intake lip to the exhaust, riding the
    // centre-body's upper skin.
    const ridge=s=>surface(0,s)-.07;
    body(skin,[[.62,.4,ridge(.62)+.143,.19,.103],[.78,.47,ridge(.8)+.06,.26,.14],
      [1.4,.47,ridge(1.4),.3,.1],[2.3,.42,ridge(2.3),.27,.1],[3.0,.36,ridge(3),.2,.08],
      [3.5,.31,ridge(3.5)+.02,.12,.05],[3.677,.28,ridge(3.6)+.067,.09,.04]],0,plan.upper);
    intake(0,.62,ridge(.62)+.143,.4,.19,.103);
    outlet(0,3.677,ridge(3.6)+.067,.28,.09,.04);
    for(const side of sides){
      // The two fairings on the upper wing, just outboard of the wing joint.
      const arch=[[1.298,.022,.014],[1.387,.179,.087],[1.59,.263,.156],[1.914,.247,.161],
        [2.218,.211,.141],[2.5,.139,.094],[2.742,.05,.034],[2.835,.012,.008]];
      skin.lathe(samples(arch,3),32,([s,r,h],a)=>{
        const x=side*1.62+1.132*r*Math.cos(a), u=Math.sin(a);
        return [at(x,skinAt(x,s)-.007+h*(u<0 ? .335*u : u**1.89),s),plan.upper,.926+.057*u];
      },{reverse:true,startCap:plan.upper,endCap:plan.upper});
      for(const t of sides) trim.seam(shadow,arch.slice(1,-1).map(([s,w])=>{
        const x=side*1.62+t*w*1.122;
        return at(x,skinAt(x,s)+.002,s);
      }),.0046*k);
      // Small inspection panels on the flat shoulders. They follow the
      // sweep of the casting and keep the shadow line away from its edge.
      const mark=(u,v,d)=>at(side*u,skinAt(side*u,v)+d,v);
      const panel=[[.678,1.177],[.741,1.019],[.958,1.162],[1.053,1.306],
        [1.061,1.657],[.976,1.742],[.739,1.533],[.678,1.177]];
      trim.stripe(mark,panel,0x565f69,.0082,.0044);
      trim.stripe(mark,[[.656,1.994],[.769,2.248],[.848,2.63],[1.081,2.941],
        [1.331,3.013],[1.827,3.165]],0x656d73,.0089,.0049);
      trim.stripe(mark,[[.774,1.193],[.915,1.29]],pewter,.026,.0052);
      for(const v of [1.386,1.413,1.44]) trim.stripe(mark,[[.78,v],[.944,v+.092]],shadow,.0073,.0043);
      // Wingtip lenses and the centre-body's belly antennas.
      tipLight(root,trim,side,lightAt(side*5.706,4.072),.038,.091,.026);
      trim.rod(shadow,at(side*.5,surface(.5,2.6,-1),2.6),at(side*.5,surface(.5,2.6,-1)-.14,2.68),.014*k,.007*k);
    }
    // Sensor fairing under the centre-body with its window looking down.
    skin.ball(plan.lower,at(0,surface(0,1.5,-1)+.02,1.5),size(.36,.2,.75));
    trim.ball(charcoal,at(0,surface(0,1.3,-1)-.13,1.3),size(.17,.1,.19));
    trim.ball(ink,at(0,surface(0,1.3,-1)-.175,1.33),size(.1,.07,.11));
    const y=ridge(2)+.271;
    trim.ball(0x9da4aa,at(0,y,2),size(.075,.021,.151));
    trim.rod(0x697581,at(0,y+.012,1.916),at(0,y+.013,2.07),.0034*k);
    if(id==='studio'){
      leg(0,.95,-1.02,.17,{doors:[[-.17,.02,.46,.16],[.17,.02,.46,.16]]});
      for(const side of sides)leg(side*1.5,2.45,-1.02,.23,{doors:[[side*.28,0,.5,.17]]});
    }
  }else{
    // Two buried engines, drawn as a pair of low dorsal intakes beside the
    // spine and two exhaust troughs ahead of the trailing edge.
    for(const side of sides){
      const x=side*2.05,ridge=s=>surface(x,s)-.064;
      body(skin,[[3.1,.72,ridge(3.2)+.163,.207,.12],[3.6,.88,ridge(3.6)+.08,.27,.14],
        [5,.9,ridge(5)+.03,.26,.12],[6.8,.8,ridge(6.8)+.02,.19,.1],[8.2,.68,ridge(8.2)+.04,.1,.06],[8.72,.6,ridge(8.72)+.111,.067,.052]],x,plan.upper);
      intake(x,3.1,ridge(3.2)+.163,.72,.207,.12);
      outlet(x,8.72,ridge(8.72)+.111,.6,.067,.052);
      // Heat-darkened skin between each exhaust and the trailing edge.
      const trail=[[8.665,.512,.827],[8.829,.566,.677],[8.967,.524,.704],
        [9.238,.487,.761],[9.484,.422,.807],[9.729,.284,.887],[9.979,.106,.95]];
      trim.lathe(trail,13,([s,w,gain],_,i,j)=>{
        const t=j/6-1, u=x+w*t, v=s-.113*w*t*t;
        return [at(u,skinAt(u,v)+.005,v),0x898b8c,gain+.144*t*t];
      },{open:true});
      tipLight(root,trim,side,lightAt(side*19.872,13.172),.063,.153,.039);
      // The two apertures behind the main undercarriage bays, looking out to each side.
      trim.ball(charcoal,at(side*3.1,surface(3.1,8.3,-1)-.02,8.3),size(.42,.1,.5));
      trim.ball(ink,at(side*3.2,surface(3.2,8.3,-1)-.06,8.3),size(.3,.06,.36));
    }
    // The bulge under the centre-body.
    skin.ball(plan.lower,at(0,surface(0,5.4,-1)+.1,5.4),size(1.25,.42,2.6));
    trim.ball(0xa3a9ad,at(0,surface(0,5.4,-1)-.31,5.4),size(.8,.03,1.7));
    // Flush aerial on the spine and a blade under the nose.
    const spine=(u,s,d)=>at(u,surface(u,s)+d,s);
    trim.stripe(spine,[[0,2.8],[0,5.64],[0,7.93],[0,9.315]],pewter,.054,.011);
    const panel=[[-.097,5.41],[.097,5.41],[.292,5.8],[.262,6.534],[.082,6.909],
      [-.082,6.909],[-.262,6.534],[-.292,5.8]];
    trim.stripe(spine,[...panel,panel[0]],0x798087,.024,.019);
    for (const side of sides) {
      const inset=[[.079,2.084],[.312,2.345],[.624,2.481],[.827,3.069],
        [.799,4.572],[.527,7.734],[.415,8.666],[.158,9.516]];
      trim.stripe(spine,inset.map(([u,s])=>[u*side,s]),0x8e969b,.033,.021);
    }
    trim.rod(shadow,at(0,surface(0,1.6,-1),1.6),at(0,surface(0,1.6,-1)-.3,1.75),.035*k,.016*k);
    if(id==='studio'){
      leg(0,2.9,-1.78,.3,{twin:.24,rake:.22,doors:[[-.46,.1,1.2,.34],[.46,.1,1.2,.34]]});
      for(const side of sides)leg(side*5.5,6.9,-1.78,.45,{doors:[[side*.62,0,1.3,.4]]});
    }
  }
  // A low-observable skin has few visible joints: keep the sprayed finish and
  // only a trace of the tiled seams the other three airframes carry.
  wing.render(root,'sculpted-wing',plan.tint,.3);
  // The fairings rise so little from the skin that their shadows on it would
  // be all shadow-map grain: they are shaded by their own form and cast none.
  const fairings=skin.render(root,'enamel-shell',plan.tint,.3);
  fairings.castShadow=false;
  // Match the shoulder highlights to the actual wing at the line of
  // contact. Leave the rolled rims and the recessed surfaces independent.
  const {position,normal}=fairings.geometry.attributes;
  const n=new THREE.Vector3(), tangent=new THREE.Vector3(), step=.018;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i)/k,s=mid-position.getZ(i)/k;
    const depth=position.getY(i)/k-skinAt(x,s);
    if(normal.getY(i)<.15 || Math.abs(depth)>.05) continue;
    n.fromBufferAttribute(normal,i);
    tangent.set(skinAt(x-step,s)-skinAt(x+step,s),2*step,
      skinAt(x,s+step)-skinAt(x,s-step)).normalize();
    const close=1-THREE.MathUtils.smoothstep(Math.abs(depth),.009,.05);
    n.lerp(tangent,close*THREE.MathUtils.smoothstep(n.dot(tangent),.42,.907)).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
  }
  if(style==='graphite') dorsalLights(root,trim,k,[.04042,-.53577,.112],[.31773,.20934,.139]);
  else dorsalLights(root,trim,k,[.01197,-.50825,.262],[.14198,.43676,-.062]);
  trim.render(root,'trim-inlays').castShadow=false;
  if(id==='studio')wheels.render(root,'display-wheels').geometry.userData.hinges=hinges;
  root.traverse(o=>{o.userData.assetId=id;});
  return root;
}
