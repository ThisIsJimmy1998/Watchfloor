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
from PIL import Image

from survey import SAVED, AREAS, COAST, GEO, NAMES, OUT, axes, legacy, levels, local, lonlat, write, project
from terrain import read_layers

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

def subi_water(rgb,height,cover):
    """Interpolate the old open-ocean cloud fill inside Subi's lagoon.

    The original without_cloud() replaced some gaps with the same deep-sea
    colour. The archived rasters have no confidence channel, so we can infer
    likely gaps from connected flat areas only. This is display colour, never
    a new observation, sounding or shoreline.
    """
    _,_,width,height_m,nx,ny=AREAS['subi']
    step=(height_m/ny,width/nx)
    r,g,b=rgb.transpose(2,0,1)
    # Open the dark marine mask at 240 m to disconnect the narrow entrance.
    # Keep the basin containing the centre of this specific survey.
    marine=(height< -8.)&(cover==80)&(r<38)&(g<68)&(b<120)
    cores,_=ndi.label(ndi.distance_transform_edt(marine,sampling=step)>240.)
    core=cores[ny//2,nx//2]
    if not core or core in np.r_[cores[0],cores[-1],cores[:,0],cores[:,-1]]:
        raise ValueError('Subi lagoon is not isolated from the open ocean')
    pool=marine&(ndi.distance_transform_edt(cores!=core,sampling=step)<=240.)
    # The open-sea mode in the 4242bba Subi tile is sRGB (18,30,55).
    # Allow for the original WebP compression, exclude isolated dark pixels.
    groups,_=ndi.label(pool&(r<25)&(g<38)&(b<=60))
    gaps=(groups!=0)&(np.bincount(groups.ravel())[groups]>=64)
    if not gaps.any():
        return rgb
    distance=ndi.distance_transform_edt(~gaps,sampling=step)
    def fade(a,b,v):
        t=np.clip((v-a)/(b-a),0.,1.)
        return t*t*(3.-2.*t)
    # Blend away the resampled edges of the fill. Protect turquoise shelf,
    # foreground detail, coastline, and the original dark entrance channel.
    weight=(.84*pool*(1.-fade(14.,80.,distance))*fade(9.,13.,-height)*
            (1.-fade(69.,82.,b))*(1.-fade(40.,51.,g)))
    # Leave a physical guard for the +/-8 unsharp kernel and the entire
    # 8x8 4:4:4 JPEG block. Even diagonally, neither can reach the shelf.
    guard=15.*np.hypot(*step)
    weight*=fade(guard,guard+60.,ndi.distance_transform_edt(pool,sampling=step))
    donors=pool&(distance>80.)&(height< -13.)&(g<52)&(b>=63)&(b<=97)
    # Normalized convolution on 8 x 8 blocks. Begin with broad support for
    # wide gaps, favour closer observations as their coverage increases.
    sample=np.dstack((rgb,np.ones_like(r)))*donors[:,:,None]
    blocks=sample.reshape(ny//8,8,nx//8,8,4).mean(axis=(1,3))
    rows,cols=np.nonzero(weight)
    uv=((rows+.5)/8.-.5,(cols+.5)/8.-.5)
    colour=None
    for radius in (420.,180.,72.):
        smooth=ndi.gaussian_filter(blocks,(radius/step[0]/8.,radius/step[1]/8.,0.))
        sums=np.stack([ndi.map_coordinates(band,uv,order=1) for band in smooth.transpose(2,0,1)],axis=1)
        count=sums[:,3:4]
        if colour is None and np.min(count)<.001:
            raise ValueError('Missing Subi colour support')
        local=sums[:,:3]/np.maximum(count,1.e-8)
        colour=local if colour is None else colour+fade(.01,.16,count)*(local-colour)
    result=rgb.copy()
    result[rows,cols]+=weight[rows,cols,None]*(colour-rgb[rows,cols])
    return result

def bake(name,model,trees):
    x,y=axes(name)
    # Read the highest available colour channel before interpolating the
    # terrain mesh. Preserve local scene offsets when reusing a site.
    tiles=[legacy(name,x,y[k:k+128]) for k in range(0,len(y),128)]
    rgb=np.concatenate([v[1] for v in tiles]).astype('f4')
    if name=='subi':
        rgb=subi_water(rgb,np.concatenate([v[0] for v in tiles]),
                       np.concatenate([v[2] for v in tiles]))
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

# Same local metre frame as the two WFE meshes. The northward offset
# covers the inland part of the oblique view. The eastern edge of Yalong
# remains inside the archive's highest resolution tiles.
HAINAN_LAND = (-13056, -15360, 24576, 4096)


def bake_hainan_land(name):
    """Extend only M_Land's pigment. The water shader keeps the original chart."""
    left,top,span,size = HAINAN_LAND
    offset = (np.arange(size)+.5)*(span/size)
    east,south = left+offset,top+offset
    rgb = np.empty((size,size,3),np.uint8)
    # Require archive coverage throughout. Silently falling back to the
    # coarser basemap could put a straight edge across the sensor image.
    for j in range(0,size,128):
        rows = slice(j,j+128)
        coords = lonlat(name,east[None,:],south[rows,None])
        rgb[rows] = read_layers(GEO,levels()[-1:],*coords)[1]
    # Restore local contrast lost to resampling, with bounded highlights
    # on pale sand and roofs. Work one channel at a time to bound memory.
    for channel in rgb.transpose(2,0,1):
        band = channel.astype('f4')
        band += np.clip((band-ndi.gaussian_filter(band,1.8))*.47,-17,17)
        channel[:] = np.clip(np.rint(band),0,255)

    # Recover the harbour's existing canopy shading and clearings. Align
    # source and destination pixel centres in metres and match the
    # original M_Land survey feather at the edge of the inset.
    stem = 'T_'+NAMES[name]
    x0,y0,w,h,nx,ny = AREAS[name]
    with Image.open(OUT/(stem+'.jpg')) as original:
        assert original.size==(nx,ny)
        inset = np.asarray(original.convert('RGB'))
    cols = slice(*np.searchsorted(east,[x0,x0+w]))
    rows = slice(*np.searchsorted(south,[y0,y0+h]))
    u,v = np.meshgrid((east[cols]-x0)/w,(south[rows]-y0)/h)
    rim = np.minimum(np.minimum(u,1.-u),np.minimum(v,1.-v))
    weight = np.clip((rim-.001)/.042,0,1)
    weight = weight*weight*(3.-2.*weight)
    for channel,source in zip(rgb[rows,cols].transpose(2,0,1),inset.transpose(2,0,1)):
        colour = ndi.map_coordinates(source,(v*ny-.5,u*nx-.5),order=1,mode='nearest')
        channel[:] = np.rint(colour*weight+channel*(1.-weight))
    target = OUT/(stem+'Land.jpg')
    Image.fromarray(rgb).save(target,quality=94,subsampling=0,optimize=True)
    print(target.name,size,size,'frame',left,top,span,span,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--depth',type=Path,default=SAVED/'GeoInputs/HHU24SWDSCS.nc')
    parser.add_argument('--trees',type=Path)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--hainan-land-only',action='store_true',
                      help='Extend the two existing Hainan surveys over the inland meshes')
    mode.add_argument('--subi-only',action='store_true',
                        help='Rebuild the Subi colour texture from local tiles only')
    args=parser.parse_args()
    if args.subi_only:
        bake('subi',None,None)
        raise SystemExit(0)
    if args.hainan_land_only:
        for key in ('yulin','yulin-west'):
            bake_hainan_land(key)
        raise SystemExit(0)
    if args.trees is None:
        parser.error('--trees is required for a full coastal bake')
    model=depth_model(args.depth)
    for key in COAST:
        bake(key,model,args.trees)
    for key in ('yulin','yulin-west'):
        bake_hainan_land(key)
