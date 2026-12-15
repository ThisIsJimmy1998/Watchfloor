// The Wide camera looks at the weather itself. The coloured map overlay is
// separate: toggling it or rewinding a photo must not change the other view.
import * as THREE from 'three';
import {density} from './weather-field.js';

// Interpolate two adjacent snapshots of the exercise field. Alternating R/G
// slots let a forward or reverse step reuse one of the grids. The border
// continues the field past the forecast box to blend into the global mosaic.
const INTERVAL = 600, BORDER = 6, SAMPLES_PER_DEGREE = 7;
export function createWideWeather(wx) {
  const [west, east] = wx?.box?.lon ?? [360, 361], [south, north] = wx?.box?.lat ?? [0, 1];
  const box = new THREE.Vector4(west - BORDER, south - BORDER, east - west + 2 * BORDER, north - south + 2 * BORDER);
  const cols = Math.ceil(box.z * SAMPLES_PER_DEGREE), rows = Math.ceil(box.w * SAMPLES_PER_DEGREE);
  const data = new Uint8Array(cols * rows * 2);
  const field = new THREE.DataTexture(data, cols, rows, THREE.RGFormat);
  field.magFilter = THREE.LinearFilter;
  field.minFilter = THREE.LinearMipmapLinearFilter;
  field.generateMipmaps = field.needsUpdate = true;
  const flow = wx?.flow, cyclone = wx?.systems?.find(system => system.kind === 'typhoon');
  const uniforms = {
    wxField: {value: field}, wxBox: {value: box}, wxBlend: {value: 0}, wxFlashes: {value: false},
    wxVortex: {value: new THREE.Vector4(0, 0, 0, 0)},
    // Angular drift per second, sea roughness and a phase for local detail.
    wxWind: {value: new THREE.Vector4((flow?.u ?? 0) / 3600, (flow?.v ?? 0) / 3600,
      Math.min(1, (flow?.knots ?? 0) / 30), ((wx?.noise_seed ?? 0) >>> 0) % 65521 / 65521)},
  };
  const cached = [];
  function fill(slot) {
    const channel = slot & 1;
    if (cached[channel] === slot) return;
    const hours = slot * INTERVAL / 3600;
    for (let y = 0; y < rows; y++) {
      const lat = box.y + (y + .5) * box.w / rows;
      for (let x = 0; x < cols; x++) {
        const lon = box.x + (x + .5) * box.z / cols;
        data[2 * (y * cols + x) + channel] = Math.round(255 * density(wx, lat, lon, hours));
      }
    }
    cached[channel] = slot;
    field.needsUpdate = true;
  }
  function update(t, reducedMotion) {
    if (!wx?.box) return;
    const slot = Math.floor(t / INTERVAL), fraction = t / INTERVAL - slot;
    fill(slot);
    fill(slot + 1);
    uniforms.wxBlend.value = slot & 1 ? 1 - fraction : fraction;
    uniforms.wxFlashes.value = !reducedMotion;
    if (cyclone) {
      const hours = t / 3600;
      uniforms.wxVortex.value.set(cyclone.lon0 + cyclone.dlon * hours, cyclone.lat0 + cyclone.dlat * hours,
        cyclone.r_km / 111.2, cyclone.spin * hours);
    }
  }
  return {uniforms, update};
}

// Both the upper surface and its projected shadow use this same sample.
// reliefMap already contains a seamless ridged heightfield and its slopes.
export const wideWeatherShader = `
uniform vec4 wxWind;
#ifdef CAMERA_EARTH
uniform sampler2D wxField;
uniform vec4 wxBox;
uniform vec4 wxVortex;
uniform float wxBlend;
uniform bool wxFlashes;

vec2 weatherDegrees(vec2 uv) {
  return (vec2(fract(uv.x),uv.y) - .5) * vec2(360.,180.);
}
// Return opacity, cloud-top height, storm intensity and regional blend weight.
vec4 bankAt(vec2 uv, out vec2 slope) {
  vec2 ll = weatherDegrees(uv), offset = ll - wxBox.xy;
  vec2 outside = max(vec2(0.), vec2(${BORDER}.0) - min(offset, wxBox.zw - offset));
  float weight = 1. - smoothstep(0., ${BORDER}.0, length(outside));
  slope = vec2(0.);
  if (weight <= 0.) return vec4(0.);
  vec2 samples = texture2D(wxField, offset / wxBox.zw).rg;
  float storm = mix(samples.r, samples.g, wxBlend);
  float cover = smoothstep(.12, .80, storm);

  // Broad banks divide into turrets and fine wind-sheared filaments.
  // The noise drifts, but never moves the underlying weather systems twice.
  vec2 p = ll - wxWind.xy * time + wxWind.w * vec2(11.,17.);
  vec2 spun = p;
  // Carry detail around the moving eye with the field's logarithmic arms.
  // Only the fine structure winds up. The seed still sets the footprint.
  if (wxVortex.z > 0.) {
    vec2 d = ll - wxVortex.xy;
    float r = length(d);
    float turnAngle = (1.16*log((r+.405)/(1.5*wxVortex.z+.405)) - .16*wxVortex.w)
                    * (1.-smoothstep(.52,1.75,r/wxVortex.z));
    float sn = sin(turnAngle), cs = cos(turnAngle);
    spun += mat2(cs, sn, -sn, cs)*d - d;
  }
  mat2 turn = mat2(.8,.6,-.6,.8);
  vec4 bank = texture2D(reliefMap, .32*spun) - .5;
  vec4 cell = texture2D(reliefMap, turn*spun + .13*bank.ba) - .5;
  vec4 crown = texture2D(reliefMap, 4.3*p + .11*cell.ba) - .5;
  vec4 tuft = texture2D(reliefMap, 17.*turn*p + .16*crown.ba) - .5;
  vec4 mist = texture2D(reliefMap, 74.*p + .15*tuft.ba) - .5;
  float billow = .60*bank.b + .55*cell.a + .32*crown.a + .20*tuft.a + .12*mist.a + .055;
  slope = .72*bank.rg + .84*cell.rg*turn + .61*crown.rg + .38*tuft.rg*turn + .20*mist.rg;
  float alpha = smoothstep(.12, .88, cover + 6.4*cover*(1.-cover)*billow);
  float height = clamp(.21*cover + .45*storm + 1.14*billow, 0., 1.);
  // Break up the transition beyond the forecast area along cloud edges.
  weight += weight * (1.-weight) * clamp(4.*billow,-1.,1.);
  return vec4(alpha, height, storm, weight);
}

// Diffuse intracloud light, localized to strong cells. The pulse falls to
// zero before its slot changes, so neither replay nor seeking needs a timer.
float stormLight(vec2 uv, float storm, vec2 slope) {
  if (!wxFlashes || storm <= .72) return 0.;
  vec2 p = weatherDegrees(uv) * 2.3 + wxWind.w;
  vec2 cell = floor(p);
  float seed = fract(dot(cell, vec2(.2317,.7371)) + wxWind.w);
  float phase = fract(seed * (seed + 19.31) + time/(13. + 21.*seed));
  vec2 delta = fract(p) - .5 + .22*slope;
  float pulse = smoothstep(0.,.004,phase) * (1.-smoothstep(.004,.027,phase));
  return pulse * smoothstep(.72,.92,storm) * exp(-23.*dot(delta,delta));
}
#endif
`;
