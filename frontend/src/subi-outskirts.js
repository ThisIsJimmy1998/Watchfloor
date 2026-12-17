// Behind the runway are the old utility yards and the farm strip.
// The geometry stays in the village batch, while the yards follow
// the runway axis instead of the street grid.
import {P,paint,hash} from './target-works.js';
import {avenue} from './subi-avenues.js';
import {fieldAt,fieldYaw} from './subi-airfield.js';
import {ground} from './subi-coast.js';
import {kiosk,residence} from './subi-houses.js';

const weathered = {...P.old,color:0x90877b};
const planted = {...P.lawn,color:0x455f3c};
const chalk = paint(0xc5bdab);
const salt = paint(0xad9e7c);

// Old slab patches set to the same grid as their parent yard.
function hardstand(d,x,z,l,w,seed) {
  d.plate(x,z,l,w,seed%2?P.gravel:weathered,.029);
  const nx = Math.floor(l/7), nz = Math.floor(w/7);
  for (let i=0; i<nx; i++) for (let j=0; j<nz; j++) {
    const k = hash(seed+i,j);
    if (k > .24) continue;
    const slab = k < .06 ? P.kerb : k < .13 ? P.joint : P.concrete;
    const px = x + (i-(nx-1)*.5)*7, pz = z + (j-(nz-1)*.5)*7;
    d.plate(px,pz,6.78,6.78,slab,.032);
  }
}

function grove({d,plant},x,z,l,w,seed,count) {
  d.plate(x,z,l,w,planted,.019);
  for (let i=0; i<count; i++) {
    const size = 2.2 + hash(seed+71,i)*5.2;
    plant(x + l*(hash(seed,i)-.5),z+w*(hash(seed+12,i)-.5),size);
  }
}

function sheds(d,x,z,n,l,seed) {
  for (let i=0; i<n; i++) {
    const u = x+(l+7)*(i-(n-1)*.5);
    d.shed(u,z,l,14+2*(i%2),5.7+2*hash(seed,i),
      {roof:(i+seed)%3===0 ? P.roofDark:P.roofGrey,style:'pitch',seed:seed+i,doors:2,apron:7});
    d.bulb(u+3,z+9,'warm',1.04,4.9);
  }
}

export function depot(ctx) {
  const {d,prefab,roads} = ctx;
  d.in(...fieldAt(0,0),fieldYaw,() => {
    avenue(ctx,[[-1859,-117],[-966,-117],[-867,-155]],7.9);
    avenue(ctx,[[-1616,-400],[-1616,-117]],7.1);
    avenue(ctx,[[-1420,-412],[-1420,-117]],8.1);
    avenue(ctx,[[-1165,-304],[-1165,-117]],7.1);
    avenue(ctx,[[-1616,-264],[-1165,-264]],7.2);
    avenue(ctx,[[-1781,-117],[-1781,17],[-1713,181],[-1654,346],[-1517,379],[-861,379]],7.8);
    avenue(ctx,[[-1517,379],[-1506,451]],7.6);
    avenue(ctx,[[-1120,379],[-1112,460]],6.95);
    const path = [[-1616,-264],[-1420,-264],[-1420,-117],[-1616,-117]];
    roads.push({points:path.map(([x,z])=>[...d.where(x,z),ground+.09]),
      speed:6.64,seed:752,period:32,closed:true,width:7.2,kind:'van',lane:1.71});

    hardstand(d,-1516,-186,169,118,514);
    d.shed(-1516,-216,116,41,9.7,{roof:P.roofFlat,doors:4,apron:16,seed:512});
    d.containers(-1553,-151,4,4,2,{seed:114});
    d.carPark(-1476,-154,17,1,{seed:714,fill:.52,surface:P.old});
    for (const z of [-199,-176])
      d.line(-1594,z,-1434,z,.25,chalk,.065,3,4);
    hardstand(d,-1516,-318,157,82,531);
    prefab.panels(d,-1528,-330,{length:83,width:24,seed:711});
    d.shed(-1462,-318,23,51,4.1,{style:'flat',seed:715,roof:P.roofGrey});
    for (let i=0;i<9;i++) ctx.plant(-1584+i*8,-373,5+3*hash(i,675),i%3===0);

    hardstand(d,-1356,-195,88,104,126);
    d.tankFarm(-1360,-213,2,1,11,8.43);
    d.shed(-1353,-166,54,16,5.1,{roof:P.roofGrey,doors:3,seed:161});
    grove(ctx,-1244,-216,93,50,135,136);
    sheds(d,-1247,-160,2,35,181);
    d.plate(-1302,-208,5.23,106,P.gravel,.065);
    grove(ctx,-1355,-339,83,76,137,130);
    sheds(d,-1248,-311,2,33,512);
    grove(ctx,-1670,-194,62,88,151,120);
    d.plate(-1729,-170,47,69,P.gravel,.031);
    prefab.hall(d,-1732,-169,{length:48,width:19,floors:2,seed:571,yaw:-Math.PI/2});
    d.shed(-1682,-280,46,22,5.18,{roof:P.roofGrey,seed:381,doors:3,apron:9});
    // A disused stretch of hardstanding, edged with scrub and faded
    // parking marks, runs toward the seaward tip.
    hardstand(d,-1075,-189,123,77,206);
    d.line(-1129,-208,-1020,-208,.37,salt,.052,8,4);
    for (let i=0;i<6;i++) {
      d.plate(-1116+i*16,-188,.29,39,salt,.057);
      ctx.plant(-1121+i*16,-244,3.34+2*hash(771,i));
    }
    d.containers(-1064,-162,3,1,1,{seed:44});
    for (const [x,z] of [[-1698,-161],[-1308,-144],[-1451,-181],[-1586,-180]]) {
      d.pole(x,z,.132,10.68,P.galv);
      d.box(x,z,1.31,.41,.33,P.steel,10.37);
      d.bulb(x,z+.3,'flood',1.51,10.41);
      ctx.lights.pool(...d.where(x,z+5),30,{kind:'warm',gain:.153});
    }
    // Delivery bays and the old ticket office behind the shelter row.
    d.plate(-1171,359,565,21,P.old,.036);
    for (const x of [-1331,-1194,-1060]) {
      d.plate(x,315,18,95,P.concrete,.057);
      d.plate(x+6,315,.29,94,chalk,.064);
      d.plate(x-6,315,.29,94,chalk,.064);
    }
    hardstand(d,-1562,242,145,125,247);
    prefab.hall(d,-1578,196,{length:82,width:25,floors:2,seed:331});
    kiosk(d,-1511,211,592);
    d.plate(-1564,331,7.2,78,P.concrete,.074);
    d.carPark(-1589,266,21,2,{seed:63,surface:P.joint,fill:.42});
    grove(ctx,-1540,141,67,51,17,83);
    grove(ctx,-1708,89,46,82,629,116);
  });
}

// A transit square bridges the different street angles on the north
// arm. Keep open promenades between the wharf and the two public halls.
export function market(ctx) {
  const {d,prefab,plant} = ctx;
  d.in(0,-964,18*Math.PI/180,() => {
    avenue(ctx,[[776,-320],[962,-320],[1071,-282]],7.89);
    avenue(ctx,[[920,-456],[920,-320],[920,-164]],7.36);
    avenue(ctx,[[920,-164],[885,-131]],6.97);
    hardstand(d,845,-382,108,97,351);
    prefab.hall(d,848,-407,{length:85,width:25,floors:3,seed:28});
    prefab.panels(d,834,-375,{length:47,width:13,seed:730});
    d.carPark(850,-346,21,1,{seed:117,surface:P.old});
    for (let i=0;i<9;i++) plant(800+10*i,-360,5.52+hash(i,417),true);
    d.plate(847,-226,114,142,P.kerb,.028);
    residence(d,845,-275,92,22,2,{roof:P.roofGrey,seed:372});
    d.carPark(866,-244,14,1,{seed:236,fill:.48});
    d.in(847,-206,0,()=>{
      d.plate(0,0,84,61,planted,.054);
      d.line(-42,0,42,0,3.71,P.fresh,.084);
      d.line(0,-33,0,45,3.71,P.fresh,.085);
      d.spot(0,0,12.76,P.gravel,.099);
      d.cyl(0,0,7.23,.68,P.concrete,.098);
      d.spot(0,0,6.68,P.court,.795);
      for (const s of [-1,1]) for (const f of [-1,1]) {
        d.box(13*s,10*f,4.14,.72,.55,P.timber,.052);
        d.pole(17*s,9*f,.092,4.16,P.steel);
        d.bulb(17*s,9*f,'warm',1.12,4.26);
        for (let i=0; i<8; i++) plant((16+22*hash(i,77))*s,(16+11*hash(9,i))*f,4+hash(i,3)*3.7);
      }
    });
    kiosk(d,895,-179,243);
    hardstand(d,993,-381,115,84,736);
    sheds(d,991,-399,2,47,109);
    d.containers(985,-358,6,2,1,{seed:53});
    prefab.hall(d,963,-261,{length:49,width:27,floors:2,seed:544});
    d.plate(958,-228,46,18,P.gravel,.041);
    for(let i=0; i<12; i++) plant(936+hash(130,i)*18,-211+hash(81,i)*24,4+2*hash(i,1));
    grove(ctx,703,-385,58,43,569,72);
    prefab.panels(d,439,-342,{length:73,width:11,seed:135});
    d.plate(556,-235,29,119,weathered,.033);
    sheds(d,557,-271,1,22,71);
    d.containers(550,-196,1,4,2,{seed:162});
    d.road([[24,-146],[24,-236],[87,-236]],5.7,P.gravel,.065);
    d.road([[184,-215],[257,-215]],5.6,P.old,.063);
    for(let i=0; i<6; i++) plant(720-16*i,-129,6.72+hash(i,17)*1.8,true);
  });
  d.in(874,-1260,-33*Math.PI/180,() => {
    grove(ctx,903,-363,115,24,72,98);
    grove(ctx,1173,-307,28,46,16,36);
    hardstand(d,1153,-76,53,72,153);
    d.carPark(1153,-85,8,1,{seed:207});
    d.containers(1145,-51,2,2,2,{seed:83});
    d.line(1007,-73,1131,-73,.31,chalk,.072,9.4,3);
    for(let i=0; i<11; i++) plant(1012+i*13,-128,4.15+hash(4,i)*3.2);
    d.plate(1376,-209,135,113,P.gravel,.039);
    d.road([[1306,-166],[1306,-237],[1332,-237]],5.2,weathered,.073);
    kiosk(d,1324,-203,341);
    prefab.panels(d,1329,-232,{length:22,width:12,seed:776});
    d.plate(1484,-77,39,168,P.concrete,.041);
    d.plate(1404,-16,151,78,weathered,.032);
    d.carPark(1422,-74,16,1,{seed:721,surface:P.gravel});
    grove(ctx,1404,-301,52,53,653,73);
    for (const x of [1295,1310,1330,1377,1397]) plant(x,-49,6.42,true);
    for (let i=0;i<16;i++) plant(1474+hash(i,970)*15,-254+9*i,4.06+3.1*hash(i,45));
    grove(ctx,749,-23,35,18,19,35);
    d.shed(526,-437,38,24,5.3,{seed:501,roof:P.roofDark,doors:2,apron:4});
    d.plate(572,-441,32,39,P.concrete,.038);
    d.containers(572,-452,2,1,1,{seed:141});
    for (let i=0; i<10; i++) plant(399+15*i,-422,3.59+hash(i,41)*2.4);
  });
}

export function southernEdge(ctx) {
  const {d,prefab,plant} = ctx;
  d.in(-993,2018,-9*Math.PI/180,() => {
    avenue(ctx,[[-266,-501],[-104,-501]],7.61);
    hardstand(d,-173,-556,101,83,143);
    sheds(d,-179,-568,2,36,605);
    d.containers(-178,-533,4,1,1,{seed:404});
    grove(ctx,-161,-282,61,28,215,54);
    hardstand(d,-114,-408,13,118,85);
    d.plate(-190,-57,70,107,P.gravel,.029);
    d.plate(-231,-60,27,105,weathered,.027);
    d.containers(-229,-78,1,7,1,{seed:572});
    d.carPark(-149,-44,19,1,{seed:13,yaw:Math.PI/2});
    for (let i=0;i<11;i++) plant(289+i*10,-111,3.4+hash(i,24)*2.6);
  });
  d.in(-137,1989,4*Math.PI/180,() => {
    hardstand(d,-376,-56,89,114,71);
    prefab.hall(d,-375,-84,{length:65,width:21,floors:2,seed:561});
    d.plate(-365,-34,59,34,planted,.041);
    d.court(-364,-34);
    kiosk(d,-344,-14,152);
    grove(ctx,-402,-193,70,47,95,64);
    d.plate(-232,32,92,23,P.kerb,.047);
    d.line(-278,29,-106,29,4.36,P.concrete,.075);
    d.line(-125,36,-125,-118,4.36,P.concrete,.077);
    d.line(-126,-106,-283,-106,3.46,P.concrete,.075);
    d.line(-287,-106,-287,36,3.46,P.concrete,.075);
    for (let i=0; i<12; i++) plant(-290+14*i,47,4.61+hash(i,139)*3.1);
    for (const x of [222,248,318,392]) plant(x,-117,5.4+hash(x,74)*2,true);
    d.plate(459,-178,81,61,P.concrete,.036);
    d.shed(462,-186,54,26,9.1,{roof:P.roofGrey,seed:176,doors:3,apron:6});
    grove(ctx,751,-187,34,64,74,40);
    d.containers(641,-216,3,2,2,{seed:247});
    d.carPark(629,-16,18,1,{seed:736,surface:P.old,fill:.5});
    for(let i=0;i<13;i++) plant(598+10*i,6,3.19+hash(i,98)*2);
  });
}

function cupboard(d,x,z,seed) {
  d.in(x,z,0,()=>{
    d.box(0,0,4.21,2.57,.24,P.old);
    d.box(0,0,3.26,1.29,1.76,seed%2 ? P.door:P.wall,.24);
    d.box(0,0,3.61,1.66,.12,P.galv,1.98);
    for (const end of [-1,1]) {
      d.box(.764*end,.68,1.32,.063,1.5,P.steel,.33);
      for (let j=0;j<3;j++) d.box(.764*end,.716,.78,.053,.071,P.dark,.55+j*.23);
    }
  });
}

// Walkways to service doors and narrow storm drains. The lower strip
// is visible between the planted lots and the perimeter kerb.
export function servicePaths(ctx) {
  const {d,plant} = ctx;
  d.in(-993,2018,-9*Math.PI/180,() => {
    d.path([[-95,-18],[97,-18],[97,-124]],4.37,weathered,.072);
    d.line(-92,-81,88,-81,3.3,P.old,.071);
    for (const x of [-62,0,62]) {
      d.line(x,-36,x,-18,2.19,P.concrete,.079);
      d.plate(x,-60,22,21,weathered,.059);
      d.line(x,-70,x,-81,2.9,P.concrete,.079);
      d.line(x+16,-76,x+16,-23,.45,P.kerb,.076);
      cupboard(d,x+11,-84,721+x);
      for(let j=0;j<4;j++) plant(x+20+j*3,-103+hash(x,j)*4.3,2+2*hash(j,x));
    }
    for(let j=0;j<38;j++) {
      const x=-88+j*4.56;
      if(hash(j,21)>.29) plant(x,8+hash(j,61)*7,1.7+hash(j,550)*2.6);
    }
    d.plate(-93,-43,.47,148,P.kerb,.079);
    d.plate(-93,-43,.23,148,P.dark,.081);
  });
  d.in(-137,1989,4*Math.PI/180,() => {
    d.line(-280,-59,-119,-59,3.23,P.fresh,.078);
    d.line(-136,-106,-136,-32,3.58,weathered,.076);
    d.line(-117,-54,-98,-54,4.47,weathered,.078);
    for(const x of [-263,-213,-161]) {
      d.line(x,-14,x,4,2.91,weathered,.079);
      d.line(x,-52,x,-61,2.91,weathered,.078);
      d.plate(x,-49,22,17,P.concrete,.058);
      cupboard(d,x+13,-46,288+x);
    }
    for (const x of [-235,-184]) {
      d.line(x,-77,x,-58,2.71,P.concrete,.077);
      d.plate(x,-92,16,16,weathered,.061);
    }
    for (let i=0;i<54;i++) {
      const x=-272+116*hash(705,i),z=-119+hash(810,i)*6;
      if(i%9) plant(x,z,1.48+2.56*hash(97,i));
    }
    for(const x of [-241,-187]) {
      for(let i=0;i<11;i++) plant(x-3+hash(i,185)*5.2,-42+i*3.85,2.32+hash(i,117)*2.71);
    }
    for (const x of [-256,-213,-148]) {
      d.pole(x,-101,.091,6.71,P.galv);
      d.bulb(x,-101,'warm',1.11,6.74);
    }
    d.line(474,-96,474,-125,5.4,P.concrete,.07);
    d.line(546,-62,609,-62,4.9,P.concrete,.068);
    d.line(545,-106,677,-106,4.6,P.concrete,.061);
    d.line(681,-105,681,9,4.8,P.concrete,.068);
    d.containers(711,-87,2,3,1,{seed:237});
    for(let j=0; j<13; j++) plant(700+16*hash(j,487),-61+4*j,2.7+hash(j,762)*3.4);
  });
  d.in(0,-964,18*Math.PI/180,() => {
    d.path([[612,-250],[730,-250],[730,-150]],4.67,weathered,.072);
    d.line(666,-275,666,-251,2.76,P.concrete,.077);
    d.line(688,-250,688,-212,2.76,P.concrete,.079);
    d.plate(666,-304,31,25,P.concrete,.057);
    cupboard(d,640,-294,901);
    d.carPark(700,-202,11,1,{seed:388,fill:.57,surface:P.joint});
    for(let i=0; i<21; i++) plant(638+hash(9,i)*3.8,-280+3.95*i,2.73+2.5*hash(i,541));
    for(let i=0; i<25; i++) plant(735+hash(9,i)*5.1,-327+4.71*i,3.86+3.2*hash(i,332));
    d.line(187,-184,545,-184,5.52,P.concrete,.068);
    for (const x of [252,341,443]) d.line(x+32,-233,x+32,-154,3.61,P.old,.072);
  });
  d.in(874,-1260,-33*Math.PI/180,()=>{
    d.line(981,-39,1161,-39,5.7,P.concrete,.077);
    d.line(1008,-44,1008,-162,6.1,weathered,.071);
    d.line(1012,-63,1143,-63,2.28,weathered,.073);
    cupboard(d,1145,-92,412);
    d.carPark(1046,-52,13,1,{seed:872,fill:.31});
    d.containers(1101,-51,3,1,1,{seed:811});
    d.line(633,-276,771,-276,5.48,P.old,.066);
    d.line(640,-164,640,-274,4.44,P.concrete,.066);
    d.plate(668,-304,54,28,P.old,.042);
    d.containers(672,-300,2,2,1,{seed:117});
    d.carPark(708,-196,17,1,{seed:11,fill:.37});
    for (let j=0;j<22;j++) plant(751+7*hash(99,j),-355+j*5.6,2.5+hash(942,j)*2.2);
  });
}
