"""Rebuild Basa's outer forest silhouettes from the existing offline sources.

Use the 4242bba relief/cover cache and the Basa raster described in
Philippines/README.md. Source and license credits are in ATTRIBUTION.md.
The WFH1 stream begins with a little-endian count after the four-byte magic.
Each six-byte record has local X and Y (int16 metres), crown height (uint8 m)
and a byte of flags (bit 7 inferred height, 2..6 heading, 0..1 mesh).
Positions, species and yaw depict forest groups, not individual surveyed trees.
"""
import argparse
from pathlib import Path
import struct

import numpy as np
import pyproj
import rasterio
from scipy import ndimage as ndi
import survey

RECORD=np.dtype([('x','<i2'),('y','<i2'),('height','u1'),('flags','u1')])


def canopy(path,x,y):
    lon,lat=survey.lonlat('Basa',x,y)
    with rasterio.open(path) as f:
        col,row=~f.transform*pyproj.Transformer.from_crs(4326,f.crs,always_xy=True).transform(lon,lat)
        cm=f.read(1)
    # Upper quartile in a native 3 by 3 CHMv2 window. Valid zeros are
    # open land. Only points outside the crop may use inferred heights.
    inside=(row>=0)&(row<cm.shape[0])&(col>=0)&(col<cm.shape[1])
    h=np.full(len(row),-1)
    j,i=row[inside].astype(int),col[inside].astype(int)
    heights=np.stack([cm[(j+dy).clip(0,cm.shape[0]-1),(i+dx).clip(0,cm.shape[1]-1)]
                      for dx in (-1,0,1) for dy in (-1,0,1)])
    h[inside]=np.partition(heights,6,axis=0)[6]
    return h


def sites():
    # The near WFC1 forest ends at X=10556 and Y=+/-2880. The supplemental
    # valley groves end at X<6000. Leave at least six metres between stems.
    axis=np.arange(6010,22100,18)
    side=np.arange(-16500,16500,18)
    j,i=np.where(((axis[None,:]>10566)|(abs(side[:,None])>2894))&
                 (np.hypot(axis[None,:],side[:,None])<22600))
    h=(i*2654435761+j*2246822519+135151)&0xffffffff
    h=((h^(h>>16))*0x7feb352d)&0xffffffff
    key=h^(h>>15)
    x=axis[i]+(key&0xffff)%13-6
    y=side[j]+(key>>16)%13-6
    heights,_,cover,_=survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat('Basa',x,y))
    # Keep only high ground that could carry silhouetted forest viewed
    # along the runway. Evaluate the DEM before filtering by forest class.
    loss=np.full(len(x),np.inf)
    sectors=8192
    eye=survey.FIELDS['Basa'][2]+1.23
    for station in (35.,1550.,3100.):
        dx=x-station
        r=np.hypot(dx,y)
        sector=np.floor(np.arctan2(y,dx)*(sectors/(2*np.pi))).astype(int)%sectors
        slope=(heights-eye)/r
        ridge=np.full(sectors,-np.inf)
        np.maximum.at(ridge,sector,slope)
        crest=ndi.maximum_filter1d(ridge,3,mode='wrap')
        loss=np.minimum(loss,r*(crest[sector]-slope))
    keep=(cover==10)&(heights>120.)&(loss<20.)
    return x[keep],y[keep],key[keep],loss[keep]


def forest(path):
    x,y,key,loss=sites()
    cm=canopy(path,x,y)
    # Same ESA WorldCover tree class, same area. Outside the WRI crop
    # draw from the local heights on these ridges. This is scenery only.
    observed=np.sort(cm[(cm>=4)&(cm<=28)])
    if len(observed)<100:
        raise ValueError('Insufficient measured forest in Basa-CHM.tif')
    inferred=observed[((key*271828181)&0xffffffff)%len(observed)]
    height=np.where(cm<0,inferred,cm)
    # Retain measured crowns near the crest. For the coarser inferred
    # stand keep only the upper half of the visible crown envelope.
    keep=(height>=4)&(height<=28)&(loss<height*np.where(cm<0,.375,.75))
    flags=key%3+(((key>>11)&31)<<2)+128*(cm<0)
    out=np.empty(np.count_nonzero(keep),RECORD)
    if not 0<len(out)<=8192:
        raise ValueError('Unexpected Basa forest count')
    out['x'],out['y']=x[keep],y[keep]
    out['height'],out['flags']=height[keep],flags[keep]
    return out


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('chm',type=Path,help='Basa-CHM.tif from Philippines/canopy.py')
    p.add_argument('--geo',type=Path,default=survey.GEO)
    p.add_argument('--out',type=Path,default=survey.ROOT/'Content/Art/Relief/Basa.wfh')
    args=p.parse_args()
    survey.GEO=args.geo
    trees=forest(args.chm)
    args.out.write_bytes(struct.pack('<4sI',b'WFH1',len(trees))+trees.tobytes())
    print(len(trees),'Basa crowns,',np.sum(trees['flags']<128),'inside the CHMv2 crop')
