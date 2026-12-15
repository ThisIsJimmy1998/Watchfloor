import * as THREE from 'three';
import {buildPortraitHull} from './models.js';
import {createOcean} from './ocean.js';
import {clamp} from './timeline.js';

const artworks={
  onyx:{name:'Onyx',label:'01   /   DESTROYER',size:1},
  ember:{name:'Ember',label:'02   /   FRIGATE',size:.85},
  sable:{name:'Sable',label:'03   /   WORKBOAT',size:.73}
};
// Share materials with the watch. Keep the third set piece out of the
// two-boat film unless the player actually opens its gallery view.
export function fleet(scene) {
  const proportions=new Map();
  function addHull(type){
    const hull=buildPortraitHull(type);
    // Normalize once, so repeated visits never accumulate scale changes.
    proportions.set(hull,hull.scale.clone().divideScalar(hull.scale.x));
    scene.add(hull);
    return hull;
  }
  const onyx=addHull('onyx'), ember=addHull('ember');
  const cast={onyx,ember};
  const water={p:new THREE.Vector3(),model:new THREE.Group(),moving:true};
  const pose=(hull,x,z,yaw,s,t)=>{
    hull.scale.copy(proportions.get(hull)).multiplyScalar(s);
    hull.rotation.set(.018*Math.cos(t*1.5),yaw,.009*Math.sin(t*1.27),'YXZ');
    hull.position.set(x,.019*s*Math.sin(t*1.81),z);
  };
  function waves(hull) {
    // The water mesh points along +Z, the set pieces along +X. Keep the
    // waterline level even when the painted hull rocks.
    water.p.set(hull.position.x,0,hull.position.z);
    water.model.rotation.y=hull.rotation.y+Math.PI/2;
    water.model.scale.setScalar(1.56*hull.scale.x);
    return water;
  }
  return {
    pass(t) {
      ember.visible=onyx.visible=true;
      if(cast.sable)cast.sable.visible=false;
      pose(onyx,-1.8+.21*t,-13.9+.062*t,-.33,1.04,t);
      pose(ember,8.52+.16*t,-21.2+.05*t,-.29,.79,t+2);
      return waves(onyx);
    },
    portrait(subject,t) {
      if(!cast[subject])cast[subject]=addHull(subject);
      const hull=cast[subject];
      for(const ship of Object.values(cast))ship.visible=ship===hull;
      pose(hull,0,0,0,artworks[subject].size,t);
      return waves(hull);
    },
  };
}

export function disposeStage(scene,renderer) {
  const resources=new Set();
  scene.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.shadow)resources.add(o.shadow);
    if(o.material)for(const m of [o.material].flat()){
      if(m.map)resources.add(m.map);
      if(m.uniforms?.noiseMap)resources.add(m.uniforms.noiseMap.value);
      resources.add(m);
    }
  });
  for(const resource of resources)resource.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}

// Recover the centres of the small, batched window and lamp surfaces.
// One additive point pass draws soft haloes without a full-screen blur.
function cabinGlow(ship) {
  const lights=ship.getObjectByName('Cabin lights');
  const {position,color}=lights.geometry.attributes;
  const clusters=[];
  for(let i=0;i<position.count;i++){
    const v=new THREE.Vector3().fromBufferAttribute(position,i);
    let cluster=clusters.find(item=>item.origin.distanceToSquared(v)<.023);
    if(!cluster){
      cluster={origin:v,center:new THREE.Vector3(),tint:new THREE.Color().fromBufferAttribute(color,i),count:0};
      clusters.push(cluster);
    }
    cluster.count++;
    cluster.center.add(v);
  }
  const geo=new THREE.BufferGeometry(),xyz=[],colors=[];
  for(const {center,count,tint} of clusters){
    center.divideScalar(count);
    center.z+=.02*Math.sign(center.z);
    xyz.push(...center.toArray());colors.push(...tint.toArray());
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('tint',new THREE.Float32BufferAttribute(colors,3));
  const glow=new THREE.Points(geo,new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
    uniforms:{strength:{value:0},height:{value:720}},
    vertexShader:`
      uniform float height;
      attribute vec3 tint;
      varying vec3 rgb;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_Position.z-=.00004*gl_Position.w;
        gl_PointSize=clamp(height*.184*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/max(.2,-p.z),4.,128.);
        rgb=sqrt(tint);
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec3 rgb;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float r=dot(d,d);
        float halo=.35*exp(-19.*r)+.65*exp(-115.*r)+.9*exp(-670.*r);
        gl_FragColor=vec4(rgb,strength*halo);
      }`
  }));
  glow.renderOrder=2;
  ship.add(glow);
  return glow;
}

// Keep the original preset IDs and the same sun direction for sky, sea
// and shadows. Only the night portrait uses a separate moonlight key.
const looks=[
  {name:'sunset', sun:[.04,.065,-1], color:0xffb577, key:4.2, bounce:1.1, fill:1.44, exposure:1.08, lamps:.28},
  {name:'day', sun:[.65,.91,.31], color:0xfff3e6, key:2.35, bounce:.7, fill:1.7, exposure:.93, lamps:0, climate:'clear'},
  {name:'night', sun:[-.42,-.27,-1], moon:[.7,.65,-1], color:0x9bb5ff, key:1.1, bounce:.21, fill:.35, exposure:1, lamps:.97},
  {name:'overcast', sun:[-.24,.54,.72], color:0xe1e9ff, key:.84, bounce:.68, fill:2.2, exposure:.92, lamps:.08, climate:'overcast'},
  {name:'sunrise', sun:[-.34,.135,1], color:0xffcb9e, key:3.25, bounce:.54, fill:1.53, sky:0xb6d4ff, exposure:1, lamps:.16}
];

export function galleryLight(index){
  const look=looks[index];
  const sun=new THREE.Vector3(...look.sun).normalize();
  const keyDirection=look.moon ? new THREE.Vector3(...look.moon).normalize() : sun;
  return {...look,sun,keyDirection};
}

export function mountHarbor(parent,onClose){
  const root=document.createElement('section'),previous=document.activeElement;
  root.className='wf-harbor';root.tabIndex=-1;
  root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.setAttribute('aria-label','Fleet gallery');
  root.innerHTML=`
    <canvas aria-label="Drag to rotate the scene. Scroll or use plus and minus to zoom." tabindex="0"></canvas>
    <header><div>OPFOR &nbsp; / &nbsp; FLEET GALLERY</div><button data-still aria-label="Save gallery still" title="Download the current frame without controls">Save still ↓</button><button data-close>Back to watch &nbsp; ×</button></header>
    <div class="harbor-card"><small></small><h2></h2></div>
    <footer>
      <div role="group" aria-label="Ships"><button data-ship="onyx">Onyx</button><button data-ship="ember">Ember</button><button data-ship="sable">Sable</button></div>
      <div role="group" aria-label="Lighting"><button data-light="4">Sunrise</button><button data-light="1">Day</button><button data-light="0">Sunset</button><button data-light="3">Overcast</button><button data-light="2">Night</button></div>
      <div role="group" aria-label="Camera"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-orbit>Orbit</button><button data-zoom="1" aria-label="Zoom in">+</button></div>
      <p role="status">Drag or use arrow keys to look around. Scroll to zoom.</p>
    </footer>`;
  const get=q=>root.querySelector(q), canvas=get('canvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(39,1,.015,160);
  const drawSea=createOcean(scene), ships=fleet(scene);
  const haloes=new Map();
  const workLight=new THREE.PointLight(0xffb376,0,2.42,1.55);
  scene.add(workLight);
  const key=new THREE.DirectionalLight(), fill=new THREE.HemisphereLight(0xc4dbff,0x8b7c74,1.45);
  const bounce=new THREE.DirectionalLight(0xc8dfff,1.3);
  bounce.position.set(-1,1,2);scene.add(bounce,key,fill);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.4,far:25});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=.009;
  key.shadow.bias=-.00018;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let orbit=!reduced,angle=.31,tilt=.18,magnification=1,subject='onyx',last,t=0;
  let look;
  function lighting(i){
    look=galleryLight(i);
    key.position.copy(look.keyDirection).multiplyScalar(14);
    key.color.set(look.color);
    key.intensity=look.key;
    bounce.intensity=look.bounce;
    fill.color.set(look.sky??0xc4dbff);
    fill.intensity=look.fill;
    renderer.toneMappingExposure=look.exposure;
    for(const b of root.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',Number(b.dataset.light)===i);
  }
  function choose(name){
    subject=name;
    get('h2').textContent=artworks[name].name;
    get('small').textContent=artworks[name].label;
    for(const b of root.querySelectorAll('[data-ship]'))b.setAttribute('aria-pressed',b.dataset.ship===name);
  }
  function autoplay(value){
    orbit=value; get('[data-orbit]').setAttribute('aria-pressed',orbit);
  }
  function zoom(delta){magnification=clamp(magnification*Math.exp(delta),.66,4);}
  for(const b of root.querySelectorAll('[data-light]'))b.onclick=()=>lighting(Number(b.dataset.light));
  for(const b of root.querySelectorAll('[data-ship]'))b.onclick=()=>choose(b.dataset.ship);
  for(const b of root.querySelectorAll('[data-zoom]'))b.onclick=()=>zoom(.18*Number(b.dataset.zoom));
  get('[data-orbit]').onclick=()=>autoplay(!orbit);
  get('[data-close]').onclick=onClose;
  const still=get('[data-still]');
  still.onclick=()=>{
    if(still.disabled)return;
    still.disabled=true;
    const preset=look.name;
    const title=artworks[subject].name;
    const stamp=new Date().toISOString().replace(/[^0-9]/g,'');
    // Request the copy in the same task that draws the frame. A later
    // tick can see a cleared WebGL buffer on some browsers.
    drawFrame();
    canvas.toBlob(blob=>{
      if(!root.isConnected)return;
      still.disabled=false;
      if(!blob){get('p').textContent='Could not save this still.';return;}
      const a=document.createElement('a');
      a.download='Coral-Horizon-'+title+'-'+preset+'-'+stamp+'.png';
      const url=URL.createObjectURL(blob);
      a.href=url;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      get('p').textContent=title+' · '+preset+' · PNG download started';
    },'image/png');
  };
  function rotate(x,y){
    autoplay(false);
    angle-=x; tilt=clamp(tilt+y,.02,1.39);
  }
  let drag=null;
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    rotate((e.clientX-drag.x)*.008,(e.clientY-drag.y)*.006);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onwheel=e=>{e.preventDefault();zoom(clamp(-e.deltaY*.002,-.25,.25));};
  root.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();onClose();return;}
    if(e.key==='Tab'){
      const controls=[canvas,...root.querySelectorAll('button')];
      if(e.shiftKey&&document.activeElement===canvas){e.preventDefault();controls.at(-1).focus();}
      else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();canvas.focus();}
      return;
    }
    const moves={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]};
    if(Object.hasOwn(moves,e.key))rotate(...moves[e.key]);
    else if(e.key==='+'||e.key==='=')zoom(.12);
    else if(e.key==='-')zoom(-.12);
    else return;
    e.preventDefault();
  };
  // Reapply the current preset and pose for saves between animation frames.
  function drawFrame(){
    const width=root.clientWidth||1280,height=root.clientHeight||720;
    const scale=Math.min(devicePixelRatio||1,Math.sqrt(2450000/(width*height)));
    const w=Math.round(width*scale),h=Math.round(height*scale);
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const size=artworks[subject].size;
    const water=ships.portrait(subject,t);
    const ship=scene.getObjectByName(artworks[subject].name);
    camera.aspect=w/h;
    const range=size*Math.max(7.55,14.8/camera.aspect);
    const flat=range*Math.cos(tilt);
    camera.zoom=magnification;
    const aim=(subject==='sable'?1.03:.73)*ship.scale.y;
    camera.position.set(flat*Math.sin(angle),aim+range*Math.sin(tilt),flat*Math.cos(angle));
    camera.lookAt(0,aim,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    drawSea(water,camera,look.sun,12340+t*84,true,look.climate);
    if(!haloes.has(subject))haloes.set(subject,cabinGlow(ship));
    const glow=haloes.get(subject);
    const lum=look.lamps;
    glow.visible=lum>0;
    glow.material.uniforms.strength.value=lum;
    glow.material.uniforms.height.value=h;
    workLight.position.set(subject==='sable'?-3.5:-1.8,subject==='sable'?1.76:1.19,.4).multiply(ship.scale);
    workLight.intensity=lum*size*size*.49;
    workLight.distance=2.45*size;
    renderer.render(scene,camera);
  }
  choose(subject);lighting(0);autoplay(orbit);
  parent.append(root);canvas.focus({preventScroll:true});
  return {
    update(now){
      const dt=last==null||document.hidden?0:clamp((now-last)/1000,0,.12);
      last=now;
      if(orbit)angle+=dt*.096;
      if(orbit||!reduced)t+=dt;
      drawFrame();
    },
    dispose(){disposeStage(scene,renderer);root.remove();previous?.focus?.({preventScroll:true});}
  };
}
