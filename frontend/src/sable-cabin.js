// Sable's two levels share the existing hull finish. Recess each pane into
// the wall itself so the sill and side reveals stay visible at oblique angles.
const sides=[-1,1], lerp=(a,b,t)=>a+(b-a)*t;
const white=0xe3e8e5, enamel=0xd2dbd9, steel=0x89999f, shade=0x556773;

export function buildCabin({paint,rail,ring,floor,ivory,shadow,blue,deep,black,brass,glass,rubber}) {
  const {face,deck,rod}=paint;

  // Each run is a bilinear patch; the upper corners may lean out over
  // the lower ones. Positive depth runs toward the room, behind the seal.
  function windows(a,b,c,d,count,inset) {
    const dx=b[0]-a[0], dz=b[2]-a[2], length=Math.hypot(dx,dz);
    function point(u,v,depth) {
      return [lerp(lerp(a[0],b[0],u),lerp(d[0],c[0],u),v)-dz*depth/length,
        lerp(a[1],d[1],v),
        lerp(lerp(a[2],b[2],u),lerp(d[2],c[2],u),v)+dx*depth/length];
    }
    for(let i=0;i<count;i++) {
      const rect=(x,y,depth)=>{
        const left=i/count+x/length, right=(i+1)/count-x/length;
        return [point(left,y,depth),point(right,y,depth),
          point(right,1-y,depth),point(left,1-y,depth)];
      };
      const border=(p,q,colors)=>{
        for(let j=0;j<4;j++) {
          const k=(j+1)%4;
          face(colors[j],p[j],p[k],q[k],q[j]);
        }
      };
      const edge=rect(inset,.066,0), seal=rect(inset+.007,.106,.017);
      const pane=rect(inset+.014,.143,.02);
      border(rect(0,0,0),edge,[enamel,white,steel,white]);
      border(edge,seal,[white,shade,black,shade]);
      border(seal,pane,[rubber,black,black,black]);
      face(glass,...pane);
    }
  }

  // The lower walls sit clear of the outer gallery. A narrow shadow line
  // is tucked beneath the projecting edge of the boat deck.
  deck(deep,.768,floor,0,2.414,.076,1.104,.098);
  deck(enamel,.768,.656,0,2.336,.145,1.052,.092);
  face(enamel,[-.4,.801,-.434],[-.4,.801,.434],[-.4,.984,.434],[-.4,.984,-.434]);
  deck(white,.768,.984,0,2.336,.038,1.052,.092);
  deck(shade,.768,1.022,0,2.39,.019,1.086,.105);
  deck(blue,.768,1.041,0,2.624,.029,1.398,.133);
  deck(white,.768,1.07,0,2.624,.023,1.398,.133);
  deck(shadow,.768,1.093,0,2.624,.012,1.398,.133);
  for(const s of sides) {
    const wall=(x,y)=>[x,y,s*.526];
    face(white,wall(-.308,.801),wall(.5,.801),wall(.5,.984),wall(-.308,.984));
    face(enamel,wall(-.308,.801),[-.4,.801,s*.434],[-.4,.984,s*.434],wall(-.308,.984));
    const x0=s<0 ? .5:1.844, x1=s<0?1.844:.5;
    windows(wall(x0,.801),wall(x1,.801),wall(x1,.984),wall(x0,.984),4,.038);
    face(enamel,wall(1.844,.801),[1.936,.801,s*.434],[1.936,.984,s*.434],wall(1.844,.984));
    deck(white,1.17,.786,s*.533,1.344,.015,.03);
    // Weather door, two hinges, small inset light and lever.
    deck(shade,.257,.666,s*.537,.246,.346,.03);
    deck(white,.257,.678,s*.554,.222,.323,.014);
    deck(steel,.257,.868,s*.566,.158,.109,.012);
    deck(glass,.257,.878,s*.574,.137,.089,.006);
    for(const h of [.716,.932])deck(steel,.365,h,s*.565,.025,.037,.012);
    rod(brass,[.18,.823,s*.572],[.233,.823,s*.572],.009);
    deck(deep,-.11,.777,s*.536,.242,.186,.023);
    for(let j=0;j<5;j++)
      deck(steel,-.11,.786+.034*j,s*.552,.227,.013,.016);
    const ladder=s*.738;
    for(const x of [-.278,-.124]) rod(ivory,[x,floor,ladder],[x,1.276,ladder],.011);
    for(let j=1;j<8;j++)
      rod(shadow,[-.284,floor+j*.073,ladder],[-.118,floor+j*.073,ladder],.008);
    rail([[-.507,1.105,s*.499],[-.447,1.105,s*.65],[-.303,1.105,s*.65]]);
    rail([[-.103,1.105,s*.662],[1.901,1.105,s*.662],[2.048,1.105,s*.535]]);
    ring(.475,1.231,s*.696,.106);
  }
  windows([1.936,.801,-.434],[1.936,.801,.434],[1.936,.984,.434],[1.936,.984,-.434],3,.037);
  rail(sides.map(s=>[-.507,1.105,s*.499]));
  rail(sides.map(s=>[2.048,1.105,s*.535]));

  // Wheelhouse. Preserve the outboard walkways and the original roof seat.
  deck(steel,1.072,1.105,0,1.425,.022,1.064,.129);
  deck(white,1.072,1.127,0,1.402,.193,1.038,.129);
  deck(enamel,1.072,1.32,0,1.443,.022,1.079,.137);
  deck(shade,1.072,1.342,0,1.427,.009,1.066,.129);
  const rim=[[.371,-.39],[.5,-.519],[1.643,-.519],[1.773,-.39],
    [1.773,.39],[1.643,.519],[.5,.519],[.371,.39]];
  const base=([x,z])=>[x,1.351,z];
  const top=([x,z])=>[x+(x-1.072)*.067+.042,1.564,z*1.066];
  rim.forEach((a,i)=>{
    const b=rim[(i+1)%rim.length];
    windows(base(a),base(b),top(b),top(a),[1,5,1,4,1,5,1,4][i],.015);
  });
  deck(shade,1.114,1.564,0,1.658,.024,1.202,.164);
  deck(white,1.114,1.588,0,1.69,.052,1.231,.164,0,-.016);
  deck(enamel,1.114,1.64,0,1.431,.018,.986,.121);
  // Raised roof hatch and drip edges clear the mast and existing lamps.
  deck(steel,1.273,1.658,0,.401,.012,.317,.022);
  deck(white,1.273,1.67,0,.382,.023,.296,.019,0,-.009);
  for(const s of sides) {
    rod(white,[.477,1.644,s*.548],[1.751,1.644,s*.548],.011,6);
    rod(white,[.579,1.676,s*.312],[1.641,1.676,s*.312],.008,6);
    for(const x of [.579,1.641]) rod(steel,[x,1.658,s*.312],[x,1.676,s*.312],.009);
  }
}
