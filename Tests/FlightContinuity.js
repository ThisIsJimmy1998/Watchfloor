// Inspect the launch window exposed by the original motion model after orders.
// Tests/render.sh covers native camera placement and presentation on Metal.
function checkDepartures(world) {
  const releases = new Set();
  const aircraft = ask('open', {world}).aircraft;
  const destinations = world.pirs.filter(p => !p.issued && !p.moving);
  requireThat(destinations.length >= 2, 'need two distinct fixed destinations');
  for (const a of aircraft) {
    if (a.phase !== 'parked') continue; // two exercise assets start aloft
    let previous;
    for (const p of destinations) {
      ask('open', {world});
      const asset = a.id, pir = p.id;
      action('order', asset, pir, 'close', 0);
      const at = t => ask('read', {asset, pir, t});
      const sample = t => at(t).aircraft.find(row => row.id === asset);
      const {roll, lift, runway, base} = sample(120).flight;
      requireThat(roll > 0 && lift > roll, asset + ' must have a queued departure');
      releases.add(base);
      const window = {base, runway, roll, lift};
      if (previous) same(window, previous, asset + ' departure changed with destination');
      previous = window;
      for (const t of [roll, lift-.001, lift, lift+20, lift+59.999]) {
        const view = at(t);
        requireThat(view.camera.state === 'airfield' && view.camera.live, asset + ' launch ended early');
      }
      for (const t of [lift+60, lift+60.001, lift+85]) {
        const view = at(t);
        requireThat(view.camera.state === 'transit' && !view.camera.live, asset + ' launch overran 60s');
        const motion = view.aircraft.find(r => r.id === asset);
        requireThat(motion.airborne && motion.flight.phase === 'climb', asset + ' physical climb shortened');
      }
      const save = ask('save').save;
      for (const edge of [lift+59.999, lift+60]) {
        const before = at(edge);
        const after = ask('open', {world, save, t:edge, asset, pir});
        same(after.aircraft, before.aircraft, asset + ' replay motion');
        same(after.camera, before.camera, asset + ' replay camera');
      }
    }
  }
  same(Array.from(releases).sort(), ['ANDERSEN','BASA','BAUTISTA'], 'departure coverage');
}
