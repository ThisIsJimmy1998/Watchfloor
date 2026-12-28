"""Check the independent -WatchSensorQA -WatchAirContactQA run."""
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Enable assertions for image verification.')
run=Path(sys.argv[1])
load=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
assert not (run/'Failure.txt').exists()
assert len(list(run.glob('QA-*.png')))==len(list(run.glob('QA-*.json')))==10
assert not list(run.rglob('Frame-*.png'))
slot=run/(run/'Current.txt').read_text().strip()
watch=load(slot/'Watch.txt')
assert watch['time']==watch['high']==46896 and watch['seed']==42
record=watch['record']
assert len(record['orders'])==1 and not record['reports'] and not record['shots']
assert record['airReports']==[dict(contact='AIR-01',seen=46680,t=46896,asset='MQ9-1')]
snap,=list((run/'Saves').glob('*/Watch.txt'))
assert load(snap)['time']==46680 and not load(snap)['record'].get('airReports')
for n,t in enumerate([46679,46680,46896,48479,48480,46896,46896,46896,46896,46896],1):
    item=load(run/f'QA-{n:02}.json')
    active=n in [2,3,4,6,8]
    assert item['step']==n and item['t']==t and item['active']==active and item['sent']==(n>=9)
    assert item['remaining']==(48480-t if active else 0)
    if active: assert item['bearing']==288
    with Image.open(run/f'QA-{n:02}.png') as image:
        assert image.size in [(1600,900),(1440,900),(1280,800),(3840,2160)]
        if '--uhd' in sys.argv[2:]:
            assert image.size==(3840,2160),(n,'expected 4K contact frame',image.size)
        w=round(image.width*900/image.height)
        rgb=np.asarray(image.convert('RGB').resize((w,900),Image.Resampling.BOX),np.int16)
    card=rgb[177:321,w-566:w-246]
    button=card[98:124,159:298]
    cyan=(button[:,:,1]>172)&(button[:,:,2]>155)&(button[:,:,1]-button[:,:,0]>25)
    if active:
        assert cyan.mean()>.46,(n,'J2 action',cyan.mean())
        for row in [card[11:31,13:265],card[32:59,13:269],card[61:84,13:290],card[100:130,13:150]]:
            assert (row[:,:,1]>132).sum()>42,(n,'text')
        timer=card[99:128,12:150]
        gold=(timer[:,:,0]>175)&(timer[:,:,0]-timer[:,:,2]>54)
        assert (gold.sum()>30)==(n==4),(n,'urgent timer')
    elif n>=3:
        assert card.std(axis=(0,1)).max()<4 and cyan.mean()<.02,(n,'stale card')
print('Ten frames. Contact during departure and Standby, expiry, dismissal, restore and one J2 report.')
