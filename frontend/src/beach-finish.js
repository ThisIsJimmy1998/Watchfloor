// Run the broken edge of each wave onto the lower part of a sandy shore.
// It follows the height and shore tag of the mesh, so it never puts surf
// on the top of the berm or across a road, even on a very narrow spit.
import {wakeClock, foamPars} from './water-foam.js';

const strand = marked => /* glsl */ `
  if (${marked ? 'wfBand>.5 && ' : ''}wfSensor < .5 && shoreV.y < .5 && shoreV.x > .04) {
    float shoreMask = smoothstep(.04,.39,shoreV.x);
    float closeBeach = 1. - smoothstep(.21,1.3,wfPixel);
    vec4 fleck = texture2D(wfGrainMap,wp/17.6);
    vec4 fineGrain = texture2D(wfGrainMap,wp.yx/6.8);
    vec4 wind = wfGrain(wp/3.5 + .6*n2.rg);
    float layer = .48*wind.b + .27*n2.g + .25*fleck.a;
    vec3 ochre = mix(vec3(.95,.94,.92),vec3(.85,.76,.59),smoothstep(.52,.77,layer));
    float quartz = .69 + .31*fleck.r + .16*fleck.b + .18*fineGrain.a;
    col *= mix(vec3(1.),ochre*mix(.99,quartz,closeBeach),shoreMask);
    // Very thin broken lines of collected leaves and shells, strongest
    // under the back of the beach where the last high water reached.
    float wetLine = height + .42*(n2.a-.5) + .13*(wind.a-.5) + .097*(fleck.b-.5);
    float bits = (.47*wind.g + .23*fleck.a + .30*fineGrain.b);
    float leaves = smoothstep(.48,.74,bits) * (1.-smoothstep(.02,.14+wfPixel*.3,abs(wetLine-1.14)));
    float strand = smoothstep(.68,.88,bits) * smoothstep(.64,1.43,height);
    float debris = min(.82,.8*leaves+.5*strand) * closeBeach*shoreMask;
    col = mix(col,vec3(.093,.071,.041),debris);
    lumpy = mix(lumpy,.05+.09*closeBeach+.34*debris,shoreMask);
    lumpSize = mix(lumpSize,11.,shoreMask);

    if (height < 1.5) {
      // An overlapping run-up and backwash. The fronts advance and
      // retreat at slightly different rates, leaving scalloped patches
      // of wet sand behind as the foam breaks into small islands.
      float phase = wfShoreClock*6.2831853;
      float wave = .5+.5*sin(phase*.5 + 6.4*n2.b + 2.3*wind.r + 1.4*n3.g);
      float ebb = .5+.5*sin(phase*.625 + 7.3*n2.a - 2.7*n3.g - 1.3*wind.b);
      vec2 slip = vec2(wave,ebb)*.37 + .29*(wind.ba-.5);
      vec4 comb = wfGrain(wp/.56 + slip);
      vec4 mist = texture2D(wfGrainMap,wp/21. + .004*slip);
      float scallop = .14*(n1.a-.5) + .124*(comb.g-.5) + .076*(mist.b-.5);
      float line = .19 + .27*wave + .114*ebb + .08*(layer-.5) + scallop;
      float d = height-line;
      float dampness = 1. - smoothstep(.58,1.01,wetLine-.18*ebb);
      float fringe = 1. - smoothstep(.0,.086+.15*wfPixel,abs(d));
      float sheet = 1. - smoothstep(-.037,.024+.13*wfPixel,d);
      vec2 holes = wfLace(wfGrainMap,wp);
      float lace = .56*holes.r+.17*holes.g+.13*comb.b+.09*mist.r+.05*mist.b;
      float edge = clamp(.60+.42*holes.r+.20*holes.g,0.,1.);
      vec3 damp = mix(vec3(.26,.211,.137),vec3(.41,.342,.238),wind.r) * mix(1.,quartz,closeBeach);
      vec3 wash = mix(vec3(.24,.276,.243),vec3(.82,.84,.84),
        mix(edge,clamp(.14+.94*lace+.49*fringe,0.,1.),smoothstep(.0,.18,height)));
      col = mix(col,damp,.81*shoreMask*dampness);
      col = mix(col,wash,shoreMask*sheet);
      lumpy = mix(lumpy,.053+.127*lace,shoreMask*sheet);
    }
  }
`;

// A coast that also carries inland waterways supplies a marker at
// the actual beach vertices. The ordinary island path stays unchanged.
const markedSand = /* glsl */ `
  if (wfBand>.001 && shoreV.x>.001 && shoreV.y<.5) {
    float lip=1.-smoothstep(.11,.46,shoreV.x);
    vec3 sand=mix(vec3(.52,.45,.33),vec3(.74,.67,.54),n3.a);
    col=mix(col,sand*(.92+.14*n2.r),lip*wfBand);
    lumpy=mix(lumpy,.16,lip*wfBand);
  }
`;

export function beachFinish(material, marked=false) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    before(shader);
    shader.uniforms.wfShoreClock = wakeClock;
    if (marked) {
      shader.vertexShader='attribute float wfBeach; varying float wfBand;\n'+
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfBand=wfBeach;');
      shader.fragmentShader='varying float wfBand;\n'+shader.fragmentShader;
    }
    const sand=marked ? markedSand : '';
    shader.fragmentShader = foamPars +
      shader.fragmentShader.replace('/*wf-site-finish*/',sand+strand(marked));
  };
  material.customProgramCacheKey = () => key+(marked ? '-marked-strand' : '-strand');
}
