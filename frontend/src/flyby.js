import {applyLacquer} from './lacquer.js';
import * as THREE from 'three';

// Local +X points forward, with the dark glass on top (+Y).
const tipX = -.615, tipY = .008, span = .714;
const silver = 0xaab1b5, graphite = 0x454c50;
const sides = [-1, 1];

function skin() {
  const points = [], colors = [], triangles = [], glass = [];
  const tint = new THREE.Color();

  // A single point at each end closes the loft without a ring of zero-area faces.
  function loft(rings, glazed = false, reverse = false) {
    const face = (a,b,c) => reverse ? triangles.push(a,c,b) : triangles.push(a,b,c);
    let previous;
    for (const ring of rings) {
      const start = points.length/3;
      for (const [x,y,z,color] of ring) {
        points.push(x,y,z);
        glass.push(glazed ? 1 : 0);
        tint.set(color);
        colors.push(tint.r,tint.g,tint.b);
      }
      if (previous !== undefined) {
        const count = Math.max(start-previous,ring.length);
        for (let j=0; j<count; j++) {
          const k = (j+1)%count;
          if (start-previous === 1) face(previous,start+k,start+j);
          else if (ring.length === 1) face(previous+j,previous+k,start);
          else {
            face(previous+j,previous+k,start+j);
            face(previous+k,start+k,start+j);
          }
        }
      }
      previous = start;
    }
  }

  function oval(profile, glazed = false, offset = 0) {
    loft(profile.map(([x,h,w,y,finish]) => Array.from({length:w ? 48 : 1}, (_,j) => {
      const a = j*Math.PI/24;
      return [x, y+h*Math.cos(a), offset+w*Math.sin(a), finish];
    })), glazed);
  }
  const satin = 0xf7f9fa, inlay = 0xd1d8df, bevel = 0xffffff;
  oval([
    [-.995,0,0,.002,inlay],[-.92,.028,.065,.001,inlay],
    [-.78,.065,.149,-.002,satin],[-.61,.088,.175,-.004,satin],
    [-.31,.112,.193,.004,satin],[.03,.12,.17,.005,satin],
    [.261,.111,.124,.007,satin],[.38,.096,.105,0,satin],
    [.505,.091,.09,-.004,satin],[.724,.076,.083,-.008,satin],
    [.808,.069,.077,-.012,inlay],[.82,.066,.075,-.013,0xbec6cd],
    [1.06,.031,.032,-.025,0xd3dbe1],[1.19,0,0,-.03,bevel],
  ]);
  // A low ridge surrounds the inset strip of smoked glass.
  oval([
    [.02,0,0,.099,inlay],[.25,.033,.063,.107,bevel],
    [.425,.051,.079,.092,inlay],[.589,.041,.075,.083,inlay],
    [.697,.022,.056,.066,inlay],[.74,0,0,.052,inlay],
  ]);
  oval([
    [.256,0,0,.132,satin],[.316,.025,.044,.126,satin],
    [.444,.053,.064,.116,satin],[.535,.058,.066,.11,satin],
    [.585,.055,.062,.104,inlay],[.59,.055,.061,.103,inlay],
    [.654,.041,.052,.089,satin],[.724,.013,.026,.071,satin],
    [.735,0,0,.063,satin],
  ],true);
  for(const side of sides){
    oval([
      [-1.068,0,0,.016,0x414853],[-1.066,.059,.056,.016,0x171e29],
      [-1.063,.065,.064,.016,0x626e7c],[-1.058,.067,.067,.016,0x93999f],
      [-.965,.074,.074,.016,0x535b64],[-.94,.075,.075,.016,0x90989a],
      [-.934,.076,.076,.016,0x353d47],[-.924,.077,.077,.016,inlay],
      [-.78,.083,.088,.008,satin],[-.532,.098,.097,.006,satin],
      [-.283,.098,.099,.006,0xf3f3f4],[.038,.081,.096,-.006,inlay],
      [.194,.072,.078,-.01,0xeaecef],[.324,0,0,-.012,inlay],
    ],false,side*.107);
  }

  // Tightly spaced folds catch the light along the leading edge. Keep the
  // inlay continuous along the curve, including the underside of each tip.
  const fold = [
    [0,0,inlay],[.027,.31,inlay],[.11,.53,inlay],[.126,.57,satin],
    [.37,.86,satin],[.68,1,satin],[.89,.72,satin],[.976,.37,bevel],
    [1,0,bevel],[.967,-.34,bevel],[.69,-.64,satin],[.27,-.57,satin],
    [.075,-.28,inlay],
  ];
  for (const side of sides) {
    function ribbon(rows, tilt) {
      const up = Math.cos(tilt), across = Math.sin(tilt);
      loft(rows.map(([z,y,back,front,h]) => {
        if (!h) return [[back,y,side*z,inlay]];
        return fold.map(([u,v,color]) => [
          back+(front-back)*u, y+up*v*h, side*(z-across*v*h), color,
        ]);
      }), false, side>0);
    }
    // Clipped, straight edges keep the silhouette legible from far away.
    ribbon([
      [0,.004,-.747,.43,.067],[.122,.005,-.73,.281,.06],
      [.211,.005,-.69,.196,.047],[.436,.005,-.625,-.094,.025],
      [.674,.008,-.594,-.401,.014],[.708,.008,-.606,-.445,.009],
      [span,tipY,tipX,-.458,.004],[span+.001,tipY,-.606,-.468,.001],
    ],0);
    ribbon([
      [.115,.002,-.858,-.328,.035],[.166,.054,-.882,-.432,.027],
      [.226,.136,-.919,-.568,.022],[.317,.263,-.978,-.786,.011],
      [.326,.27,-.959,-.8,.002],
    ],.96);
    ribbon([
      [.053,.008,-.016,.568,.027],[.102,.013,-.01,.503,.021],
      [.313,.019,.073,.215,.012],[.344,.019,.113,.174,.002],
    ],.02);
    ribbon([
      [.159,-.003,-.931,-.632,.019],[.286,-.018,-.934,-.631,.013],
      [.374,-.025,-.902,-.705,.006],[.376,-.025,-.895,-.71,.001],
    ],-.12);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('glazed', new THREE.Float32BufferAttribute(glass,1));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function sculpture(geometry, variant) {
  const dark = variant === 'kestrel';
  const material = new THREE.MeshStandardMaterial({
    color:dark ? graphite : silver, vertexColors:true, side:THREE.DoubleSide,
    metalness:dark ? .18 : .27, roughness:dark ? .59 : .51,
  });
  applyLacquer(material);
  const paint = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'sky-matte-v7';
  // The painted sky has no environment map. Use a broad reflection of the
  // sky and a narrower horizon on the glass, both fixed in world space.
  material.onBeforeCompile = shader => {
    paint(shader);
    const varying = 'varying float vGlazed;\n';
    shader.vertexShader = varying + 'attribute float glazed;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvGlazed = glazed;');
    shader.fragmentShader = varying + shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      vec3 eye = normalize(vViewPosition);
      vec3 skyRay = reflect(-eye,normal);
      // The portrait studio is Y-up. Over the radius-100 globe, the local
      // vertical points out from Earth's centre. Keep directions in view space.
      vec3 skyUp = dot(cameraPosition,cameraPosition)>10000.
        ? normalize(cameraPosition) : vec3(0.,1.,0.);
      vec3 zenith = mat3(viewMatrix)*skyUp;
      float rim = pow(1.-saturate(dot(eye,normal)),3.);
      float height = dot(skyRay,zenith)-.055;
      float blur = mix(.24,.045,vGlazed) + min(.25,fwidth(height));
      float horizon = 1.-smoothstep(0.,blur,abs(height));
      float sky = smoothstep(-.35,.65,height);
      vec3 light = mix(vec3(.075,.082,.09),vec3(.36,.395,.43),sky);
      // Base reflections on the current fill and the visible daylight.
      vec3 skyFill = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        skyFill += hemisphereLights[0].skyColor;
      #endif
      float skyEnergy = dot(skyFill,vec3(.2126,.7152,.0722));
      float sunsetGlint = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 sunView = directionalLights[0].direction;
        float elevation = dot(sunView,zenith);
        float sunPower = saturate(directionalLights[0].color.r*.35);
        float dayWeight = smoothstep(-.13,.22,elevation);
        skyEnergy = max(skyEnergy,1.42*sunPower)*mix(.18,1.,dayWeight);
        float dusk = smoothstep(-.07,.04,elevation)*(1.-smoothstep(.06,.36,elevation));
        sunsetGlint = sunPower*dusk*smoothstep(.87,.998,dot(skyRay,sunView));
      #endif
      float skyStrength = smoothstep(0.,1.4,skyEnergy);
      vec3 warm = vec3(.08,.039,.015)*sunsetGlint;
      if (vGlazed > .5) {
        // Smoked glass catches the brighter sky near the curved edges.
        diffuseColor.rgb = mix(vec3(.009,.017,.024),vec3(.033,.054,.071),sky);
        metalnessFactor = .12;
        roughnessFactor = .18;
        totalEmissiveRadiance += skyStrength*(light*(.038+.43*rim) + vec3(.085,.092,.10)*horizon) + warm;
      } else {
        // A soft mottled wash over the existing lacquer seams. Use signed
        // coordinates so the paint varies continuously across the surface.
        vec2 paintUV = lacquerPosition.xz + lacquerPosition.y*vec2(.48,-.74);
        float footprint = length(fwidth(paintUV));
        float coat = lacquerNoise(paintUV*vec2(2.9,3.8)+.26*lacquerNoise(paintUV*8.));
        float wear = lacquerNoise(paintUV*vec2(27.,13.))
                   * (1.-smoothstep(.01,.04,footprint));
        float wash = smoothstep(-.16,.16,coat+.14*wear)-.5;
        // The broad flat paint receives less skylight where it meets the
        // raised centre. Keep this soft contact shade fixed to the mesh.
        vec3 q = lacquerPosition;
        float centre = 1.-smoothstep(.125,.315,abs(q.z));
        float join = centre * (1.-smoothstep(.023,.106,abs(q.y)))
                     * smoothstep(-1.02,-.77,q.x) * (1.-smoothstep(-.04,.4,q.x));
        diffuseColor.rgb *= (1. - .35*join) * (1. + vec3(.22,.21,.195)*wash + .081*wear);
        roughnessFactor = clamp(roughnessFactor+.08*wash+.09*wear,.28,.94);
        totalEmissiveRadiance += skyStrength*(light*(diffuseColor.rgb*.53+.009)
                               + vec3(.081,.089,.096)*rim + vec3(.026,.029,.032)*horizon)
                               + .21*warm;
      }
    `).replace('#include <opaque_fragment>', `
      // Couple the foreground to the same air colour as the distant view.
      // Leave a little scattered blue at night even on unlit faces.
      float airDepth = smoothstep(.6,4.5,length(vViewPosition));
      float veil = mix(.025,.079,airDepth);
      vec3 haze = mix(vec3(.003,.006,.016),vec3(.28,.4,.57),skyStrength);
      outgoingLight = mix(outgoingLight,haze,veil);
      #include <opaque_fragment>
    `);
  };
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.variant = variant;
  return mesh;
}

// Standalone previews own their geometry so they can be disposed separately.
export function createRedJet(variant) {
  if (variant !== 'kestrel' && variant !== 'morrow') throw new RangeError('Unknown artwork variant');
  return sculpture(skin(),variant);
}

// The caller poses both children independently. They share only geometry.
export function createSkyPair() {
  const pair = new THREE.Group(), geometry = skin();
  pair.add(sculpture(geometry,'morrow'), sculpture(geometry,'kestrel'));
  return pair;
}
