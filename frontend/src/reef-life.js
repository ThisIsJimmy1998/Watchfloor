// Workers, visitors and delivery vehicles around the island. Author
// positions in one shoreline frame. Only the host draws the traffic.
import {footpath,townLife} from './town-life.js';
import {outward} from './reef-plan.js';

export function islandRoutes(at=p=>p) {
  const roads=[];
  function road(seed,points,width,kind='car',height=2.716,speed=6.7) {
    roads.push({seed,kind,width,speed,period:31,phase:seed===3 ? 0 : undefined,
      points:points.map(([u,v,y=height])=>[...at([u,v]),y])});
  }
  road(1,[[-724,-226],[1498,-226]],8,'van',2.716,8.61);
  road(2,[[-683,-300],[360,-300]],7);
  road(3,[[820,-140],[1500,-140]],7,'van');
  road(4,[[-320,-371],[249,-371]],6);
  for (const [i,x] of [-320,70,360].entries())
    road(5+i,[[x,-371],[x,-226]],6);
  road(8,[[-640,-226],[-640,-51],[-320,-51],[-320,-226]],6);
  road(9,[[-640,-109],[-320,-109]],6);
  road(10,[[330,-226],[330,12],[590,12],[590,-226]],6);
  road(11,[[330,-156],[590,-156]],6);
  road(12,[[424,-226],[424,12]],6);
  road(13,[[1215,-226],[1215,-365],[1397,-365],[1397,-226]],6);
  road(14,[[1335,-226],[1335,-38],[1490,-38],[1490,-140]],6.48);
  road(15,[[529,-379],[529,-297],[726,-297]],7,'car');
  // Outer street, courtyards, the long narrow shore road and the
  // settlement on the opposite headland. Keep clear of the flight line.
  // (these are laid out in the yards' frame, and run where each district stands)
  const yard=(seed,points,...rest)=>road(seed,outward(points),...rest);
  yard(16,[[-1326,292],[-195,292]],8,'truck',2.736,7.62);
  yard(17,[[-1326,459],[-195,459]],9,'van',2.736,7.57);
  yard(18,[[-1112,554],[-280,554]],6,'car',2.736);
  for (const [i,x] of [-1287,-1112,-937,-762,-587,-412].entries())
    yard(19+i,[[x,292],[x,459]],7,'van',2.736,6.1);
  yard(25,[[-195,292],[-195,558]],7,'van',2.736);
  yard(27,[[1410,247],[1410,368],[1490,448],[1614,449],[1672,392],[1672,243]],7,'car',2.745);
  yard(28,[[1410,354],[1672,354]],8,'van',2.745);
  return roads;
}

const shirts=[0xf5f3e9,0xe1dfbc,0x95c6bf,0xc49285,0x97afbd,0xbdb3b1];
const crew=[0xfbbe63,0xd3b975,0xb8cde9,0xe2a868,0xffe49b];
export function islandWalks(at=p=>p) {
  const walks=[];
  const walk=(points,count,height=2.68,uniform=false,width=.96,other={})=>{
    walks.push(footpath(points.map(at),{height,count,seed:walks.length+289,
      uniform,width,shirts:uniform?crew:shirts,...other}));
  };
  // Central neighbourhood, workshops and pedestrian courts.
  for(const [a,b] of [[-304,-59],[91,218],[242,312]])
    walk([[a,-313],[b,-313]],Math.ceil((b-a)/34));
  for(const x of [-298,-211,-131,-48]) walk([[x,-351],[x,-315]],2);
  for(const x of [-250,-170,-90]) walk([[x-29,-328],[x+29,-328]],3);
  for(const x of [462,531]) walk([[x-23,-172],[x+23,-172]],3);
  walk([[397,-146],[397,-80]],2);
  walk([[357,-75],[410,-75]],2);
  walk([[-615,-59],[-509,-59]],3);
  walk([[-449,-313],[-351,-313]],4);
  walk([[-697,-110],[-653,-110]],2);
  walk([[341,-181],[400,-181]],3);
  walk([[618,-12],[781,-12]],4);
  walk([[809,-135],[809,-22]],4);
  // A footway by each freight hall. No crossings on the haul roads.
  for(const x of [872,958,1044]) walk([[x-34,-151],[x+34,-151]],3,2.671,true);
  walk([[1110,-150],[1186,-150]],3,2.671,true);
  walk([[1270,-150],[1314,-150]],2,2.671,true);
  for(const x of [-1210,-1035,-860,-685,-510,-335]) {
    walk(outward([[x-54,313],[x+54,313]]),4,2.683,true);
    walk(outward([[x-48,371],[x+48,371]]),3,2.684,true);
  }
  // Two continuous paths around the sports field.
  for (const r of [22.7,25.1]) {
    const points=[];
    for (const s of [1,-1]) for (let i=0;i<=16;i++) {
      const a=(i/16-.5)*Math.PI;
      points.push([1408+s*(30+r*Math.cos(a)),-78+s*r*Math.sin(a)]);
    }
    walk(points,6,2.687,false,.52,{loop:true,radius:1.2,speed:1.6});
  }
  return walks;
}

export function islandLife(group,at,boats=[]) {
  for (const boat of boats) boat.rotation.order='YZX';
  const life=townLife(group,{roads:islandRoutes(at),walks:islandWalks(at),highDetail:9,capacity:45});
  const previous=group.userData.animate;
  group.userData.animate=(t,observed)=>{
    previous?.(t,observed);
    life.update(t,observed);
    // A few centimetres of movement at the spring lines. The sheltered
    // basin only feels a little of the swell outside the two moles.
    for (let i=0;i<boats.length;i++) {
      const boat=boats[i],{L,B}=boat.userData;
      const q=t*(.38+4/L)+2.83*i;
      boat.position.y=.021*Math.sin(q)+.007*Math.sin(1.946*q);
      boat.rotation.x=.046*Math.sin(q*.78)/B;
      boat.rotation.z=.034*Math.sin(q*1.31)/L;
    }
  };
  group.userData.disposeTraffic=life.dispose;
}
