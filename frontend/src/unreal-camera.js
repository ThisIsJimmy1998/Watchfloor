// The local WatchCamera is the sole source of sensor imagery. All poses and
// visible variants come from the watch. No camera reply can change a rule.
import {requestFrame,uploadMesh,collectObjects} from './native-view.js';
import * as THREE from 'three';
import {look} from './target-core.js';
import {surfaceWet, rainNow, rainLight, nightLight, lightTime} from './night-light.js';
import {COAT,dryFinish} from './lacquer.js';
import {wakeClock} from './water-foam.js';
import {raisedWash} from './unreal-wash.js';
import {prepareTerrain,visibleTerrain,curvePlacement} from './unreal-terrain.js';
import {CURVE} from './earth-curve.js';
import {captureIndex} from './sensor-blocks.js';
import {prepareGroves,visibleGroves} from './unreal-groves.js';
import {reefBed, shoreline} from './unreal-shore.js';
import {nativeSections} from './unreal-sections.js';

const byte = n => Math.round(255 * Math.max(0, Math.min(1, n)));
const snorm = n => Math.round(127 * Math.max(-1, Math.min(1, n)));

// The static coastal batches can have a quarter million vertices. Their
// tightly packed attributes have the same layout throughout the mesh.
// Scale directly into WFR1 units. Even -32768 rounds to -127, matching
// Three's clamp to -1, and 65535 / 255 is exactly 257.
function packCoast(d, vertices, pos, normal, color, tone, material) {
  const roughness = byte(material.roughness ?? .8), metalness = byte(material.metalness ?? 0);
  for (let k = 0, j = 12; k < vertices; k++, j += 24) {
    for (let axis = 0; axis < 3; axis++) {
      const i = 3*k + axis;
      d.setFloat32(j + 4*axis, pos[i], true);
      d.setInt8(j + 12 + axis, Math.round(normal[i] * (127/32767)));
      d.setUint8(j + 16 + axis, Math.round(color[i] / 257));
    }
    d.setUint8(j+15, byte(tone[2*k]));
    d.setUint8(j+19, byte(tone[2*k+1]));
    d.setUint8(j+20, roughness);
    d.setUint8(j+21, metalness);
  }
}

// Same WFR1 layout as Art/export.py. Indexed coastal batches use normalized
// shorts/bytes. Read via BufferAttribute so both forms give linear values.
export function encodeMesh(geometry, material) {
  const {position:p, normal:n, color:c, tone, deckLight:ao, coat} = geometry.attributes;
  const t = geometry.userData?.nativeTone ?? tone;
  const source = geometry.sourceVertices, vertices = source?.length ?? p.count;
  // Hinged landing gear shares one index buffer across all three legs.
  // Each joint owns only its draw range, including while retracting.
  const index=captureIndex(geometry);
  const range=index===geometry.index ? geometry.drawRange : null;
  const first=range?.start ?? 0;
  const count=index ? Math.min(index.count-first,range?.count ?? Infinity) : 0;
  if (index && count <= 0) return null;
  const size = 12 + vertices * 24 + count * 4;
  if (size > 24 * 1024 * 1024 || (count || vertices) % 3) return null;
  const data = new ArrayBuffer(size), d = new DataView(data);
  d.setUint32(0, 0x57465231);
  d.setUint32(4, vertices, true);
  d.setUint32(8, count, true);
  const finishes=coat && !geometry.surfaceKind && (material.userData?.aircraft || material.userData?.hangar || material.userData?.siteDetail || geometry.userData?.siteDetail) ? dryFinish : null;
  if (!source && !coat && !ao && !geometry.surfaceKind && !geometry.userData?.rotor && !material.userData?.hangar &&
      n.array instanceof Int16Array && n.normalized && c.array instanceof Uint16Array && c.normalized &&
      p.array instanceof Float32Array && !p.normalized && t.array instanceof Float32Array && !t.normalized &&
      p.itemSize === 3 && n.itemSize === 3 && c.itemSize === 3 && t.itemSize === 2 &&
      [p,n,c,t].every(a => a.isBufferAttribute && !a.isInterleavedBufferAttribute && a.usage === THREE.StaticDrawUsage)) {
    packCoast(d, vertices, p.array, n.array, c.array, t.array, material);
  } else for (let k = 0, j = 12; k < vertices; k++, j += 24) {
    const i = source ? source[k] : k;
    d.setFloat32(j, p.getX(i), true); d.setFloat32(j+4, p.getY(i), true); d.setFloat32(j+8, p.getZ(i), true);
    d.setInt8(j+12, snorm(n.getX(i))); d.setInt8(j+13, snorm(n.getY(i))); d.setInt8(j+14, snorm(n.getZ(i)));
    const shade = ao ? .35 + .65 * ao.getX(i) : 1;
    d.setUint8(j+15, byte(t.getX(i)));
    d.setUint8(j+16, byte(c.getX(i)*shade)); d.setUint8(j+17, byte(c.getY(i)*shade)); d.setUint8(j+18, byte(c.getZ(i)*shade));
    d.setUint8(j+19, byte(t.getY(i)));
    const finish=coat?.getX(i), optical=finishes?.[finish];
    d.setUint8(j+20, byte(optical?.roughness ?? material.roughness ?? .8));
    d.setUint8(j+21, byte(optical?.metalness ?? material.metalness ?? 0));
    if (geometry.userData?.rotor) {
      // Time-integrated blade coverage, sampled at native resolution.
      // Only the running propeller uses alpha in the roughness slot.
      d.setUint8(j+20,byte(c.getW(i)));
      d.setUint8(j+23,13);
    } else if (material.userData?.hangar && geometry.attributes.sheet) {
      // The physical sheet drives glazing, roof seams and interior lights.
      d.setUint8(j+21,0);
      d.setUint8(j+22,19);
      d.setUint8(j+23,geometry.attributes.sheet.getX(i));
    } else if (geometry.surfaceKind) {
      d.setUint8(j+22,geometry.surfaceKind);
      if (geometry.attributes.coast) d.setUint8(j+23,byte(geometry.attributes.coast.getX(i)));
    } else if (coat) {
      // Only emit from actual bulbs. Keep coast distance and material
      // codes mutually exclusive, including for legacy WFR1 meshes.
      if (finish>=COAT.headlamp && finish<=COAT.beacon) d.setUint8(j+23,finish);
    }
  }
  for (let i = 0, j = 12 + vertices * 24; i < count; i++, j += 4) d.setUint32(j, index.getX(first+i), true);
  return data;
}

// The seven rig sections partition the same 51,723 native vertices as
// the complete parked fighter. Budget a deployment as one aircraft.
const namedVertices={dragon:52000,dragon_body:41479,dragon_nose:3290,
  dragon_port:3144,dragon_starboard:3144,dragon_nose_door:24,
  dragon_port_door:321,dragon_starboard_door:321,amphib:56500,ssbn_dock:39000};

// Conservative radii about the ground anchors and vertex allowances for
// the authored meshes. Some objects are anchors for authored geometry.
const fixtures = new Map([
  ['seawall_a',[33,8100]], ['seawall_b',[33,8100]],
  ['bollard',[1.5,1500]], ['bumper',[4,1500]],
  ['gangway_high',[12,8900]], ['gangway_low',[7,6700]],
  ['gangway_level',[9,7900]], ['gangway_steep',[7,6700]],
  ['camel_large',[9,6300]], ['camel_small',[6,2500]],
  ['camel_medium',[6,2800]], ['pneumatic',[5,15300]],
  ['caisson',[22,24500]], ['ship_hall',[85,46000]],
  ['portal_base',[18,13500]], ['portal_base_grey',[18,13500]],
  ['portal_upper',[54,11500]], ['portal_upper_grey',[54,11500]],
  ['dock_vault_blue',[77,29000]], ['dock_vault_grey',[99,37000]],
  ['east_green',[70,28000]], ['basin_81',[39,9600]],
  ['basin_52',[62,16000]], ['basin_53',[58,13600]],
  ['basin_54',[39,10000]], ['basin_56',[26,7000]],
  ['south_71',[43,16200]], ['south_72',[52,19400]], ['south_73',[36,14000]],
  ['freight_20',[4.4,3200]], ['freight_40',[7,4100]],
  ['stock_plate_1',[5.7,1200]], ['stock_plate_2',[5.7,1600]], ['stock_plate_3',[5.7,2100]],
  ['stock_form_1',[3.7,1400]], ['stock_form_2',[3.7,2000]], ['stock_form_3',[3.7,2600]],
  ['stock_timber_1',[5.7,1700]], ['stock_timber_2',[5.7,2200]], ['stock_timber_3',[5.7,2600]],
  ['stock_tarp_1',[3.7,2700]], ['stock_tarp_2',[3.7,2700]], ['stock_tarp_3',[3.7,2700]],
  ['delivery_box',[6.7,8000]], ['delivery_tarp',[6.7,9600]],
  ['lift_empty',[5,9000]], ['lift_crate',[5,10400]],
  ['lattice_gold',[12,5900]], ['lattice_sand',[12,5900]],
  ['fuel_gantry',[17,15800]], ['pipe_rack',[7,3200]], ['pipe_end',[2,200]],
  ['mobile_80',[36,16000]], ['mobile_90',[36,16000]], ['mobile_100',[36,16000]],
  ['stores',[83,38000]], ['tower',[46,29000]], ['reef_dome',[22,22000]],
  ['vault_open',[53,41500]], ['vault_closed',[53,41500]],
  ['reef_fire',[26,19000]], ['reef_office',[26,14500]],
  ['workshop_long',[50,19000]], ['workshop_pair',[50,14500]],
  ['workshop_west',[50,14500]], ['workshop_slate',[50,14500]],
  ['workshop_blue',[50,14500]], ['workshop_grey',[50,14500]],
  ['farm_tank',[17,15500]], ['reef_pump',[8,10000]], ['reef_generator',[7,7000]],
  ['shelter_open',[26,9500]], ['shelter_closed',[26,10500]],
]);

// The road material applies its eight body paints per instance. Bake a
// shared WFR colour channel per finish, keeping glass, lamps and tyres
// unchanged. Matrices stay separate so the same upload survives a rewind.
const finishes = new WeakMap();
function roadBody(batch, tint) {
  const source = batch.geometry, key = tint.getHex();
  let palette = finishes.get(source);
  if (!palette) finishes.set(source,palette=new Map());
  if (palette.has(key)) return palette.get(key);
  const color = source.attributes.color.clone();
  const car = batch.userData.trafficBody === 'car';
  for (let i=0; i<color.count; i++) {
    const r=color.getX(i), b=color.getZ(i);
    if (car ? r>=.99 : r>=.77 && Math.abs(r-b)<=.08)
      color.setXYZ(i,r*tint.r,color.getY(i)*tint.g,b*tint.b);
  }
  const body = {attributes:{...source.attributes,color},index:source.index};
  palette.set(key,body);
  return body;
}

// Flaps and road wheels can deform the same buffers between exposures.
// Snapshot only the mutable attributes before any asynchronous upload.
const poses = new WeakMap();
function poseGeometry(g) {
  const {position,normal}=g.attributes;
  if (position.usage!==THREE.DynamicDrawUsage) return g;
  const previous=poses.get(g);
  if (previous?.version===position.version) return previous;
  const pose={attributes:{...g.attributes,position:position.clone(),normal:normal.clone()},
    index:g.index,drawRange:{...g.drawRange},version:position.version};
  poses.set(g,pose);
  return pose;
}

// A rigid aircraft touches the tangent plane at its stand. Lowering only
// the centre would leave opposite trucks above and below a distant apron.
function rampPose(pose) {
  const k=CURVE[2];
  if (k) {
    const at=new THREE.Vector3().setFromMatrixPosition(pose);
    const x=at.x-CURVE[0], z=at.z-CURVE[1];
    const normal=new THREE.Vector3(2*k*x,1,2*k*z).normalize();
    const tilt=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
    at.y-=k*(x*x+z*z);
    pose.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(tilt)).setPosition(at);
  }
  return pose.toArray();
}

// A cover, tarp or net may have a single sensor material and no vertex
// channels. Reserve those surfaces before scenery, including thermal covers.
// Procedural smoke billboards become solid clusters at the authored centres.
const sheets = new WeakMap();
function surface(mesh) {
  const {geometry:g, material:m}=mesh;
  let finishes=sheets.get(g);
  if (!finishes) sheets.set(g,finishes=new WeakMap());
  if (finishes.has(m)) return finishes.get(m);
  const data=m.userData.tone, tint=new THREE.Color(data.EO);
  let shape=g;
  if (m.userData.smoke) {
    const sphere=new THREE.SphereGeometry(1,8,6).toNonIndexed(), p=sphere.attributes.position;
    const points=[], pos=g.attributes.position, puff=g.attributes.puff;
    for(let i=0;i<pos.count;i+=4) {
      const radius=puff.getY(i)*.74;
      for(let j=0;j<p.count;j++) points.push(pos.getX(i)+radius*p.getX(j),
        pos.getY(i)+radius*p.getY(j),pos.getZ(i)+radius*p.getZ(j));
    }
    shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  }
  if (!shape.attributes.normal) shape.computeVertexNormals();
  const n=shape.attributes.position.count,c=m.vertexColors && shape.attributes.color;
  const color=new THREE.BufferAttribute(new Float32Array(n*3),3);
  const tone=new THREE.BufferAttribute(new Float32Array(n*2),2);
  for (let i=0;i<n;i++) {
    color.setXYZ(i,tint.r*(c ? c.getX(i) : 1),tint.g*(c ? c.getY(i) : 1),tint.b*(c ? c.getZ(i) : 1));
    tone.setXY(i,data.SAR,data.IR);
  }
  const packed={attributes:{...shape.attributes,tone,color}, index:shape.index,drawRange:shape.drawRange};
  finishes.set(m,packed);
  return packed;
}

function candidates(shown, vp, cache, sections, width, mode, camera) {
  const lens = new THREE.Frustum().setFromProjectionMatrix(vp), bound = new THREE.Sphere();
  const parts = [], box = new THREE.Box3(), middle = new THREE.Vector3();
  const pose = new THREE.Matrix4(), tint = new THREE.Color();
  const e=vp.elements, scale=width*.5*Math.hypot(e[0],e[4],e[8]);
  let traffic = 0, allowance=390000, spray=220000;
  const yards=[], centre=new THREE.Vector3();
  for (const {entry} of shown) {
    const root = entry.scn.group;
    root.updateWorldMatrix(true, true);
    parts.push(...visibleTerrain(root,lens,camera));
    const ground=root.userData.ground;
    if (ground?.place?.name==='scarborough' && root.visible) {
      for (const land of ground.lands) {
        const model=land.mesh;
        if (land.kind!=='rock' || !model.visible || !lens.intersectsObject(model)) continue;
        const geometry=reefBed(land), m=model.matrixWorld.toArray();
        if (CURVE[2]) {
          middle.copy(model.geometry.boundingSphere.center).applyMatrix4(model.matrixWorld);
          m[13]-=CURVE[2]*((middle.x-CURVE[0])**2+(middle.z-CURVE[1])**2);
        }
        parts.push({id:cache.get(geometry),m,model,geometry,material:{roughness:.84},rank:1,
          n:geometry.attributes.position.count});
      }
    }
    const near=[], far=[];
    let need=0, density=0;
    root.traverseVisible(o => {
      const id = o.userData.unrealAsset;
      if (o.isMesh && !o.isInstancedMesh && !id && o.material?.userData?.tone &&
          !o.geometry.attributes.tone && !o.userData.wake) {
        if (!o.material.visible || (!o.material.userData.smoke && !lens.intersectsObject(o))) return;
        const geometry=surface(o), m=o.matrixWorld.toArray();
        m[13]-=CURVE[2]*((m[12]-CURVE[0])**2+(m[14]-CURVE[1])**2);
        parts.push({geometry,material:o.material,m,n:geometry.attributes.position.count,model:o,root,
          rank:entry.ccd ? -2 : 1});
        return;
      }
      if (o.updateRamp) {
        // Select the current crop before sending the frame. Submit
        // every directly visible bay in a row together, sharing one upload.
        let row;
        o.updateRamp(camera,(mesh,bay)=>{
          if (!mesh.material.visible || mesh.material.transparent) return;
          const geometry=mesh.geometry;
          if (row?.model!==mesh) {
            // Long rows of edge lights can fill an overview. Always
            // reserve space for aircraft and terrain before the lamps.
            const rank=mesh.userData.edgeLights ? 3 : 1;
            row={geometry,material:mesh.material,model:mesh,elevated:true,rank,placements:[],n:0};
            parts.push(row);
          }
          row.placements.push(rampPose(pose.multiplyMatrices(mesh.matrixWorld,bay)));
          row.n+=geometry.attributes.position.count;
        });
        return;
      }
      if (o.isLOD && o.autoUpdate && entry.key.startsWith('air/')) o.update(camera);
      if (o.userData.wake) {
        const foam=raisedWash(o,mode,wakeClock.value,lens,e,scale);
        const cost=foam.reduce((n,p)=>n+p.n,0);
        if (cost<=spray) {
          parts.push(...foam);
          spray-=cost;
        }
        return;
      }
      // Roads are opaque in the native pass. Bring the game's visible
      // traffic along, excluding lamp sprites and inactive pool slots.
      if (o.isInstancedMesh && o.userData.trafficBody && o.instanceColor && o.material.visible) {
        const body = o.geometry;
        if (!body.boundingSphere) body.computeBoundingSphere();
        const row={id:o.id,remaining:0};
        for (let i=0; i<o.count; i++) {
          o.getMatrixAt(i,pose);
          // yieldTraffic collapses slots outside the surveyed fence without
          // moving them. A zero-scale object invalidates the whole depth pass.
          // Ignore it before counting visible traffic or scheduling uploads.
          if (pose.getMaxScaleOnAxis()===0) continue;
          pose.premultiply(o.matrixWorld);
          bound.copy(body.boundingSphere).applyMatrix4(pose);
          if (CURVE[2]) {
            const x=bound.center.x-CURVE[0], z=bound.center.z-CURVE[1], drop=CURVE[2]*(x*x+z*z);
            pose.elements[13]-=drop; bound.center.y-=drop;
          }
          if (!lens.intersectsSphere(bound)) continue;
          row.remaining++;
          if (traffic>=64) break;
          o.getColorAt(i,tint);
          const geometry = roadBody(o,tint);
          parts.push({id:cache.get(geometry), m:pose.toArray(), geometry, row, mobile:true,
            material:o.material, rank:1, n:body.attributes.position.count});
          traffic++;
        }
        return;
      }
      const blocks = sections.get(o);
      if (blocks) {
        for (const section of blocks) {
          box.copy(section.bounds).applyMatrix4(o.matrixWorld);
          const m = o.matrixWorld.toArray();
          let curve;
          if (section.surfaceKind===18) {
            const [cx,cz,k]=CURVE;
            const dx=Math.max(Math.abs(box.min.x-cx),Math.abs(box.max.x-cx));
            const dz=Math.max(Math.abs(box.min.z-cz),Math.abs(box.max.z-cz));
            box.min.y-=k*(dx*dx+dz*dz);
            curve=curvePlacement(m);
          } else if (CURVE[2]) {
            box.getCenter(middle);
            const x=middle.x-CURVE[0], z=middle.z-CURVE[1], drop=CURVE[2]*(x*x+z*z);
            m[13]-=drop; box.min.y-=drop; box.max.y-=drop;
          }
          // The compact proxy and the detailed model can differ by a
          // handrail or locking rod. Cull conservatively at the frame edge.
          if (section.loads) box.expandByScalar(.35);
          if (!lens.intersectsBox(box)) continue;
          if (section.loads) {
            const compact={id:cache.get(section),m,geometry:section,material:o.material,
              rank:2,n:section.sourceVertices.length};
            const detailed=[];
            let need=0, distance=Infinity, density=0;
            for (const {id,x,y,z,yaw,cell,paint} of section.loads) {
              const [radius,n]=fixtures.get(id);
              const p=bound.center.set(x,y,z).applyMatrix4(o.matrixWorld);
              if (CURVE[2]) p.y-=CURVE[2]*((p.x-CURVE[0])**2+(p.z-CURVE[1])**2);
              bound.radius=radius;
              if (!lens.intersectsSphere(bound)) continue;
              const w=e[3]*p.x+e[7]*p.y+e[11]*p.z+e[15];
              density=Math.max(density,scale/Math.max(.001,w));
              centre.copy(p).applyMatrix4(vp);
              distance=Math.min(distance,centre.x**2+centre.y**2);
              pose.makeRotationY(yaw).setPosition(x,y,z).premultiply(o.matrixWorld).setPosition(p);
              detailed.push({id,m:pose.toArray(),paint,rank:1.3,model:o,root,n,freightCell:cell});
              need+=n;
            }
            if (density>=3) yards.push({compact,detailed,need,distance});
            else parts.push(compact);
            continue;
          }
          (section.equipment ? far : parts).push({id:cache.get(section),m,curve,geometry:section,material:o.material,
            rank:2,n:section.sourceVertices.length});
        }
        return;
      }
      const apronAircraft = entry.pir.key==='FIGHTERS' && o.material?.userData?.aircraft;
      const rig=o.userData.sortiePart ? o.parent : o.userData.articulated ? o : null;
      const fixture = fixtures.get(id);
      if (fixture || rig) {
        if (rig && !o.material.visible) return;
        // Keep a closing hatch and its leg in the same crop even when
        // the detailed native hatch is on the opposite side of the fork.
        bound.center.setFromMatrixPosition((rig || o).matrixWorld);
        if (CURVE[2]) {
          const p=bound.center;
          p.y-=CURVE[2]*((p.x-CURVE[0])**2+(p.z-CURVE[1])**2);
        }
        bound.radius = rig ? 14 : fixture[0]*o.matrixWorld.getMaxScaleOnAxis();
        if (!lens.intersectsSphere(bound)) return;
      } else {
        if (!o.isMesh || o.isInstancedMesh || !o.material?.visible ||
            (o.material.transparent && !o.geometry.userData?.rotor)) return;
        const a = o.geometry.attributes;
        if (!id && !(a.position && a.color && a.normal && a.tone)) return;
        // The field's weathered facades, lamps and distant skyline use
        // per-vertex Earth curvature and a custom finish. A second solid
        // copy dropped at the district centroid splits roofs from beacons.
        if (!id && entry.pir.base && (a.wfPane || o.userData.blockMetres)) return;
        if (CURVE[2] && (entry.key.startsWith('air/') || o.userData.flight || apronAircraft ||
            o.userData.apronShade || o.userData.waterTower || o.userData.navigationAid)) {
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          bound.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
          const p=bound.center, r=bound.radius, d2=(p.x-CURVE[0])**2+(p.z-CURVE[1])**2;
          p.y-=CURVE[2]*d2;
          bound.radius+=Math.abs(CURVE[2])*r*(2*Math.sqrt(d2)+r);
          if (!lens.intersectsSphere(bound)) return;
        } else if (!lens.intersectsObject(o)) return;
      }
      const mobile = entry.key.startsWith('air/') || !!o.userData.flight || !!o.userData.trafficBody ||
        !!o.userData.rotatingAntenna;
      const geometry = mobile && !id ? poseGeometry(o.geometry) : o.geometry;
      const key = id || cache.get(geometry);
      // Parked fighters and UAVs still need registered depth and a mask.
      const elevated = o.userData.waterTower || o.userData.apronShade || o.userData.navigationAid || apronAircraft;
      const rank = id ? 0 : (elevated || o.parent?.userData.kind) ? 1 : 2;
      const m = o.userData.nativePose
        ? pose.multiplyMatrices(rig.matrixWorld,o.userData.nativePose).toArray()
        : o.matrixWorld.toArray();
      if (CURVE[2]) {
        // All articulated components share the same Earth drop. An
        // independent offset at each hinge leaves daylight at high zoom.
        // Apply the same drop to the antenna and tower at their axis.
        const center = rig || o.userData.navigationAid ? null : o.geometry?.boundingSphere?.center?.clone().applyMatrix4(o.matrixWorld);
        const x = (rig?.matrixWorld.elements[12] ?? center?.x ?? m[12])-CURVE[0];
        const z = (rig?.matrixWorld.elements[14] ?? center?.z ?? m[14])-CURVE[1];
        m[13] -= CURVE[2]*(x*x+z*z);
      }
      if (o.userData.equipment) {
        const w=e[3]*m[12]+e[7]*m[13]+e[11]*m[14]+e[15];
        density=Math.max(density,scale/Math.max(.001,w));
        need+=fixture[1];
        near.push({id,m,paint:o.userData.paint,rank:1.2,model:o,root,n:fixture[1],equipment:true});
        return;
      }
      parts.push({id:key, m, geometry, material:o.material, rank, model:(id || mobile || elevated) && o, mobile, elevated, root,
        n: id ? fixture?.[1] ?? namedVertices[id] ?? (id.startsWith('trawler') ? 17000 : 65000) : geometry.attributes.position.count});
    });
    // Use a single level for the visible yard. At a wider angle keep
    // the compact kit in Unreal, including all the smaller cargo rows.
    // Never spend the approach budget on hundreds of separate vehicles.
    if (density>=1.85 && need<=allowance && near.length<=76) {
      parts.push(...near);
      allowance-=need;
    } else parts.push(...far);
  }
  // Prefer complete stacks near the centre of the view. The compact
  // format remains available for a wide approach and the rest of the port.
  let vertices=440000, slots=144;
  for (const {compact,detailed,need} of yards.sort((a,b)=>a.distance-b.distance)) {
    if (need>vertices || detailed.length>slots) parts.push(compact);
    else {
      vertices-=need;
      slots-=detailed.length;
      parts.push(...detailed);
    }
  }
  parts.push(...shoreline(shown,vp,lens,width),...visibleGroves(shown,vp,lens,width));
  return parts.sort((a,b) => a.rank-b.rank);
}

export function unrealCamera(scene, camera, sun, sky) {
  // Snapshot live sea conditions for the camera's water material.
  let water;
  function bindSea(mesh,fields) { water={mesh,fields}; }
  function ocean(mode) {
    if (mode!=='EO' || !water?.mesh.visible) return;
    const {mesh,fields}=water;
    const {x,z}=mesh.position, w=fields.wfWeather.value;
    // Copy before the first upload. A pause, replay or different scene
    // may already own these mutable uniforms when a still returns.
    return [x,z,mesh.scale.x,...CURVE,...fields.wfWind.value.toArray(),
      w.x,w.y,w.z,wakeClock.value,...fields.wfTrain.value.flatMap(train=>train.toArray())];
  }
  let displayed = null, selected = null, busy = false, retry = 0, error = null;
  let last = null, pending = null, run = new AbortController(), desired = '';
  const vp = new THREE.Matrix4(), ahead = new THREE.Vector3();
  const recent = [], sections = new WeakMap(), cache = new WeakMap();
  const prepareGround = prepareTerrain;
  function prepare(mesh,airfield=false) {
    const blocks=nativeSections(mesh);
    if (airfield) for (const block of blocks) {
      if (!block.loads && !block.equipment) block.surfaceKind=18;
    }
    sections.set(mesh,blocks);
  }
  function clear(keepRecent = false) {
    if (!keepRecent) recent.length = 0;
    run.abort(); run = new AbortController(); retry = 0;
    busy = false; desired = ''; error = null;
    displayed = selected = pending = last = null;
  }

  async function request(view, shown, t, key, width, height, signal, exact, environment) {
    const captured = performance.now();
    // Rain leaves a surface film after the cloud passes. Use the same
    // recent weather as the game materials, and the actual look direction
    // even when the rectified satellite projection is vertical.
    const precipitation=view.mode==='EO' ? [
      surfaceWet.value,rainNow.value,rainLight.value,(1.37*t)%256,(1.79*t)%256,
      ...(view.free ? ahead.clone().negate() : look.toSensor.value).toArray(),
    ] : undefined;
    const lamps=view.mode==='EO' ? [nightLight.value,lightTime.value] : undefined;
    const packet = {sensor:true, free:!!view.free, width, height, ...environment.fields, precipitation, lamps, depth:true, mode:view.mode, orbital:!!view.orbital, time:t, shoreClock:wakeClock.value, sites:shown.map(s=>s.entry.pir.key),
      camera:camera.matrixWorld.toArray(), projection:camera.projectionMatrix.toArray(),
      sun:sun.position.clone().sub(sun.target.position).normalize().toArray(),
      tint:sun.color.toArray(), power:sun.intensity, ambient:sky.intensity, ocean:ocean(view.mode), objects:[],
      groundFill:view.free?.agl!=null ? THREE.MathUtils.clamp(1-view.free.agl/330,0,1) : 0};
    const state = {key, captured, vp:vp.clone(), t, forward:ahead.clone(), width, height,
      origin:camera.position.clone(), fov:camera.fov, exact, revision:environment.revision};
    state.water=!!packet.ocean;
    state.models = new Set();
    const visible = [...(environment.parts || []),...candidates(shown, vp, cache, sections, width, view.mode, camera)];
    // Freeze all transformations and mutable geometry before allowing a
    // subsequent frame to move the camera or the actors.
    const uploads = [], scheduled = new WeakMap();
    let vertices = 0, triangles = 0;
    for (const part of visible) {
      if (vertices + part.n > 1800000 || packet.objects.length + (part.placements?.length ?? 1) > 400) {
        // Keep whole rows and the sensitive subject, even at wide angles.
        if (part.rank<=0 || part.mobile || (part.elevated && !part.model?.userData?.edgeLights)) state.partial=true;
        continue;
      }
      let id = part.id || cache.get(part.geometry);
      if (id == null && scheduled.has(part.geometry)) id=scheduled.get(part.geometry);
      if (id == null) {
        const binary = encodeMesh(part.geometry, part.material);
        if (!binary) {
          if (part.rank<=0 || part.mobile || (part.elevated && !part.model?.userData?.edgeLights)) state.partial=true;
          continue;
        }
        id=uploads.length;
        scheduled.set(part.geometry,id);
        uploads.push({geometry:part.geometry,binary});
      }
      vertices += part.n;
      triangles+=Math.floor(((part.geometry?.index?.count ?? part.n) * (part.geometry?.index ? (part.placements?.length ?? 1) : 1))/3);
      if (part.row && --part.row.remaining===0) state.models.add(part.row.id);
      if (part.placements) {
        for (const m of part.placements) packet.objects.push({id,m});
      } else packet.objects.push({id, m:part.m, crown:part.crown, curve:part.curve, paint:part.paint, flow:part.flow});
      if (part.model?.isMesh) state.models.add(part.model.id);
    }
    if (exact && state.partial) throw Error('Incomplete capture: the subject exceeds the Unreal camera budget.');
    // Other districts, mapped buildings and vegetation use the same camera
    // and the remaining scene budget. Every visible triangle is drawn in UE.
    if (environment.extras?.size && vertices < 1800000 && packet.objects.length<400) {
      const extra = await collectObjects(scene,camera,{
        filter:obj=>environment.extras.has(obj),maxVertices:1800000-vertices,
        maxObjects:400-packet.objects.length,allowBudgetCut:true
      },signal);
      for (const obj of extra) packet.objects.push(obj);
    }
    for (let k=0; k<uploads.length; k+=4) {
      await Promise.all(uploads.slice(k,k+4).map(async item=>{
        item.id=cache.get(item.geometry) || await uploadMesh(item.binary,signal);
        cache.set(item.geometry,item.id);
      }));
    }
    for (const item of packet.objects) if (typeof item.id==='number') item.id=uploads[item.id].id;
    signal.throwIfAborted();
    const frame=await requestFrame(packet,signal);
    signal.throwIfAborted();
    return {...state,...frame,calls:packet.objects.length,vertices,triangles};
  }

  // The caller paints a completed image, then acknowledges it via present().
  // Selection alone must not count towards the "displayed frame" statistic.
  function update(view,t,shown,frameId,rw,rh,still=null,moving=false,environment={}) {
    selected = displayed = null;
    const keys=shown.map(({entry})=>{
      const root=entry.scn.group;
      let id=entry.key+'@'+root.id+(entry.ccd?'/ccd':'');
      if (root.userData.surveyed) id+='/survey';
      if (entry.key.startsWith('air/')) id+='/'+root.children.map(o=>o.id).join(',');
      return id;
    }).sort();
    const key = [frameId,view.mode,!!view.free,!!view.orbital,view.own || '',view.cover ?? '',
      !!view.dark,!!view.jam,!!view.dazzle,...keys].join('|');
    camera.updateMatrixWorld(true);
    camera.getWorldDirection(ahead);
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const scale=Math.min(1,1920/Math.max(rw,rh),Math.sqrt(2050000/(rw*rh)));
    const width=Math.max(16,Math.round(rw*scale)), height=Math.max(16,Math.round(rh*scale));
    const matches = s => s && s.revision===environment.revision && s.key===key && s.t===t && s.vp.equals(vp) &&
      s.width===width && s.height===height;
    const owner=run.signal;
    if (still) {
      if (!still.sample) {
        // Never use a live preview for a shutter, even at the same time.
        const signal=AbortSignal.any([owner,AbortSignal.timeout(15000)]);
        still.ready=request(view,shown,t,key,width,height,signal,true,environment)
          .catch(reason=>{still.error=reason;return null;});
        return null;
      }
      if (!still.sample.exact || !matches(still.sample)) return null;
      return selected=still.sample;
    }
    const now=performance.now();
    if (desired!==key) {
      desired=key; retry=0; error=null;
      if (last?.key!==key) last=null;
    }
    if (pending) {
      if (pending.key===key) {
        last=pending;
        recent.unshift(last);
        if (recent.length>4) recent.pop();
      }
      pending=null;
    }
    const held=recent.find(matches);
    if (held) { selected=last=held; error=null; retry=0; }
    // Preview latency is bounded. Only complete images are displayed.
    // Never warp, fill or blend missing pixels with local geometry.
    else if (!error && last && last.key===key && moving && t>=last.t &&
        t-last.t<=2 && now-last.captured<850 && last.forward.dot(ahead)>.995 &&
        Math.abs(last.fov-camera.fov)<.01 && last.origin.distanceTo(camera.position)<5000)
      selected=last;
    if (!held && !busy && now>=retry) {
      busy=true;
      const signal=AbortSignal.any([owner,AbortSignal.timeout(9000)]);
      request(view,shown,t,key,width,height,signal,false,environment).then(sample=>{
        if (!owner.aborted && key===desired) {pending=sample; error=null;}
      }).catch(reason=>{
        if (owner.aborted || key!==desired) return;
        error=reason; retry=performance.now()+1200;
        selected=displayed=last=null;
      }).finally(()=>{ if (!owner.aborted) busy=false; });
    }
    return selected;
  }
  function present(sample) {
    if (!sample || sample!==selected) return false;
    displayed=sample.seq;
    return true;
  }
  return {bindSea,prepare,prepareGroves,prepareGround,update,present,
    park:()=>clear(true),current:()=>displayed,busy:()=>busy,error:()=>error,
    selected:()=>selected,
    pending:()=>!!pending || (!busy && (!retry || performance.now()>=retry) && !selected),
    settled:()=>!!displayed && !busy && !pending && !error,
    clear,dispose:clear};
}
