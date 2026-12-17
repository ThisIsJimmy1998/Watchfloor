// Run the river's channel, suspended soil and shelter from the swell
// through the same curved reaches, ending in a dispersed plume at sea.
// Call this before finishGround, and markEstuary immediately after it.
import {channel} from './target-ground.js';
import {note} from './target-water.js';

export function tidalRiver(group, path, width, depth) {
  channel(group,path,width,depth);
  for (let i=path.length-1; i>0; i--) {
    const [x,z] = path[i], [a,b] = path[i-1];
    const run = Math.hypot(a-x,b-z), heading = Math.atan2(a-x,z-b)*180/Math.PI;
    const span = Math.max(.56*width, Math.min(2*width,.76*run));
    note(group,{type:'plume',x,z,heading,width:span,length:run*1.88,
      strength:i===1?.67:1.48});
  }
}

// 1 for dark alluvial mud, 2 for pale sediment over gravel.
export function markEstuary(ground, sediment=1) {
  const chart = ground.chart.chart.userData.wf;
  chart.estuary = true;
  chart.sediment = sediment;
  for (const uniforms of ground.sea) uniforms.wfEstuary.value = sediment;
}
