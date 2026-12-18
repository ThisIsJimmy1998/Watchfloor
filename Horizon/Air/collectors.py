"""Build three in-flight collector aircraft. Run python collectors.py with bpy.
The flying wings are concept interpretations. Sizes are estimates in metres.
"""
from pathlib import Path
import sys
from math import cos, sin, pi
import bpy
from mathutils import Vector as V

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import air as a
import triton
from air import X, Y, Z, sides, box, rod, seam, ball, slab, loft, ellipse


def global_hawk():
    a.collection("01  •  High-altitude airframe")
    gray = a.paint("Gunship gray", "697887")
    light = a.paint("Spine", "7b8996")
    panel = a.paint("Control surfaces", "596975")
    dark = a.paint("Composite", "374754")
    nearblack = a.paint("Low visibility paint", "202930")
    accent = a.paint("Tail flash", "a03e34")
    rows = [(-7.18,.087,.242,.142),(-6.76,.082,.511,.267),
            (-5.55,.07,.712,.449),(-4.64,.111,.754,.567),
            (-3.394,.126,.736,.601),(-2.31,.134,.765,.651),
            (-1.124,.07,.858,.819),(-.173,.036,.862,.82),
            (.94,.009,.881,.841),(1.866,.028,.89,.884),
            (2.491,.095,.903,.958),(3.5,.215,.934,1.073),
            (4.286,.333,.965,1.146),(5.148,.397,.98,1.138),
            (5.778,.388,.957,1.085),(6.269,.343,.907,.988),
            (6.675,.276,.819,.859),(7.007,.198,.655,.651),
            (7.207,.142,.438,.439),(7.285,.08,.23,.245),
            (7.301,.049,.035,.057)]
    fuselage = a.body("Global Hawk fuselage",rows,gray,.825,64)
    for i in [2,5,7,9,11,13,16,18]:
        a.station_line(fuselage,i,64,panel,.006)
    at = a.surface(fuselage)
    for s in sides:
        d = Y*s
        c = (1.496,s*.87,.078)
        a.paint_on(fuselage,d,lambda:a.stencil("U.S. AIR FORCE",c,-s*X,Z,.267,nearblack),c)
        # Oval side apertures taper into the radome.
        rim = [at((5.772+1.05*cos(t),0,.134+.285*sin(t)),d,.009)
               for t in [pi*j/24 for j in range(48)]]
        center = at((5.772,0,.134),d,.011)
        a.obj("Cheek window",[center]+rim,
              [(0,i+1,(i+1)%48+1)[::s] for i in range(48)],panel)
        seam(rim+rim[:1],.013,dark,"Window gasket")
        warning = [at((x,0,z),d,.012) for x,z in [(4.236,.001),(4.45,.001),(4.343,.185)]]
        seam(warning+warning[:1],.014,a.amber,"Warning triangle")
        for x in [2.866,3.012,3.286,4.063,4.7,5.618,6.983]:
            p = at((x,0,-.164),d)
            rod(p-d*.015,p+d*.009,.028,light,"Latch")
        for x in [2.636,3.103,3.572]:
            seam([at((x,0,z),d) for z in [-.442,-.202,.06,.304]],.006,panel)
        for x in [2.9,3.145]:
            box(at((x,0,.204),d),(.139,.019,.04),a.amber if x<3 else a.white,"Placard")
        seam([at((x,0,-.429),d) for x in [1.866,2.491,3.5,4.286,5.148,5.778,6.269]],.009,panel)
    for x in (4.172,4.663,4.986):
        a.panel_on(at,x,0,.088,.119,light)
    a.body("Belly array",[(-.382,-.758,.648,.13),(-.205,-.879,.813,.356),
           (2.864,-.891,.806,.382),(3.486,-.849,.717,.316),(3.823,-.73,.433,.158)],dark,.466)
    a.body("Forward sensor",[ (4.64,-.56,.314,.184),(5.307,-.587,.585,.325),
           (6.287,-.552,.496,.258),(6.845,-.391,.254,.164)],panel,.66)
    for x in (5.317,6.301):
        rod((x,0,-.564),(x+.048,0,-.564),.326,light,"Sensor band",n=32)
    for s in sides:
        for x in [-1.98,-2.41,-3.51,-4.974]:
            p = at((x,s*.229,0),-Z,0)
            slab("Blade antenna",[p,p+.224*X,p+.163*X-.435*Z,p-.071*X-.432*Z],Y*.045,panel)
    # The two aircraft share the basic engine family. Keep separate finishes.
    triton.colors()
    triton.chalk, triton.pearl, triton.cool = gray,light,panel
    triton.turbine()
    a.collection("03  •  High-aspect wings")
    for s in sides:
        spans = [(.54,1.718,-.214,3.641,.259),(1.46,1.549,-.282,3.236,.201),
                 (3.232,1.317,-.344,2.828,.175),(6.83,.917,-.348,2.408,.149),
                 (10.21,.528,-.207,2.056,.12),(14.132,.104,.106,1.649,.091),
                 (17.34,-.253,.472,1.347,.067),(19.714,-.538,.85,1.113,.054),
                 (19.884,-.686,.889,.862,.046)]
        wing = a.foil("Composite wing",[((x,s*y,z),ch,h) for y,x,z,ch,h in spans],
                      Z,light,a.white,gray)
        at = a.surface(wing)
        for f in [.06,.16,.76,.97]:
            seam([at((x-ch*f,y*s*.9999,0)) for y,x,z,ch,h in spans[1:]],.009,panel)
        for y,x,z,ch,h in spans[1:-1]:
            seam([at((x-ch*f,y*s,0)) for f in [.014,.06,.16,.32,.55,.76,.97]],.008,panel)
            ball((x-.84*ch,y*s,z-.05),(.344,.063,.063),gray,"Flap hinge")
            a.panel_on(at,x-.32*ch,s*(y-.329),.097,.09,gray)
        for j in range(7):
            a.panel_on(at,-.16,s*(2.24+j*.178),.058,.043,panel)
        c = (-.503,12.623*s,0)
        if s>0:
            a.paint_on(wing,Z,lambda:a.us(c,Y,-X,.4),c)
        else:
            a.paint_on(wing,Z,lambda:a.stencil("USAF",c,Y,-X,.59,nearblack),c)
            a.paint_on(wing,-Z,lambda:a.us(c,-Y,-X,.4),c)
        ball((-.944,19.877*s,.89),(.209,.048,.035),a.red if s>0 else a.green,"Tip lens")
        d = V((0,s*.857,-.515))
        tail = [((-4.929,.41*s,.054),2.238,.132),((-5.579,1.467*s,1.82),1.642,.086),
                ((-6.024,2.127*s,2.92),1.203,.059),((-6.1,2.262*s,3.145),1.128,.047)]
        fin = a.foil("V-tail",tail,d,panel,gray,dark)
        a.foil("Tail flash",[(p,ch,h+.007) for p,ch,h in tail[-2:]],d,accent)
        for z,word,size in [(2.352,"BB",.432),(1.394,"AF   024",.191)]:
            c = V((-6.417,.41*s+.601*s*(z-.054),z))
            a.paint_on(fin,d,lambda:a.stencil(word,c,-s*X,V((0,.515*s,.857)),size,nearblack),c)
        for p,ch,h in tail[1:]:
            rod(V(p)-X*(ch-.035),V(p)-X*(ch+.261),.012,a.steel,"Discharger",.005)


def flying_wing(bat):
    a.collection("01  •  Cranked wing")
    skin = a.paint("Pearl composite" if bat else "Charcoal composite","b8bfc2" if bat else "595d63")
    mid = a.paint("Panel tone","a1aaad" if bat else "505459")
    edge = a.paint("Edge treatment","d4d8d6" if bat else "797d81")
    seal = a.paint("Gasket","707a80" if bat else "292f36")
    low = a.paint("Lower shell","8c999e" if bat else "393e42")
    # Station, leading edge, trailing edge, local rise, half thickness.
    spans = ([(0,7.62,-6.089,0,1.018),(1.683,6.316,-6.119,.002,.937),
              (3.691,4.831,-4.824,.045,.703),(6.871,2.49,-2.762,.081,.423),
              (9.718,.32,-1.998,.136,.218),(9.95,.142,-2.12,.148,.214),
              (14.218,-1.892,-4.086,.202,.174),(18.934,-4.127,-6.183,.309,.127),
              (21.437,-5.334,-7.297,.38,.104),(24.072,-6.593,-6.81,.541,.028)] if bat else
             [(0,2.98,-3.08,0,.491),(1.215,2.28,-2.407,.014,.415),
              (2.271,1.685,-1.807,.033,.351),(3.712,.852,-1.009,.061,.211),
              (5.251,-.041,-1.755,.092,.157),(7.485,-1.282,-2.826,.133,.102),
              (8.671,-1.966,-3.385,.151,.084),(9.102,-2.579,-3.138,.181,.047)])
    scale = 1.92 if bat else 1
    sections = [(0,0),(.019,.278),(.068,.571),(.163,.819),(.324,.997),
                (.519,.917),(.694,.716),(.758,.618),(.951,.157),(1,.037)]
    profile = sections+[(f,-h*.74) for f,h in reversed(sections[1:])]
    rings = []
    for y,le,te,z,h in [(-y,x,w,z,h) for y,x,w,z,h in spans[:0:-1]]+spans:
        rings.append([V((le+(te-le)*q,y,z+h*dz)) for q,dz in profile])
    wing = loft("Flying wing",rings,skin,False)
    for m in [edge,mid,low,seal]:
        wing.data.materials.append(m)
    n = len(profile)
    for p in wing.data.polygons:
        i = p.index%n
        if i in (0,1,17,18): p.material_index=1
        elif i in (7,8,10,11): p.material_index=2
        elif i==9: p.material_index=4
        elif i>9: p.material_index=3
        p.use_smooth = i not in (8,9,10) and len(p.vertices)==4
    at = a.surface(wing)
    first = 5 if bat else 3
    for s in sides:
        def point(row,f,normal=Z):
            y,le,te,z,h = row
            return at((le+(te-le)*f,y*s,0),normal,.006)
        for i,row in enumerate(spans[1:-1],1):
            seam([point(row,f) for f,h in sections[1:-1]],.006*scale,mid)
            seam([point(row,f,-Z) for f,h in sections[1:-1]],.006*scale,seal)
            if i>=first:
                seam([point(row,f) for f in [.758,.951]],.01*scale,seal)
        for j,f in enumerate((.068,.163,.694,.758,.951)):
            begin = 1 if j in (0,2,3) else first
            seam([point(row,f) for row in spans[begin:-1]],scale*(.011 if j==3 else .006),seal)
        for f in (.163,.758):
            seam([point(row,f,-Z) for row in spans[1:-1]],.008*scale,seal)
        for row in spans[first:-1]:
            p = point(row,.585)
            a.panel_on(at,p.x,p.y,.08*scale,.063*scale,mid)
        tip = point(spans[-2],.074)
        ball(tip,(.061*scale,.041*scale,.018*scale),a.red if s>0 else a.green,"Lens")
        c = V((.805,6.831*s,0)) if bat else V((-1.068,6.173*s,0))
        if bat or s>0:
            a.paint_on(wing,Z,lambda:a.us(c,Y,-X,.242*scale),c)
        else:
            a.paint_on(wing,-Z,lambda:a.us(c,-Y,-X,.242),c)
        # Rectangular ventral bay doors with clipped corners.
        y = s*(2.551 if bat else .839)
        x = .243 if bat else .114
        for f in (-1,1):
            q = y+f*.257*scale
            seam([at((x+t*scale,q,0),-Z) for t in [-.972,-.711,-.08,.515,.972]],
                 .011*scale,seal)
        for f in (-.972,.972):
            seam([at((x+f*scale,y+t*scale,0),-Z) for t in [-.257,0,.257]],.011*scale,seal)
    centerbody(bat,skin,mid,edge,seal,low,at)


def centerbody(bat,skin,mid,edge,seal,low,at):
    a.collection("02  •  Flush inlet and exhaust")
    k = 2.1 if bat else 1
    # Broad central shoulders flow back to a shielded slot exhaust.
    def section(x,b,z,h,rake=0):
        outline = [(-1,-.16),(-.92,.39),(-.681,.794),(-.354,.962),(0,1),
                   (.354,.962),(.681,.794),(.92,.39),(1,-.16),(.61,-.743),(0,-1),(-.61,-.743)]
        return [V((k*(x-rake*abs(t)),k*b*t,k*(z+h*v))) for t,v in outline]
    start = 1.958 if bat else 1.641
    rake = .527 if bat else .056
    rows = [section(start,.971 if bat else .571,.431,.313,rake),
            section(.85,1.101 if bat else .742,.428,.409,rake*.35),
            section(.164,1.131 if bat else .756,.397,.442),
            section(-.831,1.067 if bat else .712,.327,.396),
            section(-1.732,.954 if bat else .642,.223,.316),
            section(-2.148,.836 if bat else .599,.162,.234),
            section(-2.588,.775 if bat else .515,.09,.132)]
    engine = loft("Engine shroud",rows,skin)
    for i in (1,3,5):
        a.station_line(engine,i,12,mid,k*.007)
    b = .971 if bat else .571
    lip = section(start+.018,b,.431,.313,rake)
    loft("Inlet lip",[rows[0],lip],edge,False)
    loft("Inlet shadow",[section(start+.023,b*.927,.441,.267,rake),
                          section(start+.044,b*.927,.441,.267,rake)],a.black,False)
    if bat:
        # Fit the V-shaped opening with two planar screen halves.
        for side in sides:
            slab("Intake screen",[k*V((start+.055-rake*t,side*b*.927*t,z))
                  for t,z in [(0,.418),(.885,.418),(.885,.552),(.636,.638),
                              (.304,.69),(0,.71)]],X*.012,a.black)
    for i in range(-9,10):
        t = i/10
        x = start+.063-rake*abs(t)
        y = b*.927*t
        z = .441+.267*(1-abs(t)**3.2)**.49
        rod(k*V((x,y,.437)),k*V((x,y,z-.022)),.007*k,seal,"Inlet screen",n=6)
    loft("Exhaust lip",[rows[-1],section(-2.637,.755 if bat else .51,.091,.115)],seal,False)
    loft("Exhaust shadow",[section(-2.638,.713 if bat else .489,.093,.094),
                           section(-2.657,.713 if bat else .489,.093,.094)],a.black,False)
    for s in sides:
        if not bat:
            # Paired dorsal fairings distinctive to Sentinel.
            pod = [ellipse((x,s*y,z),Y*b,Z*h,28) for x,y,z,b,h in
                   [(1.744,1.476,.25,.13,.08),(1.592,1.507,.294,.299,.199),
                    (1.349,1.54,.332,.358,.278),(.925,1.59,.347,.381,.238),
                    (.481,1.662,.321,.338,.162),(.075,1.721,.306,.171,.083)]]
            loft("Dorsal fairing",pod,skin)
        y = s*(1.39 if bat else 1.041)
        pts = [at((k*x,k*(y+s*t),0)) for x,t in
               [(.214,0),(-.223,.596),(-.919,.237),(-1.523,.589)]]
        seam(pts,.009*k,seal)
        for i in range(4):
            x = k*(-.422-i*.112)
            a.panel_on(at,x,k*y,.029*k,.074*k,mid)
        for x in [.568,.738,.908]:
            p = at((x*k,y*k,0))
            rod(p,p+.009*k*Z,.028*k,edge,"Inspection fastener")
    if bat:
        for s in sides:
            seam([at((x,s*y,0)) for x,y in [(7.021,.132),(6.041,.596),(4.872,1.118),
                                             (4.008,1.688),(3.092,2.374)]],.018,mid)
        center = V((4.867,0,0))
        a.panel_on(at,center.x,0,.318,.298,mid)
    else:
        rod((2.877,0,.003),(3.658,0,.003),.024,a.steel,"Test probe",.009)
        for x in (3.129,3.205,3.281):
            rod((x,0,.003),(x+.035,0,.003),.022,a.red,"Probe band")
        ball((1.877,0,-.289),(.312,.275,.163),low,"Chin fairing")
        rod((2.066,0,-.297),(2.168,0,-.367),.077,a.glass,"Optical port",n=24)


def preview(name):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 4
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 3
    scene.render.resolution_x,scene.render.resolution_y = 864,540
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.color = (.164,.221,.289)
    for p,w in [((9,-11,18),7100),((-8,13,8),5400)]:
        bpy.ops.object.light_add(type="AREA",location=p)
        light = bpy.context.object
        light.rotation_euler = (-V(p)).to_track_quat("-Z","Y").to_euler()
        light.data.energy,light.data.size = w,10
    bpy.ops.object.camera_add(location=(21,-34,17))
    cam = scene.camera = bpy.context.object
    cam.rotation_euler = (-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = {"GlobalHawk":33,"Sentinel":18,"WhiteBat":46}[name]
    scene.render.filepath = str(ROOT / (name+"-check.png"))
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    for name in ("GlobalHawk","Sentinel","WhiteBat"):
        a.start()
        if name == "GlobalHawk":
            global_hawk()
        else:
            flying_wing(name=="WhiteBat")
        objects = list(bpy.context.scene.objects)
        bounds = [(min(v[i] for o in objects for v in o.bound_box),
                   max(v[i] for o in objects for v in o.bound_box)) for i in range(3)]
        print(name,bounds,sum(len(o.data.loop_triangles) for o in objects))
        for o in objects:
            assert o.type=="MESH" and o.data.materials and not o.data.validate(), o.name
            normals = [n.vector for n in o.data.corner_normals]
            for t in o.data.loop_triangles:
                if t.area<1e-11 or sum(t.normal.dot(normals[i]) for i in t.loops)<0:
                    raise ValueError((o.name,t.area))
        bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / (name+".blend")),compress=True)
        if "--check" in sys.argv:
            preview(name)
