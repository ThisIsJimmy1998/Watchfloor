// The eastern workshop sits at an angle between the two taxi approaches.
// Its back wall fills a large part of the view on short final for 24L.
import {P, paint} from './target-works.js';
import {parking} from './airfield-district.js';
import {apronDoor, apronDrive} from './airfield-hangars.js';
import {baggageTrain, van} from './airfield-vehicles.js';

export const eastShop = {u:2118, v:265, yaw:-1.29};
const white = paint(0xe6e6d7);
const yellow = paint(0xd9ac2d);

// Ground power trailers, restrained loads and a shuttle share marked
// equipment bays between the apron stands. Leave the two live taxi
// lanes and the tow path down each stand entirely free of equipment.
const safety = paint(0xbd5635);
function powerCart(d, x, z, yaw) {
  d.in(x,z,yaw,()=>{
    d.box(0,0,3.51,1.68,.24,P.dark,.46);
    d.taper(0,0,3.31,1.56,1.32,P.plant,.7,0,.97,.88);
    d.box(0,0,3.22,1.4,.09,P.white,2.02);
    d.box(-2.36,0,1.4,.13,.14,P.steel,.52);
    d.box(-2.92,0,.12,.12,.52,P.steel);
    for (const side of [-1,1]) {
      d.box(.83,side*.772,1.29,.09,.83,P.dark,.96);
      for(let j=0;j<5;j++) d.box(.83,side*.831,1.24,.06,.053,P.steel,1.04+j*.157);
      d.box(-.97,side*.772,.69,.08,.47,P.door,1.13);
      d.box(-.91,side*.824,.35,.05,.16,P.red,1.26);
      for (const u of [-1.16,1.16]) {
        d.lie(u,side*.836,.335,.29,P.rubber,.335,Math.PI/2);
        d.lie(u,side*.991,.183,.075,P.galv,.335,Math.PI/2);
      }
    }
  });
}

export function apronEquipment(d, field) {
  const z=field.back-81;
  for (const [x,shift,cargo] of [[-438,2,false],[-95,10,false],[166,0,false],[657,-3,true],[805,4,true]]) {
    d.in(x,z+shift,0,()=>{
      const half=cargo?15:10;
      d.path([[-8,half],[-8,-half],[8,-half],[8,half]],.27,white,.048);
      d.line(-8,half,8,half,.23,white,.048,1.3,1);
      d.line(-8,-half+2.3,8,-half+2.3,.22,safety,.05);
      for(let i=-7;i<=7;i+=2) d.line(i-.9,-half,i+.9,-half+2.3,.21,safety,.051);
      d.stain('grime',0,0,15,half*1.8,.13,true,.038);
      for (const u of [-6,6]) {
        d.box(u,-half+1,.46,.46,.08,P.rubber);
        d.cone(u,-half+1,.21,.7,P.orange,.074);
        d.pole(u,-half+1,.122,.109,P.white,.365);
      }
      if(x!==805) powerCart(d,2.8,-half+5.3,x<0?Math.PI:.06);
      if(x!==-95) van(d,-4.4,half-5,x===166?1.45:-1.62,cargo,.31);
      if(cargo) {
        if(x===805) baggageTrain(d,4,7,-Math.PI/2,P.cream,0);
        for (let j=0;j<3;j++) {
          const v=-10+j*4;
          d.box(-4.33,v,3.3,2.85,.23,P.steel);
          d.taper(-4.33,v,3,2.62,1.56,j===1?P.door:P.timber,.23,0,.88,.91);
          for (const u of [-5.11,-3.55]) d.taper(u,v,.12,2.68,1.6,P.cream,.23,0,1,.91);
        }
      }
    });
  }
}

// Continue both ends of the drive. Express the junctions in the local
// workshop frame to keep the concrete pad and through route together.
export function workshopDrive(d) {
  const {u,v,yaw} = eastShop, c = Math.cos(yaw), s = -Math.sin(yaw);
  // Across to the lower yard at v=161, then around to the road from
  // (2180,300) to (2100,1090) on the east side of the field.
  const join = (161-v-51*c)/s;
  const turn = 77, slope = 80/790;
  const end = (u+turn*c-2180+(v+turn*s-300)*slope)/(s-c*slope);
  d.road([[join,51],[-71,51],[-61,34],[56,33],[68,33],[turn,24],[turn,end]],6,P.tarmac,.123);
  for (const sign of [-1,1]) {
    d.line(-60,34+sign*2.7,67,33+sign*2.7,.16,white,.13);
    d.line(turn+sign*2.7,22,turn+sign*2.7,end+5,.16,white,.13);
    d.line(-71,51+sign*2.7,join+5,51+sign*2.7,.16,white,.13);
  }
  for (let i=0;i<4;i++) {
    const x = 49+i*5;
    d.line(x,16,x,26,.16,white,.13);
    if (i===1 || i===3) van(d,x-2.5,21,Math.PI*.5,i===3,.072);
  }
  for (const x of [-27.36,0,27.36]) {
    d.line(x,25,x,30,.22,yellow,.14);
    d.line(x-2,25,x+2,25,.22,yellow,.14);
    d.stain('grime',x,26,15,7,.02,true,.125);
  }
}

// Keep the shell's dark inner lining on the inside. A clerestory over
// each bay, ribbed siding, rain spouts and a raised service walk face the
// perimeter road. All permanent parts join the existing workshop mesh.
export function workshopBack(d) {
  const bay = 18*1.52, span = 3*bay;
  d.box(0,-21.88,span,.29,17.98,P.wall);
  d.box(0,-22.05,span,.21,1.12,P.joint);
  d.box(0,-22.1,span,.17,.87,P.roofBlue,10);
  d.box(0,-23.26,span+1.4,.32,.43,P.steel,17.64);
  d.box(0,-23.3,span+1.6,.43,.14,P.white,17.97);
  d.box(0,-24.45,span+3,5,.14,P.concrete,.07);
  for (let k=-1; k<=1; k++) {
    const x = k*bay;
    d.box(x,-22.11,bay-1,.23,2.67,P.roofDark,13.4);
    for (let j=-3; j<=3; j++) {
      const u = x + j*bay/7;
      d.box(u,-22.25,bay/7-.32,.14,2.23,P.glass,13.63);
      d.box(u,-22.33,.1,.09,2.24,P.galv,13.62);
      d.box(u,-22.05,.083,.12,12.1,P.kerb,1.19);
    }
    for (const sign of [-1,1]) {
      const u = x + sign*8;
      d.box(u,-22.17,2.9,.36,2.22,P.roofGrey,6.18);
      for (let j=0;j<5;j++) d.box(u,-22.38,2.63,.18,.17,P.roofDark,6.4+.36*j);
    }
    d.box(x,-22.21,2.16,.32,2.86,P.door,.21);
    d.box(x,-22.4,1.65,.10,.65,P.glass,1.8);
    d.box(x,-23.16,4.6,2.64,.21,P.roofBlue,3.44);
    for (const sign of [-1,1]) {
      d.box(x+sign*2,-24.21,.13,.13,3.26,P.galv,.21);
      d.box(x+sign*2,-24.21,.26,.26,.34,P.kerb,.21);
    }
    d.box(x,-22.64,.71,.64,.11,P.white,3.3);
  }
  // Join the service walk to the perimeter road beside the west exit.
  d.road([[-27.36,-26],[-27.36,-37],[-36,-46],[-36,-70]],2.3,P.concrete,.109);
  for (let i=0;i<=3;i++) {
    const x = (i-1.5)*(bay-.22);
    d.box(x,-22.41,.42,.84,17.76,P.steel,.21);
    d.box(x,-22.56,.39,1.58,.33,P.galv,17.5);
    for (let j=1;j<5;j++) d.box(x,-22.46,.49,.9,.13,P.galv,j*3.5);
  }
}

// The rear doors and the open maintenance bays face in opposite directions.
export function workshopLights(lights) {
  const {u,v,yaw} = eastShop, c = Math.cos(yaw), s = -Math.sin(yaw);
  const point = (x,z) => [u+x*c-z*s,v+x*s+z*c];
  for (const x of [-27.36,0,27.36]) {
    lights.lamp(...point(x,-22.99),'flood',.54,2.92);
    lights.spills.push([...point(x,-25),11,8,-yaw,.31,.65]);
    lights.lamp(...point(x,22.7),'white',.9,17.29);
    lights.spills.push([...point(x,28),35,31,-yaw,.23,.14]);
  }
}

// Clear all hangar openings, including the wider paved mouth at the
// apron edge. The old regular mast spacing put poles in front of doors.
export const guamMasts = {
  long: [-1440,-1290,-1080,-1000,-844,-665,-590,-425,-258,-95,8,116,292,355,532,718,816,988,1180,1260],
  north: [-640,-450,-224,-127,96,251],
  east: [1340,1508,1620],
};

export function guamHangars(d,pave,field) {
  const {tie,lay} = apronDoor(d,pave,yellow);
  const back = field.apron.far, north = field.north.apron.far;
  const shed = (x,width,bays,edge,door) => {
    const centres = Array.from({length:bays},(_,i) => x + width*((i+.5)/bays-.5));
    tie(x,width+4,edge,door,centres);
  };
  for (const [x,width] of [[-1170,100],[-930,100],[-520,96],[-330,96],[200,130],[420,96],[900,110]])
    tie(x,width+4,back,back+17,[x]);
  shed(-730,70,3,back,back+18);
  shed(640,90,4,back,back+17);
  shed(1120,80,3,back,back+17);
  for (const x of [-520,-300]) tie(x,84,north,north-20,[x]);
  shed(-60,70,3,north,north-19);
  for (const x of [1380,1440]) tie(x,28,800,844,[x]);
  shed(1560,70,2,800,857);
  lay(field.apron,field.lane);
  lay(field.north.apron,field.north.apron.near-22);
  lay({a:1300,b:1640,near:640,far:800},field.lane);
}

// Long service street on the landward side of the hangars, with short
// drives to the tower, equipment yard and the parking by the terminal.
export function apronRoads(d, field) {
  const road = (path, width = 5.7, y = .086) => d.road(path,width,P.old,y);
  const back = field.apron.far;
  for (const x of [-1460,-1044,-635,-169,318,764,1059,1229]) apronDrive(d,x,1090,back);
  road([[-1460,1049],[1229,1049]]);
  road([[-1460,948],[-1405,948],[-1405,959]],4.6);
  road([[-51,1049],[-51,1002]],3.4);
  road([[-169,1018],[103,1018],[103,979],[90,979]]);
  road([[103,1018],[103,1049]]);
  road([[1010,1049],[1010,1039]],4);
  road([[1059,1068],[969,1068]]);
  road([[971,1068],[971,1049]]);
  for (const [x,count,seed] of [[-1200,11,191],[-888,9,192],[-493,13,193],
    [-303,10,194],[224,15,195],[467,10,196],[600,7,197],[837,12,198],[1156,9,199]])
    parking(d,x,1043,count,1,{seed,fill:.68});

  // The north ramp is approached from the magazine road. Carry the
  // drives around the ends of the hangars, beyond the west side annex.
  for (const x of [-607,-171,227]) apronDrive(d,x,-1080,field.north.apron.far);
  road([[-607,-963],[227,-963]]);
  road([[180,-963],[180,-902]],4.5);
  for (const [x,n,seed] of [[-489,9,207],[-292,12,208],[20,10,209]])
    parking(d,x,-969,n,1,{seed,fill:.52});

  // Crash tenders can exit toward the apron or the main street. The
  // raised pipeline ducks under the access road immediately to the east.
  apronDrive(d,1490,1090,800,8);
  road([[1356,1090],[1356,976],[1490,976]],8);
  d.claim(1420,989,51,24,1);
  d.plate(1420,989,51,23,P.old,.037);
  for (const x of [1401.6,1410.8,1420,1429.2,1438.4])
    d.line(x,980,x,984.4,.22,yellow,.088);
  road([[1490,887],[1560,887],[1560,882]],5.5);
  parking(d,1541,893,9,1,{seed:210,fill:.77});
}

export const dispersals = [
  [-1380,-690],[-1180,-700],[-980,-690],
  [560,-700],[780,-690],[1000,-700],[1220,-690],
];

export const rotorLinks = [-560,160];
export const northEntries = n => [n.cross[0],-700,0,700,n.cross.at(-1)];

// Continue the edge lights between flared openings. Keep the raised
// fittings back from turns and leave the taxi and runway centres clear.
export function northGuidance(d, field, lights) {
  const n = field.north, v = n.taxiway, rw = field.runways[1];
  const entries = northEntries(n), a = entries[0], b = entries.at(-1);
  for (let x=a; x<=b; x+=30) {
    if (!entries.some(u=>Math.abs(x-u)<29)) lights.lamp(x,v+12.5,'blue',.69);
    if (!rotorLinks.some(u=>Math.abs(x-u)<41) &&
        !dispersals.some(([u])=>Math.abs(x-u)<43)) lights.lamp(x,v-12.5,'blue',.69);
  }
  for (const x of entries) {
    d.line(x,v,x,rw.v,.3,yellow);
    for (const side of [-1,1])
      for (let z=v+32;z<rw.v-rw.width/2-16;z+=27)
        lights.lamp(x+side*12.5,z,'blue',.69);
  }
  for (const x of rotorLinks) {
    d.line(x,v,x,n.apron.near-22,.3,yellow);
    for (const side of [-1,1]) {
      lights.lamp(x+side*25,v-12.5,'blue',.69);
      lights.lamp(x+side*12.5,v-35,'blue',.69);
      lights.lamp(x+side*25,n.apron.near+1,'blue',.69);
    }
  }
}

// One outline runs from the western crossover along all seven turnouts.
// A flare at each end lets the aircraft turn onto the narrow neck without
// cutting a sharp corner or crossing an overlapping slab.
export function northTaxiway(north) {
  const a = north.cross[0]-11.5, b = north.cross.at(-1)+11.5;
  const edge = north.taxiway-11.5, near = north.taxiway+11.5;
  const points = [[a,near],[a,edge]];
  for (const [x,z] of dispersals) {
    points.push([x-25,edge],[x-9,edge-16],[x-9,z+53]);
    const start = .43;
    for (let j=0;j<=24;j++) {
      const angle = start + (2*Math.PI-2*start)*j/24;
      points.push([x-46*Math.sin(angle),z+46*Math.cos(angle)]);
    }
    points.push([x+9,z+53],[x+9,edge-16],[x+25,edge]);
  }
  return [...points,[b,edge],[b,near]];
}

// Keep the reserve spaces open. Low perimeter fittings, stop bars and
// service parking give scale to the concrete without adding aircraft.
export function dispersalMarkings(d, north, lights) {
  const lane = north.taxiway, red = paint(0xb74636);
  for (const [i,[x,z]] of dispersals.entries()) {
    for (const sign of [-1,1]) {
      d.arc(x+sign*18,lane-18,18,Math.PI/2,sign<0 ? 0 : Math.PI,.31,yellow);
      d.path([[x+sign*23,lane-12],[x+sign*8,lane-28],[x+sign*8,z+52],
        [x+sign*18,z+41]],.23,white);
      lights.lamp(x+sign*10.2,lane-37,'blue',.71);
      lights.lamp(x+sign*27,lane-12.5,'blue',.69);
    }
    d.line(x,lane-18,x,z-9,.31,yellow);
    d.line(x-4,z-9,x+4,z-9,.39,yellow);
    d.figures(String(41+i),x+4,lane-32,3.1,white,.07);
    d.stain('grime',x,z,60,60,0,true);
    d.stain('oil',x+6,z-4,5,4,i*.29,true);
    d.stain('rubber',x,z+45,3.8,48,0,false,.031);
    d.arc(x,z,30,1.81,7.62,.41,yellow,.07,56);
    for (let j=0;j<36;j++) {
      const start = .5+j*.146;
      d.arc(x,z,42,Math.PI/2+start,Math.PI/2+start+.099,.29,white,.07,2);
    }
    const side = i % 2 ? 1 : -1;
    const bay = x + side*35;
    d.plate(bay,z-5,6.6,15,P.old,.014);
    for (const a of [-1,1]) d.line(bay+3.3*a,z-12.5,bay+3.3*a,z+2.5,.24,red);
    if (i===1 || i===4 || i===6) van(d,bay,z-4,Math.PI/2,i!==4,.32);
  }
}

export function northServiceRoad(d) {
  d.road([[800,-1080],[820,-900],[820,-852],[842,-817],[1250,-817]],7,P.tarmac,.087);
  d.road([[820,-852],[801,-817],[560,-817]],6,P.tarmac,.087);
  d.road([[1100,-817],[1100,-972]],4.4,P.gravel,.084);
  for (const [x,z] of dispersals) {
    if (x < 0) continue;
    apronDrive(d,x,-817,z-45.5,4.7);
  }
}

// Both western return curves feed into the cross-field lane. The two
// thresholds are staggered, so each bend sweeps out to its own radius.
// Keep one paved outline through the central T and both sweeps.
export function westernTaxiway(field) {
  const half=11.5, neck=-1784, turn=75;
  const throat = field.north.cross[0]-half;
  function loop(side,offset) {
    const south=side>0, runway=field.runways[south?0:1];
    // Pass between two approach bars. Ease towards the centre between
    // the workshop forecourt and the end of the runway overrun.
    const west=runway.a-210, end=south?field.links[0]:field.north.cross[0];
    const radius=132, lane=south?field.taxiway:-field.north.taxiway;
    const path=[];
    for (let j=0; j<=24; j++) {
      const t=j/24, x=neck+(west-neck)*t*t*(3-2*t), z=135+191*t;
      const slope=(west-neck)*6*t*(1-t)/191;
      const normal=offset/Math.hypot(1,slope);
      path.push([x-normal,side*(z+slope*normal)]);
    }
    for (let i=0; i<=24; i++) {
      const a=i*Math.PI/48, r=radius+offset;
      path.push([west+radius-r*Math.cos(a),side*(lane-radius+r*Math.sin(a))]);
    }
    path.push([end-half,side*(lane+offset)]);
    return path;
  }
  function fork(side,offset) {
    const r=turn+offset, path=[];
    for (let i=0; i<=18; i++) {
      const a=i*Math.PI/36;
      path.push([neck+turn-r*Math.cos(a),side*(turn-r*Math.sin(a))]);
    }
    path.push([throat-25,-side*offset]);
    if (offset<0) path.push([throat,side*(25-offset)]);
    else path.push([field.north.cross[0],0]);
    return path;
  }
  const inner = s=>[...loop(s,-half).reverse(),...fork(s,-half)];
  const outline = [...loop(-1,half).reverse(),...loop(1,half),
    ...inner(1),...inner(-1).reverse()];
  return {outline,loop,fork,neck};
}

export function westernMarkings(d,field,layout,lights) {
  const {neck,loop,fork}=layout;
  const through = [[neck,-135],[neck,135]];
  const guide = path=>{
    d.path(path,.52,paint(0x665e50),.042);
    d.path(path,.3,yellow,.056);
  };
  guide(through);
  d.line(neck-10.6,-135,neck-10.6,135,.23,yellow);
  for (let z=-120; z<=120; z+=30) lights.lamp(neck-12.5,z,'blue',.69);
  for (const side of [-1,1]) {
    const path=loop(side,0), lane=path.at(-1);
    guide(path);
    d.line(...lane,lane[0]+11.5,lane[1],.3,yellow,.056);
    const branch=fork(side,0);
    // Both turns use the same line from their tangent to the crossing.
    guide(side<0?branch:branch.slice(0,-2));
    d.line(neck+10.6,side*75,neck+10.6,side*135,.23,yellow);
    d.path(fork(side,-10.6),.23,yellow);
    for (const offset of [-10.6,10.6]) d.path(loop(side,offset),.23,yellow);
    for (const offset of [-12.5,12.5]) {
      const edge=loop(side,offset);
      let last=[neck-offset,side*120];
      for (let i=1;i<edge.length;i++) {
        const [x,z]=edge[i-1], [u,v]=edge[i];
        const steps=Math.ceil(Math.hypot(u-x,v-z)/28);
        for (let j=0;j<steps;j++) {
          const a=x+(u-x)*j/steps, b=z+(v-z)*j/steps;
          if (Math.abs(Math.abs(b)-380)<28 || Math.hypot(a-last[0],b-last[1])<24) continue;
          lights.lamp(a,b,'blue',.69);
          last=[a,b];
        }
      }
    }
    lights.lamp(neck+12.5,side*111,'blue',.69);
    const entry=fork(side,-12.5);
    for (const i of [0,6,12,18]) lights.lamp(...entry[i],'blue',.69);
    for (const u of [-1679,-1649,-1619]) lights.lamp(u,side*12.5,'blue',.69);
  }
}

// A van can pass the west workshops and turn back without crossing
// the taxiway. Keep the walking route beside the office and the turning
// area on the lower gravel grade all the way to the end of the drive.
export function workshopTurn(d) {
  d.claim(-1833,140,31,68,2);
  d.spot(-1833,161,11.8,P.gravel,.078);
  d.spot(-1833,161,10.4,P.tarmac,.127);
  d.road([[-1833,161],[-1833,128]],5.9,P.tarmac,.123);
  d.plate(-1833,125,24,16,P.old,.09);
  d.road([[-1833,126],[-1856,126]],2.7,P.fresh,.103);
  for (let i=0; i<5; i++) {
    d.line(-1830,119+i*3,-1823,119+i*3,.17,white,.112);
    if (i%2) van(d,-1826.5,117.5+3*i,0,i===1,.097);
  }
  for (const s of [-1,1]) d.line(-1833+s*2.62,134,-1833+s*2.62,150,.16,white,.131);
  d.arc(-1833,161,9.95,-1.19,2.74,.21,white,.137,32);
  d.arc(-1833,161,10.03,3.54,4.29,.21,white,.137,9);
  d.stain('oil',-1825,126,4.11,1.96,.46,true,.108);
}

// Narrow inspection drives link the existing huts to the perimeter.
// Their last bends stay outside the approach light bars on both ends.
export function inspectionTracks(d,field) {
  for (const runway of field.runways) for (const side of [-1,1]) {
    const u=side<0?runway.a-330:runway.b+330,v=runway.v+36;
    const end=v+17, road=side<0
      ? -2280+Math.max(0,end-400)*430/690
      : 2180+(end-300)*(end>300?-80/790:20/1200);
    const dx=road-u;
    const path=[[road,end],[u+dx*.63,end],[u+dx*.31,end-11],
      [u+side*14,v+6],[u+side*7,v+1],[u+side*4,v+1]];
    d.road(path,3.83,P.gravel,.073);
    for (const offset of [-.89,.89])
      d.path(path.map(([x,z])=>[x,z+offset]),.48,P.old,.088);
    d.claim(u,v,14,10,1);
    d.plate(u,v,11,8,P.gravel,.079);
    d.plate(u,v+2.3,5,1.53,P.concrete,.091);
    d.box(u-.64,v+1.56,1,.129,2.03,P.door,.087);
    d.box(u+1,v+1.58,.973,.182,.803,P.galv,1.03);
    d.box(u-.61,v+1.98,1.89,1.09,.149,P.roofGrey,2.18);
    d.line(u,v-3,u,v-14,1.47,P.kerb,.062);
  }
}
