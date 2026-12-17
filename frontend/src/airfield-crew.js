// Ground staff are built in metres facing +X. Their parts are merged
// into the existing vehicle draw when the stand is first assembled.
import * as THREE from 'three';
import {aircraftTone as tone, COAT} from './aircraft-finish.js';

const sides=[-1,1], tau=2*Math.PI;
const cloth=c=>tone(c,.23,.64,COAT.fabric), plastic=c=>tone(c,.37,.58,COAT.equipment);
const boots=cloth(0x715539), sole=tone(0x312b26,.3,.55,COAT.rubber);
const gloves=cloth(0x31363a), black=plastic(0x212529), frame=plastic(0x414644);
const highlights=cloth(0xe2dfd0), yellow=plastic(0xe0a222);
const visor=tone(0x223342,.36,.48,COAT.glass);
const mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);

// Closed elliptical sections along a limb, or horizontal sections through
// the body. Each section supplies a centre, two radii and a shadow tint.
// The end discs have separate vertices for a crease at each hem or cuff.
function tailor(put) {
  function loft(paint,rows,n=10,{bent=false,across=false,shape}={}) {
    const pos=[],index=[],shade=[];
    const tangent=new THREE.Vector3(0,1,0), a=new THREE.Vector3(), b=new THREE.Vector3();
    for(let i=0;i<rows.length;i++) {
      const [x,y,z,r,w=r,tint=1]=rows[i];
      if(bent) tangent.fromArray(rows[Math.min(i+1,rows.length-1)])
        .sub(a.fromArray(rows[Math.max(i-1,0)])).normalize();
      a.set(tangent.y,-tangent.x,0);
      if(across || a.lengthSq()<1e-6) a.set(1,0,0);
      a.normalize();
      b.crossVectors(a,tangent);
      for(let j=0;j<n;j++) {
        const angle=tau*j/n, c=Math.cos(angle), s=Math.sin(angle), u=r*c, v=w*s;
        const p=[x+a.x*u+b.x*v,y+a.y*u+b.y*v,z+b.z*v,tint];
        if(shape) shape(p,i,c,s);
        pos.push(p[0],p[1],p[2]);
        shade.push(p[3]);
        if(i) {
          const lo=(i-1)*n+j, next=(i-1)*n+(j+1)%n;
          index.push(lo,lo+n,next,next,lo+n,next+n);
        }
      }
    }
    for(const start of [0,(rows.length-1)*n]) {
      const cap=shade.length;
      pos.push(...pos.slice(start*3,(start+n)*3));
      shade.push(...shade.slice(start,start+n));
      for(let j=1;j<n-1;j++) {
        if(start) index.push(cap,cap+j+1,cap+j);
        else index.push(cap,cap+j,cap+j+1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('shade',new THREE.Float32BufferAttribute(shade,1));
    g.setIndex(index);
    g.computeVertexNormals();
    put(g,paint);
  }
  const bead=(paint,x,y,z,u,h,v,n=8)=>{
    put(new THREE.SphereGeometry(1,n,6).scale(u,h,v).translate(x,y,z),paint);
  };
  return {loft,bead,put};
}

function trousers({loft,put},s,fabric,folds,elevated) {
  const x=s*(elevated ? .142 : .093), z=s*.146;
  const row=(u,h,l,b,shade=1)=>[u,h,z,l,b,shade];
  loft(sole,[row(x+.033,0,.144,.068,.54),row(x+.033,.012,.153,.071),
    row(x+.033,.034,.154,.072)],12);
  loft(boots,[row(x+.033,.033,.152,.071,.75),row(x+.036,.063,.151,.072),
    row(x+.028,.086,.132,.065),row(x+.006,.117,.088,.061),
    row(x,.15,.073,.059,.77),row(x,.207,.069,.058,.49)],12);
  // A raised tongue and five laces on the slope above the toe.
  loft(boots,[[x+.1,.089,z,.035,.044],[x+.08,.118,z,.024,.042],
    [x+.065,.157,z,.014,.038],[x+.063,.184,z,.012,.036,.68]],12);
  for(let i=0;i<5;i++) {
    const h=.105+i*.014, lift=i%2 ? .005 : -.005;
    const d=[.119,.104,.095,.086,.079][i], slope=i<2 ? 1.09 : .62;
    const lace=new THREE.BoxGeometry(.006,.005,1,1,1,3), p=lace.attributes.position;
    for(let j=0;j<p.count;j++) {
      const q=p.getZ(j)*2, y=p.getY(j)+lift*q;
      p.setXYZ(j,x+d-slope*y+p.getX(j)-.017*q*q,h+y,z+.034*q);
    }
    lace.computeVertexNormals();
    put(lace,sole);
  }
  // Bloused ankles, folded knees and the gathered cloth above the hip.
  const knee=x*.52+.048, thigh=x*.326;
  loft(fabric,[row(x,.167,.074,.061,.54),row(x,.182,.079,.07),row(x,.19,.075,.066,.7),
    row(x-.004,.215,.085,.077),row(x,.235,.079,.072,.86),row(x-.005,.327,.08,.072),
    [knee-.016,.444,s*.13,.071,.069,.82],[knee,.474,s*.128,.078,.071],
    [knee+.004,.501,s*.127,.076,.071,.81],[knee+.006,.524,s*.127,.082,.078],
    [knee-.008,.561,s*.123,.081,.081],[thigh,.736,s*.112,.104,.089],
    [x*.154,.856,s*.104,.112,.103,.87],[.001,.95,s*.088,.106,.094,.75]],
    10,{shape(p,i,c,q) {
      if(i>1 && i<11) p[1]+=(i===2? .003:.008)*(i%2?c:q);
      p[3]*=1-.22*Math.max(0,-s*q);
    }});
  // The cargo pockets follow the thigh, including the folded flap.
  const pocket=(h,w,d,k)=>[thigh,h,s*(.201+(h-.696)*.049),w,d,k];
  loft(folds,[pocket(.617,.057,.014,.76),pocket(.635,.068,.024),
    pocket(.724,.069,.021,.93),pocket(.768,.063,.015,.65)],8);
  loft(fabric,[pocket(.714,.07,.03,.75),pocket(.721,.073,.029),pocket(.764,.066,.022)],8);
}

function jacket({loft,bead},tilt,check,fabric,folds) {
  loft(fabric,[[0,.832,0,.072,.114],[0,.903,0,.128,.192],[.005,.951,0,.138,.185],
    [0,1.049,0,.128,.157,.63]],12);
  loft(sole,[[.005,.966,0,.141,.193],[.005,1.012,0,.143,.19]],12);
  bead(frame,.146,.986,0,.008,.023,.055);
  // Stretch the front with the torso. Matching sections let the tape
  // follow the waist as the figure leans over the wheeled worktop.
  const coat=check?cloth(0xe58a20):fabric;
  const zip=y=>THREE.MathUtils.clamp((y-.994)*2,0,1)*tilt;
  const row=(y,d,w,f=1)=>[zip(y),y,0,d,w,f];
  const body=[row(1,.153,.201,.73),row(1.021,.157,.198),row(1.044,.152,.188,.81),
    row(1.064,.155,.19),row(1.095,.149,.187,.97),row(1.126,.143,.182),
    row(1.167,.141,.18),row(1.197,.14,.183),row(1.269,.15,.194),
    row(1.34,.151,.204),row(1.422,.137,.222),row(1.463,.121,.221),
    row(1.491,.111,.179),row(1.519,.085,.094,.68)];
  loft(coat,body,16,{shape(p,i,c,q) {
    // Puckering at the waist gives way to a firm shoulder seam.
    if(i>0 && i<4) p[1]+=(i===2? .009:-.007)*c*q;
    p[3]*=1-.23*Math.abs(q)**6;
  }});
  if(check) {
    for(const i of [4,6]) loft(highlights,body.slice(i,i+2).map(([x,y,z,r,w])=>[x,y,z,r+.002,w+.002]),16);
  }
  // A flat breast pocket on the work shirts. The front edge follows
  // the shirt all the way around the outside corners.
  if(!check) for(const s of sides) {
    const flap=[[1.264,.038,.012,.84],[1.281,.046,.014,1],[1.357,.046,.012,.89],
      [1.366,.047,.013,.63],[1.369,.047,.019,.96],[1.404,.045,.009,1]];
    const rows=flap.map(([y,w,d,t])=>[zip(y),y,s*.082,d,w,t]);
    loft(fabric,rows,12,{shape(p,i) {
      const t=(flap[i][0]-1.27)/.14;
      p[0]+=(.151-.011*t*t)*Math.sqrt(1-(p[2]/(.194+.024*t))**2);
    }});
  }
  // Front zip, storm flap and the standing collar.
  const front=body.slice(3).map(([x,y,z,r])=>[x+r+.002,y,z,.006,.013]);
  loft(folds,front,6);
  loft(check?fabric:folds,[[tilt,1.468,0,.093,.096,.68],[tilt,1.518,0,.085,.094],
    [tilt,1.55,0,.079,.084]],12,{shape(p,i,c) {p[1]-=.04*Math.max(0,c)**3;}});
}

function sleeve({loft},s,tilt,check,reach,fabric,folds) {
  const shoulder=[tilt*.86,1.418,s*.188];
  const wrist=check?[.531,1.104,.179*s]:reach?[.358,reach-.151,.194]:
    [.104+s*.031,.93+s*.013,s*.257];
  const elbow=check?[.294,1.164,s*.281]:reach?
    [reach>1.9? .267:.243,reach>1.9?1.605:1.403,.29]:[s*.036,1.158,s*.282];
  const row=(u,r,t=1)=>[...u,r,r,t];
  const upper=(f,r,t)=>row(mix(shoulder,elbow,f),r,t);
  const lower=(f,r,t)=>row(mix(elbow,wrist,f),r,t);
  // Bias folds lie on either side of the elbow. Omit a tight fold in
  // the raised, bent sleeve so the inside of the joint stays convex.
  const path=[upper(-.198,.023,.76),upper(-.095,.066),upper(.051,.083),
    upper(.227,.084),upper(.36,.077,.9),upper(.456,.078),upper(.632,.074)];
  if(!check && !reach) {
    path.push(upper(.81,.068,.86),upper(.897,.071),
      row(mix(mix(shoulder,elbow,.949),mix(elbow,wrist,.051),.5),.073),
      lower(.125,.069,.94));
  } else path.push(upper(1,.072));
  path.push(lower(.33,.069),lower(.449,.071),lower(.591,.066,.86),
    lower(.69,.066),lower(.825,.058),lower(.916,.057,.88),lower(.97,.046));
  loft(fabric,path,10,{bent:true});
  loft(folds,[lower(.872,.058,.88),lower(.906,.057),lower(1.022,.047)],10,{bent:true});
  return wrist;
}

function glove({loft},s,wrist,check,reach) {
  // The four fingers and thumb have distinct tips and an overlapping
  // palm. Each hand is posed at the local board or connector, including
  // the shorter reach on the two high-altitude aircraft.
  const palm=check?[.599,1.092,.165*s]:reach?[.389,reach-.079,.211]:
    [wrist[0]+.022,wrist[1]-.074,wrist[2]-.011*s];
  const along=(f,d,w,tint=1)=>[...mix(wrist,palm,f),d,w,tint];
  loft(gloves,[along(-.17,.03,.037,.54),along(.18,.035,.04),along(.73,.032,.049),
    along(1.094,.029,.048),along(1.298,.021,.039)],10,{bent:true});
  for(let j=0;j<4;j++) {
    const f=1-Math.abs(j-1)*.119, d=(j-1.5)*.021;
    let base,knuckle,tip;
    if(check) {
      base=[palm[0]+.011,1.084,palm[2]+s*d];
      knuckle=[palm[0]+f*.051,1.079,palm[2]+s*d*1.08-.012*s];
      tip=[palm[0]+f*.085,1.067,palm[2]+s*d*1.136-.023*s];
    } else if(reach) {
      base=[palm[0]+d,reach-.059,.218];
      knuckle=[.391+d,reach-.017,.226];
      tip=[.391+d,reach+.022,.221];
    } else {
      base=[palm[0]+d,palm[1]-.013,palm[2]];
      knuckle=[palm[0]+d+.006,palm[1]-f*.054,palm[2]-.008*s];
      tip=[palm[0]+d-.003,palm[1]-f*.079,palm[2]-.029*s];
    }
    loft(gloves,[[...base,.014],[...knuckle,.012],[...tip,.009]],6,{bent:true});
  }
  const thumb=check?[[.564,1.088,.135*s],[.595,1.082,.109*s],[.628,1.075,.096*s]]:
    reach?[[.383,reach-.087,.187],[.389,reach-.074,.154],[.385,reach-.056,.126]]:
    [[palm[0]+.016,palm[1]+.03,palm[2]-.021*s],[palm[0]+.047,palm[1],palm[2]-.03*s],
      [palm[0]+.05,palm[1]-.037,palm[2]-.039*s]];
  loft(gloves,thumb.map((p,i)=>[...p,.02-i*.004]),7,{bent:true});
}

function head(body,tilt,check,reach,cap) {
  const skin=tone(check?0xa66949:reach?0x956044:0xbd8565,.21,.76,COAT.skin);
  const x=tilt+(check? .102:.028), y=check?1.617:1.658;
  body.loft(skin,[[tilt,1.444,0,.066,.064,.61],[tilt+.014,1.53,0,.064,.061,.81],
    [x-.027,y-.016,0,.065,.061,.61]],12);
  // Pose the entire head in one frame. The glasses, ear cups, visor
  // and cap move together as the worker looks towards their task.
  const pitch=check?-.43:reach?(reach>1.9? .275:.052):-.081;
  const transform=new THREE.Matrix4().makeRotationFromEuler(
    new THREE.Euler(0,check?-.063:reach?-.22:.293,pitch,'YXZ')).scale(new THREE.Vector3(.945,.935,.939)).setPosition(x,y,0);
  const {loft,bead}=tailor((g,paint)=>body.put(g.applyMatrix4(transform),paint));
  const features=[[.054,-.111,0,.035,.032,.67],[.027,-.101,0,.07,.056,.89],
    [.018,-.086,0,.078,.07,.95],[.014,-.078,0,.082,.075,.9],
    [.013,-.072,0,.084,.076,.97],[.012,-.069,0,.085,.077,.97],
    [.012,-.066,0,.086,.078,.97],[.008,-.057,0,.091,.078,.92],
    [.005,-.049,0,.093,.08,.85],[.005,-.042,0,.094,.081,.99],
    [.004,-.034,0,.093,.082],[.003,-.018,0,.091,.083,.96],
    [0,.001,0,.096,.082,.85],[0,.027,0,.102,.085,.8],
    [0,.064,0,.096,.081,.63],[0,.096,0,.07,.064]];
  const profile=[.005,.006,.003,.002,.005,.004,.006,.002,.009,.026,.028,.021,.012,.004,0,0];
  loft(skin,features,36,{shape(p,i,c) {
    // Sculpt the brow, bridge and chin in the same surface. The narrow
    // crease at the mouth follows the jaw under the cheekbones.
    const front=Math.max(c,0), centre=front**29;
    p[0]+=profile[i]*front**(i<7?22:34);
    if(i===5) p[3]*=1-.71*centre;
    if(i===8) p[3]*=1-.29*centre;
    p[3]*=.8+.2*front;
  }});
  loft(cloth(check||reach?0x2f2925:0x4d392c),[[-.055,-.069,0,.018,.04],
    [-.044,-.044,0,.049,.072],[-.041,-.019,0,.064,.084],
    [-.033,.027,0,.079,.083],[-.027,.051,0,.074,.079]],16);
  // The outer edges of the lenses wrap around the temples. Keep the
  // inner corners up off the cheek and the lower edge below the eye.
  for(const s of sides) {
    const lens=new THREE.BoxGeometry(1,1,1,1,3,8), p=lens.attributes.position;
    for(let i=0;i<p.count;i++) {
      const u=p.getY(i)+.5, q=p.getZ(i)*s+.5;
      const v=q+.114*(1-u)**3*(1-2*q)**3;
      const z=.006+.082*v, y=.016+v*.009-(1-u)*(.026+.019*Math.sin(Math.PI*v)**.66);
      p.setXYZ(i,.118-.055*v*v-.004*(1-u)**2+.005*p.getX(i),y,s*z);
    }
    lens.computeVertexNormals();
    body.put(lens.applyMatrix4(transform),visor);
  }
  const bridge=new THREE.BoxGeometry(.011,.009,.028).translate(.116,.015,0);
  body.put(bridge.applyMatrix4(transform),black);
  for(const s of sides) {
    const temple=new THREE.BoxGeometry(.071,.011,.008).translate(.036,.018,s*.088);
    body.put(temple.applyMatrix4(transform),black);
  }
  loft(cap,[[0,.035,0,.107,.094,.73],[0,.047,0,.115,.101],
    [.001,.063,0,.112,.099,.86],[.003,.098,0,.105,.092],
    [-.003,.126,0,.095,.086],[-.008,.143,0,.059,.059],[-.009,.149,0,.025,.024]],16);
  // A curved brim with a deep roll at each side and a tapered edge.
  const brim=new THREE.BoxGeometry(1,1,1,1,1,14), points=brim.attributes.position;
  for(let i=0;i<points.count;i++) {
    const z=points.getZ(i)*2, edge=points.getX(i)+.5;
    const x=.056+edge*(.144-.049*z**4);
    points.setXYZ(i,x,.061-(x-.056)*.1-.028*z*z+points.getY(i)*.009,z*.09);
  }
  brim.computeVertexNormals();
  body.put(brim.applyMatrix4(transform),cap);
  for(const s of sides) {
    const cup=(d,r,h,t=1)=>[-.017,-.004,d*s*.926,r*.91,h*.926,t];
    loft(black,[cup(.069,.047,.062,.67),cup(.086,.057,.076),
      cup(.113,.058,.075),cup(.125,.05,.065,.8)],14,{bent:true});
    loft(check?yellow:plastic(reach?0x4c5153:0x616847),[cup(.116,.049,.063,.64),
      cup(.135,.047,.061),cup(.147,.039,.05),cup(.149,.032,.042)],14,{bent:true});
    bead(frame,-.017,.019,.135*s,.013,.021,.008);
  }
  const band=Array.from({length:17},(_,i)=>{
    const a=i*Math.PI/16;
    return [-.131*Math.cos(a),.015+.138*Math.sin(a)];
  });
  loft(black,band.map(([z,y])=>[-.017,y,z,.021,.008]),8,{bent:true,across:true});
}

export function technician({part,box},role,connectorHeight=0) {
  const reach=role==='reach'?connectorHeight:0;
  const check=role==='check', tilt=check? .19:.043;
  const fabric=cloth(check?0x657567:reach?0x9b9479:0xb1a27f);
  const folds=cloth(check?0x46534d:reach?0x76735f:0x8e7957);
  const body=tailor(part);
  for(const s of sides) trousers(body,s,fabric,folds,reach);
  jacket(body,tilt,check,fabric,folds);
  if(check) {
    const paper=tone(0xe7e8e3,.9,.52), steel=tone(0x8a9096,.95,.58,COAT.alloy);
    box(.733,1.044,0,.291,.021,.412,plastic(0x3d566e));
    box(.725,1.056,0,.262,.004,.378,paper);
    box(.859,1.062,0,.049,.012,.127,steel);
    for(let i=0;i<7;i++) box(.644+.021*i,1.059,.026,.005,.002,.262,steel);
  }
  for(const s of sides) {
    const raised=s===1?reach:0;
    const wrist=sleeve(body,s,tilt,check,raised,fabric,folds);
    glove(body,s,wrist,check,raised);
  }
  head(body,tilt,check,reach,folds);
}
