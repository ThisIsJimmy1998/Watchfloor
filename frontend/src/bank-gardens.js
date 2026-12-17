// Salt-tolerant bushes, taller stands and individual palms. The shaded
// middle of a thicket uses compact branch cards. Its exposed fringe adds
// stems, low forks and bent palm trunks visible from a low angle.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {random} from './target-water.js';
import {hash} from './target-works.js';
import {fieldLeaves} from './field-leaves.js';
import {detailedTreeMesh, woodland} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {noise} from './island-relief.js';

function tint(col,x,z,i,k) {
  const dry = noise(x,z,38), thin = noise(z,x,16);
  const g = k*(.83+.37*hash(i,11)+.43*thin);
  return col.setRGB(g*(.79+.41*dry),g*(1+.2*dry),g*(.94-.49*dry));
}

function tallTrees(group,list,leaves,palm) {
  if (!list.length) return;
  const colour = new THREE.Color(), m = new THREE.Matrix4(), size = new THREE.Vector3();
  const mesh = detailedTreeMesh(palm,leaves,list.length);
  mesh.name = palm ? 'coconut palms' : 'shore trees';
  list.forEach(([x,y,z,r,k],i) => {
    const tall = .84+.32*hash(i,7);
    m.makeRotationY(6.283*hash(i,37));
    m.scale(size.set(r,tall*r,r*(.87+.31*hash(i,29))));
    mesh.setMatrixAt(i,m.setPosition(x,y,z));
    mesh.setColorAt(i,tint(colour,x,z,i,k));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  addBlocks(group,mesh,125,69,palm ? 3250 : 1650);
}

function thickets(group,list,leaves,low) {
  if (!list.length) return;
  const colour = new THREE.Color(), m = new THREE.Matrix4(), scale = new THREE.Vector3();
  woodland(group,[list],leaves,true,true,low ? 1880 : 7100, mesh => {
    mesh.name = low ? 'coastal scrub' : 'island grove';
    list.forEach(([x,,z,,k],i) => {
      if (low) {
        mesh.getMatrixAt(i,m);
        m.scale(scale.set(1.08,.34+.44*hash(i,84),1));
        mesh.setMatrixAt(i,m);
      }
      mesh.setColorAt(i,tint(colour,x,z,i,k));
    });
  });
}

export function bankGardens(group,cover,d) {
  const {kind,left,top,width,height,offset:[ox,oz]} = cover;
  const natural = kind === 'cay', forest = kind === 'grove';
  const rnd = random('salt garden/'+kind);
  const trees = [], tall = [], palms = [], scrub = [];
  const {heightAt} = group.userData.ground;
  function scatter(step,low) {
    // Offset neighbours so no rows are visible, even along the beach.
    for (let v=top;v<top+height;v+=step) for (let u=left;u<left+width;u+=step) {
      const x = u+(rnd()-.52)*step*1.2, z = v+(rnd()-.51)*step*1.2;
      const plot = cover.at(x,z);
      if (!plot || plot.shore<(low ? 7.5 : 12)) continue;
      const {canopy,turf,soil} = plot;
      const px = x+ox, pz = z+oz;
      const k = noise(px,pz,13)+.62*noise(pz,px,5);
      if (low) {
        const rim = Math.max(0,1-plot.shore/36);
        // Broken strands curve with the spit. Isolated clumps become
        // smaller and rarer towards the two exposed tips.
        const fringe = forest ? Math.max(0,
          1-Math.hypot((x-73-.46*(z-86))/23,(z-86)/37),
          .48-Math.hypot((x-13-.81*(z-56))/45,(z-56)/35)) : 0;
        const strength = natural ? .095*turf+.31*canopy+.23*rim*turf :
          forest ? canopy*.31+.037*turf+.42*fringe : canopy*.26+.23*turf;
        if (rnd()>=strength*(1.18+k) || d.taken(px,pz,.68)) continue;
        const y = heightAt(px,pz);
        if (y<1.32) continue;
        const r = (.68+rnd()**1.55*1.46)*(forest && turf<.22 ? .83 : 1);
        const count = 1+Math.floor(rnd()*2.4);
        for (let i=0;i<count;i++) scrub.push([
          px+.81*r*i*(rnd()-.5), y-.052, pz+.81*r*i*(rnd()-.5),
          r*(1-.23*i),(.74+.44*rnd())*(forest ? .87 : 1.11),
        ]);
        continue;
      }
      const groupStrength = natural ? canopy*.54 : canopy*(1.21+.54*k);
      if (rnd()>groupStrength || d.taken(px,pz,1.48)) continue;
      const y = heightAt(px,pz);
      if (y<2.08) continue;
      const edge = plot.shore<26 || canopy<.48;
      const palm = rnd() < (natural ? .067 : forest ? edge ? .24 : .064 : .118);
      const r = (2.16+rnd()*2.48)*(natural ? .67 : edge ? .82 : 1.13);
      const shade = (.79+.28*rnd())*(forest ? .59 : 1.03);
      if (palm) palms.push([px,y-.08,pz,7.7+5.8*rnd(),shade*1.1]);
      else if (rnd() < (edge ? .145 : .093)) tall.push([px,y-.1,pz,r,shade]);
      else trees.push([px,y-.045,pz,r,shade*(1-.29*soil)]);
    }
  }
  scatter(forest ? 4.34 : natural ? 4.8 : 4.94,false);
  scatter(forest ? 2.22 : natural ? 2.83 : 2.87,true);
  const leaves = fieldLeaves(paintMaterial({roughness:.92,side:THREE.DoubleSide}));
  thickets(group,trees,leaves,false);
  thickets(group,scrub,leaves,true);
  tallTrees(group,tall,leaves,false);
  tallTrees(group,palms,leaves,true);
}
