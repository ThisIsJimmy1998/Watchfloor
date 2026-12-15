// Explicit inputs for replay tests. Production derives the notices and
// restoration times from the moves, including a loss through handover.
export function coastHold(asset) {
  return {asset, start:420, t:540, end:660, art:'hold', setting:'coast'};
}

export function offshoreLoss(asset, t=8100, end=t+240) {
  return {asset, start:t-120, t, end, art:'loss', setting:'offshore'};
}

export function redActions(first, second) {
  return [
    coastHold(first),
    {asset:second, start:3840, t:3900, end:4110, art:'glare', setting:'glare'},
    offshoreLoss(first),
  ];
}
