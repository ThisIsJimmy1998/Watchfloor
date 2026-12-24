"""Build the separate Yulin submarine basin and restore more of the game's Blender models.

Usage: python Tools/Art/basin.py --geo /path/to/watchfloor/web/assets/geo
The geodata conventions and attribution are the same as Tools/Geography/locations.py.
"""
import argparse
import json
import re
import struct
import sys
import zlib
from pathlib import Path

import numpy as np
from restore import MODELS, RELEASE, ROOT, original

ASSETS = """
trawler1 trawler2 ssbn_dock workboat_spheres dock_vault_grey workshop_slate workshop_long ship_hall
fuel_gantry reef_generator reef_pump lift_crate wash_stern wash_bow wash_side stock_tarp_1
""".split()


def basin(geo):
    sys.path.insert(0,str(ROOT / "Tools" / "Geography"))
    from locations import inside
    from terrain import read_layers

    # The source plan registers its camera at STANDS.SUBS.point [-440,-1318]
    # in east/south metres. The surface harbour is an entirely separate grid.
    cell = 12
    x = np.arange(-3500, 3701, cell)
    y = np.arange(-3000, 3630, cell)
    u, v = x-440, y-1318
    U, V = np.meshgrid(u, v)
    levels = json.loads((geo / 'index.json').read_text())['levels']
    lon = 109.694 + U / (111195*np.cos(np.radians(18.203)))
    lat = 18.203 - V / 111195
    h, rgb, _, _ = read_layers(geo, levels, lon, lat)
    source = (ROOT/'Rules/Engine/src/yulin-coast.js').read_text()
    dry = np.zeros_like(U,dtype=bool)
    for tag in ('westLand','westRound','westIsles'):
        rings = json.loads(re.search(r'const '+tag+r' = (.*?);',source,re.S).group(1).replace(',\n]',']'))
        for ring in rings:
            dry |= inside(u,v,np.asarray(ring))
    h = np.where(dry,np.maximum(2,h),np.minimum(-1,h))
    # Local terrace for the apron on which the piers end.
    a, b = U+589,V+1609
    across = .811*a-.584*b
    landward = .584*a+.811*b
    h = np.where((across >= -100)&(across < 850)&(landward >= 0)&(landward < 360)&dry,2.,h)
    for along in (414.,614.):
        channel = (np.abs(across-along)<22)&(landward > -10)&(landward < 198)
        h[channel] = -3.
    distance = .962*(U+794)-.271*(V+1355)
    terrace = (V>-1480)&(V<-200)&(distance>-5)&(distance<220)
    h[terrace & dry] = 2.
    # The two straight cuts are the basins in the old fictional exercise.
    rgb[(h>0)&(h<=2)&(rgb[:,:,0]<35)] = [112,118,95]
    packed = np.empty(h.shape,dtype=[('h','<i2'),('rgb','u1',3)])
    packed['h'] = np.clip(np.rint(h*4),-32768,32767)
    packed['rgb'] = rgb
    header = struct.pack('<4sHHiii',b'WFL1',len(x),len(y),x[0],y[0],cell)
    data = zlib.compress(packed.tobytes(),7)
    path = ROOT/'Content/Art/Localities/yulin-west.wft'
    path.write_bytes(header + data)
    print(path,len(x),len(y),len(data),int((h>0).sum()),flush=True)


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--geo',type=Path,required=True)
    args=parser.parse_args()
    for name in ASSETS:
        data = original(RELEASE, 'Unreal/Content/Models/'+name+'.wfr')
        assert data[:4] == b'WFR1'
        (MODELS / (name+'.wfr')).write_bytes(data)
    basin(args.geo)
