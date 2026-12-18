// Forest margins beyond the hand-built scenery. Keep the crowns tied to
// their geographic tile when the lens turns or the chart recentres. Sample
// the same field noise, shoreline and triangle heights as the ground pass.
import * as THREE from 'three';
import {hash} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {fieldLeaves} from './scenes-blue.js';
import {woodland} from './airfield-foliage.js';
import {shoreInset} from './regional-relief.js';
import {corridors} from './regional-corridors.js';
import {cityMaterial} from './city-build.js';
import {villageLayer} from './regional-village.js';
import {regionField,REGION_HALF} from './region-maps.js';
import {TILE,ruralGrid,contour,laneDistance,coverReader,riverMargin} from './regional-zones.js';

const COUNT = 29;
const atRoad = (x,z) => laneDistance(x,z)<26;

function treesAt(x, z, worked, altitude) {
  let v = .47 + .25*(1-worked) + .23*THREE.MathUtils.smoothstep(altitude, 190, 600);
  let size = 325, strength = 1/1.7;
  x-=811; z+=4127;
  for (let i=0; i<3; i++) {
    v += strength*contour(x/size, z/size);
    const next = .8*x-.6*z+1731;
    z = .6*x+.8*z-977;
    x = next;
    size *= .47;
    strength *= .55;
  }
  return v;
}

// Place groups of crowns on uneven ground. Tests ask for these positions
// directly, without constructing WebGL buffers.
export function grove(frame, chart, i, j, claims, home = null) {
  const x0 = i*TILE, z0 = j*TILE, x1 = x0+TILE, z1 = z0+TILE;
  const exclusions = claims.filter(([w,n,e,s]) => x1+48>w && x0-48<e && z1+48>n && z0-48<s);
  if (exclusions.some(([w,n,e,s]) => w<=x0 && n<=z0 && e>=x1 && s>=z1)) return [];
  const middle = chart.at(x0+TILE/2,z0+TILE/2);
  if (middle.shore>2600) return [];
  const roads = corridors(frame,x0+TILE/2,z0+TILE/2,TILE);
  const nearRiver = riverMargin(frame,home), grid = ruralGrid(frame);
  const read = coverReader(frame);
  const {santaRita}=regionField(frame,REGION_HALF);
  const island=Math.hypot(x0-santaRita.x,z0-santaRita.z)<24500+2*TILE;
  const result = [];
  const seed = Math.imul(i,257891)^Math.imul(j,831611);
  const increment = TILE/COUNT;
  for (let a=0; a<COUNT; a++) for (let b=0; b<COUNT; b++) {
    const k = 17*(a*COUNT+b);
    const x = x0+(a+.12+.76*hash(seed,k))*increment;
    const z = z0+(b+.12+.76*hash(seed,k+1))*increment;
    if (exclusions.some(([w,n,e,s])=> x>w-22 && x<e+22 && z>n-22 && z<s+22)) continue;
    if (read(x,z,1)>.28 || nearRiver(x,z) || roads(x,z,23)) continue;
    if (shoreInset(frame,chart,x,z)>-32) continue;
    const altitude = chart.relief.heightAt(x,z);
    if (altitude>2270 || (altitude<44 && read(x,z,3)>.24)) continue;
    // Keep the wooded slopes in step with country-fields.js.
    let strength = treesAt(x,z,read(x,z,2),altitude);
    if (island) {
      const range=Math.hypot(x-santaRita.x,z-santaRita.z);
      strength+=.135*(1-THREE.MathUtils.smoothstep(range,14500,24500))
        +.17*(1-THREE.MathUtils.smoothstep(range,1350,2750));
    }
    if (strength<.603+.036*hash(seed,k+2)) continue;
    const u=grid.u(x,z), v=grid.v(x,z);
    if (atRoad(u+3100,v-700) || atRoad(v-9400,u+5200)) continue;
    const radius = (5.7+4.13*hash(seed,k+3)) * (altitude>1450 ? .68 : 1);
    const n = 2 + Math.floor(2.8*hash(seed,k+4));
    for (let t=0; t<n; t++) {
      const angle = 2.4*t+hash(seed,k+5)*Math.PI*2;
      const r = radius*(1-.104*t);
      const px = x + Math.sin(angle)*t*4.5, pz = z + Math.cos(angle)*t*4.5;
      if (t && shoreInset(frame,chart,px,pz)>-r*1.6) continue;
      const y = chart.relief.heightAt(px,pz);
      if (Math.abs(y-altitude)>18) continue;
      result.push([px,3.02+y-r*.12,pz,r]);
    }
  }
  return result;
}

// Only the trees close to the aircraft or in the centre of a high
// magnification exposure need to stand up. Taper into the painted canopy
// inside the tile margin, so no edge of an individual tile is visible.
export function canopyScale() {
  let ex, ez, ax, az, low, magnified;
  const coverage = (x,z) => 1 - THREE.MathUtils.smoothstep(x*x+z*z, 565*565, 1340*1340);
  return {
    revision: 0,
    prepare(eye, aim, pixel) {
      // Quantise the centres slightly. A stationary camera or tiny change
      // in bearing need not upload every visible transform again.
      const x = Math.round(aim.x/18)*18, z = Math.round(aim.z/18)*18;
      const u = Math.round(eye.x/18)*18, v = Math.round(eye.z/18)*18;
      const here = 1-THREE.MathUtils.smoothstep(Math.round(eye.alt/10)*10, 430, 850);
      const detail = 1-THREE.MathUtils.smoothstep(Math.round(pixel*32)/32, 1.7, 3.6);
      if (x===ax && z===az && u===ex && v===ez && low===here && detail===magnified) return;
      ax=x; az=z; ex=u; ez=v;
      low=here; magnified=detail;
      this.revision++;
    },
    scale(x,z) {
      const near = low>0 ? coverage(x-ex,z-ez)*low : 0;
      return Math.max(near, coverage(x-ax,z-az))*magnified;
    },
  };
}

export function regionalWood(home) {
  const group = new THREE.Group(), tiles = new Map();
  group.name = 'regional woodland';
  const view = canopyScale(), night={value:0}, homes=cityMaterial(night);
  const villages=villageLayer(home,homes,(mesh,trees)=>{
    if (!trees.length) return;
    const leaves=fieldLeaves(paintMaterial({roughness:.9,side:THREE.DoubleSide}));
    woodland(mesh,[trees],leaves,true,true,8200);
  });
  let identity = '', chartInUse;
  const clearTile = tile => {
    group.remove(tile);
    tile.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    });
  };
  function clear() {
    for (const tile of tiles.values()) clearTile(tile);
    villages.clear();
    tiles.clear();
    chartInUse = null;
  }
  function update(options) {
    const {frame,chart,claims,aim,pixel,eye,sync=false}=options;
    group.visible = villages.group.visible = false;
    if (!chart?.relief || pixel>=16 || eye.alt>20000) return;
    const key = frame.id+'/'+claims.map(q=>q.map(Math.round).join(',')).sort().join('/');
    if (key!==identity || chart!==chartInUse) {
      clear();
      identity=key;
      chartInUse=chart;
    }
    villages.group.visible = true;
    villages.update(options);
    if (pixel>3.6 || eye.alt>18000) return;
    group.visible = true;
    const wanted = new Set(), pending = [];
    view.prepare(eye,aim,pixel);
    const radius = 2.52*TILE;
    function near(x,z,weight) {
      const cx = Math.floor(x/TILE), cz = Math.floor(z/TILE);
      for (let i=cx-3;i<=cx+3;i++) for (let j=cz-3;j<=cz+3;j++) {
        const label = i+','+j;
        if (wanted.has(label)) continue;
        const px = (i+.5)*TILE, pz = (j+.5)*TILE;
        const d = Math.hypot(px-x,pz-z);
        if (d>radius || Math.abs(px-chart.box[0]-chart.box[2]/2)>chart.box[2]*.37 ||
            Math.abs(pz-chart.box[1]-chart.box[3]/2)>chart.box[3]*.37) continue;
        wanted.add(label);
        if (!tiles.has(label)) pending.push({i,j,label,d:d*weight});
      }
    }
    near(aim.x,aim.z,1);
    if (eye.alt<850) near(eye.x,eye.z,1.15);
    const start = performance.now();
    pending.sort((a,b)=>a.d-b.d);
    for (const {i,j,label} of pending) {
      if (!sync && performance.now()-start>3) break;
      const tile = new THREE.Group();
      const trees = grove(frame,chart,i,j,claims,home)
        .filter(([x,,z,r])=>villages.canPlant(x,z,r));
      if (trees.length) {
        const leaves = fieldLeaves(paintMaterial({roughness:.9,side:THREE.DoubleSide}));
        woodland(tile,[trees],leaves,true,true,Infinity, mesh => {
          mesh.userData.instanceView = view;
          // Large stands have a distinct overall tint in addition to the
          // variations between individual crowns.
          const colour = new THREE.Color();
          const warm = hash(i,j)-.5;
          trees.forEach(([x,,z],index) => {
            mesh.getColorAt(index,colour);
            const stand = contour(x/126,z/126);
            colour.r *= .87+.46*stand+.24*warm;
            colour.g *= .85+.49*stand+.08*warm;
            colour.b *= .82+.36*stand-.21*warm;
            mesh.setColorAt(index,colour);
          });
        });
      }
      if (tile.children.length) group.add(tile);
      tiles.set(label,tile);
    }
    for (const [id,tile] of tiles) {
      tile.visible=wanted.has(id);
      if (!tile.visible && tiles.size>44) {
        clearTile(tile);
        tiles.delete(id);
      }
    }
  }
  return {group, settlements:villages.group, update, night, view, dispose() {clear(); homes.dispose();}};
}
