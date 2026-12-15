// Draw directly into the waterfront's painted steel and lamp batches. All
// dimensions are local, with the nose pointing along +Z and tyres at Y=0.
const sides=[-1,1], apron=.24;
const tyre=0x202528, joint=0x303b40, steel=0x657376, rim=0xaeb5ae;
const cream=0xeee6cf, wine=0x983145, amber=0xee9b26, gold=0xd18b24;
const glass=0x214352, blue=0x315d74, red=0xa8402a;

export function localFrame(ctx,x,z,yaw){
  const c=Math.cos(yaw), s=Math.sin(yaw);
  const point=([u,h,v])=>[x+c*u+s*v,apron+h,z+c*v-s*u];
  const boxFor=batch=>(color,u,h,v,w,height,d,tilt=0)=>
    batch.box(color,...point([u,h,v]),w,height,d,tilt,yaw);
  const box=boxFor(ctx), light=boxFor(ctx.lamps);
  const face=(color,...corners)=>ctx.face(color,...corners.map(point));
  const rod=(color,a,b,r,top=r,n=8)=>ctx.rod(color,point(a),point(b),r,top,n);
  function shade(u,v,w,d,opacity){
    const [px,,pz]=point([u,0,v]);
    ctx.shade(px,pz,Math.hypot(w*c,d*s),Math.hypot(d*c,w*s),opacity);
  }
  return {box,light,face,rod,shade};
}

// A raised shoulder, recessed rim and smaller greasy boss break up each wheel.
export function axle({rod,shade},z,outer,r,width){
  for(const s of sides){
    const at=d=>[s*(outer-d),r,z];
    rod(tyre,at(width),at(.007),r,r,12);
    rod(0x373d3d,at(.007),at(0),r,r*.86,12);
    rod(rim,at(0),at(-.003),r*.55,r*.49,10);
    rod(steel,at(-.003),at(-.007),r*.26,r*.23,6);
    shade(s*(outer-width/2),z,width,r*1.4,.82);
  }
}

// Tapered glass with bevelled corner panes, split windscreen, gutter and
// mirror arms. Longitudinal coordinates are relative to the front bumper.
export function cab({box,face,light},nose,w,sill,roof,back,rake,paint){
  const f=nose-.035, top=roof-.036, width=w-.012;
  const ring=(y,a,b)=>[
    [-a+.025,y,b],[a-.025,y,b],[a,y,b-.03],[a,y,back],
    [-a,y,back],[-a,y,b-.03]
  ];
  const low=ring(sill,width,f), high=ring(top,width-.012,f-rake);
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    face([glass,paint,0x375565,glass,0x355364,paint][i],low[i],low[j],high[j],high[i]);
  }
  box(paint,0,sill-.046,(f+back)/2,w*2,.093,f-back+.01);
  box(joint,0,top+.003,(back+f-rake)/2,w*2,.012,f-rake-back+.02);
  box(paint,0,roof-.014,(back+f-rake)/2,w*2+.004,.028,f-rake-back+.024);
  const tilt=-Math.atan2(rake,top-sill);
  box(joint,0,(sill+top)/2,f-rake/2+.002,.009,Math.hypot(top-sill,rake),.007,tilt);
  box(tyre,0,sill-.048,f+.007,w*1.03,.069,.011);
  for(let i=-1;i<=1;i++)box(steel,0,sill-.047+i*.018,f+.014,w*.98,.006,.004);
  box(joint,0,sill-.112,nose-.023,w*2,.043,.046);
  box(cream,0,sill-.109,nose+.001,.077,.019,.005);
  for(const s of sides){
    box(paint,s*(width-.009),(sill+top)/2,back+.008,.024,top-sill,.022);
    box(tyre,s*w,sill-.03,back+.047,.007,.012,.042);
    box(joint,s*w,sill+.039,f-.071,.066,.009,.014);
    box(steel,s*(w+.025),sill+.052,f-.071,.021,.056,.023);
    light(0xffdca0,s*w*.733,sill-.051,f+.011,w*.305,.03,.016);
    box(amber,s*w*.942,sill-.051,f+.01,.014,.031,.017);
  }
}

function reliefVan(v){
  const {box,shade}=v;
  shade(0,0,.292,.657,.85);
  axle(v,-.274,.18,.076,.051);
  axle(v,.255,.18,.076,.051);
  box(tyre,0,.11,0,.246,.065,.762);
  box(cream,0,.281,-.158,.354,.27,.507);
  box(wine,0,.307,-.158,.358,.104,.515);
  box(wine,0,.422,-.159,.351,.016,.51);
  box(cream,-.065,.433,-.159,.043,.007,.51);
  box(cream,0,.209,.093,.35,.118,.048);
  cab(v,.417,.176,.257,.416,.092,.092,cream);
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
    box(joint,s*.16,.122,-.009,.02,.028,.31);
  }
}

function truck(v,tanker,paint){
  const {box,shade,rod}=v;
  const nose=tanker ? .82:.695, tail=-nose;
  shade(0,0,.344,nose*1.44,.81);
  for(const offset of [.165,.381])axle(v,tail+offset,.218,.092,.075);
  axle(v,nose-.19,.217,.092,.066);
  box(joint,0,.14,0,.262,.079,nose*1.93);
  box(steel,0,.197,0,.431,.027,nose*1.91);
  cab(v,nose,.207,.338,.522,nose-.379,.039,paint);
  box(paint,0,.219,nose-.211,.404,.062,.346);
  box(cream,0,.537,nose-.257,.228,.028,.15);
  for(let i=-2;i<=2;i++)box(steel,0,.553,nose-.254+i*.023,.137,.006,.011);
  box(steel,0,.113,tail+.027,.439,.039,.044);
  for(const s of sides){
    box(steel,s*.169,.127,.108,.054,.079,.266);
    box(rim,s*.198,.111,.108,.016,.013,.285);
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
      for(const y of [.251,.513])box(rim,s*.194,y,-.68,.06,.028,.01);
    }
    box(joint,0,.389,-.678,.007,.356,.01);
    return;
  }
  // Rounded tank shoulders, retaining straps and a ladder to the top hatch.
  const end=z=>[0,.353,z];
  rod(0xd6dbcc,end(-.727),end(.318),.177,.177,20);
  for(const [z,s] of [[-.727,-1],[.318,1]]){
    rod(rim,end(z),end(z+s*.043),.177,.144,20);
    rod(0xc6cbc0,end(z+s*.043),end(z+s*.057),.144,.089,20);
  }
  for(const z of [-.621,-.277,.079,.249])
    rod(steel,end(z),end(z+.019),.181,.181,20);
  for(const s of sides){
    box(blue,s*.178,.355,-.201,.013,.042,1.044);
    box(steel,s*.191,.215,-.211,.018,.044,1.093);
    box(steel,s*.062,.354,-.795,.011,.392,.014);
  }
  for(let i=0;i<6;i++)box(rim,0,.191+.061*i,-.801,.136,.011,.011);
  rod(blue,[0,.504,-.448],[0,.552,-.448],.075,.075,12);
  box(steel,0,.542,-.659,.14,.019,.281);
}

function lift(v,handler,paint){
  const {box,rod,shade,light}=v;
  const w=handler ? .274:.169, rear=handler?-.567:-.393;
  const mast=handler ? .44:.167, high=handler ? .633:.462;
  const floor=handler ? .224:.16;
  shade(0,(rear+mast)/2,w*1.66,(mast-rear)*.78,.89);
  axle(v,rear+w*.72,w,handler ? .113:.066,w*.4);
  axle(v,mast-w*.71,w,handler ? .128:.083,w*.4);
  box(joint,0,floor*.64,(rear+mast)/2,1.12*w,floor*.82,mast-rear);
  box(paint,0,floor+.026,(rear+mast)/2,w*1.86,.063,mast-rear);
  box(paint,0,floor+.082,rear+w*.55,w*1.82,.087,w*1.09);
  box(tyre,0,floor+.081,rear,w*1.18,.064,.009);
  for(let i=-1;i<=1;i++)box(steel,0,floor+.081+i*.016,rear-.005,w*1.06,.006,.006);
  if(handler){
    cab(v,.166,.196,.377,.572,-.19,.043,paint);
    box(joint,0,.275,-.016,.402,.056,.341);
    for(let i=0;i<6;i++)box(steel,0,.354,rear+.046+i*.033,.311,.012,.016);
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
    rod(tyre,[0,.298,.018],[0,.309,.014],.038);
  }
  const beam=handler ? .57:.289;
  for(const s of sides){
    box(joint,s*w*.573,(high+.038)/2,mast,.026,high-.038,.04);
    box(rim,s*w*.573,high/2,mast+.02,.011,high-.117,.009);
    box(tyre,s*w*.282,high*.536,mast-.013,.013,high*.806,.018);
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
