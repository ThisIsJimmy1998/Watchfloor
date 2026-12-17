// Variable lot widths along tilted side streets. A single ground plan
// locates houses both in the distant city and in close, oblique views.
import * as THREE from 'three';
import {shopfronts} from './quezon-fronts.js';
import {bounds} from './quezon-plan.js';
import {cityWriter,cityMaterial} from './city-build.js';
import {addBlocks} from './airfield-blocks.js';
import {suburbDetail} from './suburb-detail.js';
import {noise} from './island-relief.js';

const roofs=[0xb3b3b1,0x907971,0x90685a,0x92877d,0x736f6a,0x55757f,0x8c7e7a,
  0x947368,0x7c7c79,0x847475,0x826263,0x8d554b,0x976e5f,0xadada4,0x899297,0xa49786,
  0x853f33,0x788088,0x77736b,0x737375,0x9c8b80,0x766e69,0xb4aeae,0xb8a79f];
const walls=[0xc0b19c,0xb79f92,0xab9f8e,0x919991,0xbfb6ad,0xb4b5a6,0xc2bcae,0x99958e];

// Scale the face coordinates along the local edges with the house. Wall
// spacing stays in metres even on a very narrow or high instance.
export function houseMaterial(night) {
  const m=cityMaterial(night), apply=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'wf-street-front';
  m.onBeforeCompile=shader=>{
    apply(shader);
    shader.vertexShader=shader.vertexShader.replace('vFace = face;',`
      vec3 k = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vFace = face;
      vFace.x *= abs(normal.x) > .5 ? k.z : k.x;
      vFace.y = face.y < -.5 ? -1. + (face.y + 1.)*k.z : face.y*k.y;
      vFace.z = floor(991.*fract(dot(instanceMatrix[3].xz,vec2(.17607,.37482))));
      if (normal.y < .1) {
        float age = fract(vFace.z * .312);
        vec3 wall = mix(vec3(.185,.159,.136),vec3(.554,.527,.478),age);
        float render = fract(vFace.z*.3847);
        wall *= mix(vec3(.82,.94,.98),vec3(1.22,.99,.81),render);
        vColor.rgb = wall;
      }
    `);
  };
  return m;
}

export function lowRise(ctx, material, rows, pitched) {
  if (!rows.length) return;
  const site=cityWriter();
  site.box(0,0,16,12,6.35,0xffffff,0xffffff,0,1,0,pitched?1:5);
  const m=new THREE.InstancedMesh(site.geometry(),material,rows.length/7);
  m.name=pitched?'pitched houses':'flat houses';
  m.castShadow=m.receiveShadow=true;
  m.position.y=ctx.elevation;
  const mat=new THREE.Matrix4(), scale=new THREE.Vector3(), tint=new THREE.Color();
  for (let i=0; i<m.count; i++) {
    const k=i*7;
    mat.makeRotationY(rows[k+5]);
    mat.scale(scale.set(rows[k+2]/16,rows[k+4]/6.35,rows[k+3]/12));
    mat.setPosition(rows[k],0,rows[k+1]);
    m.setMatrixAt(i,mat);
    m.setColorAt(i,tint.setHex(rows[k+6]));
  }
  addBlocks(ctx.group,m,274,42,3660);
}

// Blocks meet at irregular boundaries. Clip each plot at the bisectors
// of the neighbouring streets so the rows of roofs cannot interpenetrate.
function wards(rnd) {
  const [x0,z0,x1,z1]=bounds, out=[];
  for (let z=z0+440; z<z1; z+=910) for (let x=x0+420; x<x1; x+=872) {
    const u=x+(rnd()-.5)*518, v=z+(rnd()-.5)*546;
    const axis = u < -4400 ? .154 : v > 1110 && u < 0 ? .51 : -.18;
    const turn=axis+(rnd()-.5)*.48;
    const crowded = rnd()<.53;
    const pitch = (crowded?39:48)+rnd()*8;
    out.push({x:u,z:v,turn,pitch,crowded,grid:86+rnd()*89});
  }
  for (const a of out) {
    a.edges=[];
    for (const b of out) if (a!==b) {
      const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
      if (d < 2610) a.edges.push([x/d,z/d,d/2]);
    }
    a.edges.sort((p,q)=>p[2]-q[2]);
  }
  return out;
}

export function apartments(ctx) {
  const {plan,trees,night,rnd,group,elevation,lights}=ctx;
  const lofts=cityWriter(), extra=suburbDetail();
  const pitched=[], level=[], fronts=shopfronts(ctx);
  const [x0,z0,x1,z1]=bounds;
  let business=0;
  for (const ward of wards(rnd)) {
    const {x,z,turn,pitch,grid,edges,crowded}=ward;
    const c=Math.cos(turn),s=Math.sin(turn);
    function inside(a,b,l,w) {
      if (a<x0+12 || a>x1-12 || b<z0+12 || b>z1-12) return false;
      for (let i=0;i<edges.length;i++) {
        const e=edges[i],u=e[0],v=e[1];
        const dist=(a-x)*u+(b-z)*v;
        if (dist>e[2] || dist+.5*(l*Math.abs(c*u-s*v)+w*Math.abs(s*u+c*v))>e[2]-1.5) return false;
      }
      return true;
    }
    // Draw each block individually so a change in grid leaves a lane.
    for (let j=-28;j<=28;j++) {
      const v=j*pitch, off=(rnd()-.5)*grid;
      for (let k=-13;k<=13;k++) {
        const u=k*grid+off;
        const mx=x+u*c+v*s,mz=z-u*s+v*c;
        if (mx<x0-grid || mx>x1+grid || mz<z0-grid || mz>z1+grid) continue;
        let outside=false;
        for (const e of edges) {
          if ((mx-x)*e[0]+(mz-z)*e[1] > e[2]+.62*grid) {outside=true;break;}
        }
        if (outside) continue;
        // Parking strips and footways line the short fronts of each row.
        // Split the right of way at junctions, canals and school grounds.
        for (let side=0;side<2;side++) {
          const span=side?pitch:grid, n=Math.ceil(span/9);
          let start=-1;
          for(let p=0;p<=n;p++) {
            const a=side?grid*.5:span*((p+.5)/n-.5);
            const b=side?span*((p+.5)/n-.5):pitch*.5;
            const l=side?5:span/n,w=side?span/n:5;
            const px=mx+a*c+b*s,pz=mz-a*s+b*c;
            if (p<n && inside(px,pz,l,w) && plan.read(px,pz)===0) {
              if (start===-1) start=p;
            } else if (start!==-1) {
              const len=span*(p-start)/n;
              const along=span*((start+p)/(2*n)-.5);
              const u=side?a:along,k=side?along:b;
              const cx=mx+u*c+k*s,cz=mz-u*s+k*c;
              const t=turn+(side?Math.PI/2:0);
              plan.stamp(cx,cz,len+4,side?5:6.5,t,side?0x77756c:0x85817b);
              fronts.lane(cx,cz,len+2.42,side?4.74:5.94,t);
              if (len>22) {
                // Local lanes are dimmer and patchier than the avenue grid.
                const lampCount=Math.floor(len/45)+1;
                for (let q=0;q<lampCount;q++) {
                  const loc=len*((q+.5)/lampCount-.5);
                  const along=cx+Math.cos(t)*loc, south=cz-Math.sin(t)*loc;
                  const h=.5+noise(along,south,81);
                  if (h>.36) lights.lamp(along+2.4*Math.sin(t),south+2.4*Math.cos(t),
                    h>.77?'cool':'warm',.48+.22*h,5.65);
                }
              }
              start=-1;
            }
          }
        }
        const trade = Math.max(0,1-Math.hypot((mx+1840)/1130,(mz+520)/624),
          1-Math.hypot((mx+3650)/883,(mz-2185)/950),
          1-Math.hypot((mx+4941)/983,(mz+415)/833),
          1-Math.hypot((mx-112)/930,(mz-2784)/833));
        const old=noise(mx,mz,428);
        const shade=Math.max(0,1-Math.hypot(mx,mz)/2610);
        const canopy=Math.max(0,.26+noise(mz,-mx,372)+.32*noise(mx,mz,133));
        const flats=rnd()<.046+trade*.55;
        const sides=flats?[0]:[-1,1];
        const ridge=rnd()<.72;
        for (const side of sides) {
          const n=flats?2+Math.floor(rnd()*2):Math.floor((grid-6)/((crowded?12.4:15.7)+rnd()*4.9));
          const parcel=(grid-7.5)/n;
          for(let i=0;i<n;i++) {
            const l=parcel*(.7+.244*rnd()), w=flats?pitch*(.47+.32*rnd()):(pitch/2-3.9)*(.64+.34*rnd());
            const along=(i-(n-1)/2)*parcel;
            const across=side*(pitch*.225+(rnd()-.5)*1.55);
            const a=mx+along*c+across*s,b=mz-along*s+across*c;
            if (!inside(a,b,l,w) || !plan.open(a,b,l+3,w+3,c,s)) continue;
            if (rnd() < (crowded?.082:.133)+.236*old+shade*(.094+canopy*.28)) {
              const r=4.35+6.61*rnd()+shade*2.17;
              trees.push([a,elevation,b,r]);
              if (shade>.25 && canopy>.35) {
                trees.push([a+5.13*c,elevation,b-5.13*s,r*.81],[a-4.07*c,elevation,b+4.07*s,r*.72]);
              }
              plan.stamp(a,b,2.05*r,2.14*r,turn,0x394931,0,0,true);
              continue;
            }
            const id=Math.floor(rnd()*983),triangular=!flats && (ridge?rnd()>.14:rnd()>.77);
            const family=(id+Math.floor(old*77)+roofs.length*2)%roofs.length;
            const roof=flats?(id%3?0x95948c:0xb9b9af):roofs[family];
            const h=flats?9.5+Math.floor(4*rnd()+trade*26*rnd()**2)*3.22:
              triangular?3.7+.322*w*rnd():3.21*(1+Math.floor(3*rnd()))+.44;
            const court=flats?pitch-6:pitch*.5-3.4;
            plan.stamp(a,b,parcel-.3,court,turn,id%3===0?0x6b7054:id%3===1?0x736859:0x76736b);
            plan.stamp(a,b,l+1.5,w+1.5,turn,0x4b4945);
            plan.stamp(a,b,l,w,turn,roof,255);
            if (flats) {
              business++;
              lofts.box(a,b,l,w,h,walls[id%walls.length],roof,0,c,s,id);
              extra.house(a,b,l,w,h,c,s,id);
            } else {
              (triangular?pitched:level).push(a,b,l,w,h,turn,roof);
              const room=pitch/2-Math.abs(across)-w/2;
              fronts.place(a,b,l,w,h,turn,id,triangular,side,room);
              if (id%7===0 && room>4) {
                const cx=a+c*l*.39+s*side*(.5*w+2.87);
                const cz=b-s*l*.39+c*side*(.5*w+2.87);
                if (!plan.read(cx,cz)) trees.push([cx,elevation,cz,2.65+id%6*.37]);
              }
              if (id%9===0 && !triangular) extra.house(a,b,l,w,h,c,s,5*id);
            }
            if (id%40===0) lights.lamp(a,b,'warm',.59,h+1.9);
          }
        }
      }
    }
  }
  const homes=houseMaterial(night),towers=cityMaterial(night);
  lowRise(ctx,homes,level,false);
  lowRise(ctx,homes,pitched,true);
  const geometry=lofts.geometry();
  if (geometry) {
    const m=new THREE.Mesh(geometry,towers);
    m.name='city offices'; m.position.y=elevation;
    m.castShadow=m.receiveShadow=true; group.add(m);
  }
  fronts.finish();
  extra.finish(group,elevation);
  return {business,houses:(level.length+pitched.length)/7,dispose(){homes.dispose();towers.dispose();}};
}
