// The passenger terminal, causeway and marina use the same working frames
// as the quay meshes. Return routes in the scene root frame so that parallel
// camera views of one district never share animated object transforms.
import {ISLAND_RISE} from './sanya-quays.js';
import {harbourPath, trip} from './harbour-path.js';

const GROUND = 3.02;

function frame([x,z], yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return ([u,v,h]) => [x + c*u + s*v, z - s*u + c*v, h];
}

export function passengerTrips(origin, length, yaw, end, grade) {
  const trips = [];
  const island = frame(origin,yaw);
  const bridge = frame(origin,Math.atan2(origin[1]-end[1],end[0]-origin[0]));
  const walk = (points,variant,phase,speed,pause) => {
    trips.push(trip(harbourPath(points.map(island)), {variant,phase,speed,pause}));
  };

  // One pedestrian on either raised pavement. Follow the actual slope
  // from the road builder, allowing for the kerb above the asphalt.
  for (const side of [-1,1]) {
    const path = harbourPath(grade.map(([x,h]) => bridge([x, 9.71*side, GROUND+h+.24])));
    trips.push(trip(path, {variant:3+side, phase:side < 0 ? .37 : .82,
      speed:side < 0 ? 1.18 : 1.34, pause:14}));
  }

  const hall = .30*length;
  const lobby = GROUND + ISLAND_RISE + .054;
  const entrance = harbourPath([[hall-116,32],[hall+116,32],[hall+116,88],[hall-116,88]]
    .map(island), {height:lobby, loop:true, radius:4.7});
  // Separate sides and equal strides within a stream keep faster
  // arrivals clear of slower ones, including at the corner columns.
  for (let i=0; i<8; i++) {
    const reverse = !!(i%2);
    trips.push(trip(entrance, {variant:i%6, phase:.034 + i*.125, reverse,
      side:reverse ? -.67 : .67, speed:reverse ? 1.25 : 1.47}));
  }
  for (const [v,variant,phase] of [[26.8,3,.36],[93.6,5,.15]]) {
    walk([[hall-99,v,lobby],[hall+99,v,lobby]],variant,phase,1.07,18);
  }

  const port = length*.42, quay = GROUND + .30;
  const along = (left,right,z,variant,phase,speed,rest) =>
    walk([[port+left,z,quay],[port+right,z,quay]],variant,phase,speed,rest);
  along(-147,145,170.44,6,.24,1.36,9);
  along(-134,137,158.15,7,.95,1.27,12);
  along(-66,53,162.24,1,.82,1.23,15);
  along(-130,-93,162.55,3,.45,1.12,11);
  along(84,132,162.81,5,.68,1.28,13);
  along(-98,-37,139.6,4,.26,1.01,13);
  along(-31,70,139.4,0,.74,1.2,17);
  along(-98,73,138.25,2,.12,1.38,8);

  // On the moored vessel, two clear walks separate the tiled pool
  // from the sun beds. The crew use the open end of the upper deck.
  for (const side of [-1,1]) {
    const x=port, y=GROUND+30;
    walk([[x-18,200+side*7.453,y],[x+29,200+side*7.453,y]],
      side<0 ? 4 : 3, side<0 ? .298 : .572,1.16,13);
    walk([[x-87,200+side*10.5,y],[x-35,200+side*10.5,y]],
      side<0 ? 1 : 0, side<0 ? .016 : .645,1.31,18);
  }

  // The two floating pontoons are at sea level with a short sloped
  // walkway down from the permanent dock.
  const marina = length*.49;
  const gallery = GROUND+.303;
  walk([[marina-57,-162.63,gallery],[marina+35,-162.63,gallery]],4,.305,1.16,11);
  walk([[marina-55,-163.649,gallery],[marina+36,-163.649,gallery]],2,.767,1.27,8);
  walk([[marina-49,-149.712,gallery],[marina+29,-149.712,gallery]],0,.614,1.183,16);
  for (const side of [-1,1]) {
    const x = marina + 78*side;
    walk([[x,-156.4,3.30],[x,-168.5,3.306],[x,-185.9,.805],[x,-186.36,.805]],
      side < 0 ? 6 : 3,side < 0 ? .043 : .772,side < 0 ? 1.13 : .98,8);
  }
  walk([[marina-122,-187.76,.805],[marina+121,-187.76,.805]],2,.327,1.25,12);
  walk([[marina,-190.2,.799],[marina,-253.6,.799]],7,.601,1.19,8);
  return trips;
}

// Return two independent sets. The roads on the mainland arrive with
// the first slice of scenery. The island and its bridge appear later.
export function cityRoutes(grades) {
  // Keep one interval across all intersections. The eastbound
  // service road and station approach cross between arrivals.
  const phase={105:4.25,109:3.25};
  const roads=[];
  const run=(name,seed,speed,lane,kind,start=0,end=undefined)=>{
    const {points,width}=grades[name];
    roads.push({seed,width,speed,lane,kind,period:17,phase:phase[seed],points:points.slice(start,end)});
  };
  // Finish before the cutting in the eastern hills and the terminal
  // barriers. The two lanes on a carriageway have different speeds.
  run('express',101,24.2,4.47,'car',0,-2);
  run('express',102,19.2,9.56,undefined,0,-2);
  run('bay',103,13.8,4.16,'car',0,-2);
  run('bay',104,10.2,8.92,undefined,0,-2);
  run('station',105,12.5,4.14);
  run('airport',106,14.2,4.18,undefined,0,5);
  run('east',107,10.7,2.27,'car',0,-1);
  run('beach',108,10.3,2.07,'car',0,3);
  run('market',109,9.3,2.21);
  run('civic',110,11.7,2.32);
  run('waterfront',111,10.1,3.12);
  run('headland',112,9.5,2.66);
  run('terraces',113,8.6,2.21,'car');
  run('western',114,11.1,2.36);
  run('orchards',115,12.3,2.53);
  run('gardens',116,10.4,3.05);
  run('fork',117,10.6,2.53);
  return roads;
}

export function islandRoutes(origin,length,yaw,end,grade) {
  const bridge=frame(origin,Math.atan2(origin[1]-end[1],end[0]-origin[0]));
  const island=frame(origin,yaw);
  const road=GROUND+.093, circle=road+ISLAND_RISE;
  const bank=Math.hypot(origin[0]-end[0],origin[1]-end[1])-14;
  const span=side=>grade.map(([x,h])=>bridge([x,side*6.29,GROUND+h]));
  const deck=([u,v])=>island([u,v,circle]);
  const approach=([u,v,h=circle])=>bridge([u,v,h]);
  const tip=length*.958, hall=length*.30;
  // Follow both turning circles. The mainland end crosses the wide
  // junction. The loop and the island's axial street meet tangentially.
  const line=[
    bridge([bank,-6.29,road]),...span(-1).reverse(),
    ...[[-15,-9.87],[-21,-11.7],[-27.2,-10.26],[-31.6,-5.7],[-32.2,-.1]].map(approach),
    ...[[33,10.62],[38,9.89],[45,8.87],
      [length*.14,-10.29],[length*.47,-10.29],[length*.566,35.71],
      [length*.925,35.71],[tip-13,27.1],[tip-5.3,28.91],[tip+5.3,28.91],
      [tip+12.91,21.32],[tip+12.91,10.68],[tip+5.3,3.09],[tip-5.3,3.09],
      [tip-12.91,10.68],[tip-14.2,18.5],[tip-18.7,21.45],
      [length*.925,30.29],[length*.566,30.29],[length*.47,-15.71],
      [length*.14,-15.71],[45,3.42],[38,4.47],[33,5.31]].map(deck),
    ...[[-26.1,10.88],[-20,11.6],[-14,9.41]].map(approach),
    ...span(1),bridge([bank,6.29,road]),
    ...[[2.57,6.29],[6.29,2.57],[6.29,-2.57],[2.57,-6.29]].map(([x,z])=>bridge([bank+x,z,road])),
  ];
  const loop=[[hall-134,19],[hall+134,19],[hall+134,103],[hall-134,103]].map(deck);
  return [
    {seed:121,width:3,speed:9.4,kind:'car',closed:true,points:line},
    {seed:122,width:9,speed:6.1,lane:1.92,kind:'van',closed:true,points:loop},
    {seed:123,width:9,speed:6.9,lane:1.92,kind:'car',closed:true,points:[...loop].reverse()},
  ];
}

// The two doors have independent brows and columns. Keep one shoulder
// clear of the rails on either side through the turns into the walks.
export function landingTrips(origin, yaw, stop) {
  const island=frame(origin,yaw), trips=[];
  const deck=GROUND+.404;
  for (let i=0;i<2;i++) {
    const door=i ? 15.4 : -19.536, ramp=i ? 12 : -12;
    const path=harbourPath([
      [door,7.537,GROUND+.99],[door,8.12,GROUND+.99],[door,9.934,deck],
      [door,14.4,deck],[ramp,14.4,deck],[ramp,44.022,deck],
    ].map(island), {radius:1.49});
    const lead=.23*stop+i*.3;
    trips.push(trip(path,{phase:.326+lead,speed:1.22,side:.415,variant:6+stop,pause:14}));
    trips.push(trip(path,{phase:.175+lead,speed:1.08,side:-.415,variant:(2*i+stop)%6,pause:19}));
    const x=i ? 31.7 : -30.72;
    const wait=harbourPath([[x,13.25,deck],[door+(i ? 2 : -2),13.25,deck]].map(island));
    trips.push(trip(wait,{phase:.875+lead,speed:1.01,variant:(i+stop+3)%6,pause:9}));
  }
  return trips;
}

export function freightTrips(origin, yaw) {
  const toScene=frame(origin,yaw);
  const walks=[
    [-102,2,16.83,.16,6],[17,104,16.83,.44,7],[-52,34,21.64,.43,7],
    [-44,46,58.022,.24,7],[-28,17,73.924,.827,6],
    [-209,-189,82.55,.745,7],[-176,-133,82.55,.611,6],
    [130,155,80.13,.156,6],[172,212,80.302,.8,7]
  ];
  return walks.map(([a,b,z,phase,variant],i)=>{
    const y=GROUND+(z<25 ? .17 : .043);
    const path=harbourPath([[a,z,y],[b,z,y]].map(toScene));
    return trip(path,{phase,variant,speed:1.06+.08*(i%5),pause:7+(i%4)*2});
  });
}
