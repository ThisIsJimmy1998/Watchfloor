import {repairShift} from './yard-shift.js';
import {mechanic} from './yard-crew.js';

// Civilian repair slip. All steelwork shares the yard's existing mesh and lights.
export function yardVessel({face, smoothFace=face, box, rod, lamps, shade, group}) {
  const steel=0x526269, shadow=0x263337, zinc=0xa5afac, cream=0xd8d9ca;
  const oxide=0x973e31, primer=0xbb6044, ochre=0xe7a535, glass=0x203745;
  const sides=[-1,1];
  // Each frame gives the deck position, half beam, keel setback and sheer.
  const frames=[
    [-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],
    [-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],
    [.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],
    [1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],
    [2.035,.014,-.285,.218]
  ];
  // Height, beam fraction, longitudinal rake, paint on the strake above.
  const bands=[
    [.48,.48,1,0x6a3029],[.54,.72,.85,0x81342a],[.66,.89,.63,oxide],
    [.805,.967,.42,0xb04c36],[.884,.989,.31,shadow],[.934,1,.25,steel],
    [1.095,1,.12,0x617179],[1.242,1,0,shadow],[1.286,1.015,0,0x99a5a2]
  ];
  const sections=frames.map(([x,w,rake,rise])=>bands.map(([h,b,k])=>
    [x+rake*k,h+rise*(1-k),w*b]));
  const mirror=([x,y,z])=>[x,y,-z];
  const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  // Fair the waterline through the frames. Short panels around the stem
  // and quarters share normals, while welded patches keep a sharp edge.
  const fair=sections.slice(1).map((b,i)=>{
    const a=sections[i], p=sections[Math.max(0,i-1)], q=sections[Math.min(i+2,sections.length-1)];
    const segment=[a];
    for(let f=1;f<4;f++){
      const u=f/4, v=1-u;
      segment.push(a.map((at,j)=>at.map((x,k)=>{
        const y=b[j][k], lo=p[j][k], hi=q[j][k];
        const tangent=(a,b)=>a*b<=0 ? 0 : 2*a*b/(a+b);
        return x*v*v*(1+2*u) + y*u*u*(1+2*v)
          + v*v*u*tangent(x-lo,y-x) - u*u*v*tangent(y-x,hi-y);
      })));
    }
    segment.push(b);
    return segment;
  });
  const reflected=new Map();
  const other=p=>{
    if(!reflected.has(p))reflected.set(p,mirror(p));
    return reflected.get(p);
  };
  for(const s of sides) {
    const shell=s===1 ? sections : sections.map(row=>row.map(other));
    const plate=(color,a,b,c,d)=>s===1 ? face(color,a,b,c,d) : face(color,b,a,d,c);
    for(let i=1;i<shell.length;i++) {
      const a=shell[i-1], b=shell[i];
      const rows=s===1 ? fair[i-1] : fair[i-1].map(row=>row.map(other));
      const at=(j,t)=>{
        const k=Math.min(3,Math.floor(t*4));
        return mix(rows[k][j],rows[k+1][j],t*4-k);
      };
      for(let j=1;j<bands.length;j++) {
        const color=bands[j-1][3]+(i%3)*0x020202;
        for(let k=1;k<rows.length;k++) {
          const left=rows[k-1], right=rows[k];
          if(s===1)smoothFace(color,left[j-1],right[j-1],right[j],left[j]);
          else smoothFace(color,right[j-1],left[j-1],left[j],right[j]);
        }
        if(j<3 || j===5 || j===8)continue;
        // Paint repairs and seams follow the local flare, even at the bow.
        function patch(tint,x,y,w,h,lift=.002) {
          function p(u,v) {
            const q=mix(at(j-1,u),at(j,u),v);
            q[2]+=s*lift;
            return q;
          }
          const count=Math.max(1,Math.ceil(w*4));
          for(let k=0;k<count;k++){
            const u=x+w*k/count, v=x+w*(k+1)/count;
            plate(tint,p(u,y),p(v,y),p(v,y+h),p(u,y+h));
          }
        }
        patch(0x423d38,0,0,.018,1);
        patch(j<5?0x723329:0x43545c,0,0,1,.045);
        if((i+3*j+s)%7===0 && i<11) {
          patch(0x453f3c,.13,.1,.72,.78,.005);
          patch(j<5?primer:0x899492,.15,.14,.68,.7,.008);
          patch(zinc,.15,.81,.68,.035,.01);
          for(let k=0;k<7;k++){
            const u=.166+.096*k;
            patch(0x605345,u,.121,.054,.045,.012);
            if(k%2)patch(0x91877d,u,.786,.072,.034,.012);
          }
        }
        if(j===7 && i<12) {
          const u=.13+((i*7)%11)*.058;
          patch(0x84513d,u,.35,.04,.65,.005);
          patch(0x97644b,u+.05,.71,.028,.29,.005);
          patch(shadow,.29,.67,.31,.18,.009);
          patch(0x98978a,.262,.866,.355,.032,.013);
          patch(0x513936,.304,.515,.035,.142,.01);
          const run=.09+.21*Math.abs(Math.sin(i*7.1+s));
          patch(0x653e2c,u+.014,run,.012,.34,.01);
        }
        if(j===6&&i>1&&i<10){
          for(let k=0;k<4;k++)patch(0x445055,.055+k*.247,.1,.021,.045,.008);
          const u=.19+.37*Math.abs(Math.sin(i*5.18+s));
          patch(0x714130,u,.74,.018,.26,.006);
          patch(0x8c604c,u+.04,.91,.026,.09,.006);
        }
      }
      const p=a.at(-1),q=b.at(-1);
      for(let k=0;k<4;k++){
        const l=rows[k].at(-1), r=rows[k+1].at(-1);
        rod(shadow,l,r,.022,.022,8);
        if(s===1){
          face(0x6a7876,other(l),l,r,other(r));
          face(shadow,rows[k][0],other(rows[k][0]),other(rows[k+1][0]),rows[k+1][0]);
        }
      }
      if(i%2 || i>8)rod(zinc,p,[p[0],p[1]+.139,p[2]],.009,.009,5);
      for(const h of [.075,.14])rod(h>.1?cream:zinc,[p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],.007,.007,5);
      if(i<=12){
        const band=(t,w)=>{const v=at(8,t);return [v[0],v[1]+.004,v[2]*w];};
        face(ochre,band(.15,.948),band(.68,.948),band(.68,.974),band(.15,.974));
      }
    }
    const end=s===1?shell.at(-1):shell[0];
    for(let j=1;j<end.length;j++)
      face(bands[j-1][3],end[j-1],mirror(end[j-1]),mirror(end[j]),end[j]);
  }

  // Aft access ladder between two raised rubber fenders. Follow the rake
  // of the transom so all the drain rims, wear and brackets meet the shell.
  const stern=(j,t,z,lift=0)=>{
    const [x,h]=mix(sections[0][j],sections[0][j+1],t);
    return [x-lift,h,z];
  };
  function mark(c,j,t,z,dh,w,lift=.002){
    const p=(u,v)=>stern(j,t+v,z+u,lift);
    face(c,p(0,0),p(w,0),p(w,dh),p(0,dh));
  }
  for(let j=2;j<=6;j++){
    const w=sections[0][j][2];
    mark(j<4 ? 0x753328 : shadow,j,.023,-w,.027,2*w);
    for(const s of sides)mark(j<4 ? 0x7d3427 : 0x404947,j,.05,s*.255,.95,.004);
  }
  for(const s of sides){
    const post=s*.088, bumper=s*.337, drain=s*.199;
    rod(zinc,[-1.939,1.32,post],[-1.939,1.465,post],.009,.009,6);
    for(const h of [1.401,1.466]){
      rod(h>1.42?cream:zinc,[-1.96,h,s*.436],[-1.939,h,post],.007,.007,6);
      rod(zinc,[-1.939,h,post],[-2.021,h,post],.007,.007,6);
    }
    rod(zinc,[-2.021,.945,post],[-2.021,1.466,post],.009,.009,6);
    for(const [j,t] of [[5,.14],[6,.18],[6,.93]]){
      rod(steel,stern(j,t,post,-.004),[-2.024,stern(j,t,post)[1],post],.011,.011,6);
      mark(shadow,j,t-.074,post-.018,.148,.036);
      mark(0x834b35,j,t-.103,post-.018,.036,.029,.004);
    }
    // Twin D-section rubbing strips clamped at the top and bottom.
    for(const j of [5,6]){
      const p=(u,z=0,lift=.016)=>stern(j,u,bumper+z,lift);
      const a=p(0), b=p(1);
      const h=Math.hypot(a[0]-b[0],a[1]-b[1]);
      box(0x192327,(a[0]+b[0])/2,(a[1]+b[1])/2,bumper,.041,h,.09,0,0,
        Math.atan2(a[0]-b[0],b[1]-a[1]));
      rod(0x21272a,p(0,0,.026),p(1,0,.026),.039,.039,10);
      for(const t of [.17,.79]){
        rod(0x151a1d,p(t,0,.026),p(t+.045,0,.026),.042,.042,10);
        for(const side of [-1,1])rod(zinc,p(t,side*.037,.037),p(t,side*.037,.043),.006,.006,5);
      }
    }
    mark(0x714433,6,.133,drain-.04,.57,.012,.004);
    mark(0x91654b,6,.495,drain+.019,.235,.022,.004);
    mark(0x764537,6,.308,drain+.036,.374,.006,.004);
    for(const [color,h,w,lift] of [[shadow,.149,.059,.007],[zinc,.122,.056,.01],[0x141c20,.092,.048,.013]]){
      const p=a=>stern(6,.712+h*Math.sin(a),drain+w*Math.cos(a),lift);
      for(let i=0;i<12;i++)
        face(color,stern(6,.712,drain,lift),p(i*Math.PI/6),p((i+1)*Math.PI/6));
    }
    mark(0x5b3830,3,.13,s*.241-.065,.53,.13);
    mark(primer,3,.179,s*.241-.061,.423,.122,.006);
    for(let i=0;i<5;i++)mark(0x854132,3,.16,s*.241-.058+.026*i,.081,.011,.008);
  }
  for(let r=0;r<6;r++){
    const y=.966+r*.068;
    box(r===5 ? ochre : zinc,-2.021,y,0,.024,.01,.176);
    for(let k=-3;k<=3;k++)box(steel,-2.021,y+.005,.021*k,.021,.003,.005);
  }

  // Out of the water the stern gear shows: a bronze propeller on its shaft,
  // the rudder behind it and a sacrificial anode on either quarter.
  const bronze=0xb08d4a;
  rod(zinc,[-1.6,.625,0],[-1.8,.615,0],.022,.022,6);
  rod(bronze,[-1.79,.615,0],[-1.868,.612,0],.04,.023,12);
  const blade=[[.013,-.015],[.043,-.024],[.069,-.03],[.093,-.028],
    [.11,-.019],[.12,-.002],[.121,.016],[.114,.034],[.1,.046],[.086,.048],
    [.069,.04],[.046,.023],[.015,.016]];
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.4, c=Math.cos(a), s=Math.sin(a);
    // Swept cast blades. A slight twist around the centreline leaves
    // daylight to the upper hull even at the top of the turn.
    const at=(r,w,d)=>[-1.853+w*(.23-r)+d,.613+r*c-w*s,r*s+w*c];
    const fore=blade.map(([r,w])=>at(r,w,.003));
    const aft=blade.map(([r,w])=>at(r,w,-.003));
    const front=at(.064,.004,.006),back=at(.064,.004,-.006);
    for(let k=0;k<blade.length;k++){
      const j=(k+1)%blade.length;
      smoothFace(bronze,front,fore[k],fore[j]);
      smoothFace(0xc6a658,back,aft[j],aft[k]);
      face(0x9b7743,fore[k],aft[k],aft[j],fore[j]);
    }
  }
  box(shadow,-1.935,.66,0,.13,.33,.026);
  rod(steel,[-1.905,.5,0],[-1.905,.86,0],.018,.018,8);
  for(const y of [.55,.744,.803]){
    rod(shadow,[-1.905,y,0],[-1.905,y+.022,0],.025,.025,8);
    box(0x374144,-1.954,y+.01,0,.091,.014,.034);
  }
  for(const s of sides) {
    box(zinc,-1.5,.56,s*.2,.12,.03,.016);
    // Draught marks on the stem and a stockless anchor housed in its pipe.
    for(let i=0;i<5;i++)box(cream,1.83-.012*i,.86+i*.05,s*(.215+.012*i),.03,.012,.008,0,s*.55);
    rod(shadow,[1.66,1.13,s*.36],[1.66,1.13,s*.4],.045,.045,8);
    box(0x1b2327,1.655,1.04,s*.385,.03,.16,.02,0,s*.5);
    box(0x1b2327,1.655,.97,s*.38,.11,.03,.02,0,s*.5);
  }

  // Raised wheelhouse with an overhanging sun visor and a walk-around deck.
  box(cream,.32,1.475,0,1.22,.38,.802);
  box(steel,.32,1.325,0,1.24,.078,.817);
  box(shadow,.39,1.665,0,1.24,.048,.974);
  box(cream,.39,1.7,0,1.25,.041,.982);
  // Reverse-raked bridge panes, with clipped corners wrapping onto each wing.
  // Walking the perimeter keeps the gasket strips on the same plane as the glass.
  function rim(y,fore,half,aft) {
    return [[fore,y,-half+.119],[fore,y,half-.119],[fore-.119,y,half],
      [aft+.071,y,half],[aft,y,half-.071],[aft,y,-half+.071],
      [aft+.071,y,-half],[fore-.119,y,-half]];
  }
  const base=rim(1.718,.884,.361,-.026), sill=rim(1.803,.884,.361,-.026);
  const header=rim(1.974,.956,.397,-.048), visor=rim(1.974,1.017,.449,-.094);
  const lip=rim(2.014,1.017,.449,-.094), roof=rim(2.029,1.008,.44,-.085);
  const panes=[4,1,5,1,4,1,5,1];
  for(let i=0;i<8;i++) {
    const j=(i+1)%8;
    for(const [a,b,c] of [[base,sill,cream],[header,visor,shadow],[visor,lip,cream],[lip,roof,zinc]])
      face(c,a[i],b[i],b[j],a[j]);
    face(0x778481,[.45,2.029,0],roof[j],roof[i]);
    rod(cream,roof[i],roof[j],.011,.011,5);
    const point=(u,v)=>mix(mix(sill[i],sill[j],u),mix(header[i],header[j],u),v);
    for(let k=0;k<panes[i];k++) {
      const p=(u,v)=>point((k+u)/panes[i],v);
      // A narrow reflection above eye level under each visor.
      const c=(i+k)%3;
      const tint=(shade,u0,v0,u1,v1)=>{
        face(shade,p(u0,v0),p(u0,v1),p(u1,v1),p(u1,v0));
      };
      tint([0x385665,0x3e6372,0x2e4957][c],0,0,1,.57);
      tint([0x628292,0x7895a3,0x668696][c],0,.57,1,.84);
      tint([0x9fb0b1,0xa1b1b2,0x91a9b3][c],0,.84,1,1);
      rod(cream,p(0,0),p(0,1),.011,.011,5);
      rod(shadow,p(.083,0),p(.083,1),.005,.005,4);
      if(i===0) {
        const wiper=(u,v)=>{const q=p(u,v);q[0]+=.006;return q;};
        rod(shadow,wiper(.3,.98),wiper(.62,.42),.005,.005,4);
        rod(shadow,wiper(.43,.12),wiper(.78,.7),.006,.006,4);
      }
    }
    rod(steel,sill[i],sill[j],.012,.012,5);
    rod(shadow,header[i],header[j],.014,.014,5);
  }
  // A non-slip path leads from the aft ladder to a dogged roof hatch.
  box(0x505c59,.171,2.033,0,.425,.006,.176);
  for(let k=0;k<6;k++)box(0x8b8d7e,.012+k*.048,2.038,0,.012,.005,.16);
  box(shadow,.654,2.046,0,.308,.036,.256);
  box(0xb1b5a9,.654,2.07,0,.294,.021,.239);
  for(const s of sides) {
    box(steel,.654+s*.112,2.087,.114,.047,.016,.033);
    box(zinc,.654+s*.038,2.095,-.065,.013,.032,.016);
    // Antenna feet, cable runs and brackets for two flexible aerials.
    const x=s>0?.106:.236,z=s*.35;
    rod(steel,[x,2.029,z],[x,2.066,z],.034,.027);
    rod(cream,[x,2.066,z],[x-.025,2.323+s*.058,z],.009,.003,5);
    rod(shadow,[x,2.04,z],[.364,2.04,s*.154],.007,.007,5);
    rod(zinc,[.364,2.04,s*.154],[.364,2.235,0],.01,.01,5);
    // Mushroom vents with a dark gap beneath their rain caps.
    const u=s>0?.58:.73;
    rod(shadow,[u,2.027,s*.266],[u,2.09,s*.266],.052,.049,10);
    rod(cream,[u,2.086,s*.266],[u,2.11,s*.266],.073,.048,10);
    for(const v of [.1,.53,.886])
      rod(zinc,[v,1.72,s*.479],[v,1.854,s*.479],.008,.008,5);
    rod(zinc,[.1,1.854,s*.479],[.886,1.854,s*.479],.009,.009,5);
    box(steel,.326,2.05,s*.302,.131,.04,.112);
    for(let k=-2;k<=2;k++)box(zinc,.326+k*.023,2.077,s*.302,.013,.016,.105);
    box(steel,-.094,1.478,s*.407,.186,.292,.019);
    box(zinc,-.094,1.477,s*.42,.152,.26,.014);
    box(glass,-.094,1.532,s*.43,.101,.089,.01);
    box(ochre,-.04,1.444,s*.438,.044,.012,.019);
    lamps.box(0xffca86,-.092,1.613,s*.438,.083,.025,.038);
    for(const x of [.21,.43,.65]) {
      rod(zinc,[x,1.51,s*.4],[x,1.51,s*.42],.07,.07,10);
      rod(shadow,[x,1.51,s*.418],[x,1.51,s*.43],.061,.061,20);
      rod(0x46616c,[x,1.51,s*.429],[x,1.51,s*.433],.053,.053,20);
      box(0x73919b,x,1.535,s*.434,.081,.016,.004);
      rod(cream,[x-.056,1.578,s*.425],[x+.056,1.578,s*.425],.007,.007,6);
    }
    // Vent stacks and blackened exhaust collars.
    box(ochre,-.414,1.599,s*.257,.21,.62,.205);
    for(let k=0;k<5;k++)box(steel,-.414,1.695+k*.035,s*.363,.168,.017,.012);
    rod(shadow,[-.414,1.903,s*.257],[-.443,2.042,s*.257],.079,.072,10);
    for(const x of [-1.64,-.83,.74,1.38]) {
      const y=x>1?1.366:1.29, z=s*(x>1?.324:.462);
      box(steel,x,y,z,.198,.032,.125);
      for(const dx of [-.054,.054]) {
        rod(shadow,[x+dx,y,z],[x+dx,y+.088,z],.031);
        rod(steel,[x+dx,y+.083,z],[x+dx,y+.101,z],.044);
      }
    }
  }
  rod(zinc,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);
  for(const s of sides)
    rod(zinc,[-.137,1.721,s*.081],[-.092,2.06,s*.081],.01,.01,5);
  for(let i=0;i<5;i++) {
    const x=-.129+i*.009,y=1.78+i*.064;
    rod(steel,[x,y,-.081],[x,y,.081],.008,.008,5);
  }
  // A pair of wrapped mooring drums on a raised foredeck foundation.
  box(shadow,1.34,1.367,0,.38,.082,.367,0,0,.133);
  for(const s of sides) {
    const z=s*.103;
    rod(steel,[1.336,1.38,z],[1.336,1.444,z],.088,.088,10);
    for(let i=0;i<4;i++) {
      const y=1.444+i*.018;
      rod(0x978465,[1.336,y,z],[1.336,y+.015,z],.071,.071,10);
    }
    rod(ochre,[1.336,1.513,z],[1.336,1.531,z],.087,.087,12);
    rod(steel,[1.336,1.531,z],[1.336,1.549,z],.033);
  }
  // Aft hatch, recessed grating and transverse cable reel.
  box(shadow,-1.467,1.307,0,.625,.06,.686);
  box(zinc,-1.467,1.349,0,.596,.04,.647);
  for(let i=-3;i<=3;i++)box(steel,-1.467+i*.073,1.375,0,.027,.022,.598);
  for(const s of sides) {
    box(steel,-.891,1.373,s*.211,.27,.167,.048);
    rod(ochre,[-.891,1.462,s*.144],[-.891,1.462,s*.185],.161,.161,16);
  }
  rod(shadow,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);
  for(let k=-4;k<=4;k++)rod(0x756b55,[-.891,1.462,k*.03-.01],[-.891,1.462,k*.03+.01],.121,.121,12);
  rod(zinc,[.364,2.029,0],[.364,2.318,0],.024,.016);
  rod(steel,[.364,2.029,0],[.364,2.087,0],.05,.039);
  rod(cream,[.364,2.318,-.178],[.364,2.318,.178],.023);
  lamps.box(0xffac45,.364,2.367,0,.044,.061,.044);

  // The bridge wings are reached by small stairs clear of the exhausts.
  for(const s of sides){
    const z=s*.469, rise=.428;
    for(let i=0;i<8;i++){
      const t=(i+.5)/8;
      box(zinc,-.724+.547*t,1.29+(i+1)*rise/8,z,.074,.009,.135);
    }
    for(const edge of [-.068,.068]){
      const at=(t,h)=>[-.724+.547*t,1.288+rise*t+h,z+edge];
      rod(steel,at(0,0),at(1,0),.012,.012,4);
      rod(zinc,at(0,.134),at(1,.134),.007,.007,6);
      for(const t of [0,.5,1])rod(zinc,at(t,.005),at(t,.134),.007,.007,5);
    }
    rod(zinc,[-.177,1.85,z],[.1,1.854,s*.479],.008,.008,5);
    rod(zinc,[.1,1.786,s*.479],[.886,1.786,s*.479],.006,.006,6);
    rod(zinc,[.886,1.854,s*.479],[.993,1.854,s*.375],.008,.008,6);
    rod(zinc,[.993,1.72,s*.375],[.993,1.854,s*.375],.007,.007,6);
    for(const x of [.094,.352,.612,.876]){
      box(shadow,x,1.644,s*.432,.021,.033,.104);
      rod(steel,[x,1.577,s*.404],[x,1.636,s*.468],.009,.009,4);
    }
    const p=s*.424;
    rod(zinc,[-.41,1.29,p],[-.41,1.503,p],.009,.009,6);
    box(shadow,.877,1.731,s*.424,.124,.045,.074);
    box(steel,.877,1.771,s*.397,.133,.116,.012);
    lamps.box(s>0 ? 0x89dcaa:0xf26942,.898,1.78,s*.435,.043,.042,.043);
    box(cream,.878,1.818,s*.421,.143,.013,.074);
    // Broad band, cap and open exhaust pipe at the top of each casing.
    box(cream,-.414,1.875,s*.257,.215,.043,.21);
    box(steel,-.414,1.91,s*.257,.225,.013,.218);
    box(steel,-.414,1.611,s*.257,.217,.019,.21);
    rod(0x424747,[-.439,2.015,s*.257],[-.444,2.039,s*.257],.081,.08,16);
    rod(0x0c1013,[-.443,2.039,s*.257],[-.445,2.044,s*.257],.063,.062,16);
    for(const h of [1.382,1.599])box(zinc,-.182,h,s*.429,.028,.022,.019);
    for(const x of [.008,.882])rod(zinc,[x,1.36,s*.416],[x,1.62,s*.416],.009,.009,6);
    box(shadow,.41,1.365,s*.406,.91,.016,.014);
    // Half-height louvres at the base of the bridge face.
    box(shadow,.937,1.487,s*.219,.018,.169,.205);
    for(let j=0;j<6;j++)box(zinc,.954,1.427+j*.024,s*.219,.024,.012,.191);
    throwRing({face,box,rod},.634,1.787,s*.492);
    // A rolled sailcloth cover over a side locker, stitched in three places.
    const rx=-1.401;
    rod(0xb0a483,[rx-.217,1.364,s*.448],[rx+.184,1.364,s*.448],.049,.049,10);
    for(const dx of [-.17,-.04,.125])
      rod(0x6d613f,[rx+dx,1.364,s*.448],[rx+dx+.013,1.364,s*.448],.053,.053,10);
  }
  for(const h of [1.785,1.854])rod(zinc,[.993,h,-.375],[.993,h,.375],.007,.007,5);
  rod(zinc,[.993,1.72,0],[.993,1.854,0],.007,.007,5);
  box(steel,.935,1.535,0,.024,.235,.152);
  box(cream,.953,1.535,0,.014,.213,.14);
  box(glass,.962,1.576,0,.006,.071,.092);
  // Lashings, a loose line and chocks at the foredeck fairleads.
  for(const s of sides){
    const z=s*.103;
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      rod(shadow,[1.336+.066*Math.cos(a),1.528,z+.066*Math.sin(a)],
        [1.336+.066*Math.cos(a),1.54,z+.066*Math.sin(a)],.006,.006,5);
    }
    rod(0xa68b60,[1.388,1.469,z],[1.597,1.436,s*.186],.009,.009,6);
    rod(0xa68b60,[1.597,1.436,s*.186],[1.731,1.468,s*.215],.009,.009,6);
    box(shadow,1.732,1.448,s*.217,.1,.048,.072,0,.32*s,.167);
    for(const dx of [-.029,.029])rod(steel,[1.73+dx,1.469,s*.217],
      [1.73+dx,1.515,s*.217],.013,.013,6);
    for(const dx of [-.107,.107]){
      rod(zinc,[-.891+dx,1.306,s*.234],[-.891,1.474,s*.234],.011,.011,5);
    }
    rod(steel,[-.891,1.462,s*.183],[-.891,1.462,s*.261],.044,.046,10);
    rod(zinc,[-.891,1.462,s*.253],[-.891,1.462,s*.267],.029,.028,8);
  }
  for(let i=0;i<5;i++)box(shadow,-1.467,1.372,(i-2)*.115,.574,.009,.022);
  for(const s of sides)for(const x of [-1.66,-1.31]){
    box(steel,x,1.347,s*.331,.085,.035,.045);
    box(ochre,x,1.374,s*.331,.032,.019,.036);
  }

  // Staggered scaffold bays leave the replacement plates visible from shore.
  for(const s of sides) {
    const x0=s>0?-1.54:-1.18, z=s*.93, step=.65;
    shade(x0+.975,z,1.36,.272,.48);
    box(steel,x0+.975,.752,z,2.03,.048,.289);
    box(ochre,x0+.975,.794,z+s*.144,2.03,.062,.017);
    for(let i=0;i<4;i++) {
      const x=x0+step*i;
      for(const side of sides) {
        const u=z+side*.132;
        box(shadow,x,.264,u,.099,.048,.093);
        rod(zinc,[x,.265,u],[x,side===s?1.002:.804,u],.015,.015,6);
      }
      const outer=z+s*.132;
      if(i<3)for(const y of [.298,.727])
        rod(zinc,[x,y,outer],[x+step,1.025-y,outer],.01,.01,5);
    }
    for(const y of [.889,.992])rod(ochre,[x0,y,z+s*.132],[x0+1.95,y,z+s*.132],.009,.009,6);
    for(const dz of [-.078,.078])rod(zinc,[x0-.24,.25,z+dz],[x0,.82,z+dz],.013,.013,6);
    for(let i=1;i<=11;i++)
      rod(zinc,[x0-.24+i*.02,.25+i*.0475,z-.078],[x0-.24+i*.02,.25+i*.0475,z+.078],.008,.008,6);
    box(0xba512e,x0+.35,.862,z,.23,.17,.162);
    box(shadow,x0+.35,.914,z,.234,.018,.168);
    dressScaffold({box,rod},x0,z,s);
  }
  mobileBench({box,rod,shade},.947,.921);
  const shift=group && repairShift(group);
  const crew={face,smoothFace,rod,box,shift};
  mechanic(crew,-.108,.782,.855,Math.PI,'paint',.179);
  mechanic(crew,1.076,1.321,.232,-1.047,'check',.168);
  mechanic(crew,-1.041,1.286,.435,1.16,'walk',.172);
  shift?.finish();
}

// A round buoy, wrapped at the four quarters and mounted outside the rail.
function throwRing({box,face,rod},x,y,z){
  const s=Math.sign(z), tau=2*Math.PI;
  const loop=(i,j)=>{
    const t=i*tau/24, a=j*tau/6, r=.061+.014*Math.cos(a);
    return [x+r*Math.cos(t),y+r*Math.sin(t),z+.014*Math.sin(a)*s];
  };
  for(let i=0;i<24;i++){
    for(let j=0;j<6;j++)face(i%6<2?0xe5decb:0xe6632a,
      loop(i,j),loop(i+1,j),loop(i+1,j+1),loop(i,j+1));
    if(i%3===0) {
      const a=loop(i,0), b=loop(i+3,0);
      rod(0xdfc490,a,b,.003,.003,4);
    }
  }
  box(0xc9cdbc,x,y-.061,z-s*.009,.071,.014,.018);
}

// Hardware on both working platforms. Feet and posts are part of the
// scaffold above. Keep the open side of each platform facing the hull.
function dressScaffold({box,rod},x,z,side){
  const dark=0x34393a, iron=0x636d71, zinc=0xa2acad, ochre=0xd99928;
  const edge=z+side*.132;
  // Planks laid with a slight drainage gap.
  for(let i=-2;i<=2;i++)box([0x797a70,0x797773,0x898675][(i+2)%3],
    x+.975,.778,z+i*.053,2.02,.007,.049);
  for(let i=0;i<4;i++){
    const u=x+.65*i;
    // Couplers on the outside of the scaffold, and split pins.
    for(const h of [.323,.711,.889,.992]){
      rod(iron,[u,h-.016,edge],[u,h+.016,edge],.021,.021,8);
      box(zinc,u,h,edge+side*.02,.019,.012,.013);
    }
    rod(iron,[u,.712,z-.133],[u,.712,z+.133],.017,.017,6);
    for(const s of [-1,1]) {
      box(iron,u,.262,z+s*.132,.057,.036,.057);
      rod(dark,[u,.28,z+s*.132],[u,.336,z+s*.132],.021,.021,6);
    }
    if(i===3) {
      rod(zinc,[u,.782,z-side*.132],[u,.998,z-side*.132],.012,.012,6);
      for(const h of [.889,.992])rod(ochre,[u,h,z-.132],[u,h,z+.132],.011,.011,6);
    }
  }
  // Protective wrapping on the ends and centre of the outer guard.
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const u=x+.206+i*.65+j*.047;
    box(dark,u,.8,z+side*.155,.019,.054,.008,0,0,-.47*side);
  }
  // Latches and handle on the tool chest.
  for(const s of [-1,1]) {
    box(zinc,x+.35+s*.075,.913,z+side*.086,.022,.044,.013);
    box(dark,x+.35+s*.039,.956,z,.014,.031,.017);
  }
  box(dark,x+.35,.969,z,.093,.01,.016);
  for(let i=0;i<4;i++)box(dark,x+.35,.809+i*.019,z+side*.084,.206,.004,.007);
  box(0xb7b5aa,x+.35,.867,z+side*.089,.076,.011,.005);
  // Paint trays and a bucket tucked up against the inner rail.
  const tray=x+(side>0 ? 1.063:.92);
  box(zinc,tray,.79,z,.184,.017,.113);
  box(0x404749,tray,.799,z,.174,.006,.103);
  box(0xa9b4af,tray-.033,.804,z,.089,.009,.093);
  for(let i=0;i<5;i++)box(iron,tray+.024+.012*i,.805,z,.006,.007,.077);
  const bucket=x+1.754;
  rod(0xb2b6ac,[bucket,.782,z],[bucket,.893,z],.052,.058,16);
  rod(0x6f3530,[bucket,.799,z],[bucket,.844,z],.059,.059,16);
  rod(zinc,[bucket,.89,z],[bucket,.898,z],.061,.061,16);
  rod(0x898e87,[bucket,.896,z],[bucket,.9,z],.048,.048,16);
  for(const s of [-1,1])rod(iron,[bucket+s*.058,.877,z],[bucket+s*.032,.932,z],.003,.003,5);
  rod(dark,[bucket-.032,.932,z],[bucket+.032,.932,z],.005,.005,5);
  // A flexible air hose from the floor over the edge of the scaffold.
  const bend=[[.53,.333,.063],[.52,.488,.114],[.54,.75,.174],[.568,.834,.139],
    [.599,.856,.048],[.656,.811,.015],[.81,.79,-.023]];
  const point=([u,y,v])=>[x+u,y,z+side*v];
  for(let i=1;i<bend.length;i++)rod(0x254653,point(bend[i-1]),point(bend[i]),.008,.008,6);
  box(iron,x+.86,.805,z-side*.02,.097,.028,.034);
  box(dark,x+.895,.827,z-side*.02,.049,.022,.026);
  // Connection to a small compressor enclosed beneath the planks.
  box(0x416065,x+.615,.34,z,.294,.151,.156);
  box(0x2d383a,x+.615,.419,z,.312,.023,.168);
  for(let i=0;i<6;i++)box(dark,x+.613+i*.019,.34,z+side*.083,.011,.084,.008);
}

function mobileBench({box,rod,shade},x,z){
  const steel=0x565e60, rubber=0x2b3132, trim=0xb1af9c, red=0xa03d2a;
  shade(x,z,.226,.141,.64,.248);
  for(const side of [-1,1]){
    const v=z+side*.083;
    for(const s of [-1,1]){
      const u=x+.142*s;
      box(steel,u,.314,v,.026,.086,.024);
      rod(rubber,[u,.274,v-.014],[u,.274,v+.014],.034,.034,12);
      rod(0x989e97,[u,.274,v-.016],[u,.274,v+.016],.018,.018,8);
    }
    rod(steel,[x+.165,.452,v],[x+.229,.542,v],.007,.007,6);
  }
  rod(rubber,[x+.229,.542,z-.092],[x+.229,.542,z+.092],.01,.01,8);
  box(red,x,.418,z,.353,.203,.206);
  box(rubber,x,.524,z,.378,.019,.221);
  box(0x81644b,x,.535,z,.367,.012,.212);
  for(let i=0;i<5;i++){
    const y=.336+i*.037;
    box(0x682c23,x,y,z+.105,.335,.034,.009);
    box(0xbd4c33,x,y,z+.112,.328,.029,.008);
    box(trim,x,y+.007,z+.119,.21,.005,.007);
  }
  // A shallow parts tray, a coiled lead, and a service lamp with a cage.
  box(steel,x-.093,.552,z,.134,.022,.167);
  box(rubber,x-.093,.564,z,.124,.008,.151);
  for(let i=-1;i<=1;i++)box(trim,x-.091,.57,z+.037*i,.109,.007,.011);
  for(let i=0;i<28;i++){
    const p=j=>[x+.088+.064*Math.cos(j*Math.PI/7),.548+j*.001,z+.067*Math.sin(j*Math.PI/7)];
    rod(rubber,p(i),p(i+1),.005,.005,5);
  }
  box(0xe8a431,x+.024,.576,z-.033,.061,.063,.045);
  box(trim,x+.024,.577,z-.009,.049,.047,.006);
  for(let i=-1;i<=1;i++)box(rubber,x+.024+i*.016,.577,z-.004,.004,.044,.005);
}
