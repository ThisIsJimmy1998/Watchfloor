import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Color, Raycaster, ShaderLib, Vector3} from 'three';
import {blueMiniature, paletteFor, DESIGN_NOTES} from '../src/blue-art.js';
import {galleryAircraft, galleryWing} from '../src/gallery-aircraft.js';

function checkGeometry(group) {
  group.updateMatrixWorld(true);
  group.traverse(object => {
    if (!object.geometry) return;
    assert.ok(object.matrixWorld.elements.every(Number.isFinite));
    assert.ok(object.geometry.attributes.position.count > 0);
    for (const [name, attribute] of Object.entries(object.geometry.attributes)) {
      assert.ok(attribute.array.every(Number.isFinite), `${object.name || object.type} has invalid ${name}`);
    }
  });
}

function artwork(group) {
  assert.equal(group.name, 'blue-miniature');
  const mesh = group.getObjectByName('sculpted-wing');
  assert.ok(mesh?.isMesh);
  checkGeometry(group);
  return mesh;
}

test('all three roster sculptures have distinct surfaces with indexed geometry and lacquer', () => {
  const cloud = galleryAircraft('cloud', 'cloud-art');
  const mist = galleryAircraft('mist', 'mist-art');
  const dusk = blueMiniature('dusk', 'dusk-art');
  for (const [group, id] of [[cloud, 'cloud-art'], [mist, 'mist-art'], [dusk, 'dusk-art']]) {
    artwork(group);
    group.traverse(object => {
      assert.equal(object.userData.assetId, id);
      if (!object.isMesh) return;
      const {attributes, index} = object.geometry;
      assert.ok(index?.count > 0, object.name);
      assert.equal(index.count % 3, 0, object.name);
      assert.ok(index.array.every(i => Number.isInteger(i) && i >= 0 && i < attributes.position.count), object.name);
      assert.equal(attributes.color.count, attributes.position.count, object.name);
      assert.equal(object.material.vertexColors, true);

      const shader = {...ShaderLib.standard};
      object.material.onBeforeCompile(shader);
      assert.match(shader.vertexShader, /lacquerPosition\s*=\s*position/);
      assert.match(shader.fragmentShader, /lacquerNoise\(/);
      assert.match(shader.fragmentShader, /roughnessFactor\s*=\s*clamp\(/);
      assert.match(shader.fragmentShader, /lacquerSlope/);
      assert.doesNotMatch(shader.fragmentShader,/wfSurfaceWet|wfRainNow/);
      assert.match(shader.fragmentShader, /normal\s*=\s*normalize\(normal\s*-/);
    });
  }
  for (const name of ['enamel-shell', 'sculpted-wing', 'trim-inlays']) {
    const positions = group => group.getObjectByName(name).geometry.attributes.position.array;
    assert.notDeepEqual(positions(cloud), positions(mist), name);
    assert.notDeepEqual(positions(dusk), positions(mist), name);
    assert.notDeepEqual(positions(dusk), positions(cloud), name);
  }
  assert.equal(mist.getObjectByName('spinning-art'), undefined);
  assert.equal(dusk.getObjectByName('spinning-art'), undefined);
});

test('gallery finishes stay subdued and rounded trim has valid normals at close zoom', () => {
  const shade = new Color(), direction = new Vector3();
  for (const style of ['cloud','mist','dusk']) {
    const group = galleryAircraft(style, 'studio');
    for (const mesh of group.children) {
      const {color,normal} = mesh.geometry.attributes;
      for (let i=0; i<color.count; i++) {
        const {r,g,b} = shade.fromBufferAttribute(color,i).convertLinearToSRGB();
        assert.ok(Math.max(r,g,b)-Math.min(r,g,b)<.2, style+' saturated paint on '+mesh.name);
        assert.ok(Math.abs(direction.fromBufferAttribute(normal,i).lengthSq()-1)<.001, mesh.name);
      }
    }
    const skin = group.getObjectByName('enamel-shell').material;
    const trim = group.getObjectByName('trim-inlays').material;
    assert.ok(skin.roughness > trim.roughness && skin.metalness < trim.metalness);
  }
});

test('trailing edges, tip curves and recessed rims have no folded or collapsed facets', () => {
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),direction=new Vector3();
  for (const style of ['cloud','mist','dusk','graphite','pearl']) {
    for (const mesh of blueMiniature(style,'studio').children) {
      const {attributes:{position,normal},index}=mesh.geometry;
      for(let i=0;i<index.count;i+=3) {
        a.fromBufferAttribute(position,index.getX(i));
        b.fromBufferAttribute(position,index.getX(i+1)).sub(a);
        c.fromBufferAttribute(position,index.getX(i+2)).sub(a);
        const face=b.cross(c);
        if(!face.lengthSq()) assert.fail(style+' collapsed '+mesh.name+' triangle '+i/3);
        for(let j=i;j<i+3;j++) {
          direction.fromBufferAttribute(normal,index.getX(j));
          if(face.dot(direction)<=0) assert.fail(style+' folded '+mesh.name+' triangle '+i/3);
        }
      }
    }
  }
});

test('backlit airframes close at the tips, tail roots and rims of the castings', () => {
  for(const style of ['cloud','mist','dusk','graphite','pearl']) {
    const group=blueMiniature(style,'studio');
    // Hard joins have two normals at one location. Weld positions to
    // within a few microns, then find a return edge for each skin edge.
    const ids=new Map(),edges=new Set();
    function trace(name) {
      const {attributes:{position},index}=group.getObjectByName(name).geometry;
      const key=Array.from({length:position.count},(_,i)=>{
        const point=[position.getX(i),position.getY(i),position.getZ(i)]
          .map(v=>Math.round(v*1e6)).join(',');
        if(!ids.has(point)) ids.set(point,ids.size);
        return ids.get(point);
      });
      for(let i=0;i<index.count;i+=3) for(let j=0;j<3;j++) {
        const a=key[index.getX(i+j)], b=key[index.getX(i+(j+1)%3)];
        if(!edges.delete(b+','+a) && name!=='trim-inlays') edges.add(a+','+b);
      }
    }
    trace('sculpted-wing');
    assert.equal(edges.size,0,style+' wing edges');
    trace('enamel-shell');
    // Painted stripes are flat, but the lip behind the trim must meet
    // the last station of the enamel shell, with no daylight in between.
    trace('trim-inlays');
    assert.equal(edges.size,0,style+' open shell edges');
  }
});

const WINGS = [['graphite', 'RQ170-1', 'RQ-170 Sentinel'], ['pearl', 'RQ180-1', 'RQ-180']];
const extent = (group, names = ['sculpted-wing']) => {
  const box = new Box3();
  for (const name of names) box.expandByObject(group.getObjectByName(name));
  return box.getSize(new Vector3());
};
// Whether any vertex of a named mesh passes a test of its position and colour.
const some = (group, name, check) => {
  const {position, color} = group.getObjectByName(name).geometry.attributes, p = new Vector3(), c = new Color();
  for (let i = 0; i < position.count; i++) if (check(p.fromBufferAttribute(position, i), c.fromBufferAttribute(color, i))) return true;
  return false;
};

test('the RQ-170 and RQ-180 are built to the same finish as the three roster models', () => {
  for (const [style, id, type] of WINGS) {
    assert.equal(paletteFor({roster: {id}}), style);
    assert.equal(paletteFor({roster: {type}}), style);
    const group = blueMiniature(style, 'studio');
    artwork(group);
    assert.deepEqual(group.children.map(m => m.name).sort(), ['display-wheels', 'enamel-shell', 'sculpted-wing', 'trim-inlays']);
    assert.equal(blueMiniature(style, 'map').getObjectByName('display-wheels'), undefined, 'undercarriage only in the Hangar');
    const shade = new Color(), direction = new Vector3();
    let triangles = 0;
    for (const mesh of group.children) {
      const {attributes, index} = mesh.geometry;
      assert.ok(index.count > 0 && index.count % 3 === 0, mesh.name);
      assert.ok(index.array.every(i => i >= 0 && i < attributes.position.count), mesh.name);
      assert.equal(attributes.color.count, attributes.position.count);
      triangles += index.count / 3;
      for (let i = 0; i < attributes.color.count; i++) {
        const {r, g, b} = shade.fromBufferAttribute(attributes.color, i).convertLinearToSRGB();
        assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < .2, style + ' saturated paint on ' + mesh.name);
        assert.ok(Math.abs(direction.fromBufferAttribute(attributes.normal, i).lengthSq() - 1) < .001, mesh.name);
      }
      const shader = {...ShaderLib.standard};
      mesh.material.onBeforeCompile(shader);
      assert.match(shader.fragmentShader, /lacquerNoise\(/);
    }
    assert.ok(triangles > 15_000 && triangles < 60_000, style + ' has ' + triangles + ' triangles');
  }
  const [a, b] = WINGS.map(([style]) => galleryWing(style, 'x').getObjectByName('sculpted-wing'));
  assert.notDeepEqual(a.geometry.attributes.position.array, b.geometry.attributes.position.array);
  assert.notEqual(a.material.color.getHex(), b.material.color.getHex());
  // an unknown style still falls back to a roster model, as before
  assert.ok(blueMiniature('no-such-style').getObjectByName('spinning-art'));
});

test('wing fasteners and markings sit on the curved skin at grazing angles', () => {
  const ray=new Raycaster(), p=new Vector3(), q=new Vector3();
  ray.ray.direction.set(0,-1,0);
  for(const [style,scale] of [['graphite',.4],['pearl',.122],['cloud',.2099],['mist',.1229],['dusk',.1229]]) {
    const flyingWing=style==='graphite' || style==='pearl';
    const group=blueMiniature(style,'studio'), wing=group.getObjectByName('sculpted-wing');
    const {index,attributes:{position}}=group.getObjectByName('trim-inlays').geometry;
    group.updateMatrixWorld(true);
    let samples=0;
    for(let i=0;i<index.count;i+=3*(flyingWing?29:11)) {
      p.setScalar(0);
      for(let j=0;j<3;j++) p.add(q.fromBufferAttribute(position,index.getX(i+j)));
      p.multiplyScalar(1/3);
      // Flying wings carry raised panels across both outer sections.
      // Conventional types have the painted emblems on the outboard panels.
      const x=Math.abs(p.x);
      if(flyingWing ? x<.79 || x>2.153 : x<1.224 || x>1.77 || Math.abs(p.z)>.213) continue;
      ray.ray.origin.set(p.x,1,p.z);
      const hits=ray.intersectObject(wing,false);
      assert.ok(hits.length>=2,style+' missing skin');
      const gap=Math.max(p.y-hits[0].point.y,hits.at(-1).point.y-p.y)/scale;
      assert.ok(gap>=0 && gap<.015,style+' trim height '+gap+' m');
      samples++;
    }
    assert.ok(samples>(flyingWing?100:24),style+' trim samples '+samples);
  }
});

test('the two flying wings keep the proportions the public record supports', () => {
  // RQ-170: the span measured in imagery, about 11.6 m, against a length of 4.5 m; not the manual's 20 m.
  const sentinel = extent(galleryWing('graphite', 'scale'));
  assert.ok(Math.abs(sentinel.x / sentinel.z - 11.58 / 4.5) < .08, 'RQ-170 span to length ' + sentinel.x / sentinel.z);
  assert.ok(sentinel.x / sentinel.z < 3, 'nowhere near the 4.4 a 20 m span would give');
  // RQ-180: a 40 m span on the representative planform, about 13.9 m long.
  const kite = extent(galleryWing('pearl', 'scale'));
  assert.ok(Math.abs(kite.x / kite.z - 40 / 13.9) < .08, 'RQ-180 span to length ' + kite.x / kite.z);
  for (const size of [sentinel, kite]) assert.ok(size.x > 4.4 && size.x < 5, 'drawn as wide as the other models');
  // the RQ-170's centre-body is deep for its size; the RQ-180's is a thin blend
  assert.ok(sentinel.y / sentinel.z > .2 && kite.y / kite.z < .2);
});

test('the two flying wings have no tail and carry their recognition features', () => {
  const sentinel = galleryWing('graphite', 'studio'), kite = galleryWing('pearl', 'studio');
  const dark = c => c.r < .05 && c.g < .05;
  for (const group of [sentinel, kite]) {
    // nothing stands above the upper skin but low fairings: no fin, no tailplane
    const all = extent(group, ['sculpted-wing', 'enamel-shell', 'trim-inlays']), skin = extent(group);
    assert.ok(all.y < skin.y * 1.6, 'no tail surface');
    // red to port (+X), green to starboard, at the tips
    const tip = skin.x / 2;
    for (const side of [-1, 1]) {
      assert.ok(some(group, 'trim-inlays', (p, c) => side * p.x > tip * .93 && (side > 0 ? c.r > c.g * 1.2 : c.g > c.r * 1.1)), 'tip lens on side ' + side);
    }
    // undercarriage: a nose leg on the centreline ahead of two main legs
    const tyres = [];
    const {position} = group.getObjectByName('display-wheels').geometry.attributes;
    let low = 0;
    for (let i = 0; i < position.count; i++) low = Math.min(low, position.getY(i));
    for (let i = 0; i < position.count; i++) if (position.getY(i) < low + .002) tyres.push([position.getX(i), position.getZ(i)]);
    assert.ok(tyres.some(([x, z]) => Math.abs(x) < .15 && z > .2), 'nose wheel');
    for (const side of [-1, 1]) assert.ok(tyres.some(([x, z]) => side * x > .4 && z < .2), 'main wheel on side ' + side);
  }
  // RQ-170: one dorsal intake on the centreline ahead of mid-chord, an exhaust at the
  // trailing edge, two fairings on the upper wing and a sensor fairing under the centre-body
  assert.ok(some(sentinel, 'trim-inlays', (p, c) => Math.abs(p.x) < .1 && p.y > .2 && p.z > .55 && dark(c)), 'dorsal intake');
  assert.ok(some(sentinel, 'trim-inlays', (p, c) => Math.abs(p.x) < .1 && p.z < -.5 && dark(c)), 'exhaust');
  for (const side of [-1, 1]) assert.ok(some(sentinel, 'enamel-shell', p => side * p.x > .56 && side * p.x < .75 && p.y > .1), 'overwing fairing');
  assert.ok(some(sentinel, 'enamel-shell', p => Math.abs(p.x) < .05 && p.y < -.2), 'belly sensor fairing');
  // RQ-180: an intake and an exhaust each side of the centreline, and a bulge under the centre-body
  for (const side of [-1, 1]) {
    assert.ok(some(kite, 'trim-inlays', (p, c) => side * p.x > .18 && side * p.x < .33 && p.y > .05 && p.z > .4 && dark(c)), 'intake on side ' + side);
    assert.ok(some(kite, 'trim-inlays', (p, c) => side * p.x > .18 && side * p.x < .33 && p.y > 0 && p.z < -.15 && dark(c)), 'exhaust on side ' + side);
  }
  assert.ok(some(kite, 'enamel-shell', p => Math.abs(p.x) < .05 && p.y < -.11), 'ventral bulge');
});

test('each flying wing has aerofoil sections and gaps at the ends of its control surfaces', () => {
  for (const [style] of WINGS) {
    const {position, color} = galleryWing(style, 'cuts').getObjectByName('sculpted-wing').geometry.attributes;
    // a section near mid-span: deepest between a fifth and a half of the chord, closed at both edges
    const span = extent(galleryWing(style, 'cuts')).x / 2, slice = [];
    for (let i = 0; i < position.count; i++) if (Math.abs(position.getX(i) - span * .5) < span * .012) slice.push([position.getZ(i), position.getY(i)]);
    const front = Math.max(...slice.map(p => p[0])), back = Math.min(...slice.map(p => p[0])), chord = front - back;
    const depth = z => { const ys = slice.filter(p => Math.abs(p[0] - z) < chord * .05).map(p => p[1]); return Math.max(...ys) - Math.min(...ys); };
    const deepest = Math.max(...[.2, .3, .4, .5].map(f => depth(front - chord * f)));
    assert.ok(deepest / chord > .06 && deepest / chord < .22, style + ' thickness to chord ' + deepest / chord);
    assert.ok(depth(front - chord * .02) < deepest * .6 && depth(back + chord * .03) < deepest * .3, style + ' closes at both edges');
    // darkest paint in each band along the span, behind the hinge line
    const darkest = new Map();
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), band = Math.round(x * 25);
      if (x > .1 && x < span * .96) darkest.set(band, Math.min(darkest.get(band) ?? 1, color.getX(i)));
    }
    const levels = [...darkest.values()].sort((a, b) => a - b), hinge = levels[levels.length >> 1];
    const gaps = [...darkest].filter(([, level]) => level < .9 * hinge).length;
    assert.ok(gaps >= 3, style + ' has ' + gaps + ' gaps');
  }
});

test('the Hangar says what is uncertain about each of the two designs', () => {
  assert.match(DESIGN_NOTES.graphite, /manual lists a span of 20 m/);
  assert.match(DESIGN_NOTES.graphite, /imagery it spans about 12 m/);
  assert.match(DESIGN_NOTES.pearl, /^Representative shape\./);
  assert.match(DESIGN_NOTES.pearl, /never been officially acknowledged/);
  assert.match(DESIGN_NOTES.pearl, /not a known configuration/);
  assert.deepEqual(Object.keys(DESIGN_NOTES), ['graphite', 'pearl'], 'the three well-documented types need no note');
});

test('the three roster models keep the proportions of the aircraft they are named for', () => {
  const size = style => {
    const group = galleryAircraft(style, 'scale');
    const box = new Box3();
    for (const name of ['enamel-shell','sculpted-wing']) box.expandByObject(group.getObjectByName(name));
    return box.getSize(new Vector3());
  };
  // MQ-9A: 20 m span and 11 m long. RQ-4B and MQ-4C: 39.9 m span and 14.5 m long.
  const reaper = size('cloud');
  assert.ok(Math.abs(reaper.x/reaper.z-20/11) < .15, 'Reaper span to length '+reaper.x/reaper.z);
  for (const style of ['mist','dusk']) {
    const hale = size(style);
    assert.ok(Math.abs(hale.x/hale.z-39.9/14.5) < .2, style+' span to length '+hale.x/hale.z);
    assert.ok(hale.x > 4.5 && hale.x < 5, style+' span');
  }
});

test('each named aircraft carries its recognition features with port red and starboard green', () => {
  const shade = new Color(), point = new Vector3();
  const find = (group, name, test) => {
    const {position,color} = group.getObjectByName(name).geometry.attributes;
    for (let i=0; i<position.count; i++) {
      if (test(point.fromBufferAttribute(position,i), shade.fromBufferAttribute(color,i))) return true;
    }
    return false;
  };
  const cloud = galleryAircraft('cloud','features');
  // Sensor turret under the Reaper's chin, a ventral fin and a tall Y-tail.
  assert.ok(find(cloud,'trim-inlays',p => Math.abs(p.x)<.06 && p.y<-.15 && p.z>.74 && p.z<.86));
  assert.ok(find(cloud,'sculpted-wing',p => Math.abs(p.x)<.02 && p.y<-.2 && p.z<-.8));
  for (const side of [-1,1]) assert.ok(find(cloud,'sculpted-wing',p => side*p.x>.3 && p.y>.3 && p.z<-.85));
  // Chin turret and belly radome on the Triton; a long ventral fairing on the Global Hawk.
  const mist = galleryAircraft('mist','features'), dusk = galleryAircraft('dusk','features');
  assert.ok(find(mist,'trim-inlays',p => Math.abs(p.x)<.04 && p.y<-.12 && p.z>.7));
  assert.ok(find(mist,'enamel-shell',p => Math.abs(p.x)<.03 && p.y<-.135 && p.z>.2 && p.z<.34));
  assert.ok(!find(dusk,'trim-inlays',p => Math.abs(p.x)<.04 && p.y<-.12 && p.z>.7));
  assert.ok(find(dusk,'enamel-shell',p => Math.abs(p.x)<.03 && p.y<-.112 && p.z>.3 && p.z<.42));
  // The dorsal intake of both HALE models opens above and behind the wing's leading edge.
  for (const group of [mist,dusk]) {
    assert.ok(find(group,'trim-inlays',(p,c) => p.y>.1 && p.z<-.25 && p.z>-.35 && c.r<.05));
    for (const side of [-1,1]) {
      assert.ok(find(group,'trim-inlays',(p,c) => side*p.x>2.4 && (side>0 ? c.r>c.g : c.g>c.r)), 'tip lens on side '+side);
    }
  }
});

test('the wing of each roster model has a dark gap at the ends of its flaps and ailerons', () => {
  for (const style of ['cloud','mist','dusk']) {
    const {position,color} = galleryAircraft(style,'cuts').getObjectByName('sculpted-wing').geometry.attributes;
    // Darkest paint in each twentieth of a unit along the span. The hinge
    // line is the same everywhere, so a gap is a band darker than that.
    const darkest = new Map();
    for (let i=0; i<position.count; i++) {
      const x = position.getX(i), band = Math.round(x*20);
      if (position.getY(i)<.2 && x>.2 && x<2.4) darkest.set(band,Math.min(darkest.get(band)??1,color.getX(i)));
    }
    const levels = [...darkest.values()].sort((a,b) => a-b), hinge = levels[levels.length>>1];
    const gaps = [...darkest].filter(([,level]) => level<.87*hinge).length;
    assert.ok(gaps>=3, style+' has '+gaps+' gaps');
  }
});

test('the Hangar can show the full wheel stance on both high-altitude aircraft', () => {
  for(const style of ['mist','dusk']) {
    const sculpture=blueMiniature(style,'studio');
    const wheels=sculpture.getObjectByName('display-wheels');
    assert.ok(wheels?.isMesh);
    assert.equal(wheels.visible,false,'begin with the in-flight profile');
    assert.ok(wheels.geometry.index.count>0);
    assert.equal(blueMiniature(style,'map').getObjectByName('display-wheels'),undefined);
    const {position}=wheels.geometry.attributes;
    const box=new Box3().setFromObject(sculpture);
    const scale=39.9/(box.max.x-box.min.x);
    const mid=(box.min.z+box.max.z)/2;
    const feet=[];
    for(let i=0;i<position.count;i++) if(position.getY(i)-box.min.y<.0001) {
      const x=(position.getZ(i)-mid)*scale, z=position.getX(i)*scale;
      feet.push({x,z});
    }
    for(const side of [-1,1]) {
      assert.ok(feet.some(({x,z})=>Math.abs(x+.534)<.01&&side*z>1.5));
      assert.ok(feet.some(({x,z})=>Math.abs(x-4.636)<.01&&side*z>0));
    }
  }
});

test('the curved deck leaves the recessed fan face clear on both high-altitude models', () => {
  const ray=new Raycaster();
  ray.ray.direction.set(0,0,-1);
  for(const style of ['mist','dusk']) {
    const model=galleryAircraft(style,'studio'), shell=model.getObjectByName('enamel-shell');
    model.updateMatrixWorld(true);
    const dusk=style==='dusk';
    const y=dusk?.155:.158, width=dusk?.074:.076, top=dusk?.059:.061, front=dusk?-.291:-.286;
    for(const radius of [.12,.36,.59,.784]) for(let j=0;j<24;j++) {
      const angle=j*Math.PI/12;
      ray.ray.origin.set(width*radius*Math.cos(angle),y+radius*(j<12?top:.053)*Math.sin(angle),front+.18);
      const hit=ray.intersectObject(shell,false)[0];
      assert.ok(!hit || hit.point.z<front-.098, style+' deck intrudes at '+angle);
    }
  }
});

test('the two high-altitude airframes retain their different finishes and recessed engine openings', () => {
  const green=[];
  for (const style of ['mist','dusk']) {
    const model=galleryAircraft(style,'studio');
    const paint=model.getObjectByName('enamel-shell').geometry.attributes.color;
    let average=0;
    for(let i=0;i<paint.count;i++) average+=paint.getY(i)/paint.count;
    green.push(average);
    const {position,color}=model.getObjectByName('trim-inlays').geometry.attributes;
    const depths=new Set(), sides=new Set();
    for(let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      if (Math.abs(x)<.063 && y>.099 && y<.194 && z<-.291 && z>-.36 && color.getX(i)<.1) {
        depths.add(Math.round(z*1000));
        sides.add(Math.sign(x));
      }
    }
    assert.ok(depths.size>=8);
    assert.ok(sides.has(-1) && sides.has(1));
  }
  assert.ok(green[0]>green[1]*2,'pale naval paint and slate-grey land-based paint');
});
