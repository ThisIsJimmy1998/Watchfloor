// Runway 27 faces the coral shelf. Keep the trees either side of its
// approach and carry patches of short seaward grass past the patrol road.
import {P, paint, hash} from './target-works.js';
import {parking} from './airfield-district.js';
import {van} from './airfield-vehicles.js';
import {apronDoor, apronDrive} from './airfield-hangars.js';
import {fireEngine} from './airfield-fire.js';
import {inside} from './land-outlines.js';

// Grow small stands and a lower fringe of beach scrub. The taller palms
// clear the approach lamps and the unsealed road behind the perimeter.
export function beachGroves(site, ground, top, trees, palms) {
  for (const [n, [u,v,r]] of [
    [1611,-183,45],[1633,-117,27],[1590,-98,26],[1649,-67,26],
    [1587,86,15],[1648,114,47],[1608,189,37],[1649,247,39],
    [1587,302,21],[1634,351,56],[1625,462,41],
  ].entries()) {
    for (let i=0; i<r; i++) {
      const k = n * 100 + i, a = hash(17,k) * Math.PI * 2, reach = Math.sqrt(hash(18,k)) * r;
      const s = u + reach * Math.cos(a), t = v + reach * Math.sin(a);
      if (s < 1578 || Math.abs(t) < 56) continue;
      const [x,z] = site([s,t]);
      if (!inside(ground,x+17,z)) continue;
      const size = (2.2 + 5.8 * hash(20,k)) * (1.1 - .46 * reach / r);
      if (i % 9 === 0 && Math.abs(t) > 79) palms.push({x,z,y:top,r:size,palm:true});
      else trees.push([x,z,size]);
    }
  }
}

// The run-up point has the same pavement level as the parallel taxiway.
// A flared turn from the last link leads up to the steel deflector.
export function runUpBay(d, pave, taxiway, yellow) {
  const edge = taxiway + 11.5;
  pave.lay([[1050.5,edge],[1073.5,edge],[1074,198],[1077,211],[1084,218],
    [1094,220],[1157,220],[1157,280],[1089,280],[1089,258],[1071,249],
    [1058,234],[1051,216]], {...pave.concrete, color:0xa19f96});
  d.in(0,0,0,() => {
    d.line(1062,taxiway,1062,211,.29,yellow);
    d.arc(1101,211,39,Math.PI,Math.PI / 2,.29,yellow,.06,20);
    d.line(1101,250,1119,250,.29,yellow);
    d.line(1119,245,1119,255,.33,yellow);
    d.stain('grime',1120,250,40,31,0,true,.033);
    d.stain('rubber',1128,250,30,8,0,false,.034);
    // Brace the outer face. The upper edge leans toward the pad.
    d.blastFence(1151,278,1151,222,4);
    for (const y of [1,2,3]) d.box(1151 + (2 - y) * .45,250,.39,56,.12,P.steel,y);
    d.line(1143,222,1143,278,.32,paint(0xb4432c),.06);
    for (let z=224; z<=276; z+=4) d.line(1143,z-2,1147,z,.28,yellow);
  }, .3);
}

// Lead-ins match the two fixed-wing positions and terminate outside the
// helicopter rings. The east end of this lane stops before the shoulder.
export function patrolRamp(d, taxiway, yellow, white, slab) {
  d.line(640,226,960,226,.3,yellow);
  d.line(800,taxiway,800,226,.3,yellow);
  for (const [i,u] of [670,780,886,930].entries()) {
    const rotary = i >= 2, stop = rotary ? 290 : i ? 268 : 273;
    d.line(u,226,u,stop,.29,yellow);
    d.figures(String(11 + i),u+6,240,2.6,white,.07,Math.PI);
    if (rotary) d.helipad(u,300,9,slab);
    else d.line(u-5,stop,u+5,stop,.34,yellow);
    d.stain('grime',u,rotary ? 300 : stop+12,rotary ? 17 : 31,rotary ? 16 : 38,0,true,.033);
    d.stain('oil',u+1,stop+9,3.7,4.6,.4*i,true,.034);
  }
  for (const u of [630,715,837,908,964])
    d.line(u,242,u,322,.22,white,.06,3,2);
  for (const v of [330,337]) d.line(622,v,978,v,.21,white);
  d.line(622,333.5,978,333.5,.14,white,.06,3,4);
  for (const [u,v,yaw,covered] of [[645,313,0,true],[808,313,.21,false],[952,314,Math.PI,true]]) {
    d.plate(u,v,10,4,P.old,.014);
    van(d,u,v,yaw,covered,.32);
  }
}

// The apron surface is 30 cm above the grass. Carry that level right
// through to the doors, including the outlying patrol and helicopter bays.
export function hangarAccess(d, pave, apron, yellow) {
  const back = apron.far;
  const {tie,lay} = apronDoor(d,pave,yellow);
  tie(-180,84,back,410,[-180]);
  tie(120,87,back,401,[92,120,148]);
  tie(330,74,back,406,[330-70/3,330,330+70/3]);
  tie(800,94,340,368,[800]);
  tie(940,54,340,370,[927.5,952.5]);
  lay(apron);
  lay({a:620,b:980,near:200,far:340});

  // Light vehicles reach both aprons from the service street. Leave
  // through access between the hangar walls, the side annex and masts.
  const drive = path => d.road(path,5.7,P.old,.086);
  apronDrive(d,-98,500,395);
  drive([[-98,454],[-131,454]]);
  apronDrive(d,230,500,395);
  drive([[230,448],[159,448]]);
  drive([[230,451],[385,451]]);
  apronDrive(d,385,451,back);
  apronDrive(d,730,500,340);
  drive([[730,445],[982,445],[982,368],[974,360]]);
  apronDrive(d,974,360,340);
  drive([[870,445],[870,340]]);
  for (const [x,z,n,seed] of [[-113,449,6,481],[200,443,11,482],[341,446,8,483],
    [812,440,11,484],[931,440,13,485]]) parking(d,x,z,n,1,{seed,fill:.64});
}

// Continue the terminal slab to the gallery, freight doors and rescue
// bays. All three are flush with the aircraft parking surface.
export function terminalApron({a,b,near,far}) {
  return [[a,near],[a,far],[-676,far],[-676,far-27],[-244,far-27],[-244,far],
    [-216,far],[-216,-357],[-164,-357],[-164,far],[b,far],
    [b,-239],[-100,-234],[-100,-186],[b,-181],[b,near]];
}

export function civilService(d,lights) {
  const white = paint(0xece9db), red = paint(0xb23f32);
  // The gravel containment pad and pump house fit entirely between
  // the western fence and the raised concrete edge.
  d.tankFarm(-785,-200,1,2,6,8);
  const road = points=>d.road(points,5.7,P.old,.086);
  road([[-780,-470],[-780,-228],[-766,-228],[-766,-204]]);
  road([[-780,-411],[-720,-411],[-720,-388],[-710,-388]]);
  d.in(-760,-245,Math.PI/2,()=>apronDrive(d,0,-20,0));
  d.claim(-771,-235,15,43);
  // The garage opens directly onto the apron. Wheels, shadows and
  // stopping lines share the same local concrete elevation.
  d.in(-90,-210,-Math.PI/2,()=>{
    d.shed(0,0,46,20,7,{roof:P.roofRed,doors:5,seed:7});
    d.box(-27,-2,8,12,8,P.cream);
    d.plate(-27,-2,8.4,12.4,P.roofFlat,8.02);
    d.box(27,-4,4,4,15,P.brick);
    d.plate(27,-4,4.6,4.6,P.roofFlat,15.02);
    d.claim(0,15,65,38);
    rescueOffice(d);
    for (let i=-2; i<=2; i++) {
      const u=i*9.2;
      for (const side of [-1,1]) {
        d.box(u+side*3,10.49,.33,.33,1.2,P.plant);
        d.line(u+side*3.15,10.7,u+side*3.15,29,.19,white,.35);
      }
      if (i!==0 && i!==-2)
        d.in(u,19.5,-Math.PI/2,()=>fireEngine(d,i===2?P.plant:P.red),.304);
      d.stain('rubber',u,21,3.5,18,0,false,.331);
    }
    d.line(-22.5,28,22.5,28,.47,red,.35);
    d.line(-22.5,29,22.5,29,.23,white,.35);
  });
  lights.spills.push([-110,-210,29,62,0,.21,.19]);
  for (const z of [-228.4,-210,-191.6]) lights.lamp(-101.25,z,'white',.81,5.64);
  // Rear access for both buildings from the terminal road.
  d.shed(-190,-370,50,26,8,{roof:P.roofBlue,doors:2,seed:10});
  road([[-80,-470],[-70,-460],[-70,-173],[-90,-173]]);
  road([[-70,-396],[-209,-396],[-209,-383]]);
  road([[-170,-396],[-170,-383]]);
  apronDrive(d,-138,-396,-330);
  d.in(-120,-260,-Math.PI/2,()=>apronDrive(d,0,-50,0));
  d.in(-120,-173,-Math.PI/2,()=>apronDrive(d,0,-30,0));
  for (const u of [-202.5,-177.5]) {
    for (const s of [-1,1]) d.line(u+s*4,-356,u+s*4,-332,.23,white,.35);
    d.line(u-4,-333,u+4,-333,.3,red,.35);
  }
  van(d,-202.5,-349,Math.PI/2,true,.32);
}

// Two hangar rows use the same narrow taxiway to the active runway.
// Keep the longer apron continuous all the way back to the hangars.
export const clubApron = [[120,-120],[404,-120],[434,-145],[542,-145],
  [542,-229],[392,-229],[392,-170],[372,-150],[206,-150],[206,-147],[134,-147],
  [134,-150],[120,-150]];

export function flyingClub(d,pave,yellow,white) {
  pave.lay(clubApron,pave.concrete);
  d.claim(257,-135,274,30,3);
  d.claim(467,-184,150,93,4);
  d.claim(482,-84,25,123,6);
  pave.lay([[459,-145],[505,-145],[492,-132],[492,-35.5],[505,-22.5],
    [459,-22.5],[472,-35.5],[472,-132]],pave.asphalt);
  for (const u of [150,190])
    d.shed(u,-160,30,26,7,{roof:P.roofGrey,style:'vault',doors:1,seed:u-273});
  for (let i=0; i<4; i++)
    d.shed(412+35*i,-241,29,24,7,{roof:i===1?P.roofGrey:P.white,doors:2,plant:false,seed:i+40});

  const road=points=>d.road(points,5.7,P.old,.086);
  road([[552,-211],[552,-260],[541,-267],[111,-267],[111,-191],[228,-191]]);
  road([[183,-191],[183,-173]]);
  apronDrive(d,228,-267,-150);
  apronDrive(d,360,-267,-150);
  d.in(542,-211,-Math.PI/2,()=>apronDrive(d,0,-10,0));
  parking(d,395,-261,6,1,{seed:501,fill:.61});
  parking(d,160,-185,9,1,{seed:502,fill:.71});

  d.in(0,0,0,()=>{
    d.line(482,-22.5,482,-167,.35,yellow);
    d.path([[517,-167],[412,-167],[381,-134],[150,-134]],.33,yellow);
    for (const u of [150,190]) d.line(u,-134,u,-146,.29,yellow);
    for (const sign of [-1,1]) {
      d.line(482+sign*9,-128,482+sign*9,-39,.23,yellow);
      d.line(127,-134+sign*12.1,377,-134+sign*12.1,.21,white);
    }
    for (let i=0; i<4; i++) {
      const u=412+35*i;
      d.line(u,-167,u,-211,.33,yellow);
      d.line(u-3,-211,u+3,-211,.31,yellow);
      d.figures(String(i+6),u+4.6,-177,2.86,white,.08);
      d.stain('grime',u,-199,18,24,0,true,.031);
      for (const s of [-1,1]) {
        d.line(u+s*14,-181,u+s*14,-224,.21,white,.059,2,1);
        d.line(u+s*7.25,-216,u+s*7.25,-228,.23,yellow);
      }
    }
    for (const u of [427,497]) {
      d.plate(u,-218,4.09,10,P.old,.018);
      van(d,u,-218,Math.PI/2,u===497,.32);
    }
  },.3);
}

export function civilLamps(lights,civil) {
  for (const u of [...civil.links,482]) {
    const offset = u===482 ? 11:12.5;
    for (const s of [-1,1]) for (let v=-45;v>=-129;v-=27)
      lights.lamp(u+offset*s,v,'blue',.72);
  }
  for (let x=civil.apron.a+6;x<civil.apron.b;x+=36)
    if (!civil.links.some(u=>Math.abs(u-x)<28)) lights.lamp(x,-149,'blue',.66);
  for (let x=126;x<400;x+=32) lights.lamp(x,-119,'blue',.66);
  for (const x of [446,516]) lights.lamp(x,-144,'blue',.69);
  for (const u of [150,190,412,447,482,517]) {
    const z = u<200?-146:-228;
    lights.lamp(u,z,'white',.88,5.15);
    lights.spills.push([u,z+7,34,32,0,.19,.41]);
  }
}

// Dispatch windows face the loading strip. Hose-drying rails and the
// training ladder are on the landward side, outside the garage clearances.
function rescueOffice(d) {
  for (const level of [1.54,4.86]) {
    d.box(-27,4.08,6.79,.18,1.74,P.roofDark,level);
    d.box(-27,4.19,6.57,.07,1.54,P.glass,level+.1);
    d.box(-27,4.48,7.17,1.06,.13,P.roofRed,level+1.75);
    for (const x of [-28.7,-27,-25.3]) d.box(x,4.26,.119,.114,1.61,P.galv,level+.07);
    d.box(-31.12,-2,.29,7.17,1.72,P.roofDark,level);
    d.box(-31.28,-2,.09,6.89,1.54,P.glass,level+.09);
  }
  d.box(-27,-8.14,1.7,.32,2.4,P.door);
  d.box(-27,-8.84,3.6,1.91,.17,P.roofRed,2.48);
  d.road([[-27,-8],[-27,-20]],2.5,P.concrete,.093);
  d.road([[27,-2],[27,4],[37,4]],2.1,P.concrete,.091);
  for (let i=0; i<4; i++) {
    const h=i*3.54;
    d.box(27,-4,4.13,4.13,.21,P.fresh,h+.09);
    d.box(27,-1.92,1.57,.19,2.58,P.roofDark,h+.3);
    d.box(27,-1.81,1.21,.08,2.34,i?P.glass:P.door,h+.42);
    d.box(29.08,-4,.19,1.71,1.63,P.glass,h+1.2);
    d.box(29.4,-4,.73,2.08,.14,P.kerb,h+1.12);
  }
  for (const s of [-1,1]) d.box(27+s*.45,-6.38,.083,.091,15.45,P.steel);
  for (let h=.4;h<15;h+=.45) d.box(27,-6.38,.93,.068,.07,P.galv,h);
  for (const s of [-1,1]) {
    for (const u of [-1.98,0,1.98]) {
      d.box(27+u,-4+1.98*s,.06,.06,1.08,P.steel,15);
      if (!u) d.box(27+s*1.98,-4,.06,.06,1.08,P.steel,15);
    }
    for (const h of [15.5,16.06]) {
      d.box(27,-4+1.98*s,4,.06,.07,P.galv,h);
      d.box(27+s*1.98,-4,.06,4,.07,P.galv,h);
    }
  }
  for (let i=-2;i<=2;i++) {
    const x=i*9.2;
    d.box(x,10.86,.89,.61,.21,P.white,5.42);
    for (const side of [-1,1]) d.box(x+side*2.86,10.19,.21,.39,5.19,P.steel,.3);
    if (hash(18,i+2)<=.7) continue;
    // Partly raised shutters in front of the shadowed bays.
    d.box(x,10.18,5.53,.11,1.02,P.galv,4.03);
    for (let j=0;j<4;j++) d.box(x,10.26,5.51,.069,.05,P.roofDark,4.08+j*.25);
  }
}
