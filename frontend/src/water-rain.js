// The chart describes shoreline exposure. Spindrift and spray
// follow the changing wind over the same strip of water.
export const showerPars = /* glsl */ `
uniform vec3 wfAir;
uniform vec2 wfImpact;

// In each small patch a falling drop makes a dimple, then two ripples.
// Radius and width are in cell units. The rims vanish before reaching
// the boundary. A second, smaller field crosses the first obliquely.
// The horizontal pair is the slope added to the reflection normal, z
// is the short glint of skylight from the broken crest of the ring.
vec3 wfRainRing(vec2 p, float blur, float clock, float rain) {
  // Neighbours change at different instants. On the next impact
  // a fresh centre and strength replace the fading drop in each cell.
  vec2 id = mod(floor(p),256.);
  vec3 phase = fract(id.xyx*vec3(.1031,.103,.0973));
  phase += dot(phase,phase.yzx+33.33);
  float t = clock+fract((phase.x+phase.y)*phase.z);
  vec4 rnd = textureLod(wfGrainMap,(id+.5+floor(t)*vec2(11.,19.))/256.,0.);
  float age = fract(t);
  vec2 q = fract(p)-(.283+.434*rnd.xy);
  float r = length(q);
  float start = smoothstep(rnd.z-.12,rnd.z+.18,rain);
  float lip = r-(.017+(.211+.073*rnd.w)*age);
  float w = .026+.55*blur;
  float rim = 1.-smoothstep(0.,w,abs(lip));
  float trail = 1.-smoothstep(0.,w,abs(lip+.064));
  float hit = (1.-smoothstep(.017,.073+blur,r))*(1.-smoothstep(.036,.26,age));
  float light = (1.-smoothstep(.32,.91,age))*(1.-smoothstep(.24,.28,r));
  light *= smoothstep(0.,.037,age)*(.69+.4*rnd.w);
  light *= start*(1.-smoothstep(.064,.244,blur));
  vec2 normal = q/max(r,.001);
  return vec3((rim-.78*trail-1.32*hit)*normal,rim+.29*trail+2.13*hit)*light;
}
`;

export const showerFragment = /* glsl */ `
    float downpour = clamp(wet,0.,1.);
    float water = smoothstep(.1,1.4,shore)*smoothstep(.08,.49,depth);
    float direct = water*(1.-min(1.,foam));
    if (wfAir.z>8. && water>.005) {
      // The air runs in longer streaks than the little surface ripples.
      // Light foam rides a steep wave, then is pulled downwind. In a
      // gale, the streaks reach first across the exposed sides of reefs.
      float blow = smoothstep(8.,22.,wfAir.z);
      vec2 alongAir = wfAir.xy, acrossAir = vec2(-wfAir.y,wfAir.x);
      vec2 local = vec2(dot(wp,alongAir),dot(wp,acrossAir));
      vec2 bow = (lump.rg-.5)*vec2(18.,3.7)+(broad.ba-.5)*vec2(31.,9.1);
      vec2 windLines = local + bow;
      vec4 squall = wfGrain(windLines/vec2(94.,6.7)-vec2(wfShoreClock,0.));
      vec4 trail = wfGrain((windLines+2.13*lump.br)/vec2(17.,1.43)
        +.91*squall.gb-vec2(5.*wfShoreClock,0.));
      float strong = smoothstep(.3,.78,.51*squall.r+.24*trail.g+.25*gust);
      float burst = blow*direct*strong;
      float openAir = smoothstep(.17,.86,expWind);
      float windRow = smoothstep(.41,.77,.61*trail.a+.29*squall.g+.1*current.b);
      float scud = smoothstep(.55,.73,crest+.106*(squall.a-.5));
      float torn = smoothstep(.31,.76,.34*bubbly+.33*trail.a+.33*spray);
      float strip = burst*openAir*(.24+.76*torn);
      foam += strip*(.32*scud+.089*windRow+.051*trail.b);
      float wash = smoothstep(.19,.89,seaward)*smoothstep(.12,.62,depth)
        *(1.-smoothstep(.62,2.4,depth))*smoothstep(.5,3.,shore);
      foam += blow*direct*wash*(.28+.71*spray)*(.23+.74*washover);
      foam = clamp(foam,0.,1.);
      column *= 1.-.12*burst+.051*blow*water;
      column += vec3(.009,.021,.024)*burst*(.29+.71*windRow);
      // The moving creases cut across any swell the bank already has.
      float scale = (1.-smoothstep(.18,4.,wfPixel))*burst*(.19+.81*openAir);
      slope += (.15*(trail.rb-.5)+.081*(squall.ba-.5))*scale;
    }
    if (wfWeather.y>.005 && wfPixel<.17) {
      // Wind roughens open water. The individual circles remain much
      // clearer between two quays or on the quiet side of a sand spit.
      float wetClose = direct*(1.-smoothstep(.031,.168,wfPixel));
      const mat2 crosswind = mat2(.6,.8,-.8,.6);
      vec2 linked = wp + (head.zw-.5)*.12 + .014*slope;
      vec3 drops = wfRainRing(linked/.552,wfPixel/.552,wfImpact.x,downpour);
      vec3 spray = wfRainRing(crosswind*linked/.387+7.7,wfPixel/.387,wfImpact.y,downpour);
      drops.xy += spray.xy*crosswind;
      drops.z += .85*spray.z;
      float detail = wetClose*(1.-.48*min(1.,energy));
      slope += drops.xy*(detail*.187);
      float dimples = wfGrain(linked/.147+2.*wfImpact).g;
      float light = .142*drops.z*detail+.091*(dimples-.5)*wetClose*downpour;
      column += vec3(.84,.918,1.)*light;
    }
`;
