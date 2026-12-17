// One small moving batch for the slip, without sending new positions
// for the entire ship and waterfront every frame. Each gesture is an
// absolute pose at gallery time. The six boots stay on the fixed decks.
import * as THREE from 'three';
import {batch} from './shore-batch.js';

// Solve the arm in the sagittal plane. The roller travels vertically
// against the straight part of the ship. Both hands of the surveyor
// lift the clipboard by the same amount. Keep the original elbow bend.
function armPose(origin,elbow,hand) {
  const a=elbow[1]-origin[1], b=elbow[2]-origin[2];
  const c=hand[1]-elbow[1], d=hand[2]-elbow[2];
  const length2=a*a+b*b, difference=length2-c*c-d*d;
  const sign=Math.sign(c*b-d*a);
  const joint=[...elbow];
  return (dy,dz,upper,lower)=>{
    const y=a+c+dy, z=b+d+dz;
    const dist=Math.hypot(y,z), along=.5*(dist+difference/dist);
    const height=sign*Math.sqrt(Math.max(0,length2-along*along));
    const u=(along*y-height*z)/dist, v=(along*z+height*y)/dist;
    joint[1]=origin[1]+u;
    joint[2]=origin[2]+v;
    upper(origin,Math.atan2(v,u)-Math.atan2(b,a));
    lower(elbow,Math.atan2(z-v,y-u)-Math.atan2(d,c),0,joint);
  };
}

export function repairShift(group) {
  const crew=batch(), parts=[], poses=[];
  const temp=new THREE.Matrix4(), euler=new THREE.Euler(0,0,0,'YXZ');
  function worker({x,y,z,yaw,scale,role}) {
    const frame=new THREE.Matrix4().makeRotationY(yaw)
      .scale(new THREE.Vector3(scale,scale,scale)).setPosition(x,y,z);
    const inverse=frame.clone().invert();
    const arms=[], painter=role==='paint', reader=role==='check';
    const head=[0,1.516,painter ? .235 : reader ? .146 : .064];
    const grip=[-.222,.803,.254], zero=[0,0,0], moved=[0,0,0];
    const segments={};
    function piece(name,build) {
      const pose=new THREE.Matrix4();
      const index=parts.push({pose,start:Infinity,end:0});
      crew.finished(index,()=>build(crew));
      segments[name]=(root,pitch,turn=0,to=root)=>{
        pose.makeRotationFromEuler(euler.set(pitch,turn,0)).setPosition(...to);
        pose.multiply(temp.makeTranslation(-root[0],-root[1],-root[2]));
        pose.premultiply(frame).multiply(inverse);
      };
    }
    function arm(side,shoulder,elbow,palm) {
      arms.push({side,solve:armPose(shoulder,elbow,palm)});
    }
    poses.push(t=>{
      // A pause to check coverage at each end of a paint stroke.
      const stroke=1.68*t+.16*Math.sin(3.36*t);
      const dy=painter ? .151*Math.sin(stroke)-.086*(1-Math.cos(stroke)) :
        reader ? .058*Math.sin(.92*t) : 0;
      // Roll over the raised seam and onto the repair plate instead
      // of travelling through it. The lip sits between two strakes.
      const axis=y+scale*(1.938+dy);
      const dz=painter ? -(.0116*THREE.MathUtils.smoothstep(axis,1.103,1.114)
        -.0036*THREE.MathUtils.smoothstep(axis,1.119,1.125))/scale : 0;
      for(const {side,solve} of arms)
        solve(dy,dz,segments['sleeve'+side],segments['glove'+side]);
      const glance=Math.sin(.74*t)*Math.sin(.23*t);
      if(painter) segments.head(head,-.45*dy,.135*glance);
      else if(reader) segments.head(head,.22-.68*dy+.138*glance,.24*glance);
      else segments.head(head,.086*Math.sin(.47*t),.46*Math.sin(.94*t));
      if(role==='walk') segments.tool(grip,.094*Math.sin(2.04*t+.17*Math.sin(t)));
      else {
        moved[1]=dy;
        moved[2]=dz;
        segments.tool(zero,0,0,moved);
      }
    });
    return {piece,arm};
  }

  function finish() {
    const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.72});
    const mesh=crew.mesh('Repair crew',material), g=mesh.geometry;
    const {shoreKind,position,normal}=g.attributes;
    for(let i=0;i<shoreKind.count;i++) {
      const part=parts[shoreKind.getX(i)-1];
      part.start=Math.min(part.start,i);
      part.end=i+1;
    }
    g.deleteAttribute('shoreKind');
    g.deleteAttribute('shoreEdge');
    g.computeBoundingSphere();
    g.boundingSphere.radius+=.094;
    position.setUsage(THREE.DynamicDrawUsage);
    normal.setUsage(THREE.DynamicDrawUsage);
    const rest=position.clone(), normals=normal.clone(), v=new THREE.Vector3();
    group.add(mesh);
    const previous=group.userData.animate;
    group.userData.animate=(t,night,drive)=>{
      previous?.(t,night,drive);
      for(const move of poses) move(t);
      for(const {pose,start,end} of parts) for(let i=start;i<end;i++) {
        v.fromBufferAttribute(rest,i).applyMatrix4(pose);
        position.setXYZ(i,v.x,v.y,v.z);
        v.fromBufferAttribute(normals,i).transformDirection(pose);
        normal.setXYZ(i,v.x,v.y,v.z);
      }
      position.needsUpdate=normal.needsUpdate=true;
    };
  }
  return {worker,finish};
}
