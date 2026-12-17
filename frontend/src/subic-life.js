// Light freight traffic follows the same three ramps as the pavements.
// Widths are clear lane widths including both directions. Travel follows
// a shared dispatch interval so that gaps at junctions survive a rewind.
import {runway} from './subic-coast.js';
import {westStreets} from './subic-routes.js';
import {townLife} from './town-life.js';
import {draft} from './target-works.js';
import {avenueLights, vergeLights} from './avenue-lights.js';

const floor=3.093, deck=3.91;

export function westRoutes() {
  const roads=westStreets.map(({width,path},i)=>({
    seed:i+1,width,speed:width>=9 ? 12 : width>=8 ? 10 : 8,
    kind:width<=7 ? 'car' : undefined,
    points:path.map(([x,z])=>[x,z,floor])
  }));
  const through=(index,...points)=>{
    roads[index].points.pop();
    roads[index].points.push(...points.map(([x,z,h])=>[x,z,h??deck]));
  };
  through(0,[-1445,69,3.08],[-1429,69,3.88],[-1423,69],[330,69]);
  through(1,[-634,-287,3.08],[-634,-274,3.88],[-634,-270],[-634,-235]);
  through(2,[-550,302,3.08],[-550,289,3.88],[-550,285],[-550,227]);
  const yard=(width,...points)=>roads.push({
    seed:roads.length+1,width,speed:width>9 ? 7.8 : 6.8,
    points:points.map(([x,z])=>[x,z,deck])
  });
  yard(8,[-1336,227],[-1336,-214],[-1163,-214]);
  yard(8,[-1163,-235],[-278,-235]);
  yard(9,[-1336,-92],[-278,-92]);
  yard(9,[-1336,227],[-166,227]);
  yard(9,[-278,69],[-278,-222],[-196,-272],[-122,-307],[174,-307],[174,-553]);
  yard(8,[-166,-44],[-166,361],[-145,397],[-109,406],[53,406],[330,406]);
  yard(11,[330,-44],[330,761],[53,761],[53,406]);
  yard(8,[53,518],[330,518]);
  yard(8,[53,631],[330,631]);
  yard(8,[-278,-44],[330,-44]);
  yard(8,[-30,-44],[-30,69]);
  for(let i=0;i<5;i++) {
    const x=-1163+177*i;
    yard(8,[x,-235],[x,227]);
  }
  // Keep the heavier deliveries on the straight, wider roads.
  for (const i of [25,27,29,34,37]) roads[i-1].kind='truck';
  const phase={2:7.25,3:7,4:0,25:13.5,28:12.5,34:2.75,36:15,38:15.25};
  return roads.map(r=>({...r,period:24,phase:phase[r.seed]}));
}

// The two dock roads run partly on the apron. Ease the tyres over
// the short step between the blacktop and the top of the raised quay.
// Wheel heights come from their own contact points at the angled joins.
const ramp=u=>Math.min(1,Math.max(0,.5+u/2.45));
export function eastRoutes(streets,docks) {
  for (const street of streets) {
    if (street.seed===315) {
      const quay=(x,z)=>Math.min(711.8-x,z+1063.4);
      street.surface=(x,z)=>3.113+.141*ramp(quay(x,z));
    }
    if (street.seed===316) {
      const quay=(x,z)=>Math.min(1168.4-x,z+150.5);
      street.surface=(x,z)=>3.113+.121*ramp(quay(x,z));
    }
    if (street.surface) for (const p of street.points) p[2]=street.surface(p[0],p[1]);
  }
  // The innermost service street has a tight turn by the pier.
  docks[0].kind='van';
  // At the junction two roads share the same first hundred metres.
  // Start the depot shuttle at its side of the fork.
  docks.at(-1).points[0]=[637,-1310,3.113];
  const phase={302:1,303:12.25,305:.25,315:3.25,320:0,406:3.75};
  return streets.concat(docks,airportRoutes()).map(r=>({...r,period:17,phase:phase[r.seed]}));
}

// Small courtesy vans circle the terminal. Two separate haul routes
// follow the freight quay and its raised ramp behind the field.
function airportRoutes() {
  const roads=[];
  const add=(seed,kind,width,speed,pts,closed=false,y=3.113)=>{
    roads.push({seed,kind,width,speed,closed,points:pts.map(([u,v])=>[...runway.at(u,v),y])});
  };
  add(401,'van',11,6.8,[[-914,504],[-898,462],[-843,438],[-380,438],
    [-308,461],[-279,501],[-305,545],[-841,545],[-894,531]],true);
  add(402,'van',9,5.91,[[-1061,337],[-201,337]],false,3.13);
  add(403,'car',8,8.8,[[264,490],[262,403],[289,346],[822,346],[885,375],[932,481]]);
  add(404,'car',7.3,9.2,[[-1450,-97],[-566,-98],[360,-104],[1246,-112],
    [1488,-81],[1530,-20],[1540,108],[1667,220]]);
  const c=Math.cos(.143),s=Math.sin(.143);
  const freight=points=>points.map(([x,z])=>[-835+c*x+s*z,-616-s*x+c*z]);
  add(405,'truck',12,6.21,freight([[-237,-352],[252,-352],[252,339],[-237,339]]),true,3.273);
  add(406,'van',12,7.26,freight([[64,-352],[64,339]]),false,3.273);
  add(407,'truck',12,7.12,freight([[-237,259],[252,259]]),false,3.273);
  return roads;
}

// The same roadside furniture serves the two districts. Contents
// are in scene coordinates, not relative to the local light group.
export function bayColumns(group,lights,roads,ground,elevation) {
  const clear=draft(), posts=[];
  for(const {width,points} of roads) for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1], [u,v]=points[i];
    clear.claim((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+width,width,.38,Math.atan2(z-v,u-x));
  }
  const relative={
    pool:lights.pool,
    bulb:(x,z,kind,size,h)=>lights.bulb(x,z,kind,size,h-elevation)
  };
  for(const {width,points,seed} of roads) {
    if(width<8 || seed>=400) continue;
    for(let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i], y=a[2];
      if (Math.abs(y-b[2])>.001 || y>4) continue;
      const available=(x,z)=>!clear.taken(x,z)&&Math.abs(ground.heightAt(x,z)-y)<.2;
      vergeLights(posts,relative,[a,b],width,available,{floor:y,spacing:width>11 ? 34 : 44});
    }
  }
  avenueLights(group,posts);
}

export function bayLife(group,roads,walks) {
  const traffic=townLife(group,{roads,walks});
  const before=group.userData.animate;
  group.userData.animate=(t,observed)=>{
    before(t,observed);
    traffic.update(t,observed);
  };
  return traffic;
}
