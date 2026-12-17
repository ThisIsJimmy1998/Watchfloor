// The side streets, paved drains and driveways of the fictional residential
// districts. Each block ends at a real junction. Local and main roads share
// a mesh, with the curb, worn carriageway and striping in the surface shader.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {toField} from './blue-bases.js';
import {hash, P} from './target-works.js';
import {seaTiles} from './target-water.js';

// A district may meet an inlet or the edge of the field partway along a
// street. Cut the last short block there, leaving the other end connected.
export function streets(d, lots, x0, z0, nx, nz, block, keep, seed, density, plots) {
  // Give the garden and the driveway one ground level. Outside the local
  // grass mesh the regional plain can be nearly half a metre lower. At an
  // inlet keep only full plots, never filling the shore to complete a block.
  function gardens(x, z, span, key) {
    const a = d.where(x, z), b = d.where(x, z + span), r = span * .5;
    let valid = 0;
    for (const side of [-r, r]) for (const t of [0, span])
      valid += Number(keep(...d.where(x + side, z + t)));
    // A diagonal drainage bank can pass between the plot's corners.
    if (valid === 4 && lots.clear) for (const k of [-1, 1]) {
      if (!lots.clear(...d.where(x + r * k, z + r)) || !lots.clear(...d.where(x, z + r + r * k)))
        valid--;
    }
    if (valid === 4 && keep(...d.where(x, z + r))) {
      const packed = density && hash(key, 33) < density;
      lots.ways.push([a, b, span, hash(key, 77), packed ? -3 : -2]);
    } else if (valid && span === block) {
      for (const side of [-r * .5, r * .5]) for (const t of [0, r])
        gardens(x + side, z + t, r, key + side + 3 * t);
    }
  }
  function blockAt(i, j, north) {
    const major = north ? i % 4 === 0 : j % 3 === 0;
    const x = x0 + i * block, z = z0 + j * block;
    const point = t => d.where(north ? x : x + block * t, north ? z + block * t : z);
    let a = point(0), b = point(1);
    const start = keep(...a), end = keep(...b);
    if (!start && !end) return;
    if (!start || !end) {
      let lo = 0, hi = 1;
      for (let n = 0; n < 5; n++) {
        const t = .5 * (lo + hi);
        if (keep(...point(t)) === start) lo = t; else hi = t;
      }
      if (start) b = point(lo); else a = point(hi);
    }
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 12) return;
    // A narrow channel can sit entirely between the ends of a block.
    if (lots.clear) for (let n = 1; n < 5; n++) {
      const t = n / 5;
      if (!lots.clear(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return;
    }
    const key = seed * 3877 + 47 * i + 1083 * j + Number(north);
    const local = density ? 3.44 : 4.65;
    const width = major ? 7.4 : local + .83 * hash(seed + (north ? i : j), 49);
    if (plots) {
      for (const [p,q] of plots.street(a,b,width))
        pave(p,q,width,key,major,north,Math.hypot(q[0]-p[0],q[1]-p[1]));
    } else pave(a,b,width,key,major,north,length);
  }
  function pave(a,b,width,key,major,north,length) {
    if (!lots.plots.street(a, b, width)) return;
    lots.ways.push([a, b, width, hash(key, 67), major ? 1 : 0]);
    if (hash(key, 58) > (major ? .76 : .094)) return;
    const ux = (b[0] - a[0]) / length, uz = (b[1] - a[1]) / length;
    const side = north === (seed % 2 === 0) ? -1 : 1;
    const along = length * (.39 + .22 * hash(key, 76));
    const dx = -uz * side, dz = ux * side;
    const cx = a[0] + ux * along, cz = a[1] + uz * along;
    // Leave space beside the wider sleeve at the foot of the lamp,
    // including for two people passing on the main street.
    const edge = width / 2 + (major ? 1.23 : .94);
    const px = cx + dx * edge, pz = cz + dz * edge;
    if (keep(px, pz)) lots.posts.push([px, pz, dx, dz, major, key]);
  }
  for (let i = 0; i <= nx; i++) for (let j = 0; j < nz; j++) blockAt(i, j, true);
  for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) blockAt(i, j, false);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
    gardens(x0 + (i + .5) * block, z0 + j * block, block, seed * 738 + i + 359 * j);
}

// Put each entrance on the shorter of its two cross streets. Only lots
// facing an unbroken road acquire a driveway. The surface is a little
// lower than the curb, meeting it flush at the entrance.
export function driveway(d, lots, x, z, l, w, sideways, dx, dz, h, keep) {
  const lx = .5 * (sideways ? w : l), lz = .5 * (sideways ? l : w);
  const front = Math.abs(dx) - lx < Math.abs(dz) - lz;
  const offset = (h(37) - .5) * (front ? lz : lx);
  const ux = front ? Math.sign(dx) : 0, uz = front ? 0 : Math.sign(dz);
  // Transform the street direction back into the house's local axes.
  // First the outward normal, then the offset in units of wall length.
  const faceX = sideways ? -uz : ux, faceZ = sideways ? ux : uz;
  const along = sideways && front ? -offset : offset;
  const entrance = [faceX, faceZ, along / (faceX ? w : l)];
  const a = [x + (front ? ux * lx : offset), z + (front ? offset : uz * lz)];
  const b = [x + (front ? dx - ux * 2 : offset), z + (front ? offset : dz - uz * 2)];
  const end = d.where(...b);
  if (!keep(...end) || !lots.plots.frontage(end)) return null;
  const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (distance < 1.1 || !lots.plots.house(d, x, z, l, w, sideways)) return null;
  const width = 2.95 + 1.58 * h(26);
  lots.ways.push([d.where(...a), end, width, h(31), -1]);
  // Keep the shade over the entrance, clear of a cross street or
  // of a second road cutting across the end of the driveway.
  if (distance > 2.7 && h(49) < .73 &&
      !lots.plots.frontage(d.where(a[0]+ux*1.96,a[1]+uz*1.96))) {
    const depth = 1.07 + .84 * h(50), shade = 2.4 + 1.74 * h(51);
    const colours = [P.roofGrey, P.roofGreen, P.cream, P.roofBlue, P.galv];
    const colour = colours[Math.floor(h(52) * colours.length)], height = 2.62 + .27 * h(53);
    d.plate(a[0] + ux * depth * .49, a[1] + uz * depth * .49, depth, shade,
      colour, height, front ? 0 : Math.PI / 2);
    // Keep the distant, single-sheet awning and its close supports aligned.
    entrance.push(shade,depth,height,colour.color);
  }
  if (distance > 7.92 && h(33) < .35) {
    // Keep room to open the door and use the step even at the longest
    // bumper overhang. Both ends of the car stay inside the driveway.
    const u = a[0] + ux * 3.91, v = a[1] + uz * 3.91;
    const [cx, cz] = d.where(u, v), [fx, fz] = d.where(u + ux, v + uz);
    const yaw = Math.atan2(cz - fz, fx - cx) + .13 * (h(35) - .5) + (h(36) < .5 ? Math.PI : 0);
    lots.cars.push([cx, cz, yaw, h(38), h(39), h(40)]);
    d.claim(u, v, front ? 4.65 : 2, front ? 2 : 4.65, .34);
  }
  return entrance;
}

let surface;
function tarmac() {
  if (surface) return surface;
  const shared = paintMaterial({roughness: .94});
  surface = shared.clone();
  surface.customProgramCacheKey = () => 'wf-local-road';
  surface.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.uniforms.wfLaneNoise = {value: seaTiles().grain};
    const both = 'varying vec4 wfCurb; varying vec2 wfCourse; varying vec2 wfLocalStreet;\n';
    shader.vertexShader = both + 'attribute vec4 wfRoad; attribute vec2 wfStyle;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        wfCurb = wfRoad;
        wfCourse = wfStyle;
        wfLocalStreet = position.xz;
      `);
    shader.fragmentShader = both + 'uniform sampler2D wfLaneNoise;\n' +
      shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        if (wfSensor < .5) {
          float t = wfCurb.x, d = abs(wfCurb.y), halfWidth = wfCurb.z;
          float margin = halfWidth - d;
          float junction = smoothstep(4.2, 6.5, min(t, wfCurb.w - t));
          float aa = clamp(fwidth(wfCurb.y), .025, 2.2);
          vec4 stains = texture2D(wfLaneNoise, wfLocalStreet / 58.);
          vec4 grit = texture2D(wfLaneNoise, wfLocalStreet / 7.);
          float wear = .28 * stains.g + .38 * stains.r + .34 * grit.r;
          float k = .64 + .43 * wear + .34 * wfCourse.x;
          // The pavement and the verge are separate overlapping
          // ribbons. Give them the same loose aggregate at the join.
          vec3 stones = mix(vec3(.074,.087,.046),vec3(.153,.128,.084),
            smoothstep(.21,.74,.52*stains.b+.48*grit.g));
          stones *= .32+.83*wear+.55*grit.r;
          if (wfCourse.y < -8.5) {
            // A narrow gravel seam fades into shorter, mown turf,
            // and then into the darker undergrowth between plots.
            vec4 ground = texture2D(wfLaneNoise, wfLocalStreet / 1204.);
            vec4 meadow = texture2D(wfLaneNoise, wfLocalStreet / 357.);
            float age = .43 * ground.g + .32 * meadow.r + .25 * wear;
            float verge = 12.9 - margin;
            float gravel = 1.-smoothstep(1.46,2.61,verge + .85*(wear-.5) + .68*(meadow.b-.5));
            float growth = .41 * ground.r + .32 * meadow.b + .27 * wear;
            float root = margin + 7.1 * (ground.b-.5) + 4.1*(meadow.a-.5);
            float bend = smoothstep(1.3, 9.2, min(root,min(t,wfCurb.w-t)+root*.26));
            vec3 turf = mix(vec3(.071,.107,.039),vec3(.145,.159,.069),smoothstep(.26,.71,age));
            float cut = .97+.03*sin(2.37*wfCurb.y)*(1.-smoothstep(.29,.91,aa));
            vec3 mown = turf * cut;
            vec3 brush = mix(vec3(.018,.041,.021),vec3(.054,.103,.056),growth);
            vec3 lawn = mix(brush,mown,bend) * (.31+.57*meadow.a+.74*wear);
            diffuseColor.rgb = mix(lawn,stones,gravel*smoothstep(.05,.45,bend));
          } else if (wfCourse.y < -7.5) {
            // Two gravel ruts and a patchier strip down the centre.
            float shoulder = smoothstep(.0, 1.35, margin + (stains.r - .57) * .74);
            float tyres = 1. - smoothstep(.09, .54 + aa * .73, abs(d - .93 + .23 * (stains.b - .5)));
            float tuft = (1. - smoothstep(.03, .86, d)) * smoothstep(.21,.64, wear);
            vec3 earth = mix(vec3(.084,.075,.039),vec3(.243,.205,.144),shoulder);
            vec3 track = mix(earth,vec3(.076,.096,.039),tuft * .73);
            diffuseColor.rgb = track * (.53 + .48 * wear + .26 * grit.r) * (1. - .32 * tyres);
          } else if (wfCourse.y < -1.5) {
            vec4 ground = texture2D(wfLaneNoise, wfLocalStreet / 4170.);
            vec4 grass = texture2D(wfLaneNoise, wfLocalStreet / 668.);
            // A different balance of worn earth and grass in each garden,
            // with a common soil colour across neighbouring lots.
            vec2 offset = vec2(wfCurb.y, t - .5 * wfCurb.w);
            vec2 halfLot = smoothstep(vec2(-.13), vec2(.13), offset);
            float corner = dot(halfLot, vec2(.186, .67));
            float yard = .5 + .5 * sin((corner + wfCourse.x) * 22.);
            // A farm lane has one garden per frontage. Unlike a city
            // block it isn't divided into quadrants down the middle.
            bool lane = wfCourse.y < -3.5 && wfCourse.y > -4.5;
            if (lane) yard = .15 + .37 * wfCourse.x + .3 * ground.b + .19 * grass.g;
            float soil = .56 * ground.r + .31 * grass.r + .13 * wear;
            float frontage = min(margin, min(t, wfCurb.w - t));
            float worn = .24 * (1. - smoothstep(2.3, 8., frontage));
            if (wfCourse.y < -2.5 && wfCourse.y > -3.5) worn += .36 * (1. - smoothstep(11.,22.,frontage));
            vec3 lawn = mix(vec3(.058,.088,.031),vec3(.144,.168,.072),.56 * ground.b + .44 * yard);
            vec3 earth = mix(vec3(.151,.117,.077),vec3(.209,.193,.128),ground.g);
            vec3 base = mix(lawn, earth, smoothstep(.54,.91,soil + worn + .24 * (yard - .5)));
            diffuseColor.rgb = base * (.53 + .35 * grass.b + .68 * wear);
            if (wfCourse.y < -6.5) {
              // The approach to the farm is worn down between the hedges.
              // A narrowing path and an uneven ditch surround the crop beds.
              float bank = frontage + (wear - .5) * 5. + (grass.r - .5) * 4.;
              float hedge = 1. - smoothstep(.7, 3.3, bank);
              float path = 1. - smoothstep(1.4, 4., abs(bank - 5.1));
              float throat = 1. - smoothstep(4., 8. + 3. * wear, d);
              float track = max(path * .75, throat * (1. - smoothstep(121., 139., t)));
              vec3 farm = mix(lawn, earth, smoothstep(.43,.75,soil + .58 * track));
              farm = mix(farm, vec3(.041,.056,.021), hedge * (1. - throat));
              diffuseColor.rgb = farm * (.32 + .67 * grass.b + .64 * wear + .26 * grit.a);
            } else if (wfCourse.y < -5.5) {
              float mowing = .5 + .5 * sin(.83 * wfCurb.y);
              diffuseColor.rgb = mix(vec3(.073,.136,.045),vec3(.16,.136,.072),smoothstep(.34,.75,soil)) *
                (.55 + .56 * grass.b + .34 * wear + .074 * mowing * (1. - smoothstep(.5,3.,aa)));
            } else if (wfCourse.y < -4.5) {
              // Alternating planted and harvested strips, separated by
              // narrow raised banks. Base the division on usable width
              // so a market garden cannot end with a sliver of crop.
              float c = wfCourse.x;
              float strips = max(1.,floor(2.*halfWidth / (31.+19.*fract(c*5.17)) + .38));
              float rowWidth = 2.*halfWidth / strips;
              float u = (wfCurb.y + halfWidth + .63*(grass.r-.5))/rowWidth;
              float piece = clamp(floor(u),0.,strips-1.);
              float crossRow = t - (.32+.36*fract(c*3.17))*wfCurb.w + 1.7*(grass.g-.5);
              float subdivide = step(94.,wfCurb.w)*step(.49,fract(c*13.52));
              float tile = piece*.746 + subdivide*step(0.,crossRow)*.329;
              float season = fract(3.26*c + tile);
              float harvest = smoothstep(.25,.73,.61*c+.39*season+.38*(grass.b-.5));
              float swath = min(abs(fract(u+.5)-.5)*rowWidth, mix(1e3,abs(crossRow),subdivide));
              float bank = 1.-smoothstep(.49,1.39+aa*.63,swath+.43*(wear-.5));
              float along = mix(wfCurb.y,t,step(.67,season)) + c*7. + .52*ground.r;
              float furrow = abs(fract(along*(.48+.21*c))*2.-1.);
              float rake = (furrow-.5)*(1.-smoothstep(.14,.89,max(aa,fwidth(t))));
              float tram = abs(fract((along + 2.*ground.g)/9.3)-.5)*9.3;
              float wheel = 1.-smoothstep(.21,.62+aa*.32,abs(tram-.94));
              vec3 crop = mix(vec3(.047,.091,.029),vec3(.187,.163,.067),harvest);
              crop = mix(crop,vec3(.15,.107,.068),smoothstep(.66,.86,grass.g));
              crop *= 1.+.45*rake-.26*wheel*(1.-smoothstep(.23,2.2,aa));
              vec3 raised = mix(vec3(.039,.061,.019),vec3(.103,.106,.047),season);
              crop = mix(crop,raised,bank);
              vec3 border = mix(vec3(.025,.046,.019),vec3(.066,.089,.026),grass.g);
              float edge = smoothstep(.21,2.1+5.3*grass.r,frontage+.98*(wear-.5));
              diffuseColor.rgb = mix(border,crop,edge)*(.41+.54*ground.b+.65*wear);
            } else if (lane) {
              // Low weeds between neighbouring lots give way to lush,
              // irregular bush at the back, under the taller trees.
              float growth = .43 * grass.b + .34 * ground.r + .23 * wear;
              float tail = wfCurb.w - t;
              float reach = tail + (growth - .5) * 14. + (ground.b - .5) * 6.;
              float rear = 1. - smoothstep(1.7, 8. + 9. * wfCourse.x, reach);
              float verge = 1. - smoothstep(.09, 1.4 + 3.6 * grass.r, margin);
              float wild = max(rear,verge * smoothstep(2., 21., t));
              // Broken tufts along the toe of the bank, with shadows
              // mottled in the same ground coordinates across parcels.
              float tuft = smoothstep(.24,.77, .49 * grass.g + .29 * stains.r + .22 * grit.b);
              vec3 thicket = mix(vec3(.021,.042,.016),vec3(.064,.113,.039),tuft);
              thicket *= .67 + .47 * ground.b + .24 * grass.a;
              float hedge = smoothstep(.09,.79, wild + (wear - .5) * .42);
              vec3 yardTint = diffuseColor.rgb * (.84 + .21 * grass.r);
              diffuseColor.rgb = mix(yardTint, thicket, hedge);
            }
          } else if (wfCourse.y < -.5) {
            vec3 gravel = mix(vec3(.198,.172,.126), vec3(.25,.25,.236),wfCourse.x);
            diffuseColor.rgb = gravel * k * (.79 + .21 * smoothstep(0., 3., t));
          } else if (wfCourse.y > 4.5) {
            // Level streets behind the hangars. At a real junction
            // omit the shoulders and let cross traffic take priority.
            float flags = floor(wfCourse.y+.5) - 5.;
            bool sideRoad = mod(flags,2.) > .5;
            float headRoad = mod(floor(flags*.5),2.) < .5 ? t : 999.;
            float endRoad = flags < 4. ? wfCurb.w - t : 999.;
            float openWay = smoothstep(4.65, 6.47, min(headRoad,endRoad));
            float width = max(aa, min(3.,fwidth(t)));
            float line = 1. - smoothstep(.064,.36,width);
            // Left and right worn tyre paths in each lane and a darker
            // strip of tarmac where the shoulders have been resealed.
            vec4 roadbed = texture2D(wfLaneNoise, wfLocalStreet/520.);
            float wheel = abs(abs(d-halfWidth*.51)-.79);
            float resurfaced = smoothstep(.63,.73,.58*roadbed.b+.42*roadbed.r);
            vec3 tar = mix(vec3(.082,.083,.081),vec3(.052,.056,.057),resurfaced);
            tar *= (.42+.43*roadbed.r+.54*wear+.18*wfCourse.x);
            tar *= .84+.16*smoothstep(.11,.47,wheel);
            tar *= .86+.14*smoothstep(.18,.78,margin);
            // A recessed round cover and a worn ring of sealant.
            float cover = length(vec2(wfCurb.y-.91,mod(t+9.,43.)-21.5));
            float lip = 1. - smoothstep(.347,.377+width,cover);
            float boss = 1. - smoothstep(.264,.317+width,cover);
            float rib = .5+.5*sin(73.*(wfCurb.y+.4*t));
            vec3 steel = vec3(.02+.036*boss*(.62+.38*rib*line));
            tar = mix(tar,steel,lip*(1.-smoothstep(.14,.57,width))*openWay);
            float stripe = 1. - smoothstep(.04-aa*.48,.079+aa*.61,d);
            float gap = 1. - smoothstep(.137,.2+width*.063,abs(fract(t/9.)-.5));
            float seal = 1. - smoothstep(.023,.076+aa*.54,abs(margin-.276));
            float paint = step(3.22,halfWidth)*gap*stripe;
            paint = max(paint,seal*step(2.9,halfWidth));
            if (sideRoad) {
              float stop = abs((wfCurb.y > 0. ? endRoad : headRoad)-7.8);
              float bar = 1.-smoothstep(.079,.184+width*.52,stop);
              paint = max(paint,bar*smoothstep(.05,.17,d)*smoothstep(.19,.37,margin));
            }
            vec3 white = vec3(.54,.523,.467)*(.3+.54*wear+.43*grit.r);
            tar = mix(tar,white,paint*openWay*line);
            // The pale concrete gutter is interrupted by iron grates.
            float channel = 1.-smoothstep(.0,.218+aa*.6,abs(margin+.11));
            float gully = 1.-smoothstep(.42,.49+width,abs(mod(t,31.)-15.5));
            float slots = smoothstep(-.1,.28,sin(t*58.))*line;
            float join = 1.-smoothstep(.016,.044+width,abs(mod(t,2.43)-1.21));
            vec3 concrete = vec3(.2,.192,.168)*k*(1.-.48*join*line);
            concrete = mix(concrete, vec3(.034+.069*slots), gully*(1.-smoothstep(.08,.46,width)));
            vec3 shoulder = mix(vec3(.064,.086,.038),vec3(.147,.124,.081),
              smoothstep(-1.74,.91,margin+1.18*(roadbed.g-.5)));
            shoulder *= .39+.72*wear+.51*grit.r;
            shoulder = mix(shoulder,stones,smoothstep(.43,1.12,-margin + .39*(stains.b-.5)));
            vec3 apron = mix(tar,shoulder,smoothstep(.01,.19+aa*.51,-margin));
            diffuseColor.rgb = mix(tar,mix(apron,concrete,channel),openWay);
          } else {
            vec3 tone = vec3(.076,.079,.078) * k;
            if (halfWidth < 2.2) {
              // Lighter local streets with unsealed gravel at the verge.
              tone = mix(vec3(.137,.114,.089),vec3(.172,.166,.151),stains.b) * k;
              tone *= .76 + .24 * smoothstep(.03,.52,margin);
            }
            float stripe = 1. - smoothstep(.048-aa*.44,.102+aa*.6,d);
            float wheel = abs(abs(d - halfWidth * .51) - .79);
            tone *= .83 + .17 * smoothstep(.02, .5, wheel);
            if (wfCourse.y > .5) {
              float gap = 1. - smoothstep(.18,.26,abs(fract(t / 8.) - .5));
              tone = mix(tone, vec3(.53,.436,.203), stripe * gap * junction * (1. - smoothstep(.12,.61,aa)));
            }
            float kerb = 1. - smoothstep(-.02 - aa,.18 + aa,margin);
            vec3 slab = mix(vec3(.18,.155,.119),vec3(.26,.256,.227),smoothstep(.04,.41,-margin)) * k;
            float joints = 1. - smoothstep(.01,.04,fract(t / 2.1));
            slab *= 1. - .45 * joints * (1. - smoothstep(.1,.6,aa));
            if (wfCourse.y > 2.5) {
              // Continue the grade's gravel edge through the transition
              // from a narrow shoulder into a two-lane town street.
              float fromEnd = wfCourse.y < 3.5 ? t : wfCurb.w-t;
              float blend = 1.-smoothstep(0.,33.,fromEnd);
              float seal = 1.-smoothstep(.04,.095+.53*aa,abs(margin-.32));
              tone = mix(tone,vec3(.52,.51,.46),blend*seal*(1.-smoothstep(.12,.61,aa)));
              slab = mix(slab,vec3(.196,.177,.15)*k*(.71+.58*grit.b),blend);
              junction = mix(junction,1.,blend);
            }
            diffuseColor.rgb = mix(tone,slab,kerb* junction);
          }
        }`);
  };
  return surface;
}

// Keep each segment only a block long. Ground curvature stays below the
// separation between the road, the surrounding verge and a driveway.
export function streetSurface(group, ways, height) {
  if (!ways.length) return;
  const positions = [], normals = [], road = [], style = [], tones = [], indices = [];
  for (const [[x, z], [u, v], width, salt, kind, joins, station] of ways) {
    const dx = u - x, dz = v - z, length = Math.hypot(dx, dz);
    if (length < .63) continue;
    const nx = -dz / length, nz = dx / length;
    const w = width * .5, verge = kind < 0 ? 0 : kind ? 1.17 : .66;
    // Keep field plots clear of the ground at oblique angles. A shop
    // forecourt can cover an entire approach, one layer below a drive.
    const y = kind === -9 ? .032 + .002 * salt : kind >= 5 ? (kind % 2 ? .052 : .048) : kind === -8 ? .075 : kind <= -6 ? .022 : kind <= -2 ? .035 + .012 * salt :
      kind < -1 ? .056 : kind < 0 ? .071 : kind > 1 ? .112 : kind ? .095 : .083;
    if (kind === -4) {
      // A mown garden reaches further into the brush near its centre.
      // Shorten both ends a little, always within the approved plot.
      const shoulder = (r, k) => length - Math.min(.21 * length, r * (1. + 2.24*hash(x+z,k)));
      const spans = [shoulder(1.82,27), shoulder(.39,28), shoulder(1.91,29)];
      const offsets = [-w, w*(salt-.5)*.89, w];
      for (let half = 0; half < 2; half++) {
        const first = positions.length / 3;
        for (const rear of [false,true]) for (let k = half; k <= half+1; k++) {
          const t = rear ? spans[k] : 0, offset = offsets[k];
          positions.push(x + t/length*dx + nx*offset, y, z + t/length*dz + nz*offset);
          normals.push(0,1,0);
          road.push(t,offset,w,spans[k]);
          style.push(salt,kind);
          tones.push(.34,.46);
        }
        indices.push(first,first+1,first+2, first+1,first+3,first+2);
      }
      continue;
    }
    const i = positions.length / 3;
    for (const t of [0, length]) for (const side of [-1, 1]) {
      const offset = side * (w + verge);
      const join = joins?.[t ? 1 : 0];
      if (join) {
        // Match the two outer vertices of a sloping section exactly.
        // Its cross-section can meet the approach at a shallow angle.
        const [a, b] = join;
        const projection = nx * (b[0] - a[0]) + nz * (b[1] - a[1]);
        const [jx, jz] = side * projection > 0 ? b : a;
        positions.push(jx, .051, jz);
      } else positions.push(x + t / length * dx + nx * offset, y, z + t / length * dz + nz * offset);
      normals.push(0, 1, 0);
      road.push(station ? t + station[0] : t, join ? side*4.8 : offset, join ? 3.75 : w, station ? station[1] : length);
      style.push(salt, joins ? joins[0] ? 3 : 4 : kind);
      tones.push(...(kind <= -2 ? [.34, .46] : kind < 0 ? [.2, .56] : [.1, .66]));
    }
    if (joins) for (const k of [i, i + 1]) {
      // A tapered approach can have a longer kerb on one side.
      const p = 3 * k, span = Math.hypot(positions[p + 6] - positions[p], positions[p + 8] - positions[p + 2]);
      road[4 * k + 3] = road[4 * k + 8] = road[4 * k + 11] = span;
    }
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  const g = new THREE.BufferGeometry();
  const color = new Float32Array(positions.length).fill(.092);
  for (const [name, data, n] of [['position', positions, 3], ['normal', normals, 3], ['tone', tones, 2],
    ['wfRoad', road, 4], ['wfStyle', style, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(data, n));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setIndex(indices);
  const mesh = new THREE.Mesh(g, tarmac());
  mesh.name = 'residential streets';
  mesh.userData.blockMetres = 320;
  mesh.position.y = height;
  mesh.receiveShadow = true;
  group.add(mesh);
}

export function streetLamps(F, sites, posts, lights, rise = 0) {
  for (const [x, z, dx, dz, major, key, reserved, base = 0] of posts) {
    if (!reserved && sites.some(d => d.taken(x, z, .25))) continue;
    const [u, v] = toField(F, [x, z]);
    if (F.runways.some(r => u > r.a - 185 && u < r.b + 185 && Math.abs(v - r.v) < 85)) continue;
    const [a, b] = toField(F, [dx, dz]), height = major ? 7.38 : 5.77;
    const amber = hash(key, 191) < .68;
    const colour = amber ? [.91, .63, .35] : [.57, .76, .91];
    const arm = major ? 1.58 : 1.17;
    lights.posts.push([u, v, a, b, height, arm, lights.lamps.length / 7, rise + base]);
    const focus = [u - a * arm, v - b * arm];
    lights.lamps.push(focus[0], height - .36 + rise + base, focus[1], ...colour, major ? 1.57 : 1.15);
    const strength = (major ? .54 : .37) * (.74 + .41 * hash(key, 27));
    lights.spills.push([u - a * 4, v - b * 4, major ? 34 : 24, major ? 21 : 15, Math.atan2(-a, b), strength, amber ? .84 : .25]);
  }
}
