"""Fiery Cross control tower. Build with bpy from the Blender Python environment.
Local origin at shaft base. In the island frame the entrance faces +Z (Blender -Y).
"""
from pathlib import Path
from math import tau,sin,cos,pi
import sys
import bpy

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'Yulin'))
import amphib as yard
from amphib import V,X,Y,Z,SIDES,post,tube,block,rect,patch,flush,rng

# Original works palette and sensor values from the flight line.
SURFACES={
    'cream':('cfc8b4',.7,.54),'fresh':('bcbbb2',.16,.54),'concrete':('9a9b97',.16,.56),
    'roofFlat':('8d8a80',.45,.62),'glass':('2d3f4b',.5,.42),'door':('7b8288',.9,.6),
    'galv':('b9bec2',.95,.6),'steel':('8a9096',.95,.58),'dark':('33373b',.7,.5),
    'white':('e7e8e3',.9,.5),'roofGrey':('aeb4b9',.94,.72),'void':('16181a',.12,.4)
}


def vent(x,y,z,length,width,height):
    block(x,y,z,length,width,height,'galv')
    for s in SIDES:
        block(x,y+s*width*.5,z+.12,length*.81,.052,height-.26,'dark')
        for i in range(8):
            block(x,y+s*(width*.5+.04),z+.129+i*(height-.29)/8,length*.81,.067,.042,'steel')
    r=.385*min(width,length)
    post(x,y,z+height,r,.052,'dark',24)
    for i in range(9):
        t=tau*i/9
        def p(a,k):
            return V((x+r*k*cos(t+a),y+r*k*sin(t+a),z+height+.062))
        patch([p(0,.2),p(.05,.71),p(.33,.91),p(.45,.26)],'steel',Z)
    post(x,y,z+height+.054,r*.224,.074,'galv',12)


def wing():
    block(-11,-3,0,26,13,7.2,'cream')
    block(-11,-3,.008,26.08,13.08,.414,'concrete')
    for s in SIDES:
        y=-3+6.5*s
        block(-11,y,7.2,26,.39,.7,'cream')
        block(-11,y,7.9,26.1,.44,.082,'fresh')
        block(-11+12.8*s,-3,7.2,.4,12.6,.7,'cream')
        block(-11+12.8*s,-3,7.9,.46,12.6,.082,'fresh')
        block(-11,y,6.981,26.1,.303,.16,'concrete')
        for j in range(2):
            z=1.3+3.3*j
            block(-11,y,z-.21,23.9,.74,.21,'fresh')
            for i in range(5):
                x=-11+(i-2)*4.6
                if x>-3 and s==1 or i==2 and s<0 and j==0: continue
                block(x,y+s*.036,z,3.66,.147,1.56,'dark')
                for k in range(4):
                    t=x+(k-1.5)*.889
                    block(t,y+s*.108,z+.073,.827,.076,1.426,'glass',rng.uniform(.894,1.43))
                    block(t,y+s*.152,z+1.263,.841,.055,.052,'steel')
                block(x,y+s*.261,z+1.576,3.934,.663,.117,'cream')
        for x in (-23.38,-16.46,-4.083):
            post(x,y+s*.182,0,.09,7.321,'steel')
            for z in (.78,3.65,6.71): post(x,y+s*.182,z,.119,.092,'galv')
        for i in range(21):
            x=rng.uniform(-23.7,-.4)
            p=V((x,y+.021*s,6.979))
            patch([p,p+X*rng.uniform(.073,.323),p+X*.07-Z*rng.uniform(.27,1.475)],'cream',Y*s,.73)
    block(-11,-10.7,0,5,2.4,3.2,'cream')
    block(-11,-10.93,3.2,5.56,3.02,.164,'concrete',roof='roofFlat')
    block(-11,-11.91,.17,3,.092,2.66,'door')
    for s in SIDES:
        block(-11+s*.709,-11.978,.41,1.292,.063,2.221,'glass')
        post(-11+s*2.339,-12.181,0,.105,3.2,'fresh')
        post(-11+s*.182,-12.051,1,.043,.594,'galv')
    block(-11,-13.9,0,7,4,.04,'fresh')
    for j in range(3): block(-11,-12.68+j*.31,.04+j*.068,4.281,.379,.068,'concrete')
    for i in range(4):
        for j in range(2):
            block(-24.031,-7.5+3*i,1.3+j*3.3,.092,2.08,1.5,'steel')
            for k in SIDES:
                block(-24.09,-7.5+3*i+k*.473,1.38+j*3.3,.063,.89,1.334,'glass')
    for i in (0,1):
        h=1.3+i*3.3
        block(2.04,-6.53,h,.15,3.68,1.656,'steel')
        block(2.127,-6.53,h+.056,.04,3.52,1.531,'dark')
        for j in range(10):
            block(2.185,-6.53,h+.082+j*.147,.123,3.482,.067,'galv')
    post(2.174,-8.81,0,.113,7.22,'steel')
    rect(-11,-3,7.21,25.44,12.518,'roofFlat',.67)
    flush('01  •  Operations building and covered entrance')

    for i in range(12):
        for j in range(6):
            rect(-22.44+i*2.08,-8.1+j*2.04,7.22,2.034,1.998,'roofFlat',rng.uniform(.87,1.114))
    for x in (-18.8,-3.2):
        block(x,-3,7.2,4,3.4,2.6,'cream')
        block(x,-3,9.8,4.241,3.671,.179,'fresh',roof='roofGrey')
        block(x,-4.728,7.264,1.187,.108,2.13,'door')
        for i in range(5): block(x,-4.798,7.491+i*.089,.81,.052,.049,'dark')
    for x in (-14.8,-11.8):
        vent(x,1.353,7.24,2.4,1.6,1.3)
        for s in SIDES:
            tube((x+.31*s,.53,7.52),(x+.31*s,-1.921,7.52),.077,'galv')
    block(-13,-1.964,7.34,9,.35,.373,'steel')
    for i in range(2):
        x=-21.67+i*.628
        post(x,-8.583,7.2,.049,1.79,'galv')
        post(x,-9.996,0,.049,8.99,'galv')
        tube((x,-8.583,8.986),(x,-9.996,8.986),.049,'galv')
    for i in range(24):
        z=.493+.334*i
        tube((-21.67,-9.996,z),(-21.042,-9.996,z),.038,'steel')
    flush('02  •  Roof plant, service runs and access ladder')


def radial(i,n,r,z):
    t=tau*i/n
    return V((cos(t)*r,sin(t)*r,z))


def spine():
    for j in range(8):
        base=j*3.3
        post(0,0,base,3.4,3.291,'cream',48,tint=rng.uniform(.946,1.027))
        post(0,0,base+3.217,3.422,.083,'concrete',48)
        if j<3: continue
        for i in (0,12,24,36):
            for k in (-1,0):
                for lo,hi,r,c in [(.71,2.464,3.425,'steel'),(.793,2.385,3.445,'glass')]:
                    patch([radial(i+k+t,48,r,base+h) for t,h in [(0,lo),(1,lo),(1,hi),(0,hi)]],
                          c,radial(i,48,1,0))
            p=radial(i,48,3.477,base+.71)
            tube(p,p+Z*1.752,.056,'galv')
    for i in range(8):
        p=radial(i+.5,8,3.391,8.01)
        tube(p,p+Z*18.39,.072,'fresh')
    post(0,0,25.44,3.41,.96,'cream',48,4.14)
    post(0,0,26.4,4.2,.8,'concrete',48)
    post(0,0,27,4.4,1.1,'cream',48)
    post(0,0,26.965,5.11,.233,'roofFlat',48)
    for i in range(24):
        a=radial(i,24,5.021,27.198)
        b=radial(i+1,24,5.021,27.198)
        tube(a,a+Z*.948,.04,'galv')
        for h in (.444,.948): tube(a+Z*h,b+Z*h,.038,'galv')
        if i%2==0: tube(radial(i,24,3.287,25.24),a-Z*.22,.114,'concrete')
    flush('03  •  Shaft, brace ring and exterior gallery')


def cab():
    for i in range(20):
        n=radial(i+.5,20,1,0)
        for a,b,t in [(0,.78,rng.uniform(.883,1.455)),(.78,1,rng.uniform(1.44,1.81))]:
            patch([radial(j,20,4.331+.584*h,28.1+h*2.4)
                   for j,h in [(i,a),(i+1,a),(i+1,b),(i,b)]],'glass',n,t)
        tube(radial(i,20,4.34,28.1),radial(i,20,4.923,30.5),.089,'galv',6)
        tube(radial(i,20,4.799,29.971),radial(i+1,20,4.799,29.971),.047,'dark',5)
    post(0,0,30.5,5.4,.5,'roofFlat',40)
    post(0,0,30.591,5.402,.306,'fresh',40)
    for i in range(40):
        a=radial(i,40,5.224,31.04)
        b=radial(i+1,40,5.224,31.04)
        tube(a,b,.093,'steel')
        if i%4==0: tube(a,radial(i,40,.65,31.04),.069,'concrete')
    for x,y,h,r in [(1.6,1,5,.12),(-2,-1.4,3.4,.1)]:
        post(x,y,31,.42,.271,'steel')
        post(x,y,31,r,h,'galv',10,r*.468)
        for j in (1,2,3): post(x,y,31+h*j/4,r*1.376,.107,'dark')
        for i in range(3):
            tube((x,y,32.215),V((x,y,31))+radial(i,3,.858,0),.036,'steel')
    vent(-1,2.2,31,1.6,1.2,1.1)
    for k in range(16):
        t=k*pi/16
        a=(k+1)*pi/16
        post(2.2,-2,31.9-.9*cos(t),max(.049,sin(t)*.9),.9*(cos(t)-cos(a)),
             'white',24,max(.049,sin(a)*.9))
    post(2.2,-2,31,.45,.243,'galv')
    flush('04  •  Glazed lookout, antennae and roof instruments')


if __name__=='__main__':
    yard.PAINT.update({k:c[0] for k,c in SURFACES.items()})
    yard.start()
    rng.seed(372)
    wing()
    spine()
    cab()
    for o in bpy.context.scene.objects:
        assert not o.data.validate()
        assert all(f.area>1e-8 for f in o.data.loop_triangles)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'tower.blend'),compress=True)
