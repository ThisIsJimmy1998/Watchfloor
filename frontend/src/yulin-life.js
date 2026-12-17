// Cosmetic street activity. The road centres, walkway heights and
// timetables are common to every version of the harbour. Nothing here
// moves a subject or places traffic inside the open staging area.
import {coastRoads, harbourRoads} from './yulin-villages.js';
import {courts} from './yulin-courts.js';
import {townLife, footpath} from './town-life.js';

function cargoRoads(add) {
  // Mainland and warehouse district.
  add(1,9,11,3.2,[[-2910,-555],[-797,-555],[-777,-555,3.262],[882,-555,3.262],[895,-555],[2900,-555]]);
  add(2,8,8.1,3.265,[[-774,-720],[877,-720]]);
  add(3,7,7.7,3.265,[[-697,-886],[872,-886]],'car');
  add(4,8,7.4,3.265,[[-700,-886],[-700,-555]],'van');
  add(5,9,7.5,3.265,[[600,-886],[600,-555]],'truck');
  add(6,8,7.2,3.265,[[870,-886],[870,-555]]);
  add(7,7,6.4,3.265,[[-482,-886],[-482,-720]],'car');
  add(8,7,6.3,3.265,[[44,-886],[44,-720]],'van');
  add(9,7,6.4,3.265,[[352,-886],[352,-807],[542,-807],[542,-720]],'car');
  add(10,8,7.3,3.265,[[-700,-581],[870,-581]],'truck');
  add(11,8,7.2,3.265,[[-700,-706],[870,-706]],'van');
  for(const [i,x] of [-539,-335,-133,102,350,746].entries())
    add(12+i,7,6.8,3.265,[[x,x===-539?-706:-720],[x,x===102||x===746||x===-539?-555:-581]],'van');
  // Van circuit between the two outer warehouses. Stay clear of the
  // passing traffic on the coastal road while the van rounds the loop.
  add(18,7,6.8,3.265,[[-764,-450],[-651,-450],[-651,-356],[-764,-356]],'van',true);
  add(19,8,7,3.265,[[657,-386],[657,-518],[886,-518],[886,-386]],'van');
  add(20,7,6.7,3.265,[[300,-886],[300,-720]],'car');
  add(21,7,6.6,3.265,[[-200,-886],[-200,-720]],'car');
}

function workshopRoads(add) {
  // Village streets meet the three factory entrance ramps. The north
  // shore apron slopes up over the final 10.5 metres before the gate.
  add(1,8,10.5,3.27,[[-2510,-440],[2510,-440]]);
  add(2,7,9.2,3.273,[[-2450,493.1],[-1300,440],[-665,440]],'car');
  add(3,6,6.4,3.255,[[-744,-556],[744,-556]],'car');
  for(const [i,x] of [-450,0,450].entries()) {
    const z=x===0 ? -403 : x<0 ? -161 : -179;
    add(4+i,7,6.2,3.296,[[x,-556],[x,-451],[x,-440,3.27],[x,-430.5,3.283],[x,-420,4.1],[x,z,4.116]],'van');
  }
  add(7,10.6,6.9,4.116,[[-670,-403],[450,-403]],'truck');
  add(8,8.4,6.8,4.116,[[-670,-403],[-670,-184],[-386,-184],[-386,-403]],'van');
  add(9,8,6.3,4.116,[[-670,-271],[-450,-271]],'van');
  add(10,8,6.8,4.116,[[-386,-356],[-63,-356]],'car');
  add(11,7,6.3,4.116,[[-273,-356],[-273,-188],[-188,-188],[-188,-356]],'van');
  add(12,8,6.9,4.116,[[-63,-403],[-63,-186],[211,-186],[211,-403]],'van');
  add(13,8,6.4,4.116,[[-63,-318],[211,-318]],'van');
  add(14,7,6.2,4.116,[[15,-318],[15,-186]],'car');
  add(15,9,7.3,4.116,[[211,-351],[671,-351],[671,-266]],'truck');
  add(16,6,6.1,3.313,[[-741,-444],[-741,-547]],'car');
  add(17,6,6.2,3.313,[[-433,-443],[-433,-541]],'car');
  add(18,7,6.9,3.313,[[-37,-545],[-167,-545],[-167,-471]],'car');
  add(19,7.5,6.7,3.313,[[45,-444],[45,-542],[396,-542],[396,-444]],'van');
  add(20,8,6.5,3.313,[[11,-461],[396,-461]],'car');
  add(21,6,6.2,3.313,[[492,-539],[492,-463],[714,-463],[714,-531]],'car');
  // Old landing store and service court on the point.
  add(22,7,6.1,3.313,[[-847,315],[-847,605]],'van');
  add(23,7,6.1,3.313,[[-709,430],[-709,600]],'car');
  add(24,7,6.3,3.313,[[-846,461],[-709,461]],'car');
  add(25,8,6.8,3.717,[[-649,276],[-581,276],[-581,601],[-649,601]],'van',true);
}

export function portRoutes(east,offset=0) {
  const roads=[];
  function add(seed,width,speed,y,points,kind,closed=false) {
    roads.push({seed,width,speed,kind,closed,points:points.map(([x,z,h])=>[x,z+offset,h??y])});
  }
  if(east) cargoRoads(add);
  else workshopRoads(add);
  for(const [path,width,,seed] of east ? coastRoads : harbourRoads) {
    if(width<5.75) continue;
    const z=east?-555:-440;
    add(seed,width,width>=7?9.6:8.7,3.149,path,width<7.4?'car':undefined);
    roads.at(-1).surface=(_,v)=>{
      const dist=east ? Math.abs(v-offset-z) : Math.abs(Math.abs(v)-440);
      return 3.149+(east?.056:.116)*Math.max(0,Math.min(1,(5.15-dist)/1.8));
    };
  }
  const phase = east ? {5:.75,10:18,12:4.5,13:6.25,15:17,16:5.5,17:2.25} :
    {2:15,5:16.5,6:20.25};
  return roads.map(r=>({...r,period:23,phase:phase[r.seed]}));
}

// Local services and civilian foot traffic are independent of any
// requirement present in an exercise, including the wider coastal scene.
const crew=[0xf6c863,0xefbb6d,0xdf8a53,0xffd798,0xc6dbe4];
const town=[0xdbcfbc,0xeeeed7,0xb19e86,0xbfe0e7,0xe2b58c,0x8aaab4];

function cargoWalks(walk) {
  const h=3.235;
  const crew=(points,n,width)=>walk(points,h,n,true,width);
  // Separate visits to the parking strips each side of the entrance.
  for(const [a,b,n] of [[-623,-243,13],[-162,266,17],[339,621,11]])
    crew([[a,-531],[b,-531]],n,1.85);
  for(const [a,b,n] of [[-670,-548,5],[-527,-344,8],[-327,-145,8],
      [-123,90,6],[112,339,10],[358,591,7],[672,737,3]])
    crew([[a,-591],[b,-591]],n);
  crew([[608,-689],[608,-593]],3);
  crew([[756,-527],[851,-527]],3);
  crew([[-755,-514],[-755,-459]],4);
  crew([[-662,-512],[-662,-459]],3);
  crew([[-693,-440],[-668,-440]],1);
  crew([[-739,-461],[-670,-461]],2);
  crew([[-743,-677],[-743,-600]],3);
  crew([[-492,-672],[-367,-672]],2);
  crew([[730,-678],[730,-594]],2);
  // Short shifts beside the outer container piles. The open central
  // concrete apron is deliberately left to the exercise.
  for(const x of [394,414,604])
    walk([[x,-469],[x,-399]],4.266,3,true,1.09);
  walk([[604,-374],[604,-259]],4.284,3,true,1.22);
  walk([[431,-259],[594,-259]],4.264,5,true);
  walk([[428,-497],[583,-497]],4.264,4,true);
  walk([[-628,-392],[-628,-271]],4.264,3,true);
  walk([[730,-295],[730,227]],3.653,7,true,1.1);

  // Plaza, gym and the recreation courts.
  for(const [a,b] of [[-689,-495],[-462,-248],[-174,22],[619,759]]) {
    walk([[a,-732.1],[b,-732.1]],h,6);
    walk([[a,-874],[b,-874]],h,4);
  }
  for(const x of [-642,-546]) for(const z of [-748,-780,-812,-844])
    walk([[x-29,z],[x+29,z]],h,3,false,.592);
  for(const x of [-690,-494,-473,-244,-179,-167,2,617,764])
    walk([[x,-865],[x,-738]],h,3);
  // Round the curves of the running track, keeping the four painted
  // lines and goal area clear. The loop closes on the back straight.
  for(const [r,n] of [[24.71,6],[26.92,4],[29.23,7]]) {
    const points=[];
    for(const s of [1,-1]) for(let i=0;i<=19;i++) {
      const a=(i/19-.5)*Math.PI;
      points.push([-384+s*(37+r*Math.cos(a)),-802+s*r*Math.sin(a)]);
    }
    walk(points,3.232,n,false,.42,{loop:true,speed:1.56,radius:1.2});
  }
  walk([[-430,-762],[-343,-762]],h,4);
  walk([[-434,-848],[-312,-848]],h,6);
  walk([[80,-764],[167,-764]],h,2);
  walk([[376,-868],[376,-811]],h,4);
  walk([[530,-801],[530,-746]],h,2);
  walk([[784,-745],[837,-745]],h,5);
}

function workshopWalks(walk) {
  const h=3.268;
  for(const [a,b] of [[-736,-470],[-427,-179],[-159,-14],[14,34],[53,284],[301,389],[467,484],[498,708]])
    walk([[a,-450],[b,-450]],h,Math.max(1,Math.round((b-a)/31)));
  for(const x of [-637,-577,-517])
    walk([[x,-537],[x,-463]],h,4);
  walk([[-306,-538],[-177,-538]],h,7);
  walk([[-295,-489],[-179,-489]],h,6);
  walk([[-701,477],[-701,532]],h,4);
  walk([[-754,422],[-815,422]],h,3);
  walk([[-733,342],[-792,342]],h,3);
  walk([[-738,373],[-792,373]],h,3);
  walk([[-12,-470],[-12,-544]],h,2);
  // Workshop entrances and covered loading courts. Avoid the passing
  // road vehicles, the lifting gear and every water-facing dock.
  const yard=(a,b,n,y=4.067,width=1.13)=>walk([a,b],y,n,true,width);
  yard([-657,-393],[-466,-393],6);
  yard([-375,-393],[-75,-393],8);
  yard([0,-392],[197,-392],5);
  yard([-561,-371],[-504,-371],3);
  yard([-655,-280],[-479,-280],7);
  yard([-647,-171],[-461,-171],4);
  yard([-440,-337],[-440,-196],5);
  yard([-399,-337],[-399,-191],4);
  yard([232,-361],[427,-361],6);
  yard([471,-361],[621,-361],5);
  yard([501,-374],[562,-374],5);
  yard([466,-237],[575,-237],4);
  yard([612,-192],[660,-192],3);
  yard([460,-388],[460,-362],2);
  yard([92,-307],[196,-307],4);
  yard([71,-211],[193,-211],4);
  yard([202,-303],[202,-201],4);
  yard([224,-319],[224,-203],4);
  yard([32,-286],[32,-208],3);
  yard([-400,-464],[-359,-464],2,h);
  yard([57,-448],[130,-448],2,h);
  for(const [x,z,v] of [[58,-468,150],[190,-468,259],[548,-469,667]])
    yard([x,z],[v,z],3,h);
  for(const x of [-833,-721])
    yard([x,472],[x,597],4,h);
  for(const z of [355.8,486.7,554])
    yard([-637,z],[-597,z],2,3.67);
  yard([-560,274],[-560,593],7,3.668);
}

export function portWalks(east,offset=0) {
  const walks=[];
  let seed=east ? 711 : 121;
  const walk=(points,height,count,uniform=false,width=1.27,opts={})=>{
    const strip=points.map(([x,z])=>[x,z+offset]);
    walks.push(footpath(strip,{height,count,seed:seed++,width,uniform,shirts:uniform?crew:town,...opts}));
  };
  if(east) cargoWalks(walk);
  else workshopWalks(walk);
  // People on the garden side stay on the setback footways and off
  // the drives at the centre of each court.
  for (const [x,side] of east ? courts.east : courts.west) {
    const centre=(east?-555:-440)+side*84;
    for (const row of [-1,1]) for (const s of [-1,1]) {
      const z=centre+row*58;
      walk([[x+s*69,z],[x+s*7,z]],3.078,2,false,1.13);
    }
  }
  return walks;
}

// Each scene samples its own clock and observation window. Install this
// before finishGround so the normal water animation can join the chain.
export function portLife(group,east,offset=0) {
  const life=townLife(group,{roads:portRoutes(east,offset),walks:portWalks(east,offset),
    highDetail:9,capacity:66});
  const previous=group.userData.animate;
  group.userData.animate=(t,observed)=>{
    previous?.(t,observed);
    life.update(t,observed);
  };
  group.userData.disposeTraffic=life.dispose;
}
