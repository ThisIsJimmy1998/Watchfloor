"""Bake game scenery from the existing Watchfloor geodata, never from screenshots.
Usage: python Tools/Geography/locations.py --geo /path/to/watchfloor/web/assets/geo
Uses the same terrain.py sampler. Yulin shore vectors come from the 4242bba
OpenStreetMap reduction. See ATTRIBUTION.md for map and DEM attribution.
"""
import argparse
import json
from pathlib import Path
import re
import struct
import subprocess
import zlib

import numpy as np
from terrain import read_layers, ROOT

# Clockwise heading of local X from north. Y is starboard.
PLACES = [
    ('fiery-cross',112.8858295,9.54707849,44.8634458,10,(-1700,-700,2650,1400)),
    ('yulin',109.55885,18.20473,90,20,(-4600,-3400,4400,5400)),
    ('scarborough',117.836,15.1234,90,34,(-15000,-13000,3000,4000)),
    ('subi',114.066295,10.9128903,29.8517151,12,(-1200,-1200,4900,3000)),
    ('batanes',121.959,20.448,90,27,(-6500,-5800,9200,12200))
]

def inside(x,y,ring):
    """Scan-convert mapped coast polygons at mesh vertices."""
    result=np.zeros((len(y),len(x)),bool)
    for (a,b),(c,d) in zip(ring,np.roll(ring,-1,axis=0)):
        rows=np.flatnonzero((b>y)!=(d>y))
        if rows.size:
            col=a+(y[rows]-b)*(c-a)/(d-b)
            result[rows]^=x[None,:]<col[:,None]
    return result

def bake(geo, spec):
    key,lon,lat,heading,step,bounds=spec
    west,north,east,south=bounds
    x=np.arange(west,east+1,step,dtype=float)
    y=np.arange(north,south+1,step,dtype=float)
    X,Y=np.meshgrid(x,y)
    a=np.radians(heading)
    basis=np.array([[np.sin(a),np.cos(a)],[np.cos(a),-np.sin(a)]])
    scale=np.array([111195*np.cos(np.radians(lat)),111195])
    ll=np.stack((X,Y),axis=-1)@basis/scale+[lon,lat]
    levels=json.loads((geo/'index.json').read_text())['levels']
    h,rgb,cover,_=read_layers(geo,levels,ll[:,:,0],ll[:,:,1])
    a=json.loads((geo/'areas'/(key+'.json')).read_text())
    def local(f):
        return ((np.asarray(f['p']).reshape(-1,2)*1e-6+a['origin']-[lon,lat])*scale)@basis.T
    if key in ('fiery-cross','subi'):
        shore=local(max((f for f in a['features'] if f['k']=='coast'),key=lambda f:len(f['p'])))
        dry=inside(x,y,shore)
        h=np.where(dry,2,np.minimum(-1,h))
        # The DEM predates reclamation in places. Avoid water pigment on fill.
        bad=dry & (rgb[:,:,2].astype(float)>rgb[:,:,0]*1.35)
        rgb[bad]=[117,123,97]
    elif key=='yulin':
        # The game centres on the surface basin, eastPiers in the old scenery.
        source=subprocess.check_output(['git','show','4242bba:frontend/src/yulin-coast.js'],cwd=ROOT,text=True)
        dry=np.zeros_like(h,dtype=bool)
        for tag in ('eastLand','eastSouth'):
            rings=json.loads(re.search(r'const '+tag+r' = (.*?);',source,re.S).group(1).replace(',\n]',']'))
            for ring in rings:
                dry|=inside(x,y,np.asarray(ring)-[90,-971])
        h=np.where(dry,np.maximum(2,h),np.minimum(-1,h))
        # Locally recessed industrial terrace behind the quay.
        offset=.425*X-527-Y
        h=np.where((X>-245)&(X<990)&(offset>=-30)&(offset<309),2.,h)
        h=np.where((X>-360)&(X<845)&(offset< -31)&(offset>-570),-2.,h)
        # The existing exercise offices sit behind the paved quay. Grade
        # their foundations, then let the excavated bank rise inland. A hard
        # cut at the apron edge previously buried the buildings under a ridge.
        end=np.maximum(0.,np.maximum(-245.-X,X-990.))
        back=np.maximum(0.,offset-309.)/np.hypot(1.,.425)
        offices_x=np.maximum(0.,np.maximum(-110.-X,X-745.))
        offices_y=np.maximum(0.,offset-425.)/np.hypot(1.,.425)
        from_edge=np.minimum(np.hypot(end,back),np.hypot(offices_x,offices_y))
        cap=2.+.53*(np.hypot(from_edge,17.)-17.)
        # Clip only existing land. Do not displace a single water vertex.
        land=h>0
        bank=land & (offset>=0.) & (from_edge<580.)
        h=np.where(bank,np.minimum(h,cap),h)
        assert np.all((h>0)==land)
        rgb[(h>0)&(h<=2)&(rgb[:,:,0]<35)]=[112,118,95]
        assert not np.any(h[(np.abs(X)<250)&(np.abs(Y)<145)]>0)
    elif key=='scarborough':
        # Keep the shallow reef submerged. Its pigment follows the historic
        # Sentinel mosaic and the shallow-bottom estimate from the game.
        h=np.minimum(h,-.5)
    else:
        # Flatten just the mapped Basco runway with its actual grade.
        runway=next(f for f in a['features'] if f['k']=='runway' and f.get('name')=='06/24')
        start,end=local(runway)
        axis=end-start
        length=np.linalg.norm(axis)
        axis/=length
        along=(X-start[0])*axis[0]+(Y-start[1])*axis[1]
        across=(X-start[0])*axis[1]-(Y-start[1])*axis[0]
        deck=(along>-65)&(along<length+65)&(abs(across)<65)
        h[deck]=np.interp(along[deck],[0,length],[h[np.unravel_index(((X-u)**2+(Y-v)**2).argmin(),h.shape)] for u,v in (start,end)])
        rgb[deck]=[85,96,64]
        print('Basco runway',start,end,'peak',h.max())
    packed=np.empty(h.shape,dtype=[('h','<i2'),('rgb','u1',3)])
    packed['h']=np.clip(np.rint(h*4),-32768,32767)
    packed['rgb']=rgb
    assert h[np.abs(y).argmin(),np.abs(x).argmin()]>0 if key in ('fiery-cross','subi') else h[np.abs(y).argmin(),np.abs(x).argmin()]<=0
    header=struct.pack('<4sHHiii',b'WFL1',len(x),len(y),west,north,step)
    data=zlib.compress(packed.tobytes(),7)
    out=ROOT/'Content'/'Art'/'Localities'
    out.mkdir(exist_ok=True,parents=True)
    (out/(key+'.wft')).write_bytes(header+data)
    print(key, len(x),len(y),len(data),int((h>0).sum()),flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--geo',type=Path,required=True)
    args=parser.parse_args()
    for place in PLACES:
        bake(args.geo,place)
