// Wind-worked sand and coral rubble on the small cay at Scarborough.
import {shallows} from './target-ground.js';
import {beachFinish} from './beach-finish.js';
import {inside, beachDistance} from './land-outlines.js';
import {hash} from './target-works.js';

// The waterline already carries the moving foam. Follow the exposed
// shoulder of that same profile with a second, interrupted strand of
// shell hash. Low wind streaks cross it on the dry part of the beach.
const finish = /* glsl */ `
  if (wfSensor < .5 && height > .68) {
    vec2 drift = vec2(.94*wp.x-.34*wp.y,.34*wp.x+.94*wp.y);
    drift.y += 2.7*n3.r + .63*n2.b;
    vec4 ridge = wfGrain(drift/vec2(16.,2.2));
    vec4 fleck = texture2D(wfGrainMap,wp/32.);
    float nearCay = 1.-smoothstep(.26,1.5,wfPixel);
    float windward = smoothstep(.76,1.33,height);
    float highMark = shoreV.x-.205+.17*(n2.g-.5)+.1*(n1.r-.5);
    float stain = (1.-smoothstep(.04,.14,abs(highMark))) * smoothstep(.34,.69,.72*n3.b+.28*n2.r);
    float coarse = smoothstep(.43,.7,.44*ridge.b+.36*n2.a+.2*n3.g);
    float grit = smoothstep(.6,.89,.6*fleck.g+.4*fleck.b);
    vec3 sand = col*(.85+.25*ridge.r+.065*n1.a);
    sand = mix(sand,vec3(.41,.344,.229),coarse*(.18+.42*nearCay*grit));
    sand = mix(sand,vec3(.145,.112,.064),stain*(.51+.46*nearCay*grit));
    col = mix(col,sand,windward);
    lumpy += nearCay*windward*(.14*coarse+.25*stain);
  }
`;

export function cayFinish(material) {
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    before(shader);
    shader.fragmentShader=shader.fragmentShader.replace('/*wf-site-finish*/',finish+'/*wf-site-finish*/');
  };
  material.customProgramCacheKey=()=>key+'-coral-cay';
  beachFinish(material);
}

// Scatter pieces on the flat top behind the swash. Keep these in the
// common atoll frame and in the existing outcrop batches in both views.
export function cayRubble(points, top) {
  const along=points.map(p=>p[0]), across=points.map(p=>p[1]);
  const left=Math.min(...along), north=Math.min(...across);
  const width=Math.max(...along)-left, span=Math.max(...across)-north;
  const distance=beachDistance(points,17), rocks=[];
  for (let i=0;i<9000;i++) {
    const x=left+width*hash(i,16), z=north+span*hash(i,24);
    const d=distance(x,z);
    if (d<top*5+1 || d>=16 || !inside(points,x,z)) continue;
    const band = Math.sin(.09*x+.18*z)+.55*Math.cos(.29*x-.05*z);
    if (band<.83*hash(i,64)-.1 || d>12+band*2) continue;
    const size=.09+.46*hash(i,39)**2.6;
    rocks.push([x,top,z,size,6.28*hash(i,95)]);
  }
  return rocks;
}

// Uneven coral skirts on the shoulders of the pass. The inside has
// short fans of crushed coral and sand. Outside, the shallow crest
// projects in narrow spurs before the shelf drops into deep water.
// Stay off the swept channel and the working water inside the lagoon.
export function entranceShoals(group) {
  const fans = [
    [-1610,309,117,85],[-1333,413,151,92],[-1182,459,161,73],
    [-966,310,172,67],[-824,316,104,65],[-732,451,128,75],
    [-573,335,87,69],[-509,292,58,44],[-477,320,54,37],
    [-121,410,75,68],[-133,453,52,41],[-60,456,99,46],
    [32,430,99,38],[76,265,107,48],[191,286,148,56],
    [295,379,94,68],[523,302,170,82],[762,91,91,129],
    [929,-274,123,124],[1006,-499,89,146],[892,-698,43,129],
    [910,-1045,55,161],[927,-1196,60,132],[1063,-1440,85,139],
  ];
  const patch=(x,z,rx,rz,depth,reef)=>shallows(group,x,z,rx,rz,undefined,undefined,{depth,reef});
  for (const [i,[x,z,rx,rz]] of fans.entries()) {
    patch(x,z,rx*1.33,rz*1.41,1.6+hash(i,37)*1.58,.61);
    patch(x,z,rx,rz,.42+hash(i,17)*.47,.92);
    // Break the boundary of each tongue with smaller, connected heads.
    for (let j=0;j<4;j++) {
      const a=6.28*hash(i,j+41);
      const u=x+.85*rx*Math.cos(a),v=z+.85*rz*Math.sin(a);
      const r=13+hash(i,j+62)*26;
      patch(u,v,r,r*(.55+hash(i,j+81)),.49+1.17*hash(i,j+101),.89);
    }
  }
}
