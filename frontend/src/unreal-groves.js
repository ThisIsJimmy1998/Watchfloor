// A camera can cover thousands of instanced trees. Record their placements
// before the game's visibility pass compacts the instance buffers, then
// select only individual crowns resolved in the current lens.
import * as THREE from 'three';
import {hash} from './target-works.js';
import {canopyWind} from './tree-wind.js';
import {CURVE} from './earth-curve.js';

const palm={name:'coco', scale:.1, centre:6, radius:7, vertices:10000};
const tree={name:'talisay', scale:.216, centre:5, radius:7, vertices:8800};
const shrub={name:'thicket', scale:.304, centre:3, radius:4.4, vertices:7000};
const kinds=new Map([['shore palms',palm],['boulevard palms',palm],
  ['emergent crowns',tree],['boulevard trees',tree],['trees',shrub]]);
const stands=new WeakMap(), masks=new WeakMap();

// Read actual Float32 roots for the active order. No dependence on the
// number of preceding visible blocks or the current near/far geometry.
const rootKey=(a,k)=>a[k+12]*1000003+a[k+14]+a[k+13]*.017;

export function prepareGroves(group) {
  const batches=[];
  group.traverse(mesh=>{
    const kind=kinds.get(mesh.name);
    if (!kind || !mesh.isInstancedMesh || !mesh.geometry.attributes.wfLeafUV || !mesh.instanceColor) return;
    const poses=mesh.instanceMatrix.array.slice(), tints=mesh.instanceColor.array.slice();
    const cells=new Map(), point=new THREE.Vector3(), m=new THREE.Matrix4();
    for (let i=0; i<mesh.count; ++i) {
      m.fromArray(poses,i*16);
      point.setFromMatrixPosition(m);
      const k=Math.floor(point.x/112)+','+Math.floor(point.z/112);
      if (!cells.has(k)) cells.set(k,{bounds:new THREE.Box3(),items:[],pad:0});
      const cell=cells.get(k);
      cell.bounds.expandByPoint(point);
      cell.pad=Math.max(cell.pad,(kind.centre+kind.radius)*kind.scale*m.getMaxScaleOnAxis());
      cell.items.push(i);
    }
    for (const cell of cells.values()) {
      cell.sphere=cell.bounds.getBoundingSphere(new THREE.Sphere());
      cell.sphere.radius+=cell.pad;
    }
    batches.push({mesh,kind,poses,tints,cells:[...cells.values()]});
  });
  if (batches.length) stands.set(group,batches);
}

// The CPU supplies one set of free-look gust phases per tree in the
// district frame. Unreal applies height and leaflet movement per vertex.
// This mirrors tree-wind.js. Still air and reduced motion keep the root pose.
export function crownMotion(m, parent, wind=canopyWind.value) {
  if (wind.z<=0) return [0,0,0,0,0];
  const x=m[12]-parent[12], z=m[14]-parent[14];
  const along=x*wind.x+z*wind.y, phase=wind.w*Math.PI/60;
  const sway=.74+.29*Math.sin(23*phase-.054*along);
  const across=.12*Math.sin(31*phase+.29*x+.13*z);
  const cm=100*wind.z*Math.hypot(m[4],m[5],m[6]);
  return [cm*(wind.x*sway-wind.y*across),cm*(wind.y*sway+wind.x*across),
    73*phase-.21*along,cm*.115*wind.x,cm*.115*wind.y];
}

function curved(bound) {
  const p=bound.center;
  const drop=CURVE[2]*((p.x-CURVE[0])**2+(p.z-CURVE[1])**2);
  p.y-=drop;
}

export function visibleGroves(shown,vp,lens,width) {
  const items=[], bound=new THREE.Sphere(), p=bound.center, pose=new THREE.Matrix4();
  const e=vp.elements, scale=width*.5*Math.hypot(e[0],e[4],e[8]);
  for (const {entry} of shown) {
    const root=entry.scn.group;
    if (!root.visible) continue;
    for (const batch of stands.get(root) || []) {
      const {mesh,kind,poses,cells}=batch;
      if (!mesh.material.visible) continue;
      for (const cell of cells) {
        bound.copy(cell.sphere).applyMatrix4(mesh.matrixWorld);
        if (CURVE[2]) {
          const distance=Math.hypot(p.x-CURVE[0],p.z-CURVE[1]);
          bound.radius*=1+CURVE[2]*(2*distance+bound.radius);
          curved(bound);
        }
        if (!lens.intersectsSphere(bound)) continue;
        for (const i of cell.items) {
          pose.fromArray(poses,i*16).premultiply(mesh.matrixWorld);
          p.set(0,kind.centre*kind.scale,0).applyMatrix4(pose);
          bound.radius=kind.radius*kind.scale*pose.getMaxScaleOnAxis();
          if (CURVE[2]) curved(bound);
          if (!lens.intersectsSphere(bound)) continue;
          const w=e[3]*p.x+e[7]*p.y+e[11]*p.z+e[15];
          const pixels=scale*bound.radius/Math.max(.001,w);
          if (pixels<8) continue;
          // Respect the same surveyed footprint as the moving preview.
          const view=mesh.userData.instanceView;
          if (view && !view.scale(poses[16*i+12],poses[16*i+14])) continue;
          p.applyMatrix4(vp);
          const priority=pixels/(1+2.7*(p.x*p.x+p.y*p.y));
          items.push({batch,i,priority});
        }
      }
    }
  }
  items.sort((a,b)=>b.priority-a.priority);
  const chosen=[], size=new THREE.Vector3();
  let vertices=0;
  for (const {batch,i} of items) {
    const {kind,mesh,poses,tints}=batch;
    if (chosen.length>=64) break;
    if (vertices+kind.vertices>410000) continue;
    vertices+=kind.vertices;
    pose.fromArray(poses,i*16).premultiply(mesh.matrixWorld);
    const m=pose.elements;
    const crown=[tints[3*i],tints[3*i+1],tints[3*i+2],...crownMotion(m,mesh.matrixWorld.elements)];
    if (CURVE[2]) m[13]-=CURVE[2]*((m[12]-CURVE[0])**2+(m[14]-CURVE[1])**2);
    pose.scale(size.setScalar(kind.scale));
    const id=kind.name+'_'+'abc'[Math.floor(hash(i,513)*3)];
    chosen.push({id,m:pose.toArray(),rank:1.75,n:kind.vertices,crown,
      batch:mesh.id,rootKey:rootKey(poses,16*i)});
  }
  return chosen;
}

// Remove only the proxies actually present in the returned depth image.
// The colour material sees the final draw order after block culling. Its
// custom shadow material and the separate range pass remain untouched.
export function maskedCrowns(mesh, selection) {
  let state=masks.get(mesh);
  if (!state) {
    const base=mesh.material, material=base.clone();
    const rows=Math.ceil(mesh.instanceMatrix.count/256);
    const bits=new Uint8Array(256*rows);
    const mask=new THREE.DataTexture(bits,256,rows,THREE.RedFormat);
    state={material,mask};
    masks.set(mesh,state);
    material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-native-crowns';
    material.onBeforeCompile=(shader,renderer)=>{
      base.onBeforeCompile(shader,renderer);
      shader.uniforms.wfNativeTrees={value:mask};
      shader.vertexShader='uniform highp sampler2D wfNativeTrees;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        if (texelFetch(wfNativeTrees,ivec2(gl_InstanceID%256,gl_InstanceID/256),0).r>.5)
          gl_Position=vec4(2.,2.,2.,1.);
      `);
    };
    material.onBeforeRender=(...args)=>{
      base.onBeforeRender(...args);
      const {instanceMatrix:matrices,count}=mesh;
      if (state.last===state.selection && state.version===matrices.version && state.count===count) return;
      for (let i=0; i<count; ++i) bits[i]=state.selection.has(rootKey(matrices.array,16*i)) ? 255 : 0;
      state.last=state.selection;
      state.version=matrices.version;
      state.count=count;
      mask.needsUpdate=true;
    };
    mesh.addEventListener('dispose',()=>{
      masks.delete(mesh);
      mask.dispose();
      material.dispose();
    });
  }
  state.selection=selection;
  return state.material;
}
