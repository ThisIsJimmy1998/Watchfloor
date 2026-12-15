import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const ivory=0xf1eee1, charcoal=0x222d32, iron=0x677982, yellow=0xffbb22;
const orange=0xff5913, silver=0xb1b9b7, sides=[-1,1], right=Math.PI/2;

// Display units. Both working decks share the painted-steel hull and its
// waterline, bridge lights and wake, with all fixtures baked into one batch.
export function serviceDeck(deck, trim, rescue) {
  const {box,rod,cylinder,ball,add}=deck;
  if(rescue){
    rescueBridge(deck,trim);
    lifeboats(deck,trim);
    return;
  }
  const stripe=0x148985;
  const buoy=new THREE.TorusGeometry(.044,.012,6,16);
  // Raised foredeck with striped brows and a recessed observation gallery.
  add(new RoundedBoxGeometry(.85,.229,1.47,2,.041),ivory,0,.493,.71);
  add(new RoundedBoxGeometry(.9,.039,1.52,2,.017),stripe,0,.61,.71);
  add(new RoundedBoxGeometry(.716,.174,1.162,2,.026),ivory,0,.708,.66);
  box(iron,0,.8,.66,.761,.023,1.21);
  for(const side of sides){
    const x=side*.422;
    for(let i=0;i<10;i++){
      trim.pane(i%4===0 ? .61 : .15,x,.526,.058+i*.141,.017,.071,.093);
      rod(ivory,.005,[x,.626,.053+i*.141],[x,.71,.053+i*.141]);
    }
    for(const y of [.664,.71])rod(silver,.005,[x,y,.053],[x,y,1.323]);
    for(let i=0;i<7;i++)trim.pane(i%3===0 ? .7 : .24,side*.359,.717,.205+i*.147,.014,.064,.093);
    add(buoy,orange,side*.441,.669,.455,1,1,1,0,right);
    for(const h of [-.044,.044])box(ivory,side*.441,.669+h,.455,.026,.026,.015);
    // Broad painted diagonal bands on the parallel sides.
    for(const [z,d] of [[.456,.19],[.668,.063]])box(ivory,side*.549,.233,z,.01,.242,d,-.55);
    for(let i=0;i<4;i++){
      const z=-1.628+i*.439;
      cylinder(charcoal,side*.558,.29,z,.043,.18,.043);
      cylinder(iron,side*.558,.352,z,.046,.016,.046);
      rod(iron,.006,[side*.558,.38,z],[side*.507,.447,z]);
    }
  }
  for(let i=-3;i<=3;i++){
    trim.pane(.42,i*.106,.521,1.446,.081,.078,.014);
    trim.pane(.27,i*.089,.717,1.242,.07,.069,.012);
  }
  researchDeck(deck);
}

function lifeboats({add,box,ball,rod,cylinder},trim){
  // Paired open boats on white cradles. The raised collars wrap around
  // the bows, with a dark inset cockpit and a small windscreen on each.
  const keel=new RoundedBoxGeometry(.315,.132,.876,2,.065);
  const collar=new THREE.TorusGeometry(.129,.042,7,18,Math.PI);
  for(const side of sides){
    const x=side*.319;
    for(const z of [-1.102,-.585]){
      box(iron,x,.42,z,.358,.082,.083);
      box(charcoal,x,.469,z,.306,.021,.064);
      rod(ivory,.024,[side*.115,.395,z],[side*.132,.825,z]);
      rod(ivory,.021,[side*.132,.825,z],[side*.35,.799,z]);
      rod(iron,.006,[side*.35,.799,z],[side*.35,.566,z]);
      cylinder(yellow,side*.35,.764,z,.027,.035,.027);
    }
    add(keel,orange,x,.534,-.872);
    ball(orange,x,.531,-.452,.147,.061,.129);
    box(charcoal,x,.599,-.861,.219,.028,.714);
    for(const sign of sides){
      const edge=x+sign*.129;
      cylinder(orange,edge,.609,-.873,.043,.855,.043,right);
      for(const z of [-1.192,-.933,-.545])cylinder(ivory,edge,.609,z,.045,.036,.045,right);
    }
    add(collar,orange,x,.609,-.447,1,1,1,right);
    box(ivory,x,.656,-.721,.169,.095,.116);
    trim.pane(.09,x,.735,-.696,.166,.076,.022,.29);
    box(iron,x,.775,-.684,.176,.009,.021);
    for(const z of [-1.142,-.97])box(iron,x,.648,z,.162,.063,.071);
    box(charcoal,x,.616,-1.343,.114,.123,.118);
    box(silver,x,.68,-1.343,.109,.012,.112);
  }
  // Large, quartered lifebuoy painted on the clear stern platform.
  box(0x254b57,0,.392,-1.84,.885,.022,.798);
  const segment=new THREE.RingGeometry(.165,.295,13,1,0,Math.PI/4);
  for(let i=0;i<8;i++)add(segment,i%2?ivory:orange,0,.405,-1.84,1,1,1,-right,0,i*Math.PI/4);
  for(const side of sides)box(ivory,side*.412,.405,-1.84,.014,.003,.746);
}

function researchDeck({box,ball,rod,cylinder,add}){
  // Survey lab and paired white observatory domes.
  for(const s of sides){
    const x=s*.345;
    box(0x167779,x,.652,-.296,.206,.541,.415);
    box(ivory,x,.923,-.296,.239,.037,.456);
    cylinder(iron,x,.979,-.296,.103,.086,.103);
    ball(ivory,x,1.117,-.296,.164,.184,.164);
    for(let i=0;i<6;i++)box(iron,s*.452,.693+i*.027,-.296,.012,.014,.271);
    for(let i=0;i<3;i++){
      const z=-.63-i*.19;
      cylinder(iron,s*.384,.493,z,.066,.226,.066);
      for(const y of [.428,.587])cylinder(yellow,s*.384,y,z,.07,.023,.07);
      cylinder(charcoal,s*.384,.615,z,.021,.026,.021);
    }
  }
  // Tall open truss above the stern. Alternating diagonal braces leave the
  // sea visible through the frame even in the monochrome camera.
  for(const side of sides){
    const x=side*.409;
    box(iron,x,.425,-1.853,.153,.09,.726);
    for(const z of [-2.13,-1.57]){
      rod(yellow,.035,[x,.458,z],[x,1.578,-2.17+(z+2.13)*.28]);
      cylinder(charcoal,x,.51,z,.054,.104,.054,0,0,right);
    }
    const node=(i,front)=>{
      const t=i/5;
      return [x,.458+1.12*t,-2.13-t*.04+(front ? .56*(1-.72*t) : 0)];
    };
    for(let i=0;i<5;i++)rod(yellow,.018,node(i,i%2),node(i+1,(i+1)%2));
    for(const y of [1.439,1.595])box(yellow,side*.228,y,-2.09,.456,.047,.194);
    for(let i=0;i<4;i++)rod(yellow,.012,[side*i*.103,1.462,-2.164],[side*(i+1)*.103,1.57,-2.164]);
    box(ivory,x,1.615,-2.09,.093,.057,.098);
  }
  cylinder(charcoal,0,.659,-.912,.217,.5,.217,0,0,right);
  for(let j=-8;j<=8;j++)cylinder(iron,j*.028,.659,-.912,.223,.021,.223,0,0,right);
  for(const s of sides){
    box(iron,s*.27,.539,-.912,.034,.317,.352);
    cylinder(yellow,s*.255,.659,-.912,.263,.028,.263,0,0,right);
    cylinder(silver,s*.286,.659,-.912,.085,.057,.085,0,0,right);
  }
  rod(charcoal,.012,[0,.826,-.781],[0,1.643,-2.135]);
  cylinder(charcoal,0,1.55,-2.158,.091,.074,.091,0,0,right);
  rod(charcoal,.012,[0,1.561,-2.239],[0,1.038,-2.239]);
  const hoop=new THREE.TorusGeometry(.146,.016,6,18);
  for(const y of [.614,.929])add(hoop,yellow,0,y,-2.239,1,1,1,right);
  for(let j=0;j<8;j++){
    const x=.146*Math.sin(j*Math.PI/4), z=-2.239+.146*Math.cos(j*Math.PI/4);
    cylinder(yellow,x,.771,z,.012,.311,.012);
    cylinder(silver,x*.61,.764,-2.239+(z+2.239)*.61,.029,.248,.029);
    if(j%2===0)rod(iron,.008,[x,.929,z],[0,1.038,-2.239]);
  }
}

// Each chine is cut back at the shoulders and nose. Separate face normals
// keep the facets legible when the camera turns through a reflection.
function rescueBridge({add,box,rod,ball,cylinder},trim){
  const navy=0x132d39;
  function outline(y,w,aft,bow){
    return [[-.8*w,y,aft],[-w,y,aft+.13],[-w,y,bow-.37],[-.72*w,y,bow-.095],
      [0,y,bow],[.72*w,y,bow-.095],[w,y,bow-.37],[w,y,aft+.13],[.8*w,y,aft]];
  }
  function skin(low,high,tint,glazing=false){
    const vertices=[];
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      vertices.push(...low[i],...low[j],...high[i],...high[i],...low[j],...high[j]);
    }
    for(let i=1;i<high.length-1;i++)vertices.push(...high[0],...high[i],...high[i+1]);
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    if(glazing)trim.glass(geometry,.27,tint);
    else add(geometry,tint);
  }
  const sill=outline(.645,.389,-.158,1.293);
  const brow=outline(.862,.344,-.132,1.047);
  skin(outline(.38,.459,-.29,1.455),outline(.59,.402,-.182,1.365),ivory);
  skin(outline(.59,.413,-.193,1.368),sill,navy);
  skin(sill,brow,0x103448,true);
  for(let i=0;i<sill.length;i++){
    rod(navy,.014,sill[i],brow[i]);
    const j=(i+1)%sill.length;
    const divisions=i===1||i===6 ? 4 : i===3||i===4||i===8 ? 2 : 1;
    for(let k=1;k<divisions;k++){
      const along=row=>row[i].map((n,axis)=>n+(row[j][axis]-n)*k/divisions);
      rod(charcoal,.008,along(sill),along(brow));
    }
  }
  // Shallow sun visor and contrasting lacquered rooftop.
  skin(outline(.862,.402,-.207,1.115),outline(.891,.413,-.212,1.139),navy);
  skin(outline(.891,.41,-.21,1.136),outline(.927,.37,-.162,1.083),ivory);
  skin(outline(.927,.279,.369,.992),outline(.944,.265,.391,.971),orange);
  for(const s of sides){
    ball(ivory,s*.416,.921,.57,.021,.018,.028);
    rod(iron,.01,[s*.39,.896,.57],[s*.416,.921,.57]);
    for(let j=0;j<6;j++){
      const z=-.012+j*.141;
      trim.pane(j%2 ? .16 : .48,s*.428,.499,z,.018,.073,.107,0,0,s*.265);
    }
    // Slanted ivory flashes and a continuous rubber rub rail.
    for(const [z,w] of [[-.247,.267],[.017,.06]])
      box(ivory,s*.548,.232,z,.014,.226,w,-.68);
    rod(navy,.024,[s*.548,.328,-1.925],[s*.548,.328,.597]);
    rod(navy,.023,[s*.548,.328,.597],[s*.508,.328,1.05]);
    rod(navy,.022,[s*.508,.328,1.05],[s*.449,.328,1.45]);
    for(let j=0;j<5;j++)box(iron,s*.22,.953,.689+j*.036,.033,.017,.021);
  }
  // A single raked mast on the port shoulder opposite the domed roof vent.
  box(navy,-.161,1.089,.067,.075,.364,.105,-.57);
  box(orange,-.161,1.141,.034,.079,.101,.108,-.57);
  rod(silver,.012,[-.161,1.219,-.019],[-.161,1.347,-.097]);
  ball(orange,-.161,1.347,-.097,.021,.02,.021);
  rod(iron,.012,[-.161,1.185,.004],[.162,.93,.074]);
  box(ivory,-.161,1.267,-.054,.313,.031,.059,0,.16);
  cylinder(navy,.175,.955,.152,.115,.056,.115);
  ball(ivory,.175,.987,.152,.101,.107,.101);
  for(let i=0;i<2;i++){
    const x=.108+i*.115;
    rod(charcoal,.005,[x,.923,-.066],[x,1.232-i*.068,-.16]);
  }
}
