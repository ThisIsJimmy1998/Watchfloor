"""Check native follow motion against the ephemeris, exact redraws and paused controls."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

if not __debug__: raise RuntimeError("Assertions must be enabled")
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
parser.add_argument('--fast',action='store_true',help='also check the 10x to 1000x playback sequence')
args=parser.parse_args()
steps=24 if args.fast else 16
run=args.run
size=(3840,2160) if args.uhd else (1600,900)
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
slot=run/(run/'Current.txt').read_text().strip()
assert slot.parent==run and not (run/'Failure.txt').exists()
assert len(list(run.glob('QA-*.png')))==len(list(run.glob('QA-*.json')))==steps
assert not list(run.rglob('Frame-*.png')) and not list(run.rglob('Screen-*.png'))
watch=read(slot/'Watch.txt')
assert watch['seed']==42 and abs(watch['time']-(14852.795 if args.fast else 14760.615))<1.e-6 and watch['time']==watch['high']
assert not any(watch['record'].get(k) for k in ('orders','shots','reports','intercepts','fixes','escalations'))
world=read(slot/'Exercise.json')
route=next(s for s in world['satellites'] if s['id']=='LEGION-6')['route']

def position(t):
    k=np.searchsorted([p['t'] for p in route],t,side='right')
    a,b=route[k-1:k+1]
    def vector(p):
        lat,lon=np.deg2rad([p['lat'],p['lon']])
        return np.array([np.cos(lat)*np.cos(lon),np.cos(lat)*np.sin(lon),np.sin(lat)])
    u,v=vector(a),vector(b)
    arc=np.arccos(np.clip(u@v,-1,1))
    f=(t-a['t'])/(b['t']-a['t'])
    x,y,z=(u*np.sin((1-f)*arc)+v*np.sin(f*arc))/np.sin(arc)
    return np.rad2deg(np.arctan2(z,np.hypot(x,y))),np.rad2deg(np.arctan2(y,x)),a['alt']+(b['alt']-a['alt'])*f

def map_crop(n):
    with Image.open(run/f'QA-{n:02}.png') as im:
        assert im.size==size
        # Hold labels, clock and tool buttons outside the analysis window.
        # The middle of the map includes the satellite, weather and terrain.
        return np.asarray(im.convert('RGB').resize((1600,900),Image.Resampling.BOX),dtype=np.int16)

times=[0.,.045,.09,.135,.18,.18,.225,.225,.225,.225,.27,.315,.36,.405,.405,.615]
samples=[0.,0.,0.,0.,0.,.18,.18,.18,.18,.225,.225,.225,.225,.225,.405,.615]
rates=[int(n not in (8,9)) for n in range(1,17)]
motion_steps={2,3,4,5,7,11,12,13,14}
starts=[1,10]
if args.fast:
    times.extend([.660,.705,.750,.795,.795,4.795,12.795,92.795])
    samples.extend([.615,.615,.615,.615,.795,4.795,12.795,92.795])
    rates.extend([2,2,2,2,2,3,4,5])
    motion_steps.update([17,18,19,20])
    starts.append(16)
assert len(times)==len(samples)==len(rates)==steps
scores=set()
for n,(time,read_time) in enumerate(zip(times,samples),1):
    row=read(run/f'QA-{n:02}.json')
    assert (row['step'],row['id'],row['slot'])==(n,'LEGION-6',slot.name)
    assert abs(row['t']-14760.-time)<1.e-6 and row['high']==row['t']
    assert abs(row['asOf']-14760.-read_time)<1.e-6,(n,'read clock',row['asOf'])
    assert row['rate']==rates[n-1] and row['motion']==(n in motion_steps)
    assert row['selected']==(-1 if n<10 else row['asset'])
    assert abs(row['range']-9.)<.0001 and abs(row['pitch']-(.78 if n<10 else .43))<.0001
    assert abs(row['heading']-.3)<.0001 and abs(row['px']-800.)+abs(row['py']-450.)<.002
    error=np.abs(np.array([row['lat'],row['lon'],row['aim']])-np.array(position(row['t'])))
    assert error.max()<1.e-6,(n,'unregistered camera',error)
    scores.add(row['score'])
    rgb=map_crop(n)
    red,green,blue=rgb.transpose(2,0,1)
    cyan=(green>188)&(blue>211)&(blue-red>23)
    assert cyan[441:459,792:808].sum()>45 and cyan[448:452,798:802].sum()>10,(n,'satellite off centre')
    assert cyan[507:532,36:97].sum()>35 and red[165:673,145:1160].std()>15,(n,'chart or surface button missing')
assert len(scores)==1

def field(n):
    return map_crop(n)[165:673,145:1160].astype(np.float32)

for start in starts:
    before,exact=field(start),field(start+5)
    direct=exact-before
    total=float(np.mean(np.abs(direct)))
    assert total>.12,(start,'static test control',total)
    # At four successive offsets, project the measured difference onto the
    # exact endpoint change. Suppress high-contrast lettering that can snap
    # to a new pixel on only one frame.
    mask=(np.abs(direct)>=2.)&(np.abs(direct)<40.)
    assert mask.sum()>10000
    reference=direct[mask]
    progress=[]
    for n in range(start+1,start+5):
        moving=field(n)
        progress.append(float(np.sum((moving-before)[mask]*reference)/np.sum(reference*reference)))
    residual=np.abs(moving-exact)
    print(f'QA-{start:02} to QA-{start+5:02}, progress',np.round(progress,3),
          f'ground change {total:.3f}, live versus exact {residual.mean():.3f} DN, p99 {np.quantile(residual,.99):.2f}')
    assert progress[0]>.03 and progress[-1]>.48 and np.min(np.diff(progress))>-.05,progress
    assert residual.mean()<min(1.65,total*.78) and np.quantile(residual,.99)<12.,(start,'visible refresh jump')
assert np.abs(field(8)-field(9)).mean()<.01,'paused surface drifted'
print(f'Verified {steps} actual follow frames, two optics, exact orbit poses, pause and no gameplay orders.',size)
