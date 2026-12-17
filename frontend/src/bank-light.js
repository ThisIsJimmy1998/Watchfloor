// Short timber pier heads, their railings, and the lantern house of a
// small fishing settlement. All elevations are relative to the deck.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {lightTime,nightLight} from './night-light.js';
import {unitBox} from './target-core.js';
import {P} from './target-works.js';
import {lightHouse} from './scenic-props.js';

export function beacon(d,lights,x,z,options) {
  const before=lights.pulses.length;
  lightHouse(d,x,z,options);
  const {yaw=0,height,length,width,seed}=options;
  // The beam sweeps past the lantern's eight panes. The low porch
  // light below stays on all night. Only the porch casts light down.
  const phase=.173*(seed%5);
  const outward=lights.outward ??= new Set();
  function pulse(index,offset) {
    const lamp=lights.pulses[index];
    lamp[1]=offset;
    lamp[2]=2;
    outward.add(lamp[0]);
  }
  pulse(before,phase);
  pulse(before+1,phase+.25);
  const r=Math.min(.184*length,.256*width);
  d.in(x,z,yaw,()=>d.in(-.294*length,-.087*width,0,()=>{
    const [u,v]=d.where(0,0), [a,b]=d.where(0,1);
    const y=lights.lamps[7*lights.pulses[before+1][0]+1];
    (lights.lenses ??= []).push({x:u,z:v,y,radius:r*.519,height:(height-.336)*.094,
      phase:phase+.25,yaw:Math.atan2(a-u,b-v)});
    for (let i=1;i<8;i++) {
      const a=i*Math.PI/4;
      d.bulb(.553*r*Math.sin(a),.553*r*Math.cos(a),'warm',1.52,
        .336+(height-.336)*.842);
      pulse(lights.pulses.length-1,phase+.25+i/8);
    }
  }));
}

export function jetty(d,x,z,yaw,length,width,side=1) {
  d.in(x,z,yaw,()=>{
    const n=Math.ceil(length/3.7);
    for (const s of [-1,1]) {
      d.box(length*.5,s*width*.32,length,.17,.27,P.timber,-.43);
      for (let i=0;i<=n;i++) {
        const u=i*length/n, v=s*width*.381;
        d.pole(u,v,.154,3.86,P.timber,-3.54);
        d.pole(u,v,.163,.086,P.steel,.32);
      }
    }
    d.box(length*.5,0,length+.46,width,.216,P.timber,-.2);
    const planks=Math.ceil(length/.41);
    for (let i=0;i<planks;i++) d.plate((i+.5)*length/planks,0,
      length/planks-.034,width-.12,i%4===0?P.timber:P.earth,.027);
    for (const h of [.58,1.014]) d.box(length*.48,width*.47*side,
      length*.96,.065,.071,P.cream,h);
    for (let i=0;i<=n;i++) d.box(length*.96*i/n,width*.47*side,.083,.083,1.04,P.wall,.017);
    d.cyl(length,0,width*.88,.23,P.old,-.189);
    d.cyl(length,0,width*.827,.08,P.fresh,.02);
    d.pole(length,-side*width*.529,.124,1.18,P.galv,.1);
    d.pole(length,-side*width*.529,.177,.189,P.white,1.28);
    d.bulb(length,-side*width*.529,'cool',.72,1.5);
  });
}

export function mooring(d,x,z,yaw,scale) {
  d.in(x,z,yaw,()=>{
    // A floating painter sags into the water between the bow and the
    // mooring float. The free end rises part way up the gunwale.
    const end=8.2*scale;
    d.cyl(end,0,.276,.48,P.white,-.13);
    d.cyl(end,0,.282,.184,P.orange,.108);
    d.cyl(end,0,.083,.178,P.galv,.342);
    d.box(end-.381,0,.57,.21,.102,P.steel,.174);
    const bow=4.75*scale, span=(end-.39)-bow, fall=.76*scale-.109;
    d.put(painter,P.timber,bow+span*.5,.109+fall*.5,0,
      Math.hypot(span,fall),.047,.047,0,-Math.atan2(fall,span));
  });
}
const painter=unitBox.toNonIndexed();

// The moving highlight strikes successive panes just behind the metal
// frame. The existing beacon points carry it into very wide pictures.
export function beaconGlass(group,lights) {
  for (const {x,y,z,radius,height,phase,yaw} of lights.lenses || []) {
    const geometry=new THREE.CylinderGeometry(radius,radius,height,36,1,true);
    const material=new THREE.ShaderMaterial({
      uniforms:{wfNight:nightLight,wfTime:lightTime,wfCurve:{value:CURVE},wfPhase:{value:phase}},
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`
        uniform vec3 wfCurve;
        varying vec2 wfPane;
        varying float wfLift;
        void main() {
          vec4 w=modelMatrix*vec4(position,1.);
          vec2 off=w.xz-wfCurve.xy;
          w.y-=wfCurve.z*dot(off,off);
          wfPane=normal.xz;
          wfLift=2.*uv.y-1.;
          gl_Position=projectionMatrix*viewMatrix*w;
        }`,
      fragmentShader:`
        uniform float wfNight,wfTime,wfPhase;
        varying vec2 wfPane;
        varying float wfLift;
        void main() {
          if (wfNight<.001) discard;
          float a=6.2831853*fract(.625*wfTime-wfPhase);
          float ray=dot(normalize(wfPane),vec2(sin(a),cos(a)));
          float bloom=smoothstep(.02,1.,ray);
          float beam=smoothstep(.72,.995,ray);
          float y=abs(wfLift);
          float light=.047+.31*bloom+beam*(.48+.43*(1.-y));
          gl_FragColor=vec4(1.,.61+.26*beam,.29+.16*beam,wfNight*light*(1.-.58*y));
        }`,
    });
    const glass=new THREE.Mesh(geometry,material);
    glass.position.set(x,y-.04,z);
    glass.rotation.y=yaw;
    glass.name='lighthouse glass';
    glass.renderOrder=4;
    glass.onBeforeRender=(_r,_s,_c,g,m)=>g.setDrawRange(0,m===material ? Infinity : 0);
    glass.onAfterRender=()=>geometry.setDrawRange(0,Infinity);
    geometry.addEventListener('dispose',()=>material.dispose());
    group.add(glass);
  }
}
