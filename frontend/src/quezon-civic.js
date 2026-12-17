// Low, pale civic buildings under a much higher tree line. The triangular
// ensemble and the three garden courts form one footprint, seen from the
// park in the reference. Coordinates are relative to Memorial Circle.
import {P} from './target-works.js';
import {tone} from './target-core.js';
import {footpath} from './town-life.js';
import {random} from './target-ground.js';

const limestone=tone(0xd6c8a3,.6,.52), pale=tone(0xe1d8be,.63,.53);
const slate=tone(0x73838b,.81,.59), skylight=tone(0x708c96,.65,.42);
const grass=tone(0x577043,.23,.44), path=tone(0xa6a395,.2,.6);
const tau=Math.PI*2;

export function civicCourt(ctx) {
  const {d,b,plan,lights,trees,elevation,walks,palms}=ctx;
  const rnd=random('QUEZON-CIVIC');
  const x=-868,z=59,yaw=.372;
  plan.stamp(x,z,365,338,yaw,0x394c2d,0,3,true);
  plan.stamp(x,z,249,249,yaw,0x475e39,0,4,true);
  d.in(x,z,yaw,()=>{
    function line(points,n,seed,width=1.64,loop=false) {
      const route=points.map(p=>d.where(...p));
      for(let i=1;i<points.length;i++) b.run(...points[i-1],...points[i],width+1.4,0,path,.108);
      walks.push(footpath(route,{count:n,height:elevation+.13,seed,width,loop}));
    }
    function wing(u,v,length,depth,height,turn) {
      const [tx,tz]=d.where(u,v);
      plan.stamp(tx,tz,length,depth,turn+yaw,0xa5acaa,255,4);
      d.in(u,v,turn,()=>{
        b.box(0,0,length+1.8,depth+2.2,.84,P.old);
        b.box(0,0,length,depth,height-.84,limestone,.84);
        b.box(0,0,length+.73,depth+.57,.72,pale,height);
        b.taper(0,0,length+1.1,depth+.92,1.73,slate,height+.72,0,.88);
        b.box(0,0,length*.89,.44,.27,P.galv,height+2.38);
        const bays=Math.round(length/5.2);
        for (let side of [-1,1]) {
          const front=side*depth*.5;
          for (let f=0;f<3;f++) {
            const y=1.38+(height-1.38)/3*f;
            b.box(0,front,length-.3,.24,2.26,f?P.glass:slate,y);
            b.box(0,front,length+.32,1.74,.26,pale,y+2.29);
            b.box(0,front,length+.58,.69,.18,pale,y-.18);
          }
          for (let j=0;j<=bays;j++) {
            const a=(j/bays-.5)*(length-.19);
            b.box(a,front,.55,1.64,height,limestone);
            b.box(a,front+side*.85,.18,.22,height-.4,pale,.38);
          }
          for(let i=0;i<3;i++) b.box(0,front+side*(1.1+i*.44),7.8,.55,.62-.174*i,P.fresh);
          lights.lamp(...d.where(0,front+side*1.1),'warm',.62,3.6);
        }
      });
    }
    const ring=[];
    for(let n=0;n<=51;n++) {
      const a=tau*n/51;
      ring.push([121*Math.cos(a),121*Math.sin(a)]);
    }
    line(ring,32,381,2.9,true);
    for(let n=0;n<3;n++) {
      const a=n*tau/3;
      wing(39.8*Math.sin(a),39.8*Math.cos(a),137,18.4,12.9,a);
      // Three colonnades link the courtyard to the central hall.
      wing(-37.6*Math.sin(a),-37.6*Math.cos(a),67,13.1,11,a+Math.PI/2);
      d.in(0,0,a,()=>{
        b.box(0,43,26.7,21.8,14.41,pale);
        b.taper(0,43,27.76,22.37,2.2,slate,14.4,0,.66);
        for(const k of [-1,1]) {
          b.box(k*6.7,55,1.23,2.63,8.5,limestone);
          b.box(k*6.7,55,1.64,2.95,.48,pale,8.5);
          for(let j=-2;j<=2;j++) b.box(k*(3.23+j*.94),54.07,.87,.41,3.2,P.glass,.89);
          for(let j=0;j<7;j++) {
            const [u,v]=d.where(k*(24+rnd()*4),63+j*7.4);
            palms.push([u,elevation,v,4.8+rnd()*3.62]);
          }
        }
        b.box(0,55,17.6,5.83,1.17,limestone,8.96);
        for(let i=0;i<6;i++) b.box(0,55+i*.53,13.1,.58,.87-i*.123,P.concrete);
        b.plate(0,86,35,51,grass,.09);
        b.plate(0,84,6,65,P.fresh,.094);
        for(let k of [-1,1]) {
          b.plate(0,86+k*21,36,3,path,.099);
          b.plate(k*17,85,3.2,48,path,.097);
          for(let i=-2;i<=2;i++) {
            const [u,v]=d.where(k*(32+rnd()*13),79+i*10);
            trees.push([u,elevation,v,7.9+6*rnd()]);
          }
        }
        line([[0,58],[0,65],[-17,65],[-17,107],[17,107],[17,65],[0,65]],13,107+n,1.31);
        line([[0,121],[0,107],[17,107],[17,64]],5,147+n,1.25);
        d.spot(0,85,11.81,path,.119);
        d.cyl(0,85,6.64,.59,P.concrete,.111);
        d.cyl(0,85,5.75,.08,grass,.7);
        for(let j=0;j<8;j++) {
          const a=tau*j/8,u=6.2*Math.cos(a),v=85+6.2*Math.sin(a);
          b.box(u,v,.38,.44,1.5,P.cream,.48);
          lights.lamp(...d.where(u,v),'warm',.58,2.12);
        }
        for(let j=0;j<48;j++) {
          const r=102+10*rnd(),p=-1.02+rnd()*.58;
          const [u,v]=d.where(r*Math.sin(p),r*Math.cos(p));
          trees.push([u,elevation,v,6.33+7.2*rnd()]);
        }
      });
    }
    d.cyl(0,0,15,15.3,pale);
    d.cyl(0,0,14.6,1.74,P.glass,15.3);
    d.cyl(0,0,15.4,.76,limestone,17);
    d.cyl(0,0,13.7,.42,slate,17.76);
    d.cyl(0,0,9.7,.38,skylight,18.18);
    for (let k=0;k<6;k++) b.box(0,0,19.5,.15,.23,P.white,18.56,k*Math.PI/6);
    d.cyl(0,0,1.42,.53,P.steel,18.56);
  });
}
