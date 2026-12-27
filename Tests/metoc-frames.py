"""Measure the watch QA-26 forecast using the actual header and value glyphs."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('frames',type=Path,nargs='+',help='QA-26 PNG or containing Run folder')
parser.add_argument('--negative',action='store_true',help='require the former misaligned table')
args=parser.parse_args()

def groups(mask,gap):
    ix=np.flatnonzero(mask)
    return [(cut[0],cut[-1]+1) for cut in np.split(ix,np.flatnonzero(np.diff(ix)>gap)+1) if len(cut)]

def measure(file):
    with Image.open(file) as frame:
        w,h=frame.size
        s=min(w/1440,h/900)
        # Search the whole forecast area. Do not assume a column centre,
        # line height, text width, or percentage alignment from the layout.
        x0=round(min(w*.397,716*s)+31*s)
        cells=np.asarray(frame.crop((x0,round(365*s),round(w-60*s),round(h-260*s))).convert('RGB'))
    mask=cells.max(axis=2)>135
    rows=[(y,z) for y,z in groups(mask.any(axis=1),3*s) if z-y>=5*s]
    assert len(rows)>=5,(file,'missing time or sector',rows)
    columns=[]
    hues=[]
    height=[]
    for y,z in rows[:5]:
        words=groups(mask[y:z].any(axis=0),8*s)
        assert len(words)>=4,(file,'missing sector or cell',words)
        fields=words[-3:]
        assert all(10*s<=b-a<=80*s for a,b in fields),(file,'numeric field',fields)
        columns.append([(x0+(a+b)/2)/s for a,b in fields])
        height.append((z-y)/s)
        means=[]
        for a,b in fields:
            pixels=cells[y:z,a:b]
            means.append(np.median(pixels[pixels.max(axis=2)>165],axis=0))
        hues.append(means)
    cols=np.array(columns)
    error=np.abs(cols[1:]-cols[0]).max()
    print(f'{w}×{h}  00:00Z / 03:00Z / 05:30Z at {cols[0].round(1)}, '
          f'Yulin {cols[3].round(1)}, max centre offset {error:.2f} logical px')
    if args.negative:
        # The former table places Yulin's final value nearest the middle
        # time. Reject unrelated frames or a partial control as well.
        assert error>60 and np.argmin(abs(cols[0]-cols[3,2]))==1,(file,'expected old grid',cols)
        return
    assert error<=2.5,(file,'forecast shifted relative to its headers',cols)
    assert np.diff(cols[0]).min()>115 and min(height[1:])>=12,(file,'readability',height)
    colors=np.asarray(hues)
    assert np.all(colors[0,:,2]>colors[0,:,0]+45),(file,'time headings',colors[0])
    # Original METOC thresholds. In the seed-42 0000Z briefing, Yulin
    # is 14%, 13%, 36%. All other sectors are above sixty percent.
    swatches=np.array([[255,158,144],[244,195,137],[132,229,206]],dtype=float)
    def chroma(rgb):
        return rgb/np.maximum(1,rgb.max(axis=-1,keepdims=True))
    distances=np.linalg.norm(chroma(colors[1:])[:,:,None,:]-chroma(swatches),axis=3)
    expected=[[2,2,2],[2,2,2],[0,0,1],[2,2,2]]
    assert distances.min(axis=2).max()<.17 and np.array_equal(distances.argmin(axis=2),expected),(file,'forecast tiers',colors)

for entry in args.frames:
    measure(entry/'QA-26.png' if entry.is_dir() else entry)
