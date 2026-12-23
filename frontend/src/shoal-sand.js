// Fresh, pale reef sand. The top is flat. At its edge the same shelf
// carries the pipe, the wet ground beneath it and the original land.
import * as THREE from 'three';
import {M} from './target-core.js';
import {seaTiles} from './target-water.js';
import {wakeClock} from './water-foam.js';
import {beachFinish} from './beach-finish.js';
import {inside, beachDistance} from './land-outlines.js';

function surfaceOf(points) {
  const distance = beachDistance(points,12);
  return (x,z) => {
    const d = distance(x,z);
    // Two metres of rise over the ten metre bank in target-ground.
    if (inside(points,x,z)) return 2 * (1 - Math.max(0,1-d/10)**1.7);
    const t = Math.max(0,1-d/3);
    return .25*(t*t-1);
  };
}

// Drape the stain over the actual slope. Preserve local x/y because
// the stain shader reads them to feather its rim. Flat patches retain
// the original shared disc, including its exact position and size.
function drapeStain(mesh,height) {
  const extent = Math.max(mesh.scale.x,mesh.scale.y);
  mesh.updateMatrix();
  let flat = true;
  const p = new THREE.Vector3();
  for (let j = 0; j < 16; j++) {
    const a = Math.PI*j/8;
    if (height(mesh.position.x + extent*Math.cos(a),mesh.position.z + extent*Math.sin(a)) < 2) flat = false;
  }
  if (flat) return;
  const position = [], index = [], n = 88, levels = 28;
  function put(u,v) {
    p.set(u,v,0).applyMatrix4(mesh.matrix);
    const h = height(p.x,p.z);
    position.push(u,v,h+.06-p.y);
  }
  put(0,0);
  for (let i = 1; i <= levels; i++) for (let j = 0; j < n; j++) {
    const a = Math.PI*2*j/n;
    put(i*Math.cos(a)/levels,i*Math.sin(a)/levels);
    const k = 1+(i-1)*n+j, q = 1+(i-1)*n+(j+1)%n;
    if (i === 1) index.push(0,k,q);
    else index.push(k-n,k,q,q,q-n,k-n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setIndex(index);
  g.computeVertexNormals();
  mesh.geometry = g;
}

const finish = /* glsl */ `
  if (wfSensor < .5) {
    // Damp arcs left behind as the sand settles, with a dry skin
    // broken by fans of darker, freshly placed fines.
    vec2 sand = wfSand + 1.87*(n2.rg-.5) + .26*(n1.ba-.5);
    vec2 row = vec2(dot(sand,vec2(.889,-.458)),dot(sand,vec2(.458,.889)));
    float closeSand = 1. - smoothstep(.36,2.2,wfPixel);
    vec4 grading = wfGrain(row/vec2(32.,1.26));
    vec4 aggregate = texture2D(wfGrainMap,row/28.);
    vec4 streak = texture2D(wfGrainMap,row/vec2(273.,22.));
    float low = smoothstep(.49,.83,.46*n3.a+.29*n2.r+.25*grading.b);
    float line = smoothstep(.39,.76,.47*n3.g+.31*n2.a+.22*n1.r);
    float compound = (.8+.23*grading.r+.17*streak.g) * (.77+.28*aggregate.a+.17*aggregate.g);
    col *= mix(vec3(.97,.96,.92),vec3(.78,.72,.64),low) * mix(.95,compound,.38+.62*closeSand);
    col *= 1. - .105 * line;
    float swale = abs(fract(.073*row.y+.14*sin(row.x*.073)+.42*(n3.a-.5))-.5);
    float furrow = (1.-smoothstep(.019,.052+wfPixel*.02,swale)) * line * closeSand;
    col *= 1. - .23*furrow;
    // Follow the nearest pipe in site coordinates. Keep the throat fixed
    // against the coupling, then let the flow separate into shallow rills.
    vec2 q = wfSand-wfSluice[0];
    for (int j=1; j<3; j++) {
      vec2 other = wfSand-wfSluice[j];
      if (dot(other,other)<dot(q,q)) q = other;
    }
    float t = dot(q,wfOutlet);
    float side = dot(q,vec2(-wfOutlet.y,wfOutlet.x));
    float spread = smoothstep(0.,16.,t);
    float seed = dot(wfSand-q-wfSluice[1],vec2(.071,.23));
    float span = 1.13 + .336*clamp(t,0.,46.);
    float drift = side + spread*(3.4*(n2.a-.5)+.52*(n1.g-.5));
    float crossFlow = drift/span;
    float width = abs(crossFlow) + spread*(.16*(n1.g-.5) + .48*(n2.b-.5));
    float flood = smoothstep(-1.4,.6,t) * (1.-smoothstep(21.,45.,t+11.*(n2.r-.5)));
    float edge = (1.-smoothstep(.035,.23,abs(width-.88)))*flood;
    float lens = (1.-smoothstep(.58,1.05,width))*flood;
    vec4 channels = wfGrain(vec2(t/7.+n2.b+seed,crossFlow*6.+n1.g*.52+seed));
    float braid = smoothstep(.32,.74,.57*channels.b+.27*channels.g+.16*n1.a);
    float channel = (1.-smoothstep(.19,.64+wfPixel/span,width))*(1.-spread);
    float wet = max(channel,braid)*lens;
    vec3 silt = mix(vec3(.067,.052,.031),vec3(.36,.285,.169),channels.a);
    col = mix(col,silt*(.76+.49*aggregate.r),.69*lens);
    col *= 1.-.23*edge;
    col = mix(col,vec3(.047,.043,.03)*(.78+.52*aggregate.b),.84*wet);
    // Aerated slurry turns pale on impact. Broken wavelets run down
    // the wet channels at the same time scale as the surrounding sea.
    vec2 flow = vec2((t+.17*side*side)/.39-wfShoreClock*32.,crossFlow*9.+seed);
    vec4 froth = wfGrain(flow+.44*n1.rg);
    float churn = 1.-smoothstep(.24,1.,length(vec2((t-2.)/3.,side/1.07)));
    float flecks = smoothstep(.47,.88,.59*froth.r+.17*froth.a+.24*aggregate.b);
    float foam = max(churn*(.31+.64*flecks),wet*flecks*.84*(1.-smoothstep(2.,15.,t)));
    col = mix(col,vec3(.91,.886,.758),foam*closeSand);
    lumpy = .114 + .11*closeSand + .08*edge;
    lumpSize = 23.;
  }
  /*wf-site-finish*/
`;

// All three pipe runs end on the same bearing. Keep their final leg,
// animated stream and deposited fan in a common local frame.
const legX = 48, legZ = -22;
const axis = new THREE.Vector2(legX,legZ).normalize();

function streams(group,sources,height) {
  const positions = [], uv = [], indices = [];
  const sides = 12;
  for (const [x,z] of sources) {
    // A 4.8 m/s jet emerges inside the .45 m lip. Clip its underside
    // into the actual bank, including at the overhanging first outlet.
    for (let i=0; i<=24; i++) {
      const d = i*.16-.09, y = 2.4-4.905*(d/4.8)**2;
      const cx = x+d*axis.x, cz = z+d*axis.y;
      const splash = THREE.MathUtils.smoothstep(height(cx,cz)-y,-.26,.38);
      for (let j=0; j<sides; j++) {
        const k = positions.length/3, angle = 2*Math.PI*j/sides;
        const w = Math.cos(angle)*(.36+.28*splash);
        const h = Math.sin(angle)*(.36-.06*splash);
        positions.push(cx-axis.y*w,y+h,cz+axis.x*w);
        uv.push(d,w);
        if (i) {
          const next = j===sides-1 ? k-j : k+1;
          indices.push(k-sides,k,next,next,next-sides,k-sides);
        }
      }
      if (y+.36<Math.max(0,height(cx,cz))-.18) break;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const m = M(0xb59d74,0,0,{transparent:true,depthWrite:false,roughness:.4,hide:{IR:true,SAR:true}});
  m.customProgramCacheKey = () => 'wf-sluice';
  m.onBeforeCompile = shader => {
    shader.uniforms.wfShoreClock = wakeClock;
    shader.uniforms.wfGrainMap = {value:seaTiles().grain};
    shader.vertexShader = 'varying vec2 wfJet;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfJet = uv;');
    shader.fragmentShader = 'varying vec2 wfJet; uniform float wfShoreClock; uniform sampler2D wfGrainMap;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        vec2 jet = wfJet/vec2(112.,35.) - vec2(.21875,0.)*wfShoreClock;
        vec4 spray = texture2D(wfGrainMap,jet);
        diffuseColor.rgb *= .47+.75*spray.b;
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.95,.912,.816),
          smoothstep(.31,.82,spray.r)*smoothstep(.1,1.47,wfJet.x));
      `);
  };
  const jet = new THREE.Mesh(geometry,m);
  jet.name = 'slurry';
  jet.layers.set(1); // Colour only, like the wake. Never write sensor range.
  jet.renderOrder = 1;
  group.add(jet);
}

const settled = new WeakMap();

export function sandBank(points, sources) {
  const height = surfaceOf(points);
  return {
    height,
    ashore: (x,z) => [x-legX,z-legZ],
    discharge(group) { streams(group,sources,height); },
    settle(mesh) {
      drapeStain(mesh,height);
      // Keep the original thermal/radar return. In EO let the wet
      // channels show through a faint haze of older, settled fines.
      const original = mesh.material;
      if (settled.has(original)) { mesh.material = settled.get(original); return; }
      const m = original.clone();
      m.customProgramCacheKey = () => 'wf-settled-fines';
      m.onBeforeCompile = shader => {
        original.onBeforeCompile(shader);
        shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
          'if (wfSensor < .5) diffuseColor.a *= .21;\n#include <opaque_fragment>');
      };
      settled.set(original,m);
      mesh.material = m;
    },
    finish(material) {
      const before = material.onBeforeCompile;
      material.onBeforeCompile = shader => {
        before(shader);
        shader.uniforms.wfOutlet = {value:axis};
        shader.uniforms.wfSluice = {value:sources.map(([x,z]) => new THREE.Vector2(x,z))};
        const vary = 'varying vec2 wfSand;\n';
        shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nwfSand = position.xz;');
        shader.fragmentShader = vary + 'uniform vec2 wfSluice[3]; uniform vec2 wfOutlet;\n' +
          shader.fragmentShader.replace('/*wf-site-finish*/',finish);
      };
      material.customProgramCacheKey = () => 'wf-reef-sand';
      beachFinish(material);
    },
  };
}
