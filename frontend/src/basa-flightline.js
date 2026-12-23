// Local landmarks for the Pampanga field. All widths are visual estimates
// from the overhead views. Aircraft clearances still follow blue-bases.
import * as THREE from 'three';
import {inside} from './land-outlines.js';
import {toField} from './blue-bases.js';
import {cutGrass, mownTurf} from './airfield-turf.js';
import {van} from './airfield-vehicles.js';
import {parking} from './airfield-district.js';
import {pavementWord} from './airfield-detail.js';
import {paint, P, hash} from './target-works.js';

// Work in runway metres before scene origin and curvature shifts. Both
// surfaces use the ground material's existing noise and lighting.
function basaFinish(field, name, finish) {
  return material => {
    const compile = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'wf-basa-' + name;
    material.onBeforeCompile = shader => {
      compile.call(material, shader);
      const [a, b] = toField(field, [1, 0]);
      shader.uniforms.wfBasaAxis = {value: new THREE.Vector2(a, b)};
      const vary = 'varying vec2 wfBasaLocal;\n';
      shader.vertexShader = vary + 'uniform vec2 wfBasaAxis;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        wfBasaLocal = position.x * wfBasaAxis + position.z * vec2(-wfBasaAxis.y, wfBasaAxis.x);`);
      shader.fragmentShader = vary + shader.fragmentShader.replace('/*wf-site-finish*/', finish);
    };
  };
}

// The mown ground of a field that stands on the survey: the same turf its own coast is painted with inside the fence.
export const fieldLawn = field => basaFinish(field, 'lawn-' + field.id, `{ vec2 strip = wfBasaLocal; float mown = 1., salt = 0.; ${mownTurf(field.id)} }`);

// Wet grass and two swales beside the northern alert pad.
export function basaInfield(field) {
  return basaFinish(field,'infield', `
        float alongStrip = wfBasaLocal.x + 16. * (n3.b - .5);
        float acrossStrip = -wfBasaLocal.y + 6. * (n3.g - .5) + 4. * (n2.r - .5);
        float insideStrip = smoothstep(24., 53., acrossStrip) * (1. - smoothstep(143., 159., acrossStrip));
        float grove = .42 * n3.g + .35 * n4.b + .23 * n2.a;
        float cut = smoothstep(-1490., -1240., alongStrip) * (1. - smoothstep(1170., 1440., alongStrip));
        float dry = cut * smoothstep(-550., -400., alongStrip) * (1. - smoothstep(165., 250., abs(acrossStrip - 90.)));
        dry = max(dry, smoothstep(-220., 320., alongStrip) * (1. - smoothstep(54., 137., abs(acrossStrip - 423.))));
        vec3 loam = mix(vec3(.126,.10,.071), vec3(.28,.216,.15), grove) * (.74 + .39 * n2.r + .19 * n1.r);
        col = mix(col, loam, dry * (.38 + .45 * n3.r));
        heat += dry * .055;
        float catchment = insideStrip * smoothstep(-1070., -973., alongStrip) * (1. - smoothstep(-550., -511., alongStrip));
        float channels = abs(abs(acrossStrip - 90.) - 31.);
        float damp = 1. - smoothstep(2., 5. + 10. * grove + .3 * wfPixel, channels);
        vec3 grass = mix(vec3(.084,.178,.055), vec3(.024,.095,.045), damp);
        col = mix(col, grass * (.7 + .49 * grove + .24 * n1.b), catchment * (.65 + .29 * damp));
        heat -= catchment * (.04 + .09 * damp);
        {
          vec2 strip=wfBasaLocal;
          float mown=1.;
          vec3 grass=col;
          ${cutGrass('BASA')}
          // At wheel height the grass hides the mowing seams.
          // Keep the moisture tint, soften variation along the ground and filter
          // short tufts over several points on the pixel's long axis.
          if (wfSensor<.5) {
            vec2 gx=dFdx(strip), gy=dFdy(strip);
            vec2 span=dot(gx,gx)>dot(gy,gy)?gx:gy;
            float narrow=abs(gx.x*gy.y-gx.y*gy.x)/max(.0001,wfPixel);
            float grazing=1.-smoothstep(.018,.085,narrow/max(.0001,wfPixel));
            lumpy*=1.-.92*grazing;
            if (grazing>.001) {
              vec3 cover=mix(vec3(.087,.113,.036),vec3(.045,.099,.033),catchment*damp);
              cover*=.85+.30*grove;
              float detail=1.-smoothstep(1.,4.,wfPixel);
              vec2 uv=strip/16.;
              float level=max(0.,log2(max(narrow,wfPixel*.164)*256./16.));
              vec4 fleck=vec4(0.);
              for(int tap=0;tap<4;tap++)
                fleck+=.25*textureLod(wfGrainMap,uv+(float(tap)-1.5)*span/64.,level);
              cover*=1.+detail*(.93*(fleck.r-.5)+.34*(fleck.g-.5));
              cover+=detail*vec3(.037,.025,.006)*smoothstep(.48,.75,fleck.b);
              grass=mix(grass,cover,.82*grazing);
            }
          }
          col=grass;
        }
      `);
}

// The main apron at Basa has long pale runs across darker, older concrete,
// broken edges on the repaired slabs and scuffed turns at the parking lanes.
// Keep these in the apron pass rather than drawing decals above the ground.
export function basaApron(field) {
  return basaFinish(field,'apron', `
    vec2 ramp = wfBasaLocal;
    // Match the 7.5 m panels and the orientation of the underlying pour.
    vec2 seams = (.5 - abs(fract(along / 7.5) - .5)) * 7.5;
    vec2 aa = max(fwidth(along),vec2(.01));
    float rampClose = 1. - smoothstep(2.,10.,wfPixel);
    vec4 chips = texture2D(wfGrainMap,ramp/58.);
    float salt = smoothstep(.42,.88,.65 * chips.r + .35 * n2.b);
    vec2 rim = 1. - smoothstep(vec2(.025),vec2(.1 + .28 * salt) + aa * .5, seams);
    float chalk = max(rim.x * min(1.,.46/aa.x),rim.y * min(1.,.46/aa.y));
    float streak = smoothstep(.55,.78,wfGrain(ramp / vec2(7.5,1.6)).g);
    float rake = .64 * n1.b + .36 * chips.b;
    // Each pair of arcs is tangent to the rolling lane and a stand lead-in.
    vec2 park = vec2(abs(mod(ramp.x - 40. + 29.,58.) - 29.), -ramp.y - 248.);
    vec2 centre = park - 19.;
    float turn = length(min(centre,vec2(0.))) - 19.;
    float scuff = abs(abs(turn + .42 * (rake - .5)) - 1.62);
    float lane = (1. - smoothstep(.16,.9 + wfPixel * .46,scuff))
      * (1. - smoothstep(.6,2.8,wfPixel)) * (.3 + .7 * chips.g)
      * smoothstep(-60.,-43.,-centre.y) * smoothstep(-15.,-3.,-centre.x)
      * smoothstep(4.,26.,ramp.x) * (1. - smoothstep(466.,482.,ramp.x));
    float fresh = 1. - smoothstep(-431.,-429.,ramp.y);
    float patina = smoothstep(.29,.72,.42*n3.r + .58*n2.g);
    col *= mix(vec3(.69,.69,.68),vec3(1.05,1.01,.98),patina);
    col *= 1. + (rake - .5) * .48 * rampClose - lane * .42;
    col += vec3(.15,.14,.115) * (chalk * (.27 + 1.29 * salt) + .22 * streak) * rampClose;
    col = mix(col, col * 1.55 + vec3(.115,.11,.092), fresh);
    heat += lane * .018 - fresh * .034;
  `);
}

const chalk = paint(0xf6f2da, P.lawn), ivory = paint(0xfff6d8, P.concrete);
const yellow = paint(0xf3c453, P.concrete);

// The helipad is on the far edge of the old ramp, beside the tower.
// Four low perimeter lights share the existing dusk-controlled lamp cloud.
export function welcomeApron(d, lights, back) {
  const centre = 548, v = back + 29;
  d.claim(centre, back - 19, 97, 26);
  d.arc(centre, v, 13.2, 0, 2 * Math.PI, .64, ivory, .329, 56);
  pavementWord(d, 'H', centre, v, Math.PI / 2, 5.6, ivory, .331);
  for (const sign of [-1, 1]) for (const edge of [-1, 1]) {
    const x = centre + sign * 13, z = v + edge * 13;
    d.spot(x, z, .26, P.dark, .325);
    lights.lamp(x, z, 'green', .58, .39);
  }
  // Airside verge, crossing and brick plinth. Lettering faces the ramp.
  d.road([[489,-520],[489,back-4],[644,back-4],[644,-520]], 6, P.tarmac, .103);
  d.road([[644,back-4],[644,-227],[600,-227],[600,-240]], 6, P.tarmac, .102);
  d.road([[644,-330],[617,-330]], 4.5, P.old, .103);
  d.road([[644,-399],[587,-399],[587,-409]], 5.6, P.old, .104);
  d.road([[607,-399],[607,-410]], 3, P.fresh, .107);
  d.road([[644,-352],[592,-352],[592,-330]], 5.2, P.old, .108);
  d.road([[611,-352],[611,-340]], 3, P.fresh, .11);
  parking(d, 612, -358.3, 11, 1, {seed:25, fill:.61});
  parking(d, 618, -392.4, 9, 1, {seed:17, fill:.47});
  d.road([[644,-303],[616,-303],[616,-325]], 5.5, P.old, .105);
  d.plate(603,-303,25,14,P.old,.081);
  van(d, 598, -305, 0, true);
  van(d, 604, -299, Math.PI, false);
  // Small fenced transformer pad and ventilation units.
  for (const u of [598,604,610]) {
    d.box(u, -309, 3.4, 1.5, 1.84, P.steel);
    for (let i = 0; i < 4; i++) d.box(u, -308.2, 3.22, .14, .084, P.dark, .52 + .29*i);
  }
  d.fence([[614,-307],[614,-311],[594,-311],[594,-307]],2.2);
  for (const z of [-352,-303,-399]) {
    d.pole(648, z, .095, 6.3, P.steel);
    d.box(647.35, z, 1.55, .28, .12, P.steel, 6.25);
    lights.lamp(646.7, z, 'amber', .95, 6.21);
    lights.spills.push([642, z, 15, 12, 0, .15, .83]);
  }
  d.road([[644,-227],[700,-227]], 6, P.tarmac, .103);
  for (let i = 0; i < 5; i++) d.plate(489, back - 17 - i, 5.4, .48, yellow, .118);
  const garden = back - 18;
  for (const [x, first, second, height] of [[523, 'WELCOME', 'MABUHAY', 3.25], [573, 'ROOST OF THE', 'FIGHTERS', 2.5]]) {
    pavementWord(d, first, x, garden - 2.26, 0, height, chalk, .088);
    pavementWord(d, second, x, garden + 2.26, 0, height, chalk, .088);
  }
  d.box(centre, garden, 6.4, 10.4, .12, P.kerb);
  d.plate(centre, garden, 6, 10, P.track, .14);
  for (const x of gardenTrees) d.spot(x, garden, 2.5, P.earth, .079);
}

export const gardenTrees = [503, 555, 593];

// Belts of rain trees break up the long lawns between the service
// avenues. Use the existing block-culling and garden tree instances.
// Filter against the final building and road claims before planting.
export function basaGroves(d, lots, boundary) {
  const plant = (u, v, r) => {
    if (!inside(boundary, u, v) || v <= -949 || v >= 245) return;
    const [x, z] = d.where(u, v);
    if (d.taken(x, z, r * .87) || !lots.plots.planting(x, z, r)) return;
    lots.trees.push([x, z, r]);
  };
  const belt = (a, b, width, rows, seed) => {
    const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10);
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let i = 0; i < count; i++) for (let j = 0; j < rows; j++) {
      const h = n => hash(seed * 937 + i * 23 + j, n);
      if (h(1) < .11) continue;
      const t = (i + h(2)) / count;
      const margin = width * ((j + h(3)) / rows - .5);
      plant(a[0] + t * (b[0] - a[0]) - margin * Math.sin(turn),
        a[1] + t * (b[1] - a[1]) + margin * Math.cos(turn), 4.2 + h(4) * 5.1);
    }
  };
  // Winding windbreaks, a triangular lawn and the tree-lined back road.
  belt([-1080,-730],[-666,-938],66,7,21);
  belt([-1160,-620],[-797,-669],105,10,22);
  belt([-1002,-920],[765,-875],114,11,23);
  belt([-667,-714],[-205,-908],58,6,24);
  belt([-655,-733],[-402,-710],42,5,25);
  belt([-351,-682],[610,-662],43,4,26);
  belt([569,-620],[737,-875],75,7,27);
  belt([645,-464],[828,-534],55,5,28);
  belt([-512,-546],[1100,-539],29,3,29);
  // Irregular clumps around the abandoned west pads leave the
  // approach clear. None reaches the active strip or its lights.
  for (const [u, v] of [[-676,195],[-394,227],[245,171],[609,240],[825,211]])
    belt([u-49,v-32],[u+74,v-13],42,4,u);
}

// Use the same dimensions for the ground polygon and its markings.
// Extending the two existing aprons keeps these strips at wheel height
// without a separate terrain mesh and draw call at every hangar.
const fighterDoors = [136,176,263,301,339];
const hangars = [[-420,104,7,4],[-250,86,12,1],[-110,70,12,1]];
const transport = [900,110,18,1];
export const transportRamp = {a:700,b:1200,near:-225,far:-420,pads:[transport]};
export function basaRamp(apron) {
  const {a,b,near,far,pads = [...hangars,...fighterDoors.map(x=>[x,26.6,11.5])]} = apron;
  const boundary = [[a,far]];
  for (const [x,width,depth] of pads) {
    const left = x - width/2, right = x + width/2;
    boundary.push([left,far],[left,far-depth],[right,far-depth],[right,far]);
  }
  boundary.push([b,far],[b,near],[a,near]);
  return boundary;
}

// Mobile power cart on low rubber wheels, with a vented housing and
// a drawbar. The wheels and cabinet share the existing static works mesh.
function powerCart(d, x, z, yaw) {
  d.in(x, z, yaw, () => {
    d.stain('rubber',0,0,3.9,1.65,0,true,.015);
    d.box(0,0,3.07,1.42,.2,P.dark,.35);
    d.box(0,0,2.92,1.39,1.26,P.plant,.53);
    d.taper(0,0,3.01,1.49,.11,P.steel,1.79,0,.96,.84);
    for (const side of [-1,1]) {
      for (const u of [-1,1]) {
        d.lie(u,side*.73,.31,.245,P.rubber,.31,Math.PI/2);
        d.lie(u,side*.86,.18,.037,P.steel,.31,Math.PI/2);
      }
      d.box(-.67,side*.7,1.16,.04,.85,P.dark,.77);
      for (let i=0;i<5;i++) d.box(-.67,side*.74,1.13,.08,.057,P.door,.86+i*.16);
      d.box(.68,side*.704,.91,.045,.6,P.roofGrey,.79);
      d.box(.68,side*.73,.4,.04,.17,P.dark,1.13);
      d.run(1.47,side*.55,2.98,0,.093,.14,P.steel,.35);
    }
    d.pole(3,0,.117,.17,P.steel,.34);
    d.pole(-1,0,.13,.44,P.dark,1.86);
  });
}

// The close apron view has two distinct uses. Three shaded spaces beside
// the detachment, then open parking in front of the arched hangars. The
// two vacant positions leave room for towing and turning service vehicles.
export function basaFighterLine(d, fleet, shade) {
  for (const x of [40,98,156]) {
    fleet.plane('lightFighter',x,-322,90);
    shade(d,x,-324,13,17);
  }
  for (const x of [272,330,446]) {
    fleet.plane('lightFighter',x,-322,90);
    d.in(x,-322,0,() => {
      d.line(-2.2,3.96,2.2,3.96,.24,yellow,.063);
      for (const side of [-1,1]) {
        // Flush corner markings and wingtip cones clear the towing path.
        for (const end of [-1,1]) {
          const u = side*8.5, v = end*10;
          d.line(u,v,u-side*3,v,.16,ivory,.035);
          d.line(u,v,u,v-end*3,.16,ivory,.035);
        }
        const u = side*6.95;
        d.box(u,0,.53,.53,.073,P.rubber);
        d.cone(u,0,.212,.76,P.orange,.073);
        d.pole(u,0,.124,.134,P.white,.426);
      }
      if (x === 446) return;
      const side = x === 330 ? -1 : 1;
      const u = side*12;
      powerCart(d,u,-1,x === 330 ? .18 : 2.93);
      // A separate equipment pocket between the open stands.
      d.path([[u-4,-5],[u-4,3],[u+4,3],[u+4,-5]],.16,ivory,.033);
      if (x === 330) {
        van(d,u-6,-1,Math.PI/2,true,d.level+.01);
        d.box(u+.7,1.59,2.62,.98,.95,P.craneRed,.18);
        d.box(u+.7,1.59,2.67,1.02,.08,P.steel,1.13);
        for (const offset of [-.45,1.85]) d.lie(u+offset,1.59,.17,1,P.dark,.17,Math.PI/2);
      }
    },.3);
  }
}

// Flight-line shelters have separate curved roofs, light stand extensions,
// and smaller service rooms at the back. Leave a lane between the groups.
export function fighterBays(d, back, lights) {
  const roof = paint(0xc0c5cd, P.roofGrey);
  for (const x of fighterDoors) {
    const open = x === 176 || x === 301;
    d.hangars(x, back - 34, 1, 26, 45, 7, {roof, rise: 5.2, open: open ? [0] : [], recess: 12.5});
    if (open) {
      // LED battens below the front and third crossbeams. Their footprint
      // rides the apron light map so the field needs no extra light pass.
      for (const z of [back - 12.5, back - 19.3]) for (const offset of [-6, 0, 6]) {
        const u = x + offset;
        d.box(u, z, 2.55, .24, .082, P.galv, 5.63);
        d.box(u, z, 2.37, .19, .048, ivory, 5.582);
        for (const dx of [-.83, 0, .83]) lights.lamp(u+dx, z, 'white', .72, 5.55);
      }
      // Recessed maintenance area behind the carts. Leave an unlit
      // passage into the main shed between the two work benches.
      for (const side of [-1,1]) {
        const u = x + side * 6.5;
        // Inner wall and columns are set inside the sliding door rails.
        const wall = x + side * 10.39;
        d.box(wall, back - 17.7, .16, 12.1, 5.28, P.steel, .3);
        d.box(wall - side*.1, back - 17.7, .07, 12.1, .18, P.plant, 1.48);
        for (let i = 0; i < 4; i++)
          d.box(wall - side*.19, back - 12.5 - i*3.4, .19, .25, 5.41, P.galv, .3);
        d.box(wall - side*.28, back - 13.5, .42, .66, .87, P.red, .69);
        d.box(u, back - 23.55, 8, .18, 5.32, P.door, .3);
        d.box(u, back - 22.82, 5.4, 1, .85, P.roofDark, .3);
        d.box(u, back - 22.82, 5.6, 1.08, .13, P.steel, 1.15);
        d.box(u, back - 23.24, 5.5, .32, .5, P.steel, 3.05);
        d.box(u - side*4, back - 23.3, .21, .34, 5.5, P.kerb, .3);
      }
      d.box(x, back - 22.3, 21, .36, .32, P.plant, 5.03);
      d.box(x + (x === 176 ? 2 : -4), back - 22.3, 1.06, .73, .7, P.craneRed, 4.56);
      lights.spills.push([x, back - 20, 19, 12, 0, .24, .29]);
      lights.spills.push([x, back - 13, 20, 14, 0, .31, .16]);
      lights.spills.push([x, back - 5, 13, 21, 0, .11, .2]);
      van(d, x + 6.7, back - 16.3, Math.PI / 2, x === 176, .3);
      for (let j = 0; j < 3; j++) {
        const u = x - 8 + j * 1.4;
        d.box(u, back - 17.2, 1.12, 1.16, 1.32, P.plant, .3);
        d.box(u, back - 17.2, 1.17, 1.2, .1, P.dark, 1.62);
      }
    } else {
      for (let n = -4; n < 5; n++) d.box(x + 2.36*n, back - 11.24, .09, .1, 5.63, P.steel, .3);
    }
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const u = x + sign * 12.79, z = back - 17 - j * 8.6;
        d.box(u, z, .21, 5.9, 1.12, P.glass, 4.2);
        d.box(u, z, .48, 6.17, .15, P.galv, 5.33);
      }
      d.box(x + sign * 11.1, back - 11.21, .72, .76, 6.52, P.kerb, .3);
    }
    d.plate(x, back - 5.75, 26.6, 11.5, P.fresh, .308);
    for (const edge of [-1, 1]) {
      d.line(x + 12.6 * edge, back - 11, x + 12.6 * edge, back, .24, ivory, .331);
      d.box(x + edge * 11.8, back - 10.7, .27, .27, 1.08, P.plant, .3);
    }
    d.line(x, back - 11.2, x, back + 23, .23, yellow, .333);
    d.stain('grime', x, back + 1, 10, 9, 0, true, .311);
  }
  d.road([[232,-520],[232,back]], 6.4, P.old, .098);
  d.shed(211, back - 28, 20, 18, 6, {roof: P.roofFlat, doors: 2, seed: 82, apron: 19});
  d.shed(428, back - 29, 63, 36, 9, {roof: P.roofGrey, doors: 3, seed: 3, apron: 11});
  d.road([[459,back-12],[489,back-12]], 5, P.old, .111);
}

// The hangar thresholds stand back from the main ramp by 7–18 m. Tow
// across pale concrete at apron height. Trucks reach the workshops from
// the lower service road without driving through an aircraft stand.
export function apronAccess(d, back) {
  const tow = (x, span, depth, bays, edge = back) => {
    const z = edge - depth / 2;
    d.claim(x,z,span,depth,0);
    d.plate(x,z,span,depth,P.concrete,.305);
    const count = Math.round(span / 6);
    for (let i=1;i<count;i++)
      d.plate(x + span*(i/count-.5),z,.092,depth,P.joint,.307);
    if (depth > 8) d.plate(x,z,span,.083,P.joint,.31);
    for (let i=0;i<bays;i++) {
      const centre = x + span*((i+.5)/bays-.5);
      d.line(centre,edge-depth+.6,centre,edge+12,.21,yellow,.334);
      for (const side of [-1,1])
        d.stain('rubber',centre+side*2.3,z,1.1,depth+7,0,false,.32);
    }
    for (const side of [-1,1]) {
      const end=x+side*(span/2-1.5);
      d.plate(end,z,.21,depth,ivory,.322);
      for (let j=0;j<5;j++) d.plate(end+.68*side,edge-1-j,1.12,.26,yellow,.325,side*.44);
    }
  };
  for (const pad of hangars) tow(...pad);
  tow(...transport,transportRamp.far);

  const link = (path, width = 5.5, y = .096) => d.road(path,width,P.old,y);
  // The gate between the station fence posts is six metres wide.
  link([[10,-520],[10,back-45]],4.8);
  link([[-481,-520],[-481,-485],[-467,-479],[-327,-479],[-319,-487],[-319,-520]]);
  link([[-319,-489],[-319,-457],[-303,-457]],5,.102);
  link([[-177,-520],[-177,-470],[-155,-470]]);
  link([[-177,-484],[-207,-484]],5,.101);
  // Keep vehicle turns at the ends of the offices. Only the footpath
  // continues between the opposing facades, below the entrance walks.
  for (const x of [108,376]) link([[x,-520],[x,-496]],4);
  link([[108,-496],[376,-496]],2.6,.074);
  link([[232,-496],[196,-496]],4,.104);
  link([[376,-496],[376,-457],[397,-457]],5.2,.105);
  link([[376,-484],[425,-484],[437,-489],[489,-489]],5,.109);
  link([[232,-462],[221,-462]],4.6,.103);
  for (const [x,z,columns,seed] of [[-412,-486,9,24],[-188,-491,6,73],[403,-491,8,41],[209,-503,6,5]]) {
    parking(d,x,z,columns,1,{seed,fill:.57});
  }
  // Electricity cabinets and pump skids sit in the grass between bays.
  for (const x of [156,282,320]) {
    d.plate(x,-481,8,11,P.old,.061);
    d.box(x,-483,4.6,3.5,2.52,P.cream,.061);
    d.box(x,-483,5,3.77,.24,P.roofFlat,2.58);
    for (let i=0;i<6;i++) d.box(x,-481.21,3.93,.13,.089,P.steel,1.31+.16*i);
    for (const side of [-1,1]) {
      d.box(x+1.43*side,-478,1.86,1.6,1.12,P.galv,.061);
      d.spot(x+1.43*side,-478,.56,P.dark,1.193);
    }
    d.road([[x,-486],[x,-496]],2.5,P.gravel,.084);
  }
  // Landside access to the transport hangar, cargo stores and forecourt.
  link([[808,-520],[808,-454],[835,-454]],5.7);
  link([[991,-520],[991,-462],[1045,-462]],6);
  link([[991,-462],[991,-436],[955,-436]],5.4,.109);
  d.plate(1090,-424.1,90,8.4,P.old,.077);
  d.claim(1090,-424.1,90,8.4,0);
  parking(d,1012,-469,10,1,{seed:106,fill:.53});
  van(d,-445,-486,Math.PI,false,.07);
  van(d,387,-463,0,true,.07);
  d.plate(-445,-486,11,10,P.gravel,.068);
  d.claim(-445,-486,11,10);
  d.plate(387,-463,12,9,P.gravel,.068);
  d.claim(387,-463,12,9);
}
