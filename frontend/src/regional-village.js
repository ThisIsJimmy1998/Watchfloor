// A rural settlement owns a junction, a connected set of streets and the
// plots facing those streets. The camera can cull it, never reshape it.
import * as THREE from 'three';
import {cityWriter} from './city-build.js';
import {parcels} from './airfield-parcels.js';
import {hash} from './target-works.js';
import {toLocal} from './world-frame.js';
import {shoreInset} from './regional-relief.js';
import {corridors} from './regional-corridors.js';
import {TILE, laneDistance, coverReader, riverMargin, ruralGrid} from './regional-zones.js';

export const SPACING = 3 * TILE;
const ROOFS = [0x94948a,0x89857c,0xb4b3a6,0x935749,0x80544a,0x7a8991,0x566f81,0x999b97,0x796d60,0x71837c];
const WALLS = [0xb4a994,0xb2b7ad,0x979281,0xc9c4b5,0xa8b1b4];
const identity = {where: (x,z) => [x,z]};
function lane(x,z,second,normal) {
  if (!second) return laneDistance(x+3100,z-700,normal);
  const distance = laneDistance(z-9400,x+5200,normal);
  if (normal) [normal.x,normal.z] = [normal.z,normal.x];
  return distance;
}
export const roadDistance = (x,z) => Math.min(lane(x,z,false),lane(x,z,true));

// Look for an existing bend or crossing within the catchment. Distance to
// the other road favours a crossroads, without developing the entire route.
function projectToRoad(u,v,second) {
  const normal={};
  for (let step=0;step<5;step++) {
    const distance=lane(u,v,second,normal);
    if (distance<.25 || distance>1280) break;
    u-=normal.distance*normal.x;
    v-=normal.distance*normal.z;
  }
  if (lane(u,v,second,normal)>1) return null;
  return {u,v,angle:Math.atan2(normal.z,normal.x)};
}

function junction(i,j,rnd,grid,clear,heightAt) {
  const cx=(i+.5)*SPACING, cz=(j+.5)*SPACING;
  let best, score=-Infinity;
  for (let k=0;k<12;k++) {
    const a=cx+(rnd(2*k)-.5)*1360, b=cz+(rnd(2*k+1)-.5)*1360;
    const second=lane(a,b,true)<lane(a,b,false);
    const loc=projectToRoad(a,b,second);
    if (!loc || Math.max(Math.abs(loc.u-cx),Math.abs(loc.v-cz))>700) continue;
    const {u,v,angle}=loc;
    const [x,z]=grid.local(u,v);
    if (!clear(x,z,36)) continue;
    const slope=Math.hypot(heightAt(x+60,z)-heightAt(x-60,z),heightAt(x,z+60)-heightAt(x,z-60))/120;
    if (slope>.118) continue;
    const cross=1-THREE.MathUtils.smoothstep(lane(u,v,!second),60,475);
    const value=1.3*cross-6*slope+rnd(51+k)*.72;
    if (value>score) {
      score=value;
      best={x,z,cross,slope,angle,second};
    }
  }
  return best;
}

// Grow the main street away from the road, then connect the branch ends
// through individual blocks. A blocked branch has no detached continuation.
export function planVillage(frame,chart,i,j,claims=[],home=null,grid=ruralGrid(frame)) {
  const seed=Math.imul(i,73856093)^Math.imul(j,19349663);
  const rnd=k=>hash(seed,k);
  const [cx,cz]=grid.local((i+.5)*SPACING,(j+.5)*SPACING);
  if (chart.at(cx,cz).shore>2600) return null;
  const read=coverReader(frame), height=chart.relief.heightAt;
  const river=riverMargin(frame,home), origin=home && toLocal(frame,home);
  const roads=corridors(frame,cx,cz,SPACING);
  function clear(x,z,r) {
    if (origin && (x-origin.x)**2+(z-origin.z)**2 < (4560+r)**2) return false;
    if (claims.some(([a,b,c,d])=>x>a-r-20 && x<c+r+20 && z>b-r-20 && z<d+r+20)) return false;
    const h=height(x,z);
    if (h>790 || read(x,z,1)>.288 || (h<45 && read(x,z,3)>.245)) return false;
    return !river(x,z) && !roads(x,z,r) && shoreInset(frame,chart,x,z)<-r-30;
  }
  const hub=junction(i,j,rnd,grid,clear,height);
  if (!hub) return null;
  const {x,z,cross,slope}=hub;
  const worked=read(x,z,2);
  // Smaller hamlets in the hills. Keep undeveloped catchments and long
  // runs of field, forest and riverbank between distinct centres.
  if (rnd(40)>.52+.33*worked+.23*cross-1.8*slope) return null;
  const size=rnd(41)+.26*cross+.21*worked-2.2*slope;
  const rank=size>1.02 ? 3 : size>.63 ? 2 : size>.28 ? 1 : 0;
  const angle=hub.angle+Math.PI*Number(rnd(42)<.5)+.65*(rnd(43)-.5);
  const ca=Math.cos(angle), sa=Math.sin(angle);
  const forward=rank+1+Math.round(rnd(44)*rank*.82);
  const back=rank===0 ? 0 : Math.round(rnd(45)*(rank+1.2));
  const wide=rank===0 ? 1 : rank+Math.round(rnd(46)*rank*.76);
  const step=58+rnd(47)*21, depth=43+rnd(48)*17;
  const skew=(rnd(49)-.5)*.68, bend=(rnd(50)-.5)*.62;
  const sites=[], streets=[], yards=[], gardens=[], lots=parcels();
  const district={x,z,rank,sites,streets,yards,gardens,lots};
  // Each side of the main street can follow a different field boundary.
  // A shared junction keeps the resulting, slightly splayed blocks closed.
  const fan=(rnd(65)-.5)*.46;
  const node=(a,b)=>{
    if (a===0 && b===0) return [x,z];
    const u=a*step+(skew*b+fan*Math.abs(b))*depth+24*(rnd(500+a*31+b)-.5);
    const v=b*depth+bend*a*a*step/Math.max(forward,back)+21*(rnd(900+a*31+b)-.5);
    return [x+ca*u-sa*v,z+sa*u+ca*v];
  };
  function link(start,end,width,kind) {
    const dx=end[0]-start[0], dz=end[1]-start[1], length=Math.hypot(dx,dz);
    const count=Math.ceil(length/14);
    let last=height(...start);
    for (let k=1;k<=count;k++) {
      const a=start[0]+k*dx/count, b=start[1]+k*dz/count;
      const h=height(a,b);
      if (!clear(a,b,7) || Math.abs(last-h)>.15*length/count ||
          Math.max(Math.abs(grid.u(a,b)-grid.u(cx,cz)),Math.abs(grid.v(a,b)-grid.v(cx,cz)))>SPACING/2-62) return false;
      last=h;
    }
    lots.street(start,end,width+2);
    streets.push({start,end,width,kind});
    return true;
  }
  const blocks = new Set();
  const highway=[[x,z]];
  for (const sign of [1,-1]) {
    const limit=sign>0?forward:back;
    for (let k=1;k<=limit;k++) {
      const a=sign*k;
      if (!link(node(a-sign,0),node(a,0),rank>1?7.4:5.7,'main')) break;
      for (const side of [-1,1]) {
        const extent=Math.ceil(wide*(.4+.73*rnd(1100+a*17+side))*(1-.3*k/limit));
        if (rnd(1400+a*17+side)<(rank===0 ? .49 : .095)) continue;
        for (let l=1;l<=extent;l++) {
          const b=side*l;
          if (!link(node(a,b-side),node(a,b),l===1?5.1:3.8,'branch')) break;
          blocks.add(a+','+b);
          // Join the oldest cross streets back to the highway. The gap
          // to the next village remains undeveloped even on a long road.
          if (rank>0 && k===1 && l>=2 && rnd(1860+a*17+b)>.28) {
            const p=node(a,b);
            const foot=projectToRoad(grid.u(...p),grid.v(...p),hub.second);
            if (foot) {
              const q=grid.local(foot.u,foot.v);
              const length=Math.hypot(q[0]-p[0],q[1]-p[1]);
              if (length>36 && length<102 && highway.every(([u,v])=>Math.hypot(q[0]-u,q[1]-v)>76) &&
                  link(p,q,4.7,'link')) highway.push(q);
            }
          }
          if (blocks.has((a-sign)+','+b) && rnd(1600+a*17+b)>.21)
            link(node(a-sign,b),node(a,b),4.3,'link');
        }
      }
    }
  }
  // A plot faces its actual segment. Reserve the full plot including its
  // setback so even the inside of a bend stays clear of the next street.
  const fits=(px,pz,r)=>{
    if (!clear(px,pz,r) || roadDistance(grid.u(px,pz),grid.v(px,pz))<r+5.5) return false;
    const base=height(px,pz);
    for (const dx of [-r,r]) for (const dz of [-r,r])
      if (Math.abs(height(px+dx,pz+dz)-base)>1.52) return false;
    return true;
  };
  let hall=false;
  streets.forEach(({start,end,width,kind},index)=>{
    const run=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const c=(end[0]-start[0])/run, s=(start[1]-end[1])/run;
    const yaw=Math.atan2(s,c), main=kind==='main';
    const n=Math.max(1,Math.floor((run-7)/(main ? 13 : 14.7))), pitch=(run-7)/n;
    for (const side of [1,-1]) {
      const key=3000+index*157+side*60;
      // A gathering space beside a larger hall or covered market.
      if (rank>=2 && !hall && main && run>55) {
        const px=(start[0]+end[0])/2+side*s*18, pz=(start[1]+end[1])/2+side*c*18;
        if (fits(px,pz,20) && lots.house(identity,px,pz,34,23,yaw)) {
          yards.push({x:px,z:pz,c,s,l:34,w:23,colour:0x928b77});
          sites.push({x:px+8*c,z:pz-8*s,c,s,l:14,w:19,h:6.4,wall:0xc8bca3,roof:0x725350,id:101,kind:'hall'});
          hall=true;
          continue;
        }
      }
      const inlet=kind==='branch' && rnd(key)>.78;
      for (let k=0;k<n;k++) {
        const r=t=>rnd(key+k*11+t+1);
        const along=3.5+pitch*(k+.5)+1.1*(r(0)-.5);
        const shop=main && rank>0 && r(1)<.35;
        const w=(shop?10:6)+5*r(2), l=Math.min(pitch-2.5,(shop?12:8.3)+5.7*r(3));
        const front=width*.5+(shop?2.2:2.6+5*r(4));
        const offset=side*(front+.5*w);
        const px=start[0]+along*c+offset*s, pz=start[1]-along*s+offset*c;
        const fringe=THREE.MathUtils.smoothstep(Math.hypot(px-x,pz-z),75,rank*65+140);
        if (r(5) > (main ? .995 : inlet ? .52 : .97)-.39*fringe) continue;
        // Include the forecourt and a back garden in the reserved land.
        const gap=front-width*.5, rear=shop?1.8:2.2+4.8*r(9);
        const depth=w+gap+rear, shift=side*(rear-gap+1.4)*.5;
        const tx=px+s*shift, tz=pz+c*shift;
        if (!fits(px,pz,Math.hypot(l,w)*.5) ||
            roadDistance(grid.u(tx,tz),grid.v(tx,tz))<.5*Math.hypot(l+1,depth-1.4)+4 ||
            !lots.house(identity,tx,tz,l+1,depth-1.4,yaw)) continue;
        const id=1+5*Math.floor(831*r(6));
        const storeys=shop || (rank>1 && r(7)<.22) ? 2 : 1;
        const roof=ROOFS[Math.floor(ROOFS.length*r(8))],wall=WALLS[Math.floor(WALLS.length*r(9))];
        sites.push({x:px,z:pz,c,s,l,w,h:3.08*storeys+.36+r(10),wall,roof,id,kind:shop?'shop':'house'});
        yards.push({x:tx-side*s*.7,z:tz-side*c*.7,c,s,l:l+1.1,w:depth,
          colour:shop?0x878175:r(8)<.47?0x766b54:0x626643});
      }
    }
  });
  if (sites.length<3) return null;
  // A short row of shops, workshops and houses around the crossing.
  // Follow the highway's actual curve and leave a wide loading apron.
  for (const side of [-1,1]) for (let k=-2*rank;k<=2*rank;k++) {
    if (!k) continue;
    const r=t=>rnd(64000+side*300+k*13+t);
    if (r(0)>.93-.52*Math.abs(k)/(2*rank)) continue;
    const run=21*k;
    const foot=projectToRoad(grid.u(x,z)-run*Math.sin(hub.angle),
      grid.v(x,z)+run*Math.cos(hub.angle),hub.second);
    if (!foot) continue;
    const [a,b]=grid.local(foot.u,foot.v);
    const c=-Math.sin(foot.angle), s=-Math.cos(foot.angle);
    const shop=r(1)<.57, l=10+r(2)*8, w=8+r(3)*6;
    const offset=side*(12+.5*w+3*r(4));
    const px=a+s*offset, pz=b+c*offset;
    const tx=a+s*side*17.5, tz=b+c*side*17.5;
    if (!fits(px,pz,.5*Math.hypot(l,w)) || !clear(tx,tz,16) ||
        lane(grid.u(tx,tz),grid.v(tx,tz),!hub.second)<21 ||
        !lots.house(identity,tx,tz,l+1,24,Math.atan2(s,c))) continue;
    sites.push({x:px,z:pz,l,w,c,s,h:3.7+2*r(5),wall:WALLS[Math.floor(r(6)*WALLS.length)],
      roof:ROOFS[Math.floor(r(7)*ROOFS.length)],id:2+Math.floor(r(8)*830),kind:shop?'shop':'house'});
    yards.push({x:tx,z:tz,c,s,l:l+1,w:24,colour:shop?0x877a68:0x696143});
  }
  // Break up the transition to fields with fruit trees and groves. Only
  // plant once every lot and lane, including the market court, is known.
  for (const [index,lot] of yards.entries()) {
    const rndTree=k=>rnd(80000+index*43+k);
    const count=2+Math.floor(8*rndTree(0));
    for (let k=0;k<count;k++) {
      const r=2.4+5.1*rndTree(1+k*4);
      const a=(rndTree(2+k*4)-.5)*(lot.l+22);
      const b=(rndTree(3+k*4)<.5?-1:1)*(.5*lot.w+2.8+10*rndTree(4+k*4));
      const px=lot.x+a*lot.c+b*lot.s, pz=lot.z-a*lot.s+b*lot.c;
      if (!lots.planting(px,pz,.52*r) || !clear(px,pz,r) ||
          roadDistance(grid.u(px,pz),grid.v(px,pz))<5+.6*r) continue;
      gardens.push([px,height(px,pz)+3.02-.12*r,pz,r]);
    }
  }
  return district;
}

// One draw per settlement. All vertices stay at their built elevation.
// The land pass and the mask pass see exactly the same geometry.
export function villageMesh(plan,chart,material) {
  const writer=cityWriter(null,chart.relief.heightAt);
  for (const {x,z,c,s,l,w,h,wall,roof,id} of plan.sites)
    writer.box(x,z,l,w,h,wall,roof,0,c,s,id);
  for (const {x,z,c,s,l,w,colour} of plan.yards)
    writer.surface(x,z,l,w,c,s,colour,.13);
  for (const {start,end,width,kind} of plan.streets) {
    const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const c=(end[0]-start[0])/length, s=(start[1]-end[1])/length;
    const x=(start[0]+end[0])/2, z=(start[1]+end[1])/2;
    writer.surface(x,z,length+width*.92,width,c,s,kind==='main'?0x706f66:0x8c826c,.21,kind==='main'?-3:-2);
  }
  const mesh=new THREE.Mesh(writer.geometry(),material);
  mesh.name='regional village';
  mesh.receiveShadow=true;
  return mesh;
}

// Use one cache for the tree clearances and the buildings. A farm can be
// visible nearer the aircraft than the centre of a tilted camera image.
export function villageLayer(home, material, plant) {
  const group=new THREE.Group(), cache=new Map();
  group.name='rural settlements';
  const frustum=new THREE.Frustum(), projection=new THREE.Matrix4(), bounds=new THREE.Sphere();
  let grid, generation=0;
  function remove(entry) {
    if (!entry.mesh) return;
    group.remove(entry.mesh);
    entry.mesh.traverse(o=>{
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    });
  }
  function clear() {
    for (const entry of cache.values()) remove(entry);
    cache.clear();
  }
  function update({frame,chart,claims,eye,aim,camera,sync,anglePerPixel=.001}) {
    generation++;
    grid=ruralGrid(frame);
    const wanted=[];
    // At the outer limit a roof is about one pixel wide. Keep the ground
    // being inspected, including narrow high-altitude and oblique looks.
    const reach=Math.min(24000,11/anglePerPixel);
    const origin=grid.u(aim.x,aim.z), south=grid.v(aim.x,aim.z);
    const i0=Math.floor(origin/SPACING), j0=Math.floor(south/SPACING);
    const span=Math.ceil(Math.min(reach,18500)/SPACING)+1;
    const cx=chart.box[0]+chart.box[2]/2, cz=chart.box[1]+chart.box[3]/2;
    if (camera) frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for (let i=i0-span;i<=i0+span;i++) for (let j=j0-span;j<=j0+span;j++) {
      const [x,z]=grid.local((i+.5)*SPACING,(j+.5)*SPACING);
      if (Math.abs(x-cx)>chart.box[2]*.45 || Math.abs(z-cz)>chart.box[3]*.45) continue;
      const fromAim=Math.hypot(x-aim.x,z-aim.z), fromEye=Math.hypot(x-eye.x,z-eye.z);
      const important=fromAim<3650 || (eye.alt<850 && fromEye<3650);
      if (!important) {
        if (Math.hypot(fromEye,eye.alt)>reach+1750 && fromAim>4800) continue;
        bounds.center.set(x,chart.relief.heightAt(x,z),z);
        bounds.radius=1820;
        if (camera && !frustum.intersectsSphere(bounds)) continue;
      }
      const key=i+','+j;
      const entry=cache.get(key);
      if (entry) {
        entry.last=generation;
        if (entry.mesh) entry.mesh.castShadow=fromEye<4800 || fromAim<2400;
      } else wanted.push({i,j,key,priority:important?Math.min(fromAim,fromEye):4000+fromAim*.7+fromEye*.3,fromAim,fromEye});
    }
    wanted.sort((a,b)=>a.priority-b.priority);
    const start=performance.now();
    for (const {i,j,key,priority,fromAim,fromEye} of wanted) {
      if (!sync && priority>3650 && performance.now()-start>3.5) break;
      const plan=planVillage(frame,chart,i,j,claims,home,grid);
      const mesh=plan && villageMesh(plan,chart,material);
      if (mesh) {
        mesh.castShadow=fromEye<4800 || fromAim<2400;
        plant?.(mesh,plan.gardens);
        group.add(mesh);
      }
      cache.set(key,{mesh,lots:plan?.lots,last:generation});
    }
    for (const [key,entry] of cache) {
      if (entry.mesh) entry.mesh.visible=entry.last===generation;
      if (entry.last!==generation && (cache.size>192 || generation-entry.last>80)) {
        remove(entry);
        cache.delete(key);
      }
    }
  }
  function canPlant(x,z,r) {
    const i=Math.floor(grid.u(x,z)/SPACING), j=Math.floor(grid.v(x,z)/SPACING);
    const lots=cache.get(i+','+j)?.lots;
    return !lots || lots.planting(x,z,.68*r);
  }
  return {group,update,canPlant,clear};
}
