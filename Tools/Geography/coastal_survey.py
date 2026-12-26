"""Bake georeferenced Sentinel textures and 10 m satellite-derived reef depths.

HHU24SWDSCS by Wu et al., 2024, CC BY 4.0. DOI 10.5281/zenodo.13852568.
Use only the shallow-water samples that actually intersect each game's grid.
Alpha represents water depth in 1/8 m increments. Alpha one (byte) is missing or deep, avoiding transparent-texel colour dilation.
"""
import hashlib
import h5py
import numpy as np
from scipy import ndimage as ndi
from pathlib import Path
import argparse

from survey import SAVED, AREAS, COAST, axes, legacy, local, write, project

def depth_model(path):
    with path.open('rb') as src:
        if hashlib.file_digest(src,'md5').hexdigest()!='25f105a3cfc4c50eb26b6a4bf520a216':
            raise ValueError('File differs from the published HHU24SWDSCS data')
    with h5py.File(path) as f:
        return tuple(f[k][:] for k in ('longitude','latitude','depth'))

def soundings(name,model):
    x,y,w,h,nx,ny=AREAS[name]
    a,b,_=COAST[name]
    lon,lat,depth=model
    keep=(abs(lon-a)<.24)&(abs(lat-b)<.24)&(depth<0)&(depth>=-30)
    u,v=local(name,lon[keep].astype('f8'),lat[keep].astype('f8'))
    d=-depth[keep]
    i,j=(u-x)*nx/w-.5,(v-y)*ny/h-.5
    good=(i>=0)&(j>=0)&(i<nx-1)&(j<ny-1)
    i,j,d=i[good],j[good],d[good]
    assert len(d)>10000, name
    # Resample the irregular point set with a bilinear splat. Fill only tiny
    # holes. A radius limit keeps separate lagoons and the open ocean apart.
    ix,iy=i.astype(int),j.astype(int)
    value=np.zeros(nx*ny)
    weight=np.zeros_like(value)
    for dy in (0,1):
        for dx in (0,1):
            k=(iy+dy)*nx+ix+dx
            alpha=(1.-abs(i-ix-dx))*(1.-abs(j-iy-dy))
            value+=np.bincount(k,weights=d*alpha,minlength=len(value))
            weight+=np.bincount(k,weights=alpha,minlength=len(value))
    valid=weight.reshape(ny,nx)>.032
    data=(value/np.maximum(weight,1e-6)).reshape(ny,nx)
    dist,nearest=ndi.distance_transform_edt(~valid,sampling=(h/ny,w/nx),return_indices=True)
    depth=np.where(dist<14.,data[tuple(nearest)],31.875)
    print(name,len(d),'samples,',valid.sum(),'depth texels',np.percentile(data[valid],[1,50,99]),flush=True)
    return np.clip(255-8*depth,1,255)

# The tile called yulin-west by the legacy engine is at Yalong Bay.
# The two source rasters do not overlap, even though both use a Yulin label.
CANOPY = {'yulin': 'Yulin', 'yulin-west': 'Yalong', 'batanes': 'Batanes'}

def tree_cover(name,trees,x,y):
    source=trees/(CANOPY[name]+'-CHM.tif')
    height=project(name,source,x,y)
    # A raster outside the measured area silently yields a black tile.
    if not np.isfinite(height).all() or np.count_nonzero(height>=3.)<.002*height.size:
        raise ValueError(f'{source.name} has no significant tree cover over {name}')
    return height

def low_cover(rgb,height,z,cover):
    """Differentiate low, sun-exposed plants from the dark forest floor."""
    # Use the local colour distribution of open WorldCover grassland.
    # Keep the measured canopy, developed land and shore out of the lift.
    delta=rgb[...,1]-np.maximum(rgb[...,0],rgb[...,2])
    herb=(cover==30)|(cover==20)
    ref=(cover==30)&(height<2.)&(z>0.)&(delta>6.)
    if ref.sum()<1000:
        raise ValueError('Missing open grassland reference in the Yalong survey')
    high=np.percentile(rgb[ref],80.,axis=0).astype('f4')
    low=1.-np.clip((height-.45)/2.55,0.,1.)
    grass=ndi.gaussian_filter(herb.astype('f4'),2.5)
    # Gentle transition through the edge of a clearing, restricted to
    # low foliage on land. Preserve the local Sentinel colour variation.
    dry=np.clip((z-.5)*.33,0.,1.)*np.clip((delta-3.)*.14,0.,1.)
    edge=(herb|((cover==10)&(grass>.02)))
    blend=.59*low*dry*grass*edge
    return rgb+np.clip(high-rgb,0.,60.)*blend[...,None]

def bake(name,model,trees):
    x,y=axes(name)
    # Read the highest available colour channel before interpolating the
    # terrain mesh. Preserve local scene offsets when reusing a site.
    tiles=[legacy(name,x,y[k:k+128]) for k in range(0,len(y),128)]
    rgb=np.concatenate([v[1] for v in tiles]).astype('f4')
    # Mild bounded local contrast counters the previous two sampling passes.
    for band in rgb.transpose(2,0,1):
        band+=np.clip((band-ndi.gaussian_filter(band,2.))*.47,-17,17)
    if name in ('scarborough','fiery-cross'):
        rgba=np.dstack([rgb,soundings(name,model)])
    else:
        if name in CANOPY:
            height=tree_cover(name,trees,x,y)
            if name=='yulin-west':
                rgb=low_cover(rgb,height,np.concatenate([v[0] for v in tiles]),
                              np.concatenate([v[2] for v in tiles]))
            shade=np.clip((ndi.gaussian_filter(height,2.5)-height)*.038,-.32,.27)
            strength=np.clip(height*.15,0.,1.)
            rgb*=1.-shade[...,None]*strength[...,None]
            rgb+=(np.array([-7.,2.,-5.])*strength[...,None])
        rgba=rgb
    write(name,rgba)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--depth',type=Path,default=SAVED/'GeoInputs/HHU24SWDSCS.nc')
    parser.add_argument('--trees',type=Path,required=True)
    args=parser.parse_args()
    model=depth_model(args.depth)
    for key in COAST:
        bake(key,model,args.trees)
