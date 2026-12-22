// Low-rise residential streets beyond the forecourts. Each household has
// its own dimensions, plaster and roof colour. Three shared house shapes
// replace thousands of separate boxes and roofs in the site geometry.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {woodland} from './airfield-foliage.js';
import {hash, P} from './target-works.js';
import {driveway, streetSurface, streetLamps} from './airfield-streets.js';
import {seaTiles} from './target-water.js';
import {addBlocks} from './airfield-blocks.js';
import {residentialCars} from './airfield-vehicles.js';
import {parcels} from './airfield-parcels.js';
import {districtWalks} from './airfield-life.js';
import {homeDetails} from './airfield-homes.js';
import {serviceStreets} from './airfield-service.js';
import {fieldRain} from './airfield-weather.js';

const plaster = [0xa58d77, 0xc6b598, 0x948472, 0xb6af9f, 0x9a9f91, 0x867970, 0xb09279, 0xb7a78f, 0x879399];
const buildings = new WeakMap();

// Use the same coloured, wheeled cars as the neighbourhoods, including
// around the workshops. Only the parking stops and lines join the apron.
export function parking(d,x,z,cols,rows,{seed,fill,paved=false}) {
  const lots = housing(d);
  const cars = (lots.courtCars ??= []);
  const length = cols*2.6, width = rows*5.2+(rows-1)*6.5;
  d.claim(x,z,length+4,width+4,1);
  if (!paved) d.plate(x,z,length+4,width+4,P.tarmac,.071);
  for (let i=0; i<rows; i++) {
    const end = i%2 ? 1 : -1;
    const v = z-width/2+i*11.7+2.6;
    for (let j=0; j<=cols; j++) {
      const line = x-length/2+j*2.6;
      d.plate(line,v,.112,5.1,P.fresh,.083);
      if (j===cols) continue;
      const h = n=>hash(seed*8171+i*93+j,n);
      d.box(line+1.3,v+end*2.42,1.57,.21,.125,h(43)<.2?P.old:P.kerb,.072);
      if (hash(seed+i*31,j)>=fill) continue;
      const [u,w] = d.where(line+1.19+h(2)*.22,v-end*(.04+h(3)*.23));
      const [a,b] = d.where(line+1.3,v), [c,e] = d.where(line+1.3,v+end);
      const yaw = Math.atan2(b-e,c-a)+.073*(h(4)-.5)+(h(5)<.76 ? 0 : Math.PI);
      cars.push([u,w,yaw,h(6),h(7),h(8)]);
    }
  }
}

export function housing(d) {
  if (!buildings.has(d)) buildings.set(d, {plots: parcels(), wards: [], homes: [[], [], []], trees: [], posts: [], ways: [], cars: [], roads: []});
  return buildings.get(d);
}

// The older quarters have narrow frontage, deep plots and long runs of
// low roofs. Divide neighbouring blocks in the same direction, rotating
// the rows at the next avenue. Side streets still reach the main grid.
export function terraces(d, lots, x0, z0, nx, nz, block, keep, seed, density) {
  const divided = new Set();
  const tin = [0x966555, 0xa19c92, 0xccbea8, 0x968b77, 0x677f8d, 0xb17265,
    0x81817a, 0x739189, 0xbcbdb5, 0x74574a, 0x949697, 0x8c5d56];
  const street = d.where(0, 0), along = d.where(1, 0);
  const turn = Math.atan2(street[1] - along[1], along[0] - street[0]);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const key = seed * 893 + 1943 * i + 71 * j;
    const district = seed * 211 + 71 * Math.floor(i / 4) + 599 * Math.floor(j / 3);
    const crowd = .61 * hash(district, 11) + .39 * hash(key, 59);
    if (crowd > density || !i || !j || i === nx - 1 || j === nz - 1) continue;
    divided.add(j * nx + i);
    const sideways = hash(district, 12) > .58;
    const count = block > 53 && hash(key, 8) < .63 ? 4 : 3;
    const spacing = (block - 10) / count;
    const mx = x0 + (i + .5) * block, mz = z0 + (j + .5) * block;
    for (const side of [-1, 1]) for (let k = 0; k < count; k++) {
      const h = n => hash(key + 613 * k + side, n);
      if (h(1) < .035 + .15 * crowd) continue;
      const l = spacing * (.71 + .19 * h(4));
      const distance = 6.4 + 4.1 * h(6);
      const w = Math.min(block * .5 - distance - 1, 9.2 + 10.3 * h(5));
      const offset = (k + .5 - count / 2) * spacing + .5 * (h(7) - .5);
      const depth = side * (.5 * block - distance - .5 * w);
      const x = mx + (sideways ? depth : offset), z = mz + (sideways ? offset : depth);
      const [wx, wz] = d.where(x, z);
      if (!keep(wx, wz) || d.taken(wx, wz, 1.5)) continue;
      const front = side * (.5 * w + distance);
      const outer = d.where(x + (sideways ? front : 0), z + (sideways ? 0 : front));
      if (!keep(...outer)) continue;
      let free = true;
      for (const a of [-.46, .46]) for (const b of [-.46, .46]) {
        const p = d.where(x + a * (sideways ? w : l), z + b * (sideways ? l : w));
        if (!keep(...p) || d.taken(...p, -.31)) free = false;
      }
      if (!free) continue;
      const yaw = sideways ? Math.PI / 2 : 0, tall = h(9) < .093;
      const kind = tall ? 2 : Number(h(10) < .43), height = tall ? 6.7 + 2.7 * h(12) : 3.04 + 1.51 * h(13);
      const door = driveway(d, lots, x, z, l, w, yaw, sideways ? front : block,
        sideways ? block : front, h, keep);
      if (!door) continue;
      d.claim(x, z, l, w, .66, yaw);
      const roof = tin[Math.floor(h(15) * tin.length)];
      lots.homes[kind].push([wx, wz, l, w, height, turn + yaw, roof, door]);
    }
  }
  return divided;
}

// The local cube is one eave high. In plan the roof projects slightly past
// its walls. Assign the gable ends to the plaster, the hips to the tin roof.
function house(kind) {
  const p = [], uv = [], surface = [], color = [], tone = [], index = [];
  function face(points, siding = 0, reverse = false) {
    const o = p.length / 3;
    for (const [x, y, z] of points) {
      p.push(x, y, z);
      const a = Math.abs(points[0][0] - points[1][0]) > .01;
      uv.push(siding === 1 ? x : a ? x : z, siding === 1 ? z : y);
      const gable = siding === 2 && points.length === 3;
      surface.push(gable ? 3 : siding === 0 && !a ? -1 : siding);
      const k = siding === 1 ? 1 : siding === 2 ? (gable ? .63 : .27) : .53 + .37 * y;
      color.push(k, k, k);
      tone.push(...(siding === 1 ? [.81, .68] : [.7, .55]));
    }
    for (let i = 2; i < points.length; i++)
      if (reverse) index.push(o, o + i, o + i - 1);
      else index.push(o, o + i - 1, o + i);
  }
  const a = kind === 2 ? .514 : .541, b = kind === 2 ? .527 : .573;
  for (const s of [1, -1]) {
    const z = .5 * s;
    face([[-.5, 0, z], [.5, 0, z], [.5, 1, z], [-.5, 1, z]], 0, s < 0);
    face([[z, 0, -.5], [z, 0, .5], [z, 1, .5], [z, 1, -.5]], 0, s > 0);
  }
  if (kind === 2) {
    face([[-a, 1, -b], [a, 1, -b], [a, 1, b], [-a, 1, b]], 1, true);
    // A stair bulkhead set against one side of the flat roof.
    const x0 = -.39, x1 = -.22, z0 = -.34, z1 = -.03, h = 1.19;
    for (const z of [z0, z1]) face([[x0, 1, z], [x1, 1, z], [x1, h, z], [x0, h, z]], 2, z === z0);
    for (const x of [x0, x1]) face([[x, 1, z0], [x, 1, z1], [x, h, z1], [x, h, z0]], 2, x === x1);
    face([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], 2, true);
  } else {
    const h = kind ? 1.48 : 1.58, ridge = kind ? .22 : a;
    for (const s of [1, -1]) {
      face([[-a, 1, b * s], [a, 1, b * s], [ridge, h, 0], [-ridge, h, 0]], 1, s < 0);
      face([[a * s, 1, -b], [a * s, 1, b], [ridge * s, h, 0]], kind ? 1 : 2, s > 0);
    }
  }
  // The underside of the overhang is in the shade, even looking up at
  // the projecting gable from a street just below it.
  face([[-a, 1, -b], [a, 1, -b], [a, 1, b], [-a, 1, b]], 2);
  const g = new THREE.BufferGeometry();
  for (const [name, data, n] of [['position', p, 3], ['color', color, 3], ['tone', tone, 2],
    ['wfPanel', surface, 1], ['wfLot', uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(data, n));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function finish(night, rain) {
  const shared = paintMaterial(), m = shared.clone();
  m.customProgramCacheKey = () => 'wf-homes';
  m.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.uniforms.wfDusk = night;
    shader.uniforms.wfAirRain = rain;
    shader.uniforms.wfHomeGrain = {value: seaTiles().grain};
    const both = 'varying vec2 wfRoom; varying vec2 wfStyle; varying vec4 wfFacade;\n';
    shader.vertexShader = 'attribute vec2 wfLot; attribute float wfPanel; attribute vec4 wfTiles; attribute vec3 wfEntrance;\n' +
      both + shader.vertexShader.replace('#include <color_vertex>', `
        #include <color_vertex>
        vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        float floors = max(1., floor(size.y / 3.4 + .3));
        float side = wfPanel < -.5 ? size.z : size.x;
        float bays = max(2., floor(.4 + side / 3.45));
        wfRoom = (wfLot + vec2(.5,0.)) * vec2(bays,floors);
        wfStyle = vec2(wfPanel, wfTiles.a);
        wfFacade = vec4((wfLot.x - wfEntrance.z) * side, wfLot.y * size.y,
          dot(normal.xz, wfEntrance.xy), side / bays);
        if (wfPanel == 1.) {
          vColor.rgb = wfTiles.rgb;
          wfRoom = wfLot * size.xz;
          wfFacade = vec4(abs(normal.x), normal.y, position.y, size.y);
        } else if (wfPanel == 2.) {
          // The stair bulkhead has its own walls and coping. Keep its
          // ceiling separate from the shaded underside of the eaves.
          wfRoom = vec2(abs(normal.x) > .5 ? position.z*size.z : position.x*size.x,
            normal.y > .5 ? position.z*size.z : (position.y-1.)*size.y);
          wfFacade = vec4(normal.y,position.y,0.,0.);
        } else if (wfPanel == 3.) {
          wfRoom = vec2(wfLot.x * size.z, (wfLot.y - 1.) * size.y);
        }`);
    shader.fragmentShader = 'uniform float wfDusk; uniform vec4 wfAirRain; uniform sampler2D wfHomeGrain;\n' + both +
      shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        if (wfSensor < .5) {
          vec2 aa = max(fwidth(wfRoom),vec2(.005));
          vec4 grain = texture2D(wfHomeGrain, wfRoom / 54. + wfStyle.y);
          if (wfStyle.x < .5) {
            // A door faces its driveway, even when the short gable wall
            // fronts the street. Keep the same bay on upper floors glazed.
            vec2 metres = wfFacade.xy;
            vec2 ma = max(fwidth(metres),vec2(.012));
            vec2 local = fract(wfRoom) - vec2(.5,.48);
            float detail = 1. - smoothstep(.08,.5,max(aa.x,aa.y));
            // Keep room choices attached to an address when culling
            // compacts the visible instances into a different order.
            vec2 address = floor(wfRoom)+vec2(7.,29.)*floor(255.*wfStyle.y+.5);
            float lot = textureLod(wfHomeGrain,(address+.5)/256.,0.).r;
            float doorBay = metres.x - local.x * wfFacade.w;
            float entry = step(.5,wfFacade.z) * (1. - step(1.,wfRoom.y));
            // Slide the inner jamb outward past the mailbox and the
            // awning's two wall brackets. Omit an unusably narrow bay.
            float halfPane = .248 * wfFacade.w;
            float inset = entry * max(0., 1.64 + halfPane - abs(doorBay));
            float span = max(.17, 1. - inset / (2. * halfPane));
            local.x = (local.x - sign(doorBay) * .5 * inset / wfFacade.w) / span;
            aa.x /= span;
            vec2 q = abs(local);
            float windows = step(.46,span);
            vec2 pane = 1. - smoothstep(vec2(.22,.19) - aa*.5, vec2(.22,.19) + aa*.5, q);
            vec2 jamb = 1. - smoothstep(vec2(.247,.213) - aa*.5, vec2(.247,.213) + aa*.5, q);
            float bars = (1. - smoothstep(.005,.018 + aa.x*.5,q.x)) * (1.-smoothstep(.015,.12,aa.x));
            float transom = (1. - smoothstep(.003,.013 + aa.y*.5,abs(local.y - .085))) * (1.-smoothstep(.012,.1,aa.y));
            float glaze = pane.x * pane.y * (1. - max(bars,transom) * detail) * windows;
            glaze = mix(.162,glaze,detail);
            float head = 1. - smoothstep(.73,1.,fract(wfRoom.y));
            float plinth = smoothstep(.14,.26,metres.y + .044 * grain.g);
            vec3 wall = diffuseColor.rgb * (.79 + .27 * grain.b + .12 * grain.r);
            wall *= mix(.92, (.49 + .51 * head) * (.48 + .52 * plinth), detail);
            vec3 trim = mix(vec3(.052,.043,.033), vec3(.57,.55,.48), smoothstep(.36,.53,wfStyle.y));
            // Sun-bleached reveals and the streaks left by the sills.
            float drip = (1. - smoothstep(.013,.044 + aa.x,abs(q.x - .219))) *
              smoothstep(.17,.225,-local.y) * smoothstep(-.45,-.26,local.y);
            float sill = 1. - smoothstep(.005,.024 + aa.y,abs(local.y + .226));
            wall *= 1. - detail * windows * ((.15+.16*wfAirRain.x) * drip + .43 * sill * jamb.x);
            // A continuous band below the windows picks up rain splash.
            // Grain stretches down the plaster but never across the door.
            vec4 render = texture2D(wfHomeGrain,metres/vec2(61.,483.)+wfStyle.y);
            float foot = 1.-smoothstep(.36,.43+.12*render.g+ma.y,metres.y);
            float stain = smoothstep(.53,.85,render.r) * (.32+.68*foot);
            wall *= 1.-detail*(.19*foot+.23*stain);
            wall *= 1. - wfAirRain.x * (.074 + .17 * (1. - plinth));
            trim *= .8 + .2 * smoothstep(-.02,.018,local.y) + .16 * grain.a;
            wall = mix(wall,trim,jamb.x * jamb.y * windows * detail);
            float tint = .043 + .096 * lot + .07 * smoothstep(-.1,.15,local.y);
            vec3 glass = vec3(.65,1.,1.14) * tint;
            if (detail > .01) {
              // A low view catches the sky in an upper pane. Some rooms
              // have a partially drawn blind or curtains behind the glass.
              vec3 up = (viewMatrix * vec4(0.,1.,0.,0.)).xyz;
              vec3 ray = isOrthographic ? vec3(0.,0.,-1.) : -normalize(vViewPosition);
              float sky = smoothstep(-.14,.27,dot(reflect(ray, normal),up) + .16*local.y);
              float edge = smoothstep(.034,.18,abs(local.x));
              float cloth = .69 + .28*grain.g + .09*sin(128.*local.x)*(1.-smoothstep(.004,.034,aa.x));
              float veil = (1.-smoothstep(-.04,.067,local.y)) * smoothstep(.45,.51,lot) * edge;
              glass = mix(glass,vec3(.21,.208,.174)*cloth,.63*veil*detail);
              float slats = .8 + .2 * sin(137.*local.y)*(1.-smoothstep(.006,.028,aa.y));
              float blind = step(.79,lot)*smoothstep(-.036,.01,local.y + 1.3*(lot-.9));
              glass = mix(glass,vec3(.219,.207,.187) * slats, blind * detail);
              glass += vec3(.034,.058,.084) * sky * detail * (1.-wfDusk);
            }
            // A projecting sill and recessed head stay recognizable after
            // the detailed window units drop out of the close view.
            float ledge = smoothstep(-.267,-.24,local.y)*(1.-smoothstep(-.231,-.205,local.y));
            float lip = (1.-smoothstep(.24,.291,q.x))*ledge*windows;
            wall = mix(wall,vec3(.47,.458,.409),lip*detail*(1.-smoothstep(.025,.1,aa.y)));
            float setback = smoothstep(.0,.075,min(.221-q.x,.193-q.y));
            glass *= mix(1.,.53+.47*setback,detail);
            wall = mix(wall,glass,glaze);
            vec2 threshold = vec2(abs(metres.x), metres.y);
            vec2 frame = 1. - smoothstep(vec2(.684,2.42) - ma*.5,vec2(.684,2.42) + ma*.5,threshold);
            vec2 leaf = 1. - smoothstep(vec2(.579,2.28) - ma*.5,vec2(.579,2.28) + ma*.5,threshold);
            float wood = .52 + .36 * grain.r + .12 * sin(metres.x * 39.)*(1.-smoothstep(.024,.094,ma.x));
            vec3 door = mix(vec3(.113,.061,.036),vec3(.068,.09,.089),wfStyle.y) * wood;
            vec2 panel = abs(threshold - vec2(.222,.738));
            vec2 raised = smoothstep(vec2(.14,.412)-ma,vec2(.156,.443)+ma,panel);
            vec2 bevel = smoothstep(vec2(.174,.45)-ma,vec2(.19,.479)+ma,panel);
            float panelEdge = max(raised.x,raised.y), outside = max(bevel.x,bevel.y);
            door *= 1.21 - .63*panelEdge + .45*outside;
            float window = smoothstep(1.3,1.37,metres.y) * (1. - smoothstep(2.,2.1,metres.y));
            door = mix(door,glass,window * (1. - smoothstep(.3,.38,threshold.x)));
            wall = mix(wall,mix(trim,door,leaf.x * leaf.y),frame.x * frame.y * entry * detail);
            diffuseColor.rgb = wall;
            float on = mix(.35,smoothstep(.53,.61,lot),detail);
            totalEmissiveRadiance += wfDusk * on * glaze * mix(vec3(.26,.16,.078),vec3(.19,.207,.219),smoothstep(.9,.96,lot));
          } else if (wfStyle.x < 1.5) {
            // Sheets run down each pitch. Allow one hip to turn the
            // corrugations and fade them out as their spacing shrinks.
            bool hip = wfFacade.x > .01;
            float across = hip ? wfRoom.y : wfRoom.x;
            float along = hip ? wfRoom.x : wfRoom.y;
            float cell = hip ? aa.y : aa.x;
            float rib = sin(across * 29.3) * (1. - smoothstep(.04,.21,cell));
            float seam = abs(fract(across * .98) - .5);
            float lap = (1. - smoothstep(.005,.029 + .5 * cell,seam)) * (1. - smoothstep(.08,.26,cell));
            float band = floor(across*.98+.5);
            float panel = textureLod(wfHomeGrain,(vec2(band,floor(wfStyle.y*255.))+.5)/256.,0.).b;
            float sheet = .93 + .22*(panel-.5)*(1.-smoothstep(.31,1.,cell));
            float wet = texture2D(wfHomeGrain, vec2(across/112.,along/910.) + wfStyle.y).r;
            float metal = sheet * (.86 + .13 * rib - .37 * lap + .31 * wet);
            vec4 aging = texture2D(wfHomeGrain,vec2(across,along)/vec2(83.,608.)+wfStyle.y);
            float flatRoof = .94 + .15*grain.r-.21*smoothstep(.48,.86,aging.a);
            float height = (wfFacade.z-1.)*wfFacade.w;
            float eave = smoothstep(.01,.18,height);
            float oxide = smoothstep(.64,.88,aging.r+.21*lap+.12*(1.-eave));
            diffuseColor.rgb *= mix(vec3(1.),vec3(.81,.56,.41),oxide*(1.-step(.999,wfFacade.y)));
            diffuseColor.rgb *= mix(metal * (.59 + .41 * eave), flatRoof,step(.999,wfFacade.y));
            diffuseColor.rgb *= .61 + .33 * wfStyle.y + .2 * grain.g;
            if (wfAirRain.x > .001) {
              // Streaks run down the sheets, pooling along seams. A
              // damp roof briefly reflects the sky at shallow angles.
              float damp = min(1., wfAirRain.x * (.58 + .62 * wet + .18 * lap));
              float flatTop = step(.999,wfFacade.y);
              diffuseColor.rgb *= 1. - damp * (.32 + .15 * flatTop);
              roughnessFactor = mix(roughnessFactor,.34 + .14 * grain.r,damp);
              vec3 sight = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
              float oblique = 1. - clamp(dot(sight,normal),0.,1.);
              float sparkle = .014 + .088 * oblique * oblique * (.81 + .21 * rib);
              vec3 sky = mix(vec3(.008,.013,.026),vec3(.242,.298,.368),wfAirRain.w);
              totalEmissiveRadiance += damp * sky * sparkle;
            }
          } else if (wfStyle.x < 2.5) {
            if (wfFacade.x > -.5) {
              float cap = smoothstep(1.168,1.18,wfFacade.y);
              float skirt = smoothstep(.0,.16,wfRoom.y);
              diffuseColor.rgb = mix(diffuseColor.rgb*2.35,vec3(.33,.354,.36),cap)
                * (.82+.31*grain.r)*mix(.61,1.,max(skirt,step(.5,wfFacade.x)));
            }
          } else if (wfStyle.x > 2.5) {
            // Narrow shiplap boards and a louvred gable vent.
            float detail = 1.-smoothstep(.04,.36,max(aa.x,aa.y));
            float lip = 1.-smoothstep(.021,.08+.27*aa.y,abs(wfRoom.y-.08));
            float board = 1.-smoothstep(.012,.029+aa.y,mod(wfRoom.y,.19));
            vec2 opening = abs(vec2(wfRoom.x,wfRoom.y-.81));
            vec2 vent = 1.-smoothstep(vec2(.432,.302)-aa,vec2(.463,.323)+aa,opening);
            vec2 fins = 1.-smoothstep(vec2(.377,.259)-aa,vec2(.405,.276)+aa,opening);
            float strip = .5+.5*cos(wfRoom.y*65.);
            vec3 louvre = mix(vec3(.274,.267,.238),vec3(.039+.082*strip),fins.x*fins.y);
            diffuseColor.rgb *= (.87+.21*grain.a)*(1.-detail*(.21*board+.18*lip));
            diffuseColor.rgb = mix(diffuseColor.rgb,louvre,detail*vent.x*vent.y);
          }
        }`);
  };
  return m;
}

// Finish the blocks after the main buildings and roads have been claimed.
// This keeps trees out of adjoining streets and the paved field itself.
export function neighbourhoods(group, sites, F, leaves, lights) {
  const height = F.elevation, ways = new Map(), cars = [], routes = [], walks = [];
  const lists = [[], [], []], trees = [];
  for (const d of sites) {
    const lots = buildings.get(d);
    if (!lots) continue;
    // A coastal town may run from a plateau down to a beach. Keep the
    // street surfaces level and instance the houses on their own terraces.
    const floor = lots.elevation ?? height;
    for (let k = 0; k < lists.length; k++) for (const h of lots.homes[k]) lists[k].push([...h, floor]);
    for (const [x, z, r] of lots.trees) {
      if (sites.some(b => b.taken(x, z, .29 * r))) continue;
      trees.push([x, floor, z, r]);
    }
    if (!ways.has(floor)) ways.set(floor, []);
    for (const road of lots.ways) ways.get(floor).push(road);
    serviceStreets(lots, ways.get(floor), sites);
    for (const {line, ...route} of lots.roads) {
      const points = line.map(([x, z, y = .112]) => [x, z, floor + y]);
      routes.push({...route, points});
    }
    for (const car of lots.cars) if (lots.plots.parking(car)) cars.push([...car, floor - height]);
    for (const car of lots.courtCars ?? []) cars.push([...car, floor - height]);
    const posts = lots.posts.filter(lots.plots.pole);
    if (lots.courtLamps) posts.push(...lots.courtLamps);
    streetLamps(F, sites, posts, lights, floor - height);
    districtWalks(lots, floor, walks, sites);
    buildings.delete(d);
  }
  woodland(group, [trees], leaves, true, true, 9800);
  for (const [floor, roads] of ways) streetSurface(group, roads, floor);
  residentialCars(group, cars, height, 3900);
  const m = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color();
  const material = finish(lights.night, fieldRain(group));
  let refs = 0;
  for (let k = 0; k < lists.length; k++) {
    const lots = lists[k];
    if (!lots.length) continue;
    const mesh = new THREE.InstancedMesh(house(k), material, lots.length);
    const tiles = new THREE.InstancedBufferAttribute(new Uint8Array(4 * lots.length), 4, true);
    mesh.geometry.setAttribute('wfTiles', tiles);
    // One byte can move a door by 14 cm on a long shopfront. The
    // projecting hinges and jambs need its actual position on the wall.
    const door = new THREE.InstancedBufferAttribute(new Int16Array(3 * lots.length), 3, true);
    mesh.geometry.setAttribute('wfEntrance', door);
    mesh.name = ['gable roofs', 'hip roofs', 'shop houses'][k];
    mesh.castShadow = mesh.receiveShadow = true;
    for (let i = 0; i < lots.length; i++) {
      const [x, z, l, w, h, yaw, roof, access, floor] = lots[i];
      door.setXYZ(i, ...access);
      m.makeRotationY(yaw).scale(scale.set(l, h, w)).setPosition(x, floor, z);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tint.setHex(plaster[Math.floor(hash(i, 12 + k) * plaster.length)]));
      tint.setHex(k === 2 ? P.roofFlat.color : roof);
      tiles.setXYZW(i, tint.r, tint.g, tint.b, hash(i, 15));
    }
    addBlocks(group, mesh, 240, 115);
    refs++;
    mesh.addEventListener('dispose', function release() {
      this.removeEventListener('dispose', release);
      if (!--refs) material.dispose();
    });
  }
  homeDetails(group,lists,lights);
  return {roads: routes, walks};
}
