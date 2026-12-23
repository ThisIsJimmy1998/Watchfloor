import * as THREE from 'three';
import {CURVE} from './earth-curve.js';

// The kits emit an independent triple per face. Keep that triangle order,
// but upload each distinct vertex only once. A hard edge, a paint boundary
// or a change in either kit tone must remain a separate vertex. On distant
// models, positions with the same grid id can share a vertex as well.
function pack(original, wing, grid) {
  const {position,normal,color,tone,coat}=original.attributes;
  const p=position.array, n=normal.array, c=color.array, t=tone.array;
  const count=grid ? grid.length : position.count;
  const bits=new Uint32Array(p.buffer,p.byteOffset,p.length);
  const source=new Uint32Array(count), next=new Uint32Array(count), order=new Uint32Array(count);
  const heads=new Uint32Array(grid ? grid.size : 2**Math.ceil(Math.log2(count)));
  // Hash the binary coordinates, then verify every channel before sharing.
  function hash(i) {
    const x=Math.imul(bits[3*i],73856093), y=Math.imul(bits[3*i+1],19349663), z=Math.imul(bits[3*i+2],83492791);
    const h=x^y^z;
    return (h^(h>>>16))&(heads.length-1);
  }
  function equal(i,j) {
    const a=3*i,b=3*j;
    return (grid || (p[a]===p[b] && p[a+1]===p[b+1] && p[a+2]===p[b+2])) &&
      n[a]===n[b] && n[a+1]===n[b+1] && n[a+2]===n[b+2] &&
      c[a]===c[b] && c[a+1]===c[b+1] && c[a+2]===c[b+2] &&
      t[2*i]===t[2*j] && t[2*i+1]===t[2*j+1] && (!coat || coat.array[i]===coat.array[j]);
  }
  let vertices=0;
  for (let i=0;i<count;i++) {
    // Keep the high-lift surfaces independent from adjoining panels.
    // The contiguous range is also the limit of each dynamic GPU upload.
    if (wing && (i===wing.start || i===wing.end)) heads.fill(0);
    const ref=grid ? grid.keep[i] : i, bucket=grid ? grid.id[ref] : hash(ref);
    let node=heads[bucket];
    while (node && !equal(ref,source[node-1])) node=next[node-1];
    if (!node) {
      source[vertices]=ref;
      next[vertices]=heads[bucket];
      heads[bucket]=node=++vertices;
    }
    order[i]=node-1;
  }
  const g=grid ? new THREE.BufferGeometry() : original;
  g.setIndex(new THREE.BufferAttribute(vertices<=65535 ? new Uint16Array(order) : order,1));
  for (const [name,attr] of Object.entries(original.attributes)) {
    const size=attr.itemSize, out=new attr.array.constructor(vertices*size);
    const moved=grid && name==='position', data=moved ? grid.centre : attr.array;
    for (let i=0;i<vertices;i++) {
      const j=moved ? grid.id[source[i]] : source[i];
      for (let k=0;k<size;k++) out[i*size+k]=data[j*size+k];
    }
    g.setAttribute(name,new THREE.BufferAttribute(out,size));
  }
  if (grid) g.computeBoundingSphere();
  g.userData.shared=true;
  return g;
}

export function indexAirframe(geometry,wing=null) {
  return pack(geometry,wing,null);
}

// Small aircraft in a wide field of view. Collapse neighbouring positions onto
// their centroid, preserving shared edges, then drop closed-up triangles.
// Keeping extra samples vertically protects the thin wing and tail profiles.
const distant = new WeakMap();

// The idle pass and the renderer share a single job per distance.
// If the player turns during preparation, finish that job immediately.
// Neither a partial mesh nor another level can reach a draw.
function levelOf(original,cells) {
  let levels=distant.get(original);
  if (!levels) distant.set(original,levels=new Map());
  if (!levels.has(cells)) levels.set(cells,{steps:buildLevel(original,cells),mesh:null});
  return levels.get(cells);
}

function advance(level) {
  if (!level.steps) return true;
  const next=level.steps.next();
  if (!next.done) return false;
  level.mesh=next.value;
  level.steps=null;
  return true;
}

function reduced(original,cells) {
  if (!cells) return original;
  const level=levelOf(original,cells);
  while (!advance(level)) { /* finish a cache miss for this frame */ }
  return level.mesh;
}

function* buildLevel(original,cells) {
  const p=original.attributes.position, n=p.count, order=original.index.array;
  const scale=cells/(2*original.boundingSphere.radius);
  const grid=new Map(), id=new Uint32Array(n);
  for (let i=0;i<n;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    // Fewer than 512 bins per axis. Adjacent cells on either side of
    // the aircraft centreline have equal width.
    const key=Math.round(x*scale)*1048576+Math.round(y*scale*1.5)*1024+Math.round(z*scale);
    let j=grid.get(key);
    if (j===undefined) grid.set(key,j=grid.size);
    id[i]=j;
  }
  yield;
  // Weight by incident faces, preserving the level contact at every tyre.
  const count=new Uint32Array(grid.size), centre=new Float32Array(3*grid.size), ground=new Uint8Array(grid.size);
  for (let k=0;k<order.length;k++) {
    const i=order[k], j=id[i], y=p.getY(i);
    count[j]++;
    if (Math.abs(y)<.0001) ground[j]=1;
    centre[3*j]+=p.getX(i);
    centre[3*j+1]+=y;
    centre[3*j+2]+=p.getZ(i);
  }
  for (let j=0;j<grid.size;j++) {
    centre[3*j]/=count[j];
    centre[3*j+1]=ground[j] ? 0 : centre[3*j+1]/count[j];
    centre[3*j+2]/=count[j];
  }
  yield;
  let length=0;
  const keep=new Uint32Array(order.length);
  for (let i=0;i<order.length;i+=3) {
    const a=order[i], b=order[i+1], c=order[i+2];
    if (id[a]===id[b] || id[b]===id[c] || id[a]===id[c]) continue;
    keep[length++]=a;
    keep[length++]=b;
    keep[length++]=c;
  }
  yield;
  return pack(original,null,{size:grid.size,id,centre,keep,length});
}

// Camera space is shared by the airfield and its visiting aircraft.
// Treat a zoomed lens as a close view, regardless of the model's range.
function projector() {
  const clip=new THREE.Matrix4(), frustum=new THREE.Frustum(), sphere=new THREE.Sphere();
  let size,slope;
  function prepare(camera) {
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem);
    const e=clip.elements;
    size=Math.max(Math.hypot(e[1],e[5],e[9]),Math.hypot(e[0],e[4],e[8]));
    slope=Math.hypot(e[3],e[7],e[11]);
  }
  // Return the fraction of the frame occupied by a bounding sphere,
  // with a conservative allowance for the near side of a close subject.
  function measure(bound,world,ray=null,height=0,includeOutside=false) {
    sphere.copy(bound).applyMatrix4(world);
    const p=sphere.center, r=sphere.radius;
    // The shared vertex shader lowers each vertex independently. Account
    // for the change in drop across the sphere as well as at its centre.
    const distance2=(p.x-CURVE[0])**2+(p.z-CURVE[1])**2;
    p.y-=CURVE[2]*distance2;
    const reach=CURVE[2] ? r*(1+Math.abs(CURVE[2])*(2*Math.sqrt(distance2)+r)) : r;
    let directlyVisible=true;
    if (!includeOutside) for (const plane of frustum.planes) {
      const distance=plane.distanceToPoint(p);
      if (distance>=-reach) continue;
      if (!ray || distance < -reach-Math.max(0,plane.normal.dot(ray))*height) return 0;
      directlyVisible=false;
    }
    const e=clip.elements;
    const near=e[3]*p.x+e[7]*p.y+e[11]*p.z+e[15]-r*slope;
    // A negative value means that only the projected shadow can reach
    // the frame. It can be culled from the colour pass by the renderer.
    return (directlyVisible ? 1 : -1)*r*size/Math.max(.0001,near);
  }
  function cull(part) {
    if (!part.isMesh) return;
    // A distant fuselage may fall into the image even if its flat bound
    // would be culled. Only bypass Three's check for those parts, so a flat
    // shadow camera can still reject distant objects in the ordinary case.
    part.frustumCulled=!CURVE[2] || frustum.intersectsObject(part) ||
      !measure(part.geometry.boundingSphere,part.matrixWorld);
  }
  return {prepare,measure,cull};
}

// Each retained cell covers less than one pixel at 1080p. At each step
// the angular cut is conservative so narrow silhouettes keep their shape.
function resolution(projected) {
  return projected>.134 ? 0 : projected>.047 ? 176 : 68;
}

// A whole object can substitute a more detailed shared geometry as
// soon as the vertical field of view spans fewer than 'span' metres.
// Keeping one child lets the colour, range and shadow cameras agree.
export function closeDetail(mesh,span,detail) {
  const group=new THREE.LOD(), wide=mesh.geometry, view=projector();
  group.add(mesh);
  const limit=2*wide.boundingSphere.radius/span;
  group.update=camera=>{
    view.prepare(camera);
    const size=view.measure(wide.boundingSphere,mesh.matrixWorld);
    mesh.geometry=size>limit?detail():wide;
    view.cull(mesh);
  };
  return group;
}

export function airframeGroup(body) {
  const group=new THREE.LOD(), original=body.geometry, view=projector();
  group.update=camera=>{
    // Deployed flaps have a private, moving geometry. Keep its exact
    // pose. Only the neutral geometry goes into the shared cache.
    view.prepare(camera);
    if (body.geometry.userData.shared) {
      // The shadow map can still see a body outside the colour crop.
      // Its detail must follow this lens even after a jump in playback.
      const projected=view.measure(original.boundingSphere,body.matrixWorld,null,0,true);
      body.geometry=reduced(original,resolution(projected));
    }
    group.traverse(view.cull);
  };
  return group;
}

// Aircraft and runway fixtures share the camera's row culling and
// shadow coverage. Each site owns its packed transforms.
export function addRampRow(group,geometry,material,name,matrices,{fixed=false}={}) {
  const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const bays=matrices.map((matrix,i)=>{
    mesh.setMatrixAt(i,matrix);
    const height=geometry.boundingBox.max.y*matrix.elements[5];
    return {sphere:geometry.boundingSphere.clone().applyMatrix4(matrix),matrix,height};
  });
  mesh.computeBoundingSphere();
  mesh.frustumCulled=false;
  group.add(mesh);
  return {mesh,original:geometry,bays,active:bays.slice(),fixed};
}

// WebGLRenderer calls LOD.update before it collects the meshes for each
// camera. There can be half a dozen widely separated copies of one type.
// Keep one draw per type, packing only bays which can affect this view.
export function rampDetail(group,rows) {
  // Only the immutable source is shared. Populate the ordinary distance
  // cache without touching the current lens, instance matrices or pose.
  group.prepareRamp = queue => {
    for (const cells of [68,176]) for (const {original,fixed} of rows) {
      if (fixed) continue;
      const level=levelOf(original,cells);
      if (level.steps) queue.push(() => advance(level));
    }
  };
  const view=projector();
  const ray=new THREE.Vector3(), from=new THREE.Vector3();
  group.update=camera=>group.updateRamp(camera);
  group.updateRamp=(camera,emit)=>{
    // Native capture can run before the renderer visits this LOD. Start
    // at the group even when the previous lens left every row hidden.
    let scene=group;
    while (scene.visible && scene.parent) scene=scene.parent;
    if (!scene.visible) return;
    view.prepare(camera);
    // Keep the shadow of an aircraft immediately outside the camera.
    // Project its bound along the same sunlight as the rest of the field.
    let sun;
    for (const light of scene.children) if (light.isDirectionalLight && light.castShadow) {
      sun=light;
      break;
    }
    ray.set(0,0,0);
    if (sun) {
      from.setFromMatrixPosition(sun.matrixWorld);
      ray.setFromMatrixPosition(sun.target.matrixWorld).sub(from).normalize();
      ray.divideScalar(Math.max(.04,-ray.y));
    }
    for (const {mesh,original,bays,active,fixed} of rows) {
      let projected=0, shadow=0, count=0, changed=false;
      mesh.boundingSphere.makeEmpty();
      for (const bay of bays) {
        const extent=view.measure(bay.sphere,mesh.matrixWorld,ray,bay.height);
        if (!extent) continue;
        if (extent>0) projected=Math.max(projected,extent);
        else shadow=Math.max(shadow,-extent);
        if (emit) bay.direct=extent>0;
        mesh.boundingSphere.union(bay.sphere);
        if (active[count]!==bay) {
          active[count]=bay;
          mesh.setMatrixAt(count,bay.matrix);
          changed=true;
        }
        count++;
      }
      if (changed) mesh.instanceMatrix.needsUpdate=true;
      mesh.count=count;
      mesh.visible=count>0;
      mesh.frustumCulled=!projected;
      // The range pass disables shadows. A closer offscreen caster
      // must not change the visible silhouette between the two passes.
      // Thin architectural skins and runners share joints across rows.
      // Keep them aligned even in the widest lens.
      if (count && !fixed) mesh.geometry=reduced(original,resolution(projected || shadow));
    }
    if (emit) for (const {mesh,active} of rows) {
      for (let i=0;i<mesh.count;i++) if (active[i].direct) emit(mesh,active[i].matrix);
    }
  };
}
