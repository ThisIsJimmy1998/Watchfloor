import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FIELDS,padOf} from '../src/blue-bases.js';
import {verge} from '../src/airfield-verge.js';

for (const field of Object.values(FIELDS)) test(field.id+' grass grows in rooted fans clear of the pad, end link and runway',()=>{
  for (const dir of [-1,1]) {
    const {link,lane,box:[a,v0,b,v1]}=padOf(field,dir);
    const {geometry:g}=verge(field,dir), again=verge(field,dir).geometry;
    const p=g.attributes.position;
    assert.deepEqual(p.array,again.attributes.position.array);
    assert.ok(g.index.array instanceof Uint16Array);
    let near=0;
    for (let i=0;i<p.count;i++) {
      const u=link+p.getX(i), v=lane+p.getZ(i);
      assert.ok(u<a || u>b || v<v0 || v>v1);
      assert.ok(Math.abs(u-link)>11.5 && Math.abs(v-field.taxiway)>11.5);
      for (const runway of field.runways) assert.ok(Math.abs(v-runway.v)>runway.width/2+8);
    }
    let roots=0, previous;
    for (let i=0;i<p.count;i+=2) {
      const width=Math.hypot(p.getX(i)-p.getX(i+1),p.getZ(i)-p.getZ(i+1));
      assert.ok(width>0 && width<.035);
      if (p.getY(i)<0) {
        // Consecutive blades in the same fan share a patch of roots.
        if (roots && Math.hypot(p.getX(i)-p.getX(previous),p.getZ(i)-p.getZ(previous))<.1) near++;
        previous=i;
        roots++;
        assert.ok(p.getY(i+2)>0);
      } else {
        assert.ok(p.getY(i)>p.getY(i-2));
        assert.ok(width<Math.hypot(p.getX(i-2)-p.getX(i-1),p.getZ(i-2)-p.getZ(i-1)));
      }
    }
    assert.ok(near>.7*roots);
    g.dispose();
    again.dispose();
  }
});
