import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {perimeter} from '../src/airfield-detail.js';
import {chainLink} from '../src/airfield-wire.js';
import {FIELDS, toSite} from '../src/blue-bases.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {setMode} from '../src/target-core.js';
import {prepareTerrain} from '../src/unreal-terrain.js';

test('diagonal, overlapping and corner openings leave exactly the same wire and rail spans', () => {
  const rails = [];
  const draft = {road() {}, box() {}, run(x,z,u,v,w,h,paint,y) {
    if (y===2.24) rails.push([x,z,u,v]);
  }};
  const spans = perimeter(draft, [[0,0],[100,100],[100,0]], [[30,30,9],[35,35,7],[100,100,8]]);
  assert.deepEqual(spans, rails);
  assert.equal(spans.length, 4);
  const wire = chainLink(spans, 0, 0);
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0,0,1), 0, 150);
  ray.layers.enableAll();
  // Look from inside the triangle through the diagonal, away from the other two edges.
  for (let x=1; x<100; x++) {
    ray.ray.origin.set(x,1,.5);
    const open = [[30,9],[35,7],[100,8]].some(([c,r])=>Math.SQRT2*Math.abs(x-c)<r);
    assert.equal(ray.intersectObject(wire).length>0, !open, 'crossing at '+x);
  }
  wire.geometry.dispose();
});

const gates = {
  BASA: [[-400,-960,12], [1629,-700,13], [-1520,177,9], [1515,177,9]],
  BAUTISTA: [[420,820,12], [-760,600,12], [-780,-500,7], [-60,-469,6], [560,-228,8]],
  ANDERSEN: [[-500,3300,12], [-2385,300,8], [-518,-1820,6]],
};
for (const [base, openings] of Object.entries(gates)) test(base+' keeps wire off the roads in one colour-only draw', t => {
  const scene = buildBaseScene({base,lat:12,lon:120,extent_m:base==='ANDERSEN'?16000:7000});
  t.after(()=>scene.dispose());
  const root = scene.group, field = FIELDS[base];
  root.updateMatrixWorld(true);
  const wires = root.getObjectsByProperty('name','perimeter wire');
  assert.equal(wires.length,1);
  const [wire] = wires, {geometry:g, material:m} = wire;
  assert.ok(!g.groups.length && !Array.isArray(m) && m.forceSinglePass && m.side===THREE.DoubleSide);
  assert.ok(m.transparent && m.depthTest && !m.depthWrite && !wire.castShadow);
  assert.ok(!prepareTerrain(root).some(item=>item.model===wire));
  const camera = new THREE.PerspectiveCamera();
  camera.layers.enable(1);
  assert.ok(camera.layers.test(wire.layers));
  camera.layers.disable(1);
  assert.ok(!camera.layers.test(wire.layers), 'the opaque range pass must see through the wire');
  assert.ok(g.index.count/3<500 && g.index.count%6===0);
  const {position:p, uv} = g.attributes;
  const edges = [];
  for (let i=0; i<g.index.count; i+=6) {
    const a=g.index.getX(i), b=g.index.getX(i+1);
    const point = j=>new THREE.Vector3().fromBufferAttribute(p,j).applyMatrix4(wire.matrixWorld);
    const edge = new THREE.Line3(point(a),point(b));
    assert.ok(Math.abs(edge.start.y-field.elevation-.15)<.001);
    assert.ok(Math.abs(point(a+1).y-field.elevation-2.24)<.001);
    assert.ok(edge.distance()<=96.001);
    assert.ok(Math.abs(uv.getX(b)-uv.getX(a)-edge.distance())<.001, 'pitch in metres');
    edges.push(edge);
  }
  for (const [u,v,radius] of openings) {
    const [x,z]=toSite(field,[u,v]);
    const centre=new THREE.Vector3(x,field.elevation+.15,z);
    const nearest=Math.min(...edges.map(edge=>edge.closestPointToPoint(centre,true,new THREE.Vector3()).distanceTo(centre)));
    assert.ok(Math.abs(nearest-radius)<.002, 'gate clearance at '+[u,v]+' was '+nearest);
  }
});

test('wire follows EO and IR finishes, hides in radar and returns on rewind', t=>{
  const wire=chainLink([[0,0,0,50]],3,0), m=wire.material;
  t.after(()=>{setMode('EO'); wire.geometry.dispose();});
  setMode('EO');
  const paint=m.color.clone();
  const shader={...THREE.ShaderLib.standard};
  m.onBeforeCompile(shader);
  assert.ok(shader.vertexShader.includes('wfLink=uv') && shader.fragmentShader.includes('fwidth(phase)'));
  assert.ok(shader.fragmentShader.includes('diffuseColor.a*=') && !shader.fragmentShader.includes('gl_FragDepth'));
  setMode('SAR');
  assert.equal(m.visible,false);
  setMode('IR');
  assert.ok(m.visible && m.color.r===m.color.g && m.color.g===m.color.b);
  assert.ok(!paint.equals(m.color));
  setMode('EO');
  assert.ok(m.visible && paint.equals(m.color));
});
