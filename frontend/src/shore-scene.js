import {yardVehicle} from './yard-vehicles.js';
import {mooredFloatplane} from './floatplane.js';
import {apron, workshop, fabricationHall, freightDepot, portCrane, travellingGantry,
  utilityStation, waterTower, yardLamp} from './industrial-structures.js';
import {yardVessel} from './yard-vessel.js';
import {laserSite, samBattery} from './defence-sites.js';
import * as THREE from 'three';

const tau = 2 * Math.PI;
const iron = 0x39454a, rubber = 0x232b2e, zinc = 0x98a4a2, ivory = 0xe2dbbe;
const pine = 0x966d46, ochre = 0xd89832, rust = 0x994632;
const maroon = 0x983145, canvas = 0xf1e9d6;
const both = [-1, 1];
const vector = p => new THREE.Vector3(...p);
const surface={slab:1,road:3,lane:4,marking:5,concrete:6,ground:7,gravel:8,track:9,ruts:10,rock:11};

// Ground colours of each site, as linear RGB: living and sun-dried grass,
// bare soil, beach, and the rock of cut banks. `bare` is the share of open
// soil and `beach` the height the sand reaches above the water.
const palettes={
  yard:{grass:[.082,.108,.062],straw:[.2,.185,.105],earth:[.2,.165,.11],sand:[.3,.27,.2],rock:[.2,.19,.17],bare:.2,beach:.12},
  solar:{grass:[.1,.125,.06],straw:[.25,.215,.115],earth:[.27,.205,.125],sand:[.47,.41,.29],rock:[.22,.205,.18],bare:.14,beach:.15},
  wind:{grass:[.066,.118,.052],straw:[.16,.19,.085],earth:[.19,.153,.091],sand:[.43,.385,.28],rock:[.2,.19,.172],bare:.34,beach:.13},
  sam:{grass:[.07,.104,.05],straw:[.19,.165,.08],earth:[.3,.158,.088],sand:[.4,.33,.22],rock:[.23,.2,.17],bare:.03,beach:.14},
  laser:{grass:[.085,.115,.06],straw:[.21,.2,.11],earth:[.22,.18,.12],sand:[.31,.275,.21],rock:[.2,.195,.18],bare:.22,beach:.15}
};
const glsl=c=>'vec3('+c.map(v=>v.toFixed(3)).join(',')+')';

// Project grit on each face in model space, so the grain stays put during
// the orbit. Render damp concrete and salt streaks below the coping stones.
// Natural ground is shaded from its position alone: turf, soil and beach
// follow the height above the water, and gravel or a track laid on top
// fades into that ground along the edges marked soft in `shoreEdge`.
function paint(theme='yard') {
  const land=palettes[theme] ?? palettes.yard;
  const material = new THREE.MeshStandardMaterial({
    vertexColors:true, side:THREE.DoubleSide, roughness:.74
  });
  // The colours are written into the program, so each site needs its own.
  material.customProgramCacheKey=()=>'shore-'+theme;
  material.onBeforeCompile = shader => {
    const inputs = 'varying vec3 shoreUV;\nvarying vec2 shoreFinish;\nvarying vec3 shoreAt;\nvarying vec2 shoreSoft;\n';
    shader.vertexShader = 'attribute float shoreKind;\nattribute vec2 shoreEdge;\n' + inputs + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      shoreFinish = vec2(abs(normal.y),shoreKind);
      shoreAt = position;
      shoreSoft = shoreEdge;`);
    shader.fragmentShader = inputs + `
      float fleck(vec2 q) {
        vec3 r=fract(q.xyx*vec3(.1131,.1217,.1061));
        r+=dot(r,r.zxy+17.73);
        return fract((r.x+r.y)*r.z);
      }
      float mottling(vec2 p) {
        vec2 i=floor(p), f=smoothstep(0.,1.,fract(p));
        return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
                   mix(fleck(i+vec2(0,1)),fleck(i+1.),f.x),f.y)-.5;
      }
      // Turf with drifts of dry grass and worn soil. Sand below the strand
      // line darkens where it is wet. Cut banks and armoured slopes show rock.
      vec3 terrain(vec2 q,float y,float up,float field,float mid,float stone,float grit) {
        float dry=smoothstep(-.23,.34,field+.15*mid+.11*stone);
        vec3 turf=mix(${glsl(land.grass)},${glsl(land.straw)},dry);
        turf*=1.+.42*mottling(q*31.)*(1.-.5*dry)+.2*stone;
        float bare=smoothstep(.0,.16,mottling(q*.61+7.3)+.25*mid+.12*stone-.5+${land.bare.toFixed(3)});
        vec3 soil=${glsl(land.earth)}*(1.+.2*mid+.3*stone+.2*grit);
        vec3 ground=mix(turf,soil,bare);
        float h=y+.04*field+.022*mid+.012*stone;
        float beach=1.-smoothstep(${(land.beach-.045).toFixed(3)},${(land.beach+.025).toFixed(3)},h);
        vec3 sand=${glsl(land.sand)}*(1.+.1*mid+.14*stone+.2*grit);
        float wrack=(1.-smoothstep(.0,.013,abs(h-${(land.beach*.6).toFixed(3)})))*smoothstep(-.15,.2,mid);
        sand*=1.-.3*wrack;
        ground=mix(ground,sand,beach);
        // Tipped stone reads as rubble: strong contrast from block to block.
        float steep=1.-smoothstep(.84,.965,up);
        ground=mix(ground,${glsl(land.rock)}*(1.+.75*stone+.4*mid+.3*grit),steep*(1.-.2*beach));
        return ground*mix(.56,1.,smoothstep(.012,.085,h));
      }
    ` + shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      int kind=int(shoreFinish.y+.5);
      bool natural=kind>=${surface.ground} && kind<=${surface.ruts};
      vec2 uvShore = natural ? shoreAt.xz : shoreUV.xy;
      float patches=mottling(uvShore*3.7);
      float pixelSpan=length(fwidth(uvShore));
      float detail=1.-smoothstep(.004,.015,pixelSpan);
      float grit=mottling(uvShore*185.)*detail;
      float wet=1.-smoothstep(.055,.21,shoreUV.z+.065*patches+.018*grit);
      float wear;
      if(kind!=0) {
        // World-aligned layers cross the old slab edges. Fade fine aggregate
        // with pixel footprint, keeping broad patches visible at a distance.
        float broad=mottling(uvShore*1.13);
        float mid=mottling(uvShore*11.7);
        float stone=mottling(uvShore*43.)*(1.-smoothstep(.012,.044,pixelSpan));
        float field=.55*broad+.27*patches+.18*mid;
        float stain=smoothstep(.105,.31,field+.16*stone+.08*grit);
        wear=.19*mid+.22*stone-.25*stain;
        wet=.37*stain;
        if(natural) {
          vec3 ground=terrain(uvShore,shoreAt.y,shoreFinish.x,field,mid,stone,grit);
          float inside=kind==${surface.ground} ? 0.
            : smoothstep(.1,.55,1.-shoreSoft.y+.3*mid+.22*stone+.16*broad);
          // Loose stone: single pebbles lighter and darker than the bed.
          vec3 laid=diffuseColor.rgb*(1.+.14*mid+.36*stone+.1*broad+.3*grit);
          if(kind>=${surface.track}) {
            // Two compacted wheel paths. A track across open ground keeps
            // a grown-over crown between them.
            float across=shoreSoft.x;
            float rut=1.-smoothstep(.02,.085,abs(abs(across+.03*broad)-.125)+.02*stone);
            laid*=1.-.27*rut;
            if(kind==${surface.track}) {
              float crown=(1.-smoothstep(.01,.07,abs(across)))*smoothstep(-.1,.3,mid+.6*broad);
              laid=mix(laid,ground,.4*crown);
            }
          }
          diffuseColor.rgb=mix(ground,laid,inside);
          wear=.1*mid;
          wet=.12*stain*inside;
          patches*=.5;
        } else if(kind==${surface.rock}) {
          // Armour stone: a dark wet band at the waterline and weed above it.
          float damp=1.-smoothstep(.03,.15,shoreUV.z+.05*patches);
          float weed=1.-smoothstep(.0,.05,abs(shoreUV.z-.07+.03*mid));
          diffuseColor.rgb*=1.+.3*mid+.3*stone;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.075,.04),.45*weed);
          wear=-.3*damp;
          wet=.7*damp;
        } else if(kind==${surface.road} || kind==${surface.lane}) {
          // Paired wheel paths follow the two lanes of a road or the single
          // lane of a drive. Abrasion fades along each stretch of road.
          float across=kind==${surface.road} ? abs(shoreSoft.x)-.293 : shoreSoft.x;
          float gap=abs(abs(across+.032*broad+.013*mid)-.133);
          float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
          float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
          wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
          wet+=.08*tracks;
        } else if(kind==${surface.marking}) {
          float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.093,.087),.13+.77*bare);
        } else if(kind==${surface.slab}) {
          // Chips along the joints catch moisture on the concrete apron.
          vec2 size=vec2(.85,.8125);
          vec2 cell=fract((uvShore-vec2(0.,2.5))/size);
          vec2 edge=min(cell,1.-cell)*size;
          float joint=1.-smoothstep(.001,.016,min(edge.x,edge.y)+.012*stone+.007*grit);
          wet+=.19*joint;
          wear+=.15*broad-.23*joint;
        }
        grit*=.52;
      } else {
        // Sheet weathering. Separate roof bleaching and long rust runs on
        // vertical steel. Broader oxidation survives zooming out.
        float fine=1.-smoothstep(.012,.04,pixelSpan);
        float runs=mottling(uvShore*vec2(54.,5.8)) * fine;
        float salt=4.*wet*(1.-wet)*smoothstep(-.18,.33,runs+.3*grit);
        float ox=mottling(uvShore*vec2(22.,3.1))+.38*runs+.16*grit;
        float roof=smoothstep(.67,.94,shoreFinish.x);
        float bleach=mottling(uvShore*vec2(15.,9.));
        float rust=smoothstep(.24,.59,ox+.42*patches);
        rust*=mix(.65,.23,roof)*smoothstep(.029,.219,dot(diffuseColor.rgb,vec3(.24,.59,.17)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.173,.074,.035),rust);
        diffuseColor.rgb+=vec3(.056,.054,.05)*salt;
        wear=mix(.29*runs-.12*rust,.36*bleach-.16*rust,roof);
        roughnessFactor-=roof*.13;
      }
      vec3 worn=diffuseColor.rgb*max(.15,1.+.28*patches+wear+.35*grit-.5*wet);
      diffuseColor.rgb=mix(worn,vec3(dot(worn,vec3(.24,.60,.16))),.14);
      roughnessFactor=clamp(roughnessFactor+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.);
    `);
  };
  return material;
}

// Bake the small fittings and repeated structural elements into one indexed
// mesh per finish. Independent corners preserve crisp folds on painted sheet.
function batch() {
  const vertices = [], colors = [], indices = [];
  const finishes = [], soft = [];
  const tint = new THREE.Color();
  const sharedNormals = new Map();
  function face(color, a,b,c,d) {
    const start=vertices.length/3;
    tint.set(color);
    for (const point of d ? [a,b,c,d] : [a,b,c]) {
      vertices.push(...point);
      colors.push(tint.r,tint.g,tint.b);
    }
    indices.push(start,start+1,start+2);
    if (d) indices.push(start,start+2,start+3);
  }
  // Smooth only explicitly shared corners. Adjacent painted planks keep
  // separate colours, while reflections follow the continuous hull curve.
  function smoothFace(color,...points) {
    const start=vertices.length/3;
    face(color,...points);
    points.forEach((point,i)=>{
      if(!sharedNormals.has(point))sharedNormals.set(point,[]);
      sharedNormals.get(point).push(start+i);
    });
  }
  function bridge(color, a,b) {
    a.forEach((p,i)=>{
      const j=(i+1)%a.length;
      face(color,p,a[j],b[j],b[i]);
    });
  }
  function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const rotate = rx || ry || rz ? new THREE.Euler(rx,ry,rz,'YXZ') : null;
    function corner(i,j,k) {
      const p = new THREE.Vector3(i*w/2,j*h/2,k*d/2);
      if (rotate) p.applyEuler(rotate);
      return [x+p.x,y+p.y,z+p.z];
    }
    const [a,b] = both.map(j=>[corner(-1,j,-1),corner(-1,j,1),corner(1,j,1),corner(1,j,-1)]);
    bridge(color,a,b);
    face(color,...a.reverse());
    face(color,...b);
  }
  function rod(color, a,b,r,top=r,n=8) {
    const axis=vector(b).sub(vector(a)).normalize();
    const u=vector(Math.abs(axis.y)>.9 ? [1,0,0] : [0,1,0]).cross(axis).normalize();
    const v=axis.clone().cross(u), base=[], end=[];
    for(let i=0;i<n;i++){
      const angle=i*tau/n;
      const ray=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
      base.push(vector(a).addScaledVector(ray,r).toArray());
      end.push(vector(b).addScaledVector(ray,top).toArray());
    }
    bridge(color,base,end);
    for(let i=2;i<n;i++){
      face(color,base[0],base[i],base[i-1]);
      face(color,end[0],end[i-1],end[i]);
    }
  }
  function mesh(name,material) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(finishes.length){
      const kinds=new Uint8Array(vertices.length/3);
      for(const [first,kind,count] of finishes)kinds.fill(kind,first,first+count);
      geo.setAttribute('shoreKind',new THREE.BufferAttribute(kinds,1));
      const edges=new Float32Array(vertices.length/3*2);
      for(const [first,values] of soft)edges.set(values,first*2);
      geo.setAttribute('shoreEdge',new THREE.BufferAttribute(edges,2));
    }
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const normal=geo.attributes.normal, mean=new THREE.Vector3(), sample=new THREE.Vector3();
    for(const corners of sharedNormals.values()){
      mean.set(0,0,0);
      for(const i of corners)mean.add(sample.fromBufferAttribute(normal,i));
      mean.normalize();
      for(const i of corners)normal.setXYZ(i,mean.x,mean.y,mean.z);
    }
    const result=new THREE.Mesh(geo,material);
    result.name=name;
    result.castShadow=result.receiveShadow=!material.isMeshBasicMaterial;
    return result;
  }
  function strip(color,x,y,z,w,d,kind=0) {
    if(kind)finishes.push([vertices.length/3,kind,4]);
    face(color,[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]);
  }
  // Everything `build` adds takes one surface finish.
  function finished(kind,build) {
    const first=vertices.length/3;
    build();
    finishes.push([first,kind,vertices.length/3-first]);
  }
  // A flat triangle or quad in one finish, turned to face up. Each corner
  // may carry [distance across a track, 1 on a soft edge and 0 inside].
  function patch(color,kind,points,edges) {
    const [a,b,c]=points;
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(up<0){
      points=[...points].reverse();
      edges=edges && [...edges].reverse();
    }
    const first=vertices.length/3;
    finishes.push([first,kind,points.length]);
    if(edges)soft.push([first,edges.flat()]);
    face(color,...points);
  }
  // Rolling ground: corners shared by reference shade as one surface.
  function sward(color,kind,...points) {
    finishes.push([vertices.length/3,kind,points.length]);
    smoothFace(color,...points);
  }
  return {face,smoothFace,bridge,box,rod,mesh,strip,finished,patch,sward};
}

// Soft grounding remains visible under overcast skies and beyond the
// directional light's shadow camera. Feather each ellipse to zero opacity.
function groundPatches(light=false) {
  const points=[],rgba=[],index=[];
  const tint=light ? [1,.61,.28] : [.008,.015,.021];
  function shade(x,z,rx,rz,alpha=.5,y=apron+.004) {
    const center=points.length/3;
    points.push(x,y,z);
    rgba.push(...tint,alpha);
    for(let i=0;i<20;i++){
      points.push(x+rx*Math.cos(tau*i/20),y,z+rz*Math.sin(tau*i/20));
      rgba.push(...tint,0);
      index.push(center,center+1+(i+1)%20,center+1+i);
    }
  }
  function mesh() {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
    geometry.setIndex(index);
    const result=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
      vertexColors:true, transparent:true, depthWrite:false,
      blending:light ? THREE.AdditiveBlending : THREE.NormalBlending
    }));
    result.name=light ? 'Apron light' : 'Contact shadows';
    if(light) result.renderOrder=1;
    return result;
  }
  return {shade,mesh};
}

// A single white tape near the hoist repeats the roof and van livery.
// Model the ripples in the cloth itself to keep its shadow in step on seek.
function reliefPennant({group,rod,shade},x,z,height,width) {
  const top=apron+height;
  shade(x,z,.143,.143);
  rod(iron,[x,apron,z],[x,apron+.085,z],.075,.042);
  rod(zinc,[x,apron+.07,z],[x,top,z],.019,.011);
  rod(ochre,[x,top,z],[x,top+.033,z],.022,.017);
  const cloth=batch();
  for(let i=0;i<14;i++){
    const u=i/14, v=(i+1)/14;
    cloth.face(i===3 || i===4 ? canvas : maroon,[u,0,0],[v,0,0],[v,1,0],[u,1,0]);
  }
  const mesh=cloth.mesh('Relief pennant',new THREE.MeshStandardMaterial({
    side:THREE.DoubleSide,vertexColors:true,roughness:1
  }));
  mesh.position.set(x,top-.024,z);
  mesh.scale.setScalar(width);
  const geo=mesh.geometry;
  geo.setAttribute('pattern',geo.attributes.position.clone());
  geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  geo.boundingSphere=new THREE.Sphere(vector([.5,-.25,.15]),.73);
  group.add(mesh);
}

function wavePennant(geo,t) {
  const {position,pattern}=geo.attributes;
  for(let i=0;i<position.count;i++){
    const u=pattern.getX(i), v=pattern.getY(i);
    const phase=u*9-t*4+.55*v;
    position.setXYZ(i,.91*u,-v*(.52-.21*u)-.08*u+.045*u*Math.cos(phase),
      u*(.27+.12*Math.sin(phase)+.06*Math.sin(phase*1.8)));
  }
  position.needsUpdate=true;
  geo.computeVertexNormals();
}

function reliefPallet({box,shade},x,z) {
  shade(x,z,.42,.35,.69);
  for(const s of both) box(pine,x+s*.136,apron+.029,z,.056,.055,.37);
  for(let i=0;i<5;i++) box(0xbb9169,x,apron+.064,z+(i-2)*.077,.461,.021,.067);
  // Two layers of canvas-wrapped cartons held down by webbing.
  for(const a of both)for(const b of both)for(let level=0;level<2;level++)
    box(level ? canvas : 0xc7b993,x+a*.109,apron+.132+level*.119,z+b*.087,.211,.115,.169);
  for(const s of both) box(maroon,x+s*.123,apron+.192,z,.035,.249,.352);
  box(ochre,x,apron+.317,z,.105,.005,.062);
}

// Continue the industrial waterfront beyond the slip. The freight berth to
// the west shares its quay with the repair yard. The pier to the east stands
// across the basin that the slip launches into.
function portDistrict(ctx) {
  const {box,rod,face,shade,rand,strip}=ctx;
  const cargo=[0x783e32,0x536665,0x435964,0x8e533b,0x767972,0x2d514d,0xa09982];
  function stack(x,z,layers) {
    shade(x,z,1.12,.451,.8,.241);
    for(let k=0;k<layers;k++){
      const y=.443+k*.409;
      const color=cargo[Math.floor(rand()*cargo.length)];
      const rim=new THREE.Color(color).multiplyScalar(.61);
      box(color,x,y,z,1.777,.397,.37);
      // Give the top corrugations and recessed side walls different values.
      for(let j=-7;j<=7;j++){
        const u=x+j*.111;
        if(k===layers-1)strip(rim,u,y+.202,z,.023,.325);
        for(const s of both){
          const v=z+s*.188;
          face(rim,[u,y-.177,v],[u+.025,y-.177,v],[u+.025,y+.177,v],[u,y+.177,v]);
        }
      }
      for(const s of both){
        const end=x+s*.889;
        box(rim,end,y,z,.013,.41,.391);
        for(const side of both)box(zinc,end+s*.013,y,z+side*.054,.012,.343,.012);
        box(rim,x,y+.194,z+s*.191,1.788,.021,.014);
      }
      box(0xc0b69b,x+.642,y+.082,z+.193,.157,.083,.007);
    }
  }
  function block(x,z,n,rows) {
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++)
      stack(x+i*1.882,z-j*.457,1+Math.floor(rand()*3));
  }
  for(const [start,end,front,sides] of [[-13.8,-4.89,1.67,[-1]],[10.5,20,3.46,both]]){
    const width=end-start, x=(start+end)/2;
    box(0x555955,x,-.131,(front-4)/2,width,.714,front+4);
    strip(0x807f76,x,.234,(front-4)/2,width,front+4,surface.concrete);
    for(const s of sides){
      const u=x+s*(width/2-.109);
      box(0x99978b,u,.238,(front-4)/2,.218,.109,front+4);
      for(let v=front-.4;v>-4;v-=.868){
        box(rubber,u+s*.126,.111,v,.099,.372,.171);
        box(iron,u,.302,v,.172,.078,.159);
      }
      strip(0xb6aa85,u-s*.513,.239,(front-4)/2,.032,front+3.88,surface.marking);
    }
    for(let i=0;i<width-.2;i+=.68){
      const u=start+i+.305;
      box(0xa09b8c,u,.216,front,.671,.096,.225);
      box(rubber,u,.097,front+.129,.17,.314,.096);
      if(i%2<.68)rod(iron,[u,.26,front],[u,.398,front],.052,.091);
    }
    for(let i=0;i<4;i++){
      const u=start+1.04+i*1.881;
      strip(0xa49572,u,.238,-1.46,.024,4.41,surface.marking);
      shade(u,-3.64,.294,.28,.68,.241);
    }
  }
  block(-11.83,-.074,3,3);
  block(-11.83,-2.023,3,3);
  block(12.55,1.598,4,4);
  block(12.55,-1.931,4,3);
  // Broad, joined storage sheds extend down the inland service road.
  for(const [x,z,w,d,h] of [[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],
    [11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]]){
    freightDepot(ctx,x,z,w,d,h);
  }
  strip(0x505453,0,.233,-11.04,37,1.381,surface.concrete);
  for(let i=-17;i<=17;i++)strip(0xc6b992,i,.236,-11.04,.472,.024,surface.marking);
  // Ribbed bulk storage tanks with weather caps and a connecting catwalk.
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=2.774+i*1.353,z=-7.115-j*1.499,top=j?3.276:2.799;
    shade(x,z,1.12,.941,.79,.239);
    rod(0x6a6b64,[x,.23,z],[x,.414,z],.658,.655,20);
    rod(j?0x939790:0xb2afa3,[x,.411,z],[x,top,z],.586,.586,24);
    for(let k=0;k<6;k++){
      const y=.468+(top-.517)*k/5;
      rod(0x717773,[x,y,z],[x,y+.034,z],.601,.601,24);
    }
    rod(0x828681,[x,top,z],[x,top+.231,z],.613,.126,24);
    rod(iron,[x,top+.227,z],[x,top+.349,z],.119,.106,12);
    for(const s of both)box(iron,x+s*.085,top/2+.218,z+.593,.019,top-.145,.026);
    for(let k=.401;k<top;k+=.162)box(zinc,x,k,z+.599,.195,.023,.028);
    if(i===1){
      box(iron,x,top+.389,z,3.53,.082,.259);
      for(const s of both)box(0xb09057,x,top+.581,z+s*.124,3.54,.026,.022);
      for(let k=-4;k<=4;k++)for(const s of both)
        box(iron,x+k*.411,top+.489,z+s*.124,.016,.209,.019);
    }
  }
  portCrane(ctx,-5.921,.467);
  portCrane(ctx,17.4,2.379);
  yardVehicle(ctx,'handler',-6.592,-1.32,-.29);
  yardVehicle(ctx,'truck',13.06,-.914,-Math.PI/2);
  yardVehicle(ctx,'tanker',3.948,-5.143,Math.PI/2);
  yardLamp(ctx,-5.65,-3.698,-1);
  yardLamp(ctx,11.05,-3.735,-1);
  // The port road runs along the back of the harbour. Its wall is plain
  // between the berths.
  highway(ctx,Array.from({length:57},(_,i)=>[-21+i*.75,-4.85]));
  for(const wall of [[-21,-4,-13.8,-4,0,1],[3.4,-4,10.5,-4,0,1],[20,-4,21,-4,0,1],[-4.89,1.67,-3.4,1.67,0,1]])
    quayWall(ctx,wall);
  strip(0x807f76,-4.145,.234,-1.165,1.49,5.67,surface.concrete);
}

// ---- The shore. Land fills the inland side (-Z) and the sea lies towards
// +Z. Each site gives the height of its ground above the water at any point.
// The terrain mesh, the armour stone and the water's chart of the seabed are
// all taken from that one function, so foam and shallows follow the shore.
const level=.23;
const domain=[-21,-22,21,9], cell=.2;
const smooth=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u);};
const lerp=(a,b,u)=>a+(b-a)*u;

// Height `d` units inland of the waterline on a shore of the given slope,
// rounded over at the crest. A beach rises 1 in 6. Armour stone is steeper.
function bank(d,slope) {
  const h=d*slope, k=.035;
  return h<level-k ? Math.max(h,-.9) : h>level+k ? level : level-(level+k-h)**2/(4*k);
}
// A quay or seawall: level ground to the back of the wall, which stands in
// the last 0.3 units. Seaward the chart holds the distance from the face.
const quay=d=>d>=.3 ? level : d>0 ? level*d/.3 : Math.max(d,-.9);
// Distance inland of a coast drawn as z = coast(x), negative at sea. The
// coast is sampled once as a polyline. Only the stretch that could be
// nearer than the point straight up the beach is searched.
function inland(coast) {
  const first=-27, step=.1, count=541;
  const line=Float64Array.from({length:count},(_,i)=>coast(first+i*step));
  return (x,z)=>{
    const here=coast(x), reach=Math.min(3.4,Math.abs(here-z));
    let nearest=reach*reach;
    const from=Math.max(0,Math.floor((x-reach-first)/step)), to=Math.min(count-2,Math.ceil((x+reach-first)/step));
    for(let i=from;i<=to;i++){
      const ax=first+i*step-x, az=line[i]-z, uz=line[i+1]-line[i];
      const f=Math.min(1,Math.max(0,-(ax*step+az*uz)/(step*step+uz*uz)));
      nearest=Math.min(nearest,(ax+f*step)**2+(az+f*uz)**2);
    }
    return Math.sign(here-z)*Math.sqrt(nearest);
  };
}
// Distance inside a rectangle, negative outside.
function within(x,z,[x0,z0,x1,z1]) {
  const dx=Math.max(x0-x,x-x1), dz=Math.max(z0-z,z-z1);
  return dx<0 && dz<0 ? -Math.max(dx,dz) : -Math.hypot(Math.max(dx,0),Math.max(dz,0));
}
// Low wooded hills behind the coast road.
function hills(x,z,start) {
  const rise=smooth(start,start-5,z);
  if(!rise)return 0;
  const swell=.6+.4*Math.sin(.29*x+1.7)*Math.cos(.21*z+.6)+.22*Math.sin(.71*x-.4*z);
  return 1.3*rise*Math.max(0,swell);
}

const harbour=[[-23,-24,23,-4],[-13.8,-24,-3.4,1.67],[-3.4,-24,3.4,2.5],[10.5,-24,20,3.46]];
const shores={
  // Haikou: straight quays on a harbour. The repair quay continues the
  // freight berth to the west. The slip launches into the basin to the east.
  yard:{
    road:()=>-4.85,
    height(x,z) {
      let inside=-9;
      for(const q of harbour)inside=Math.max(inside,within(x,z,q));
      return quay(inside);
    },
    ramp:(x,z)=>x>3.4 && x<6.3 && Math.abs(z)<.8 ? .264-.21*(x-3.29) : undefined,
    walls:[[-21,-4,-13.8,-4,0,1],[-13.8,-4,-13.8,1.67,-1,0],[-13.8,1.67,-3.4,1.67,0,1],[-3.4,1.67,-3.4,2.5,-1,0],
      [-3.4,2.5,3.4,2.5,0,1],[3.4,2.5,3.4,-4,1,0],[3.4,-4,10.5,-4,0,1],[10.5,-4,10.5,3.46,-1,0],
      [10.5,3.46,20,3.46,0,1],[20,3.46,20,-4,1,0],[20,-4,21,-4,0,1]]
  },
  // Yangjiang: a field levelled behind a sandy beach. A cove to the west
  // shelters the floatplane. Its near bank is armoured where the jetty lands.
  solar:{
    road:x=>-5.95+.25*Math.sin(.21*x+.6),
    coast:inland(x=>{
      const east=4.05+.22*Math.sin(.45*x+.8)+.1*Math.sin(1.3*x)-1.3*smooth(10,17,x);
      const cove=-3.62+.1*Math.sin(1.1*x), west=1.3+.4*Math.sin(.4*x+1);
      return cove+(east-cove)*smooth(-3.62,-3.08,x)+(west-cove)*(1-smooth(-11.4,-9.6,x));
    }),
    height(x,z) {
      const rocky=smooth(-4.9,-4.2,x)*(1-smooth(2.3,3.1,z));
      return bank(this.coast(x,z),lerp(.17,.62,rocky))+hills(x,z,-10.4);
    },
    armour:[[-3.75,-4.15,-2.95,2.75,640,.09],[-4.8,-4.2,-3.7,-3.3,120,.09]],
    clear:[[-3.2,-4.9,8.9,2.7],[2.2,-6,3.6,-4]]
  },
  // Shantou: a grassy headland with a rocky foot between two sandy bays.
  wind:{
    road:x=>-5.4+.3*Math.sin(.19*x+.8),
    coast:inland(x=>-2.75+.5*Math.sin(.29*x+.5)+.28*Math.sin(.8*x+2.1)+1.1*smooth(8,17,Math.abs(x))),
    height(x,z) {
      const main=this.coast(x,z);
      const a=Math.atan2(z+1.25,x);
      const rim=1+.06*Math.sin(3*a+1.2)+.04*Math.sin(5*a+.4)+.022*Math.sin(9*a);
      const head=(rim-Math.hypot(x/4.95,(z+1.25)/5.05))*4.95;
      return Math.max(bank(main,.17),bank(head,.5))+hills(x,z,-9.9);
    },
    armour:[[-5.6,-2.2,5.6,4.4,1500,.15,-.12,.14]],
    clear:[[-2.9,-4.1,2.5,-2],[-2.9,-1.9,2.9,-.4],[-1,-.5,1,1.9],[-.3,-5,1.3,-4]]
  },
  // Sanya: a terrace cut into a low shore and faced with armour stone.
  sam:{
    road:x=>-5.6+.28*Math.sin(.23*x+2),
    coast:inland(x=>3.32+.14*Math.sin(.6*x+.4)+.3*Math.sin(.33*x)-2.3*smooth(5.8,9.6,x)
      -1.5*smooth(5.6,10,-x)+1.5*Math.exp(-(((x-14.5)/2.2)**2))),
    height(x,z) {
      const armoured=1-smooth(4.9,6.3,Math.abs(x));
      return bank(this.coast(x,z),lerp(.17,.62,armoured))+hills(x,z,-10.1);
    },
    armour:[[-6.2,2.4,6.2,3.75,1250,.092]],
    clear:[[-4,-3.7,4,3],[-1.1,-6,.6,-3.6]]
  },
  // Beihai: a compound on a walled point. Tidal sand runs away to the west
  // and the shore turns north behind the east wall.
  laser:{
    road:x=>-5.5+.3*Math.sin(.2*x+3.4),
    coast:inland(x=>lerp(2.3+.25*Math.sin(.5*x+2)-1.2*smooth(6,13,-x),-2.5+.35*Math.sin(.4*x),smooth(3.1,4.7,x))),
    height(x,z) {
      // Rubble is tipped against the foot of the seawall.
      const point=within(x,z,[-3.9,-24,3.75,2.7]), toe=point<0 ? .14+.55*point : -1;
      return Math.max(bank(this.coast(x,z),.17),quay(point),toe)+hills(x,z,-10);
    },
    walls:[[-3.9,1.7,-3.9,2.7,-1,0],[-3.9,2.7,3.75,2.7,0,1],[3.75,2.7,3.75,-1,1,0]],
    faces:[],
    armour:[[-4.25,2.68,4.1,3.02,380,.09,-.09,.16],[3.73,-.8,4.07,2.9,300,.09,-.09,.16],[-4.27,1.9,-3.88,2.9,70,.09,-.09,.16]],
    clear:[[-3.5,-3.6,3.45,2.5],[-3.4,-6,-2.3,-3.5]]
  }
};

// Chart the bed for the water shader. Red holds the height of the ground
// from 1 below the water to 0.28 above, green the distance to the nearest
// wall face up to 1.65, and blue fades from 0 at a wall to 1 on open shore.
const charts=new Map();
export function shoreline(theme) {
  if(charts.has(theme))return charts.get(theme);
  const shore=shores[theme] ?? shores.yard;
  const [x0,z0,x1,z1]=domain, walls=shore.walls ?? [], faces=shore.faces ?? walls;
  const columns=Math.round((x1-x0)/cell), rows=Math.round((z1-z0)/cell);
  const data=new Uint8Array(columns*rows*4);
  const byte=v=>Math.round(255*Math.min(1,Math.max(0,v)));
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const x=x0+(i+.5)*cell, z=z0+(j+.5)*cell, k=4*(j*columns+i);
    const ramp=shore.ramp?.(x,z), bed=ramp ?? shore.height(x,z);
    let gap=9;
    // Level ground behind a wall needs no distance from its face.
    if(bed<level-.001)for(const [ax,az,bx,bz] of faces){
      const ux=bx-ax, uz=bz-az;
      const f=Math.min(1,Math.max(0,((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz)));
      gap=Math.min(gap,Math.hypot(x-ax-f*ux,z-az-f*uz));
    }
    // A launching ramp shelves like a beach between its cheek walls, with
    // concrete and not pale sand under the water.
    data[k]=byte((bed+1)/1.28);
    data[k+1]=byte(ramp===undefined ? gap/1.65 : 1);
    data[k+2]=byte(ramp===undefined ? smooth(.5,1.7,gap) : .16);
    data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,columns,rows,THREE.RGBAFormat);
  map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  const chart={theme,map,box:domain,walls,height:(x,z)=>shore.height(x,z),road:shore.road,armour:shore.armour ?? [],clear:shore.clear ?? []};
  charts.set(theme,chart);
  return chart;
}

// The terrain: a grid that is fine around the site and coarse beyond it.
// Cells wholly under water are left out.
function landscape({sward,face,finished},shore) {
  const axis=(from,to,near)=>{
    const stops=[];
    for(let v=from;v<to-1e-6;v+=Math.abs(v+.01)<near ? .25 : Math.abs(v+.01)<near+3 ? .5 : 1)stops.push(v);
    return [...stops,to];
  };
  const [x0,z0,x1,z1]=domain;
  const xs=axis(x0,x1,7), zs=axis(z0,z1,6.5);
  const grid=zs.map(z=>xs.map(x=>[x,shore.height(x,z),z]));
  const tint=new THREE.Color(...palettes[shore.theme].straw);
  for(let j=0;j+1<zs.length;j++)for(let i=0;i+1<xs.length;i++){
    const corners=[grid[j][i],grid[j+1][i],grid[j+1][i+1],grid[j][i+1]];
    if(corners.some(p=>p[1]>-.3))sward(tint,surface.ground,...corners);
  }
  // Close the cut edges of the model down to the seabed.
  const skirt=(a,b)=>{
    if(a[1]>-.3 || b[1]>-.3)face(tint,a,b,[b[0],-.6,b[2]],[a[0],-.6,a[2]]);
  };
  finished(surface.ground,()=>{
    for(let i=0;i+1<xs.length;i++)skirt(grid[0][i],grid[0][i+1]);
    for(let j=0;j+1<zs.length;j++)for(const row of [0,xs.length-1])skirt(grid[j][row],grid[j+1][row]);
  });
}

// Irregular wave-worn boulder with a buried base and a slanted crown.
function boulder({bridge,face},x,y,z,r,rand,color) {
  const phase=rand()*tau, slope=rand()-.5, rise=r*(.53+rand()*.37);
  const base=[],rim=[];
  for(let k=0;k<5;k++){
    const a=phase+tau*k/5,dx=r*Math.cos(a),dz=r*Math.sin(a);
    base.push([x+dx*.8,y-.1-r*.4,z+dz*.85]);
    rim.push([x+dx*.58+r*slope*.3,y+rise*.8+dx*slope*.36,z+dz*.64]);
  }
  bridge(color,rim,base);
  for(let k=0;k<5;k++) face(color,rim[(k+1)%5],rim[k],[x+r*slope*.2,y+rise,z]);
}

// Armour stone tipped along the stretches of shore each site lists as
// [x0, z0, x1, z1, tries, size, lowest, highest]. A stone lands only where
// the ground is within reach of the water.
function armour(ctx,shore) {
  let seed=40961;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.finished(surface.rock,()=>{
    for(const [x0,z0,x1,z1,tries,size,low=-.1,high=.2] of shore.armour)for(let i=0;i<tries;i++){
      const x=lerp(x0,x1,rand()), z=lerp(z0,z1,rand()), r=size*(.6+.8*rand());
      const h=shore.height(x,z), tone=.82+.36*rand();
      if(h<low || h>high)continue;
      const color=new THREE.Color(i%3 ? 0x797568 : 0x5b605d).multiplyScalar(tone);
      boulder(ctx,x,Math.max(h,-.06),z,r,rand,color);
    }
  });
}

// A quay or seawall along one straight face: [ax, az, bx, bz, outward x, z].
// The body stands inside the land and carries a row of coping stones.
function quayWall({box,finished},[ax,az,bx,bz,ox,oz]) {
  const length=Math.hypot(bx-ax,bz-az), along=oz!==0;
  const x=(ax+bx)/2, z=(az+bz)/2;
  finished(surface.concrete,()=>
    box(0x6b6960,x-ox*.15,-.19,z-oz*.15,along ? length+.3 : .3,.842,along ? .3 : length+.3));
  const count=Math.max(1,Math.round(length/.43)), span=length/count;
  for(let i=0;i<count;i++){
    const f=(i+.5)/count, u=lerp(ax,bx,f)-ox*.075, v=lerp(az,bz,f)-oz*.075;
    box(i%2 ? 0xb7ad96 : 0xaea692,u,.236,v,along ? span-.008 : .15,.09,along ? .15 : span-.008);
  }
}

// A strip that follows a path. Roads keep the distance across in
// `shoreEdge` for their wheel paths. `soft` is the width of the margin
// that fades into the ground on either side.
function ribbon({patch},kind,color,path,width,y,{soft=0,closed=false}={}) {
  const n=path.length, half=width/2;
  const side=path.map((p,i)=>{
    const a=path[closed ? (i+n-1)%n : Math.max(0,i-1)], b=path[closed ? (i+1)%n : Math.min(n-1,i+1)];
    const dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz) || 1;
    return [-dz/l,dx/l];
  });
  const lanes=soft ? [-half,soft-half,half-soft,half] : [-half,half];
  const at=(i,u)=>[path[i][0]+side[i][0]*u,y,path[i][1]+side[i][1]*u];
  const edge=u=>[u,soft && Math.abs(u)>half-1e-9 ? 1 : 0];
  for(let i=0;i<(closed ? n : n-1);i++)for(let k=0;k+1<lanes.length;k++){
    const j=(i+1)%n, u=lanes[k], v=lanes[k+1];
    patch(color,kind,[at(i,v),at(j,v),at(j,u),at(i,u)],[edge(v),edge(v),edge(u),edge(u)]);
  }
}

// A patch of laid ground inside an outline, with a soft margin all round.
function spread({patch},kind,color,outline,y,soft=.3) {
  const n=outline.length;
  const centre=outline.reduce((c,p)=>[c[0]+p[0]/n,c[1]+p[1]/n],[0,0]);
  const inner=outline.map(([x,z])=>{
    const dx=centre[0]-x, dz=centre[1]-z, l=Math.hypot(dx,dz);
    const f=Math.min(.6,soft/l);
    return [x+dx*f,y,z+dz*f];
  });
  const middle=[centre[0],y,centre[1]];
  outline.forEach(([x,z],i)=>{
    const j=(i+1)%n;
    if(soft)patch(color,kind,[[x,y,z],[outline[j][0],y,outline[j][1]],inner[j],inner[i]],[[0,1],[0,1],[0,0],[0,0]]);
    patch(color,kind,[middle,inner[i],inner[j]]);
  });
}
// The outline of a rounded plot, with an uneven edge where `wobble` is set.
function plot(x0,z0,x1,z1,round=.5,wobble=0) {
  const points=[], w=(x1-x0)/2, d=(z1-z0)/2, r=Math.min(round,w,d);
  const count=Math.max(12,Math.round((w+d)*2.2));
  for(let i=0;i<count;i++){
    const a=tau*i/count, c=Math.cos(a), s=Math.sin(a);
    // A superellipse keeps the sides straight and turns the corners.
    const power=2/(1+4*(1-r/Math.min(w,d)));
    const f=1+wobble*(Math.sin(3*a+x0)+.6*Math.sin(7*a+z0));
    points.push([(x0+x1)/2+w*Math.sign(c)*Math.abs(c)**power*f,(z0+z1)/2+d*Math.sign(s)*Math.abs(s)**power*f]);
  }
  return points;
}

// Wire mesh between fence posts, kept apart from the painted batch so it
// can be seen through and casts no solid shadow.
function fencing() {
  const points=[],wire=[],index=[];
  function panel(a,b,low,high) {
    const n=points.length/3, length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    points.push(a[0],low,a[1],b[0],low,b[1],b[0],high,b[1],a[0],high,a[1]);
    wire.push(0,0,length,0,length,high-low,0,high-low);
    index.push(n,n+1,n+2,n,n+2,n+3);
  }
  function mesh() {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('wire',new THREE.Float32BufferAttribute(wire,2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({color:0xa9b2af,transparent:true,depthWrite:false,
      side:THREE.DoubleSide,roughness:.5,metalness:.35});
    // Diamond mesh close up. Once the wires are finer than a pixel the
    // panel settles to their average cover.
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec2 wire;\nvarying vec2 wireAt;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nwireAt=wire;');
      shader.fragmentShader='varying vec2 wireAt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 lattice=vec2(wireAt.x+wireAt.y,wireAt.x-wireAt.y)*44.;
        vec2 span=max(fwidth(lattice),vec2(.0001));
        vec2 strand=1.-smoothstep(vec2(.08),vec2(.08)+span,abs(fract(lattice)-.5));
        float cover=mix(max(strand.x,strand.y),.3,smoothstep(.25,.8,max(span.x,span.y)));
        diffuseColor.a*=.92*cover;`);
    };
    const result=new THREE.Mesh(geometry,material);
    result.name='Perimeter fence';
    return result;
  }
  return {panel,mesh,count:()=>index.length};
}

// Chain-link fence along a path: posts every 3 m or so, a top rail and mesh.
function fence({box,wire},path,height=.36) {
  const steel=0x7f8a88;
  for(let i=0;i+1<path.length;i++){
    const a=path[i], b=path[i+1], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const bays=Math.max(1,Math.round(length/.44));
    for(let k=i ? 1 : 0;k<=bays;k++){
      const f=k/bays;
      box(steel,lerp(a[0],b[0],f),level+height/2+.01,lerp(a[1],b[1],f),.022,height+.02,.022);
    }
    box(steel,(a[0]+b[0])/2,level+height,(a[1]+b[1])/2,.014,.014,length,0,Math.atan2(b[0]-a[0],b[1]-a[1]));
    wire.panel(a,b,level,level+height);
  }
}

// A double gate standing open between two posts, the leaves swung inwards.
function gate({box,rod,wire,shade},a,b,inward,height=.36) {
  const span=Math.hypot(b[0]-a[0],b[1]-a[1])/2;
  for(const [post,other] of [[a,b],[b,a]]){
    const ux=(other[0]-post[0])/(2*span), uz=(other[1]-post[1])/(2*span);
    // Each leaf stands a little short of square to the opening.
    const end=[post[0]+span*(.26*ux+.96*inward[0]),post[1]+span*(.26*uz+.96*inward[1])];
    box(0x4c5759,post[0],level+height/2+.03,post[1],.04,height+.06,.04);
    shade(post[0],post[1],.07,.07,.5);
    for(const y of [level+.03,level+height])
      rod(0x7f8a88,[post[0],y,post[1]],[end[0],y,end[1]],.008,.008,4);
    rod(0x7f8a88,[end[0],level+.02,end[1]],[end[0],level+height,end[1]],.009,.009,4);
    wire.panel(post,end,level+.03,level+height);
  }
}

// A sentry hut beside a gate: rendered block, an overhanging roof, a window
// to the road and a lamp over the door.
function sentry({box,shade,lamps,glow},x,z) {
  shade(x,z,.26,.26,.7);
  box(0xb8b3a1,x,apron+.14,z,.24,.28,.24);
  box(iron,x,apron+.02,z,.25,.04,.25);
  box(0x4d5a52,x,apron+.295,z,.32,.03,.32);
  box(0x244555,x,apron+.19,z-.122,.14,.09,.008);
  box(0x983145,x+.05,apron+.11,z+.122,.09,.2,.008);
  lamps.box(0xffcd82,x+.05,apron+.245,z+.13,.07,.02,.02);
  glow(x+.05,z+.25,.22,.24,.2);
}

// A two-lane road with a concrete shoulder, a broken centre line and a
// solid line along each edge.
function highway(ctx,path) {
  ribbon(ctx,surface.concrete,0x878579,path,1.51,.232);
  ribbon(ctx,surface.road,0x555957,path,1.21,.235);
  for(const s of both)
    ribbon(ctx,surface.marking,0xbdb8a3,path.map(([x,z],i)=>{
      const [ax,az]=path[Math.max(0,i-1)], [bx,bz]=path[Math.min(path.length-1,i+1)];
      const l=Math.hypot(bx-ax,bz-az);
      return [x-s*.54*(bz-az)/l,z+s*.54*(bx-ax)/l];
    }),.025,.238);
  for(let i=0;i+1<path.length;i++){
    const [ax,az]=path[i], [bx,bz]=path[i+1];
    ribbon(ctx,surface.marking,ivory,[[lerp(ax,bx,.3),lerp(az,bz,.3)],[lerp(ax,bx,.7),lerp(az,bz,.7)]],.027,.238);
  }
}

// A gravel track across open ground, or an asphalt drive when `sealed`.
function track(ctx,path,width=.5,sealed=false,y=.2355) {
  if(sealed)ribbon(ctx,surface.lane,0x595e5e,path,width,y);
  else ribbon(ctx,surface.track,0xa59a7e,path,width,.2345,{soft:Math.min(.16,width*.3)});
}

// Points along a smooth curve through the given corners.
function sweep(corners,step=.35) {
  const path=[];
  for(let i=0;i+1<corners.length;i++){
    const p=[corners[Math.max(0,i-1)],corners[i],corners[i+1],corners[Math.min(corners.length-1,i+2)]];
    const count=Math.max(1,Math.round(Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/step));
    for(let k=0;k<count;k++){
      const u=k/count;
      path.push([0,1].map(c=>.5*(2*p[1][c]+(p[2][c]-p[0][c])*u+(2*p[0][c]-5*p[1][c]+4*p[2][c]-p[3][c])*u*u
        +(3*p[1][c]-p[0][c]-3*p[2][c]+p[3][c])*u*u*u)));
    }
  }
  return [...path,corners.at(-1)];
}

// A conifer of three drooping tiers.
function tree({rod,shade,face},x,y,z,h,i,detail) {
  const foliage=[0x30493d,0x40553f,0x364e42,0x506047,0x435d50];
  const lean=h*(detail()*.15-.044);
  const width=.22+detail()*.12;
  rod(0x544632,[x,y-.04,z],[x,y+.22+h*.26,z],.023+h*.012,.02,4);
  shade(x,z,h*width*1.4,h*width,.65,y+.003);
  // Offset, drooping branch tips break up the silhouette at each tier.
  const tint=new THREE.Color(foliage[i%foliage.length]);
  for(let j=0;j<3;j++) {
    const base=j*.239, r=h*width*(1-j*.216);
    const tip=[x+lean*(base+.52),y+.16+h*(base+.52),z];
    const core=[x+lean*base,y+.16+h*(base+.065),z];
    const branches=Array.from({length:8},(_,k)=>{
      const a=tau*(k/8+j*.19+i*.37), reach=r*(k%2 ? .57 : .87+detail()*.31);
      return [core[0]+reach*Math.cos(a),core[1]-h*detail()*.15,z+reach*Math.sin(a)];
    });
    const underside=tint.clone().multiplyScalar(.54);
    for(let k=0;k<8;k++){
      const p=branches[k],q=branches[(k+1)%8];
      face(tint,q,p,tip);
      face(underside,p,q,core);
    }
    tint.multiplyScalar(1.18);
  }
}

// A low, lumpy bush.
function bush({face},x,y,z,r,i,detail) {
  const tint=new THREE.Color([0x4a5d38,0x55653d,0x3f5636,0x62693f][i%4]).multiplyScalar(.85+.3*detail());
  const lit=tint.clone().multiplyScalar(1.28);
  const ring=(scale,h)=>Array.from({length:6},(_,k)=>{
    const a=tau*(k/6+i*.13), reach=r*scale*(.75+.5*detail());
    return [x+reach*Math.cos(a),y+h*(.8+.4*detail()),z+reach*Math.sin(a)];
  });
  const foot=ring(1,0).map(p=>[p[0],y-.02,p[2]]), waist=ring(.72,r*.7), top=[x+r*.3*(detail()-.5),y+r*1.05,z];
  for(let k=0;k<6;k++){
    const j=(k+1)%6;
    face(tint,foot[k],foot[j],waist[j],waist[k]);
    face(lit,waist[k],waist[j],top);
  }
}

// Behind every site but the harbour: the coast road, a line of workshops
// with paved doorways, and woods on the hills. `clear` lists the plots
// [x0, z0, x1, z1] where bushes must not grow.
function hinterland(ctx,theme,clear=[]) {
  const {strip,rand,shore}=ctx;
  const line=shore.road;
  highway(ctx,Array.from({length:57},(_,i)=>[-21+i*.75,line(-21+i*.75)]));
  yardVehicle(ctx,'truck',theme==='solar' ? 5.2 : 3.38,line(theme==='solar' ? 5.2 : 3.38)+.283,-Math.PI/2);
  for(let i=-4;i<=4;i++) {
    const x=i*3.99, verge=line(x)-.76, z=verge-1.4-rand(), w=2.3+rand();
    const front=z+.8;
    const height=.65+rand()*.45;
    if(theme==='wind' && i===-1){
      waterTower(ctx,x,z);
      yardVehicle(ctx,'tanker',x,verge-.38,Math.PI/2);
      continue;
    }
    strip(0x89877d,x-w*.11,.234,(front+verge)/2+.04,w*.76,verge-front+.08,surface.concrete);
    workshop(ctx,x,z,w,1.6,height,
      i%2 ? 0x87776a : 0xa29e87,i%3 ? 0x556369 : 0x8e5144);
  }
  // Keep branch variation independent of the layout seed used by the yard.
  let seed=7231;
  const detail=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<170;i++) {
    const x=rand()*40-20,z=line(x)-3.9-rand()*10.5,h=.45+rand()*1.67;
    tree(ctx,x,shore.height(x,z),z,h,i,detail);
  }
  // Bushes and the odd tree on open ground between the road and the shore.
  const open=(x,z)=>shore.height(x,z)>level-.005 && Math.abs(z-line(x))>1.1
    && !clear.some(([x0,z0,x1,z1])=>x>x0 && x<x1 && z>z0 && z<z1);
  for(let i=0;i<300;i++) {
    const x=rand()*40-20, z=line(x)-1+rand()*9.5, grown=rand()<.1, size=rand();
    if(!open(x,z))continue;
    if(grown)tree(ctx,x,level,z,.45+size*.75,i,detail);
    else bush(ctx,x,level,z,.06+size*.09,i,detail);
  }
}

function stores({box,rod,shade},x,z) {
  shade(x,z,.65,.46,.65);
  for(let i=0;i<6;i++)box(pine,x-.173,.305,z+(i-2.5)*.071,.422,.13,.062);
  box(0xb88b53,x-.173,.462,z,.394,.205,.357);
  for(const s of both)box(iron,x-.173+s*.13,.465,z,.021,.213,.37);
  for(let i=0;i<3;i++){
    const u=x+.142+i%2*.18, v=z+(i>1 ? .089 : -.09);
    rod(i===0 ? ochre : rust,[u,apron,v],[u,.492,v],.083);
    for(const y of [.293,.43,.491])rod(iron,[u,y,v],[u,y+.01,v],.087);
    rod(zinc,[u+.048,.493,v],[u+.048,.505,v],.015);
  }
}

function repairSlip({box,rod,shade,face}) {
  // A stained concrete channel with segmented coping and a steel launch
  // cradle. The outer pair of rails carries the travelling bridge.
  box(0x565d5c,.4,.251,0,5.96,.018,1.49);
  shade(0,0,2.54,.74,.93,.265);
  for(const s of both){
    const track=s*1.465;
    box(0x696e69,.072,.251,track,5.46,.021,.327);
    box(iron,.072,.27,track,5.46,.025,.112);
    box(0xa9b1ae,.072,.292,track,5.46,.024,.051);
    for(let i=0;i<29;i++){
      const x=-2.51+i*.184;
      box(0x474b49,x,.268,track,.068,.019,.247);
      box(zinc,x,.282,track+s*.084,.033,.019,.03);
    }
    for(const x of [-2.615,2.715])box(rust,x,.344,track,.092,.152,.158);
    for(let i=0;i<15;i++){
      const x=-2.355+i*.376;
      box(i%3?0x8c8c81:0x959689,x,.336,s*1.212,.37,.19,.174);
      box(0xb1b0a7,x,.445,s*1.212,.372,.038,.183);
      box(iron,x,.332,s*1.118,.067,.087,.016);
      for(let j=0;j<2;j++){
        const a=x+j*.178-.136;
        face(0xe5b444,[a,.466,s*1.13],[a+.071,.466,s*1.13],
          [a+.143,.466,s*1.29],[a+.072,.466,s*1.29]);
      }
    }
    box(iron,.425,.289,s*.457,5.816,.058,.111);
    box(zinc,.425,.328,s*.457,5.816,.022,.055);
    // The ways run on down the ramp and under the water of the basin.
    box(0x777974,4.71,-.064,s*.405,2.9,.058,.796,0,0,-.207);
    box(iron,4.739,.014,s*.457,2.896,.088,.099,0,0,-.207);
    box(zinc,4.747,.063,s*.457,2.896,.022,.064,0,0,-.207);
    for(let j=0;j<15;j++)
      box(0x666562,3.43+j*.178,.213-j*.037,s*.401,.053,.063,.798,0,0,-.207);
    // Solid cheek walls carry the ramp down to the bed.
    box(0x6b6960,4.6,-.395,s*.85,2.5,.7,.1,0,0,-.207);
  }
  box(0x5f5e57,4.66,-.36,0,2.9,.5,1.62,0,0,-.207);
  for(const x of [-1.46,-.889,-.318,.253,.824,1.395]){
    box(iron,x,.381,0,.144,.082,1.405);
    box(0xad542f,x,.429,0,.167,.025,1.411);
    box(rubber,x,.461,0,.195,.043,.479);
    for(const s of both){
      rod(0x576367,[x,.433,s*.633],[x,.69,s*(x>1?.392:.528)],.052,.036);
      box(ochre,x,.673,s*(x>1?.39:.518),.168,.121,.053,s*.42);
    }
  }
}

// The repair quay: jointed slabs to the wall, mooring fittings along the
// harbour face, and one drive in from the port road past the halls.
function repairQuay(ctx) {
  const {box,rod,shade,strip,bridge,rand,finished}=ctx;
  for(let i=0;i<8;i++) for(let j=0;j<8;j++){
    const slab=new THREE.Color(0x908d84).multiplyScalar(.963+rand()*.074);
    strip(slab,(i-3.5)*.85,apron,2.5-(j+.5)*.8125,.85,.8125,surface.slab);
  }
  finished(surface.concrete,()=>{
    box(0x6b6960,0,-.19,2.35,6.8,.842,.3);
    box(0x6b6960,-3.25,-.19,2.085,.3,.842,.83);
    for(const [z,d] of [[1.665,1.67],[-2.415,3.17]])box(0x6b6960,3.25,-.19,z,.3,.842,d);
  });
  // Coping and fenders down the basin side, open at the mouth of the slip.
  for(let j=0;j<12;j++){
    const z=2.23-j*.54;
    if(Math.abs(z)<.83) continue;
    box(0xb1aa97,3.35,apron,z,.14,.075,.532);
    box(iron,3.403,.069,z,.044,.29,.125);
  }
  box(0xb1aa97,-3.35,apron,2.085,.14,.075,.83);
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.425;
    box(0xb7ad96,x,.233,2.47,.418,.091,.142);
    box(i%2 ? iron : ochre,x,.282,2.506,.421,.012,.067);
    if(i%3!==0) continue;
    box(iron,x,.12,2.557,.156,.31,.071);
    rod(iron,[x,.248,2.245],[x,.344,2.245],.049);
    rod(ochre,[x,.335,2.245],[x,.374,2.245],.077);
    shade(x,2.245,.18,.16);
    // A continuous tyre sidewall and tread, hung from two steel straps.
    for(const s of both)
      rod(zinc,[x+s*.068,.199,2.608],[x+s*.103,.265,2.537],.011,.011,5);
    const ring=(r,z)=>Array.from({length:16},(_,k)=>
      [x+r*Math.cos(tau*k/16),.123+r*Math.sin(tau*k/16),z]);
    const tyre=[ring(.068,2.564),ring(.117,2.564),ring(.135,2.582),
      ring(.135,2.636),ring(.117,2.654),ring(.068,2.654)];
    tyre.forEach((row,j)=>bridge(j===2 ? 0x181f21 : rubber,row,tyre[(j+1)%tyre.length]));
  }
  // The yard's one drive: in from the port road and along the west side.
  track(ctx,[[-2.945,-4.25],[-2.945,-2.6],[-2.945,-.9],[-2.945,.7],[-2.945,1.55]],.61,true,apron+.003);
  for(let j=0;j<12;j++)strip(0xc8b788,-2.95,apron+.007,1.3-j*.42,.021,.184,surface.marking);
  for(const x of [-2.2,2.827]) yardLamp(ctx,x,-3.939,-1);
}

function boatyard(ctx) {
  const {box,rod,shade}=ctx;
  repairQuay(ctx);
  portDistrict(ctx);
  fabricationHall(ctx,-.581,-2.91,3.997,1.467,3);
  fabricationHall(ctx,2.09,-2.91,1.103,1.046,1);
  yardVehicle(ctx,'van',-2.949,-2.23);
  yardVehicle(ctx,'forklift',2.935,-2.264,-.042);
  reliefPennant(ctx,2.48,1.955,1.154,.493);
  repairSlip(ctx);
  travellingGantry(ctx,-2.04);
  yardVessel(ctx);

  // Cut plate, stacks of hollow pipe and bins along the quayside.
  for(const [x,z] of [[-1.57,1.93],[1.942,-1.812]]){
    shade(x,z,.803,.257,.66);
    for(const s of both)box(iron,x+s*.412,.292,z,.09,.093,.291);
    for(let i=0;i<5;i++){
      const a=x+.028*(i%3);
      box([0x47565b,0x9b5341,0x778184][i%3],a,.359+i*.039,z,1.206,.033,.257);
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
    const y=.306+i*.094, z=1.743+i*.056+j*.112;
    rod(j%2?0x6a7577:0x845041,[-.576,y,z],[.774,y,z],.054,.054,12);
    for(const end of [-.577,.775])
      rod(0x1c2425,[end-.001,y,z],[end+.001,y,z],.041,.041,12);
  }
  for(const x of [-.432,.633])for(const s of both)
    box(iron,x,.318,1.911+s*.239,.044,.156,.028);
  stores(ctx,1.557,1.934);
  return new THREE.Box3(vector([-2.04,.24,-1.22]),vector([2.11,2.62,1.22]));
}

function solarField(ctx) {
  const {box,rod,shade,rand,strip,shore}=ctx;
  mooredFloatplane(ctx,-5.53,-.66);
  // Levelled earth inside the fence. A track from the coast road passes the
  // gate and runs between the two blocks of panels. The sheds and the
  // inverter stand on a concrete apron beside the entrance.
  const gateway=2.82, north=-4, road=shore.road(gateway);
  ctx.spread(surface.gravel,0x9a8d72,ctx.plot(-2.98,north-.05,8.72,2.55,.45,.004),.22);
  strip(0x8f8c80,-.175,.2365,-2.875,5.15,1.95,surface.concrete);
  ctx.track(ctx.sweep([[gateway+.3,road+.55],[gateway,north-.5],[gateway,north+.4]]),.55);
  ctx.ribbon(surface.ruts,0x9a8d72,[[gateway,north+.3],[gateway,-1],[gateway,2.15]],.5,.2345);
  ctx.ribbon(surface.ruts,0x9a8d72,ctx.sweep([[gateway,-2.6],[3.3,-2.22],[5.5,-2.18],[8.3,-2.18]]),.46,.2345);
  ctx.track(ctx.sweep([[gateway-.3,north-.42],[0,north-.38],[-2.7,north-.32],[-3.55,north-.24],[-3.85,north-.08]]),.26);
  const west=-2.93, east=8.66, south=2.5;
  ctx.fence([[gateway-.3,north],[west,north],[west,south],[east,south],[east,north],[gateway+.3,north]]);
  ctx.gate([gateway-.3,north],[gateway+.3,north],[0,1]);
  yardLamp(ctx,gateway-.62,north+.12,1);
  yardLamp(ctx,-2.7,-3.25,1);
  workshop(ctx,1.3,-2.991,1.884,1.116,.657,0xc7be9d,0x667575,true);
  workshop(ctx,-1.17,-3.116,1.67,1.25,.54,0xc3c9ba,0x496065);
  yardVehicle(ctx,'van',2.81,-.238);
  yardVehicle(ctx,'forklift',-2.5,-2.12,0);
  utilityStation(ctx,-.008,-3.024,1);
  reliefPennant(ctx,-2.508,1.927,1.176,.542);
  reliefPallet(ctx,-1.196,-2.155);
  reliefPallet(ctx,-.696,-2.155);
  stores(ctx,-2.024,-2.17);
  const cells=batch();
  const tilt=.41, sin=Math.sin(tilt),cos=Math.cos(tilt);
  // Six tables make the block the camera frames. A second block continues
  // the farm along the shore. Every column keeps the same cell pitch.
  for(let row=-1;row<=1;row++)for(const x of [-1.23,1.23,4.373,7.067]) {
    const z=row*1.31;
    shade(x,z,1.669,.904,.68);
    for(const side of both) {
      const u=x+side*.84;
      box(0xafa99b,u,.302,z,.253,.124,.287);
      rod(zinc,[u,.35,z],[u,.712,z],.034);
      rod(iron,[u,.376,z],[u,.84,z-.337],.016);
      box(iron,u,.702,z,.05,.056,1.03,tilt);
      box(iron,x,.74-side*.315*sin,z+side*.315*cos,2.24,.061,.058,tilt);
    }
    for(let col=0;col<5;col++){
      const center=x+(col-2)*.449;
      box(0xa6b2b1,center,.791,z,.44,.044,.985,tilt);
      const blue = new THREE.Color(0x204885).multiplyScalar(.81+rand()*.41);
      cells.box(blue,center,.791+.027*cos,z+.027*sin,.419,.012,.964,tilt);
    }
  }
  // Antialias the fine silver cell ribbons so they thin out at a distance.
  const silicon=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.24});
  silicon.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 cell;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cell=vec2((abs(position.x)-.1075)/.449*6.,(position.z-.014)/1.31*18.);
    `);
    shader.fragmentShader='varying vec2 cell;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 pixel=max(fwidth(cell),vec2(.001));
      vec2 lines=1.-smoothstep(.016-.5*pixel,.016+.5*pixel,abs(fract(cell+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.55,.63),.47*max(lines.x,lines.y));
      diffuseColor.rgb+=vec3(.007,.014,.024)*fract(sin(dot(floor(cell),vec2(18.3,24.6)))*412.3);
    `);
  };
  ctx.group.add(cells.mesh('Photovoltaic glass',silicon));
  return new THREE.Box3(vector([-2.36,apron,-1.79]),vector([2.36,1.033,1.79]));
}

function windFarm(ctx) {
  const {box,rod,shade,group,shore}=ctx;
  // One gravel track climbs the neck of the headland from the coast road
  // and forks to a crane pad at the foot of each tower. The switchgear
  // stands in a fenced yard beside the service shed.
  const towers=[[-1.93,-1.139],[1.93,-1.139],[0,1.06]];
  const stone=0xa59a7e;
  ctx.spread(surface.gravel,stone,ctx.plot(-2.75,-3.95,2.3,-2.2,.4,.012),.22);
  for(const [x,z] of towers)ctx.spread(surface.gravel,stone,ctx.plot(x-.8,z-.56,x+.8,z+.62,.35,.02),.2);
  ctx.track(ctx.sweep([[.75,shore.road(.75)+.55],[.5,-4.3],[.08,-3.1],[0,-1.9],[0,-.6],[0,.5]]),.5);
  ctx.track(ctx.sweep([[0,-1.75],[-.5,-1.3],[-1.3,-1.2]]),.44);
  ctx.track(ctx.sweep([[0,-1.75],[.5,-1.3],[1.3,-1.2]]),.44);
  ctx.fence([[-2.42,-3.58],[-.58,-3.58],[-.58,-2.42],[-2.42,-2.42],[-2.42,-3.58]]);
  yardLamp(ctx,-.42,-3.7,1);
  workshop(ctx,1.2,-3.29,1.35,.969,.506,0x9e9e8c,0x435357,true);
  yardVehicle(ctx,'van',0,-.274);
  utilityStation(ctx,-1.505,-3.024,3);
  reliefPennant(ctx,-1.452,1.639,1.014,.462);
  reliefPallet(ctx,.719,-2.427);
  reliefPallet(ctx,1.212,-2.427);
  const white=0xe3e0ce;
  const rotor=batch();
  // Swept blades widen at the shoulder and twist towards a thin tip.
  for(let k=0;k<3;k++) {
    const theta=k*tau/3;
    let previous;
    for(const [radius,chord,sweep,thickness] of [
      [.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],
      [.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]
    ]) {
      const section=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([u,v])=>{
        const a=sweep+chord*u;
        return [a*Math.cos(theta)-radius*Math.sin(theta),
          a*Math.sin(theta)+radius*Math.cos(theta),thickness*(v-u*.69)+radius*.026];
      });
      if(previous)rotor.bridge(radius>1.14 ? 0xbf5440 : white,previous,section);
      previous=section;
    }
  }
  rotor.rod(white,[0,0,-.07],[0,0,.078],.117,.105,16);
  rotor.rod(white,[0,0,.078],[0,0,.17],.105,.032,16);
  const assembly=rotor.mesh('Rotor',new THREE.MeshStandardMaterial({
    vertexColors:true,side:THREE.DoubleSide,roughness:.42
  }));
  const rotors=group.userData.rotors=[];
  for(const [x,z] of towers) {
    const y=2.522;
    shade(x,z,.65,.62,.76);
    rod(0xb1ad99,[x,.238,z],[x,.304,z],.373,.325,18);
    rod(iron,[x,.303,z],[x,.356,z],.15,.14,16);
    rod(white,[x,.35,z],[x,y,z],.123,.063,20);
    rod(maroon,[x,.35,z],[x,.52,z],.127,.122,20);
    box(iron,x,.44,z+.122,.083,.18,.018);
    for(let k=0;k<3;k++)box(zinc,x,.319+k*.019,z+.225-k*.028,.139,.019,.055);
    box(white,x,y,z-.043,.213,.187,.462);
    box(0x527d7c,x,y+.03,z-.276,.183,.048,.008);
    for(let k=0;k<5;k++)box(iron,x,y+.095,z-.211+k*.024,.137,.006,.012);
    const pivot=assembly.clone();
    pivot.position.set(x,y,z+.236);
    rotors.push(pivot);
    group.add(pivot);
  }
  return new THREE.Box3(vector([-3.19,apron,-1.43]),vector([3.19,3.79,1.48]));
}

export function createShoreScene(theme) {
  const group=new THREE.Group();
  group.name='Shore · '+theme;
  let seed=5649;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const shore=shoreline(theme);
  const surfaces=batch(), lamps=batch(), contact=groundPatches(), spill=groundPatches(true), wire=fencing();
  // Parts that move are separate meshes in the same weathered finish.
  const ctx={...surfaces,shade:contact.shade,glow:spill.shade,lamps,group,rand,batch,finish:paint(theme),surface,
    shore,wire,plot,sweep};
  ctx.pennant=(x,z,height,width)=>reliefPennant(ctx,x,z,height,width);
  // Ground works for the builders that place a site.
  ctx.track=(path,width,sealed)=>track(ctx,path,width,sealed);
  ctx.spread=(kind,color,outline,soft)=>spread(ctx,kind,color,outline,.2335,soft);
  ctx.ribbon=(kind,color,path,width,y,options)=>ribbon(ctx,kind,color,path,width,y,options);
  ctx.fence=path=>fence(ctx,path);
  ctx.gate=(a,b,inward)=>gate(ctx,a,b,inward);
  ctx.sentry=(x,z)=>sentry(ctx,x,z);
  landscape(ctx,shore);
  armour(ctx,shore);
  const subject={wind:windFarm,solar:solarField,sam:samBattery,laser:laserSite}[theme] ?? boatyard;
  group.userData.photoBounds=subject(ctx);
  if(subject!==boatyard){
    shore.walls.forEach(wall=>quayWall(ctx,wall));
    hinterland(ctx,theme,shore.clear);
  }
  // The water draws its shallows and foam from the same shore.
  group.userData.shoreline={map:shore.map,box:shore.box};
  const lights=lamps.mesh('Workshop lights',new THREE.MeshBasicMaterial({
    vertexColors:true, toneMapped:false
  }));
  group.add(surfaces.mesh('Waterfront',paint(theme)),contact.mesh(),lights,spill.mesh());
  if(wire.count())group.add(wire.mesh());
  updateShoreScene(group,0,0);
  return group;
}

// `drive`, when given, is what the watch says the site is doing now; without it the scene runs its own cycle.
export function updateShoreScene(group,t,night=0,drive=null) {
  wavePennant(group.getObjectByName('Relief pennant').geometry,t);
  group.userData.rotors?.forEach((rotor,i)=>{
    rotor.rotation.z=.54+i*1.12-t*(.43+i*.019);
  });
  group.userData.animate?.(t,night,drive);
  group.getObjectByName('Workshop lights').material.color.setScalar(.29+night*.93);
  const spill=group.getObjectByName('Apron light');
  spill.visible=night>0;
  spill.material.opacity=night;
}
