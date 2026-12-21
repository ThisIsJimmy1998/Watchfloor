// The fourteen large maintenance halls share a shell and one sliding
// panel. All four panels use the rails on the shell, including at rest.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';
import {nightLight, surfaceWet} from './night-light.js';
import {COAT} from './lacquer.js';
import {addRampRow, indexAirframe, rampDetail} from './aircraft-lod.js';
import {points, faces, doorPoints, doorFaces, finishes} from './maintenance-hall-mesh.js';

// Blender's palette includes both sensor channels. The additional coat
// selects Unreal's optical response without turning glazing into a lamp.
const coatings=[
  COAT.paint,COAT.trim,COAT.trim,COAT.enamel,COAT.alloy,COAT.trim,COAT.paint,
  COAT.enamel,COAT.trim,COAT.glass,COAT.glass,COAT.enamel,COAT.rubber,
  COAT.paint,COAT.paint,COAT.trim,COAT.marker,COAT.enamel,COAT.rubber,COAT.trim
];
function panelGeometry(vertices,triangles) {
  const g=new THREE.BufferGeometry(), count=triangles.length/4*3;
  const p=new Float32Array(count*3), rgb=new Float32Array(count*3);
  const t=new Float32Array(count*2), metal=new Uint8Array(count), coat=new Uint8Array(count);
  for (let i=0,j=0;i<triangles.length;i+=4) {
    const kind=triangles[i+3], start=5*kind;
    for (let k=0;k<3;k++,j++) {
      const v=triangles[i+k]*3;
      const x=vertices[v]/1000,y=vertices[v+1]/1000,z=vertices[v+2]/1000;
      // The outside walls, runners and rail supports span the step from
      // the raised apron to the grass. Sink their feet into the fill.
      p.set([x,y<=.17 ? y-.36 : y,z],3*j);
      // Contact darkening and the shadow under the roof edge travel
      // with each vertex in both the native and local cameras.
      let shade=1;
      if (kind===13 || kind===14 || kind===15) shade=.44+.42*Math.max(0,z/32);
      else if (kind===0) shade=.76+.24*Math.sin(y*.156);
      else if (kind===7 || kind===8) shade=.83+.17*Math.sin(y*.197);
      else if (kind===9) shade=.73+.26*Math.cos(x*.23+z*.14);
      if (y<.4) shade*=.66;
      rgb.set([finishes[start],finishes[start+1],finishes[start+2]].map(c=>c*shade/255),3*j);
      t.set([finishes[start+3]/255,finishes[start+4]/255],2*j);
      metal[j]=kind;
      coat[j]=coatings[kind];
    }
  }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  g.setAttribute('tone',new THREE.BufferAttribute(t,2));
  g.setAttribute('sheet',new THREE.BufferAttribute(metal,1));
  g.setAttribute('coat',new THREE.BufferAttribute(coat,1));
  g.computeVertexNormals();
  return indexAirframe(g);
}

// Millimetre features are filtered in metres per pixel. No second skin
// or alpha cutouts, so the shutter and range pass see the same edges.
const sheeting=/* glsl */`
  #include <color_fragment>
  vec3 p=wfSheet.xyz;
  float kind=wfSheet.w;
  bool glass=kind>8.5 && kind<10.5;
  if (wfSensor<.5) {
    float pixel=max(.0001,max(length(dFdx(p)),length(dFdy(p))));
    float closeUp=1.-smoothstep(.024,.15,pixel);
    float medium=1.-smoothstep(.22,1.4,pixel);
    vec2 uv=wfSide.y>.6 ? p.xz : vec2(wfSide.x>.6 ? p.z : p.x,p.y);
    vec4 salt=texture2D(wfGalvanized,uv/446.);
    vec4 fleck=texture2D(wfGalvanized,uv/14.);
    vec4 rain=texture2D(wfGalvanized,uv*vec2(.018,.00057)+salt.gr*.002);
    float damp=1.-smoothstep(.16,.7+salt.g,p.y);
    float grit=.14*(fleck.g-.5)+.18*(salt.a-.5);
    vec3 finish=vec3(1.+grit);
    if (kind<2.5 || (kind>6.5 && kind<8.5)) {
      // Raised seams, rolled ribs and streaks beneath the header.
      bool roof=kind>.5 && kind<2.5;
      float along=roof ? p.z : uv.x;
      float joint=abs(fract(along/1.2+.5)-.5)*1.2;
      float seam=(1.-smoothstep(.008,.03+pixel,joint))*.038/(.038+pixel);
      float rib=cos(26.18*along);
      float drip=1.-smoothstep(.1,3.7,abs(p.y-(kind>6.5 ? 15.5 : 20.)));
      float stain=smoothstep(.49,.87,rain.a)*(.095+.31*drip);
      finish*=1.+.16*closeUp*rib-.56*seam-.20*wfWet;
      finish*=1.-vec3(.62,.83,1.)*(stain+.38*damp);
      finish*=.91+.17*salt.g;
      if (roof) {
        float curb=abs(abs(p.x)-25.);
        finish*=.71+.29*smoothstep(10.3,13.,curb);
        finish*=.64+.36*smoothstep(1.7,3.,abs(p.x));
      } else {
        float y=mod(p.y+.25,4.8);
        float bolt=length(vec2(joint,min(y,4.8-y)));
        finish*=1.-.53*(1.-smoothstep(.02,.056+pixel,bolt))*closeUp;
        finish*=1.-.32*drip;
      }
    } else if (glass) {
      float bar=abs(fract(uv.x/1.2+.5)-.5)*1.2;
      float frame=(1.-smoothstep(.023,.07+pixel,bar))*.06/(.06+pixel);
      finish*=1.-.83*frame;
      finish*=.74+.26*salt.g+.19*medium*sin(uv.y*2.2);
    } else if (abs(kind-11.)<.5 && p.y>1.56) {
      float band=sin(6.28*(p.y+uv.x));
      finish*=1.-.86*medium*smoothstep(-.15,.15,band);
    } else if (abs(kind-12.)<.5 && p.z < -24.) {
      float rib=cos(24.*p.y);
      finish*=1.+.25*closeUp*rib;
    } else if (abs(kind-17.)<.5) {
      float drawer=abs(fract(p.y*2.5)-.5)*.4;
      float lip=(1.-smoothstep(.022,.047+pixel,drawer))*.06/(.06+pixel);
      finish*=.97-.67*lip;
      finish+=vec3(.13,.47,.59)*lip*step(.32,p.y);
    } else if (abs(kind-14.)<.5) {
      vec2 gap=abs(fract(p.xz/5.+.5)-.5)*5.;
      float line=1.-smoothstep(.018,.046+pixel,min(gap.x,gap.y));
      float scuff=abs(abs(p.x)-2.1+.05*salt.r);
      finish*=.76+.36*salt.g-.43*line*medium-.28*(1.-smoothstep(.1,.39,scuff))*rain.a;
    }
    diffuseColor.rgb*=finish;
  }
`;

function sheetPaint() {
  const source=paintMaterial({roughness:.72}), paint=source.clone();
  paint.customProgramCacheKey=()=>'wf-maintenance-hall';
  paint.userData.hangar=true;
  paint.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader);
    shader.uniforms.wfGalvanized={value:seaTiles().grain};
    shader.uniforms.wfDusk=nightLight;
    shader.uniforms.wfWet=surfaceWet;
    const vary='varying vec4 wfSheet; varying vec3 wfSide;\n';
    shader.vertexShader='attribute float sheet; '+vary+
      shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwfSheet=vec4(position,sheet); wfSide=abs(normal);');
    shader.fragmentShader='uniform sampler2D wfGalvanized; uniform float wfWet,wfDusk; '+vary+
      shader.fragmentShader.replace('#include <color_fragment>',sheeting)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if (wfSensor<.5) roughnessFactor=glass ? .19 : .68-.29*wfWet;`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if (wfSensor<.5) {
          if (glass) {
            float grazing=1.-abs(dot(normalize(vViewPosition),normal));
            totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.25,.31,.35)*(1.+grazing),vec3(.68,.41,.17),wfDusk);
          }
          if (abs(kind-16.)<.5) totalEmissiveRadiance+=vec3(.94,.76,.52)*wfDusk;
          if ((kind>12.5 && kind<15.5) || (abs(p.x)<48. && p.z < -24. && p.z > -30. && p.y<7.)) {
            vec2 cell=mod(p.xz+vec2(15.,6.),vec2(30.,20.))-vec2(15.,10.);
            float pool=.04+.19*exp(-.015*dot(cell,cell));
            totalEmissiveRadiance+=vec3(1.,.77,.53)*pool*(.012+diffuseColor.rgb)*(.36+wfDusk);
          }
        }`);
  };
  return paint;
}

let shell,leaf,paint;
export function maintenanceHalls(group,F,d,turn) {
  const frames=[], panels=[];
  function place(u,v,length,depth,h,{yaw=0,open=0}={}) {
    d.in(u,v,yaw,()=>d.claim(0,0,length,depth));
    const sx=length/100, sy=h/20, sz=depth/64;
    const frame=new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(sx,sy,sz));
    // Set the floor just proud of the concrete. Both tracks are part
    // of the shell and must scale with the door stops at every site.
    frame.setPosition(u,F.surface-F.elevation+.015-.26*sy,v);
    frames.push(frame);
    for (let i=0;i<4;i++) {
      const slide=(i<2 ? -1 : 1)*open*.9*(length-4)/4;
      const panel=new THREE.Matrix4().makeTranslation(24*(i-1.5)+slide/sx,0,32.3+.35*(i%2));
      panels.push(frame.clone().multiply(panel));
    }
  }
  place.build=()=>{
    shell ??= panelGeometry(points,faces);
    leaf ??= panelGeometry(doorPoints,doorFaces);
    paint ??= sheetPaint();
    const lod=new THREE.LOD();
    lod.position.y=F.elevation;
    lod.rotation.y=turn;
    const rows=[addRampRow(lod,shell,paint,'maintenance halls',frames,{fixed:true}),
      addRampRow(lod,leaf,paint,'sliding doors',panels,{fixed:true})];
    for (const {mesh} of rows) mesh.userData.apronLighting=true;
    rampDetail(lod,rows);
    group.add(lod);
  };
  return place;
}
