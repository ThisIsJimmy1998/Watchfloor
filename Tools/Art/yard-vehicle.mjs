// Optical detailing of the supplied target-vehicles.js ifvModel after
// yard.mjs centres it on its native parking cell. WFR1 is X forward,
// Y up, Z right. Keep every finish and sensor pair from the source.
import assert from 'node:assert/strict';

export function finishVehicle(source) {
  const count=source.readUInt32LE(4),n=source.readUInt32LE(8);
  assert.equal(source.toString('ascii',0,4),'WFR1');
  assert.equal(n,407*3,'Review the updated IFV before applying the native detailing');
  const original=i=>source.subarray(12+24*i,36+24*i);
  const index=i=>source.readUInt32LE(12+24*count+4*i);
  const finish=face=>original(index(face*3)).subarray(15);
  const shade=finish(0),tire=finish(125),hub=finish(317),vent=finish(357);
  assert.deepEqual([shade[0],tire[0],hub[0],vent[4]],[31,140,229,219]);
  const vertices=[],indices=[],remap=new Map();
  function copy(i) {
    if(!remap.has(i))remap.set(i,vertices.push(original(i))-1);
    return remap.get(i);
  }
  // Leave the armour, turret, trim vane, jets and disruptive paint intact.
  // The eight wheels, two flat hatch decals and underside are replaced.
  for(let j=0;j<n;j+=3) {
    const colour=finish(j/3);
    if([shade,tire,hub].some(c=>c.equals(colour)))continue;
    if((j>=48*3 && j<52*3) || (j>=64*3 && j<68*3))continue;
    indices.push(copy(index(j)),copy(index(j+1)),copy(index(j+2)));
  }
  assert.equal(indices.length,(407-2-8*(24+3)-8)*3);
  const tint=(paint,gain)=>Buffer.from(paint.map((v,i)=>i>=1 && i<=3?Math.round(v*gain):v));
  function vertex(p,normal,paint) {
    const row=Buffer.alloc(24),length=Math.hypot(...normal);
    for(let i=0;i<3;i++) {
      row.writeFloatLE(p[i],4*i);
      row.writeInt8(Math.round(normal[i]*127/length),12+i);
    }
    row.set(paint,15);
    return vertices.push(row)-1;
  }
  function face(a,b,c,flip) {indices.push(a,flip?c:b,flip?b:c);}
  function cap(ring,flip=false) {
    for(let i=2;i<ring.length;i++)face(ring[0],ring[i-1],ring[i],flip);
  }
  function join(a,b,flip=false) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      face(a[i],a[j],b[j],flip);
      face(a[i],b[j],b[i],flip);
    }
  }
  // Inset contact occlusion beneath the belly. The native instances cast
  // the wider directional shadows, including between individual axles.
  const footprint=[[-3.14,-.62],[-2.51,-.96],[2.42,-.96],[3.06,-.58],
                   [3.06,.58],[2.42,.96],[-2.51,.96],[-3.14,.62]];
  cap(footprint.map(([x,z])=>vertex([x,.014,z],[0,1,0],shade)),true);

  // Keep the original wheelbase and the actual elliptical section from
  // the three-axis yard fit. Round the shoulder into a recessed steel rim.
  const segments=16,rx=.55*6.8/7.04,ry=.55*2.94/2.72;
  for(const axle of [2.45,1.05,-.95,-2.35])for(const side of [-1,1]) {
    const cx=(axle+.02)*6.8/7.04;
    const ring=(radius,depth,slope,paint)=>Array.from({length:segments},(_,i)=>{
      const a=2*Math.PI*i/segments,u=Math.cos(a),v=Math.sin(a);
      const outside=Math.sin(slope),radial=Math.cos(slope);
      return vertex([cx+rx*radius*u,ry*(1+radius*v),side*depth],
        [u*radial,v*radial*rx/ry,side*outside],paint);
    });
    const inner=ring(1,.926,0,tire),outer=ring(1,1.202,.19,tire);
    const shoulder=ring(.92,1.261,1.12,tire),bead=ring(.568,1.27,1.62,tire);
    const rim=ring(.568,1.27,1.62,tint(hub,1.37));
    const dish=ring(.42,1.232,1.81,tint(hub,.64)),boss=ring(.231,1.285,1.34,hub);
    join(inner,outer,side<0); join(outer,shoulder,side<0); join(shoulder,bead,side<0);
    join(rim,dish,side<0); join(dish,boss,side<0);
    cap(ring(1,.926,-Math.PI/2,tire),side>0);
    cap(boss,side<0);
  }
  // Replace the flat hexagons at the original hatch centres. A low
  // bevel catches the sun and a darker gasket separates lid from roof.
  for(const [x,y,z,r,paint] of [[1.55,1.95,-.62,.34,finish(48)],[-.35,2.48,.32,.27,finish(64)]]) {
    const lid=(size,h,gain)=>Array.from({length:16},(_,i)=>{
      const a=2*Math.PI*i/16;
      return vertex([(x+.02+r*size*Math.cos(a))*6.8/7.04,y*2.94/2.72+h,
        (z+r*size*Math.sin(a))*2.57/2.97],[0,1,0],tint(paint,gain));
    });
    const root=lid(1,0,.48),seal=lid(.9,.045,.68),top=lid(.8,.072,1.48);
    join(root,seal,true); join(seal,top,true); cap(top,true);
  }
  // Raised engine slats occupy the original hot rectangle, retaining
  // precisely its thermal and radar channels and leaving its border clear.
  const upper=tint(vent,1.72),lip=tint(vent,.58);
  for(let i=0;i<7;i++) {
    const x=1.102+i*.126;
    const profile=[[x,2.136],[x+.065,2.172],[x+.082,2.136]];
    for(const j of [0,1]) {
      const a=profile[j],b=profile[j+1],normal=[a[1]-b[1],b[0]-a[0],0];
      cap([[...a,.252],[...a,.912],[...b,.912],[...b,.252]]
        .map(p=>vertex(p,normal,j?lip:upper)));
    }
  }
  const header=Buffer.from(source.subarray(0,12)),faces=Buffer.alloc(4*indices.length);
  header.writeUInt32LE(vertices.length,4);
  header.writeUInt32LE(indices.length,8);
  indices.forEach((i,j)=>faces.writeUInt32LE(i,j*4));
  return Buffer.concat([header,...vertices,faces]);
}
