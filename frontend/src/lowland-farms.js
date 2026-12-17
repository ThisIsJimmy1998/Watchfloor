// Low-lying western farms. Individual earthworks follow the river bend.
// Neighbouring ponds share the same boundary, with a narrow maintenance
// track on the bank and taller vegetation at the crossings.
import * as THREE from 'three';
import {hash, P} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {seaTiles, random} from './target-water.js';

const clamp = x => Math.max(0,Math.min(1,x));

// Clip the cell of one pond at the midpoint between it and its
// neighbours. Adjacent cells obtain the same vertices, in reverse order.
function trim(poly, cx, cz, dx, dz) {
  let q = poly.at(-1);
  let last = (q[0]-cx)*dx+(q[1]-cz)*dz;
  const out = [];
  for (const p of poly) {
    const test = (p[0]-cx)*dx+(p[1]-cz)*dz;
    if ((test>0) !== (last>0)) {
      const a = last/(last-test);
      out.push([q[0]+a*(p[0]-q[0]),q[1]+a*(p[1]-q[1])]);
    }
    if (test<=0) out.push(p);
    q = p; last = test;
  }
  return out;
}

export function ponds() {
  const centres = [], cells = [], rng = random('lowland pens');
  for (let j = -4; j < 18; j++) for (let i = -6; i < 23; i++) {
    const x = i*91 + 14 + 78*(rng()-.5) + 53*Math.cos(j*.56+i*.17) + Math.max(0,i-8)**2 * 4.7;
    const z = j*106 + 41 + 71*(rng()-.5) + 97*Math.sin(i*.43-j*.11) + 53*Math.sin(.95*j);
    centres.push([x,z]);
  }
  for (const [x,z] of centres) {
    const ox = x-662, oz = z-848 + .51*ox + 134*Math.sin(x/323);
    const shape = Math.hypot(ox/806,oz/603);
    if (shape > 1+.13*Math.sin(x/142+z/110) || x < 6 || z < 123 || z > 1840) continue;
    if (Math.hypot((x-723)/263,(z-1103)/327)<1) continue;
    let poly = [[x-227,z-227],[x+227,z-227],[x+227,z+227],[x-227,z+227]];
    for (const [a,b] of centres) {
      const dx = a-x, dz = b-z;
      if ((dx===0 && dz===0) || Math.abs(dx)>318 || Math.abs(dz)>318) continue;
      poly = trim(poly,(x+a)*.5,(z+b)*.5,dx,dz);
    }
    // Subdivide the long banks slightly just as they bend around
    // a mature hedgerow. Both neighbours see the same deformation.
    const outline = [];
    for (let j=0; j<poly.length; j++) {
      const [a,b] = poly[j], [u,v] = poly[(j+1)%poly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(a-u,b-v)/18));
      for (let k=0; k<n; k++) {
        const px = a+(u-a)*k/n, pz = b+(v-b)*k/n;
        outline.push([px+6*Math.sin(pz*.023)+3*Math.sin(px*.037),pz+4*Math.sin(px*.028-pz*.017)]);
      }
    }
    cells.push({x,z,outline});
  }
  return cells;
}

let sharedMaterial;
function banks() {
  if (sharedMaterial) return sharedMaterial;
  const src = paintMaterial({roughness:.95});
  const material = src.clone();
  material.onBeforeCompile = shader => {
    src.onBeforeCompile(shader);
    shader.uniforms.penGrain = {value:seaTiles().grain};
    const both = 'varying vec3 penPoint; varying float penWater;\n';
    shader.vertexShader = 'attribute float water;\n'+both + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npenPoint=position; penWater=water;');
    shader.fragmentShader = 'uniform sampler2D penGrain;\n'+both + shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 drift = mat2(.77,.64,-.64,.77)*penPoint.xz;
      vec4 breeze = texture2D(penGrain,drift/vec2(342.,47.));
      vec4 flecks = texture2D(penGrain,penPoint.xz/6800.);
      vec4 grain = texture2D(penGrain,penPoint.zx/424.);
      if (wfSensor < .5) {
        float facing = abs(dot(normalize(vNormal),normalize(vViewPosition)));
        float mirror = .07 + .58 * pow(1.-facing,3.);
        vec3 waterTint = diffuseColor.rgb*(.78 + .19*breeze.g + .28*flecks.b);
        vec3 pool = mix(waterTint,vec3(.24,.32,.39),mirror);
        pool += (.55*breeze.r+.45*grain.b-.5)*vec3(.028,.039,.042);
        vec3 dirt = diffuseColor.rgb*(.43+.47*grain.b+.39*flecks.a+.36*breeze.b);
        diffuseColor.rgb = mix(dirt,pool,penWater);
      }
      #include <roughnessmap_fragment>
    `);
  };
  material.customProgramCacheKey = () => 'wf-brackish';
  return sharedMaterial = material;
}

export function farmBanks(ctx) {
  const {group, elevation, trees, blocks, rnd} = ctx;
  const position = [], color = [], tone = [], water = [], index = [];
  const pens = ponds();
  function vertex(x,z,h,c,f,wet) {
    const n = position.length/3;
    position.push(x,elevation+h,z);
    color.push(c[0]*f,c[1]*f,c[2]*f);
    tone.push(wet ? .07 : .3,wet ? .45 : .52);
    water.push(wet);
    return n;
  }
  const centres = [], huts = new Set();
  for (const {x,z,outline} of pens) {
    const count = outline.length;
    const brown = clamp((x-170)/1530+.36*(rnd()-.5));
    const shallow = [.054+.134*brown,.114+.084*brown,.092+.052*brown];
    const light = .73+.4*rnd(), at = vertex(x,z,.116,shallow,light,1);
    centres.push([x,z]);
    // A water-filled inlet with damp earthen sides and a raised crest.
    for (const [offset,h,tint,gain,wet] of [
      [4.72,.116,shallow,light,1],[2.55,.119,shallow,light*.67,1],
      [2.19,.294,[.059,.065,.031],1,0],[1.33,.86,[.1,.12,.046],1,0],
      [.14,.97,[.165,.153,.084],1,0]
    ]) {
      const start = position.length/3;
      outline.forEach(([px,pz],i) => {
        const factor = offset/Math.hypot(px-x,pz-z);
        const a = px+factor*(x-px), b = pz+factor*(z-pz);
        const n = vertex(a,b,h,tint,gain*(wet ? 1 : .79+.44*rnd()),wet);
        const m = i===count-1 ? start : n+1;
        if (start===at+1) index.push(at,m,n);
        else index.push(n-count,m-count,n,n,m-count,m);
      });
    }
    for (let i=0; i<count; i++) {
      const [u,v] = outline[i], [a,b] = outline[(i+1)%count];
      const seed = hash(Math.round(u),Math.round(v));
      if (seed < .8 && rnd()<.81) {
        const r = 1.47+3.7*rnd();
        trees.push([u,elevation+.66,v,r]);
        if (rnd()<.31) trees.push([.62*u+.38*a,elevation+.64,.62*v+.38*b,r*.63]);
      }
      const key = Math.round(u)+','+Math.round(v);
      if (seed < .053 && !huts.has(key)) {
        huts.add(key);
        const yaw = Math.atan2(v-b,a-u);
        blocks.box(u,v,5.4,2.6,2.12,P.timber,.86,yaw);
        blocks.box(u,v,6.1,3.3,.24,rnd()<.52?P.roofBlue:P.roofGrey,2.98,yaw);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  for (const [key,values,width] of [['position',position,3],['color',color,3],['water',water,1],['tone',tone,2]])
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,width));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry,banks());
  mesh.name = 'brackish ponds';
  mesh.receiveShadow = true;
  group.add(mesh);
  return centres;
}
