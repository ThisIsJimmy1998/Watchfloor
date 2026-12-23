// Fill, verges and access on the north spit. All coordinates here are
// relative to the construction site, independent of the hosting scene.
import * as THREE from 'three';
import {hash, P, paint} from './target-works.js';

// The steep face is armour stone. Use a broken, irregular pattern in
// close EO views so the generic square paving never reads as a net.
// This changes only visible colour and surface roughness on the slope.
const revetment = /* glsl */ `
  if (wfSensor < .5 && shoreV.y > .18 && wfPixel < 2.) {
    vec2 rock = wp * .89 + .48*(n1.rg-.5);
    vec2 cell = floor(rock);
    float nearest = 9., nextRock = 9.;
    vec4 stoneTone = vec4(.5);
    for (int i=-1; i<=1; i++) for (int j=-1; j<=1; j++) {
      vec2 at = cell + vec2(float(i),float(j));
      vec4 wear = texture2D(wfGrainMap,(at+.5)/256.);
      vec2 delta = at + .13 + .74*wear.rg - rock;
      float squared = dot(delta,delta);
      if (squared < nearest) {
        nextRock=nearest;
        nearest=squared;
        stoneTone=wear;
      } else nextRock=min(nextRock,squared);
    }
    float joint = 1.-smoothstep(.015,.16+.34*wfPixel,sqrt(nextRock)-sqrt(nearest));
    float closeRock = 1.-smoothstep(.42,1.95,wfPixel);
    vec3 rubble = mix(vec3(.146,.139,.119),vec3(.47,.436,.383),stoneTone.b);
    rubble *= (.79+.38*n1.g+.11*stoneTone.a)*(1.-.44*joint*closeRock);
    float tide = 1.-smoothstep(.1,1.29,height+.32*(n1.b-.5));
    rubble = mix(rubble,rubble*vec3(.34,.44,.41),tide);
    col = mix(col,rubble,closeRock*smoothstep(.18,.56,shoreV.y));
  }
`;

export function revetmentFinish(material) {
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    before(shader);
    shader.fragmentShader=shader.fragmentShader.replace('/*wf-site-finish*/',revetment);
  };
  material.customProgramCacheKey=()=>key+'-reef-stone';
}

// Let salt grass break up across the coral itself. A separate raised
// rectangle would hide the patrol road and leave a straight green edge.
export function spitFinish(x, z, turn = 0) {
  return material => {
    const before = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'wf-north-spit';
    material.onBeforeCompile = shader => {
      before(shader);
      shader.uniforms.wfSpit = {value:new THREE.Vector4(x,z,Math.cos(turn),Math.sin(turn))};
      const vars = 'varying vec2 wfPlot; uniform vec4 wfSpit;\n';
      shader.vertexShader = vars + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvec2 wfFrom = position.xz - wfSpit.xy;\nwfPlot = vec2(wfFrom.x*wfSpit.z - wfFrom.y*wfSpit.w, wfFrom.x*wfSpit.w + wfFrom.y*wfSpit.z);');
      shader.fragmentShader = vars + shader.fragmentShader.replace('/*wf-site-finish*/', revetment + `
        // The station's ground, and past it the rest of the island's open fill, which only the optical picture redraws:
        // coral, dry grass and red-brown earth, as thin or as thick as the noise has it.
        float open_ = smoothstep(.7, .96, flatness), away = smoothstep(196.,370.,wfPlot.y), head = (1.-away) * open_;
        if (head > 0. || wfSensor < .5 && open_ > 0.) {
          vec2 p = wfPlot + 28.*(n3.rb-.5) + 7.*(n2.bg-.5);
          float verge = mix(min(min(300.-p.x, p.x+505.), p.y+290.), 99., away);
          float grass = .4*n3.g + .24*n2.a + .17*n1.r + .19*n4.r;
          // The clearing feathers across both meshes. Low spots around
          // the roll-off retain pockets of grass inside the graded edge.
          vec2 grade = abs((p-vec2(-5.,-112.))/vec2(251.,102.));
          vec2 cabin = abs((p-vec2(33.,-13.))/vec2(111.,58.));
          float cut = min(length(grade*grade),length(cabin*cabin));
          float cleared = 1.-smoothstep(.69,1.31,cut + .27*(n2.g-.5));
          float cover = smoothstep(.29,.66,grass + .11 - .13*smoothstep(86.,138.,p.y));
          cover *= smoothstep(12.,40.,verge) * (1.-cleared) * (1.-.25*away);
          float fleck = .32*n1.a+.44*n2.r+.24*n3.a;
          vec3 bed = mix(vec3(.206,.182,.148), vec3(.565,.484,.361),fleck);
          vec3 low = mix(vec3(.047,.094,.055), vec3(.29,.293,.145), n2.g*n1.b);
          vec4 grit = wfGrain(wfPlot/vec2(.49,1.15));
          float grain = mix(1.,.73+.54*grit.b,1.-smoothstep(.6,4.,wfPixel));
          vec3 crust = mix(bed,low,cover) * (.69+.55*n1.g+.16*n2.g)*grain;
          float rolls = wfGrain(vec2(wfPlot.x/34.,wfPlot.y/3.6)).r;
          crust *= 1.+cleared*(.15+.34*(rolls-.5));
          crust *= 1.-.16*smoothstep(.52,.8,n3.b*.68+n1.r*.32);
          crust = mix(crust, crust*vec3(1.16,.9,.78), .8*away*smoothstep(.5,.72,.6*n4.g+.4*n3.r)*(1.-cover));
          col = mix(col,crust,wfSensor < .5 ? open_ : head);
          lumpy = mix(lumpy,.18+.61*cover,head);
          lumpSize = mix(lumpSize,7.,head);
          radar = mix(radar,.202+.27*cover+.107*fleck,head);
          heat = mix(heat,.36+.095*fleck-.103*cover+.041*cleared,head);
        }
      `);
    };
  };
}

// Round each change of direction while keeping the road ends and all
// junctions fixed. Use the same centreline under both layers of paving.
function bends(route) {
  const path = [route[0]];
  for (let i = 1; i < route.length - 1; i++) {
    const [x,z] = route[i];
    const tangent = ([a,b]) => {
      const f = Math.min(.44, 18 / Math.hypot(a-x,b-z));
      return [x+(a-x)*f,z+(b-z)*f];
    };
    const [u,v] = tangent(route[i-1]), [a,b] = tangent(route[i+1]);
    for (let k = 0; k <= 5; k++) {
      const t = k/5, s = 1-t;
      path.push([u*s*s+2*s*t*x+a*t*t,v*s*s+2*s*t*z+b*t*t]);
    }
  }
  path.push(route.at(-1));
  return path;
}

// Adjacent spans share one cross-section at the intersection of their
// offset edges. Independent rectangles leave wedges on the outside of
// a bend. The rounded routes here have no hairpins or zero-length spans.
function course(d, path, width, finish, top, bottom = null) {
  const normals = path.slice(1).map(([x,z],i) => {
    const dx=x-path[i][0], dz=z-path[i][1], len=Math.hypot(dx,dz);
    return [-dz/len,dx/len];
  });
  const vertices = [];
  function quad(a,b,c,e) { vertices.push(...a,...b,...c,...a,...c,...e); }
  let left, right, footL, footR;
  for (let i=0; i<path.length; i++) {
    const [x,z]=path[i], [a,b]=normals[i-1] ?? normals[i], [c,e]=normals[i] ?? normals[i-1];
    const k=width/2/(1+a*c+b*e), dx=(a+c)*k, dz=(b+e)*k;
    const l=[x-dx,top,z-dz], r=[x+dx,top,z+dz];
    if (i) quad(left,right,r,l);
    if (bottom !== null) {
      const bl=[x-dx,bottom,z-dz], br=[x+dx,bottom,z+dz];
      if (i) {
        quad(left,l,bl,footL);
        quad(right,footR,br,r);
        quad(footL,bl,br,footR);
      } else quad(l,bl,br,r);
      if (i===path.length-1) quad(l,r,br,bl);
      footL=bl; footR=br;
    }
    left=l; right=r;
  }
  const strip = new THREE.BufferGeometry();
  strip.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  strip.computeVertexNormals();
  d.put(strip,finish,0,0,0,1,1,1);
  strip.dispose();
}

export function serviceBends(d, route, width, top) {
  const path = bends(route);
  course(d,path,width+2.5,P.gravel,top-.018);
  d.road(path, width, paint(0x66645d), top);
}

// A compacted wheelway with a loose gravel shoulder. The old haul
// tracks and trench relief stand above both courses of aggregate.
export function haulAccess(d) {
  const fork = [-33,-17], gate = [-36,30];
  const branches = [
    [[-40,96],[-40,88],gate,fork],
    [fork,[-88,-37],[-150,-59],[-150,-92]],
    [fork,[46,-33],[130,-44],[130,-80]],
    [gate,[6,16],[54,5],[65,5]],
  ];
  for (const route of branches) {
    const path = bends(route);
    course(d,path,10.4,P.gravel,.009,-.218);
    course(d,path,7.2,paint(0x8d8271,P.old),.015);
  }
  for (const [x,z] of [gate,fork]) d.spot(x,z,4.1,paint(0x8d8271,P.old),.015);
}

// The paved circuit at the north end follows the same seawall offsets as
// the gravel service road. Rounding the two layers independently would
// put the edge of the paving into the salt hedge at the corners.
export function spitPatrol(d, route, seaward) {
  const path = bends(route);
  course(d,path,9.8,P.gravel,.046);
  d.road(path,7.7,paint(0x89857c,P.old),.062);
  const shrubs = bends(seaward);
  let travelled = 0, next = 3;
  for (let i=1; i<shrubs.length; i++) {
    const [x,z]=shrubs[i-1], [u,v]=shrubs[i], len=Math.hypot(u-x,v-z);
    for (; next<travelled+len; next+=2.63+1.6*hash(Math.round(next),9)) {
      const k = Math.round(next);
      if (hash(k,3)<.102 || hash(Math.floor(next/20),99)<.116) continue;
      const t=(next-travelled)/len, offset=(hash(k,11)-.5)*1.33/len;
      d.streetTree(x+t*(u-x)+offset*(v-z),z+t*(v-z)-offset*(u-x),
        1.03+hash(k,12)*1.05,false,false);
    }
    travelled+=len;
  }
}

export function spitMargins(d) {
  // Connect both edges of the patrol loop to the inward haul road.
  const way = [[-272,86],[-262,104],[-240,116],[-42,116],[180,116],[214,108]];
  course(d,way,7.6,P.gravel,.057);
  d.road(way,5.8,paint(0x817c6e),.072);
  // A dusty entrance apron follows the truck turn into the fence gap.
  d.plate(-40,105,14.5,17,P.gravel,.08);
  for (const side of [-1,1]) {
    d.line(-40+side*5.74,98,-40+side*5.74,110,.29,paint(0xddd7c8),.089);
  }
  function thicket(path, seed, scale) {
    for (let i=1; i<path.length; i++) {
      const [x,z]=path[i-1], [a,b]=path[i], n=Math.ceil(Math.hypot(a-x,b-z)/4.5);
      for (let j=0; j<n; j++) {
        const k=seed+i*1024+j;
        if (hash(k,12)<.075 || hash(seed+i,Math.floor(j/7))<.116) continue;
        const t=(j+.71*hash(k,1))/n;
        const u=x+(a-x)*t+3*(hash(k,2)-.5), v=z+(b-z)*t+3*(hash(k,3)-.5);
        d.streetTree(u,v,scale*(1.57+1.64*hash(k,4)),false,false);
        if (hash(k,5) < .47) {
          d.streetTree(u+6*(hash(k,6)-.5),v+6*(hash(k,7)-.5),scale*(.91+hash(k,8)),false,false);
        }
      }
    }
  }
  thicket([[-314,39],[-310,-176],[-272,-213],[257,-218],[307,-170],[318,48]],291,1.22);
  thicket([[-255,87],[-155,89],[-66,84]],641,.94);
  thicket([[-19,86],[144,90],[232,86]],521,1.08);
  thicket([[-170,163],[-107,144]],127,.81);
  thicket([[-285,40],[-193,54],[-162,23]],721,.76);
  thicket([[276,-85],[267,-31],[221,8]],421,.7);
  thicket([[28,145],[157,171],[258,149]],446,1.13);
}

// The cabins, fence and haul lane stand on the level of the upper pad,
// 20 cm above the surrounding fill. Carry their foundations down to it.
const ramp = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).toNonIndexed();
export function siteGate(d) {
  const drop=.099;
  d.put(ramp,paint(0x807968,P.old),-40,.015-drop/2,98.5,10.4,1,Math.hypot(5,drop),
    0,0,Math.atan2(drop,5));
  for (const [start,end] of [[-262,-48],[-32,250]]) {
    d.run(start,96,end,96,.36,.42,P.concrete,-.24);
    d.fence([[start,96],[end,96]],2,P.galv);
    const n=Math.ceil((end-start)/5.5);
    for (let i=0;i<=n;i++)
      d.box(start+i*(end-start)/n,96,.124,.24,1.93,P.steel,.17);
    d.run(start,96,end,96,.19,.085,P.steel,2);
  }
  for (const s of [-1,1]) {
    const x=-40+s*8;
    d.box(x,96,1,1,.44,P.concrete,-.22);
    d.box(x,96,.6,.6,2.6,P.orange);
    d.box(x,96,.73,.73,.12,P.steel,2.6);
    d.box(x,96,.35,.35,.21,P.cream,2.72);
    d.bulb(x,96,'warm',.83,2.96);
    for (const z of [94.4,97.6]) {
      d.box(x-s*1.14,z,.34,.34,1.25,P.dark,-.24);
      for (const y of [.28,.77]) d.box(x-s*1.14,z,.353,.353,.21,P.plant,y);
    }
    // Gates folded back against the fence. Keep both truck lanes open.
    const a=x+s*.51, b=x+s*7.92;
    for (const y of [.24,1.84]) d.run(a,95.57,b,95.57,.08,.12,P.roofBlue,y);
    for (let i=0;i<=8;i++) d.box(a+(b-a)*i/8,95.57,.071,.08,1.63,P.roofBlue,.24);
  }
}

export function siteOffices(d) {
  d.box(96,2,64,30,.27,P.graded,-.24);
  function office(x,z,yaw,l,colour,awning) {
    d.in(x,z,yaw,()=>{
      d.cabin(0,0,0,colour,l);
      d.box(0,0,l-.31,2.82,.19,P.steel,.02);
      d.box(0,0,l+.09,3.13,.11,P.galv,2.83);
      for (const sign of [-1,1]) {
        d.box(sign*(l/2-.08),1.52,.12,.1,2.69,P.roofGrey,.18);
        d.box(sign*l/2,0,.096,1.47,.78,P.glass,1.38);
        d.box(sign*(l/2+.06),0,.052,.08,.79,P.white,1.38);
      }
      d.box(.2*l,1.88,1.38,.75,.18,P.concrete,.03);
      d.box(.2*l,1.81,1.18,.57,.1,P.steel,.21);
      d.box(-.2*l,1.57,.067,.054,.9,P.galv,1.3);
      d.box(.2*l,1.57,.68,.054,.49,P.glass,1.56);
      if (!awning) return;
      d.box(0,2.57,l+.4,2.24,.09,P.roofBlue,2.53);
      for (const side of [-1,1]) d.box(side*(l/2-.16),3.49,.10,.10,2.51,P.galv,.03);
      d.box(.2*l,1.79,.53,.59,.082,P.cream,2.43);
      d.bulb(.2*l,1.98,'cool',.73,2.388);
    });
  }
  office(78,-6,0,9,P.white,false);
  office(78,-1.6,0,9,P.white,true);
  office(92,-6,0,9,P.roofBlue,true);
  office(106,-4,Math.PI/2,6,P.white,false);
  d.containers(116,11,2,1,1,{seed:3,length:6.1,detailed:true});
  d.plate(74.5,12,12.6,5.7,P.old,.046);
  d.plate(93,4.9,58,5.3,paint(0xab9e84,P.gravel),.043);
  for (let i=0;i<=4;i++) {
    d.line(68.5+i*3,9.2,68.5+i*3,14.8,.13,paint(0xdedbd1),.081);
    if (i<4 && i!==2) d.car(70+i*3,12,Math.PI/2,i+2);
  }
  // Freight sits on wooden pallets beyond the turning space.
  for (let i=0; i<6; i++) {
    const x=89+i%3*2, z=11+Math.floor(i/3)*2.46;
    d.box(x,z,1.45,1.4,.15,P.timber,.03);
    d.box(x,z,1.31,1.28,.93,i%2 ? P.cream:P.white,.18);
    for (const s of [-1,1]) d.box(x+s*.39,z,.043,1.3,.95,P.roofGrey,.18);
  }
  d.stain('grime',72,6,17,6,-.1,true,.048);
}
