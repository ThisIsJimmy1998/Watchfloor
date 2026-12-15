import * as THREE from 'three';

// At transit height a single triangle of the tracking sphere can cover
// the entire photo. Trace the visible surface per pixel instead, so moving
// through a mesh boundary cannot shift the shoreline or clip the sky.
export function photoScreen() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  geometry.setIndex([0,1,2]);
  return geometry;
}

export const photoVertex = `
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`;

export const planetCoordinates = `
#ifdef CAMERA_EARTH
uniform mat4 projectionMatrix;
uniform float centerU;
varying vec3 photoRay;
vec2 vUv;
vec3 vWorld, vNormal;
void surfacePoint(float radius) {
  float invLength = inversesqrt(dot(photoRay,photoRay));
  vec3 ray = photoRay * invLength;
  float along = -dot(cameraPosition,ray);
  float delta = dot(cameraPosition,cameraPosition) - radius*radius;
  float chord = along*along - delta;
  if (chord < 0. || along <= 0.) discard;
  // Use the conjugate root to retain precision just above the surface.
  float distanceToShell = delta / (along + sqrt(chord));
  vWorld = cameraPosition + distanceToShell * ray;
  vNormal = normalize(vWorld);
  float horizontal = length(vNormal.xz);
  float latitude = atan(vNormal.y,max(horizontal,1e-8));
  float longitude = horizontal > 1e-8 ? atan(-vNormal.z,vNormal.x) : (centerU-.5)*6.28318530718;
  vUv = vec2(longitude/6.28318530718, latitude/3.14159265359) + .5;
  // Keep neighbouring samples together across the date line for mip selection.
  vUv.x += floor(centerU - vUv.x + .5);
  float depth = distanceToShell * invLength;
  gl_FragDepth = .5 * (1. - projectionMatrix[2][2] + projectionMatrix[3][2]/depth);
}
#else
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void surfacePoint(float radius) {}
#endif
`;
