// Hand-drawn coastal silhouettes for the two scenic banks. Local metres,
// x east and z south. A broad chart carries the reef shelf, with close
// shoreline windows over the inhabited cay and the neighbouring sand spit.
import {bankCover,rubbleFinish} from './bank-cover.js';
import {land, rounded, blob, curved, place, reef, lagoon, channel, shallows, sounding, random} from './target-ground.js';
import {reefBed} from './reef-survey.js';

// The two cays and the platforms stand as far apart as the real ones: Southwest Cay's middle is the origin, Northeast Cay
// (Parola) and South Reef lie where the map has them (assets/geo/areas/north-danger.json).
export const CAY = [2609,-2635], ROCKS = [-3190,4850];
export const LOAITA = rounded([
  [-118,-137],[-102,-155],[-65,-165],[-23,-165],[22,-153],[57,-138],[78,-113],
  [94,-78],[108,-44],[110,2],[109,51],[105,91],[92,116],[62,159],[42,177],
  [14,181],[-10,169],[-16,151],[-5,123],[-12,99],[-41,63],[-53,34],[-60,-4],
  [-69,-35],[-77,-58],[-110,-85],[-120,-110],
]);
export const EAST = rounded([
  [-325,229],[-316,189],[-299,130],[-265,79],[-210,29],[-168,-3],[-89,-64],
  [-19,-111],[40,-158],[93,-177],[188,-192],[239,-208],[279,-204],[307,-187],
  [299,-150],[248,-86],[186,-26],[144,20],[89,62],[0,117],[-36,148],[-115,174],
  [-185,203],[-269,238],[-308,238],
].map(([x,z]) => [x+CAY[0], z+CAY[1]]));

// One continuous wall runs round the sheltered basin. The two outer
// breakwaters are separate, so its entrance is open water, even close up.
export const TOWN = [
  [-182,-204],[-102,-284],[-50,-288],[132,-231],[211,-205],[243,-188],
  [256,-164],[254,-135],[246,-108],[224,-65],[189,-7],[140,61],[86,119],
  [72,130],[57,141],[48,164],[36,214],[24,250],[0,266],[-30,276],
  [-79,269],[-116,252],[-137,223],[-159,163],[-234,-116],[-221,-142],
  [-210,-136],[-217,-103],[-204,-86],[-194,-92],[-174,-74],[-178,-67],
  [-129,-18],[-105,-7],[-83,-43],[-39,-96],[15,-148],[57,-185],
  [42,-210],[-43,-264],[-53,-264],[-132,-186],[-172,-176],[-183,-185],
];
export const ARMS = [[TOWN[0],[-278,-335]], [TOWN[25],[-343,-201]]];

export const GROVE = bankCover('grove',LOAITA);
export const SCRUB = bankCover('cay',EAST,CAY);
export const GARDENS = bankCover('town',TOWN);

// The survey is baked about 11.41 N, 114.33 E: that point in this place's metres.
const SURVEY = [-70,2111];
const SAND = {h:2.3,kind:'sand',edge:'beach',color:0xe2d3b8,surf:.95};
const WALL = {h:2.85,kind:'fill',edge:'wall',color:0xc6b79e,surf:.1};
const pool = (g,x,z,w,h,depth,coral) =>
  shallows(g,x,z,w,h,0x5fb0b5,.6,{depth,reef:coral});

function spur(g,a,b,width) {
  const angle = Math.atan2(b[1]-a[1],b[0]-a[0]);
  const dx = -Math.sin(angle)*width*.5, dz = Math.cos(angle)*width*.5;
  const edge = (p,s) => [p[0]+s*dx,p[1]+s*dz];
  land(g,[edge(a,1),edge(a,-1),edge(b,-1),edge(b,1)],{
    kind:'rock',edge:'riprap',h:1.47,surf:.63,color:0x786c61,finish:rubbleFinish,
  });
}

function loaita(g) {
  land(g,LOAITA,{...SAND,finish:GROVE.finish});
  // Light carbonate sand, pockets of green weed on the flats, and an
  // irregular fringe of darker heads where the bank drops into blue water.
  const flat = rounded([[-786,247],[-559,-219],[-68,-649],[405,-600],
    [668,-286],[635,44],[446,430],[8,599],[-540,597]],9);
  const crest = curved([[-692,474],[-741,292],[-670,46],[-479,-233],
    [-354,-354],[-80,-603],[262,-647],[493,-498]],14);
  lagoon(g,flat,{depth:2.41,coral:false});
  reef(g,crest,276,{depth:2.84,coral:.54});
  reef(g,crest,37,{depth:.84});
  pool(g,-17,69,564,510,2.36,.44);
  pool(g,341,-147,246,280,2.46,.56);
  pool(g,-339,372,312,246,2.2,.49);
  const bank = curved([[-3570,2400],[-2960,2310],[-2050,1320],[-1170,810],
    [-382,187],[420,-460],[1480,-1420],[2580,-1400],[3730,-2450],[4770,-2400]],115);
  reef(g,bank,1670,{depth:18,coral:.69});
  reef(g,bank,812,{depth:11,coral:.49});
  const rnd = random('loaita/shoals');
  for (let i=0;i<93;i++) {
    const [u,v] = bank[Math.floor(rnd()*bank.length)];
    const x = u+(rnd()-.5)*1060, z = v+(rnd()-.5)*1700;
    if (x*x+z*z<770*770) continue;
    pool(g,x,z,57+236*rnd(),61+159*rnd(),4.6+13*rnd(),.46+.39*rnd());
  }
  pool(g,3280,-2130,658,554,8.3,.76);
  pool(g,3410,-2240,399,319,1.83,.64);
  const escarpment = curved([[3020,-2210],[3140,-2390],[3420,-2510],[3620,-2480]],22);
  reef(g,escarpment,90,{depth:.29});
}

function north(g) {
  land(g,TOWN,{...WALL,finish:GARDENS.finish});
  for (const [a,b] of ARMS) spur(g,a,b,8);
  land(g,EAST,{...SAND,finish:SCRUB.finish});
  // Pockets of shingle collect in the lee of the two southern
  // shoulders. Both run below the wall, joining the shallow lagoon.
  const strand={...SAND,h:1.23,surf:.82,color:0xd4c7b3};
  land(g,rounded([[-159,122],[-151,158],[-139,201],[-123,226],[-115,245],
    [-135,233],[-154,212],[-166,185],[-169,158],[-166,137]]),strand);
  land(g,rounded([[172,11],[169,32],[146,73],[103,121],[76,143],[46,167],
    [52,137],[77,119],[108,86],[138,53]]),strand);
  const rnd = random('north-banks/reef');
  // The two smaller platforms sit in a pocket of coral on the outer rim.
  for (const [x,z,r,h] of [[-25,-58,31,2.42],[20,46,23,2.62]]) {
    const rock = rounded(blob(ROCKS[0]+x,ROCKS[1]+z,r,r*.91,rnd,13,.086),3);
    land(g,rock,{kind:'rock',edge:'riprap',h,color:0x8e857a,surf:.35,finish:rubbleFinish});
  }
  // The atoll is the surveyed one: North Reef and the bank Northeast Cay stands on, Southwest Cay's flat, South Reef, and
  // the sunken shoals between them round a deep lagoon.
  sounding(g,reefBed('NORTH_DANGER',{shift:SURVEY}));
  // A darker, still patch of water inside the two stone arms.
  channel(g,[[-380,-299],[-346,-273],[-196,-157],[-119,-102]],77,5.2);
  channel(g,[[-159,-146],[-117,-130],[-32,-199]],118,5.2);
  channel(g,[[-199,-150],[-135,-80],[-60,-156],[-14,-201]],81,4.86);
}

const water = {color:0x143c57,wind:{from:46,speed:5.8},swell:{from:58,height:.97,length:99}};
export const bankLayouts = {
  LOAITA:place('Loaita Bank',{sites:{
    home:{x:0,z:0,extent:880},shoal:{x:3290,z:-2250,extent:940},
  },sea:water},loaita),
  'NORTH-DANGER':place('North Danger Reef',{sites:{
    home:{x:0,z:0,extent:1180},cay:{x:CAY[0],z:CAY[1],extent:1050},
  },sea:water},north),
};
