// Common lighting for materials shared between unrelated scenes. As for
// the sensor mode and earth curve uniforms, set these on every render.
// Only visible light is emitted. Night lights are not thermal signatures.
export const nightLight={value:0};
export const lightTime={value:0};
// Reduced visibility, water remaining on the paint, and rain in the
// air have different lifetimes. Overcast alone must never wet a roof.
export const rainLight={value:0};
export const surfaceWet={value:0};
export const rainNow={value:0};
// The same diffuse twilight on the ground in the map, chart and cameras.
// Inputs are the sine of local solar elevation. Lamps have their own fade.
const twilightStart = -.105, twilightEnd = .24;
export function daylightAt(sunY) {
  const a = Math.min(1, Math.max(0, (sunY - twilightStart) / (twilightEnd - twilightStart)));
  return a * a * (3 - 2 * a);
}
export const daylightGLSL = y => `smoothstep(${twilightStart}, ${twilightEnd}, ${y})`;

const lampsOff = .05234, lampRange = .15687;
export const duskGLSL = y => `smoothstep(0., ${lampRange}, ${lampsOff} - ${y})`;
export function dusk(sunY) {
  const a=Math.min(1,Math.max(0,(lampsOff-sunY)/lampRange));
  return a*a*(3-2*a);
}
export function setNightLight(mode,sunY,t,weather=null) {
  const optical=mode==='EO';
  rainNow.value=optical ? weather?.rain ?? 0 : 0;
  surfaceWet.value=optical ? weather?.wetness ?? rainNow.value : 0;
  const grey=Math.max(0,Math.min(1,((weather?.cover ?? 0)-.63)/.35));
  rainLight.value=optical ? Math.max(rainNow.value,.83*grey*grey*(3-2*grey)) : 0;
  nightLight.value=mode==='EO' ? dusk(sunY) : 0;
  lightTime.value=((t%3600)+3600)%3600;
}
