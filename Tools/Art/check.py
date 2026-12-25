"""Validate model files and optionally compare every editable Blender source to its bake."""
import argparse
from pathlib import Path
import struct
from tempfile import TemporaryDirectory

import numpy as np
from restore import ASSETS, MODELS
from basin import ASSETS as BASIN_ASSETS
from dragon_rig import ASSETS as DRAGON_ASSETS
from traffic import ASSETS as TRAFFIC_ASSETS

HERE = Path(__file__).resolve().parent
# X length, Y width, Z height in metres. Anchors include mast and root embedment.
DIMENSIONS = {
    'transport': (33., 39.08, 11.09),
    'falcon': (15.04, 10.03, 5.07),
    'hangar': (59.32, 37.48, 15.06),
    'palm': (8.39, 8.70, 12.85),
    'grove': (30.02, 27.18, 14.59),
    'windsock': (4.66, .84, 6.53),
    'floodlight': (1., 2.54, 16.93),
    'edge_light': (.31, .31, .48),
}


def inspect(path):
    data = path.read_bytes()
    magic,n,ni = struct.unpack_from('<4sII',data)
    assert magic == b'WFR1' and ni and ni%3 == 0 and 0<n<=500000
    assert len(data) == 12 + 24*n + 4*ni
    p = np.ndarray((n,3),'<f4',data,12,(24,4)).astype('float64')
    normal = np.ndarray((n,3),'i1',data,24,(24,1)).astype('float64')
    assert np.all(np.isfinite(p)) and np.max(np.abs(p)) < 10000
    assert np.max(np.abs(np.linalg.norm(normal,axis=1)-127.)) < .87
    indices = np.frombuffer(data,dtype='<u4',offset=12+24*n)
    assert indices.max() < n
    a,b,c = indices.reshape(-1,3).T
    cross = np.cross(p[b]-p[a],p[c]-p[a])
    areas = np.linalg.norm(cross,axis=1)
    assert areas.min()>1e-11, ('Degenerate geometry', path)
    signed = np.sum(cross*(normal[a]+normal[b]+normal[c]),axis=1)/areas
    assert signed.min()>=-2., ('Inverted winding',path,signed.min())
    name = path.stem
    if name in DIMENSIONS:
        measured = np.ptp(p,axis=0)[[0,2,1]]
        assert np.max(np.abs(measured-DIMENSIONS[name]))<.025, (name,measured)
    if name in ('falcon','transport','dragon','hangar'):
        assert abs(p[:,1].min()) < .002, ('Ground contact',name)
    if name == 'edge_light':
        assert 9 in data[35:12+n*24:24]
    return ni//3


def compare_scenes():
    import bpy
    from bake import export
    with TemporaryDirectory(dir=HERE) as temp:
        for file in sorted(HERE.glob('*.blend')):
            bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False)
            baked = Path(temp)/(file.stem+'.wfr')
            export(baked)
            assert baked.read_bytes() == (MODELS/baked.name).read_bytes(), file.name


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--blender',action='store_true')
    args = parser.parse_args()
    files = sorted(MODELS.glob('*.wfr'))
    blue = {'blue_' + model + suffix for model in ('mq9','mq4','rq4','rq170','rq180') for suffix in ('','_gear')}
    blue.add('blue_mq9_prop')
    visitors = {'visit_' + model + part for model in ('f16', 'f22', 'f35', 'c17', 'e3', 'kc130')
                for part in ('', '_wing', '_nose', '_port', '_starboard')}
    visitors.update('visit_' + name for name in (
        'kc130_prop', 'e3_dome', 'airlinerblue', 'airlineryellow', 'airlinerred', 'commuter'))
    exhibits = {'ex_' + name for name in ('array','beam','dome0','dome1','flag','laser','laser_lights','pack','radar','sam','sam_lights','scope0','scope1')}
    visitors.update({'flyby_patrol','flyby_male','flyby_hale','flyby_male_rotor','flyby_hale_rotor'})
    assert set(ASSETS).union(DIMENSIONS, BASIN_ASSETS, DRAGON_ASSETS, TRAFFIC_ASSETS, {"fac", "submarine", "wreck"}, blue, exhibits, visitors) == {f.stem for f in files}
    triangles = sum(inspect(f) for f in files)
    print('Verified',len(files),'meshes and',triangles,'triangles')
    if args.blender:
        compare_scenes()
