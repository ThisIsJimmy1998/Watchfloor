// Shared by the bare working deck and the version carrying a cargo hoist.
export function buildRig({paint,lamps,floor,ivory,shadow,deep,blue,black,brass,rubber}) {
  const {deck,rod,face}=paint;
  const sides=[-1,1], enamel=0xd4d9d4, edge=0xa7b4b5, steel=0x536269;
  const lamp=0xffe4b2;

  // Raked machinery casing with louvres, a sooted crown and separate flues.
  deck(deep,-.048,1.105,0,.504,.091,.586,.071);
  deck(steel,-.048,1.196,0,.468,.026,.547,.057);
  deck(0x314450,-.048,1.222,0,.423,.396,.493,.062,-.105,-.026);
  deck(0x293438,-.153,1.618,0,.381,.057,.453,.064,-.015);
  deck(rubber,-.168,1.675,0,.395,.022,.465,.064);
  for(const s of sides) {
    const vent=(x,y)=>[x-(y-1.222)*.265,y,s*(.249-(y-1.222)*.066)];
    face(black,vent(-.174,1.292),vent(.073,1.292),vent(.073,1.477),vent(-.174,1.477));
    for(let j=0;j<5;j++) {
      const y=1.315+j*.034;
      rod(steel,vent(-.167,y),vent(.066,y),.009,4);
    }
    const z=s*.103;
    rod(steel,[-.165,1.693,z],[-.185,1.738,z],.081,8);
    rod(0x494342,[-.185,1.732,z],[-.224,1.829,z],.063,8);
    rod(rubber,[-.224,1.821,z],[-.276,1.883,z],.064,8);
    rod(black,[-.275,1.882,z],[-.28,1.887,z],.052,8);
  }

  // Stepped mast with tripod feet, spreaders and a narrow signal yard.
  deck(edge,.8,1.658,0,.216,.032,.241,.026);
  rod(enamel,[.793,1.69,0],[.655,2.461,0],.034,8);
  rod(edge,[.655,2.461,0],[.621,2.79,0],.016,6);
  rod(steel,[.621,2.756,0],[.621,2.79,0],.03,6);
  lamps.rod(lamp,[.621,2.79,0],[.621,2.83,0],.023,6);
  deck(enamel,.72,2.075,0,.066,.05,1.286);
  deck(enamel,.662,2.397,0,.051,.027,.611);
  for(const s of sides) {
    const foot=[.518,1.668,s*.347], tip=[.72,2.1,s*.612];
    deck(edge,foot[0],1.658,foot[2],.096,.022,.075);
    rod(enamel,foot,[.733,2.025,0],.017);
    rod(enamel,[.759,1.878,0],[.72,2.082,s*.51],.014);
    rod(black,[.635,2.655,0],tip,.005);
    rod(steel,[.662,2.42,s*.273],[.63,s>0 ? 2.677 : 2.559,s*.273],.008);
    rod(black,tip,[1.868,1.106,s*.659],.006);
    rod(black,[.635,2.655,0],[3.403,.998,s*.406],.005);
    rod(blue,[1.434,1.64,s*.462],[1.434,1.703,s*.462],.046,7);
    lamps.rod(s>0 ? 0x78af9a : 0xce6650,[1.434,1.703,s*.462],[1.434,1.747,s*.462],.033,7);
    deck(steel,.72,2.011,s*.563,.084,.066,.089);
    deck(ivory,.72,1.997,s*.563,.096,.014,.103);
    lamps.deck(lamp,.72,1.987,s*.563,.078,.01,.085);
  }

  // Foredeck hatch and capstan.
  deck(blue,2.703,.64,0,.485,.124,.553,.047);
  deck(shadow,2.703,.764,0,.475,.041,.535,.041);
  for(const x of [2.55,2.86]) deck(brass,x,.805,0,.026,.014,.515);
  rod(deep,[3.226,.777,0],[3.226,.916,0],.116,12);
  rod(shadow,[3.226,.916,0],[3.226,.952,0],.14,12);

  // Flanged portal beam. The central underside stays clear of the raised boom.
  deck(edge,-3.65,1.8,0,.174,.022,1.586);
  deck(enamel,-3.65,1.822,0,.091,.086,1.55);
  deck(enamel,-3.65,1.908,0,.174,.023,1.586);
  for(const s of sides) {
    const z=s*.69;
    deck(deep,-3.562,floor,z,.258,.077,.18,.021);
    deck(steel,-3.562,floor+.077,z,.223,.024,.158);
    deck(enamel,-3.562,floor+.101,z,.113,1.119,.099,0,-.088);
    for(const end of sides) {
      const x=-3.562+end*.059;
      deck(edge,x,floor+.101,z,.016,1.119,.124,0,-.088);
      // Knee plates on either face of the welded corner.
      const u=-3.65+end*.039;
      face(enamel,[u,1.8,z],[u,1.8,s*.438],[u,1.56,z]);
    }
    deck(steel,-2.762,floor,z,.164,.056,.124);
    rod(enamel,[-2.762,floor+.034,z],[-3.63,1.556,z],.036,6);
    rod(edge,[-3.578,.842,z],[-3.16,1.046,z],.02);
    deck(edge,-3.627,1.513,z,.157,.074,.132);
    // Paired cheeks carry each small line roller under the beam.
    for(const d of sides) deck(edge,-3.65,1.684,s*.36+d*.068,.117,.116,.018);
    rod(steel,[-3.65,1.73,s*.36-.059],[-3.65,1.73,s*.36+.059],.049,8);
    rod(black,[-3.65,1.73,s*.36-.087],[-3.65,1.73,s*.36+.087],.019,6);
    rod(black,[-3.65,1.929,z],[.72,2.1,s*.612],.007);
    rod(black,[-3.65,1.929,z],[.655,2.461,0],.005);
    rod(steel,[-3.65,1.93,z],[-3.65,1.984,z],.047,7);
    lamps.rod(lamp,[-3.65,1.984,z],[-3.65,2.028,z],.037,7);
  }
}
