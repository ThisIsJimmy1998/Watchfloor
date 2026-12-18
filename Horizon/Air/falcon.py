"""Taxi-configured Falcon, +X forward, Z up. Run python falcon.py with bpy 5."""
from pathlib import Path
from math import pi, sin, cos
import sys
import bpy
from mathutils import Vector as V
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
import air as a
from air import X,Y,Z,box,rod,slab,ball,seam,ellipse,loft,sides


def gear():
    a.collection("05  •  Landing gear")
    for x,y,r,w in [(2.86,0,.234,.077),(-1.26,1.198,.345,.114),(-1.26,-1.198,.345,.114)]:
        c=V((x,y,r))
        loft("Tyre",[ellipse(c+Y*w*t,X*r*f,Z*r*f,32) for t,f in
             [(-1,.514),(-.968,.806),(-.65,.984),(-.357,1),(-.307,.969),(-.25,1),
              (.25,1),(.307,.969),(.357,1),(.65,.984),(.968,.806),(1,.514)]],a.tire)
        rod(c-Y*w*1.048,c+Y*w*1.048,r*.589,a.white,"Rim",n=28)
        for s in sides:
            p=c+Y*s*w
            rod(p,p+Y*s*.011,r*.452,a.steel,"Disc",n=24)
            rod(p,p+Y*s*.025,r*.247,a.white,"Hub",n=20)
            for i in range(8):
                t=i*pi/4
                q=p+r*.354*(X*sin(t)+Z*cos(t))
                rod(q,q+Y*s*.014,r*.057,a.line,"Fastener",n=8)
    rod((2.86,-.144,.234),(2.86,.008,.234),.046,a.steel,"Axle")
    rod((2.86,-.122,.234),(3.006,0,.524),.039,a.white,"Nose fork")
    rod((3.006,0,.524),(3.116,0,1.216),.051,a.bright,"Piston")
    rod((3.076,0,.848),(3.116,0,1.216),.081,a.white,"Strut")
    rod((3.024,0,.636),(2.498,0,1.238),.034,a.white,"Brace")
    slab("Forward gear door",[(2.41,.18,1.186),(3.354,.18,1.186),
         (3.197,.336,.731),(2.628,.336,.831)],Y*.029,light,.011)
    for s in sides:
        p=V((-1.26,s*1.028,.345))
        q=V((-.649,s*.401,1.322))
        rod(p,p+Y*s*.18,.083,a.steel,"Axle")
        rod(p,p.lerp(q,.54),.067,a.bright,"Piston")
        rod(p.lerp(q,.46),q,.087,a.white,"Main strut")
        rod(p.lerp(q,.24),(-2.09,s*.572,1.331),.047,a.white,"Brace")
        rod(p.lerp(q,.364),(.064,s*.632,1.206),.031,a.line,"Hydraulic")
        slab("Main door",[(-1.932,s*.742,1.38),(.331,s*.742,1.38),
             (-.071,s*1.017,.644),(-.905,s*1.017,.644)],s*Y*.039,light)


def build():
    global light
    a.start()
    skin=a.paint("Gunship","606b7a")
    mid=a.paint("Neutral gray","858f99")
    light=a.paint("Lower gray","afb8be")
    dome=a.paint("Nose cone","7a8287")
    glass=a.paint("Smoked canopy","243640",.57,.104)
    hot=a.paint("Heat shield","635f5d",.76,.33)
    a.collection("01  •  Falcon")
    a.body("Radome",[(7.416,1.999,.012,.012),(7.091,2.037,.157,.135),
          (6.491,2.115,.346,.302),(6.02,2.185,.438,.394),(5.692,2.219,.473,.444)],dome)
    rod((7.351,0,2.003),(7.742,0,1.981),.021,a.steel,"Probe",.005)
    rows=[(5.703,2.219,.477,.447),(5.207,2.259,.531,.511),(4.677,2.276,.608,.582),
          (3.796,2.259,.657,.638),(2.819,2.216,.724,.701),(1.806,2.16,.792,.741),
          (.754,2.046,.881,.773),(-.337,1.986,.946,.781),(-1.952,1.963,.947,.771),
          (-3.272,1.942,.911,.756),(-4.476,1.934,.797,.708),(-5.881,1.941,.682,.654),
          (-6.276,1.95,.624,.605)]
    body=a.body("Fuselage",rows,mid,.871,56)
    body.data.materials.append(skin)
    body.data.materials.append(light)
    for f in body.data.polygons:
        if f.center.z<1.888:f.material_index=2
        elif f.center.x<1.73:f.material_index=1
    for i in (0,2,5,7,9,11):
        a.station_line(body,i,56,a.line,.006)
    at=a.surface(body)
    for y in [-.177,-.059,.059,.177]:
        a.panel_on(at,5.368,y,.123,.024,a.black)
    for s in sides:
        c=(3.748,s*.672,2.361)
        a.paint_on(body,Y*s,lambda:a.us(c,-X*s,Z,.115),c)
        for x in (4.446,4.774,5.21):
            p=at((x,0,2.253),s*Y)
            box(p,(.136,.02,.024),a.amber if x<4.5 else light,"Rescue stencil")
        seam([at((x,0,2.391),s*Y) for x in (2.23,2.819,3.796,4.677)],.009,a.line)
    a.collection("02  •  Cockpit and intake")
    hood=[(5.148,2.729,.082,.056),(4.787,2.78,.351,.259),(4.244,2.832,.494,.437),
          (3.75,2.873,.516,.49),(3.32,2.879,.492,.468),(2.846,2.889,.424,.354),
          (2.36,2.891,.336,.25),(1.922,2.867,.175,.113)]
    a.body("Bubble canopy",hood,glass)
    a.body("Sill",[(x,z-.059,b+.063,.121) for x,z,b,h in hood],skin)
    for x,z,b,h in [hood[5],hood[1]]:
        seam([(x,b*cos(i*pi/20),z+h*sin(i*pi/20)) for i in range(21)],.019,a.line,"Canopy bow")
    a.body("Spine",[(2.731,2.786,.446,.289),(2.11,2.796,.488,.264),(.564,2.684,.429,.166),
           (-2.01,2.619,.361,.159),(-4.33,2.553,.279,.142)],skin)
    def inlet(x,w,h,z=1.591):
        return [V((x,w*cos(t),z+h*min(.638,sin(t)))) for t in [i*pi/20 for i in range(40)]]
    loft("Inlet duct",[inlet(3.559,.674,.531),inlet(3.005,.736,.574),
         inlet(1.859,.773,.596,1.64),inlet(.221,.877,.637,1.74),inlet(-1.8,.759,.501,1.739)],mid)
    loft("Intake lip",[inlet(3.55,.679,.539),inlet(3.605,.655,.515)],light)
    loft("Intake throat",[inlet(3.607,.591,.446),inlet(3.624,.591,.446)],a.black)
    box((3.608,0,1.541),(.071,.032,.799),mid,"Splitter")
    for x,r,x2,r2,m in [(-6.235,.62,-6.437,.626,a.steel),(-6.438,.621,-6.55,.61,a.soot),
                          (-6.548,.598,-7.278,.44,a.black)]:
        rod((x,0,1.95),(x2,0,1.95),r,m,"Exhaust",r2,48)
    for j in range(18):
        def pt(x,r,i):
            return (x,r*cos(i*pi/9),1.95+r*sin(i*pi/9))
        slab("Petal",[pt(-6.55,.61,j),pt(-6.55,.61,j+.974),
             pt(-7.297,.456,j+.974),pt(-7.297,.456,j)],X*.022,hot if j%3 else a.soot)
    a.collection("03  •  Flight surfaces")
    for s in sides:
        wing=[((2.76,.545*s,2.025),5.814,.169),((1.562,1.323*s,2.051),4.79,.136),
              ((-.11,3.032*s,2.071),3.237,.094),((-1.857,4.94*s,2.098),1.592,.051)]
        o=a.foil("Main wing",wing,Z,skin,mid,mid)
        for t,hf in [(.16,.94),(.76,.49),(.97,.14)]:
            seam([V(p)-X*(t*ch)+Z*(h*hf) for p,ch,h in wing],.008,a.line)
        for p,ch,h in wing[1:-1]:
            seam([V(p)-X*(t*ch)+Z*(h*hf) for t,hf in [(.16,.94),(.32,1),(.55,.8),(.76,.49),(.97,.14)]],.008,a.line)
        if s>0:
            c=(-1.784,3.429,2.13)
            a.paint_on(o,Z,lambda:a.us(c,Y,-X,.269),c)
        a.foil("Leading strake",[((4.517,s*.483,2.128),4.817,.073),
               ((2.779,s*1.036,2.084),3.148,.089),((.721,s*1.94,2.058),1.044,.057)],Z,mid)
        box((-2.644,s*4.938,2.094),(2.483,.132,.134),mid,"Wingtip rail",.031)
        ball((-1.487,s*4.956,2.105),(.104,.061,.055),a.red if s>0 else a.green,"Navigation lens")
        for y in (1.683,2.863,3.962):
            x=1.559-(y-1.323)*.984
            slab("Pylon",[(x,y*s,2.061),(x-1.509,y*s,2.061),(x-1.226,y*s,1.702),
                          (x-.342,y*s,1.702)],s*.106*Y,mid,.017)
        tank=[ellipse((x,1.739*s,1.456),r*Y,r*Z,28) for x,r in
              [(1.978,.019),(1.497,.219),(.813,.326),(-1.184,.352),(-2.371,.254),(-3.027,.026)]]
        loft("Drop tank",tank,mid)
        a.foil("Stabilator",[((-3.505,s*.563,1.989),3.324,.095),
              ((-5.828,s*2.861,1.646),1.137,.041)],Z,skin,mid)
        a.foil("Ventral strake",[((-2.744,s*.537,1.629),2.184,.062),
              ((-3.751,s*1.002,.782),.981,.026)],V((0,s*.886,.462)),mid)
        box((-4.379,.944*s,1.981),(3.219,.428,.213),skin,"Brake housing",.087)
    a.collection("04  •  Tail")
    a.body("Fin root",[(-6.346,2.545,.128,.159),(-5.762,2.599,.251,.276),
           (-3.377,2.653,.294,.348),(-1.139,2.693,.034,.038)],skin,.762)
    tail=[((-2.731,0,2.669),3.353,.131),((-4.829,0,4.819),1.616,.069),
          ((-4.963,0,4.993),1.511,.048)]
    fin=a.foil("Vertical tail",tail,Y,skin,mid,mid)
    a.foil("Tail flash",[(p,ch,h+.009) for p,ch,h in tail[1:]],Y,a.red)
    box((-5.868,0,5.017),(1.788,.122,.115),mid,"Tip pod",.046)
    for s in sides:
        for x,z,size,word in [(-5.218,4.265,.459,"TX"),(-4.981,3.588,.234,"301 FW")]:
            c=(x,0,z)
            a.paint_on(fin,Y*s,lambda:a.stencil(word,c,-s*X,Z,size,light),c)
    gear()


if __name__=="__main__":
    build()
    obs=list(bpy.context.scene.objects)
    print([(min(v[i] for o in obs for v in o.bound_box),max(v[i] for o in obs for v in o.bound_box)) for i in range(3)])
    print(sum(len(o.data.loop_triangles) for o in obs))
    for o in obs:
        assert not o.data.validate() and o.data.materials
        for f in o.data.loop_triangles:
            assert f.area>1e-10 and sum(f.normal.dot(o.data.corner_normals[i].vector) for i in f.loops)>=0, o.name
    bpy.ops.wm.save_as_mainfile(filepath=str(root/"Falcon.blend"),compress=True)
    # Retract gear without touching a single vertex or transform of the airframe.
    loc={o.name:o.matrix_world.copy() for o in obs if o not in list(a.group.objects)}
    for part in list(a.group.objects):
        bpy.data.objects.remove(part,do_unlink=True)
    bpy.data.collections.remove(a.group)
    assert all(loc[o.name]==o.matrix_world for o in bpy.context.scene.objects)
    print("Retracted minimum",min(v[2] for o in bpy.context.scene.objects for v in o.bound_box))
    bpy.ops.wm.save_as_mainfile(filepath=str(root/"FalconClean.blend"),compress=True)
