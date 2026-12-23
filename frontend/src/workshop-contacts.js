// Tyre and underbody occlusion on Andersen's eastern workshop 25 slab.
// At the 24L hold these vehicles are outside the ramp's sun shadow map.
import * as THREE from 'three';
import {FIELDS, toField} from './blue-bases.js';
import {CURVE, CURVE_GLSL} from './earth-curve.js';
import {look} from './target-core.js';

export const serviceAxles = [-1.96, 1.86], halfTrack = 1.07;
let shade;

function material() {
  return shade ??= new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {wfCurve: {value: CURVE}, wfSensor: look.sensor},
    vertexShader: CURVE_GLSL + /* glsl */ `
      uniform float wfSensor;
      varying vec2 patchUV;
      varying float weight;
      void main() {
        mat4 pose = modelMatrix * instanceMatrix;
        vec4 p = wfCurved(pose * vec4(position, 1.));
        vec3 ray = p.xyz - cameraPosition;
        float distanceToEye = max(.1, length(ray));
        float halfHeight = distanceToEye / projectionMatrix[1][1];
        // A flat contact can project to a small fraction of one pixel
        // at wheel height. Feather its far edge up to cover that pixel.
        float grazing = 1. - smoothstep(.002, .05, abs(ray.y)/distanceToEye);
        vec2 axis = vec2(dot(ray, normalize(pose[0].xyz)), dot(ray, normalize(pose[2].xyz)));
        p.y += grazing * min(.12, .0052*halfHeight) * (.5 + .35*dot(position.xz, axis)/distanceToEye);
        patchUV = position.xz;
        weight = length(pose[0].xyz) > 2. ? .46 : .77;
        weight *= 1. - smoothstep(80., 195., halfHeight);
        gl_Position = projectionMatrix * viewMatrix * p;
        if (wfSensor > .5) gl_Position = vec4(2., 2., 2., 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 patchUV;
      varying float weight;
      void main() {
        float r = dot(patchUV, patchUV);
        gl_FragColor = vec4(0., 0., 0., weight * exp(-2.15*r) * (1.-smoothstep(.62,1.,r)));
      }
    `,
  });
}

export function workshopContacts(group, fleet, elevation) {
  const patches = [];
  for (const row of fleet) for (const pose of row) {
    const [u, v] = toField(FIELDS.ANDERSEN, [pose.elements[12], pose.elements[14]]);
    // Garage 25 is centred at (1875, 128). Both parking spaces share
    // the same 105 mm slab even though their vehicle origins differ.
    if (Math.abs(u - 1875) > 25 || v < 140 || v > 151) continue;
    const patch = (x, z, a, b) => {
      const m = pose.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z));
      m.elements[13] = .105 + .008;
      patches.push(m.scale(new THREE.Vector3(a, 1, b)));
    };
    patch(0, 0, 3.92, 1.87);
    for (const x of serviceAxles) for (const z of [-halfTrack, halfTrack]) patch(x, z, .84, .64);
  }
  if (!patches.length) return;
  const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const mesh = new THREE.InstancedMesh(quad, material(), patches.length);
  patches.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.position.y = elevation;
  mesh.name = 'workshop vehicle contact';
  mesh.layers.set(1); // Colour only. The range mask must still see the original slab.
  mesh.renderOrder = 5;
  group.add(mesh);
}
