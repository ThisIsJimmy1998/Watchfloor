"""Inspect the alternative choice, the loaded watch and the withdrawal menu."""
import json
from pathlib import Path
import sys
import numpy as np
from PIL import Image

if not __debug__:
    raise SystemExit('Assertions must be enabled')
run=Path(sys.argv[1])
size=(3840,2160) if '--uhd' in sys.argv else (1600,900)
assert not (run/'Failure.txt').exists()
assert len(list(run.glob('QA-*.png')))==6
slot=run/(run/'Current.txt').read_text().strip()
save=json.loads((slot/'Watch.txt').read_text())
assert save['seed']==42 and save['time']==15480 and save['high']==15480
record=save['record']
assert not record['shots'] and not record['reports']
order,recall=record['orders']
assert order['asset']==recall['asset']=='MQ9-3' and order['pir']=='PIR-2'
assert recall['rtb'] and recall['t']==15255
call,=record['intercepts']
assert call['choice']=='retask' and call['responded']==15255 and call['t']==15210
def region(n,rect):
    with Image.open(run/f'QA-{n:02}.png') as im:
        assert im.size==size
        return np.array(im.crop(tuple(round(x*size[0]/1600) for x in rect)).convert('RGB'),np.int16)
for n in (1,2):
    right=region(n,(812,505,1050,538))
    assert (right[:,:,1]-right[:,:,0]>35).mean()>.7
    left=region(n,(545,505,780,538))
    assert left.mean()<120 and (left[:,:,1]>150).sum()>55
    # The unresolved warning must leave a visible exposure control
    # wherever the shutter still accepts the player's mouse click.
    shutter=region(n,(1328,832,1576,882))
    s=size[0]/1600
    y,x=np.indices(shutter.shape[:2])
    d=np.hypot((x+.5)/s-29,(y+.5)/s-25)
    assert (shutter[d<10,1]>170).mean()>.95,(n,'missing shutter disc')
    assert (shutter[(d>21)&(d<23),1]<110).mean()>.9,(n,'missing shutter well')
    title=region(n,(1389,836,1528,856))
    key=region(n,(1535,844,1562,870))
    assert (title[:,:,1]>150).sum()>90*s*s and (key[:,:,1]>140).sum()>6*s*s,(n,'shutter label or key')
panel=(1120,94,1560,756)
assert abs(region(3,panel)-region(4,panel)).mean()>3
print('Verified both buttons, withdrawal panel, one recall and a surviving aircraft after reload.')
