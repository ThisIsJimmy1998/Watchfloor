// Hand-drawn coastal silhouettes for the two scenic banks. Local metres,
// x east and z south. A broad chart carries the reef shelf, with close
// shoreline windows over the inhabited cay and the neighbouring sand spit.
import {bankCover,rubbleFinish} from './bank-cover.js';
import {land, rounded, blob, curved, place, reef, lagoon, channel, shallows, random} from './target-ground.js';

export const CAY = [2450,-2475], ROCKS = [-3130,4070];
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

// The two outer shoals have different exposures. The windward flat
// has a high crescent above a broken roll of sand. The longer lee shoal
// is undercut in the middle and fringed with ridges along its outer edge.
function outerSpurs(g,rnd) {
  const high = rounded([[4960,-3590],[5410,-3920],[6370,-4230],[6720,-4210],
    [7040,-3900],[7140,-3400],[7130,-2800],[7050,-2420],[6850,-2380],
    [6580,-2620],[6280,-2970],[5750,-3160],[5340,-3280]],6);
  const low = rounded([[-3480,5240],[-3520,4680],[-3470,4080],[-3290,3790],
    [-3150,3610],[-2750,3390],[-2410,3380],[-2410,3590],[-2740,4070],
    [-2710,4280],[-2360,4410],[-2100,4780],[-2130,5080],[-2830,5310]],6);
  for (const [shape,d] of [[high,2.71],[low,3.34]]) {
    const fringe = [...shape,shape[0]];
    lagoon(g,shape,{depth:d,coral:false});
    reef(g,fringe,416,{depth:6.45,coral:.49});
    reef(g,fringe,135,{depth:3.53,coral:.63});
    // Clusters of coral heads shorten into individual patches near cuts
    // in the crest, where the deeper water shows between the colonies.
    for (let i=0;i<shape.length;i+=2) {
      const [x,z]=shape[i], k=rnd();
      pool(g,x+(rnd()-.5)*235,z+(rnd()-.5)*231,
        77+132*rnd(),59+96*k,2.32+3.74*rnd(),.46+.45*k);
    }
  }
  const rim = curved([[-3310,3820],[-3470,4080],[-3520,4620],[-3470,5240],
    [-3120,5350],[-2700,5280],[-2180,5110]],24);
  reef(g,rim,68,{depth:.55,coral:.95});
  const tip = curved([[4960,-3570],[5590,-3910],[6240,-4070],[6700,-4050],
    [7030,-3750],[7080,-3220],[6970,-2480]],28);
  reef(g,tip,112,{depth:2.85,coral:.68});
  const sill = curved([[5130,-3550],[5470,-3300],[5800,-3280],[6310,-2990],
    [6710,-2620],[6840,-2410],[7020,-2430]],30);
  reef(g,sill,63,{depth:2.14,coral:.78});
  for (let i=0;i<18;i++) {
    const [x,z]=sill[Math.floor(rnd()*sill.length)];
    pool(g,x+91*(rnd()-.5),z+83*(rnd()-.5),31+32*rnd(),27+34*rnd(),.78+.94*rnd(),.84);
  }
  for (const [path,w,d] of [
    [[[5700,-3760],[5710,-3620],[5680,-3520]],58,.42],
    [[[6270,-3790],[6500,-3780],[6720,-3610],[6740,-3270]],230,4.76],
    [[[-2050,4330],[-2540,4140],[-2940,4380],[-3170,4870]],215,8.45],
    [[[-2170,4610],[-2690,4460],[-2820,4690],[-2620,4770]],127,6.2],
    [[[-2880,4490],[-3090,4470],[-3290,4380]],168,4.9],
  ]) {
    const bend = curved(path,26);
    if (d<1) reef(g,bend,w,{depth:d,coral:.81});
    else channel(g,bend,w,d);
  }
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
  const outer = rounded([[-4880,5240],[-4275,3430],[-2810,2310],[-1520,900],
    [-290,27],[1470,-2140],[3150,-3550],[5000,-4320],[6470,-4730],[7360,-4500],
    [7790,-3000],[7330,-1040],[5900,1410],[3980,3610],[1820,4590],[-2420,5680]],8);
  const contour = [...outer,outer[0]];
  reef(g,contour,1330,{depth:23.2,coral:.46});
  reef(g,contour,412,{depth:20.3,coral:.44});
  lagoon(g,outer,{depth:27.2,coral:false});
  // Broken shoals follow a broad sloping shelf. The deep centre is open.
  for (let i=0;i<outer.length;i++) {
    const [a,b] = outer[i];
    const radius = 110+336*rnd(), rx = radius*(.53+.55*rnd());
    pool(g,a+361*(rnd()-.5),b+361*(rnd()-.5),rx,radius,12.1+10*rnd(),.56);
  }
  for (let i=0;i<92;i++) {
    const a = 7800*rnd()-3030, b = 4000*rnd()-960;
    if (Math.hypot(a,b)<850) continue;
    const size = 43+118*rnd();
    pool(g,a,b,size,size*(.68+.43*rnd()),9.7+19*rnd(),.56);
  }
  outerSpurs(g,rnd);
  // The cay at the edge of the open lagoon has a pale sand flat to
  // windward, with the coral crest well away from the narrow beach.
  const coast = rounded([[1680,-2010],[1880,-2370],[2110,-2650],
    [2370,-2810],[2640,-2940],[2990,-3060],[3440,-3130],[3530,-3040],
    [3470,-2840],[3230,-2670],[2870,-2450],[2550,-2160],[2010,-1930]],6);
  const outside = [...coast,coast[0]];
  lagoon(g,coast,{depth:2.57,coral:false});
  reef(g,outside,341,{depth:5.25,coral:.59});
  reef(g,outside,118,{depth:2.89,coral:.44});
  const rim = curved([[1890,-2340],[2200,-2710],[2670,-2930],[3040,-3010],
    [3330,-3050]],19);
  reef(g,rim,138,{depth:2.34,coral:.54});
  for (let i=0;i<78;i++) {
    const [x,z]=coast[Math.floor(rnd()*coast.length)];
    const r=39+84*rnd();
    pool(g,x+147*(rnd()-.5),z+178*(rnd()-.5),r,r*(.62+.42*rnd()),2.42+3*rnd(),.55);
  }
  for (const [x,z] of [[1980,-2090],[2310,-2530],[2680,-2740],[3050,-2820]]) {
    pool(g,x,z,159,116,2.36,.42);
  }
  // The settled cay occupies only one side of a surf-ringed flat.
  const edge = curved([[-326,-197],[-411,-66],[-436,60],[-420,192],[-344,297],
    [-164,343],[-7,334],[90,272],[122,176],[226,98],[296,-61],[412,-215],
    [427,-364],[424,-520]],15);
  const flat = [...edge,[339,-711],[82,-583],[-269,-329]];
  lagoon(g,flat,{depth:2.87,coral:false});
  reef(g,edge,104,{depth:2.65,coral:.63});
  reef(g,edge,22,{depth:.78});
  // Isolated crowns rise above the continuous shelf. Long white
  // combers alternate with glimpses of dark reef in the gaps.
  for (const [start,stop,d] of [[0,.17,.46],[.21,.34,.51],[.41,.54,.59],
    [.61,.69,.42],[.74,.88,.48],[.92,.98,.57]]) {
    const a=Math.floor(edge.length*start), b=Math.ceil(edge.length*stop);
    reef(g,edge.slice(a,b),9.2,{depth:d});
  }
  pool(g,53,-474,342,408,2.44,.53);
  pool(g,-255,62,188,262,2.39,.36);
  pool(g,241,-51,132,179,2.36,.47);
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
