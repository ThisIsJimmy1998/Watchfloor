// Service access and finishes for the four airfield reservoirs. Keep
// everything in the tank's local frame, including the native upload.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {kitMesh, paintMaterial, tone, unitBox} from './target-core.js';
import {seaTiles} from './target-water.js';
import {points, faces, finishes} from './tower-hardware-mesh.js';

// The mesh is authored for a tank floor at 20 m. Stretch only the shaft
// between its fixed shoes and the upper brackets. Keep the platform,
// hatch and railings at their designed sizes on all four installations.
function steelwork(h,yaw) {
  const xyz=new Float32Array(points.length);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for (let i=0;i<points.length;i+=3) {
    const x=points[i]*.001,y=points[i+1]*.001,z=points[i+2]*.001;
    xyz[i]=x*c+z*s;
    xyz[i+1]=y+(h-20)*THREE.MathUtils.clamp((y-3.5)/15.6,0,1);
    xyz[i+2]=z*c-x*s;
  }
  const g=new THREE.BufferGeometry(), n=3*faces.length/4;
  const p=new Float32Array(n*3), rgb=new Float32Array(n*3), t=new Float32Array(n*2);
  for (let i=0,j=0;i<faces.length;i+=4) {
    const finish=5*faces[i+3];
    for (let k=0;k<3;k++,j++) {
      const offset=3*faces[i+k];
      for (let axis=0;axis<3;axis++) {
        p[3*j+axis]=xyz[offset+axis];
        rgb[3*j+axis]=finishes[finish+axis]/255;
      }
      t[j*2]=finishes[finish+3]/255;
      t[j*2+1]=finishes[finish+4]/255;
    }
  }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  g.setAttribute('tone',new THREE.BufferAttribute(t,2));
  g.computeVertexNormals();
  return g;
}

// Open sockets terminate inside each leg and inside the concrete or
// tank floor. No coincident end caps are visible through the wall.
function socket(end) {
  const profile=[[1.58,-.035],[1.58,.16],[1.24,.25],[.91,.39]];
  if (end<0) profile.reverse();
  return new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,end*y)),12).toNonIndexed();
}
const foot=socket(1), head=socket(-1);
const iron=tone(0x596267,.95,.58), metal=tone(0x78848b,.95,.6), folded=tone(0xa4a9a7,.95,.5);

function trim(d,h) {
  for (let i=0;i<=6;i++) {
    const az=i*Math.PI/3, r=i===6 ? 1.2 : .5;
    const x=i===6 ? 0 : 8*Math.cos(az), z=i===6 ? 0 : 8*Math.sin(az);
    d.put(foot,iron,x,3,z,r,1,r);
    d.put(head,metal,x,h,z,r,1,r);
  }
  // Standing seams run along the existing roof generators. Their feet
  // enter the sheet, leaving a narrow ridge above the single roof skin.
  const pitch=Math.atan2(1.32,9.39);
  for (let i=0;i<24;i++) {
    const a=i*Math.PI/12;
    d.put(unitBox,folded,5.32*Math.cos(a),h+8.755,-5.32*Math.sin(a),
      9.25/Math.cos(pitch),.086,.057,a,-pitch);
  }
}

// Broad occlusion and faded paint go into the actual vertex colours so
// that both the Unreal camera and the browser see the same dark joints.
function finish(g,h,skin) {
  const {position:p,color}=g.attributes;
  for (let i=0;i<skin;i++) {
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i), r=Math.hypot(x,z);
    const a=Math.atan2(z,x);
    const haze=.036*Math.cos(7*a+.14*y)+.027*Math.cos(15*a-.17*y);
    let light=1+haze;
    if (y<3.01 && r>8.95) light*=y<.1 ? .48 : .86;
    else if (y>=3 && y<=h && r<9) light*=y===h ? .57 : .71;
    else if (y===h) light*=.76;
    else if (y>=h && y<h+8) light*=.96-.22*Math.exp(-Math.min(y-h,h+8-y)*3);
    else if (y<h+9.5 && r<1) light*=.68;
    color.setXYZ(i,color.getX(i)*light,color.getY(i)*light,color.getZ(i)*light);
  }
}

let painted;
function tankPaint() {
  if (painted) return painted;
  const source=paintMaterial({roughness:.74});
  painted=source.clone();
  painted.customProgramCacheKey=()=>'wf-reservoir';
  painted.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader);
    shader.uniforms.wfStipple={value:seaTiles().grain};
    const vary='varying vec4 wfTank; varying float wfTankUp;\n';
    shader.vertexShader='attribute float tankHeight; '+vary+
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfTank=vec4(position,tankHeight);wfTankUp=abs(normal.y);');
    shader.fragmentShader='uniform sampler2D wfStipple; '+vary+
      shader.fragmentShader.replace('#include <color_fragment>',towerFinish);
  };
  return painted;
}

// Coordinates never depend on the camera origin or time. Use a continuous
// projection around the shell so the rain streaks cannot jump at a UV seam.
const towerFinish=/* glsl */`
  #include <color_fragment>
  if (wfSensor<.5) {
    vec3 p=wfTank.xyz;
    float y=p.y-wfTank.w, r=length(p.xz);
    // Overlap two perpendicular projections at the sides. A single
    // diagonal projection collapses to long lines at grazing angles.
    float side=p.x*p.x/max(.001,dot(p.xz,p.xz));
    float up=wfTankUp;
    vec4 wash=mix(texture2D(wfStipple,p.xy/435.),texture2D(wfStipple,p.zy/427.),side);
    vec4 grit=mix(texture2D(wfStipple,p.xy/13.5),texture2D(wfStipple,p.zy/12.8),side);
    wash=mix(wash,texture2D(wfStipple,p.xz/435.),up);
    grit=mix(grit,texture2D(wfStipple,p.xz/13.5),up);
    vec4 streak=texture2D(wfStipple,(p.xz+.012*wash.gb)/48.);
    vec4 fleck=texture2D(wfStipple,(p.xz+.016*wash.ra)/11.);
    float width=max(.0001,max(length(dFdx(p)),length(dFdy(p))));
    float grain=grit.a-.5;
    float rain=.64*streak.g+.36*fleck.b;
    vec3 finish=vec3(.945+.11*wash.g+.13*grain);
    if (wfTank.w>0.) {
      if (p.y<3.01) {
        // A darker damp skirt, ring of accumulated dirt and exposed
        // aggregate around the plinth.
        float moss=1.-smoothstep(.04,.29+.65*wash.r,p.y);
        float drips=smoothstep(.56,.87,rain);
        finish*=vec3(.95,.93,.825)*(.81+.34*wash.r+.38*grain-.22*drips);
        finish*=mix(vec3(1.),vec3(.4,.5,.31),moss);
        float feet=length(vec2(abs(p.x),abs(p.z))-vec2(4.,6.9282));
        feet=min(feet,length(vec2(abs(p.x)-8.,p.z)));
        finish*=.68+.32*smoothstep(.75,1.6,min(feet,r-1.15));
      } else if (y>.30 && y<7.79) {
        // Runoff is strongest just below the eave. Welds are filtered
        // paint marks on the shell, never a second cylinder or decal.
        float edge=min(y-.3,7.79-y);
        float film=smoothstep(.55,.88,rain)*(.052+.43*exp((y-7.79)*1.29))*(.4+.97*wash.a);
        float dirt=exp(-edge*5.)*(.18+.29*wash.r);
        float weld=min(abs(y-2.75),abs(y-5.3));
        float seam=(1.-smoothstep(.009,.024+width,weld))*.022/(.022+width);
        finish*=1.-vec3(.74,.9,1.)*(film+.65*dirt+.38*seam);
        finish*=mix(vec3(1.),vec3(.97,.67,.38),(dirt+film)*smoothstep(.53,.9,fleck.r));
      } else if (y>8.06 && r>.65) {
        finish*=.83+.25*wash.a+.09*streak.b;
        finish*=.7+.3*smoothstep(.61,1.35,r);
      } else if (y<0.) {
        float shade=exp(y*.52)+exp((3.-p.y)*.73);
        finish*=.94+.12*rain-.25*shade;
      }
    }
    diffuseColor.rgb*=finish;
  }
`;

export function completeTower(d,h,u,v) {
  // Face the field through the nearest bay, keeping every tie centred
  // on a pair of columns. One mesh owns colour, range and shadow.
  const yaw=Math.round(Math.atan2(u,v)*3/Math.PI)*Math.PI/3;
  const skin=3*d.kit.triangles;
  trim(d,h);
  // The shell has its own finish, and the steelwork no skin to merge with.
  const body=d.kit.geometry().deleteAttribute('skin'), access=steelwork(h,yaw);
  const g=mergeGeometries([body,access]);
  g.userData.shared=false;
  g.userData.tankSkinVertices=skin;
  g.userData.steelworkStart=body.attributes.position.count;
  const heights=new Float32Array(g.attributes.position.count);
  heights.fill(h,0,skin);
  g.setAttribute('tankHeight',new THREE.BufferAttribute(heights,1));
  finish(g,h,skin);
  g.computeBoundingSphere();
  const mesh=kitMesh(g);
  mesh.material=tankPaint();
  mesh.userData.apronLighting=true;
  return mesh;
}
