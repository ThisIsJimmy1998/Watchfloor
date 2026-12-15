import {photoAngle} from './photo-angle.js';
import {renderMode} from './photo-modes.js';
import {sunDirection, geodeticPosition} from './world.js';
import * as THREE from 'three';
import { detailedModel, updateDetailedModel } from './models.js';
import { createOcean } from './ocean.js';
import { redFlight } from './red-fleet.js';
import { createShoreScene, updateShoreScene } from './shore-scene.js';
import { createSkyStage } from './sky-pass.js';
import { clamp, positionAt } from './timeline.js';

const WIDTH = 2160, HEIGHT = 1620;

function underway(route, time) {
  if (!route?.length) return true;
  const a = positionAt(route, time);
  const b = positionAt(route, time + 1);
  return Math.abs(a.lat - b.lat) + Math.abs(a.lon - b.lon) > 1e-8;
}

// A repeatable grain tile avoids reading back every pixel of the still.
function finishFrame(source, clarity, time) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d', {alpha: false});
  ctx.drawImage(source, 0, 0, WIDTH, HEIGHT);
  const haze = ctx.createLinearGradient(0, 0, WIDTH * .4, HEIGHT);
  haze.addColorStop(0, `rgba(213,226,230,${.09 + .38 * (1 - clarity)})`);
  haze.addColorStop(1, `rgba(188,214,223,${.01 + .12 * (1 - clarity)})`);
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const tile = document.createElement('canvas');
  tile.width = tile.height = 192;
  const grain = tile.getContext('2d');
  const image = grain.createImageData(tile.width, tile.height);
  let seed = Math.floor(time);
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = seed >>> 24;
    image.data[i + 3] = 11 + 26 * (1 - clarity);
  }
  grain.putImageData(image, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  return canvas;
}

// A detached still of the simulation at t seconds. The live view can continue
// changing camera, lighting and time without changing a previously saved image.
// Transform Earth-fixed lighting to the tangent frame of this model. The
// axes and future-course sample are shared with the moving scene.
export function frameLight(asset,t,epoch) {
  if(!asset?.route?.length || !Number.isFinite(Date.parse(epoch)))return new THREE.Vector3(.55,.9,.14).normalize();
  const a=positionAt(asset.route,t), b=positionAt(asset.route,t+20);
  const up=geodeticPosition(a.lat,a.lon).normalize();
  const forward=geodeticPosition(b.lat,b.lon).projectOnPlane(up);
  if(forward.lengthSq()<1e-10){
    const azimuth=a.lon*Math.PI/180;
    forward.set(-Math.sin(azimuth),0,-Math.cos(azimuth));
  }
  forward.normalize();
  const side=new THREE.Vector3().crossVectors(up,forward);
  const light=sunDirection(Date.parse(epoch),t);
  return new THREE.Vector3(light.dot(side),light.dot(up),light.dot(forward));
}
// Contact-specific starting bearings keep two adjacent vessels from looking like
// the same turntable. Use a stable hash, never the previous frame's animation.
function wakePhase(id) {
  let hash=2166136261;
  for(const c of id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  hash=Math.imul(hash^(hash>>>16),0x7feb352d);
  return ((hash^(hash>>>15))>>>0)/4294967296;
}
function poseStudio(camera, model, t, aircraft, orbital, shore) {
  const phase = model?.userData.waterPhase ?? .5;
  const {azimuth, elevation} = photoAngle(t, orbital, aircraft, shore, phase);
  const radius = shore==='wind' ? 16.5 : shore==='yard' ? 19.6 : shore==='sam' ? 14.3 : aircraft ? 12.9 : 12.8;
  const aim = shore==='wind' ? 1.72 : shore==='yard' ? 1.24 : shore ? .78 : aircraft ? .15 : .48;
  camera.position.setFromSphericalCoords(radius, Math.PI / 2 - elevation, azimuth);
  camera.position.y += aim;
  camera.lookAt(0, aim, 0);
  if (model && !shore) {
    // Keep the water level while the miniature gently lifts and tilts.
    const swell=t+phase*9;
    model.position.y = aircraft ? .04 * Math.sin(t * .46) : .014 * Math.sin(swell * 1.17);
    model.rotation.z = aircraft ? .055 * Math.sin(t * .29) : .017 * Math.sin(swell * .83);
    model.rotation.x = aircraft ? 0 : .006 * Math.sin(swell * 1.17 + 1.1);
  }
}

// The camera keeps one GPU context for the whole pass. Reuse the water and
// lighting while subjects change, and release it when the player leaves.
export function createStudio(epoch,{live=false,orbital=false}={}){
  const renderer = new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:live});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, WIDTH/HEIGHT, .1,64);
  const sun = new THREE.DirectionalLight(0xffecd0,3.1);
  const fill = new THREE.HemisphereLight(0xcfe7ff,0x6398a6,1.75);
  const rim = new THREE.DirectionalLight(0xb2dcff);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(12,12,120,120).rotateX(-Math.PI/2),
    new THREE.ShadowMaterial({color:0x071d30,depthWrite:false}));
  shade.position.y=.008;
  shade.receiveShadow=true;
  scene.add(sun,fill,rim,shade);
  const drawOcean=createOcean(scene,{aerial:true,shadow:shade});
  const stage=createSkyStage(scene);
  const openWater=new THREE.Object3D();
  const models=new Map();
  let current;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:5,far:16});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(live?1024:2048);
  sun.shadow.radius=1.6;
  sun.shadow.normalBias=.003;
  sun.shadow.bias=-.00012;
  const previewWidth=globalThis.innerWidth >= 1100 ? 1920 : 1440;

  function render(asset,t,quality,phase=null,mode='EO',source,cloud=0,crop){
    mode=renderMode(mode);
    const clarity=clamp(quality,0,1), aircraft=asset?.kind==='aircraft';
    const shore=asset?.kind==='shore' && asset.theme;
    if(live){
      const width=crop?.width ?? previewWidth, height=crop?.height ?? previewWidth*.75;
      if(renderer.domElement.width!==width || renderer.domElement.height!==height)
        renderer.setSize(width,height,false);
    }else{
      const scale=.55+clarity*.45;
      renderer.setSize(Math.round(WIDTH*scale),Math.round(HEIGHT*scale),false);
    }
    if(current)current.visible=false;
    let model=asset&&models.get(asset.id);
    if(asset&&!model){
      model=shore ? createShoreScene(shore) : detailedModel(asset);
      if(!shore&&!aircraft)model.userData.waterPhase=wakePhase(asset.id);
      models.set(asset.id,model);
      scene.add(model);
      const wake=model.getObjectByName('wake');
      if(wake)wake.visible=false;
    }
    current=model;
    shade.visible=!!model&&!aircraft;
    // A consistent studio light keeps the monochrome artwork legible overnight.
    const light=mode==='SAR' ? new THREE.Vector3(.68,.75,-.35).normalize()
      : frameLight(asset || source,t,epoch);
    const daylight=THREE.MathUtils.smoothstep(light.y,-.09,.12);
    const sunset=1-THREE.MathUtils.smoothstep(light.y,.015,.4);
    if(model){
      model.visible=true;
      if(shore)updateShoreScene(model,t,1-daylight);
      else updateDetailedModel(model,t,1-daylight);
    }
    // A wide establishing view gives the player room to frame a photograph.
    camera.fov=live?(aircraft?34:45):(aircraft?23:28.5);
    camera.updateProjectionMatrix();
    poseStudio(camera,model,t,aircraft,orbital,shore);
    const extent=shore==='yard' ? 10 : shore==='solar' ? 9 : shore ? 6 : 3;
    if(sun.shadow.camera.right!==extent){
      Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:shore?1:5,far:shore?23:16});
      sun.shadow.camera.updateProjectionMatrix();
    }
    // A cool edge light separates the silhouette from the sea in backlight.
    // Keep the key light and its shadows in the same frame as the ocean.
    rim.position.set(-camera.position.x,0,-camera.position.z).normalize();
    rim.position.y=.46;
    rim.intensity=.22+.32*daylight;
    const cover=mode==='EO' ? clamp(cloud,0,1) : 0;
    shade.material.opacity=.27*THREE.MathUtils.smoothstep(light.y,.025,.24)*(1-.88*cover);
    stage(camera,phase,4);
    sun.position.copy(light).multiplyScalar(10);
    sun.color.setHex(0xffecd0).lerp(new THREE.Color(0xff9755),.86*sunset);
    sun.intensity=3.1*daylight*(1-.77*cover);
    sun.castShadow=light.y>.025;
    fill.intensity=.46+(1.29+.58*cover)*daylight;
    renderer.toneMappingExposure=1.12+.24*(1-daylight);
    const p=new THREE.Vector3(0,aircraft?-2:0,0);
    const hull=!!asset&&!shore&&!aircraft;
    // Keep the same distant layers under a passing aircraft.
    const highBackdrop=aircraft && !!redFlight(asset);
    drawOcean({p,model:openWater,shore,coast:shore&&model.userData.shoreline,hull,highBackdrop,variant:model?.userData.waterPhase,
      moving:hull&&underway(asset.route,t)},camera,light,t,cloud);
    // Render only the visible rectangle of the 4:3 negative. A tall or
    // ultrawide screen gets the same pixel density all the way to the edges.
    if(live && crop){
      const {zoom,x,y,width,height}=crop;
      const w=Math.min(4,3*width/height), h=Math.min(3,4*height/width);
      camera.setViewOffset(4*zoom,3*zoom,2*zoom-w*(.5+x),1.5*zoom-h*(.5+y),w,h);
    }
    try { renderer.render(scene,camera); }
    finally { if(live && crop)camera.clearViewOffset(); }
    return live?renderer.domElement:finishFrame(renderer.domElement,clarity,t);
  }
  function dispose(){
    const textures=new Set();
    scene.traverse(obj=>{
      obj.shadow?.dispose();
      obj.geometry?.dispose();
      const texture=obj.material?.uniforms?.noiseMap?.value;
      if(texture)textures.add(texture);
      obj.material?.dispose();
    });
    textures.forEach(texture=>texture.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }
  // Project the visible artwork only at shutter time. Exclude the water,
  // shadows and wake so a frame of empty ocean cannot score a perfect crop.
  function subjectBounds(){
    if(!current?.visible)return null;
    const view=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(current.userData.photoBounds){
      // Limit framing credit to the featured activity, excluding the terrain.
      const bounds=current.userData.photoBounds.clone().applyMatrix4(view.multiply(current.matrixWorld));
      return {left:(1+bounds.min.x)/2,right:(1+bounds.max.x)/2,
        top:(1-bounds.max.y)/2,bottom:(1-bounds.min.y)/2};
    }
    const matrix=new THREE.Matrix4(), point=new THREE.Vector3();
    let left=Infinity, top=Infinity, right=-Infinity, bottom=-Infinity;
    current.traverseVisible(mesh=>{
      const positions=mesh.geometry?.attributes?.position;
      if(!mesh.isMesh || mesh.name==='wake' || !positions)return;
      matrix.multiplyMatrices(view,mesh.matrixWorld);
      for(let i=0;i<positions.count;i++){
        point.fromBufferAttribute(positions,i).applyMatrix4(matrix);
        const u=.5+.5*point.x, v=.5-.5*point.y;
        left=Math.min(left,u);right=Math.max(right,u);
        top=Math.min(top,v);bottom=Math.max(bottom,v);
      }
    });
    return Number.isFinite(left)?{left,top,right,bottom}:null;
  }
  return {render,dispose,subjectBounds};
}
export function captureFrame(asset,t=0,quality=1,epoch) {
  const studio=createStudio(epoch);
  try {return studio.render(asset,t,quality);}
  finally {studio.dispose();}
}
