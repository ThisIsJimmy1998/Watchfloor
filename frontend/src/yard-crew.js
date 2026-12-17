// Maintenance workers for the civilian repair slip. Bodies are drawn in
// metres in a local frame facing +Z. Each stance has its own centre of
// balance, elbow positions and hand placements. Moving parts share a
// single draw. Boots, legs and torsos remain in the waterfront batch.
const sides = [-1, 1];
const boot = 0x282826, cuff = 0x272e31, tape = 0xd8d6b0;
const hiVis = 0xd06b27, yellow = 0xe0af37, gloves = 0x665441;
const dark = 0x152530, ivory = 0xe7e3ce;

export function mechanic(ctx, x, y, z, yaw, role, scale = .17) {
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  const worker=ctx.shift?.worker({x,y,z,yaw,role,scale});
  let active=ctx;
  function piece(name,build) {
    if(!worker) return build();
    worker.piece(name,batch=>{
      active=batch;
      build();
      active=ctx;
    });
  }
  const face=(...args)=>active.face(...args);
  const smoothFace=(...args)=>(active.smoothFace || active.face)(...args);
  const point = ([u, h, v]) => [
    x + scale * (ca * u + sa * v), y + scale * h, z + scale * (ca * v - sa * u)
  ];
  const rod = (colour, a, b, radius, end = radius, n = 7) =>
    active.rod(colour, point(a), point(b), scale * radius, scale * end, n);
  const box = (colour, u, h, v, width, height, length, tilt = 0, roll = 0) =>
    active.box(colour, ...point([u, h, v]), width * scale, height * scale, length * scale, tilt, yaw, roll);
  const mix = (a, b, f) => a.map((v, i) => v + f * (b[i] - v));

  // Elliptical rings at different heights. The first entry in each row
  // is the colour of the band up to the next ring.
  function contour(rows, n = 8, top = true) {
    const rings = rows.map(([,u, h, v, a, b]) => Array.from({length:n}, (_, i) => {
      const angle = i * 2 * Math.PI / n;
      return point([u + a * Math.cos(angle), h, v + b * Math.sin(angle)]);
    }));
    for (let k = 0; k + 1 < rows.length; k++) {
      const a = rings[k], b = rings[k + 1];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        smoothFace(rows[k][0], a[i], b[i], b[j], a[j]);
      }
    }
    for (let i = 1; i < n - 1; i++) {
      face(rows[0][0], rings[0][0], rings[0][i], rings[0][i+1]);
      if(top) face(rows.at(-1)[0], rings.at(-1)[0], rings.at(-1)[i+1], rings.at(-1)[i]);
    }
  }

  const painting = role === 'paint', reading = role === 'check';
  const coat = reading ? 0x314b5b : 0x315064, trousers = reading ? 0x293c45 : 0x293e53;
  const vest = reading ? 0xdbb439 : hiVis, hardHat = reading ? ivory : yellow;
  const skin = reading ? 0xa77251 : 0x86543c;
  const lean = painting ? .213 : reading ? .111 : .027;
  const stagger = painting ? .155 : reading ? .043 : -.177;
  for (const side of sides) {
    const u = side * (painting ? .157 : .124), v = side * stagger;
    contour([
      [boot, u,.0,v+.05,.066,.14], [boot,u,.032,v+.05,.069,.143],
      [boot,u,.078,v+.044,.066,.137], [boot,u,.122,v,.061,.073],
      [boot,u,.179,v,.058,.062]
    ],8,false); // The top is inside the trouser leg.
    const knee = .066 + .54 * v;
    contour([
      [cuff,u,.123,v,.075,.091], [trousers,u,.171,v,.078,.095],
      [tape,u,.225,v,.081,.093], [trousers,u,.261,v,.081,.094],
      [trousers,u,.355,v+.031,.088,.092], [trousers,u,.511,knee,.087,.098],
      [trousers,u*.92,.558,knee-.019,.095,.103],
      [trousers,u*.78,.753,0,.105,.119], [trousers,u*.69,.936,0,.103,.124]
    ]);
    box(coat, side*.18,.689,0,.045,.17,.139);
    box(cuff, side*.186,.754,.005,.047,.044,.144);
  }
  contour([
    [trousers,0,.842,0,.194,.124], [cuff,0,.925,0,.205,.131],
    [coat,0,.967,.017,.199,.124], [vest,0,.999,lean*.1,.208,.144],
    [tape,0,1.073,lean*.24,.206,.137], [vest,0,1.113,lean*.32,.205,.14],
    [tape,0,1.176,lean*.45,.21,.147], [vest,0,1.217,lean*.53,.213,.143],
    [vest,0,1.348,lean*.86,.224,.139], [coat,0,1.437,lean,.21,.126],
    [coat,0,1.477,lean,.112,.097]
  ], 10);
  for (const s of sides) {
    for (const sign of sides) rod(tape, [s*.091,1.202,lean*.51+sign*.127],
      [s*.12,1.445,lean+sign*.099],.019,.021,4);
  }
  // Work pass clipped to the vest and a small belt pouch.
  box(0x414a49,.076,1.318,lean*.85+.144,.079,.094,.012,Math.atan(lean));
  box(0xe8dfc9,.076,1.32,lean*.85+.154,.069,.072,.009,Math.atan(lean));
  box(0x44382e,-.202,.922,.004,.089,.143,.102);
  box(0x604934,-.216,.954,.004,.081,.149,.047);
  rod(cuff, [0,.996,lean*.1+.146], [0,1.427,lean+.132], .011, .01, 5);
  rod(cuff, [0,1.448,lean], [0,1.533,lean+.013], .078, .071);
  piece('head',()=>{
    const brow = lean + (reading ? .094 : .043), lift = reading ? -.022 : 0;
    contour([
      [skin,0,1.503+lift,brow+.027,.057,.068],
      [skin,0,1.544+lift,brow+.007,.083,.096], [dark,0,1.596+lift,brow,.094,.098],
      [skin,0,1.636+lift,brow,.095,.101], [skin,0,1.699+lift,brow-.004,.092,.102]
    ],10,false); // The rim of the helmet closes this ring.
    box(0x263846,0,1.616+lift,brow+.093,.151,.046,.031);
    contour([
      [hardHat,0,1.664+lift,brow+.021,.124,.151],
      [hardHat,0,1.684+lift,brow+.021,.127,.155],
      [hardHat,0,1.697+lift,brow-.006,.109,.112],
      [hardHat,0,1.755+lift,brow-.006,.103,.109],
      [hardHat,0,1.796+lift,brow-.007,.066,.073],
      [hardHat,0,1.807+lift,brow-.007,.031,.043]
    ], 12);
    box(hardHat,0,1.808+lift,brow-.011,.043,.017,.1);
    // Short nose under a smoke-tinted lens and the sides of the
    // glasses behind the hard hat's overhang.
    const cheek=(u,h,v)=>point([u,1.573+h+lift,brow+v]);
    const nose=cheek(0,-.006,.123), bridge=cheek(0,.036,.102);
    const left=cheek(-.024,-.014,.091),right=cheek(.024,-.014,.091);
    face(skin,left,nose,bridge);
    face(skin,right,bridge,nose);
    face(skin,left,right,nose);
    for(const s of sides) {
      rod(skin,[s*.088,1.569+lift,brow-.019],[s*.091,1.617+lift,brow-.012],.018,.022,5);
      rod(0x263846,[s*.065,1.617+lift,brow+.097],[s*.097,1.623+lift,brow-.029],.008,.007,4);
      face(0x475b5b,cheek(.009*s,.04,.109),cheek(.069*s,.04,.109),
        cheek(.066*s,.055,.109),cheek(.012*s,.056,.109));
      rod(0xf2e7cc,[s*.041,1.697+lift,brow+.093],[s*.043,1.768+lift,brow+.086],.009,.008,4);
    }
  });

  // The arm carrying the roller and the two arms holding the board
  // bend at the elbow. The other arms rest against the torso.
  for (const s of sides) {
    const shoulder = [s*.207,1.378,lean];
    let elbow = [s*.253,1.079,lean+.09], palm = [s*.211,.829,lean+.199];
    if (painting && s>0) {
      elbow = [.283,1.311,.516];
      palm = [.202,1.494,.768];
    } else if (painting) {
      elbow = [-.296,1.089,.163];
      palm = [-.24,1.051,.44];
    } else if (reading) {
      elbow = [s*.25,1.114,.196];
      palm = [s*.112,1.183,.426];
    }
    const moving=worker && (reading || (painting && s>0));
    if(moving) worker.arm(s,shoulder,elbow,palm);
    function segment(name,build) {
      if(moving) piece(name+s,build);
      else build();
    }
    segment('sleeve',()=>{
      rod(coat, shoulder, elbow, .085, .062, 9);
      rod(tape, mix(shoulder,elbow,.49), mix(shoulder,elbow,.66), .077, .074);
      rod(coat, mix(shoulder,elbow,.88), mix(elbow,palm,.19), .066, .069);
    });
    segment('glove',()=>{
      rod(coat, elbow, palm, .069, .048, 9);
      rod(cuff, mix(elbow,palm,.78), mix(elbow,palm,.91), .056, .054);
      rod(gloves, mix(elbow,palm,.94), mix(elbow,palm,1.18), .051, .046);
      rod(gloves, palm, [palm[0]-.047*s,palm[1]+.047,palm[2]+.032], .028, .016);
    });
  }
  piece('tool',()=>{
    if (painting) {
      // Small paint roller following the outer plating of the workboat.
      rod(0xab8150,[.211,1.434,.697],[.155,1.864,1.117],.016);
      rod(0xb5b8b1,[.155,1.864,1.117],[.303,1.911,1.141],.009);
      rod(0xb5b8b1,[.303,1.911,1.141],[.303,1.938,1.220],.009);
      rod(0xa9b4af,[.047,1.938,1.220],[.303,1.938,1.220],.037,.037,10);
    } else if (reading) {
      box(0x6f533c,0,1.208,.455,.286,.018,.346,-.57);
      box(0xe1deca,0,1.223,.45,.252,.013,.319,-.57);
      box(0x777d7a,0,1.316,.572,.134,.027,.039,-.57);
      for(let i=0;i<4;i++)box(0x79776b,-.029,1.28-.021*i,.52-.033*i,.14,.003,.008,-.57);
    } else {
      // A closed pail suspended by a curved handle.
      const x=-.31,z=.254;
      rod(0x59656a,[x,.294,z],[x,.584,z],.128,.14,12);
      rod(0xe3ded0,[x,.36,z],[x,.527,z],.138,.142,12);
      rod(hiVis,[x,.49,z],[x,.527,z],.145,.145,12);
      rod(0x848c87,[x,.584,z],[x,.61,z],.151,.151,14);
      for(const s of sides){
        rod(0x84908d,[x,.552,z+s*.15],[x,.723,z+s*.102],.009);
        rod(0x84908d,[x,.723,z+s*.102],[-.222,.803,z],.009);
      }
    }
  });
}
