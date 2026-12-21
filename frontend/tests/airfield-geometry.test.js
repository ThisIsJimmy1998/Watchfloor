import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELDS} from '../src/blue-bases.js';
import {onAirfield} from '../src/airfield-geometry.js';
import {draft, P} from '../src/target-works.js';
import {airside} from '../src/airfield-detail.js';

test('steps, vans and equipment patches leave the full tow lanes clear', () => {
  const doors={
    ANDERSEN:[-1170,-930,-520,-330,200,420,900],
    BASA:[-459,-433,-407,-381,-250,-110,136,176,263,301,339],
    BAUTISTA:[-180,92,120,148,330-70/3,330,330+70/3]
  };
  for (const field of Object.values(FIELDS)) {
    const d=draft(), {plate}=d, patches=[];
    d.plate=(x,z,l,w,...args)=>{
      if (l===30 && w===9) patches.push(d.where(x,z));
      return plate(x,z,l,w,...args);
    };
    airside(d,field,{lamp() {},spills:[]});
    assert.equal(patches.length,field.stands.length);
    for (const [x,z] of patches) {
      assert.equal(z,field.apron.far-field.side*7);
      assert.ok(Math.abs(z-field.back)>15);
      assert.ok(doors[field.id].every(u=>Math.abs(x-u)>15+10),field.id+' gate near '+x);
      assert.equal(patches.filter(([u])=>Math.abs(x-u)<30).length,1);
    }
  }
});

test('adjoining garage bays share one jamb and bollard at each joint', () => {
  const d = draft(), {box} = d, jambs = [], bollards = [];
  d.box = (x, z, l, w, ...args) => {
    if (l === .45 && w === .82) jambs.push(d.where(x, z).map(Math.round).join());
    if (l === .22 && w === .29) bollards.push(d.where(x, z).map(Math.round).join());
    return box(x, z, l, w, ...args);
  };
  airside(d, FIELDS.BASA, {lamp() {}, spills: []});
  // Two rows of three doors, each with four uprights.
  for (const row of [jambs, bollards]) {
    assert.equal(new Set(row).size, 8);
    assert.equal(row.length, 8);
  }
});

test('only the underside of a grounded airfield solid is omitted', () => {
  function geometry(optimized) {
    const d = draft();
    const row = () => {
      d.box(3, 0, 2, 4, 6, P.wall, 0, .41);
      d.pole(5, 10, .6, 5, P.galv);
      d.cyl(5, 20, .91, 2, P.steel);
      d.box(1, 7, 1, 1, 1, P.wall, .001);
      d.cyl(0, 0, 1, 2, P.wall, -1);
    };
    const build = () => {
      row();
      d.in(0, 20, .1, row, .3);
    };
    if (optimized) onAirfield(d, .27, build);
    else d.in(0, 0, .27, build);
    const end = d.kit.triangles * 3;
    row(); // The same draft can continue onto a pier beyond the field.
    return {end, attrs: d.kit.geometry().attributes};
  }

  const {attrs, end} = geometry(false), actual = geometry(true);
  assert.equal(end - actual.end, (2 + 6 + 16) * 3);
  for (const [name, attr] of Object.entries(attrs)) {
    const expected = attr.array.filter((_, offset) => {
      const i = Math.floor(offset / attr.itemSize);
      return i >= end || attrs.normal.getY(i) !== -1 || attrs.position.getY(i) !== 0;
    });
    assert.deepEqual(actual.attrs[name].array, expected, name);
  }
});
