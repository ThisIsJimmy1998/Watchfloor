// Street coordinates follow the district that placed them. Resolve
// junctions in one island frame so the footways stop at the kerb of
// a crossing street, even when the two districts meet at an angle.
import {P, paint} from './target-works.js';
import {ground, waterfront} from './subi-coast.js';

const paving = {...P.old, color:0x948880};
const asphalt = {...P.joint, color:0x797579};
const concrete = {...P.kerb, color:0xb4aaa0};
const white = paint(0xdcd8c8, P.joint);

function segment([x,z], [a,b], width, pitch) {
  const len = Math.hypot(a-x,b-z);
  return {x,z,u:(a-x)/len,v:(b-z)/len,len,width,pitch};
}

export function avenue({d,avenues}, pts, width = 8, pitch = 54) {
  const path = pts.map(([x,z]) => d.where(x,z));
  for (let i = 1; i < path.length; i++) {
    const a = segment(path[i-1],path[i],width,pitch);
    if (a.len > .01) avenues.push(a);
  }
}

// Parameter intervals on the street or sidewalk that do not cross
// another strip of tarmac. 'side' is measured from the centreline.
function freeSpans(a, others, side, pad) {
  const cuts = [];
  for (const b of others) {
    const cross = a.u*b.v - a.v*b.u;
    if (Math.abs(cross) < .17) continue;
    const dx = b.x - a.x, dz = b.z - a.z;
    const at = (side + dx*a.v - dz*a.u) / cross;
    if (at < -5.5 || at > b.len + 5.5) continue;
    const x = dx*a.u + dz*a.v + at*(a.u*b.u + a.v*b.v);
    const r = (b.width*.5 + pad)/Math.abs(cross);
    if (x+r > 0 && x-r < a.len) cuts.push([x-r,x+r]);
  }
  cuts.sort((p,q) => p[0] - q[0]);
  const spans = [];
  let from = 0;
  for (const [lo,hi] of cuts) {
    if (lo > from + 1) spans.push([from,lo]);
    from = Math.max(from,hi);
  }
  if (a.len > from + 1) spans.push([from,a.len]);
  return spans;
}

function fixture({d,lights}, x, side, half) {
  const base = (half+1.92)*side, arm = half*side;
  d.pole(x,base,.091,6.85,P.galv);
  d.box(x,(base+arm)/2,.112,1.92,.13,P.steel,6.74);
  d.box(x,arm,.39,.91,.19,P.dark,6.69);
  d.box(x,arm,.27,.73,.059,P.white,6.637);
  d.bulb(x,arm,'cool',1.45,6.627);
  lights.pool(...d.where(x,arm*.4),22,{kind:'cool',gain:.12});
}

export function finishAvenues(ctx) {
  const {d, avenues, walks} = ctx;
  const all = avenues.concat(waterfront.map((p,i) =>
    segment(p,waterfront[(i+1)%waterfront.length],10)));
  for (const a of avenues) d.in(a.x,a.z,Math.atan2(-a.v,a.u),() => {
    const half = a.width*.5;
    d.plate(a.len*.5,0,a.len,a.width,a.width < 7.7 ? paving : asphalt,.087);
    for (const side of [-1,1]) {
      const edge = (half+1.2)*side;
      for (const [lo,hi] of freeSpans(a,all,edge,.054)) {
        d.run(lo,edge,hi,edge,2.36,.151,concrete);
        d.line(lo,side*(half-.35),hi,side*(half-.35),.18,P.old,.095);
        if (hi-lo < 40) continue;
        const path = [lo+3,hi-3].map(x=>[...d.where(x,(half+.81)*side),ground+.151]);
        walks.push(path);
      }
    }
    let side = 1;
    for (const [lo,hi] of freeSpans(a,all,0,2.34)) {
      if (hi-lo < 8) continue;
      const crossing = a.width >= 8 && lo > 0 && hi-lo > 35;
      const start = crossing ? lo+4.32 : lo;
      if (crossing) {
        for (let z=-half+.78; z<half-.46; z+=.93) d.plate(lo+.5,z,2.96,.51,white,.105);
        d.plate(lo+3.42,-half*.5,.38,half-.47,white,.105);
      }
      if (a.width >= 7.6) d.line(start,0,hi,0,.154,white,.108,2.9,5.61);
      const n = Math.max(1, Math.round((hi-lo)/a.pitch));
      for (let i=0;i<n;i++) {
        fixture(ctx,lo+(i+.5)*(hi-lo)/n,side,half);
        side = -side;
      }
    }
  });
}
