// A small village street circuit links the quays, the green and the
// houses. Side paths are narrow footways threaded through the palms.
import {P,paint,hash} from './target-works.js';
import {harbourPath,trip} from './harbour-path.js';
import {lantern} from './bank-trail.js';

const routes={
  waterfront:[5.3,[[-133,134],[-127,94],[-116,53],[-97,7],[-75,-32],[-48,-70],[-26,-97],[8,-129],[54,-168],[80,-187],[109,-199],[154,-212]]],
  crossing:[4.27,[[-200,-59],[-173,-10],[-128,42],[-116,53],[-72,87],[-63,106],[-51,137],[-42,168],[-53,186],[-22,246],[-14,260]]],
  ridge:[4.72,[[80,-187],[108,-142],[126,-116],[154,-79],[169,-59],[135,-30],[113,-19],[82,9],[47,30],[-3,69],[-47,106],[-63,106]]],
  tip:[2.93,[[108,-142],[160,-177],[179,-171],[182,-141],[194,-116],[219,-115],[238,-115]]],
  island:[2.37,[[160,-177],[174,-148],[188,-119],[195,-88],[169,-59]]],
  south:[3.34,[[-75,-32],[-23,5],[-5,19],[15,35],[36,65],[55,92],[71,120]]],
  side:[3.25,[[-127,94],[-123,114],[-98,143],[-76,171],[-53,186],[-8,163],[17,153],[59,134]]],
  spire:[3.01,[[80,-187],[64,-205],[25,-229],[-51,-277],[-133,-193],[-170,-185]]],
  arm:[2.12,[[-116,53],[-159,59],[-155,78]]],
  west:[1.91,[[-200,-59],[-215,-83],[-226,-115],[-220,-133]]],
  docks:[2.95,[[-200,-59],[-187,-65],[-143,-19],[-109,11],[-97,7]]],
  sport:[2.36,[[-48,-70],[-8,-82],[34,-93],[66,-91],[98,-98],[133,-80],[154,-79]]],
  pitch:[1.9,[[98,-98],[126,-116]]],
  westpitch:[1.89,[[-5,19],[0,-16],[38,-69],[57,-90]]],
  school:[2.14,[[15,35],[47,30],[82,66],[71,120]]],
  eastend:[1.98,[[108,-142],[82,-115],[66,-91]]],
  shore:[2,[[135,-30],[118,4],[145,40]]],
  upper:[2.07,[[-53,186],[-80,202],[-110,192],[-137,177]]],
  foot:[1.8,[[33,150],[41,171],[19,216],[3,227],[-16,239],[-22,246]]],
  way:[1.7,[[-72,87],[-98,143]]],
  cliff:[1.8,[[47,30],[68,58],[78,80],[55,92]]],
  footpath:[1.6,[[-26,-97],[11,-96],[34,-93]]],
  foothill:[2.11,[[109,-199],[118,-184],[160,-177]]],
  bench:[1.89,[[98,-98],[98,-89]]],
};

const wash=paint(0xaf9f84,P.gravel), gutter=paint(0x887c6c,P.old);
const sand=paint(0x968569,P.graded), street=paint(0xa69d8e,P.old);

// Build the concrete a slab at a time. The gutters sit just outside
// the driving line. Gravel lanes have a smaller margin of worn earth.
function pave(d,line,width) {
  const road=width>=4, border=road ? .61 : .33;
  const material=road ? street : width>2.5 ? wash : sand;
  const n=Math.max(1,Math.ceil(line.length/5.3));
  let a=line.at(0);
  for (let i=1;i<=n;i++) {
    const b=line.at(i*line.length/n), length=Math.hypot(b.x-a.x,b.z-a.z);
    const yaw=Math.atan2(a.z-b.z,b.x-a.x);
    const x=(a.x+b.x)*.5, z=(a.z+b.z)*.5;
    const u=Math.sin(yaw),v=Math.cos(yaw);
    d.claim(x,z,length,width,.6,yaw);
    d.plate(x,z,length+.04,width+border,gutter,.021,yaw);
    d.plate(x,z,length+.04,width,material,.04,yaw);
    if (i<n) {
      d.spot(b.x,b.z,(width+border)*.5,gutter,.021);
      d.spot(b.x,b.z,width*.5,material,.04);
    }
    if (road && i%3===0) {
      d.plate(x,z,.063,width,gutter,.051,yaw);
      for (const s of [-1,1]) {
        const q=width*.53*s;
        d.plate(x+u*q,z+v*q,1.07,.214,P.dark,.042,yaw);
      }
    }
    if (hash(i,width*20)<.62) {
      const f=(hash(i,16)-.5)*width*.7;
      d.stain('rut',x+u*f,z+v*f,length*.82,width*.18,yaw,true,.057);
    }
    a=b;
  }
}

function walk(trips,path,variant,speed,phase,side=0) {
  trips.push(trip(path,{variant,speed,phase,side,pause:12}));
}

export function streets(d,trips) {
  const paved={};
  const height=2.89;
  for (const [name,[width,points]] of Object.entries(routes)) {
    const path=harbourPath(points,{height,radius:width>=4 ? 5.61 : 2.9});
    pave(d,path,width);
    paved[name]=path;
  }
  // The runabout comes back by the houses. There is no traffic on
  // the garden paths or across the field of play.
  const lap=[...routes.waterfront[1].slice(2,9),...routes.ridge[1],[-72,87]];
  const loop=harbourPath(lap,{height,radius:5.61,loop:true});
  trips.push(trip(loop,{kind:'van',variant:2,speed:3.05,phase:.48}));
  walk(trips,paved.waterfront,1,1.43,.45,1.78);
  walk(trips,paved.waterfront,5,1.3,.19,-1.71);
  walk(trips,paved.ridge,2,1.38,.24,1.7);
  walk(trips,paved.ridge,3,1.04,.84,-1.71);
  walk(trips,paved.spire,6,1.1,.44,.47);
  walk(trips,paved.sport,0,1.13,.19);
  walk(trips,paved.island,4,1.36,.07);
  walk(trips,paved.side,3,1.12,.71);
  walk(trips,paved.south,2,1.18,.21);
  walk(trips,paved.docks,7,1.11,.31);
  walk(trips,paved.upper,4,1.2,.1);
  walk(trips,paved.shore,5,1.23,.44);
  return ()=>{
    for (const [name,[width]] of Object.entries(routes)) {
      const path=paved[name], road=width>=4;
      const n=Math.ceil(path.length/(road?33:46));
      for (let i=0;i<n;i++) {
        const s=(i+.5)*path.length/n;
        for (const side of [1,-1]) {
          const {x,z,yaw}=path.at(s,{},side*(width*.5+1.17));
          if (d.taken(x,z,.38)) continue;
          lantern(d,x,z,yaw+(side===1?Math.PI:0),road);
          break;
        }
      }
    }
  };
}

// The short walks meet the street below its kerb. A layer of sand
// remains visible between the slabs, and fills in where a slab is lost.
export function frontWalk(d,door,join,width,seed) {
  const route=[...door];
  for (let i=0;i<join.length;i+=2) route.push([join[i],join[i+1]]);
  for (let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [u,v]=route[i];
    const len=Math.hypot(u-x,v-z), yaw=Math.atan2(z-v,u-x);
    const n=Math.max(1,Math.round(len/1.12));
    d.claim(.5*(x+u),.5*(z+v),len,width,.29,yaw);
    d.line(x,z,u,v,width+.132,sand,.008);
    if (i>1) d.spot(x,z,width*.54,sand,.008);
    for (let j=0;j<n;j++) {
      const s=(j+.5)/n, wear=hash(j+21*i,seed);
      if (j>1 && wear>.81) continue;
      const material=wear>.44 ? wash : wear<.3 ? P.gravel : street;
      d.plate(x+(u-x)*s,z+(v-z)*s,len/n-.071,width*(.95+.05*wear),material,
        .013+.006*wear,yaw+.047*(wear-.5));
    }
  }
}
