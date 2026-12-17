import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {layoutOf, SAM_YULIN, threatPlaces} from '../src/country-places.js';
import {_test} from '../src/scenes-hainan.js';
import {villageCircuit} from '../src/scenes-sites.js';
import {landAt} from '../src/region.js';
import {toGeo} from '../src/world-frame.js';

function sample(path, width, check) {
  for (let i = 1; i < path.length; i++) {
    const [x,z] = path[i-1], dx = path[i][0]-x, dz = path[i][1]-z;
    const len = Math.hypot(dx,dz), n = Math.ceil(len/25);
    for (let j = 0; j <= n; j++) for (const side of [-1,1]) {
      const d = side*width/(2*len);
      check(x+dx*j/n-dz*d, z+dz*j/n+dx*d);
    }
  }
}

test('the Yulin and Longpo approaches meet the correct gates without crossing sea or hills', () => {
  for (const key of ['AMPHIB','SORTIE']) for (const subs of [true,false]) {
    const pirs = [key === 'AMPHIB' ? {key,lat:18.221,lon:109.563} : {key,lat:18.196,lon:109.558}];
    if (subs) pirs.push({key:'SUBS',lat:18.203,lon:109.694});
    const lay = layoutOf({pirs}), links = _test.portLinks(lay);
    const {specs,ox,oz} = _test.planOf(lay);
    const hills = specs.filter(([,spec])=>spec.relief);
    for (const [path,width] of links) sample(path,width,(x,z)=>{
      const ok = _test.within(specs[0][0],x-ox,z-oz) && !hills.some(([poly])=>_test.within(poly,x-ox,z-oz));
      assert.ok(ok, lay.key+' at '+[x,z]);
    });
    const meets = ([x,z], dx,dz) => links.some(([path])=>path.some(([a,b])=>a===x+dx && b===z+dz));
    for (const side of [-1,1]) {
      assert.ok(meets(lay.base,side*3000,-555));
      assert.ok(meets(lay.subsAt,side*2600,-440));
    }
    if (subs) assert.ok(meets(lay.subsAt,-2600,500));
    assert.ok(meets(SAM_YULIN,0,600));
  }
});

test('each standalone gate joins a dry circuit through its villages', () => {
  for (const place of threatPlaces(world)) {
    if (place.site.id === 'HQ9-YL') continue;
    const {villages,works,path} = villageCircuit(place);
    const dry = (x,z) => {
      const p = toGeo(place,x,z);
      assert.ok(landAt(p.lat,p.lon), place.key+' at '+[x,z]);
    };
    assert.deepEqual(path[0],[0,300]);
    assert.deepEqual(path.at(-1),path[0]);
    sample([[0,0],...path],7,dry);
    if (works) sample(works,7,dry);
    for (const [x,z,cols,rows] of villages) {
      assert.ok(path.some(([a,b])=>x===a && z===b));
      const u=x+cols*46, v=z+rows*46;
      sample([[x,z],[u,z],[u,v],[x,v],[x,z]],7,dry);
    }
  }
});

test('Fiery Cross stores and barracks have a continuous drive to the patrol road', async () => {
  const {draft} = await import('../src/target-works.js');
  const {streetGrid,eastCourts} = await import('../src/reef-works.js');
  const d = draft();
  streetGrid(d);
  eastCourts(d);
  for (const path of [
    [[529,-379],[529,-297],[726,-297],[726,-226]],
    [[1490,-140],[1490,30],[1510,30],[1540,0],[1540,-82],[1560,-150]],
    [[-320,-379],[-320,-371],[249,-371],[249,-300]],
  ]) {
    for (let i=1; i<path.length; i++) {
      const [x,z] = path[i-1], [u,v] = path[i];
      const steps = Math.hypot(u-x,v-z);
      for (let j=0; j<=steps; j++)
        assert.ok(d.taken(x+(u-x)*j/steps,z+(v-z)*j/steps), 'missing pavement at '+[x,z]+' + '+j);
    }
  }
});
