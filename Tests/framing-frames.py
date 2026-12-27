"""Additional check after Tests/footprint-render.sh, using the same run."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

def outline(a,share):
    # A pale stroke with a dark key line at each of the four edges. Measure
    # in physical pixels, so a single screen-wide texture cannot pass at UHD.
    h,w=a.shape
    scale=h/900
    peaks=[]
    for view in (a,a.T):
        height,width=view.shape
        half=round(height*share*.43)
        band=view[height//2-half:height//2+half]
        for side in (-1,1):
            middle=round(width*(1+side*share)/2)
            pad=round(4*scale)
            profile=band[:,middle-pad:middle+pad+1].mean(axis=0)
            gap=max(1,round(scale*.6))
            peak=pad-gap+int(profile[pad-gap:pad+gap+1].argmax())
            centre=profile[peak]
            peaks.append(centre>165 and centre-max(profile[:peak].min(),profile[peak+1:].min())>39)
    return peaks

def caption(a,x,y,width):
    scale=a.shape[0]/900
    crop=a[round((y+2)*scale):round((y+26)*scale),round((x+6)*scale):round((x+width)*scale)]
    # Dark instrument backing, bright glyphs, and clear top and bottom insets.
    text=(crop>161).mean(axis=1)
    rows=max(2,round(3*scale))
    return np.median(crop)<110 and text.mean()>.038 and max(text[:rows].mean(),text[-rows:].mean())<.025

def verify(run):
    assert not (run/'Failure.txt').exists()
    slot=run/(run/'Current.txt').read_text().strip()
    assert slot.parent==run and slot.is_dir()
    for n in range(1,5):
        row=json.loads((run/f'QA-{n:02}.json').read_text(encoding='utf-8-sig'))
        ratio=row['field']/row['span']
        assert abs(row['field']-1400)<.01 and abs(ratio-(1,2.25,.25,2.25)[n-1])<.001
        for live,path in [(True,run/f'QA-{n:02}.png'),(False,slot/f'Frame-{n:04}.png')]:
            with Image.open(path) as image:
                data=np.asarray(image.convert('L'))
            height,width=data.shape
            assert (width,height) in [(1600,900),(1440,900),(3840,2160)]
            x=.375*width*900/height
            edges=outline(data,.25)
            if live and n==3:
                assert all(edges) and caption(data,x,305.5,145),(path,'expected exposure outline and label',edges)
            else:
                assert not any(edges) and not caption(data,x,305.5,145),(path,'unexpected outline',edges)
            assert caption(data,223,172,245)==(live and n in (2,4)),(path,'close view notice')
    print('Live outline, zoomed and steered cues, nominal view and clean PNGs verified at',width,height)

if __name__=='__main__':
    if not __debug__:
        raise SystemExit('Assertions must be enabled')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run',type=Path)
    verify(parser.parse_args().run)
