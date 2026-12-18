// Surface finish shared by the two coastal bases. Draw on their existing
// ground so both the verge and the cut grass follow exactly the same curve.
import {FIELDS} from './blue-bases.js';

export function turfFrame(id) {
  const angle = FIELDS[id].bearing * Math.PI/180;
  const s = Math.sin(angle).toFixed(8), c = Math.cos(angle).toFixed(8);
  return `mat2(${s},${c},-${c},${s})`;
}

// strip is the local position in runway metres. mown controls the edge,
// salt the amount of dry beach grass.
export const mownTurf = /* glsl */`
    float dry = smoothstep(.39,.79,.46*n4.b + .33*n3.r + .21*n2.g);
    vec3 grass = mix(vec3(.125,.165,.070),vec3(.254,.210,.119),salt);
    grass *= mix(vec3(.65,.83,.79),vec3(1.46,1.01,.96),dry);
    float swath = wfGrain(strip / vec2(96.,3.8)).b;
    grass *= (.83 + .34*n1.g) * (.91 + .18*swath) * (.78 + .38*n3.b);
    col = mix(col,grass,mown);
    radar = mix(radar,wfTone.x * (.85 + .3*n1.r),mown);
    heat = mix(heat,wfTone.y,mown);
    lumpy = mix(lumpy,.2,mown);
    lumpSize = mix(lumpSize,30.,mown);
`;
