// Civilian harbour scenery: a single-engine utility floatplane about the size
// of a DHC-3 Otter (span 3.1 units, about 20 m). Bake the plane and pier into
// the waterfront batch, with the resting waterline at y=0 and the propeller
// facing +Z. Port is +X.
const ivory=0xf3e8cd, amber=0xf68b24, gold=0xffbe43, blue=0x146275;
const glass=0x203f50, alloy=0xabb8b7, dark=0x29343b, sides=[-1,1];

export function mooredFloatplane(ctx,x,z) {
  const p=(u,y,v)=>[x+u,y,z+v];
  const box=(c,u,y,v,...sizes)=>ctx.box(c,x+u,y,z+v,...sizes);
  const rod=(c,a,b,r,top=r,n=6)=>ctx.rod(c,p(...a),p(...b),r,top,n);
  const {face,smoothFace,bridge}=ctx;

  // Rounded cabin, a long pinched tail, and a raked, divided windscreen.
  // Each ring keeps the same sill and belt line as the one before it.
  const frame=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];
  frame.push(...frame.slice(1,-1).reverse().map(([u,h])=>[-u,h]));
  let cabin;
  for(const [v,y,r,h,finish,windows] of [
    [-1.103,.473,.017,.022,amber],[-.945,.468,.043,.056,amber],
    [-.84,.461,.055,.069,blue],[-.789,.456,.06,.071,ivory],
    [-.365,.431,.128,.153,ivory],[-.19,.427,.151,.171,ivory,true],
    [-.167,.426,.154,.173,ivory],[.018,.418,.161,.18,ivory,true],
    [.045,.418,.161,.18,ivory],[.295,.416,.161,.18,ivory,true],
    [.316,.415,.161,.181,ivory],[.493,.385,.15,.091,ivory,'front'],
    [.525,.38,.143,.091,ivory],[.557,.38,.139,.091,blue],
    [.801,.381,.116,.086,amber],[.84,.381,.092,.065,gold]
  ]) {
    const ring=frame.map(([u,k])=>p(r*u,y+h*k,v));
    if(cabin)ring.forEach((a,i)=>{
      const j=(i+1)%ring.length, row=Math.min(i,ring.length-1-i);
      const pane=windows && (row===2 || (windows==='front' && row<2));
      const tint=pane ? (row===0?0x36586a:glass) : row===3?blue : row===4?amber : finish;
      const join=pane ? face : smoothFace;
      join(tint,cabin[i],cabin[j],ring[j],a);
    });
    cabin=ring;
  }
  rod(ivory,[0,.596,.316],[0,.476,.493],.009);
  // Exhaust stack, cowl flap line, a roof aerial with its wire to the fin
  // and the red beacon on the fin tip.
  rod(dark,[.148,.33,.6],[.185,.29,.47],.016,.014);
  box(dark,0,.384,.56,.292,.19,.006);
  rod(alloy,[0,.598,.05],[0,.69,.03],.005,.003);
  rod(0x55606a,[0,.69,.03],[0,.79,-1.03],.0018,.0018,3);
  box(0xd8402c,0,.806,-1.03,.014,.014,.03);
  // Door outline and a step on the port side of the cabin.
  for(const v of [-.02,.19])rod(0x6f736c,[.162,.3,v],[.159,.5,v],.003);
  box(alloy,.2,.262,.09,.07,.008,.12);
  rod(dark,[0,.381,.837],[0,.381,.89],.095,.043,12);
  rod(amber,[0,.381,.882],[0,.381,.958],.061,.012,12);

  // A cambered wing section with a blunt leading edge and a fine trailing
  // edge. The span tapers independently of the upsweep at each tip.
  function foil(side,stations) {
    let last;
    for(const [u,y,v,chord,h,paint] of stations) {
      const ring=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]]
        .map(([a,b])=>p(side*u,y+b*h,v+a*chord));
      if(last)bridge(paint,last,ring);
      last=ring;
    }
  }
  for(const s of sides) {
    foil(s,[
      [0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,ivory],
      [.95,.622,.114,.437,.044,ivory],[1.3,.636,.094,.388,.04,ivory],
      [1.39,.64,.088,.372,.038,ivory],[1.416,.641,.086,.366,.037,blue],
      [1.47,.646,.08,.34,.033,amber],[1.52,.652,.074,.27,.026,amber],
      [1.544,.658,.068,.14,.015,amber],[1.548,.662,.066,.03,.004,amber]
    ]);
    foil(s,[
      [0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,ivory],
      [.372,.505,-.97,.19,.014,blue],[.479,.509,-1.005,.147,.012,amber],
      [.516,.511,-1.014,.073,.009,amber],[.52,.511,-1.013,.013,.002,gold]
    ]);
    // Flap and aileron hinge line, the gaps at their ends and a lamp
    // at each tip: red to port, green to starboard.
    rod(0x8d9189,[s*.21,.617,-.02],[s*1.4,.658,-.03],.0035);
    for(const [u,y,v] of [[.21,.593,-.117],[.7,.613,-.11],[1.4,.642,-.094]])
      rod(0x6f736c,[s*u,y+.024,v+.095],[s*u,y+.003,v],.003);
    rod(0x8d9189,[s*.06,.507,-.99],[s*.47,.517,-1.04],.003);
    box(s>0?0xd8402c:0x35c98a,s*1.538,.662,.1,.014,.012,.03);
    rod(alloy,[s*.135,.316,.211],[s*.923,.611,.224],.013,.009);
    rod(ivory,[s*.135,.316,.211],[s*.825,.614,-.036],.012,.009);
    rod(ivory,[s*.158,.417,.317],[s*.14,.47,.487],.011);
    box(alloy,s*.16,.378,.088,.013,.012,.046);
    box(amber,s*.56,.649,.17,.074,.01,.08);
    for(let i=0;i<3;i++)box(dark,s*(.137-i*.004),.388,.586+i*.039,.009,.053,.017);

    // Stepped pontoons taper aft, with an upturned bow, a dark keel and
    // a separate walking strip on the top of each float.
    const center=s*.315;
    let float;
    for(const [v,y,r,h] of [[-.765,.045,.028,.043],[-.56,.027,.064,.063],
      [-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],
      [.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]) {
      const section=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]]
        .map(([a,b])=>p(center+r*a,y+h*b,v));
      if(float)section.forEach((a,i)=>{
        const j=(i+1)%section.length;
        const tint=i===0?alloy:i===2||i===7?blue:i===4||i===5?dark:ivory;
        face(tint,float[i],float[j],section[j],a);
      });
      float=section;
    }
    box(dark,center,.113,.072,.095,.009,.729);
    for(let i=0;i<4;i++)box(alloy,center,.119,-.229+i*.18,.064,.004,.012);
    for(const v of [-.23,.369]) {
      rod(ivory,[center,.11,v],[s*.106,.301,v*.79],.016);
      rod(alloy,[center,.11,v],[-s*.098,.303,v*.79],.005);
      box(blue,center,.122,v,.103,.025,.055);
    }
    rod(alloy,[center,.127,-.203],[center,.142,.303],.007);
    box(dark,center,.042,-.781,.019,.142,.092,.17);
  }
  for(const v of [-.23,.369])rod(alloy,[-.315,.123,v],[.315,.123,v],.013);
  // Swept fin with a diagonal band following the leading edge.
  let tail;
  for(const [y,rear,front,tint] of [[.475,-1.137,-.62],[.593,-1.149,-.82,ivory],
    [.643,-1.152,-.852,blue],[.665,-1.157,-.87,ivory],
    [.773,-1.146,-.94,amber],[.796,-1.101,-.974,gold]]){
    const row=[p(-.013,y,rear),p(-.013,y,front),p(.013,y,front),p(.013,y,rear)];
    if(tail)bridge(tint,tail,row);
    tail=row;
  }
  face(gold,...tail);
  // Three stationary paddle blades, with a pale band at each end.
  for(let i=0;i<3;i++) {
    const angle=.22+i*2*Math.PI/3, a=Math.sin(angle),b=Math.cos(angle);
    let last;
    for(const [r,offset,width,tint] of [[.042,0,.01],[.137,.011,.026,dark],
      [.209,.014,.021,dark],[.231,.011,.018,ivory],[.245,.005,.009,amber]]) {
      const blade=(v,u)=>p(a*r+b*u,.381+b*r-a*u,v);
      const row=[blade(.87,offset-width),blade(.87,offset+width),blade(.879,offset+width),blade(.879,offset-width)];
      if(last)bridge(tint,last,row);
      last=row;
    }
    face(amber,...last);
  }

  // Weathered floating dock, with a short finger alongside the near float.
  const pier=1.68, end=1.51, start=-3.34;
  const wood=[0x986844,0xb28661,0x996e50,0xb78a61,0x876855];
  box(dark,pier,.061,(start+end)/2,.335,.149,end-start);
  for(let i=0;i<49;i++)
    box(wood[i%5],pier,.139,start+(i+.5)*(end-start)/49,.388,.042,.094);
  // Raise the landward end gently over the rocks to the quay.
  box(alloy,pier,.193,start+.349,.395,.043,.823,.12);
  for(let i=0;i<9;i++)
    box(dark,pier,.259-i*.011,start+.002+i*.09,.361,.009,.021,.12);
  for(const v of [start+.12,-1.76,-.81,.916,end-.13]) {
    rod(dark,[pier+.157,-.12,v],[pier+.157,.294,v],.036);
    rod(ivory,[pier+.157,.29,v],[pier+.157,.314,v],.038);
  }
  box(dark,.991,.062,.988,1.01,.127,.327);
  for(let i=0;i<10;i++)box(wood[(i+2)%5],.54+i*.1,.139,.988,.095,.042,.362);
  box(dark,.594,.062,.086,.242,.127,1.452);
  for(let i=0;i<15;i++)box(wood[i%5],.594,.139,-.591+i*.096,.281,.042,.092);
  for(const v of [-.512,.606]) {
    rod(alloy,[.559,.16,v],[.559,.199,v],.014);
    rod(alloy,[.559,.2,v-.052],[.559,.2,v+.052],.011);
    const u=v*.814;
    rod(alloy,[.315,.081,u],[.315,.125,u],.011);
    rod(0xd6ba7d,[.315,.111,u],[.448,.105,v*.93],.006);
    rod(0xd6ba7d,[.448,.105,v*.93],[.559,.198,v],.006);
  }
}
