"""Check dry grading, road registration and building/tree contact on the west bank."""
import argparse
from pathlib import Path
import struct
import sys
import zlib
import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from yalong_grade import NAME,LOCAL,FRAME,read,original


def test(folder):
    _,w,h,x0,y0,d = FRAME
    base = read(original())
    current = read((folder/(NAME+'.wft')).read_bytes())
    assert np.array_equal(current['rgb'],base['rgb'])
    z = current['z']*.25-2.
    old = base['z']*.25-2.
    X,Y = np.meshgrid(x0+d*np.arange(w),y0+d*np.arange(h))
    changed = z!=old
    assert changed.sum()==210 and (z>old).sum()==109
    assert np.all((z[changed]>=0.)&(old[changed]>=0.))
    assert np.all((X[changed]>=-140)&(X[changed]<=4)&(Y[changed]>=-96)&(Y[changed]<=408))
    axis = np.array([281.,993.])/np.hypot(281,993)
    right = np.array([-axis[1],axis[0]])
    along = (X+267)*axis[0]+(Y+41)*axis[1]
    bank = -(X+267)*right[0]-(Y+41)*right[1]
    assert np.all(bank[changed]>131)
    ridge = (along>=0.)&(along<370.)&(bank>109.)&(bank<198.)
    def jump(A):
        return max(np.max(abs(np.diff(A,axis=k))[np.take(ridge,range(A.shape[k]-1),axis=k)])
                   for k in [0,1])
    print('Largest rise directly behind the workshops',jump(old),'to',jump(z),'m per',d,'m cell')
    assert jump(old)>40. and jump(z)<=8.
    def sample(P,g=z):
        a,b = ((P-[x0,y0])/d).T
        i,j = np.floor(a).astype(int),np.floor(b).astype(int)
        u,v = a-i,b-j
        A,B,C,D = g[j,i],g[j,i+1],g[j+1,i],g[j+1,i+1]
        level = (1.-np.maximum(u,v))*A+np.maximum(u-v,0.)*B+np.maximum(v-u,0.)*C+np.minimum(u,v)*D
        grade = np.hypot(np.where(u>v,B-A,D-C),np.where(u>v,D-B,C-A))/d
        return level,grade
    def region(cx,cy,angle,length,width):
        co,si = np.cos(np.radians(angle)),np.sin(np.radians(angle))
        pts = np.stack(np.meshgrid(np.linspace(-length*.5,length*.5,int(length)+1),
                                   np.linspace(-width*.5,width*.5,int(width)+1)),axis=-1)
        return [cx,cy]+pts.reshape(-1,2)@[[co,si],[-si,co]]
    pads = []
    for k in range(5):
        x,y = -172.+45*k,32.+170*k
        cx,cy = [x,y]+8.*np.array([-np.sin(np.radians(74)),np.cos(np.radians(74))])
        pad = region(cx,cy,74.,155. if k%2 else 101.,104.)
        assert np.array_equal(sample(pad)[0],sample(pad,old)[0])
        pads.append((cx,cy))
    def reserved(x,y):
        return (-570<x<27 and -128<y<1060) or (-180<x<636 and -736<y< -219)
    buf = (LOCAL/(NAME+'.wfv')).read_bytes()
    tag,n,m = struct.unpack_from('<4sii',buf)
    assert tag==b'WFV1'
    values = np.frombuffer(zlib.decompress(buf[12:]),'<f4').astype(float)
    roofs,roads = values[:n*6].reshape(n,6),values[n*6:].reshape(m,5)
    for x,y,l,b,a,_ in roofs:
        if reserved(x,y) or x>250 or x<-390 or y>640 or y< -300:
            continue
        P = region(x,y,a,l,b)
        assert np.array_equal(sample(P)[0],sample(P,old)[0])
    segs,extra = [],[]
    for x,y,xx,yy,width in roads:
        A,B = np.array([x,y]),np.array([xx,yy])
        if min(x,xx)>160 or min(y,yy)>580 or max(x,xx)<-240 or max(y,yy)<-210:
            continue
        steps = 1+int(np.linalg.norm(B-A)/9.)
        for k in range(steps):
            mid = A+(B-A)*(k+.5)/steps
            u,v = mid
            if not reserved(u,v):
                assert np.allclose(sample(mid[None,:])[0],sample(mid[None,:],old)[0])
            elif -199<u< -90 and -128<v< -42 and width==6.:
                segs.append((A+(B-A)*k/steps,A+(B-A)*(k+1)/steps))
    assert len(segs)==16
    for (_,p),(q,_) in zip(segs,segs[1:]):
        np.testing.assert_allclose(p,q)
    drive = [-267.,-41.]+np.array([[19.94,-72.63],[30.7,-61.],[35.,-53.],[35.,-4.]])@np.stack((axis,right))
    junction = np.linalg.norm(drive[0]-segs[-1][1])
    assert junction<.25
    for A,B in segs+list(zip(drive,drive[1:])):
        U = (B-A)/np.linalg.norm(B-A)
        V = np.array([-U[1],U[0]])
        P = (np.linspace(A,B,41)[:,None,:]+np.linspace(-5.6,5.6,25)[None,:,None]*V).reshape(-1,2)
        assert np.allclose(sample(P)[0],0.),(A,B,sample(P)[0].min(),sample(P)[0].max())
        extra.append(P)
    P = np.vstack(extra)
    c,s = np.cos(np.radians(74)),np.sin(np.radians(74))
    gap = np.max(abs((P-pads[0])@[[c,-s],[s,c]])-[50.5,52.],axis=1).min()
    print('Reconnected street',len(segs),'segments,',len(P),'surface checks,',
          round(junction,3),'m join error,',round(gap,2),'m hall clearance')
    assert gap>3.
    for ext,offset,count in [('wfh',20,16),('wfg',12,8)]:
        d1 = (LOCAL/(NAME+'.'+ext)).read_bytes()
        stems = np.frombuffer(zlib.decompress(d1[offset:]),'<i2,<i2,u1,u1',count=struct.unpack_from('<I',d1,count)[0])
        xy = np.column_stack((stems['f0'],stems['f1']))*.25
        ground,grade = sample(xy)
        if ext=='wfh':
            assert ground.min()>=-.01 and grade.max()<1.35
            assert grade[stems['f3']>0].max()<=.58
        else:
            assert ground.min()>4.5 and grade.max()<1.08
        print(ext,len(ground),'stems supported,',int(np.count_nonzero(ground!=sample(xy,old)[0])),'roots regraded')
    print('All five plinths, active mapped buildings, water vertices and pigments unchanged')


if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=LOCAL)
    test(p.parse_args().base)
