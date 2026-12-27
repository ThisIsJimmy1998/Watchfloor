"""Verify the independent -WatchPlanningQA -WatchOrderStatusQA private PlanRun."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__:
    raise SystemExit('Assertions must be enabled')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
args=parser.parse_args()
run=args.run
assert not (run/'Failure.txt').exists()
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run
watch=json.loads((slot/'Watch.txt').read_text(encoding='utf-8-sig'))
assert watch['seed']==42 and watch['time']==watch['high']==85110
log=watch['record']
assert log['seq']==3 and not log['reports'] and not log['orders']
assert [(row['id'],row['asset'],row['pir'],row['t'],row['availableAt'],row['bumped']) for row in log['shots']]==[
    ('IMG-001','PNEO-4','PIR-2b',10614,32214,True), ('IMG-002','PNEO-4','PIR-3',10720,32320,False),
    ('IMG-003','SKYSAT-C3','PIR-3',85110,106710,False)]
assert sorted(path.name for path in slot.glob('Frame-*'))==[
    'Frame-0002.png','Frame-0002.png.view','Frame-0003.png','Frame-0003.png.view']
steps=[2,3,4,6,7,8,9,10,11,12,13,15,16]
assert set(run.glob('QA-*.png'))=={run/f'QA-{n:02}.png' for n in steps}

def read(n):
    with Image.open(run/f'QA-{n:02}.png') as f:
        assert f.size in [(1600,900),(3840,2160)],f.size
        return f.convert('RGB').resize((1600,900),Image.Resampling.BOX)

def thumb(image):
    return np.asarray(image.convert('L').resize((80,45),Image.Resampling.BOX),dtype=float)[1:-1,1:-1].ravel()

def pixels(image,box):
    return np.asarray(image.crop(box),dtype=np.int16)

with Image.open(slot/'Frame-0002.png') as source:
    original=thumb(source)
assert original.std()>4
# These are inert text rows. A preemption has coral status and no quoted
# delivery time. A pending order shows the due time in amber.
table={3:'R',7:'AR',8:'AR',9:'R',11:'R',16:'AR'}
tiles={10,13,15}
for n in steps:
    img=read(n)
    if n in table:
        for j in range(6):
            top=212+88*j
            row=pixels(img,(1245,top+8,1540,top+37))
            red,green,blue=np.moveaxis(row,-1,0)
            if j>=len(table[n]):
                assert red.max()<100,(n,j,'unexpected receipt')
                continue
            marker=pixels(img,(55,top+23,65,top+32))
            bright=marker[marker[:,:,0]>155]
            assert len(bright)>7,(n,j,'no order marker')
            amber=np.median(bright[:,1]-bright[:,2])>26
            assert amber==(table[n][j]=='A'),(n,j,'wrong delivery state')
            assert (red>125).sum()>65,(n,j,'missing delivery text')
            for left,right in [(72,183),(193,680),(700,966),(984,1220)]:
                ink=pixels(img,(left,top+10,right,top+68))
                assert (ink.max(axis=2)>110).sum()>28,(n,j,left,'missing metadata')
    else:
        # A future frame never occupies the first preview tile even if
        # the PNG has already been written. Only the released IMG-002 may.
        card=thumb(img.crop((50,194,332,353)))
        if n in tiles:
            score=np.corrcoef(card,original)[0,1]
            assert score>.955,(n,'wrong delivered tile',score)
        else:
            assert card.std()<4,(n,'image leaked')
            flag=pixels(img,(290,98,463,134))
            assert ((flag.max(axis=2)>128).sum()>28)==(n!=12),(n,'order toggle')
for a,b in [(3,9),(3,11),(7,8)]:
    before=pixels(read(a),(32,212,1568,293))
    after=pixels(read(b),(32,212,1568,293))
    assert np.abs(before-after).mean()<1.5,(a,b,'receipt changed')
print('Three order decisions, one vendor preemption, two stored frames and 13 library views verified.')
