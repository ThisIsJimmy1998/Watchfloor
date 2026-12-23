// The same baked Blender faces feed the local camera and Unreal's WFR1
// exchange. Only the radar head moves. Every station shares the other
// meshes, including the equipment shelters at the localiser arrays.
import * as THREE from 'three';
import {kitMesh} from './target-core.js';
import {navigationBeacon} from './field-beacon-mesh.js';
import {localiserArray} from './field-localiser-mesh.js';
import {P} from './target-works.js';
import {addRampRow, rampDetail} from './aircraft-lod.js';
import {radarHead, radarTower, glideSlope, equipmentShelter} from './field-navigation-mesh.js';

// Use radial normals on the 7 m equipment room. Only the tall outer
// wall and plinth have three vertices on that ring and an outward normal.
// Keep the ribs, service door, eave and counterpoise edges sharp.
function smoothBeacon({position, normal}) {
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 3) {
    if (Math.abs(normal.getY(i)) > .001) continue;
    const onDrum = k => {
      const x = position.getX(k), z = position.getZ(k);
      return Math.abs(x*x + z*z - 49) < .015 &&
        x*normal.getX(k) + z*normal.getZ(k) > 6.9;
    };
    if (!onDrum(i) || !onDrum(i+1) || !onDrum(i+2)) continue;
    for (let k = i; k < i+3; k++) {
      v.set(position.getX(k), 0, position.getZ(k)).normalize();
      normal.setXYZ(k, v.x, 0, v.z);
    }
  }
}

// These fixed installations rotate around the vertical axis only. Unreal's
// thermal fill is uniform (.29 in surface.py). Match the preview's white
// sky and grey ground on vertical faces so a late sample cannot reverse
// the contrast against the trees. Leave the authored sensor tones intact.
function nativeStationTone({normal, tone}) {
  const mapped = tone.clone();
  const ground = new THREE.Color(0x888888).r;
  for (let i = 0; i < normal.count; i++) {
    const up = .5 + .5 * normal.getY(i);
    const ratio = (ground + (1 - ground)*up) / (Math.PI*.29);
    const value = (.08 + .8*tone.getY(i))*ratio;
    mapped.setY(i, THREE.MathUtils.clamp((value - .08)/.8, 0, 1));
  }
  return mapped;
}

const hardware = new Map();
function geometry(source, rise) {
  const cache = hardware.get(source) ?? new Map();
  if (cache.has(rise)) return cache.get(rise);
  const {points, faces, finishes} = source;
  const n = 3 * faces.length / 4;
  const xyz = new Float32Array(n * 3), rgb = new Uint8Array(n * 3), tone = new Uint8Array(n * 2);
  for (let i = 0, j = 0; i < faces.length; i += 4) {
    const f = 5 * faces[i + 3];
    for (let k = 0; k < 3; k++, j++) {
      const p = 3 * faces[i + k];
      const x = points[p] / 1000, y = points[p+1] / 1000, z = points[p+2] / 1000;
      xyz[3*j] = x;
      // Extend only the middle trusses at Andersen. The machinery,
      // service deck and pivot retain their dimensions and clearances.
      xyz[3*j+1] = y + rise * THREE.MathUtils.clamp((y - 4) / 11, 0, 1);
      xyz[3*j+2] = z;
      // Ground contact and weathering are baked once in local space.
      // Leave the independent thermal and radar channels unaltered.
      const foot = source === radarHead ? 0 : .32 * Math.max(0, 1 - Math.max(y, 0) / .54);
      const exposure = .966 + .034 * Math.sin(3*x + 1.7*z + .8*y) - foot;
      for (let c = 0; c < 3; c++) rgb[3*j+c] = Math.round(finishes[f+c] * exposure);
      tone[2*j] = finishes[f+3];
      tone[2*j+1] = finishes[f+4];
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(xyz, 3));
  g.setAttribute('color', new THREE.BufferAttribute(rgb, 3, true));
  g.setAttribute('tone', new THREE.BufferAttribute(tone, 2, true));
  g.computeVertexNormals();
  if (source === navigationBeacon) smoothBeacon(g.attributes);
  if (source === navigationBeacon || source === localiserArray) {
    g.userData.nativeTone = nativeStationTone(g.attributes);
  }
  g.computeBoundingSphere();
  g.userData.shared = true;
  cache.set(rise, g);
  hardware.set(source, cache);
  return g;
}

export function navigationAids(group, elevation) {
  let aerial;
  function place(site, u, v, source, name, rise = 0) {
    const [x,z] = site.where(u,v), [east,south] = site.where(u+1,v);
    const mesh = kitMesh(geometry(source, rise), {roughness:source === equipmentShelter ? .83 : .62});
    mesh.position.set(x, elevation + site.level, z);
    mesh.rotation.y = Math.atan2(z-south, east-x);
    mesh.name = name;
    mesh.userData.navigationAid = true;
    group.add(mesh);
    return mesh;
  }
  function shelter(site, u, v) {
    const mesh = place(site, u, v, equipmentShelter, 'navigation equipment shelter');
    if (v < 0) mesh.rotation.y += Math.PI;
  }
  return {
    beacon(d, u, v) {
      // The equipment door opens onto the clear side of the station.
      const building = place(d, u, v, navigationBeacon, 'navigation beacon');
      building.rotation.y += 3*Math.PI/4;
      d.claim(u, v, 20, 20);
    },
    localiser(d, u, v) {
      d.plate(u, v, 8, 44, P.gravel, .04);
      // The array is centred on the gravel with its front along +u.
      // Face the opposite station back down the runway.
      const array = place(d, u, v, localiserArray, 'localiser array');
      if (u > 0) array.rotation.y += Math.PI;
      shelter(d, u, v+36);
      d.claim(u, v, 10, 48);
    },
    glide(d, u, v) {
      d.plate(u, v, 10, 8, P.gravel, .04);
      const mast = place(d, u, v, glideSlope, 'glide slope mast');
      // Each panel bank faces the approach at its own end of the strip.
      mast.rotation.y += u < 0 ? Math.PI/2 : -Math.PI/2;
      shelter(d, u+6, v);
      d.claim(u, v, 16, 10);
    },
    radar(d, u, v, height = 18) {
      d.plate(u, v, 16, 16, P.gravel, .04);
      place(d, u, v, radarTower, 'surveillance radar tower', height - 18);
      aerial = place(d, u, v, radarHead, 'rotating surveillance antenna');
      aerial.position.y += height + 1.2;
      aerial.userData.rotatingAntenna = true;
      aerial.rotation.y = 0;
      d.claim(u, v, 18, 18);
    },
    animate(time) {
      // Stationary time and rewind must return to the exact same pose.
      if (aerial) aerial.rotation.y = time * .78;
    },
  };
}

// A row can span both ends of a runway. Cull each placement against the
// current lens, but share one draw and one native upload per fixed mesh.
// Leave the independently rotating antenna and its tower at their pivot.
export function batchFieldFixtures(group) {
  const copies = new Map();
  for (const mesh of group.children) {
    if (!(mesh.userData.apronShade || mesh.userData.navigationAid) || mesh.userData.rotatingAntenna) continue;
    if (!copies.has(mesh.geometry)) copies.set(mesh.geometry, []);
    copies.get(mesh.geometry).push(mesh);
  }
  const batch = new THREE.LOD(), rows = [];
  for (const [shape, meshes] of copies) {
    if (meshes.length < 2) continue;
    const matrices = meshes.map(mesh => {
      mesh.updateMatrix();
      group.remove(mesh);
      return mesh.matrix;
    });
    const source = meshes[0];
    const row = addRampRow(batch, shape, source.material, source.name, matrices, {fixed:true});
    Object.assign(row.mesh.userData, source.userData);
    rows.push(row);
  }
  if (rows.length) {
    rampDetail(batch, rows);
    group.add(batch);
  }
}
