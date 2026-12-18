"""Build the in-flight MQ-4C. Run with bpy 5: python triton.py [--preview].
Local +X is the nose. Measurements are artistic estimates from the four photos.
"""
import sys
from math import sin, cos, pi, copysign
from pathlib import Path

import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import air as a
from air import X, Y, Z, sides, tau, seam, rod, slab, box, ball, ellipse, loft


def colors():
    global chalk, ceramic, pearl, cool, navy, blue, hatch, alloy
    chalk = a.paint("Upper shell", "e3e6e8")
    ceramic = a.paint("Leading edge", "eff1ed")
    pearl = a.paint("Flight controls", "c6cfd4")
    cool = a.paint("Panel gasket", "909fa8")
    navy = a.paint("Lower shell", "364f60")
    blue = a.paint("Sensor covers", "2b4153")
    hatch = a.paint("Inspection hatch", "536978")
    alloy = a.paint("Turbine vanes", "6c7072", .72, .33)


def hull():
    a.collection("01  •  Maritime patrol airframe")
    # Longitudinal station, chine height, beam radius, crown and keel depths.
    stations = [
        (-7.19,.10,.226,.16,.151), (-6.75,.09,.489,.276,.296),
        (-6.23,.06,.603,.366,.38), (-5.31,.029,.733,.51,.511),
        (-4.35,.04,.798,.65,.633), (-3.38,.094,.82,.678,.733),
        (-2.3,.17,.841,.59,.835), (-1.55,.241,.86,.53,.96),
        (-.63,.227,.878,.528,1.05), (.37,.22,.884,.564,1.097),
        (1.25,.196,.889,.671,1.062), (2.231,.176,.913,.852,1.06),
        (2.95,.164,.935,1.055,1.034), (3.875,.164,.978,1.269,1.01),
        (4.483,.178,1.0,1.36,.987), (5.055,.219,1.01,1.362,.974),
        (5.656,.274,.98,1.245,.948), (6.19,.286,.916,1.069,.926),
        (6.649,.279,.807,.814,.861), (6.952,.259,.675,.569,.763),
        (7.137,.213,.529,.378,.621), (7.244,.145,.347,.241,.442),
        (7.284,.071,.175,.141,.239), (7.295,.021,.03,.022,.03)]
    def ring(x, z, b, h, depth):
        def power(k):
            return copysign(abs(k)**.86,k)
        return [V((x,b*power(cos(t)),z+power(sin(t))*(h if i<32 else depth)))
                for i in range(64) for t in [tau*i/64]]
    o = loft("Dual-tone shell", [ring(*p) for p in stations], chalk)
    o.data.materials.append(navy)
    for f in o.data.polygons:
        if f.index % 64 >= 32 or len(f.vertices)>4:
            f.material_index = 1
    for i in [3,5,7,9,11,13,14,15,17,20]:
        a.station_line(o,i,64,cool if i>10 else hatch,.006)
    at = a.surface(o)
    for s in sides:
        d = s*Y
        seam([(x,s*b,z) for x,z,b,h,k in stations],.008,cool,"Paint boundary")
        c = (1.537, s*.85, -.108)
        a.paint_on(o,d,lambda:a.stencil("NAVY",c,-s*X,Z,.29,a.black),c)
        for x,z in [(6.842,-.229),(4.97,.024),(2.505,-.356),(-4.598,-.379)]:
            p = at((x,0,z),d,.008)
            u = X*.112
            v = Z*.14
            corners = [at(q,d,.007) for q in (p-u,p-v,p+u,p+v)]
            slab("Service diamond",corners,d*.006,ceramic)
            rod(p,p+d*.012,.035,a.red,"Warning",n=12)
        for x in (-3.98,-3.816,-3.65,1.065,1.212):
            p = at((x,0,-.379),d)
            box(p,(.105,.012,.024),a.amber if x < 0 else pearl,"Service label")
        for x in [4.17,4.738,5.384,5.882,6.246]:
            seam([at((x,0,z),d) for z in [.151,0,-.12,-.23,-.314]],.007,hatch)
        seam([at((x,0,-.314),d) for x in [4.17,4.483,5.055,5.656,6.19,6.246]],.007,hatch)
        for x in (.42,.567,.714):
            a.panel_on(at,x,.336*s,.047,.081,pearl)
    ball((.196,0,.768),(.083,.073,.041),a.red,"Beacon")
    return o


def turbine():
    a.collection("02  •  Dorsal turbofan")
    # Swept intake lip, white fairing, hot section and separate nozzle petals.
    def profile(x,z,r,h,sweep=0):
        return ellipse((x,0,z),Y*r,Z*h-X*sweep,64)
    rows = [(-6.878,.533,.46,.421),(-6.035,.686,.659,.574),
            (-5.175,.763,.746,.716),(-4.383,.8,.792,.839),
            (-3.36,.82,.835,.912),(-2.1,.843,.855,.887),
            (-1.342,.88,.836,.821,.071),(-.862,.931,.762,.729,.162),
            (-.645,.972,.684,.646,.204)]
    o = loft("Dorsal nacelle",[profile(*p) for p in rows],chalk)
    for i in [2,4,6]:
        a.station_line(o,i,64,cool,.006)
    lip = [profile(-.651,.972,.695,.65,.204),
           profile(-.541,.972,.66,.629,.202),profile(-.519,.972,.601,.565,.194)]
    # An annular inlet remains open to the fan face.
    verts = sum(lip,[])
    faces = []
    for j in (0,64):
        for i in range(64):
            p,q = j+i,j+(i+1)%64
            faces.append((p,q,q+64,p+64))
    a.obj("Intake rim",verts,faces,a.steel,True)
    loft("Intake shadow",[profile(-.628,.972,.619,.586,.204),
                          profile(-.557,.972,.601,.565,.194)],a.black)
    def fanpoint(i,r):
        angle = tau*i/28
        return V((-.542-.18*r*sin(angle),.563*r*cos(angle),.972+.551*r*sin(angle)))
    for i in range(28):
        slab("Fan vane",[fanpoint(i,.25),fanpoint(i+.61,.25),fanpoint(i+1.94,.98),
                         fanpoint(i+1.63,.98)],X*.004,alloy)
    rod((-.62,0,.972),(-.388,0,.972),.168,a.soot,"Fan cone",.028,32)
    for x,r,x1,r1,m in [(-6.842,.46,-7.058,.424,a.soot),(-7.058,.42,-7.216,.361,alloy),
                         (-7.217,.316,-7.229,.309,a.black)]:
        rod((x,0,.533),(x1,0,.533),r,m,"Nozzle",r1,48)
    at = a.surface(o)
    for s in sides:
        d = s*Y
        c = (-3.44,s*.83,.651)
        a.paint_on(o,d,lambda:a.us(c,-s*X,Z,.277),c)
        for x in [-4.497,-2.406]:
            for z in [.437,.591,.708,.877]:
                p = at((x,0,z),d)
                rod(p-d*.013,p+d*.003,.019,hatch,"Latch")
        for z in [.372,.986]:
            seam([at((x,0,z),d) for x in [-4.525,-4.383,-3.36,-2.374]],.006,cool)
        p = at((-1.348,0,1.125),d)
        a.paint_on(o,d,lambda:a.stencil("DANGER",p,-s*X,Z,.068,a.line),p)
        # Twin swept fillets tie the intake to the waist.
        slab("Nacelle fillet",[(-2.31,s*.741,.256),(-1.596,s*.765,.826),
                               (-.453,s*.52,.899),(-.17,s*.495,.555)],-d*.098,chalk,.032)
    for x in [-3.86,-3.63,-3.4,-3.17]:
        a.panel_on(at,x,0,.082,.11,a.line)
    slab("Dorsal blade",[(-2.812,-.035,1.678),(-2.39,-.035,1.678),(-2.276,-.035,2.004),
                         (-2.736,-.035,2.004)],Y*.07,pearl,.023)
    rod((-1.443,0,1.662),(-1.443,0,2.252),.022,alloy,"Aerial",.014)
    rod((-1.443,0,2.252),(-4.344,0,1.657),.006,a.line,"Aerial wire",n=6)


def payload():
    a.collection("03  •  Maritime sensors")
    a.body("Ventral antenna fairing",[(-1.354,-.716,.199,.073),(-.764,-.806,.593,.246),
           (-.17,-.882,.733,.453),(.626,-.898,.822,.618),(1.388,-.887,.847,.657),
           (1.988,-.829,.798,.613),(2.462,-.817,.696,.426),(2.902,-.808,.411,.169),
           (3.111,-.803,.148,.086)],blue,.817)
    a.body("Aft array",[(-4.53,-.493,.121,.088),(-4.293,-.534,.451,.298),
           (-3.369,-.576,.525,.319),(-2.942,-.591,.383,.268),(-2.753,-.58,.156,.132)],navy,.61)
    a.body("Tail pod",[(-6.839,-.178,.294,.107),(-6.606,-.259,.422,.31),
           (-5.431,-.311,.586,.33),(-5.149,-.346,.386,.144)],blue,.573)
    rod((6.368,0,-.45),(6.368,0,-.644),.309,hatch,"Optical yoke",n=36)
    ball((6.368,0,-.749),(.317,.326,.315),cool,"Turret",36)
    for y,z,r in [(-.065,-.73,.161),(.136,-.78,.073),(.108,-.907,.049)]:
        for x,m,f in [(6.649,a.soot,1),(6.672,a.bright,.874),(6.683,a.glass,.737)]:
            rod((6.509,y,z),(x,y,z),r*f,m,"Optics",n=28)
    for s in sides:
        rod((6.368,s*.288,-.749),(6.368,s*.33,-.749),.12,hatch,"Pivot",n=24)
        for x,z,h in [(-4.92,-.407,.358),(-2.374,-.57,.521),(-1.844,-.59,.462),
                      (-1.391,-.593,.484),(3.529,-.698,.321),(5.427,-.605,.22)]:
            slab("Antenna",[(x,s*.286,z),(x+.236,s*.286,z),(x+.115,s*.286,z-h),
                           (x-.062,s*.286,z-h)],Y*s*.04,hatch,.009)


def surfaces():
    a.collection("04  •  Mainplanes")
    # Each station specifies semispan, leading edge, datum, chord and half-thickness.
    sections = [(.537,1.957,-.305,3.986,.276),(1.37,1.61,-.344,3.426,.223),
                (2.11,1.399,-.383,3.015,.181),(5.76,.976,-.49,2.569,.144),
                (9.5,.515,-.489,2.1,.122),(13.35,.102,-.373,1.758,.093),
                (16.872,-.361,-.169,1.407,.071),(19.84,-.739,.114,1.122,.046),
                (19.941,-.829,.127,.953,.036)]
    for s in sides:
        stations = [((x,s*y,z),ch,h) for y,x,z,ch,h in sections]
        o = a.foil("Mainplane",stations,Z,chalk,ceramic,pearl)
        at = a.surface(o)
        for t in [.16,.76,.97]:
            seam([at((x-t*ch,s*y*.999,0)) for y,x,z,ch,h in sections[1:]],.009,cool)
        for y,x,z,ch,h in sections[1:-1]:
            seam([at((x-t*ch,s*y,0)) for t in [.02,.06,.16,.32,.55,.76,.97]],.007,cool)
            ball((x-.819*ch,s*y,z-.527*h),(.352,.062,.077),pearl,"Control hinge")
        for i in range(4):
            y = s*(5.774+i*.284)
            a.panel_on(at,.183,y,.131,.067,pearl)
        for y in (2.959,4.172,7.485,11.164,15.731,18.23):
            x = .361-y*.071
            a.panel_on(at,x,s*y,.091,.096,pearl)
        c = (-.636,13.134*s,0)
        if s>0:
            a.paint_on(o,Z,lambda:a.us(c,Y,-X,.371),c)
            a.paint_on(o,-Z,lambda:a.stencil("NAVY",c,-Y,-X,.494,a.black),c)
        else:
            a.paint_on(o,Z,lambda:a.stencil("NAVY",c,Y,-X,.494,a.black),c)
            a.paint_on(o,-Z,lambda:a.us(c,-Y,-X,.371),c)
        for y in (4.413,5.604,15.639,17.358):
            p = at((.198-.059*y,s*y,0),-Z,0)
            slab("Receiver blade",[p+.16*X,p-.254*X,p-.405*X-.58*Z,p-.193*X-.58*Z],
                 Y*s*.046,pearl,.011)
            rod(p-.77*X-.58*Z,p+.127*X-.58*Z,.024,hatch,"Dipole")
        ball((-1.109,s*19.937,.124),(.176,.046,.033),a.red if s>0 else a.green,"Position light")
        for x in (-1.474,-1.742):
            rod((x,s*19.894,.119),(x-.276,s*19.89,.105),.009,a.line,"Static wick")
    a.collection("05  •  Butterfly tail")
    for s in sides:
        d = V((0,s*.8,-.6))
        stations = [((-4.689,s*.378,.057),2.477,.146),((-5.567,s*1.528,1.553),1.863,.101),
                    ((-6.164,s*2.463,2.821),1.299,.061),((-6.236,s*2.591,2.981),1.184,.048)]
        o = a.foil("Ruddervator",stations,d,chalk,ceramic,pearl)
        at = a.surface(o)
        for t in (.16,.76):
            seam([V(p)-X*t*ch+d*(h*(.94 if t==.16 else .49)) for p,ch,h in stations],.008,cool)
        for p,ch,h in stations[1:-1]:
            seam([at(V(p)-X*ch*t,d) for t in (.06,.16,.32,.55,.76,.97)],.006,cool)
        c = V((-5.977,1.014*s,.894))
        a.paint_on(o,d,lambda:a.stencil("168459",c,-s*X,V((0,s*.6,.8)),.196,a.black),c)
        for p,ch,h in stations[1:-1]:
            rod(V(p)-X*(ch-.036),V(p)-X*(ch+.317),.012,a.steel,"Discharger",.005)
        ball((-5.84,s*.561,.227),(1.206,.184,.17),navy,"Tail root")


def shoot():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 4 if "--draft" in sys.argv else 18
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 3
    scene.render.resolution_percentage = 50 if "--draft" in sys.argv else 100
    scene.render.resolution_x, scene.render.resolution_y = 1920,1200
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 96
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.world = bpy.data.worlds.new("Softbox")
    scene.world.color = (.436,.529,.66)
    bpy.ops.mesh.primitive_plane_add(size=800,location=(0,0,-27))
    bpy.context.object.data.materials.append(a.paint("Studio","435872"))
    for p,power,size,color in [((14,-13,21),5800,11,(1,.908,.779)),
                               ((-11,16,13),9100,10,(.759,.872,1)),
                               ((6,-9,-9),2200,8,(.761,.874,1)),
                               ((-10,-10,4),1700,7,(.672,.832,1))]:
        bpy.ops.object.light_add(type="AREA",location=p)
        light = bpy.context.object
        light.rotation_euler = (-V(p)).to_track_quat("-Z","Y").to_euler()
        light.data.energy = power
        light.data.shape = "DISK"
        light.data.size = size
        light.data.color = color
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    cam.data.lens = 74
    cam.location = (24,-49,14)
    cam.rotation_euler = (V((-1.4,-4,-.53))-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath = str(ROOT / "Triton.jpg")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    a.start()
    colors()
    hull()
    turbine()
    payload()
    surfaces()
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "Triton.blend"),compress=True)
    if "--preview" in sys.argv or "--draft" in sys.argv:
        shoot()
