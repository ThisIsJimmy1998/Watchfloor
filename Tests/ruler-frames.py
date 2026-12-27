"""Check the live and released ruler in an isolated -WatchReviewKeysQA -WatchRulerQA run."""
from pathlib import Path
import argparse
import json
import re
import numpy as np
from PIL import Image

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def projected(view,a,b,width,centre):
    """Intersect the actual image rays with the same horizontal datum independently."""
    height,pitch,fov,yaw,_,_=view
    pitch,yaw=np.deg2rad([pitch,yaw])
    rays=(np.stack((a,b))-centre)*2*np.tan(np.deg2rad(fov*.5))/width
    z=np.sin(pitch)-rays[:,1]*np.cos(pitch)
    assert np.all(z<-.001)
    forward=(np.cos(pitch)+np.sin(pitch)*rays[:,1])/(-z)*height
    right=rays[:,0]/(-z)*height
    east,north=np.diff([forward*np.sin(yaw)+right*np.cos(yaw),forward*np.cos(yaw)-right*np.sin(yaw)])[:,0]
    return np.hypot(east,north),np.degrees(np.arctan2(east,north))%360

def check_ink(frame,a,b,s):
    # Sample the actual gold leader, its separate text and shaded plate.
    x,y=(a+b)*.5
    clip=lambda lo,hi:slice(round(lo*s),round(hi*s))
    chip=frame[clip(y-36,y-14),clip(x-51,x+51)]
    def gold(img):
        r,g,b=img.transpose(2,0,1)
        return (r>148)&(g>109)&(r>g+17)&(g>b+22)
    letters=gold(chip)
    assert letters.sum()>55*s*s and letters.any(axis=0).sum()>40*s,'caption missing'
    assert (chip.max(axis=2)<116).mean()>.46,'caption plate missing'
    points=np.linspace(a,b,41)[2:-2]
    seen=[gold(frame[clip(v-2,v+2),clip(u-2,u+2)]).any() for u,v in points]
    assert np.mean(seen)>.87,'ruler line detached'
    return chip

def verify(run,size):
    assert not (run/'Failure.txt').exists()
    slot=(run/'Current.txt').read_text().strip()
    assert re.fullmatch('[A-Fa-f0-9]{32}',slot)
    folder=run/slot
    assert list(run.glob('*/Watch.txt'))==[folder/'Watch.txt'] and not list(run.glob('Saves/*'))
    assert {p.name for p in folder.glob('Frame-*')}=={'Frame-0001.png','Frame-0001.png.view'}
    watch=read(folder/'Watch.txt')
    assert watch['seed']==42 and watch['time']==watch['high']==14785
    record=watch['record']
    assert record['seq']==1 and not any(record.get(k) for k in ('orders','reports','fixes','intercepts','escalations'))
    shot,=record['shots']
    assert not shot.get('finding') and not shot.get('bumped')
    assert (shot['asset'],shot['pir'],shot['t'],shot['availableAt'])==('LEGION-6','PIR-3',14785,14785)
    view=np.fromstring((folder/'Frame-0001.png.view').read_text(),sep=' ')
    assert len(view)==6 and np.isfinite(view).all() and view[0]>0 and 0<view[2]<180
    s=size[1]/900
    width=min(994.,551*size[0]/size[1])
    centre=np.array([527.,429.5])
    corner=centre-[width/2,275.5]
    box=tuple(round(v*s) for v in (*corner,*(2*centre-corner)))
    steps=range(1,16)
    for ext in ('png','json'):
        assert set(run.glob('QA-*.'+ext))=={run/f'QA-{i:02d}.{ext}' for i in steps}
    with Image.open(folder/'Frame-0001.png') as original:
        assert original.size==size
        ref=np.asarray(original.convert('L').resize((96,54),Image.Resampling.BOX),float)
    chips={}
    scores=set()
    a=np.array([317.,434.])
    for n in steps:
        row=read(run/f'QA-{n:02d}.json')
        assert (row['step'],row['slot'],row['t'],row['seq'])==(n,slot,14785,int(n>1))
        if n>1:scores.add(row['score'])
        if n<8: continue
        with Image.open(run/f'QA-{n:02d}.png') as image:
            assert image.size==size
            if n==8:
                fit=np.asarray(image.crop(box).convert('L').resize((96,54),Image.Resampling.BOX),float)
                assert np.abs(fit-ref).mean()<6 and np.corrcoef(fit.ravel(),ref.ravel())[0,1]>.95
                plain=np.asarray(image.crop(box).convert('RGB'),np.int16)
                continue
            assert row['draft']==(n in (9,10)) and row['count']==int(n in (11,12))
            if n in (13,15):
                cleared=np.asarray(image.crop(box).convert('RGB'),np.int16)
                assert np.abs(cleared-plain).mean()<.02,'clear or reopen left marks'
            if n>12:continue
            b=np.array([486.,434.]) if n==9 else np.array([737.,328.])
            values=projected(view,a,b,width,centre)
            assert np.allclose(values,[row['length'],row['bearing']],rtol=0,atol=.001),(n,values,row)
            zoom,pan=(1.5,60.) if n==12 else (1.,0.)
            assert row['glass']==zoom and abs((row['x']-.5)*width*zoom-pan)<.002 and row['y']==.5
            points=centre+(np.stack((a,b))-centre)*zoom-[pan,0]
            chips[n]=check_ink(np.asarray(image.convert('RGB'),np.int16),*points,s).copy()
    assert len(scores)==1
    assert np.abs(chips[10]-chips[11]).mean()<.08,'draft caption changed at release'
    print(f'{size}  Two calibrated previews, release, pan, clear and return passed. Watch and score unchanged.')

if __name__=='__main__':
    if not __debug__: raise RuntimeError('Assertions required')
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run',type=Path)
    parser.add_argument('--uhd',action='store_true')
    args=parser.parse_args()
    verify(args.run,(3840,2160) if args.uhd else (1600,900))
