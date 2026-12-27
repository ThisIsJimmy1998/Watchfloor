"""Compare two independent -WatchBlueQA or -WatchTrafficQA runs.
Use the same suite, player resolution, pavement and seed. The first run can
use -WatchRampBaselineQA to exclude only diffuse aircraft occlusion.
This read-only check complements blue-frames.py and traffic-frames.py.
"""
from argparse import ArgumentParser
import json
import math
from pathlib import Path

from PIL import Image
import numpy as np

if not __debug__:
    raise RuntimeError('Enable assertions for image verification.')

# Original aircraft-shade.js and blue-bases.js dimensions in metres.
SHAPES = dict(MQ9=(11,20), RQ170=(4.5,11.6), F35=(15.7,10.7), F22=(18.9,13.6),
              F16=(15,10), C17=(53,51.8), E3=(46.6,44.4), KC130=(30,40))


def folder(path):
    return Path(path.read_text().strip()) if path.suffix=='.path' else path


def meta(path, step):
    data=json.loads((path/f'QA-{step:02}.json').read_text(encoding='utf-8-sig'))
    assert data['step']==step
    del data['slot']
    return data


def footprint(record, width, height, blue, graded=False, mapping=None):
    # All selected shots use the holding camera. Its plan position never
    # moves. Recover eye height and optical heading from the measured point,
    # its known altitude, instantaneous gimbal elevation and residual roll.
    contact=record if blue else record['contacts'][0]
    row=record['target'] if blue else contact['row']
    assert row['agl']==0 and row['gear']==1
    centre=record['model']['z'] if blue else 3.
    ground=-.064 if blue and not graded and record['step']<=5 else 0.
    x,y=row['x']-35.,row['y']+68.
    dist=math.hypot(x,y)
    focal=.5*width/math.tan(math.radians(record['fov']*.5))
    pitch=math.radians(record['elevation'])
    t=record['t']
    bank=math.radians(.13*math.sin(t*1.83)+.04*math.cos(t*5.1)+.065*.085*math.sin(t*41))
    c,s=math.cos(bank),math.sin(bank)
    u,v=(contact['u']-.5)*width/focal,(.5-contact['v'])*height/focal
    lateral,vertical=u*c+v*s,-u*s+v*c
    ahead=math.cos(pitch)-vertical*math.sin(pitch)
    yaw=math.atan2(y,x)-math.atan2(lateral,ahead)
    eye=centre-dist*(math.sin(pitch)+vertical*math.cos(pitch))/math.hypot(ahead,lateral)
    assert abs(eye-1.23)<.01, ('holding eye registration',eye)
    # Limit memory to the strip under the aeroplane, even at 4K.
    line=height*.5-focal*math.tan(math.atan((ground-eye)/dist)-pitch)
    top,bottom=int(line-.03*height),int(line+.04*height)
    assert 0<=top<bottom<=height
    yy,xx=np.ogrid[top:bottom,:width]
    du=(xx+.5-width*.5)/focal
    dv=(height*.5-yy-.5)/focal
    du,dv=du*c+dv*s,-du*s+dv*c
    depth=(ground-eye)/np.minimum(-.000001,math.sin(pitch)+dv*math.cos(pitch))
    ahead=depth*(math.cos(pitch)-math.sin(pitch)*dv)
    across=depth*du
    dx=ahead*math.cos(yaw)-across*math.sin(yaw)-x
    dy=ahead*math.sin(yaw)+across*math.cos(yaw)-y
    if mapping is not None:
        assert blue and record['step']<=5 and ground==0.
        # Reproject only the level portion of the new near-end pad onto
        # its old slab. The grade fades over the perimeter grid cells.
        X,Y=dx+x+35.,dy+y-68.
        plateau=(X>=59)&(X<=143)&(Y>=-145.5)&(Y<=-77.-2.*137./38.)
        old_depth=depth-.064*math.sin(pitch)
        old_u=across/old_depth
        old_v=(depth*dv-.064*math.cos(pitch))/old_depth
        X0=focal*(c*old_u-s*old_v)+width*.5-.5
        Y0=height*.5-.5-top-focal*(s*old_u+c*old_v)
        mapping.update(x=X0,y=Y0,plateau=plateau)
    angle=math.radians(row['yaw'])
    length,span=SHAPES[row['type']]
    u=(dx*math.cos(angle)+dy*math.sin(angle))/length
    v=(dy*math.cos(angle)-dx*math.sin(angle))/span
    d2=dx**2+dy**2
    edge=np.clip((d2-1225.)/1275.,0.,1.)
    fuselage=.54*np.exp(-(1.84*u)**2-(6.8*v)**2)
    wing=.26*np.exp(-(6.7*(u+.35*np.abs(v)))**2-(2.15*v)**2)
    shade=(fuselage+wing)*(1.-edge*edge*(3.-2.*edge))
    return (0,top,width,bottom),row['type'],shade,d2


def measure(shade,d2,base,blank,live,control,mapping=None):
    # Resolve the real ground before the change. Exclude old cast shadows,
    # tyres, navigation lights or any other occluder. A global exposure
    # shift cannot pass the off-target comparison or the paired control.
    exposed=(abs(base-blank)<=6)&(blank>38)
    if mapping is not None:
        oldx,oldy=mapping['x'],mapping['y']
        h,w=base.shape
        valid=mapping['plateau']&(oldx>=0)&(oldx<w-1)&(oldy>=0)&(oldy<h-1)
        # Keep obstructions excluded in both geometries. The aircraft
        # itself has not moved. All intensity thresholds stay unchanged.
        def sample(values):
            i=oldx.astype(int).clip(0,w-2)
            j=oldy.astype(int).clip(0,h-2)
            a,b=oldx-i,oldy-j
            return ((1-a)*(1-b)*values[j,i]+a*(1-b)*values[j,i+1]+
                    b*(1-a)*values[j+1,i]+a*b*values[j+1,i+1])
        base,blank=sample(base),sample(blank)
        exposed&=valid&(abs(base-blank)<=6)&(blank>38)
    centre=exposed&(shade>.25)
    outside=exposed&(shade<.005)&(d2<65**2)
    assert centre.sum()>=60 and outside.sum()>=90
    delta=(base-blank)-(live-control)
    dark=float(np.median(delta[centre]))
    spread=float(np.median(abs(delta[outside])))
    drift=float(np.median(abs((control-blank)[centre])))
    changed=float(np.mean(delta[centre]>6))
    return int(centre.sum()),dark,spread,drift,changed


def compare_legacy_poses(before,after):
    # The earlier build recorded renderer-independent visitor poses before
    # wheel rotation was animated. Keep exact equality for all common data.
    a,b=folder(before),folder(after)
    assert a.resolve()!=b.resolve()
    count=24 if 'observer' in meta(a,1) else 32
    for path in (a,b):
        assert len(list(path.glob('QA-*.json')))==count and not (path/'Failure.txt').exists()
    for step in range(1,count+1):
        ref,new=meta(a,step),meta(b,step)
        # The former Blue check predated the service-truck metadata.
        # Verify it before comparing every field shared by the two builds.
        if 'observer' in ref and 'support' not in ref['target'] and 'support' in new['target']:
            expected={}
            for row in [new['target'],*new['rows']]:
                expected[row['id']]={'hold':'ready', 'parked':'turnaround'}.get(row['phase'],'')
                assert row.pop('support')==expected[row['id']]
            for mesh in [new['model'],*new['meshes']]:
                state=mesh.pop('support')
                assert state==expected[mesh['id']]
                assert mesh.pop('standVertices')=={'ready':6560, 'turnaround':31425, '':0}[state]
                assert abs(mesh.pop('standZ')-(-.064 if state and new['t']>12000 else 0.))<.002
        for old,now in zip(ref.get('contacts',[]),new.get('contacts',[])):
            if 'wheelTravel' in now['row'] and 'wheelTravel' not in old['row']:
                assert math.isfinite(now['row'].pop('wheelTravel'))
        assert ref==new,('changed legacy aircraft pose, sensor or clock',step)
    print('Matched all',count,'legacy aircraft observations and exercise times.')


def compare(before,after,graded=False,raise_pad=False):
    a,b=folder(before),folder(after)
    assert a.resolve()!=b.resolve() and not any((p/'Failure.txt').exists() for p in (a,b))
    blue='observer' in meta(a,1)
    for path in (a,b):
        with Image.open(path/'QA-01.png') as image:
            assert image.size in ((1600,900),(3840,2160))
            size=image.size
        count=24 if blue else 32
        assert len(list(path.glob('QA-*.json')))==len(list(path.glob('QA-*.png')))==count
        slots=list(path.glob('*/Watch.txt'))
        assert len(slots)==(1 if blue else 2)
        for slot in slots:
            state=json.loads(slot.read_text(encoding='utf-8-sig'))
            assert state['seed']==42 and not state['record'].get('shots') and not state['record'].get('reports')
    # Include every pose, even the later airborne and intercept frames.
    for i in range(1,count+1):
        assert meta(a,i)==meta(b,i),('changed aircraft pose, sensor or clock',i)
    failures=[]
    for i in ([1,3,5,7] if blue else [1,3,5,7,9,11,13]):
        frame=meta(a,i)
        assert not frame['control'] and meta(a,i+1)['control']==1
        shift={} if raise_pad and blue and i<=5 else None
        rect,kind,shade,d2=footprint(frame,*size,blue,graded or raise_pad,shift)
        def read(path,j):
            with Image.open(path/f'QA-{j:02}.png') as image:
                assert image.size==size
                return np.array(image.crop(rect).convert('L'),dtype=np.int16)
        n,dark,spread,drift,changed=measure(shade,d2,read(a,i),read(a,i+1),read(b,i),read(b,i+1),shift)
        print(f'{i:02} {kind:5} {n:5} pavement pixels, darkening {dark:.1f}, outside {spread:.1f}, control {drift:.1f}, changed {changed:.1%}')
        if not (dark>=8 and dark>4*spread and spread<=2.5 and drift<=3. and changed>=.55):
            failures.append((i,kind))
    assert not failures,('missing or misplaced ramp shade',failures)
    print('Matched the complete aircraft sequence and local pavement response at',size)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('before',type=Path)
    parser.add_argument('after',type=Path)
    grade=parser.add_mutually_exclusive_group()
    grade.add_argument('--raise-pad',action='store_true',help='Basa changed from the old slab to the graded pad')
    grade.add_argument('--graded',action='store_true',help='Both runs have the raised Basa holding pad')
    parser.add_argument('--legacy-poses',type=Path,
                        help='Also verify every pose and sensor against an older build')
    args=parser.parse_args()
    if args.legacy_poses:
        compare_legacy_poses(args.legacy_poses,args.after)
    compare(args.before,args.after,args.graded,args.raise_pad)
