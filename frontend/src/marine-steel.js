// Flat faces in buildHull share a single finish. Project in the ship's frame
// so the grain follows the deck, topsides and transom as the ship rolls.
const varyings = `
  varying vec3 steelPos;
  varying vec3 steelUV;
`;

const helpers = `
  uniform float mainDeck;
  uniform float steelFinish;
  uniform vec3 wheelhouseTint;
  uniform vec3 bridgeBand;
  uniform float night;
  uniform vec4 deckPools[2];

  float steelHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z);
  }

  float steelNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(steelHash(i), steelHash(i + vec2(1,0)), f.x),
               mix(steelHash(i + vec2(0,1)), steelHash(i + 1.0), f.x), f.y) - .5;
  }
`;

const paint = `
  vec3 p = steelPos;
  vec2 uv = steelUV.xy;
  float deck = steelUV.z;
  float height = p.y / (mainDeck + .335 * smoothstep(1.75, 4.65, p.x));
  float hull = (1.0 - deck) * (1.0 - smoothstep(.88, .98, height));
  float wet = 1.0 - smoothstep(.045, .38, height);
  vec2 pixel = max(fwidth(uv), vec2(.0001));
  float detail = 1.0 - smoothstep(.005, .036, max(pixel.x, pixel.y));
  vec2 samplePos = uv + vec2(7.0 * sign(p.z) * (1.0-deck), mainDeck);
  float cloud = steelNoise(samplePos * vec2(4.2, 6.5));
  float runs = steelNoise(samplePos * vec2(49.0, 5.0));
  float grit = steelNoise(samplePos * 166.0) * detail;

  // Stagger the butt joints. Fade the narrow weld and its raised lip
  // together as the projected size drops below a pixel.
  vec2 deckPitch = steelFinish == 0. ? vec2(.68,.354) : vec2(.42,.083);
  vec2 pitch = mix(vec2(.48, .48 * mainDeck), deckPitch, deck);
  vec2 tile = uv / pitch + mix(vec2(-.125, -.5625), vec2(.21, .41), deck);
  tile.x += .5 * mod(floor(tile.y), 2.0);
  vec2 joint = (fract(tile + .5) - .5) * pitch;
  vec2 aa = pixel * .55;
  vec2 groove = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint));
  vec2 lip = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint - .005));
  float plates = (.18 + .82 * max(hull, deck)) * detail;
  float weld = max(groove.x, groove.y) * plates;
  float edge = max(lip.x, lip.y) * plates;
  float panel = (steelHash(floor(tile)) - .5) * plates;

  // Recess shadows and occasional iron stains below the two groups of scuttles.
  float firstPort = p.x < 0.0 ? -2.12 : .92;
  float port = firstPort + .14 * clamp(floor((p.x - firstPort) / .14 + .5),
                                        0.0, p.x < 0.0 ? 2.0 : 1.0);
  vec2 delta = vec2(p.x - port, p.y - mainDeck * .69);
  float shade = 1.0 - smoothstep(.026, .052, length(delta + vec2(0,.006)));
  float stain = 1.0 - smoothstep(.002, .026, abs(delta.x + .01 + .014 * runs));
  stain *= smoothstep(.022, .036, -delta.y) * (1.0 - smoothstep(.05, .21, -delta.y));
  stain *= (.3 + .7 * steelHash(vec2(port, sign(p.z)))) * hull;
  float rust = stain * (.44 + .36 * grit) + weld * smoothstep(.14, .48, runs) * .25;

  // Darker wet enamel, chalky exposed paint and a shadow under the rail.
  vec3 enamel = diffuseColor.rgb;
  float luma = dot(enamel, vec3(.2126,.7152,.0722));
  float pane = 1.-step(.0002, distance(enamel,wheelhouseTint));
  float eave = 0.;
  float fade = smoothstep(.23, .86, height) * (.085 + .075 * cloud);
  enamel = mix(enamel, vec3(luma), fade - .28 * wet);
  enamel *= 1.0 + fade - .22 * wet + .19 * cloud + .13 * runs + .24 * grit;
  enamel *= 1.0 + .14 * panel - .36 * weld + .19 * edge;
  enamel *= 1.0 - hull * (.45 * shade + .25 * smoothstep(.76, .87, height));
  diffuseColor.rgb = mix(max(enamel, vec3(0.0)), vec3(.179,.05,.016), rust);
  roughnessFactor = clamp(roughnessFactor + .15 * panel + .19 * cloud + .22 * grit
      + .12 * weld + .2 * rust - .26 * wet - .12 * edge, .24, .93);
`;

// Keep the rust, paint and waterline fixed in the model frame. Only the
// reflection in the bridge glass follows the viewer as the picture turns.
const finishes = `
  if (steelFinish != 0.) {
    float pale = step(0.,steelFinish);
    float steel = smoothstep(.04,.2,luma);
    vec3 pigment = mix(vec3(.84,.94,.94),vec3(.97,1.,1.045),pale);
    float wash = steelNoise(samplePos * vec2(16.,1.8));
    float mottling = .12*panel + .085*wash - .05*deck;
    diffuseColor.rgb *= mix(vec3(1.),pigment*(1.+mottling),steel);

    // A thin tide mark over darker wet paint. Break the upper edge into
    // soft patches of salt rather than a continuous stripe.
    float tide = height - .23 - .11*cloud - .035*runs;
    float damp = hull*(1.-smoothstep(-.085,.12,tide));
    float salt = hull*(1.-smoothstep(.0,.092,abs(tide)))
               * smoothstep(-.21,.32,wash+.47*runs+.26*grit);
    diffuseColor.rgb *= 1.-.16*damp;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.6,.66,.65),.14*salt*steel);
    roughnessFactor = clamp(roughnessFactor-.105*damp+.17*salt,.18,.94);

    // Low contact shade below each overhang and inside the glazing band.
    // Each fit reports where its glazing band sits and the deck below it.
    float bridgeBase = bridgeBand.z;
    float sill = bridgeBand.y;
    float across = abs(p.x-bridgeBand.x);
    float bridge = 1.-smoothstep(.54,.73,across);
    float wall = (1.-deck)*smoothstep(mainDeck,mainDeck+.026,p.y);
    float fascia = 1.-smoothstep(.0,.09,abs(bridgeBase-p.y-.016));
    eave = 1.-smoothstep(.0,.115,abs(sill+.077-p.y));
    diffuseColor.rgb *= 1.-wall*(.17*fascia+.34*bridge*eave);

    // The original panes have blue-grey vertex colours, separated by
    // brighter steel posts. Leave the independent cabin lights untouched.
    pane = wall*bridge*step(sill,p.y)*step(p.y,sill+.094)
               * smoothstep(.019,.031,luma)*(1.-smoothstep(.062,.072,luma));
  } else {
    // The workboat's cabin has recessed panes on both levels. Use the
    // original glass tint so even small rubber seals stay matte.
    eave = 1.-smoothstep(.004,.156,min(abs(p.y-1.032),abs(p.y-1.564)));
    float cabin = (1.-deck)*smoothstep(.64,.75,p.y)
                * (1.-smoothstep(1.19,1.33,abs(p.x-.77)));
    diffuseColor.rgb *= 1.-.33*cabin*eave;

    // A thin, broken salt edge along dark enamel and a dull strip of
    // nonslip paint catch the light under the side handrails.
    float tide = p.y-.124-.047*cloud-.016*runs;
    float salt = hull*(1.-smoothstep(.002,.077,abs(tide)))
               * smoothstep(-.16,.36,cloud+.55*runs+.3*grit);
    float tread = deck*(1.-smoothstep(.012,.033,abs(p.y-mainDeck)))
                * smoothstep(.48,.7,abs(p.z));
    diffuseColor.rgb += vec3(.026,.034,.037)*salt;
    diffuseColor.rgb *= 1.+tread*(.16+.24*grit);
    roughnessFactor = clamp(roughnessFactor+.16*salt+.17*tread,.22,.95);
  }

  vec3 reflection = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float skyBand = smoothstep(-.32,.34,reflection.y);
  float gleam = 1.-smoothstep(.0,.14,abs(reflection.y-.055));
  vec3 glass = mix(vec3(.009,.024,.039),vec3(.036,.092,.139),skyBand);
  diffuseColor.rgb = mix(diffuseColor.rgb,glass*(1.-.42*eave),pane);
  roughnessFactor = mix(roughnessFactor,.19,pane);
  // Both the gallery and studio dim the sky fill after sunset. The
  // gallery's night key is a separate light, not a bright horizon.
  vec3 skyFill = ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
    skyFill += hemisphereLights[0].skyColor;
  #endif
  float skyStrength = smoothstep(.1,1.1,dot(skyFill,vec3(.2126,.7152,.0722)));
  totalEmissiveRadiance += pane*skyStrength*vec3(.5,.78,1.)*(.015*skyBand+.067*gleam);
  // After dark the deck floodlights pool on the plating and on whatever
  // stands under them. Each pool is a centre, a radius and a strength.
  for (int i=0; i<2; i++) {
    vec2 reach = (p.xz-deckPools[i].xy)/deckPools[i].z;
    totalEmissiveRadiance += night*deckPools[i].w*exp(-dot(reach,reach))
                           * diffuseColor.rgb*vec3(1.5,1.02,.58);
  }
`;

export function weatherHull(group, wheelhouseTint = {x:0,y:0,z:0}) {
  const deckHeight = group.userData.deckHeight;
  const finish = group.name === 'Onyx' ? -1 : group.name === 'Ember' ? 1 : 0;
  const {x=0,sill=0,base=0} = group.userData.bridge ?? {};
  // The camera raises this after sunset. It is shared with the lamp glows.
  const night = group.userData.night = {value:0};
  const pools = [0,1].flatMap(i=>group.userData.pools?.[i] ?? [0,0,1,0]);
  group.traverse(({material}) => {
    if (!material?.isMeshStandardMaterial) return;
    material.onBeforeCompile = shader => {
      shader.uniforms.mainDeck = {value: deckHeight};
      shader.uniforms.steelFinish = {value: finish};
      shader.uniforms.wheelhouseTint = {value: wheelhouseTint};
      shader.uniforms.bridgeBand = {value: {x,y:sill,z:base}};
      shader.uniforms.night = night;
      shader.uniforms.deckPools = {value: pools};
      shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        steelPos = position;
        float topFace = step(.8, abs(normal.y));
        steelUV = vec3(abs(normal.x) > .93 ? position.z : position.x,
                       mix(position.y, position.z, topFace), topFace);
      `);
      shader.fragmentShader = varyings + helpers + shader.fragmentShader.replace(
        '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{\n' + paint + finishes + '\n}');
    };
    material.needsUpdate = true;
  });
  return group;
}
