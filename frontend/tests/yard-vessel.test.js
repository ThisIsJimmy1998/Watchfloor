import test from 'node:test';
import assert from 'node:assert/strict';
import {Color, Raycaster, Vector3} from 'three';
import {yardVessel} from '../src/yard-vessel.js';
import {createShoreScene,updateShoreScene} from '../src/shore-scene.js';

test('the faired repair hull shares its corners and closes into the stem, transom, deck and keel',()=>{
  const smooth=[],flat=[];
  let triangles=0;
  const box=()=>{triangles+=12;};
  yardVessel({box,lamps:{box},
    rod(color,a,b,r,top=r,n=8){
      assert.ok(r>0 && top>0 && new Vector3(...a).distanceTo(new Vector3(...b))>0);
      triangles+=4*(n-1);
    },
    face(color,...points){flat.push(points);triangles+=points.length-2;},
    smoothFace(color,...points){smooth.push(points);triangles+=points.length-2;},
    shade(){triangles+=20;}
  });
  assert.ok(triangles<32000);
  // Follow shared point identities from the keel up to the deck. Separate
  // points at the same coordinate would cause hard edges in the hull.
  const shell=new Set(smooth.flat().filter(p=>Math.abs(p[1]-.48)<1e-9));
  let before;
  do{
    before=shell.size;
    for(const points of smooth)if(points.some(p=>shell.has(p)))
      for(const p of points)shell.add(p);
  }while(shell.size>before);
  assert.ok(shell.size>900);
  const edges=new Map();
  function eachEdge(points,add){
    points.forEach((a,i)=>{
      const b=points[(i+1)%points.length];
      add([a.join('/'),b.join('/')].sort().join('_'));
    });
  }
  for(const points of smooth){
    if(!shell.has(points[0]))continue;
    const [a,b,c]=points;
    // Outward on both sides of the hull, even where the bow turns up.
    assert.ok(Math.sign(a[2])*((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>0);
    eachEdge(points,k=>edges.set(k,(edges.get(k)||0)+1));
  }
  // The closures have their own shading and meet the hull by position.
  for(const points of flat)eachEdge(points,k=>{
    if(edges.has(k))edges.set(k,edges.get(k)+1);
  });
  for(const [edge,count] of edges)assert.equal(count,2,edge);
});

test('all six boots meet the scaffold or deck, including on the rising bow',()=>{
  const mesh=createShoreScene('yard').getObjectByName('Waterfront');
  const {position,color}=mesh.geometry.attributes;
  const tint=new Color(), boots=new Map();
  const isBoot=i=>tint.fromBufferAttribute(color,i).getHex()===0x282826;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(![.782,1.321,1.286].some(h=>Math.abs(y-h)<1e-5) || !isBoot(i))continue;
    const p=new Vector3().fromBufferAttribute(position,i);
    boots.set(p.toArray().join(),p);
  }
  // Each sole is an octagon. Raycast from inside the boot to include
  // surfaces whose height exactly matches the sole.
  const vertices=[...boots.values()];
  assert.equal(vertices.length,6*8);
  for(let i=0;i<vertices.length;i+=8){
    const p=vertices.slice(i,i+8).reduce((sum,v)=>sum.add(v),new Vector3()).divideScalar(8);
    p.y+=.012;
    const hits=new Raycaster(p,new Vector3(0,-1,0)).intersectObject(mesh);
    const support=hits.find(hit=>!isBoot(hit.face.a));
    assert.ok(support && Math.abs(support.distance-.012)<.002,p.toArray().join());
  }
});

test('painting stays on the hull while the deck crew look up and check their sheet on seek',()=>{
  const scene=createShoreScene('yard'), waterfront=scene.getObjectByName('Waterfront');
  const crew=scene.getObjectByName('Repair crew');
  assert.ok(crew.castShadow && crew.receiveShadow);
  const {position,normal,color}=crew.geometry.attributes;
  const initial=position.array.slice(), startNormal=normal.array.slice();
  const fixed=waterfront.geometry.attributes.position.version;
  const vertices=tint=>{
    const ids=[],c=new Color();
    for(let i=0;i<color.count;i++)
      if(c.fromBufferAttribute(color,i).getHex()===tint) ids.push(i);
    assert.ok(ids.length>0);
    return ids;
  };
  const roller=vertices(0xa9b4af), sheet=vertices(0xe1deca), handle=vertices(0x84908d);
  const pos=new Vector3(), v=new Vector3();
  let lo=Infinity,hi=-Infinity,sheetTravel=0,arc=0;
  for(let step=0;step<91;step++){
    updateShoreScene(scene,step*.113);
    let nearest=Infinity, centre=0;
    for(const i of roller) {
      centre+=position.getY(i);
      nearest=Math.min(nearest,position.getZ(i));
      assert.ok(Math.abs(initial[3*i]-position.getX(i))<1e-7);
    }
    centre/=roller.length;
    assert.ok(nearest>=.6299 && nearest<=.6426);
    if(centre<1.101) assert.ok(Math.abs(nearest-.63)<.0006);
    if(centre>1.126) assert.ok(Math.abs(nearest-.638)<.0006);
    lo=Math.min(lo,position.getY(roller[0]));
    hi=Math.max(hi,position.getY(roller[0]));
    for(const i of sheet) sheetTravel=Math.max(sheetTravel,Math.abs(position.getY(i)-initial[3*i+1]));
    for(const i of handle) arc=Math.max(arc,pos.fromBufferAttribute(position,i).distanceTo(v.fromArray(initial,3*i)));
    for(let i=0;i<position.count;i+=31){
      assert.ok(crew.geometry.boundingSphere.containsPoint(pos.fromBufferAttribute(position,i)));
      assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-6);
    }
  }
  assert.ok(hi-lo>.05 && hi-lo<.065);
  assert.ok(sheetTravel>.009 && sheetTravel<.011);
  assert.ok(arc>.004 && arc<.007);
  assert.equal(waterfront.geometry.attributes.position.version,fixed);
  updateShoreScene(scene,0);
  assert.deepEqual(position.array,initial);
  assert.deepEqual(normal.array,startNormal);
});
