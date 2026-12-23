// Road traffic belongs to a photograph. Routes send only the poses in
// the current view. No actor has a timer, a saved position or a target.
import * as THREE from 'three';
import {bindSpill} from './airfield-lighting.js';
import {compactModel, roadVan} from './airfield-vehicles.js';
import {headlightGeometry,headlights,lampSurfaces} from './model-lights.js';
import {actor,vehiclePaint} from './street-actors.js';
import {kit,paintMaterial,tone} from './target-core.js';
import {inSight,observerLens} from './observed.js';

let car,commercial;
function model(kind) {
  if (kind==='car' && car) return car;
  if (kind!=='car' && commercial) return commercial;
  const {saloon,enamel}=compactModel();
  const truck=kind!=='car';
  const body=truck ? roadVan(0xe7e8e3) : saloon;
  const src=truck ? paintMaterial({roughness:.49}) : enamel;
  const finish=src.clone();
  finish.customProgramCacheKey=()=>truck?'wf-road-commercial':'wf-road-car';
  finish.onBeforeCompile=shader=>{
    src.onBeforeCompile(shader);
    if (truck) {
      shader.vertexShader='varying vec3 wfCar;\n'+shader.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        wfCar=position;
        if (color.r<.77 || abs(color.r-color.b)>.08) vColor.rgb=color;
      `);
      shader.fragmentShader='varying vec3 wfCar;\n'+shader.fragmentShader;
    }
    lampSurfaces(shader,`
      if (wfSensor<.5 && wfLightLevel>.001) {
        vec3 body=abs(wfCar);
        bool front=wfCar.x>0.;
        float along=${truck?'front?3.026:2.974':'2.111'};
        float level=${truck?'front?1.054:.78':'.72'};
        if (body.x>along && body.z>.54 && abs(body.y-level)<.105) {
          outgoingLight+=wfLightLevel*(front?vec3(.79,.74,.58):vec3(.48,.012,.003));
        }
      }
    `);
  };
  const lenses=truck ?
    headlightGeometry([3.06,1.052,.87],[-3,.78,.79],[-1.96,1.86],1.18,.48) :
    headlightGeometry([2.23,.72,.697],[-2.23,.721,.69],[-1.397,1.397],.91,.333);
  const built={body,finish,lenses};
  if (truck) commercial=built; else car=built;
  return built;
}

// Beyond about eight pixels the windows, bodywork and roof occupy a
// handful of samples. Keep the same footprint, paint, lights and motion.
function distantBody(truck) {
  const shape=kit(), body=tone(0xffffff,.86,.59), glass=tone(0x32434a,.34,.36);
  if (truck) {
    shape.box(0,0,6.08,2.15,1.15,body,.19);
    shape.box(-.72,0,4.52,2.12,1.55,body,1.34);
    shape.box(2.17,0,1.26,1.98,.94,glass,1.34);
  } else {
    shape.box(0,0,4.38,1.89,.78,body,.16);
    shape.box(-.21,0,2.57,1.71,.41,glass,.94);
    shape.box(-.21,0,2.17,1.57,.12,body,1.35);
  }
  return shape.geometry();
}

function batch(group,kind,capacity,distant) {
  const vehicle=model(kind), {finish,lenses}=vehicle;
  const body=distant ? (vehicle.far ??= distantBody(kind!=='car')) : vehicle.body;
  const cars=new THREE.InstancedMesh(body,finish,capacity);
  cars.name='passing '+kind+'s';
  cars.userData.trafficBody=kind;
  cars.castShadow=cars.receiveShadow=true;
  const light=headlights(lenses,capacity);
  light.instanceMatrix=cars.instanceMatrix;
  cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // The route scheduler culls the individual bounds. Never reuse
  // three's first-frame sphere after this set has changed streets.
  cars.frustumCulled=light.frustumCulled=false;
  cars.count=light.count=0;
  group.add(cars,light);
  bindSpill(cars);
  function dispose() {
    group.remove(cars,light);
    cars.dispose();
    light.dispose();
  }
  return {cars,light,capacity,dispose};
}

function upload(attribute,n) {
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0,n*attribute.itemSize);
  attribute.needsUpdate=true;
}

export function movingCars(group,{capacity=256,highDetail=16}={}) {
  const layer=new THREE.Group();
  layer.name='passing traffic';
  layer.userData.kind='traffic';
  const rotation=new THREE.Euler(0,0,0,'YZX'), matrix=new THREE.Matrix4();
  const scale=new THREE.Vector3(),paint=new THREE.Color();
  const rows=new Map(), close=new Map(), priority=[];
  let view=null, lens=null, count=0, large=0;

  // Traffic is otherwise created only as it enters the lens. Give the
  // shader compiler one empty instanced row for each body finish. No
  // vehicle or lamp should appear until the route emits its first pose.
  function prepareRows() {
    if (!layer.parent) {
      layer.visible = false;
      group.add(layer);
    }
    for (const kind of ['car','truck']) {
      if (rows.has(kind) || rows.has(kind+'-far')) continue;
      const row = batch(layer,kind,Math.max(1,capacity),false);
      row.cars.visible = row.light.visible = false;
      row.cars.setColorAt(0,paint);
      rows.set(kind,row);
    }
  }
  function begin(observed) {
    view=observed;
    lens=observerLens(view);
    layer.visible=!!view;
    count=large=0;
    for(const row of rows.values()) row.cars.count=0;
    for(const list of close.values()) list.used=0;
  }
  function emit(p,seed,kind='car') {
    if (!view) return;
    if (!layer.parent) group.add(layer);
    count++;
    // In an overhead picture every vehicle has the same ground scale.
    // A shallow view can also show a nearby car hundreds of pixels wide
    // in front of a distant aim. Estimate its scale at its own elevation.
    if (lens) {
      if (highDetail>0 && select(p,seed,kind)) return;
    } else if (large<highDetail && inSight(view,p.x,p.z,4,.125)) {
      large++;
      return draw(p,seed,kind,true);
    }
    draw(p,seed,kind,false);
  }
  function select(p,seed,kind) {
    const range2=(p.x-lens.x)**2+(p.y-lens.alt)**2+(p.z-lens.z)**2;
    if (range2*lens.sample**2>.125**2) return false;
    const length=kind==='truck'?7.4:kind==='van'?5.25:4.45;
    const rank=range2/(length*length);
    let i=large;
    while (i>0) {
      const prev=priority[i-1];
      if (prev.rank<rank || (prev.rank===rank && prev.seed<=seed)) break;
      i--;
    }
    if (i>=highDetail) return false;

    // Routes lend us one mutable pose. Keep at most highDetail copies
    // and send any displaced vehicle to the instanced row immediately.
    const last=Math.min(large,highDetail-1);
    const slot=priority[last] ?? {};
    if (large===highDetail) draw(slot,slot.seed,slot.kind,false);
    else large++;
    for (let j=last;j>i;j--) priority[j]=priority[j-1];
    priority[i]=slot;
    slot.rank=rank;
    slot.kind=kind;
    slot.seed=seed;
    slot.x=p.x;
    slot.y=p.y;
    slot.z=p.z;
    slot.yaw=p.yaw;
    slot.pitch=p.pitch;
    slot.roll=p.roll;
    slot.distance=p.distance;
    return true;
  }
  function draw(p,seed,kind,detailed) {
    const variant=(Math.imul(seed,0x1b873593)>>>28)&7;
    const {x,y,z,yaw,pitch=0,roll=0}=p;
    rotation.set(roll,yaw,pitch);
    if (detailed) {
      const key=kind+variant;
      let list=close.get(key);
      if (!list) close.set(key,list={used:0,pool:[]});
      let vehicle=list.pool[list.used++];
      if (!vehicle) {
        vehicle=actor(kind,{variant});
        list.pool.push(vehicle);
        layer.add(vehicle.object);
        bindSpill(vehicle.object);
      }
      const {object}=vehicle;
      object.visible=true;
      object.position.set(x,y,z);
      object.rotation.copy(rotation);
      vehicle.pose(p);
      return;
    }
    const distant=view.preview && lens && ((x-lens.x)**2+(z-lens.z)**2+(y-lens.alt)**2)*lens.sample**2 >
      (kind==='car' ? .55 : .8)**2;
    const key=distant ? kind+'-far' : kind;
    let row=rows.get(key);
    if (!row || row.cars.count>=row.capacity) {
      const old=row;
      row=batch(layer,kind,old?2*old.capacity:Math.max(1,capacity),distant);
      if (old) {
        const {cars}=old;
        row.cars.instanceMatrix.array.set(cars.instanceMatrix.array);
        row.cars.setColorAt(0,paint);
        row.cars.instanceColor.array.set(cars.instanceColor.array);
        row.cars.count=cars.count;
        old.dispose();
      }
      rows.set(key,row);
    }
    const {cars}=row;
    matrix.makeRotationFromEuler(rotation);
    if (kind==='van') matrix.scale(scale.set(.87,.83,.86));
    if (kind==='truck') matrix.scale(scale.set(1.22,1.1,1.07));
    cars.setMatrixAt(cars.count,matrix.setPosition(x,y,z));
    cars.setColorAt(cars.count++,paint.setHex(vehiclePaint(kind,variant)));
  }
  function finish() {
    layer.visible=count>0;
    if (!count) return;
    if (lens) for (let i=0;i<large;i++) {
      const slot=priority[i];
      draw(slot,slot.seed,slot.kind,true);
    }
    for (const {cars,light} of rows.values()) {
      light.count=cars.count;
      cars.visible=light.visible=!!cars.count;
      if (!cars.count) continue;
      upload(cars.instanceMatrix,cars.count);
      upload(cars.instanceColor,cars.count);
    }
    for(const {used,pool} of close.values()) {
      for(let i=used;i<pool.length;i++) pool[i].object.visible=false;
    }
  }
  function dispose() {
    layer.removeFromParent();
    for(const row of rows.values()) row.dispose();
    for(const {pool} of close.values()) for(const v of pool) v.dispose();
    layer.clear();
    rows.clear();
    close.clear();
  }
  return {begin,emit,finish,dispose,prepareRows,get count(){return count;}};
}
