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
    if (uv.y >= .5 && uv.y < .75) return full * smoothstep(.35, .465, facing);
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
    // The cards of a far tree cross inside its crown. Read their shadow from
    // just above the crown: taller neighbours still shade them, and the crown
    // does not cut itself in half. Its own shade is in the picture.
    shader.vertexShader = shader.vertexShader.replace('#include <shadowmap_vertex>', `
      #if defined(USE_SHADOWMAP) && defined(USE_INSTANCING) && defined(USE_MAP)
        if (vMapUv.y > .25 && vMapUv.y < .75) worldPosition.y += 1.7 * length(instanceMatrix[1].xyz);
      #endif
      #include <shadowmap_vertex>`);
    shader.uniforms.wfBranchContact = contact;
    shader.fragmentShader = 'uniform float wfBranchContact;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      #include <opaque_fragment>
      gl_FragColor.a = wfBranchContact;`);
    // A broadleaf spray nearly edge-on can shrink to a sharp streak.
    // Let the adjacent sprays show through as its two tangents coincide.
    shader.fragmentShader = leafCover + shader.fragmentShader.replace('#include <alphatest_fragment>', `
      diffuseColor.a *= leafCover(vMapUv);
      #include <alphatest_fragment>`).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      // Leaves are lit from above on either face, and the limbs are closed, so
      // the authored normal always holds. Undo the flip for the far face.
      normal *= faceDirection;
      if (isSpray(vMapUv)) {
        vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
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
export function plantLevels(group, stands, {pixels = 62, limit = Infinity, shade = 58} = {}) {
  const lod = new THREE.LOD(), m = new THREE.Matrix4(), frustum = new THREE.Frustum(), shape = new THREE.Sphere(), eye = new THREE.Vector3();
  lod.name = 'planted stand';
  for (const {near, far} of stands) for (const mesh of [near, far]) {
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
      sources: [near, far].map(o => [o.instanceMatrix.array.slice(), o.instanceColor.array.slice()])};
  });
  const last = {pose: new THREE.Matrix4(), projection: new THREE.Matrix4(), model: new THREE.Matrix4(), curve: [NaN, 0, 0]};
  lod.update = camera => {
    const world = lod.matrixWorld;
    if (last.pose.equals(camera.matrixWorldInverse) && last.projection.equals(camera.projectionMatrix) && last.model.equals(world)
      && last.curve[0] === CURVE[0] && last.curve[1] === CURVE[1] && last.curve[2] === CURVE[2]) return;
    last.pose.copy(camera.matrixWorldInverse);
    last.projection.copy(camera.projectionMatrix);
    last.model.copy(world);
    for (let i = 0; i < 3; i++) last.curve[i] = CURVE[i];
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const focal = camera.projectionMatrix.elements[5], v = camera.matrixWorldInverse.elements;
    const furthest = camera.isPerspectiveCamera ? limit * focal / 2 : Infinity;
    for (const {near, far, close, at, reach, sources} of plants) {
      let a = 0, b = 0;
      for (let i = 0; i < close.length; i++) {
        const s = at[4 * i + 3];
        eye.set(at[4 * i], at[4 * i + 1], at[4 * i + 2]).applyMatrix4(world);
        if (CURVE[2]) eye.y -= CURVE[2] * ((eye.x - CURVE[0]) ** 2 + (eye.z - CURVE[1]) ** 2);
        const depth = -(v[2] * eye.x + v[6] * eye.y + v[10] * eye.z + v[14]);
        shape.center.copy(eye);
        shape.radius = s * reach + shade;
        if (depth - shape.radius > furthest || !frustum.intersectsSphere(shape)) continue;
        // Height of the plant in a frame 1000 pixels tall.
        const tall = 500 * focal * 2 * s / (camera.isPerspectiveCamera ? Math.max(1, depth) : 1);
        close[i] = tall > pixels * (close[i] ? .86 : 1) ? 1 : 0;
        const [mesh, k, o] = close[i] ? [near, 0, a++] : [far, 1, b++];
        const [pose, tint] = sources[k];
        for (let j = 0; j < 16; j++) mesh.instanceMatrix.array[16 * o + j] = pose[16 * i + j];
        for (let j = 0; j < 3; j++) mesh.instanceColor.array[3 * o + j] = tint[3 * i + j];
      }
      for (const [mesh, n] of [[near, a], [far, b]]) {
        mesh.count = n;
        mesh.visible = n > 0;
        if (!n) continue;
        for (const [array, size] of [[mesh.instanceMatrix, 16], [mesh.instanceColor, 3]]) {
          array.clearUpdateRanges();
          array.addUpdateRange(0, n * size);
          array.needsUpdate = true;
        }
      }
    }
  };
  group.add(lod);
  return lod;
}

// The planted trees of an airfield. Two broadleaf habits and the coconuts.
export function canopy(group, field, trees, leaves, palms = []) {
  const matrix = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color();
  const form = t => hash(t.x, t.z) < .58 ? 'dome' : 'umbrella';
  const stands = [];
  for (const [name, list, near, far, palm] of [
    ['outer foliage', trees.filter(t => !t.palm && form(t) === 'dome'), () => broadleaf('dome', 1, 1), impostor, false],
    ['outer foliage', trees.filter(t => !t.palm && form(t) === 'umbrella'), () => broadleaf('umbrella', 1, 2), impostor, false],
    ['coconut palms', trees.filter(t => t.palm), () => coconut(1, 4), () => coconut(-1, 4), true],
  ]) {
    if (!list.length) continue;
    const pair = {near: plantMesh(near(), leaves, list.length), far: plantMesh(far(), leaves, list.length)};
    pair.near.name = pair.far.name = name;
    list.forEach(({x, y, z, r}, i) => {
      const size = palm ? 9 + .92 * r : r;
      matrix.makeRotationY(hash(x, z) * 6.28);
      matrix.scale(scale.set(size * (.84 + .44 * hash(z, 55)), size * (.87 + .3 * hash(x, 29)), size));
      matrix.setPosition(x, y - field.elevation, z);
      const light = .8 + .4 * hash(i, 87), warmth = .24 * (hash(i, 86) - .5);
      tint.setRGB(light + warmth, light, light - .41 * warmth);
      for (const mesh of [pair.near, pair.far]) { mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, tint); mesh.castShadow = true; }
    });
    stands.push(pair);
  }
  if (stands.length) plantLevels(group, stands, {limit: 4350}).position.y = field.elevation;
  if (!palms.length) return;
  const mesh = detailedTreeMesh(true, leaves, palms.length, -1);
  mesh.name = 'roadside palms';
  palms.forEach(({x, y, z, r}, i) => {
    const size = 7 + .82 * r, light = .8 + .4 * hash(i, 87), warmth = .24 * (hash(i, 86) - .5);
    matrix.makeRotationY(hash(x, z) * 6.28).scale(scale.set(size * (.84 + .44 * hash(z, 55)), size * (.87 + .3 * hash(x, 29)), size));
    mesh.setMatrixAt(i, matrix.setPosition(x, y - field.elevation, z));
    mesh.setColorAt(i, tint.setRGB(light + warmth, light, light - .41 * warmth));
  });
  mesh.receiveShadow = mesh.castShadow = true;
  mesh.position.y = field.elevation;
  addBlocks(group, mesh, 198, 58, 6500);
}
