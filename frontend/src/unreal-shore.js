// Fixed shoreline detail. The watch still owns the waterline, land records,
// tracks and camera. Keep placements outside the draw tree so loading a
// place adds no draw calls or meshes to the original game or the globe.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {hash} from './target-works.js';

const patches = new WeakMap(), substrates = new WeakMap();
export function anchor(root, family, variant, matrix, radius, n, shelf) {
  let items = patches.get(root);
  if (!items) patches.set(root,items=[]);
  items.push({id:family+'_'+'abc'[variant],matrix,radius,n,shelf});
}

// Input paths follow the exposed waterline, with positive local Z uphill.
// Share only a small overlap at the ends. The original sloping stone bed
// remains below the loose blocks, including at mitres and buried joins.
export function revetment(group, path, height) {
  for (let i=1; i<path.length; ++i) {
    const [x,z]=path[i-1], dx=path[i][0]-x, dz=path[i][1]-z;
    const length=Math.hypot(dx,dz), count=Math.max(1,Math.round(length/31.6));
    const slope=height/2.6, scale=new THREE.Vector3((length/count+.45)/32,slope,slope);
    for (let j=0; j<count; ++j) {
      const f=(j+.5)/count;
      const m=new THREE.Matrix4().makeRotationY(Math.atan2(-dz,dx)).scale(scale);
      m.setPosition(x+f*dx,0,z+f*dz);
      const seed=Math.round(length*10)+i;
      anchor(group,'riprap',Math.floor(3*hash(seed,j)),m,17,10400);
    }
  }
}

// Coordinates stay in the common shoal frame until the last translation.
// Fit three overlapping crowns to each existing dry patch, letting the
// sunken skirts disappear into the original limestone at the edges.
export function coral(group, at, x, z, r, points) {
  const seed=Math.round(3*x+7*z);
  for (let i=0; i<3; ++i) {
    const scale=r*(i ? .147 : .218);
    const m=new THREE.Matrix4().makeRotationY((hash(seed,i)-.5)*.82);
    m.scale(new THREE.Vector3(scale,(i ? .77 : 1.11)+.32*hash(seed,i+5),scale));
    m.setPosition(x-at.x+(i===1 ? -.79 : i===2 ? .79 : 0)*r, i ? 1.31 : 1.69,
      z-at.z+(hash(seed,i+4)-.5)*r*.42);
    anchor(group,'coral',(Math.abs(seed)+i)%3,m,5.3,14800);
  }
  // A lower, broken apron on the sloping flanks. Work inwards from the
  // waterline vertices so the smaller crowns follow elongated banks too.
  for (let i=0; i<6; i++) {
    const [u,v]=points[Math.floor(points.length*(i+hash(seed,i+29))/6)];
    const a=Math.atan2(v-z,u-x), run=Math.hypot(u-x,v-z);
    const inset=Math.min(run*.33,1.8+.64*hash(seed,i+8));
    const width=Math.min(.91,run*.13)*(.53+.67*hash(seed,i+54));
    const m=new THREE.Matrix4().makeRotationY(Math.PI/2-a+.51*(hash(seed,i+32)-.5));
    m.scale(new THREE.Vector3(width,.49+.73*hash(i,seed),Math.min(.65,inset*.27)));
    m.setPosition(u-at.x-Math.cos(a)*inset, .28+inset*.42, v-at.z-Math.sin(a)*inset);
    anchor(group,'coral',Math.floor(3*hash(seed,i+17)),m,5.3,14800);
  }
}

// Record the original shelf poses before the renderer sorts the instance
// buffer into visibility blocks. A zoom or rewind cannot reshuffle rocks.
export function headland(group, variant, matrix, mesh) {
  const m=matrix.clone().scale(new THREE.Vector3(1.06,1.15,1.06));
  anchor(group,'headland',variant,m,1.8,3900,mesh);
}

// Transfer the actual stone bed too. Preserve its indexed contour, normals
// and sensor response. The water and original depth pass use the same bed.
export function reefBed(land) {
  const source=land.mesh.geometry;
  if (substrates.has(source)) return substrates.get(source);
  // Give tide stains, salt and pools enough samples on long triangles
  // without displacing the chart. Share edge midpoints between faces.
  const coords=Array.from(source.attributes.position.array);
  const normals=Array.from(source.attributes.normal.array);
  let faces=source.index.array;
  for (let step=0; step<3; step++) {
    const edges=new Map(), finer=[], stride=coords.length/3;
    function mid(a,b) {
      const key=Math.min(a,b)*stride+Math.max(a,b);
      if (edges.has(key)) return edges.get(key);
      const index=coords.length/3;
      edges.set(key,index);
      for (const attr of [coords,normals])
        for (let j=0; j<3; j++) attr.push(.5*(attr[3*a+j]+attr[3*b+j]));
      return index;
    }
    for (let j=0; j<faces.length; j+=3) {
      const a=faces[j], b=faces[j+1], c=faces[j+2], ab=mid(a,b), bc=mid(b,c), ca=mid(c,a);
      finer.push(a,ab,ca, ab,b,bc, ca,bc,c, ab,bc,ca);
    }
    faces=finer;
  }
  const position=new THREE.Float32BufferAttribute(coords,3), count=position.count;
  const normal=new THREE.Float32BufferAttribute(normals,3);
  const color=new THREE.BufferAttribute(new Float32Array(count*3),3);
  const tone=new THREE.BufferAttribute(new Float32Array(count*2),2);
  const tint=new THREE.Color(land.color), n=new THREE.Vector3();
  for (let i=0; i<count; ++i) {
    n.fromBufferAttribute(normal,i).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
    const height=position.getY(i)+.15*(hash(i,83)-.5);
    const dry=THREE.MathUtils.smoothstep(height,.18,1.2);
    const pool=THREE.MathUtils.smoothstep(hash(i,372),.72,.98);
    const value=(.65+.19*n.y+1.1*hash(i,280))*(1-.65*pool);
    const froth=(1-THREE.MathUtils.smoothstep(height,.01,.28))*hash(i,859)*.55;
    color.setXYZ(i,froth+tint.r*value*(.32+1.29*dry),froth+tint.g*value*(.45+.91*dry),froth+tint.b*value*(.35+.85*dry));
    tone.setXY(i,land.sar,land.ir);
  }
  const bed={attributes:{position,normal,color,tone},index:new THREE.Uint32BufferAttribute(faces,1)};
  substrates.set(source,bed);
  return bed;
}

// Select detail in screen space. Limit work on wide and horizon views,
// leaving room for the aircraft, ships, traffic and fixed structures.
export function shoreline(shown, vp, lens, width) {
  const incomplete=new Set(), visible=[], m=new THREE.Matrix4(), sphere=new THREE.Sphere();
  const e=vp.elements, projection=width*.5*Math.hypot(e[0],e[4],e[8]);
  for (const {entry} of shown) {
    const root=entry.scn.group;
    if (!root.visible) continue;
    for (const item of patches.get(root) || []) {
      m.multiplyMatrices(root.matrixWorld,item.matrix);
      const p=sphere.center.setFromMatrixPosition(m);
      if (CURVE[2]) {
        p.y-=CURVE[2]*((p.x-CURVE[0])**2+(p.z-CURVE[1])**2);
        m.elements[13]=p.y;
      }
      sphere.radius=item.radius*m.getMaxScaleOnAxis();
      if (!lens.intersectsSphere(sphere)) continue;
      const w=e[3]*p.x+e[7]*p.y+e[11]*p.z+e[15];
      const pixels=projection*sphere.radius/Math.max(.001,w);
      if (pixels<2) {
        if (item.shelf) incomplete.add(item.shelf);
        continue;
      }
      p.applyMatrix4(vp);
      const priority=pixels/(1+2*(p.x*p.x+p.y*p.y));
      visible.push({id:item.id,m:m.toArray(),rank:1.5,n:item.n,priority,model:item.shelf});
    }
  }
  let vertices=0, count=0;
  const chosen=visible.sort((a,b)=>b.priority-a.priority).filter(part=>{
    if (vertices+part.n>490000 || count>=80) {
      if (part.model) incomplete.add(part.model);
      return false;
    }
    vertices+=part.n; count++;
    return true;
  });
  // Never suppress a browser instance batch if even one visible shelf
  // was left out. The global packet limit has its own partial-frame guard.
  for (const part of chosen) if (incomplete.has(part.model)) part.model=null;
  return chosen;
}
