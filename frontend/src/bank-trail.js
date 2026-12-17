// Sun-bleached trails in packed sand. One centreline drives the broad
// tread, ragged shoulders, lights and feet. Both islands are 2.3 m high
// in their level interiors. Keep trails inland of the sandy beach slope.
import * as THREE from 'three';
import {P,paint,hash} from './target-works.js';
import {harbourPath,trip} from './harbour-path.js';
import {noise} from './island-relief.js';

const shoulder = paint(0x958265,P.earth);
const grit = paint(0xbfaa8b,P.sandbag);
const post = paint(0x827567,P.timber);
const cell = paint(0x39485a,P.roofDark);
const track = .028;

// A small timber lantern with a sloping photovoltaic tile. The bulb
// sits outside the reflector so it catches the eye from a low angle.
const panel = new THREE.BoxGeometry(1,1,1).toNonIndexed();
export function lantern(d,x,z,yaw=0,high=false) {
  const y = high ? 4.12 : 2.26;
  d.in(x,z,yaw,()=>{
    d.claim(0,0,.46,.5,.29);
    d.box(0,0,.26,.26,.31,P.old);
    d.box(0,0,.135,.135,y,post,.28);
    d.box(0,.13,.29,.46,.065,P.dark,y+.14);
    d.box(0,.24,.182,.19,.177,P.white,y-.038);
    d.bulb(0,.305,high?'white':'warm',high ? .91 : .576,y+.043);
    d.put(panel,P.galv,0,y+.298,0,.524,.062,.481,0,0,.31);
    d.put(panel,cell,0,y+.333,0,.489,.018,.452,0,0,.31);
  });
}

function ribbon(d,line,width) {
  const n = Math.ceil(line.length/.87), p = {};
  const rim = [], core = [];
  let previous;
  for (let i=0;i<=n;i++) {
    line.at(i*line.length/n,p);
    const u = Math.sin(p.yaw), v = Math.cos(p.yaw);
    const f = .48+.13*noise(p.x,p.z,4);
    function edge(side,outer) {
      const q = side*(width*f+.18*(hash(i,side)-.5)+(outer ? .125+.31*hash(side,i) : 0));
      return [p.x+q*u,outer ? .012 : track,p.z+q*v];
    }
    const next = [edge(-1,true),edge(-1,false),edge(1,false),edge(1,true)];
    if (previous) for (let k=0;k<3;k++) {
      const a = previous[k], b = previous[k+1], c = next[k+1], e = next[k];
      (k===1 ? core : rim).push(...a,...b,...c,...a,...c,...e);
    }
    previous=next;
    if (i%3===0) {
      const w = .32+.87*hash(i,71), q = width*(hash(i,14)-.5);
      d.stain('rut',p.x+u*q,p.z+v*q,w,.08+.21*hash(i,87),p.yaw,true,track+.012);
    }
  }
  for (const [data,material] of [[rim,shoulder],[core,grit]]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
    g.computeVertexNormals();
    d.put(g,material,0,0,0,1,1,1);
    g.dispose();
  }
}

export function trail(d,points,width=1.53,{posts=[],walkers=[],trips}={}) {
  for (let i=1; i<points.length; i++) {
    const [x,z] = points[i-1], [u,v] = points[i];
    const a = Math.atan2(z-v,u-x), len = Math.hypot(u-x,v-z);
    d.claim((x+u)/2,(z+v)/2,len,width,.63,a);
  }
  const radius = 2.38;
  const line = harbourPath(points,{radius});
  ribbon(d,line,width);
  for (const q of posts) {
    const side = Math.sign(q);
    const {x,z,yaw} = line.at(Math.abs(q),{},side*(.77+width*.5));
    lantern(d,x,z,yaw+(side>0 ? Math.PI : 0));
  }
  if (walkers.length) {
    const route = harbourPath(points.map(([x,z])=>d.where(x,z)),{height:2.3+track,radius});
    for (const person of walkers) trips.push(trip(route,person));
  }
}
