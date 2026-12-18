// Coastal scrub at the high-water edge and loose rock in the shallows.
// Use the same shoreline polyline as the land. Reuse a few small solids and
// bake the whole belt into one mesh, including the curved palm crowns.
import * as THREE from 'three';
import {tone, paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';
import {draft, hash, P} from './target-works.js';
import {seaTiles} from './target-water.js';

const tau = Math.PI * 2;
const pick = (list, n) => list[Math.floor(n * list.length)];
const leaves = [0x536d40, 0x627742, 0x486437, 0x446342, 0x698144, 0x3e613c, 0x456537].map(c => tone(c, .4, .46));
const fronds = [0x526f41, 0x687745, 0x51734f, 0x76904c, 0x546539].map(c => tone(c, .43, .43));
const bark = [0x8e795a, 0x837556, 0xa99c7d].map(c => tone(c, .4, .52));
const stones = [P.rock, P.rockDark, P.rockLight, tone(0x84796a, .48, .56)];
const wet = [0x554f43, 0x585247, 0x4c4c41, 0x726d5d].map(c => tone(c, .46, .44));

// Distorted but closed: vertices on adjacent triangles get the same offset.
// Blend the normal towards the outside of a crown to soften its facets.
function erode(g, seed, softness) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.round(41 * v.x + 127 * v.y + 431 * v.z);
    p.setXYZ(i, v.x + .31 * hash(n, seed) - .155, v.y + .48 * hash(n, seed + 3) - .24,
      v.z + .4 * hash(n, seed + 6) - .2);
  }
  g.computeVertexNormals();
  if (softness) {
    const n = g.attributes.normal, outward = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      outward.fromBufferAttribute(p, i).normalize();
      v.fromBufferAttribute(n, i).lerp(outward, softness).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
}

const crowns = [23, 37, 42].map(k => erode(new THREE.IcosahedronGeometry(1, 1), k, .69));
const shoots = [33, 64, 13].map(k => erode(new THREE.IcosahedronGeometry(1, 0), k, .84));
const pebbles = [27, 71].map(k => erode(new THREE.OctahedronGeometry(1, 0), k, .14));
const boulders = [13, 67, 55].map(k => erode(new THREE.IcosahedronGeometry(1, 0), k, 0));
const stem = new THREE.CylinderGeometry(.137, .225, 1, 4, 1, true).toNonIndexed();
const frond = (() => {
  // Folded along a midrib, springing up from the trunk before arcing down.
  const points = [[0, 0, 0], [.38, .175, 0], [.77, .112, .013], [1, -.056, .027],
    [.39, .107, -.112], [.74, .046, -.094], [.4, .093, .124], [.75, .042, .126]];
  const g = new THREE.BufferGeometry();
  const faces = [0, 1, 4, 1, 2, 4, 4, 2, 5, 2, 3, 5, 0, 6, 1, 6, 7, 1, 1, 7, 2, 2, 7, 3];
  g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap(i => points[i]), 3));
  g.computeVertexNormals();
  return g;
})();

function seasidePalm(d, x, y, z, h, k) {
  const a = hash(k, 4) * tau, lean = -.076 - hash(k, 13) * .128;
  const dx = -Math.sin(lean) * h * Math.cos(a), dz = Math.sin(lean) * h * Math.sin(a);
  const dy = h * Math.cos(lean), radius = 2.43 + h * .102;
  d.put(stem, pick(bark, hash(k, 6)), x + dx / 2, y + dy / 2, z + dz / 2, 1, h, 1, a, lean);
  for (let i = 0; i < 12; i++) {
    const l = radius * (.88 + .32 * hash(k, i + 10)), droop = -.68 + i * .116 + .17 * hash(k, 33 + i);
    d.put(frond, pick(fronds, hash(k, i + 38)), x + dx, y + dy - .07, z + dz,
      l, l, l, a + 2.4 * i, droop, .3 * hash(k, i + 71) - .15);
  }
}

function thicket(d, x, z, k, h, y, detailed) {
  const r = 1.85 + 2.8 * hash(k, 5), a = tau * hash(k, 4);
  d.put(pick(detailed ? crowns : shoots, hash(k, 3)), pick(leaves, hash(k, 11)), x, y + h * .31, z,
    r * 1.21, h * .63, r, a, .31);
  if (hash(k, 8) < .45) return;
  const dx = Math.cos(a) * r, dz = Math.sin(a) * r;
  for (const s of [-1, 1]) {
    const u = r * (.58 + .51 * hash(k, 16 + s)), v = h * (.24 + .22 * hash(k, 13 + s));
    d.put(pick(shoots, hash(k, s + 24)), pick(leaves, hash(k, s + 27)), x + s * dx, y + v * .56,
      z + s * dz, u, v, u * .84, a - s, -.22);
  }
}

// A 3 m-high strip of sand with 15 m of rise inland, matching the sandy
// profile in target-ground. Sink the roots and rock bases through the slope.
const surface = inset => 3 * (1 - Math.max(0, 1 - Math.max(0, inset) / 15) ** 1.7);

function ledge(d, x, z, tx, tz, k, size) {
  const angle = Math.atan2(-tz, tx), count = 5 + Math.floor(hash(k, 7) * 7);
  for (let j = 0; j < count; j++) {
    const seed = k * 13 + j, large = j < 3;
    const bank = 3 + (hash(seed, 51) - .5) * 12;
    const u = (hash(seed, 19) - .5) * (large ? 7 : 19);
    const r = size * (.46 + hash(seed, 27) * .91) * (large ? 1 : .39);
    const h = r * (.61 + hash(seed, 24) * .62);
    const y = surface(bank) - .19 - h * hash(seed, 26) * .16;
    d.put(pick(large ? boulders : pebbles, hash(seed, 52)), pick(bank < 3 ? wet : stones, hash(seed, 35)),
      x + tx * u - tz * bank, y, z + tz * u + tx * bank,
      r * 1.28, h, r, angle + .96 * hash(seed, 13), -.16 - .16 * hash(seed, 22), .31);
  }
}

// Baked geometry is in metres, so the same noise can describe a whole
// sunlit branch, little clusters of leaves and the grit between pebbles.
// The shared mipmapped tile fades the fine detail when the camera pulls out.
function coastalFinish(mesh, bareRock = false) {
  const paint = mesh.material, m = paint.clone();
  m.side = THREE.DoubleSide;
  m.roughness = .97;
  m.onBeforeCompile = shader => {
    paint.onBeforeCompile(shader);
    shader.uniforms.wfFleck = {value: seaTiles().grain};
    shader.vertexShader = 'varying vec3 wfBush;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
        #ifdef USE_INSTANCING
          wfBush = (instanceMatrix * vec4(transformed,1.)).xyz;
        #else
          wfBush = transformed;
        #endif`);
    shader.fragmentShader = 'varying vec3 wfBush; uniform sampler2D wfFleck;\n' + shader.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 bed = wfBush.xz + wfBush.y * vec2(.72, -.68);
        vec2 across = mat2(.615, .788, -.788, .615) * wfBush.xz + wfBush.y * vec2(-.58, .941);
        vec3 spray = texture2D(wfFleck, bed / 197.).rgb - .5;
        vec3 leaves = texture2D(wfFleck, (across + spray.xy * .29) / 58.).rgb - .5;
        vec3 grit = texture2D(wfFleck, bed / 17.).rgb - .5;
        // The green tones belong to the foliage, the neutral ones to the
        // stone and the stems. Break up only the very edges of leafy crowns.
        float leafy = ${bareRock ? '0.' : '1. - smoothstep(.46, .48, vTone.y)'};
        float fine = 1. - smoothstep(.14, .42, length(fwidth(bed)));
        float viewEdge = abs(dot(normal, normalize(vViewPosition)));
        if (leafy * fine * (.19 + .55 * leaves.b + .34 * grit.g) > viewEdge) discard;
        float shade = dot(vec3(spray.x, leaves.z, grit.y), vec3(.66, .71, .86));
        vec3 variation = vec3(shade) + vec3(.33, .12, -.35) * (leaves.y + spray.z * .52);
        float warmth = mix(.62, .96, leafy);
        diffuseColor.rgb *= clamp(1. + variation * (wfSensor < .5 ? warmth : .18), .34, 1.92);
        normal = normalize(normal + (.2 + .24 * leafy) * (leaves + .53 * grit + .51 * spray));
        ${bareRock ? `
          if (wfSensor < .5) {
            float h = wfBush.y + .29*spray.r + .11*leaves.g;
            float tidal = 1. - smoothstep(.49,1.23,h);
            float algae = (1. - smoothstep(.06,.36,abs(h-.61))) * smoothstep(-.31,.33,spray.b+.4*grit.g);
            diffuseColor.rgb *= 1.-.46*tidal;
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.081,.077,.042),.57*algae);
            float froth = (1. - smoothstep(.015,.244,h)) * smoothstep(-.27,.2,leaves.r+grit.b);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.66,.68,.68),.78*froth);
          }
        ` : ''}
      `);
  };
  m.customProgramCacheKey = () => bareRock ? 'wf-basalt' : 'wf-coastal-groves';
  mesh.material = m;
  mesh.name = 'coastal groves';
  mesh.geometry.addEventListener('dispose', () => m.dispose());
}

// A town already has its own crown geometry in spatial batches. Keep
// its grouping and names while applying the same leafy edge treatment.
export function groveFinish(mesh) {
  const name = mesh.name;
  coastalFinish(mesh);
  mesh.name = name;
  mesh.traverse(o => { if (o.isMesh) o.material = mesh.material; });
  return mesh;
}

// 'line' follows the water towards the west, land on the right in site
// coordinates (+z south). A separate mask skips all reclaimed ground and
// the straight square cuts at the scene limits. The seed is local to the
// coastline, independent of the scenario variant or the ship traffic.
export function coastalGroves(group, site, line, seed, keep, {spacing = 9, offset = 0} = {}) {
  const d = draft();
  let distance = 0;
  for (let i = 1; i < line.length; i++) {
    const [x0, z0] = line[i - 1], dx = line[i][0] - x0, dz = line[i][1] - z0;
    const len = Math.hypot(dx, dz);
    if (len < .1) continue;
    const tx = dx / len, tz = dz / len;
    for (let j = 0; j < len / spacing; j++) {
      const k = 127 * i + seed + j, u = (j + .12 + hash(k, 1) * .76) * spacing;
      if (u + 1 > len) continue;
      const x = x0 + tx * u, z = z0 + tz * u;
      if (!keep(x, z)) continue;
      const s = distance + u;
      const density = .56 + .33 * Math.sin(seed + s * .035) + .25 * Math.sin(s * .082);
      const rocky = Math.cos(s * .041 + seed) + .59 * Math.sin(s * .016);
      if (rocky > .66 && hash(k, 73) < .53)
        ledge(d, x, z, tx, tz, k, 1.44 + 1.19 * hash(k, 74));
      const palm = hash(k, 19) < .26 && density > .4;
      if (!palm && hash(k, 7) > density) continue;
      const inset = 14.2 + 12 * hash(k, 12);
      const px = x - tz * inset, pz = z + tx * inset;
      if (!keep(px, pz) || site.taken(px, pz + offset, 6)) continue;
      if (palm) seasidePalm(d, px, 2, pz, 8 + 6 * hash(k, 21), k);
      else thicket(d, px, pz, k, 3.7 + hash(k, 32) * 5.49, 2.77, spacing < 8 || Math.abs(px) < 1250);
      if (density < .68 || hash(k, 34) < .4) continue;
      const back = inset + 8 + hash(k, 33) * 11;
      const bx = x - tz * back, bz = z + tx * back;
      if (keep(bx, bz) && !site.taken(bx, bz + offset, 7))
        thicket(d, bx, bz, k + 7311, 5.1 + hash(k, 31) * 7.44, 2.91, false);
    }
    distance += len;
  }
  const mesh = d.build().children[0];
  coastalFinish(mesh);
  mesh.position.z = offset;
  group.add(mesh);
  return mesh;
}

// Some faces of a broken rock have been rounded off by the water,
// others are almost flat. Start with a rounded block, give it a low
// inclined top, then break the rim at a smaller scale. Displacement
// is a function of direction so adjacent faces share every corner.
function basalt(seed, detail) {
  const shape = new THREE.IcosahedronGeometry(1,detail);
  const p = shape.attributes.position, n = shape.attributes.normal, v = new THREE.Vector3();
  const power = 2.58 + 1.56*hash(seed,33);
  const pitch = hash(seed,5)*.39-.21, tilt = hash(seed,2)*.26-.13;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const span = (Math.abs(x)**power + Math.abs(y)**power + Math.abs(z)**power)**(-1/power);
    const k = Math.round(41*x+127*y+431*z);
    const r = span*(.84+.27*hash(k,seed)+.042*Math.sin(x*3.7+z*5.1));
    const top = y*r;
    const cap = (detail > 1 ? .48 : .66) + .19*top;
    const h = Math.min(top,cap) + pitch*x + tilt*z;
    p.setXYZ(i,x*r,h,z*r);
  }
  shape.computeVertexNormals();
  const outward = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(n,i).lerp(outward.fromBufferAttribute(p,i).normalize(),.24).normalize();
    n.setXYZ(i,v.x,v.y,v.z);
  }
  return shape;
}

// The exposed shoulders of the channel islands have broken shelves of
// basalt among the sand. Each centre sits on an existing land triangle.
// A handful of solids repeat over the coast, grouped by shape.
let shelves, blocks;
export function brokenShore(group, rocks, onShelf) {
  if (!rocks.length) return;
  shelves ??= [43,87,114].map(seed => basalt(seed,2));
  blocks ??= [47,18,151].map(seed => basalt(seed,1));
  const groups = new Map();
  function put(shape, paint, ...placement) {
    const batch = groups.get(shape) ?? [];
    batch.push([paint,...placement]);
    groups.set(shape,batch);
  }
  rocks.forEach(([x,y,z,size,turn],i) => {
    const high = size * (.52 + .45*hash(i,37)), long = size*(1.16+.48*hash(i,65));
    const shape = size > 2.7 ? shelves : size > .57 ? blocks : pebbles;
    const colour = y > 1.1 ? stones : wet;
    put(pick(shape,hash(i,97)),pick(colour,hash(i,54)),x,y-.19*high,z,
      long,high,size,turn,.11+.23*hash(i,6),.44*hash(i,9)-.22);
    if (size > 1.23) {
      const length = long * (.89+.33*hash(i,79));
      put(pick(blocks,hash(i,78)),pick(colour,hash(i,16)),
        x + length*Math.cos(turn),y-.26*high,z - length*Math.sin(turn),
        size*.69,high*.71,size*.6,turn+.32,.24,-.18);
    }
  });
  const matrix = new THREE.Matrix4(), tint = new THREE.Color();
  const at = new THREE.Vector3(), scale = new THREE.Vector3();
  const angles = new THREE.Euler(), turn = new THREE.Quaternion();
  for (const [source,instances] of groups) {
    const shape = source.clone();
    const white = new Uint8Array(shape.attributes.position.count*3).fill(255);
    shape.setAttribute('color',new THREE.BufferAttribute(white,3,true));
    const tones = new THREE.InstancedBufferAttribute(new Float32Array(instances.length*2),2);
    shape.setAttribute('tone',tones);
    const mesh = new THREE.InstancedMesh(shape,paintMaterial(),instances.length);
    const shelf = shelves.indexOf(source);
    instances.forEach(([paint,x,y,z,sx,sy,sz,yaw,tilt,roll],i) => {
      turn.setFromEuler(angles.set(roll,yaw,tilt,'YZX'));
      matrix.compose(at.set(x,y,z),turn,scale.set(sx,sy,sz));
      mesh.setMatrixAt(i,matrix);
      if (shelf>=0) onShelf?.(group,shelf,matrix,mesh);
      mesh.setColorAt(i,tint.setHex(paint.color));
      tones.setXY(i,paint.sar,paint.ir);
    });
    coastalFinish(mesh,true);
    mesh.name = 'shore outcrops';
    mesh.castShadow = mesh.receiveShadow = true;
    addBlocks(group,mesh,152,51,5200);
  }
}
