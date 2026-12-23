// Low cab-over service trucks. The apron fleet uses two instanced meshes,
// including the parked vehicles at the far end of the field.
import * as THREE from 'three';
import {draft, P} from './target-works.js';
import {paintMaterial, tone} from './target-core.js';
import {workshopContacts, serviceAxles, halfTrack} from './workshop-contacts.js';
import {addBlocks} from './airfield-blocks.js';

const fleets = new WeakMap(), bodies = new Map();
const halfPi = Math.PI / 2;
const white = 0xe0dfd6, citron = 0xb3c53b;
const amber = tone(0xf6ab24), stripe = tone(0x316185), windshield = tone(0x143345);
const sill = tone(0x52565b, .88, .55);
const face = new THREE.PlaneGeometry().toNonIndexed();
const block = new THREE.BoxGeometry().toNonIndexed();
const hub = new THREE.CircleGeometry(1, 10).toNonIndexed();
const tire = new THREE.LatheGeometry([
  // The hub plates close the centre. Leave a small bore on both
  // sides so the last ring still has distinct vertices after rotation.
  [.01, -.15], [.43, -.15], [.48, -.105], [.48, .105], [.43, .16], [.15, .16], [.01, .16],
].map(([r, y]) => new THREE.Vector2(r, y)), 12).toNonIndexed();

function serviceBody(colour, covered) {
  const key = 2 * colour + +covered;
  if (bodies.has(key)) return bodies.get(key);
  const d = draft(), paint = tone(colour, .87, .58);
  const belt = covered ? stripe : P.red;
  // Frames and wheel arches are stepped above the tops of the tyres.
  d.box(0, 0, 5.99, 1.68, .43, P.black, .42);
  d.box(0, 0, 6.06, 2.13, .17, sill, .92);
  d.box(1.87, 0, 2.19, 2.26, .68, paint, 1.04);
  d.taper(1.86, 0, 2.17, 2.23, .94, windshield, 1.7, 0, .81, .96, -.073);
  d.taper(1.71, 0, 1.99, 2.32, .13, paint, 2.62, 0, .91, .92);
  d.box(1.59, 0, .27, 1.25, .065, P.dark, 2.74);
  d.box(1.59, 0, .24, 1.17, .134, amber, 2.8);
  // Front grille, steps, bumper, lamp clusters and tinted visor.
  d.box(2.81, 0, .42, 2.27, .69, paint, .48);
  d.box(2.98, 0, .22, 2.35, .21, sill, .48);
  d.box(3.02, 0, .06, 1.25, .71, P.black, .81);
  d.put(block, P.dark, 2.64, 2.48, 0, .34, .07, 2.29, 0, Math.PI / 9);
  for (let i = 0; i < 5; i++) d.put(face, i === 4 ? P.galv : sill, 3.065, .9 + i * .133, 0, 1.17, .039, 1, halfPi);
  d.put(face, P.white, 3.1, .62, 0, .43, .16, 1, halfPi);
  d.box(-3, 0, .14, 2.23, .14, P.steel, .45);
  d.box(-2.84, 0, .23, 2.17, .32, P.black, .62);
  if (covered) {
    d.box(-1.25, 0, 3.45, 2.33, 1.96, paint, 1.03);
    d.taper(-1.25, 0, 3.52, 2.39, .11, P.white, 2.98, 0, .94, .93);
    d.box(-3, 0, .07, .055, 1.92, P.steel, 1.04);
  } else {
    d.box(-1.26, 0, 3.39, 2.04, .23, P.door, 1.04);
    d.box(-2.92, 0, .13, 2.21, .72, paint, 1.04);
    d.box(.45, 0, .13, 2.2, 1.39, P.steel, 1.03);
    d.box(-.36, .26, 1.23, 1.38, .81, P.plant, 1.26);
    d.box(-.36, .26, 1.29, 1.41, .07, P.dark, 2.07);
    d.box(-1.81, -.31, 1.24, 1.18, .74, sill, 1.26);
  }
  for (const side of [-1, 1]) {
    d.put(face, P.white, 3.036, 1.05, side * .87, .35, .2, 1, halfPi);
    d.put(face, amber, 3.039, .865, side * .87, .39, .09, 1, halfPi);
    d.put(face, P.red, -2.99, .78, side * .79, .5, .16, 1, -halfPi);
    d.put(face, P.white, -3.01, .78, side * .53, .12, .16, 1, -halfPi);
    d.put(block, paint, 2.75, 2.18, side * 1.095, .103, 1.03, .113, 0, .36);
    d.box(.87, side * 1.09, .22, .13, .97, paint, 1.68);
    d.box(1.83, side * 1.09, .081, .1, .98, paint, 1.68);
    d.box(1.24, side * 1.15, .27, .07, .068, P.black, 1.52);
    d.box(2.32, side * 1.295, .066, .39, .064, sill, 1.92);
    d.box(2.32, side * 1.42, .17, .19, .48, P.dark, 1.885);
    d.box(-.25, side * 1, 1.72, .32, .43, sill, .52);
    d.box(.49, side * 1.125, .98, .31, .084, P.steel, .44);
    d.box(.74, side * 1.09, .57, .31, .083, P.steel, .67);
    d.put(face, belt, 1.87, 1.31, side * 1.175, 2.14, .15, 1, (1 - side) * halfPi);
    if (!covered) d.box(-1.25, side * 1.05, 3.42, .13, .69, paint, 1.04);
    const edge = side * (covered ? 1.207 : 1.16), outer = (1 - side) * halfPi;
    d.put(face, belt, -1.25, 1.31, edge, 3.39, .15, 1, outer);
    d.put(face, P.steel, -2.992, covered ? 2.01 : 1.4, side * .5, .063, covered ? 1.86 : .55, 1, -halfPi);
    for (const x of [-2.94, .44]) d.put(face, sill, x, covered ? 2.01 : 1.4, edge + side * .03,
      .063, covered ? 1.91 : .66, 1, outer);
    for (const u of serviceAxles) {
      d.put(tire, P.rubber, u, .48, side * halfTrack, 1, 1, 1, 0, 0, side * halfPi);
      d.put(hub, P.steel, u, .48, side * 1.24, .256, .256, 1, outer);
      d.put(hub, P.dark, u, .48, side * 1.26, .151, .151, 1, outer);
      d.put(hub, P.galv, u, .48, side * 1.28, .083, .083, 1, outer);
      d.box(u - .57, side * 1.05, .08, .32, .57, P.rubber, .31);
    }
  }
  const geometry = d.kit.geometry();
  bodies.set(key, geometry);
  return geometry;
}

export const roadVan = colour => serviceBody(colour, colour === 0xe7e8e3 || colour === 0x3d566e);

// A little electric baggage tractor and two coupled carts. One cart has
// a rain curtain rolled up, leaving the frame and bags visible through it.
const rollers = new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed();
export function baggageTrain(d, x, z, yaw, trim, y = .072) {
  const wheel = (x, z, side, r) => {
    const angle = (1 - side) * halfPi;
    d.put(rollers, P.rubber, x, r, side * z, r, .2, r, 0, 0, halfPi);
    d.put(hub, P.galv, x, r, side * (z + .126), .54 * r, .54 * r, 1, angle);
    d.put(hub, sill, x, r, side * (z + .146), .29 * r, .29 * r, 1, angle);
  };
  d.in(x, z, yaw, () => {
    d.taper(0, 0, 3.44, 1.42, .35, P.dark, .28, 0, 1.05, 1.07);
    d.box(-.91, 0, 1.6, 1.62, .44, trim, .57);
    d.box(1.31, 0, .99, 1.62, .42, P.wall, .57);
    d.box(-.87, 0, 1.77, 1.72, .11, P.fresh, .97);
    d.box(1.61, 0, .34, 1.68, .23, sill, .36);
    d.box(.46, 0, 1.83, 1.74, .089, P.white, 2.09);
    d.pole(.06, -.52, .106, .17, amber, 2.18);
    d.box(.25, 0, .76, .74, .15, P.black, .88);
    d.box(-.072, 0, .15, .74, .73, P.dark, .89);
    d.taper(1.28, 0, .13, 1.43, 1.21, windshield, .94, 0, 1, 1, -1.8);
    for (const side of [-1, 1]) {
      wheel(-1.28, .738, side, .37);
      wheel(1.28, .735, side, .32);
      d.box(.31, side * .771, .99, .23, .1, sill, .31);
      d.box(-.19, side * .748, .097, .08, 1.1, P.white, 1.02);
      d.put(block, P.white, 1.16, 1.532, side * .739, .084, 1.23, .11, 0, .19);
      d.box(-.59, side * .82, .77, .061, .073, P.white, .82);
      d.box(1.79, side * .51, .084, .3, .17, P.white, .77);
      d.box(-1.733, side * .57, .13, .34, .15, P.red, .69);
    }
    for (const cart of [0, 1]) {
      d.in(-4.28 - 4 * cart, 0, 0, () => {
        d.box(1.96, 0, 1.25, .11, .14, P.steel, .41);
        d.box(0, 0, 3.1, 1.59, .16, P.dark, .49);
        d.box(0, 0, 3.2, 1.67, .12, P.galv, .63);
        d.vault(0, 0, 3.19, 1.75, .29, cart ? P.cream : P.steel, 2.02);
        for (const side of [-1, 1]) {
          d.box(side * 1.5, 0, .13, 1.67, 1.28, P.white, .74);
          d.box(0, side * .82, 3.11, .084, .16, trim, 1.87);
          d.box(0, side * .81, 3.11, .09, .12, amber, .69);
          for (const u of [-1.09, 1.09]) wheel(u, .705, side, .26);
          for (let i = -1; i <= 1; i++) d.box(1.41 * i, side * .815, .074, .09, 1.28, P.galv, .74);
          if (cart) d.box(0, side * .65, 2.91, .19, 1.21, trim, .71);
          else d.put(rollers, P.steel, 0, 1.82, side * .77, .087, 3.05, .087, 0, halfPi);
          d.box(-1.588, side * .49, .063, .34, .14, P.red, .59);
        }
        if (!cart) {
          for (const [i, color] of [P.dark, P.red, P.earth, stripe, sill].entries()) {
            const u = (i - 2) * .53;
            d.taper(u, 0, .49, 1.07, .63 + (i * 3 % 4) * .098, color, .74, 0, .91, .9);
            d.box(u - .14, .51, .04, .083, .68, P.steel, .77);
          }
        }
      });
    }
  }, y);
}

// Draft coordinates already include rotations of the yard and the field.
export function van(d, x, z, yaw, covered, y = .105, wheelContacts = false) {
  d.in(x, z, yaw, () => {
    const [u, v] = d.where(0, 0), [a, b] = d.where(1, 0);
    const frame = new THREE.Matrix4().makeRotationY(Math.atan2(v - b, a - u));
    if (!wheelContacts) d.shade?.(0, 0, 5.6, 2.2, 0, y);
    if (!fleets.has(d)) fleets.set(d, [[], []]);
    fleets.get(d)[+covered].push(frame.setPosition(u, y, v));
  });
}

export function serviceFleet(group, d, elevation) {
  const fleet = fleets.get(d);
  if (!fleet) return;
  for (const [i, places] of fleet.entries()) {
    if (!places.length) continue;
    const shape = serviceBody(i ? white : citron, !!i);
    const cars = new THREE.InstancedMesh(shape, paintMaterial(), places.length);
    places.forEach((m, j) => cars.setMatrixAt(j, m));
    cars.position.y = elevation;
    cars.name = i ? 'apron vans' : 'utility trucks';
    cars.userData.apronLighting = true;
    cars.castShadow = cars.receiveShadow = true;
    group.add(cars);
  }
  if (group.name === 'BASE_ANDERSEN') workshopContacts(group, fleet, elevation);
  fleets.delete(d);
}

// A much smaller silhouette for vehicles in distant driveways. Preserve
// the profile of the bonnet, tapered glass, bumper and wheels in geometry.
// Panel seams, lamps and hubs become visible on closer passes.
const carPaint = [0xc8c5be, 0x75878f, 0x494944, 0x91372a, 0xadb4af, 0x386080,
  0xe6e7de, 0x698082, 0x3f444b, 0x866e5d, 0xacb0b1, 0xd3d4ca];
let saloon, enamel;
// Round off the four corners of each body panel. Interpolating
// the normals across the belt and the return of each corner gives
// broad highlights without adding another draw for the coachwork.
function panels(rows, crown = null) {
  const position = [], normal = [], indices = [];
  for (const [k, [y, front, back, side, r, tilt, rise]] of rows.entries()) {
    for (const s of [1,-1]) {
      const nose = s > 0 ? front : back, tail = s > 0 ? back : front;
      const point = (x,z,nx,nz) => {
        const up = Math.abs(nx)*tilt + Math.abs(nz)*rise;
        position.push(s*x, y, s*z);
        normal.push(s*nx, up, s*nz);
      };
      point(nose, side-r, 1,0);
      point(nose-r*.28, side-r*.28, .707,.707);
      point(nose-r, side, 0,1);
      point(-tail+r, side, 0,1);
      point(-tail+r*.28, side-r*.28, -.707,.707);
      point(-tail, side-r, -1,0);
    }
    if (k) for (let j=0; j<12; j++) {
      const a = (k-1)*12+j, b = (k-1)*12+(j+1)%12;
      indices.push(a,a+12,b+12, a,b+12,b);
    }
  }
  if (crown != null) {
    const centre = rows.length*12;
    position.push(-.15,crown,0);
    normal.push(0,1,0);
    for (let j=0; j<12; j++) indices.push(centre,centre-12+(j+1)%12,centre-12+j);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal,3));
  geometry.normalizeNormals();
  geometry.setIndex(indices);
  return geometry;
}

function compactCar() {
  if (saloon) return;
  const d = draft(), paint = tone(0xffffff, .83, .58);
  const axle = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).toNonIndexed();
  const tyre = new THREE.CircleGeometry(1, 10).rotateZ(-halfPi).toNonIndexed();
  // Keep the wheelbase and centres of the lamps common to the
  // driveway version and the moving medium-distance proxy.
  d.kit.part(panels([
    [.183,2.093,2.091,.85,.246,-.52,-.34],
    [.379,2.23,2.23,.911,.242,-.08,-.08],
    [.805,2.21,2.198,.933,.228,.14,.053],
    [.953,2.087,2.093,.862,.207,.93,.47],
  ],.958),paint);
  d.kit.part(panels([
    [.938,1.497,1.804,.872,.154,.98,.18],
    [1.552,.777,1.319,.716,.229,.98,.34],
  ]),windshield);
  d.kit.part(panels([
    [1.55,.794,1.336,.728,.229,.7,.61],
    [1.613,.732,1.274,.683,.244,2.2,2.4],
  ],1.64),paint);
  for (const x of [-1.397, 1.397]) {
    d.put(axle, P.rubber, x, .333, 0, .33, 1.89, .33, 0, 0, halfPi);
    for (const s of [-1, 1]) d.put(tyre, P.rubber, x, .333, s * .946, .33, .33, 1, s < 0 ? Math.PI : 0);
  }
  saloon = d.kit.geometry();
  const shared = paintMaterial({roughness: .47, metalness: .21});
  enamel = shared.clone();
  enamel.customProgramCacheKey = () => 'wf-compact';
  enamel.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    const both = 'varying vec3 wfCar; varying vec3 wfPaint;\n';
    shader.vertexShader = both + shader.vertexShader.replace('#include <color_vertex>', `
      #include <color_vertex>
      wfCar = position;
      wfPaint = instanceColor;
      if (color.r < .99) vColor.rgb = color;`);
    shader.fragmentShader = both + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      if (wfSensor < .5) {
        vec3 p = vec3(wfCar.xy, abs(wfCar.z));
        float pixel = max(.003,length(fwidth(p)));
        float detail = 1. - smoothstep(.026,.14,pixel);
        float edge = min(.076,.39*pixel);
        if (p.y > .949 && p.y < 1.558) {
          float up = smoothstep(.94,1.56,p.y);
          float height = clamp((p.y-.938)/.614,0.,1.);
          float width = mix(.872,.716,height);
          float pillar = abs(p.x + .176 + height*.049);
          float forward = mix(1.497,.777,height) - p.x;
          float back = p.x + mix(1.804,1.319,height);
          float returnLip = min(forward,back);
          float corner = max(returnLip - .142,width - p.z - .123);
          float gap = min(min(p.y-.956,1.55-p.y),min(corner,pillar-.021));
          float dark = smoothstep(.007,.029+edge,gap);
          float window = smoothstep(.041,.057+edge,gap);
          vec3 sky = mix(vec3(.013,.021,.023),vec3(.098,.163,.191),up);
          float shade = 1. - .23*detail*smoothstep(.415,.66,up)*(1.-smoothstep(.78,.87,up));
          float shimmer = smoothstep(.761,.87,height);
          float seat = smoothstep(.01,.13,.34-abs(abs(p.x+.17)-.47))*(1.-smoothstep(.23,.46,height));
          vec3 glass = sky * shade * (.91+.09*step(-.15,p.x));
          glass *= 1. - detail*(.17*seat+.38*shimmer);
          diffuseColor.rgb = mix(mix(wfPaint*.79,vec3(.007,.011,.013),dark),glass,window);
        } else if (p.y <= .949) {
          vec2 hub = vec2(abs(p.x)-1.397,p.y-.333);
          float r = length(hub);
          if (p.z > .943) {
            float spokes = .5+.5*cos(7.*atan(hub.y,hub.x+.00001));
            float radial = smoothstep(.069,.091,r)*(1.-smoothstep(.147,.167,r));
            vec3 rim = vec3(.29,.305,.311) * (1.-.87*radial*spokes*detail);
            rim *= .78+.22*smoothstep(.154,.197,r);
            diffuseColor.rgb = mix(rim,vec3(.011,.012,.013),smoothstep(.187-edge,.214+edge,r));
          } else {
            vec3 panel = wfPaint * (.76+.24*smoothstep(.32,.836,p.y));
            float bumper = smoothstep(.344,.381+edge,p.y);
            panel = mix(vec3(.017,.021,.023),panel,bumper);
            if (p.z>.81 && abs(p.x)<2.09) {
              float well = smoothstep(.326,.371+edge,r);
              float lip = 1.-smoothstep(.017,.042+edge,abs(r-.381));
              panel *= 1.-.46*lip*detail;
              panel = mix(vec3(.006), panel, well);
              float groove = min(abs(p.x+.173),abs(abs(p.x+.114)-1.124));
              float joints = 1.-smoothstep(.004,.015+edge,groove);
              float rail = 1.-smoothstep(.012,.034+edge,abs(p.y-.47));
              float latch = abs(abs(p.x+.624)-.559);
              float handle = (1.-smoothstep(.071,.099+edge,latch))*
                (1.-smoothstep(.016,.029+edge,abs(p.y-.846)));
              panel *= 1.-detail*(.64*joints+.16*rail);
              panel = mix(panel,vec3(.046,.054,.057),detail*handle);
            } else if (abs(p.x)>2.074) {
              bool front = p.x>0.;
              float band = abs(p.y-.712+.018*p.z);
              float well = max(.512-p.z,band-.108);
              float lamp = 1.-smoothstep(-.028,-.009+edge,well);
              float skirt = 1.-smoothstep(.009,.026+edge,abs(p.y-.48));
              panel *= 1.-.52*detail*skirt;
              vec3 lens = front ? vec3(.634,.63,.566) : vec3(.39,.026,.008);
              lens *= 1. - .39*detail*smoothstep(.018,.077,p.y-.72);
              if (front && p.z < .545 && p.y > .43 && p.y < .803)
                panel = vec3(.019+.009*detail*sin(87.*p.y));
              float rim = 1.-smoothstep(-.007,.021+edge,well);
              panel = mix(panel,vec3(.017,.019,.021),detail*rim);
              lens = mix(lens,vec3(.72,.39,.064),smoothstep(.773,.82,p.z)*detail);
              panel = mix(panel,lens,lamp);
              if (p.z<.221 && abs(p.y-.562)<.066)
                panel = vec3(.49,.5,.45)*(.71+.29*detail*cos(51.*p.z));
            }
            diffuseColor.rgb = panel;
          }
        }
      }`);
  };
}

// A shared body with its material and palette for the moving street
// traffic as well. Each caller owns its own instance transformations.
export function compactModel() {
  compactCar();
  return {saloon, enamel, carPaint};
}

export function residentialCars(group, list, elevation, maxHeight = Infinity) {
  if (!list.length) return;
  compactCar();
  const cars = new THREE.InstancedMesh(saloon, enamel, list.length);
  const matrix = new THREE.Matrix4(), scale = new THREE.Vector3(), paint = new THREE.Color();
  cars.name = 'residential cars';
  cars.userData.apronLighting = true;
  cars.userData.instanceReach = 7;
  // The largest neighbourhoods have several thousand parked cars.
  // Honour the same projected-size cutoff in overhead photographs.
  if (Number.isFinite(maxHeight)) cars.userData.planHeight = maxHeight;
  cars.castShadow = cars.receiveShadow = true;
  cars.position.y = elevation + .071;
  list.forEach(([x, z, angle, colour, length, height, rise = 0], i) => {
    matrix.makeRotationY(angle).scale(scale.set(.85 + .19 * length, .87 + .27 * height, .86 + .15 * length));
    cars.setMatrixAt(i, matrix.setPosition(x, rise, z));
    cars.setColorAt(i, paint.setHex(carPaint[Math.floor(colour * carPaint.length)]));
  });
  addBlocks(group, cars, 150, 30, maxHeight);
}
