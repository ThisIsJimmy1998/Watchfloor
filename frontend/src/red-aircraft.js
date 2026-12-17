// Original flyby models. All positions are local to the aircraft, nose
// along +X and starboard toward +Z. The scene places and banks the group.
import * as THREE from 'three';
import {COAT, aircraftKit, aircraftMesh, aircraftTone as tone, propellerBlur, stencil} from './aircraft-finish.js';
import {airframeGroup,indexAirframe} from './aircraft-lod.js';
import {aircraftLights} from './blue-aircraft.js';
import {foil,fin,hull,propellerBlades,section,strip,surface} from './traffic-aircraft.js';
import {airborneFighter} from './target-vehicles.js';

const sides=[-1,1], tau=Math.PI*2, lerp=THREE.MathUtils.lerp;
const paint=c=>tone(c,.75,.54,COAT.paint), detail=c=>tone(c,.75,.54,COAT.trim);
const grey=paint(0x77818a), belly=paint(0xa8aeb1), pearl=paint(0xb0b6b6);
const satin=detail(0xc6cacc), stripe=detail(0x9e443e), edge=detail(0x545e69), joint=detail(0x3d464e);
const steel=tone(0x767774,.9,.59,COAT.alloy), dark=detail(0x1b2229);
const glazing=c=>tone(c,.48,.41,COAT.glass);

function lens(k,at,shape,colour) {
  const g=new THREE.SphereGeometry(1,12,6).scale(...shape).translate(...at);
  k.part(g,glazing(colour));
}
function band(k,at,x,breadth,colour,n=36) {
  strip(k,at,x-breadth/2,0,breadth,tau,colour,.009,n);
}

function flightLamps(k,wing,tail,crown) {
  const [x,y,z]=crown;
  k.part(new THREE.SphereGeometry(1,14,6).scale(.147,.041,.093).translate(x,y,z),steel);
  lens(k,[x,y+.034,z],[.104,.057,.063],0xb9423a);
  lens(k,tail,[.119,.056,.068],0xd9d6c3);
  return [wing,[tail[0]-.123,tail[1],tail[2]],[x,y+.1,z]];
}

// A pair of rounded gasket margins around the smoked insert. Sample
// one continuous grid so a sloping edge never turns into a staircase.
function smokedPanel(k,at,x,angle,width,arc) {
  for(const [f,d,paint] of [[1,.009,edge],[.945,.017,dark],[.861,.023,glazing(0x263a48)]]) {
    const g=new THREE.PlaneGeometry(1,1,12,10), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=p.getX(i), v=p.getY(i);
      const round=1-.268*(2*u)**6-.163*(2*v)**8;
      const point=at(x-u*width*f,angle+v*arc*f*round,d);
      p.setXYZ(i,...point);
    }
    g.computeVertexNormals();
    k.part(g,paint);
  }
}

// Narrow bonded panels around the shoulder, with short bright tabs
// and a soft lip. Split the long sides along the curve of the hull.
function access(k,at,x,length,angle,arc) {
  const n=Math.ceil(length/.21);
  for(const end of [0,1]) {
    strip(k,at,x+length*end-.009,angle,.018,arc,edge,.011,7);
    for(let i=0;i<n;i++) strip(k,at,x+length*i/n,angle+arc*end,length/n,.022*Math.sign(arc),edge,.009,1);
  }
  for(const u of [.13,.87]) strip(k,at,x+length*u-.044,angle+arc*.22,.088,.058,satin,.012,2);
}

// Return the actual position on either side of a cambered wing.
function onWing(stations,side,face,distance,f,rise=.011) {
  const [,lead,trail,h]=section(stations,distance);
  const x=lerp(lead,trail,f), y=surface(stations,distance,x,face)-h;
  return [x,h+face*(y+rise),side*distance];
}
function paintWing(k,stations,distance,width,colour) {
  const chord=[.092,.11,.221,.38,.568,.7,.712,.817,.93];
  const points=[];
  for(const s of sides) for(const face of sides) {
    const at=(d,f)=>onWing(stations,s,face,d,f);
    for(let i=1;i<chord.length;i++) {
      const a=at(distance,chord[i-1]), b=at(distance,chord[i]);
      const c=at(distance+width,chord[i]), d=at(distance+width,chord[i-1]);
      points.push(...(s===face ? [a,b,c,a,c,d] : [a,c,b,a,d,c]));
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
  g.computeVertexNormals();
  k.part(g,colour);
}
function mainWing(k,rows,skin,trim) {
  const span=rows.at(-1)[0];
  for(const s of sides) foil(k,rows,skin,trim,s);
  paintWing(k,rows,span*.821,.036,satin);
  paintWing(k,rows,span*.821+.073,.164,stripe);
  paintWing(k,rows,span*.821+.284,.024,edge);
  for(const side of sides) {
    const [,a,b,y]=section(rows,span-.061);
    const x=lerp(a,b,.351);
    lens(k,[x,y,side*span],[.168,.061,.066],side>0 ? 0x217963:0xa54037);
  }
  const [,a,b,y]=section(rows,span-.061);
  return [lerp(a,b,.351),y+.041,span+.055];
}

function tail(k,rows,skin,code) {
  for(const s of sides) {
    fin(k,rows,skin,stripe,s);
    const height=lerp(rows[0][0],rows.at(-1)[0],.52);
    const [,lead,trail]=section(rows,height), centre=lerp(lead,trail,.487);
    k.part(stencil(code,(lead-trail)*.197,(u,v)=>{
      const x=centre+s*u;
      return [x,height+v,s*(surface(rows,height+v,x,s)+.011)];
    }),satin);
  }
}

// The two booms and the high horizontal bridge leave an open arch
// behind the centre pod, with the pusher turning in that space.
function medium(k) {
  const pod=[
    [5.899,2.137,.014,.018],[5.512,2.169,.398,.408,.348],
    [4.913,2.175,.631,.707,.539],[4.152,2.185,.739,.829,.658],
    [3.273,2.199,.766,.784,.686],[2.406,2.237,.719,.629,.628],
    [.98,2.257,.691,.519,.581],[-.372,2.272,.608,.498,.562],
    [-1.917,2.261,.497,.413,.43],[-2.585,2.247,.418,.349,.363],
    [-2.945,2.232,.282,.257,.267],[-3.251,2.218,.164,.157,.166],
  ];
  const at=hull(k,pod,(i,j)=>i===0 ? edge : j>=13&&j<27 ? belly:grey,
    {n:40,steps:4,shape:.917,rounded:true,rear:steel});
  for(const x of [5.51,4.141,2.418,.973,-1.898,-2.572]) band(k,at,x,.021,joint,40);
  band(k,at,2.536,.131,stripe,40);
  for(const s of sides) {
    for(const [x,l] of [[3.441,.531],[1.415,.757],[-1.742,.689]])
      access(k,at,x,l,s*.334,s*.797);
    access(k,at,2.714,1.063,s*2.57,s*.455);
    for(let i=0;i<7;i++) strip(k,at,-2.464+i*.076,s*1.156,.046,s*.411,dark,.012,4);
    strip(k,at,3.794,s*1.35,.341,.062*s,satin,.01,2);
  }
  smokedPanel(k,at,4.919,Math.PI,.817,1.619);
  const wing=[[.201,2.018,-1.622,2.281,.246],[.967,1.588,-1.188,2.343,.189],
    [2.047,1.361,-1.098,2.372,.176],[5.46,1.084,-.872,2.568,.138],
    [8.073,.709,-.811,2.719,.089],[10.137,.247,-.678,2.864,.063],
    [10.774,.043,-.534,2.931,.045],[10.948,-.035,-.443,2.959,.032]];
  const wingLight=mainWing(k,wing,grey,belly);
  for(const s of sides) {
    const boom=hull(k,[
      [1.797,2.382,.014,.014],[1.501,2.379,.222,.197],
      [.465,2.354,.272,.242],[-1.91,2.273,.199,.193],
      [-4.736,2.48,.146,.136],[-6.203,2.617,.118,.119],[-6.683,2.646,.035,.043],
    ],(i,j)=>j>=8&&j<16 ? belly:grey,{n:24,z:2.023*s,steps:3,rounded:true});
    for(const x of [1.493,-1.667,-3.618,-5.801]) band(k,boom,x,.024,edge,24);
    band(k,boom,-3.758,.147,stripe,24);
    foil(k,[[0,-4.876,-6.284,2.59,.113],[1.843,-4.815,-6.412,2.617,.105],
      [2.917,-5.414,-6.148,2.737,.052]],grey,satin,s);
  }
  tail(k,[[2.449,-4.31,-6.531,2.023,.146],[3.443,-4.812,-6.427,2.31,.103],
    [4.183,-5.435,-6.288,2.566,.067],[4.439,-5.748,-6.172,2.637,.046]],grey,'A1');
  const hub=[-3.212,2.218,0];
  hull(k,[[-3.157,2.218,.18,.18],[-3.323,2.218,.189,.189],
    [-3.542,2.218,.117,.117],[-3.631,2.218,.023,.023]],(i)=>i===0?steel:edge,{n:28,steps:2});
  return {hub,lamps:flightLamps(k,wingLight,[-6.286,2.591,0],at(2.187,0,.009))};
}

// A wide crescent interrupted by the intake above the centre section.
// Its tips turn up into short swept endplates.
function high(k) {
  const core=[
    [9.212,3.107,.025,.022],[8.549,3.153,.747,.521,.398],
    [7.452,3.218,1.266,.856,.714],[5.811,3.248,1.714,1.043,.913],
    [3.147,3.291,1.855,.987,.956],[1.842,3.297,1.814,.907,.919],
    [-.714,3.293,1.628,.798,.835],[-2.811,3.284,1.303,.673,.689],
    [-4.577,3.252,.878,.482,.531],[-6.237,3.214,.552,.335,.347],
    [-7.157,3.188,.214,.187,.184],[-7.617,3.206,.039,.043,.042],
  ];
  const at=hull(k,core,(i,j)=>i===0 ? grey : j>=15&&j<33 ? belly:pearl,
    {n:48,steps:4,shape:.921,rounded:true});
  for(const x of [8.541,7.461,5.826,3.156,1.836,-.728,-2.813,-4.601,-6.211])
    band(k,at,x,.026,edge,48);
  for(const s of sides) {
    for(const [x,l] of [[6.21,.827],[3.412,1.798],[2.034,.851]])
      access(k,at,x,l,s*.332,s*.477);
    for(const [x,l] of [[6.463,.721],[4.119,1.245],[.663,1.56],[-2.364,1.423],[-4.523,1.076]])
      access(k,at,x,l,s*2.481,s*.518);
    // Slim fairings keep the transition from nose to wing continuous.
    hull(k,[[6.614,3.378,.027,.028,.025,1.063*s],
      [5.479,3.419,.565,.459,.389,1.366*s],
      [3.001,3.431,.823,.497,.426,1.671*s],
      [.129,3.413,.717,.459,.37,1.838*s],
      [-2.893,3.396,.594,.376,.32,2.032*s],
      [-5.614,3.34,.268,.193,.173,2.114*s],
      [-6.724,3.341,.027,.032,.031,2.149*s]],
      pearl,{n:28,steps:3,shape:1.127});
    smokedPanel(k,at,7.951,s*1.966,.623,.523);
  }
  const wing=[[.084,8.247,-6.767,3.339,.701],[1.856,6.024,-6.721,3.353,.527],
    [4.065,3.942,-5.192,3.363,.418],[6.316,2.129,-5.914,3.37,.366],
    [8.117,.864,-4.436,3.386,.297],[11.861,-.829,-5.037,3.471,.256],
    [14.323,-2.182,-5.476,3.667,.195],[16.843,-3.931,-6.274,3.972,.137],
    [18.23,-5.269,-6.889,4.197,.092],[18.879,-5.794,-7.083,4.353,.073]];
  const wingLight=mainWing(k,wing,pearl,edge);
  tail(k,[[4.227,-5.402,-7.014,18.578,.088],[5.058,-6.048,-7.203,19.184,.073],
    [5.574,-6.762,-7.288,19.515,.046],[5.738,-6.939,-7.333,19.586,.034]],grey,'V2');
  const fan=[1.887,4.823,0];
  const duct=hull(k,[[1.818,4.823,.693,.658,.664],[.71,4.696,.777,.731,.767],
    [-1.651,4.378,.716,.697,.713],[-4.471,4.021,.581,.512,.555],
    [-5.872,3.873,.457,.39,.419],[-6.446,3.828,.375,.318,.341]],
    (i,j)=>i===4 ? steel : j>=14&&j<26 ? grey:pearl,{n:40,steps:4,front:dark,rear:dark});
  for(const x of [1.294,.784,-1.647,-3.376,-5.814]) band(k,duct,x,.034,edge,40);
  band(k,duct,.369,.189,stripe,40);
  const lip=[[.692,1.617],[.724,1.922],[.714,2.113],[.683,2.18],
    [.627,2.195],[.591,2.134],[.557,2.01],[.548,1.823]];
  const intake=new THREE.LatheGeometry(lip.map(([r,x])=>new THREE.Vector2(r,x)),48);
  k.part(intake.rotateZ(-Math.PI/2).scale(1,.958,1).translate(0,fan[1],0),steel);
  // Rolled edge and a recessed dark face inside the tail of the pod.
  const outlet=[[.226,-6.414],[.237,-6.502],[.309,-6.742],[.331,-6.79],
    [.369,-6.764],[.396,-6.671],[.401,-6.519],[.392,-6.364]];
  const exhaust=new THREE.LatheGeometry(outlet.map(([r,x])=>new THREE.Vector2(r,x)),32);
  k.part(exhaust.rotateZ(-Math.PI/2).scale(1,.847,1).translate(0,3.828,0),steel);
  return {fan,lamps:flightLamps(k,wingLight,[-7.656,3.206,0],at(4.598,0,.009))};
}

// Brushed, curved vanes recessed behind the rolled inlet lip. One
// shared rotor moves with the watch clock, independently of the body.
function turbine() {
  const k=aircraftKit();
  const graphite=tone(0x44484d,.85,.56,COAT.alloy);
  for(let j=0;j<21;j++) {
    const g=new THREE.PlaneGeometry(1,1,2,4), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=p.getX(i), v=p.getY(i)+.5, r=.08+.435*v;
      const a=tau*j/21+.15*v+.143*v*v-.262*u;
      p.setXYZ(i,.027*u+.031*(1-v),r*Math.cos(a),r*Math.sin(a));
    }
    g.computeVertexNormals();
    k.part(g,j%3===0?steel:graphite);
  }
  hull(k,[[.248,0,.012,.012],[.21,0,.087,.087],[.083,0,.123,.123],
    [-.039,0,.126,.126]],graphite,{n:24,steps:2,rounded:true});
  return k.geometry();
}

const collection=new Map();
function modelOf(type) {
  if(collection.has(type)) return collection.get(type);
  const k=aircraftKit();
  let rotor, detail;
  if(type==='PATROL') {
    detail={lamps:flightLamps(k,[-4.975,2.683,7.167],[-8.704,2.643,0],[.926,3.576,0])};
  } else if(type==='MALE') {
    detail=medium(k);
    const blades=aircraftKit();
    propellerBlades(blades,0,0,0,.653,0,3);
    rotor=blades.geometry();
  } else if(type==='HALE') {
    detail=high(k);
    rotor=turbine();
  } else throw new RangeError('Unknown flyby '+type);
  const body=type==='PATROL'?airborneFighter(k):k.geometry();
  body.computeBoundingBox();
  const {min,max}=body.boundingBox;
  const model={body:indexAirframe(body),rotor:rotor&&indexAirframe(rotor),
    ...detail,span:max.z-min.z,length:max.x-min.x};
  collection.set(type,model);
  return model;
}

// These models only fly past. Gear is stowed, and the scene supplies
// the world transform. Rewinding leaves each moving part in the same pose.
export function redAircraft(type) {
  const model=modelOf(type), body=aircraftMesh(model.body);
  const group=airframeGroup(body), lamps=aircraftLights(...model.lamps);
  body.name='airframe';
  group.name=type;
  group.rotation.order='ZYX';
  group.add(body,lamps.lights);
  const rotor=model.rotor&&aircraftMesh(model.rotor);
  const blur=model.hub&&propellerBlur(3,1.348);
  if(rotor) {
    rotor.position.set(...(model.hub||model.fan));
    rotor.name=model.hub?'pusher':'duct fan';
    group.add(rotor);
    if(blur) {
      blur.position.copy(rotor.position);
      group.add(blur);
    }
  }
  function update(a,t,world) {
    lamps.update(a,t,world);
    if(!rotor) return;
    const on=lamps.lights.visible;
    rotor.rotation.x=on ? t*41.23:.27;
    if(blur) {
      blur.rotation.x=rotor.rotation.x;
      blur.visible=on;
      rotor.visible=!on;
    }
  }
  return {group,model,update,dispose:lamps.dispose};
}
