// Free-look weather in the camera's frame. Seeking, changing lenses and
// following another aircraft should all show the same discharge.
import {roll} from './geo.js';

// East and south are the weather field axes. The crosswind drives the
// streaks, while the component down the lens shortens them.
export function rainMotion(gaze, wind) {
  const length = Math.hypot(wind.x, wind.z);
  const speed = length > 0 ? Math.min(29, Math.max(0, wind.speed)) / length : 0;
  const drift = gaze.east.clone().multiplyScalar(wind.x * speed)
    .addScaledVector(gaze.north, -wind.z * speed).addScaledVector(gaze.up, -9.2);
  return {right: drift.dot(gaze.right), up: drift.dot(gaze.top), ahead: drift.dot(gaze.fwd)};
}

// Offsets in metres about the actual strike. Subdivide a return channel
// and three fainter paths. A zero gain starts a new path, so there are
// no connecting lines between the end of a fork and the next branch.
const TRUNK = 32, FORKS = 3, BRANCH = 8;
export const CHANNEL_POINTS = TRUNK + 1 + FORKS * (BRANCH + 1);
export function discharge(seed, strike, base) {
  const key = 'channel/' + strike.lat + '/' + strike.lon + '/';
  let serial = 0;
  const jitter = () => 2 * roll(seed, key + serial++) - 1;
  const output = [];
  function path(from, to, n, gain, width) {
    output.push({...from, gain: 0});
    function split(a, b, count, radius) {
      if (count === 1) {
        output.push({...b, gain: gain * (n === TRUNK ? 1 : .23 + .77 * (b.y - to.y) / (from.y - to.y))});
        return;
      }
      const mid = {x: .5 * (a.x + b.x) + radius * jitter(), z: .5 * (a.z + b.z) + radius * jitter(),
        y: .5 * (a.y + b.y) + .16 * (b.y - a.y) * jitter()};
      split(a, mid, count / 2, radius * .56);
      split(mid, b, count / 2, radius * .56);
    }
    split(from, to, n, width);
  }
  path({x: 260 * jitter(), y: base + 365, z: 260 * jitter()}, {x: 0, y: 0, z: 0}, TRUNK, 1, 180);
  for (let i = 0; i < FORKS; i++) {
    const start = output[Math.round(9 + 6 * i + 2 * jitter())];
    const angle = 2.38 * i + 1.4 * jitter(), spread = 320 + 155 * jitter();
    path(start, {x: start.x + spread * Math.cos(angle), z: start.z + spread * Math.sin(angle),
      y: Math.max(75, start.y - 262 - 130 * jitter())}, BRANCH, .35 + .1 * jitter(), 61);
  }
  return output;
}

// The loop is confined to the patch of sky containing a nearby return
// stroke. Test distance along the ray against the sea, the mountains
// and opaque objects. The broad flash in the clouds has its own volume.
export const stormGLSL = /* glsl */`
uniform float hFlash;
uniform vec3 hRainVector;
uniform vec4 hChannel[${CHANNEL_POINTS}];
uniform vec3 hDischarge;
float filament(vec3 ray, float limit) {
  float centre = dot(ray,hDischarge);
  vec3 side = hDischarge - ray * centre;
  if (centre < -1150. || centre > limit+1150. || dot(side,side) > 1.36e6) return 0.;
  float light = 0.;
  vec3 a = hChannel[0].xyz;
  for (int j = 1; j < ${CHANNEL_POINTS}; j++) {
    vec4 point = hChannel[j];
    vec3 ab = point.xyz-a;
    if (point.w > 0.) {
      vec3 span = ab - ray * dot(ab,ray);
      float k = clamp(-dot(a,span) / max(dot(span,span),1.e-4), 0., 1.);
      vec3 v = a + k * ab;
      float t = dot(v,ray);
      if (t > 0. && t < limit) {
        float radius = max(.85, t*hPix);
        float offset = length(v-t*ray);
        float core = exp(-1.9*pow(offset/radius,2.));
        float glow = exp(-offset/max(8.,2.75*radius));
        float haze = exp(-offset/57.);
        float falloff = exp(-t/8100.) * (1.-smoothstep(1140.,1510.,length(v-hChannel[${TRUNK}].xyz)));
        light = max(light, point.w * falloff * (.98*core+.16*glow+.024*haze));
      }
    }
    a = point.xyz;
  }
  return light;
}
`;
