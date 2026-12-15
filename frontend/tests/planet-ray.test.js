import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera, Raycaster, Sphere, Triangle, Vector2, Vector3} from 'three';
import {photoScreen} from '../src/planet-ray.js';
import {frameCameraEarth, geodeticPosition} from '../src/world.js';

const corners = [[-1,-1], [1,-1], [-1,1], [1,1]];

test('one front-facing photo primitive covers the viewport without an internal seam', () => {
  const geometry = photoScreen();
  const indices = Array.from(geometry.index.array);
  assert.equal(indices.length, 3);
  const triangle = new Triangle(...indices.map(i =>
    new Vector3().fromBufferAttribute(geometry.attributes.position, i)));
  assert.equal(triangle.getNormal(new Vector3()).z, 1);
  for (const [x,y] of corners) assert.ok(triangle.containsPoint(new Vector3(x,y,0)));
  geometry.dispose();
});

// Independent CPU check of the perspective/depth convention used in the
// fragment shader, compared against Three's ray caster and projection.
function trace(camera, x, y, radius) {
  const m = camera.projectionMatrix.elements;
  const slope = new Vector3((x+m[8])/m[0],(y+m[9])/m[5],-1);
  const cosine = 1/slope.length();
  const ray = slope.transformDirection(camera.matrixWorld);
  const along = -camera.position.dot(ray);
  const delta = camera.position.lengthSq() - radius**2;
  const chord = along*along - delta;
  if (chord < 0 || along <= 0) return null;
  const distance = delta / (along + Math.sqrt(chord));
  const hit = camera.position.clone().addScaledVector(ray, distance);
  return {hit, depth:(1-m[10]+m[14]/(distance*cosine))/2};
}

for (const transit of [false,true]) test('photo depth and framing agree at the limb, poles and date line in ' +
  (transit ? 'transit' : 'orbit'), () => {
  const camera = new PerspectiveCamera(43,16/9,.1,500);
  const caster = new Raycaster();
  for (const zoom of [1,4,16]) for (const [lat,lon] of [[14,115],[0,179.99],[-23,-179.99],[89.99,0]]) {
    frameCameraEarth(camera,{lat,lon},zoom,transit);
    camera.updateMatrixWorld();
    const center = trace(camera,0,0,100);
    assert.ok(center.hit.distanceTo(geodeticPosition(lat,lon)) < 1e-9);
    for (const [x,y] of [...corners,[0,.85],[.25,-.35],[0,0]]) {
      caster.setFromCamera(new Vector2(x,y),camera);
      let groundDepth = 1;
      for (const radius of [100,100.12]) {
        const expected = caster.ray.intersectSphere(new Sphere(new Vector3(),radius),new Vector3());
        const sample = trace(camera,x,y,radius);
        assert.equal(!!sample,!!expected);
        if (!expected) continue;
        assert.ok(sample.hit.distanceTo(expected) < 1e-9);
        assert.ok(Math.abs(sample.depth-(expected.project(camera).z+1)/2) < 1e-12);
        assert.ok(sample.depth > 0 && sample.depth < groundDepth);
        groundDepth = sample.depth;
      }
    }
    assert.equal(!!trace(camera,1,1,100),transit || zoom > 1);
  }
});
