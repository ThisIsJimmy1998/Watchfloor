"""Original watch fleet for COMBATANTS and SAG. Run python destroyer.py with bpy.
The project uses Type 052D for Bashi and the larger 055 plus 054As for SAG.
Coordinates in metres, +X bow, +Y port, waterline z=0. No baked wakes.
"""
from pathlib import Path
from math import pi, sin, cos, tau
from dataclasses import dataclass
import sys
import bpy

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'Yulin'))
import amphib as yard
from amphib import (V,X,Y,Z,SIDES,post,tube,block,rect,tier,rail,solid,patch,
                    flush,dome,windows,WHITE,GOLD,rng)

yard.PAINT.update(hot='2a2422',cap='1c1d1f',helicopter='6b757c',
                  rotor='202326',boat='3b4046',lid='4d5359')


@dataclass(frozen=True)
class Ship:
    kind:int
    length:float
    beam:float
    deck:float
    sheer:float
    rake:float
    aft_rake:float
    hangar:tuple
    spot:float
    gun:tuple
    banks:tuple
    pitch:float

    def top(self,x):
        return self.deck+self.sheer*max(0,(x-.14*self.length)/(.36*self.length))**2.4

    def width(self,x):
        bow=max(0,(x-.14*self.length)/(.36*self.length))
        stern=max(0,(-x-.37*self.length)/(.13*self.length))
        return max(.12,self.beam*.5*max(0,1-bow**1.5)*(1-(.18 if self.kind==55 else .2)*stern**2))

    def point(self,x,h,s):
        bow=max(0,(x-.14*self.length)/(.36*self.length))
        stern=max(0,(-x-.37*self.length)/(.13*self.length))
        k=h/self.top(x)
        target=self.width(x)
        base=target*.97*(1-(.52 if self.kind==55 else .5)*bow**1.4)*(1-.12*stern)
        w=base+(target-base)*max(0,k)**1.5
        return V((x+min(1.3,1-k)*(self.aft_rake*stern**2-self.rake*bow**2),s*w,h))


DD=Ship(52,157,17,6.2,3.2,8.5,1.4,(-61,-41,7.6,6.4),5.6,
        (50,6.8,5,3,8.5),((38.6,4,0),(-33,4,3.2)),1.3)
FF=Ship(54,134,16,5.6,3,7.4,1.2,(-44.5,-26,7.2,6),5.2,
        (46.5,4.6,3.7,2.4,4.8),((36.4,4,1.8),),1.2)
CG=Ship(55,180,20,7,3.6,10,1.6,(-69,-51,9.2,7.2),6.4,
        (62,7,5.2,3.1,8.6),((48.5,8,0),(-43.5,6,3.4)),1.36)

# The original combatants do not select the later "big" option.
VARIANTS={'destroyer':(DD,False),'destroyer_helo':(DD,True),
          'destroyer055_helo':(CG,True),'destroyer054':(FF,False),
          'destroyer054_helo':(FF,True)}


def numeral(ship,s):
    code=str(700+ship.kind*17%280)
    station=ship.length*.30
    top=ship.top(station)
    size=min(1.22,top*.155)
    for i,ch in enumerate(code):
        cx=station+size*1.62*(i if s<0 else 2-i)
        mask=[63,6,91,79,102,109,125,7,127,111][int(ch)]
        for j,(u,v) in enumerate([(0,2),(1,1),(1,0),(0,0),(0,0),(0,1),(0,1)]):
            if not mask & (1<<j): continue
            vertical=j%3!=0
            w,h=(.2,.76) if vertical else (.92,.2)
            left=cx+size*(-s)*(u-.5+(-.1 if vertical else .04))
            bottom=top*.46+size*(v+(.12 if vertical else -.1))
            for shadow in [True,False]:
                patch([ship.point(left-s*a*size*w+(.077 if shadow else 0),
                                  bottom+b*size*h-(.08 if shadow else 0),s)
                       +Y*s*(.104 if shadow else .14)
                       for a,b in [(0,0),(1,0),(1,1),(0,1)]],
                      'side',s*Y,'2a2e32' if shadow else WHITE)


def hull(ship):
    l,d=ship.length,ship.deck
    xs=sorted(set([-l/2+j*l/96 for j in range(97)]+[ship.hangar[0]]))
    def row(x,s):
        return [ship.point(x,h,s) for h in [-1.6,.22,.55,1.23,2.63,d*.73,
                                             ship.top(x)-.77,ship.top(x)-.16,ship.top(x)]]
    for s in SIDES:
        for i,(a,b) in enumerate(zip(xs,xs[1:])):
            r,t=row(a,s),row(b,s)
            for j,mat in enumerate(['anti','boot','low','side','side','side','low','side']):
                patch([r[j],t[j],t[j+1],r[j+1]],mat,Y*s,rng.uniform(.963,1.018))
            if i%5==0 and a<.367*l:
                p=ship.point(a,ship.top(a)*.635,s)
                tube(p-Y*s*.16,p+Y*s*.09,.142,'dark',10)
            if ship.hangar[0] <= a < .416*l:
                patch([ship.point(x,ship.top(x),s)-s*Y*t+Z*.029
                       for x,t in [(a,.138),(b,.138),(b,.48),(a,.48)]],'deck',Z,1.31)
            if ship.hangar[0]<a and b<.43*l and i%2==0:
                p=ship.point(a,ship.top(a),s)-Y*s*.231
                q=ship.point(xs[i+2],ship.top(xs[i+2]),s)-Y*s*.231
                rail(p,q,.76,2)
        numeral(ship,s)
        for j in range(20):
            x=rng.uniform(-l*.466,l*.37)
            y=ship.top(x)-rng.uniform(.61,2.12)
            delta=Y*s*.048
            patch([ship.point(x+dx,y-dz,s)+delta for dx,dz in
                   [(-.21,0),(.27,0),(.033,rng.uniform(.84,2.78))]],
                  'stain',Y*s,rng.uniform(.7,1.05))
        for x in [-.482*l,-.401*l,-.148*l,.19*l,.28*l,.41*l]:
            for dx in [-.32,.32]:
                y=s*(ship.width(x)-.666)
                post(x+dx,y,ship.top(x),.164,.433,'dark')
                post(x+dx,y,ship.top(x)+.416,.233,.109,'low')
        p=ship.point(.415*l,ship.top(.415*l)*.648,s)
        joint=V((p.x,p.y+s*.256,p.z))
        tube(p-Y*s*.39,joint,.701,'dark',14)
        tube(joint,joint+Y*s*.169,.398,'panel',10)
        for sign in SIDES:
            tube(joint-Z*.42,joint+X*sign*.54-Z*.209,.133,'dark')
        for j in range(4):
            x=.406*l+j*.043
            patch([ship.point(x+dx,h,s)+.073*s*Y for dx,h in
                   [(-.12,5.7),(.13,5.54),(.051,1.032)]],'rust',Y*s)
    for a,b in zip(xs,xs[1:]):
        for j in range(8):
            patch([(x,ship.width(x)*(u/4-1),ship.top(x)) for x,u in
                   [(a,j),(b,j),(b,j+1),(a,j+1)]],
                  'flight' if b<=ship.hangar[0] else 'deck',Z,rng.uniform(.931,1.064))
        patch([ship.point(x,-1.6,s) for x,s in [(a,-1),(a,1),(b,1),(b,-1)]],'anti',-Z)
    for x,k in [(-l/2,-1),(l/2,1)]:
        a,b=row(x,-1),row(x,1)
        for j in range(len(a)-1):
            patch([a[j],a[j+1],b[j+1],b[j]],'side' if j>=2 else 'boot',X*k)
    flush('01  •  Haze gray hull, rising bow and pennants')


def gun_and_deck(ship):
    x,l,w,h,b=ship.gun
    z=ship.top(x)
    post(x,0,z-.23,w*.476,.746,'dark',24)
    post(x,0,z+.44,w*.464,.165,'panel',24)
    tier(x,0,z+.53,l,w,h,cut=w*.183,taper=w*.161,rake=-l*.084)
    block(x+.379*l,0,z+.96,.48,.879,h*.66,'dark')
    p=V((x+l*.2,0,z+.5+h*.55))
    q=p+V((b,0,b*.05))
    tube(p,q,.264,'panel',12,.163)
    tube(p.lerp(q,.187),p.lerp(q,.341),.323,'low',12,.273)
    tube(p.lerp(q,.94),q,.208,'dark',12,.191)
    for s in SIDES:
        bx=ship.length*(.33 if ship==DD else .35)
        tube((bx,0,ship.top(bx)+.386),(bx+1.946,ship.width(bx)*.903*s,
             ship.top(bx+1.946)+.421),.281,'house',4)
        for j in range(2):
            tx=ship.length*(.385+j*.024)
            post(tx,s*1.351,ship.top(tx),.442,.671,'dark',12)
            post(tx,s*1.351,ship.top(tx)+.635,.559,.131,'panel',12)
        x0=ship.length*.409
        x1=ship.length*.459
        tube((x0,1.39*s,ship.top(x0)+.114),(x1,s*.684,ship.top(x1)+.163),.118,'dark')
    post(ship.length*.5-1.21,0,ship.top(ship.length*.5-1.21),.082,2.956)
    if ship==FF:
        tier(36.3,0,ship.top(36.4)-.3,10.6,11.2,2.1,cut=.621,taper=.444)
    else:
        x=29.3 if ship==DD else 38
        height=2.7 if ship==DD else 3
        tier(x,0,ship.top(x)-.242,4.568,9.135,height+.242)
        cupola(x,0,ship.top(x)+height)
        x=-33 if ship==DD else -43.5
        tier(x,0,ship.deck,15.35,14 if ship==DD else 16.4,3.2 if ship==DD else 3.4)
    for x,n,lift in ship.banks:
        z=ship.top(x)+lift
        pitch=ship.pitch
        block(x,0,z-.31,pitch*n+.8,pitch*8+.8,.746,'dark')
        for j in range(n):
            for i in range(8):
                xc=x+(j-(n-1)/2)*pitch
                yc=(i-3.5)*pitch
                block(xc,yc,z+.434,pitch*.738,pitch*.738,.064,'lid',rng.uniform(.899,1.134))
                rect(xc+.381*pitch,yc,z+.503,.067,.476,'panel')
        rect(x,0,z+.51,pitch*n,.22,'dark',.526)
    flush('02  •  Forecastle, gun and deck fields')


def cupola(x,y,z):
    post(x,y,z,1.264,1.11,'panel',14)
    tier(x,y,z+1.11,2.173,1.832,1.382,cut=.27,taper=.192)
    tube((x+.624,y,z+1.93),(x+3.177,y,z+2.144),.256,'dark',10)
    dome(x-.34,y,z+2.473,.527)


def walls(rings,arrays=False):
    lo,hi=rings
    for i in (1,5,0,2,4,6):
        j=i+1
        n=(lo[j]-lo[i]).cross(Z).normalized()
        def panel(x,y,w,h,c,lift,tint=None):
            patch([lo[i].lerp(lo[j],a).lerp(hi[i].lerp(hi[j],a),b)+n*lift
                   for a,b in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]],c,n,tint)
        if i%2:
            for a in (.12,.66):
                panel(a,.23,.173,.284,'dark',.035)
                for k in range(6): panel(a,.24+k*.045,.173,.018,'panel',.06)
            panel(.40,.06,.064,.42,'panel',.03)
            panel(.406,.086,.052,.36,'house',.065)
            panel(.419,.329,.025,.08,'glass',.085)
            panel(.015,.553,.97,.032,'roof',.038)
        elif arrays:
            panel(.025,.095,.95,.81,'roof',.041)
            panel(.055,.12,.89,.76,'house',.065)
            for jx in range(4):
                for jy in range(4):
                    panel(.067+.218*jx,.128+.187*jy,.21,.179,'panel',.085,rng.uniform(.94,1.045))


def bridge(ship):
    d=ship.deck
    if ship==FF:
        walls(tier(20,0,d,22,14.2,4.6,cut=1,taper=.6))
        windows(*tier(20.8,0,d+4.6,15.6,11.8,3.3,cut=1.3,taper=.5),.55,.86)
        dome(25.4,0,d+7.9,1.3)
        x,z,w,l,h,yard_span,cap,tip=18.4,7.9,5.4,6.8,9.4,3.4,20,23
    else:
        big=ship==CG
        x,z,w,l,h,yard_span,cap,tip=((16.2,14.6,6.6,9.5,11.5,4.6,27.4,32) if big else
                                      (14.2,13.6,4.8,5.8,8.6,3.8,23.4,27.4))
        lo,hi=(5.6,11) if big else (5.4,10.2)
        lower=tier(17,0,d,38,18.6,lo,cut=1.4,taper=.8) if big else tier(14.75,0,d,25.5,15.4,lo,cut=1.2,taper=.7)
        walls(lower)
        windows(*lower,.678,.883)
        middle=(tier(18.2,0,d+lo,30.4,16.2,hi-lo,cut=3.4,taper=1.1,rake=-.56)
                if big else tier(15.7,0,d+lo,19.4,13.2,hi-lo,cut=2.8,taper=1,rake=-.49))
        walls(middle,True)
        walls(tier(17.5,0,d+hi,19,10,3.6,cut=1.4,taper=.9) if big else
              tier(14.5,0,d+hi,10,7.2,3.4,cut=1,taper=.7))
        dome(24.6 if big else 21.5,0,d+(z if big else hi),1.24)
        for s in SIDES:
            dome(9.85 if big else 8.6,s*3,d+(z if big else hi),.96)
    mast=tier(x,0,d+z,l,w,h,cut=.82,taper=w*.233)
    if ship==CG: walls(mast,True)
    for s in SIDES:
        end=V((x,s*yard_span,d+z+h*.68))
        tube((x,0,end.z),end,.156)
        tube((x,0,end.z-2.1),end,.099)
        for t in (.79,.98):
            post(x,end.y*t,end.z,.06,1.55*t)
            post(x,end.y*t,end.z+1.428*t,.119,.186,'dark')
        for j in range(3):
            post(x+3-j*2.54,s*(w*.5+.37),d+z,.072,3.77-j*.61,'panel')
    if ship==FF:
        post(x,0,d+17.3,.5,.35,'dark')
        block(x,0,d+17.6,.6,5.4,2.4,'panel')
        for j in range(9):
            block(x+.325,-2.38+j*.595,d+17.76,.12,.55,2.09,'dark')
    else:
        tier(x,0,d+z+h,1.64,1.64,cap-z-h,'panel',.211,.082)
    post(x,0,d+cap,.13,tip-cap,'house',6,.062)
    flush('03  •  Wheelhouse, director panels and aerials')


def funnel(x,z,l,w,h):
    walls(tier(x,0,z,l,w,h-.7,'stack',.87,.76,-.84))
    tier(x-.84,0,z+h-.7,l-1.454,w-1.454,.7,'cap',.88,.08,roof='hot')
    for s in SIDES:
        post(x-.84+s*l*.172,0,z+h,w*.24,.347,'panel',16)
        post(x-.84+s*l*.172,0,z+h+.34,w*.212,.08,'hot',16)
        post(x-.84+s*l*.172,0,z+h+.417,w*.184,.038,'cap',16)
        for i in range(4):
            block(x-1.13,s*(w/2-.632-.018*i),z+h-2.64+.298*i,l*.557,.21,.168,'dark')


def midships(ship):
    d=ship.deck
    if ship==CG:
        tier(-18,0,d,32,16.6,6,taper=.7)
        for x in (-11.5,-23.5): funnel(x,d+6,9.5,7.4,8.4)
        tier(-17.5,0,d+6,4.2,6.8,5,'stack')
        for s in SIDES:
            for x,w in [(-10,9.5),(-25,7)]:
                block(x,s*8.177,d+.8,w,.41,3.2,'dark')
                for j in range(5): block(x,s*8.39,d+2.7+j*.24,w-.2,.1,.165,'panel')
        z=d+6
    elif ship==DD:
        walls(tier(-9.5,0,d,23,13,3.2))
        funnel(-11.5,d+3.2,10,6.6,9.6)
        tier(-23.5,0,d,2.6,4,1.6)
        for s in SIDES: block(-.6,s*6.56,d+.5,8.5,.16,2.2,'dark')
        z=d+3.2
    else:
        z=d+2.8
        walls(tier(-5,0,d,28,12.4,2.8))
        funnel(-10.5,z,8.6,5.8,8.2)
        tier(-22,0,d,5.2,6,2.8)
        tier(-21.5,0,z,3.8,3.4,6.4)
        dome(-21.5,0,d+9.2,1.9)
        for x,s in [(3.6,1),(-.4,-1)]:
            block(x,0,z,2.6,3.3,1.326,'roof')
            for i in range(4):
                p=V((x+(i//2)*1.15-.55,s*3.4,z+.7+i%2))
                q=p+V((0,-s*6,1.5))
                tube(p,q,.466,'panel',8)
                for t in (.008,.204,.818,.964):
                    tube(p.lerp(q,t),p.lerp(q,t+.041),.501,'dark' if t>.9 else 'house',8)
    for s in SIDES:
        if ship!=CG:
            x,y,l=(-4,s*5,6.5) if ship==FF else (-1.5,s*4.6,7.2)
            low=yard.bevel(x,y,z+.039,l-.94,1.44,.42)
            high=yard.bevel(x,y,z+.713,l,1.924,.689)
            solid(low,high,'boat')
            tier(x-.15,y,z+.713,l*.84,1.45,.56,'boat',.354,.284,roof='dark')
            for dx in (-1.9,1.9):
                post(x+dx,y-s*1.34,z,.124,2.46)
                tube((x+dx,y-s*1.34,z+2.31),(x+dx,y+s*.81,z+2.7),.133)
        for x,w,n in {CG:[(-32,6.8,5)],DD:[(-20,5.66,4),(-40,6.24,5)],FF:[(-18,5.45,4)]}[ship]:
            for i in range(n):
                a=x+.864*i
                tube((a,s*w-.68,z+.52),(a,s*w+.68,z+.52),.39,'dome',10)
                for dy in (-.39,.39):
                    tube((a,s*w+dy,z+.52),(a,s*w+dy+.085,z+.52),.418,'panel',10)
    flush('04  •  Uptakes, boats and life rafts')


def aviation(ship,helo):
    a,b,w,h=ship.hangar
    d=ship.deck
    z=d+h
    walls(tier((a+b)/2,0,d,b-a,2*w,h,taper=.5))
    for y in ([1.2] if ship==DD else [-4.3,4.3] if ship==CG else [0]):
        block(a+.21,y,d+.2,.62,6.6,h-1.4,'dark')
        for j in range(8):
            dh=(h-1.6)/8
            block(a-.087,y,d+.3+j*dh,.062,6.24,dh-.09,'roof')
        block(a-.14,y,z-1.3,.31,6.61,.21,'panel')
    aft=-ship.length/2
    mid=(a+aft)/2-.5
    r=ship.spot
    for s in SIDES:
        y=s*(w-.822)
        rail((a+1,y,z),(b-1,y,z),.82,10)
        for dx in (3.5,6.5):
            block(a+dx,y*.57,z,1.86,1.34,.19,'panel')
            block(a+dx,y*.57,z+.19,2,1.46,.14)
        for i in range(12):
            x=aft+.8+i*(a-aft-1.4)/12
            step=(a-aft-1.4)/12
            patch([(t,s*(ship.width(t)-v),d+.06) for t,v in
                   [(x,.7),(x,.98),(x+step,.98),(x+step,.7)]],'flight',Z,WHITE)
            if i%2: rect(x,(ship.width(x)-1.44)*s,d+.077,.66,.24,'flight',GOLD)
    for x in (aft+1.1,a-.9): rect(x,0,d+.079,.3,ship.width(x)*2-1.6,'flight',WHITE)
    for i in range(48):
        patch([(mid+rho*cos(j*tau/48),rho*sin(j*tau/48),d+.09)
               for j,rho in [(i,r),(i+1,r),(i+1,r-.45),(i,r-.45)]],'flight',Z,WHITE)
    rect(mid,0,d+.082,.45,r*1.5,'flight',WHITE)
    rect(mid+r*.2,0,d+.087,r*.9,.45,'flight',WHITE)
    rect((a+mid)/2+r*.25,0,d+.081,a-mid-r*.5-1,.28,'flight',WHITE)
    post(mid,0,d,1.1,.1,'panel',18)
    post(aft+.5,0,d,.08,2.6)
    if ship==DD:
        for s in SIDES:
            for t in SIDES:
                p=V((-44.5+s*1.5,t*1.5,z))
                q=V((-44.5+s*.66,t*.66,z+8.5))
                tube(p,q,.148)
                for i in range(4):
                    u=p.lerp(q,i*.25)
                    v=p.lerp(q,(i+1)*.25)
                    tube(u,V((v.x,-v.y,v.z)),.084)
                    tube(u,V((-89-v.x,v.y,v.z)),.084)
                    tube(u,V((u.x,-u.y,u.z)),.068)
        post(-44.5,0,z+8,.96,.96,'panel')
        for s in SIDES:
            tube((-44.5+s*.9,-4.4,z+9),(-44.5+s*.9,4.4,z+9),.116,'dark')
        for i in range(6):
            y=-4.2+i*1.68
            tube((-45.6,y,z+9),(-43.4,y,z+9),.08,'dark')
    if ship==CG:
        tier(-53.8,0,z,3.2,3,5.5,taper=.5)
        dome(-53.8,0,z+5.5,1.4)
    if ship==FF:
        for s in SIDES: cupola(-40.5,s*3.9,z)
        dome(-31,0,z,1)
    else:
        x=-56.5 if ship==DD else -64.5
        post(x,0,z,.77,1)
        block(x,0,z+1,2.51,2.94,1.92,'panel')
        dome(-50.5 if ship==DD else -57,0,z,1.13)
    flush('05  •  Hangar, after mast and helicopter landing grid')
    if helo: helicopter(mid+1.2,d+.06)


def helicopter(x,z):
    def p(dx,y,h):
        return V((x,0,z))+V((dx,y,h))*.82
    rings=[]
    for dx,w,h,r in [(-9.3,.19,2.74,.25),(-7.8,.29,2.55,.36),(-4,.51,2.17,.49),
                      (-2.2,1.11,1.98,.96),(-1,1.38,1.87,1.21),(2.1,1.32,1.87,1.22),
                      (3.44,1.24,1.87,1.16),(4.69,.86,1.58,.82),(5.2,.24,1.54,.27)]:
        rings.append([p(dx,w*cos(tau*i/12),h+r*sin(tau*i/12)) for i in range(12)])
    for k,(a,b) in enumerate(zip(rings,rings[1:])):
        for j in range(12):
            i=(j+1)%12
            patch([a[j],a[i],b[i],b[j]],'glass' if k in (5,6) and j<6 else 'helicopter')
    patch(rings[0],'helicopter',-X)
    patch(rings[-1],'helicopter',X)
    tube(p(-8,0,2.61),p(-9,0,4.6),.432,'helicopter',6,.204)
    tube(p(-7.2,-1.73,2.41),p(-7.2,1.73,2.41),.182,'helicopter',4)
    for s in SIDES:
        tube(p(-1.8,s*.55,2.84),p(1.3,s*.55,2.84),.439,'helicopter',10)
        for j in range(3):
            a=-.95+j*.97
            patch([p(t,s*1.383,h) for t,h in [(a,1.75),(a+.73,1.75),(a+.73,2.46),(a,2.46)]],'glass',s*Y)
        for a,y in [(-1.39,1.23),(3.5,.29)]:
            q=p(a,s*y,.313)
            tube(p(a,s*.79,1.55),q,.078,'panel')
            tube(q-Y*.114,q+Y*.114,.254,'rotor',10)
    tube(p(0,0,3),p(0,0,4.18),.131,'panel')
    for i in range(4):
        t=pi/4+i*pi/2
        u=X*cos(t)+Y*sin(t)
        v=Z.cross(u)
        for lo,hi,tone in [(0,.89,None),(.89,1,GOLD)]:
            pts=[p(0,0,4.125)+u*j*5.904+v*k for j,k in [(lo,-.113),(hi,-.113),(hi,.113),(lo,.113)]]
            solid(pts,[q+Z*.046 for q in pts],'rotor',tone)
    flush('06  •  Embarked helicopter')


if __name__=='__main__':
    for name,(ship,helo) in VARIANTS.items():
        yard.start()
        rng.seed(ship.kind)
        hull(ship)
        gun_and_deck(ship)
        bridge(ship)
        midships(ship)
        aviation(ship,helo)
        for obj in bpy.context.scene.objects:
            assert not obj.data.validate(),obj.name
            assert all(f.area>1e-8 for f in obj.data.loop_triangles),obj.name
        points=[v.co for o in bpy.context.scene.objects for v in o.data.vertices]
        print(name,[(min(p[i] for p in points),max(p[i] for p in points)) for i in range(3)])
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
