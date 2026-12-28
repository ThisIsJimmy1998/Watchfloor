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
SUPPORT = ('ready','start','parked','turnaround','repair')
# X length, Y width, Z height in metres. Anchors include mast and root embedment.
DIMENSIONS = {
    'sweep_male': (.134, 2.696, 2.692),
    'sweep_mq9': (.154, 3.113, 3.109),
    'sweep_uav': (.114, 2.298, 2.300),
    'sweep_kc130': (.204, 4.120, 4.120),
    'netpen_tow': (1298.158, 120.796, 2.332),
    'dock_staging': (29.6, 150.14, 13.1),
    'amphib_storm': (237.4, 36.33, 46.3),
    'bulk190': (190.745, 32.184, 32.6),
    'bulk200': (200.745, 32.184, 32.6),
    'bulk225': (225.745, 32.184, 32.6),
    'barge': (60.397, 20.148, 8.482),
    'missileboat': (43., 12.1, 13.),
    'offshore_deck': (71.04, 59., 45.7),
    'offshore_antenna': (8., .8, 3.),
    'yulin_float': (212., 30., 17.),
    'yulin_vault': (138., 14., 11.20),
    'yulin_float_net': (228., 39., 19.154),
    'yulin_berth_net': (262., 60., 36.18),
    'yulin_lane_net': (520., 116., 12.171),
    'reef_launcher': (12.014, 3.84, 6.381),
    'yard_coach0': (11., 2.57, 3.42),
    'yard_coach1': (11., 2.57, 3.42),
    'yard_coach2': (11., 2.57, 3.42),
    'yard_vehicle': (6.8, 2.57, 2.94),
    'yard_cradle': (3.8, 2.4, 2.21),
    'transport': (33., 39.08, 11.09),
    'falcon': (15.04, 10.03, 5.07),
    'hangar': (59.32, 37.48, 15.06),
    'reef_hangar': (59.32, 37.48, 15.06),
    'tower_andersen': (29.5235, 21.302, 50.),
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
    if name.startswith('sweep_'):
        alpha = np.frombuffer(data, 'u1', 24*n, 12).reshape(n, 24)[:,20]
        assert n==(1944 if name=='sweep_kc130' else 972)
        assert alpha.min()==0 and alpha.max()==209 and len(np.unique(alpha))>24
        assert np.allclose(p[:n//2,0], -p[n//2:,0])
        assert np.allclose(p[:n//2,1:], p[n//2:,1:])
    if name.startswith('fishing'):
        size = int(name[len('fishing'):] or 0)//15
        assert abs(np.ptp(p[:,0]) - (24,30,38)[size])<.025, name
    slots = np.frombuffer(data, 'u1', 24*n, 12).reshape(n, 24)[:, 22:]
    if np.any(slots[:,0] >= 128):
        assert np.all((slots[:,0]>=128) & (slots[:,0]<=133)), name
        rooms = slots[:,1]
        assert np.all(slots[rooms>0,0]==130), name
        assert np.all((rooms[a]>0)==(rooms[b]>0)) and np.all((rooms[a]>0)==(rooms[c]>0)), name
    if name in ('falcon','transport','dragon','hangar','reef_hangar'):
        assert abs(p[:,1].min()) < .002, ('Ground contact',name)
    if name.startswith('blue_') and name.rsplit('_',1)[1] in SUPPORT:
        assert abs(p[:,1].min()) < .0001 and 1.65 < p[:,1].max() < 3.25, name
        assert 3900 < n < 35000, name
    if name.startswith('yard_'):
        assert abs(p[:, 1].min()) < .0001 and np.abs(p[:, [0, 2]].max(axis=0) + p[:, [0, 2]].min(axis=0)).max() < .0001
    if name.startswith('yard_passenger'):
        assert abs(p[:, 1].max() - 1.66) < .0001 and np.max(np.hypot(p[:, 0], p[:, 2])) <= .25001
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
    blue.update(key+'_'+state for key in tuple(blue) if not key.endswith('_gear') for state in SUPPORT)
    blue.add('blue_mq9_prop')
    visitors = {'visit_' + model + part for model in ('f16', 'f22', 'f35', 'c17', 'e3', 'kc130')
                for part in ('', '_wing', '_nose', '_port', '_starboard')}
    visitors.update('visit_' + name for name in (
        'kc130_prop', 'e3_dome', 'airlinerblue', 'airlineryellow', 'airlinerred', 'commuter'))
    exhibits = {'ex_' + name for name in ('array','beam','dome0','dome1','flag','laser','laser_lights','pack','radar','sam','sam_lights','scope0','scope1')}
    visitors.update({'flyby_patrol','flyby_male','flyby_hale','flyby_male_rotor','flyby_hale_rotor'})
    visitors.update({'reef_decoy','reef_decoy_flat','reef_uav_body','reef_uav_prop',
                     'reef_uav_nose','reef_uav_port','reef_uav_starboard'})
    visitors.update({'yard_passenger0', 'yard_passenger1'})
    fishing = {'fishing' + str(i) for i in range(1,45)}
    assert set(ASSETS).union(DIMENSIONS, BASIN_ASSETS, DRAGON_ASSETS, TRAFFIC_ASSETS, {"fac", "submarine", "wreck"}, blue, exhibits, visitors, fishing) == {f.stem for f in files}
    triangles = sum(inspect(f) for f in files)
    print('Verified',len(files),'meshes and',triangles,'triangles')
    if args.blender:
        compare_scenes()
