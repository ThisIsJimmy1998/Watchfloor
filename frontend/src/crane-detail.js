// Fine dressing for the fixed harbour crane and the travelling lift.
// The two cabs share the same gaskets, pale sky band and centre wiper.
const both=[-1,1];
const grey=0x63757a, steel=0x485359, zinc=0xb4bab2, iron=0x243033;
const cable=0x1f2526, rust=0x934226, paint=0xb36037, trim=0xc27b49;
const yellow=0xe8a947, white=0xebe4cb;

function stripe({face}, x, y, z, width, height, count, color=cable) {
  const step=width/(count+.24);
  for(let i=0;i<count;i++){
    const a=x-width/2+i*step;
    face(color,[a,y-height/2,z],[a+step*.49,y-height/2,z],
      [a+step*1.14,y+height/2,z],[a+step*.65,y+height/2,z]);
  }
}

export function glazedCab({box,rod,lamps},x,y,z,w,h,d,body) {
  const front=z+d/2, sill=y-h/2;
  for(const s of both) {
    const u=x+s*w/2, v=z+s*d/2;
    // A narrow metal divider, rubber seals and tinted clerestory glass.
    box(iron,x,y,v+s*.003,.016,h,.012);
    box(iron,u+s*.003,y,z,.012,h,.015);
    for(const t of both){
      const sky=t===1?0x496b77:0x405b66, low=t===1?0x273c47:0x2c424d;
      const a=x+w*t*.24, b=z+d*t*.24;
      box(sky,a,y+h*.258,v+s*.003,w*.399,h*.297,.005);
      box(low,a,y-h*.074,v+s*.003,w*.399,h*.354,.005);
      box(sky,u+s*.003,y+h*.258,b,.005,h*.297,d*.401);
      box(low,u+s*.003,y-h*.074,b,.005,h*.354,d*.401);
      box(iron,a,y+h*.111,v+s*.007,w*.418,.009,.009);
      box(iron,u+s*.007,y+h*.111,b,.009,.009,d*.421);
    }
    box(iron,x,sill,v+s*.002,w+.028,.018,.018);
    box(iron,u+s*.002,sill,z,.018,.018,d+.024);
    // Lower kick strip, hinges and folded mirror arm.
    box(zinc,x,sill-.095,v+s*.007,w*.88,.015,.014);
    box(zinc,u+s*.009,sill-.095,z,.014,.015,d*.88);
    box(iron,u-s*.003,sill-.066,z-d*.28,.014,.042,.061);
    box(zinc,u+s*.008,sill-.066,z-d*.28,.015,.012,.047);
    rod(iron,[u,y+h*.401,front-.02],[u+s*.054,y+h*.293,front-.037],.006,.006,5);
    box(iron,u+s*.056,y+h*.211,front-.037,.036,.058,.019,0,-s*.25);
    box(0x85a0a5,u+s*.059,y+h*.211,front-.026,.028,.049,.004,0,-s*.25);
    box(body,x+s*w*.341,sill-.049,front+.009,.063,.049,.032);
    lamps.box(0xfbd49a,x+s*w*.341,sill-.049,front+.026,.046,.031,.011);
  }
  rod(iron,[x-w*.293,sill+.009,front+.018],[x+w*.01,sill+h*.406,front+.021],.006,.006,5);
  box(cable,x+w*.01,sill+h*.407,front+.021,.009,h*.627,.009,0,0,-.257);
  box(grey,x-w*.293,sill+.009,front+.021,.034,.023,.023);
  // Folded sheet sill at the rear access door.
  box(iron,x,sill-.134,z-d*.535,w*.841,.017,.078);
}

export function roundedHook(rod,x,y,z) {
  let a=[x,y-.169,z];
  for(let i=0;i<=12;i++){
    const r=Math.PI*(.38+i*.146);
    const b=[x,y-.254+.069*Math.sin(r),z+.069*Math.cos(r)];
    rod(iron,a,b,.023,i>10 ? .009 : .024);
    a=b;
  }
  rod(zinc,[x,y-.172,z+.01],[x,y-.226,z+.056],.009,.006,6);
}

// Anchor shoes and intermediate braces, access ladder with hoop rails,
// machinery-house access panels, drum, reeving and a hook with an open eye.
export function portalDetails(ctx,x,z) {
  const {box,rod,shade,lamps}=ctx;
  for(const s of both) {
    for(const t of both) {
      const u=x+s*.56,v=z+t*.394;
      shade(u,v,.277,.233,.62,.237);
      box(steel,u,.259,v,.316,.049,.333);
      box(0x85472f,u,.484,v,.273,.052,.284);
      box(yellow,u,.379,v+t*.142,.239,.082,.008);
      stripe(ctx,u,.379,v+t*.147,.224,.078,4);
      for(const a of both)for(const b of both){
        const bx=u+a*.103, bz=v+b*.11;
        rod(zinc,[bx,.508,bz],[bx,.528,bz],.017,.017,6);
      }
      if(t===1)rod(steel,[x+s*.446,.97,z+t*.338],[x+s*.446,.97,z-t*.338],.026,.026,5);
      rod(paint,[x+s*.523,.727,z+t*.371],[x+s*.331,1.521,z-t*.278],.033,.033,5);
      rod(trim,[x+s*.36,1.428,z+t*.272],[x,1.729,z+t*.272],.043,.043,5);
    }
    box(rust,x,1.685,z+s*.443,1.277,.063,.083);
    box(trim,x,1.901,z+s*.451,1.285,.043,.061);
    box(steel,x+s*.614,1.796,z,.038,.236,.928);
    for(let j=-3;j<=3;j++)box(0x74361f,x+j*.176,1.796,z+s*.466,.025,.203,.041);
    // Cab overhang and corbels.
    const a=x+.456+s*.134;
    box(steel,a,2.219,z+.27,.042,.101,.481);
    rod(iron,[a,2.08,z+.283],[a,2.208,z+.476],.023,.023,5);
    box(zinc,x+.456,2.802,z+.296+s*.189,.383,.018,.023);
    // Raised ventilation covers around the pedestal.
    box(iron,x+s*.439,2.313,z-.309,.024,.283,.446);
    for(let j=0;j<6;j++)box(0x6f8581,x+s*.464,2.213+j*.039,z-.309,.054,.017,.433,0,0,-s*.33);
    box(steel,x+s*.437,2.304,z+.086,.016,.321,.279);
    box(grey,x+s*.451,2.304,z+.086,.021,.289,.247);
    box(zinc,x+s*.468,2.295,z+.171,.012,.083,.017);
    // Cable return over a pair of sheaves at the head of the A-frame.
    const u=x+s*.186;
    rod(cable,[u-s*.029,3.631,z-.242],[u+s*.039,3.631,z-.242],.083,.083,12);
    rod(trim,[u+s*.038,3.631,z-.242],[u+s*.055,3.631,z-.242],.072,.072,10);
    rod(zinc,[u+s*.054,3.631,z-.242],[u+s*.068,3.631,z-.242],.023,.023,7);
    rod(cable,[u,3.687,z-.241],[u,3.983,z+2.816],.009,.009,5);
    rod(cable,[u,2.537,z-.071],[u,3.645,z-.261],.008,.008,5);
    // Tip plates and keeper pin through the lower pair of cheeks.
    rod(steel,[u,2.29,z+.295],[u+s*.064,2.29,z+.295],.066,.066,10);
    rod(zinc,[u+s*.063,2.29,z+.295],[u+s*.077,2.29,z+.295],.026,.026,6);
    box(yellow,x,1.559,z+2.812+s*.076,.174,.131,.011);
    stripe(ctx,x,1.559,z+2.812+s*.083,.153,.127,3);
    rod(grey,[x+s*.096,1.566,z+2.812],[x+s*.113,1.566,z+2.812],.049,.049,8);
    // Ladder rises along the rear leg and curves onto the access landing.
    const foot=x-.56+s*.071,top=x-.272+s*.071;
    box(steel,foot,.326,z-.586,.023,.162,.023);
    rod(steel,[foot,.39,z-.586],[top,1.701,z-.54],.011,.011,5);
    rod(steel,[top,1.701,z-.54],[top,2.021,z-.566],.011,.011,5);
  }
  for(let i=0;i<17;i++) {
    const a=(i+.5)/17,u=x-.56+a*.288,v=z-.586+a*.046;
    box(zinc,u,.39+a*1.311,v,.157,.012,.014);
    if(i%4===0)box(rust,u,.39+a*1.311,v+.067,.187,.022,.145);
  }
  box(rust,x-.275,1.683,z-.507,.336,.044,.201);
  box(white,x,1.794,z+.493,.391,.075,.012);
  stripe(ctx,x,1.794,z+.5,.381,.074,7,rust);
  for(let j=-5;j<=5;j++)box(zinc,x+j*.089,1.804,z-.492,.014,.024,.016);
  rod(0x855c3f,[x,1.937,z],[x,1.963,z],.423,.423,18);
  rod(grey,[x,2.013,z],[x,2.027,z],.411,.411,18);
  box(trim,x,2.333,z-1.039,1.271,.022,.023);
  box(trim,x,2.228,z-1.039,1.271,.015,.015);
  for(let i=-2;i<=2;i++)box(trim,x+i*.204,2.213,z-1.039,.014,.255,.014);
  box(yellow,x,2.264,z-.981,.763,.132,.012);
  stripe(ctx,x,2.264,z-.988,.744,.128,8);
  box(iron,x+.456,2.789,z+.235,.211,.024,.266);
  box(grey,x+.456,2.804,z+.235,.183,.012,.228);
  rod(steel,[x-.185,3.63,z-.241],[x+.185,3.63,z-.241],.031,.031,8);
  for(const s of both){
    rod(trim,[x+s*.187,2.83,z-.395],[x-s*.187,3.361,z-.291],.016,.016,5);
    rod(iron,[x+s*.157,2.551,z-.154],[x+s*.157,2.662,z-.154],.026,.026,5);
  }
  box(iron,x,2.548,z-.154,.409,.057,.22);
  rod(cable,[x-.151,2.647,z-.154],[x+.151,2.647,z-.154],.078,.078,12);
  for(const s of both)rod(trim,[x+s*.15,2.647,z-.154],[x+s*.165,2.647,z-.154],.109,.109,12);
  for(let j=-4;j<=4;j++)box(0x5d6b68,x+j*.042,2.542,z+.149,.015,.039,.136);
  lamps.box(0xffae50,x,3.703,z-.242,.042,.045,.052);
  roundedHook(rod,x,1.475,z+2.812);
}

// The trolley platform carries the motor and its cable guides. Four short
// falls lead through the guides to the lines hanging beneath the truss.
export function trolleyDetails(ctx,x,z,y) {
  const {box,rod,face}=ctx;
  for(const s of both){
    const u=x+s*.21;
    box(iron,u,3.279,z-.093,.047,.181,.247);
    box(trim,u+s*.018,3.342,z-.097,.022,.142,.188);
    rod(iron,[u,3.371,z+.118],[u+s*.063,3.371,z+.118],.053,.053,10);
    rod(zinc,[u+s*.059,3.371,z+.118],[u+s*.072,3.371,z+.118],.024,.024,7);
    // Pairs of small pulley guides aligned with the falls.
    box(steel,x,3.174,z+s*.146,.249,.119,.071);
    box(trim,x,3.102,z+s*.146,.257,.042,.08);
    for (const t of both) {
      const k=x+t*.105;
      rod(cable,[k,2.982,z+s*.147],[k,3.1,z+s*.147],.007,.007,5);
      box(zinc,k,3.084,z+s*.147,.028,.025,.046);
    }
    const v=z+s*.246;
    box(trim,x,3.266,v,.48,.051,.013);
    stripe(ctx,x,3.266,v+s*.008,.471,.05,8);
    // Painted slashes above and below the pulley pins.
    const edge=x+s*.077;
    for(const h of [y-.068,y+.046])for(let j=-2;j<=2;j++){
      const a=z+j*.043;
      face(iron,[edge,h-.013,a-.018],[edge,h-.013,a+.005],
        [edge,h+.013,a+.017],[edge,h+.013,a-.005]);
    }
    for(const t of both)rod(zinc,[edge,y,z+t*.065],[x+s*.092,y,z+t*.065],.012,.012,6);
  }
  box(zinc,x,3.427,z-.204,.306,.018,.009);
  for(let k=-4;k<=4;k++)box(grey,x+k*.032,3.385,z-.205,.016,.044,.013);
  rod(steel,[x,y-.121,z],[x,y-.143,z],.052,.052,10);
}

// The rail trucks, power take-up, splice plates, access cage, storm rails
// and the looped service cable travelling below the deck.
export function gantryDetails(ctx,x) {
  const {box,rod,face,lamps}=ctx;
  for (const s of both) {
    const rail=s*1.465;
    box(steel,x,.417,rail+s*.101,.793,.094,.019);
    box(yellow,x,.421,rail+s*.114,.649,.073,.008);
    stripe(ctx,x,.421,rail+s*.119,.633,.071,10);
    box(iron,x,1.883,rail+s*.087,.299,.077,.019);
    box(white,x,1.883,rail+s*.099,.265,.049,.009);
    stripe(ctx,x,1.883,rail+s*.105,.252,.042,5,rust);
    for (const t of both) {
      const foot=x+t*.439;
      rod(grey,[foot,.501,rail+s*.239],[foot,.501,rail+s*.255],.034,.034,8);
      rod(zinc,[foot,.501,rail+s*.252],[foot,.501,rail+s*.262],.013,.013,6);
      for (let j=-2;j<=2;j++)box(0xc75b30,foot+j*.031,.558,rail+s*.153,.012,.016,.078);
      for (const u of both) {
        const axle=foot+u*.087;
        rod(iron,[axle,.378,rail+s*.123],[axle,.378,rail+s*.133],.023,.023,9);
        rod(grey,[axle,.378,rail+s*.133],[axle,.378,rail+s*.14],.012,.012,6);
      }
      for (let k=0;k<3;k++) {
        const h=.751+k*.877, a=foot-t*(h-.531)*.126;
        box(rust,a,h,rail+s*.095,.16,.097,.017,0,0,t*.125);
        for (const hole of both)
          rod(iron,[a+hole*.046,h,rail+s*.098],[a+hole*.046,h,rail+s*.115],.014,.014,6);
      }
      box(grey,foot+t*.147,.456,rail,.071,.188,.246);
      box(cable,foot+t*.191,.456,rail,.047,.155,.123);
      lamps.box(0xff773d,foot+t*.146,.551,rail,.042,.024,.107);
    }
    // Flat splice plates and rivet heads on the two open-web trusses.
    for(let j=0;j<=16;j++){
      const u=x+s*.219, v=-1.792+j*.224;
      const height=j%2?3.157:2.921;
      if(j!==0 && j!==16){
        face(0xb4502a,[u,height-.042,v-.061],[u,height+.042,v-.061],
          [u,height+.042,v+.061],[u,height-.042,v+.061]);
        for(const dir of both) {
          const a=v+dir*.036;
          face(iron,[u+s*.003,height-.01,a-.01],[u+s*.003,height+.01,a-.01],
            [u+s*.003,height+.01,a+.01],[u+s*.003,height-.01,a+.01]);
        }
      }
      const foot=x+s*.315;
      for(let k=0;k<3;k++) {
        if ((j===0&&k===0) || (j===16&&k===2)) continue;
        const a=v+(k-1)*.067;
        face(0x495559,[foot-.048,2.891,a-.026],[foot+.048,2.891,a-.026],
          [foot+.048,2.891,a+.026],[foot-.048,2.891,a+.026]);
      }
    }
    box(yellow,x+s*.373,2.89,0,.021,.037,3.593);
    box(iron,x+s*.189,2.807,rail,.076,.034,.323);
  }

  // Supply cable loops between the sliders. Use a separate lead at the
  // take-up drum. Its free end bends round the rear of the rail truck.
  for(let j=-6;j<6;j++){
    const v=j*.26, u=x+.097;
    const p=t=>[u,2.82-(.077+.013*Math.cos(j))*4*t*(1-t),v+.26*t];
    for(let k=0;k<4;k++)rod(cable,p(k/4),p((k+1)/4),.006,.006,5);
    box(iron,u,2.804,v,.026,.044,.037);
  }
  for(let i=-3;i<=3;i++){
    const z=-1.465+.026*i;
    rod(cable,[x+.56,.8,z-.008],[x+.56,.8,z+.008],.133,.133,12);
  }
  for(const s of both) {
    const z=-1.465+s*.116;
    rod(iron,[x+.56,.8,z],[x+.56,.8,z+s*.025],.045,.045,10);
    rod(grey,[x+.56,.8,z+s*.024],[x+.56,.8,z+s*.034],.02,.02,6);
  }
  rod(cable,[x+.69,.8,-1.5],[x+.685,.594,-1.5],.012,.012,6);
  rod(cable,[x+.685,.594,-1.5],[x+.47,.505,-1.53],.012,.012,6);
  // Landing cage and continuous side rails. The rail projects enough to
  // leave the rungs clear above the drive.
  for(const s of both) {
    box(iron,x+s*.071,1.913,-1.741,.012,1.928,.011);
    box(trim,x+s*.074,2.839,-1.594,.021,.359,.022);
    for(let j=0;j<8;j++){
      const h=.951+j*.271;
      box(grey,x+s*.082,h,-1.663,.017,.019,.164);
      if(j%2===0)box(rust,x+s*.082,h,-1.547,.031,.028,.089);
    }
  }
  for(let j=0;j<8;j++)box(grey,x,.951+j*.271,-1.741,.164,.016,.015);
  box(steel,x+.364,2.474,-1.127,.376,.037,.51);
  box(iron,x+.538,2.476,-1.127,.026,.057,.511);
  for(const s of both)
    rod(rust,[x+.484,2.46,-1.28+s*.068],[x+.265,2.281,-1.448+s*.03],.018,.018,5);
  box(grey,x+.511,2.859,-1.108,.073,.023,.294);
  for(let j=0;j<5;j++)box(iron,x+.502,2.87,-1.208+j*.047,.069,.011,.012);
}
