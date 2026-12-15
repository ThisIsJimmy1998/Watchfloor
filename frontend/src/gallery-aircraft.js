import * as THREE from 'three';
import {applyLacquer} from './lacquer.js';

// Unarmed gallery sculptures in arbitrary scene units. All shaping, inlays
// and paint are visual only. Nothing here is used by the simulation.
const tau=2*Math.PI, sides=[-1,1], lerp=THREE.MathUtils.lerp;
const ice=0xe1e4e5, chalk=0xc9caca, pewter=0x9ca4ab, shadow=0x626a72;
const charcoal=0x303843, slate=0x435566, aluminum=0xbec6ca;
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
  const upper=dusk?0xb7c1c8:marine?ice:chalk, belly=dusk?0x75838e:marine?slate:0x8e969b;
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
    // The Dusk sculpture has a continuous raised brow and a slimmer waist.
    shell(dusk ? [
      [-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],
      [-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],
      [.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],
      [.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],
      [1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]
    ] : [[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],
      [-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],
      [.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],
      [1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],upper,belly);
    shell(dusk ? [
      [-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],
      [-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],
      [-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]
    ] : [[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],
      [-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],
      [-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],dusk?0x9baab5:0xd3d7d8,pewter);
    trim.ball(ink,[0,.153,-.184],[.095,.085,.014]);
    trim.ball(charcoal,[0,.155,-.172],[.078,.066,.009]);
    if(dusk){
      // Rounded concentric inlays tuck into the ends of the dorsal fairing.
      for(const [z,y,r] of [[-.18,.153,.097],[-1.055,.155,.069]]){
        trim.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([offset,k],a,i)=>
          [[r*k*Math.cos(a),y+.88*r*k*Math.sin(a),z+offset*Math.sign(z+.6)],i===0?shadow:i===3?ink:aluminum]);
      }
      trim.ball(ink,[0,.155,-1.056],[.063,.054,.007]);
    }else{
      trim.ball(0x47535f,[0,.153,-1.012],[.067,.061,.018]);
      trim.ball(ink,[0,.15,-1.022],[.052,.05,.011]);
    }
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
  }

  // Cambered, continuously tapering surfaces with a dark, narrow joint along
  // the trailing inlay. A pair of extra points prevents rounded paint breaks.
  const ring=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],
    [.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],
    [.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],
    [.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];
  function plane(rows,side,rot,base){
    const cos=Math.cos(rot),sin=Math.sin(rot);
    wing.lathe(rows,ring.length,([d,y,a,b,h],_,i,j)=>{
      const [u,v]=ring[j];
      const joint=(j===5||j===21)&&i>2;
      const gain=(i<2 ? .9:1)*(joint ? .73:j<5 ? .94:1);
      return [[side*(d*cos-h*v*sin),y+d*sin+h*v*cos,lerp(a,b,u)],base,gain];
    },side<0);
  }
  for(const side of sides){
    const shape=dusk?
      [[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],
       [1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],
       [2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:
      marine?
      [[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],
       [1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:
      [[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],
       [1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]];
    plane(samples(shape,5),side,0,upper);
    const tail=dusk?
      [[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],
       [.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:
      marine?
      [[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],
        [.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:
      [[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],
        [.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]];
    plane(samples(tail,4),side,dusk ? .829 : marine ? .91 : .82,upper);
    trim.ball(marine?0x394954:0x5b6264,[.121*side,marine?-.043:.013,-.092],
      marine?[.077,.058,.323]:[.053,.041,.255]);
    const lens=side>0?0x526964:0x775755;
    if(!dusk)trim.ball(lens,[side*(marine?2.225:2.082),marine ? .06:.093,marine?-.269:.015],[.014,.009,.022]);
    if(dusk){
      trim.ball(lens,[side*2.246,.034,-.199],[.009,.007,.015]);
    }else if(marine)for(const z of [-.96,-.83]){
      trim.rod(shadow,[side*.047,.235,z],[side*.065,.253,z-.042],.007,.005);
    }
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
