"""Project the existing Overture and OSM vectors into the coastal mesh frames.

The same vector decoder as terrain.py preserves scale and road widths from the
preceding release. Height defaults are assigned by the scenery renderer.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from terrain import vectors


def bake(geo,name,lon,lat,bearing):
    # The original field decoder reads a strip to either side of a line
    # of flight. Centre a short eastbound line within each coastal grid.
    a=np.radians(bearing)
    dx=np.sin(a)/(111195*np.cos(np.radians(lat)))
    dy=np.cos(a)/111195
    frame=((lon,lat),(lon+dx*6000,lat+dy*6000),0.,6000.)
    roofs=vectors(geo,frame,'buildings')
    roads=vectors(geo,frame,'roads')
    roofs=roofs[(roofs[:,0]<2800)&(np.abs(roofs[:,1])<1830)]
    roads=roads[(roads[:,0]<2800)&(np.abs(roads[:,1])<1830)]
    # The 1 km overlap between vector tiles must not produce twin roofs.
    if len(roofs):
        _,indices=np.unique(np.round(roofs[:,:2]*2),axis=0,return_index=True)
        roofs=roofs[np.sort(indices)[:2150]]
    if len(roads):
        _,indices=np.unique(np.round(roads[:,:4]*2),axis=0,return_index=True)
        roads=roads[np.sort(indices)[:5600]]
    print(name,len(roofs),'buildings',len(roads),'road segments')
    if not len(roofs) and not len(roads): return
    out=ROOT/'Content/Art/Localities'/(name+'.wfv')
    data=roofs.astype('<f4').tobytes()+roads.astype('<f4').tobytes()
    out.write_bytes(struct.pack('<4sII',b'WFV1',len(roofs),len(roads))+zlib.compress(data,7))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--geo',type=Path,required=True)
    args=parser.parse_args()
    bake(args.geo,'fiery-cross',112.8858295,9.54707849,44.8634458)
    bake(args.geo,'yulin',109.55885,18.20473,90)
    bake(args.geo,'yulin-west',109.694-440/(111195*np.cos(np.radians(18.203))),18.203+1318/111195,90)
