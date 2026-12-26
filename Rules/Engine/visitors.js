// Presentation only. The original trafficAt call owns every runway time,
// type, diversion, alert launch and airborne pose, including on rewind.
import {trafficAt} from './src/blue-traffic.js';
import {fieldOf} from './src/blue-bases.js';
import {pathOf} from './src/blue-flight.js';

// Each half runs from a threshold link to a common stop. Follow the
// surveyed taxiways in FlightWorld.cpp. Puerto Princesa uses the turn
// pad and backtracks along the runway.
const lanes={
  BASA:[
    [[38,0],[34,-253],[44,-282],[80,-306],[101,-311],[948,-311],[1654,-307],[1820,-311],[1850,-334],[1887,-334]],
    [[2562,0],[2559,-253],[2543,-286],[2513,-311],[2061,-311],[1960,-311],[1924,-334],[1887,-334]],
  ],
  BAUTISTA:[
    [[20,0],[-17,-26],[-18,-149],[7,-178],[586,-180],[586,-22],[618,0],[867,0],[969,98],[1050,100],[1082,100]],
    [[2553,0],[2560,-38],[2530,-56],[2453,-54],[2347,0],[1207,0],[1121,89],[1100,100],[1082,100]],
  ],
  ANDERSEN:[
    [[-150,0],[-152,143],[-117,214],[-31,265],[4,276],[570,277],[621,337],[703,337]],
    [[3532,0],[3531,211],[3509,256],[3444,276],[2139,274],[1547,274],[842,276],[785,337],[703,337]],
  ]
};

// Alert aircraft start near the active threshold. Keep the shorter taxi
// interval clear of the ordinary visitor's stand.
const alertLanes={
  BASA:[
    [...lanes.BASA[0].slice(0,4),[307,-311],[365,-359]],
    [...lanes.BASA[1].slice(0,4),[2340,-311],[2295,-359]],
  ],
  BAUTISTA:[
    [...lanes.BAUTISTA[0].slice(0,4),[429,-178],[470,-214]],
    [...lanes.BAUTISTA[1].slice(0,5),[1470,0],[1380,-86],[1346,-104],[1250,-104],[1244,-146]],
  ],
  ANDERSEN:[
    [...lanes.ANDERSEN[0].slice(0,5),[123,277],[163,342]],
    [...lanes.ANDERSEN[1].slice(0,4),[3058,275],[2998,344]],
  ],
};

// Match blue-traffic.js's 12-sample taxi curves and their arc length.
export function taxiPath(points) {
  const curve=[points[0]];
  for(let i=1;i<points.length-1;i++) {
    const [u,v]=points[i];
    const tangent=([x,y])=>{
      const gain=Math.min(.46,30/Math.hypot(x-u,y-v));
      return [(x-u)*gain,(y-v)*gain];
    };
    const [a,b]=tangent(points[i-1]),[c,d]=tangent(points[i+1]);
    for(let j=0;j<=12;j++){
      const p=(1-j/12)**2,q=(j/12)**2;
      curve.push([u+p*a+q*c,v+p*b+q*d]);
    }
  }
  return pathOf([...curve,points.at(-1)]);
}

const routes=new Map();
function route(field,low,arriving,alert) {
  const key=[field.id,low,arriving,alert].join('/');
  if(routes.has(key)) return routes.get(key);
  const runway=field.runways[0], edge=low?0:-1;
  const link=field.links.at(edge)-runway.a, throat=field.throats.at(edge)-runway.a;
  const taxi=field.taxiway-runway.v,lane=field.lane-runway.v;
  const end=[link+(low?1:-1)*(arriving?125:75),0];
  const original=[end,[link,0],[link,taxi],[throat,taxi],[throat,lane]];
  if(!alert) original.push([(field.throats[0]+field.throats.at(-1))/2-runway.a,lane]);
  const points=(alert?alertLanes:lanes)[field.id][low?0:1];
  const native=taxiPath([end,...points]);
  const result={native,length:taxiPath(original).length};
  routes.set(key,result);
  return result;
}

function ground(field,a,t) {
  const arriving=a.phase==='taxi-in',low=(a.runway===field.runways[0].low)!==arriving;
  const {native,length}=route(field,low,arriving,a.id.startsWith('RESPONSE-'));
  // Measure from the runway end of the route. The first visitor has
  // already left its stand before watch time zero.
  const seconds=arriving?t-a.movement.exit:a.movement.roll-2-t;
  const d=a.phase==='parked'?length:
    a.speed<11 && (arriving || seconds>12)?length-6*a.speed**2/11:
    arriving?11*seconds:seconds<12?11*seconds**2/24:11*(seconds-6);
  const pose=native.pose(native.length*Math.min(1,Math.max(0,d/length)),12);
  return {x:pose.x,y:pose.z,yaw:pose.way*180/Math.PI+(arriving?0:180)};
}

export function lightOffset(id) {
  let value=0;
  for(let i=0;i<id.length;i++) value=Math.imul(value^id.charCodeAt(i),16777619);
  return ((value>>>0)%1200)/1000;
}

export function visitors(world,sim,t,base) {
  const field=fieldOf(base);
  if(!field || !lanes[field.id]) return [];
  const runway=field.runways[0];
  return trafficAt(world,sim,t,field.id).map(a=>{
    const {id,type,pitch,bank,gear,phase,agl,speed}=a;
    const pose=['taxi','taxi-in','parked'].includes(phase) ? ground(field,a,t) :
      {x:a.u-runway.a,y:a.v-runway.v,yaw:a.heading-field.bearing};
    return {id,type,phase,...pose,pitch,bank,gear,agl,speed,offset:lightOffset(id)};
  });
}
