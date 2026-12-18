"""Generate the Scarborough cutter-suction dredger. Run python -B dredger.py [--preview].
Bow +X, port +Y, waterline Z=0. Floating discharge hose and shore fill belong to the scene.
"""
from math import pi, cos, sin, tau
from pathlib import Path
import sys
import random
import bpy
from mathutils import Vector as V

ROOT=Path(__file__).resolve().parent
if str(ROOT) not in sys.path:sys.path.insert(0,str(ROOT))
import trawler as ship
from trawler import box, rod, drum, finish, rect, loft, face, SIDES

COLORS=dict(white='e5e7e3',cream='d9d6c6',roof='b9bcb6',glass='18222b',
            side='25282c',boot='7b2b24',deck='7c3a2f',repair='864538',
            grey='767c80',hatch='a59e93',yellow='d0a22a',orange='d2641f',
            rust='7d4a34',stain='8f867c',dark='2a2d31',pipe='a9b0b6',
            navy='23405c',steel='61676d',cap='1c1d1f',pump='b9bcb8',
            spud='33373c',lane='e6e8e4',stripe='cfa630')
D=4.6


def rail(x,X,y,z,paint='yellow',step=2.98):
    n=round((X-x)/step)
    for i in range(n+1):
        drum(x+(X-x)*i/n,y,z,.053,1.04,paint,5)
    for height in [.49,1.03]:
        rod((x,y,z+height),(X,y,z+height),.046,paint,6)


def stairs(x,y,z,run,rise):
    count=round(rise/.236)
    for i in range(count):
        box(x+run*(i+.5)/count,y,z+rise*(i+1)/count-.08,abs(run)/count+.04,1.25,.09,'steel')
    for s in SIDES:
        Y=y+.62*s
        for h,r,key in [(0,.105,'steel'),(1,.05,'yellow')]:
            rod((x,Y,z+h),(x+run,Y,z+h+rise),r,key,5)
        for i in range(4):drum(x+run*i/3,Y,z+rise*i/3,.044,1,'yellow',5)


def vent(x,y,z,l,w,h):
    box(x,y,z,l,w,h,'grey',.117)
    box(x,y,z+h,l-.14,w-.14,.032,'dark')
    for i in range(10):
        box(x+l*(i-4.5)*.094,y,z+h+.03,l*.055,w-.17,.058,'pipe')


def slots(x,y,z,l,h,n=7):
    box(x,y,z,l,.11,h,'glass')
    for j in range(n):box(x,y,z+(j+.29)*h/n,l+.05,.21,h*.43/n,'grey')


def pontoon():
    rng=random.Random(120)
    for x,y,l,w in [(-15,0,90,22),(42,-7.7,24,6.6),(42,7.7,24,6.6)]:
        box(x,y,-1.6,l,w,2.6,'boot')
        box(x,y,1,l,w,3.6,'side',top='deck')
        for i in range(int(l/4)):
            box(x-l/2+4*i,y,D,.047,w,.018,'rust')
    for i in range(12):
        box(rng.uniform(-52,46),rng.choice(SIDES)*rng.uniform(6,9),D+.017,
            rng.uniform(3,8),rng.uniform(1,2.8),.022,'repair')
    for s in SIDES:
        rail(-59.7,53.54,s*10.78,D)
        rail(30,53.4,s*4.63,D,step=2.6)
        for i in range(38):box(-58.21+i*2.98,10.2*s,D+.051,1.55,.19,.015,'lane')
        for i in range(11):
            box(-55+i*2.42,s*4.14,D+.047,1.43,.15,.018,'stripe')
            box(27+i*2.4,s*5.11,D+.048,1.54,.21,.019,'stripe')
        for i in range(10):
            x=-54+i*11.6
            y=s*11.06
            for j in range(4):
                X=x+rng.uniform(-.41,.41)
                height=rng.uniform(1.65,3.27)
                face([(X-.09,y,4.42),(X+.09,y,4.42),(X+.07,y,4.42-height)][::s],'rust')
            box(x,y,4.25,1.12,.1,.17,'rust')
        for i in range(10):
            x=-48+7.25*i
            box(x,s*9.2,D,.34,1.22,.48,'grey')
            rod((x-.084,s*9.2,D+.68),(x+.084,s*9.2,D+.68),.37,'steel',10)
        rod((-49,s*9.2,D+.68),(19,s*9.2,D+.68),.28,'pipe',12)
        for x in (-58,28):
            box(x,s*10,D,2.4,1.4,1.2,'dark',.15)
        for x in (-44.15,-43.29):
            drum(x,s*8.3,D,.31,.9,'steel',10)
            drum(x,s*8.3,D+.9,.39,.13,'steel',10)
    finish('01 | Split pontoon, side pipes and handrails')


def cutter():
    # Open central well between independent bow pontoons. The cutter reaches
    # X=60 at the waterline. A tapered ladder carries the suction line above it.
    a=V((24,0,5.8))
    b=V((58.4,0,.9))
    def spar(t,s,h):
        p=a.lerp(b,t)
        r=2.9-1.2*t
        return p+V((0,s*r*.8,h*r*.64))
    for s in SIDES:
        for h in SIDES:
            rod(spar(0,s,h),spar(1,s,h),.22,'yellow',6)
        for i in range(10):
            t=i/10
            h=(-1)**i
            rod(spar(t,s,h),spar(t+.1,s,-h),.145,'yellow',5)
            rod(spar(t,s,-1),spar(t,s,1),.128,'yellow',5)
            if s>0:
                for q in SIDES:rod(spar(t,-1,q),spar(t,1,q),.148,'yellow',5)
        box(25.8,2.5*s,D,2.8,1.8,1.85,'grey',.24)
    rod((25.8,-3.48,5.92),(25.8,3.48,5.92),.62,'dark',16)
    p=V((26,0,7.6));q=V((56,0,2))
    rod(p,q,.8,'dark',18)
    for i in range(7):
        t=.02+i*.16
        rod(p.lerp(q,t),p.lerp(q,t+.008),.95,'grey',16)
    rod((57,0,.7),(60,0,.1),1.9,'dark',16,.7)
    for i in range(8):
        for j in range(4):
            def tooth(t):
                angle=tau*i/8+.82*t
                r=1.91-1.18*t
                return (57+2.96*t,r*cos(angle),.7-.6*t+r*sin(angle))
            rod(tooth(j/4),tooth((j+1)/4),.105,'steel',5)
    for s in SIDES:
        u=V((40,s*7.6,D));v=V((51,s*3,21.6));w=V((30,s*8,D))
        rod(u,v,.7,'yellow',4)
        rod(w,v,.35,'yellow',4)
        for t in (.36,.48,.72,.87):rod(w.lerp(v,t),u.lerp(v,t),.19,'yellow',4)
        rod((35.38,7.19*s,6.91),v,.093,'dark',6)
        drum(40,7.6*s,D,.951,.351,'steel',12)
        drum(30,8*s,D,.696,.362,'grey',10)
        for y in (-1,1):box(35.38,7.19*s+y*1.24,D,2.8,.21,2.31,'grey')
        rod((35.38,s*7.19-1.2,5.91),(35.38,s*7.19+1.2,5.91),1.01,'rust',16)
        for y in [-1.1,1.1]:
            rod((35.38,s*7.19+y,5.91),(35.38,s*7.19+y+.125,5.91),1.24,'steel',16)
        for x in [41.76,46.37]:box(x,s*8.31,D+.05,1.48,1.11,.17,'hatch',.16)
        box(52,s*7.6,D,3,3,1.6,'dark',.23,'steel')
        for i in range(7):box(50.829+i*.386,s*7.62,6.22,.186,2.27,.073,'dark')
        drum(52,s*7.62,6.29,.71,.21,'grey',12)
        drum(52,s*7.62,6.5,.454,.081,'dark',10)
        rod((53,s*8,5.6),(59,s*9.5,.2),.1,'dark',5)
        for y in (1.18,1.47):rod((51,s*y,21),(49,s*y,5.2),.071,'dark',5)
        rod((49,s*1.1,5.2),(49,s*1.6,5.2),.52,'grey',12)
    box(51,0,21,1.4,7.4,1.4,'yellow',.12)
    finish('02 | Ladder, cutter teeth and bow gantry')


def spuds():
    box(-51,0,D,13,6.4,.5,'dark')
    box(-52,0,5.1,6,5.6,4.6,'grey',.17)
    for x,y,z in [(-52,0,9.7),(-56,7.6,4.6)]:
        drum(x,y,-4,1.35,34,'spud',24)
        drum(x,y,29.4,1.4,.6,'yellow',24)
        for j in range(5):drum(x,y,13.3+3.62*j,1.425,.16,'grey',20)
        box(x,y,z,4.4,4.4,3,'yellow',.2)
        box(x,y,z,4.82,4.82,.31,'dark')
        drum(x,y,z+3,1.87,.24,'grey',20)
        drum(x,y,z+3.24,1.48,.14,'dark',20)
        for s in SIDES:
            box(x+s*2.07,y,z+2.83,.44,4.84,.37,'dark')
            box(x+s*2.22,y,z+1.92,.127,4.48,.178,'hatch')
            for dy in [-1.51,1.51]:
                box(x+s*2.24,y+dy,z+.23,.22,.19,2.81,'steel')
            slots(x,y+s*2.26,z+.81,2.87,1.62,5)
            if not y:slots(x,s*2.84,D+2.18,3.87,1.898)
    # Hose leaves at (-59.7, 6, 6.8) in runtime space.
    rod((-8,-6.8,6),(-60,-6.8,6),.7,'dark',20)
    for i in range(6):
        box(-14-i*8.6,-6.8,D,.6,2,1.2,'grey')
        x=-30-i*5.7
        rod((x-.11,-6.8,6),(x+.11,-6.8,6),.89,'grey',16)
        for j in range(8):
            a=tau*j/8
            Y,Z=-6.8+.79*cos(a),6+.79*sin(a)
            rod((x-.16,Y,Z),(x+.16,Y,Z),.058,'dark',6)
    finish('03 | Twin spuds, carriage and discharge flange')

def cabins():
    box(8,0,D,32,17.2,5,'pump',.17,'roof')
    box(-17,0,D,18,17.2,7,'white',.17,'roof')
    loft(rect(14,0,9.6,12,10.4,.25),rect(13.7,0,12.8,11.4,10.4,.25),'white','roof')
    for i in range(8):
        y=-4.2+1.2*i
        face([(19.77,y-.52,11),(19.77,y+.52,11),(19.56,y+.52,12.1),(19.56,y-.52,12.1)],'glass')
    for i in range(10):box(-26.03,-7.2+1.6*i,8.8,.1,1.18,1,'glass')
    for s in SIDES:
        for i in range(8):
            slots(-6+3.7*i,s*8.71,6.6,2.65,1.8,4)
            box(-24+i*2.04,s*8.635,8.8,1.32,.12,1.,'glass')
        for i in range(5):box(-22.4+i*2.21,s*8.69,7.45,1.13,.16,.68,'glass')
        for i in range(7):box(9.23+i*1.48,s*5.225,11,1.28,.07,1.1,'glass')
        box(14.1,s*5.23,12.8,12.42,.29,.18,'cream')
        for x in (-21.6,-12.37):
            box(x,s*8.66,4.79,1.14,.21,2.16,'roof',.08)
            box(x,s*8.75,4.95,.93,.12,1.88,'cream')
            box(x,s*8.84,6.12,.55,.045,.47,'glass')
            for j in range(12):
                def loop(k):return (x+1.34+.43*cos(tau*k/12),s*8.78,6.15+.43*sin(tau*k/12))
                rod(loop(j),loop(j+1),.093,'orange' if j%3 else 'cream',6)
        rail(-25.78,-8.16,s*8.27,11.6,'cream',2.16)
        rail(-7.74,23.8,s*8.27,9.6,step=2.36)
        rail(8.46,18.8,s*5,12.94,'cream')
        stairs(-5.52,s*6.93,9.6,-2.5,2)
        stairs(29.75,s*6.59,4.6,-5.73,5)
        stairs(-34.32,s*2.72,4.6,8.34,7)
        for x in [-23,-17,-11]:
            vent(x,s*4.89,11.6,4.1,3.46,.78)
            box(x,s*2.12,11.6,4.21,.41,.59,'pipe')
        vent(3,s*3.27,9.6,4.2,3.81,1.17)
        vent(10.32,s*2.88,12.8,2.93,1.86,.53)
        loft(rect(-4,s*4.6,9.6,3.6,2.8,.25),rect(-4.3,s*4.6,15.6,3,2.31,.22),'navy','cap')
        box(-4.22,s*4.6,13.68,3.28,2.56,.43,'yellow',.24)
        box(-4.27,s*4.6,15.11,3.15,2.4,.5,'cap',.23)
        for t in SIDES:drum(-4.3+t*.67,s*4.6,15.6,.47,.22,'cap',12)
    box(-17,0,11.6,16.2,2.03,.22,'steel')
    for i in range(16):box(-24.6+i,0,11.84,.4,1.89,.048,'hatch')
    rod((-25,-2.88,12.02),(-9,-2.88,12.02),.19,'yellow')
    box(21.6,0,9.6,2.2,10.4,.63,'grey',.15,'steel')
    for i in range(6):box(21.6,(i-2.5)*1.67,10.28,1.87,1.47,.062,'pipe')
    box(-33,6.5,D,6,3,2.2,'grey')
    vent(-33,6.5,6.8,4.9,2.5,.42)
    box(-34,-5.5,D,5,4,1.4,'dark')
    box(-37.7,6.5,D,.26,3.2,3.12,'grey')
    for i in range(10):box(-27.07-i*1.7,-.16,D+.064,.387,1.34,.03,'cream')
    drum(12,0,12.8,.28,7,'white',10,.14)
    rod((12,-2,18.26),(12,2,18.26),.08,'white')
    box(12.3,0,16.65,.3,2.4,.35,'white')
    finish('04 | Pump hall, control cabin and air intakes')


def build():
    ship.PAINT=COLORS
    ship.setup()
    pontoon()
    cutter()
    spuds()
    cabins()
    ship.presentation()
    s=bpy.context.scene
    cam=s.camera
    cam.location=(-96,-190,127)
    cam.rotation_euler=(V((0,0,9))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=143
    meshes=[o.data for o in s.objects if o.type=='MESH']
    print([(min(v.co[i] for m in meshes for v in m.vertices),max(v.co[i] for m in meshes for v in m.vertices)) for i in range(3)])
    print(sum(len(m.loop_triangles) for m in meshes))
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Dredger.blend'),compress=True)
    if '--preview' in sys.argv:
        bpy.ops.mesh.primitive_plane_add(size=800)
        mat=bpy.data.materials.new('Temporary sea')
        mat.use_nodes=True
        mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.024,.123,.16,1)
        bpy.context.object.data.materials.append(mat)
        s.render.filepath=str(ROOT/'Dredger.jpg')
        s.render.image_settings.file_format='JPEG'
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':build()
