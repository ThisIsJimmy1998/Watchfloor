"""Read an isolated -WatchFootprintQA -WatchRadarQA output directory only.

Checks the original seed-42 game log, oblique camera calibration
and, by default, measured landmark reprojection between delivered PNGs.
"""
import argparse
import json
import math
import os
from pathlib import Path
import re
import struct

# Independent sensor geometry for both pans, recorded by the seed-42
# simulation. Terrain registration must not be derived from the .view file.
LOOKS = [(233.07077338544, 5.2727406401), (232.38430210953, 5.3077337563)]
SPAN = 1400.
EAST = 96.
RANGE = SPAN*1.14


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
            require(dims in [(1600,900),(3840,2160),(1440,900),(3456,2168)] and size in (None,dims), 'unexpected dimensions')
            size = dims
        require((shot['asset'],shot['pir'],shot['mode'],shot['availableAt'],shot['t']) ==
                ('MQ9-1','PIR-3','SAR',10800,10800), 'shot identity or timing')
        require(not shot['orbital'] and not shot['bumped'] and shot['visible'] == 1, 'exposure status')
        bearing, dip = LOOKS[n]
        require('radarTrack' not in shot and shot['projection']=='oblique' and shot['extent']==SPAN, 'projection or field')
        require(abs(shot['azimuth']+180-bearing)<.002 and abs(shot['elevation']-dip)<.002, 'recorded geometry')
        aim = shot.get('aim',{'x':0,'z':0})
        require((aim['x'], aim['z']) == (n*EAST,0), 'aim')
        values = list(map(float, photo.with_suffix('.png.view').read_text().split()))
        require(len(values) == 6 and all(math.isfinite(v) for v in values),'invalid camera')
        height, pitch, fov, heading, east, south = values
        require(abs(heading - bearing)<.002 and abs(pitch+dip)<.002, 'incorrect airborne radar bearing or elevation')
        require(abs(east-n*EAST)<.05 and abs(south)<.05, 'incorrect pan')
        span = 2*RANGE*math.tan(math.radians(fov/2))
        require(abs(span-SPAN)<.2 and abs(height-RANGE*math.sin(math.radians(dip)))<.2, 'field or altitude')
        print('Calibration', photo.name, 'azimuth %.5f°, east %.3f m, south %.3f m, width %.3f m' % (heading,east,south,span))
    return images


def verify_pair(a,b):
    import numpy as np
    h,w = a.shape
    require(a.shape==b.shape,'image pair dimensions')
    # Intersect the first camera's rays with the datum, then project the
    # resulting world points into the second look. Oblique motion varies
    # across the image, especially near the horizon.
    y,x = np.mgrid[round(h*.38):round(h*.78):3,round(w*.2):round(w*.8):3]
    yaw, dip = map(math.radians, LOOKS[0])
    focal = w*RANGE/SPAN
    v = (y+.5-h/2)/focal
    forward = -RANGE*v/(math.sin(dip)+v*math.cos(dip))
    right = (x+.5-w/2)*(RANGE+forward*math.cos(dip))/focal
    east = right*math.cos(yaw)+forward*math.sin(yaw)-EAST
    south = right*math.sin(yaw)-forward*math.cos(yaw)
    yaw,dip = map(math.radians, LOOKS[1])
    right = east*math.cos(yaw)+south*math.sin(yaw)
    forward = east*math.sin(yaw)-south*math.cos(yaw)
    scale = focal/(RANGE+forward*math.cos(dip))
    u = np.rint(w/2-.5+right*scale).astype(int)
    v = np.rint(h/2-.5-forward*scale*math.sin(dip)).astype(int)
    valid = (u>=10)&(v>=10)&(u<w-10)&(v<h-10)
    x,y,u,v=[z[valid] for z in (x,y,u,v)]
    require(x.size>10000, 'insufficient overlap')
    av = a[y,x].astype(np.float64)
    av -= av.mean()
    energy = (av*av).sum()
    require(energy > 9*av.size,'insufficient contrast')
    def score(xs,ys):
        target = b[ys,xs].astype(np.float64)
        target -= target.mean()
        return (target*av).sum()/max(1.,math.sqrt((target*target).sum()*energy))
    trials = [(score(u+i,v+j),i,j) for i in range(-5,6) for j in range(-5,6)]
    best,i,j = max(trials)
    controls = [score(x,y),score(x-round(EAST*w/SPAN),y),score(u,2*y-v)]
    print('Residual', (i,j), 'correlation %.3f, best wrong direction %.3f' % (best,max(controls)))
    require(best>.45 and best>max(controls)+.12 and math.hypot(i,j)<4.5,
            'landmarks do not follow oblique movement')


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
    from feed_pixels import check_clean, check_ready, shutter_box
    if not __debug__:
        raise SystemExit('Enable assertions for image verification.')
    for i,path in enumerate(paths,1):
        with Image.open(args.run/f'QA-{i:02}.png') as live, Image.open(path) as photo:
            require(live.size==photo.size,'live feed and photo dimensions')
            scale=min(live.width/1440,live.height/900)
            x0,y0,x1,y1=shutter_box(round(live.width/scale))
            offset=live.height-round(900*scale)
            box=(round(x0*scale),offset+round(y0*scale),round(x1*scale),offset+round(y1*scale))
            check_ready(np.asarray(live.crop(box).convert('RGB')))
            check_clean(np.asarray(photo.crop(box).convert('RGB')))
    def read(path):
        with Image.open(path) as image:
            scale = min(1.,1600/image.width)
            image = image.convert('L')
            if scale<1.:
                image = image.resize((round(image.width*scale),round(image.height*scale)),Image.Resampling.LANCZOS)
            return np.asarray(image.filter(ImageFilter.GaussianBlur(2)))
    verify_pair(*map(read,paths))
    print('PASS oblique airborne radar pair')


if __name__=='__main__':
    main()
