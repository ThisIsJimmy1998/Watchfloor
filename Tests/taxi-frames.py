"""Validate player renders at the three holds and on both sides of line-up."""
from pathlib import Path
import argparse, json
import numpy as np
from PIL import Image

opts=argparse.ArgumentParser(description=__doc__)
opts.add_argument('run',type=Path)
opts.add_argument('--uhd',action='store_true')
args=opts.parse_args()
if not __debug__: raise RuntimeError("Run with assertions enabled")
root=args.run
assert not (root/'Failure.txt').exists()
assert len(list(root.glob('QA-*.png')))==24
origins=[(36.42,-100,56.84),(-17.81,-109,35),(112,130.31,218)]
size=None
for field,(x,y,start) in enumerate(origins):
    for i,t in enumerate([28,28,28,17,13,10,6,-5]):
        path=root/f'QA-{field*8+i+1:02d}'
        row=json.loads(path.with_suffix('.json').read_text())
        assert row['field']==field and row['aircraft']==['MQ9-1','MQ9-3','RQ180-1'][field]
        assert abs(row['agl']-1.35)<.01 and abs(row['roll']-row['time']-t)<.01
        if i<=2: assert abs(row['x']-x)+abs(row['y']-y)<.001
        if 3<=i<=5: assert abs(row['y'])<=abs(y) and abs(row['yaw'])<=91
        if i>=6:
            assert abs(row['y'])+abs(row['yaw'])<.001
            assert abs(row['x']-start)<.001 if i==6 else row['x']>start
        with Image.open(path.with_suffix('.png')) as im:
            if size is None: size=im.size
            assert im.size==size and (not args.uhd or size==(3840,2160))
            a=np.asarray(im.convert('RGB').resize((960,540),Image.Resampling.BOX),dtype=np.int16)
        assert a.std()>14 and a[290:450].std()>9,(path,'missing pavement')
        if i in (1,2) and (field or i==2):
            # Sign face in the centre. The plate is in shade at Bautista.
            r,g,b=a[151:385,270:690].transpose(2,0,1)
            red=(r>1.65*g)&(r>b+10)
            assert red.sum()>3000,(path,'missing red hold plate',red.sum())
            ys,xs=np.where(red)
            label=g[round(np.percentile(ys,8)):round(np.percentile(ys,92)),
                    round(np.percentile(xs,7)):round(np.percentile(xs,93))]
            assert label.size>1200 and (label>np.median(g[red])+25).mean()>.06,(path,'missing white legend')
        if field==0 and i==1:
            assert abs(row['fov']-5.92)<.02
            # The light backdrop below the axles must be interrupted by the
            # distinct tyre contacts of the tractor and its cargo dolly.
            bottom=a[337:347,401:558].mean(axis=2)
            # Use one row across the tyre bottoms. The body and projecting
            # trailer tongue intentionally connect the wheel wells above it.
            def contact(line):
                mask=line<65
                starts=np.flatnonzero(mask & ~np.r_[False,mask[:-1]])
                return np.median(line)>94 and 5<=len(starts)<=8 and \
                    2<=sum(starts<65)<=3 and 3<=sum(starts>70)<=5
            assert any(contact(line) for line in bottom),(path,'missing tyre contacts')
print('Verified 24 taxi frames at',size,'including 5 hold boards, tow tractor, dolly and three aligned rolls.')
