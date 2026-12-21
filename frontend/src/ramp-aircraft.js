// Airfield scenery in the same local metres as the flying traffic. The
// runway and parked versions share the same body, wheels and rotor art.
import * as THREE from 'three';
import {rampDetail, indexAirframe} from './aircraft-lod.js';
import {trafficModel, hull, cockpit, foil, exhaust, nacelle, windshield, strip, crewAccess,
  sponson, roundel, porthole, flapTrack, fin as paintFin, propellerBlades, section, surface} from './traffic-aircraft.js';
import {COAT, aircraftKit as kit, aircraftTone as tone,
  aircraftMaterial, stencil, aircraftStrut, aircraftWheel, gearLinkage} from './aircraft-finish.js';

const GREY = tone(0x858b90, .95, .56), DARK = tone(0x5b6064, .95, .58), PALE = tone(0x9ea4a8, .95, .55), WHITE = tone(0xe6e7e3, .95, .5);
const GLASS = tone(0x1c2730, .5, .4, COAT.glass), PIPE = tone(0x2a2928, .9, .6, COAT.alloy), PROP = tone(0x2b2d30, .6, .5, COAT.trim);
const sides = [-1,1];

// The windscreen and markings use the same curved skin as the moving
// transports. The corners of the glazing follow the stepped flight deck.
function body(k, stations, paint, {shape=1, cockpitX, scale=1, name, code}={}) {
  const at=hull(k,stations.map(([x,y,h,w,b=h])=>[x,y,w,h,b]),paint,{n:40,steps:4,shape});
  if (cockpitX) {
    const panes=[[0,0,-.66,0],[-.14,29,-.738,24],[-.63,52,-1.103,41],
      [-1.35,62,-1.54,46],[-2.12,65,-2.1,51]];
    windshield(k,at,panes.map(([x,a,y,b])=>[cockpitX+scale*x,a,cockpitX+scale*y,b]));
    for (const x of [cockpitX+.18*scale, cockpitX-3.44*scale, stations.at(-2)[0]]) {
      strip(k,at,x,0,.018*scale,Math.PI*2,DARK,.012,44);
    }
  }
  for (const s of sides) {
    if (name) {
      const [x,h,text,angle=1.38,ink=PIPE]=name;
      k.part(stencil(text,h,(u,v)=>at(x+u*s,s*(angle-v/(scale*1.9)),.036)),ink);
    }
    if (code) k.part(stencil(code,.29*scale,(u,v)=>at(cockpitX-1.45*scale+u*s,
      s*(1.411-.624*v/scale),.028)),DARK);
  }
  return at;
}

const WARM_PANE={...GLASS,coat:COAT.cabin};
// Rounded, recessed cabin windows. Each pane, seal and bright lip is a
// single set of rings bent round the barrel. The belt colour sweeps up
// beyond the last exit and wraps under the tail.
function cabin(k,at,front,aft,radius,spacing,accent,exit,tail) {
  const outline=[[.26,.5],[-.26,.5],[-.445,.415],[-.5,.28],[-.5,-.28],[-.445,-.415],
    [-.26,-.5],[.26,-.5],[.445,-.415],[.5,-.28],[.5,.28],[.445,.415]];
  const trim=[],glass=[],light=[],warm=[];
  for (const side of sides) {
    const place=(x,a,h)=>at(x,side*a,h);
    // A few shades stay drawn on each side. Vary the pattern with the
    // livery, keeping the same seats bright when the view is revisited.
    for (let x=front,index=0; x>=aft; x-=spacing,index++) {
      const row=(Math.floor(index/3)*11+index*7+side*5+accent.color)%23;
      const panes=row<16 ? warm : glass;
      const center=place(x,1.345,.026);
      const loops=[[1,.016],[.92,.033],[.829,.034]].map(([size,h])=>outline.map(([u,v])=>
        place(x+side*u*size*.37,1.345-v*size*.458/radius,h)));
      for (let i=0;i<outline.length;i++) {
        const j=(i+1)%outline.length;
        const [outer,rim,pane]=loops;
        light.push(outer[i],outer[j],rim[j],outer[i],rim[j],rim[i]);
        trim.push(rim[i],rim[j],pane[j],rim[i],pane[j],pane[i]);
        panes.push(center,pane[i],pane[j]);
      }
    }
    const end=front+.39;
    const stripe=(angle,width,d,sweep)=> (x) => {
      const f=THREE.MathUtils.smoothstep(-x,-exit,-tail);
      return place(x,angle+width*f*f,d+sweep*f);
    };
    for (const [a,b,ink] of [[1.533,1.61,accent],[1.632,1.658,DARK]]) {
      const top=stripe(a,-.879,.019,.01),bottom=stripe(b,-.51,.019,.01);
      const points=[];
      for (let i=0;i<56;i++) {
        const x=THREE.MathUtils.lerp(tail,end,i/56), u=THREE.MathUtils.lerp(tail,end,(i+1)/56);
        if (Math.abs((x+u)*.5-exit)<.612) continue;
        const p=top(x), q=bottom(x), r=bottom(u), t=top(u);
        points.push(...(side>0 ? [p,q,r,p,r,t] : [p,t,r,p,r,q]));
      }
      k.part(triangles(points),ink);
    }
  }
  k.part(triangles(light),PALE);
  k.part(triangles(trim),PIPE);
  k.part(triangles(glass),GLASS);
  k.part(triangles(warm),WARM_PANE);
}
// Give each pane a single reflection, even where the rubber surround
// closely follows a rounded fuselage.
function flatPane(points,chart) {
  const g=triangles(points), n=g.attributes.normal;
  const p=new THREE.Vector3(...chart(0,0,.04));
  const u=new THREE.Vector3(...chart(.01,0,.04)).sub(p);
  const v=new THREE.Vector3(...chart(0,.01,.04)).sub(p);
  const normal=u.cross(v).normalize();
  for (let i=0;i<n.count;i++) n.setXYZ(i,normal.x,normal.y,normal.z);
  return g;
}
function triangles(points) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
  g.computeVertexNormals();
  return g;
}

function tube(k,x0,x1,y,z,r,paint,taper = 1) {
  const length = x0-x1;
  hull(k,[[x0,y,r*.31,r*.31],[x0-length*.12,y,r,r],[x1+length*.2,y,r*taper,r*taper],
    [x1,y,r*taper*.27,r*taper*.27]],paint,{z,n:16,steps:2,front:DARK,rear:PIPE});
}
function wheels(k,x,z,r,legTop,{pair=false,sets=1,tuck=.953,detail=true}={}) {
  const head=[x-.11,legTop,z*tuck], low=[x,r,z];
  const track=pair ? [-.473,.473] : [0];
  for (let i=0;i<sets;i++) {
    const mid=x+(i-(sets-1)*.5)*2.28*r;
    for (const d of track) k.tyre(mid,z+r*d,r,r*.729,!pair && detail,undefined,pair ? 20 : 24);
    if (pair) aircraftStrut(k,[mid,r,z-.675*r],[mid,r,z+.675*r],r*.2,DARK);
  }
  if (sets>1) aircraftStrut(k,[x-r*1.31,r,z],[x+r*1.31,r,z],r*.206,GREY);
  aircraftStrut(k,low,head,r*.19,PALE);
  aircraftStrut(k,[x,r*1.6,z],[x+r*.9,legTop,z*tuck],r*.115);
  aircraftStrut(k,low,[(head[0]+x)*.5,(legTop+r)*.5,(head[2]+z)*.5],r*.25,DARK);
  if (detail) gearLinkage(k,x,z,r,head);
}
function wings(k,{x,y,z0,half,root,tip,sweep,rise=0,thick=.12,tracks=[],scale=.5,breaks=[]},paint) {
  const back = Math.tan(sweep*Math.PI/180)*(half-z0);
  const stations=[[z0,x,x-root,y,root*thick*.5],...breaks,[half,x-back,x-back-tip,y+rise,tip*thick*.36]];
  for (const side of sides) {
    foil(k,stations,paint,PALE,side);
    for (const z of tracks) flapTrack(k,stations,z*side,scale);
  }
}
function fin(k,{x,y,height,root,tip,sweep,z=0,lean=0,number=''},paint) {
  const back = Math.tan(sweep*Math.PI/180)*height;
  const stations=[[y,x,x-root,z,root*.063],[y+height*.95,x-back*.95,x-back-tip,z+lean*.95,tip*.042],
    [y+height,x-back,x-back-tip+.12,z+lean,tip*.021]];
  paintFin(k,stations,paint,DARK,1,number);
  return stations;
}

// A rounded spinner, under-slung intake and recessed exhaust. The blades
// share the visitor's twisted airfoil sections and narrow pale tip bands.
function propeller(k,x,y,z,r,paint) {
  const at=hull(k,[[x-.185,y,.37,.352,.494],[x-.289,y,.46,.42,.548],
    [x-.97,y,.558,.458,.632],[x-1.445,y,.563,.532,.567],
    [x-2.61,y+.081,.479,.449,.483],[x-3.832,y+.142,.32,.252,.354],
    [x-5.89,y+.126,.114,.159,.119]],paint,{z,n:24,steps:2,front:PIPE});
  for (const dx of [.48,1.111,2.61,3.55]) strip(k,at,x-dx,0,.018,Math.PI*2,DARK,.016,24);
  hull(k,[[x-.068,y-.335,.21,.123],[x-.148,y-.342,.36,.188],[x-.71,y-.351,.37,.231],
    [x-1.07,y-.319,.19,.243]],paint,{z,n:16,front:PIPE,steps:2});
  hull(k,[[x-1.671,y-.413,.142,.142],[x-2.191,y-.51,.207,.204],
    [x-2.68,y-.52,.194,.174]],DARK,{z,n:16,rear:PIPE});
  hull(k,[[x+.59,y,.04,.04],[x+.473,y,.159,.159],[x+.25,y,.247,.247],
    [x+.05,y,.263,.263],[x-.146,y,.258,.258],[x-.227,y,.241,.241]],
    i=>i===3 ? PALE : PROP,{z,n:24,steps:2});
  propellerBlades(k,x,y,z,r/2.06,.381);
}

// A three-feather Pacific sunburst. Each stripe bends with the fin, so
// the two sides follow the different upper and lower airfoil sections.
function tailFlash(k,stations,ink) {
  for (const s of sides) {
    const mark=(v,f) => {
      const y=THREE.MathUtils.lerp(stations[0][0],stations.at(-1)[0],v);
      const [,a,b]=section(stations,y), x=THREE.MathUtils.lerp(a,b,f);
      return [x,y,s*(surface(stations,y,x,s)+.025)];
    };
    for (const [height,span,fill] of [[.812,.537,WHITE],[.683,.667,ink],[.51,.792,WHITE]]) {
      const points=[];
      const edge=(u,top)=> {
        const f=.131+u*span;
        return mark(.195+(height-.195)*Math.sin(u*1.53)+(top ? .04 : -.048)*(1.16-u),f);
      };
      for (let i=0;i<17;i++) {
        const a=edge(i/17,true), b=edge((i+1)/17,true), c=edge((i+1)/17,false), d=edge(i/17,false);
        points.push(...(s>0 ? [a,b,c,a,c,d] : [a,d,c,a,c,b]));
      }
      k.part(triangles(points),fill);
    }
  }
}

// Narrow painted lines that sweep over the taper instead of running off
// the body. 'limits' returns the two angles of the stripe at a station.
function pinstripe(k,at,a,b,limits,ink) {
  const points=[];
  for (const s of sides) {
    let prev;
    for (let i=0;i<=58;i++) {
      const x=THREE.MathUtils.lerp(a,b,i/58), [u,v]=limits(x);
      const row=[0,.5,1].map(f=>at(x,s*THREE.MathUtils.lerp(u,v,f),.014));
      if (prev) for (let j=0;j<2;j++) {
        const p=prev[j],q=prev[j+1],r=row[j+1],t=row[j];
        points.push(...(s>0 ? [p,q,r,p,r,t] : [p,t,r,p,r,q]));
      }
      prev=row;
    }
  }
  k.part(triangles(points),ink);
}

// Long oval glazing with a brushed frame, separate gasket and flat lens.
function ovalGlass(k,chart,w,h,colour) {
  const face=[],seal=[],rim=[];
  const ring=(scale,offset)=>Array.from({length:20},(_,j)=>{
    const a=j*Math.PI*.1;
    return chart(w*scale*Math.cos(a),h*scale*Math.sin(a),offset);
  });
  const outer=ring(1.132,.018), sealant=ring(1.041,.025), edge=ring(.963,.028);
  for (let i=0;i<edge.length;i++) {
    const j=(i+1)%edge.length;
    face.push(chart(0,0,.031),edge[i],edge[j]);
    seal.push(edge[i],sealant[i],sealant[j],edge[i],sealant[j],edge[j]);
    rim.push(sealant[i],outer[i],outer[j],sealant[i],outer[j],sealant[j]);
  }
  k.part(triangles(rim),PALE);
  k.part(triangles(seal),PIPE);
  k.part(flatPane(face,chart),colour);
}

// ---- the types. Each: length, span, how high the fuselage's middle stands, its half height and half width.
const TYPES = {
  // Broad shoulder wing, paired nacelles and outboard support wheels.
  bomber(k) {
    const c=tone(0x555b63,.95,.58), seam=tone(0x343a42,.92,.574);
    const at=body(k,[[24.218,3.259,.112,.136],[24.049,3.273,.393,.421],
      [23.486,3.284,.804,.97],[22.523,3.384,1.197,1.34,1.348],
      [21.93,3.4,1.299,1.441,1.441],[21.238,3.489,1.431,1.487,1.614],
      [20.596,3.523,2.094,1.52,1.713],[19.687,3.54,2.364,1.55,1.873],
      [17.125,3.547,2.249,1.565,1.915],[13.946,3.555,2.098,1.576,1.969],
      [6.337,3.556,2.082,1.578,1.985],[-10.507,3.568,2.075,1.564,1.988],
      [-15.513,3.761,1.798,1.444,1.712],[-20.304,4.122,1.071,.906],
      [-23.693,4.486,.492,.431],[-24.219,4.493,.176,.152]],c,
      {cockpitX:21.286,scale:.923,shape:.823,name:[13.936,.412,'U.S. AIR FORCE',1.287],code:'48'});
    crewAccess(k,at,9.374,2.037,1.138,1.726,1.712);
    roundel(k,at,-13.679,1.661,.564,1.841);
    for (const s of sides) {
      for (const x of [18.664,17.876,16.923]) strip(k,at,x,s*.947,.561,s*.101,PIPE,.025,4);
      for (const x of [6.293,1.466,-4.104,-10.358]) strip(k,at,x,s*.79,.026,1.988*s,seam,.015,20);
      for (const angle of [1.89,2.431]) strip(k,at,-9.572,s*angle,15.679,.018*s,seam,.019,2);
      k.part(stencil('USAF',.529,(u,v)=>at(-10.447+u*s,s*(1.612-v/2.051),.034)),seam);
    }
    hull(k,[[10.126,5.194,.411,.326],[7.962,5.319,1.484,.597],
      [4.579,5.362,2.169,.681],[-2.047,5.253,1.586,.576],[-4.983,5.117,.936,.472]],
      c,{steps:3,n:24,shape:.782});
    wings(k,{x:8.5,y:5.499,z0:1.144,half:28.2,root:9.862,tip:3.31,sweep:36.3,rise:-1.568,
      thick:.119,breaks:[[10.173,1.886,-5.581,5.108,.444],[17.785,-3.715,-9.359,4.626,.282]],
      tracks:[4.186,7.234,12.903,15.21],scale:.634},c);
    for (const side of sides) {
      for (const [z,x,y,wingY] of [[10.161,4.141,3.326,5.108],[17.766,-1.647,3.007,4.626]]) {
        for (const offset of [-.713,.713]) nacelle(k,x,y,side*(z+offset),.633,c,20,true);
        // Broad lower web between the two nacelles, tapering aft into
        // the shallow airfoil at this span station.
        hull(k,[[x-.356,y,.24,.122],[x-.714,y+.062,.604,.34],[x-1.424,y+.13,.731,.403],
          [x-2.986,y+.121,.644,.334],[x-3.438,y+.073,.286,.166]],c,{n:16,z:side*z});
        paintFin(k,[[y+.123,x-.57,x-3.216,z,.233],[y+.635,x-.776,x-3.58,z,.247],
          [wingY-.431,x-1.361,x-4.774,z,.213],[wingY,x-2.418,x-5.863,z,.148]],c,seam,side);
      }
      const z=23.58*side;
      tube(k,-7.637,-12.492,4.083,z,.418,c,.76);
      wheels(k,-9.431,z,.349,4.069,{tuck:.993,detail:false});
      for (const x of [11.503,-8.032]) wheels(k,x,side*.898,.626,1.995,{pair:true,tuck:.876});
    }
    paintFin(k,[[4.628,-11.814,-22.583,0,.421],[5.573,-14.472,-22.722,0,.366],
      [6.04,-15.673,-22.781,0,.342],[12.066,-19.948,-22.942,0,.168],
      [12.386,-20.273,-22.943,0,.097]],c,seam,1,'48');
    wings(k,{x:-16.887,y:4.578,z0:.478,half:8.572,root:6.197,tip:2.613,sweep:30.287,
      rise:.648,thick:.086},c);
  },
  // A low swept wing and the rolled lower tail distinguish the tanker.
  tanker(k) {
    const c=GREY, at=body(k,[[20.717,2.981,.087,.086],[20.538,3.019,.473,.546],
      [19.843,3.068,.847,1.064,1.017],[18.527,3.196,1.099,1.483,1.504],
      [17.892,3.211,1.574,1.674,1.673],[16.838,3.241,1.819,1.797,1.832],
      [14.082,3.311,1.861,1.831],[-9.467,3.311,1.861,1.831],
      [-12.853,3.456,1.686,1.524],[-16.986,3.964,1.059,.93],
      [-20.093,4.389,.508,.452],[-20.713,4.53,.196,.184]],c,
      {cockpitX:18.543,name:[10.147,.425,'U.S. AIR FORCE',1.212],code:'37'});
    crewAccess(k,at,14.267,1.86,1.168,1.851,1.542);
    roundel(k,at,-10.949,1.441,.537,1.713);
    for (const s of sides) {
      for (const x of [12.537,6.021,-5.388,-6.783,-8.137]) {
        porthole(k,(u,v,d)=>at(x+u*s,s*(1.471-v/1.865),d),0,0,.183);
      }
      for (const x of [-8.836,-3.18,2.077,8.129]) strip(k,at,x,1.658*s,.019,s*.72,DARK,.021,12);
      for (const a of [1.781,1.814]) strip(k,at,-8.856,a*s,21.739,.011*s,DARK,.022,2);
    }
    hull(k,[[7.577,2.084,.745,.347],[4.936,2.022,1.751,.732],[-1.821,2.033,2.068,.851],
      [-4.344,2.097,1.884,.663],[-6.465,2.162,.671,.446]],c,{steps:3,n:24});
    wings(k,{x:6.807,y:2.287,z0:1.378,half:19.95,root:9.717,tip:2.791,sweep:35.271,
      rise:1.89,thick:.118,breaks:[[7.624,2.389,-4.462,2.962,.376],[12.721,-1.235,-6.432,3.449,.284]],
      tracks:[4.661,9.35,14.317],scale:.718},c);
    for (const s of sides) {
      for (const [z,x,y,h] of [[7.174,5.918,1.441,2.981],[12.736,1.578,1.905,3.447]]) {
        nacelle(k,x,y,z*s,1.049,PALE,30);
        paintFin(k,[[y+.594,x-.626,x-3.473,z,.204],[y+.95,x-.826,x-4.207,z,.193],
          [h-.083,x-2.438,x-5.891,z,.136]],c,DARK,s);
      }
      wheels(k,-1.296,s*3.378,.517,2.359,{pair:true,sets:2});
    }
    wheels(k,15.514,0,.448,1.776,{pair:true});
    paintFin(k,[[4.367,-9.286,-19.484,0,.509],[5.167,-12.433,-19.687,0,.418],
      [12.197,-17.605,-20.472,0,.172],[12.626,-17.972,-20.362,0,.094]],c,DARK,1,'37');
    wings(k,{x:-14.6,y:4.199,z0:.744,half:6.2,root:5.2,tip:2.2,sweep:35,rise:.576,thick:.08},c);
    hull(k,[[-10,2.13,.22,.39],[-13.5,2.23,.52,.73],[-16.21,2.5,.36,.7]],DARK,{steps:3});
    aircraftStrut(k,[-12.4,2.38,0],[-20.698,1.763,0],.19,DARK);
    wings(k,{x:-18.13,y:1.91,z0:.1,half:1.38,root:1.6,tip:.51,sweep:27,rise:.62},GREY);
  },
  // KAI FA-50PH, the Philippine Air Force's light fighter: 13.1 m long, 9.45 m span, 4.8 m high; one engine, one fin.
  lightFighter(k) {
    const c=tone(0x858d94,.9,.57), crown=tone(0x7a838b,.92,.55);
    const at=body(k,[[6.55,1.623,.026,.019],[6.139,1.654,.191,.169],[5.591,1.701,.359,.33],
      [4.829,1.746,.514,.443],[4.267,1.777,.58,.483],[3.632,1.804,.663,.524,.688],
      [2.813,1.867,.717,.607,.746],[1.376,1.895,.782,.693,.784],
      [.392,1.913,.914,.802,.827],[-.841,1.878,.881,.843,.793],
      [-2.288,1.827,.768,.809,.678],[-4.261,1.785,.647,.649,.601],
      [-5.372,1.766,.54,.552],[-5.998,1.751,.466,.472]],
      i=>i<3 ? GREY : c,{shape:.91});
    for (const x of [4.831,3.979,3.004,1.748,-3.556,-5.289,-5.818]) {
      strip(k,at,x,0,.014,Math.PI*2,DARK,.012,44);
    }
    const {glass}=cockpit(k,4.534,2.391,4.334,.453,.758,{brace:.57});
    strip(k,glass,3.417,-1.57,.045,3.14,PIPE,.011,38);
    strip(k,glass,3.434,-1.57,.018,3.14,PALE,.014,38);
    // Shallow upper spine runs out behind the raised rear seat.
    hull(k,[[1.278,2.399,.267,.282],[.649,2.414,.394,.476],
      [-.873,2.413,.454,.409],[-1.836,2.379,.467,.302],
      [-3.916,2.316,.259,.232],[-5.183,2.212,.129,.134]],crown,{steps:3,n:28});
    for (const s of sides) {
      const intake=hull(k,[[2.027,1.633,.277,.309,.339,s*.76],[1.981,1.637,.341,.369,.407,s*.76],
        [1.748,1.651,.398,.419,.451,s*.773],[1.316,1.678,.434,.473,.481,s*.789],
        [.461,1.71,.483,.502,.481,s*.834],[-.497,1.746,.509,.431,.412,s*.817],
        [-1.543,1.777,.487,.401,.436,s*.71],[-2.637,1.802,.379,.361,.366,s*.547],
        [-3.919,1.773,.181,.217,.195,s*.471]],i=>i===0 ? PALE : c,
        {shape:.712,front:PIPE,steps:3,n:24});
      for (const x of [1.742,1.104,-.327,-1.885]) strip(k,intake,x,s*.338,.016,s*2.252,DARK,.016,20);
      // A wedge-shaped fillet fairs the wing into the canopy sill.
      hull(k,[[3.741,2.042,.056,.049,.061,s*.459],[3.088,2.073,.344,.106,.063,s*.624],
        [2.006,2.111,.495,.118,.13,s*.741],[1.166,2.112,.687,.164,.146,s*.944],
        [.006,2.061,.919,.174,.108,s*1.006],[-1.141,1.965,.672,.152,.116,s*.916],
        [-2.317,1.917,.423,.104,.091,s*.731]],crown,{steps:3,n:20,shape:.68});
      for (let i=0;i<5;i++) strip(k,intake,1.317+.052*i,s*1.578,.023,.224*s,PIPE,.018,5);
      k.part(stencil('32',.181,(u,v)=>at(4.372+u*s,s*(1.434-v/.56),.023)),DARK);
      wheels(k,-.91,s*1.301,.299,1.719,{tuck:.735});
      const out=s*1.176;
      hull(k,[[-.217,1.209,.019,.259],[-.449,1.179,.034,.322],
        [-1.343,1.207,.027,.338],[-1.52,1.23,.012,.271]],c,{steps:2,n:12,z:out,shape:.533});
      tube(k,.12,-1.786,1.838,s*4.651,.074,PALE,.82);
    }
    wings(k,{x:2.202,y:2.089,z0:.77,half:4.676,root:4.872,tip:1.303,sweep:33,
      rise:-.245,thick:.074,breaks:[[1.738,.954,-2.012,1.973,.112]]},c);
    wings(k,{x:-3.534,y:1.743,z0:.453,half:2.618,root:2.392,tip:.864,sweep:39,
      rise:-.224,thick:.091},c);
    const tail=[[2.096,-1.891,-5.71,0,.227],[2.414,-2.727,-5.838,0,.173],
      [2.707,-3.327,-5.687,0,.136],[4.651,-4.913,-5.946,0,.074],
      [4.783,-5.063,-5.938,0,.031]];
    paintFin(k,tail,c,DARK);
    for (const s of sides) {
      k.part(stencil('32',.331,(u,v)=>{
        const x=-5.072+s*u, y=3.531+v;
        return [x,y,s*(surface(tail,y,x,s)+.012)];
      }),DARK);
    }
    exhaust(k,-6.55,1.75,0,.481);
    wheels(k,3.683,0,.241,1.193);
  },
  // Sikorsky MH-60S: 19.8 m with its rotors turning, the rotor 16.4 m across, 5.2 m high.
  helicopter(k) {
    const c = tone(0x767c80, .9, .57), y = 1.9;
    const at=body(k,[[7.4,1.543,.057,.126],[7.326,1.552,.194,.457],
      [7.151,1.567,.362,.728],[6.721,1.653,.518,.969,.548],
      [6.418,1.752,.711,1.054,.781],[5.831,1.912,1.139,1.153,1.041],
      [5.517,1.946,1.223,1.188,1.094],[4.377,1.991,1.214,1.209,1.126],
      [3.511,2.024,1.223,1.209,1.132],[-.593,2.028,1.188,1.183,1.135],
      [-1.392,2.112,1.058,1.087,1.071],[-2.751,2.339,.692,.753,.74],
      [-3.517,2.422,.493,.514],[-6.672,2.717,.354,.341],[-9.696,2.912,.209,.213]],c,{shape:.748});
    // Split front glass, large pilot windows and roof eyebrows.
    windshield(k,at,[[6.721,1,5.872,1],[6.537,48,5.757,38],[6.303,79,5.683,49],
      [5.217,92,5.077,49],[3.903,93,3.921,49]]);
    windshield(k,at,[[5.786,5,5.194,5],[5.614,37,5.032,37]],{upper:true,wipers:false});
    windshield(k,at,[[6.596,111,6.535,73],[6.132,127,6.175,93]],{wipers:false});
    for (const x of [6.998,3.799,-.655,-1.487,-2.734,-4.236,-6.188,-8.169]) {
      strip(k,at,x,0,.016,Math.PI*2,DARK,.013,44);
    }
    for (const s of sides) {
      // Rounded sliding windows, each with a gasket and bright lower rail.
      for (const x of [3.143,2.098,1.037,-.017]) {
        const glazing=[],frame=[],light=[];
        const chart=(u,v,d)=>at(x+u*s,s*(1.377-v),d);
        const outline=[[.405,.144],[.372,.194],[.301,.217],[-.301,.217],[-.372,.194],[-.405,.144],
          [-.405,0],[-.405,-.144],[-.372,-.194],[-.301,-.217],[.301,-.217],[.372,-.194],[.405,-.144],[.405,0]];
        const ring=(u,v,h)=>outline.map(([a,b])=>chart(a*u,b*v,h));
        const bevel=ring(1.105,1.121,.016),rubber=ring(1.072,1.081,.047),pane=ring(1,1,.049);
        for (let i=0;i<pane.length;i++) {
          const j=(i+1)%pane.length;
          glazing.push(chart(0,0,.043),pane[i],pane[j]);
          frame.push(rubber[i],rubber[j],pane[j],rubber[i],pane[j],pane[i]);
          light.push(bevel[i],bevel[j],rubber[j],bevel[i],rubber[j],rubber[i]);
        }
        k.part(flatPane(glazing,chart),GLASS);
        k.part(triangles(frame),PIPE);
        k.part(triangles(light),PALE);
      }
      // Stamped tracks above and below the broad sliding door.
      for (const angle of [.896,2.132]) {
        for (let i=0;i<8;i++) {
          const a=at(-1.068+i*.594,s*angle,.04), b=at(-1.068+(i+1)*.594,s*angle,.04);
          aircraftStrut(k,a,b,.027,DARK);
        }
      }
      for (const x of [3.672,1.568,-.548]) strip(k,at,x,.886*s,.021,1.249*s,PIPE,.026,12);
      for (const x of [4.447,3.112,.899]) {
        const height=x>4 ? 1.814 : 1.757;
        for (const d of [0,.249]) aircraftStrut(k,at(x+d,height*s,.044),at(x+d,height*s,.109),.034,DARK);
        aircraftStrut(k,at(x,height*s,.111),at(x+.249,height*s,.111),.029,PIPE);
      }
      for (const x of [3.281,1.184,.17]) {
        strip(k,at,x,1.838*s,.193,.019*s,PALE,.032,3);
        strip(k,at,x,1.881*s,.193,.024*s,PIPE,.032,3);
      }
      for (let i=0;i<8;i++) strip(k,at,-1.126+.059*i,1.236*s,.032,.305*s,PIPE,.021,5);
      k.part(stencil('NAVY',.311,(u,v)=>at(-4.493+s*u,s*(1.511-v/.48),.022)),PIPE);
      k.part(stencil('08',.219,(u,v)=>at(5.48+s*u,s*(1.943-v/1.19),.019)),WHITE);
      const shell=hull(k,[[2.667,3.121,.308,.309],[2.591,3.125,.368,.368],[2.482,3.126,.394,.397],
        [1.726,3.183,.448,.436],[-.716,3.168,.472,.444],[-1.531,3.154,.326,.301]],
        i=>i===0 ? DARK : i===1 ? PALE : c,{z:s*.708,steps:3,front:PIPE,n:28});
      for (const x of [2.29,1.343,.672,-.653]) strip(k,shell,x,0,.017,Math.PI*2,DARK,.016,28);
      hull(k,[[-1.278,3.175,.277,.277],[-1.564,3.206,.292,.289],[-1.822,3.311,.286,.254],
        [-1.929,3.361,.246,.222]],i=>i===2 ? GREY : DARK,{z:s*.732,steps:2,rear:PIPE,n:24});
      for (let i=0;i<9;i++) strip(k,shell,-.494+i*.119,1.21*s,.061,s*.61,PIPE,.021,6);
      // A streamlined housing at the upper end of the main strut.
      hull(k,[[4.006,1.171,.041,.042],[3.721,1.166,.191,.174],[3.472,1.16,.203,.18],
        [3.069,1.162,.075,.064]],GREY,{z:s*.972,n:16,steps:3});
      const head=[3.581,1.175,s*.971], wheel=[3.582,.336,s*1.369];
      aircraftStrut(k,head,wheel,.091);
      aircraftStrut(k,[3.57,.484,s*1.301],[2.961,1.164,s*.947],.049,DARK);
      aircraftStrut(k,[3.58,.701,s*1.206],[3.596,1.131,s*.992],.116,DARK);
      gearLinkage(k,wheel[0],wheel[2],wheel[1],head);
      k.tyre(wheel[0],wheel[2],wheel[1],.237);
    }
    fin(k, {x: -8.6, y: y + .9, height: 2.401, root: 1.5, tip: .9, sweep: 38}, c);
    wings(k,{x:-8.4,y:y+.8,z0:.09,half:1.71,root:1.11,tip:.7,sweep:4},c);
    hull(k,[[2.77,3.1,.46,.17],[2.14,3.26,.67,.43],[1.26,3.26,.74,.52],[-.44,3.2,.48,.26]],c,{steps:3,n:20});
    for (const [height,r,depth,p] of [[3.6,.26,.84,DARK],[3.82,.51,.08,GREY],[3.91,.37,.071,PIPE],
      [4.26,.39,.08,DARK],[4.39,.5,.14,GREY],[4.53,.28,.09,DARK]]) k.cyl(1.4,0,r,depth,p,height);
    // The parked blades droop outboard of the hinges. A narrow pale band
    // wraps round each tip. The two rotors share the same twisted section.
    const rotor=(a,tail) => {
      const length=tail ? 1.316 : 8.2, start=tail ? .07 : .1, scale=tail ? .132 : .257;
      const stations=[[start,.66,0],[start+.05,1,0],[.55,1,-.05],[.92,.89,-.23],[.966,.84,-.27],[1,.71,-.31]];
      const cs=Math.cos(a), sn=Math.sin(a);
      const pt=(u,w,h,i) => {
        const theta=i*Math.PI/5, v=scale*w*Math.cos(theta) + (u>.9 ? scale*(u-.9)*3 : 0);
        const lift=scale*(.143*Math.sin(theta)+(.35-u*.39)*Math.cos(theta));
        return tail ? [-10.373+u*length*cs-v*sn,3.982+u*length*sn+v*cs,.35+lift]
          : [1.4+u*length*cs-v*sn,4.46+h+lift,u*length*sn+v*cs];
      };
      for (let j=1;j<stations.length;j++) {
        const points=[];
        for (let i=0;i<10;i++) {
          const p=pt(...stations[j-1],i),q=pt(...stations[j-1],i+1),r=pt(...stations[j],i+1),t=pt(...stations[j],i);
          for (const v of tail ? [p,q,r,p,r,t] : [p,t,r,p,r,q]) points.push(...v);
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
        g.computeVertexNormals();
        k.part(g,j===4 ? PALE : PROP);
      }
    };
    for (let b=0; b<4; b++) {
      const a=b*Math.PI/2+.634, cs=Math.cos(a), sn=Math.sin(a);
      aircraftStrut(k,[1.4,y+2.56,0],[1.4+.92*cs,y+2.56,.92*sn],.126,DARK);
      aircraftStrut(k,[1.4+.38*cs,y+1.92,.38*sn],[1.4+.71*cs,y+2.56,.71*sn],.06);
      aircraftStrut(k,[1.4+.23*cs,y+1.55,.23*sn],[1.4+.44*cs,y+2.05,.44*sn],.046,DARK);
      // A pale hinge and two overlapping cuffs at the blade root.
      const pin=(r,h=4.46)=>[1.4+r*cs,h,r*sn];
      aircraftStrut(k,pin(.537),pin(.643),.143,PALE);
      aircraftStrut(k,pin(.758),pin(.901),.144,PIPE);
      aircraftStrut(k,pin(.631,4.301),pin(.631,4.618),.068,GREY);
      aircraftStrut(k,pin(.624,4.603),pin(.624,4.658),.092,PALE);
      rotor(a,false);
      rotor(a-.2,true);
    }
    aircraftStrut(k,[-10.373,3.982,-.05],[-10.373,3.982,.4],.134,DARK);
    aircraftStrut(k,[-10.373,3.982,.38],[-10.373,3.982,.44],.16,PALE);
    const hub=[-6.617,.241,0],head=[-6.039,2.433,0];
    aircraftStrut(k,hub,head,.091,DARK);
    aircraftStrut(k,hub,[-6.371,1.167,0],.114,PALE);
    aircraftStrut(k,[-6.241,1.655,0],[-5.309,2.429,0],.071,DARK);
    for (const s of sides) {
      aircraftStrut(k,[-6.613,.242,s*.114],[-6.412,.794,0],.046,DARK);
    }
    k.tyre(hub[0],0,hub[1],.179);
  },
  // A small original executive transport, with a low-slung swept wing,
  // aft-mounted fans and brass pinstriping on an ivory finish.
  businessJet(k) {
    const navy=tone(0x243957,.91,.53), brass=tone(0xc99752,.92,.51), ivory=tone(0xe7e5dc,.91,.51);
    const at=body(k,[[8.9,1.394,.04,.039],[8.781,1.428,.184,.217],
      [8.277,1.49,.394,.484,.412],[7.441,1.562,.541,.734,.647],
      [6.947,1.626,.626,.843,.796],[6.307,1.718,1.014,.947,.957],
      [5.454,1.742,1.118,1.041,1.023],[4.538,1.74,1.124,1.047,1.041],
      [-2.419,1.745,1.119,1.044,1.038],[-3.895,1.927,.933,.927,.972],
      [-5.728,2.223,.604,.619,.701],[-7.413,2.428,.336,.332,.381],
      [-8.737,2.551,.09,.101]],(i,j)=>j>13 && j<26 ? navy : ivory,{cockpitX:7.063,scale:.782});
    const belt=x=>1.91-.182*THREE.MathUtils.smoothstep(x,4.619,8.867)
      -.633*THREE.MathUtils.smoothstep(-x,2.118,7.731);
    pinstripe(k,at,-7.611,8.631,x=>[belt(x),belt(x)+.074],navy);
    pinstripe(k,at,-7.601,8.625,x=>[belt(x)-.061,belt(x)-.036],brass);
    crewAccess(k,at,4.352,1.09,.821,1.514,1.431);
    for (const s of sides) {
      for (let i=0;i<8;i++) {
        const x=3.31-i*.786;
        ovalGlass(k,(u,v,d)=>at(x+u*s,s*(1.269-v/1.109),d),.224,.194,
          i===2+s || i===5 || i===6 ? WARM_PANE : GLASS);
      }
      k.part(stencil('ARC',.168,(u,v)=>at(5.795+s*u,s*(1.477-v),.031)),navy);
      const z=s*1.726;
      nacelle(k,-3.258,2.346,z,.604,ivory,28);
      // Short, swept shoulder between the engine and upper fuselage.
      foil(k,[[.672,-3.739,-5.638,2.169,.131],[1.523,-4.085,-5.686,2.356,.103]],ivory,GREY,s);
      for (const x of [-3.892,-4.117]) {
        k.part(new THREE.TorusGeometry(.627,x===-3.892 ? .033 : .017,6,32)
          .rotateY(Math.PI/2).translate(x,2.346,z),x===-3.892 ? navy : brass);
      }
      wheels(k,-1.498,2.148*s,.297,1.046,{pair:true,tuck:.916});
      fin(k,{x:-2.897,y:1.462,z:7.682*s,height:1.078,root:.96,tip:.38,sweep:30,lean:.35*s},navy);
    }
    hull(k,[[2.484,.975,.421,.223],[1.312,.939,1.042,.347],[-1.864,.935,1.191,.412],
      [-3.084,1.018,.924,.295],[-4.208,1.283,.577,.162]],navy,{steps:3,n:24,shape:.784});
    wheels(k,6.416,0,.234,.912,{pair:true});
    wings(k,{x:1.624,y:.951,z0:.866,half:7.741,root:3.587,tip:.929,sweep:33.47,rise:.535,
      thick:.124,breaks:[[2.061,.837,-2.111,1.058,.171]],tracks:[2.89,4.532],scale:.336},ivory);
    const tail=[[2.248,-4.392,-8.623,0,.221],[2.716,-5.461,-8.622,0,.186],
      [3.309,-6.216,-8.637,0,.164],[5.267,-7.518,-8.781,0,.083],[5.474,-7.712,-8.783,0,.042]];
    paintFin(k,tail,navy,brass);
    tailFlash(k,tail,brass);
    wings(k,{x:-6.821,y:5.236,z0:.017,half:3.147,root:2.073,tip:.648,sweep:24.37,rise:.073,thick:.114},ivory);
  },
  // High-wing runabout with a braced, slightly tapered wing, a rounded
  // engine cowl and moulded fairings over the three fixed wheels.
  lightProp(k) {
    const white=tone(0xe9e9e1,.94,.52), trim=tone(0x385768,.92,.53), copper=tone(0xba5c3b,.88,.51);
    const at=body(k,[[3.746,1.329,.186,.271,.213],[3.619,1.333,.302,.419,.328],
      [3.404,1.346,.349,.453,.386],[2.299,1.344,.424,.524,.491],
      [1.902,1.339,.475,.563,.577],[1.752,1.352,.527,.589,.626],
      [1.132,1.394,.856,.651,.671],[.678,1.421,.901,.664,.684],
      [-.131,1.428,.866,.659,.672],[-.792,1.436,.69,.583,.628],
      [-1.753,1.468,.412,.408,.476],[-3.149,1.519,.268,.239,.262],
      [-4.091,1.581,.157,.106,.133]],white,{shape:.773});
    windshield(k,at,[[1.868,1,1.184,1],[1.748,58,1.107,48],[1.506,85,.962,58],
      [.267,86,.252,56],[-.676,86,-.628,64]],{wipers:false});
    const line=x=>1.667+.352*THREE.MathUtils.smoothstep(x,1.182,3.789)
      -.837*THREE.MathUtils.smoothstep(-x,1.283,4.067);
    pinstripe(k,at,-3.819,3.641,x=>[line(x),line(x)+.173],trim);
    pinstripe(k,at,-3.826,3.644,x=>[line(x)+.234,line(x)+.312],copper);
    for (const x of [3.433,1.94,-1.306,-2.784]) strip(k,at,x,0,.011,Math.PI*2,PALE,.011,36);
    // Dark cowl inlets on either side of the spinner, with a rolled lip.
    for (const s of sides) {
      hull(k,[[3.748,1.319,.111,.077],[3.716,1.319,.136,.101],[3.491,1.302,.118,.109]],
        i=>i===0 ? PALE : white,{z:s*.283,front:PIPE,n:16,shape:.746,steps:2});
      for (let i=0;i<5;i++) strip(k,at,2.647+.066*i,s*1.367,.034,s*.271,DARK,.015,5);
      // The side-door hinges, handle and sill sit below the canopy.
      for (const x of [.177,1.498]) strip(k,at,x,1.496*s,.014,1.013*s,DARK,.013,10);
      strip(k,at,.177,2.487*s,1.331,.027*s,DARK,.015,2);
      aircraftStrut(k,at(.394,1.577*s,.066),at(.574,1.577*s,.066),.021,PIPE);
      k.part(stencil('AR 6',.168,(u,v)=>at(-1.489+s*u,s*(1.262-v/.437),.024)),DARK);
      // A flattened airfoil section on the wing strut catches a fine
      // highlight all the way to the small triangular top fitting.
      paintFin(k,[[.949,.953,.799,.497,.029],[1.024,.952,.779,.574,.037],
        [2.298,.727,.599,3.646,.031],[2.364,.749,.592,3.72,.05]],white,PALE,s);
      aircraftStrut(k,[.712,2.269,s*3.643],[.613,2.321,s*3.772],.049,PALE);
      // Swept main legs, with the tyred bottom of each wheel exposed.
      const z=s*1.092;
      paintFin(k,[[.212,.112,-.079,1.044,.048],[.501,.228,.001,.782,.038],
        [.906,.447,.206,.419,.058]],PALE,GREY,s);
      k.tyre(-.043,z,.207,.154);
      hull(k,[[.234,.231,.036,.067],[.132,.241,.112,.152],[-.052,.252,.127,.167],
        [-.274,.255,.078,.11],[-.414,.232,.011,.031]],i=>i===3 ? trim : white,
        {z,n:18,steps:3,shape:.861});
    }
    k.tyre(2.648,0,.176,.136);
    aircraftStrut(k,[2.645,.177,0],[2.558,.994,0],.063,PALE);
    aircraftStrut(k,[2.581,.658,0],[2.537,1.042,0],.081,DARK);
    hull(k,[[2.875,.186,.023,.051],[2.689,.218,.103,.137],[2.561,.222,.097,.134],
      [2.304,.211,.017,.038]],white,{steps:3,n:16});
    // The propeller is at rest on the apron.
    hull(k,[[4.10,1.335,.021,.021],[4.055,1.335,.086,.086],[3.959,1.335,.138,.138],
      [3.825,1.335,.169,.169],[3.712,1.335,.172,.172]],i=>i===3 ? trim : PALE,{n:24,steps:2});
    propellerBlades(k,3.805,1.335,0,.477,.432,3);
    hull(k,[[1.306,2.161,.327,.07],[1.056,2.215,.571,.102],
      [.192,2.239,.592,.114],[-.463,2.179,.419,.049]],white,{n:24,steps:3});
    wings(k,{x:1.271,y:2.247,z0:.448,half:5.5,root:1.77,tip:1.089,sweep:2.134,rise:.157,thick:.139,
      breaks:[[2.671,1.252,-.399,2.291,.108]]},white);
    const tail=[[1.557,-1.731,-4.072,0,.127],[1.907,-2.486,-4.074,0,.102],
      [2.924,-3.213,-4.08,0,.051],[3.03,-3.362,-4.051,0,.031]];
    paintFin(k,tail,trim,copper);
    tailFlash(k,tail,copper);
    wings(k,{x:-2.738,y:1.66,z0:.08,half:1.76,root:1.206,tip:.587,sweep:14.83,thick:.129},white);
  },
  // A narrow-body airliner with two underwing fans and swept winglets.
  airliner(k, tail = 0x1f4f8f) {
    const wing=tone(0xc9cdd0,.95,.52), accent=tone(tail,.9,.5), ink=tone(0x163659,.9,.5);
    const mark=tail===0x1f4f8f ? tone(0xe8ad43) : ink;
    const name=tail===0x1f4f8f ? 'OCEAN AIR' : tail===0xb32d2a ? 'SUN AIR' : 'AERO';
    const at=body(k,[[18.8,2.945,.073,.089],[18.625,2.981,.381,.514],[17.97,3.112,.814,1.06,1.123],
      [16.592,3.296,1.15,1.522,1.58],[15.886,3.375,1.646,1.773,1.849],
      [14.657,3.4,1.939,1.94],[13.678,3.4,1.98,1.98],[-8,3.4,1.98,1.98],
      [-10.732,3.482,1.862,1.788],[-14.551,3.863,1.319,1.244],
      [-17.741,4.465,.483,.463],[-18.8,4.643,.187,.18]],WHITE,
      {cockpitX:16.593,name:[8.912,.558,name,.917,ink],code:tail===0xb32d2a ? '53' : '18'});
    cabin(k,at,12.731,-8.36,1.98,.736,accent,-9.375,-15.762);
    for (const x of [-9.375,13.823]) crewAccess(k,at,x,1.98,1.055,1.816,1.537);
    for (const s of sides) {
      k.part(stencil('N 318',.287,(u,v)=>at(-11.45+s*u,s*(1.226-v/1.8),.045)),ink);
      strip(k,at,2.069,s*1.2,.027,s*.723,PALE,.026,10);
      strip(k,at,.474,s*1.2,.027,s*.723,PALE,.026,10);
    }
    // The wing belly and the nacelle pylons blend into the lower skin.
    hull(k,[[5.34,2.054,.812,.362],[3.06,2.011,2.052,.527],[-2.954,2.014,2.116,.821],
      [-5.197,2.076,1.562,.682],[-7.413,2.164,.834,.312]],wing,{steps:3,n:28,shape:.784});
    wings(k,{x:4.611,y:2.263,z0:1.72,half:17.05,root:8.352,tip:1.632,sweep:26,rise:1.537,
      thick:.126,tracks:[3.47,7.656,11.539],scale:.627,breaks:[[6.37,2.343,-3.812,2.731,.362]]},wing);
    for (const s of sides) {
      const z=s*5.75;
      nacelle(k,5.676,1.612,z,1.176,WHITE,32);
      paintFin(k,[[2.031,5.197,1.671,5.75,.157],[2.412,4.463,.846,5.75,.204],
        [2.73,2.634,-.798,5.75,.111]],wing,GREY,s);
      fin(k,{x:-2.84,y:3.771,z:s*17,height:1.72,root:1.62,tip:.67,sweep:27,lean:s*.82},accent);
      wheels(k,-1.478,s*3.788,.571,2.496,{pair:true,tuck:.92});
    }
    wheels(k,13.201,0,.414,1.693,{pair:true});
    const tailplane=fin(k,{x:-10.536,y:4.821,height:6.979,root:6.952,tip:2.172,sweep:38},accent);
    tailFlash(k,tailplane,mark);
    wings(k,{x:-13.471,y:4.512,z0:.581,half:6.2,root:4.198,tip:1.62,sweep:30,rise:.612,thick:.089},wing);
  },
  // Two high-wing turboprops share a forward cabin. The civilian one has
  // a T-tail, cabin windows and a painted fin, the patrol one a low tail.
  turboprop(k,paint=WHITE,tee=true) {
    const accent=tone(0x236474,.92,.5), ink=tone(0xcc833b,.89,.51);
    const at=body(k,[[13.6,1.956,.077,.06],[13.306,1.99,.455,.538],
      [12.675,2.052,.716,.807],[12.147,2.216,.893,1.047,1.081],
      [11.566,2.321,1.249,1.283,1.346],[10.028,2.35,1.42,1.38],
      [-5.5,2.35,1.42,1.38],[-7.69,2.578,1.258,1.121],[-11,3.25,.7,.608],
      [-13.6,3.85,.187,.196]],paint,{cockpitX:12.119,scale:.739,code:tee ? '45' : '96',
        name:tee ? [6.475,.305,'AIR REEF',.899,accent] : [6.152,.331,'AIR FORCE',1.271,PIPE]});
    crewAccess(k,at,9.38,1.405,.947,1.673,1.517);
    crewAccess(k,at,-6.769,1.353,.902,1.63,1.536);
    if (tee) cabin(k,at,8.379,-5.936,1.414,.724,accent,-6.769,-10.472);
    else for (const s of sides) {
      for (const x of [8.451,4.431,2.057,-.601,-4.547]) {
        porthole(k,(u,v,d)=>at(x+u*s,s*(1.348-v/1.43),d),0,0,.203);
      }
    }
    hull(k,[[3.854,3.514,.54,.234],[2.478,3.528,1.612,.348],[-.632,3.531,1.589,.393],
      [-2.129,3.561,.627,.221]],paint,{steps:3,shape:.81});
    wings(k,{x:2.673,y:3.738,z0:.761,half:13.5,root:3.182,tip:1.644,sweep:3,thick:.143,
      tracks:[2.374,5.681,8.698],scale:.362,breaks:[[6.53,2.661,-.477,3.751,.217]]},paint);
    sponson(k,1.249,1.237,4.73,.651,paint);
    for (const side of sides) {
      propeller(k,5.306,3.462,4.052*side,1.948,paint);
      wheels(k,-.411,side*1.581,.406,1.326,{pair:tee,sets:tee ? 1 : 2});
    }
    wheels(k,10.4,0,.342,1.112,{pair:true});
    const tailplane=fin(k,{x:-8.6,y:3.484,height:5.086,root:5.02,tip:2.067,sweep:30},tee ? accent : paint);
    if (tee) tailFlash(k,tailplane,ink);
    wings(k,{x:tee ? -11.094 : -10.653,y:tee ? 8.47 : 3.773,z0:.056,half:3.736,root:2.49,
      tip:1.384,sweep:8,thick:.1},paint);
  },
};
const VARIANTS = {
  businessJet: k => TYPES.businessJet(k), lightProp: k => TYPES.lightProp(k),
  bomber: k => TYPES.bomber(k), tanker: k => TYPES.tanker(k),
  lightFighter: k => TYPES.lightFighter(k), helicopter: k => TYPES.helicopter(k),
  airlinerBlue: k => TYPES.airliner(k, 0x1f4f8f), airlinerYellow: k => TYPES.airliner(k, 0xe0b422), airlinerRed: k => TYPES.airliner(k, 0xb32d2a),
  commuter: k => TYPES.turboprop(k, WHITE, true), patrol: k => TYPES.turboprop(k, tone(0x7d8387, .95, .56), false),
};
// Parked copies share the visitors' shapes. Their wheels are down and the
// propellers are at rest, so every part can go into the static ramp batch.
const PARKED = {airlifter: 'C17', hercules: 'KC130', fighter: 'F22'};
export const RAMP_TYPES = [...Object.keys(VARIANTS), ...Object.keys(PARKED)];
// The true size of each, metres: [length, span], for laying out the bays they stand in.
export const RAMP_SIZE = {businessJet:[17.8,16.1], lightProp:[8.2,11], bomber: [48.5, 56.4], tanker: [41.5, 39.9], airlifter: [53, 51.8], hercules: [29.8, 40.4], fighter: [18.9, 13.6], lightFighter: [13.1, 9.45], helicopter: [19.8, 16.4],
  airlinerBlue: [37.6, 35.8], airlinerYellow: [37.6, 35.8], airlinerRed: [37.6, 35.8], commuter: [27.2, 27], patrol: [27.2, 27]};
const built = new Map();
export function rampModel(kind) {
  if (built.has(kind)) return built.get(kind);
  if (PARKED[kind]) {
    const {body, canopy, gear, hubs, prop} = trafficModel(PARKED[kind]);
    const parts = [body, ...gear.map(g => g.geometry)].map(geometry => ({geometry}));
    if (canopy) parts.push({geometry: canopy});
    for (const [x, y, z] of hubs || []) parts.push({geometry: prop, x, y, z});
    const g = join(parts);
    g.userData.tyres = gear.flatMap(leg => leg.tyres);
    g.userData.shared = true;
    built.set(kind, g);
  } else {
    const civil=/^(businessJet|lightProp|airliner|commuter)/.test(kind);
    const k=kit(civil ? COAT.enamel : COAT.paint);
    // Record the actual contact patch of each tyre as it is drawn. Paired
    // wheels and the small single-wheel fairings have different tracks.
    const tyres=[];
    k.tyre=(x,z,r,...options)=>{
      tyres.push([x,z,r]);
      aircraftWheel(k,x,z,r,...options);
    };
    VARIANTS[kind](k);
    const model=indexAirframe(k.geometry());
    model.userData.tyres=tyres;
    built.set(kind,model);
  }
  return built.get(kind);
}

// Soft, non-directional contact below parked aircraft. The draft
// already batches grime and rubber across the apron. Each tyre gets a
// broad faint patch, soft sidewall shade and a short, darker footprint.
// Work in the stand's frame so these turn with the aircraft and lie just
// above the paint. The sun still supplies the longer directional shadow.
export function rampContact(d,kind,x,z,direction,y,compact=false) {
  const {tyres}=rampModel(kind).userData;
  if (!tyres) return;
  d.in(x,z,direction,()=>{
    for (const [u,v,r] of tyres) {
      d.stain('grime',u,v,2.54*r,2.16*r,0,true,y);
      // Keep the round outer falloff. On the busiest fields the two
      // darker tread patches use equal-area quads to save 24 triangles.
      const scale = compact ? .88*r : r;
      d.stain('rubber',u,v,1.81*scale,1.34*scale,0,!compact,y);
      d.stain('rubber',u,v,1.17*scale,.93*scale,0,!compact,y);
    }
  });
}

// For complete rows the stand coordinates already include the airport's
// rotation. Draw outside its local frame, just above each painted slab.
export function rampContacts(d,planes,level) {
  for (const {kind,x,z,heading,offsetY=0} of planes)
    rampContact(d,kind,x,z,(90-heading)*Math.PI/180,level+offsetY+.014,true);
}

// Retain the indexed kit vertices in the static batch. Each set of
// triangles gets an offset to its own range in the combined buffer.
function join(parts) {
  const count = parts.reduce((n, p) => n + p.geometry.attributes.position.count, 0);
  const g = new THREE.BufferGeometry(), m = new THREE.Matrix4(), v = new THREE.Vector3();
  const Index=count<=65535 ? Uint16Array : Uint32Array;
  const order=new Index(parts.reduce((n,p)=>n+p.geometry.index.count,0));
  g.setIndex(new THREE.BufferAttribute(order,1));
  for (const attr of ['position', 'normal', 'color', 'tone']) {
    const n = attr === 'tone' ? 2 : 3;
    g.setAttribute(attr, new THREE.BufferAttribute(new Float32Array(count*n), n));
  }
  g.setAttribute('coat',new THREE.BufferAttribute(new Uint8Array(count),1));
  const out = g.attributes;
  let offset = 0, cursor = 0;
  for (const {geometry, x = 0, y = 0, z = 0, heading = 90} of parts) {
    const {position, normal, color, tone} = geometry.attributes;
    m.makeRotationY((90 - heading) * Math.PI / 180).setPosition(x, y, z);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m).toArray(out.position.array, 3*(offset+i));
      v.fromBufferAttribute(normal, i).transformDirection(m).toArray(out.normal.array, 3*(offset+i));
    }
    out.color.array.set(color.array, 3*offset);
    out.tone.array.set(tone.array, 2*offset);
    out.coat.array.set(geometry.attributes.coat.array,offset);
    const indices=geometry.index.array;
    for (let i=0;i<indices.length;i++) order[cursor++]=offset+indices[i];
    offset += position.count;
  }
  g.computeBoundingSphere();
  return g;
}

// One copy of the detailed geometry per type, with just a transform for
// each painted parking place. Each group can be culled independently.
export function rampMesh(list,y) {
  const group = new THREE.LOD(), bays = new Map(), m = new THREE.Matrix4(), rows=[];
  group.name = 'ramp aircraft';
  for (const place of list) {
    if (!bays.has(place.kind)) bays.set(place.kind,[]);
    bays.get(place.kind).push(place);
  }
  for (const [kind,places] of bays) {
    const mesh = new THREE.InstancedMesh(rampModel(kind),aircraftMaterial(),places.length);
    mesh.name = 'parked '+kind;
    mesh.castShadow = mesh.receiveShadow = true;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const height=mesh.geometry.boundingBox.max.y;
    const bounds=places.map(({heading,x,z,offsetY=0},i)=>{
      m.makeRotationY((90-heading)*Math.PI/180).setPosition(x,y+offsetY,z);
      mesh.setMatrixAt(i,m);
      return {sphere:mesh.geometry.boundingSphere.clone().applyMatrix4(m),matrix:m.clone(),height};
    });
    mesh.computeBoundingSphere();
    mesh.frustumCulled=false;
    rows.push({mesh,original:mesh.geometry,bays:bounds,active:bounds.slice()});
    group.add(mesh);
  }
  rampDetail(group,rows);
  // Country scenes clone a shared airport plan. THREE.LOD normally
  // clones its distance levels only, and these bays are camera-selected.
  // Rebuild the placements with private instance matrices and LOD state.
  group.clone=(recursive=true)=>rampMesh(recursive ? list : [],y).copy(group);
  return group;
}
