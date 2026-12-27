"""Check paired TrafficQA frames at the projected Red aircraft lamp locations."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Keep assertions enabled for patrol lamp checks.')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('before',type=Path,help='TrafficQA with WatchPatrolBaselineQA')
parser.add_argument('after',type=Path,help='TrafficQA with normal optics')
args=parser.parse_args()
assert args.before.resolve()!=args.after.resolve()

# Seed 42. Eye in forward, starboard, up metres at the field, or in
# north, east, up metres at the local chart origin during the intercept.
# Use measured optics and each watch row, never the light renderer itself.
eyes={17:(35,-68,1.23),19:(35,-68,1.23),
      23:(-23323.2419,25660.9930,7505.6303),25:(-23146.6858,25466.7401,7507.0537),
      27:(-23028.9817,25337.2382,7507.9965),29:(-22911.2776,25207.7363,7508.9346)}
lamps={'PATROL':((-4.975,7.167,2.683),(-8.827,0.,2.643),(.926,0.,3.676)),
       'MALE':((-.171658914,11.003,2.990183908),(-6.409,0.,2.591),(2.187,0.,2.956091699)),
       'HALE':((-6.208013794,18.934,4.379337442),(-7.779,0.,3.206),(4.598,0.,4.407803396))}


def basis(yaw,pitch,bank):
    a=np.deg2rad([yaw,pitch,bank])
    c,p,r=np.cos(a)
    s,q,t=np.sin(a)
    return np.array([[p*c,p*s,q],[t*q*c-r*s,t*q*s+r*c,-t*p],[-r*q*c-t*s,-r*q*s+t*c,r*p]])


def frame(run,i):
    d=json.loads((run/f'QA-{i:02}.json').read_text(encoding='utf-8-sig'))
    del d['slot']
    with Image.open(run/f'QA-{i:02}.png') as im:
        assert im.size in ((1600,900),(3840,2160))
        return d,np.array(im.convert('RGB'),np.int16)


hits=[]
for step,eye in eyes.items():
    d,old=frame(args.before,step)
    live,lit=frame(args.after,step)
    assert d==live and not d['capture'] and not d['control'] and d['contacts'],step
    h,w,_=lit.shape
    change=lit-old
    # The immediately following normal frame removes the Red aircraft.
    # The halo must be removed with the model even if the view is paused.
    a,a0=frame(args.before,step+1)
    b,b0=frame(args.after,step+1)
    assert a==b and a['control']==2 and a['t']==d['t']
    blank=b0-a0
    lens=basis(d['azimuth']-{17:92.52697442,19:206.64685006}.get(step,0.),d['elevation'],0.)
    f=.5*w/np.tan(np.deg2rad(d['fov']*.5))
    for contact in d['contacts']:
        row=contact['row']
        x,y,z=lens@(np.array([-row['z'],row['x'],row['height']])-eye)
        u=w*(contact['u']-.5)
        v=h*(contact['v']-.5)
        assert x>0 and np.hypot(f*y/x-u,-f*z/x-v)<.5,(step,'camera moved')
        side,tail,crown=lamps[row['type']]
        sources=[(side[0],-side[1],side[2]),side,tail]
        if (row['offset']+d['t'])%1.2<.12:
            sources.append(crown)
        peaks=[]
        for point in sources:
            dx,dy,dz=lens@(np.array(point)@basis(row['heading'],row['pitch'],row['bank']))
            left=round(contact['u']*w+(f*dy-u*dx)/(x+dx))
            top=round(contact['v']*h+(-f*dz-v*dx)/(x+dx))
            r=round(5*w/1600)
            if not (r<=left<w-r and r<=top<h-r):
                continue
            region=np.s_[top-r:top+r,left-r:left+r]
            noise=np.max(np.abs(blank[region]))
            signal=change[region]
            peaks.append(int(signal.max()))
            assert noise<=3,(step,'light left behind',left,top,noise)
        print(step,row['id'],'peak RGB changes',peaks)
        hits.append((row['type'],sum(peak>3 for peak in peaks)))
assert all(any(t==kind and n for t,n in hits) for kind in ('MALE','HALE','PATROL')),hits
assert sum(n>0 for t,n in hits if t=='PATROL')>=3,hits
print('Verified navigation lamps at the original angular locations, including both drones and the intercept.')
