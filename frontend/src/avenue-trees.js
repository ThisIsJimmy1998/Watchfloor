// Street trees for large coastal towns. One instance per tree. The
// frustum and the leaf atlas belong to the live scene, while positions
// and species can be reused by other pictures of the same district.
import * as THREE from 'three';
import {woodland, detailedTreeMesh, gardenTree} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {fieldLeaves} from './field-leaves.js';
import {paintMaterial} from './target-core.js';
import {hash} from './target-works.js';

export function avenueTrees(group, trees) {
  const crowns=[], street=[], palms=[];
  for (const tree of trees) {
    const {x,z,r,palm,near}=tree;
    if (palm) palms.push(tree);
    else if (near) street.push(tree);
    else crowns.push([x,tree.y,z,r]);
  }
  const leaves=fieldLeaves(paintMaterial({roughness:.92,side:THREE.DoubleSide}));
  const color=new THREE.Color();
  const turn=new THREE.Matrix4(), scale=new THREE.Vector3();
  if (crowns.length) woodland(group,[crowns],leaves,true,true,15400,mesh=>{
    mesh.name='trees';
    crowns.forEach(([x,,z],i)=>{
      const warmth=.091*(hash(i,37)-.5);
      const sun=.78+.42*hash(x,z);
      mesh.setColorAt(i,color.setRGB(sun+warmth,sun,sun-.86*warmth));
    });
  });
  function plant(list,palm) {
    if (!list.length) return;
    const mesh=detailedTreeMesh(palm,leaves,list.length,palm ? -1 : 0);
    mesh.name=palm ? 'boulevard palms' : 'boulevard trees';
    list.forEach(({x,y,z,r},i)=>{
      const light=.83+.47*hash(i,79), rust=.124*(hash(i,41)-.5);
      const size=palm ? 7.11+1.14*r+4.7*(hash(i,14)-.5) : .91*r;
      turn.makeRotationY(hash(i,67)*Math.PI*2);
      turn.scale(scale.set(size*(.87+.32*hash(z,56)),size*(.87+.34*hash(i,4)),size));
      mesh.setMatrixAt(i,turn.setPosition(x,y,z));
      mesh.setColorAt(i,color.setRGB(light+rust,light,light-.65*rust));
    });
    mesh.receiveShadow=mesh.castShadow=true;
    streetLevels(group,mesh,palm);
  }
  plant(street,false);
  plant(palms,true);
}

// A grove can be tens of kilometres across. When an entire palm
// occupies just a few samples, keep the same leaf sheet and tint and
// fold each blade into one panel. Only the index and vertex buffers
// change. Block culling and the instance transforms remain the same.
function distantPalm() {
  const pos=[], uv=[], col=[], norm=[], index=[];
  function node(x,y,z,r,g,b,nx,ny,nz,u=.74,v=.375) {
    pos.push(x,y,z);
    col.push(r,g,b);
    norm.push(nx,ny,nz);
    uv.push(u,v);
  }
  for (let k=0;k<3;k++) {
    const a=k*Math.PI*2/3, dx=Math.sin(a), dz=Math.cos(a);
    node(.021*dx,0,.021*dz,.17,.131,.085,dx,0,dz);
    node(.113+.012*dx,1,.012*dz,.34,.267,.167,dx,0,dz);
    const j=k*2,i=(j+2)%6;
    index.push(j,i,j+1,j+1,i,i+1);
  }
  for (let k=0;k<11;k++) {
    const a=k*2.4, dx=Math.cos(a), dz=Math.sin(a), layer=k/10;
    const reach=(.293+.16*hash(k,2))*(1-.42*layer**4);
    const drop=.16+.16*hash(k,9)-.33*layer**2;
    const value=.64+.65*layer;
    const j=pos.length/3;
    for (const f of [0,1]) for (const side of [-1,1]) {
      const width=side*.098;
      node(.113+dx*reach*f-dz*width,1.09-f*drop,dz*reach*f+dx*width,
        .182*value,.242*value,.062*value,.44*dx,.91,.44*dz,.5+.5*f,.375+.125*side);
    }
    index.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  const shape=new THREE.BufferGeometry();
  for (const [k,a] of Object.entries({position:pos,color:col,normal:norm,uv}))
    shape.setAttribute(k,new THREE.Float32BufferAttribute(a,k==='uv' ? 2 : 3));
  shape.setAttribute('wfLeafUV',shape.attributes.uv);
  shape.setAttribute('tone',new THREE.Float32BufferAttribute(new Float32Array(uv.length).fill(.42),2));
  shape.setIndex(index);
  shape.computeBoundingSphere();
  return shape;
}

function streetLevels(group,mesh,palm) {
  const levels=new THREE.LOD(), centre=new THREE.Vector3();
  const near=mesh.geometry, far=palm ? distantPalm() : gardenTree().scale(1.17,1.12,1.17);
  // Measure the original stand once. Block culling later compacts its
  // buffers, so their current contents cannot define its full extent.
  addBlocks(levels,mesh,198,82,palm ? 14700 : 9200);
  const bounds=mesh.boundingSphere;
  levels.name=palm ? 'palm detail' : 'tree detail';
  levels.update=camera=>{
    let distance=1;
    if (camera.isPerspectiveCamera) {
      // A low aircraft can look across a bay at a distant boulevard.
      // Use the nearer edge of that stand as a lower bound on depth,
      // preserving the fine branches when the operator zooms back in.
      const c=camera.matrixWorld.elements;
      const height=Math.abs(c[13]-levels.matrixWorld.elements[13]);
      centre.copy(bounds.center).applyMatrix4(levels.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      const front=-centre.z-bounds.radius*levels.matrixWorld.getMaxScaleOnAxis();
      distance=Math.max(front,height/Math.max(.18,Math.abs(c[9])));
    }
    const span=2*distance/camera.projectionMatrix.elements[5];
    mesh.geometry=span>2070 ? far : near;
  };
  mesh.addEventListener('dispose',()=>{
    (mesh.geometry===near ? far : near).dispose();
  });
  group.add(levels);
}

// Smaller sprays use the same cut-out, shadow pass and mip levels as
// the crowns. Rose and purple bracts gather at the tips of a few shoots.
// A lower root puts the first fork in the planter instead of above it.
export function flowerBeds(group,clumps) {
  if (!clumps.length) return;
  const leaves=fieldLeaves(paintMaterial({roughness:.92,side:THREE.DoubleSide}));
  const mesh=detailedTreeMesh(false,leaves,clumps.length);
  const {color,position,uv}=mesh.geometry.attributes;
  const tint=new THREE.Color(), matrix=new THREE.Matrix4(), scale=new THREE.Vector3();
  for (let i=0;i<position.count;i++) {
    const h=position.getY(i);
    const wood=uv.getX(i)>.5 && uv.getX(i)<1 && uv.getY(i)>.25 && uv.getY(i)<.5;
    if (!wood && hash(i>>2,14)<.27 && h>1.04) {
      const rose=hash(i>>2,27);
      color.setXYZ(i,.28+.37*rose,.022+.059*rose,.205+.057*h);
    } else color.setXYZ(i,.57*color.getX(i),.82*color.getY(i),.73*color.getZ(i));
    position.setY(i,Math.max(0,h-.42));
  }
  mesh.name='bougainvillea';
  mesh.castShadow=mesh.receiveShadow=true;
  clumps.forEach(([x,z,y,r,h],i)=>{
    const coral=hash(i,37), light=.75+.51*hash(i,137);
    matrix.makeRotationY(6.28*hash(i,43)).scale(scale.set(r,h,r*.86));
    mesh.setMatrixAt(i,matrix.setPosition(x,y,z));
    mesh.setColorAt(i,tint.setRGB(light*(.71+.64*coral),light,light*(1.34-1.06*coral)));
  });
  addBlocks(group,mesh,94,23,780);
}
