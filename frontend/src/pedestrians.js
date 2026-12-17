import * as THREE from 'three';

// A full stride moves a person 1.2 m. The pose belongs to the local
// scene only, with the same deformation in colour, depth and shadow.
export const strideLength=1.2;
export const pedestrianPose=/* glsl */ `
  vec2 wfRotateLimb(vec2 v, vec2 cs) {
    return vec2(cs.x*v.x - cs.y*v.y, cs.y*v.x + cs.x*v.y);
  }

  // wfStep is signed by side of the body. Lower legs follow a two-link
  // solution, keeping the sole stationary while the hip travels forward.
  void posePedestrian(inout vec3 pos, inout vec3 n, float stepId, float phase, float stride) {
    if (stride<=0.) return;
    const float limb=.415;
    const float piWalk=3.141592653589793;
    float wave=sin(phase), push=cos(phase);
    // A little opposing shoulder rotation follows the stride, fading
    // out above the hips so the planted foot does not move.
    float turn=.076*stride*push*smoothstep(.918,1.433,pos.y);
    vec2 twist=vec2(1.-.5*turn*turn,turn);
    float side=sign(stepId), part=abs(stepId);
    // Bend each arm in its local plane before turning the shoulders.
    // Rotating an already-offset elbow would pull the two hinges apart.
    if(part>3.5) {
      float angle=-.398*stride*side*push;
      vec2 shoulder=vec2(0.,1.424);
      if(part>4.5) {
        float elbow=.156*stride*(1.-.587*side*push);
        vec2 flex=vec2(cos(elbow),sin(elbow));
        vec2 joint=vec2(0.,1.134);
        pos.xy=joint+wfRotateLimb(pos.xy-joint,flex);
        n.xy=wfRotateLimb(n.xy,flex);
      }
      vec2 swing=vec2(cos(angle),sin(angle));
      pos.xy=shoulder+wfRotateLimb(pos.xy-shoulder,swing);
      n.xy=wfRotateLimb(n.xy,swing);
    }
    pos.xz=wfRotateLimb(pos.xz,twist);
    n.xz=wfRotateLimb(n.xz,twist);
    float dip=stride*stride*(.065-.056*wave*wave);
    pos.z+=.019*stride*wave*smoothstep(.104,.934,pos.y);
    if(part<.5 || part>3.5) {
      pos.y-=dip;
      return;
    }
    float u=mod(phase/piWalk+(side<0.?1.:0.),2.);
    float t=max(0.,u-1.);
    float x=.6*stride*(.5-u+2.*t*t*(3.-2.*t));
    float arch=sin(piWalk*t);
    float lift=.134*stride*arch*arch;
    vec2 foot=vec2(x,.104+lift);
    if(part>2.5) {
      float toe=-.41*stride*arch*arch*cos(piWalk*t);
      vec2 roll=vec2(cos(toe),sin(toe));
      pos.xy=foot+wfRotateLimb(pos.xy-vec2(0.,.104),roll);
      n.xy=wfRotateLimb(n.xy,roll);
      return;
    }
    vec2 hip=vec2(0.,.934-dip);
    vec2 axis=vec2(hip.y-foot.y,x);
    float d=length(axis), c=min(1.,d/(2.*limb));
    float s=sqrt(max(0.,1.-c*c));
    vec2 thigh=wfRotateLimb(axis,vec2(c,s))/d;
    if(abs(pos.y-.519)<.0001) {
      // Both pieces of the trouser leg end on the same cross section.
      // Turn that seam halfway with the bend and keep the fabric full
      // over the front of the knee, even as the heel comes up.
      vec2 knee=hip+limb*vec2(thigh.y,-thigh.x);
      float fold=1.+(pos.x>0. ? .72:-.11)*(1.-c);
      pos.xy=knee+axis*(pos.x*fold/d);
      n.xy=wfRotateLimb(n.xy,axis/d);
    } else if(part<1.5) {
      pos.xy=hip+wfRotateLimb(pos.xy-vec2(0.,.934),thigh);
      n.xy=wfRotateLimb(n.xy,thigh);
    } else {
      vec2 shin=wfRotateLimb(axis,vec2(c,-s))/d;
      pos.xy=foot+wfRotateLimb(pos.xy-vec2(0.,.104),shin);
      n.xy=wfRotateLimb(n.xy,shin);
    }
  }
`;


// [shirt, trousers, complexion, hair]. The two pale shirts can also
// take a separate per-instance colour in a crowd.
const outfits=[
  [0xf2f1e8,0x404f61,0xb57854,0x302825],
  [0xf2f1e8,0x524c42,0x915836,0x302826],
  [0x47718a,0x4b4744,0xc6885e,0x30231d],
  [0x97534a,0x353e4a,0xc08358,0x493c34],
  [0x717654,0x323839,0x895333,0x302623],
  [0xb7a580,0x3f5161,0xb16c48,0x44342a],
  [0xe68c24,0x3b4852,0x854c34,0x2d2926],
  [0xc2b82e,0x41565c,0xc38662,0x373332],
];
const models=new Map();

// Signed part labels are independent of the instance's phase. The bind
// pose stands on y=0, facing +X with its right shoulder on +Z.
export function pedestrianModel(variant=0) {
  const id=variant&7;
  if(models.has(id)) return models.get(id);
  const [shirt,trousers,skin,hair]=outfits[id];
  const work=id>=6, cap=id===1||id===3||work, slim=id===2||id===5;
  const points=[],colours=[],tones=[],labels=[],dye=[],indices=[];
  const colour=new THREE.Color();

  // Horizontal sections overlap at joints so a bent limb keeps its
  // silhouette. Tint and different materials still fit in one draw.
  function shape(code,n,rows,paint,wear=false,outline=null,caps='both') {
    const start=labels.length;
    for(let i=0;i<rows.length;i++) {
      const [x,y,z,a,b,shade=1,ink=paint]=rows[i];
      for(let j=0;j<n;j++) {
        const angle=2*Math.PI*j/n, u=Math.cos(angle), v=Math.sin(angle);
        const p=[x+a*u,y,z+b*v,1];
        if(outline) outline(p,i,u,v);
        colour.setHex(p[4]??ink).multiplyScalar(shade);
        points.push(p[0],p[1],p[2]);
        colours.push(colour.r*p[3],colour.g*p[3],colour.b*p[3]);
        tones.push(.23,ink===skin? .76:.61);
        labels.push(code);
        dye.push(+(wear&&ink===shirt));
        if(i) {
          const lo=start+(i-1)*n+j, next=start+(i-1)*n+(j+1)%n;
          indices.push(lo,lo+n,next,next,lo+n,next+n);
        }
      }
    }
    // Keep the end normals independent, especially under the brim and
    // at the thin hem of each sleeve.
    for(const edge of [start,start+(rows.length-1)*n]) {
      if(caps!=='both'&&caps!==(edge===start?'bottom':'top'))continue;
      const capStart=labels.length;
      for(let j=edge;j<edge+n;j++) {
        points.push(points[j*3],points[j*3+1],points[j*3+2]);
        colours.push(colours[j*3],colours[j*3+1],colours[j*3+2]);
        tones.push(tones[j*2],tones[j*2+1]);
        labels.push(code);
        dye.push(dye[j]);
      }
      for(let j=1;j<n-1;j++) {
        if(edge===start) indices.push(capStart,capStart+j,capStart+j+1);
        else indices.push(capStart,capStart+j+1,capStart+j);
      }
    }
  }
  // Sewn edges and tiny facial planes follow the body. Separate
  // normals at the edge of each ribbon keep it from rounding away.
  function ribbon(rows,paint,front=true) {
    colour.setHex(paint);
    const first=labels.length;
    for(const row of rows) {
      for(const p of row) {
        points.push(...p);
        colours.push(colour.r,colour.g,colour.b);
        tones.push(.23,.61);
        labels.push(0);
        dye.push(0);
      }
      if(labels.length-first<4) continue;
      const a=labels.length-4;
      if(front)indices.push(a,a+2,a+1,a+1,a+2,a+3);
      else indices.push(a,a+1,a+2,a+1,a+3,a+2);
    }
  }
  for(const side of [-1,1]) {
    const z=side*(slim? .103:.113), cuff=work? .087:slim? .068:.076;
    // A rounded toe and a dark heel under an overhanging trouser cuff.
    shape(3*side,8,[[.043,0,z,.139,.061,.42],[.043,.032,z,.144,.064],
      [.027,.073,z,.127,.058],[0,.129,z,.042,.038]],work?0x574539:0x333238,false,
      (p,i,u)=>{
        if(i===0) p[4]=0x242224;
        if(i===1) p[4]=work?0x41382d:0x282729;
        if(i===2) {
          p[1]-=.014*Math.max(0,u);
          p[3]*=1.35-.258*u;
        }
      },'bottom');
    const crease=(p,i,u,v)=>{p[3]*=1.-.186*Math.abs(v)-.073*Math.max(0,-u);};
    shape(2*side,6,[[0,.088,z,.044,.039,.57],[0,.118,z,cuff+.005,.072],
      [-.012,.316,z,.078,.074],[-.005,.412,z,.074,.069,.91],[0,.519,z,.077,.071,.95]],
      trousers,false,crease,'none');
    shape(side,6,[[0,.519,z,.077,.071,.95],[.003,.621,z,.084,.076],
      [0,.798,side*.096,slim? .094:.105,.091],[0,.942,side*.08,.062,.064,.79]],
      trousers,false,crease,'none');

    const arm=side*(slim? .212:.234), hand=.013*side;
    shape(5*side,6,[[.067+hand,.774,arm,.031,.021,.72],[.081+hand,.822,arm,.046,.034],
      [.068+hand,.873,arm,.043,.029],[.045,.916,arm,.033,.031,.85],
      [0,1.062,arm,.054,.049],[0,1.163,arm,.038,.036]],skin,false,
      (p,i,u,v)=>{
        if(i===2&&u>.42) {p[0]+=.016*u;p[2]-=.013*side;}
        p[3]*=1.-.224*Math.max(0,-side*v);
      },'bottom');
    const sleeve=work?0x343f47:shirt, hem=id===2||id===4?1.281:id===5?1.154:1.221;
    shape(4*side,6,[[0,1.086,arm,.042,.043],[0,hem,arm,.057,.051],
      [0,hem+.004,arm,.073,.064,.68,sleeve],[0,1.406,arm*.913,.08,.073,1,sleeve],
      [0,1.465,arm*.812,.064,.056,.96,sleeve],[0,1.483,arm*.721,.047,.031,.89,sleeve]],skin,true);
  }
  shape(0,8,[[0,.842,0,.049,.124,.65],[0,.928,0,.116,.174,.81],[0,1.035,0,.114,.149,.71]],
    trousers,false,null,'bottom');
  const tape=0xd8ddce;
  const waist=work?[
    [0,1.137,0,.137,.18],[0,1.14,0,.137,.18,1,tape],
    [0,1.19,0,.137,.18,1,tape],[0,1.193,0,.137,.18],
  ]:[[0,1.041,0,.139,.186],[.003,1.09,0,.133,slim? .158:.179,.86]];
  const coat=[[0,slim? .938:.958,0,.142,.196,.74],...waist,
    [.006,1.302,0,.134,slim? .167:.192],[0,1.425,0,.132,slim? .19:.211],
    [0,1.482,0,.105,.175],[0,1.511,0,.052,.053,.58]];
  shape(0,8,coat,shirt,true,(p,i,u,v)=>{
    if(i===coat.length-1) p[1]-=(slim? .055:.029)*Math.max(0,u);
    if(i===0) p[1]+=.008*v-.021*u*u;
    p[3]*=1.-.21*Math.abs(v);
  },'bottom');

  const bag=id===1||id===2;
  if(work||bag) {
    // Pack straps and the front and rear panels of a safety vest.
    const strap=work?tape:id===1?0x574335:0x373f4b;
    for(const face of work?[1,-1]:[1])for(const side of [-1,1]) {
      const rows=coat.slice(-5,-1).map(([x,y,z,a,b])=>
        [-1,1].map(edge=>{
          const f=side*.46+edge*(work? .112:.086);
          return [x+face*(.004+a*(1-.414*Math.abs(f))),y,z+b*f];
        }));
      ribbon(rows,strap,face>0);
    }
    for(const side of [-1,1]) {
      const bridge=(x,y)=>[-1,1].map(edge=>[x,y,.081*side+edge*(work? .019:.015)]);
      const strip=[bridge(.09,1.482),bridge(.007,1.51),bridge(-.091,1.482)];
      if(bag) strip.push(bridge(-.148,1.391));
      ribbon(strip,strap);
    }
    if(bag) {
      shape(0,6,[[-.143,1.009,0,.048,.096,.68],[-.171,1.056,0,.078,.133],
        [-.163,1.337,0,.071,.127],[-.133,1.414,0,.045,.081,.87]],strap);
      // A lighter welt across the outer pocket.
      for(const side of [-1,1]) {
        const lip=(x,y)=>[[x,y,0],[x+.023,y,side*.067]];
        ribbon([lip(-.251,1.174),lip(-.241,1.21)],0x636263,side<0);
      }
    }
  }

  if(!bag&&!work) {
    const thread=id===0?0xcfcfc7:id===3?0x784840:id===4?0x61674d:0x927e64;
    // Facing at the neckline, pocket welt, and three small buttons.
    ribbon([[[.139,1.294,-.008],[.139,1.294,.008]],
      [[.135,1.423,-.008],[.135,1.423,.008]],
      [[.109,1.474,-.008],[.109,1.474,.008]]],thread);
    ribbon([[[.124,1.311,.074],[.105,1.311,.131]],
      [[.123,1.324,.074],[.104,1.324,.131]]],thread);
    for(const y of [1.323,1.366,1.405]) {
      const x=.144-.034*(y-1.294);
      ribbon([[[x,y,-.004],[x,y,.004]],[[x,y+.008,-.004],[x,y+.008,.004]]],0xb7b8af);
    }
  }

  const headStart=labels.length;
  // Neck, jaw, cheekbones, brow and hair in the same continuous shell.
  const capSize=id===7? .119:.111;
  const longHair=id===2||id===5;
  const head=[[0,1.445,0,.061,.064,.53],[.003,1.542,0,.059,.059,.71],
    [.024,1.562,0,.073,.061,.81],[.013,1.623,0,.093,.081],
    [.002,1.667,0,.099,.084,.93],[0,1.688,0,.098,.087,.94],
    [0,1.701,0,.104,.093,1,hair],[-.011,1.759,0,.088,.081,1,hair],
    [-.02,1.786,0,.036,.035,.86,hair]];
  shape(0,10,head.slice(0,cap?7:9),skin,false,(p,i,u,v)=>{
    if(i===2) {
      p[1]+=.029*Math.max(0,-u);
      if(id===4||id===1) p[3]*=.54;
    }
    if(i===3) {
      p[0]+=.011*Math.max(0,u)**8;
      p[2]+=.005*v*v*v;
    }
    if(i===4) {
      p[3]*=.83-.24*Math.abs(v);
      p[0]-=.003*Math.max(0,u);
    }
    if(i===3&&Math.abs(v)>.8) {
      p[3]*=.81;
      if(u<0) {p[0]-=.006; p[2]+=.006*v;}
    }
    if(i>=3&&i<=5&&u<-.16 && !(i===3&&Math.abs(v)>.8)) p[4]=hair;
    if(cap&&i>=5) {p[0]*=.945; p[2]*=.925;}
    if(!cap&&i>=4&&i<=6) {
      p[1]-=(longHair? .05:.032)*Math.max(0,-u)*(i===4? .72:1);
      if(i>4) p[1]+=(longHair? .014:-.007)*v;
      if(i===6) {p[3]+=.13*v; p[1]+=.009*Math.max(0,u);}
    }
    if(!cap&&i===7) {
      p[2]+=.012*(id===4?1:-1);
      p[1]+=.01*Math.max(0,u)+.008*v;
      p[3]+=.13*v;
    }
  },cap?'none':'top');
  const darkEyes=id===0||id===3||id===6;
  if(darkEyes) {
    shape(0,work?6:8,[[.042,1.632,0,.075,.095,.62],[.04,1.664,0,.077,.093]],0x313e47,false,
      (p,i,u,v)=>{
        p[1]+=.012*(1-u)-.006*Math.abs(v);
        if(!i&&u===1) p[1]+=.015;
        if(u<-.15) p[1]+=(i?-1:1)*.013*Math.abs(u);
        if(i) p[3]*=1.29+.34*v;
        if(Math.abs(v)>.84) p[4]=0x29272a;
      });
  } else {
    // Taper the eyebrow and eyelid as they wrap around either temple.
    for(const side of [-1,1]) {
      const detail=(f,y,lift=.004)=>{
        const t=(y-1.623)/.044;
        const ridge=.117-.016*t, corner=.091-.009*t;
        return [ridge+(corner-ridge)*f+lift,y,.05*f*side];
      };
      ribbon([[detail(.294,1.639),detail(.813,1.64)],[detail(.382,1.645),detail(.722,1.648)]],
        0xa79382,side>0);
      ribbon([[detail(.467,1.639,.005),detail(.632,1.639,.005)],
        [detail(.45,1.646,.005),detail(.684,1.647,.005)]],0x302927,side>0);
      ribbon([[detail(.249,1.655),detail(.94,1.656)],[detail(.285,1.661),detail(.702,1.66)]],
        0x50392f,side>0);
    }
  }
  // The nose breaks the profile. The upper bridge sits between the
  // lenses and each lateral edge disappears into the cheek.
  for(const side of [-1,1]) {
    ribbon([[[.109,1.606,0],[.102,1.613,.018*side]],
      [[.124,1.618,0],[.11,1.618,.018*side]],[[.105,1.651,0],[.091,1.653,.012*side]]],
      skin,side>0);
  }
  ribbon([[[.108,1.589,-.018],[.108,1.59,.016]],[[.11,1.594,-.022],[.11,1.595,.022]]],
    id===4?0x392b24:0x82503f);
  if(cap) {
    const canvas=work?0xe8b530:id===1?0x405366:0x403c3a;
    shape(0,8,[[0,1.673,0,capSize,.098,.75],[0,1.727,0,capSize,.098],
      [-.006,1.765,0,.085,.076],[-.008,1.783,0,.037,.036]],canvas);
    const x=id===7? .023:.086;
    shape(0,8,[[x,1.673,0,.114,capSize,.63],[x,1.683,0,.114,capSize]],canvas,false,
      (p,i,u,v)=>{p[1]-=.012*v*v+.008*u;});
  } else if(longHair) {
    // A low knot or a short ponytail that falls clear of the collar.
    shape(0,7,id===2 ? [[-.105,1.577,0,.029,.034,.61],[-.113,1.637,0,.063,.067],
      [-.109,1.674,0,.041,.052]] : [[-.148,1.372,0,.019,.051,.7],
      [-.138,1.47,0,.035,.056],[-.113,1.608,0,.033,.031,.74],[-.082,1.679,0,.057,.069]],hair);
  }
  const yaw=[.04,-.17,.22,-.29,-.08,.13,-.23,.164][id], c=Math.cos(yaw), s=Math.sin(yaw);
  for(let i=headStart*3;i<points.length;i+=3) {
    const x=points[i], z=points[i+2];
    points[i]=x*c-z*s;
    points[i+2]=z*c+x*s;
  }
  const breadth=[.984,1.03,.929,1.014,1.073,.952,1.06,1.019][id];
  for(let i=2;i<points.length;i+=3) points[i]*=breadth;
  const g=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',points,3],['color',colours,3],['tone',tones,2],
    ['wfStep',labels,1],['wfShirt',dye,1]]) g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  g.setIndex(indices);
  g.computeVertexNormals();
  // Match the normals on both sides of each hinge. The two knee rings
  // must stay coincident when a trouser leg is bent.
  const normal=g.attributes.normal, axis=new THREE.Vector3();
  for(let i=0;i<labels.length;i++) {
    const code=labels[i], part=Math.abs(code), y=points[i*3+1];
    const elbow=(part===4||part===5)&&y>1.055&&y<1.156;
    if(!elbow&&!((part===1||part===2)&&y>.46&&y<.57))continue;
    const side=elbow?(slim? .212:.234):(slim? .103:.113);
    const x=points[i*3], z=points[i*3+2]-breadth*side*Math.sign(code);
    axis.fromBufferAttribute(normal,i);
    if(Math.abs(axis.y)>.7)continue;
    axis.set(x,elbow?axis.y*.018:0,z).normalize();
    normal.setXYZ(i,axis.x,axis.y,axis.z);
  }
  g.computeBoundingSphere();
  // Reserve room for the swinging arms when culled in the neutral pose.
  g.boundingSphere.radius+=.13;
  g.userData.shared=true;
  models.set(id,g);
  return g;
}
