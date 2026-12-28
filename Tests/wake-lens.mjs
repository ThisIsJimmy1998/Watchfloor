import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import '../Rules/Engine/bridge.js';
import assert from 'node:assert/strict';
const folder=process.argv[2],width=Number(process.argv[3]),height=width*9/16,worlds=new Map();
for(const name of readdirSync(folder)) {
  const path=resolve(folder,name,'Exercise.json');
  if(existsSync(path)) {
    const world=JSON.parse(readFileSync(path));
    worlds.set(world.seed,world);
  }
}
function call(op,data) {
  const result=JSON.parse(globalThis.watchRequest(JSON.stringify({op,...data})));
  if(!result.ok)throw Error(result.why);
  return result;
}
// The three-display-pixels-per-sample limit changes slightly with each
// satellite position. Compute the constrained width from the original
// scenario and camera, independently of the native frame metadata.
for(let i=1;i<=8;i++){
  const row=JSON.parse(readFileSync(resolve(folder,'QA-0'+i+'.json')));
  if(i==1||i==5)call('open',{world:worlds.get(row.seed)});
  const {asset,t,pir,mode}=row;
  const req={asset,t,pir,mode,width,height};
  const o=call('lens',req).camera.objects[0], a=o.heading*Math.PI/180;
  const pan={x:o.x-130*Math.sin(a),z:o.z+130*Math.cos(a)};
  const c=call('lens',{...req,pan,field:i<=4?720:400}).camera;
  assert.ok(c.live && c.ok && c.mode===mode && Math.abs(c.field-row.width)<.01, 'lens width '+i);
  assert.ok(Math.hypot(c.panX-row.panX,c.panZ-row.panZ)<.01,'wake aim '+i);
}
