// Draw directly into the waterfront's painted steel and lamp batches. All
// dimensions are local, with the nose pointing along +Z and tyres at Y=0.
const sides=[-1,1], apron=.24;
const tyre=0x202528, joint=0x303b40, steel=0x657376, rim=0xaeb5ae;
const cream=0xeee6cf, wine=0x983145, amber=0xee9b26, gold=0xd18b24;
const glass=0x214352, blue=0x315d74, red=0xa8402a, wheel=0x9aa29d, bright=0xc3c9c4;

export function localFrame(ctx,x,z,yaw){
  const c=Math.cos(yaw), s=Math.sin(yaw);
  const point=([u,h,v])=>[x+c*u+s*v,apron+h,z+c*v-s*u];
  // Tilt pitches a part about its own width and roll leans it about its length.
  const boxFor=batch=>(color,u,h,v,w,height,d,tilt=0,roll=0)=>
    batch.box(color,...point([u,h,v]),w,height,d,tilt,yaw,roll);
  const box=boxFor(ctx), light=boxFor(ctx.lamps);
  const face=(color,...corners)=>ctx.face(color,...corners.map(point));
  const rod=(color,a,b,r,top=r,n=8)=>ctx.rod(color,point(a),point(b),r,top,n);
  function shade(u,v,w,d,opacity){
    const [px,,pz]=point([u,0,v]);
    ctx.shade(px,pz,Math.hypot(w*c,d*s),Math.hypot(d*c,w*s),opacity);
  }
  // Transform each shared contour just once. Connected steel panels then
  // share their corner normals, including after yawing the vehicle.
  function loft(rings, colors) {
    const surface=ctx.smoothFace||ctx.face, rows=rings.map(r=>r.map(point));
    for(let k=1;k<rows.length;k++){
      const a=rows[k-1],b=rows[k];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        surface(colors[k-1],a[i],a[j],b[j],b[i]);
      }
    }
  }
  return {box,light,face,rod,shade,point,loft};
}

// A square-shouldered tread, a recessed sidewall, a dished rim in the given
// paint and a greasy hub. The tread is the only part of full radius.
export function axle({rod,shade},z,outer,r,width,paint=wheel,n=12){
  for(const s of sides){
    const at=d=>[s*(outer-d),r,z];
    rod(tyre,at(width),at(.007),r,r,n);
    rod(0x2b3133,at(.007),at(0),r,r*.84,n);
    rod(paint,at(.003),at(-.004),r*.56,r*.47,8);
    rod(steel,at(-.004),at(-.012),r*.25,r*.2,6);
    shade(s*(outer-width/2),z,width,r*1.4,.82);
  }
}

// Chrome wheel trim, six recessed slots and dust caps. Keep the tread
// in contact with the apron, including on the smaller rear wheels.
function roadWheels(v,z,outer,r,width) {
  axle(v,z,outer,r,width,wheel,16);
  for(const s of sides){
    const point=(a,b,d)=>[s*(outer+d),r+r*b*Math.sin(a),z+r*b*Math.cos(a)];
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      v.face(joint,point(a-.19,.335,.0042),point(a+.19,.335,.0042),
        point(a+.17,.426,.0042),point(a-.17,.426,.0042));
      v.face(steel,point(a+.42,.255,.0044),point(a+.62,.255,.0044),
        point(a+.61,.339,.0044),point(a+.43,.339,.0044));
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=a+Math.PI/8;
      v.face(steel,point(a,.487,.0018),point(b,.487,.0018),
        point(b,.587,.0018),point(a,.587,.0018));
      // Chevron grooves across the rounded shoulder of the sidewall.
      v.face(0x151c20,point(a,.725,.0005),point(a+.085,.725,.0005),
        point(a+.161,.837,.0005),point(a+.087,.837,.0005));
    }
  }
}

// Tapered glass with bevelled corner panes, split windscreen, gutter and
// mirror arms. Longitudinal coordinates are relative to the front bumper.
export function cab({box,face,light,rod},nose,w,sill,roof,back,rake,paint){
  const f=nose-.035, top=roof-.036, width=w-.012;
  const ring=(y,a,b)=>[
    [-a+.025,y,b],[a-.025,y,b],[a,y,b-.03],[a,y,back],
    [-a,y,back],[-a,y,b-.03]
  ];
  const low=ring(sill,width,f), high=ring(top,width-.012,f-rake);
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    const body=i===1||i===5;
    if(body) {
      face(paint,low[i],low[j],high[j],high[i]);
      continue;
    }
    const at=(k,t)=>low[k].map((v,l)=>v+t*(high[k][l]-v));
    // The split reflects pale sky above a dark belt of distant ground.
    const bands=[0,.047,.453,.509,.842,.942,1];
    const colors=[joint,i%2 ? glass : 0x2e4753,0x203b46,i%2 ? 0x476774 : 0x506c78,0x394f58,joint];
    for(let k=0;k<bands.length-1;k++)
      face(colors[k],at(i,bands[k]),at(j,bands[k]),at(j,bands[k+1]),at(i,bands[k+1]));
  }
  box(paint,0,sill-.046,(f+back)/2,w*2,.093,f-back+.01);
  box(joint,0,top+.003,(back+f-rake)/2,w*2,.012,f-rake-back+.02);
  box(paint,0,roof-.014,(back+f-rake)/2,w*2+.004,.028,f-rake-back+.024);
  const tilt=-Math.atan2(rake,top-sill);
  box(joint,0,(sill+top)/2,f-rake/2+.002,.009,Math.hypot(top-sill,rake),.007,tilt);
  for(const s of sides) {
    // Arcs of the paired wipers are parked low on the windscreen.
    const at=(u,t)=>[u*w*s,sill+t*(top-sill),f-rake*t+.007];
    rod(joint,at(.677,.041),at(.382,.249),.003,.003,5);
    rod(tyre,at(.138,.272),at(.619,.226),.004,.004,5);
    box(rim,s*w*.711,sill-.052,f+.007,w*.363,.044,.01);
    box(joint,s*w*.716,sill-.052,f+.011,w*.335,.036,.006);
    box(steel,s*w*.691,sill-.115,nose+.001,w*.382,.012,.005);
    box(tyre,s*w*.633,sill-.115,nose+.004,w*.177,.007,.004);
    // A vent pane close to the mirror and a waist moulding under it.
    const pane=f-rake-.072;
    rod(joint,[s*width,sill,pane],[s*(width-.012),top,pane],.003,.003,5);
    box(steel,s*w,sill-.01,(back+f)/2,.005,.008,f-back-.028);
    box(bright,s*w,sill-.032,back+.046,.008,.006,.031);
    box(joint,s*(w+.01),sill+.021,f-.071,.034,.007,.012);
    box(steel,s*(w+.03),sill+.041,f-.071,.014,.007,.026);
  }
  box(tyre,0,sill-.048,f+.007,w*1.03,.069,.011);
  for(let i=-1;i<=1;i++)box(steel,0,sill-.047+i*.018,f+.014,w*.98,.006,.004);
  box(joint,0,sill-.112,nose-.023,w*2,.043,.046);
  box(cream,0,sill-.109,nose+.001,.077,.019,.005);
  // Sun visor over the screen, and for each door its seams, handle and mirror.
  box(tyre,0,top-.004,f-rake+.016,w*1.94,.007,.04,.3);
  for(const s of sides){
    box(paint,s*(width-.009),(sill+top)/2,back+.008,.024,top-sill,.022);
    box(tyre,s*w,sill-.03,back+.047,.007,.012,.042);
    for(const z of [back+.022,f-.04])box(joint,s*(w+.001),sill-.046,z,.003,.08,.004);
    box(amber,s*w*.8,roof+.004,f-rake-.012,.02,.008,.012);
    box(joint,s*w,sill+.039,f-.071,.066,.009,.014);
    box(joint,s*(w+.03),sill+.05,f-.071,.012,.07,.028);
    box(bright,s*(w+.03),sill+.05,f-.086,.008,.06,.003);
    light(0xffdca0,s*w*.733,sill-.051,f+.016,w*.305,.029,.012);
    box(steel,s*w*.732,sill-.051,f+.023,.003,.031,.003);
    box(amber,s*w*.942,sill-.051,f+.01,.014,.031,.017);
  }
}

function reliefVan(v){
  const {box,shade}=v;
  shade(0,0,.292,.657,.85);
  roadWheels(v,-.274,.18,.076,.051);
  roadWheels(v,.255,.18,.076,.051);
  box(tyre,0,.11,0,.246,.065,.762);
  box(cream,0,.281,-.158,.354,.27,.507);
  box(wine,0,.307,-.158,.358,.104,.515);
  box(wine,0,.422,-.159,.351,.016,.51);
  box(cream,-.065,.433,-.159,.043,.007,.51);
  box(cream,0,.209,.093,.35,.118,.048);
  cab(v,.417,.176,.257,.416,.092,.092,cream);
  // Dark wheel arches, the sliding door's track and seam, and a roof vent.
  for(const s of sides){
    for(const z of [-.274,.255]){
      box(tyre,s*.179,.163,z,.006,.022,.19);
      for(const e of sides)box(tyre,s*.179,.128,z+e*.089,.006,.06,.014);
    }
    box(joint,s*.1785,.4,-.12,.004,.006,.3);
    box(joint,s*.1785,.27,-.27,.003,.2,.004);
  }
  box(0xcfc8b2,.07,.436,-.2,.09,.014,.11);
  box(joint,.07,.445,-.2,.07,.006,.09);
  for(let j=-2;j<=2;j++)box(rim,.07,.45,-.2+j*.016,.071,.007,.008);
  box(tyre,0,.404,-.42,.091,.018,.009);
  box(red,0,.404,-.427,.076,.012,.006);
  box(cream,-.087,.191,-.42,.079,.024,.006);
  // Rear split doors repeat the relief stripe, with hinges and tail lamps.
  box(joint,0,.265,-.417,.006,.284,.007);
  box(joint,0,.119,-.392,.36,.048,.055);
  for(const s of sides){
    box(tyre,s*.087,.314,-.417,.124,.099,.006);
    box(glass,s*.087,.314,-.422,.111,.085,.005);
    box(red,s*.157,.212,-.417,.025,.088,.013);
    box(cream,s*.156,.226,-.425,.023,.021,.004);
    box(steel,s*.18,.214,-.118,.006,.009,.345);
    box(joint,s*.175,.279,.066,.011,.249,.006);
    box(steel,s*.177,.251,.028,.01,.011,.037);
    const u=s*.179;
    // Stamped door panels, weather seals and rainwater return, loaded
    // behind the cab's side doors. Broken tape marks the lower sill.
    box(0xb4ad9c,u,.385,-.162,.006,.015,.486);
    box(steel,u,.189,-.156,.012,.013,.453);
    box(cream,u,.227,-.129,.009,.014,.332);
    box(0x641c2c,u,.31,-.273,.004,.078,.196);
    box(wine,s*.181,.31,-.273,.004,.063,.178);
    box(0x7e2337,u,.31,-.079,.005,.078,.174);
    box(0xab4153,s*.181,.31,-.079,.006,.065,.16);
    for(let j=0;j<3;j++)box(amber,u,.177,-.33+j*.164,.013,.009,.029);
    for(const h of [.261,.373])box(bright,s*.141,h,-.423,.031,.021,.009);
    box(joint,s*.05,.238,-.421,.055,.011,.011);
    box(0x4c6771,s*.087,.331,-.425,.111,.037,.004);
    box(tyre,s*.114,.117,-.42,.059,.014,.011);
    box(bright,s*.149,.445,-.15,.009,.011,.476);
    for(const z of [-.355,.054])box(steel,s*.149,.437,z,.014,.019,.019);
    box(joint,s*.16,.122,-.009,.02,.028,.31);
  }
}

function truck(v,tanker,paint){
  const {box,shade,rod,face,loft}=v;
  const nose=tanker ? .82:.695, tail=-nose;
  shade(0,0,.344,nose*1.44,.81);
  for(const offset of [.165,.381])roadWheels(v,tail+offset,.218,.092,.075);
  roadWheels(v,nose-.19,.217,.092,.066);
  box(joint,0,.14,0,.262,.079,nose*1.93);
  box(steel,0,.197,0,.431,.027,nose*1.91);
  cab(v,nose,.207,.338,.522,nose-.379,.039,paint);
  box(paint,0,.219,nose-.211,.404,.062,.346);
  // Roof hatch and air horns. The freight body adds a wind deflector below.
  box(joint,0,.526,nose-.25,.15,.006,.12);
  box(paint,0,.53,nose-.25,.13,.008,.1);
  for(const s of sides)rod(bright,[s*.12,.535,nose-.33],[s*.12,.535,nose-.2],.009,.013,6);
  box(steel,0,.113,tail+.027,.439,.039,.044);
  // Upright exhaust behind the cab with a perforated shield.
  const gap=nose-.4;
  rod(0x4d4a44,[.165,.21,gap],[.165,.5,gap],.017,.017,6);
  rod(bright,[.165,.5,gap],[.165,.6,gap],.009,.009,6);
  // A round fuel tank on the near side and a battery box on the other.
  rod(bright,[-.165,.128,-.03],[-.165,.128,.23],.046,.046,10);
  for(const z of [.01,.18])rod(steel,[-.165,.128,z],[-.165,.128,z+.012],.048,.048,10);
  box(steel,.169,.127,.108,.054,.079,.2);
  for(const s of sides){
    // Front mudguard and flap, a step under the door, and a side guard rail.
    box(tyre,s*.185,.196,nose-.19,.078,.012,.23);
    box(tyre,s*.185,.166,nose-.31,.078,.05,.008,.5);
    box(tyre,s*.185,.115,nose-.325,.07,.1,.006);
    box(tyre,s*.185,.196,tail+.273,.078,.012,.47);
    box(rim,s*.212,.1,-.02,.008,.022,.24);
    box(rim,s*.198,.111,.108,.016,.013,.285);
    for(const v of [-.121,.081])box(joint,s*.184,.138,v,.054,.084,.013);
    box(joint,s*.178,.139,.235,.046,.067,.015);
    for(let i=0;i<3;i++)box(amber,s*.215,.201,-.186+i*.119,.009,.014,.024);
    box(0x35424a,s*.212,.201,nose-.176,.016,.021,.248);
    box(tyre,s*.168,.1,tail+.061,.095,.137,.011);
    box(red,s*.161,.119,tail+.004,.073,.028,.011);
    box(amber,s*.2,.119,tail+.002,.015,.028,.012);
    box(joint,s*.197,.263,nose-.313,.036,.01,.115);
    box(rim,s*.205,.21,nose-.313,.03,.013,.115);
  }
  if(!tanker){
    // Corrugated freight body with an oxidised sill, two locking bars and
    // shallow raised roof seams that remain visible from above.
    box(0xd3d2c4,0,.389,-.2,.44,.358,.95);
    box(paint,0,.555,nose-.345,.36,.012,.09,-.75);
    for(const s of sides)box(paint,s*.176,.548,nose-.34,.008,.05,.07);
    for(let i=-6;i<=6;i++){
      const z=-.2+i*.069;
      box(rim,0,.57,z,.439,.006,.011);
      for(const s of sides)box(0xabb4ac,s*.22,.396,z,.009,.314,.011);
    }
    for(const s of sides){
      box(paint,s*.226,.284,-.2,.007,.049,.94);
      box(steel,s*.223,.219,-.2,.01,.017,.953);
      box(steel,s*.098,.383,-.683,.012,.326,.012);
      box(joint,s*.098,.301,-.69,.085,.009,.007);
      // Paired door levers and locking cams beneath a projecting header.
      for(const h of [.247,.527]) {
        box(joint,s*.098,h,-.684,.039,.029,.017);
        box(rim,s*.098,h,-.696,.031,.017,.012);
      }
      box(steel,s*.194,.387,-.683,.051,.024,.012);
      box(joint,s*.165,.509,-.685,.019,.041,.008);
      box(amber,s*.19,.555,-.682,.026,.016,.009);
      box(steel,s*.215,.554,-.201,.019,.029,.943);
      for(let j=0;j<4;j++){
        const v=-.614+j*.262;
        box(amber,s*.226,.232,v,.011,.012,.067);
        box(cream,s*.23,.293,v,.005,.018,.111);
      }
      for(const y of [.251,.513])box(rim,s*.194,y,-.68,.06,.028,.01);
    }
    box(joint,0,.389,-.678,.007,.356,.01);
    return;
  }
  // Rounded tank shoulders, retaining straps and a ladder to the top hatch.
  const ring=(z,r)=>Array.from({length:24},(_,j)=>{
    const a=Math.PI*j/12;
    return [r*Math.cos(a),.353+r*Math.sin(a),z];
  });
  const hoops=[[-.784,.079],[-.779,.118],[-.765,.146],[-.743,.169],[-.727,.177],
    [.318,.177],[.334,.169],[.356,.146],[.37,.118],[.375,.079]];
  const rings=hoops.map(([z,r])=>ring(z,r)), silver=0xc6cbc0;
  loft(rings,[silver,silver,rim,silver,0xd6dbcc,silver,rim,silver,silver]);
  for(const row of [rings[0],rings.at(-1)])for(let i=1;i<row.length-1;i++)
    face(silver,row[0],row[i],row[i+1]);
  // Each strap follows the actual shell, including its underside. Its
  // two folded ends seat in the longitudinal sills above the tyres.
  for(const z of [-.621,-.277,.079,.249]) {
    loft([ring(z,.18),ring(z+.019,.18)],[steel]);
    for(const s of sides){
      box(steel,s*.114,.219,z+.009,.101,.041,.023);
      box(rim,s*.176,.356,z+.009,.021,.075,.031);
    }
  }
  for(const z of [-.605,-.33,.013,.177]) {
    for(const s of sides)box(rim,s*.203,.243,z,.052,.052,.014);
  }
  for(let k=0;k<7;k++)box(0x9ea7a2,0,.555,-.764+.034*k,.127,.007,.014);
  rod(bright,[0,.551,-.448],[0,.569,-.448],.066,.064,14);
  box(joint,0,.571,-.448,.075,.013,.015);
  for(const s of sides)
    box(joint,s*.066,.556,-.448,.018,.021,.031);
  for(const s of sides){
    box(blue,s*.178,.355,-.201,.013,.042,1.044);
    box(0x87aeb6,s*.179,.392,-.201,.005,.012,1.044);
    box(cream,s*.094,.113,tail+.003,.065,.019,.006);
    box(joint,s*.181,.244,-.699,.036,.044,.047);
    box(steel,s*.191,.215,-.211,.018,.044,1.093);
    box(steel,s*.062,.354,-.795,.011,.392,.014);
  }
  for(let i=0;i<6;i++)box(rim,0,.191+.061*i,-.801,.136,.011,.011);
  rod(blue,[0,.504,-.448],[0,.552,-.448],.075,.075,12);
  box(steel,0,.542,-.659,.14,.019,.281);
  // Catwalk rail along the crown, hose tubes at the sills and a discharge manifold.
  for(const s of sides){
    for(const z of [-.78,-.54,-.3])box(steel,s*.066,.575,z,.008,.05,.008);
    box(steel,s*.066,.6,-.54,.008,.008,.49);
    rod(0x8b9390,[s*.2,.245,-.7],[s*.2,.245,.2],.022,.022,6);
    rod(joint,[s*.2,.245,-.702],[s*.2,.245,-.69],.025,.025,6);
  }
  box(steel,0,.2,-.76,.2,.05,.06);
  for(const u of [-.06,0,.06])rod(red,[u,.2,-.8],[u,.2,-.79],.016,.016,6);
}

function lift(v,handler,paint){
  const {box,rod,shade,light,face}=v;
  const w=handler ? .274:.169, rear=handler?-.567:-.393;
  const mast=handler ? .44:.167, high=handler ? .633:.462;
  const floor=handler ? .224:.16;
  shade(0,(rear+mast)/2,w*1.66,(mast-rear)*.78,.89);
  roadWheels(v,rear+w*.72,w,handler ? .113:.066,w*.4);
  roadWheels(v,mast-w*.71,w,handler ? .128:.083,w*.4);
  box(joint,0,floor*.64,(rear+mast)/2,1.12*w,floor*.82,mast-rear);
  box(paint,0,floor+.026,(rear+mast)/2,w*1.86,.063,mast-rear);
  box(paint,0,floor+.082,rear+w*.55,w*1.82,.087,w*1.09);
  box(tyre,0,floor+.081,rear,w*1.18,.064,.009);
  for(let i=-1;i<=1;i++)box(steel,0,floor+.081+i*.016,rear-.005,w*1.06,.006,.006);
  if(handler){
    cab(v,.166,.196,.377,.572,-.19,.043,paint);
    box(joint,0,.275,-.016,.402,.056,.341);
    box(joint,0,.352,rear+.132,.336,.012,.227);
    for(let i=0;i<6;i++)box(steel,0,.363,rear+.046+i*.033,.311,.012,.016);
    for(const s of sides) {
      box(joint,s*.251,.303,rear+.155,.006,.074,.211);
      for(let j=0;j<4;j++)box(steel,s*.257,.279+.015*j,rear+.155,.011,.007,.198);
      // Cab access platform and a grab rail mounted on paired elbows.
      for(const t of sides) {
        box(steel,s*.212,.183,-.121+t*.039,.032,.132,.016);
        box(joint,s*.185,.138,-.121+t*.039,.067,.021,.023);
      }
      box(tyre,s*.217,.272,-.073,.071,.019,.242);
      box(steel,s*.214,.285,-.073,.063,.008,.224);
      rod(joint,[s*.193,.316,-.181],[s*.226,.316,-.181],.009,.009,6);
      rod(joint,[s*.226,.316,-.181],[s*.226,.496,-.181],.008,.008,6);
      rod(joint,[s*.226,.496,-.181],[s*.181,.496,-.181],.008,.008,6);
      // Tilt cylinders support the mast at each side of the load deck.
      rod(tyre,[s*.175,.283,.147],[s*.16,.404,.321],.022,.022,7);
      rod(bright,[s*.16,.404,.321],[s*.156,.484,.438],.011,.011,7);
      box(joint,s*.174,.289,.143,.065,.035,.044);
    }
    box(joint,0,.573,-.023,.141,.009,.101);
    box(0xb47725,0,.581,-.023,.12,.009,.089);
  }else{
    // Open-sided operator cage. The slats are spaced to cast striped shadows.
    for(const s of sides){
      for(const z of [-.204,.079])box(joint,s*.117,.315,z,.017,.227,.017);
      box(joint,s*.117,.422,-.063,.019,.023,.314);
    }
    for(let i=0;i<6;i++)box(steel,0,.432,-.193+.052*i,.246,.014,.026);
    box(tyre,0,.241,-.099,.147,.041,.127);
    box(tyre,0,.289,-.161,.153,.117,.032,-.17);
    rod(joint,[0,.213,.051],[0,.298,.018],.014);
    // Trimmed seat, dashboard and a real open steering wheel with three
    // spokes, unlit instrument panel, control levers and foot pedals.
    box(steel,0,.218,-.096,.116,.021,.111);
    box(0x353e40,0,.262,-.096,.123,.018,.104);
    box(0x35444a,0,.298,-.145,.118,.094,.017,-.17);
    for(let k=0;k<3;k++)box(tyre,0,.276+k*.021,-.133-k*.003,.104,.004,.008,-.17);
    for(const s of sides) {
      box(joint,s*.067,.264,-.094,.015,.026,.117);
      box(steel,s*.076,.272,-.121,.01,.046,.018);
      box(tyre,s*.076,.298,-.094,.023,.014,.083);
      box(tyre,s*.026,.227,.042,.026,.014,.042,-.21);
      box(joint,s*.117,.217,-.058,.021,.014,.298);
      box(0xb1a274,s*.118,.409,.056,.029,.015,.053);
      box(joint,s*.115,.372,.077,.026,.052,.036);
      light(0xf8dc9e,s*.115,.371,.099,.021,.039,.013);
    }
    box(joint,0,.258,.066,.181,.079,.032,-.24);
    box(steel,0,.278,.046,.152,.036,.012,-.24);
    box(tyre,-.026,.28,.038,.073,.022,.004,-.24);
    box(0x60967e,.03,.28,.039,.014,.014,.005,-.24);
    for(let j=0;j<2;j++) {
      const u=.071+j*.025;
      box(joint,u,.221,.028,.02,.014,.024);
      rod(steel,[u,.215,.027],[u,.319,.005],.004,.004,5);
      rod(j?red:joint,[u,.311,.007],[u,.33,.003],.008,.008,6);
    }
    rod(joint,[0,.298,.018],[0,.31,.013],.014);
    const centre=[0,.31,.013], circle=j=>[.038*Math.cos(j*Math.PI/6),
      .31+.014*Math.sin(j*Math.PI/6),.013+.035*Math.sin(j*Math.PI/6)];
    for(let j=0;j<12;j++) {
      rod(tyre,circle(j),circle(j+1),.005,.005,5);
      if(j%4===1)rod(steel,centre,circle(j),.004,.004,4);
    }
    box(joint,0,.438,-.165,.051,.014,.054);
    // Shallow engine vents and a pair of reflective patches above the
    // counterweight. The rear of the cage is open behind the seat back.
    box(tyre,0,.287,rear+.083,.197,.008,.11);
    for(let i=-2;i<=2;i++)box(steel,0,.292,rear+.083+i*.02,.191,.009,.011);
    for(const s of sides) {
      box(cream,s*.124,.289,rear+.096,.021,.009,.064);
      rod(joint,[s*.117,.299,-.204],[s*.117,.37,-.088],.006,.006,5);
      box(steel,s*.14,.173,-.03,.039,.019,.103);
    }
  }
  const beam=handler ? .57:.289;
  for(const s of sides){
    box(joint,s*w*.573,(high+.038)/2,mast,.026,high-.038,.04);
    box(rim,s*w*.573,high/2,mast+.02,.011,high-.117,.009);
    box(tyre,s*w*.282,high*.536,mast-.013,.013,high*.806,.018);
    // Polished chain rollers, mast feet, folded backrest and crossbar.
    const roll=s*w*.282;
    rod(steel,[roll-.012,high*.909,mast-.014],[roll+.012,high*.909,mast-.014],.024,.024,8);
    rod(tyre,[roll-.014,high*.909,mast-.014],[roll+.014,high*.909,mast-.014],.012,.012,7);
    box(steel,s*w*.573,.086,mast,.042,.075,.062);
    box(steel,s*w*.575,high-.029,mast,.04,.031,.057);
    const height=handler ? .485 : .13;
    box(joint,s*w*.573,height,mast+.023,.053,.072,.053);
    box(tyre,s*w*.574,height-.05,mast+.014,.017,.038,.026);
    box(tyre,s*w*.703,floor+.082,rear-.003,w*.337,.045,.011);
    box(red,s*w*.69,floor+.084,rear-.01,w*.239,.027,.009);
    box(amber,s*w*.818,floor+.084,rear-.01,w*.066,.027,.009);
    box(steel,s*w*.911,floor+.036,rear+w*.573,.011,.013,w*.981);
    box(joint,s*w*.893,floor+.047,mast-.039,.026,.051,.132);
    light(0xffcf88,s*w*.513,high-.023,mast+.026,.028,.025,.013);
    if(handler){
      box(joint,s*.245,.419,.494,.034,.133,.087);
      box(amber,s*.245,.479,.532,.052,.033,.074);
    }else{
      box(steel,s*.087,.108,.21,.036,.146,.025);
      box(steel,s*.087,.047,.302,.036,.019,.196);
    }
  }
  box(joint,0,high-.011,mast,w*1.385,.023,.043);
  box(steel,0,high-.048,mast-.013,w*.961,.019,.023);
  box(joint,0,handler ? .627 : .249,mast+.06,beam*.852,.018,.017);
  box(tyre,0,floor+.018,rear-.007,w*1.811,.029,.019);
  const at=handler ? .485 : .13;
  for(let i=-4;i<=4;i++) {
    const x=i*beam*.092,h=at-.017,d=beam*.022,f=mast+.0786;
    face(tyre,[x-d,h,f],[x+d,h,f],[x+2*d,h+.039,f],[x,h+.039,f]);
  }
  // Lift ram between the uprights and a load backrest on the carriage.
  rod(bright,[0,floor*.5,mast-.004],[0,high*.86,mast-.004],handler ? .016:.01,handler ? .016:.01,6);
  rod(joint,[0,floor*.5,mast-.004],[0,high*.45,mast-.004],handler ? .024:.015,handler ? .024:.015,6);
  for(let i=-2;i<=2;i++)
    box(joint,i*beam*.2,(handler ? .485:.13)+(handler ? .09:.075),mast+.06,.008,handler ? .12:.1,.008);
  if(handler){
    // Spreader with twistlock ends, an exhaust stack and steps up to the cab.
    box(joint,0,.6,mast+.07,.6,.03,.05);
    box(amber,0,.634,mast+.071,.492,.019,.042);
    box(steel,0,.577,mast+.029,.381,.011,.04);
    for(const s of sides){
      rod(steel,[s*.186,.534,mast+.059],[s*.15,.624,mast+.071],.011,.011,5);
      box(steel,s*.259,.592,mast+.089,.041,.053,.029);
    }
    for(const s of sides){
      box(amber,s*.29,.58,mast+.07,.03,.07,.07);
      box(tyre,s*.29,.535,mast+.07,.016,.02,.016);
      for(let k=0;k<3;k++)box(steel,s*.215,.12+k*.07,-.12,.04,.008,.07);
    }
    rod(0x4d4a44,[.14,.3,rear+.1],[.14,.52,rear+.1],.018,.018,6);
    rod(bright,[.14,.52,rear+.1],[.14,.6,rear+.1],.01,.01,6);
  }
  box(paint,0,handler ? .485:.13,mast+.051,beam,.069,.054);
  box(joint,0,handler ? .459:.103,mast+.081,beam,.015,.009);
  light(amber,0,handler ? .592:.454,handler?-.125:-.157,.031,.04,.031);
}

export function yardVehicle(ctx,kind,x,z,yaw=0){
  const frame=localFrame(ctx,x,z,yaw);
  // Stable local variations independent of the placement RNG and playback.
  const variant=Math.abs(Math.round(29*x+19*z))%3;
  if(kind==='van')return reliefVan(frame);
  if(kind==='truck'||kind==='tanker')return truck(frame,kind==='tanker',[blue,red,0x417674][variant]);
  if(kind==='forklift'||kind==='handler')return lift(frame,kind==='handler',[gold,0xc65d25,0xe8b139][variant]);
  throw new RangeError('Unknown yard vehicle '+kind);
}
