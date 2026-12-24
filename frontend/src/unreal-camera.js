// Optional local WatchCamera pass. All poses and visible variants come from
// the game. Nothing in this module computes tasking, detections or evidence.
import * as THREE from 'three';
import {look} from './target-core.js';
import {surfaceWet, rainNow, rainLight, nightLight, lightTime} from './night-light.js';
import {COAT,dryFinish} from './lacquer.js';
import {wakeClock} from './water-foam.js';
import {raisedWash} from './unreal-wash.js';
import {prepareTerrain,visibleTerrain,curvePlacement} from './unreal-terrain.js';
import {CURVE} from './earth-curve.js';
import {captureIndex} from './sensor-blocks.js';
import {prepareGroves,visibleGroves,maskedCrowns} from './unreal-groves.js';
import {reefBed, shoreline} from './unreal-shore.js';
import {nativeSections, shadowGroups, maskFreight} from './unreal-sections.js';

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

let sequence = 1 + Math.floor(Math.random()*0x7ffffffe);
const nextSeq = () => sequence = sequence % 0x7fffffff + 1;
async function upload(data, signal) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  const id = Array.from(hash, x => x.toString(16).padStart(2,'0')).join('');
  // A zoom-out can expose 30 MB of coastal meshes in one pan. Let the
  // browser send the large bodies from immutable blob storage. Sending
  // multi-megabyte ArrayBuffers inline can stall the camera event loop.
  const body = data.byteLength >= 256*1024 ? new Blob([data], {type:'application/octet-stream'}) : data;
  const result = await fetch('/api/unreal/mesh/'+id, {method:'POST', body, signal});
  // Keep the named Blender models live even when the exchange cache is
  // full. Leave uncached scenery to the original local renderer.
  if (result.status === 507 || result.status === 413) return false;
  if (!result.ok) throw Error('mesh '+result.status);
  return id;
}

// The seven rig sections partition the same 51,723 native vertices as
// the complete parked fighter. Budget a deployment as one aircraft.
const namedVertices={dragon:52000,dragon_body:41479,dragon_nose:3290,
  dragon_port:3144,dragon_starboard:3144,dragon_nose_door:24,
  dragon_port_door:321,dragon_starboard_door:321,amphib:56500,ssbn_dock:39000};

// Conservative radii about the ground anchors and vertex allowances for
// the authored meshes. Most are anchors. A named mesh can also carry its own local fallback.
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

function candidates(shown, vp, cache, sections, width, mode, moving, state, camera) {
  const lens = new THREE.Frustum().setFromProjectionMatrix(vp), bound = new THREE.Sphere();
  const parts = [], box = new THREE.Box3(), middle = new THREE.Vector3();
  const pose = new THREE.Matrix4(), tint = new THREE.Color();
  const e=vp.elements, scale=width*.5*Math.hypot(e[0],e[4],e[8]);
  let traffic = 0, allowance=390000, spray=220000;
  const yards=[], centre=new THREE.Vector3();
  for (const {entry} of shown) {
    const root = entry.scn.group;
    root.updateWorldMatrix(true, true);
    const start=parts.length, stacks=yards.length;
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
      if (o.updateRamp) {
        // Select the current crop before WebGL's first LOD pass. Submit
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
          if (moving) {
            state.more=true;
            break;
          }
          // Only substitute the batch when every visible slot made it
          // into this frame, including at the traffic and upload caps.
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
      // Ground reprojection cannot move a vehicle independently of the
      // road or runway. Keep its live body, lights and shadows together
      // until a held view or shutter can use the exact pose.
      // A cached radar head cannot rotate with simulation time. Its live
      // local mesh keeps turning above the native tower between replies.
      const mobile = entry.key.startsWith('air/') || !!o.userData.flight || !!o.userData.trafficBody ||
        !!o.userData.rotatingAntenna;
      if (mobile && moving) {
        state.more=true;
        return;
      }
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
    // Subject lists include offscreen ships and remote sites. Only
    // geometry actually entering the packet can spoil registration.
    if (state.flight && !entry.pir.base && (parts.length!==start || yards.length!==stacks))
      state.flight=undefined;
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

// Keep an old sample registered during a small pan. On the plane y=0,
// unprojection followed by reprojection is a 3x3 homography. Compute it in
// double precision here, outside the shader, to avoid jitter at high zoom.
export function groundProjection(vp) {
  const m = vp.elements;
  return new THREE.Matrix3().set(m[0],m[8],m[12],m[1],m[9],m[13],m[3],m[11],m[15]);
}

// A stationary turret can pan without waiting for the next Unreal
// readback. A ground-plane warp would drag the top of the tower away
// from its base. Instead map the rays, including the tilt introduced
// when the free look moves the tangent point of the curved field.
export function fieldTurn(sample,vp,eye,free) {
  const prev=sample.field;
  if (!prev || sample.mobile || sample.partial || !sample.distances ||
      free.lat!==prev.lat || free.lon!==prev.lon || free.agl!==prev.agl) return;
  const [x,z,k]=CURVE;
  if (k!==prev.k) return;
  const shift=new THREE.Matrix4().makeTranslation(-eye.x,-eye.y,-eye.z);
  const tilt=new THREE.Matrix4();
  tilt.elements[1]=2*k*(prev.x-x);
  tilt.elements[9]=2*k*(prev.z-z);
  shift.premultiply(tilt).premultiply(new THREE.Matrix4().makeTranslation(...prev.eye));
  const toSample=sample.vp.clone().multiply(shift).multiply(vp.clone().invert());
  const a=toSample.elements;
  const warp=new THREE.Matrix3().set(a[0],a[4],a[8]+a[12],a[1],a[5],a[9]+a[13],a[3],a[7],a[11]+a[15]);
  if (Math.abs(a[12]+a[8])>.36 || Math.abs(a[13]+a[9])>.36) return;
  return {warp,fromSample:toSample.invert()};
}

// Static airfields in a climbing view. A different tangent point changes
// the apparent height at every X,Z. Subtract the two paraboloids before
// forming the homography: the quadratic terms cancel, leaving a shear.
// The colour pass checks each returned depth against the current lens.
export function flightProjection(sample,vp,eye,free) {
  const prev=sample.flight;
  if (!prev || sample.mobile || sample.partial || !sample.distances ||
      !(free.agl>=120) || free.fov!==prev.fov || prev.k!==CURVE[2]) return;
  const [x,z,k]=CURVE;
  const dx=x-prev.x, dz=z-prev.z;
  const toCurrent=new THREE.Matrix4();
  toCurrent.elements[1]=2*k*dx;
  toCurrent.elements[9]=2*k*dz;
  toCurrent.elements[13]=-k*(dx*(x+prev.x)+dz*(z+prev.z));
  // A large jump or seek should display the current scene on its own.
  const previousEye=new THREE.Vector3(...prev.eye).applyMatrix4(toCurrent);
  if (previousEye.distanceTo(eye)>Math.min(420,.45*free.agl)) return;
  const currentInPrevious=vp.clone().multiply(toCurrent);
  const warp=sample.ground.clone().multiply(groundProjection(currentInPrevious).invert());
  // Homographies are invariant under a common scale.
  const w=warp.elements[8];
  if (!(w>0) || !smallFieldPan(warp)) return;
  warp.multiplyScalar(1/w);
  return {warp,fromSample:currentInPrevious.multiply(sample.vp.clone().invert())};
}

// During a wide pan a depth-backed, stationary turret can still cover
// the frame when the generic angle test would switch back to local art.
// Bound the displacement of every ray, including corners. In normalized
// device coordinates each axis spans 2, so .12 means 6% of the frame.
function smallFieldPan(warp) {
  const [a,d,g,b,e,h,c,f,i]=warp.elements;
  const perspective=Math.abs(g)+Math.abs(h);
  const dx=Math.abs(a-i)+Math.abs(b)+Math.abs(c)+perspective;
  const dy=Math.abs(d)+Math.abs(e-i)+Math.abs(f)+perspective;
  return i>perspective && Math.hypot(dx,dy)<=.12*(i-perspective);
}

export function unrealCamera(scene, camera, sun, sky) {
  if (typeof location === 'undefined' || new URLSearchParams(location.search).get('unreal') !== '1' ||
      !['127.0.0.1','localhost','[::1]'].includes(location.hostname) || !globalThis.crypto?.subtle || !globalThis.AbortSignal?.any || !AbortSignal.timeout) return null;
  const uniforms = {feed:{value:null}, warp:{value:new THREE.Matrix3()},turning:{value:false},
    flightPixels:{value:new THREE.Vector2()},
    distanceMap:{value:null}, hasDepth:{value:false}, fieldDepth:{value:false}, fromSample:{value:new THREE.Matrix4()},
    clip:{value:new THREE.Vector2()}};
  // The live water data shares the solid capture. Only the game's
  // charted sea reads its slopes. Keep it out of the depth-only pass.
  let water;
  function bindSea(mesh,fields) {
    water={mesh,fields};
    fields.wfNativeView={value:new THREE.Matrix4()};
    fields.wfNativeSea=uniforms.feed;
    fields.wfUseNativeSea={value:false};
  }
  function ocean(mode) {
    if (mode!=='EO' || !water?.mesh.visible) return;
    const {mesh,fields}=water;
    const {x,z}=mesh.position, w=fields.wfWeather.value;
    // Copy before the first upload. A pause, replay or different scene
    // may already own these mutable uniforms when a still returns.
    return [x,z,mesh.scale.x,...CURVE,...fields.wfWind.value.toArray(),
      w.x,w.y,w.z,wakeClock.value,...fields.wfTrain.value.flatMap(train=>train.toArray())];
  }
  const shadowOnly = new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  // At orbital ranges the native shadow map may not resolve an aircraft
  // on the ramp. Let the game's fitted directional map reach the new
  // surface in the same pass, after native colour and before weather.
  const groundShadow=new THREE.ShadowMaterial({color:0x17202c,transparent:true,depthWrite:false});
  groundShadow.onBeforeCompile=shader=>{
    // Account for metre-depth quantisation and projection roundoff at
    // the 126 km SORTIE lens. Lift only the translucent shadow pass.
    // This lets shadows reach the thin paint and stains on the slab.
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      // The loading bays sit 65-115 mm above the ground. Compensate
      // along the camera axis at grazing angles to keep shadow edges
      // continuous on these patches without altering the opaque depth.
      float apron=.105/max(.25,abs(viewMatrix[1].z));
      vec4 lift=projectionMatrix*vec4(0.,0.,apron+.12-.000002*mvPosition.z,0.);
      gl_Position.z=(gl_Position.z+lift.z)*gl_Position.w/(gl_Position.w+lift.w);`);
  };
  const layer = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:true, depthTest:true,
    vertexShader:`varying vec2 screenXY;
      void main() { screenXY=position.xy; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`uniform sampler2D feed;
      uniform mat3 warp;
      uniform highp sampler2D distanceMap;
      uniform bool hasDepth;
      uniform bool fieldDepth;
      uniform bool turning;
      uniform vec2 flightPixels;
      uniform mat4 fromSample;
      uniform vec2 clip;
      varying vec2 screenXY;
      // Alpha byte 1 carries a wave sample. It must not bleed a coloured
      // border onto a solid, even under subpixel reprojection.
      vec3 solid(ivec2 p,ivec2 edge) {
        vec4 c=texelFetch(feed,clamp(p,ivec2(0),edge),0);
        return c.a>.999 ? c.rgb : vec3(0.);
      }
      // At wheel height a fraction of a pixel vertically can mean metres
      // of error along the runway. Interpolate reciprocal depth only on
      // a continuous plane. Keep the central tap at silhouettes or steps.
      float fieldDistance(vec2 uv,float centre) {
        ivec2 size=textureSize(distanceMap,0);
        vec2 q=uv*vec2(size);
        ivec2 p=ivec2(q);
        if (p.y<=0 || p.y>=size.y-1 || p.x>=size.x) return centre;
        float a=texelFetch(distanceMap,p-ivec2(0,1),0).r;
        float b=texelFetch(distanceMap,p+ivec2(0,1),0).r;
        if (min(a,b)<=0.) return centre;
        vec2 slope=centre/vec2(a,b)-1.;
        float delta=.5*(slope.y-slope.x);
        if (abs(delta)>.34 || abs(slope.x+slope.y)>.00003+.02*abs(delta)) return centre;
        return centre/(1.+delta*(fract(q.y)-.5));
      }
      void main() {
        vec3 previous=warp*vec3(screenXY,1.);
        if (previous.z<=0. || any(greaterThan(abs(previous.xy),vec2(previous.z)))) discard;
        vec2 sampleUV=.5+.5*vec2(1.,-1.)*previous.xy/previous.z;
        vec4 color=texture2D(feed,sampleUV);
        // Coverage bytes 2..254 identify a turning blade over sky or
        // local scenery. Read the same texel as the depth test, before
        // filtering could turn a solid edge into a translucent rotor.
        float opacity=1.;
        if(hasDepth && color.a>.005 && color.a<.999) {
          ivec2 size=textureSize(feed,0);
          vec4 tap=texelFetch(feed,min(ivec2(sampleUV*vec2(size)),size-1),0);
          if(tap.a>.005 && tap.a<.999) {
            opacity=tap.a;
            color=vec4(tap.rgb,1.);
          }
        }
        if(color.a<.5) discard;
        if (turning) {
          // The live view fills newly uncovered pixels at the edge.
          vec2 edge=min(sampleUV,1.-sampleUV);
          opacity*=smoothstep(0.,.045,min(edge.x,edge.y));
        }
        if(color.a<.999) {
          ivec2 edge=textureSize(feed,0)-1;
          vec2 q=sampleUV*vec2(edge+1)-.5;
          ivec2 p=ivec2(floor(q)); vec2 f=fract(q);
          color.rgb=mix(mix(solid(p,edge),solid(p+ivec2(1,0),edge),f.x),
            mix(solid(p+ivec2(0,1),edge),solid(p+ivec2(1,1),edge),f.x),f.y);
        }
        gl_FragDepth=0.;
        if (hasDepth) {
          // Depth is camera-forward distance, not range to the pixel.
          // Rebuild the original WebGL clip coordinate, then transform
          // it to today's lens for a small pan. A nearest tap avoids
          // averaging the foreground with the clear sky at silhouettes.
          float d=texture2D(distanceMap,sampleUV).r;
          if (!(d>0.)) discard;
          if (fieldDepth && opacity==1.) d=fieldDistance(sampleUV,d);
          float z=clip.x+clip.y/max(.001,d-.018-d*6.e-7);
          vec4 projected=fromSample*vec4(previous.xy/previous.z,z,1.);
          if (projected.w<=0. || abs(projected.z)>projected.w) discard;
          if (flightPixels.x>0.) {
            // The plane fits the apron. Tall walls, near ridges and
            // disocclusions can miss it. Fade to the actual local
            // geometry before registration is off by a single pixel.
            float miss=length((projected.xy/projected.w-screenXY)*flightPixels);
            if (!(miss<.85)) discard;
            opacity*=1.-smoothstep(.30,.85,miss);
          }
          gl_FragDepth=.5+.5*projected.z/projected.w;
        }
        gl_FragColor=vec4(color.rgb/max(color.a,.5),opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  layer.name = 'WatchCamera';
  layer.frustumCulled = false;
  layer.renderOrder = -1; // before transparent wakes, nets, smoke and weather
  layer.visible = false;
  scene.add(layer);

  // Free look immediately hides the overlay for the separate depth-only
  // pass. Record the sequence actually drawn during the colour pass.
  let displayed = null;
  layer.onAfterRender = () => { displayed = last?.seq; };
  let busy = false, refresh = false, retry = 0, readyUntil = 0, cache = new WeakMap(), last, pending, run = new AbortController();
  const vp = new THREE.Matrix4(), ahead = new THREE.Vector3(), current = new THREE.Matrix3();
  // Keep the last few completed optical/radar samples within one watch.
  // A seek can cross a period without access. A saved-game reset clears
  // this history, and no preview crosses a platform or a variant change.
  const recent = [], sections = new WeakMap();
  const proxies = new WeakMap(), groundModels = new WeakSet();
  function prepareGround(root) {
    for (const {model} of prepareTerrain(root)) groundModels.add(model);
  }
  let subjects = [], previousTime;
  function prepare(mesh,airfield=false) {
    const blocks=nativeSections(mesh);
    if (airfield) for (const block of blocks) {
      if (!block.loads && !block.equipment) block.surfaceKind=18;
    }
    sections.set(mesh,blocks);
    proxies.set(mesh,shadowGroups(mesh));
  }

  // Scope substitutions to the colour pass. A blank, partial or legacy
  // reply must never punch a hole in the local fallback. Use IDs instead
  // of holding whole retired scenes alive in the playback history.
  function render(draw) {
    if (!layer.visible || !last?.distances || last.partial || uniforms.turning.value) return draw();
    const replaced=[];
    groundShadow.opacity=.86*sun.intensity/Math.max(.001,sun.intensity+.58*sky.intensity);
    try {
      for (const {entry} of subjects) {
        const root=entry.scn.group, yard=last.yards.has(root.id);
        root.traverseVisible(o=>{
          // A cached shutter or rewind may follow an empty crop. Restore
          // visibility before traversing children for colour suppression.
          if (o.updateRamp) o.updateRamp(camera);
          if (!o.isMesh) return;
          const stand=last.groves.get(o.id);
          if (stand) {
            replaced.push([o,o.geometry,o.material]);
            o.material=maskedCrowns(o,stand);
            return;
          }
          // Retain the local terrain under a moving preview, including
          // newly exposed pixels outside the old native image.
          if (groundModels.has(o) && !last.vp.equals(vp)) return;
          const split=yard && proxies.get(o);
          if (!split && !last.models.has(o.id)) return;
          replaced.push([o,o.geometry,o.material]);
          if (split) {
            maskFreight(split,last.freight.get(o.id));
            o.geometry=split;
            o.material=split.groups.length>2
              ? [o.material,shadowOnly,last.equipment.has(root.id)?shadowOnly:o.material]
              : [o.material,shadowOnly];
          } else if (groundModels.has(o) && sun.castShadow && o.receiveShadow) {
            o.material=groundShadow;
          } else o.material=shadowOnly;
        });
      }
      if (last.water && water) {
        water.fields.wfNativeView.value.copy(last.vp);
        water.fields.wfUseNativeSea.value=true;
      }
      return draw();
    } finally {
      if (water) water.fields.wfUseNativeSea.value=false;
      for (const [o,geometry,material] of replaced) {
        o.geometry=geometry;
        o.material=material;
      }
    }
  }
  function clear(keepRecent = false) {
    if (!keepRecent) recent.length = 0;
    subjects=[]; previousTime=undefined;
    run.abort(); run = new AbortController(); retry = 0;
    layer.visible = false;
    uniforms.feed.value?.dispose(); uniforms.feed.value = null;
    uniforms.distanceMap.value?.dispose(); uniforms.distanceMap.value = null;
    displayed = null; refresh = false; pending = last = null;
  }

  async function request(view, shown, t, key, width, height, signal, exact = false) {
    if (!exact && performance.now() > readyUntil) {
      const r = await fetch('/api/unreal/ready', {cache:'no-store',signal});
      if (!r.ok || !(await r.json()).ready) throw Error('offline');
      if (signal.aborted) return;
      readyUntil = performance.now()+4000; refresh = true;
      return; // the camera and the exercise may already have moved
    }
    const seq = nextSeq(), captured = performance.now();
    // Rain leaves a surface film after the cloud passes. Use the same
    // recent weather as the game materials, and the actual look direction
    // even when the rectified satellite projection is vertical.
    const precipitation=view.mode==='EO' ? [
      surfaceWet.value,rainNow.value,rainLight.value,(1.37*t)%256,(1.79*t)%256,
      ...(view.free ? ahead.clone().negate() : look.toSensor.value).toArray(),
    ] : undefined;
    const lamps=view.mode==='EO' ? [nightLight.value,lightTime.value] : undefined;
    const packet = {seq, width, height, precipitation, lamps, depth:true, mode:view.mode, orbital:!!view.orbital, time:t, shoreClock:wakeClock.value, sites:shown.map(s=>s.entry.pir.key),
      camera:camera.matrixWorld.toArray(), projection:camera.projectionMatrix.toArray(),
      sun:sun.position.clone().sub(sun.target.position).normalize().toArray(),
      tint:sun.color.toArray(), power:sun.intensity, ambient:sky.intensity, ocean:ocean(view.mode), objects:[],
      groundFill:view.free?.agl!=null ? THREE.MathUtils.clamp(1-view.free.agl/330,0,1) : 0};
    const state = {key, captured, seq, vp:vp.clone(), t, forward:ahead.clone(), ground:current.clone(), width, height};
    state.clip = new THREE.Vector2(-packet.projection[10],packet.projection[14]);
    // EO and IR turrets also sit stationary at the hold. The fieldPixel
    // marker belongs to fieldSight, never a remote or orbital collection.
    if ((view.fieldOnly || view.free?.fieldPixel) && !view.orbital && view.free?.agl<10) {
      const {lat,lon,agl}=view.free,[x,z,k]=CURVE;
      state.field={lat,lon,agl,x,z,k,fov:view.free.fov,eye:camera.position.toArray()};
    }
    if (view.free?.fieldPixel && view.free.agl>=120 && !view.orbital &&
        (view.mode==='EO' || view.mode==='IR') && shown.some(s=>s.entry.pir.base)) {
      const [x,z,k]=CURVE;
      state.flight={x,z,k,fov:view.free.fov,eye:camera.position.toArray()};
    }
    state.water=!!packet.ocean;
    state.models = new Set();
    state.yards = new Set();
    state.equipment = new Set();
    state.freight = new Map();
    state.groves = new Map();
    const moving = !exact && previousTime!==undefined && previousTime!==t;
    const visible = candidates(shown, vp, cache, sections, width, view.mode, moving, state, camera);
    let vertices = 0, fresh = 0, added = 0;
    for (const part of visible) {
      if (vertices + part.n > 1800000 || packet.objects.length + (part.placements?.length ?? 1) > 400) {
        // A skipped whole row still has its local colour and depth.
        if (part.model && !part.placements) state.partial=true;
        continue;
      }
      let id = part.id || cache.get(part.geometry);
      if (id === false) continue;
      if (!id) {
        // Spread large, previously unseen scene batches across frames so
        // cold scenery cannot monopolize the render thread on approach.
        const cost=part.placements ? part.geometry.attributes.position.count : part.n;
        if (!exact && fresh && (fresh >= 8 || added + cost > 420000)) {
          state.more = true;
          continue;
        }
        const binary = encodeMesh(part.geometry, part.material);
        if (!binary) continue;
        id = await upload(binary, signal);
        cache.set(part.geometry, id);
        ++fresh; added += cost;
        if (!id) continue;
      }
      vertices += part.n;
      if (part.mobile) state.mobile=true;
      if (part.model?.userData?.paving && (view.free || part.model.userData.paving.airfield)) state.fieldDepth=true;
      if (part.row && --part.row.remaining===0) state.models.add(part.row.id);
      if (part.elevated) state.elevated=true;
      if (part.placements) {
        for (const m of part.placements) packet.objects.push({id,m});
      } else packet.objects.push({id, m:part.m, crown:part.crown, curve:part.curve, paint:part.paint, flow:part.flow});
      if (part.equipment) state.equipment.add(part.root.id);
      if (part.crown) {
        let roots=state.groves.get(part.batch);
        if (!roots) state.groves.set(part.batch,roots=new Set());
        roots.add(part.rootKey);
      }
      if (part.freightCell!==undefined) {
        const id=part.model.id;
        if (!state.freight.has(id)) state.freight.set(id,new Set());
        state.freight.get(id).add(part.freightCell);
        state.yards.add(part.root.id);
      } else if (part.model) {
        if (part.model.isMesh) state.models.add(part.model.id);
        else state.yards.add(part.root.id);
      }
    }
    if (!packet.objects.length && !packet.ocean) return;
    const response = await fetch('/api/unreal/frame', {method:'POST', signal,
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(packet)});
    if (!response.ok) throw Error('frame '+response.status);
    const raw = await response.arrayBuffer();
    if (signal.aborted) return;
    const pixels=width*height, depth=raw.byteLength===4+8*pixels;
    if ((!depth && raw.byteLength!==4+4*pixels) || new DataView(raw).getUint32(0,true)!==seq)
      throw Error('Unmatched camera sample');
    const distances=depth ? new Float32Array(raw,4+4*pixels,pixels) : null;
    // Without depth and model substitution the original shape would
    // show through the native copy.
    if ((state.mobile || state.elevated) && (!depth || state.partial)) {
      if (exact) return;
      // Keep an empty or over-budget view from requesting the same
      // unusable foreground indefinitely while the watch is paused.
      state.more=false;
      state.unusable=true;
    }
    return {...state,bytes:new Uint8Array(raw,4,4*pixels),distances};
  }

  function update(view, t, all, frameId, rw, rh, still = null, moving = false) {
    displayed = null; layer.visible = false; refresh = false;
    // Include airfields, harbours and traffic during slews and free look.
    // This is the sensor's visible scene list, never the planning globe.
    const shown = all;
    subjects=shown;
    // Some deception meshes are opaque and others are transmissive. The
    // original lens always owns the entire optical/thermal image in that
    // case, including adjacent sites at the same port.
    const obscured = view.mode !== 'SAR' && view.mode !== 'ISAR' && shown.some(s => s.entry.ccd);
    if (!shown.length || obscured) {
      if (busy || pending || last || retry) clear(true);
      return;
    }
    // Suppression masks refer to live mesh IDs. A retired field can be
    // rebuilt under the same site key, and simultaneous visitors can
    // swap holders. Pair each key with its current root before sorting.
    const subjectsKey=shown.map(({entry})=>{
      const root=entry.scn.group;
      let id=entry.key+'@'+root.id;
      if (root.userData.surveyed) id+='/survey';
      // Support crews are replaced independently of their aircraft holder.
      if (entry.key.startsWith('air/')) id+='/'+root.children.map(o=>o.id).join(',');
      // A moving preview omits active sorties. Invalidate the parked
      // silhouettes at taxi and restore them on return or rewind.
      if (entry.pir.key==='FIGHTERS') {
        const apron=root.getObjectByName('apron');
        if (apron) id+='/'+apron.children.filter(o=>o.userData.flight).map(o=>o.id).join(',');
      }
      return id;
    }).sort();
    const key = [frameId,view.mode,!!view.free,!!view.orbital,view.own || '',view.cover ?? '',...subjectsKey].join('|');
    // Match the raster during a climb. Supersampling a moving base at
    // 1.5x costs 2.25x the depth and colour readback on every update.
    // The held view and shutter still use the full supersampled lens.
    const climb=moving && !still && !view.orbital && view.free?.fieldPixel && view.free.agl>=120;
    const now = performance.now(), scale = view.fieldOnly
      ? Math.min(1.5,1920/Math.max(rw,rh),Math.sqrt(2050000/(rw*rh)))
      : Math.min(climb ? 1 : 1.5, 1440/Math.max(rw,rh), Math.sqrt(1700000/(rw*rh)));
    const width = Math.max(16,Math.round(rw*scale)), height = Math.max(16,Math.round(rh*scale));
    camera.updateMatrixWorld(true);
    camera.getWorldDirection(ahead);
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    current.copy(groundProjection(vp));
    if (still && !still.sample) {
      // Snapshot camera, transforms, time and visible materials before
      // yielding. A shutter cannot use a nearby preview from a moving view.
      const owner = run.signal;
      still.ready = request(view,shown,t,key,width,height,AbortSignal.any([owner,AbortSignal.timeout(2200)]),true)
        .then(sample => owner.aborted ? null : sample).catch(() => null);
      return;
    }
    if (still && (still.sample.key !== key || still.sample.t !== t || !still.sample.vp.equals(vp))) return;
    const matches = s => s && s.key === key && s.t === t && s.vp.equals(vp) && s.width === width && s.height === height;
    // A response from a previous slew cannot displace the exact image we
    // already have for this time, crop, sensor and projection.
    const held = !still && recent.find(matches);
    if (held) pending = null;
    if (still || pending || (held && held !== last)) {
      last = still?.sample || held || pending;
      if (!still && matches(last) && !last.more && !recent.includes(last)) {
        recent.unshift(last);
        if (recent.length > 4) recent.pop();
      }
      if (!still) pending = null;
      let texture = uniforms.feed.value;
      if (!texture || texture.image.width !== last.width || texture.image.height !== last.height) {
        texture?.dispose();
        texture = uniforms.feed.value = new THREE.DataTexture(last.bytes, last.width, last.height);
        texture.minFilter = texture.magFilter = THREE.LinearFilter;
      } else texture.image.data = last.bytes;
      texture.needsUpdate = true;
      let distances = uniforms.distanceMap.value;
      if (last.distances) {
        if (!distances || distances.image.width !== last.width || distances.image.height !== last.height) {
          distances?.dispose();
          distances = uniforms.distanceMap.value = new THREE.DataTexture(last.distances,last.width,last.height,THREE.RedFormat,THREE.FloatType);
        } else distances.image.data=last.distances;
        distances.needsUpdate=true;
        uniforms.clip.value.copy(last.clip);
      }
      // An earlier launcher or incomplete submission returns colour alone.
      layer.material.depthTest=layer.material.depthWrite=uniforms.hasDepth.value=!!last.distances;
      uniforms.fieldDepth.value=!!last.fieldDepth;
    }
    const same = last?.key === key && last.t === t && last.vp.equals(vp);
    // A shifted ground projection cannot register the top of a nearby
    // tank or canopy against its feet. Use the local model during a pan.
    const turn=!still && !same && last?.field && view.free && !view.orbital && last.key===key &&
      !last.vp.equals(vp) && now-last.captured<400 && t>=last.t && t-last.t<.5
      ? fieldTurn(last,vp,camera.position,view.free) : null;
    const flight=!still && !same && last?.flight && view.free?.fieldPixel && !view.orbital &&
      last.key===key && now-last.captured<430 && t>=last.t && t-last.t<=1.5
      ? flightProjection(last,vp,camera.position,view.free) : null;
    const registration=turn || flight;
    uniforms.turning.value=!!registration;
    uniforms.flightPixels.value.set(flight ? .5*Math.max(last.width,rw) : 0,flight ? .5*Math.max(last.height,rh) : 0);
    const alignment=last ? ahead.dot(last.forward) : 0;
    const preview = last?.key === key && !last.mobile && ((!last.elevated && !last.flight) || last.vp.equals(vp) || turn)
      && now-last.captured < 850 && Math.abs(last.t-t) < 2
      && (alignment > .9995 || (turn && alignment > Math.cos(Math.PI/60) && t>last.t &&
        (view.mode==='EO' || view.mode==='IR') && (view.fieldOnly || view.free.fieldPixel) &&
        last.field.fov===view.free.fov && smallFieldPan(turn.warp)));
    if ((same || preview || flight) && !last.unusable) {
      const warp = uniforms.warp.value;
      if (registration) {
        warp.copy(registration.warp);
        uniforms.fromSample.value.copy(registration.fromSample);
      } else {
        warp.copy(current).invert().premultiply(last.ground);
        uniforms.fromSample.value.copy(last.vp).invert().premultiply(vp);
      }
      const m = warp.elements;
      layer.visible = m[8] > 0 && Math.abs(m[6])+Math.abs(m[7]) < .35 && Math.abs(m[0]-1)+Math.abs(m[4]-1)<.35;
    }
    if (still || busy || now < retry || (same && !last.more && last.width===width && last.height===height)) return;
    busy = true; retry = 0;
    const owner = run.signal;
    const signal = AbortSignal.any([owner,AbortSignal.timeout(2800)]);
    request(view,shown,t,key,width,height,signal).then(sample => {
      if (sample && !owner.aborted) pending = sample;
    }).catch(() => {
      if (owner.aborted) return;
      retry = performance.now()+1400;
      // Already accepted mesh IDs are content-addressed and remain
      // valid after a dropped frame. Reposting them can starve a pause.
      readyUntil = 0;
    }).finally(() => { busy = false; });
    previousTime=t;
  }
  // On a held satellite image, compositing an identical native sample
  // again can round the water and cloud pixels differently on Metal.
  // Retain the finished lens with that exact sample, before UI overlays.
  // Never reuse this image for a new exposure or a changed sensor effect.
  function finishOrbital(ctx,view,t,reducedMotion,surveyVersion=0) {
    if (!displayed || displayed!==last?.seq || last.t!==t || !recent.includes(last) ||
        !last.vp.equals(vp) || view.dark || view.dazzle || view.jam || view.part) return;
    const {width,height}=ctx.canvas;
    if (width*height>4200000) return;
    const key=[width,height,view.gsd,view.cover,view.cloudField,reducedMotion,surveyVersion].join('|');
    if (last.finished?.key===key) ctx.putImageData(last.finished.image,0,0);
    else last.finished={key,image:ctx.getImageData(0,0,width,height)};
  }
  function dispose() {
    clear(); scene.remove(layer); layer.material.dispose(); layer.geometry.dispose(); shadowOnly.dispose(); groundShadow.dispose();
  }
  return {bindSea, prepare, prepareGroves, prepareGround, render, update, finishOrbital, park:()=>clear(true), pending:()=>!!pending || refresh || (retry > 0 && performance.now() >= retry), current:()=>displayed, settled:()=>!!displayed && !busy && !pending && !last?.more, hide:()=>{layer.visible=false;}, clear, dispose};
}
