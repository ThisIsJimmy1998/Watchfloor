import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft, inset} from '../src/target-works.js';
import {COAST, NORTH_SHORE, SPIT_SHORE, fromStation, onIsland} from '../src/reef-plan.js';
import {haulAccess, serviceBends, spitMargins, spitPatrol} from '../src/reef-spit.js';

function geometry(build) {
  const d = draft();
  d.streetTree = () => {}; // isolate pavement from the planted verge
  build(d);
  return d.kit.geometry();
}

// A strip is one connected chain of upward triangles, with no exposed
// interior cross-section, fold or overlap. Count shared edges, not just
// nearby vertices, to catch wedges that taper to a single shared point.
function checkCourses(g, grade, spanCounts) {
  const p = g.attributes.position, regions = [], edges = new Map();
  for (let i = 0; i < p.count; i += 3) {
    const corners = [i, i + 1, i + 2];
    if (!corners.every(j => Math.abs(p.getY(j) - grade) < 1e-6)) continue;
    const [a,b,c] = corners.map(j => new THREE.Vector3().fromBufferAttribute(p,j));
    assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).y > 0, 'folded pavement');
    const joins = [];
    regions.push(joins);
    for (const [u,v] of [[a,b],[b,c],[c,a]]) {
      const key = [u.toArray().join(),v.toArray().join()].sort().join('/');
      if (edges.has(key)) {
        const previous = edges.get(key);
        previous.push(joins);
        joins.push(previous);
      } else edges.set(key, joins);
    }
  }
  const visited = new Set(), sizes = [];
  for (const region of regions) {
    if (visited.has(region)) continue;
    const stack = [region], start = visited.size;
    while (stack.length) {
      const current = stack.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      stack.push(...current);
    }
    sizes.push(visited.size - start);
  }
  assert.deepEqual(sizes, spanCounts.map(spans => 2 * spans), 'joined courses at ' + grade);
}

test('Each haul branch has continuous pavement and gravel at every bend', () => {
  const g = geometry(haulAccess);
  checkCourses(g, .009, [13,13,13,13]);
  // The two junction discs are separate from the four strips.
  checkCourses(g, .015, [13,13,13,13,7,7]);
  const mesh = new THREE.Mesh(g), ray = new THREE.Raycaster();
  ray.ray.direction.set(0,-1,0);
  function at(x,z,expected) {
    ray.ray.origin.set(x,1,z);
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit && Math.abs(hit.point.y-expected)<1e-6, 'pavement at ' + [x,z]);
  }
  // Samples just inside each outside edge at the east elbow, then the
  // feeder crossing. Keep the old lane and gravel limits on the straight.
  for (const [x,z] of [[119.56,-40.43],[125.31,-43.34],[129.55,-47.67],[132.15,-53.24],[132.9,-59.66]])
    at(x,z,.015);
  for (const [x,z] of [[120.16,-38.78],[126.26,-42.05],[130.94,-46.73],[133.65,-52.82],[134.5,-59.56]])
    at(x,z,.009);
  for (const sign of [-1,1]) {
    at(130+sign*3.59,-61.61,.015);
    at(130+sign*3.61,-61.61,.009);
    at(130+sign*5.19,-61.61,.009);
    ray.ray.origin.set(130+sign*5.21,1,-61.61);
    assert.equal(ray.intersectObject(mesh).length,0);
  }
  mesh.material.dispose();
  g.dispose();
});

test('Both service roads, the patrol loop and the margin road have joined shoulders', () => {
  // COAST starts with the north shore and shares one corner with the spit.
  const corner = NORTH_SHORE.length - 1;
  const patrol = width => inset(COAST,width).slice(corner-3, corner+SPIT_SHORE.length-2);
  const approach = [[624,391],[628,226],[1322,226],[1398,322]].map(onIsland);
  const g = geometry(d => {
    serviceBends(d,[...approach,fromStation([-40,119]),fromStation([-40,101])],8,.116);
    serviceBends(d,[[1490,30],[1510,30],[1540,0],[1540,-82],[1560,-150]],6,.115);
    spitPatrol(d,patrol(21),patrol(13));
    spitMargins(d);
  });
  checkCourses(g,.098,[25]);
  checkCourses(g,.097,[19]);
  checkCourses(g,.046,[61]);
  checkCourses(g,.057,[5]);
  g.dispose();
});
