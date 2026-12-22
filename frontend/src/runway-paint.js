import * as THREE from 'three';
import {kit} from './target-core.js';

// Each runway mark is a pair of triangles in the merged static works.
// Preserve both dimensions so a dash viewed end-on can lose contrast
// independently of one seen broadside. Leave the original depth intact.
const finishes=new WeakMap();
export function runwayFinish(geometry,base) {
  const ranges=geometry.userData.runwayPaint;
  if (!ranges) return base;
  const stamp=new Uint8Array(geometry.attributes.position.count);
  // PlaneGeometry corners in non-indexed order. Reserve zero for scenery.
  const corners=[1,3,2,3,4,2];
  for (const [first,end] of ranges)
    for (let i=first;i<end;i+=6) stamp.set(corners,i);
  geometry.setAttribute('wfMark',new THREE.BufferAttribute(stamp,1));

  if (finishes.has(base)) return finishes.get(base);
  const material=base.clone();
  material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-runway';
  material.onBeforeCompile=(shader,renderer)=>{
    base.onBeforeCompile(shader,renderer);
    const varying='varying vec2 wfMarkUV;\n';
    shader.vertexShader=varying+'attribute float wfMark;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
        #include <begin_vertex>
        float corner=wfMark-1.;
        wfMarkUV=wfMark<.5 ? vec2(-1.) : vec2(mod(corner,2.),floor(corner*.5));`);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      vec2 markSpan=fwidth(wfMarkUV);
      if (wfSensor<.5 && wfMarkUV.x>=0.) {
        // Fade subpixel paint towards worn paving. Filter across each
        // dimension independently so wide aiming points stay visible.
        vec2 coverage=min(vec2(1.),1./max(markSpan,vec2(.001)));
        diffuseColor.rgb=mix(vec3(.235,.238,.226),diffuseColor.rgb,coverage.x*coverage.y);
      }
      #include <roughnessmap_fragment>`);
  };
  finishes.set(base,material);
  return material;
}

// The local colour pass also draws over native pavement, after its depth
// has been restored. Keep the narrow guides in one translucent batch so
// a pixel can contain both paint and the surface directly underneath it.

const panel = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).toNonIndexed();
const backing = new THREE.Color(0x4c4b45);

export function fieldStripes(d) {
  const marks = kit(), bands = [], transform = new THREE.Matrix4();
  function stripe(x0,z0,x1,z1,width,colour,height=.06,dash=0,gap=0,outer=width) {
    // Reuse the authored dash phase and short Earth-curvature chords.
    d.line(x0,z0,x1,z1,width,colour,height,dash,gap,(u,v,x,z)=>{
      const [ax,az]=d.where(u,v), [bx,bz]=d.where(x,z);
      const dx=bx-ax, dz=bz-az, length=Math.hypot(dx,dz);
      if (!length) return;
      const nx=-dz/length, nz=dx/length;
      transform.set(dx,0,nx*width,(ax+bx)*.5,
                    0,1,0,d.level+height,
                    dz,0,nz*width,(az+bz)*.5,
                    0,0,0,1);
      marks.part(panel,colour,transform);
      for (let i=0;i<6;i++) {
        const side=Math.sign(panel.attributes.position.getZ(i));
        bands.push(side*nx,side*nz,side*width*.5,outer*.5);
      }
    });
  }

  function mesh() {
    const m=marks.mesh(), base=m.material;
    m.name='airfield stripes';
    m.castShadow=false;
    m.userData.apronLighting=true;
    m.geometry.userData.shared=false;
    m.geometry.setAttribute('wfStripe',new THREE.Float32BufferAttribute(bands,4));
    const material=m.material=base.clone();
    material.transparent=true;
    material.depthWrite=false;
    material.customProgramCacheKey=()=> 'wf-field-stripes';
    material.onBeforeCompile=(shader,renderer)=>{
      base.onBeforeCompile(shader,renderer);
      shader.uniforms.wfBacking={value:backing};
      const varying='varying vec3 wfBand;\n';
      shader.vertexShader=varying+'attribute vec4 wfStripe;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        // Only the colour pass needs a margin. Keep the depth mask and
        // shadows at authored width. Bound overdraw even at the horizon.
        vec3 eyeToBand=(modelViewMatrix*vec4(position,1.)).xyz;
        float margin=min(10.,.12+.00125*dot(eyeToBand,eyeToBand));
        transformed.xz+=margin*wfStripe.xy;
        wfBand=vec3(wfStripe.z+sign(wfStripe.z)*margin,abs(wfStripe.z),wfStripe.w);`);
      shader.fragmentShader=varying+'uniform vec3 wfBacking;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        // Integrate both edges with the same filter. Using a difference
        // of ramps conserves contrast even below one pixel in width.
        float across=abs(wfBand.x);
        float radius=max(.0001,.75*fwidth(wfBand.x));
        vec2 ink=smoothstep(vec2(-radius),vec2(radius),wfBand.yz-across)
                -smoothstep(vec2(-radius),vec2(radius),-wfBand.yz-across);
        float opacityBand=ink.y*(1.-smoothstep(7.,10.,radius));
        if (opacityBand<.001) discard;
        if (wfSensor<.5) diffuseColor.rgb=mix(wfBacking,diffuseColor.rgb,ink.x/ink.y);
        diffuseColor.a*=opacityBand;`);
    };
    return m;
  }
  return {stripe,mesh};
}
