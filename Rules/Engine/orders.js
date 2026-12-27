// Display the order accepted between minute ticks immediately. No aircraft
// position, fuel, runway or access is changed. See tasking-ui.js at 4242bba.
import {STEP,aircraftAt} from './src/game.js';
import {dtg,hhmm} from './src/geo.js';
import {findCollector} from './src/sensors.js';

// Match the original order acknowledgement after acceptance. A pending
// order begins on a minute tick. Release and station ETA are distinct.
export function orderReceipt(game,{order,rtb}) {
  const {asset,pir,t}=order;
  const name=findCollector(game.world,asset)?.name || asset;
  if(rtb)return name+' · '+pir+' out of range · returning for fuel';
  const slot=aircraftAt(game.sim,asset,Math.ceil(t/STEP)*STEP);
  const at=aircraftAt(game.sim,asset,t+STEP+1);
  const wait=slot?.phase==='queued'?' · runway '+slot.runway+' at '+dtg(slot.launchAt):'';
  return name+' tasked to '+pir+wait+(at?.eta?' · on station '+dtg(at.eta):'');
}

export function assignment(game,id,t,at=aircraftAt(game.sim,id,t)) {
  if(!at || at.lost)return null;
  const tick=Math.floor(t/STEP)*STEP;
  const next=game.log.orders.findLast(o=>o.asset===id && !o.crew && o.t>tick && o.t<=t);
  if(next) {
    if(game.sim.events.some(e=>e.kind==='fuel' && e.request===next.id))
      return {stage:'recall',detail:'Returning for fuel'};
    if(next.rtb)return {stage:'recall',detail:at.phase==='queued'?'Launch cancellation requested':'Recall requested'};
    return {stage:'pending',pir:next.pir,profile:next.profile,detail:'Order accepted · starts '+hhmm(tick+STEP)};
  }
  return at.pir && ['queued','transit','station','hold'].includes(at.phase)
    ? {pir:at.pir,profile:at.profile,stage:at.phase} : null;
}
