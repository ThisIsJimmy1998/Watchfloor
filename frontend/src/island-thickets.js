// The channel's two steep islands. A lower, wind-pruned canopy at
// exposed heights, longer stands of trees inside the hollows and a few
// palms along the back of the beaches. Reuse the world's leaf sheet.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {hash} from './target-works.js';
import {random} from './target-water.js';
import {fieldLeaves} from './field-leaves.js';
import {detailedTreeMesh, woodland} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {headland} from './unreal-shore.js';
import {brokenShore} from './coastal-groves.js';
import {noise} from './island-relief.js';

// Plant on the visible triangles themselves. A point on the smooth
// height function can sit well off a long triangle crossing a hollow.
function scatter(geometry, rnd, area, place, beachOnly = false) {
  const {position, coast} = geometry.attributes, index = geometry.index;
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), normal = a.clone();
  for (let i = 0; i < index.count; i += 3) {
    const ia = index.getX(i), ib = index.getX(i + 1), ic = index.getX(i + 2);
    if (beachOnly && coast.getX(ia)+coast.getX(ib)+coast.getX(ic) < .1) continue;
    a.fromBufferAttribute(position,ia);
    b.fromBufferAttribute(position,ib).sub(a);
    c.fromBufferAttribute(position,ic).sub(a);
    normal.crossVectors(b,c);
    const count = Math.floor(Math.abs(normal.y)*.5/area + rnd());
    const coastA = coast.getX(ia), coastB = coast.getX(ib), coastC = coast.getX(ic);
    normal.normalize();
    for (let j = 0; j < count; j++) {
      let v = rnd(), w = rnd();
      if (v + w > 1) { v = 1-v; w = 1-w; }
      place(a.x+v*b.x+w*c.x,a.y+v*b.y+w*c.y,a.z+v*b.z+w*c.z,
        coastA*(1-v-w) + coastB*v + coastC*w,normal);
    }
  }
}

function tint(x,z,id,leaves) {
  const patch = noise(x,z,97) + .41*noise(x,z,19);
  const light = 1.12 + .54*(hash(id,93)-.5) + .46*patch;
  const warmth = .48*patch + .22*(hash(id,72)-.5);
  return leaves.setRGB(light*(.81+warmth),light*(.91+.38*patch),light*(1.04-.68*warmth));
}

// A few crowns at the top of a patch and the individual trees above
// the sand stand clear of the canopy. Their trunks and sprays are 3D.
function standingTrees(group, list, leaves, palm) {
  if (!list.length) return;
  const mesh = detailedTreeMesh(palm,leaves,list.length);
  mesh.name = palm ? 'shore palms' : 'emergent crowns';
  const turn = new THREE.Matrix4(), scale = new THREE.Vector3(), color = new THREE.Color();
  list.forEach(([x,y,z,r], i) => {
    turn.makeRotationY(hash(i,87)*6.283);
    turn.scale(scale.set(r*(.87+.31*hash(i,81)),r,r));
    mesh.setMatrixAt(i,turn.setPosition(x,y,z));
    mesh.setColorAt(i,tint(x,z,i,color));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  addBlocks(group,mesh,167,67,palm ? 1650 : 1850);
}

export function islandThickets(group, surface, seed) {
  const rnd = random('islet/'+seed);
  const understory = [], emergent = [], palms = [];
  scatter(surface,rnd,71,(x,y,z,beach,normal) => {
    if (y < 2.8 || beach > .38 || normal.y < .48) return;
    const lee = .32*(normal.x-normal.z);
    const ridge = Math.min(1,y/132);
    const wet = noise(x,z,173)+.62*noise(z,x,38)+lee;
    const sun = Math.max(0,ridge*.45-wet);
    const growth = .79+.81*wet-.56*sun;
    const lifted = beach < .3 && y < 11;
    if (lifted && normal.y > .84 && rnd() < .022) {
      palms.push([x,y-.21,z,8.4+rnd()*8.9]);
      return;
    }
    if (rnd() >= growth || beach > .28+rnd()*.1) return;
    const r = (3.3+rnd()*5.3)*(1.13-.39*sun);
    const tall = rnd() < .034 && !lifted && normal.y > .65;
    if (beach > .001 || tall) {
      emergent.push([x,y-.23,z,r*(tall ? 1.27 : .87)]);
    } else {
      understory.push([x,y-.14*r,z,r]);
    }
  });
  const leaves = fieldLeaves(paintMaterial({roughness:.92,side:THREE.DoubleSide}));
  woodland(group,[understory],leaves,true,true,5720,(mesh,list) => {
    mesh.name = 'trees';
    const color = new THREE.Color();
    list.forEach(([x,,z],i) => mesh.setColorAt(i,tint(x,z,i,color)));
  });
  standingTrees(group,emergent,leaves,false);
  standingTrees(group,palms,leaves,true);

  // Low, broken shelves gather in patches along the edge of the
  // swash. Leave the central cove as an uninterrupted sandy stretch.
  const rocks = [];
  scatter(surface,rnd,13.2,(x,y,z,beach,normal) => {
    if (x > -1520 && x < -1050 && z > -335 && z < -217) return;
    if (y < -.73 || beach < .12) return;
    const ledge = noise(x,z,116) + .53*noise(z,x,29) + .28*noise(z,x,9);
    if (ledge < .16 || rnd() > .36+ledge) return;
    const size = (.34 + 3.58*rnd()**2) * (.33 + 1.77*ledge);
    const turn = Math.atan2(normal.x,normal.z) + .72*(rnd()-.5);
    if (size+y > .1) rocks.push([x,y,z,size,turn]);
  },true);
  brokenShore(group,rocks,headland);
}
