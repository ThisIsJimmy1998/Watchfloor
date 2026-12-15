// A desk response can repeat the hidden decision in both its prose and its
// effect reason. Its later recovery also inherits the original title.
function deskUpdate(event, source) {
  const {id, t, kind, side, severity} = event;
  const pir = source.pir ?? source.effects?.[0]?.target?.pir;
  const subject = pir || 'Requirement';
  const recovery = `The temporary priority request for ${subject} has ended.`;
  const record = {id, t, kind, side, severity, pir};
  if (kind === 'white_recovery') {
    return {...record, title: `${subject} · Priority restored`, detail: recovery, effects: []};
  }

  const effects = (event.effects || []).filter(effect => effect.type === 'priority')
    .map(({type, operation, value, start, end}) => ({type, operation, value, start, end, target: {pir}}));
  const priority = effects.find(effect => effect.operation === 'set');
  const detail = priority ? `${subject} is now P${priority.value}.` : 'White Cell has updated the collection priority.';
  return {...record, end: event.end, title: `${subject} · Priority update`, detail, recovery, effects};
}

// Keep the complete public schedule in source order. Playback applies its own
// time cutoff, and the simulation keeps its original event ledger.
export function publicEvents(world) {
  const events = world.events || [];
  const redAssets = new Set((world.assets || []).filter(a => a.side === 'red').map(a => a.id));
  const isRed = e => e.side === 'red' || e.kind?.startsWith('red_') || redAssets.has(e.asset);
  const redEvents = new Set(events.filter(isRed).map(e => e.id).filter(Boolean));
  const hidden = id => redEvents.has(id) || id?.startsWith('RED-');
  const responses = new Map();
  const visible = events.filter(e => !isRed(e) && !hidden(e.id));
  for (const event of visible) {
    if (event.trigger_id || event.id?.startsWith('DESK-') || event.dependencies?.some(hidden)) {
      responses.set(event.id, event);
    }
  }
  return visible.map(event => {
    const parent = event.recovers ?? event.dependencies?.find(id => responses.has(id));
    const source = responses.get(parent) || responses.get(event.id);
    if (source) return deskUpdate(event, source);

    // Never pass actor state or decision records to the searchable ledger.
    const {observations, state_change, public_manifest, decision_id, tool, ...record} = event;
    if (record.effects) record.effects = record.effects.filter(effect => !redAssets.has(effect.target?.asset));
    return record;
  });
}
