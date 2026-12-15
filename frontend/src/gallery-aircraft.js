import * as THREE from 'three';
import {applyLacquer} from './lacquer.js';

// Unarmed gallery models in arbitrary scene units, nose along +Z and port
// on +X. "cloud" follows the MQ-9A Reaper (20 m span, 11 m long); "mist" and
// "dusk" follow the MQ-4C Triton and RQ-4B Global Hawk (39.9 m span, 14.5 m
// long), so their span is 2.75 times their length. All shaping, inlays and
// paint are visual only. Nothing here is used by the simulation.
const tau=2*Math.PI, sides=[-1,1], lerp=THREE.MathUtils.lerp;
const ice=0xe1e4e5, chalk=0xc9caca, pewter=0x9ca4ab, shadow=0x626a72;
const charcoal=0x303843, seaGrey=0x98a2a9, aluminum=0xbec6ca;
const ink=0x19242e, rubber=0x242627;

function paintedBatch(){
  const points=[],rgb=[],triangles=[],smooth=[];
  const shade=new THREE.Color();
  function vertex(p,color,gain=1){
    points.push(...p);shade.set(color).multiplyScalar(gain);
    rgb.push(shade.r,shade.g,shade.b);
    return points.length/3-1;
  }
  // Build a skin from closed loops. Separate rings keep the colour breaks
  // crisp across the topcoat, belt line and lower colour.
  function lathe(rows,n,fn,reverse=false){
    const start=points.length/3;
    rows.forEach((r,i)=>{
      for(let j=0;j<n;j++){
        const [point,color,gain]=fn(r,tau*j/n,i,j);
        vertex(point,color,gain);
        if(!i)continue;
        const a=start+n*(i-1)+j,b=start+n*(i-1)+(j+1)%n;
        if(reverse)triangles.push(a,a+n,b,b,a+n,b+n);
        else triangles.push(a,b,a+n,b,b+n,a+n);
      }
    });
  }
  function add(shape,color,p,axis,scale){
    const start=points.length/3;
    if(scale)shape.scale(...scale);
    if(axis)shape.applyQuaternion(axis);
    shape.translate(...p);
    const {position,normal}=shape.attributes;
    // Preserve continuous normals across the UV split of rounded pieces.
    smooth.push([start,normal.array]);
    for(let i=0;i<position.count;i++)vertex([position.getX(i),position.getY(i),position.getZ(i)],color);
    for(const i of shape.index.array)triangles.push(start+i);
    shape.dispose();
  }
  function ball(color,p,radii){
    add(new THREE.SphereGeometry(1,24,13),color,p,null,radii);
  }
  function rod(color,a,b,r,tip=r){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),axis=B.clone().sub(A);
    const turn=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize());
    add(new THREE.CylinderGeometry(tip,r,axis.length(),r>.014?32:14),color,A.lerp(B,.5).toArray(),turn);
  }
  function render(root,name,tint=0xffffff){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(triangles);geo.computeVertexNormals();
    for(const [start,normals] of smooth)geo.attributes.normal.array.set(normals,start*3);
    const trim=name==='trim-inlays';
    const mat=new THREE.MeshStandardMaterial({color:tint,metalness:trim ? .18 : .045,roughness:trim ? .48 : .62,
      vertexColors:true,side:THREE.DoubleSide});
    applyLacquer(mat);
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);return mesh;
  }
  return {lathe,ball,rod,render,add};
}

function samples(rows,n){
  // Interpolate a hand-drawn outline without overshooting narrow radii.
  const result=[];
  for(let i=0;i<rows.length-1;i++){
    for(let j=0;j<n;j++){
      const t=j/n;
      result.push(rows[i].map((v,k)=>{
        const w=rows[i+1][k];
        const a=v-(rows[i-1]?.[k]??v), b=w-v, c=(rows[i+2]?.[k]??w)-w;
        const slope=(x,y)=>x*y<=0?0:2*x*y/(x+y);
        return lerp(v,w,t*t*(3-2*t))+t*(1-t)*((1-t)*slope(a,b)-t*slope(b,c));
      }));
    }
  }
  result.push(rows.at(-1));
  return result;
}

export function galleryAircraft(style,id){
  const dusk=style==='dusk', marine=style==='mist'||dusk;
  const root=new THREE.Group();root.name='blue-miniature';
  const skin=paintedBatch(),wing=paintedBatch(),trim=paintedBatch();
  const upper=dusk?0xb7c1c8:marine?ice:chalk, belly=dusk?0x75838e:marine?seaGrey:0x8e969b;
  // The lacquer shader supplies the fine panel joins on the continuous skin.
  function shell(profile,top,base){
    const steps=samples(profile,5);
    skin.lathe(steps,64,([z,w,y,a,b],angle)=>{
      const h=Math.sin(angle);
      const p=[w*Math.cos(angle),y+h*(h<0?b:a),z];
      const c=h<-.01?base:top;
      return [p,c,1-.045*Math.exp(-Math.abs(h)*7)];
    });
  }
  if(marine){
    // A slender fuselage under a bulbous satellite-antenna fairing. The
    // Triton's nose is a little finer and its belly a little deeper.
    shell(dusk ? [
      [-.905,.001,.03,.002,.002],[-.87,.03,.03,.03,.028],[-.68,.062,.02,.06,.05],
      [-.4,.082,.01,.075,.075],[-.1,.092,.004,.082,.088],[.15,.096,.004,.088,.094],
      [.33,.098,.006,.1,.098],[.47,.102,.01,.135,.1],[.6,.106,.012,.166,.102],
      [.69,.104,.012,.164,.1],[.77,.094,.011,.142,.094],[.83,.072,.008,.098,.076],
      [.865,.04,.006,.05,.044],[.88,.001,.006,.001,.002]
    ] : [[-.905,.002,.03,.002,.003],[-.86,.036,.026,.034,.032],[-.66,.066,.016,.062,.052],
      [-.36,.088,.008,.08,.08],[.1,.098,.004,.088,.098],[.32,.102,.008,.1,.106],
      [.48,.106,.012,.14,.11],[.6,.108,.014,.168,.112],[.7,.104,.013,.16,.106],
      [.78,.09,.01,.128,.094],[.84,.062,.008,.078,.07],[.87,.03,.008,.034,.036],
      [.885,.001,.01,.001,.002]],upper,belly);
    // Dorsal engine nacelle: intake above the wing, jet pipe at the tail.
    shell(dusk ? [
      [-.925,.003,.135,.003,.003],[-.905,.052,.136,.05,.048],[-.84,.066,.134,.068,.064],
      [-.7,.078,.13,.08,.08],[-.52,.082,.128,.084,.08],[-.38,.078,.13,.076,.07],
      [-.315,.074,.13,.07,.06],[-.305,.002,.132,.002,.002]
    ] : [[-.92,.004,.136,.004,.003],[-.9,.054,.138,.05,.048],[-.83,.07,.136,.07,.064],
      [-.68,.082,.132,.084,.082],[-.5,.085,.13,.086,.082],[-.37,.08,.132,.078,.07],
      [-.31,.076,.132,.072,.06],[-.3,.002,.134,.002,.002]],dusk?0x9baab5:0xd3d7d8,pewter);
    trim.ball(ink,[0,.133,dusk?-.308:-.303],[.066,.06,.01]);
    trim.ball(charcoal,[0,.134,dusk?-.3:-.295],[.054,.047,.007]);
    if(dusk){
      // Rounded concentric inlays tuck into the ends of the dorsal fairing.
      for(const [z,y,r] of [[-.305,.132,.068],[-.908,.136,.048]]){
        trim.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([offset,k],a,i)=>
          [[r*k*Math.cos(a),y+.88*r*k*Math.sin(a),z+offset*Math.sign(z+.6)],i===0?shadow:i===3?ink:aluminum]);
      }
      trim.ball(ink,[0,.136,-.909],[.043,.038,.006]);
      // Block 40: the long ventral fairing of the surveillance radar.
      skin.ball(belly,[0,-.086,.2],[.052,.034,.27]);
    }else{
      trim.ball(0x47535f,[0,.137,-.9],[.047,.043,.014]);
      trim.ball(ink,[0,.137,-.908],[.037,.035,.009]);
      // The Triton's belly radome and the sensor turret under its chin.
      skin.ball(0xd9dcdc,[0,-.094,.27],[.088,.05,.104]);
      trim.rod(pewter,[0,-.07,.735],[0,-.098,.735],.02);
      trim.ball(charcoal,[0,-.106,.735],[.03,.03,.03]);
      trim.ball(ink,[0,-.112,.752],[.018,.018,.016]);
    }
    // Blade aerials along the spine.
    for(const z of dusk?[.2,-.05]:[.26,.02,-.16])trim.rod(shadow,[0,.082,z],[0,.118,z-.022],.006,.003);
  }else{
    shell([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],
      [-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],
      [.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],
      [.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],
      [1.134,.002,.011,.002,.003]],upper,belly);
    trim.ball(0x4e5860,[0,.124,-.765],[.053,.031,.146]);
    trim.ball(0x85919a,[0,.141,-.703],[.051,.029,.123]);
    trim.rod(ink,[0,.027,-1.076],[0,.027,-1.18],.048,.031);
    trim.ball(0xb7b6b0,[0,.027,-1.171],[.049,.049,.083]);
    trim.rod(0x747875,[0,.012,1.08],[0,.012,1.216],.005,.0016);
    // Sensor turret under the chin, with its window looking ahead and down.
    trim.rod(pewter,[0,-.085,.8],[0,-.112,.8],.03);
    trim.ball(charcoal,[0,-.135,.8],[.05,.05,.05]);
    trim.ball(ink,[0,-.146,.826],[.031,.031,.028]);
    // Blade aerials on the spine and under the belly.
    for(const z of [.36,.05,-.3])trim.rod(shadow,[0,.079,z],[0,.118,z-.024],.006,.003);
    trim.rod(shadow,[0,-.078,.3],[0,-.112,.28],.006,.003);
  }

  // Cambered, continuously tapering surfaces with a dark, narrow joint along
  // the trailing inlay. A pair of extra points prevents rounded paint breaks.
  const ring=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],
    [.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],
    [.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],
    [.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];
  // `cuts` are the spanwise ends of the flaps and ailerons: a narrow dark
  // gap across the trailing strip, between two unmarked rows on each side.
  function plane(rows,side,rot,base,cuts=[]){
    const cos=Math.cos(rot),sin=Math.sin(rot);
    const gap=.004;
    const at=d=>{
      const k=Math.max(1,rows.findIndex(r=>r[0]>=d));
      const p=rows[k-1],q=rows[k],t=(d-p[0])/(q[0]-p[0]);
      return p.map((v,n)=>lerp(v,q[n],t));
    };
    const marked=rows.filter(r=>cuts.every(d=>Math.abs(r[0]-d)>2.5*gap)).map(r=>[...r,0]);
    for(const d of cuts)marked.push([...at(d-2*gap),0],[...at(d-gap),1],[...at(d+gap),1],[...at(d+2*gap),0]);
    marked.sort((p,q)=>p[0]-q[0]);
    wing.lathe(marked,ring.length,([d,y,a,b,h,cut],_,i,j)=>{
      const [u,v]=ring[j];
      const joint=(j===5||j===21)&&i>2;
      const gain=(i<2 ? .9:1)*(joint ? .73:cut&&(j<5||j>21) ? .6:j<5 ? .94:1);
      return [[side*(d*cos-h*v*sin),y+d*sin+h*v*cos,lerp(a,b,u)],base,gain];
    },side<0);
  }
  for(const side of sides){
    // Reaper: a straight, tapered wing set low on the fuselage. Global Hawk
    // and Triton: a very long thin wing with about six degrees of sweep.
    const shape=dusk?
      [[.04,-.052,-.115,.17,.034],[.2,-.054,-.112,.15,.03],[.6,-.05,-.118,.112,.024],
       [1.3,-.026,-.135,.04,.018],[2.1,.03,-.155,-.045,.011],[2.4,.06,-.162,-.078,.008],
       [2.44,.066,-.155,-.09,.005],[2.452,.068,-.14,-.105,.002]]:
      marine?
      [[.04,-.058,-.13,.18,.04],[.2,-.06,-.126,.158,.034],[.6,-.055,-.13,.118,.027],
       [1.3,-.03,-.146,.044,.02],[2.1,.024,-.166,-.042,.013],[2.4,.05,-.172,-.074,.009],
       [2.44,.056,-.165,-.088,.006],[2.452,.058,-.15,-.104,.002]]:
      [[.03,-.018,-.233,.177,.043],[.194,-.006,-.203,.144,.035],[.765,.014,-.156,.126,.024],
       [1.55,.048,-.118,.106,.017],[2.04,.084,-.089,.083,.012],[2.09,.091,-.08,.065,.008],[2.099,.092,-.018,-.012,.001]];
    plane(samples(shape,5),side,0,upper,marine?[.33,1.02,1.08,2.3]:[.26,.98,1.04,1.96]);
    // Ruddervators: a V of about fifty degrees on the Global Hawk and
    // Triton, and the upper pair of the Reaper's Y-tail.
    const tail=dusk?
      [[.02,.03,-.86,-.665,.022],[.12,.03,-.875,-.7,.018],[.36,.03,-.915,-.79,.011],
       [.44,.03,-.928,-.825,.007],[.447,.03,-.922,-.832,.002]]:
      marine?
      [[.02,.03,-.855,-.65,.024],[.13,.03,-.872,-.69,.019],[.37,.03,-.912,-.785,.012],
        [.45,.03,-.925,-.82,.008],[.457,.03,-.918,-.828,.002]]:
      [[.032,0,-1.041,-.686,.021],[.14,0,-1.05,-.72,.018],[.44,.013,-1.07,-.852,.011],
        [.535,.019,-1.078,-.905,.008],[.542,.019,-1.074,-.908,.002]];
    plane(samples(tail,4),side,dusk ? .87 : marine ? .87 : .76,upper,[dusk||marine ? .09 : .1]);
    // Wing-root fairing, then the port (red) and starboard (green) lenses.
    trim.ball(marine?pewter:0xb4b7b7,[(marine?.088:.1)*side,marine?-.056:-.012,marine?.02:-.05],
      marine?[.05,.036,.2]:[.04,.032,.21]);
    const lens=side>0?0x775755:0x526964;
    if(!marine)trim.ball(lens,[side*2.082,.091,.015],[.014,.009,.022]);
    else trim.ball(lens,[side*2.44,dusk ? .067:.057,dusk?-.122:-.127],[.011,.008,.017]);
  }
  if(!marine){
    // The graphic below the tail is its own solid surface, without a box seam.
    plane(samples([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],
      [.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,shadow);
    const fan=paintedBatch();
    for(let j=0;j<3;j++){
      const angle=tau*j/3;
      const p=(u,v,w)=>[Math.cos(angle)*u-Math.sin(angle)*v,Math.sin(angle)*u+Math.cos(angle)*v,w];
      fan.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,
        ([u,v,q],a)=>[p(u,q+v*Math.cos(a),.38*v*Math.sin(a)),u>.26?shadow:0x272e36]);
    }
    const rotor=fan.render(root,'spinning-art');
    rotor.position.set(0,.027,-1.137);
    // Keep the blades legible in the hangar, including reduced-motion
    // previews and stills. The moving miniature uses a softer finish.
    rotor.material.transparent=true;rotor.material.opacity=id==='studio' ? .92 : .62;
    rotor.material.depthWrite=false;
    rotor.castShadow=false;
    if(id==='studio'){
      const wheels=paintedBatch();
      const across=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);
      for(const s of [0,-1,1]){
        const x=s*.296,z=s?-.129:.612,y=s?-.351:-.345;
        const tire=s ? .051:.042;
        const upper=[.066*s,-.054,s?-.095:.534],joint=[x*.83,y+.118,z-.025];
        wheels.rod(shadow,upper,joint,.016,.013);
        wheels.rod(aluminum,joint,[x,y+.031,z],.013,.009);
        wheels.rod(charcoal,[x,y+.031,z],[x,y,z],.012,.011);
        wheels.rod(0x666b6c,[x,y+.122,z-.025],[s*.052,-.063,s ? .039:.577],.005);
        wheels.add(new THREE.TorusGeometry(tire,.015,16,48),rubber,[x,y,z],across);
        wheels.rod(0x858584,[x-.014,y,z],[x+.014,y,z],tire-.012);
        wheels.rod(0x3c4042,[x-.015,y,z],[x+.015,y,z],tire*.52);
        wheels.rod(pewter,[x-.016,y,z],[x+.016,y,z],tire*.28);
        for(const side of sides)for(let i=0;i<6;i++){
          const angle=tau*i/6;
          wheels.ball(aluminum,[x+side*.015,y+tire*.40*Math.sin(angle),z+tire*.40*Math.cos(angle)],
            [.0015,.002,.002]);
        }
      }
      wheels.render(root,'display-wheels');
    }
  }
  skin.render(root,'enamel-shell');
  wing.render(root,'sculpted-wing',dusk?0xe9eff3:marine?0xf8fcff:0xfbf9f5);
  trim.render(root,'trim-inlays');
  root.traverse(o=>{o.userData.assetId=id;});
  return root;
}
