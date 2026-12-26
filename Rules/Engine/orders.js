// Display the order accepted between minute ticks immediately. No aircraft
// position, fuel, runway or access is changed. See tasking-ui.js at 4242bba.
import {STEP,aircraftAt} from './src/game.js';
import {hhmm} from './src/geo.js';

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
