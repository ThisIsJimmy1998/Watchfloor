import * as THREE from 'three';
import {createNativeView} from './native-view.js';
import {blueMiniature,paletteFor,DESIGN_NOTES} from './blue-art.js';
import {aircraftIcon} from './tracking-art.js';
import {isAircraft as isDrone,sensorsOf,MODE_TEXT} from './sensors.js';
const cameraName=asset=>asset.name, droneClass=asset=>asset.roster?.class||'';
import './hangar.css';

// The two low-observable designs keep their place in the Hangar in an older
// saved exercise that has no such aircraft to fly.
const DESIGNS=[['RQ-170 Sentinel','graphite'],['RQ-180','pearl']];

// Roster artwork is a presentation layer. Preview choices never alter a game.
export function hangarEntries(world){
  const labels=new Map();
  for(const asset of world.assets){
    if(!isDrone(asset))continue;
    const {type,id}=asset.roster,style=paletteFor(asset);
    // what the type carries: the sensors its operator chooses among in the console
    const row=labels.get(type)||{title:type,style,level:droneClass(asset),ids:[],names:[],note:DESIGN_NOTES[style]||'',
      sensors:sensorsOf(asset).map(s=>`${s.mode} ${(s.label||MODE_TEXT[s.mode])}`)};
    row.ids.push(id);
    row.names.push(cameraName(asset)||id);
    labels.set(type,row);
  }
  const rows=[...labels.values()];
  for(const [title,style] of DESIGNS){
    if(!rows.some(row=>row.style===style))rows.push({title,style,ids:[],names:[],note:DESIGN_NOTES[style]});
  }
  return rows;
}

export function mountHangar(dialog,world){
  const choices=hangarEntries(world);
  dialog.classList.add('wf-hangar');
  const stage=document.createElement('div');
  stage.className='hangar-scene';
  stage.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p><p class="hangar-sensors"></p><p class="hangar-note"></p></div><div class="hangar-controls"><span>Drag to rotate · Scroll to zoom</span><button type="button">Reset view</button></div>';
  const nav=document.createElement('nav');
  nav.setAttribute('aria-label','Aircraft artwork');
  dialog.append(stage,nav);
  const label=stage.querySelector('small'),title=stage.querySelector('h3'),codes=stage.querySelector('p'),note=stage.querySelector('.hangar-note');
  const renderer=createNativeView({label:'Blue hangar',background:null});
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const camera=new THREE.PerspectiveCamera(25,1,.01,70);
  const scene=new THREE.Scene();
  const models=new Map();
  // Keep the daylight rig fixed as the model turns. Unreal casts the shadows.
  const lighting={sun:new THREE.Vector3(2.8,4,-.8).normalize().toArray(),
    tint:new THREE.Color(0xffe6cb).toArray(),power:3.45,ambient:1.7};
  const caption=stage.querySelector('.hangar-caption'),controls=stage.querySelector('.hangar-controls');
  const carried=stage.querySelector('.hangar-sensors');
  const bounds=new THREE.Box3(),point=new THREE.Vector3(),projection=new THREE.Matrix4();
  let model,zoom,yaw,tilt,drag,width,height,spin,rotor,selected;
  let outline=new Float32Array(0);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let profile=false,lastTurn=-Infinity,exposing=false,disposed=false;
  // Every model is shown in daylight over the cloud deck, with its shadow.
  function isDaylight(){return ['cloud','mist','dusk','graphite','pearl'].includes(selected?.style);}
  const isWing=()=>selected?.style==='graphite'||selected?.style==='pearl';
  function turn(now){
    if(!rotor||disposed||reducedMotion.matches)return;
    // Only the propeller transform changes. Keep the same mesh between samples.
    if(!exposing&&!document.hidden&&now-lastTurn>=1000/30){
      lastTurn=now;
      rotor.rotation.z=now*.018;
      renderer.render(scene,camera,lighting);
    }
    spin=requestAnimationFrame(turn);
  }
  function motion(){
    cancelAnimationFrame(spin);
    if(rotor&&!reducedMotion.matches)spin=requestAnimationFrame(turn);
  }
  reducedMotion.addEventListener('change',motion);
  function draw(){
    if(!model||disposed||exposing)return;
    const distance=isDaylight()?8.7:5;
    camera.position.set(0,Math.sin(tilt)*distance,Math.cos(tilt)*distance);
    camera.lookAt(0,0,0);
    if(isDaylight()&&!profile)camera.rotateZ(selected.style==='mist'?-.18:isWing()?-.06:-.092);
    model.rotation.y=yaw;

    // Fit the projected silhouette, including the foreshortening at oblique angles.
    camera.zoom=1;
    camera.clearViewOffset();
    camera.updateMatrixWorld();
    model.updateMatrixWorld();
    bounds.makeEmpty();
    let used=0;
    model.traverseVisible(obj=>{
      const vertices=obj.geometry?.attributes.position;
      if(!vertices||obj===rotor||!obj.visible)return;
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(obj.matrixWorld);
      for(let i=0;i<vertices.count;i++){
        bounds.expandByPoint(point.fromBufferAttribute(vertices,i).applyMatrix4(projection));
        outline[used++]=point.x;
        outline[used++]=point.y;
      }
    });
    const {min,max}=bounds;
    // Side-on the tail is directly under the roster on every model.
    // Give that pose the entire clear strip between caption and controls.
    const stacked=profile||width<660||camera.aspect<1.6;
    // A design with a note has a taller caption: start the model lower and
    // further right so the text and the aircraft keep clear of each other.
    const noted=!stacked&&!!selected?.note;
    const top=stacked?caption.offsetTop+caption.offsetHeight+8:height*(noted ? .2 : .1);
    const bottom=stacked?controls.offsetTop-8:Math.min(height*.9,controls.offsetTop-5);
    const span=stacked ? .9 : THREE.MathUtils.clamp(1.05-.155*camera.aspect,.66,.775);
    let fit=Math.min(2*span/(max.x-min.x),2*Math.max(.25,(bottom-top)/height)/(max.y-min.y));
    let cx=width*(stacked ? .5 : noted ? .58 : .572), cy=(top+bottom)/2;
    const midX=(min.x+max.x)/2,midY=(min.y+max.y)/2;
    if(!stacked){
      // A swept wing can reach behind the caption when turned. First
      // find the largest scale that lets it clear the caption with the
      // aircraft against the right and lower limits of the drawing area.
      const right=width-18, floor=controls.offsetTop-8;
      const labelWidth=noted ? Math.max(note.offsetWidth,carried.offsetWidth) : caption.offsetWidth;
      const labelX=caption.offsetLeft+labelWidth+10;
      const labelY=caption.offsetTop+caption.offsetHeight+10;
      const spaceX=2*(right-labelX)/width, spaceY=2*(floor-labelY)/height;
      for(let i=0;i<used;i+=2){
        const x=max.x-outline[i],y=outline[i+1]-min.y;
        if(x*fit>spaceX && y*fit>spaceY)fit=Math.max(spaceX/x,spaceY/y);
      }
      // Slide only as far as necessary. The normal three-quarter views
      // keep their framing, and intentional user zoom remains independent.
      const sx=width*fit/2,sy=height*fit/2;
      const roomX=Math.max(0,right-cx-(max.x-midX)*sx);
      for(let i=0;i<used;i+=2){
        if(cx+roomX+(outline[i]-midX)*sx<labelX-.05)cy=Math.max(cy,labelY+(outline[i+1]-midY)*sy);
      }
      for(let i=0;i<used;i+=2){
        if(cy+(midY-outline[i+1])*sy<labelY-.05)cx=Math.max(cx,labelX+(midX-outline[i])*sx);
      }
    }
    camera.zoom=fit*zoom;
    const shiftX=width*(.5+midX*camera.zoom/2)-cx;
    const shiftY=height*(.5-midY*camera.zoom/2)-cy;
    camera.setViewOffset(width,height,shiftX,shiftY,width,height);
    renderer.render(scene,camera,lighting);
  }
  function reset(){
    if(exposing)return;
    profile=false;
    yaw=.52;tilt=.76;
    if(isWing()){
      // A flying wing is all planform: look down on it more steeply than on
      // an aircraft with a fuselage and tail, and keep the intake in view.
      yaw=selected.style==='pearl' ? .5 : .62;
      tilt=selected.style==='pearl' ? .66 : .6;
    }else if(isDaylight()){
      // Show both wings and the forked tail immediately. Side view stays
      // available for the painted profile and wheel details.
      yaw=selected.style==='cloud' ? .74 : selected.style==='dusk' ? .54 : .63;
      tilt=selected.style==='cloud' ? .57 : .48;
    }
    zoom=1;draw();
  }
  function select(entry){
    if(exposing)return;
    if(model)scene.remove(model);
    selected=entry;
    hint.textContent='Drag to rotate · Scroll to zoom';
    if(!models.has(entry.style))models.set(entry.style,blueMiniature(entry.style));
    model=models.get(entry.style);
    model.userData.style=entry.style;
    let count=0;
    model.traverse(o=>{count+=o.geometry?.attributes.position.count||0;});
    if(outline.length<count*2)outline=new Float32Array(count*2);
    rotor=model.getObjectByName('spinning-art');motion();
    scene.add(model);
    const display=model.getObjectByName('display-wheels');
    wheelButton.hidden=!display;
    if(display){
      wheelButton.setAttribute('aria-pressed',String(display.visible));
      wheelButton.onclick=()=>{
        if(exposing)return;
        display.visible=!display.visible;
        wheelButton.setAttribute('aria-pressed',String(display.visible));draw();
      };
    }
    stage.dataset.finish=entry.style;
    label.textContent=entry.ids.length?entry.level+'  /  FLIGHT ROSTER':'NOT IN THIS EXERCISE';
    title.textContent=entry.title;
    codes.textContent=entry.ids.length?entry.names.join('   ·   '):'This saved exercise was drawn before the aircraft joined the roster';
    note.textContent=entry.note||'';note.hidden=!entry.note;
    carried.textContent=entry.sensors?.length?(entry.sensors.length>1?'Sensors, chosen at the console: ':'Sensor: ')+entry.sensors.join('  ·  '):'';carried.hidden=!entry.sensors?.length;
    for(const btn of nav.children)btn.setAttribute('aria-pressed',String(btn.dataset.style===entry.style));
    reset();
  }
  for(const entry of choices){
    const button=document.createElement('button');
    button.type='button';button.dataset.style=entry.style;
    const text=document.createElement('span');
    text.textContent=entry.title.replace(' (Block 40)','');
    const status=document.createElement('small');
    status.textContent=entry.ids.length?entry.level+' × '+entry.ids.length:'Not in this exercise';
    if(!entry.ids.length)button.classList.add('hangar-concept');
    const glyph=document.createElement('i');
    glyph.innerHTML=aircraftIcon({roster:{id:entry.ids[0],type:entry.title}},32);
    button.append(glyph);
    button.append(text,status);
    button.onclick=()=>select(entry);
    nav.append(button);
  }
  const toolbar=stage.querySelector('.hangar-controls');
  const hint=toolbar.querySelector('span');
  hint.setAttribute('role','status');
  const resetButton=toolbar.querySelector('button');
  resetButton.onclick=reset;
  const view=document.createElement('button');
  view.type='button';view.textContent='Side view';
  view.onclick=()=>{if(exposing)return;profile=true;yaw=1.51;tilt=.032;zoom=1;draw();};
  const shot=document.createElement('button');
  shot.type='button';shot.textContent='Save still ↓';shot.setAttribute('aria-label','Save aircraft still');
  const wheelButton=document.createElement('button');
  wheelButton.type='button';wheelButton.textContent='Wheels';wheelButton.hidden=true;
  toolbar.insertBefore(wheelButton,resetButton);
  toolbar.insertBefore(view,resetButton);
  toolbar.insertBefore(shot,resetButton);
  const skyImage=new Image();
  skyImage.src=window.CA_EMBEDDED?.['cloud-deck.png']||new URL('./assets/cloud-deck.png',document.baseURI).href;
  shot.onclick=async()=>{
    if(disposed||shot.disabled)return;
    shot.disabled=true;
    const frame=document.createElement('canvas');
    const name=selected.title.replace(/[^a-z0-9]+/gi,'-');
    const aircraft=selected;
    try{
      const ctx=frame.getContext('2d');
      // Pin the selected model and rotor until Unreal returns this exact view.
      // Never export the previous aircraft, even on a slow or failed capture.
      exposing=true;
      hint.textContent='Waiting for Unreal…';
      try{
        renderer.setPixelRatio(Math.max(ratio,1920/Math.max(width,height)));
        renderer.setSize(width,height,false);
        renderer.render(scene,camera,lighting);
        const canvas=await renderer.flush();
        if(disposed)return;
        frame.width=canvas.width;frame.height=canvas.height;
        ctx.drawImage(canvas,0,0);
      }finally{
        exposing=false;
        if(!disposed){renderer.setPixelRatio(ratio);resize(true);}
      }
      await skyImage.decode();
      const w=frame.width,h=frame.height;
      const scale=Math.max(w/skyImage.width,h/skyImage.height);
      const a=skyImage.width*scale,b=skyImage.height*scale;
      ctx.globalCompositeOperation='destination-over';
      ctx.drawImage(skyImage,(w-a)/2,(h-b)/2,a,b);
      const blob=await new Promise(resolve=>frame.toBlob(resolve,'image/png'));
      if(!blob)throw new Error('PNG unavailable');
      if(disposed||!stage.isConnected)return;
      const link=document.createElement('a'),url=URL.createObjectURL(blob);
      link.href=url;link.download='Coral-Horizon-'+name+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      if(selected===aircraft)hint.textContent='PNG download started';
    }catch{
      if(!disposed&&stage.isConnected&&selected===aircraft)hint.textContent='Could not save the Unreal still';
    }finally{shot.disabled=false;}
  };
  function resize(force=false){
    if(disposed||exposing)return;
    const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
    if(force!==true&&width===w&&height===h)return;
    width=w;height=h;
    renderer.setSize(width,height,false);
    camera.aspect=width/height;draw();
  }
  {
    renderer.setPixelRatio(ratio);
    const canvas=renderer.domElement;
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom.');
    stage.prepend(canvas);
    const clamp=THREE.MathUtils.clamp;
    canvas.onpointerleave=()=>stage.style.removeProperty('--cloud-shift');
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];
    };
    canvas.onpointermove=e=>{
      if(e.pointerType==='mouse'&&!reducedMotion.matches){
        const x=clamp(.5-e.offsetX/width,-.5,.5),y=clamp(.5-e.offsetY/height,-.5,.5);
        stage.style.setProperty('--cloud-shift',`translate(${x*24}px,${y*14}px)`);
      }
      if(!drag||exposing)return;
      yaw+=(e.clientX-drag[0])*.009;
      tilt=clamp(tilt+(e.clientY-drag[1])*.009,-1.54,1.54);
      drag=[e.clientX,e.clientY];draw();
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;};
    canvas.onwheel=e=>{e.preventDefault();if(exposing)return;zoom=clamp(zoom*Math.exp(-e.deltaY*.0017),.58,2.8);draw();};
    canvas.onkeydown=e=>{
      if(exposing)return;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      if(e.key.startsWith('Arrow')){
        yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight' ? .15:0;
        tilt=clamp(tilt+(e.key==='ArrowDown'?-.15:e.key==='ArrowUp' ? .15:0),-1.54,1.54);
      }else zoom=clamp(zoom*(e.key==='-' ? .9:1.1),.58,2.8);
      draw();
    };
  }
  const observer=new ResizeObserver(resize);
  observer.observe(stage);resize();select(choices[0]);
  return ()=>{
    if(disposed)return;
    disposed=true;
    observer.disconnect();
    cancelAnimationFrame(spin);
    reducedMotion.removeEventListener('change',motion);
    renderer.dispose();renderer.domElement.remove();
    const materials=new Set(),geometries=new Set();
    for(const root of models.values())root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
    for(const g of geometries)g.dispose();
    for(const m of materials)m.dispose();
  };
}
