"""Read an isolated -WatchFootprintQA -WatchRadarQA output directory only.

Checks the original seed-42 game log, preserved track-up camera calibration
and, by default, measured landmark translation between delivered PNGs.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
import struct

TRACK = 233.1697270291188
SPAN = 1400.
EAST = 96.
YAW = math.radians(TRACK)


def require(test, message):
    if not test:
        raise SystemExit("FAIL " + str(message))


def inspect_run(run):
    require(not (run/'Failure.txt').exists(), 'native run failed')
    folder = (run/'Current.txt').read_text().strip()
    require(re.fullmatch('[A-Fa-f0-9]{32}', folder), 'invalid private watch id')
    slot = run/folder
    require(not slot.is_symlink() and slot.parent == run, 'unexpected slot')
    require(set(run.glob('*/Watch.txt')) == {slot/'Watch.txt'}, 'not a clean fixture')
    data = json.loads((slot/'Watch.txt').read_text())
    require(data['seed'] == 42 and data['time'] == data['high'] == 10800, 'watch time')
    log = data['record']
    require(not log['reports'] and not log.get('intercepts'), 'unexpected decisions')
    require(len(log['orders']) == 1, 'order count')
    order = log['orders'][0]
    require((order['asset'], order['pir'], order['profile'], order['t']) ==
            ('MQ9-1', 'PIR-3', 'close', 0), 'private watch assignment')
    require(len(log['shots']) == 2, 'shot count')
    images = sorted(slot.glob('Frame-*.png'))
    require(len(images) == len(list(slot.glob('Frame-*.png.view'))) == 2, 'missing pair')
    require(len(list(run.glob('QA-*.png'))) == 2, 'missing live feed pair')
    size = None
    for n, (shot, photo) in enumerate(zip(log['shots'], images)):
        require(photo.name == 'Frame-%04d.png' % (n+1), 'wrong filename')
        with photo.open('rb') as f:
            header = f.read(24)
            require(header[:8] == b'\x89PNG\r\n\x1a\n' and header[12:16] == b'IHDR', 'not a PNG')
            dims = struct.unpack('>II', header[16:])
            require(dims in [(1600,900),(3840,2160),(1440,900)] and size in (None,dims), 'unexpected dimensions')
            size = dims
        require((shot['asset'],shot['pir'],shot['mode'],shot['availableAt'],shot['t']) ==
                ('MQ9-1','PIR-3','SAR',10800,10800), 'shot identity or timing')
        require(not shot['orbital'] and not shot['bumped'] and shot['visible'] == 1, 'exposure status')
        require(abs(shot['radarTrack'] - TRACK) < 1.e-6 and shot['extent']==SPAN, 'track or field')
        aim = shot.get('aim',{'x':0,'z':0})
        require((aim['x'], aim['z']) == (n*EAST,0), 'aim')
        values = list(map(float, photo.with_suffix('.png.view').read_text().split()))
        require(len(values) == 6 and all(math.isfinite(v) for v in values),'invalid camera')
        height, pitch, fov, heading, east, south = values
        require(abs(heading - TRACK)<.002 and abs(pitch+89.99)<.002, 'incorrect airborne radar bearing or elevation')
        require(abs(east-n*EAST)<.05 and abs(south)<.05, 'incorrect pan')
        span = 2*height*math.tan(math.radians(fov/2))
        require(abs(span-SPAN)<.2 and abs(height-3080.)<.2, 'field or altitude')
        print('Calibration', photo.name, 'azimuth %.5f°, east %.3f m, south %.3f m, width %.3f m' % (heading,east,south,span))
    return images


def verify_pair(a,b):
    import numpy as np
    h,w = a.shape
    require(a.shape==b.shape,'image pair dimensions')
    x0,y0 = round(w*.18),round(h*.20)
    x1,y1 = w-x0,h-y0
    av = a[y0:y1:4,x0:x1:4].astype(np.float64)
    av -= av.mean()
    energy = (av*av).sum()
    require(energy > 9*av.size,'insufficient contrast')
    def score(dx,dy):
        target = b[y0+dy:y1+dy:4,x0+dx:x1+dx:4].astype(np.float64)
        target -= target.mean()
        return (target*av).sum()/max(1.,math.sqrt((target*target).sum()*energy))
    # Static landmarks move opposite the change of aim. Use the independent
    # original sight axes, never the claimed bearing from the .view file.
    expected = (-math.cos(YAW)*EAST*w/SPAN,math.sin(YAW)*EAST*w/SPAN)
    x,y = (round(f) for f in expected)
    tests = [(score(u,v),u,v) for u in range(x-5,x+6) for v in range(y-5,y+6)]
    best,u,v = max(tests)
    controls = [score(0,0),score(round(-EAST*w/SPAN),0),score(-x,-y),score(x,-y)]
    print('Expected translation',tuple(round(f,2) for f in expected),'measured',(u,v),
          'correlation %.3f, best wrong direction %.3f' % (best,max(controls)))
    require(best>.45 and best>max(controls)+.12 and math.dist((u,v),expected)<4.5,
            'landmarks do not follow track-up movement')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run',type=Path)
    parser.add_argument('--calibration-only',action='store_true')
    args=parser.parse_args()
    paths = inspect_run(args.run)
    if args.calibration_only:
        print('PASS watch decisions and camera sidecars only')
        return
    os.environ.setdefault('OPENBLAS_NUM_THREADS','1')
    import numpy as np
    from PIL import Image,ImageFilter
    def read(path):
        with Image.open(path) as image:
            scale = min(1.,1600/image.width)
            image = image.convert('L')
            if scale<1.:
                image = image.resize((round(image.width*scale),round(image.height*scale)),Image.Resampling.LANCZOS)
            return np.asarray(image.filter(ImageFilter.GaussianBlur(2)))
    verify_pair(*map(read,paths))
    print('PASS real airborne radar pair at the original track-up heading')


if __name__=='__main__':
    main()
