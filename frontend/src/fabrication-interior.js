// Dressing for the open repair bay. The two recessed racks leave a central
// aisle to the rear wall. Assemble it in local floor coordinates so each
// shelf, upright and its load meet without relying on a particular camera.
const sides = [-1, 1];
const steel = 0x526775, blue = 0x365771, iron = 0x283c43, alloy = 0x9ba9aa;
const timber = 0xaa7c53, ochre = 0xd99735, red = 0xb24932, enamel = 0xddd5b6;
export function fabricationInterior(ctx, x, y, z) {
  const { lamps, strip, glow, shade } = ctx;
  const point = (u, h, v) => [x+u,y+h,z+v];
  const box = (color, u, h, v, ...size) => ctx.box(color,...point(u,h,v),...size);
  const rod = (color, a, b, ...radius) => ctx.rod(color,point(...a),point(...b),...radius);
  const floor = y + .002;
  for (const s of sides) {
    const wall = s*.44;
    box(0x45545a,wall,.488,0,.046,.976,1.73);
    box(0x353e40,s*.417,.092,0,.023,.184,1.73);
    strip(0xbd8d4d,x+s*.265,floor,z,.018,1.655);
    for(let i=-6;i<=6;i++) box(steel,s*.413,.564,i*.132,.011,.766,.018);
    // A row of deep bolt-together racks with orange beam clips and timber
    // shelves. The stock on the left differs from the paint store opposite.
    const rack = s*.342;
    for (const v of [-.758,-.283,.192]){
      box(blue,s*.276,.372,v,.018,.744,.022);
      box(blue,s*.406,.372,v,.016,.744,.022);
      box(alloy,rack,.702,v,.128,.014,.014);
      for (const flip of sides) rod(steel,[s*.281,.348+.29*flip,v],[s*.395,.348-.29*flip,v],.006,.006,4);
    }
    for(let j=0;j<4;j++){
      const h=.054+j*.205;
      box(ochre,s*.28,h,-.28,.021,.036,.94);
      box(timber,rack,h+.011,-.28,.127,.014,.929);
      if(s<0) {
        let level=h+.018;
        for(let i=0;i<(j===2 ? 2 : 3);i++){
          const width=.027+.004*(i%2);
          box([0x978872,0xbf9f71,0x89765d][i],rack,level+width*.5,-.294+i*.029,.106,width,.859-i*.037);
          level+=width;
        }
      } else {
        for(let k=0;k<5-j;k++){
          const v=.078-.159*k;
          if(j===0||j===2) {
            const c=[red,enamel,ochre,blue][(k+j)%4];
            rod(c,[rack,h+.018,v],[rack,h+.132,v],.054,.054,8);
            rod(alloy,[rack,h+.127,v],[rack,h+.14,v],.056,.056,8);
            rod(iron,[rack,h+.046,v],[rack,h+.054,v],.055,.055,8);
          } else {
            box(k%2?0xb4844c:0x90623a,rack,h+.078,v,.103,.12,.138);
            box(enamel,rack-.052,h+.092,v,.004,.027,.048);
          }
        }
      }
    }
    // Sloped haunch below the cross beam. High enough to see the length
    // of the aisle from the apron when the shutter is part way up.
    rod(steel,[s*.22,.854,.345],[s*.411,.652,.345],.024,.024,4);
    box(iron,s*.409,.456,.345,.035,.911,.053);
    box(ochre,s*.394,.106,.345,.036,.212,.062);
    rod(iron,[s*.204,.678,.345],[s*.204,.856,.345],.007,.007,5);
  }
  box(steel,0,.87,.345,.833,.084,.058);
  box(iron,0,.682,.345,.583,.034,.074);
  for(const s of sides) lamps.box(0xffd69f,x,y+.663,z+.345+s*.016,.553,.013,.018);
  glow(x,z+.61,.505,.492,.255,floor+.003);

  // Slab bench and nine shallow red tool drawers on a plinth. The brass
  // vise screw stands proud of the front edge, level with the handle.
  const bench=.514;
  shade(x-.047,z+bench,.366,.185,.86,floor+.001);
  for(const s of sides)for(const v of sides)
    box(iron,-.046+s*.235,.082,bench+v*.077,.022,.164,.021);
  for(let i=0;i<3;i++)box(i%2?0xbe8e63:timber,-.046,.172,bench+(i-1)*.066,.558,.021,.065);
  box(steel,-.051,.145,bench-.085,.452,.034,.011);
  box(iron,.059,.076,bench,.218,.152,.165);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const a=.059+(i-1)*.069, h=.034+j*.043;
    box(j===2?0xbe5932:red,a,h,bench+.084,.066,.041,.012);
    box(alloy,a,h+.012,bench+.093,.056,.007,.009);
  }
  box(blue,-.242,.207,bench+.082,.099,.049,.112);
  box(blue,-.242,.237,bench+.029,.116,.051,.045);
  box(steel,-.242,.242,bench+.142,.111,.042,.023);
  for(const v of [.056,.125])box(alloy,-.242,.257,bench+v,.116,.022,.012);
  rod(0xb59b69,[-.242,.224,bench+.05],[-.242,.224,bench+.175],.009,.009);
  rod(0xb99964,[-.242,.224,bench+.158],[-.242,.224,bench+.18],.014,.014,8);
  rod(alloy,[-.272,.154,bench+.169],[-.23,.252,bench+.169],.005,.005,6);
  rod(iron,[-.272,.154,bench+.169],[-.269,.161,bench+.169],.009,.009,7);
  rod(iron,[-.233,.245,bench+.169],[-.23,.252,bench+.169],.009,.009,7);
  for (const v of [.029,.135])for(const s of sides) {
    const u=-.242+s*.041;
    rod(iron,[u,.263,bench+v],[u,.267,bench+v],.005,.005,6);
  }

  // Red steel toolbox with folded handles, a pair of strapped cartons,
  // paper labels and a small lamp clamped to the back rail.
  box(red,.116,.216,bench,.139,.067,.071);
  box(0xe06a3c,.116,.257,bench,.144,.017,.076);
  for (const s of sides) {
    box(iron,.116+s*.024,.276,bench,.006,.022,.008);
    box(alloy,.116+s*.046,.246,bench+.039,.012,.024,.005);
  }
  box(iron,.116,.286,bench,.055,.007,.008);
  for(const [u,h] of [[.313,.181],[.295,.124]]){
    const base = h>.15?0:.181;
    box(0xbd9056,u,base+h/2,.522,.157,h,.189);
    box(enamel,u,base+h*.62,.618,.067,.026,.004);
    for(const s of sides)box(0x81613b,u+s*.059,base+h/2,.522,.009,h+.003,.192);
  }
  rod(iron,[-.137,.182,.439],[-.137,.355,.452],.006,.006);
  rod(iron,[-.137,.355,.452],[-.061,.38,.524],.006,.006);
  rod(ochre,[-.061,.38,.524],[-.061,.342,.524],.017,.042,10);
  lamps.box(0xffd494,x-.061,y+.34,z+.524,.041,.011,.041);
  // Clipboard and pencil beneath the bench light.
  box(iron,-.061,.184,.524,.099,.003,.131,0,.099);
  box(enamel,-.061,.186,.524,.091,.0015,.12,0,.099);
  box(alloy,-.066,.188,.472,.039,.004,.014,0,.099);
  for(let k=0;k<5;k++)box(steel,-.061,.187,.493+k*.014,.064,.001,.002,0,.099);
  rod(ochre,[.003,.185,.567],[.021,.185,.488],.003,.003,5);
  glow(x-.061,z+.524,.101,.083,.4,y+.19);
  shade(x+.127,z+.522,.148,.102,.54,y+.1833);
  shade(x-.241,z+.586,.119,.079,.47,y+.1833);

  // Conduit and a translucent light band high in the back wall.
  for (let i=-4;i<=4;i++) {
    box(steel,i*.09,.428,-.838,.015,.846,.019);
    box(0x8aabb0,i*.09,.659,-.821,.079,.188,.014);
  }
  box(iron,0,.551,-.818,.846,.024,.021);
  box(iron,0,.767,-.818,.846,.024,.021);
}
