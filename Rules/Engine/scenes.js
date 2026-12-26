// Native scene descriptors for the ten exercise targets. Geometry is in metres east/south
// of each target centre. Evidence is separate from the visible models and stays in the rules.
// Source layouts: scenes-sea, scenes-reef, scenes-yulin and yulin-harbour, 4242bba.
import {afloat, isMoving, trackState, headingAt} from './src/tracks.js';
import {eastSite, westSite, BERTHS, QUAY, PIERS, STANDS} from './src/yulin-plan.js';
import {fromStation, REAL_BEARING} from './src/reef-plan.js';
import {STANDS as APRON, apronAt, sortiePose} from './src/sorties.js';
import {sortieAttitude} from './src/sortie-attitude.js';
import {harbourPassage, column} from './src/harbour-passage.js';
import {random} from './src/scene-random.js';

const rad = Math.PI/180;
function turn(degrees,x,z) {
  const c = Math.cos(degrees*rad), s = Math.sin(degrees*rad);
  return [x*c-z*s,x*s+z*c];
}
function reef([x,z],station=false) {
  const [u,v]=turn(REAL_BEARING+90,x,z+40);
  return [u-(station?548:0),v-40+(station?1668:0)];
}
// The nose points into the stand. Back out and swing west onto the lane,
// then follow the course normally. Both first bends fit inside 50 m of
// the stand (22 or 40 m to the lane), well short of the next turn.
function apronYaw(a, [u, v], parked) {
  if (a.heading == null) return parked;
  const yaw = -a.heading*rad;
  if (a.phase !== 'taxi' && a.phase !== 'taxi-in') return yaw;
  const distance = Math.hypot(a.u - u, a.v - v);
  if (distance >= 50) return yaw;
  const nose = a.phase === 'taxi' ? -yaw : yaw;
  const f = Math.min(1,distance/8);
  return parked+(nose-parked)*f*f*(3-2*f);
}

// The long leg home can double back almost 180 degrees where it meets
// final approach. A course measured across that corner flips in a single
// frame. Average the unwrapped course over a fixed twelve-second interval.
// Anchor the samples to watch time so pauses and seeks need no history.
function airborneYaw(a, spot, sortie, t) {
  const wing=sortie.slots.indexOf(a.slot);
  const second=Math.floor(t+.5);
  let sum=0, angle, first;
  for (let i=-6;i<=6;i++) {
    const {heading}=sortiePose(sortie,wing,second+i,spot);
    if (i===-6) first=angle=heading;
    else angle+=(((heading-angle+180)%360+360)%360)-180;
    if (i<6) sum+=angle;
  }
  return -rad*(sum+(t+.5-second)*(angle-first))/12;
}


// The pusher starts and stops over four seconds. Round by whole revolutions
// across the original movement so a seek and a continuous view agree.
function pusherPose(sortie,t) {
  if (!sortie) return 0;
  const period=2*Math.PI, ramp=4, span=sortie.in-sortie.taxi-ramp;
  if (!(span>0)) return 0;
  const speed=Math.round(span*41/period)*period/span;
  const elapsed=t-sortie.taxi, left=sortie.in-t, edge=Math.min(elapsed,left);
  const u=edge/ramp, run=edge<ramp ? ramp*u**3*(1-.5*u) : edge-ramp*.5;
  return ((elapsed<=left ? run : span-run)*speed)%period;
}

export function layout(world,p,t,ccd) {
  const objects=[], evidence=[], result={objects,evidence};
  if (!afloat(world,p,t)) return result;
  const moving=isMoving(world,p) && p.track, variant=p.variant;
  const heading=moving ? headingAt(p.track,t) : null;
  const active=variant==='true', benign=variant==='benign';
  const object=(kind,x,z,heading=0,extra={}) => objects.push({kind,x,z,heading,...extra});
  const anchor=(x,z,r) => evidence.push({x,z,r});
  function company(drawn,rows,area) {
    const angle=moving ? (p.axis ?? drawn)-drawn : 0;
    const kn=moving ? trackState(p.track,t).kn : 0;
    for (const [kind,x,z,finish] of rows) object(kind,...turn(angle,x,z),heading ?? drawn,{kn,...finish});
    anchor(...turn(angle,area[0],area[1]),area[2]);
  }
  switch (p.key) {
    case 'COMBATANTS':
      if (active) company(184,[['destroyer',-40,-420],['destroyer',30,470,{helicopter:true}]],[0,20,700]);
      else if (benign) company(186,[['cable',0,-60],['tug',150,120]],[60,20,420]);
      else company(184,[['tender',-20,-260],['submarine',40,240]],[10,0,520]);
      break;
    case 'SAG':
      if (active) company(120,[['cruiser',0,0],['frigate',-760,-560,{helicopter:true}],['frigate',-620,640],['frigate',820,250,{helicopter:true}]],[0,0,1100]);
      else if (benign) {
        for (const [x,z,h,L] of [[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]]) object('bulk',x,z,h,{L});
        anchor(60,-40,1100);
      } else {
        for (const [x,z,h] of [[-520,-220,80],[560,260,100]]) {
          object('replenishment',x,z,h); object('tanker',x+40,z+190,h);
          for (let i=0;i<3;i++) object('trawler',x-60+i*62,z+30,h);
          for (let i=0;i<2;i++) object('trawler',x-30+i*70,z+222,h);
        }
        anchor(20,60,1000);
      }
      break;
    case 'MILITIA':
      if (benign || ccd) {
        const rnd=random(p.key+'/'+variant);
        for (let i=0;i<16;i++) rnd();
        for (let i=0;i<40;i++) object(ccd?'trawler':'fishing',-900+rnd()*1800,-330+rnd()*630,60+rnd()*40);
        if (!ccd) for(let i=0;i<5;i++) object('fishing',-470+i*44,-385+(i%2)*8,20+i*30);
        anchor(0,-160,900);
      } else {
        [[-520,-190],[60,-40],[560,-260]].forEach(([x,z],c)=>{
          const n=[14,13,13][c];
          if (!active) object('missileboat',x,z,70);
          for(let i=0;i<n;i++) {
            const row=i%2?1:-1, k=Math.floor(i/2)-Math.floor(n/4);
            object('trawler',x+row*29+(i%3)*2,z+k*10.6+(!active && !k?14*row:0),70+row*2,
              {tint:i+c,cargo:active && c===1 && (i===4 || i===7)});
          }
          anchor(x,z,130);
        });
      }
      break;
    case 'DREDGE':
      if (ccd) for(let i=0;i<11;i++) object('trawler',-386+i*15,205+(i%2)*5,4+i%3);
      if (active) {
        object('dredger',-560,120,60); object('dredger',-330,-20,75); object('dredger',-80,-150,55);
        object('fill',640,150); anchor(-320,-20,330); anchor(620,190,220);
      } else if(benign) {
        object('wreck',380,250,30); object('cranebarge',300,150,40); object('survey',170,20,110); object('survey',470,60,300);
        anchor(330,130,260);
      } else {
        object('heavylift',-250,130,70); object('barge',-60,250,80); object('barge',-330,300,70); object('platform',-110,360);
        anchor(-180,240,300);
      }
      break;
    case 'BARRIER':
      if(p.parts && !p.of) anchor(-640,-200,700);
      else if(active) {
        object('boom',-640,-200,96); object('workboat',-20,-150,96); object('workboat',40,-40,80);
        for(let i=0;i<5;i++) object('pontoon',30+i*3,-24+i*5);
        anchor(-640,-200,700);
      } else if(benign) {
        const angle=(heading ?? 51)-51;
        for(let i=0;i<10;i++) object('pen',...turn(angle,(p.of?-432:-620)+i*96,(p.of?351:330)-i*78),51+angle);
        for (const [x,z] of p.of ? [[588,-449],[658,-379]] : [[400,-470],[470,-400]]) object('workboat',...turn(angle,x,z),52+angle);
        anchor(p.of?0:-180,p.of?0:-20,640);
      } else if(p.of) company(90,[['workboat',40,-125],['workboat',-40,125]],[0,0,560]);
      else { object('workboat',-420,-210,90); object('workboat',330,40,270); anchor(-40,-90,560); }
      break;
    case 'RADARS':
      [[-150,-120],[130,-110]].forEach(([x,z],i)=>{
        const at=(dx=0,dz=0)=>reef(fromStation([x+dx,z+dz]),true);
        anchor(...at(),55);
        if (ccd) { object('tarp',...at()); object('tarp',...at(60,46)); }
        else if(active) object('radar',...at(),i*1.3/rad);
        else if(benign) object(i?'plant':'dome',...at());
        else { object('tel',...at(-14,-6)); object('tel',...at(14,8)); }
      });
      break;
    case 'FIGHTERS':
      const rnd=random(p.key+'/'+variant);
      for (const a of apronAt(benign ? [] : p.sorties,t,APRON)) {
        const stand=APRON[a.slot], parked=Math.PI/2+(active?.04*(a.slot%3-1):benign?.3*(rnd()-.5):0);
        const sortie=a.phase==='parked' ? null : p.sorties.find(s=>s.n===a.sortie && s.slots.includes(a.slot));
        const yaw=a.phase==='air' ? airborneYaw(a,stand,sortie,t) : apronYaw(a,stand,parked);
        // The original visual rig uses radians. Preserve the planned track and evidence positions.
        const pose=benign ? {} : sortieAttitude(a,stand,sortie,t);
        if (!active && !benign) {
          pose.prop=pusherPose(sortie,t);
          pose.swept=!!sortie && Math.min(t-sortie.taxi,sortie.in-t)>=1.2;
        }
        object(active?'fighter':benign?'decoy':'uav',...reef([a.u,a.v]),(REAL_BEARING+180-yaw/rad+360)%360,
          {alt:a.y,phase:a.phase,...pose});
      }
      if (!active && !benign) for(const x of [-210,0,210]) object('van',...reef([x,-128]));
      anchor(0,-40,230);
      break;
    case 'AMPHIB': {
      const site=eastSite(STANDS.AMPHIB.point);
      const fleet=active?['lhd','lhd','lhd','lhd']:benign?['roro','roro','hospital','roro']:['minelayer','auxiliary','minelayer','auxiliary'];
      fleet.forEach((kind,i)=>{
        const block='berth'+(i+1), beam={lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[kind];
        object(kind,...site.point(BERTHS[i],QUAY+9+beam,block),site.heading(90,block),{covered:ccd});
        anchor(...site.point(BERTHS[i],-178,block),120);
      });
      anchor(...site.point(-100,-440,'lanes'),260);
      if (active) {object('vehicle',...site.point(-520,-470,'lanes'),0,{count:108,columns:27,dx:9.5,dz:14});object('truck',...site.point(230,-470,'lanes'),90,{count:24,columns:12,dx:12,dz:16});}
      else if (benign) object('bus',...site.point(-360,-440,'lanes'),0,{count:12,columns:6,dx:22,dz:20});
      else for (const x of [-300,130]) object('mines',...site.point(x,-440,'lanes'),0,{count:34});
      break;
    }
    case 'SUBS': {
      const site=westSite(STANDS.SUBS.point);
      PIERS.forEach((x,i)=>{
        const block='pier'+(i+1), point=site.point(x+17,-62,block);
        if((!active && !benign) || i%2===0) object('ssbn',...point,site.heading(0,block));
        else if(ccd) object('cover',...point,site.heading(0,block));
        anchor(...point,80);
      });
      for(const x of [-330,-130]) {
        const point=site.point(x,-250,'docks');
        if(benign) object('ssbn',...point,site.heading(0,'docks'),{dock:true});
        anchor(...point,110);
      }
      if (active || benign) {
        for(const z of [330,400,470]) object('ssn',...site.point(-470,z+16,'point'),site.heading(90,'point'));
        object('tender',...site.point(-330,545,'point'),site.heading(90,'point'));
      } else { object('tender',-850,418,200); object('tug',-740,558,222); }
      anchor(...site.point(-470,400,'point'),170);
      break;
    }
    case 'SORTIE': {
      const site=eastSite(STANDS.SORTIE.point);
      if (p.of) {
        if(!benign) company(180,column(variant),[0,0,700]);
        break;
      }
      if (benign) for(const [x,z,h] of [[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]]) object('lhd',x,z,h);
      const sailing=p.parts?.moving;
      if (!benign && sailing?.track && t<sailing.leaves) {
        for (const path of harbourPassage(variant,sailing,site)) {
          const pose=path.at(t);
          object(path.kind,pose.x,pose.z,pose.heading,{kn:pose.kn});
        }
      }
      if ((!active && !benign) || (active && ccd && t>=sailing?.leaves)) BERTHS.forEach((x,i)=>{
        if (active && i%2) return;
        const block='berth'+(i+1);
        object(active?'decoy':'lhd',...site.point(x,QUAY+27,block),site.heading(90,block),{covered:ccd});
      });
      if (p.parts) {anchor(0,-1127,500);anchor(0,-420,650);}
      else if(ccd) {
        BERTHS.forEach((x,i)=>anchor(...site.point(x,QUAY+27,'berth'+(i+1)),130));
        anchor(0,300,500);
      } else {
        if(active) [420,780,1140,1500].forEach((z,i)=>object('lhd',30+i*14,z,180));
        else if(!benign) for(let i=0;i<8;i++) object('fac',-30+(i%2)*22,-150+i*175,180);
        anchor(...(active?[40,900,700]:benign?[0,-420,650]:[0,480,700])); anchor(0,-1127,500);
      }
      break;
    }
    default: throw new Error('Unknown exercise scene '+p.key);
  }
  return result;
}
