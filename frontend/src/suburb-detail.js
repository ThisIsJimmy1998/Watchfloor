// Repeated fittings for the settlements near the two outlying fields.
// The eaves are placed from the house's actual section. Roof pitches,
// gutters and the ends of the ridge stay together on rotated plots.
import * as THREE from 'three';
import {paintMaterial, tone} from './target-core.js';
import {draft, P, hash} from './target-works.js';
import {addBlocks} from './airfield-blocks.js';
import {detailedTreeMesh} from './airfield-foliage.js';
import {roofRise} from './city-build.js';

const parapet = tone(0xb4b4ac, .9, .6), flashing = tone(0x878780, .8, .59);
const zinc = tone(0xabaea7, .95, .57), sill = tone(0x575750, .89, .5);
const teal = tone(0x406573), vent = tone(0x484846), porcelain = tone(0xd4d0c4);
const fabric = tone(0xb9c8ae), water = tone(0x577981, .26, .46);
const shapes = new Map(), sides = [-1, 1];
const sheet = new THREE.PlaneGeometry().rotateX(-Math.PI / 2).toNonIndexed();

function cooling(d) {
  d.box(0, 0, 3.1, 1.96, .21, sill);
  d.box(0, 0, 2.88, 1.75, 1.01, zinc, .19);
  for (const s of sides) {
    d.box(0, s * .892, 2.57, .048, .76, vent, .29);
    d.spot(s * .697, 0, .55, vent, 1.221);
    d.hoop(s * .697, 0, .53, flashing, 1.23);
    d.plate(s * .697, 0, 1.1, .056, zinc, 1.24);
  }
  d.box(0, 0, .079, 1.848, .94, zinc, .22);
  d.box(.36, 1.12, .37, .49, .35, flashing);
  d.box(1.61, 1.3, 2.84, .29, .35, zinc);
}

function tank(d) {
  for (const s of sides) d.box(s * .53, 0, .18, 1.73, .44, sill);
  d.cyl(0, 0, .76, 1.72, teal, .39);
  d.cyl(0, 0, .33, .13, sill, 2.11);
  for (const y of [.52, 1.37, 1.93]) d.pole(0, 0, .85, .069, zinc, y);
  d.pole(.77, 0, .073, 2.16, zinc);
}

const spans = {ridges: 1180, eaves: 1650, parapets: 1650, rooflights: 3250, awnings: 1580,
  balconies: 2260, tank: 1440, cooling: 1860};

const modules = {
  // The roof edge sits just above the roof so it casts a thin shadow.
  parapets(d) {
    for (const s of sides) {
      d.box(.494 * s, 0, .012, 1, .51, parapet, -.033);
      d.box(0, .491 * s, .977, .018, .49, parapet, -.033);
      d.box(0, .491 * s, .977, .023, .075, zinc, .451);
    }
  },
  ridges(d) {
    d.box(0, 0, 1.029, .23, .18, flashing, -.063);
  },
  eaves(d) {
    d.box(0, 0, 1.03, .47, .18, sill, -.117);
    d.box(0, 0, 1.04, .51, .073, flashing, .045);
  },
  // Sheets on the sun-facing slopes of larger sheds.
  rooflights(d) {
    for (let i = -2; i <= 2; i++) {
      d.plate(i * .184, 0, .066, 1, sill);
      d.plate(i * .184, 0, .057, .987, water, .091);
      for (const z of [-.29, 0, .29]) d.plate(i * .184, z, .06, .022, zinc, .104);
    }
  },
  cooling,
  tank,
  balconies(d) {
    d.box(0, .65, 1, 1.44, .24, parapet);
    d.box(0, 1.27, .992, .12, .83, zinc, .19);
    d.box(0, 1.27, 1, .18, .11, porcelain, 1.01);
    for (const s of sides) {
      d.box(s * .486, .65, .023, 1.26, .93, porcelain, .19);
      d.box(s * .173, 1.36, .009, .07, .96, sill, .1);
    }
  },
  // Awnings project from the front window over the approach to a house.
  awnings(d) {
    d.put(sheet, fabric, 0, 2.88, .975, 1, 1, 2.04, 0, 0, .19);
    d.box(0, 1.96, 1, .068, .21, teal, 2.55);
    for (const s of sides) d.box(s * .45, 1.92, .013, .081, 2.74, sill);
  },
};

function shape(name) {
  if (shapes.has(name)) return shapes.get(name);
  const d = draft();
  modules[name](d);
  const geometry = d.kit.geometry();
  shapes.set(name, geometry);
  return geometry;
}

export function suburbDetail() {
  const bins = new Map();
  const turn = new THREE.Matrix4(), tilt = new THREE.Matrix4(), scale = new THREE.Vector3();
  function house(x, z, length, width, h, c, s, id) {
    const rise = roofRise(h, width, id);
    const rand = k => hash(id, k);
    const tall = h > 15, side = id % 2 ? -1 : 1;
    const angle = Math.atan2(s, c);
    function add(kind, u, y, v, l = 1, w = 1, pitch = 0) {
      if (!bins.has(kind)) bins.set(kind, []);
      turn.makeRotationY(angle);
      if (pitch) turn.multiply(tilt.makeRotationX(pitch));
      turn.scale(scale.set(l, 1, w));
      turn.setPosition(x + c * u + s * v, y, z - s * u + c * v);
      bins.get(kind).push(turn.clone());
    }
    if (rise) {
      add('ridges', 0, h + rise, 0, length);
      if (rand(63) < .68) for (const sign of sides) add('eaves', 0, h, sign * width / 2, length);
      if (length > 27 && width > 17 && rand(60) < .85) {
        const slope = Math.atan2(rise, width / 2);
        const v = .256 * width;
        add('rooflights', 0, h + rise - 2 * rise * v / width, side * v, length, .214 * width, side * slope);
      }
    } else {
      if (tall || rand(32) < .57) add('parapets', 0, h, 0, length, width);
      // Stay off the centreline occupied by the stair tower.
      if (length > 14 && width > 8 && rand(4) > .21) {
        const utility = h < 16 && rand(51) > .57 ? 'tank' : 'cooling';
        add(utility, .24 * length * side, h, -.32 * width);
        if (length > 26 && rand(31) < .59) add('cooling', -.24 * length * side, h, -.32 * width);
      }
    }
    if (width < 17 && tall && rand(15) < .68) {
      for (let k = 1; k < Math.floor(h / 3.2); k++) {
        add('balconies', side * .096 * length, 3.2 * k, width / 2, length * .53);
      }
    } else if (length < 26 && rand(61) < .31) {
      add('awnings', -.13 * length * side, 0, width / 2, .43 * length);
    }
  }
  function finish(group, elevation) {
    for (const [name, frames] of bins) {
      const mesh = new THREE.InstancedMesh(shape(name), paintMaterial(), frames.length);
      mesh.name = 'district ' + name;
      mesh.position.y = elevation;
      mesh.castShadow = mesh.receiveShadow = true;
      frames.forEach((m, i) => mesh.setMatrixAt(i, m));
      addBlocks(group, mesh, 216, 96, spans[name]);
    }
    bins.clear();
  }
  return {house, finish};
}

export function palmsOf(group, trees, foliage) {
  if (!trees.length) return;
  const palms = detailedTreeMesh(true, foliage, trees.length);
  palms.name = 'avenue palms';
  palms.castShadow = palms.receiveShadow = true;
  const turn = new THREE.Matrix4(), tint = new THREE.Color(), span = new THREE.Vector3();
  trees.forEach(([x, y, z, r], i) => {
    const size = 5.7 + r * .98;
    turn.makeRotationY(hash(x, z) * 6.283);
    turn.scale(span.set(size, size * (.87 + .3 * hash(x, 74)), size * (.91 + .23 * hash(z, 92))));
    palms.setMatrixAt(i, turn.setPosition(x, y - .27, z));
    const light = .66 + .41 * hash(x, z), heat = .3 * (hash(x, 146) - .5);
    palms.setColorAt(i, tint.setRGB(light + heat, light, light - .36 * heat));
  });
  addBlocks(group, palms, 189, 92);
}
