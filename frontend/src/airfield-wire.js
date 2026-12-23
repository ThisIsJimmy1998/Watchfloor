import * as THREE from 'three';
import {M} from './target-core.js';

// Each strand covers 4.6% of its pitch, about 3.3 mm of galvanized
// wire on a 90 x 120 mm diamond. Integrate over the projected footprint
// of each diagonal before blending to its unresolved average.
const wireGLSL=/* glsl */`
  varying vec2 wfLink;
  vec2 wfStrand(vec2 phase) {
    const float fill=.046;
    vec2 width=max(fwidth(phase),vec2(.0001));
    vec2 halfSpan=.5*min(width,vec2(.8));
    vec2 d=abs(fract(phase+.5)-.5);
    vec2 overlap=max(vec2(0.),min(d+halfSpan,vec2(.5*fill))-max(d-halfSpan,vec2(-.5*fill)));
    return mix(overlap/(2.*halfSpan),vec2(fill),smoothstep(.28,.52,width));
  }
`;

function wireMaterial() {
  const m=M(0x61645d,.25,.46,{transparent:true,depthWrite:false,roughness:.86,side:THREE.DoubleSide,
    forceSinglePass:true,hide:{SAR:true}});
  m.customProgramCacheKey=()=>'wf-chain-link';
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 wfLink;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wfLink=uv;`);
    shader.fragmentShader=wireGLSL+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 grid=wfLink/vec2(.09,.12);
      vec2 strand=wfStrand(vec2(grid.x+grid.y,grid.x-grid.y));
      float cover=strand.x+strand.y-strand.x*strand.y;
      diffuseColor.a*=cover*(1.-smoothstep(.25,1.1,fwidth(wfLink.y)));
    `);
  };
  return m;
}

// The same open intervals as the top rail, in runway metres. A strip is
// split only often enough to match the curved ground. Never draw a
// separate object for each bay or send a solid occluder to Unreal.
export function chainLink(spans,level,turn) {
  const positions=[],uv=[],indices=[];
  for(const [x,z,u,v] of spans) {
    const length=Math.hypot(u-x,v-z), count=Math.ceil(length/96);
    if(!count)continue;
    for(let i=0;i<=count;i++){
      const f=i/count, a=x+(u-x)*f, b=z+(v-z)*f, n=positions.length/3;
      positions.push(a,.15,b,a,2.24,b);
      uv.push(length*f,0,length*f,2.09);
      if(i)indices.push(n-2,n,n-1,n-1,n,n+1);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const wire=new THREE.Mesh(g,wireMaterial());
  wire.position.y=level;
  wire.rotation.y=turn;
  wire.name='perimeter wire';
  // Like wakes, wire is translucent. sensor-view excludes layer 1 from
  // the opaque range pass so a fence never becomes a solid depth wall.
  wire.layers.set(1);
  return wire;
}
