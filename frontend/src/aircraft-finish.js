// Common finish for aircraft in the world. Positions stay in local metres
// even on instanced ramps, so the paint and joints follow every moving part.
// The base kit shader still owns all non-optical sensor tones.
import * as THREE from 'three';
import {M, paintMaterial, kitMesh, kit, tone, look} from './target-core.js';
import {applyLacquer, COAT} from './lacquer.js';
import {lampSurfaces} from './model-lights.js';
import {rangeFragment} from './sensor-range.js';

// A one-byte finish travels with each vertex. The model still has one
// shared material and one draw, including a mixed truck-and-crew stand.
// A separate channel keeps paint decisions independent of sensor tones.
export {COAT};
export const aircraftTone=(color,sar,ir,coat)=>({...tone(color,sar,ir),coat});

export function aircraftKit(base=COAT.paint) {
  const k=kit(), add=k.part, bake=k.geometry, bands=[], washes=[];
  k.part=(shape,paint,transform)=>{
    const start=k.triangles*3;
    add(shape,paint,transform);
    const shade=shape.getAttribute('shade');
    if (shade) washes.push([start, shade, shape.index]);
    const coat=paint.coat ?? base;
    if (coat!==base) bands.push([start,k.triangles*3,coat]);
    return k;
  };
  k.geometry=()=>{
    const g=bake().deleteAttribute('skin'), coats=new Uint8Array(g.attributes.position.count).fill(base);
    for (const [start,end,coat] of bands) coats.fill(coat,start,end);
    g.setAttribute('coat',new THREE.BufferAttribute(coats,1));
    // Bake the local tint into the optical colours before indexing. The
    // shadow along a seal or under a rim doesn't need its own GPU channel.
    const {color}=g.attributes;
    for (const [start,shade,index] of washes) {
      const n=index ? index.count : shade.count;
      for (let i=0;i<n;i++) {
        const j=start+i, value=shade.getX(index ? index.getX(i) : i);
        color.setXYZ(j,value*color.getX(j),value*color.getY(j),value*color.getZ(j));
      }
    }
    return g;
  };
  return k;
}

// A recessed socket, rolled rim and coloured glass cap. Return the apex
// in the same frame so moving lights can sit a hair above their own lens.
export function lampCover(add, at, radii, colour, pitch=0) {
  const mount=shape=>shape.scale(...radii).rotateX(pitch).translate(...at);
  const collar=new THREE.CylinderGeometry(1,.958,.94,8).translate(0,-.371,0);
  const rim=new THREE.CylinderGeometry(.893,1.024,.114,8,1,true).translate(0,.115,0);
  const cap=new THREE.SphereGeometry(1,8,3,0,Math.PI*2,0,Math.PI/2)
    .scale(.894,.831,.894).translate(0,.169,0);
  add(mount(collar),0x3d464f,COAT.trim);
  add(mount(rim),0xa4a7a7,COAT.alloy);
  add(mount(cap),colour,COAT.glass);
  const lift=radii[1]*1.073;
  return [at[0],at[1]+lift*Math.cos(pitch),at[2]+lift*Math.sin(pitch)];
}

// The lamp is bolted to the front leg. Build it in the leg's own draw
// range so its housing folds with the wheel. Only an extended lamp glows.
export function landingLens(add, bracket, r, studio=false) {
  const mount=shape=>(studio ? shape.rotateX(Math.PI/2) : shape.rotateZ(-Math.PI/2))
    .scale(r,r,r).translate(...bracket);
  const cup=new THREE.CylinderGeometry(1,.896,1.92,8).translate(0,.898,0);
  const face=new THREE.SphereGeometry(1,8,3,0,Math.PI*2,0,Math.PI/2)
    .scale(.849,.293,.849).translate(0,1.847,0);
  add(mount(cup),0x444a52,COAT.alloy);
  add(mount(face),0xddd9cd,COAT.glass);
  const apex=bracket.slice();
  apex[studio ? 2 : 0]+=2.217*r;
  return apex;
}

// The shared kit still supplies the sensor modes. The lacquer shader
// modifies optical surfaces only, including canopy opacity.
function coatedMaterial(glazing) {
  const material=paintMaterial(glazing ? {roughness:.168,metalness:.082,bare:true} : {roughness:.586,metalness:.126,bare:true});
  if (material.userData.aircraft) return material;
  if (glazing) {
    material.transparent=true;
    material.depthWrite=false;
  }
  const tones=material.onBeforeCompile;
  applyLacquer(material,{metres:5.1,joints:.92,transparent:glazing});
  const lacquer=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    tones(shader);
    lacquer(shader);
    if(!glazing) lampSurfaces(shader);
  };
  // The apron light map also recognizes the opaque paint by this key.
  material.customProgramCacheKey=()=>glazing ? 'wf-canopy' : 'wf-aircraft';
  if (glazing) material.userData.glazing=true;
  material.userData.aircraft=true;
  return material;
}

export const aircraftMaterial=()=>coatedMaterial(false);

export function aircraftMesh(geometry) {
  const mesh=kitMesh(geometry);
  mesh.material=aircraftMaterial();
  return mesh;
}

// Only the opaque pilot and cockpit trim cast onto the seat.
export function canopyMesh(geometry) {
  const mesh=new THREE.Mesh(geometry,coatedMaterial(true));
  mesh.name='cockpit glazing';
  return mesh;
}

// Stencil paths in a compact 4 x 6 grid. Faces follow the fuselage, including
// its curvature. Keep even these tiny markings in the airframe's single batch.
const glyphs = {
  A:'002640 1232', C:'4526160100103041', E:'46060040 0333', F:'460600 0333',
  I:'0646 2620 0040', M:'0006234640', N:'00064046', O:'010516364541301001',
  R:'00063645443303 2340', S:'453616050413334241301001', U:'060110304146', V:'062046',
  Y:'062346 2320', '.':'0001', '0':'010516364541301001', '1':'152620 0040',
  '2':'05163645430040','3':'063645432342413000','4':'160242 3630','5':'46060333413000',
  '6':'45361601001030414303','7':'064610','8':'100102130405163645443342413010 1333',
  '9':'43453616050343413010'
};
export function stencil(text, height, at) {
  const vertices = [], indices = [], pixel = height/6;
  for (let i=0; i<text.length; i++) {
    const path = glyphs[text[i]];
    if (!path) continue;
    for (const line of path.split(' ')) for (let j=2; j<line.length; j+=2) {
      const x = i*6 + Number(line[j-2]) - (text.length*3-1), y = Number(line[j-1])-3;
      const dx = Number(line[j])-Number(line[j-2]), dy = Number(line[j+1])-Number(line[j-1]);
      const w = .53/Math.hypot(dx,dy), start = vertices.length/3;
      for (const [t,side] of [[-.7*w,-w],[1+.7*w,-w],[1+.7*w,w],[-.7*w,w]]) {
        vertices.push(...at((x+t*dx-side*dy)*pixel,(y+t*dy+side*dx)*pixel));
      }
      indices.push(start,start+1,start+2,start,start+2,start+3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

const tyre=aircraftTone(0x1f2226,.32,.51,COAT.rubber);
const alloy=aircraftTone(0xb9bec2,.9,.55,COAT.alloy), steelHub=aircraftTone(0x59616b,.8,.54,COAT.alloy);

// Three abreast on the C-17. Spend the faces of the hidden hub cylinders
// on a rounder tread, a turned rim and fasteners on each exposed face.
export function bogieWheel(k,x,z,r,side) {
  const sides=side ? 28 : 20, width=r*.72;
  const turn=profile=>new THREE.LatheGeometry(
    profile.map(([radius,depth])=>new THREE.Vector2(r*radius,width*depth)),sides
  ).rotateX(Math.PI/2);
  const place=(g,sign=1)=>g.rotateY(sign<0 ? Math.PI : 0).translate(x,r,z);
  k.part(place(turn([[.55,-.42],[.90,-.49],[1,-.23],[1,.23],[.90,.49],[.55,.42]])),tyre);
  for (const sign of [-1,1]) {
    const exposed=side===sign;
    if (exposed) k.part(place(turn([[.55,.42],[.44,.38]]),sign),alloy);
    const cap=new THREE.CircleGeometry((exposed ? .44 : .55)*r,sides);
    k.part(place(cap.translate(0,0,width*(exposed ? .38 : .42)),sign),steelHub);
  }
  if (!side) return;
  function emboss(radius,samples,height,angle=0) {
    const disk=new THREE.CircleGeometry(radius*r,samples,angle);
    disk.attributes.position.setZ(0,height*r);
    disk.computeVertexNormals();
    return disk.translate(0,0,width*.38);
  }
  k.part(place(emboss(.21,10,.049),side),alloy);
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/4;
    const stud=emboss(.052,4,.025,a).translate(.33*r*Math.sin(a),.33*r*Math.cos(a),0);
    k.part(place(stud,side),alloy);
  }
}

export function aircraftWheel(k, x, z, r, width, full = true, rubber = tyre, sides = full ? 28 : 16) {
  // Rounded shoulders and twin recessed grooves across the tread. The rim,
  // recessed centre, hub nut and studs read from either side of the strut.
  const tread = full ? [[1,-.14],[.96,-.11],[1,-.08],[1,.08],[.96,.11],[1,.14]] : [];
  const profile = [[.52,-.42],[.81,-.49],[.93,-.43],[1,-.23],...tread,[1,.23],[.93,.43],[.81,.49],[.52,.42]];
  const points = profile.map(([a,b]) => new THREE.Vector2(r*a, width*b));
  k.part(new THREE.LatheGeometry(points, sides).rotateX(Math.PI/2).translate(x,r,z),rubber);
  for (const [radius, depth, paint] of [[.57,.89,alloy],[.45,.91,steelHub],[.18,1,alloy]]) {
    k.part(new THREE.CylinderGeometry(radius*r,radius*r,depth*width,full ? 20 : Math.round(sides*.75)).rotateX(Math.PI/2).translate(x,r,z),paint);
  }
  if (full) for (let i=0; i<8; i++) {
    const a = i*Math.PI/4, d = r*.338;
    k.part(new THREE.CylinderGeometry(.048*r,.048*r,width*.96,6).rotateX(Math.PI/2)
      .translate(x+d*Math.sin(a),r+d*Math.cos(a),z),alloy);
  }
}

export function gearLinkage(k, x, z, radius, hinge) {
  const foot = new THREE.Vector3(x,radius,z), head = new THREE.Vector3(...hinge);
  const point = (f,d = 0) => foot.clone().lerp(head,f).add(new THREE.Vector3(d*radius,0,0));
  for (const f of [.26,.57,.76]) aircraftStrut(k,point(f).toArray(),point(f+.064).toArray(),radius*.29,steelHub);
  // The knee and two diagonal links carry highlights against the tyres.
  const knee = point(.45,-.41).toArray();
  aircraftStrut(k,point(.29).toArray(),knee,.074*radius);
  aircraftStrut(k,point(.59).toArray(),knee,.07*radius);
  k.part(new THREE.CylinderGeometry(radius*.085,radius*.085,radius*.53,10).rotateX(Math.PI/2).translate(...knee),steelHub);
  const hose = new THREE.CatmullRomCurve3([point(.09),point(.35,.36),point(.68,.41),head]);
  k.part(new THREE.TubeGeometry(hose,9,radius*.041,6),tyre);
}

export function aircraftStrut(k, from, to, radius, paint = alloy, sides = 8) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), v = b.clone().sub(a);
  const rod = new THREE.CylinderGeometry(radius, radius, v.length(), sides);
  rod.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
  k.part(rod.translate(...a.lerp(b, .5).toArray()), paint);
}

// The same high-altitude landing gear goes to two destinations, the
// indexed display sculpture and the separate moving legs on the airfield.
// Coordinates are metres in the world frame, x ahead and z starboard.
export const HALE_GEAR = {MQ4: {nose:4.636,main:-.534,track:3.2,leg:.836}, RQ4: {nose:4.636,main:-.534,track:3.2,leg:.887}};
export function highAltitudeGear(k,type) {
  const w=HALE_GEAR[type], hinges=[];
  for (const [x, z] of [[w.nose, 0], [w.main, -w.track / 2], [w.main, w.track / 2]]) {
    const r = z ? .35 : .287, high = [x + .103, z ? 1.335 : 1.275, z * .954];
    hinges.push({start:k.triangles*3,pivot:new THREE.Vector3(...high)});
    aircraftStrut(k, high, [x, r, z], .075);
    gearLinkage(k,x,z,r,high);
    const shift=type==='RQ4' ? .092 : 0;
    for (const side of [-1,1]) {
      gearDoor(k,x+(z ? .115 : .048),(z ? 1.342 : 1.289)-shift,z*.963+side*(z ? .19 : .256),
        side,z ? .93 : 1.18,z ? .369 : .339);
    }
    aircraftStrut(k,[x+.568,high[1]-.012,z*.931],[x,r+.31,z],.041);
    if(!z) {
      const add=(shape,shade,coat)=>k.part(shape,aircraftTone(shade,.72,.52,coat));
      const bracket=[x+.568*.281,THREE.MathUtils.lerp(r+.31,high[1]-.012,.281),0];
      hinges[0].lamp=landingLens(add,bracket,.081);
    }
    aircraftStrut(k,[x,r,z-.179],[x,r,z+.179],.064);
    for (const side of [-1,1]) aircraftStrut(k,[x,r,z+.086*side],
      [x+.035,r+.231,z+.052*side],.039);
    for (const offset of z ? [Math.sign(z) * .14] : [-.16, .16]) aircraftWheel(k, x, z + offset, r, z ? .32 : .21);
  }
  return hinges;
}

// The doors are slightly canted, with a clipped outer corner, raised rim,
// stiffening ribs and a pair of aluminium hinges. These are carried on the
// same draw range and pivot as the leg below them.
function gearDoor(k,x,y,z,side,length,height) {
  const shape=new THREE.Shape();
  const points=[[-.5,0],[-.5,-.678],[-.417,-.948],[-.241,-1],[.316,-1],
    [.461,-.752],[.496,-.556],[.5,0]];
  shape.moveTo(points[0][0]*length,0);
  for (const [u,v] of points.slice(1)) shape.lineTo(u*length,v*height);
  shape.closePath();
  const casing=new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2});
  const transform=new THREE.Matrix4().makeRotationX(-.29*side).setPosition(x,y,z);
  const part=(g,p)=>k.part(g,p,transform);
  part(casing.translate(0,0,-.0125),tone(0x8e9aa3,.9,.55));
  const steel=aircraftTone(0x606974,.89,.54,COAT.alloy);
  const rail=(a,b,r)=>aircraftStrut({part},a,b,r,steel);
  for(const t of [-1,1]) {
    const x=length*.283*t;
    rail([x,0,0],[x*.872,-height*.897,-side*.025],.015);
    rail([x-.063,.004,0],[x+.063,.004,0],.026);
  }
  rail([-.422*length,-height*.197,-side*.02],[.425*length,-height*.197,-side*.02],.016);
  rail([-.291*length,-height*.724,-side*.024],[.321*length,-height*.724,-side*.024],.013);
}

// A short exposure of the turning blades. The opaque parked blades give
// way to translucent arcs. The changing chord, twist and pale tips sweep
// through the exposure, so even a paused approach carries a sense of speed.
const discs = new Map();
function bladeMaterial(sar,ir) {
  const m=M(0xc7ced4,sar,ir,{transparent:true,vertexColors:true,depthWrite:false,
    blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
  if (m.userData.bladeMask) return m;
  // An opaque range mask would replace the distant sea with sharp
  // foreground water inside the swept circle. Weight range and terrain
  // by the same blade coverage as the colour pass.
  const mask=m.userData.bladeMask={value:false};
  m.allowOverride=false;
  m.onBeforeRender=(_renderer,scene)=>{
    mask.value=!!scene.overrideMaterial;
    m.blending=mask.value ? THREE.CustomBlending : THREE.NormalBlending;
  };
  m.onBeforeCompile=shader=>{
    shader.uniforms.wfBladeMask=mask;
    shader.uniforms.wfSensor=look.sensor;
    shader.vertexShader='attribute vec2 tone; varying vec2 vTone;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTone=tone;');
    shader.fragmentShader='uniform bool wfBladeMask; uniform float wfSensor; varying vec2 vTone;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(wfBladeMask) {
          vec3 vEyePoint = -vViewPosition;
          ${rangeFragment}
          gl_FragColor.a=diffuseColor.a;
          return;
        }
        if(wfSensor>.5) diffuseColor.rgb=vec3(wfSensor>1.5 ? .08+.8*vTone.y : pow(vTone.x,1.6));`);
  };
  return m;
}

export function propellerBlur(blades, radius, {sar=.95,ir=.55,tip=sar}={}) {
  const key = [blades,radius,sar,ir,tip].join('/');
  if (!discs.has(key)) {
    const positions = [], colours = [], indices = [], tones = [];
    const sections = [[.09,.75,.04],[.18,.82,.03],[.39,.66,.024],[.62,.48,.02],
      [.86,.35,.024],[.942,.29,.026],[.958,.25,.63],[.988,.19,.61],[1,0,.51]];
    const n = 18*blades;
    // The blade has a finite chord and twist. A flat circle would
    // vanish in a side-on view of a takeoff. Use just the outward skin
    // of its swept volume, with a thin leading edge at the tip.
    for (const side of [1,-1]) for (let j=0; j<sections.length; j++) {
      const [r,opacity,tint] = sections[j];
      for (let i=0; i<n; i++) {
        const a = i*Math.PI*2/n;
        const streak = (.5+.5*Math.cos(blades*a))**1.45;
        const theta = a+.18*r*r;
        const depth = (.053-.038*r)*(1-THREE.MathUtils.smoothstep(r,.94,1));
        positions.push(side*radius*depth,radius*r*Math.cos(theta),radius*r*Math.sin(theta));
        colours.push(tint,tint*1.06,tint*1.1,opacity*(.29+.71*streak));
        tones.push(r>=.958 ? tip : sar,ir);
        if (!j) continue;
        const u = positions.length/3-1, v = u-i+(i+1)%n;
        if (side===1) indices.push(u,v,u-n, v,v-n,u-n);
        else indices.push(v,u,u-n, v-n,v,u-n);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,4));
    g.setAttribute('tone',new THREE.Float32BufferAttribute(tones,2));
    g.userData.rotor = true;
    g.setIndex(indices);
    g.computeVertexNormals();
    g.userData.shared = true;
    discs.set(key,g);
  }
  const mesh = new THREE.Mesh(discs.get(key),bladeMaterial(sar,ir));
  mesh.name = 'propeller exposure';
  return mesh;
}
