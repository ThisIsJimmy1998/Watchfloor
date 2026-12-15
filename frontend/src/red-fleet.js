// Fictional livery keys shared by the chart, camera and the photo album.
// Changing skins never creates a track or changes where it is visible.
export function redFlight(asset) {
  if (asset?.side && asset.side !== 'red') return null;
  if (asset?.kind && asset.kind !== 'aircraft') return null;
  if (/^R-AIR-\d+$/.test(asset?.id)) return 'kestrel';
  if (/^R-PATROL-\d+$/.test(asset?.id)) return 'morrow';
  return null;
}

export function redSurface(type) {
  return type === 'onyx' || type === 'ember';
}

// Flush nonslip coating. Close shades of slate and staggered wear along
// the outer edges keep the surface continuous with the surrounding deck.
export function dressDeck(type, {box,finish}) {
  const width=type==='onyx' ? .97 : .83;
  const x=-3.31;
  const edge=.032;
  const shades=[0x3e484e,0x404a50,0x3d474e];
  const worn=[0x50595d,0x465157,0x495359,0x454f55];
  let start=x-.59;
  for(const [i,length] of [.327,.502,.351].entries()){
    box(shades[i],start+length/2,.002,0,length,.008,width-2*edge);
    start+=length;
  }
  for(const side of [-1,1]){
    const z=side*(width-edge)/2;
    let u=x-.59;
    for(const [i,length] of [.16,.29,.22,.34,.17].entries()){
      box(worn[(i+side+1)%worn.length],u+length/2,.002,z,length,.008,edge);
      u+=length;
    }
  }
  finish();
}
