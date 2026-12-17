// Local people share the same airport, depot, and wharf elevations
// as the static scenery. Routes stop at road edges and berth limits.
import {footpath} from './town-life.js';
import {hash} from './target-works.js';
import {runway} from './subic-coast.js';

const shirts=[0xf6eee2,0xf2d793,0xe1d3b5,0xadd1e6,0xd3efe5,0xf1e3ec];
const workers=[0xeecc6f,0xe6ae61,0xc5d977,0xe4dbbf];

function crowd(walks,seed) {
  return (points,height,count,uniform=false,width=1.1)=>{
    walks.push(footpath(points,{seed:seed++,height,count,uniform,width,
      shirts:uniform ? workers : shirts}));
  };
}

export function westWalks() {
  const walks=[], add=crowd(walks,612);
  // Painted aisle between the truck fronts and the pallet bays.
  for(let i=0;i<6;i++) for(let j=0;j<3;j++) {
    const x=-1250+i*177, z=-179+j*166;
    const half=41+25*hash(i,j);
    add([[x-half,z+47],[x+half,z+47]],3.847,1+(i+j)%3,true);
  }
  for(let i=0;i<5;i++) {
    const z=114+i*63;
    add([[-116,z+36],[292,z+36]],3.884,2+i%3,true);
    add([[-141,z-15],[-141,z+23]],3.82,1,true);
  }
  // Walk beside the crane tracks, clear of the trolley path.
  add([[388,-27],[388,396]],3.849,9,true);
  add([[-158,-56],[339,-56]],3.808,8,true);
  add([[-273,165],[-205,165]],3.856,5,false,.53);
  add([[127,1],[219,1]],3.817,4);
  add([[-1321,240],[-702,240]],3.822,6,true);
  add([[-1309,-221],[-1182,-221]],3.809,3,true);
  add([[-1265,-241],[-1190,-241]],3.818,2,true);
  for(let i=0;i<3;i++) {
    const z=466+i*113;
    add([[120,z-40.7],[292,z-40.7]],3.864,3,true);
    add([[301,z-36],[301,z+31]],3.816,1,true);
  }
  add([[-81,473],[21,473],[21,452]],3.834,4,true);
  add([[171,771],[305,771]],3.809,3,true);
  add([[166.8,-321],[166.8,-536]],3.815,2,true,.64);
  add([[154,-320],[-87,-320]],3.815,3,true);
  // Short trips between the mill entrances, outside the loading lanes.
  add([[-1544,-94],[-1544,44]],3.04,3);
  add([[-1571,173],[-1523,173]],3.04,2);
  add([[-1495,161],[-1495,238]],3.04,1);
  return walks;
}

function bridgeWalks(add,links) {
  for(const {over,at,ux,uz,width} of links) if(over) {
    const {half,t,ramp}=over;
    // Stay between the kerb and the lamp standards. Leave room for
    // the short landing posts at the foot of each ramp.
    for(const side of [-1,1]) {
      const d=side*(width/2+.48);
      const path=[[-half-ramp,.093],[-half,4.775],[half,4.775],[half+ramp,.093]]
        .map(([u,y])=>{
          const [x,z]=at(t+u);
          return [x-uz*d,z+ux*d,3.02+y+.244];
        });
      add(path,0,1+Math.floor(hash(t,side)*4),false,.166);
    }
  }
}

function terminalWalks(add) {
  const corridor=(v,start,end,n,y=.086,uniform=false,width=1.4)=>{
    add([runway.at(start,v),runway.at(end,v)],3.02+y,n,uniform,width);
  };
  corridor(428,-807,-391,31);
  corridor(422.43,-710,-500,21);
  corridor(417,-808,-719,8,.12);
  corridor(417,-489,-401,7,.12);
  corridor(360,-806,-427,12,.09,true);
  for(let i=0;i<4;i++){
    const x=-788+i*122;
    corridor(464,x-35,x+32,2+i,.08);
  }
  for(let i=0;i<5;i++) {
    const x=329+117*i;
    corridor(335,x-38,x+39,1+i%3,.062,true);
  }
}

function marinaWalks(add) {
  // The timber fingers float lower than the head pier and the quays.
  add([[-138,-910.49],[129,-910.49]],.878,11,false,.62);
  for(let i=0;i<6;i++) {
    const x=-111+i*49;
    add([[x,-904],[x,-787]],.736,2+i%2);
  }
  for(const [x,length] of [[476,203],[615,169]]) {
    const c=Math.cos(.374),s=Math.sin(.374);
    const reach=(u,v)=>[x+c*u-s*v,-1021+s*u+c*v];
    add([reach(-6,0),reach(-6,length-17)],3.442,11,false,1.76);
    add([reach(2,2),reach(2,length*.45),reach(11.85,length*.45)],3.474,7);
  }
  add([[-171,-930],[-171,-708]],3.22,11);
  add([[-148,-695],[8,-695]],3.22,7);
  add([[34,-692],[34,-455]],3.222,6);
  add([[392,-1041],[655,-1046]],3.221,12);
  add([[687,-1010],[687,-908]],3.22,4,true);
  add([[964,-730],[964,-397]],3.22,7,true);
  add([[880,-375],[880,-157]],3.22,4,true);
  add([[1141,-101],[1141,179]],3.22,4,true);
}

export function eastWalks(links) {
  const walks=[], add=crowd(walks,948);
  bridgeWalks(add,links);
  terminalWalks(add);
  marinaWalks(add);
  // Follow the marked aisles between the timber piles and loading rows.
  add([[568,-1308],[568,-1253]],3.11,2,true);
  add([[606,-1547],[606,-1418]],3.11,5,true);
  add([[995,332],[995,432]],3.11,3,true);
  add([[1032,-359],[1032,-231]],3.11,4,true);
  add([[704,-1301],[805,-1301]],3.11,5,true);
  add([[718,-1130],[718,-1093]],3.11,2,true);
  add([[953,-1074],[953,-1134]],3.11,2,true);
  add([[919,-858],[983,-829]],3.106,3,true);
  add([[773,-978],[865,-978]],3.111,4,true);
  add([[466,-1063.6],[611,-1063.6]],3.133,6,true);
  add([[776,-1051],[909,-1056]],3.101,3,true);
  add([[1234,-643],[1234,-469]],3.093,7,true);
  return walks;
}
