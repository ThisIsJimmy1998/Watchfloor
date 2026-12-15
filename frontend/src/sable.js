import * as THREE from 'three';
import {buildShell} from './sable-shell.js';
import {buildCabin} from './sable-cabin.js';
import {buildRig} from './sable-rig.js';

// Cool, slightly chalked enamel and dark blue steel. Reserve the warm paint
// for small items on the working deck.
const ivory=0xd5dcda, shadow=0x949fa0, brass=0x847460, orange=0xb54d2b;
const blue=0x253d50, deep=0x152839, black=0x121c23, rubber=0x222629, glass=0x183445;
const sides=[-1,1], tau=Math.PI*2, lerp=THREE.MathUtils.lerp;
const up=([x,y,z],h)=>[x,y+h,z];
const along=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

export function buildSable({finish,weatherHull}) {
  const group=new THREE.Group(), paint=finish(), lamps=finish();
  group.name='Sable';
  const floor=group.userData.deckHeight=.58;
  const {face,deck,rod}=paint;

  function line(color,points,r) {
    for(let i=1;i<points.length;i++) rod(color,points[i-1],points[i],r);
  }
  function rail(points,h=.164) {
    for(const dy of [.47*h,h]) line(ivory,points.map(p=>up(p,dy)),dy===h ? .01 : .005);
    points.forEach((p,i)=>{
      const next=points[i+1] || p;
      const steps=Math.max(1,Math.ceil(Math.hypot(...next.map((n,j)=>n-p[j]))/.317));
      for(let j=0;j<steps;j++) {
        const base=along(p,next,j/steps);
        rod(ivory,base,up(base,h),.009);
      }
    });
  }
  // Cross sections of a hanging tire or a striped flotation ring in the X/Y plane.
  function ring(x,y,z,r,tire=false) {
    const segments=20;
    const profile=tire ? [[.54,-.17],[.81,-.26],[.96,-.21],[1,-.12],[1,.12],[.96,.21],[.81,.26],[.54,.17]] :
      [[.55,-.07],[.77,-.22],[1,-.09],[1,.09],[.77,.22],[.55,.07]];
    const section=i=>profile.map(([a,b])=>[x+r*a*Math.cos(tau*i/segments),
      y+r*a*Math.sin(tau*i/segments),z+r*b*(tire ? .7 : 1)]);
    for(let i=0;i<segments;i++) {
      const a=section(i), b=section(i+1);
      const color=tire ? rubber : i%5===2 ? ivory : orange;
      a.forEach((p,j)=>{
        const k=(j+1)%a.length;
        face(tire && k===0 ? black : color,p,b[j],b[k],a[k]);
      });
    }
  }

  const materials={paint,lamps,floor,ivory,shadow,deep,blue,black,brass,rubber,glass};
  const {stations,openRail,edge,breadth,smooth}=buildShell(materials);
  for(const s of sides) {
    line(black,stations.map(st=>edge(st,s,.75,.006)),.019);
    line(0x4d5b63,openRail.map(st=>edge(st,s,1)),.016);
    rail(openRail.map(st=>edge(st,s,1,-.025)));
    for(const x of [-2.12,-1.98,-1.84,.92,1.06]) {
      const y=floor*.69;
      rod(0x4a5150,[x,y,s*.845],[x,y,s*.869],.034,10);
      rod(black,[x,y,s*.867],[x,y,s*.875],.024,10);
    }
    // A stockless anchor housed under the flare, and draught marks at the stem.
    const frame=stations.find(st=>st[0]===2.92), hawse=edge(frame,s,.84,.004);
    rod(0x4d5b63,[hawse[0],hawse[1],hawse[2]-s*.03],[hawse[0],hawse[1],hawse[2]+s*.02],.05,10);
    rod(black,[hawse[0],hawse[1],hawse[2]+s*.018],[hawse[0],hawse[1],hawse[2]+s*.026],.034,10);
    const crown=edge(frame,s,.6,.03);
    rod(black,[hawse[0],hawse[1],hawse[2]+s*.03],crown,.014,6);
    rod(black,[crown[0]-.075,crown[1]+.01,crown[2]],[crown[0]+.075,crown[1]+.01,crown[2]],.021,6);
    const stem=stations.find(st=>st[0]===3.38);
    for(let i=0;i<6;i++) {
      const a=edge(stem,s,.2+i*.075,.006), b=edge(stem,s,.228+i*.075,.006);
      face(ivory,a,[a[0]+.05,a[1],a[2]-s*.028],[b[0]+.05,b[1],b[2]-s*.028],b);
    }
    // Worn tires hang on paired lines. Offset a few ties so that neither
    // gunwale looks like a repeated string of identical rings.
    for(const [x,w,y,r,slack] of [[-3.29,.887,.372,.129,-.027],[-2.46,.913,.322,.151,.01],
      [-1.22,.92,.356,.136,.044],[-.38,.92,.334,.147,-.014],[.552,.92,.314,.136,.021],
      [1.578,.912,.336,.141,-.036],[2.29,.838,.389,.127,-.014]]) {
      const z=s*(w*breadth+.029), cy=y+s*slack*.45;
      ring(x,cy,z,r,true);
      for(const d of sides) {
        const a=[x+d*.092+slack,floor+.019,s*(w*breadth-.024)];
        line(0x796e5c,[a,[a[0],floor+.011,z],[x+d*.047,cy+.77*r,z+s*.026],
          [x+d*.041,cy+.48*r,z+s*.027],[x+d*.04,cy+.46*r,z]],.007);
      }
    }
    for(const [x,y,z] of [[-3.08,.58,.745],[-.81,.58,.73],[2.59,.657,.553]]) {
      deck(deep,x,y-.012,s*z,.221,.036,.094,.012);
      for(const dx of [-.059,.059]) {
        rod(blue,[x+dx,y,s*z],[x+dx,y+.099,s*z],.026,8);
        rod(shadow,[x+dx,y+.099,s*z],[x+dx,y+.112,s*z],.035,8);
      }
    }
  }

  buildCabin({...materials,ring,rail});
  buildRig(materials);

  // Paired reels of line and stacks of ribbed fish boxes in faded enamel.
  deck(blue,-2.213,floor,0,.549,.068,1.181,.064);
  rod(black,[-2.213,.854,-.585],[-2.213,.854,.585],.074,8);
  for(const s of sides) {
    deck(shadow,-2.213,.648,s*.55,.361,.247,.097,.018,0,-.036);
    for(const z of [.049,.445])
      rod(blue,[-2.213,.854,s*z],[-2.213,.854,s*(z+.036)],.239,16);
    for(let j=0;j<10;j++) {
      const z=.085+.036*j;
      rod(j%2 ? 0x85765a : 0x988563,[-2.213,.854,s*z],[-2.213,.854,s*(z+.036)],.186,12);
    }
  }
  for(const [x,z,count,color] of [[-1.615,.308,2,0x3c6364],[-1.136,.308,1,0x876042],
    [-1.615,-.307,1,0x4b6968],[-1.136,-.307,3,0x394e5b]]) {
    for(let i=0;i<count;i++) {
      const y=floor+i*.161;
      deck(color,x,y,z,.428,.132,.459,.014,0,.012);
      deck(shadow,x,y+.132,z,.457,.029,.488,.014);
      for(const s of sides) {
        for(let j=-2;j<=2;j++) rod(color,[x+.075*j,y,z+s*.228],[x+.075*j,y+.132,z+s*.248],.009);
        deck(black,x,y+.083,z+s*.242,.123,.029,.009);
      }
    }
    deck(deep,x,floor+count*.161,z,.394,.003,.422,.015);
  }
  smooth(paint.mount(group,true));
  lamps.mount(group,false);
  // Masthead, side, spreader and gantry lamps, and the two floodlit decks.
  group.userData.lamps=[[.621,2.81,0,1,.9,.74,.13],
    ...sides.flatMap(s=>[[1.434,1.725,s*.462,...(s>0 ? [.15,1,.62] : [1,.17,.09]),.1],
      [.72,1.98,s*.563,1,.79,.49,.1],[-3.65,2,s*.69,1,.79,.49,.1]])];
  group.userData.pools=[[-2.5,0,1.15,1],[2.7,0,.6,.5]];
  return weatherHull(group,new THREE.Color(glass));
}
