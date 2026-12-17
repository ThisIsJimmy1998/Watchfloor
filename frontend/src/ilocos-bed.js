// A low mesh within the floodplain. The same two distances that widen
// a sandbank cut a channel between the bank and the next gravel bar.
// Restrict the lattice to the channel, pulling the outer rim below the
// water so a dry-season shelf cannot end at a visible square edge.
import * as THREE from 'three';
import {scan,noise} from './island-relief.js';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';
import {plain,bars} from './ilocos-coast.js';

const smooth = THREE.MathUtils.smoothstep;
let finish;
function riverbed() {
  if (finish) return finish;
  const base = paintMaterial({roughness:.94});
  finish=base.clone();
  finish.customProgramCacheKey=()=>'wf-inner-bar';
  finish.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.uniforms.wfSilt={value:seaTiles().grain};
    const both='varying vec3 bankLocal;\n';
    shader.vertexShader=both+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbankLocal = position;');
    shader.fragmentShader=both+'uniform sampler2D wfSilt;\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',`
        // Keep submerged triangles out of the colour pass, even at
        // high magnification where the depth buffer loses precision.
        if (bankLocal.y < .002) discard;
        vec2 bank = bankLocal.xz;
        vec4 shale = texture2D(wfSilt,bank/84.);
        vec4 pebbles = texture2D(wfSilt,bank/21.);
        vec4 reach = texture2D(wfSilt,bank/3160.);
        vec4 deposit = texture2D(wfSilt,bank/473.);
        float strand = sin(13.*bankLocal.y+3.2*deposit.g+7.1*reach.a);
        float wet = 1.-smoothstep(.01,.54,bankLocal.y+.14*(shale.g-.5));
        if (wfSensor < .5) {
          diffuseColor.rgb *= .56+.32*pebbles.r+.49*shale.r+.12*deposit.g+.061*strand;
          diffuseColor.rgb *= mix(vec3(1.),vec3(.48,.52,.48),wet);
        }
        #include <roughnessmap_fragment>
      `);
  };
  return finish;
}

export function shoals(group) {
  const first=-3740, top=-5750, step=10, width=1810, rows=1200, span=231;
  // Process one row at a time. Only the sparse, exposed part of the
  // flood bed enters the vertex buffer, including its submerged toe.
  const bank=scan(plain,first,width,step,span,span);
  const sand=bars.map(ring=>({
    draw:scan(ring,first,width,step,span,span),
    start:Math.min(...ring.map(p=>p[1]))-span,
    end:Math.max(...ring.map(p=>p[1]))+span
  }));
  const shore=new Float32Array(width), nearest=new Float32Array(width);
  const p=[], rgb=[], tone=[], index=[];
  const line=new Int32Array(width).fill(-1);
  for(let j=0;j<rows;j++) {
    const previous=line.slice(), z=top+j*step;
    line.fill(-1);
    shore.fill(span+1);
    bank(z,(i,d)=>{shore[i]=-d;});
    nearest.fill(span+1);
    for(const part of sand) if (z>=part.start && z<=part.end) part.draw(z,(i,d)=>{nearest[i]=Math.min(nearest[i],-d);});
    for(let i=0;i<width;i++) {
      const near=nearest[i], far=shore[i], x=first+step*i, d=Math.min(near,far);
      if (d>span || d< -33 || x<-3540 || (x<11500 && z>2280)) continue;
      const head=smooth(x,-2704,2910), upper=smooth(x,2763,6903);
      const reach=noise(x,z,466), bar=noise(z,x,218), fan=noise(x,z,79), grit=noise(z,x,29);
      const along= .44*reach+.4*bar+.25*fan+.14*grit;
      const active=(.25+.75*head)*(upper+(1-upper)*smooth(2280-z,0,650))*smooth(x+3420,0,1260);
      const breadth=(near<far?1:.65+.35*upper)*
        (107+65*upper+208*along)*active;
      const r=d/Math.max(breadth,4);
      if (r>1.55 && d>39) continue;
      const seam=smooth(Math.abs(near-far),0,34+33*upper);
      // A sinuous secondary cut crosses the upper surface at a falling tide.
      const cut=1-smooth(Math.abs(r-.49+.67*reach+.36*bar+.19*fan),.01,.16);
      const height= (.81+.65*along+.18*grit-r) - cut*(.25+.39*upper);
      const cover=Math.min(1,active*4)*smooth(span-d,2,38);
      const y=Math.max(-1.2,THREE.MathUtils.lerp(-.84,height,cover)-(1-seam)*1.25);
      const n=line[i]=p.length/3;
      p.push(x,y,z);
      const warmth=.8+.19*bar+.17*reach+.31*fan+.16*grit;
      const wet=smooth(y,.04,.82);
      rgb.push((.29+.23*wet)*warmth,(.272+.177*wet)*warmth,(.211+.117*wet)*warmth);
      tone.push(.22+.08*wet,.53+.11*wet);
      const l=line[i-1], u=previous[i], v=previous[i-1];
      if(i && l>=0 && u>=0 && v>=0) index.push(v,l,n,v,n,u);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(tone,2));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,riverbed());
  mesh.name='outwash';
  mesh.receiveShadow=true;
  group.add(mesh);
}
