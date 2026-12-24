// Every tree, palm and shrub in the world, drawn from one leaf sheet.
//
// Three levels share the sheet, the material, the wind and the sensor tones:
//   detailedTreeMesh()  limbs and leaf masses, for trees beside the camera
//   woodland()          twelve triangles a tree: pictures of those same models
//   canopy-shade.js     crowns painted into the ground beyond both
// canopy() moves each tree between the first two by its size in the lens.
//
// To plant by land cover, use flora.js: scatter(kind, area, density, seed).
import * as THREE from 'three';
import {hash} from './target-works.js';
import {windShader} from './tree-wind.js';
import {addBlocks} from './airfield-blocks.js';
import {CURVE} from './earth-curve.js';
import {createLeafAtlas, CELL, SIZE} from './leaf-atlas.js';
import {TILE, GRID, LEAF, broadleaf, coconut, impostor, thicket} from './plant-models.js';

export {createLeafAtlas};
// The range pass reads the very same texels and threshold as the colour
// pass. A missing atlas doesn't allocate one in scenes without any trees.
export const leafMap = {value: null}, leafCut = .32;
export const leafCover = /* glsl */ `
  // Fronds, banana blades and bark are bent solids. The rest are flat cards
  // that must give way when they turn edge-on to the lens.
  bool isSpray(vec2 uv) {
    vec2 c = floor(uv * ${GRID}.);
    float tile = c.x + ${GRID}. * c.y;
    return !(abs(tile - ${TILE.FROND}.) < .5 || abs(tile - ${TILE.BANANA}.) < .5 || abs(tile - ${TILE.BARK}.) < .5);
  }
  float leafCover(vec2 uv) {
    vec2 along = dFdx(uv), across = dFdy(uv);
    float area = abs(along.x * across.y - along.y * across.x);
    float footprint = dot(along, along) + dot(across, across);
    // Averaging thins a cut-out as it shrinks. Give back the lost cover, so
    // that a tree keeps its mass at every distance.
    float level = max(0., .5 * log2(max(1e-12, footprint * ${(SIZE * SIZE / 2).toFixed(1)})));
    float full = 1. + .09 * min(level, 7.), facing = area / max(footprint, 1e-12);
    if (!isSpray(uv)) return full;
    // The upright pictures of a tree hand over to the picture from above as
    // the lens climbs. Neither is drawn where it would show as a plate.
    if (uv.y >= .25 && uv.y < .5) return full * smoothstep(.31, .46, facing);
    if (uv.y >= .5 && uv.y < .75) return full * smoothstep(.39, .48, facing);
    return full * smoothstep(.07, .24, facing);
  }
`;

let foliage, material, shade, uses = 0;
// In the shadow map a nearly edge-on branch can filter down to one
// opaque rectangle. Thin the overlapping tips here, as in the colour
// image, keeping full coverage on the wood and the ribs of palms.
function branchDepth() {
  if (shade) return shade;
  shade = new THREE.MeshDepthMaterial();
  shade.customProgramCacheKey = () => 'wf-leaf-depth';
  shade.onBeforeCompile = shader => {
    windShader(shader);
    shader.fragmentShader = leafCover + shader.fragmentShader.replace('#include <alphatest_fragment>', `
      #ifdef USE_MAP
        diffuseColor.a *= leafCover(vMapUv);
        if (isSpray(vMapUv)) diffuseColor.a *= .85;
      #endif
      #include <alphatest_fragment>`);
  };
  return shade;
}

function crownMaterial(leaves) {
  if (material) return material;
  material = leaves.clone();
  material.map = leafMap.value = foliage = createLeafAtlas();
  material.alphaTest = leafCut;
  material.customProgramCacheKey = () => 'wf-tree-fans';
  // Only the plan film uses this hint. The free camera needs the
  // ordinary opaque alpha for its view of the sky and the terrain.
  const contact = {value: 1};
  material.onBeforeRender = renderer => {
    contact.value = renderer.getRenderTarget()?.texture.userData.contactStrength ? .44 : 1;
  };
  material.onBeforeCompile = shader => {
    leaves.onBeforeCompile(shader);
    windShader(shader);
    const axis = 'varying vec3 wfCrownRight;\n';
    shader.vertexShader = axis + shader.vertexShader.replace('#include <shadowmap_vertex>', `
      wfCrownRight = vec3(0.);
      #if defined(USE_INSTANCING) && defined(USE_MAP)
        // The two upright cards cross at right angles. Their positive U
        // edge gives each its own horizontal axis. The roof uses local X.
        if (vMapUv.y > .25 && vMapUv.y < .75 && vMapUv.x < .75) {
          vec3 right = vMapUv.y < .5 ? vec3(position.x, 0., position.z) * sign(uv.x - .125) : vec3(1., 0., 0.);
          wfCrownRight = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * right);
        }
      #endif
      // Read the shadow just above the crossed pictures. Their own shade
      // is baked in, but taller neighbours should still shade them.
      #if defined(USE_SHADOWMAP) && defined(USE_INSTANCING) && defined(USE_MAP)
        if (vMapUv.y > .25 && vMapUv.y < .75) worldPosition.y += 1.7 * length(instanceMatrix[1].xyz);
      #endif
      #include <shadowmap_vertex>`);
    shader.uniforms.wfBranchContact = contact;
    shader.fragmentShader = 'uniform float wfBranchContact;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      #include <opaque_fragment>
      gl_FragColor.a = wfBranchContact;`);
    // Read the projected bough normals and leaf light in one sample.
    // Only optical light uses them. All passes use the original coverage.
    shader.fragmentShader = axis + leafCover + shader.fragmentShader.replace('#include <map_fragment>', `
      vec4 leafTexel = texture2D(map, vMapUv);
      bool broadCrown = wfSensor < .5 && vMapUv.y > .25 && vMapUv.y < .75 && vMapUv.x < .75;
      if (broadCrown) {
        // Warmer young leaves at exposed tips, cooler green in the gaps.
        vec3 tint = mix(vec3(.93, 1., 1.12), vec3(1.19, 1., .92), smoothstep(.1, .36, leafTexel.g));
        diffuseColor *= vec4(tint * leafTexel.g, leafTexel.a);
      } else {
        diffuseColor *= leafTexel;
      }`).replace('#include <alphatest_fragment>', `
      diffuseColor.a *= leafCover(vMapUv);
      #include <alphatest_fragment>`).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      // Leaves are lit from above on either face, and the limbs are closed, so
      // the authored normal always holds. Undo the flip for the far face.
      normal *= faceDirection;
      if (isSpray(vMapUv)) {
        vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
        if (broadCrown) {
          vec3 vertical = vMapUv.y < .5 ? up : cross(wfCrownRight, up);
          vec2 slope = (leafTexel.rb * 255. - 128.) / 127.;
          normal += .68 * (slope.x * wfCrownRight + slope.y * vertical);
        }
        normal = normalize(normal + .22 * up);
      }`).replace('#include <lights_fragment_end>', `
      #include <lights_fragment_end>
      #if defined(USE_MAP) && NUM_DIR_LIGHTS > 0
        // Leaves pass part of the sun through, greener and yellower than they
        // reflect it. directLight still holds the sun behind its own shadow.
        if (wfSensor < .5 && vMapUv.y < .98 && !(vMapUv.x > .5 && vMapUv.x < .75 && vMapUv.y > .75)) {
          float facing = dot(normal, directLight.direction);
          float through = .34 * clamp(.42 - .75 * facing, 0., 1.);
          float glow = pow(clamp(-dot(geometryViewDir, directLight.direction), 0., 1.), 5.);
          reflectedLight.directDiffuse += directLight.color * RECIPROCAL_PI * diffuseColor.rgb
            * vec3(1.16, 1.22, .55) * through * (1. + 1.4 * glow);
          reflectedLight.directDiffuse += directionalLights[0].color * RECIPROCAL_PI * diffuseColor.rgb * vec3(.075, .085, .05);
          // Light that has bounced between leaves fills the shaded side.
          reflectedLight.indirectDiffuse *= vec3(1.42, 1.5, 1.2);
        }
      #endif`);
  };
  return material;
}

function release() {
  this.removeEventListener('dispose', release);
  if (--uses) return;
  material.dispose();
  shade?.dispose();
  shade = null;
  foliage.dispose();
  material = foliage = leafMap.value = null;
}

export function woodland(g, sectors, leaves, shadows = false, garden = false, maxHeight = Infinity, prepare = null) {
  const turn = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color();
  for (const list of sectors) {
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(garden ? impostor() : thicket(), crownMaterial(leaves), list.length);
    uses++;
    mesh.addEventListener('dispose', release);
    mesh.name = 'woodland';
    list.forEach(([x, y, z, r], i) => {
      turn.makeRotationY(hash(i, 33) * 6.28);
      turn.scale(scale.set(r * (.68 + hash(x, 67) * .55), r * (.81 + .48 * hash(i, 66)), r));
      mesh.setMatrixAt(i, turn.setPosition(x, y, z));
      const light = .58 + .46 * hash(i, 82), brown = .16 * (hash(x, z) - .5);
      mesh.setColorAt(i, tint.setRGB(light + brown, light, light - brown));
    });
    prepare?.(mesh, list);
    if (shadows) mesh.customDepthMaterial = branchDepth();
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    if (garden || Number.isFinite(maxHeight)) {
      addBlocks(g, mesh, 220, 107, maxHeight);
      continue;
    }
    mesh.computeBoundingSphere();
    const centre = mesh.boundingSphere;
    const lod = new THREE.LOD();
    lod.position.copy(centre.center);
    mesh.position.copy(centre.center).negate();
    lod.addLevel(mesh, 0);
    lod.addLevel(new THREE.Group(), 4700 + centre.radius);
    lod.name = 'woodland sector';
    g.add(lod);
  }
}

// Every detailed mesh owns one reference to the shared leaf texture.
// Calling the InstancedMesh disposal method releases that reference.
function plantMesh(geometry, leaves, count) {
  const mesh = new THREE.InstancedMesh(geometry, crownMaterial(leaves), count);
  mesh.customDepthMaterial = branchDepth();
  uses++;
  mesh.addEventListener('dispose', release);
  return mesh;
}
export const detailedTreeMesh = (palm, leaves, count, level = 0, form = level > 0 ? 'dome' : 'umbrella') =>
  plantMesh(palm ? coconut(level) : broadleaf(form, Math.max(0, level)), leaves, count);
// The crown of a garden tree, for groups that swap their own levels.
export const gardenTree = impostor;
export {plantMesh};

// Each tree of a stand sits in two meshes, a model and a simpler one, and is
// drawn from the one that suits its size in the lens. A tree crosses over
// where the two pictures are the same, and with a margin, so that a slow
// orbit does not flicker between them. `limit` is the field height in metres
// (as in addBlocks) beyond which the stand is left to the woodland behind it.
// Stands may share one far mesh: give it room for all of them.
export function plantLevels(group, stands, {pixels = 92, limit = Infinity, shade = 58} = {}) {
  const lod = new THREE.LOD(), m = new THREE.Matrix4(), frustum = new THREE.Frustum(), shape = new THREE.Sphere(), eye = new THREE.Vector3();
  lod.name = 'planted stand';
  const fars = [...new Set(stands.map(s => s.far))];
  for (const mesh of [...stands.map(s => s.near), ...fars]) {
    mesh.frustumCulled = false;
    mesh.geometry.computeBoundingSphere();
    mesh.receiveShadow = true;
    lod.add(mesh);
  }
  const plants = stands.map(({near, far}) => {
    const n = near.count, close = new Uint8Array(n), at = new Float32Array(4 * n);
    for (let i = 0; i < n; i++) {
      near.getMatrixAt(i, m);
      const s = m.getMaxScaleOnAxis();
      at.set([m.elements[12], m.elements[13], m.elements[14], s], 4 * i);
    }
    return {near, far, close, at, reach: near.geometry.boundingSphere.radius + near.geometry.boundingSphere.center.y,
      pose: near.instanceMatrix.array.slice(), tint: near.instanceColor.array.slice()};
  });
  const last = {pose: new THREE.Matrix4(), projection: new THREE.Matrix4(), model: new THREE.Matrix4(), curve: [NaN, 0, 0]};
  lod.update = camera => {
    const world = lod.matrixWorld, settled = camera.userData.settled === true, range = lod.userData.drawDistance;
    // The survey can replace the surrounding terrain after the first frame.
    // Filter the original roots once per boundary change, before separating
    // them into near and far buffers. Several stands can share a far buffer.
    let changed = false;
    for (const stand of plants) {
      const view = stand.near.userData.instanceView;
      if (stand.view === view && stand.revision === view?.revision) continue;
      stand.view = view;
      stand.revision = view?.revision;
      stand.excluded = view && new Uint8Array(stand.close.length);
      if (view) for (let i = 0; i < stand.close.length; i++)
        stand.excluded[i] = !view.scale(stand.at[4*i], stand.at[4*i+2]);
      changed = true;
    }
    if (!changed && last.range === range && last.settled === settled && last.pose.equals(camera.matrixWorldInverse) && last.projection.equals(camera.projectionMatrix) && last.model.equals(world)
      && last.curve[0] === CURVE[0] && last.curve[1] === CURVE[1] && last.curve[2] === CURVE[2]) return;
    last.range = range;
    last.settled = settled;
    last.pose.copy(camera.matrixWorldInverse);
    last.projection.copy(camera.projectionMatrix);
    last.model.copy(world);
    for (let i = 0; i < 3; i++) last.curve[i] = CURVE[i];
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const focal = camera.projectionMatrix.elements[5], v = camera.matrixWorldInverse.elements;
    const furthest = camera.isPerspectiveCamera ? limit * focal / 2 : Infinity;
    const used = new Map(fars.map(o => [o, 0]));
    for (const {near, far, close, at, reach, pose, tint, excluded} of plants) {
      let a = 0, b = used.get(far);
      for (let i = 0; i < close.length; i++) {
        if (excluded?.[i]) continue;
        const s = at[4 * i + 3];
        eye.set(at[4 * i], at[4 * i + 1], at[4 * i + 2]).applyMatrix4(world);
        if (CURVE[2]) eye.y -= CURVE[2] * ((eye.x - CURVE[0]) ** 2 + (eye.z - CURVE[1]) ** 2);
        // Stagger the transition to painted crowns at fixed distances
        // per root, so an entire survey plot cannot blink off together.
        if (range && eye.distanceToSquared(camera.position) > (range * (.88 + .26 * ((i * .61803398875) % 1))) ** 2) continue;
        const depth = -(v[2] * eye.x + v[6] * eye.y + v[10] * eye.z + v[14]);
        shape.center.copy(eye);
        shape.radius = s * reach + shade;
        if (depth - shape.radius > furthest || !frustum.intersectsSphere(shape)) continue;
        // Height of the plant in a frame 1000 pixels tall.
        const tall = 500 * focal * 2 * s / (camera.isPerspectiveCamera ? Math.max(1, depth) : 1);
        // Keep the margin in motion. A held exposure uses the same threshold
        // as its first look, regardless of which direction the lens travelled.
        close[i] = tall > pixels * (!settled && close[i] ? .86 : 1) ? 1 : 0;
        const mesh = close[i] ? near : far, o = close[i] ? a++ : b++;
        for (let j = 0; j < 16; j++) mesh.instanceMatrix.array[16 * o + j] = pose[16 * i + j];
        for (let j = 0; j < 3; j++) mesh.instanceColor.array[3 * o + j] = tint[3 * i + j];
      }
      used.set(near, a);
      used.set(far, b);
    }
    for (const [mesh, n] of used) {
      mesh.count = n;
      mesh.visible = n > 0;
      if (!n) continue;
      for (const [array, size] of [[mesh.instanceMatrix, 16], [mesh.instanceColor, 3]]) {
        array.clearUpdateRanges();
        array.addUpdateRange(0, n * size);
        array.needsUpdate = true;
      }
    }
  };
  group.add(lod);
  return lod;
}

// The planted trees of an airfield: two broadleaf habits over one far mesh,
// and the coconuts of the field and of its roads over another.
export function canopy(group, field, trees, leaves, palms = []) {
  const matrix = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color(), stands = [];
  const edge = field.id === 'BASA' || field.id === 'BAUTISTA';
  const broad = trees.filter(t => !t.palm), dome = t => hash(t.x, t.z) < .58;
  const coco = [...trees.filter(t => t.palm).map(t => ({...t, size: 9 + .92 * t.r})), ...palms.map(t => ({...t, size: 7 + .82 * t.r}))];
  function palm(level) {
    const shape = coconut(level, 4);
    if (!edge) return shape;
    // The head shades the top of the stem. Use the bark tile to leave
    // the arching fronds lit on both sides of the level transition.
    const {position, uv, color} = shape.attributes;
    for (let i = 0; i < position.count; i++) {
      const tile = Math.floor(uv.getX(i) * GRID) + GRID * Math.floor(uv.getY(i) * GRID);
      if (tile !== TILE.BARK) continue;
      const shade = 1 - .67 * THREE.MathUtils.smoothstep(position.getY(i), .86, 1);
      color.setXYZ(i, color.getX(i)*shade, color.getY(i)*shade, color.getZ(i)*shade);
    }
    return shape;
  }
  function sow(name, lists, models, model, variation) {
    const all = lists.flat();
    if (!all.length) return;
    const far = plantMesh(model(), leaves, all.length);
    lists.forEach((list, k) => {
      if (!list.length) return;
      const near = plantMesh(models[k](), leaves, list.length);
      list.forEach(({x, y, z, r, size = r}, i) => {
        matrix.makeRotationY(hash(x, z) * 6.28);
        // Vary equal-height neighbours while keeping each tree's silhouette
        // and root position consistent through the switch to the far mesh.
        const spread = edge ? (hash(x + 37, z) - .5) * variation : 0;
        matrix.scale(scale.set(
          size * (.84 + .44 * hash(z, 55)) * (1 + spread),
          size * (.87 + .3 * hash(x, 29)) * (1 - .5 * spread),
          size * (1 + .55 * spread)));
        near.setMatrixAt(i, matrix.setPosition(x, y - field.elevation, z));
        const light = .8 + .4 * hash(i, 87), warmth = .24 * (hash(i, 86) - .5);
        near.setColorAt(i, tint.setRGB(light + warmth, light, light - .41 * warmth));
      });
      stands.push({near, far});
    });
    for (let i = 0; i < all.length; i++) {
      far.setMatrixAt(i, matrix.makeScale(0, 0, 0));
      far.setColorAt(i, tint.setRGB(1, 1, 1));
    }
    for (const mesh of [far, ...stands.filter(s => s.far === far).map(s => s.near)]) { mesh.name = name; mesh.castShadow = true; }
  }
  sow('outer foliage', [broad.filter(dome), broad.filter(t => !dome(t))], [() => broadleaf('dome', 1, 1), () => broadleaf('umbrella', 1, 2)], impostor, .28);
  sow('coconut palms', [coco], [() => palm(1)], () => palm(-1), .16);
  if (stands.length) plantLevels(group, stands, {limit: 5200}).position.y = field.elevation;
}
