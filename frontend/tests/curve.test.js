import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4} from 'three';
import {CURVE, setCurve} from '../src/earth-curve.js';
import {curvePlacement} from '../src/unreal-terrain.js';

test('the native packet applies curvature at the origin and across the mesh, then resets for plan views', () => {
  const k=1/(2*6371008.8);
  const pose=new Matrix4().makeTranslation(46200,0,-300).toArray();
  try {
    setCurve(1200,-300,k);
    const [dx,dz,xx,zz]=curvePlacement(pose);
    assert.ok(Math.abs(pose[13]+158.9)<.5);
    assert.ok(Math.abs(dx-2*k*45000)<1e-7);
    assert.equal(dz,0);
    assert.equal(xx,CURVE[2]);
    assert.equal(zz,CURVE[2]);
  } finally { setCurve(); }
  assert.ok(curvePlacement(pose).every(value => value === 0));
});
