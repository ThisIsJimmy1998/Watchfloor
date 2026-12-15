import {yardVessel} from './yard-vessel.js';
import * as THREE from 'three';

const apron = .24, tau = 2 * Math.PI;
const iron = 0x39454a, rubber = 0x232b2e, zinc = 0x98a4a2, ivory = 0xe2dbbe;
const pine = 0x966d46, ochre = 0xd89832, rust = 0x994632, glass = 0x244555;
const maroon = 0x983145, canvas = 0xf1e9d6;
const both = [-1, 1];
const vector = p => new THREE.Vector3(...p);

// Project grit on each face in model space, so the grain stays put during
// the orbit. Render damp concrete and salt streaks below the coping stones.
function paint() {
  const material = new THREE.MeshStandardMaterial({
    vertexColors:true, side:THREE.DoubleSide, roughness:.74
  });
  material.onBeforeCompile = shader => {
    const inputs = 'varying vec3 shoreUV;\nvarying vec2 shoreFinish;\n';
    shader.vertexShader = inputs + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      bool paving = position.y > .217 && position.y < .255 && abs(normal.y) > .99;
      shoreFinish = vec2(abs(normal.y),float(paving));`);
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
    ` + shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      vec2 uvShore = shoreUV.xy;
      float patches=mottling(uvShore*3.7);
      float pixelSpan=length(fwidth(uvShore));
      float detail=1.-smoothstep(.004,.015,pixelSpan);
      float grit=mottling(uvShore*185.)*detail;
      float wet=1.-smoothstep(.055,.21,shoreUV.z+.065*patches+.018*grit);
      float wear;
      if(shoreFinish.y > .99) {
        // Trace the actual slab boundaries. Water pools in chipped joints.
        vec2 size=vec2(.85,.8125);
        vec2 cell=fract((uvShore-vec2(0.,2.5))/size);
        vec2 edge=min(cell,1.-cell)*size;
        float stone=mottling(uvShore*31.);
        float joint=1.-smoothstep(.002,.028,min(edge.x,edge.y)+.019*stone);
        float stain=smoothstep(.17,.42,patches+.21*stone+.11*grit);
        wet=max(wet,.35*joint+.57*stain);
        float spills=smoothstep(.04,.38,stone*.37+patches+.23*mottling(uvShore*9.));
        wear=.39*stone+.29*grit-.23*joint-.28*spills;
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
      vec3 worn=diffuseColor.rgb*(1.+.32*patches+wear+.41*grit-.5*wet);
      diffuseColor.rgb=mix(worn,vec3(dot(worn,vec3(.24,.60,.16))),.105);
      roughnessFactor=clamp(roughnessFactor+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.);
    `);
  };
  return material;
}

// Bake the small fittings and repeated structural elements into one indexed
// mesh per finish. Independent corners preserve crisp folds on painted sheet.
function batch() {
  const vertices = [], colors = [], indices = [];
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
  return {face,smoothFace,bridge,box,rod,mesh};
}

// Soft grounding remains visible under overcast skies and beyond the
// directional light's shadow camera. Feather each ellipse to zero opacity.
function contacts() {
  const points=[],rgba=[],index=[];
  function shade(x,z,rx,rz,alpha=.5,y=apron+.004) {
    const center=points.length/3;
    points.push(x,y,z);
    rgba.push(.008,.015,.021,alpha);
    for(let i=0;i<20;i++){
      points.push(x+rx*Math.cos(tau*i/20),y,z+rz*Math.sin(tau*i/20));
      rgba.push(.008,.015,.021,0);
      index.push(center,center+1+(i+1)%20,center+1+i);
    }
  }
  function mesh() {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
    geometry.setIndex(index);
    const result=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
      vertexColors:true, transparent:true, depthWrite:false
    }));
    result.name='Contact shadows';
    return result;
  }
  return {shade,mesh};
}

function workshop({box,face,rod,shade,lamps},x,z,w,d,h,wall,roof,marked=false) {
  const y=apron+h, peak=y+.21*d, front=z+d/2;
  shade(x,z,w*.84,d*.93,.79);
  box(wall,x,apron+h/2,z,w,h,d);
  box(iron,x,apron+.05,z,w+.03,.1,d+.03);
  const angle=Math.atan(.42);
  for (const s of both) {
    const end=x+s*w/2;
    face(wall,[end,y,z-d/2],[end,peak,z],[end,y,z+d/2]);
    for(let i=0;i<12;i++) box(zinc,end,y-h*.48,z-d/2+d*i/12,.023,h*.93,.012);
    box(roof,x,y+d*.105,z+s*d/4,w+.13,.041,d*.55+.05,s*angle);
    // Continue the relief service's painted band across both pitches.
    if(marked) {
      box(maroon,x+w*.225,y+d*.105+.025,z+s*d/4,w*.25,.008,d*.55+.05,s*angle);
      box(canvas,x+w*.175,y+d*.105+.031,z+s*d/4,w*.05,.006,d*.55+.05,s*angle);
    }
    for(let i=0;i<=20;i++) {
      const u=x-w/2+w*i/20;
      const seam=marked && i>=12 && i<=17 ? maroon : roof;
      box(seam,u,y+d*.105+.024,z+s*d/4,.017,.018,d*.55+.05,s*angle);
    }
    rod(zinc,[x-w/2-.08,y-.02,z+s*(d/2+.04)],[x+w/2+.08,y-.02,z+s*(d/2+.04)],.024);
    rod(zinc,[end,apron,front],[end,y,front],.024);
    // Clerestory windows with vertical mullions on both long walls.
    box(iron,x,y-.136,z+s*(d/2+.005),w*.94,.194,.022);
    for(let i=0;i<10;i++)
      box(i%3===0 ? 0x52717b : glass,x+w*(i-4.5)*.092,y-.136,z+s*(d/2+.018),w*.083,.14,.01);
  }
  box(zinc,x,peak+.034,z,w+.16,.032,.09);
  box(iron,x-w*.11,apron+h*.35,front+.015,w*.53,h*.7,.03);
  for(let i=0;i<10;i++)
    box(0x617479,x-w*.11,apron+h*(.035+i*.067),front+.034,w*.49,h*.058,.02);
  box(marked ? maroon : iron,x+w*.316,apron+h*.316,front+.02,w*.155,h*.63,.04);
  box(glass,x+w*.316,apron+h*.45,front+.046,w*.117,h*.19,.012);
  lamps.box(0xffcd82,x+w*.316,apron+h*.68,front+.061,.135,.035,.047);
  box(iron,x+w*.316,apron+h*.713,front+.052,.164,.026,.088);
  rod(iron,[x-w*.34,y,z-d*.24],[x-w*.34,peak+.18,z-d*.24],.052);
  rod(zinc,[x-w*.34,peak+.16,z-d*.24],[x-w*.34,peak+.2,z-d*.24],.078);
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

function serviceVan({box,rod,shade,lamps,face},x,z) {
  const y=apron+.006;
  shade(x,z,.32,.71,.92,y+.002);
  // Rear loading doors, hub caps and a sloped windshield.
  box(rubber,x,y+.099,z,.331,.062,.812);
  box(canvas,x,y+.198,z,.357,.172,.838);
  box(canvas,x,y+.306,z-.128,.353,.25,.573);
  box(maroon,x,y+.302,z-.13,.36,.101,.567);
  box(maroon,x,y+.435,z-.135,.339,.013,.524);
  box(canvas,x-.065,y+.444,z-.135,.047,.008,.524);
  box(glass,x,y+.325,z+.205,.327,.121,.134);
  box(canvas,x,y+.405,z+.213,.353,.042,.188);
  box(iron,x,y+.178,z+.421,.158,.068,.012);
  box(iron,x,y+.3,z-.421,.007,.236,.012);
  face(glass,[x-.16,y+.389,z+.3],[x+.16,y+.389,z+.3],
    [x+.16,y+.277,z+.388],[x-.16,y+.277,z+.388]);
  for(const s of both){
    const side=x+s*.166;
    face(glass,[side,y+.388,z+.27],[side,y+.388,z+.3],
      [side,y+.277,z+.388],[side,y+.277,z+.27]);
    rod(canvas,[side,y+.388,z+.296],[side,y+.276,z+.39],.012);
    box(iron,x+s*.193,y+.301,z+.283,.047,.036,.029);
    box(maroon,x+s*.159,y+.198,z-.423,.037,.105,.012);
    lamps.box(0xffe6b1,x+s*.128,y+.219,z+.422,.068,.033,.012);
    for(const axle of [-.267,.264]){
      rod(rubber,[x+s*.125,y+.083,z+axle],[x+s*.187,y+.083,z+axle],.083,.083,12);
      rod(zinc,[x+s*.187,y+.083,z+axle],[x+s*.19,y+.083,z+axle],.043,.043,12);
    }
  }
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

// Continue the industrial waterfront beyond the slip. The two freight piers
// stop at different depths, leaving water between the repair quay and berths.
function portDistrict(ctx,strip) {
  const {box,rod,face,shade,lamps,rand}=ctx;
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
  for(const [start,end,front] of [[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){
    const width=end-start, x=(start+end)/2;
    box(0x555955,x,-.131,(front-4)/2,width,.714,front+4);
    strip(0x807f76,x,.234,(front-4)/2,width,front+4);
    for(const s of both){
      const u=x+s*(width/2-.109);
      box(0x99978b,u,.238,(front-4)/2,.218,.109,front+4);
      for(let v=front-.4;v>-4;v-=.868){
        box(rubber,u+s*.126,.111,v,.099,.372,.171);
        box(iron,u,.302,v,.172,.078,.159);
      }
      strip(0xb6aa85,u-s*.513,.239,(front-4)/2,.032,front+3.88);
    }
    for(let i=0;i<width-.2;i+=.68){
      const u=start+i+.305;
      box(0xa09b8c,u,.216,front,.671,.096,.225);
      box(rubber,u,.097,front+.129,.17,.314,.096);
      if(i%2<.68)rod(iron,[u,.26,front],[u,.398,front],.052,.091);
    }
    for(let i=0;i<4;i++){
      const u=start+1.04+i*1.881;
      strip(0xa49572,u,.238,-1.46,.024,4.41);
      shade(u,-3.64,.294,.28,.68,.241);
    }
  }
  block(-11.83,-.074,3,3);
  block(-11.83,-2.023,3,3);
  block(8.25,1.598,4,4);
  block(8.25,-1.931,4,3);
  // Broad, joined storage sheds extend down the inland service road.
  for(const [x,z,w,d,h] of [[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],
    [11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]]){
    const front=z+d/2, top=h+.23;
    shade(x,z,w*.787,d*.932,.8,.243);
    box(0x707979,x,.23+h/2,z,w,h,d);
    const bays=Math.round(w/1.51), bay=w/bays;
    for(let j=0;j<bays;j++){
      const u=x-w/2+(j+.5)*bay;
      for(const s of both){
        box(j%3?0x53616a:0x636d6c,u+s*bay*.25,top+.078,z,bay*.525,.062,d+.147,0,0,-s*.204);
        box(0x809598,u+s*.229,top+.157,z,.133,.037,d*.79,0,0,-s*.204);
      }
      box(iron,u,.68,front+.021,bay*.744,.912,.048);
      box(j%4?0x535e61:0x293235,u,.668,front+.055,bay*.69,.876,.026);
      box(0x43484b,u,1.166,front+.163,bay*.989,.082,.371);
      lamps.box(0xe6b67d,u,1.124,front+.278,.286,.021,.046);
      strip(0x958d78,u,.236,front+.272,bay*.829,.53);
    }
  }
  strip(0x505453,0,.233,-11.04,37,1.381);
  for(let i=-17;i<=17;i++)strip(0xc6b992,i,.236,-11.04,.472,.024);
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
  portCrane(ctx,15.855,2.379);
}

// The diagonals of a luffing dock crane read against the distant roofs.
function portCrane({box,rod,shade,lamps},x,z) {
  const paint=0x9e5437, edge=0xc27946;
  shade(x,z,1.33,.92,.8,.241);
  for(const s of both)for(const t of both){
    box(iron,x+s*.56,.367,z+t*.394,.266,.257,.279);
    rod(paint,[x+s*.56,.475,z+t*.394],[x+s*.273,1.79,z+t*.248],.112,.081,5);
  }
  box(paint,x,1.794,z,1.239,.226,.934);
  rod(iron,[x,1.904,z],[x,2.094,z],.414,.391,16);
  box(0x7c8077,x,2.281,z-.276,.866,.482,1.128);
  box(iron,x,2.233,z-.782,.956,.612,.391);
  box(0xbab5a9,x+.352,2.502,z+.235,.373,.495,.517);
  box(glass,x+.352,2.56,z+.245,.389,.246,.535);
  for(const s of both){
    const u=x+s*.186;
    rod(edge,[u,2.37,z-.48],[u,3.632,z-.242],.046);
    rod(paint,[u,3.632,z-.242],[u,2.21,z+.311],.044);
    rod(rubber,[u,3.632,z-.242],[u,3.917,z+2.81],.012);
    rod(rubber,[u,3.632,z-.242],[u,2.479,z-.912],.016);
    const pin=(j,t)=>[u,2.284+j*.18+t*.123,z+.318+j*.277-t*.077];
    for(const t of both)rod(edge,pin(0,t),pin(9,t),.033);
    for(let j=0;j<9;j++){
      const t=j%2?1:-1;
      rod(paint,pin(j,t),pin(j+1,-t),.024,.024,5);
      if(s===1)rod(paint,pin(j,t),[x-.186,...pin(j,t).slice(1)],.025);
    }
    rod(rubber,[u,3.903,z+2.812],[x+s*.057,1.56,z+2.812],.01);
  }
  box(paint,x,3.933,z+2.811,.446,.226,.209);
  lamps.box(0xff9445,x,4.083,z+2.811,.073,.085,.079);
  box(iron,x,1.558,z+2.812,.194,.207,.146);
  rod(ochre,[x,1.448,z+2.812],[x,1.299,z+2.812],.049,.033);
}

function coast(ctx,theme) {
  const {box,rod,shade,face,bridge,rand}=ctx;
  // The head of the quay connects to a longer coastal access road.
  box(0x73756a,0,-.15,-12.5,40,.76,17);
  box(0x706d62,0,-.155,-.75,6.8,.76,6.5);
  const turf=theme==='wind';
  for(let i=0;i<8;i++) for(let j=0;j<8;j++){
    const slab=new THREE.Color(turf ? 0x808051 : 0x988f80).multiplyScalar(.89+rand()*.15);
    box(slab,(i-3.5)*.85,apron-.01,2.5-(j+.5)*.8125,.846,.02,.808);
  }
  for(const s of both){
    for(let j=0;j<12;j++){
      const z=2.23-j*.54;
      if(theme==='yard' && s===1 && Math.abs(z)<.83) continue;
      box(0xb1aa97,s*3.35,apron,z,.14,.075,.532);
      box(iron,s*3.403,.069,z,.044,.29,.125);
    }
    box(0x606461,s*2.945,apron,-1.045,.61,.006,5.9);
    for(let j=0;j<13;j++) box(0xc8b788,s*2.95,apron+.005,1.48-j*.42,.021,.004,.184);
  }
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
  // Worn wheel paths, narrow verges and paved access to each loading door.
  function strip(color,x,y,z,w,d) {
    face(color,[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]);
  }
  strip(0x918977,0,.232,-4.85,35,1.51);
  strip(0x555957,0,.235,-4.85,35,1.21);
  for(const s of both){
    for(const t of both) strip(0x4d514f,0,.236,-4.85+s*.293+t*.133,35,.102);
    strip(0xbdb8a3,s*10.45,.238,-4.31,14.1,.025);
    strip(0x646760,s*2.945,.239,-4.12,.61,.26);
  }
  for(let i=-17;i<=17;i++) strip(ivory,i,.238,-4.85,.39,.027);
  if(theme==='yard') {
    portDistrict(ctx,strip);
    return;
  }
  for(let i=-3;i<=3;i++) {
    const x=i*3.99,z=-7-rand(),w=2.3+rand();
    const front=z+.8;
    strip(0x89877d,x-w*.11,.234,(front-5.45)/2,w*.76,-5.45-front);
    for(const s of both) strip(0xbdb8a3,x+s*1.46,.238,-5.39,.92,.025);
    workshop(ctx,x,z,w,1.6,.65+rand()*.45,
      i%2 ? 0x87776a : 0xa29e87,i%3 ? 0x556369 : 0x8e5144);
  }
  // Keep branch variation independent of the layout seed used by the yard.
  let seed=7231;
  const detail=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const foliage=[0x30493d,0x40553f,0x364e42,0x506047,0x435d50];
  for(let i=0;i<150;i++) {
    const x=rand()*32-16,z=-9-rand()*6,h=.45+rand()*1.67;
    const lean=h*(detail()*.15-.044);
    const width=.22+detail()*.12;
    rod(0x544632,[x,.19,z],[x,.45+h*.26,z],.023+h*.012,.02,4);
    shade(x,z,h*width*1.4,h*width,.65,.233);
    // Offset, drooping branch tips break up the silhouette at each tier.
    const tint=new THREE.Color(foliage[i%foliage.length]);
    for(let j=0;j<3;j++) {
      const base=j*.239, r=h*width*(1-j*.216);
      const tip=[x+lean*(base+.52),.39+h*(base+.52),z];
      const core=[x+lean*base,.39+h*(base+.065),z];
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
  // Irregular wave-worn boulders with submerged bases and slanted crowns.
  for(const s of both) for(let i=0;i<130;i++){
    const x=s*(3.44+rand()*9),z=-4.01+rand()*.43;
    const r=.08+rand()*.29;
    const phase=rand()*tau, slope=rand()-.5, rise=r*(.53+rand()*.37);
    const base=[],rim=[];
    for(let k=0;k<5;k++){
      const a=phase+tau*k/5,dx=r*Math.cos(a),dz=r*Math.sin(a);
      base.push([x+dx*.7,-.08,z+dz*.77]);
      rim.push([x+dx*.45+r*slope*.3,rise*.76+dx*slope*.36,z+dz*.54]);
    }
    const color=i%2 ? 0x797568 : 0x5b605d;
    bridge(color,rim,base);
    for(let k=0;k<5;k++) face(color,rim[(k+1)%5],rim[k],[x,rise,z]);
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

// The repair hall has low-pitch folded steel sheets, alternating translucent
// roof panels and a high strip of glazing over the roller doors.
function fabricationHall({box,rod,shade,lamps,face},x,w,h,bays) {
  const z=-2.91, eaves=apron+h, front=z+.91, span=w/bays;
  const siding=0x768889, cladding=0x485f67, seam=0x91a09e;
  shade(x,z,w*.76,1.46,.91);
  box(siding,x,apron+h/2,z,w,h,1.82);
  box(0x686661,x,apron+.091,z,w+.05,.182,1.86);
  for(const s of both){
    const end=x+s*w/2;
    face(siding,[end,eaves,z-.91],[end,eaves+.186,z],[end,eaves,z+.91]);
    for(let j=-10;j<=10;j++){
      const rise=.185*(1-Math.abs(j)/11);
      box(j%4 ? seam : cladding,end,apron+(h+rise)/2,z+j*.085,.024,h+rise,.019);
    }
    const angle=s*Math.atan(.205), roofZ=z+s*.48;
    box(cladding,x,eaves+.088,roofZ,w+.112,.041,.984,angle);
    for(let j=0;j<=bays*14;j++){
      const u=x-w/2+w*j/(bays*14);
      box(j%7 ? 0x647981 : zinc,u,eaves+.114,roofZ,.014,.022,.982,angle);
    }
    for(let j=0;j<bays;j++){
      const u=x-w/2+span*(j+.5);
      box(iron,u,eaves+.129,roofZ,span*.69,.042,.427,angle);
      for(let k=-2;k<=2;k++){
        box(k===1?0x77979d:0x9cb6b9,u+k*span*.131,eaves+.155,roofZ,span*.115,.018,.391,angle);
      }
    }
    box(iron,x,eaves-.02,z+s*.963,w+.122,.075,.063);
    rod(zinc,[end,apron,front+.04],[end,eaves,front+.04],.028);
  }
  box(zinc,x,eaves+.208,z,w+.143,.046,.105);
  for(let j=0;j<bays;j++){
    const u=x-w/2+span*(j+.5), height=h-.358;
    // Recessed, ribbed shutters with edge guides, head boxes and kick plates.
    box(0x1c2c30,u,apron+height/2,front+.014,span*.79,height,.042);
    const lift=j===1?.23:.01;
    for(let k=0;k<12;k++){
      box(k%3?0x687479:0x7f8a8b,u,apron+lift+(height-lift)*(k+.5)/12,front+.044,
        span*.734,(height-lift)/13,.016);
    }
    for(const s of both){
      const a=u+s*span*.4;
      box(cladding,a,apron+height/2,front+.053,.056,height,.079);
      box(ochre,a,apron+.125,front+.104,.079,.25,.055);
    }
    box(0x984936,u,eaves-.342,front+.042,span*.88,.104,.15);
    box(iron,u,eaves-.157,front+.014,span*.949,.194,.036);
    for(let i=0;i<6;i++)
      box(i%3?glass:0x638087,u+span*(i-2.5)*.155,eaves-.155,front+.036,span*.142,.149,.016);
    lamps.box(0xffd18a,u,eaves-.359,front+.125,.242,.033,.02);
    box(iron,u,eaves-.324,front+.135,.28,.032,.083);
    const vent=u-.363*span;
    rod(iron,[vent,eaves,z-.72],[vent,eaves+.246,z-.72],.067);
    rod(zinc,[vent,eaves+.217,z-.72],[vent,eaves+.301,z-.72],.108,.078,12);
  }
}

function liftingBlock({box,rod},x,z,y) {
  // Pairs of wire falls lead into the two cheeks of the pulley block.
  for(const s of both){
    for(const t of both)
      rod(0x293236,[x+.105*s,2.985,z+.147*t],[x+.045*s,y,z+.072*t],.007,.007,5);
    rod(iron,[x-.052,y,z+s*.063],[x+.052,y,z+s*.063],.058,.058,12);
    box(ochre,x+s*.063,y-.012,z,.027,.147,.253);
    for(const t of both)rod(rubber,[x+s*.074,y,z+t*.065],[x+s*.086,y,z+t*.065],.022);
  }
  box(iron,x,y-.102,z,.142,.048,.166);
  rod(zinc,[x,y-.122,z],[x,y-.179,z],.029);
  // A short neck, round bight and tapered point leave the throat open.
  let a=[x,y-.169,z];
  for(let i=0;i<=12;i++){
    const r=Math.PI*(.38+i*.146);
    const b=[x,y-.254+.069*Math.sin(r),z+.069*Math.cos(r)];
    rod(iron,a,b,.023,i>10?.009:.024);
    a=b;
  }
}

function travellingGantry(ctx) {
  const {box,rod,shade,face,lamps}=ctx;
  const x=-2.04, orange=0xd36a2f, sun=0xf3a348, oxide=0x983d23;
  for(const s of both){
    const z=s*1.465;
    shade(x,z,.87,.276,.89);
    box(iron,x,.415,z,1.198,.133,.194);
    box(orange,x,.496,z,1.127,.088,.21);
    // Paired wheel trucks and splayed legs sit directly on each rail.
    for(const t of both){
      const foot=x+t*.439, top=x+t*.148, angle=t*Math.atan(.291/2.313);
      for(const u of both){
        const wheel=foot+u*.087;
        rod(rubber,[wheel,.378,z-.113],[wheel,.378,z+.113],.076,.076,12);
        rod(zinc,[wheel,.378,z+s*.112],[wheel,.378,z+s*.124],.038);
      }
      const middle=(foot+top)/2;
      box(orange,middle,1.685,z,.125,2.334,.139,0,0,angle);
      for(const u of both)
        box(u===s?sun:oxide,middle,1.685,z+u*.079,.166,2.334,.026,0,0,angle);
      box(oxide,foot,.567,z,.222,.095,.219);
      rod(orange,[foot,.657,z],[x-t*.26,1.876,z],.026,.026,5);
      rod(sun,[x+t*.26,1.876,z],[x-t*.148,2.823,z],.023,.023,5);
      // Knees support the flanges while leaving the opening clear.
      rod(orange,[x+t*.202,2.344,z],[top,2.84,z-s*.421],.047,.047,6);
    }
    box(oxide,x,1.883,z,.69,.105,.163);
    box(iron,x,2.813,z,.646,.089,.307);
    box(orange,x,2.892,z,.501,.119,.336);
    // Twin open-web trusses, continuous lower rails and a narrow catwalk.
    const u=x+s*.185;
    box(oxide,u,2.902,0,.124,.066,3.633);
    box(orange,u,3.176,0,.115,.079,3.633);
    box(sun,u,3.222,0,.138,.025,3.664);
    for(let j=0;j<16;j++){
      const v=-1.792+j*.224;
      const low=j%2?3.157:2.921, high=j%2?2.921:3.157;
      rod(orange,[u,low,v],[u,high,v+.224],.029,.029,5);
      if(j%4===0)box(oxide,u,3.04,v,.083,.253,.04);
    }
    box(iron,x+s*.281,2.871,0,.193,.037,3.635);
    for(let j=-5;j<=5;j++)
      box(sun,x+s*.374,2.983,j*.353,.016,.219,.016);
    for(const y of [2.987,3.088]) box(sun,x+s*.374,y,0,.016,.018,3.552);
    box(orange,x,3.035,s*1.794,.511,.339,.054);
    box(oxide,x,3.035,s*1.827,.397,.224,.016);
    // Painted chevrons on the end plates, visible from either quay.
    for(let j=-1;j<=1;j++){
      const v=s*1.839, a=x+j*.114;
      face(0xf9c555,[a-.078,2.947,v],[a-.016,2.947,v],[a+.081,3.122,v],[a+.019,3.122,v]);
    }
    lamps.box(0xffdd99,x,2.845,s*1.753,.124,.044,.079);
  }
  // Glazed driver's cab with an overhanging hood, sill and access ladder.
  const cab=x+.352;
  box(orange,cab,2.557,-1.09,.343,.146,.421);
  box(glass,cab,2.721,-1.09,.319,.196,.402);
  for(const s of both)for(const t of both)
    box(sun,cab+s*.156,2.72,-1.09+t*.197,.028,.21,.028);
  box(0xecdfc6,cab,2.831,-1.09,.397,.052,.469);
  for(const s of both)box(zinc,x+s*.076,1.715,-1.595,.024,2.61,.024);
  for(let i=0;i<20;i++)box(zinc,x,.51+i*.13,-1.595,.166,.012,.018);
  for(const [z,y] of [[.79,1.686],[-.33,2.185]]){
    box(iron,x,3.266,z,.562,.092,.481);
    box(orange,x,3.376,z-.098,.419,.149,.205);
    rod(zinc,[x-.182,3.381,z+.118],[x+.182,3.381,z+.118],.084,.084,12);
    for(const s of both)box(oxide,x+s*.203,3.379,z+.118,.046,.19,.183);
    liftingBlock(ctx,x,z,y);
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
    box(0x777974,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207);
    box(iron,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207);
    box(zinc,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);
    for(let j=0;j<7;j++)
      box(0x666562,3.43+j*.178,.213-j*.037,s*.401,.053,.063,.798,0,0,-.207);
  }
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

function boatyard(ctx) {
  const {box,rod,shade}=ctx;
  fabricationHall(ctx,-.581,3.997,1.467,3);
  fabricationHall(ctx,2.09,1.103,1.046,1);
  serviceVan(ctx,-2.949,-2.23);
  reliefPennant(ctx,2.48,1.955,1.154,.493);
  repairSlip(ctx);
  travellingGantry(ctx);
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
  const {box,rod,shade,rand}=ctx;
  workshop(ctx,1.3,-2.991,1.884,1.116,.657,0xc7be9d,0x667575,true);
  workshop(ctx,-1.17,-3.116,1.67,1.25,.54,0xc3c9ba,0x496065);
  serviceVan(ctx,2.81,-.238);
  reliefPennant(ctx,-2.508,1.927,1.176,.542);
  reliefPallet(ctx,-1.196,-2.155);
  reliefPallet(ctx,-.696,-2.155);
  stores(ctx,-2.024,-2.17);
  const cells=batch();
  const tilt=.41, sin=Math.sin(tilt),cos=Math.cos(tilt);
  for(let row=-1;row<=1;row++)for(const s of both) {
    const x=s*1.23, z=row*1.31;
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
  const {box,rod,shade,group}=ctx;
  workshop(ctx,1.2,-3.29,1.35,.969,.506,0x9e9e8c,0x435357,true);
  serviceVan(ctx,0,-.274);
  reliefPennant(ctx,-1.452,1.639,1.014,.462);
  reliefPallet(ctx,.719,-2.427);
  reliefPallet(ctx,1.212,-2.427);
  box(0xa79d83,0,.241,-.747,.472,.005,6.18);
  box(0xa79d83,0,.242,-1.139,4.239,.005,.457);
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
  for(const [x,z] of [[-1.93,-1.139],[1.93,-1.139],[0,1.06]]) {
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
  const surfaces=batch(), lamps=batch(), contact=contacts();
  const ctx={...surfaces,shade:contact.shade,lamps,group,rand};
  coast(ctx,theme);
  const subject=theme==='wind' ? windFarm : theme==='solar' ? solarField : boatyard;
  group.userData.photoBounds=subject(ctx);
  const lights=lamps.mesh('Workshop lights',new THREE.MeshBasicMaterial({
    vertexColors:true, toneMapped:false
  }));
  group.add(surfaces.mesh('Waterfront',paint()),contact.mesh(),lights);
  updateShoreScene(group,0,0);
  return group;
}

export function updateShoreScene(group,t,night=0) {
  wavePennant(group.getObjectByName('Relief pennant').geometry,t);
  group.userData.rotors?.forEach((rotor,i)=>{
    rotor.rotation.z=.54+i*1.12-t*(.43+i*.019);
  });
  group.getObjectByName('Workshop lights').material.color.setScalar(.29+night*.93);
}
