// Draw on the existing ground so the verge and cut grass follow the
// same curve. Use field coordinates even after the sensor recentres.
import {FIELDS} from './blue-bases.js';

export function turfFrame(id) {
  const angle = FIELDS[id].bearing * Math.PI/180;
  const s = Math.sin(angle).toFixed(8), c = Math.cos(angle);
  // (the sign is worked out here: a heading past east has a negative cosine, and two minus signs are no GLSL)
  return `mat2(${s},${c.toFixed(8)},${(-c).toFixed(8)},${s})`;
}

// The low camera can resolve tufts and the differences between mower
// passes. Filter each by its own footprint. In particular, at a grazing
// angle a pixel can be narrow across the swath but metres long along it.
// Reuse the field's mipmapped grain tile. No time or camera offset.
export function cutGrass(id) {
  const {runways}=FIELDS[id], half=runways[0].width/2+8;
  const across=runways.length>1 ? 'abs(abs(strip.y)-'+Math.abs(runways[0].v).toFixed(1)+')' : 'abs(strip.y)';
  return /* glsl */`
    if (wfSensor < .5 && mown > .001) {
      float crossing=max(.001,fwidth(strip.y));
      vec2 drift=strip+.68*(n3.rg-.5)+.11*(n2.ba-.5);
      // Patches are as wide as they are long. Stretching them along the strip
      // turns into flat bands when the lens looks across it.
      vec2 cross=mat2(.6,.8,-.8,.6)*drift;
      vec4 worn=wfGrain(cross/vec2(7.1,5.3));
      vec4 soil=wfGrain(cross/vec2(2.3,1.9)+11.);
      // Low over the field the grass hides its own soil: the patches fade
      // towards the colour of the blade tips and the stubble shows its grain.
      vec3 sight=normalize(vViewPosition);
      float low=1.-smoothstep(.02,.22,abs(dot(sight,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
      float thin=smoothstep(.45,.81,.42*soil.r+.31*worn.b+.27*n2.a);
      float verge=${across}-${half.toFixed(1)};
      float shoulder=1.-smoothstep(.04,.62+2.35*soil.g+.46*crossing,abs(verge));
      float headland=1.-smoothstep(2.,10.+6.*worn.g,abs(verge));
      // A broken margin of gravel and drying seed heads follows the
      // hard shoulder. The turf keeps the field's own moisture tint.
      vec3 hay=vec3(.235,.171,.079)*(.76+.39*soil.b);
      float bleached=clamp(.58*thin*(1.-.55*low)+.22*headland+.38*shoulder,0.,.93);
      grass=mix(grass,mix(vec3(dot(grass,vec3(.35,.5,.15))),vec3(.112,.138,.05)*(.82+.36*n3.g),.7),.4*low);
      grass=mix(grass,hay,bleached);
      grass=mix(grass,vec3(.108,.092,.067)*(.45+soil.b),.62*shoulder);
      float swathY=(strip.y+.38*(n4.a-.5)+.13*(worn.g-.5))/4.35;
      float passBand=sin(swathY*3.141593);
      float roll=passBand*inversesqrt(.12+passBand*passBand);
      float track=abs(abs(fract(swathY)-.5)-.22)*4.35;
      float seam=(1.-smoothstep(.047,.175+.61*crossing,track))*min(1.,.21/crossing);
      float comb=(.064*roll-.23*seam)*(.41+.86*worn.r)*(1.-smoothstep(.48,2.9,crossing));
      grass*=.78+.25*soil.a+.156*worn.a+comb;
      // Independent rotations break up repeated grain at wheel height.
      // Raw tile coordinates preserve trilinear filtering in shallow looks.
      if (wfPixel < 3.) {
        vec2 p=mat2(.8,.6,-.6,.8)*strip;
        vec4 clump=texture2D(wfGrainMap,p/82.);
        vec4 tuft=texture2D(wfGrainMap,(p.yx+.13*clump.rg)/vec2(18.,32.));
        vec4 tips=texture2D(wfGrainMap,strip/vec2(4.92,9.78));
        float tufts=.8*(tuft.g-.5)+.65*(clump.a-.5)+.77*(tips.r-.5);
        float straw=smoothstep(.59,.94,.53*tuft.r+.3*tips.b+.17*soil.a);
        float nearCut=1.-smoothstep(.67,3.,wfPixel);
        grass*=max(.24,1.+nearCut*tufts);
        grass+=nearCut*straw*vec3(.129,.105,.041);
      }
    }
  `;
}

// strip is the local position in runway metres. mown controls the edge,
// salt the amount of dry beach grass.
export const mownTurf = id => /* glsl */`
    float dry = smoothstep(.39,.79,.46*n4.b + .33*n3.r + .21*n2.g);
    vec3 grass = mix(vec3(.125,.165,.070),vec3(.254,.210,.119),salt);
    grass *= mix(vec3(.65,.83,.79),vec3(1.46,1.01,.96),dry);
    float swath = wfGrain(strip / vec2(96.,3.8)).b;
    grass *= (.83 + .34*n1.g) * (.91 + .18*swath) * (.78 + .38*n3.b);
    ${cutGrass(id)}
    col = mix(col,grass,mown);
    radar = mix(radar,wfTone.x * (.85 + .3*n1.r),mown);
    heat = mix(heat,wfTone.y,mown);
    lumpy = mix(lumpy,.2,mown);
    lumpSize = mix(lumpSize,30.,mown);
`;
