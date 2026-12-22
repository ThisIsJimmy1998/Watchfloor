import {surfaceWet, rainNow, lightTime} from './night-light.js';
import {surfaceUniforms, environment} from './surface-material.js';

export const COAT = Object.freeze({
  paint:0, glass:1, alloy:2, rubber:3, fabric:4, skin:5, enamel:6, trim:7, equipment:8,
  headlamp:9, marker:10, cabin:11, beacon:12,
});

// Dry optical properties are shared with the WFR1 encoder. Keep the
// weather film out of the cached mesh: both renderers apply it per view.
const glass = {roughness:.155, metalness:.066};
export const dryFinish = {
  [COAT.glass]: glass, [COAT.cabin]: glass,
  [COAT.alloy]: {roughness:.284, metalness:.478},
  [COAT.rubber]: {roughness:.864, metalness:0},
  [COAT.fabric]: {roughness:.924, metalness:0},
  [COAT.skin]: {roughness:.653, metalness:0},
  [COAT.enamel]: {roughness:.404, metalness:.054},
  [COAT.trim]: {roughness:.461}, [COAT.equipment]: {roughness:.521},
};

// Keep the finish in model space so it follows the prop without a UV atlas.
const varying = 'varying vec3 lacquerPosition;\nvarying float vCoat;\n';

const helpers = /* glsl */ `
  float lacquerHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z) - .5;
  }

  float lacquerNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 t = smoothstep(vec2(0.), vec2(1.), fract(p));
    return mix(mix(lacquerHash(cell), lacquerHash(cell + vec2(1,0)), t.x),
               mix(lacquerHash(cell + vec2(0,1)), lacquerHash(cell + 1.), t.x), t.y);
  }

  // Soft spray and fine grain have different footprints. A hard hash
  // cell at this scale would be a visible square on a close wing.
  float lacquerGrain(vec2 p, float pixel) {
    if (pixel >= .0022) return 0.;
    float grain = .688 * lacquerNoise(p * 531.)
                  * (1. - smoothstep(.00062, .0022, pixel));
    if (pixel < .00071) {
      grain += .837 * lacquerNoise(p * 1789.)
               * (1. - smoothstep(.00015, .00071, pixel));
    }
    return grain;
  }
`;

// Flight-line wear in the world's cameras: paint touched up panel by panel, hydraulic fluid and soot settling on the
// underside, dust on the top. Metres on the airframe; far too faint to alter a marking or an outline.
const service = scale => /* glsl */ `
      {
        vec3 m = lacquerPosition * ${scale}, face = abs(cross(dFdx(m), dFdy(m)));
        vec2 at = face.y > max(face.x, face.z) ? m.xz : face.x > face.z ? m.zy : m.xy;
        vec4 worn = texture2D(wfkTile, at / 5.3), broad = texture2D(wfkTile, at.yx / 23. + .4);
        float under = smoothstep(.1, -.75, inverseTransformDirection(normalize(vNormal), viewMatrix).y);
        diffuseColor.rgb *= 1. + .2 * (worn.r - .5) + .17 * (broad.r - .5) - .2 * under * smoothstep(.4, .75, .6 * worn.r + .4 * broad.a);
        roughnessFactor = clamp(roughnessFactor + .16 * (worn.r - .5) + .07, .05, 1.);
      }
`;
const finish = (joints,scale) => /* glsl */ `
  {
    vec3 p = lacquerPosition;
    vec3 dx = dFdx(p), dy = dFdy(p);
    vec3 footprint = max(abs(dx) + abs(dy), vec3(.00001));
    float pixel = max(footprint.x, max(footprint.y, footprint.z));

    // Two oblique projections keep the spray pattern continuous over curves.
    float mist = lacquerNoise((p.xz + p.y * vec2(.83, -.54)) * vec2(4.8, 7.));
    float fleck = lacquerNoise((p.xy + p.z * vec2(.46, .91)) * 53.)
                  * (1. - smoothstep(.006, .026, pixel));
    float grain = lacquerGrain(p.xz + p.y * vec2(-.7, .6), pixel);

    // Project each face on its broadest plane. Take derivatives before
    // choosing axes so a change of plane never inflates the filter width.
    vec3 n = abs(cross(dx, dy));
    bool side = n.x > max(n.y, n.z);
    vec2 uv = side ? p.yz : (n.y > n.z ? p.xz : p.xy);
    vec2 width = side ? footprint.yz : (n.y > n.z ? footprint.xz : footprint.xy);
    vec2 pitch = side ? vec2(.153, .29) : vec2(.32, .19);
    vec2 tile = uv / pitch + vec2(.5, .37);
    vec2 dist = (fract(tile + .5) - .5) * pitch;
    float panel = lacquerHash(floor(tile)) * (1. - smoothstep(.02, .075, pixel));

    vec2 aa = .5 * width;
    vec2 fade = 1. - smoothstep(vec2(.002), vec2(.016), width);
    vec2 cut = fade * (1. - smoothstep(.001 - aa, .002 + aa, abs(dist)));
    vec2 lip = fade * (1. - smoothstep(.0006 - aa, .0016 + aa, abs(dist - .0034)));
    float seam = ${joints} * max(cut.x, cut.y);
    float rim = ${joints} * max(lip.x, lip.y);

    // Rows of pinpoints with a worn crescent on the edge of each impression.
    float along = (fract(tile.y * 8.) - .5) * pitch.y * .125;
    vec2 offset = vec2(dist.x - .009, along);
    float resolve = ${joints} * (1. - smoothstep(.0018, .008, pixel));
    float core = resolve * (1. - smoothstep(.0014 - .5 * pixel, .0025 + .5 * pixel, length(offset)));
    float crescent = resolve * (1. - smoothstep(.002 - .5 * pixel, .003 + .5 * pixel,
                                                length(offset - vec2(.001,.0012)))) * (1. - core);

    float chalk = smoothstep(.04, .46, mist + .46 * fleck) * (.064 + .12 * rim);
    vec3 paint = diffuseColor.rgb;
    float luma = dot(paint, vec3(.2126, .7152, .0722));
    paint = mix(paint, vec3(luma + .085), chalk);
    paint *= 1. + .105 * mist + .082 * fleck + .16 * grain + .075 * panel;
    diffuseColor.rgb = paint * (1. - .26 * seam + .13 * rim - .36 * core + .19 * crescent);
    // Shallow embossed seams, rolled lips and the small dents at rivets.
    // The surface gradient below uses view-space metres in the world and
    // the Hangar's shorter units in the studio. The feature vanishes with
    // its screen footprint, before it can turn into a travelling highlight.
    vec2 slope = ${joints} * 6. * (.00022 * cut * (1. - cut) * sign(dist)
                            - .00016 * lip * (1. - lip) * sign(dist - .0034)) / (.001 + width);
    slope += .00114 * core * (1. - core) * offset / (max(.0001,length(offset)) * (.0011 + pixel));
    vec2 axisX = side ? dx.yz : (n.y > n.z ? dx.xz : dx.xy);
    vec2 axisY = side ? dy.yz : (n.y > n.z ? dy.xz : dy.xy);
    lacquerSlope = ${scale} * vec2(dot(axisX,slope),dot(axisY,slope));
    roughnessFactor = clamp(roughnessFactor + .095 * mist + .09 * fleck + .11 * grain
                            + .075 * panel + chalk + .1 * (seam + core) - .06 * rim, .04, 1.);
  }
`;

// Small parts use a finer finish than an airframe panel. A cloth sleeve
// and a tyre keep a matte surface even beside a bright metal strut.
const smallParts=/* glsl */ `
  {
    vec3 p=lacquerPosition;
    vec3 span=fwidth(p);
    float px=max(span.x,max(span.y,span.z));
    vec2 point=p.xy+p.z*vec2(.57,.81);
    float fleck=lacquerNoise(point*113.)*(1.-smoothstep(.002,.009,px));
    float grain=lacquerGrain(point,px);
    if (lacquerCoat==${COAT.glass}.) {
      roughnessFactor=${glass.roughness};
    } else if (lacquerCoat==${COAT.alloy}.) {
      float grainLine=lacquerNoise(point*vec2(24.,177.))*(1.-smoothstep(.001,.008,px));
      roughnessFactor=${dryFinish[COAT.alloy].roughness} + .097*grainLine + .065*fleck;
      diffuseColor.rgb*=1.+.056*grainLine;
    } else if (lacquerCoat==${COAT.rubber}.) {
      roughnessFactor=${dryFinish[COAT.rubber].roughness} + .092*fleck;
      diffuseColor.rgb*=1.+.16*fleck+.18*grain;
    } else if (lacquerCoat==${COAT.fabric}.) {
      roughnessFactor=${dryFinish[COAT.fabric].roughness};
      diffuseColor.rgb*=1.+.093*fleck+.215*grain;
    } else if (lacquerCoat==${COAT.skin}.) {
      roughnessFactor=${dryFinish[COAT.skin].roughness}+.086*fleck;
      diffuseColor.rgb*=1.+.059*fleck+.081*grain;
    } else {
      roughnessFactor=(lacquerCoat==${COAT.equipment}. ? ${dryFinish[COAT.equipment].roughness} : ${dryFinish[COAT.trim].roughness}) + .093*fleck;
      diffuseColor.rgb*=1.+.064*fleck+.12*grain;
    }
  }
`;

const alloys=/* glsl */ `
  {
    if (lacquerCoat==${COAT.alloy}.) metalnessFactor=${dryFinish[COAT.alloy].metalness};
    if (lacquerCoat==${COAT.glass}.) metalnessFactor=${glass.metalness};
    if (lacquerCoat==${COAT.enamel}.) metalnessFactor=${dryFinish[COAT.enamel].metalness};
    if (lacquerCoat>=${COAT.rubber}. && lacquerCoat<=${COAT.skin}.) metalnessFactor=.0;
  }
`;

const relief = /* glsl */ `
  {
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
    float det = dot(dx, r1);
    vec3 grad = (lacquerSlope.x * r1 + lacquerSlope.y * r2)
                * sign(det) / max(abs(det), 1.e-12);
    normal = normalize(normal - clamp(grad, vec3(-.116), vec3(.116)));
  }
`;

// Keep the film separate from falling rain. Water remains after a
// shower and drains off lower faces. The Hangar is always under cover.
const water = scale => /* glsl */ `
  float film=0., glint=0.;
  if (wfSensor<.5 && wfSurfaceWet>.001) {
    vec3 p=lacquerPosition*${scale};
    vec3 dx=dFdx(p),dy=dFdy(p),span=abs(dx)+abs(dy);
    float up=inverseTransformDirection(normal,viewMatrix).y;
    float wet=wfSurfaceWet*smoothstep(-.51,.33,up);
    #ifdef WF_WIPERS
      wet*=1.-wfCleared(wfRainNow);
    #endif
    if (lacquerCoat==${COAT.fabric}.) {
      diffuseColor.rgb*=1.-.242*wet;
    } else if (wet>.001 && lacquerCoat!=${COAT.skin}. && lacquerCoat<${COAT.headlamp}.) {
      float px=max(span.x,max(span.y,span.z));
      vec2 runoff=vec2(15.61*p.x+11.77*p.z,4.27*p.y+8.11*p.z-6.25*p.x);
      float wash=lacquerNoise(runoff)*(1.-smoothstep(.014,.092,px));
      film=wet*(.812+.376*wash);
      bool windowPane=lacquerCoat==${COAT.glass}.;
      if (!windowPane) {
        roughnessFactor*=1.-.537*film;
        diffuseColor.rgb*=1.-.176*film;
      }
      // The smallest drops are a polished film at normal distances.
      // On close panes resolve the rounded bead and a narrow edge of sky.
      if (px<.011) {
        vec3 n=abs(cross(dx,dy));
        bool front=n.x>max(n.y,n.z), top=n.y>max(n.x,n.z);
        vec2 uv=front ? p.zy : (top ? p.xz : p.xy);
        vec2 u=front ? dx.zy : (top ? dx.xz : dx.xy);
        vec2 v=front ? dy.zy : (top ? dy.xz : dy.xy);
        vec2 grid=uv*vec2(38.67,33.21);
        // A few beads on upright surfaces run down in narrow channels.
        float slip=top ? 0. : smoothstep(.276,.419,lacquerHash(vec2(floor(grid.x),7.)));
        // Integer rates and a repeating hash make the clock wrap seamless.
        grid.y+=floor(1.+3.*slip)*wfWaterTime*step(.01,slip);
        vec2 cell=floor(grid);
        cell.y=mod(cell.y,360.);
        float size=lacquerHash(cell)+.5;
        vec2 delta=fract(grid)-.5-.626*vec2(lacquerHash(cell+9.8),lacquerHash(cell-37.2));
        delta.y*=1.-.38*slip;
        float radius=.047+.117*size*size;
        float width=.45*px*36.;
        float bead=(1.-smoothstep(max(.0,radius-width),radius+width,length(delta)))*
                   (1.-smoothstep(.0021,.011,px))*wet;
        bead*=mix(1.,wfRainNow,step(.01,slip));
        vec2 slope=-delta*(.48*bead/radius);
        lacquerSlope+=vec2(dot(u,slope),dot(v,slope));
        glint=bead*(windowPane ? 1. : .471)*clamp(delta.y/radius+.111,-.495,1.);
      }
    }
  }
`;

const sheen = /* glsl */ `
  if (film>.001) {
    float waterGloss=lacquerCoat==${COAT.glass}. ? .327 :
                     lacquerCoat==${COAT.alloy}. ? .46 : 1.;
    outgoingLight+=waterGloss*film*(clear*environment*(.069+.315*rim)+.031*bright);
    outgoingLight*=1.-.68*max(-glint,0.);
    outgoingLight+=max(glint,0.)*(clear*vec3(.133,.159,.182)+.165*bright);
  }
`;

// The world and Hangar have no reflection probe. Reflect a soft sky over
// the darker apron in world space. A highlight follows the actual key light
// and weakens with the irradiance on the object, including after dusk.
const reflection = (transparent, outside) => /* glsl */ `
  {
    vec3 eye=normalize(vViewPosition);
    vec3 reflected=reflect(-eye,normal);
    vec3 direction=inverseTransformDirection(reflected,viewMatrix);
    float rim=pow(1.-clamp(dot(eye,normal),0.,1.),4.);
    float level=length(reflectedLight.indirectDiffuse) /
      max(.016,length(diffuseColor.rgb)*(1.-metalnessFactor));
    float bright=0.;
    #if NUM_DIR_LIGHTS > 0
      vec3 key=directionalLights[0].direction;
      float keyPower=dot(directionalLights[0].color,vec3(.09,.17,.04));
      bright=keyPower*smoothstep(.66,.999,dot(reflected,key));
    #endif
    float clear=clamp(level*1.47,0.,1.1);
    float up=max(direction.y,0.);
    float softness=roughnessFactor*roughnessFactor;
    float horizon=smoothstep(-.045-softness,.058+softness,direction.y);
    vec3 sky=mix(vec3(.87,.922,.953),vec3(.084,.214,.411),sqrt(up));
    vec3 earth=vec3(.142,.144,.119)*(.74-.26*direction.y);
    vec3 environment=mix(earth,sky,horizon);
    ${outside ? `environment=mix(environment,vec3(.526,.607,.662),.487*wfRainNow*horizon);
    // The world's own sky, where one is drawn: matt paint gathers a wide patch of it, a canopy a narrow one.
    bool drawn=wfSkyDrawn();
    if (drawn) { environment=wfkSky(direction,clamp(roughnessFactor,.04,1.)); clear=1.; }` : ''}
    if (lacquerCoat==${COAT.glass}.) {
      // Broad cloud banks move across a curved transparency with the
      // view. The windshield picks up a thin bright strip at the horizon.
      ${outside ? 'if (!drawn) {' : ''}
      vec2 cloud=direction.xz/(up+.275);
      float vapour=lacquerNoise(cloud*2.)+.34*lacquerNoise(cloud*5.6);
      environment=mix(environment,vec3(.78,.836,.89),
        .56*horizon*smoothstep(-.045,.27,vapour));
      environment+=.141*(1.-smoothstep(.0,.068,abs(direction.y)));
      ${outside ? '}' : ''}
      vec3 tint=diffuseColor.r>diffuseColor.b ? vec3(1.,.79,.51) : vec3(.81,.93,1.);
      outgoingLight+=tint*(environment*clear*(.282+.62*rim)+(.105+.214*rim)*bright);
      ${transparent ? 'diffuseColor.a=.552+.438*sqrt(rim);' : ''}
    } else if (lacquerCoat==${COAT.alloy}.) {
      vec3 reflection=mix(vec3(.82,.891,.953),diffuseColor.rgb,.36);
      outgoingLight+=reflection*(clear*environment*(.334+.319*rim)+.059*bright);
    } else if (lacquerCoat==${COAT.fabric}.) {
      outgoingLight+=diffuseColor.rgb*min(clear,level)*.138*rim;
    } else {
      float sheen=(lacquerCoat==${COAT.enamel}. ? 1.6 : lacquerCoat==${COAT.rubber}. ? .35 : 1.)*(1.-.72*softness);
      outgoingLight+=sheen*(clear*environment*(.015+.104*rim)+.014*bright);
    }
    ${outside ? sheen : ''}
  }
`;

// `joints` scales the tiled seams and fastener rows. An airframe that draws
// its own panel lines passes 0 and keeps only the sprayed finish.
export function applyLacquer(material, {joints = 1, metres = 0, transparent = false} = {}) {
  const strength = Number(joints).toFixed(3);
  const coords = metres ? 'position / ' + metres.toFixed(3) : 'position';
  const guarded = metres ? 'if (wfSensor < .5)' : '';
  const tag = metres
    ? 'coat < -.5 && tone.y < .43 ? 1. : max(0.,coat)'
    : 'coat';
  const coat = transparent ? 'float lacquerCoat=1.;' : /* glsl */ `
    float lacquerCoat=floor(vCoat+.5);
    if (lacquerCoat==${COAT.cabin}.) lacquerCoat=${COAT.glass}.;
    ${guarded} {
      if (lacquerCoat==${COAT.paint}. || lacquerCoat==${COAT.enamel}.) {
        if (lacquerCoat==${COAT.enamel}.) roughnessFactor=${dryFinish[COAT.enamel].roughness};
        ${finish(strength,(metres || 1).toFixed(3))}
        ${metres ? service(metres.toFixed(3)) : ''}
      } else ${smallParts}
    }
  `;
  const wet = metres ? water(metres.toFixed(3)) : '';
  const bump = transparent && !metres ? '' : relief;
  // Older painted scenery has separate cockpit colours and no tag.
  material.defaultAttributeValues={...material.defaultAttributeValues,coat:[-1]};
  material.onBeforeCompile = shader => {
    if (metres) {
      shader.uniforms.wfSurfaceWet=surfaceWet;
      shader.uniforms.wfRainNow=rainNow;
      shader.uniforms.wfWaterTime=lightTime;
      const {uniforms, glsl} = environment();
      Object.assign(shader.uniforms, surfaceUniforms, uniforms);
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+glsl);
      shader.fragmentShader='uniform sampler2D wfkTile; uniform float wfSurfaceWet, wfRainNow, wfWaterTime;\n'+shader.fragmentShader;
    }
    shader.vertexShader = 'attribute float coat;\n' + varying + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n  lacquerPosition = ' + coords + ';\n  vCoat = ' + tag + ';');
    shader.fragmentShader = varying + helpers + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nvec2 lacquerSlope=vec2(0.);\n' + coat)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + guarded + alloys)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + wet + bump)
      .replace('#include <opaque_fragment>',guarded + reflection(transparent,metres) + '\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'lacquer-v5-' + strength + '-' + metres + '-' + transparent;
  material.needsUpdate = true;
  return material;
}
