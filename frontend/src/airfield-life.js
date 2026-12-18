// Service roads are part of the drawn airfield. The longer public routes
// come straight from its neighbourhoods and share their bridge profiles.
import {toSite} from './blue-bases.js';
import {connectRoads} from './airfield-path.js';
import {hash} from './target-works.js';
import {footpath} from './town-life.js';

const cotton = [0x72a9ae, 0xd8906c, 0xb4c9d2, 0xb8686a, 0xb5b8a2, 0x6b7d98,
  0xe3dbcc, 0xecd9ac, 0x788c78, 0x9a786d, 0xefeee3, 0x9c9eb2];
const tinted = [0,1];

// The service roads can go up a grade or cross the airfield. Place
// neighbours only on a level, continuous strip of the public pavement.
// Every path and its pauses are evaluated directly from watch time.
export function districtWalks({ways,plots,clear},floor,walks,sites) {
  function blocked(x,z,dx,dz,length,avenue) {
    // An avenue already has a claim over its full width. Only test
    // smaller side streets against the older building and road layout.
    if (!clear && avenue) return false;
    const steps = Math.ceil(length/2);
    for (let i=0; i<=steps; i++) {
      const a = x+dx*i*length/steps, b = z+dz*i*length/steps;
      if (clear && !clear(a,b)) return true;
      if (!avenue && sites.some(d=>d.taken(a,b,.63))) return true;
    }
    return false;
  }
  for (const [[x,z],[u,v],width,salt,kind,join] of ways) {
    if (kind < 1 || join) continue;
    const avenue = kind === 2;
    const seed = Math.floor(salt*0x100000000);
    if (hash(seed,14) > (avenue ? .187 : .061)) continue;
    const span = Math.hypot(u-x,v-z);
    if (span < 23) continue;
    const dx = (u-x)/span, dz = (v-z)/span;
    // On a through road leave space for vehicles to turn around.
    const margin = avenue ? 19.6 : 7.8;
    const start = margin + 4.7*hash(seed,89);
    const length = span-start-margin-4.7*hash(seed,93);
    if (length < 8) continue;
    const side = hash(seed,51)<.5 ? -1 : 1;
    for (const sign of [side,-side]) {
      const offset = sign*(width*.5+.54);
      const a = x+dx*start-dz*offset, b = z+dz*start+dx*offset;
      if (!plots.walkway(a+dx*length*.5,b+dz*length*.5,dx,dz,length)) continue;
      if (blocked(a,b,dx,dz,length,avenue)) continue;
      const color = hash(seed,72)<.53;
      walks.push(footpath([[a,b],[a+dx*length,b+dz*length]], {
        seed, height:floor+(avenue ? .112 : .095), width:.053,
        variants:color?tinted:undefined, shirts:color?cotton:undefined
      }));
      break;
    }
  }
}

// Equipment lanes run along the back of each stand. Confine the crews
// to those strips, leaving the taxiways and moving aircraft room. Paths
// below are in the same local frames as the stairs, vans and buildings.
export function fieldWalks(F,walks,yardOf,officePaths=[]) {
  for(const {points,route} of officePaths) {
    const color = hash(route,77)<.54;
    walks.push(footpath(points,{
      height:F.elevation+.081, seed:route, width:.19, radius:.77,
      speed:1.19, limit:.29, variants:color?tinted:undefined, shirts:color?cotton:undefined
    }));
  }
  const s = F.side;
  let seed = 7064;
  function at(u,v,sign=1) {
    return (points,y,publicWalk=false) => {
      const line = points.map(([x,z])=>toSite(F,[u+sign*x,v+sign*z]));
      // Adjacent travellers should have recognisably different clothing
      // and carried gear even in a short view of a single gate.
      const variant = publicWalk ? seed%6 : 6+seed%2;
      walks.push(footpath(line, {
        height:F.elevation+y,seed:seed++,width:.14,limit:.37,radius:.83,
        speed:publicWalk ? 1.27 : 1.36,
        variants:[variant], shirts:variant<2 ? cotton : undefined
      }));
    };
  }
  for (const [i,[x]] of F.stands.entries()) {
    const lane = at(x+s*14,F.apron.far-s*7,-s);
    if (i%2) lane([[-11,-2.75],[-3,-2.53],[5.43,-2.81],[5.64,1.46]],.309);
    else lane([[-11,2.01],[4.8,2.24],[5.36,-1.54]],.309);
  }
  for (const dir of [-1,1]) {
    const {u,v,guam,luzon} = yardOf(F,dir);
    const yard = at(u,v,s);
    if (guam) {
      yard([[-3,22.27],[9,20.27],[32,21.1],[49,19.32]],.106);
      yard([[-96,16.45],[-91,19.42],[-79,20.17]],.106);
      yard([[73,8.42],[98,8.28]],.073);
    } else {
      yard([[81,10.84],[99,11.07],[107,10.88]],.08);
      yard([[61,9.93],[45,9.39],[30,9.98]],.073);
      if (luzon) {
        yard([[-17,14.13],[-8,14.79],[6,14.23]],.106);
        yard([[-14,20.44],[-1,20.62],[3,16.66]],.106);
      } else {
        // The raised platform under the three scalloped roof bays.
        const gates = at(u-13,v);
        gates([[-29,11.15],[-14,11.15],[-5,11.33],[2,11.25]],.346,true);
        gates([[4,11.55],[16,11.54],[29,11.14]],.346,true);
        for (const offset of [-21,0,21]) {
          const checkIn = at(u-13+offset,v);
          checkIn([[-4.48,14.55],[-.16,14.81],[4.18,14.68],[4.17,12.55]],.346,true);
        }
        yard([[-44,18.9],[-38,18.9],[-28,18.84],[-23,18.36]],.073);
      }
    }
  }
  if (F.civil) {
    // The longer covered departures frontage faces the parking court.
    const forecourt = at(-440,F.civil.apron.far-104);
    for (let i=-2;i<=2;i++) {
      const x = i*50;
      forecourt([[x-21,2.21],[x-3,1.85],[x+3,1.87],[x+18,2.18]],.052,true);
      forecourt([[x-16,-2.94],[x-1,-2.56],[x+21,-3.13]],.052,true);
    }
  }
}

// A camera on an outlying street can be looking away from the field.
// Keep the observation bound independent of map scale and chart extent.
export function activityRange(roads,walks) {
  let radius = 0;
  for (const {points,width} of roads) for (const [x,z] of points)
    radius = Math.max(radius,Math.hypot(x,z)+width+5);
  for (const {path,pad} of walks)
    radius = Math.max(radius,Math.hypot(path.x,path.z)+path.reach+pad);
  return radius;
}

// Author the service circuits to clear the largest vehicle they carry.
// A few of the trips belong to staff cars on the same one-way circuit.
const shifts = ['van','car','van','car','car','van','van','car','van'];
function circuits(F) {
  const loop = (seed,a,b,u,v,width,kind='van') => {
    // On the narrow service loop a van needs the wider outside turn.
    const corners = width<6 ? [[a,b],[a,v],[u,v],[u,b]] : [[a,b],[u,b],[u,v],[a,v]];
    const points = corners.map(p=>[...toSite(F,p), F.elevation+.052]);
    return {points,width,seed,kind,closed:true,speed:kind==='van'?8.3:6.85,
      fleet:kind==='van'?shifts:undefined,lane:Math.min(width*.21,1.45)};
  };
  switch (F.id) {
    case 'ANDERSEN': return [
      loop(101,-1700,1090,1300,1800,7),
      loop(102,-1100,2360,700,3230,6,'car')];
    case 'BASA': return [loop(201,-1000,-520,800,-800,6)];
    case 'BAUTISTA': return [
      loop(301,-600,500,740,770,5),
      loop(302,-700,-470,-180,F.civil.apron.far-112,7,'car')];
  }
  return [];
}

// The parking and housing generator also sees the older roads, which
// were laid out by hand before the residential streets were subdivided.
export function reserveCircuits(F,plots) {
  for (const {points,width} of circuits(F))
    points.forEach((a,i)=>plots.street(a,points[(i+1)%points.length],width));
}

// A shared headway keeps the same crossing slots throughout the day.
// Delay the busier junctions so opposing streams alternate. Times are
// in seconds, keyed to the road seeds used by the village layouts.
const departures = {713:8, 721:27.75, 725:8.75, 727:11.25, 891:2.25, 897:7.25};
export function fieldRoutes(F,segments) {
  const roads = connectRoads(segments).filter(r => F.id !== 'BASA' || r.seed !== 132).map(road => {
    const {seed,width} = road;
    let {points} = road;
    // Turn on the town side of the closed gateways. Short yard links
    // are service access only and have no room for a civilian turnaround.
    if (F.id==='BASA' && (seed===113 || seed===131)) points=points.slice(0,-1);
    if (F.id==='BASA' && seed===114) points=points.slice(1);
    return {...road,points,
      speed:width>=9 ? 13.2 : width>=7.5 ? 10.6 : 8.8,
      kind:width>=8.35 ? undefined : 'car'};
  });
  return [...circuits(F),...roads].map(road=>({
    ...road,period:33,phase:departures[road.seed]
  }));
}
