import {fabricationInterior} from './fabrication-interior.js';
import {glazedCab, portalDetails, roundedHook, gantryDetails, trolleyDetails} from './crane-detail.js';

// Fictional waterfront structures. All parts go into the same indexed surface,
// lamp and contact-shadow batches. Roof ridges run along X, doors face +Z.
export const apron=.24;
const iron=0x39454a, rubber=0x232b2e, zinc=0x98a4a2, glass=0x244555;
const ochre=0xd89832, maroon=0x983145, canvas=0xf1e9d6;
const both=[-1,1];

// Flush paint and glass details share the facade's draw. Leave the small
// stand-off for physical hardware such as locks, rails and grab handles.
function panel(face,color,x,y,z,w,h) {
  face(color,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]);
}

function bayNumber(face,x,y,z,height,digit){
  const strokes=[[0,.424,.46,.15],[.203,.209,.138,.41],[.203,-.209,.138,.41],
    [0,-.424,.46,.15],[-.203,-.209,.138,.41],[-.203,.209,.138,.41],[0,0,.46,.135]];
  const digits=['012345','12','01643','01623','5612','05623','054326','012','0123456','012356'];
  const offset=digit===1 ? .203 : 0;
  for(const i of digits[digit]){
    const [u,v,w,h]=strokes[i];
    panel(face,canvas,x+(u-offset)*height,y+v*height,z,w*height,h*height);
  }
}

// Folded guides, alternating glass panes and slanted reflective tape on
// the jambs. The open door keeps its seal and handles above the clear bay.
function shutterTrim({face,box,rod},u,front,span,eaves,top,bottom,door){
  const rise=top-bottom, middle=(bottom+top)*.5;
  for (const s of both) {
    const guide=u+s*span*.4, edge=u+s*span*.334;
    box(iron,guide-s*.021,(apron+top)*.5,front+.092,.013,top-apron,.013);
    panel(face,0x697d80,guide-s*.004,(apron+top)*.5,front+.093,.009,top-apron);
    for(let j=0;j<3;j++){
      const h=apron+.048+j*.068;
      face(iron,[guide-.039,h-.034,front+.132],[guide+.039,h+.006,front+.132],
        [guide+.039,h+.036,front+.132],[guide-.039,h-.004,front+.132]);
    }
    box(zinc,guide,apron+.251,front+.105,.08,.011,.057);
    box(0x434a49,edge,middle,front+.051,.013,rise,.009);
    for(let i=1;i<6;i++) {
      const h=bottom+rise*i/6;
      box(zinc,edge,h,front+.056,.034,.028,.009);
      for(const j of both)panel(face,iron,edge+j*.011,h,front+.061,.005,.012);
    }
    box(iron,u+s*span*.251,bottom+.079,front+.067,.083,.041,.007);
    for(const j of both)box(zinc,u+s*span*.251+j*.027,bottom+.079,front+.075,.009,.016,.019);
    box(0xc6c2af,u+s*span*.251,bottom+.083,front+.083,.061,.009,.009);
    // Brackets between the exhaust cowl and the rear roof panel.
    const vent=u-.363*span, z=front-1.63;
    rod(iron,[vent+s*.089,eaves+.077,z],[vent+s*.065,eaves+.192,z],.009,.009,5);
    box(0x6d7c80,vent+s*.089,eaves+.064,z,.037,.013,.14,-.202);
    box(iron,u+s*span*.266,eaves+.287,front-.91,.022,.142,.236);
  }
  box(0x252d31,u,bottom+.005,front+.062,span*.744,.014,.021);
  if(door!==2) {
    // A narrow viewing band built into the closed doors.
    const h=bottom+rise*8.5/12;
    for(let i=-2;i<=2;i++){
      const a=u+i*span*.117;
      panel(face,iron,a,h,front+.054,span*.107,rise*.073);
      panel(face,i===-1?0x657979:0x344d59,a,h,front+.055,span*.093,rise*.055);
      panel(face,i===-1?0x8ea2a3:0x58777f,a,h+rise*.016,front+.056,span*.093,rise*.018);
    }
  }
  box(0x6e382a,u,eaves-.385,front+.115,span*.879,.011,.018);
  box(0xb76644,u,eaves-.293,front+.115,span*.88,.008,.013);
  box(0x803c2c,u-span*.319,eaves-.341,front+.117,.121,.081,.012);
  bayNumber(face,u-span*.319,eaves-.341,front+.124,.056,door);
  for(let i=0;i<6;i++){
    const a=u+span*(i-2.5)*.155;
    panel(face,i%3===0?0x819a9d:0x4d6974,a,eaves-.114,front+.045,span*.142,.053);
    panel(face,0x2e444e,a,eaves-.133,front+.046,span*.142,.011);
    panel(face,0x55707a,a,eaves-.225,front+.045,span*.142,.012);
  }
  box(zinc,u,eaves-.244,front+.044,span*.948,.014,.066);
  const control=u+span*.45;
  box(iron,control,apron+.235,front+.065,.059,.088,.062);
  box(0xb09e72,control,apron+.235,front+.096,.049,.077,.008);
  for (const s of both)rod(s>0?0x497552:maroon,[control,apron+.235+s*.018,front+.1],
    [control,apron+.235+s*.018,front+.112],.011,.011,7);
  box(iron,control,(apron+top+.275)*.5,front+.024,.011,top-apron-.275,.017);
}

export function workshop({box,face,rod,shade,lamps,glow},x,z,w,d,h,wall,roof,marked=false) {
  const y=apron+h, peak=y+.21*d, front=z+d/2, near=w<2.1;
  shade(x,z,w*.84,d*.93,.79);
  box(wall,x,apron+h/2,z,w,h,d);
  box(iron,x,apron+.05,z,w+.03,.1,d+.03);
  const angle=Math.atan(.42);
  for (const s of both) {
    const end=x+s*w/2;
    face(wall,[end,y,z-d/2],[end,peak,z],[end,y,z+d/2]);
    for(let i=0;i<12;i++) box(zinc,end,y-h*.48,z-d/2+d*i/12,.023,h*.93,.012);
    box(roof,x,y+d*.105,z+s*d/4,w+.13,.041,d*.55+.05,s*angle);
    // Continue the relief service's painted band across both pitches.
    if(marked) {
      box(maroon,x+w*.225,y+d*.105+.025,z+s*d/4,w*.25,.008,d*.55+.05,s*angle);
      box(canvas,x+w*.175,y+d*.105+.031,z+s*d/4,w*.05,.006,d*.55+.05,s*angle);
    }
    for(let i=0;i<=20;i++) {
      const u=x-w/2+w*i/20;
      const seam=marked && i>=12 && i<=17 ? maroon : roof;
      const lip=marked && (i===13||i===14);
      box(lip?canvas:seam,u,y+d*.105+(lip ? .036 : .028),z+s*d/4,.015,.019,d*.55+.05,s*angle);
    }
    if(s===1 && (near || w>2.7)) {
      // A run of wired skylights. Iron bars cast narrow shadows over the
      // cloudy panes, set back from the marked strip on the service shed.
      const a=x-w*.104, width=w*.338, mid=y+d*.105;
      box(iron,a,mid+.041,z+d*.25,width,.029,d*.284,angle);
      for(let i=0;i<5;i++){
        const c=(Math.round(w*7)+i)%4, u=a+(i-2)*width*.19;
        box([0x759091,0x9caca7,0x84a1ab,0x7c979d][c],u,mid+.059,z+d*.25,width*.174,.009,d*.26,angle);
      }
      for(const sign of both)box(zinc,a,mid+.065-sign*.42*d*.12,z+d*(.25+sign*.12),width,.008,.012,angle);
    }
    rod(zinc,[x-w/2-.08,y-.02,z+s*(d/2+.04)],[x+w/2+.08,y-.02,z+s*(d/2+.04)],.024);
    rod(zinc,[end,apron,front],[end,y,front],.024);
    // Clerestory windows with vertical mullions on both long walls.
    const band=Math.min(.194,h*.209), sill=y-band*.64;
    box(iron,x,sill,z+s*(d/2+.005),w*.94,band,.022);
    for(let i=0;i<10;i++){
      const u=x+w*(i-4.5)*.092, v=z+s*(d/2+.018);
      if(marked && (i===2 || i===3 || i===7))
        lamps.box(0xc19863,u,sill,v,w*.083,band*.72,.01);
      else {
        box(i%3===0 ? 0x52717b : glass,u,sill,v,w*.083,band*.72,.01);
        panel(face,i%3===0?0x729299:0x426574,u,sill+.173*band,v+s*.006,w*.083,band*.25);
      }
    }
    // Boxed ends of the roof and a short weatherboard below the gable.
    for(const pitch of both)
      box(zinc,end+s*.061,y+d*.105,z+pitch*d/4,.028,.062,d*.55+.06,pitch*angle);
    box(iron,end+s*.015,y+d*.052,z,.034,d*.116,d*.249);
    for(let i=0;i<4;i++)
      box(zinc,end+s*.036,y+i*d*.029,z,.04,d*.013,d*.232,0,0,-s*.34);
  }
  box(zinc,x,peak+.034,z,w+.16,.032,.09);
  // Stack cap and sheet flashing. The tapered boot follows the roof.
  const pipe=x-w*.34, vent=z-d*.24;
  box(zinc,pipe,y+.109*d+.033,vent,.184,.018,.192,-angle);
  rod(0x697978,[pipe,y+.109*d+.019,vent],[pipe,y+.109*d+.124,vent],.083,.057,8);
  rod(0xb5b7ab,[pipe,peak+.19,vent],[pipe,peak+.236,vent],.088,.034,10);
  if(near) {
    for(const s of both) {
      box(iron,x+s*w*.479,apron+h*.441,front+.009,.023,h*.61,.015);
      for(let j=0;j<3;j++)box(iron,x+s*w/2,apron+.127+j*h*.26,front,.053,.014,.059);
      for(let i=-4;i<=4;i++)
        box(zinc,x+i*w*.116,y-.026,z+s*(d/2+.037),.013,.052,.064);
    }
    box(zinc,x,peak+.046,z,w+.14,.019,.044);
    for (let k=-8;k<=8;k++)box(0x738080,x+k*w/16,peak+.05,z,.007,.017,.062);
    for(let i=-3;i<=3;i++)box(0x69787a,x+i*w*.127,apron+h*.425,z-d*.5-.009,.021,h*.672,.021);
    box(0x4a5958,x-w*.197,apron+.224,z-d*.5-.031,.226,.243,.056);
    box(zinc,x-w*.197,apron+.224,z-d*.5-.067,.199,.213,.024);
    for(const s of both)box(iron,x-w*.197+s*.052,apron+h*.49,z-d*.5-.031,.014,h*.727,.022);
  }
  box(iron,x-w*.11,apron+h*.35,front+.015,w*.53,h*.7,.03);
  for(let i=0;i<10;i++)
    box(0x617479,x-w*.11,apron+h*(.035+i*.067),front+.034,w*.49,h*.058,.02);
  for(const s of both) {
    const u=x-w*.11+s*w*.216;
    panel(face,iron,u,apron+h*.336,front+.045,.019,h*.651);
    for(let k=0;k<4;k++)panel(face,zinc,u,apron+h*(.07+.167*k),front+.047,.039,.016);
  }
  box(0x465358,x-w*.11,apron+.035,front+.049,w*.498,.035,.024);
  box(marked?maroon:0x617376,x-w*.11,apron+h*.706,front+.048,w*.557,.049,.08);
  for(let i=-1;i<=1;i++) {
    const u=x-w*.11+i*w*.114;
    panel(face,iron,u,apron+h*.503,front+.046,w*.098,h*.119);
    panel(face,glass,u,apron+h*.503,front+.047,w*.085,h*.09);
    panel(face,0x65808b,u,apron+h*.526,front+.048,w*.085,h*.029);
  }
  box(marked ? maroon : iron,x+w*.316,apron+h*.316,front+.02,w*.155,h*.63,.04);
  box(glass,x+w*.316,apron+h*.45,front+.046,w*.117,h*.19,.012);
  panel(face,0x6f8991,x+w*.316,apron+h*.502,front+.054,w*.117,h*.046);
  box(0xb1b9af,x+w*.316,apron+.032,front+.041,w*.137,.051,.013);
  box(zinc,x+w*.36,apron+h*.276,front+.048,.046,.012,.012);
  box(0x71756e,x+w*.316,apron+.007,front+.084,w*.194,.014,.172);
  lamps.box(0xffcd82,x+w*.316,apron+h*.68,front+.061,.135,.035,.047);
  box(iron,x+w*.316,apron+h*.713,front+.052,.164,.026,.088);
  glow(x+w*.316,front+.115,w*.224,.403,.23);
  rod(iron,[x-w*.34,y,z-d*.24],[x-w*.34,peak+.18,z-d*.24],.052);
  rod(zinc,[x-w*.34,peak+.16,z-d*.24],[x-w*.34,peak+.2,z-d*.24],.078);
  // Guard posts at the roller door, a lamp over it and a kerb to drive over.
  for(const s of both){
    const u=x-w*.11+s*w*.3;
    rod(ochre,[u,apron,front+.11],[u,apron+.13,front+.11],.02,.02,6);
    rod(iron,[u,apron+.07,front+.11],[u,apron+.1,front+.11],.021,.021,6);
  }
  box(0x8d8b80,x-w*.11,apron+.008,front+.07,w*.53,.016,.14);
  box(iron,x-w*.11,apron+h*.788,front+.04,.138,.034,.083);
  lamps.box(0xffcd82,x-w*.11,apron+h*.775,front+.078,.1,.022,.027);
  // Condenser on the east gable with its pipes run up to the eaves, and a
  // rainwater pipe at each back corner.
  const east=x+w/2;
  box(iron,east+.07,apron+.03,z-d*.22,.12,.02,.2);
  box(0x7d8a88,east+.07,apron+.13,z-d*.22,.11,.18,.22);
  rod(0x1c2b2f,[east+.126,apron+.13,z-d*.22],[east+.128,apron+.13,z-d*.22],.07,.07,10);
  if(near) {
    const centre=z-d*.22;
    for(let i=-3;i<=3;i++) {
      const a=centre+.018*i, length=Math.sqrt(.069**2-(i*.018)**2);
      box(zinc,east+.136,apron+.13,a,.006,length*2,.004);
    }
    rod(iron,[east+.13,apron+.13,centre],[east+.145,apron+.13,centre],.017,.017,7);
    box(0xabb1a4,east+.071,apron+.226,centre,.125,.013,.232);
    for(let i=0;i<5;i++)box(iron,east+.128,apron+.095+i*.017,centre+.087,.005,.008,.023);
    for(const s of both)box(iron,east+.076,apron+.014,centre+s*.074,.107,.028,.022);
    shade(east+.078,centre,.146,.194,.61);
  }
  for(const v of [-.03,.03])rod(zinc,[east+.012,apron+.2,z-d*.22+v],[east+.012,y-.04,z-d*.22+v],.008,.008,4);
  for(const s of both)rod(zinc,[x+s*w/2,apron,z-d/2-.02],[x+s*w/2,y,z-d/2-.02],.02,.02,6);
}

// The repair hall has low-pitch folded steel sheets, alternating translucent
// roof panels and a high strip of glazing over the roller doors.
export function fabricationHall(ctx,x,z,w,h,bays) {
  const {box,rod,shade,lamps,face,glow,strip}=ctx;
  const eaves=apron+h, front=z+.91, span=w/bays;
  const siding=0x768889, cladding=0x485f67, seam=0x91a09e;
  shade(x,z,w*.76,1.46,.91);
  // Keep the central door genuinely open. Recess the back wall and extend
  // the floor through the reveal, so parallax survives an oblique close-up.
  box(siding,x,apron+h/2,z-.88,w,h,.06);
  box(0x454b49,x,apron+.009,z,w,.018,1.82);
  box(siding,x,eaves-.165,front-.036,w,.33,.072);
  for(let i=0;i<=bays;i++){
    // The outside jambs end flush with the gables under the roof overhang.
    const edge=i===0 ? 1 : i===bays ? -1 : 0;
    const a=x-w/2+(i+edge*.054)*span;
    const width=span*(edge ? .108 : .216);
    box(siding,a,apron+h*.5,front-.059,width,h,.114);
    for(const s of both)box(seam,a+s*width*.25,apron+h*.5,front+.013,.018,h,.028);
    box(0x686661,a,apron+.091,front-.067,width+.012,.182,.189);
  }
  for(let i=0;i<=bays*12;i++){
    const a=x-w/2+w*i/(bays*12);
    box(i%4 ? 0x65777b : cladding,a,apron+h*.5,z-.914,.024,h,.013);
  }
  for(const s of both){
    const end=x+s*w/2;
    box(siding,end-s*.035,apron+h*.5,z,.07,h,1.82);
    box(0x686661,end,apron+.091,z,.05,.182,1.86);
    face(siding,[end,eaves,z-.91],[end,eaves+.186,z],[end,eaves,z+.91]);
    for(let j=-10;j<=10;j++){
      const rise=.185*(1-Math.abs(j)/11);
      box(j%4 ? seam : cladding,end,apron+(h+rise)/2,z+j*.085,.024,h+rise,.019);
    }
    const angle=s*Math.atan(.205), roofZ=z+s*.48;
    box(cladding,x,eaves+.088,roofZ,w+.112,.041,.984,angle);
    for(let j=0;j<=bays*14;j++){
      const u=x-w/2+w*j/(bays*14);
      box(j%7 ? 0x647981 : zinc,u,eaves+.114,roofZ,.014,.022,.982,angle);
    }
    for(let j=0;j<bays;j++){
      const u=x-w/2+span*(j+.5);
      box(iron,u,eaves+.129,roofZ,span*.69,.042,.427,angle);
      for(let k=-2;k<=2;k++){
        const a=u+k*span*.131, pane=((k+3)*7+Math.abs(j+s)*3+bays)%5;
        box([0x77979d,0x93a9ab,0x91aab1,0x8eafb3,0xb1bdb3][pane],a,eaves+.155,roofZ,span*.115,.018,.391,angle);
        for(const side of both){
          const v=roofZ+side*.178;
          box(0x7a9095,a,eaves+.166-.205*s*(v-roofZ),v,span*.115,.004,.013,angle);
        }
      }
    }
    // Gutter trough, mounting straps and the turned ends of the flashing.
    box(iron,x,eaves-.02,z+s*.963,w+.122,.075,.063);
    box(zinc,x,eaves+.005,z+s*.989,w+.124,.014,.028);
    for(let j=0;j<=bays*3;j++)box(0x536367,x-w/2+span*j/3,eaves-.026,z+s*.964,.025,.079,.074);
    for(const hand of both){
      box(0x617478,end+s*.054,eaves+.087,z+hand*.477,.027,.062,.992,hand*Math.atan(.205));
      box(0x4f6569,end+s*.008,eaves-.009,z+hand*.49,.029,.052,.829);
    }
    box(iron,end+s*.018,eaves-.019,z,.032,.173,.518);
    for(let i=0;i<5;i++)
      box(0x849394,end+s*.044,eaves-.081+i*.032,z,.047,.012,.48,0,0,-s*.336);
    // Sheet joint above the concrete apron and two service conduits on
    // the lower half of the wall. Leave a clear landing at the side door.
    box(0x596362,end+s*.015,apron+.194,z,.024,.019,1.783);
    for(let i=0;i<2;i++){
      const height=apron+.464+i*.034, bend=z+.091+i*.037;
      rod(zinc,[end+s*.032,height,bend],[end+s*.032,height,z+.863],.011,.011,6);
      rod(zinc,[end+s*.032,height,bend],[end+s*.032,eaves-.124,bend],.011,.011,6);
    }
    box(0x657879,end+s*.035,apron+.372,z+.153,.058,.289,.21);
    box(iron,end+s*.067,apron+.372,z+.153,.016,.261,.181);
    box(zinc,end+s*.08,apron+.372,z+.153,.014,.249,.168);
    for(let i=0;i<5;i++)box(iron,end+s*.09,apron+.312+i*.017,z+.153,.006,.006,.112);
    box(ochre,end+s*.091,apron+.446,z+.153,.007,.051,.067);
    for(let j=0;j<4;j++)box(iron,end+s*.021,apron+.485,z+.329+j*.17,.063,.071,.017);
    rod(zinc,[end,apron,front+.04],[end,eaves,front+.04],.028);
  }
  box(zinc,x,eaves+.208,z,w+.143,.046,.105);
  for(let i=0;i<=bays;i++){
    const u=x-w/2+i*span, atEnd=i===0||i===bays, radius=atEnd ? .032 : .024;
    if(!atEnd){
      rod(zinc,[u,apron,front+.045],[u,eaves-.33,front+.045],.02,.02,6);
      rod(zinc,[u,eaves-.334,front+.045],[u,eaves-.258,front+.109],.02,.02,6);
      rod(zinc,[u,eaves-.261,front+.109],[u,eaves-.043,front+.061],.02,.02,6);
    }
    for(let j=0;j<3;j++){
      const y=apron+.127+j*(h-.563)/2;
      rod(iron,[u,y,front+.043],[u,y+.019,front+.043],radius,radius,7);
      box(0x576465,u,y+.009,front+.011,.079,.019,.057);
    }
    box(0x66787b,u,eaves-.049,front+.054,.094,.049,.098);
  }
  // West gable: a side door under a lamp and a caged ladder to the eaves.
  const west=x-w/2, climb=z-.2;
  box(iron,west-.006,apron+.22,z-.55,.012,.44,.24);
  box(0x984936,west-.012,apron+.21,z-.55,.012,.4,.2);
  box(iron,west-.022,apron+.291,z-.55,.013,.142,.136);
  box(glass,west-.029,apron+.291,z-.55,.007,.119,.118);
  box(0x6a8895,west-.034,apron+.324,z-.55,.004,.034,.118);
  box(zinc,west-.024,apron+.049,z-.55,.012,.066,.18);
  box(iron,west-.023,apron+.179,z-.484,.018,.041,.021);
  box(zinc,west-.035,apron+.183,z-.506,.015,.009,.055);
  box(iron,west-.05,apron+.46,z-.55,.1,.014,.26);
  lamps.box(0xffd18a,west-.03,apron+.445,z-.55,.03,.014,.1);
  glow(west-.16,z-.55,.3,.3,.2,apron+.024);
  for(const s of both){
    box(iron,west-.03,apron+(h+.12)/2,climb+s*.06,.012,h+.12,.012);
    box(iron,west-.1,apron+.3+(h-.3)/2,climb+s*.075,.008,h-.3,.008);
  }
  for(let k=0;.06+k*.09<h-.03;k++)box(zinc,west-.03,apron+.06+k*.09,climb,.01,.01,.12);
  for(let k=0;k<Math.floor((h-.3)/.2)+1;k++){
    const rung=apron+.3+k*.2;
    for(const s of both)box(zinc,west-.015,rung,climb+s*.06,.032,.026,.027);
    box(iron,west-.1,rung,climb,.008,.012,.158);
    for(const s of both)box(iron,west-.065,rung,climb+s*.075,.07,.012,.008);
  }
  for(let j=0;j<bays;j++){
    const u=x-w/2+span*(j+.5), height=h-.358;
    // Recessed, ribbed shutters with edge guides, head boxes and kick plates.
    const lift=j===1 ? height*.64 : .01;
    shutterTrim(ctx,u,front,span,eaves,apron+height,apron+lift,bays===1 ? 4 : j+1);
    box(0x1c2c30,u,apron+(height+lift)/2,front+.014,span*.79,height-lift,.042);
    if(j===1)fabricationInterior(ctx,u,apron+.018,z);
    for(let k=0;k<12;k++){
      box(k%3?0x687479:0x7f8a8b,u,apron+lift+(height-lift)*(k+.5)/12,front+.044,
        span*.734,(height-lift)/13,.016);
    }
    box(iron,u,apron+lift+.019,front+.056,span*.739,.04,.021);
    strip(0x969286,u,apron+.02,front+.108,span*.77,.212);
    for(const s of both)
      strip(ochre,u+s*span*.357,apron+.022,front+.108,.028,.212);
    for(const s of both){
      const a=u+s*span*.4;
      box(cladding,a,apron+height/2,front+.053,.056,height,.079);
      box(ochre,a,apron+.125,front+.104,.079,.25,.055);
    }
    box(0x984936,u,eaves-.342,front+.042,span*.88,.104,.15);
    box(iron,u,eaves-.157,front+.014,span*.949,.194,.036);
    for(let i=0;i<6;i++)
      box(i%3?glass:0x638087,u+span*(i-2.5)*.155,eaves-.155,front+.036,span*.142,.149,.016);
    lamps.box(0xffd18a,u,eaves-.359,front+.125,.242,.033,.02);
    glow(u,front+.175,span*.545,.435,.292,apron+.024);
    box(iron,u,eaves-.324,front+.135,.28,.032,.083);
    const vent=u-.363*span;
    rod(iron,[vent,eaves,z-.72],[vent,eaves+.246,z-.72],.067);
    rod(zinc,[vent,eaves+.217,z-.72],[vent,eaves+.301,z-.72],.108,.078,12);
    // Raised ventilator cowl. Open strips of dark air between the blades.
    box(iron,u,eaves+.285,z,span*.548,.136,.161);
    for(const s of both)for(let k=0;k<3;k++)
      box(seam,u,eaves+.244+k*.04,z+s*.095,span*.54,.015,.057,s*.34);
    box(cladding,u,eaves+.363,z,span*.59,.035,.266);
    box(seam,u,eaves+.389,z,span*.603,.018,.267);
  }
}

// Sheds repeat down the coast road. Give each group its own cladding,
// weathered skylight panels, dock levellers and a number over each bay.
// Use flush quads for folded joints and stripes on these distant buildings.
export function freightDepot({shade,box,lamps,strip,glow,face},x,z,w,d,h) {
  const front=z+d/2, back=z-d/2, top=h+.23;
  const bays=Math.max(1,Math.round(w/1.51)), bay=w/bays;
  const tint=Math.floor(w*1.7)%4, pitch=Math.atan(.316/bay);
  const wall=[0x768385,0x827e71,0x838d8e,0x717e81][tint];
  const fascia=[0x536879,0x8d5440,0x926738,0x476b66][tint];
  shade(x,z,w*.787,d*.932,.8,.243);
  box(wall,x,.23+h/2,z,w,h,d);
  box(0x525957,x,.328,z,w+.034,.194,d+.036);
  for(const s of both) {
    const end=x+s*w/2;
    box(fascia,end,top-.159,z,.034,.128,d+.038);
    for(let j=-7;j<=7;j++)box(0x687373,end,top-h/2,z+j*d/14,.039,h,.022);
    box(iron,end+s*.018,top-h*.594,z,.037,h*.812,.64);
    box(0x67757a,end+s*.038,top-h*.604,z,.029,h*.792,.56);
    box(glass,end+s*.055,top-h*.391,z,.012,.092,.46);
    box(0x43545b,end+s*.093,top-h*.169,z,.194,.032,.727);
    box(zinc,end+s*.046,top-h*.613,z+.224,.031,.137,.026);
  }
  strip(0x696b60,x,.235,front+.272,w,.537);
  for(let j=0;j<bays;j++){
    const u=x-w/2+(j+.5)*bay;
    const tone=(j+tint)%4;
    for(const s of both){
      const end=z+s*d/2;
      face(wall,[u-bay/2,top,end],[u,top+.158,end],[u+bay/2,top,end]);
      const roof=[0x526169,0x606c6f,0x626c75,0x50606a][tone];
      const skin=bay*.504/Math.cos(pitch);
      box(roof,u+s*bay*.25,top+.079,z,skin,.062,d+.147,0,0,-s*pitch);
      box(zinc,u+s*bay*.25,top+.079,front+.071,skin,.079,.026,0,0,-s*pitch);
      box(0x405259,u+s*bay*.18,top+.154,z,bay*.118,.034,d*.797,0,0,-s*pitch);
      for(let i=-2;i<=2;i++){
        const glass=(tone+i+2)%3 ? 0x8aa2a6 : 0x687f83;
        box(glass,u+s*bay*.18,top+.174,z+i*d*.158,bay*.109,.009,d*.151,0,0,-s*pitch);
      }
      // Standing seams drawn as narrow folded returns, with no underside.
      for(let k=-4;k<=4;k++){
        const v=z+k*d*.11, edge=u+s*bay*.5;
        face(0x808d91,[u,top+.193,v],[edge,top+.033,v],[edge,top+.048,v-.009],[u,top+.206,v-.009]);
      }
    }
    box(zinc,u,top+.188,z,.057,.029,d+.172);
    box(iron,u-bay*.5,top-h*.5,front+.044,.044,h,.064);
    box(iron,u,top-.172,back-.022,bay*.904,.216,.049);
    for(let i=-3;i<=3;i++)
      panel(face,i===tone ? 0x667f82 : 0x465f69,u+i*bay*.127,top-.173,back-.049,bay*.115,.178);
    const band=Math.min(.22,(top-1.236)*.693);
    if(band>.121){
      box(iron,u,top-.07-band*.5,front+.012,bay*.914,band,.029);
      for(let i=-3;i<=3;i++){
        const a=u+i*bay*.127, level=top-.07-band*.5;
        panel(face,i===tone ? 0x54717d : glass,a,level,front+.028,bay*.115,band*.8);
        panel(face,i===tone ? 0x98aaa3 : 0x537178,a,level+band*.263,front+.03,bay*.115,band*.27);
      }
    }
    box(iron,u,.68,front+.021,bay*.744,.912,.048);
    box(tone?0x535e61:0x354249,u,.668,front+.055,bay*.69,.876,.026);
    for(let i=1;i<12;i++)
      panel(face,i%3 ? 0x354045 : 0x778587,u,.235+i*.073,front+.07,bay*.69,.009);
    for(let i=-2;i<=2;i++){
      panel(face,rubber,u+i*bay*.112,.855,front+.071,bay*.103,.098);
      panel(face,0x456271,u+i*bay*.112,.855,front+.072,bay*.094,.08);
      panel(face,0x7899a0,u+i*bay*.112,.879,front+.073,bay*.094,.022);
    }
    box(0x43484b,u,1.166,front+.163,bay*.989,.082,.371);
    box(fascia,u,1.171,front+.348,bay*.988,.107,.024);
    panel(face,zinc,u,1.214,front+.362,bay*.985,.009);
    box(iron,u-bay*.322,1.162,front+.368,.17,.133,.03);
    bayNumber(face,u-bay*.322,1.162,front+.384,.085,(j+1)%10);
    lamps.box(0xe6b67d,u,1.124,front+.278,.286,.021,.046);
    strip(0x958d78,u,.236,front+.272,bay*.989,.537);
    glow(u,front+.339,bay*.55,.514,.241,.24);
    box(iron,u,.248,front+.136,bay*.513,.03,.157);
    for(const s of both){
      const edge=u+s*bay*.3;
      box(rubber,edge,.34,front+.078,.07,.16,.05);
      for(let i=0;i<2;i++)panel(face,ochre,edge,.301+i*.071,front+.106,.067,.036);
      box(zinc,u+s*bay*.417,.491,front+.029,.056,.519,.051);
      box(0xb08e56,u+s*bay*.417,.327,front+.042,.083,.191,.067);
      box(iron,u+s*bay*.416,1.022,front+.145,.023,.029,.351,-.735);
      strip(0xd6b66a,edge,.238,front+.371,.024,.328);
      strip(0xd6b66a,edge-s*.065,.239,front+.524,.154,.021);
    }
    box(iron,u,top+.21,z+d*.2,.2,.07,.16);
    box(zinc,u,top+.255,z+d*.2,.24,.02,.2);
  }
}

// The diagonals of a luffing dock crane read against the distant roofs.
export function portCrane(ctx,x,z) {
  const {box,rod,shade,lamps}=ctx;
  const paint=0x9e5437, edge=0xc27946;
  shade(x,z,1.33,.92,.8,.241);
  for(const s of both)for(const t of both){
    box(iron,x+s*.56,.367,z+t*.394,.266,.257,.279);
    rod(paint,[x+s*.56,.475,z+t*.394],[x+s*.273,1.79,z+t*.248],.112,.081,5);
  }
  box(paint,x,1.794,z,1.239,.226,.934);
  rod(iron,[x,1.904,z],[x,2.094,z],.414,.391,16);
  box(0x7c8077,x,2.281,z-.276,.866,.482,1.128);
  box(iron,x,2.233,z-.782,.956,.612,.391);
  // The glazed cab hangs outside the boom's swing frame. Shade the sill
  // with a visor and divide the lower windows with painted pillars.
  const cab=x+.456;
  box(0xbab5a9,cab,2.502,z+.235,.373,.495,.517);
  box(glass,cab,2.56,z+.245,.389,.246,.535);
  glazedCab(ctx,cab,2.56,z+.245,.389,.246,.535,0x5c6865);
  portalDetails(ctx,x,z);
  box(0x9ca5a1,cab,2.756,z+.296,.437,.058,.694);
  box(iron,cab,2.421,z+.251,.411,.044,.581);
  for(const side of both)for(const v of [-.015,.236,.506])
    box(0xc6c5b9,cab+side*.188,2.562,z+v,.026,.246,.022);
  box(0xc6c5b9,cab,2.562,z+.514,.018,.246,.019);
  // Walkway around the machinery house and slatted engine covers.
  box(iron,x,2.068,z-.368,1.318,.071,1.419);
  for(const s of both){
    const u=x+s*.631, end=s===1 ? -.096 : .29;
    for(let i=0;i<5;i++)
      box(edge,u,2.215,z-1.037+i*(end+1.037)/4,.018,.244,.018);
    for(const y of [2.23,2.335])
      box(edge,u,y,z+(end-1.037)/2,.018,.018,end+1.037);
    for(let i=0;i<6;i++)
      box(iron,x+s*.445,2.291,z-.498+i*.067,.027,.243,.031);
  }
  for(let i=-4;i<=4;i++) box(0x5f716c,x+i*.079,2.552,z-.783,.044,.031,.277);
  for(const s of both){
    const u=x+s*.186;
    rod(edge,[u,2.37,z-.48],[u,3.632,z-.242],.046);
    rod(paint,[u,3.632,z-.242],[u,2.21,z+.311],.044);
    rod(rubber,[u,3.632,z-.242],[u,3.917,z+2.81],.012);
    rod(rubber,[u,3.632,z-.242],[u,2.479,z-.912],.016);
    const pin=(j,t)=>[u,2.284+j*.18+t*.123,z+.318+j*.277-t*.077];
    for(const t of both)rod(edge,pin(0,t),pin(9,t),.033);
    for(let j=0;j<9;j++){
      const t=j%2?1:-1;
      rod(paint,pin(j,t),pin(j+1,-t),.024,.024,5);
      if(s===1)rod(paint,pin(j,t),[x-.186,...pin(j,t).slice(1)],.025);
    }
    rod(rubber,[u,3.903,z+2.812],[x+s*.057,1.56,z+2.812],.01);
  }
  box(paint,x,3.933,z+2.811,.446,.226,.209);
  for(const side of both){
    const u=x+side*.227, end=x+side*.268;
    rod(iron,[u,3.921,z+2.811],[end,3.921,z+2.811],.116,.116,16);
    rod(ochre,[end,3.921,z+2.811],[end+side*.017,3.921,z+2.811],.053,.053,12);
  }
  lamps.box(0xff9445,x,4.083,z+2.811,.073,.085,.079);
  box(iron,x,1.558,z+2.812,.194,.207,.146);
  rod(ochre,[x,1.448,z+2.812],[x,1.299,z+2.812],.049,.033);
}

function liftingBlock({box,rod},x,z,y) {
  // Pairs of wire falls lead into the two cheeks of the pulley block.
  for(const s of both){
    for(const t of both)
      rod(0x293236,[x+.105*s,2.985,z+.147*t],[x+.045*s,y,z+.072*t],.007,.007,5);
    rod(iron,[x-.052,y,z+s*.063],[x+.052,y,z+s*.063],.058,.058,12);
    box(ochre,x+s*.063,y-.012,z,.027,.147,.253);
    for(const t of both)rod(rubber,[x+s*.074,y,z+t*.065],[x+s*.086,y,z+t*.065],.022);
  }
  box(iron,x,y-.102,z,.142,.048,.166);
  rod(zinc,[x,y-.122,z],[x,y-.179,z],.029);
  // A short neck, round bight and tapered point leave the throat open.
  roundedHook(rod,x,y,z);
}

export function travellingGantry(ctx,x) {
  const {box,rod,shade,face,lamps}=ctx;
  const orange=0xd36a2f, sun=0xf3a348, oxide=0x983d23;
  for(const s of both){
    const z=s*1.465;
    shade(x,z,.87,.276,.89);
    box(iron,x,.415,z,1.198,.133,.194);
    box(orange,x,.496,z,1.127,.088,.21);
    // Paired wheel trucks and splayed legs sit directly on each rail.
    for(const t of both){
      const foot=x+t*.439, top=x+t*.148, angle=t*Math.atan(.291/2.313);
      for(const u of both){
        const wheel=foot+u*.087;
        rod(rubber,[wheel,.378,z-.113],[wheel,.378,z+.113],.076,.076,12);
        rod(zinc,[wheel,.378,z+s*.112],[wheel,.378,z+s*.124],.038);
      }
      const middle=(foot+top)/2;
      box(orange,middle,1.685,z,.125,2.334,.139,0,0,angle);
      for(const u of both)
        box(u===s?sun:oxide,middle,1.685,z+u*.079,.166,2.334,.026,0,0,angle);
      box(oxide,foot,.567,z,.222,.095,.219);
      rod(orange,[foot,.657,z],[x-t*.26,1.876,z],.026,.026,5);
      rod(sun,[x+t*.26,1.876,z],[x-t*.148,2.823,z],.023,.023,5);
      // Knees support the flanges while leaving the opening clear.
      rod(orange,[x+t*.202,2.344,z],[top,2.84,z-s*.421],.047,.047,6);
    }
    box(oxide,x,1.883,z,.69,.105,.163);
    box(iron,x,2.813,z,.646,.089,.307);
    box(orange,x,2.892,z,.501,.119,.336);
    // Twin open-web trusses, continuous lower rails and a narrow catwalk.
    const u=x+s*.185;
    box(oxide,u,2.902,0,.124,.066,3.633);
    box(orange,u,3.176,0,.115,.079,3.633);
    box(sun,u,3.222,0,.138,.025,3.664);
    for(let j=0;j<16;j++){
      const v=-1.792+j*.224;
      const low=j%2?3.157:2.921, high=j%2?2.921:3.157;
      rod(orange,[u,low,v],[u,high,v+.224],.029,.029,5);
      if(j%4===0)box(oxide,u,3.04,v,.083,.253,.04);
    }
    box(iron,x+s*.281,2.871,0,.193,.037,3.635);
    for(let j=-5;j<=5;j++)
      box(sun,x+s*.374,2.983,j*.353,.016,.219,.016);
    for(const y of [2.987,3.088]) box(sun,x+s*.374,y,0,.016,.018,3.552);
    box(orange,x,3.035,s*1.794,.511,.339,.054);
    box(oxide,x,3.035,s*1.827,.397,.224,.016);
    // Painted chevrons on the end plates, visible from either quay.
    for(let j=-1;j<=1;j++){
      const v=s*1.839, a=x+j*.114;
      face(0xf9c555,[a-.078,2.947,v],[a-.016,2.947,v],[a+.081,3.122,v],[a+.019,3.122,v]);
    }
    lamps.box(0xffdd99,x,2.845,s*1.753,.124,.044,.079);
  }
  // Travel motors on the trucks, the supply cable's reel on the cab leg, a
  // wind gauge on the bridge and the trolleys' cable festooned under a girder.
  for(const s of both)for(const t of both){
    box(oxide,x+t*.439,.5,s*1.465+s*.15,.16,.11,.09);
    rod(iron,[x+t*.439,.5,s*1.465+s*.195],[x+t*.439,.5,s*1.465+s*.24],.04,.04,8);
  }
  rod(iron,[x+.56,.8,-1.57],[x+.56,.8,-1.36],.13,.13,12);
  rod(rubber,[x+.56,.8,-1.55],[x+.56,.8,-1.38],.1,.1,12);
  for(const v of [-1.58,-1.35])rod(sun,[x+.56,.8,v],[x+.56,.8,v+.01],.15,.15,12);
  box(oxide,x+.5,.72,-1.465,.06,.3,.06);
  rod(zinc,[x-.185,3.23,1.5],[x-.185,3.56,1.5],.01,.007,5);
  box(zinc,x-.185,3.54,1.5,.12,.008,.008);
  box(zinc,x-.185,3.54,1.5,.008,.008,.12);
  for(let j=-6;j<=6;j++)box(rubber,x+.1,2.84,j*.26,.012,.05,.02);
  gantryDetails(ctx,x);
  // Glazed driver's cab with an overhanging hood, sill and access ladder.
  const cab=x+.352;
  box(orange,cab,2.557,-1.09,.343,.146,.421);
  box(glass,cab,2.721,-1.09,.319,.196,.402);
  glazedCab(ctx,cab,2.721,-1.09,.319,.196,.402,oxide);
  for(const s of both)for(const t of both)
    box(sun,cab+s*.156,2.72,-1.09+t*.197,.028,.21,.028);
  box(0xecdfc6,cab,2.831,-1.09,.397,.052,.469);
  for(const s of both)box(zinc,x+s*.076,1.715,-1.595,.024,2.61,.024);
  for(let i=0;i<20;i++)box(zinc,x,.51+i*.13,-1.595,.166,.012,.018);
  for(const [z,y] of [[.79,1.686],[-.33,2.185]]){
    box(iron,x,3.266,z,.562,.092,.481);
    box(orange,x,3.376,z-.098,.419,.149,.205);
    rod(iron,[x-.182,3.381,z+.118],[x+.182,3.381,z+.118],.084,.084,12);
    for(let i=-5;i<=5;i++){
      const a=x+i*.031;
      rod(zinc,[a-.011,3.381,z+.118],[a+.011,3.381,z+.118],.088,.088,12);
    }
    for(let i=-2;i<=2;i++)
      box(oxide,x+i*.067,3.455,z-.098,.038,.014,.126);
    for(const s of both)box(oxide,x+s*.203,3.379,z+.118,.046,.19,.183);
    liftingBlock(ctx,x,z,y);
    trolleyDetails(ctx,x,z,y);
  }
}

// A low, single-sided bank of weatherproof plant cabinets. Paired doors,
// louvres and a recessed fan under a wire guard read from above the roof.
export function utilityStation({box,rod,face,shade,lamps,strip},x,z,units) {
  const width=.48*units+.114;
  shade(x,z,width*.78,.615,.9);
  box(0x9e9d90,x,.285,z,width,.09,.748);
  box(iron,x,.355,z,width-.048,.052,.595);
  for(let i=0;i<units;i++) {
    const u=x+(i-(units-1)/2)*.48;
    box(0x587072,u,.68,z,.465,.61,.55);
    box(0xb1bab4,u,.995,z,.484,.046,.582);
    for(const side of both){
      box(0xa7b3ab,u+side*.11,.674,z+.283,.207,.558,.022);
      box(iron,u+side*.027,.655,z+.305,.014,.111,.02);
      box(0x84938e,u+side*.207,.625,z-.295,.031,.475,.054);
    }
    for(let k=0;k<7;k++) {
      box(0x394b4d,u-.11,.46+k*.034,z+.295,.158,.017,.009);
      box(0x8f9d99,u-.11,.47+k*.034,z+.305,.172,.016,.04,.27);
    }
    // Each lockable door has a continuous gasket, paired hinges, keeper
    // plate and a weather cap. The cabinets stand on separate feet.
    for(const side of both){
      box(iron,u+side*.204,.674,z+.296,.008,.552,.007);
      for(const level of [.481,.86]){
        box(0x657678,u+side*.213,level,z+.301,.036,.051,.014);
        box(zinc,u+side*.213,level,z+.31,.011,.063,.009);
      }
      box(0x384344,u+side*.149,.382,z+.301,.069,.045,.024);
      box(zinc,u+side*.029,.659,z+.318,.009,.076,.008);
      box(iron,u+side*.074,.961,z+.289,.139,.019,.041);
      // The steel louvre panels on the back enclose the heat exchanger.
      for(const level of [.478,.585]){
        rod(0x788f91,[u+side*.11,level,z-.337],[u+side*.11,level,z-.271],.022,.022,7);
      }
    }
    box(iron,u,.778,z-.282,.371,.286,.017);
    for(let j=0;j<11;j++)box(0x607376,u,.656+j*.024,z-.298,.364,.012,.046,-.285);
    box(0x5f7479,u,.947,z-.292,.419,.018,.045);
    box(0x968e65,u-.106,.816,z+.306,.094,.086,.021);
    for(let j=0;j<3;j++)panel(face,iron,u-.106,.805+j*.014,z+.318,.061,.006);
    box(iron,u+.098,.812,z+.3,.162,.086,.019);
    lamps.box(0x8dd5a3,u+.062,.814,z+.314,.024,.025,.012);
    box(ochre,u+.124,.814,z+.314,.046,.024,.012);
    box(0x6e8082,u+.104,.862,z+.301,.188,.015,.049);
    for(let i=-1;i<=1;i++)panel(face,0x637977,u+.093,.678+i*.026,z+.296,.067,.006);
    // Circular retainer sitting proud of the inclined blades, with four
    // short stand-offs and mounting clips at the corners of the panel.
    for(const s of both)for(const t of both){
      const x0=u+s*.191,z0=z+t*.208;
      rod(iron,[x0,1.017,z0],[x0,1.028,z0],.014,.014,6);
      rod(zinc,[u+s*.149,1.025,z+t*.11],[u+s*.149,1.078,z+t*.11],.007,.007,5);
    }
    const rim=(j,r,y)=>[u+r*Math.cos(j*Math.PI/12),y,z+r*Math.sin(j*Math.PI/12)];
    for(let j=0;j<24;j++){
      face(iron,rim(j,.18,1.069),rim(j+1,.18,1.069),rim(j+1,.194,1.069),rim(j,.194,1.069));
      face(0x586965,rim(j,.194,1.039),rim(j+1,.194,1.039),rim(j+1,.194,1.07),rim(j,.194,1.07));
    }
    rod(0x657773,[u,1.017,z],[u,1.041,z],.203,.198,20);
    rod(0x1c2b2f,[u,1.04,z],[u,1.043,z],.179,.179,20);
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3;
      box(0x596b6b,u+.103*Math.sin(a),1.05,z+.103*Math.cos(a),.062,.011,.131,0,a+.23);
    }
    rod(zinc,[u,1.041,z],[u,1.069,z],.052,.037,10);
    for(let j=-4;j<=4;j++) {
      const r=j*.039;
      box(0x8a9896,u+r,1.076,z,.008,.009,2*Math.sqrt(.184**2-r*r));
    }
    for(const s of both) box(iron,u,1.073,z+s*.061,.358,.011,.013);
    strip(0xc3a756,u,.331,z+.333,.431,.025);
  }
  for(const s of both) {
    const a=x+s*(width/2-.048);
    rod(ochre,[a,.327,z+.328],[a,.601,z+.328],.036,.033);
    rod(iron,[a,.491,z+.328],[a,.548,z+.328],.037);
  }
  // Flow and return headers behind the cabinets, flanged between units,
  // with a hand valve at one end.
  const run=width/2-.07;
  for(const [y,lagging] of [[.47,0xaab4b0],[.58,0x8fa0a6]]){
    rod(lagging,[x-run,y,z-.338],[x+run,y,z-.338],.028,.028,8);
    for(let i=0;i<=units;i++){
      const u=x+(i-units/2)*.48*(run/(units*.24));
      rod(iron,[u-.008,y,z-.338],[u+.008,y,z-.338],.038,.038,8);
    }
    rod(iron,[x+run-.06,y+.011,z-.338],[x+run-.06,y+.041,z-.338],.011,.011,6);
    rod(0xa8402a,[x+run-.06,y+.03,z-.338],[x+run-.06,y+.05,z-.338],.03,.03,8);
  }
}

// Riveted municipal standpipe with a segmented skirt and raised walkway.
// The ladder, legs and braces are open so daylight passes between them.
export function waterTower({box,rod,face,shade,lamps},x,z) {
  const steel=0x597071, tank=0xb9c5c0, edge=0x42787b;
  const ring=(k,r,y)=>[x+Math.cos(k*Math.PI/8)*r,y,z+Math.sin(k*Math.PI/8)*r];
  shade(x,z,1.367,1.24,.86,.24);
  rod(0x8c8a7e,[x,.23,z],[x,.31,z],.895,.875,28);
  rod(steel,[x,.31,z],[x,1.559,z],.095,.095,12);
  for(let i=0;i<16;i++) {
    const a=ring(i,.781,1.848);
    rod(steel,a,ring(i+1,.781,1.848),.053,.053,5);
    rod(zinc,a,ring(i,.781,2.044),.014,.014,5);
    rod(ochre,ring(i,.781,2.044),ring(i+1,.781,2.044),.015,.015,5);
    // A continuous perforated walkway under the rail and a knee rail
    // above it. The ladder breaks the latter where it lands at the front.
    face(0x506064,ring(i,.655,1.874),ring(i,.772,1.874),ring(i+1,.772,1.874),ring(i+1,.655,1.874));
    if(i!==3&&i!==4)rod(steel,ring(i,.782,1.961),ring(i+1,.782,1.961),.008,.008,5);
    // Seams and two rows of raised rivets below the painted water band.
    rod(0x8c9994,ring(i,.661,1.888),ring(i,.661,2.286),.006,.006,5);
    rod(0x8c9994,ring(i,.661,2.521),ring(i,.661,2.713),.006,.006,5);
    for(let j=0;j<3;j++) {
      const t=i+j/3;
      for (const y of [2.079,2.593]) {
        face(steel,ring(t-.025,.666,y-.007),ring(t+.025,.666,y-.007),
          ring(t+.025,.666,y+.007),ring(t-.025,.666,y+.007));
      }
    }
    if(i%2) continue;
    const foot=ring(i,.619,.307), knee=ring(i,.518,1.849);
    rod(steel,foot,knee,.058,.045,6);
    rod(iron,foot,ring(i,.619,.396),.097,.097,6);
    rod(zinc,foot,ring(i+2,.518,1.849),.019,.019,5);
    rod(steel,knee,ring(i+2,.619,.307),.017,.017,5);
    rod(steel,knee,a,.043,.043,6);
  }
  for(const [y,h,r,top,color] of [
    [1.405,.466,.119,.661,tank],[1.871,.836,.661,.661,tank],
    [2.707,.036,.704,.704,edge],[2.743,.206,.704,.094,0x75908c],
    [2.949,.069,.094,.094,steel],[3.018,.029,.142,.123,zinc],
    [2.293,.161,.664,.664,edge],[2.48,.036,.664,.664,edge]
  ]) rod(color,[x,y,z],[x,y+h,z],r,top,32);
  for(let i=0;i<16;i++) rod(zinc,ring(i,.683,2.75),ring(i,.111,2.951),.014,.014,5);
  for(const [y,colour] of [[2.05,0x929d97],[2.623,0x869a93]])
    rod(colour,[x,y,z],[x,y+.019,z],.67,.67,32);
  // Drain and inspection port on the lee side of the tank.
  rod(steel,[x-.179,.306,z-.135],[x-.179,1.565,z-.135],.027,.027,9);
  for(let k=0;k<4;k++) {
    const h=.424+k*.323;
    rod(iron,[x-.179,h,z-.135],[x-.179,h+.026,z-.135],.036,.036,8);
    rod(zinc,[x,h,z],[x-.179,h,z-.135],.013,.013,5);
  }
  rod(iron,[x-.32,2.183,z-.55],[x-.32,2.183,z-.603],.087,.087,12);
  rod(zinc,[x-.32,2.183,z-.602],[x-.32,2.183,z-.616],.075,.075,12);
  for(const s of both) {
    box(steel,x+s*.083,1.175,z+.839,.018,1.757,.024);
    for(let j=0;j<6;j++) {
      const h=.512+j*.266;
      box(steel,x+s*.083,h,z+.709-j*.006,.014,.018,.269+j*.017);
    }
    rod(zinc,[x+s*.083,1.948,z+.841],[x+s*.135,2.034,z+.774],.009,.009,6);
  }
  for(let i=0;i<14;i++) box(zinc,x,.367+i*.123,z+.843,.183,.016,.017);
  lamps.box(0xff7332,x,3.084,z,.051,.077,.051);
}

// A shaded pool uses the same clock as the luminous glazing. No additional
// per-fragment light sources or shadow maps are needed for these fittings.
export function yardLamp({box,rod,shade,lamps,glow},x,z,direction=1) {
  const v=z+direction*.38;
  shade(x,z,.181,.177,.74);
  rod(0x888678,[x,.235,z],[x,.393,z],.087,.073);
  rod(0x67797b,[x,.39,z],[x,1.892,z],.031,.02);
  rod(zinc,[x,1.845,z],[x,1.994,v],.018);
  rod(zinc,[x,1.6,z],[x,1.93,z+direction*.2],.009,.009,4);
  box(0x7d8a88,x,.72,z-direction*.045,.07,.13,.04);
  box(iron,x,.33,z,.2,.016,.2);
  box(iron,x,1.994,v,.226,.059,.285,-direction*.168);
  const tilt=-direction*.168;
  box(0x536265,x,2.023,v,.208,.021,.263,tilt);
  for(let j=-3;j<=3;j++)box(0x758582,x+j*.026,2.04,v,.012,.017,.241,tilt);
  for(const s of both)box(zinc,x+s*.109,1.982,v,.009,.011,.284,tilt);
  rod(iron,[x,1.826,z],[x,1.878,z],.031,.031,7);
  rod(zinc,[x,.364,z],[x,.417,z],.049,.049,8);
  for(const s of both)for(const t of both)
    rod(zinc,[x+s*.077,.337,z+t*.077],[x+s*.077,.354,z+t*.077],.011,.011,6);
  box(iron,x,.721,z-direction*.066,.057,.111,.008);
  box(0x82938d,x,.721,z-direction*.071,.048,.103,.007);
  box(ochre,x,.74,z-direction*.077,.019,.013,.004);
  lamps.box(0xffdf98,x,1.961,v,.189,.023,.244,tilt);
  glow(x,v+direction*.243,.818,.742,.26,.247);
}
