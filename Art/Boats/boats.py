"""Yulin afloat-only boats. Run with bpy. Metres, +X bow, +Y port; sea at z=0."""
from pathlib import Path
from math import pi, tau, sin, cos, sqrt
from dataclasses import dataclass
import sys
import bpy
import bmesh

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'Yulin'))
import amphib as yard
from amphib import V,X,Y,Z,patch,solid,post,tube,rect,block,SIDES,rng

COLORS={'hull':'17191c','line':'2e3029','deck':'23272b','sail':'1c1f22','hatch':'3c4147',
        'rim':'596067','tile':'25292d','mast':'4a4f55','mark':'c9ccc8'}
TONES={'hull':(.2,.35),'line':(.2,.35),'deck':(.22,.35),'sail':(.36,.36),
       'hatch':(.26,.38),'rim':(.26,.38),'tile':(.2,.35),'mast':(.5,.4),'mark':(.2,.35)}


@dataclass(frozen=True)
class Boat:
    length:float
    beam:float
    freeboard:float
    x:float
    l:float
    w:float
    height:float
    walk:float
    rudder:float
    hump:bool

    def radius(self,x):
        nose=max(0,1-(.5-x/self.length)/.1)
        aft=max(0,1-(.5+x/self.length)/.36)
        return max(.06,self.beam*.5*sqrt(max(0,1-nose**2.2))*(1-.96*aft**1.35))

    def surface(self,x,y=0):
        r=self.radius(x)
        return self.freeboard*(2*r/self.beam)**1.25*sqrt(max(0,1-(y/r)**2))


BOATS={'ssbn':Boat(135,12.5,3.6,27,13.5,3.3,6.4,1.2,4.6,True),
       'ssn':Boat(110,11,3.2,22,11,3,5.8,1.1,4.2,False)}


def flush(name):
    yard.flush(name)
    mesh=bpy.data.objects[name].data
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    assert not mesh.validate()
    assert min(t.area for t in mesh.loop_triangles)>1e-9


def shell(b):
    l=b.length
    xs=[l*(-.5+.9*i/90) for i in range(90)]+[l*(.5-.1*(1-i/28)**2) for i in range(29)]
    def point(x,j,lift=0):
        a=pi*j/40
        return V((x,(b.radius(x)+lift)*cos(a),(b.surface(x)+lift)*sin(a)))
    for i,(x,q) in enumerate(zip(xs,xs[1:])):
        for j in range(40):
            t=pi*(j+.5)/40
            paint='tile' if rng.random()<.019 else 'hull'
            f=rng.uniform(.918,1.083)*(.78 if i<7 or i>101 else 1.)
            patch([point(x,j),point(x,j+1),point(q,j+1),point(q,j)],
                  paint,Y*cos(t)+Z*sin(t),f,True)
        for s,j in [(1,0),(-1,40)]:
            v,u=point(x,j),point(q,j)
            patch([v,u,u-Z*1.4,v-Z*1.4],'hull',Y*s)
            if 17<i<104:
                k=2 if s==1 else 38
                patch([point(x,j,.008),point(x,k,.008),point(q,k,.008),point(q,j,.008)],
                      'line',Y*s,rng.uniform(.64,.911),True)
        patch([point(t,j)-Z*1.4 for t,j in [(x,0),(q,0),(q,40),(x,40)]],'hull',-Z)
    for x,s in [(xs[0],-1),(xs[-1],1)]:
        patch([point(x,0)-Z*1.4]+[point(x,j) for j in range(41)]+[point(x,40)-Z*1.4],'hull',X*s)
    for x in (-l*.253,l*.361):
        for s in SIDES:
            for j in range(7):
                a=2.4+j*.721
                k=1 if s==1 else -1
                u=0 if s==1 else 40
                patch([point(x+t,u+k*(a+r),.022) for t,r in
                       [(0,0),(.37 if j%2 else .57,0),(.37 if j%2 else .57,.24),(0,.24)]],'mark',Y*s)
    flush('01  •  Immersed hull, tiles and tide marks')


def fairing(b,a,c,hump):
    def section(x):
        w=(4.2*min(1,.55+(x-a)/14)) if hump else b.walk
        top=b.surface(x)+(2*min(1,(x-a)/9) if hump else .14*min(1,(c-x)/4,(x-a)/4))
        return [V((x,y*w,b.surface(x,1.12*w)-.05 if d is None else top-d)) for y,d in
                [(-1.12,None),(-.951,.091),(-.86,0),(.86,0),(.951,.091),(1.12,None)]]
    count=42 if hump else 80
    rows=[section(a+(c-a)*j/count) for j in range(count+1)]
    for j,(u,v) in enumerate(zip(rows,rows[1:])):
        for i in range(5):
            patch([u[i],v[i],v[i+1],u[i+1]],('tile' if hump else 'deck') if i==2 else 'hull',
                  Z+Y*(i-2),rng.uniform(.91,1.11))
        if hump and j>6:
            for s in SIDES:
                i,k=(0,1) if s<0 else (5,4)
                def at(t,r):
                    return u[i].lerp(v[i],t).lerp(u[k].lerp(v[k],t),r)+s*Y*.02
                for t in [.084,.56]:
                    patch([at(t,.36),at(t+.36,.36),at(t+.36,.54),at(t,.54)],'hull',Y*s,.355)
    patch(rows[0],'hull',-X)
    patch(rows[-1],'hull',X)
    if hump: return
    for s in SIDES:
        for i in range(6,count-5):
            if b.hump and -24 < rows[i][0].x < 19: continue
            p=rows[i][2].copy()
            p.y=b.walk*.784*s
            q=rows[i+1][2].copy()
            q.y=p.y
            tube(p,q,.034,'tile',4, tint=1.69)
            if i%7==0: post(p.x,p.y,p.z,.094,.081,'rim')


def hatch(x,y,z,r):
    post(x,y,z-.114,r,.133,'hull',32)
    post(x,y,z+.017,r*.962,.071,'rim',32)
    post(x,y,z+.084,r*.837,.024,'hull',32)
    post(x,y,z+.105,r*.781,.019,'hatch',32)
    for s in SIDES:
        block(x+s*.42*r,y+r*.766,z+.077,r*.25,r*.211,.103,'mast')
    for j in range(10):
        a=tau*j/10
        post(x+cos(a)*r*.88,y+sin(a)*r*.88,z+.087,r*.035,.018,'deck',5)
    rect(x,y,z+.126,r*.9,r*.093,'deck')


def deck(b):
    a,c=-b.length*.32,b.length*.455
    fairing(b,a,c,False)
    for x in (c-6,b.x-b.l*.9,a+9):
        if b.hump and -23<x<18.5: continue
        hatch(x,0,b.surface(x)+.14,.72)
    flush('02  •  Casing, walkway and access hatches')
    if b.hump:
        fairing(b,-23,18.5,True)
        for i in range(6):
            for s in SIDES: hatch(14.3-i*4.5,s*1.75,b.freeboard+2,1.3)
        flush('03  •  Turtleback and twin rows of six hatch covers')


def sail(b, dry=False):
    x,l,w=b.x,b.l,b.w
    z=b.freeboard+b.height
    def section(dx,h,length,width):
        return [V((dx+length*.5*cos(tau*i/48),width*.5*sin(tau*i/48)*(.91+.255*cos(tau*i/48)),h))
                for i in range(48)]
    rings=[section(x,h,l*scale,w*scale) for h,scale in
           [(b.freeboard-.6,1.059),(b.freeboard+.32,1),(z-.226,.946),(z-.047,.923),(z,.881)]]
    for a,c in zip(rings,rings[1:]):
        for j in range(48):
            k=(j+1)%48
            patch([a[j],a[k],c[k],c[j]],'sail',smooth=True)
    patch(rings[-1],'deck',Z)
    for s in SIDES:
        for i in range(8):
            j=i if s==1 else 47-i
            patch([rings[1][k%48].lerp(rings[2][k%48],h)+s*Y*.024+X*.029 for k,h in
                   [(j,.86),(j+1,.86),(j+1,.923),(j,.923)]],'hull',X+s*Y,.384)
        y=b.beam*.32+w*.45
        a=b.freeboard-.3+b.height*.58
        def fin(t,r):
            return [V((x+l*.12+cos(tau*i/24)*l*.12*r,s*t,a+.14+sin(tau*i/24)*.14*r)) for i in range(24)]
        solid(fin(.77,1),fin(y,.747),'sail')
    rect(x+l*.22,0,z+.019,l*.16,w*.5,'hull',.367)
    for dx,h,r in [(.06,3.2,.16),(-.12,2.2,.2),(-.26,1.5,.12)]:
        t=x+l*dx
        post(t,0,z,r*1.72,.17,'tile',12)
        post(t,0,z,r,h*.72,'mast',12)
        post(t,0,z+h*.72,r*.66,h*.28,'rim',12)
        post(t,0,z+h*.82,r*1.15,h*.157,'deck',12)
    xr=-b.length*.455
    if not dry: solid(section(xr,-.8,4.8,.7),section(xr-.4,b.rudder,3.2,.44),'sail')
    flush('04  •  Fairwater, planes, scopes and stern fin')


if __name__=='__main__':
    yard.PAINT.update(COLORS)
    for name,b in BOATS.items():
        yard.start()
        rng.seed(int(7*b.length))
        shell(b)
        deck(b)
        sail(b)
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
