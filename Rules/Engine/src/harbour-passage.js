// The original time-parametrised harbour departure with two-dimensional curve sampling.
import {trackState} from './tracks.js';
import {QUAY, BERTHS} from './yulin-plan.js';
const fingers = [925, 1005, 1085, 1165, 1245];
const deg = Math.PI / 180;
const knot = 1852 / 3600;
// One definition for the two ends of the handover. Offsets in the
// departing column are the same in the harbour and sea scenes.
export function column(variant) {
  if(variant==='true') return [540,180,-180,-540].map((z,i)=>['lhd',i%2?6:-6,z,{speed:15}]);
  if(variant==='different') return Array.from({length:8},(_,i)=>['fac',i%2?11:-11,612-i*175,{speed:30}]);
  return [];
}
const clamp = u => Math.max(0,Math.min(1,u));
const smooth = u => clamp(u)**2 * (3-2*clamp(u));

// The four large berths as they lie: each hull's middle, her heading (bow to seaward) and the turn of the finger's face.
export function berthsOf(site) {
  return BERTHS.map((x,i)=>{
    const block='berth'+(i+1), [px,pz]=site.point(x,QUAY+27,block);
    return {x:px,z:pz,heading:site.heading(90,block),yaw:site.named(block).yaw};
  });
}

// Sail out of the sheltered basin in order. A ship runs straight along her finger pier until she is clear of what lies
// beside her, then turns down the basin. The last segment joins the timed track at its
// actual first-leg speed, heading and formation offsets. Time is absolute.
export function harbourPassage(variant, moving, site) {
  const large=variant==='true', axis=(moving.axis-180)*deg;
  const cs=Math.cos(axis), sn=Math.sin(axis), berths=berthsOf(site);
  const first=trackState(moving.track,moving.leaves), transit=first.kn*knot;
  return column(variant).map(([kind,dx,dz],i)=>{
    // (the column forms from its head: the berths farthest up the harbour sail to its head, the one nearest its tail to the tail)
    const berth=large ? berths[[0,1,3,2][i]] : null, k=7-i, finger=large ? 0 : fingers[Math.floor((k+1)/2)]+(k%2?-15:15);
    const [x0,z0]=large ? [berth.x,berth.z] : site.point(finger,-40,'service');
    const lying=large ? berth.heading : site.heading(180,'service');
    const ax=Math.sin(lying*deg), az=-Math.cos(lying*deg);
    const x1=dx*cs-dz*sn, z1=dx*sn+dz*cs;
    // straight run, then one easy curve to the outbound lane, arriving on its heading
    const straight=large ? 385 : 130, sx=x0+ax*straight, sz=z0+az*straight;
    const reach=Math.hypot(x1-sx,z1-sz)*(large?.36:.3), ox=-sn, oz=cs;

    const point=(x,z)=>({x,z});
    const controls=!large && i>6 ? [[sx,sz],[480,-440],[225,-555],[x1-ox*95+62,z1-oz*95],[x1-ox*42+8,z1-oz*42],[x1,z1]] : null;
    const bend = u => {
      if (controls) return centripetal(controls,u);
      const v=1-u;
      return point(v*v*v*sx+3*v*v*u*(sx+ax*reach)+3*v*u*u*(x1-ox*reach)+u*u*u*x1,
                   v*v*v*sz+3*v*v*u*(sz+az*reach)+3*v*u*u*(z1-oz*reach)+u*u*u*z1);
    };
    const n=512, lead=Math.max(4,Math.round(n*.2));
    const course=Array.from({length:n+1},(_,k)=>k<lead?point(x0+(sx-x0)*k/lead,z0+(sz-z0)*k/lead):bend((k-lead)/(n-lead)));
    const distances=[0];
    for (let j=1;j<course.length;j++) distances.push(distances[j-1]+Math.hypot(course[j].x-course[j-1].x,course[j].z-course[j-1].z));
    const length=distances.at(-1), harbour=large?2.2:3.15;
    function along(m) {
      if(m<=0) return course[0];
      if(m>=length) return course.at(-1);
      let lo=0, hi=course.length-1;
      while (hi-lo>1) {
        const mid=(hi+lo)>>1;
        if(distances[mid]<=m) lo=mid; else hi=mid;
      }
      const f=(m-distances[lo])/(distances[hi]-distances[lo]);
      return point(course[lo].x+(course[hi].x-course[lo].x)*f,course[lo].z+(course[hi].z-course[lo].z)*f);
    }
    const castOff=48, runUp=large?40:27;
    // The curve is explored backwards from the first offshore fix.
    const cruise=(length-.5*(transit+harbour)*runUp-.5*harbour*castOff)/harbour;
    const duration=cruise+castOff+runUp, leave=moving.leaves-duration;
    return {kind,leave,at(t) {
      if(t<=leave) return {x:x0,z:z0,heading:lying,kn:0};
      const dt=Math.min(duration,t-leave), remain=duration-dt;
      let distance, speed;
      if(dt<castOff) {
        speed=harbour*dt/castOff;
        distance=speed*dt*.5;
      } else if(remain<runUp) {
        speed=transit+(harbour-transit)*remain/runUp;
        distance=length-.5*(transit+speed)*remain;
      } else {
        speed=harbour;
        distance=harbour*(dt-.5*castOff);
      }
      const {x,z}=along(distance), look=large?28:9;
      const a=along(distance-look), b=along(distance+look);
      let heading=(Math.atan2(b.x-a.x,a.z-b.z)/deg+360)%360;
      if(large) heading=lying+((heading-lying+540)%360-180)*smooth((distance-32)/150);
      // The ship joins its first leg as the camera changes from the
      // fixed harbour scene to the moving formation.
      const turn=(first.course-heading+540)%360-180;
      heading=(heading+turn*smooth(1-(length-distance)/45)+360)%360;
      return {x,z,heading,kn:speed/knot};
    }};
  });
}

// Centripetal Catmull-Rom spline for the last fast craft's rounding turn.
// End controls are mirrored so that first and last tangents have the prescribed bearings.
function centripetal(points,t) {
  const q=(points.length-1)*t, i=Math.min(points.length-2,Math.floor(q));
  const mirror=(a,b)=>a.map((v,j)=>2*v-b[j]), a=points[i], b=points[i+1];
  const prev=points[i-1] || mirror(a,b), next=points[i+2] || mirror(b,a);
  const dt=(p,q)=>Math.sqrt(Math.hypot(p[0]-q[0],p[1]-q[1]));
  const x0=-dt(prev,a), x1=0, x2=dt(a,b), x3=x2+dt(b,next), x=(q-i)*x2;
  const blend=(u,v,s,h)=>u.map((e,j)=>e+(v[j]-e)*(x-s)/(h-s));
  const left=blend(prev,a,x0,x1), mid=blend(a,b,x1,x2), right=blend(b,next,x2,x3);
  const [east,south]=blend(blend(left,mid,x0,x2),blend(mid,right,x1,x3),x1,x2);
  return {x:east,z:south};
}
