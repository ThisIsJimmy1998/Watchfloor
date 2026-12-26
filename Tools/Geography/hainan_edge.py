"""Bake measured background relief around the two original harbour meshes.

Run from the project root with the existing geography environment. Reads the
4242bba raster tiles through terrain.read_layers. Copernicus DEM, WorldCover
and colour credits are in ATTRIBUTION.md. No reference imagery is imported.
WFE1 is a 40-byte little-endian header, zlib-compressed 16-byte vertices and
triangle indices. The first ring aliases original WFL1 vertices in Unreal.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0, str(ROOT/'Tools/Geography'))
import survey

LOCAL = ROOT/'Content/Art/Localities'
POINT = np.dtype([('x', '<i4'), ('y', '<i4'), ('z', '<i2'), ('rgb', 'u1', 3), ('normal', 'i1', 3)])
HEADER = struct.Struct('<4s9i')
SITES = {'yulin': (1, 1), 'yulin-west': (5, 4)}


def rectangle(bounds, nx, ny):
    """One clockwise perimeter, each corner appearing exactly once."""
    l,t,r,b = bounds
    x = np.rint(np.linspace(l,r,nx+1)).astype(int)
    y = np.rint(np.linspace(t,b,ny+1)).astype(int)
    return np.column_stack((
        np.r_[x[:-1], np.full(ny,r), x[:0:-1], np.full(ny,l)],
        np.r_[np.full(nx,t), y[:-1], np.full(nx,b), y[:0:-1]]))


def rings(bounds, nx, ny):
    """Join each pair of inner cells to one outer cell, including odd runs."""
    coords = [rectangle(bounds,nx,ny)]
    a,b = (nx+1)//2, (ny+1)//2
    inner = len(coords[0])
    outer = 2*(a+b)
    bridges = []
    i,j = 0,0
    for count in (nx,ny,nx,ny):
        for k in range(0,count,2):
            u,v = inner+j, inner+(j+1)%outer
            m = (i+1)%inner
            bridges.extend(((i,m,u), (m,v,u)))
            i += 1
            if k+1 < count:
                bridges.append((m,(i+1)%inner,v))
                i += 1
            j += 1
    assert i == inner and j == outer
    faces = [np.array(bridges)]
    # Match the projected DEM spacing near the detailed tile. Thin the mesh
    # as it recedes, covering all 32:9 pan limits without another draw call.
    radius, offset = 0,inner
    next_index = np.arange(outer)
    # An oblique airborne camera sees the inland slopes beyond the
    # orthographic map. Continue into the measured central massif. Preserve
    # the existing coastal topology and progressively thin the distant rings.
    while radius < 208000:
        if radius < 30200:
            radius = min(30200, radius+min(240, round(32+radius*.013)))
            d = round(radius*.73)
        else:
            radius = min(208000, radius+round(radius*.016))
            d = 22046+round((radius-30200)*1.29)
        rect = np.array(bounds)+[-radius,-d,radius,d]
        coords.append(rectangle(rect,a,b))
        if offset != inner:
            prev = offset-outer+next_index
            nxt = np.roll(prev,-1)
            faces.extend((np.column_stack((prev,nxt,prev+outer)),
                          np.column_stack((nxt,nxt+outer,prev+outer))))
        offset += outer
    xy,idx = np.concatenate(coords), np.concatenate(faces)
    # Unreal uses clockwise triangles, negative signed area in east/south.
    u = xy[idx[:,1]]-xy[idx[:,0]]
    v = xy[idx[:,2]]-xy[idx[:,0]]
    area = u[:,0]*v[:,1]-u[:,1]*v[:,0]
    assert np.all(area<0)
    l,t,r,b = bounds
    assert -area.sum() == 2*((rect[2]-rect[0])*(rect[3]-rect[1])-(r-l)*(b-t))
    return xy,idx,inner,rect


def bake(name, out):
    zone,trim = SITES[name]
    buf = (LOCAL/(name+'.wft')).read_bytes()
    magic,w,h,l,t,step = struct.unpack_from('<4sHHiii',buf)
    assert magic == b'WFL1'
    ground = np.frombuffer(zlib.decompress(buf[20:]),[('z','<i2'),('rgb','u1',3)]).reshape(h,w)
    # Only blanked water columns at the legacy clipping plane may be skipped.
    assert (ground['z'][:,:trim]<=0).all() and (ground['z'][:,trim]>0).any()
    bounds = l+step*trim,t,l+step*(w-1),t+step*(h-1)
    xy,idx,inner,extent = rings(bounds,w-1-trim,h-1)
    x,y = xy.T
    dem,rgb,cover,levels = survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat(name,x,y))
    # WorldCover suppresses positive near-zero bathymetry in tidal shallows.
    # Retain elevated inland water surfaces at their measured elevation.
    wet = (dem<=0) | ((dem<3) & (cover==80))
    z = np.rint(np.where(wet,np.clip(dem,-5,-1),np.maximum(.25,dem))*4).astype(int)
    edge = ground[(y[:inner]-t)//step,(x[:inner]-l)//step]
    z[:inner] = np.maximum(-20,edge['z'].astype(int))
    rgb[:inner] = edge['rgb']
    idx = idx[(z[idx]>0).any(axis=1)]
    used,reverse = np.unique(idx.ravel(),return_inverse=True)
    idx = reverse.reshape(-1,3)
    joined = int((used<inner).sum())
    xyz = np.column_stack((x[used],y[used],z[used]*.25))
    tri = xyz[idx]
    normals = np.cross(tri[:,2]-tri[:,0],tri[:,1]-tri[:,0])
    sums = np.zeros_like(xyz)
    for ids in idx.T:
        np.add.at(sums,ids,normals)
    unit = sums/np.linalg.norm(sums,axis=1,keepdims=True)
    assert np.all(unit[:,2]>.008)
    result = np.empty(len(used),POINT)
    result['x'],result['y'],result['z'] = x[used],y[used],z[used]
    result['rgb'],result['normal'] = rgb[used],np.rint(unit*127)
    raw = result.tobytes()+idx.astype('<u4').tobytes()
    header = HEADER.pack(b'WFE1',zone,w,h,l,t,step,joined,len(result),idx.size)
    out.mkdir(exist_ok=True,parents=True)
    encoded = header+zlib.compress(raw,9)
    (out/(name+'.wfe')).write_bytes(encoded)
    print(name, 'extent',extent,'levels',levels,'joined',joined,'vertices',len(result),
          'triangles',len(idx),'bytes',len(encoded), 'z',np.ptp(xyz[:,2]),flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=LOCAL)
    args = p.parse_args()
    for site in SITES:
        bake(site,args.out)
