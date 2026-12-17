// Small-scale improvements on the fictional streets around the fields.
// A row of fittings is kept with the corresponding wall or roof. Only a
// close view submits the row's geometry to the renderer.
import * as THREE from 'three';
import {paintMaterial, tone} from './target-core.js';
import {draft, hash, P} from './target-works.js';
import {addBlocks} from './airfield-blocks.js';

const cream=tone(0xe5dbc1,.61,.55), enamel=tone(0xe5e7e4,.78,.62);
const slate=tone(0x334149,.68,.56), brass=tone(0xbc8838,.9,.61);
const lintel=tone(0xd3cdbb,.54,.53);
const colours=[0xc1c0af,0xe5dec7,0x6c8281,0xa9a895,0x687669,0x636475,0x9f8060,0xa3b8bf,0xc2b590];
const beam=new THREE.BoxGeometry().toNonIndexed();
const vent=new THREE.PlaneGeometry().toNonIndexed();
const disc=new THREE.CircleGeometry(1,12).toNonIndexed();

// All lots share their own site's night level and colour treatment.
// Selective tint keeps the bright trim distinct from the plaster.
function detailsMaterial(night) {
  const shared=paintMaterial(), finish=shared.clone();
  finish.customProgramCacheKey=()=>'wf-residential-detail';
  finish.onBeforeCompile=shader=>{
    shared.onBeforeCompile(shader);
    shader.uniforms.wfDusk=night;
    shader.vertexShader='attribute float wfTrim; varying float wfLantern;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      if (wfTrim < .5 || wfTrim > 1.5) vColor.rgb = color;
      float room = fract(dot(instanceMatrix[3].xz, vec2(.47,.129)));
      wfLantern = step(1.5,wfTrim) * smoothstep(.38,.61,room);`);
    shader.fragmentShader='uniform float wfDusk; varying float wfLantern;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if (wfSensor < .5)
        totalEmissiveRadiance += vec3(.91,.68,.38)*wfDusk*wfLantern;`);
  };
  return finish;
}

// 1 picks up the lot's accent colour. 2 marks the porch light.
function detail(draw) {
  const d=draft(), ranges=[];
  const mark=(type,fn)=>{
    const begin=d.kit.triangles*3;
    fn();
    ranges.push([type,begin,d.kit.triangles*3]);
  };
  draw(d,mark);
  const geometry=d.kit.geometry(), value=new Uint8Array(geometry.attributes.position.count);
  for (const [type,first,last] of ranges) value.fill(type,first,last);
  geometry.setAttribute('wfTrim',new THREE.BufferAttribute(value,1));
  return geometry;
}

// Metres at the centre of the door threshold, local +Z out to the street.
// Keep the step shallow enough to clear a parked car on a short drive.
function threshold(d,mark) {
  d.box(0,.207,1.91,.431,.129,P.kerb,.04);
  d.box(0,.188,1.32,.302,.061,lintel,.159);
  d.box(0,.11,1.77,.416,.135,cream,2.364);
  mark(1,()=>{
    for (const x of [-.651,.651]) d.box(x,.046,.112,.162,2.26,enamel,.13);
    d.box(0,.134,1.76,.32,.077,enamel,2.294);
    d.box(.974,.102,.382,.262,.29,cream,1.09);
  });
  d.box(.974,.097,.406,.341,.05,slate,1.376);
  d.put(vent,slate,.974,1.23,.238,.284,.066,1);
  d.box(.439,.061,.062,.073,.139,brass,.962);
  d.box(.386,.106,.156,.048,.041,brass,1.04);
  d.box(-.984,.107,.223,.293,.142,slate,2.183);
  mark(2,()=>d.box(-.984,.145,.17,.191,.124,cream,2.071));
}

// Local X spans the same sheet that remains visible at long range. Use a
// cantilever on each side to leave the path and the parking space clear.
function brackets(d,mark) {
  d.box(0,.48,.988,.972,.06,P.steel,-.068);
  mark(1,()=>{
    d.box(0,.959,1.004,.077,.139,enamel,-.144);
    for(const x of [-.471,.471]) d.box(x,.47,.057,.98,.103,cream,-.118);
  });
  for(const s of [-1,1]) {
    d.box(s*.35,.061,.045,.126,.467,slate,-.528);
    d.box(s*.35,.462,.046,.911,.084,P.galv,-.133);
    d.put(beam,slate,s*.35,-.295,.439,.034,.057,.899,0,0,-.444);
  }
  d.box(0,.928,.989,.045,.043,P.galv,-.161);
}

// Both pitched house shapes have the same eaves. They span X and shed
// rain towards +/-Z. Run the downpipes along opposite corners of the wall.
function gutters(d,mark) {
  for(const s of [-1,1]) {
    const x=s*.459, z=s*.511;
    mark(1,()=>d.box(0,s*.564,1.086,.027,.042,enamel,.963));
    d.box(0,s*.578,1.087,.016,.022,slate,.983);
    d.box(x,z,.012,.014,.926,P.galv,.04);
    d.box(x,s*.545,.015,.071,.025,P.galv,.956);
    d.box(x,s*.516,.021,.021,.093,P.steel,.032);
    // The unlit return hides the underside of the projected gable.
    d.box(s*.534,0,.019,1.141,.036,lintel,.968);
  }
}

// The stair tower of a flat commercial roof sits in its near-left
// corner. The service runs and a panelled water tank occupy the other end.
function roofPlant(d,mark) {
  for (const s of [-1,1]) {
    d.box(0,s*.509,1.011,.018,.532,P.render,-.08);
    d.box(s*.498,0,.013,1.021,.53,P.render,-.08);
    d.box(0,s*.509,1.024,.023,.058,lintel,.445);
    d.box(s*.498,0,.017,.996,.06,lintel,.445);
  }
  // Sliding doors and a vent grille on the inside stair landing.
  d.put(vent,slate,-.304,.54,-.028,.117,1.08,1);
  d.put(vent,P.steel,-.304,.514,-.027,.097,.934,1);
  d.put(vent,slate,-.304,.51,-.026,.006,.936,1);
  d.box(-.304,-.017,.141,.051,.065,P.galv,1.061);
  d.put(vent,slate,-.392,.58,-.188,.176,.59,1,-Math.PI/2);
  for(let i=0;i<5;i++) d.put(vent,P.galv,-.394,.343+.117*i,-.188,.169,.042,1,-Math.PI/2);
  d.box(.249,.041,.219,.234,.173,P.steel);
  mark(1,()=>d.box(.249,.041,.189,.206,1.64,cream,.163));
  d.box(.249,.041,.198,.216,.119,P.galv,1.792);
  d.box(.203,.061,.048,.078,.104,slate,1.91);
  for(const s of [-1,1]) {
    for (const y of [.44,1.31]) d.box(.249,.041+s*.104,.191,.007,.067,P.galv,y);
    d.box(.249+.097*s,.041,.007,.212,.069,P.steel,.87);
  }
  d.box(.11,.085,.161,.019,.13,P.pipe,.066);
  d.box(.039,-.078,.011,.345,.14,P.pipe,.068);
  d.box(-.104,-.25,.29,.022,.118,P.pipe,.078);
  for (const x of [-.314,-.058]) {
    d.box(x,.279,.142,.151,.783,P.galv);
    d.box(x,.279,.152,.163,.061,cream,.744);
    for (const s of [-1,1]) {
      d.plate(x+s*.037,.279,.056,.087,slate,.811);
      d.plate(x+s*.037,.279,.042,.059,P.steel,.824);
      d.plate(x+s*.036,.279,.008,.085,slate,.838);
    }
    d.box(x,.359,.123,.012,.447,P.steel,.155);
  }
}

// A small condenser and its hood. The short projecting sill under the
// room above gives visible depth to the glazing in oblique views.
function condenser(d,mark) {
  d.box(0,.198,1.02,.455,.586,enamel,.101);
  d.box(0,.211,1.06,.481,.051,P.galv,.663);
  d.put(disc,slate,-.139,.389,.435,.229,.229,1);
  d.put(disc,P.steel,-.139,.389,.439,.157,.157,1);
  for(let j=-3;j<=3;j++)
    d.put(vent,P.galv,-.139,.389+.059*j,.448,.432,.019,1);
  for(let j=0;j<6;j++) d.put(vent,P.steel,.303,.202+.077*j,.433,.211,.03,1);
  mark(1,()=>d.box(0,.146,1.551,.393,.094,lintel,.78));
  for (const s of [-1,1]) {
    d.box(.363*s,.201,.076,.413,.071,P.steel,.045);
    d.box(.363*s,.015,.082,.11,.411,P.steel,-.292);
    d.put(beam,P.galv,.363*s,-.104,.196,.051,.046,.493,0,0,-.707);
  }
  d.box(.591,.083,.232,.164,.281,P.cream,.213);
  d.box(.527,.049,.178,.078,.069,slate,.319);
}

// Place a wall detail from a unit front vector and a fraction along the
// wall, exactly as the instanced facade shader locates its doorway.
function wall(place,row,nx,nz,along,rise,tint,sx=1,sz=1) {
  const [x,z,l,w,,yaw,,,floor]=row, c=Math.cos(yaw),s=Math.sin(yaw);
  const a=l*(nx ? nx*.5 : along), b=w*(nz ? nz*.5 : along);
  place(x+a*c+b*s,floor+rise,z-a*s+b*c,yaw+Math.atan2(nx,nz),tint,sx,1,sz);
}
const unitOnWall=(index,kind)=>hash(index,112+kind)<(kind===2 ? .87 : .47);
export function homeDetails(group,lists,lights) {
  const count=lists[0].length+lists[1].length+lists[2].length;
  if (!count) return;
  let covers=0, coolers=0;
  for (const [kind,rows] of lists.entries()) for (let i=0;i<rows.length;i++) {
    if (rows[i][7][3]) covers++;
    if (unitOnWall(i,kind)) coolers++;
  }
  const material=detailsMaterial(lights.night), batches=[];
  const scale=new THREE.Vector3(),m=new THREE.Matrix4(),tint=new THREE.Color();
  function batch(name,draw,capacity,span,limit,reach) {
    if (!capacity) return;
    const mesh=new THREE.InstancedMesh(detail(draw),material,capacity);
    mesh.name=name;
    mesh.count=0;
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.userData.planHeight=limit;
    mesh.userData.instanceReach=reach;
    mesh.userData.apronLighting=true;
    batches.push(()=>addBlocks(group,mesh,span,20,limit));
    mesh.addEventListener('dispose',function drop(){
      this.removeEventListener('dispose',drop);
      if (!--references) material.dispose();
    });
    return (x,y,z,angle,dye,sx,sy,sz)=>{
      m.makeRotationY(angle).scale(scale.set(sx,sy,sz)).setPosition(x,y,z);
      const index=mesh.count++;
      mesh.setMatrixAt(index,m);
      mesh.setColorAt(index,tint.setHex(dye));
    };
  }

  // Reach covers the largest version of each kit and a small shadow
  // margin. Roofs follow the entire building footprint, up to 37 x 20 m.
  const trim=batch('household entrances',threshold,count,156,132,7);
  const shade=batch('porch brackets',brackets,covers,154,193,7);
  const roof=batch('eaves and gutters',gutters,count-lists[2].length,171,252,21);
  const plant=batch('roof plant',roofPlant,lists[2].length,197,372,26);
  const cooling=batch('window units',condenser,coolers,162,152,6);
  let references=batches.length;
  for (const [kind,rows] of lists.entries()) for(let i=0;i<rows.length;i++) {
    const row=rows[i], [x,z,l,w,h,yaw,paint,entry,floor]=row;
    const [a,b,offset,width,depth,rise,colour]=entry;
    const trimColour=colours[Math.floor(hash(i,92+kind)*colours.length)];
    wall(trim,row,a,b,offset,0,trimColour);
    if (width) wall(shade,row,a,b,offset,rise,colour,width,depth);
    if (kind===2) plant(x,floor+h,z,yaw,trimColour,l,Math.min(1.27,h*.14),w);
    else roof(x,floor,z,yaw,hash(i,55)<.5?trimColour:paint,l,h,w);
    if (!unitOnWall(i,kind)) continue;

    // Alternate the shaded and sunlit walls, keeping the service box
    // on a window bay away from the entrance. Higher shops use an
    // upper floor so their loading areas stay clear.
    const span=a?w:l, bays=Math.max(2,Math.floor(.4+span/3.45));
    const side=offset>0 ? -1 : 1;
    const u=side*(.5-.5/bays);
    const face=(Math.abs(u-offset)*span<3.12 || hash(i,139)<.27) ? -1 : 1;
    const floors=Math.max(1,Math.floor(h/3.4+.3));
    const level=(floors>1?floors-1:0)+.27;
    const sill=Math.max(.38,h*level/floors-.79);
    wall(cooling,row,a*face,b*face,u,sill,trimColour);
  }
  for (const submit of batches) submit();
}
