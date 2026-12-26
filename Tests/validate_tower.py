"""Independent checks for Andersen's station model and geographic registration.
Run from the project root with the geography Python environment.
"""
from pathlib import Path
import json,re,struct,sys,zlib
import numpy as np

here=Path(__file__).resolve().parent
root=next(p for p in here.parents if (p/'Watchfloor.uproject').is_file())
draft=(here/'TowerCourt.inl').is_file()
world=here if draft else root/'Source/Watchfloor/World'
art=here if draft else root/'Source/Watchfloor/Art'
models=root/'Content/Art/Models'
sys.path.insert(0,str(here if draft else root/'Tools/Art'))
from tower_andersen import build
sys.path.insert(0,str(root/'Tools/Geography'))
from terrain import coordinates,FIELDS

source=(models/'tower.wfr').read_bytes()
target=((here if draft else models)/'tower_andersen.wfr').read_bytes()
assert build(source)==target
def decode(data):
    magic,n,k=struct.unpack_from('<4sII',data)
    assert magic==b'WFR1' and len(data)==12+n*24+4*k and k%3==0
    rows=np.frombuffer(data,'u1',n*24,12).reshape(-1,24)
    xyz=rows[:,:12].view('<f4')[:,[0,2,1]]
    tri=np.frombuffer(data,'<u4',k,12+n*24).reshape(-1,3)
    assert tri.max()<n and np.isfinite(xyz).all()
    assert np.any(rows[:,12:15],axis=1).all()
    a,b,c=xyz[tri].transpose(1,0,2)
    norm=np.cross(b-a,c-a)
    assert (np.linalg.norm(norm,axis=1)>1.e-7).all()
    return rows,xyz,tri,norm

a,p,t,u=decode(source)
b,q,f,v=decode(target)
assert (len(q),len(f))==(31526,18118)
np.testing.assert_array_equal(t,f[:len(t)])
np.testing.assert_array_equal(a[:,:4],b[:len(p),:4])
np.testing.assert_array_equal(a[:,8:],b[:len(p),8:])
assert ((u*v[:len(u)]).sum(1)>0.).all()
off=q[:len(p),2]-p[:,2]
np.testing.assert_allclose(off[p[:,2]<13.1],0.,atol=.00001)
np.testing.assert_allclose(off[(p[:,2]>=26.4)&(p[:,2]<36.)],13.2,atol=.00001)
assert q[:,2].max()==50. and q[:,2].min()==0.
wall=q[f,2]
tops=wall[np.abs(np.ptp(wall,axis=1)-3.291)<.0001].min(1)
levels,n=np.unique(tops.round(2),return_counts=True)
np.testing.assert_allclose(levels,3.3*np.arange(12),atol=.0001)
assert (n==96).all()
print(f'Cab and office geometry retained. {len(levels)} shaft sections, height {q[:,2].max():.1f} m, {len(f)} triangles.')

data=(root/'Content/Art/Relief/Andersen.wft').read_bytes()
tag,nx,ny,datum,span,n,k=struct.unpack_from('<4sHHffII',data)
assert tag==b'WFT2'
raw=zlib.decompress(data[24:])
lots=np.frombuffer(raw,'<f4',n*6,nx*ny*7).reshape(-1,6)
roads=np.frombuffer(raw,'<f4',k*5,nx*ny*7+n*24).reshape(-1,5)
height=np.ndarray((ny,nx),dtype='<i2',buffer=raw,strides=(nx*7,7))*.25-datum
site=(world/'TowerCourt.inl').read_text()
game=(world/'FlightWorld.cpp').read_text()
reg=(art/'WatchArt.cpp').read_text()
assert game.count('#include "TowerCourt.inl"')==1
assert game.count('Model(TEXT("tower"),')==2
assert 'Asset == TEXT("tower_andersen")' in reg
assert 'Model(TEXT("tower_andersen"),{TX,TY,0.},90.);' in site
xy=np.array(re.search(r'TX=([0-9.]+), TY=([0-9.]+);',site).groups(),float)
tower=lots[lots[:,5]==50.]
assert len(tower)==1 and np.linalg.norm(tower[0,:2]-xy)<.01
office=np.array(re.search(r'FVector\(([0-9.]+),([0-9.]+),Z\)',site).groups(),float)
near=lots[np.linalg.norm(lots[:,:2]-office,axis=1)<.01]
assert len(near)==1
np.testing.assert_allclose(near[0,2:5],[53.5,16.21,179.28],atol=.03)
assert 'X>1535. && X<1622. && Y>595. && Y<643.' in game
excluded=lambda pts:(pts[:,0]>1535)&(pts[:,0]<1622)&(pts[:,1]>595)&(pts[:,1]<643)
assert excluded(lots[:,:2]).sum()==2 and excluded(np.vstack((xy,office))).all()
shape=xy+np.column_stack((-q[:,1],q[:,0]))
assert excluded(shape).all() and shape[:,0].max()<office[0]-30.
# The occupied parts of the original office and shaft sit on the new slab.
ix=shape[q[:,2]<.05]
assert (np.abs(ix-[1548.5,624.9])<[12.3,16.4]).all()
# Verify the slab below and the two neighbouring roads independently.
gx,gy=np.meshgrid(1600.+14.*(np.arange(nx)-nx//2),14.*(np.arange(ny)-ny//2))
inside=(gx>1521)&(gx<1636)&(gy>581)&(gy<657)
t=np.clip((gy[inside]-635.)/294.,0.,1.)
graded=-.12+(height[inside]+.12)*t*t*(3.-2.*t)
assert graded.max()<-.11 and graded.min()>-.31
for x,y,x1,y1,w in roads:
    path=np.linspace((x,y),(x1,y1),301)
    assert not excluded(path).any()
    delta=np.maximum(np.abs(path-[1548.5,624.9])-[12.3,16.4],0.)
    assert np.linalg.norm(delta,axis=1).min()>w*.5
geo=root/'Saved/GeoInputs/watchfloor/web/assets/geo/areas/guam.json'
if geo.exists():
    area=json.loads(geo.read_text())
    features=[f for f in area['features'] if f.get('name')=='Anderson Tower']
    assert len(features)==1 and features[0]['k']=='tower' and features[0]['h']==50.
    ring=np.array(features[0]['p']).reshape(-1,2)*1e-6+area['origin']
    aa,bb,_,modelspan=FIELDS['Andersen']
    ll=coordinates(aa,bb,modelspan,*xy)[:2]
    assert np.linalg.norm((ring.mean(0)-ll)*[108000.,111000.])<.3
    print('Mapped ODbL tower ring agrees with tower placement.')
print('Two reserved lots and one tower. Both mapped roads and the graded foundation are clear.')
