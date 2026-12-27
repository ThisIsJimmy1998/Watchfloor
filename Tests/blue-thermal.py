"""Paired navigation-only engine signatures. WATCHFLOOR_BLUE_THERMAL=1 bash Tests/blue-render.sh [--uhd]."""
import argparse
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image

if not __debug__:
    raise RuntimeError('Keep assertions enabled for the engine checks.')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',type=Path)
parser.add_argument('--uhd',action='store_true')
parser.add_argument('--detector-controls',action='store_true',help='probe faint, local and reversed IR leaks in memory')
args=parser.parse_args()
folder=args.run
width,height=(3840,2160) if args.uhd else (1600,900)
scale=width/1600
slot=(folder/'Current.txt').read_text().strip()
assert re.fullmatch('[a-fA-F0-9]{32}',slot)
assert not (folder/'Failure.txt').exists() and not list((folder/slot).glob('Frame-*'))
start=json.loads((folder/'Before.txt').read_text())
finish=json.loads((folder/slot/'Watch.txt').read_text())
assert finish['id']==start['id'] and start['seed']==finish['seed']==42
assert finish['time']==finish['high']==109
assert start['record']==finish['record']
assert not finish['record'].get('shots') and not finish['record'].get('reports')
assert [o['asset'] for o in finish['record']['orders']]==['MQ9-2','MQ4C-1','RQ4-1']
for suffix in ('json','png'):
    assert len(list(folder.glob('QA-*.'+suffix)))==10


def view(i):
    d=json.loads((folder/f'QA-{i:02}.json').read_text())
    assert d['step']==i and d['slot']==slot and not d['capture']
    with Image.open(folder/f'QA-{i:02}.png') as im:
        assert im.size==(width,height)
        return d,np.asarray(im.convert('L'),np.int16)


# Use the actual opt-in IR layer from the same paused roll, not a fixed
# silhouette. The engine and plume heat pixels must disappear independently
# on EO. A single shadow or sampling edge is not a thermal signature.
jet=(818,452,924,506)
def optical_residual(diff):
    # Same-row flanks outside both emitter bounds remove common lighting
    # drift. Preserve the signed local deviation, including reversed pairs.
    flank=np.hstack((region_of(diff,(790,452,818,506)),region_of(diff,(924,452,952,506))))
    return region_of(diff,jet)-np.median(flank,axis=1,keepdims=True)


def region_of(frame,bounds):
    x0,y0,x1,y1=(round(v*scale) for v in bounds)
    return frame[y0:y1,x0:x1]


def inside(bounds):
    x,y,u,v=(round(a*scale) for a in bounds)
    left,top=(round(a*scale) for a in jet[:2])
    return np.s_[y-top:v-top,x-left:u-left]


def heat_scores(heat,residual,core,plume):
    # Median fractional carryover rejects sparse outliers. Measure the
    # narrow plume separately so it cannot be diluted by the bright core.
    def gain(bounds,threshold,minimum):
        roi=inside(bounds)
        signal=heat[roi]
        active=signal>threshold
        assert active.sum()>minimum*scale**2,'insufficient measured IR signature'
        return float(np.median(residual[roi][active]/signal[active]))

    # A local leak need not fill half of either mask. Count adjacent
    # excursions on the IR support in 6×6 windows at 900p. Compare
    # against 8% of each measured signal, with a 4-level noise floor.
    # Both signs matter because shadows can move in either direction.
    size=round(6*scale)
    changed=(heat>10) & (np.abs(residual)>=np.maximum(4.,.08*heat))
    cells=np.pad(changed.cumsum(0).cumsum(1),((1,0),(1,0)))
    counts=cells[size:,size:]+cells[:-size,:-size]-cells[:-size,size:]-cells[size:,:-size]
    return gain(core,10,70),gain(plume,3,16),float(counts.max()/size**2)


def leaked(scores):
    core,plume,patch=scores
    return abs(core)>=.01 or abs(plume)>=.05 or patch>=.5


def detector_controls(heat,residual,core,plume):
    # Numeric probes only. Exercise quantized 8-bit signals on the real
    # noisy EO background, without modifying the watch or saved imagery.
    def scores(delta):
        return heat_scores(heat,delta,core,plume)

    assert not leaked(scores(np.zeros_like(residual)))
    assert not leaked(scores(-residual)),'lighting sign changed the verdict'
    isolated=residual.copy()
    isolated[np.unravel_index(heat.argmax(),heat.shape)]+=30
    assert not leaked(scores(isolated)),'isolated edge mistaken for heat'
    for j,(bounds,amount) in enumerate(((core,.02),(plume,.08))):
        index=inside(bounds)
        for sign in (1,-1):
            injected=residual.copy()
            injected[index]+=sign*np.rint(heat[index]*amount)
            out=scores(injected)
            assert leaked(out) and sign*out[j]>0,('missed faint thermal signature',j,sign,out)
    for spot,level in (((890,476,896,482),6),((855,475,861,481),14)):
        for sign in (1,-1):
            test=residual.copy()
            test[inside(spot)]+=sign*level
            assert scores(test)[2]>=.5,('missed local thermal signature',spot,level)
    assert leaked(scores(residual+heat)),'missed full heat signature'
    print('Verified thermal controls on the actual IR support')



# Projected extents from the original 98f2c95 generator after occlusion by
# the airframe and deployed gear. Avoid the propeller along the shared edge.
cases=[
    (1,0,'MQ9','hold',(756,467,789,495),(738,471,752,490)),
    (3,0,'RQ170','hold',(744,395,795,429),(708,407,737,435)),
    (5,70,'MQ9','taxi',(769,469,799,495),None),
    (7,109,'MQ9','roll',(829,464,865,495),(875,469,910,489)),
    (9,109,'MQ9','roll',(829,464,865,495),(875,469,910,489))]
for i,t,kind,phase,core,plume in cases:
    live,hot=view(i)
    control,cold=view(i+1)
    assert not live['control'] and control['control']
    for field in ('observer','t','score','target','rows','azimuth','elevation','zoom','fov','u','v'):
        assert live[field]==control[field],(i,field)
    assert live['t']==t and live['target']['type']==kind and live['target']['phase']==phase
    assert live['target']['running']
    for d in (live,control):
        model=d['model']
        assert not model['hidden'] and model['bound'] and model['infrared']==(i<9)
        assert model['core']==model['plume']==(i<9 and not d['control'])
    assert {**live['model'],'core':False,'plume':False}==control['model']
    difference=hot-cold

    if i==7:
        roll_heat=region_of(difference,jet).copy()
        roll_view=live

    def region(bounds):
        return region_of(difference,bounds)

    if i<9:
        bright=np.count_nonzero(region(core)>10)/scale**2
        trail=np.count_nonzero(np.abs(region(plume))>3)/scale**2 if plume else None
        print(i,kind,phase,'core pixels',round(bright),'plume pixels',round(trail) if plume else 'near-axial')
        assert bright>70,(i,bright)
        if plume:
            assert trail>16,(i,trail)
        assert np.percentile(np.abs(difference),99.)<5,(i,'unexpected whole-image change')
    else:
        assert np.max(np.abs(region((818,452,924,506))))<5,'heat leaked into the EO return'
        for field in ('observer','t','score','target','rows','azimuth','elevation','zoom','fov','u','v'):
            assert live[field]==roll_view[field],('unregistered EO return',field)
        residual=optical_residual(difference)
        scores=heat_scores(roll_heat,residual,core,plume)
        print('EO core %.2f%%, plume %.2f%% of IR, peak changed area %.1f%%' %
              tuple(100*v for v in scores))
        assert not leaked(scores),('heat leaked into the EO return',scores)
        if args.detector_controls:
            detector_controls(roll_heat,residual,core,plume)
print('Verified four IR pairs, the same-time EO return and the unmodified decision record.')
