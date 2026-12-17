import test from 'node:test';
import assert from 'node:assert/strict';
import {AdditiveBlending, Box3, Raycaster, Vector3} from 'three';
import {createShoreScene, shoreline, updateShoreScene} from '../src/shore-scene.js';

for (const theme of ['yard', 'solar', 'wind']) {
  test(`${theme} frames only the subject, with finite geometry and a stationary shore`, () => {
    const group = createShoreScene(theme);
    const {photoBounds} = group.userData;
    const scenery = new Box3().setFromObject(group);
    assert.ok(photoBounds instanceof Box3 && !photoBounds.isEmpty());
    assert.ok(photoBounds.containsPoint(new Vector3(0, .48, 0)));
    assert.ok(photoBounds.min.y > 0);
    assert.ok(scenery.min.y < 0 && scenery.min.z < photoBounds.min.z - 5);
    let meshes = 0;
    group.traverse(child => {
      if (!child.isMesh) return;
      meshes++;
      const {geometry, material} = child;
      for (const attr of Object.values(geometry.attributes)) {
        assert.equal(attr.count, geometry.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      assert.ok(geometry.index.array.every(i => i < geometry.attributes.position.count));
      if (material.onBeforeCompile) {
        const shader = {vertexShader:'#include <begin_vertex>',
          fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>'};
        material.onBeforeCompile(shader);
        assert.doesNotMatch(shader.vertexShader + shader.fragmentShader, /undefined/);
      }
    });
    const trees = group.getObjectByName('Coastal foliage');
    assert.equal(!!trees, theme !== 'yard');
    assert.ok(meshes > 0 && meshes - (trees ? 1 : 0) < 10);
    const shore = group.getObjectByName('Waterfront');
    assert.ok(shore.castShadow && shore.receiveShadow);
    const spill = group.getObjectByName('Apron light');
    assert.equal(spill.material.blending,AdditiveBlending);
    assert.equal(spill.visible,false);
    assert.ok(spill.geometry.index.count>0);
    const pose = shore.matrixWorld.clone();
    const cloth = group.getObjectByName('Relief pennant').geometry;
    const {position, pattern} = cloth.attributes;
    const initial = position.array.slice();
    updateShoreScene(group, 45, 1);
    assert.equal(spill.visible,true);
    assert.equal(spill.material.opacity,1);
    group.updateMatrixWorld();
    assert.ok(shore.matrixWorld.equals(pose));
    assert.notDeepEqual(position.array, initial);
    for (let i=0; i<position.count; i++) {
      const point = new Vector3().fromBufferAttribute(position,i);
      if (pattern.getX(i) === 0) {
        assert.ok(point.equals(new Vector3().fromArray(initial,i*3)));
      }
      assert.ok(cloth.boundingSphere.containsPoint(point));
    }
    updateShoreScene(group, 0, 0);
    assert.equal(spill.visible,false);
    assert.deepEqual(position.array, initial);
  });
}

test('ground, gravel, concrete, roads and painted markings share one batch without overlapping finishes',()=>{
  // 1 slab, 3 road, 4 drive, 5 marking, 6 concrete, 7 open ground, 8 gravel, 9 track, 10 wheel paths, 11 rock.
  const finishes={yard:[0,1,3,4,5,6,7],solar:[0,3,5,6,7,8,9,10,11],wind:[0,3,5,6,7,8,9,11],
    sam:[0,3,5,6,7,8,9,10,11],laser:[0,1,3,4,5,6,7,8,11]};
  for(const theme of ['wind','solar','yard','sam','laser']){
    const shore=createShoreScene(theme).getObjectByName('Waterfront');
    const {shoreKind,shoreEdge,position}=shore.geometry.attributes;
    assert.equal(shoreKind.count,position.count);
    assert.ok(shoreKind.array instanceof Uint8Array);
    const kinds=new Set(shoreKind.array);
    assert.deepEqual([...kinds].sort((a,b)=>a-b),finishes[theme]);
    // Soft margins belong to laid gravel and tracks alone. Open ground,
    // paving and painted steel never fade.
    assert.equal(shoreEdge.count,position.count);
    const margins=new Set();
    for(let i=0;i<position.count;i++){
      const fade=shoreEdge.getY(i), kind=shoreKind.getX(i);
      assert.ok(fade===0 || fade===1);
      if(fade)margins.add(kind);
      else if(kind===3)assert.ok(Math.abs(shoreEdge.getX(i))<=.606,'two lanes of road');
    }
    assert.deepEqual([...margins].sort(),theme==='yard' ? [] : theme==='laser' ? [8] : [8,9]);
    const triangles=shore.geometry.index.array;
    for(let i=0;i<triangles.length;i+=3){
      const kind=shoreKind.getX(triangles[i]);
      assert.equal(shoreKind.getX(triangles[i+1]),kind);
      assert.equal(shoreKind.getX(triangles[i+2]),kind);
    }
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <roughnessmap_fragment>'};
    shore.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader,/attribute float shoreKind/);
    assert.match(shader.vertexShader,/attribute vec2 shoreEdge/);
    assert.match(shader.fragmentShader,/fwidth\(uvShore\)/);
    assert.doesNotMatch(shader.fragmentShader,/\$\{|undefined|NaN/);
    // Each site compiles its own ground colours.
    assert.equal(shore.material.customProgramCacheKey(),'shore-'+theme);
  }
});

test('every site stands on its own stretch of coast, with land behind it and to both sides',()=>{
  const waterline=(theme,x)=>{
    const {height}=shoreline(theme);
    let land=-9, sea=8.9;
    for(let i=0;i<30;i++){
      const z=(land+sea)/2;
      if(height(x,z)>0)land=z; else sea=z;
    }
    return land;
  };
  const edges={};
  for(const theme of ['yard','solar','wind','sam','laser']){
    const {height,road}=shoreline(theme);
    // The subject stands on level ground and the sea opens to the south.
    assert.ok(Math.abs(height(0,0)-.23)<.001 && height(0,8.5)<-.5,theme);
    // No square island: the land runs on past the old quay on both sides,
    // behind the coast road and up to the edges of the model.
    for(const x of [-20,-12,-6,6,12,20]){
      assert.ok(height(x,road(x))>.22,theme+' road at '+x);
      assert.ok(height(x,-12)>.22 && height(x,-21)>.22,theme+' hinterland at '+x);
    }
    edges[theme]=[-16,-12,-8,-4,0,4,8,12,16].map(x=>waterline(theme,x));
  }
  // The harbour keeps straight quays. The four open sites have a shore
  // that wanders, and no two of them share its line.
  assert.deepEqual(edges.yard.slice(3,5).map(z=>Math.round(z*100)),[167,250]);
  const natural=['solar','wind','sam','laser'];
  for(const theme of natural){
    const reach=Math.max(...edges[theme])-Math.min(...edges[theme]);
    assert.ok(reach>2,theme+' shoreline moves '+reach);
    assert.ok(new Set(edges[theme].map(z=>Math.round(z*4))).size>5,theme+' is not a straight edge');
  }
  for(const a of natural)for(const b of natural)if(a<b)
    assert.ok(edges[a].some((z,i)=>Math.abs(z-edges[b][i])>1.5),a+' and '+b);
  // Beach, armoured bank and wall: a beach shelves gently, armour stone is steep.
  const {height:solar}=shoreline('solar');
  assert.ok(solar(6,3.3)>.05 && solar(6,3.3)<.2 && solar(6,4.6)<0 && solar(6,4.6)>-.2,'beach south of the panels');
  assert.ok(solar(-2.95,0)>.22 && solar(-3.7,0)<-.1,'armoured bank on the cove');
  assert.ok(solar(-5.53,-.66)<-.25,'water under the floatplane');
  // The headland carries all three towers and has sea on three sides.
  const wind=createShoreScene('wind'), {height:head}=shoreline('wind');
  for(const rotor of wind.userData.rotors)assert.ok(Math.abs(head(rotor.position.x,rotor.position.z-.236)-.23)<.001);
  assert.ok(head(0,4.6)<0 && head(-6.2,0)<0 && head(6.2,0)<0 && head(0,-4)>.22);
});

test('one drive or track reaches each site and armour stone lines the shore beside it',()=>{
  const lanes=theme=>{
    const {shoreKind,position}=createShoreScene(theme).getObjectByName('Waterfront').geometry.attributes;
    const found={4:new Box3(),9:new Box3(),11:new Box3()}, point=new Vector3();
    for(let i=0;i<position.count;i++)found[shoreKind.getX(i)]?.expandByPoint(point.fromBufferAttribute(position,i));
    return found;
  };
  // The repair yard keeps the west drive from the port road and loses the east one.
  const yard=lanes('yard');
  assert.ok(yard[4].max.x<-2.6 && yard[4].min.x>-3.3 && yard[4].min.z<-4.2 && yard[4].max.z>1.5);
  // The laser compound's drive comes in from the coast road to the parking bay.
  const laser=lanes('laser');
  assert.ok(laser[4].max.x<-2.5 && laser[4].min.x>-3.3 && laser[4].min.z<-4.8 && laser[4].max.z>1);
  // Gravel tracks cross open ground from the coast road to the other three.
  for(const theme of ['solar','wind','sam']){
    const found=lanes(theme), road=shoreline(theme).road(0);
    assert.ok(found[4].isEmpty(),theme+' has no paved lane');
    assert.ok(found[9].min.z<road+.7 && found[9].max.z>-4.1 && found[9].max.y<.24,theme);
  }
  for(const theme of ['solar','wind','sam','laser']){
    const rock=lanes(theme)[11];
    const run=Math.max(rock.max.x-rock.min.x,rock.max.z-rock.min.z);
    assert.ok(rock.min.y<-.1 && rock.max.y>.2 && rock.max.y<.5 && run>6,theme+' armour');
  }
});

test('fences are see-through mesh with a gate standing open on the way in',()=>{
  assert.equal(createShoreScene('yard').getObjectByName('Perimeter fence'),undefined);
  for(const [theme,gateway,north] of [['solar',2.82,-4],['sam',-.2,-3.4],['laser',-2.9,-3.4]]){
    const fence=createShoreScene(theme).getObjectByName('Perimeter fence');
    assert.ok(fence.material.transparent && !fence.material.depthWrite && !fence.castShadow);
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
    fence.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader,/attribute vec2 wire/);
    assert.match(shader.fragmentShader,/fwidth\(lattice\)/);
    const {position,wire}=fence.geometry.attributes;
    assert.equal(wire.count,position.count);
    const bounds=new Box3().setFromBufferAttribute(position);
    assert.ok(bounds.min.y>.22 && bounds.max.y<.62,'head height, below every identification feature');
    // No panel closes the gateway, and the fence takes in the whole site.
    for(let i=0;i<position.count;i+=4){
      const a=new Vector3().fromBufferAttribute(position,i), b=new Vector3().fromBufferAttribute(position,i+1);
      const shut=a.z===north && b.z===north && Math.min(a.x,b.x)<gateway && Math.max(a.x,b.x)>gateway;
      assert.ok(!shut,theme+' gate');
    }
    assert.ok(bounds.min.x<-2.9 && bounds.max.x>2.9 && bounds.min.z<=north && bounds.max.z>2.3);
  }
});

test('lamps and lit doorways throw their light on dry ground at every site',()=>{
  for(const theme of ['yard','solar','wind','sam','laser']){
    const group=createShoreScene(theme), {height}=shoreline(theme);
    const {position}=group.getObjectByName('Apron light').geometry.attributes;
    // Each pool of light is a fan of twenty-one points about its centre.
    assert.ok(position.count>=21*6);
    for(let i=0;i<position.count;i+=21)
      assert.ok(height(position.getX(i),position.getZ(i))>.22,theme+' lamp at '+[position.getX(i),position.getZ(i)]);
  }
});

test('repair yard frames the hull beneath a full-width gantry beside the steel hall', () => {
  const group = createShoreScene('yard');
  const {photoBounds} = group.userData;
  // The yard shares one mesh. Check the extent of each painted feature
  // independently so background buildings cannot stand in for the boat.
  const {position, color} = group.getObjectByName('Waterfront').geometry.attributes;
  const beam = new Box3(), hull = new Box3(), roof = new Box3();
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const {x,y,z} = point.fromBufferAttribute(position, i);
    const r = color.getX(i), g = color.getY(i), b = color.getZ(i);
    if (x < -1.5 && x > -2.6 && Math.abs(z) < 2 && y > 2.75 && r > 2*g && r > 3*b)
      beam.expandByPoint(point);
    if (photoBounds.containsPoint(point) && Math.abs(z) < .7 && y > .6 && y < .9 && r > 3*g && r > 3*b)
      hull.expandByPoint(point);
    if (z < -2 && z > -4 && x > -2.7 && x < 1.5 && y > 1.7 && b > r)
      roof.expandByPoint(point);
  }
  assert.ok(beam.min.z < -1.5 && beam.max.z > 1.5 && beam.max.y > 3, 'gantry spans the slip');
  assert.ok(hull.max.x - hull.min.x > 3.4 && hull.max.z - hull.min.z > 1, 'painted hull fills the cradle');
  assert.ok(roof.max.x - roof.min.x > 3.5 && roof.max.z - roof.min.z > 1.5, 'hall roof runs along the quay');

  // At eye level the open shutter should reveal the back of the bay.
  // A painted dark rectangle on a solid facade would fail this test.
  const wall = group.getObjectByName('Waterfront');
  function depth(bay) {
    const eye = new Vector3(-.581 + bay*3.997/3,.765,-1.805);
    return new Raycaster(eye,new Vector3(0,0,-1)).intersectObject(wall)[0].distance;
  }
  assert.ok(depth(0)>1.8);
  assert.ok(depth(-1)<.2 && depth(1)<.2);
});

test('the two power sites have different utility layouts, with raised fan guards', () => {
  function roof(mesh,x,z) {
    const hits = new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0)).intersectObject(mesh);
    return hits[0].point.y;
  }
  const wind = createShoreScene('wind').getObjectByName('Waterfront');
  const solar = createShoreScene('solar').getObjectByName('Waterfront');
  assert.ok(roof(wind,-3.99,-7.5)>2.7, 'water tower');
  assert.ok(roof(solar,-3.99,-7.5)<2);
  for(const x of [-1.985,-1.505,-1.025])
    assert.ok(roof(wind,x,-3.024)>1.07);
  assert.ok(roof(solar,-.008,-3.024)>1.07);
  assert.ok(roof(wind,-.008,-3.024)<.3);
});

test('seeking restores turbine angles and the lighting follows night independently', () => {
  const group = createShoreScene('wind');
  const rotors = group.children.filter(child => child.name === 'Rotor');
  assert.equal(rotors.length, 3);
  const brightness = () => group.getObjectByName('Workshop lights').material.color.r;
  const angles = () => rotors.map(rotor => rotor.rotation.z);
  updateShoreScene(group, 8.1, 0);
  const day = brightness(), initial = angles();
  updateShoreScene(group, 22.4, 1);
  assert.ok(brightness() > day);
  assert.ok(angles().every((angle, i) => angle !== initial[i]));
  updateShoreScene(group, 8.1, 1);
  assert.deepEqual(angles(), initial);
  assert.ok(brightness() > day);
});
