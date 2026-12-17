// A travelling party shares one indexed mesh in each view. The coarse
// silhouettes and the close figures use the same passengers,
// clothes, cases and headings, so the queue stays put as the lens moves.
import * as THREE from 'three';
import {pedestrianModel} from './pedestrians.js';

const TAU=2*Math.PI;
const ink=colour=>new THREE.Color(colour);
const clothes=[0xc9c2b2,0x8a6f5e,0x4f6f8a,0xb24a3a,0x2f3338,0xe3e1da,0x5b6b4a,0x9a8f3f].map(ink);
const cases=[0x2a2c30,0x7a2f2a,0x2f4a6a].map(ink);
const hair=ink(0x302621), shoe=ink(0x312d2e), frame=ink(0x777677), trim=ink(0x29292d);
const skin=[0xb57854,0x915836,0xc6885e,0xc08358,0x895333,0xb16c48].map(ink);

function arrange(n,spread,hash) {
  const people=[];
  let i=0, knot=0;
  while(i<n) {
    // Original grouping and colour seeds, including the stragglers.
    const size=Math.min(n-i,1+Math.floor(hash(11,knot)**1.6*6));
    const a=knot*2.4+hash(12,knot);
    const r=Math.min(spread,spread*Math.sqrt((knot+.6)/(n/2.6))*(.75+.5*hash(13,knot)));
    const kx=Math.cos(a)*r, kz=Math.sin(a)*r;
    for(let m=0;m<size;m++,i++) {
      const b=m*2.1+hash(14,i)*2;
      const d=size>1 ? .45+.55*Math.sqrt(m)*(.7+.5*hash(15,i)):0;
      const turn=hash(17,i)*TAU;
      people.push({
        x:kx+Math.cos(b)*d,z:kz+Math.sin(b)*d, c:Math.cos(turn),s:Math.sin(turn),
        height:(1.5+.3*hash(16,i))/1.784, width:.932+.115*hash(22,i),
        shirt:clothes[Math.floor(hash(18,i)*clothes.length)],
        legs:clothes[4+2*Math.floor(hash(19,i)*2)],
        variant:Math.floor(hash(21,i)*skin.length),
        shift:(hash(23,i)-.5)*.194, glance:(hash(24,i)-.5)*.835,
        bend:hash(25,i)<.32? .74+.61*hash(26,i) : .21*hash(26,i),
        sway:(hash(28,i)-.5)*.075, lean:(hash(29,i)-.5)*.117,
        pitch:(hash(30,i)-.66)*.309, stance:.047*hash(31,i),
        arm:hash(27,i)<.5?-1:1, bag:hash(20,i)>.72?cases[i%3]:null,
      });
    }
    knot++;
  }
  // Ease apart any overlapping shoulders within a group. This is done
  // once, in local art space, before either set of geometry is made.
  for(let pass=0;pass<6;pass++) for(let i=0;i<n;i++) for(let j=0;j<i;j++) {
    const p=people[i], q=people[j], x=p.x-q.x,z=p.z-q.z;
    if(x*x+z*z>=.65*.65) continue;
    const move=.325/Math.max(.0001,Math.hypot(x,z))-.5;
    p.x+=x*move; p.z+=z*move;
    q.x-=x*move; q.z-=z*move;
  }
  const occupied=people.slice();
  for(const p of people) if(p.bag) {
    // Carry on the side away from the nearest person or other case.
    let best=-Infinity;
    for(const side of [-1,1]) {
      const x=p.x+p.width*(p.c*.08+p.s*(side*.344+p.sway));
      const z=p.z+p.width*(-p.s*.08+p.c*(side*.344+p.sway));
      let gap=Infinity;
      for(const q of occupied) if(q!==p) gap=Math.min(gap,(x-q.x)**2+(z-q.z)**2);
      if(gap>best) {best=gap; p.caseSide=side; p.caseAt={x,z};}
    }
    occupied.push(p.caseAt);
  }
  return people;
}

const triangle=[[1,0],[-.72,1],[-.72,-1]];
const oval=[[1,0],[.52,1],[-.81,.89],[-.81,-.89],[.52,-1]];
const box=[[1,1],[-1,1],[-1,-1],[1,-1]];
const round=[[1,.75],[.86,1],[-.86,1],[-1,.75],[-1,-.75],[-.86,-1],[.86,-1],[1,-.75]];

// In the wide view each person costs 52 triangles. Separate feet and
// arms preserve the stride and gaps between people in oblique light.
function silhouette(p,part) {
  const face=skin[p.variant], hip=p.sway;
  for(const side of [-1,1]) {
    part(triangle,[[.05+side*p.shift,0,(.108+p.stance)*side,.155,.074,shoe],
      [0,.956,.084*side+hip,.12,.129,p.legs]],'none');
    const reach=side===p.caseSide ? .344:.234;
    part(triangle,[[.08,.786,reach*side+hip,.061,.058,face],
      [.48*p.lean,1.427,.183*side+hip,.103,.108,p.shirt]],'bottom');
  }
  part(oval,[[0,.898,hip,.143,.191,p.shirt,.77],
    [.48*p.lean,1.459,hip,.135,.207,p.shirt]]);
  part(oval,[[.012+.48*p.lean,1.446,hip,.086,.089,face],
    [.8*p.lean,1.784,hip,.109,.094,hair]]);
}

// Read the original shirt shading and the centre of the grip once per
// outfit. The slim and full adult models have different wrist offsets.
const shading=new WeakMap();
function wardrobe(source) {
  if(shading.has(source)) return shading.get(source);
  const {position,color,wfShirt,wfStep}=source.attributes;
  const light=new Float32Array(position.count);
  let peak=0, lo=Infinity, hi=-Infinity;
  for(let i=0;i<position.count;i++) {
    light[i]=Math.max(color.getX(i),color.getY(i),color.getZ(i));
    if(wfShirt.getX(i)) peak=Math.max(peak,light[i]);
    if(wfStep.getX(i)===5 && position.getY(i)<.84) {
      lo=Math.min(lo,position.getZ(i));
      hi=Math.max(hi,position.getZ(i));
    }
  }
  const outfit={light,peak,palm:(lo+hi)/2};
  shading.set(source,outfit);
  return outfit;
}

// Pose the same civilian figures used on street footpaths. Both heels
// stay on the surface. Some people turn their heads, lean on one leg,
// adjust a shoulder strap, or extend one arm to a case handle.
function passenger(p,vertex,indices,base) {
  const source=pedestrianModel(p.variant);
  const {position,color,wfShirt,wfStep}=source.attributes;
  const {peak,light,palm}=wardrobe(source);
  const tint=new THREE.Color(), smooth=THREE.MathUtils.smoothstep;
  for(let i=0;i<position.count;i++) {
    let x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const code=wfStep.getX(i), limb=Math.abs(code), side=Math.sign(code);
    if(limb>0 && limb<=3) {
      const planted=side*(1-smooth(y,.13,.94));
      x+=p.shift*planted;
      z+=p.stance*planted;
    } else if(limb===5) {
      if(side===p.caseSide) {
        z+=side*(.344-palm)*(1-smooth(y,.86,1.14));
      } else {
        const angle=side===p.arm?p.bend:.07;
        const c=Math.cos(angle),s=Math.sin(angle), dy=y-1.134;
        z-=side*angle*.074*(1-smooth(y,.85,1.12));
        y=1.134+dy*c+x*s;
        x=x*c-dy*s;
      }
    } else if(limb===0 && y>1.48) {
      const weight=smooth(y,1.48,1.583);
      const pitch=p.pitch*weight, angle=p.glance*weight;
      const c=Math.cos(angle),s=Math.sin(angle);
      const dy=y-1.533, chin=Math.cos(pitch)*x-Math.sin(pitch)*dy;
      y=1.533+Math.sin(pitch)*x+Math.cos(pitch)*dy;
      x=chin;
      const front=x*c+z*s;
      z=z*c-x*s;
      x=front;
    }
    if(wfShirt.getX(i)) tint.copy(p.shirt).multiplyScalar(light[i]/peak);
    else if((limb===1||limb===2)||(limb===0&&y<.956)) {
      tint.copy(p.legs).multiplyScalar(.48+3.3*light[i]);
    } else tint.fromBufferAttribute(color,i);
    x+=p.lean*Math.max(0,y-.94);
    z+=p.sway*smooth(y,.06,.85);
    vertex(x,y,z,tint);
  }
  for(const i of source.index.array) indices.push(base+i);
}

function suitcase(p,part,close) {
  const side=p.caseSide, z=.344*side+p.sway, x=.08;
  if(!close) {
    part(box,[[x,0,z,.173,.102,p.bag],[x,.568,z,.173,.102,p.bag]]);
    return;
  }
  // A rounded shell, side pocket, rolling feet and extended pull bar.
  part(round,[[x,.041,z,.143,.077,p.bag,.64],[x,.068,z,.173,.103,p.bag],
    [x,.49,z,.173,.103,p.bag],[x,.529,z,.144,.086,p.bag,.91]],'both');
  part(round,[[x,.139,z+.1*side,.139,.024,p.bag,.67],
    [x,.387,z+.1*side,.139,.022,p.bag,.84]]);
  for(const end of [-1,1]) {
    const handle=x+.07*end;
    part(box,[[x+.118*end,0,z,.038,.082,trim],[x+.118*end,.068,z,.038,.082,trim]],'none');
    part(box,[[handle,.507,z,.011,.011,frame],[handle,.811,z,.011,.011,frame]],'none');
  }
  part(box,[[x,.79,z,.085,.019,trim],[x,.826,z,.085,.019,trim]],'both');
}

function build(people,close) {
  const points=[],indices=[],colours=[],tones=[],limbs=[];
  for(const person of people) {
    const {x,z,c,s,width,height}=person;
    let luggage=false;
    function vertex(u,y,v,tint,shade=1) {
      points.push(x+(c*u+s*v)*width,y*height,z+(c*v-s*u)*width);
      colours.push(tint.r*shade,tint.g*shade,tint.b*shade);
      if(luggage) tones.push(.2,.5);
      else tones.push(.1,.8);
    }
    // Rings are in local XZ order, from the bottom up. Keep the end
    // faces independent so their normals do not round off the sides.
    function part(outline,rows,caps='top') {
      const n=outline.length,base=points.length/3;
      if(outline===triangle) limbs.push({base,c,s});
      function ring([a,y,b,w,d,colour,k]) {
        for(const [u,v] of outline) vertex(a+u*w,y,b+v*d,colour,k);
      }
      for(let i=0;i<rows.length;i++) {
        ring(rows[i]);
        if(!i) continue;
        for(let j=0;j<n;j++) {
          const lo=base+(i-1)*n+j,next=base+(i-1)*n+(j+1)%n;
          indices.push(lo,lo+n,next,next,lo+n,next+n);
        }
      }
      if(caps==='none') return;
      for(const top of [false,true]) {
        if(caps!=='both' && top!==(caps==='top')) continue;
        const edge=points.length/3;
        ring(rows[top?rows.length-1:0]);
        for(let i=1;i<n-1;i++) {
          if(top) indices.push(edge,edge+i+1,edge+i);
          else indices.push(edge,edge+i,edge+i+1);
        }
      }
    }
    if(close) passenger(person,vertex,indices,points.length/3);
    else silhouette(person,part);
    if(person.bag) {
      luggage=true;
      suitcase(person,part,close);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(tones,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  // Keep broad faces of three-sided sleeves and trousers from pulling
  // the corner normals through an adjacent, narrower face.
  for(const {base,c,s} of limbs) for(let j=0;j<6;j++) {
    const [u,v]=triangle[j%3], scale=1/Math.hypot(u,v);
    g.attributes.normal.setXYZ(base+j,(c*u+s*v)*scale,0,(c*v-s*u)*scale);
  }
  g.computeBoundingSphere();
  g.userData.shared=true;
  return g;
}

export function ferryCrowd(n,spread,hash) {
  const people=arrange(n,spread,hash);
  const wide=build(people,false);
  let near;
  return {wide,detail:()=>near ??= build(people,true)};
}
