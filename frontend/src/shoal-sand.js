// Fresh, pale reef sand. The top is flat. At its edge the same shelf
// carries the pipe, the wet ground beneath it and the original land.
import * as THREE from 'three';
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
    float lens = 0., edge = 0.;
    for (int j=0; j<3; j++) {
      vec2 q = sand-wfSluice[j];
      float t = dot(q,vec2(.923,-.385));
      float side = dot(q,vec2(.385,.923));
      float span = 1.65 + .29*clamp(t,0.,47.);
      float drift = side + sin(.27*t+n3.a*4.)*(.24*span);
      float width = abs(drift)/span + .27*(n1.g-.5) + .56*(n2.b-.5);
      float flood = smoothstep(-2.6,1.1,t) * (1.-smoothstep(18.,46.,t+5.*(n3.r-.5)));
      lens = max(lens,(1.-smoothstep(.13,.99,width))*flood);
      edge = max(edge,(1.-smoothstep(.07,.28,abs(width-.82)))*flood);
    }
    vec3 slurry = mix(vec3(.141,.117,.069),vec3(.32,.293,.23),n2.a) * (.78+.4*aggregate.r);
    col = mix(col,slurry,lens*.84);
    col *= 1. - .17*edge;
    lumpy = .114 + .11*closeSand + .08*edge;
    lumpSize = 23.;
  }
  /*wf-site-finish*/
`;

export function sandBank(points, sources) {
  const height = surfaceOf(points);
  return {
    height,
    settle(mesh) { drapeStain(mesh,height); },
    finish(material) {
      const before = material.onBeforeCompile;
      material.onBeforeCompile = shader => {
        before(shader);
        shader.uniforms.wfSluice = {value:sources.map(([x,z]) => new THREE.Vector2(x,z))};
        const vary = 'varying vec2 wfSand;\n';
        shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nwfSand = position.xz;');
        shader.fragmentShader = vary + 'uniform vec2 wfSluice[3];\n' +
          shader.fragmentShader.replace('/*wf-site-finish*/',finish);
      };
      material.customProgramCacheKey = () => 'wf-reef-sand';
      beachFinish(material);
    },
  };
}
