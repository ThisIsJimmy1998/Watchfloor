import {createRedJet} from './flyby.js';
import {redFlight,redSurface,dressDeck} from './red-fleet.js';
import {serviceDeck} from './service-decks.js';
import {vesselClass} from './vessel-class.js';
import {buildHull} from './harbor-models.js';
import {blueMiniature,paletteFor} from './blue-art.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Local frame is +Z along the route, +Y away from Earth. All dimensions
// are display units for the globe's exaggerated vehicle scale.
const WHITE = 0xe7e6df, ALLOY = 0x99acb3, GLASS = 0x172f40, BLACK = 0x20262b;
const ORANGE = 0xe85b23, GOLD = 0xd89d45;
const sides = [-1, 1];
const halfPi = Math.PI / 2;
const cube = new THREE.BoxGeometry();
const tube = new THREE.CylinderGeometry(1, 1, 1, 16);
const wire = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true);
const sphere = new THREE.SphereGeometry(1, 12, 8);

// Bake rigid details into one indexed mesh per finish. Even the window
// frames and rail stanchions share a draw call with the painted metal.
function batch(group, name, options = {}) {
  const points = [], normals = [], colors = [], indices = [];
  const cabinLight = [];
  const transform = new THREE.Matrix4(), normal = new THREE.Matrix3();
  const vector = new THREE.Vector3(), color = new THREE.Color();
  function add(geometry, tint, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    const offset = points.length / 3;
    transform.makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
    transform.scale(vector.set(w, h, d)).setPosition(x, y, z);
    normal.getNormalMatrix(transform);
    color.set(tint);
    const a = geometry.attributes;
    for (let i = 0; i < a.position.count; i++) {
      vector.fromBufferAttribute(a.position, i).applyMatrix4(transform);
      points.push(vector.x, vector.y, vector.z);
      vector.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal);
      normals.push(vector.x, vector.y, vector.z);
      colors.push(color.r, color.g, color.b);
    }
    if (geometry.index) {
      for (const i of geometry.index.array) indices.push(offset + i);
    } else {
      for (let i = 0; i < a.position.count; i++) indices.push(offset + i);
    }
  }
  function finish() {
    if (!points.length) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    if (cabinLight.length) {
      geometry.setAttribute('cabinLight', new THREE.Float32BufferAttribute(cabinLight, 1));
    }
    geometry.setIndex(indices);
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: .53, metalness: .21, ...options,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function rod(tint, radius, a, b) {
    const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const length = v.length();
    const rotation = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
    v.multiplyScalar(length / 2).add(new THREE.Vector3(...a));
    add(radius < .014 ? wire : tube, tint, v.x, v.y, v.z, radius, length, radius, rotation.x, rotation.y, rotation.z);
  }
  function glass(geometry, brightness, tint, ...args) {
    add(geometry, tint, ...args);
    for (let i=0; i<geometry.attributes.position.count; i++) cabinLight.push(brightness);
  }
  const pane = (brightness,...args) => glass(cube,brightness,GLASS,...args);
  return { add, finish, rod, pane, glass, box: (...args) => add(cube, ...args),
    ball: (...args) => add(sphere, ...args), cylinder: (...args) => add(tube, ...args) };
}

// Connect successive cross-sections, with shared normals for curved skins.
function loft(rings) {
  const geometry = new THREE.BufferGeometry(), n = rings[0].length, indices = [];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rings.flat(2), 3));
  for (let row = 1; row < rings.length; row++) {
    for (let col = 0; col < n; col++) {
      const a = (row - 1) * n + col, b = (row - 1) * n + (col + 1) % n;
      indices.push(a, b, a + n, b, b + n, a + n);
    }
  }
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Keep the finishes in local coordinates so they follow the vehicle. A
// screen-space filter fades the fine paint and panel marks at globe scale.
function finishPaint(shader, surface) {
  shader.vertexShader = 'varying vec3 skinPos, skinNormal;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\n skinPos = position; skinNormal = normal;');
  shader.fragmentShader = `
    varying vec3 skinPos, skinNormal;
    float grain(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    float mottling(vec2 p) {
      vec2 cell = floor(p), t = smoothstep(vec2(0.),vec2(1.),fract(p));
      return mix(mix(grain(cell),grain(cell+vec2(1.,0.)),t.x),
                 mix(grain(cell+vec2(0.,1.)),grain(cell+1.),t.x),t.y);
    }
    float joint(float gap, float widthPx) {
      return (1.-smoothstep(0.,.002+widthPx,gap)) * min(1.,.004/widthPx);
    }
  ` + shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
    #include <roughnessmap_fragment>
    vec3 p = skinPos, face = abs(skinNormal);
    float footprint = max(.0001, length(fwidth(p))*.58);
    float detail = 1. - smoothstep(.004,.028,footprint);
    vec2 uvPaint = vec2(p.z+.57*p.y, p.x+.83*p.y);
    float fleck = (grain(floor(uvPaint*440.))-.5)*detail;
    float wear = mottling(uvPaint*vec2(12.,24.))-.5;
    roughnessFactor = clamp(roughnessFactor + .24*wear + .19*fleck,.28,.88);
    ${surface}
  `);
}

function paintedSteel(shader) {
  finishPaint(shader, `
    diffuseColor.rgb *= 1. + .22*fleck + .24*wear;
    if (p.y < .38 && face.y < .85) {
      vec2 uvSteel = vec2(p.z + .31*p.x, p.y);
      vec2 plate = uvSteel * vec2(3.7,11.);
      plate.x += floor(plate.y)*.5;
      vec2 edge = abs(fract(plate+.5)-.5) * vec2(.27,.091);
      float seam = joint(min(edge.x,edge.y),footprint);
      float stain = mottling(uvSteel*vec2(90.,6.));
      float runoff = smoothstep(.63,.89,stain+.18*fleck)*smoothstep(.08,.36,p.y+.12*wear);
      diffuseColor.rgb *= .89+.18*grain(floor(plate))-.38*seam;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.26,.072,.024), .62*detail*runoff);
      diffuseColor.rgb *= .45+.55*smoothstep(.01,.19,p.y+.018*wear);
      // Salt bloom just above the boot stripe, with a dark, glossy splash zone.
      float waterline = p.y + .021*wear + .01*(stain-.5);
      float dry = smoothstep(.064,.138,waterline);
      roughnessFactor *= .6 + .4*dry;
      diffuseColor.rgb += vec3(.045,.04,.032) * dry * (1.-smoothstep(.125,.17,waterline)) * stain;
    } else if (p.y < .405 && face.y > .95) {
      // Steel deck plates and soft contact shadows under the bridge,
      // funnel, paired winches and bollards.
      vec2 tile = vec2(p.x+.063,p.z)*vec2(8.,3.);
      tile.y += floor(tile.x)*.5;
      vec2 edge = abs(fract(tile+.5)-.5) * vec2(.125,.333);
      diffuseColor.rgb *= .9+.19*grain(floor(tile))-.41*joint(min(edge.x,edge.y),footprint);
      vec2 q = vec2(abs(p.x),p.z);
      float bridgeZ = deckCenters.x, stackZ = deckCenters.y;
      float gap = length(max(abs(q-vec2(0.,bridgeZ))-vec2(.36,.325),0.));
      gap = min(gap,length(max(abs(q-vec2(0.,stackZ))-vec2(.23,.174),0.)));
      gap = min(gap,length(q-vec2(.18,1.91))-.052);
      gap = min(gap,length(vec2(q.x-.306,abs(q.y+.25)-1.93))-.066);
      if (transferDeck) {
        float dz = clamp(floor((p.z+.765)/.622),0.,3.)*.622-.454;
        gap = min(gap, length(q-vec2(.312,dz))-.096);
        gap = min(gap, length(max(abs(q-vec2(0.,.475))-vec2(.192,1.18),0.)));
      }
      diffuseColor.rgb *= .4+.6*smoothstep(0.,.115,gap);
      // Warm work lights over the fore and aft mooring stations.
      vec2 pool = vec2(q.x-.32, abs(q.y+.25)-1.93) * vec2(5.2,3.6);
      totalEmissiveRadiance += night * vec3(.49,.29,.12) * exp(-dot(pool,pool));
    } else if (transferDeck && p.y>.564 && p.y<.568 && face.y>.95 && abs(p.x)<.054) {
      // Slip-resistant walkway grating. Fade out before the slats alias.
      float bar = abs(fract(p.z*61.)-.5);
      diffuseColor.rgb *= 1.-.64*detail*smoothstep(.08,.26,bar);
    } else if (p.y < .92 && face.y < .15) {
      float level = mod(p.y-.428,.17);
      diffuseColor.rgb *= 1.-.37*exp(-min(level,.17-level)*46.);
      diffuseColor.rgb *= .65+.35*smoothstep(.38,.48,p.y);
    }
  `);
  shader.fragmentShader = 'uniform vec2 deckCenters; uniform float night; uniform bool transferDeck;\n' + shader.fragmentShader;
}

function corrugatedSteel(shader) {
  finishPaint(shader, `
    vec3 cell = mod(p-vec3(0.,.51,-.895)+vec3(.089,.089,.2235),vec3(.178,.178,.447));
    vec3 edge = min(cell,vec3(.178,.178,.447)-cell);
    float gap = face.z>.5 ? min(edge.x,edge.y) : min(edge.z,face.y>.5?edge.x:edge.y);
    float ribs = fract(cell.z*42.5);
    float ribLight = smoothstep(.08,.25,ribs)-smoothstep(.52,.78,ribs);
    float panel = smoothstep(.009,.021,gap);
    float rust = smoothstep(.59,.84,mottling(vec2(p.z*77.,p.y*11.+p.x*18.))+.21*fleck);
    diffuseColor.rgb *= (.62+.38*panel)*(1.+.34*wear+.18*fleck);
    if(face.z<.5) diffuseColor.rgb *= 1.+detail*panel*(.51*ribLight-.26);
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.24,.076,.026),(.32+.4*(1.-panel))*rust*detail);
  `);
}

function aircraftPaint(shader) {
  finishPaint(shader, `
    float x = abs(p.x);
    diffuseColor.rgb *= 1.+.08*wear+.085*fleck;
    if (x<.237 && p.y<.234) {
      // Circumferential joins and a slightly darker belly.
      float ring = abs(fract((p.z+.033)*4.3)-.5)/4.3;
      diffuseColor.rgb *= (.8+.2*smoothstep(-.15,.09,p.y))*(1.-.26*joint(ring,footprint));
    } else if (x>.23 && p.y>-.09 && p.y<0. && face.y>.95 && p.z>-.8) {
      // Follow the taper of each wing, including the kink in the trailing edge.
      float front = .676-.556*x, rear = -.45+.03*x-.267*max(0.,x-.84);
      float chord = front-rear;
      float v = (p.z-rear)/chord;
      float rib = abs(fract(x*3.9)-.5)/3.9;
      float cut = min(abs(v-.21),abs(v-.87))*chord;
      float panel = joint(min(cut,rib),footprint);
      diffuseColor.rgb *= 1.-.48*panel-.19*step(v,.21)+.18*step(.87,v);
      diffuseColor.rgb *= .49+.51*smoothstep(.23,.44,x);
      roughnessFactor -= .13*step(.87,v);
    } else if (p.y<-.09 && x>.65 && x<.97) {
      float band = min(abs(p.z-.105),abs(p.z-.443));
      diffuseColor.rgb *= .76+.24*smoothstep(.035,.22,p.z)-.46*joint(band,footprint);
    }
  `);
}

function bridgeGlass(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    float rim = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight += vec3(.18,.31,.4)*(.05+.85*pow(rim,3.));
    #include <opaque_fragment>
  `);
}

function cabinGlass(shader) {
  bridgeGlass(shader);
  shader.vertexShader = 'attribute float cabinLight; varying float lightLevel;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      lightLevel = cabinLight * (.8 + .2 * normal.y);
    `);
  shader.fragmentShader = 'uniform float night; varying float lightLevel;\n' +
    shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      totalEmissiveRadiance += night * lightLevel * vec3(1.,.54,.21);
    `);
}

// Seven tiny camera-facing quads share one transparent pass. Bias each toward
// the lens by the bulb radius so the fixture itself doesn't hide the core.
function lampGlows(bridge, night, rescue) {
  const lamps = [];
  if (rescue) {
    lamps.push([-.161,1.347,-.097,.133,1,.72,.4]);
    for (const s of sides) lamps.push([s*.416,.921,.57,.092,1,.84,.59]);
  } else {
    lamps.push([0,1.676,bridge,.176,1,.59,.3],
      [-.483,1.06,bridge+.23,.124,.15,1,.62],[.483,1.06,bridge+.23,.124,1,.17,.09]);
  }
  for (const s of sides) for (const z of [1.68,-2.18]) lamps.push([s*(rescue && z>0 ? .364 : .388),.55,z,.133,1,.79,.49]);
  return glowQuads(lamps,night);
}

// The same pass for any list of lamps. Each one is a position, a halo
// radius and a colour.
function glowQuads(lamps, night) {
  const positions = [], corners = [], colors = [], indices = [];
  for (const [x,y,z,radius,r,g,b] of lamps) {
    const i = positions.length / 3;
    for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      positions.push(x,y,z);
      corners.push(u,v,radius);
      colors.push(r,g,b);
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('corner',new THREE.Float32BufferAttribute(corners,3));
  geometry.setAttribute('tint',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    uniforms:{night},
    vertexShader:`
      attribute vec3 corner, tint;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        offset = corner.xy;
        hue = tint;
        vec4 center = modelViewMatrix * vec4(position,1.);
        center.xyz += vec3(offset,.18) * corner.z * length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader:`
      uniform float night;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        float r2 = dot(offset,offset);
        float strength = .87*exp(-44.*r2) + .26*exp(-4.8*r2);
        gl_FragColor = vec4(hue, night * strength);
        #include <colorspace_fragment>
      }`,
  });
  const glow = new THREE.Mesh(geometry,material);
  glow.name = 'lamp-glows';
  glow.visible = false;
  return glow;
}

// The outline doubles as the handrail path. Sample the quarters more
// closely than the parallel sides so the rail follows the deck edge.
function freighterRim() {
  const side = new THREE.Path();
  side.moveTo(.307,-2.4);
  side.bezierCurveTo(.533,-2.4,.55,-2.099,.55,-1.6);
  side.lineTo(.55,.9);
  side.bezierCurveTo(.55,1.615,.345,2.191,.012,2.64);
  const points = side.getPoints(10);
  return [...points.map(p=>[-p.x,p.y]), ...points.reverse().map(p=>[p.x,p.y])];
}

function ship(body, trim, load, asset, accent, service) {
  const { box, rod, cylinder, ball } = body;
  const transfer = asset.kind === 'logistics';
  const ferry = /ferry/i.test(asset.role || asset.id);
  const support = /support|R-SOUTH/i.test(asset.role || asset.id);
  const cargo = asset.kind === 'transport' || transfer;
  const merchant = asset.kind === 'transport' && asset.side === 'neutral';
  const variant = (Number(asset.id?.split('-').at(-1)) || 0) % 3;
  const hull = service ? accent : transfer ? [0x3b535c,0x19484e,0x425673][variant] :
    ferry ? 0xd8dbd7 : merchant ? 0x254e67 : support ? 0x365669 :
    cargo ? [0x233e57,0x234954,0x633e36][variant] : 0x994231;
  const stations = [[-2.4,.33],[-2.34,.44],[-2.13,.51],[-1.6,.55],[.9,.55],
    [1.39,.51],[1.75,.43],[2.1,.31],[2.41,.16],[2.64,.012]];
  // Clockwise around the deck when seen from above.
  const rescue = service==='rescue';
  const rescueRim = [[-2.4,.43],[-2.28,.517],[-1.91,.55],[.6,.55],[1.05,.507],
    [1.45,.449],[1.78,.371],[2.19,.249],[2.49,.13],[2.79,.009]];
  const rim = rescue ? [...rescueRim.map(([z,x])=>[-x,z]), ...rescueRim.reverse().map(([z,x])=>[x,z])] :
    cargo || service ? freighterRim() :
    [...stations.map(([z,x]) => [x,z]), ...stations.slice().reverse().map(([z,x]) => [-x,z])].reverse();
  // Finer waterlines forward give the bow its flare, and a shorter
  // waterline than deck rakes the stem and the counter.
  const tip = Math.max(...rim.map(([,z])=>z));
  const ring = (y, w, length, hollow=0) => rim.map(([x,z]) =>
    [x*w*(1-hollow*THREE.MathUtils.smoothstep(z,.9,tip)),y,z*length]);
  body.add(loft([ring(-.22,.62,.87,.3), ring(-.05,.94,.95,.24), ring(.066,.98,.965,.19)]), 0xa03927);
  body.add(loft([ring(.066,.98,.965,.19),ring(.115,.99,.972,.16)]), BLACK);
  body.add(loft([ring(.115,.99,.972,.16),ring(.31,1,1),ring(.347,1,1)]), hull);
  body.add(loft([ring(.347,1,1),ring(.362,1.007,1.001)]), ferry ? accent : BLACK);
  body.add(loft([ring(.362,1.007,1.001),ring(.38,1,1)]), ferry ? accent : WHITE);
  const deck = new THREE.Shape(rim.map(([x,z]) => new THREE.Vector2(x,-z)));
  body.add(new THREE.ShapeGeometry(deck), rescue ? 0x34494f : transfer ? 0x974b36 : 0x566564, 0,.38,0,1,1,1,-halfPi);
  // Solid bulwark round the bow in place of the open rail. It rises and
  // rakes toward the stem, which gives the flat-decked hull its sheer. Each
  // corner of the section is doubled to keep the plate edges crisp.
  const fore = 1.36;
  const section = ([x,z]) => {
    const t = (z-fore)/(tip-fore), top = .43+.095*t, lean = .07*t*t, side = Math.sign(x) || 1;
    const inner = side*Math.max(0,Math.abs(x)-.02);
    const a = [x*(1+.03*t),top,z+lean], b = [x,.372,z], c = [inner,.372,z-.02*t];
    const d = [inner*(1+.03*t),top,z+lean-.02*t];
    return [a,b,b,c,c,d,d,a];
  };
  const bow = rim.filter(([,z])=>z>=fore);
  body.add(loft(bow.map(section)), hull);
  for (let i=1; i<bow.length; i++) rod(WHITE,.006,section(bow[i-1])[0],section(bow[i])[0]);
  // Hawse pipes and stockless anchors on the flare, and draught marks at the stem.
  const flank = bow.filter(([x])=>x>0).reverse();
  const at = z => {
    const i = Math.max(1,flank.findIndex(([,v])=>v>=z));
    const [x0,z0] = flank[i-1], [x1,z1] = flank[i], t = (z-z0)/(z1-z0);
    return [x0+(x1-x0)*t,Math.atan2(x0-x1,z1-z0)];
  };
  for (const s of sides) {
    const z = tip-.4, [x,turn] = at(z);
    cylinder(0x4d585c,s*(x+.002),.3,z,.036,.03,.036,0,-s*turn,halfPi);
    cylinder(BLACK,s*(x+.012),.3,z,.024,.016,.024,0,-s*turn,halfPi);
    box(BLACK,s*(x+.006),.24,z,.016,.11,.018,0,-s*turn);
    box(BLACK,s*(x+.002),.19,z,.016,.03,.09,0,-s*turn);
    for (let i=0;i<7;i++) {
      const zm = tip-.2, [xm,yaw] = at(zm);
      box(WHITE,s*(xm*(.86+.02*i)+.003),.13+.026*i,zm-.01,.005,.008,i%2 ? .03 : .055,0,-s*yaw);
    }
  }
  for (let i=0; i<rim.length; i++) {
    const [x,z] = rim[i], [u,v] = rim[(i+1)%rim.length];
    if (z>=fore && v>=fore) continue;
    for (const y of [.424,.46]) rod(ALLOY,.004,[x,y,z],[u,y,v]);
    const count = Math.ceil(Math.hypot(x-u,z-v)/.22);
    for (let j=0;j<count;j++) box(WHITE,x+(u-x)*j/count,.42,z+(v-z)*j/count,.011,.08,.011);
  }
  const bridge = cargo ? -1.56 : service ? .865 : .54;
  // Forepeak hatch with a raised coaming, dog handles and hinge plates.
  box(BLACK,0,.389,2.063,.214,.018,.256);
  box(0x95a5a5,0,.407,2.063,.198,.022,.236);
  box(0x596867,0,.42,2.063,.161,.006,.202);
  // Draft scales, fairleads, foredeck capstans and mooring lines.
  for (const s of sides) {
    box(ALLOY,s*.057,.421,1.957,.039,.013,.058);
    box(WHITE,s*.058,.429,2.126,.037,.012,.009);
    for (let j=0;j<4;j++) box(GOLD,s*.108,.384,1.79+j*.03,.045,.007,.014,0,s*.51);
    for (let i=0;i<8;i++) box(WHITE,s*(.545+.0007*i),.14+.024*i,-1.44,.006,.008,i%2 ? .031 : .062);
    for (const z of [-1.24,-.78,-.32,.14,.6]) box(BLACK,s*.55,.313,z,.009,.022,.079);
    box(GOLD,s*.465,.382,-.32,.014,.004,3.18);
    box(BLACK,s*.154,.393,2.225,.09,.028,.153);
    rod(BLACK,.012,[s*.18,.432,1.91],[s*.154,.411,2.225]);
    for (const z of [1.68,-2.18]) {
      cylinder(ALLOY,s*(rescue && z>0 ? .364 : .388),.46,z,.009,.16,.009);
      ball(WHITE,s*(rescue && z>0 ? .364 : .388),.55,z,.018,.018,.018);
      box(BLACK,s*.306,.39,z,.104,.02,.158);
      for (const dz of [-.044,.044]) cylinder(ALLOY,s*.306,.421,z+dz,.023,.062,.023);
    }
  }
  if (cargo || service) {
    // A pair of deckhands on the bow give the fixtures a human scale.
    for (const side of sides) {
      const x=side*.216, z=1.552+side*.046;
      for(const sign of sides){
        rod(0x28394a,.008,[x+sign*.013,.381,z+sign*.01],[x+sign*.006,.431,z]);
        rod(0x243d50,.007,[x+sign*.017,.465,z],[x+sign*.024,.437,z+.013]);
      }
      cylinder(side<0?ORANGE:0xe2ba30,x,.449,z,.019,.045,.019);
      cylinder(WHITE,x,.444,z,.02,.007,.02);
      ball(0x96634a,x,.483,z,.012,.014,.012);
      ball(WHITE,x,.492,z,.015,.009,.015);
      cylinder(WHITE,x,.489,z+.003,.017,.004,.017);
    }
  }
  if (rescue) {
    serviceDeck(load,trim,true);
    return new THREE.Vector2(.74,.03);
  }
  // Small radii on the steel deckhouses catch the sun along the corners.
  function casing(tint,y,z,w,h,d,r) {
    if (cargo || service) body.add(new RoundedBoxGeometry(w,h,d,2,r),tint,0,y,z);
    else box(tint,0,y,z,w,h,d);
  }
  casing(WHITE,.66,bridge,.72,.56,.65,.032);
  for (let level=service ? 2 : 0; level<3; level++) {
    const y = .49+level*.17;
    box(ALLOY,0,y-.062,bridge,.78,.024,.71);
    for(const s of sides) {
      for(let i=-2;i<=2;i++) trim.pane((i+level+s)%3 ? .51 : 0,s*.362,y,bridge+i*.11,.012,.052,.065);
      for(let i=-3;i<=3;i++) trim.pane((i+level*2+s)%3 ? .39 : 0,i*.09,y,bridge+s*.326,.05,.05,.012);
    }
  }
  // The wheelhouse stands inboard of open bridge wings, which reach the
  // ship's side under a steel dodger and carry the side lights.
  casing(WHITE,.951,bridge,.99,.08,.58,.017);
  trim.pane(.88,0,1.043,bridge,.66,.11,.51);
  casing(WHITE,1.113,bridge,.72,.042,.576,.012);
  for (let i=-3;i<=3;i++) box(WHITE,i*.107,1.045,bridge,.013,.13,.52);
  for(const s of sides) {
    box(WHITE,s*.414,1.026,bridge+.278,.164,.072,.012);
    box(WHITE,s*.49,1.026,bridge+.14,.012,.072,.29);
    box(0x596867,s*.412,.993,bridge,.15,.006,.5);
    for (const dz of [-.27,-.12]) rod(ALLOY,.004,[s*.49,.99,bridge+dz],[s*.49,1.06,bridge+dz]);
    rod(ALLOY,.004,[s*.49,1.06,bridge-.27],[s*.49,1.06,bridge]);
    rod(ALLOY,.004,[s*.34,1.06,bridge-.27],[s*.49,1.06,bridge-.27]);
    ball(s<0 ? 0x33df9b : 0xff492d,s*.483,1.06,bridge+.23,.021,.022,.021);
    if (!service) {
      ball(ORANGE,s*.451,.594,bridge-.12,.071,.066,.212);
      ball(ORANGE,s*.451,.636,bridge-.12,.057,.058,.154);
      trim.pane(0,s*.502,.64,bridge-.1,.012,.023,.119);
      for (const dz of [-.24,.014]) {
        rod(WHITE,.011,[s*.38,.534,bridge+dz],[s*.458,.764,bridge+dz]);
        rod(BLACK,.004,[s*.458,.764,bridge+dz],[s*.458,.621,bridge+dz]);
        box(WHITE,s*.515,.599,bridge+dz,.008,.034,.02);
      }
    }
    // One satellite dome to port and a second radar scanner to starboard.
    cylinder(WHITE,s*.24,1.2,bridge,.03,.14,.03);
    if (s>0) ball(WHITE,s*.24,1.29,bridge,.07,.07,.07);
    else box(WHITE,s*.24,1.28,bridge,.23,.026,.036,0,-.42);
    cylinder(BLACK,s*.18,.431,1.91,.051,.102,.051);
    cylinder(ALLOY,s*.18,.49,1.91,.061,.021,.061);
  }
  cylinder(WHITE,0,1.386,bridge,.023,.524,.023);
  box(ALLOY,0,1.49,bridge,.415,.023,.035);
  rod(ALLOY,.007,[-.2,1.49,bridge],[0,1.18,bridge]);
  rod(ALLOY,.007,[.2,1.49,bridge],[0,1.18,bridge]);
  ball(ORANGE,0,1.676,bridge,.03,.03,.03);
  for (const s of sides) {
    rod(BLACK,.003,[0,1.612,bridge],[s*.33,1.134,bridge-.218]);
    rod(ALLOY,.006,[s*.33,1.134,bridge+.07],[s*.33,1.389,bridge+.07]);
    box(BLACK,s*.197,1.137,bridge+.216,.258,.008,.061);
    // Ventilators and grilles either side of the mast.
    box(0x4a585e,s*.196,1.144,bridge-.165,.193,.02,.147);
    box(ALLOY,s*.196,1.161,bridge-.165,.18,.019,.132);
    for(let j=-2;j<=2;j++) box(BLACK,s*.196,1.172,bridge-.165+j*.022,.139,.005,.01);
    box(ALLOY,s*.3,1.141,bridge+.112,.092,.016,.069);
  }
  box(WHITE,0,1.374,bridge+.044,.289,.029,.047,0,.32);
  const stack = cargo ? -2.09 : service ? -.235 : -.18;
  casing(WHITE,.595,stack,.46,.43,.347,.031);
  casing(accent,.89,stack,.32,.21,.25,.052);
  casing(BLACK,1.02,stack,.33,.06,.26,.023);
  if (cargo) {
    // Access ladder, weather door and vent on the exposed aft bulkhead.
    for (const x of [-.158,-.088]) rod(ALLOY,.006,[x,.404,stack-.191],[x,.855,stack-.191]);
    for (let j=0;j<9;j++) box(ALLOY,-.123,.43+j*.046,stack-.191,.078,.008,.012);
    box(0x687980,.053,.496,stack-.176,.108,.191,.009);
    box(0xc5c9c4,.053,.495,stack-.182,.093,.177,.007);
    box(BLACK,.079,.491,stack-.188,.024,.008,.009);
    box(0x46545c,.091,.69,stack-.177,.153,.089,.012);
    for (let i=-2;i<=2;i++) box(ALLOY,.091,.69+i*.016,stack-.188,.145,.008,.014);
    for (const s of sides) {
      // Bridge wing overhang braces and the narrow roof guardrail.
      for (const dz of [-.188,.188]) rod(WHITE,.01,[s*.359,.785,bridge+dz],[s*.464,.921,bridge+dz]);
      for (const dz of [-.25,0,.25]) rod(ALLOY,.004,[s*.34,1.13,bridge+dz],[s*.34,1.195,bridge+dz]);
      rod(WHITE,.005,[s*.34,1.195,bridge-.25],[s*.34,1.195,bridge+.25]);
      rod(WHITE,.005,[-.34,1.195,bridge+s*.25],[.34,1.195,bridge+s*.25]);
      for (const x of [-.17,0,.17]) rod(ALLOY,.004,[x,1.13,bridge+s*.25],[x,1.195,bridge+s*.25]);
    }
  }
  for (const s of sides) {
    cylinder(0x555b60,s*.088,1.06,stack,.057,.106,.057);
    cylinder(0x101517,s*.088,1.114,stack,.047,.004,.047);
    box(BLACK,s*.232,.654,stack,.008,.184,.239);
    for(let j=0;j<6;j++) box(ALLOY,s*.24,.577+j*.03,stack,.014,.012,.222,0,0,-s*.36);
    box(WHITE,s*.161,.937,stack,.008,.029,.25);
  }
  if (service) {
    serviceDeck(load,trim,false);
    return new THREE.Vector2(bridge,stack);
  }
  function crane(x,z,reach) {
    cylinder(GOLD,x,.599,z,.073,.438,.073);
    cylinder(BLACK,x,.806,z,.079,.044,.079);
    box(GOLD,x,.888,z,.136,.142,.148);
    trim.pane(0,x,.899,z+.067,.128,.072,.02);
    if (cargo) {
      box(0x8b692e,x,.965,z,.151,.014,.163);
      for (const s of sides) {
        trim.pane(0,x+s*.068,.899,z+.015,.008,.068,.092);
        rod(ALLOY,.009,[x+s*.043,.849,z+.069],[x+s*.017,.981,z+reach*.45]);
      }
      cylinder(0xb58a35,x,.431,z,.093,.102,.093);
      cylinder(ALLOY,x,.5,z,.081,.019,.081);
    }
    const tip = [x,1.044,z+reach];
    rod(GOLD,.033,[x,.929,z],tip);
    rod(GOLD,.019,[x,.911,z],[x,1.166,z]);
    for(const side of sides) rod(BLACK,.004,[x,1.166,z],[x+side*.021,1.044,z+reach]);
    rod(BLACK,.006,tip,[x,.869,z+reach]);
    box(GOLD,x,.855,z+reach,.039,.056,.041);
  }
  function reel(x,z) {
    box(0x323b41,x,.429,z,.31,.098,.26);
    cylinder(BLACK,x,.572,z,.14,.276,.14,0,0,halfPi);
    for (const side of sides) {
      cylinder(GOLD,x+side*.142,.572,z,.159,.019,.159,0,0,halfPi);
      cylinder(ALLOY,x+side*.156,.572,z,.051,.017,.051,0,0,halfPi);
    }
    for(let i=-4;i<=4;i++) cylinder(0x454c4d,x+i*.029,.572,z,.145,.018,.145,0,0,halfPi);
  }
  if (transfer) {
    // Two bright hose baskets and connection cabinets sit outside the
    // catwalk. Their circular outlines remain distinct in monochrome.
    const hose = new THREE.TorusGeometry(.108,.015,6,20);
    for (const side of sides) {
      const x=side*.319;
      box(0x563c31,x,.4,.468,.258,.039,.26);
      for(let i=0;i<4;i++)body.add(hose,0xde7725,x,.436+i*.029,.468,1,1,1,halfPi);
      box(0xde9b2b,x,.485,1.102,.182,.206,.212);
      box(WHITE,x,.594,1.102,.193,.013,.221);
      for(const dz of sides){
        cylinder(BLACK,x+side*.098,.49,1.102+dz*.046,.036,.031,.036,0,0,halfPi);
        cylinder(ALLOY,x+side*.118,.49,1.102+dz*.046,.024,.012,.024,0,0,halfPi);
      }
    }
    const flange = new THREE.CylinderGeometry(1,1,1,12);
    const handwheel = new THREE.TorusGeometry(.031,.005,5,14);
    // Elbows run from the elevated header down into the deck.
    const bend = new THREE.TorusGeometry(.06,.026,10,8,halfPi);
    for (const side of sides) {
      reel(side*.24,-.938);
      for (const z of [-.454,.168,.79,1.412]) {
        cylinder(0x64362d,side*.312,.41,z,.111,.06,.111);
        cylinder(ALLOY,side*.312,.446,z,.078,.022,.078);
        cylinder(0x4d6064,side*.312,.458,z,.063,.008,.063);
        cylinder(0xa5aaa4,side*.312,.466,z,.055,.01,.055);
        for (const d of sides) box(ALLOY,side*.312,.479,z+d*.036,.042,.016,.011);
        box(ALLOY,side*.11,.427,z,.22,.09,.032);
        rod(WHITE,.015,[side*.2,.494,z],[side*.311,.475,z]);
        rod(BLACK,.008,[side*.188,.51,z],[side*.188,.578,z]);
        body.add(handwheel,ORANGE,side*.188,.58,z,1,1,1,halfPi);
        for (const a of [0,halfPi]) box(ORANGE,side*.188,.58,z,.062,.007,.007,0,a);
        // Paired bolted flanges and low transverse pipe saddles.
        box(0x5e5144,side*.11,.455,z-.091,.219,.025,.032);
        for(let i=0;i<3;i++) {
          const x=side*(.043+i*.072);
          body.add(flange,0x49545a,x,.49,z-.084,.033,.031,.033,halfPi);
          body.add(flange,ALLOY,x,.49,z-.083,.035,.012,.035,halfPi);
        }
      }
      for(let i=0;i<3;i++) {
        const x=side*(.043+i*.072);
        const tint=i===2?0xcda14c:i===1?0x96a3a6:WHITE;
        rod(tint,.026,[x,.49,-.656],[x,.49,1.606]);
        for(const s of sides) {
          const z = s<0?-.716:1.666;
          body.add(bend,tint,x,.43,z-s*.06,1,1,1,0,-s*halfPi);
          rod(ALLOY,.026,[x,.43,z],[x,.38,z]);
        }
      }
      for (let j=0;j<=10;j++) box(WHITE,side*.05,.61,-.751+j*.24,.009,.103,.01);
      for (const y of [.611,.661]) rod(ALLOY,.005,[side*.05,y,-.751],[side*.05,y,1.649]);
      box(0xcbb972,side*.05,.567,.453,.01,.012,2.438);
    }
    box(0x88979a,0,.548,.453,.106,.037,2.438);
    crane(.368,-.236,.667);
  } else if (cargo) {
    const paints = merchant ? [0xa94731,0x336080,0xc28438,0x387776,0x984632,0xb3b1a6,0x274758]
      : [0x257679,0x964934,0x465e7b,0xad893e,0xd6cdb8,0x795c4c];
    let seed = 19;
    for (const ch of String(asset.id)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const random = () => ((seed = (1664525*seed+1013904223) >>> 0) / 4294967296);
    const outer = merchant ? 2 : 1;
    if (!merchant) {
      crane(-.375,-.854,.87);
      crane(.375,.497,.82);
    }
    // Channel guides stay attached to the hatch coamings after unloading.
    for(const sign of sides)for(let i=0;i<=6;i++){
      const x=sign*(outer*.178+.117), z=-1.118+i*.447;
      box(0x677982,x,.518,z,.016,.25,.031);
      box(GOLD,x,.643,z,.026,.021,.037);
      box(BLACK,x,.398,z,.043,.037,.065);
    }
    for(let row=0;row<6;row++) {
      const z=-.895+row*.447;
      box(0x363f41,0,.399,z,merchant ? .926 : .611,.038,.437);
      box(0x72807d,0,.419,z,merchant ? .897 : .584,.009,.406);
      for(let j=-3;j<=3;j++) box(0x505e60,j*.072,.424,z,.009,.005,.396);
      // Lash the lower two tiers to the hatch coaming. Keep every tie
      // on the cargo batch so unloading also clears the restraints.
      for (const s of sides) {
        const x = s*(outer*.178+.093);
        for (const d of sides) {
          load.rod(0x91999a,.004,[x,.426,z+d*.198],[x,.765,z-d*.193]);
          load.box(0xbaa164,x,.6,z+d*.201,.011,.025,.025);
        }
      }
      for(let col=-outer;col<=outer;col++) {
        const x=col*.178, height=merchant ? 2+Math.floor(random()*2) : 2;
        for(let k=0;k<height;k++) {
          const paint = paints[Math.floor(random()*paints.length)], y=.51+k*.178;
          load.box(paint,x,y,z,.171,.17,.428);
          if(Math.abs(col)===outer) {
            for(let rib=-4;rib<=4;rib++) load.box(paint,x+Math.sign(x)*.087,y,z+rib*.043,.006,.151,.013);
            load.box(WHITE,x+Math.sign(x)*.091,y+.039,z-.121,.005,.027,.077);
          }
          if(row===5) {
            for(const dx of [-.061,-.019,.019,.061])
              load.box(ALLOY,x+dx,y,z+.215,.008,.146,.005);
            load.box(WHITE,x+.04,y+.047,z+.215,.033,.021,.005);
            for (const d of sides) load.box(0x303c40,x+d*.039,y-.028,z+.218,.05,.009,.005);
          }
          if(k===height-1) for(const d of sides)
            load.box(paint,x+d*.079,y+.087,z,.011,.006,.417);
        }
      }
    }
  } else if (ferry) {
    box(WHITE,0,.53,-1.13,.795,.3,1.4);
    box(ALLOY,0,.69,-1.13,.861,.044,1.47);
    box(WHITE,0,.782,-1.03,.659,.16,1.02);
    box(WHITE,0,.47,1.24,.653,.18,.672);
    // Glazed forward lounge under a flat roof.
    box(ALLOY,0,.567,1.24,.69,.014,.71);
    for(let i=-2;i<=2;i++) trim.pane(i%2 ? .3 : .55,i*.115,.48,1.577,.085,.07,.012);
    for(const s of sides) {
      for(let j=0;j<5;j++) trim.pane(j%2 ? .5 : .12,s*.327,.48,.99+j*.125,.012,.07,.085);
      for(let j=0;j<9;j++) trim.pane((j+s)%4 ? .62 : .09,s*.398,.56,-1.7+j*.144,.012,.087,.095);
      for(let j=0;j<6;j++) trim.pane(j%3 ? .46 : 0,s*.331,.79,-1.418+j*.15,.012,.079,.1);
      ball(ORANGE,s*.19,.92,-1.03,.108,.073,.347);
      for (const z of [-1.21,-.85]) box(WHITE,s*.19,.955,z,.192,.044,.025);
    }
    box(WHITE,0,.536,-2.077,.44,.31,.342);
    box(accent,0,.704,-2.077,.475,.03,.369);
    for (const side of sides) {
      box(accent,side*.396,.458,-1.13,.014,.063,1.387);
      for(let i=0;i<4;i++) cylinder(WHITE,side*.388,.754,-1.63+i*.284,.038,.21,.038,halfPi);
    }
  } else {
    box(WHITE,0,.469,1.231,.619,.177,.667);
    box(0x756e60,0,.391,-1.347,.84,.022,1.804);
    for (const side of sides) {
      box(GOLD,side*.372,.405,-1.347,.013,.006,1.699);
      for(let j=0;j<9;j++) box(WHITE,side*.333,.406,-.621-j*.18,.062,.007,.015);
    }
    if (support) {
      crane(-.279,-.767,-.976);
      for (const x of [.064,.261]) for(let j=0;j<5;j++) {
        const z=-.684-j*.31;
        box(0x353a37,x,.421,z,.186,.038,.278);
        box(j%2 ? 0xa37e54 : 0x798881,x,.524,z,.179,.172,.266);
        for(const dz of [-.079,.079]) box(0x464845,x,.526,z+dz,.182,.177,.014);
      }
      reel(-.19,-1.959);
    } else {
      reel(0,-1.373);
      for(const side of sides) {
        rod(GOLD,.036,[side*.34,.406,-2.086],[side*.269,1.085,-2.308]);
        rod(ALLOY,.021,[side*.34,.406,-1.56],[side*.289,.864,-2.234]);
        box(0x364d5d,side*.204,.534,-.787,.301,.26,.407);
        box(WHITE,side*.204,.674,-.787,.312,.02,.417);
      }
      box(GOLD,0,1.085,-2.308,.609,.089,.083);
      cylinder(BLACK,0,1.037,-2.308,.073,.086,.073,0,0,halfPi);
      rod(BLACK,.008,[0,.706,-1.373],[0,1.074,-2.308]);
      rod(BLACK,.008,[0,1.037,-2.369],[0,.609,-2.369]);
      ball(ORANGE,0,.564,-2.369,.071,.091,.071);
    }
  }
  return new THREE.Vector2(bridge, stack);
}

// Animated foam, with the outer crests diverging from the bow and the
// central churn starting at the stern. No extra texture allocations.
function wakeMesh() {
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    uniforms:{clock:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float clock;
      float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711,.005837))));}
      float noise(vec2 q){
        vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float z=6.5-p.y, x=abs(p.x);
        float a=noise(vec2(p.x*9.,(z-clock)*4.));
        float b=noise(vec2(p.x*33.,(z-clock)*18.));
        float edge=.35*(1.-exp(-1.4*z))+.158*z;
        float crest=(edge-x+.17*(a-.5))/(.085+z*.021);
        float foam=exp(-crest*crest)*.8+smoothstep(4.5,5.3,z)*(1.-smoothstep(.16,.62+.065*z,x));
        float opacity=foam*(.16+a*.45+b*.51)*smoothstep(0.,1.3,z)*(1.-smoothstep(4.,13.,z));
        gl_FragColor=vec4(vec3(.72,.93,1.),opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const wake=new THREE.Mesh(new THREE.PlaneGeometry(6,13),material);
  wake.position.set(0,.025,-3.85);
  wake.rotation.x=halfPi;
  wake.name='wake';
  return wake;
}

function aircraft(body, trim, accent) {
  const { box, ball, add, cylinder } = body;
  const fuselage = [[-2,.008,.13],[-1.85,.076,.109],[-1,.209,.032],[-.58,.233,0],
    [1.21,.233,0],[1.44,.222,0],[1.61,.187,-.019],[1.78,.12,-.055],[1.86,.05,-.067],[1.88,.001,-.068]];
  add(loft(fuselage.map(([z,r,y])=>Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12;
    return [r*Math.cos(a),y+r*Math.sin(a),z];
  }))),WHITE);
  const sheet = (paint, profile, depth, x,y,z,rx,ry) => {
    const shape = new THREE.Shape(profile.map(([a,b])=>new THREE.Vector2(a,b)));
    const geometry = new THREE.ExtrudeGeometry(shape, {depth,bevelEnabled:true,bevelSegments:1,bevelSize:.009,bevelThickness:.008});
    add(geometry,paint,x,y,z,1,1,1,rx,ry);
  };
  sheet(accent,[[1.03,.124],[1.59,.773],[1.84,.79],[1.74,.12]],.043,-.021,0,0,0,halfPi);
  for(const s of sides) {
    const wing = (paint,shape,y,depth) => sheet(paint,shape.map(([x,z])=>[s*x,z]),depth,0,y,0,halfPi,0);
    wing(0xc2cdd2,[[.11,.615],[2.24,-.57],[2.24,-.76],[.84,-.428],[.12,-.45]],-.028,.052);
    wing(ALLOY,[[.115,.422],[.68,.13],[.75,-.349],[.15,-.407]],-.014,.012);
    wing(WHITE,[[.09,-1.137],[.856,-1.736],[.88,-1.89],[.08,-1.72]],.123,.031);
    box(accent,s*2.257,.04,-.672,.016,.2,.15,-.36,0,-s*.245);
    // Local +Z is the nose, so port is +X: red to port, green to starboard.
    ball(s<0 ? 0x42fdbd : 0xff361b,s*2.27,.136,-.64,.02,.017,.022);
    box(WHITE,s*.814,-.129,.149,.075,.19,.504);
    cylinder(accent,s*.814,-.232,.261,.128,.501,.128,halfPi);
    cylinder(ALLOY,s*.814,-.232,.522,.132,.043,.132,halfPi);
    cylinder(BLACK,s*.814,-.232,.547,.109,.018,.109,halfPi);
    ball(ALLOY,s*.814,-.232,.56,.04,.04,.058);
    cylinder(BLACK,s*.814,-.232,-.054,.088,.14,.088,halfPi);
    // Fan vanes, nacelle trim and flap-track fairings.
    for(let j=0;j<12;j++) {
      const a = j*Math.PI/6;
      box(0x5b686e,s*.814+.068*Math.cos(a),-.232+.068*Math.sin(a),.558,.07,.008,.006,0,0,a+.24);
    }
    cylinder(ALLOY,s*.814,-.232,.035,.129,.016,.129,halfPi);
    for (const x of [.59,1.04,1.53]) {
      const rear = -.45+.03*x-.267*Math.max(0,x-.84);
      ball(0x88999f,s*x,-.082,rear+.038,.026,.035,.151);
    }
    // Walkway markings and the airline's swept band on the fin.
    box(0x53666e,s*.489,-.005,-.28,.49,.004,.01,0,s*.061);
    box(0x53666e,s*.722,-.005,-.104,.01,.004,.361,0,-s*.116);
    box(WHITE,s*.031,.48,-1.56,.005,.06,.347,-.255);
    box(WHITE,s*.031,.405,-1.56,.005,.018,.347,-.255);
    // Three flight-deck panes on each side, wrapped round the nose.
    for (const [angle,width] of [[.42,.082],[.84,.078],[1.2,.06]]) {
      trim.box(GLASS,s*.198*Math.sin(angle),-.014+.198*Math.cos(angle),1.565,width,.012,.07,.2,0,-s*angle);
      box(0x687981,s*.2*Math.sin(angle+.21),-.014+.2*Math.cos(angle+.21),1.565,.008,.012,.074,.2,0,-s*(angle+.21));
    }
    box(accent,s*.232,-.037,.169,.01,.044,2.046);
    for(let j=0;j<21;j++) trim.box(GLASS,s*.228,.048,-.82+j*.098,.014,.059,.041);
    for(const z of [-.941,1.282]) {
      const x = z<0 ? .216 : .23;
      box(0x687981,s*x,.031,z,.012,.155,.089);
      box(WHITE,s*(x+.007),.031,z,.006,.144,.077);
      trim.box(GLASS,s*(x+.011),.058,z,.005,.041,.031);
      box(ORANGE,s*(x+.011),.005,z,.005,.008,.029);
    }
  }
}

function satellite(body, trim) {
  const { box, cylinder, rod, ball } = body;
  body.add(new THREE.CylinderGeometry(.516,.516,.89,8),GOLD,0,0,0,0.94,1,1,.0,Math.PI/8);
  for(const y of [-.455,.455]) cylinder(ALLOY,0,y,0,.504,.052,.504);
  for(const s of sides) {
    for(const t of sides) box(ALLOY,s*.309,0,t*.354,.043,.893,.045);
    box(WHITE,0,0,.479*s,.37,.642,.047);
    rod(ALLOY,.048,[s*.359,0,0],[s*2.43,0,0]);
    for(let j=0;j<3;j++) {
      const x=s*(.995+.618*j);
      box(ALLOY,x,0,0,.602,.034,1.51);
      for(let u=-1;u<=1;u++) for(let v=0;v<8;v++) {
        trim.box((v+u+j)%2 ? 0x1c4165 : 0x253960,x+u*.19,0,(v-3.5)*.183,.182,.042,.175);
      }
    }
    cylinder(WHITE,s*.264,.533,0,.105,.127,.105);
    ball(ALLOY,s*.264,.62,0,.097,.085,.097);
  }
  cylinder(GOLD,0,.84,0,.021,.798,.021);
  ball(WHITE,0,1.24,0,.046,.046,.046);
  const bowl = new THREE.LatheGeometry([[.002,0],[.13,-.012],[.3,-.061],[.47,-.152],[.614,-.275],
    [.614,-.306],[.47,-.185],[.3,-.092],[.13,-.042],[.002,-.03]].map(([r,y])=>new THREE.Vector2(r,y)),28);
  body.add(bowl,WHITE,0,-.48,0);
  for(const s of sides) rod(ALLOY,.012,[s*.446,-.667,0],[0,-.97,0]);
  cylinder(GOLD,0,-.982,0,.069,.153,.069);
}

function truck(body, trim, accent) {
  const { box, cylinder } = body;
  box(BLACK,0,.336,0,1.23,.202,2.657);
  box(accent,0,.84,.89,1.344,.802,.866);
  trim.box(GLASS,0,.987,.929,1.362,.321,.791);
  box(WHITE,0,1.245,.887,1.403,.105,.914);
  box(ALLOY,0,.433,1.346,1.454,.166,.128);
  box(BLACK,0,.651,1.331,.744,.249,.042);
  for(let j=0;j<4;j++) box(ALLOY,0,.57+j*.055,1.358,.703,.019,.029);
  box(0xb8b6a7,0,.9,-.511,1.39,.923,1.762);
  for(const s of sides) {
    box(WHITE,s*.548,.631,1.351,.219,.129,.044);
    box(accent,s*.627,1.008,1.322,.064,.408,.047);
    box(BLACK,s*.716,1.051,1.187,.129,.164,.077);
    for(let j=0;j<12;j++) box(ALLOY,s*.703,.917,-1.316+j*.145,.018,.872,.022);
    for(const z of [-1.031,-.372,.871]) {
      cylinder(BLACK,s*.656,.279,z,.277,.251,.277,0,0,halfPi);
      cylinder(ALLOY,s*.783,.279,z,.166,.033,.166,0,0,halfPi);
      cylinder(BLACK,s*.807,.279,z,.08,.028,.08,0,0,halfPi);
    }
    box(ORANGE,s*.56,.468,-1.401,.156,.104,.034);
  }
}

// The gallery and studio use one finished model, before posing it for the
// camera. Scale about the existing waterline. Local +X is the bow.
export function buildPortraitHull(type) {
  const hull=buildHull(type);
  if(!redSurface(type))return hull;
  const deck=new THREE.Group();
  deck.position.y=hull.userData.deckHeight;
  hull.add(deck);
  dressDeck(type,batch(deck,'Afterdeck',{roughness:.86,metalness:.04}));
  hull.scale.set(.65,type==='onyx' ? .51 : .554,type==='onyx' ? .426 : .478);
  return hull;
}

function workingVessel(asset,type) {
  const support=asset.id.startsWith('R-SOUTH-');
  const group=new THREE.Group();
  // Alternate working-boat finishes without changing the activity or the answer.
  const naval=redSurface(type);
  const trawler=!naval&&support&&Number(asset.id.split('-').at(-1))%2===0;
  const hull=naval ? buildPortraitHull(type) : buildHull(trawler?'sable':support?'ember':'onyx',false);
  group.add(wakeMesh(),hull);
  if(!naval){
    const deck=new THREE.Group();
    deck.position.y=hull.userData.deckHeight;
    hull.add(deck);
    fitWorkDeck(deck,support,hull.userData.night);
    hull.scale.setScalar(.62);
  }
  // Running lights and deck lamps come on with the hull's own night level.
  if(hull.userData.lamps?.length){
    hull.add(glowQuads(hull.userData.lamps.map(([x,y,z,r,g,b,radius])=>[x,y,z,radius*1.7,r,g,b]),hull.userData.night));
  }
  hull.rotation.y=-halfPi;
  group.traverse(o=>{o.userData.assetId=asset.id;});
  return group;
}

function fitWorkDeck(deck,support,night={value:0}){
  const {box,rod,cylinder,ball,finish}=batch(deck,support?'Cargo hoist':'Survey gantry');
  const yellow=0xe8ac29;
  box(0x495459,-3.3,.014,0,1.19,.028,support ? .64:.76);
  for(const side of sides) {
    box(WHITE,-3.31,.034,side*(support ? .312:.372),1.14,.008,.015);
  }
  if(support) {
    // A fixed hoist and a pair of rows of strapped wooden crates.
    for(const z of [-.012,.188])for(let i=0;i<4;i++){
      const x=-3.742+i*.268;
      box(BLACK,x,.056,z,.248,.04,.178);
      box(i%2?0xac835a:0x928469,x,.164,z,.243,.176,.171);
      for(const dx of [-.071,.071])box(0x393a38,x+dx,.165,z,.018,.184,.176);
    }
    cylinder(yellow,-2.866,.326,-.194,.102,.586,.102);
    cylinder(BLACK,-2.866,.612,-.194,.118,.07,.118);
    box(yellow,-2.866,.711,-.194,.205,.16,.191);
    box(GLASS,-2.854,.735,-.194,.121,.064,.202);
    const tip=[-3.793,.912,-.183];
    rod(yellow,.044,[-2.922,.751,-.194],tip);
    rod(yellow,.026,[-2.873,.751,-.194],[-2.87,1.01,-.194]);
    rod(BLACK,.009,[-2.87,1.01,-.194],tip);
    rod(BLACK,.009,tip,[-3.793,.485,-.183]);
    box(yellow,-3.793,.457,-.183,.055,.065,.054);
  } else {
    // Yellow stern frame with a cross-deck reel and buoy.
    const axle=-3.035;
    cylinder(BLACK,axle,.26,0,.191,.425,.191,halfPi);
    for(let i=-6;i<=6;i++)cylinder(0x707a78,axle,.26,i*.03,.198,.018,.198,halfPi);
    for(const side of sides){
      box(0x899693,axle,.15,side*.247,.36,.236,.061);
      cylinder(yellow,axle,.26,side*.222,.222,.034,.222,halfPi);
      cylinder(ALLOY,axle,.26,side*.248,.06,.085,.06,halfPi);
      rod(yellow,.044,[-3.511,.033,side*.316],[-3.845,.992,side*.32]);
      rod(ALLOY,.024,[-3.05,.033,side*.324],[-3.776,.809,side*.321]);
    }
    box(yellow,-3.845,.992,0,.096,.118,.717);
    rod(BLACK,.013,[-3.071,.452,0],[-3.845,.972,0]);
    rod(BLACK,.013,[-3.894,.989,0],[-3.894,.422,0]);
    ball(ORANGE,-3.894,.357,0,.083,.102,.083);
  }
  // The gear stands in the pool of the after deck floodlights.
  finish().material.onBeforeCompile=shader=>{
    shader.uniforms.night=night;
    shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance += night*.5*diffuseColor.rgb*vec3(1.5,1.02,.58);`);
  };
}

export function detailedModel(asset) {
  const squadron=redFlight(asset);
  if(squadron) {
    const model=new THREE.Group(), jet=createRedJet(squadron);
    jet.rotation.y=-halfPi;
    jet.scale.setScalar(2.22);
    jet.castShadow=jet.receiveShadow=true;
    model.name='Red fighter';
    model.add(jet);
    model.traverse(o=>{o.userData.assetId=asset.id;});
    return model;
  }
  const type = asset.kind==='ship' ? vesselClass(asset) : null;
  const service = type==='rescue' || type==='research' ? type : null;
  if (!service && asset.side==='red' && asset.kind==='ship' && /^R-(SURF|SOUTH)-/.test(asset.id)) {
    return workingVessel(asset,type);
  }
  if (asset.side==='blue' && (asset.kind==='aircraft'||asset.kind==='drone')) {
    return blueMiniature(paletteFor(asset),asset.id);
  }
  const group = new THREE.Group();
  let deckCenters, workDeck;
  const body = batch(group,'paint');
  const trim = batch(group,'glazing',{roughness:.18,metalness:.43});
  const accent = service==='rescue' ? 0xf54b12 : service==='research' ? 0x096d79 :
    asset.side==='red' ? 0xaf3a29 : asset.side==='blue' ? 0x235883 : 0x147874;
  switch(asset.kind) {
    case 'satellite': satellite(body,trim); break;
    case 'aircraft': aircraft(body,trim,accent); break;
    case 'ground': truck(body,trim,accent); break;
    default: {
      if (service) group.name=service;
      const load = batch(group,service==='rescue' ? 'Rescue launches' : service ? 'Research gantry' : 'containers');
      deckCenters = ship(body,trim,load,asset,accent,service);
      group.add(wakeMesh());
      const stacks = load.finish();
      if (service) workDeck=stacks;
      else if (stacks) stacks.material.onBeforeCompile = corrugatedSteel;
      if (stacks && !service && asset.status_timeline?.length) {
        stacks.userData.timeline = asset.status_timeline;
        updateDetailedModel(group,0);
      }
    }
  }
  const paint = body.finish(), windows = trim.finish();
  if (deckCenters) {
    const night = {value:0};
    group.add(lampGlows(deckCenters.x,night,service==='rescue'));
    if (service==='rescue') {
      group.scale.set(.945,.95,.86);
      workDeck.material.roughness=.34;
      workDeck.material.metalness=.09;
      windows.material.roughness=.095;
      windows.material.metalness=.28;
    }
    paint.material.roughness = .68;
    paint.material.onBeforeCompile = shader => {
      shader.uniforms.deckCenters = {value: deckCenters};
      shader.uniforms.transferDeck = {value: asset.kind === 'logistics'};
      shader.uniforms.night = night;
      paintedSteel(shader);
    };
    if (workDeck) workDeck.material.onBeforeCompile = paint.material.onBeforeCompile;
    windows.material.onBeforeCompile = shader => {
      shader.uniforms.night = night;
      cabinGlass(shader);
    };
  } else if (asset.kind === 'aircraft') {
    paint.material.roughness = .43;
    paint.material.onBeforeCompile = aircraftPaint;
    windows.material.onBeforeCompile = bridgeGlass;
  }
  group.traverse(o=>{o.userData.assetId=asset.id;});
  return group;
}

export function updateDetailedModel(group,t,nightAmount=0) {
  if(group.name==='blue-miniature'){
    const rotor=group.getObjectByName('spinning-art');
    if(rotor)rotor.rotation.z=t*22;
    return;
  }
  const wake=group.children[0];
  if(wake?.name!=='wake') return;
  wake.material.uniforms.clock.value=t*.78;
  const glow = group.getObjectByName('lamp-glows');
  if (glow) {
    glow.material.uniforms.night.value = nightAmount;
    glow.visible = nightAmount > 0;
  }
  const stacks = group.children[1];
  const timeline = stacks?.userData.timeline;
  if (timeline) {
    const state = timeline.findLast(entry => entry.t <= t);
    stacks.visible = state?.cargo_units !== 0;
  }
}
