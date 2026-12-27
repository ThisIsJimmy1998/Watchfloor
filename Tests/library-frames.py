"""Compare actual card pixels with the original clean exposures, including the release boundary."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

if not __debug__:
    raise SystemExit("Assertions must be enabled.")
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("run",type=Path)
m=p.add_mutually_exclusive_group()
for name in ("uhd","narrow","handheld"):
    m.add_argument("--"+name,action="store_true")
args=p.parse_args()
run=args.run
assert not (run/"Failure.txt").exists()
slot=run/(run/"Current.txt").read_text().strip()
size=(3840,2160) if args.uhd else (1440,900) if args.narrow else (1280,800) if args.handheld else (1600,900)
scale=size[1]/900
w=size[0]/scale
width=min(w-64,1690)
x=(w-width)/2
tile=(width-16)/2
height=(900-181-133-32)/3
iw=min(296,tile*.385)
ih=height-26
ratio=size[0]/size[1]
d=min(iw,ih*ratio)
e=d/ratio

def crop(image,l,t,r,b):
    return image.crop(tuple(round(z*scale) for z in (l,t,r,b)))

def sample(image):
    # Average away filtering and one-pixel subpixel alignment differences.
    thumb=image.convert('L').resize((80,45),Image.Resampling.BOX)
    return np.array(thumb,dtype=float)[1:-1,1:-1].ravel()

steps=[2,*range(10,23)]
for ext in ['png','json']:
    assert set(run.glob('QA-*.'+ext))=={run/f'QA-{n:02}.{ext}' for n in steps}
originals={}
assert len(list(slot.glob("Frame-*.png")))==8
for i in range(1,9):
    name=slot/f"Frame-{i:04}.png"
    assert (slot/(name.name+".view")).is_file()
    with Image.open(name) as image:
        assert image.size==size
        originals[i]=sample(image)
        assert originals[i].std()>4,(i,"blank exposure")
matches=[]
for n in steps:
    r=json.loads((run/f'QA-{n:02}.json').read_text())
    assert r["step"]==n
    with Image.open(run/f'QA-{n:02}.png') as image:
        assert image.size==size
        if n in (12,16):
            assert r["inspect"]==(2 if n==12 else 1)
            continue
        header=np.asarray(crop(image,x,141,x+width-465,170).convert('RGB'),dtype=float)
        amber=(header[:,:,0]>120)&(header[:,:,0]>header[:,:,2]+50)
        assert (amber.sum()>24*scale*scale)==(n!=17 and (n<15 or 18<=n<=20)),(n,"order status",amber.sum())
        for j in range(6):
            l=x+(tile+16)*(j%2)
            t=181+(height+16)*(j//2)
            a=l+13+(iw-d)/2
            b=t+13+(ih-e)/2
            thumb=sample(crop(image,a,b,a+d,b+e))
            if j>=len(r['visible']):
                # The no-images explanation and button occupy the middle row.
                if r['visible'] or j not in (2,3):
                    assert thumb.std()<4,(n,j,"unexpected card",thumb.std())
                continue
            index=r["visible"][j]
            corr=np.corrcoef(thumb,originals[index])[0,1]
            assert corr>.90,(n,j,index,"preview vs exposure",corr)
            matches.append(corr)
            labels=crop(image,l+iw+32,t+14,l+tile-17,t+height-60).convert("L")
            review=crop(image,l+tile-109,t+height-47,l+tile-13,t+height-10).convert("L")
            assert (np.asarray(labels)>115).sum()>150*scale*scale,(n,j,"metadata missing")
            assert (np.asarray(review)>115).sum()>30*scale*scale,(n,j,"review missing")
assert len(matches)==31
print(f"Imagery library {size[0]}x{size[1]}, 14 frames, 31 previews vs clean PNGs, minimum correlation {min(matches):.3f}.")
