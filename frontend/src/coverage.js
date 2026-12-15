import {interruptionsAtTime} from './interruptions.js';
import {isParked,isReturning} from './autopilot.js';
import * as THREE from 'three';
import { positionAt } from './timeline.js';
import { rangeFor } from './visibility.js';

// Draw only the narrow band around each fictional game radius. All bands share
// one draw call. The centre and tangent axes come from the instance transform.
const vertexShader = `
varying vec2 point;
varying float facing;
void main() {
  point = position.xy;
  vec3 centre = instanceMatrix[3].xyz;
  vec3 offset = mat3(instanceMatrix) * position;
  // Bend the annulus onto the globe, keeping the rim at the specified arc.
  vec3 world = centre * sqrt(1.0 - dot(offset, offset) / dot(centre, centre)) + offset;
  facing = dot(normalize(world), normalize(cameraPosition - world));
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

const fragmentShader = `
varying vec2 point;
varying float facing;
void main() {
  float r = length(point);
  float pixel = max(fwidth(r), .0001);
  float edge = abs(r - 1.0);
  float rim = 1.0 - smoothstep(.25 * pixel, 1.25 * pixel, edge);
  float haze = 1.0 - smoothstep(0.0, .1, edge);
  vec2 p = abs(point);
  float axis = min(min(p.x, p.y), abs(p.x - p.y) * .707107);
  float ticks = (1.0 - smoothstep(.2 * pixel, 1.1 * pixel, axis))
              * (1.0 - smoothstep(.018, .045, abs(r - .981)))
              * (1.0 - smoothstep(.018, .055, pixel));
  float opacity = (.36 * rim + .075 * haze + .42 * ticks)
                * smoothstep(.02, .23, facing) * (1.0 - smoothstep(.07, .16, pixel));
  gl_FragColor = vec4(.38, .84, 1.0, opacity);
}`;

export function createCoverage(scene, assets, geodeticPosition) {
  const collectors = assets.filter(asset => asset.route?.length && rangeFor(asset) > 0);
  if (!collectors.length) return () => {};

  const rings = new THREE.InstancedMesh(
    new THREE.RingGeometry(.82, 1.18, 96, 3),
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false }),
    collectors.length
  );
  rings.name = 'Blue game coverage';
  rings.visible = false;
  rings.frustumCulled = false;
  rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(rings);

  const centre = new THREE.Vector3(), east = new THREE.Vector3(), north = new THREE.Vector3();
  const transform = new THREE.Matrix4();
  return function update(t, enabled, tracks, world) {
    rings.visible = enabled;
    if (!enabled) return;
    const missing=world?interruptionsAtTime(world,t):new Set();
    for (let i = 0; i < collectors.length; i++) {
      const asset = tracks?.get(collectors[i].id)?.asset ?? collectors[i];
      if(isParked(asset,t) || isReturning(asset,t) || missing.has(asset.id)){
        rings.setMatrixAt(i,transform.makeScale(0,0,0));
        continue;
      }
      const { lat, lon } = positionAt(asset.route, t);
      geodeticPosition(lat, lon, 2, centre);
      const radius = centre.length() * Math.sin(rangeFor(asset) / 6371.0088);
      geodeticPosition(0, lon + 90, 0, east).setLength(radius);
      north.crossVectors(centre, east).setLength(radius);
      transform.makeBasis(east, north, centre).setPosition(centre);
      rings.setMatrixAt(i, transform);
    }
    rings.instanceMatrix.needsUpdate = true;
  };
}
