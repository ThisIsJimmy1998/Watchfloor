// Civilian repair slip. All steelwork shares the yard's existing mesh and lights.
export function yardVessel({face, box, rod, lamps, shade}) {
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
  for(const s of sides) {
    const shell=s===1 ? sections : sections.map(row=>row.map(mirror));
    const plate=(color,a,b,c,d)=>s===1 ? face(color,a,b,c,d) : face(color,b,a,d,c);
    for(let i=1;i<shell.length;i++) {
      const a=shell[i-1], b=shell[i];
      for(let j=1;j<bands.length;j++) {
        const color=bands[j-1][3];
        plate(color+(i%3)*0x020202,a[j-1],b[j-1],b[j],a[j]);
        if(j<3 || j===5 || j===8)continue;
        // Paint repairs and seams follow the local flare, even at the bow.
        function patch(tint,x,y,w,h,lift=.002) {
          function p(u,v) {
            const q=mix(mix(a[j-1],b[j-1],u),mix(a[j],b[j],u),v);
            q[2]+=s*lift;
            return q;
          }
          plate(tint,p(x,y),p(x+w,y),p(x+w,y+h),p(x,y+h));
        }
        patch(0x423d38,0,0,.018,1);
        patch(j<5?0x723329:0x43545c,0,0,1,.045);
        if((i+3*j+s)%7===0 && i<11) {
          patch(0x453f3c,.13,.1,.72,.78,.005);
          patch(j<5?primer:0x899492,.15,.14,.68,.7,.008);
          patch(zinc,.15,.81,.68,.035,.01);
        }
        if(j===7 && i<12) {
          const u=.13+((i*7)%11)*.058;
          patch(0x84513d,u,.35,.04,.65,.005);
          patch(0x97644b,u+.05,.71,.028,.29,.005);
          patch(shadow,.29,.67,.31,.18,.009);
        }
      }
      const p=a.at(-1),q=b.at(-1);
      rod(shadow,p,q,.022,.022,6);
      if(i%2 || i>8)rod(zinc,p,[p[0],p[1]+.139,p[2]],.009,.009,5);
      for(const h of [.075,.14])rod(h>.1?cream:zinc,[p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],.007,.007,5);
      if(s===1) {
        face(0x697677,mirror(p),p,q,mirror(q));
        face(shadow,a[0],mirror(a[0]),mirror(b[0]),b[0]);
      }
    }
    const end=s===1?shell.at(-1):shell[0];
    for(let j=1;j<end.length;j++)
      face(bands[j-1][3],end[j-1],mirror(end[j-1]),mirror(end[j]),end[j]);
  }

  // Out of the water the stern gear shows: a bronze propeller on its shaft,
  // the rudder behind it and a sacrificial anode on either quarter.
  const bronze=0xb08d4a;
  rod(zinc,[-1.6,.625,0],[-1.8,.615,0],.022,.022,6);
  rod(bronze,[-1.79,.615,0],[-1.87,.612,0],.04,.022,8);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2+.4;
    box(bronze,-1.825,.614+.075*Math.cos(a),.075*Math.sin(a),.014,.13,.06,a,.5);
  }
  box(shadow,-1.935,.66,0,.13,.33,.026);
  rod(steel,[-1.905,.5,0],[-1.905,.86,0],.018,.018,6);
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
      face([0x284350,0x30505c,0x213d49][(i+k)%3],p(0,0),p(0,1),p(1,1),p(1,0));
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
      rod(glass,[x,1.51,s*.418],[x,1.51,s*.43],.052,.052,10);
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
        rod(zinc,[x,.265,u],[x,side===s?1.131:.804,u],.015,.015,6);
      }
      const outer=z+s*.132;
      if(i<3)for(const y of [.298,.727])
        rod(zinc,[x,y,outer],[x+step,1.025-y,outer],.01,.01,5);
    }
    for(const y of [.96,1.113])rod(ochre,[x0,y,z+s*.132],[x0+1.95,y,z+s*.132],.013,.013,6);
    for(const dz of [-.078,.078])rod(zinc,[x0-.24,.25,z+dz],[x0,.82,z+dz],.013);
    for(let i=1;i<=5;i++)
      rod(zinc,[x0-.24+i*.04,.25+i*.095,z-.078],[x0-.24+i*.04,.25+i*.095,z+.078],.011);
    box(0xba512e,x0+.35,.862,z,.23,.17,.162);
    box(shadow,x0+.35,.914,z,.234,.018,.168);
  }
}
