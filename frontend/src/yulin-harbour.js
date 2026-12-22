// Fictional service basin alongside the exercise's main loading quay.
// The smaller finger piers, pale work apron and red dock cranes take
// their visual cues from the supplied Yulin waterfront photographs.
import * as THREE from 'three';
import {M, ship, things, box} from './target-models.js';
import {land, rect, wake} from './target-ground.js';
import {hash, P, paint} from './target-works.js';
import {trackState} from './tracks.js';
import {pierHardware, repairApron, maintenanceYard} from './yulin-service.js';
import {QUAY, BERTHS} from './yulin-plan.js';

const fingers = [925, 1005, 1085, 1165, 1245];
const quay = 3.35;
const yellow = paint(0xe0b557);
const deg = Math.PI / 180;
const knot = 1852 / 3600;

// `site` (settlement.js) carries the basin's blocks onto the harbour's east shore.
export function serviceBasin(g, d, site) {
  const oz = 0;
  // The road comes off the existing road to the east of the tank pier.
  const wharf = (left,top,right,bottom) => land(g,site.outline(rect(left,top,right,bottom)),
    {h:quay, kind:'concrete', color:0xb2aba1, sar:.28, edge:'wall'});
  wharf(865,-345,1280,-135);
  const ends = [112,73,96,69,106];
  pierHardware(g, fingers, ends, quay, site.named('service').matrix);
  d.in(0,oz,0,()=>{
    d.claim(1072,-239,420,214,0);
    repairApron(d);
    d.quay(865,-135,1280,-135,{drop:quay,spacing:24});
    for(const [i,x] of fingers.entries()) {
      const end=ends[i];
      wharf(x-8,-135,x+8,end);
      d.claim(x,(end-135)/2,17,135+end,0);
      d.line(x,-165,x,end-5,.28,yellow,.055,4,5);
      d.lamps(x+4,-126,x+4,end-7,5,7);
      d.figures(String(i+1),x,end-11,5,P.white,.06);
    }
    // Workshops on one side, a rail-served hardstand on the other.
    for(const [i,x] of [958,1043,1128].entries()){
      d.shed(x,-275,73,35,9,{style:i===1?'vault':'flat',roof:i===2?P.roofGrey:P.roofFlat,doors:4,seed:180+i});
      d.line(x,-241,x,-195,.35,yellow,.08);
    }
    for(const z of [-198,-208.5]) d.line(919,z,1236,z,.58,P.dark,.06);
    for(const [x,slew] of [[949,-1.3],[1184,-1.38]]) {
      d.portalCrane(x,-203.25,{paintOf:P.craneRed,slew,jib:32});
    }
    d.containers(1194,-268,5,4,2,{seed:41});
    for(let i=0;i<22;i++) d.stain('grime',922+303*hash(i,94),-248+106*hash(i,87),5+hash(i,5)*13,3+hash(i,23)*7,.21,false,.025);
  },quay);
  // A smaller, offset maintenance yard occupies the opposite shore.
  // Two slipways, travel rails and pale repair sheds echo the workshop
  // apron in the close views. Keep its entrance on the village lane.
  wharf(-1425,-158,-1155,41);
  land(g,site.outline([[-1213,-249],[-1171,-249],[-1188,-150],[-1226,-150]]),
    {h:quay-.04,kind:'rock',edge:'riprap',color:0x807f76,sar:.43});
  d.in(-1290,oz-58,0,()=>{
    d.claim(0,0,274,209,0);
    maintenanceYard(d);
  },quay);
  // An unmanned float line lies inside the protection of the east arm.
  // Each rack has open water between the individual cages.
  d.in(1470,oz+704,.27,()=>{
    for (let i=0;i<4;i++) {
      const start=i*62;
      for(let j=0;j<=6;j++) d.box(start+j*8,0,.65,25,.5,P.timber,.02);
      for(let j=-1;j<=1;j++) d.box(start+24,j*12,49,.65,.54,P.timber,.03);
      for(const x of [start,start+48]) d.cyl(x,12,.65,.9,P.orange,.1);
    }
  });
}

export function harbourReserve(g, d, site) {
  // These vessels stay in port for upkeep. They are separate from the
  // four departure berths and never count as the subject of the PIR.
  // Raft them on the outer face of pier 1, clear of the small craft
  // that sail from its other face. Allow room for the pneumatic fenders.
  const edge = fingers[0]-8, inner = edge-12, outer = inner-20, mid = -32;
  for (const [kind,x] of [['frigate',inner],['auxiliary',outer]]) {
    const s=ship(kind,...site.point(x,mid,'service'),site.heading(180,'service'));
    s.userData.reserve=true;
    g.add(s);
  }
  d.as('service',()=>{
  for (const sign of [-1,1]) {
    const z = mid + 24*sign;
    d.fender(edge-2,z,Math.PI/2);
    d.fender(inner-9.75,z,Math.PI/2);
    d.mooring(edge+1,mid+63*sign,quay+.35,inner+6,mid+44*sign,5.6);
    d.mooring(inner-7,mid+37*sign,5.6,outer+7.8,mid+28*sign,6.4);
  }
  d.in(edge+2,mid-15,Math.PI,()=>d.brow(0,0,6.5,5.6-quay),quay);
  d.in(inner-7.4,mid-15,Math.PI,()=>d.brow(0,0,4.8,.8),5.6);
  });
}

// One definition for the two ends of the handover. Offsets in the
// departing column are the same in the harbour and sea scenes.
export function column(variant) {
  if(variant==='true') return [540,180,-180,-540].map((z,i)=>['lhd',i%2?6:-6,z,{speed:15}]);
  if(variant==='different') return Array.from({length:8},(_,i)=>['fac',i%2?11:-11,612-i*175,{speed:30}]);
  return [];
}

function pose(hull,x,z,heading,kn) {
  hull.position.set(x,0,z);
  hull.rotation.y=(90-heading)*deg;
  Object.assign(hull.userData,{x,z,heading,speed:kn});
  // Only update wakes at half-knot intervals. A replay or seek creates
  // the same wake without keeping effects from the preceding frame.
  const speed=Math.round(kn*2)/2;
  if(hull.userData.wakeSpeed===speed) return;
  hull.userData.wakeSpeed=speed;
  const old=hull.children.find(o=>o.name==='wake');
  if(old) {hull.remove(old);old.geometry.dispose();old.material.dispose();}
  if(speed>.4) wake(hull,hull.userData,speed);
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
    const bend=new THREE.CubicBezierCurve3(new THREE.Vector3(sx,0,sz),new THREE.Vector3(sx+ax*reach,0,sz+az*reach),
      new THREE.Vector3(x1-ox*reach,0,z1-oz*reach),new THREE.Vector3(x1,0,z1));
    // (the last of the fast craft joins above the finger piers' heads: she rounds them well out and comes down into line)
    const round=!large && i>6 ? new THREE.CatmullRomCurve3([[sx,sz],[480,-440],[225,-555],[x1-ox*95+62,z1-oz*95],[x1-ox*42+8,z1-oz*42],[x1,z1]].map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal') : null;
    const path={getPoints(n) {
      const out=[], lead=Math.max(4,Math.round(n*.2));
      for (let k=0;k<lead;k++) out.push(new THREE.Vector3(x0+(sx-x0)*k/lead,0,z0+(sz-z0)*k/lead));
      return out.concat((round||bend).getPoints(n-lead));
    }};
    // Sample in metres along short chords. Interpolating spline time
    // directly produces sharp speed changes at unevenly spaced points.
    const course=path.getPoints(512);
    const distances=[0];
    for (let j=1;j<course.length;j++) distances.push(distances[j-1]+course[j].distanceTo(course[j-1]));
    const length=distances.at(-1), harbour=large?2.2:3.15;
    function along(m) {
      if(m<=0) return course[0];
      if(m>=length) return course.at(-1);
      let lo=0, hi=course.length-1;
      while (hi-lo>1) {
        const mid=(hi+lo)>>1;
        if(distances[mid]<=m) lo=mid; else hi=mid;
      }
      return course[lo].clone().lerp(course[hi],(m-distances[lo])/(distances[hi]-distances[lo]));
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

// Red can cover a vacated berth during its optical deception window.
// A low pontoon and net have neither the profile nor wake of a real hull.
// Never register these objects as ships, radar blips or evidence.
function decoy({x,z,yaw}) {
  const frame=new THREE.Group();
  frame.name='netted pontoon';
  const grey=M(0x737d78,.08,.44), canvas=M(0x858882,.06,.47);
  box(frame,0,0,212,30,2,grey);
  for(let i=-4;i<=4;i++) box(frame,i*23,0,2.5,26,8,grey,2);
  box(frame,-7,0,196,30,1,canvas,10);
  box(frame,-26,-9,45,7,6,canvas,11);
  things.net(frame,0,0,228,39,0,19);
  frame.position.set(x,0,z);
  frame.rotation.y=yaw;
  return frame;
}

export function sortieTraffic(g,variant,moving,site,ccd) {
  if(moving?.leaves==null || !moving.track || variant==='benign') return;
  const ships=harbourPassage(variant,moving,site).map(path=>{
    const hull=ship(path.kind,0,0,0);
    hull.userData.departing=true;
    g.add(hull);
    return {path,hull};
  });
  const covers=[];
  if(ccd && variant==='true') {
    for(const i of [0,2]) { const fake=decoy(berthsOf(site)[i]); covers.push(fake); g.add(fake); }
  }
  const update=g.userData.animate;
  g.userData.animate=(t,obs)=>{
    update?.(t,obs);
    for(const {path,hull} of ships) {
      hull.visible=t<moving.leaves;
      if(!hull.visible) continue;
      const p=path.at(t);
      pose(hull,p.x,p.z,p.heading,p.kn);
    }
    for(const cover of covers) cover.visible=t>=moving.leaves;
  };
  g.userData.animate(0);
}
