// Relative to the same origin as Quezon. The long cut follows its
// three outside walls, so the two independently batched districts meet
// without stacked terrain. The river is an inlet in the mainland itself.
import * as THREE from 'three';
import {bounds as inner} from './quezon-plan.js';

export const bayBounds=[-13824,-3072,8704,14336];
const [west,north,east,south]=bayBounds;
const northQuay=[
  [west,north],[-13510,-2258],[-13165,-1908],[-12905,-2164],
  [-12612,-1813],[-12890,-1556],[-12607,-1155],[-12229,-792],
  [-12013,-265],[-11828,161],[-11472,830],[-11294,1104],[-11629,1306],
  [-11875,1469],[-11726,2016],[-11662,1991],[-11714,1745],
  [-11104,1400],[-10818,1853],[-10647,2350],[-10398,2673],
  [-10441,3118],[-11971,3118],[-11646,3518],[-10441,3518],
  [-10387,3694],[-10244,3811],[-10309,4086],[-10104,4141],
  [-9954,4548],[-9672,4577],[-9624,4661],
];
export const northPiers=[];
for(let i=0;i<6;i++) {
  const x=-9624+i*31,z=4810+i*192;
  const reach=[315,328,397,310,346,302][i], width=i===5?86:72;
  northPiers.push({x,z,reach,width,yaw:0});
  northQuay.push([x-reach,z],[x-reach,z+width],[x,z+width],[x+31,z+192]);
}
northQuay.push([-9426,6134],[-9651,6172],[-10350,5174],[-10497,4883],[-10719,5045],
  [-10275,5675],[-9812,6243],[-10916,6412],[-10819,6791]);

const southQuay=[[-10390,7111],[-9776,6861],[-9378,7013],[-9674,7402]];
export const southPiers=[];
const tangent=[.774,.633],normal=[-.633,.774];
for(let i=0;i<6;i++) {
  const a=[-9674+i*217*tangent[0],7402+i*217*tangent[1]];
  const reach=[532,546,533,512,467,483][i],width=i===4?102:81;
  const p=(u,v)=>a.map((x,j)=>x+u*tangent[j]+v*normal[j]);
  const [x,z]=p(0,0);
  southPiers.push({x,z,reach,width,yaw:Math.atan2(.774,.633)});
  if(i) southQuay.push(a);
  southQuay.push(p(0,reach),p(width,reach),p(width,0));
}
southQuay.push([-8561,8254],[-8492,8464],[-8377,8545],[-8305,8524],[-8273,8372],
  [-8045,8539],[-7606,9001],[-7392,9398],[-7227,9816],[-7164,10508],
  [-7458,10592],[-7483,10368],[-7861,10392],[-7802,10832],
  [-7291,10716],[-7246,11102],[-8120,11277],[-8059,11776],[-7817,11956],
  [-7302,11870],[-7102,12288],[-7115,12600],[-6789,12703],[-6668,13161],
  [-7017,13330],[-7041,13904],[-6904,south]);

// The quays open into turbid water at the mouth. The banks close in
// upstream. Distances, bends and tributary junctions are illustrative.
const pasig=[
  [-9146,6487],[-8340,6548],[-7619,6501],[-7156,6573],[-6732,6734],
  [-6146,6768],[-5731,6619],[-5515,6780],[-5215,6972],[-4739,7059],
  [-4390,6954],[-3917,6582],[-3460,6398],[-3056,6357],[-2731,6414],
  [-2432,6576],[-2352,6806],[-2694,6984],[-3016,7193],[-3128,7460],
  [-2954,7631],[-2607,7517],[-2086,7382],[-1526,7484],[-1274,7721],
  [-1196,8071],[-954,8195],[-577,8154],[-205,8333],[181,8590],
  [552,8660],[912,8564],[1170,8432],[1479,8152],[2042,7892],[2317,7668],
  [2488,7493],[2744,7555],[3101,7757],[3409,7913],[3801,7828],[4102,7364],
  [4128,7029],[3953,6682],[4127,6430],[4649,6570],[5201,6483],
];
const marikina=[
  [5622,6132],[5886,5675],[5831,5202],[5537,4964],[5423,4576],
  [5634,4219],[5997,3824],[5955,3461],[5622,3302],[5316,2981],[5398,2650],
  [5715,2496],[6036,2634],[6411,2983],[6739,2860],[6882,2441],[6734,1848],
  [6497,1512],[6435,1142],[6591,781],[6674,371],[6606,-119],[6857,-415],
  [6923,-1037],[6735,-1531],[6801,-1962],[7113,-2096],[7366,-1963],
];
function bends(points) {
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)));
  const n=Math.ceil(curve.getLength()/46), nodes=curve.getSpacedPoints(n);
  const path=nodes.map((p,i)=>{
    const tangent=new THREE.Vector3().subVectors(nodes[Math.min(n,i+1)],nodes[Math.max(0,i-1)]).normalize();
    const width=34+40*Math.exp(-i*.006)+9*Math.sin(i*.051)**2+81*Math.exp(-i*.029);
    const normal=[-tangent.z,tangent.x];
    const bank=side=>[p.x+normal[0]*side*width,p.z+normal[1]*side*width];
    return {x:p.x,z:p.z,width,left:bank(-1),right:bank(1)};
  });
  return path;
}
export const channel=bends([...pasig,...marikina]);
const cap=channel.at(-1);
const corner=[-9990,6333], mouth=[-9591,6675];
export const upperShore=[...northQuay,corner,...channel.map(p=>p.left)];
export const lowerShore=[...channel.map(p=>p.right).reverse(),mouth,...southQuay];
const coast=[...upperShore,[cap.x+52,cap.z+12],...lowerShore];
const notch=[[inner[2],north],[inner[2],inner[3]],[inner[0],inner[3]],[inner[0],north]];
export const outline=[...coast,[east,south],[east,north],...notch];
// This continuation is used only by the water and relief charts. The
// northern district is solid ground all the way to its southern edge.
export const carried=[[-16842,-45000],...coast,[-5886,45000],[50000,45000],[50000,-45000]];
