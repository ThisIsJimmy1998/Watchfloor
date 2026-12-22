"""Fiery Cross • parked 1208. Run with Blender's bpy module or blender -b -P dragon.py.
Metres, +X nose, +Y port, +Z up. Three.js position = (x,z,-y).
Modelled for the FIGHTERS recognition key. All marks are editable geometry.
"""
from math import cos, sin, pi, tau, exp, sqrt, copysign
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().with_name('Dragon.blend')
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
SIDES = (-1,1)
# Use the parked variant of JET, including the dark sensor-facing ducts.
PALETTE = dict(skin='747e89',panel='606a78',belly='929ba2',radome='495561',
    glass='1a2231',frame='373f49',metal='4f4d4b',petal='2a2928',pipe='0e0d0d',
    duct='121416',cap='c1c9cc',leg='bfc4c6',mark='a4adb1',line='414c56',
    tyre='1d1e20',port='a4443d',starboard='45705d')


def linear(rgb):
    return tuple(v/3294.6 if v<11 else ((v/255+.055)/1.055)**2.4
                 for v in bytes.fromhex(rgb))


def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    for key,code in PALETTE.items():
        m=bpy.data.materials.new(key)
        m.diffuse_color=(*linear(code),1)
        m.metallic=.58 if key in ('metal','petal') else .28 if key=='glass' else .042
        m.roughness=dict(glass=.105,tyre=.78,metal=.39,petal=.45,leg=.36).get(key,.574)
        m.use_nodes=True
        bsdf=m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value=m.roughness
        bsdf.inputs['Metallic'].default_value=m.metallic
        color=m.node_tree.nodes.new('ShaderNodeVertexColor')
        color.layer_name='Color'
        color.location=(-500,280)
        m.node_tree.links.new(color.outputs['Color'],bsdf.inputs['Base Color'])


def collection(name):
    global group
    group=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)


def mesh(name,vs,fs,paint,smooth=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vs,[],fs)
    me.materials.append(bpy.data.materials[paint])
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me)
    bm.free()
    for f in me.polygons:
        f.use_smooth=smooth and len(f.vertices)<=4
    me.update()
    group.objects.link(bpy.data.objects.new(name,me))
    return me


def loft(name,rows,paint,smooth=True):
    n=len(rows[0])
    vs=[v for row in rows for v in row]
    fs=[]
    for j in range(0,len(vs)-n,n):
        for i in range(n):
            u,v=i+j,(i+1)%n+j
            fs.append((u,v,v+n,u+n))
    fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
    return mesh(name,vs,fs,paint,smooth)


def facepaint(me,choose):
    for f in me.polygons:
        name=choose(f)
        if name:
            if name not in me.materials:
                me.materials.append(bpy.data.materials[name])
            f.material_index=me.materials.find(name)


def oval(c,u,v,n):
    return [V(c)+cos(tau*i/n)*u+sin(tau*i/n)*v for i in range(n)]


def rod(p,q,r,paint,name='Pin',n=10,end=None):
    p,q=V(p),V(q)
    d=(q-p).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    b=r if end is None else end
    return loft(name,[oval(p,u*r,v*r,n),oval(q,u*b,v*b,n)],paint)


def bead(points,r=.008,paint='line',name='Seal'):
    # Continuous small-radius tubing. Parallel transport avoids twisting at bends.
    pts=[V(p) for p in points]
    rows=[]
    u=(pts[1]-pts[0]).orthogonal().normalized()
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        v=d.cross(u).normalized()
        u=v.cross(d)
        rows.append(oval(p,u*r,v*r,5))
    return loft(name,rows,paint)


def plate(name,points,offset,paint):
    return loft(name,[points,[V(p)+offset for p in points]],paint,False)


def box(c,d,paint,name):
    x,y,z=c
    w,h,b=d
    return plate(name,[(x+i*w/2,y+j*h/2,z-b/2) for i,j in
                       [(-1,-1),(1,-1),(1,1),(-1,1)]],Z*b,paint)


def curve(stations,steps=4):
    for i in range(len(stations)-1):
        p,q,r,s=(stations[max(0,min(k,len(stations)-1))] for k in (i-1,i,i+1,i+2))
        for j in range(steps):
            t=j/steps
            yield tuple(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(-a+3*b-3*c+d)))
                        for a,b,c,d in zip(p,q,r,s))
    yield stations[-1]


def projector(me):
    tree=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices[:] for p in me.polygons])
    def onto(p,d=Z,offset=.005):
        hit=tree.ray_cast(V(p)+d*6,-d)[0]
        if hit is None:
            raise ValueError(f'No surface on {me.name} at {p}')
        return hit+d*offset
    return onto


def hatch(at,c,u,v,d=Z,paint='panel',detail=False):
    c=V(c)
    outline=[(-1,-.64),(-.78,-1),(.79,-1),(1,-.64),(1,.65),(.78,1),(-.79,1),(-1,.64)]
    ps=[at(c+u*i+v*j,d,.009) for i,j in outline]
    plate('Access cover',ps,-d*.012,paint)
    if detail:
        bead(ps+ps[:1],.006,'line','Gasket')
        for i in SIDES:
            for j in SIDES:
                p=at(c+.79*i*u+.65*j*v,d,.012)
                rod(p,p+d*.003,.014,'mark','Quarter turn',6)


def stencil(at,text,c,u,v,d,size):
    # Seven-segment maintenance stencils; all letters follow the skin.
    strokes=[((-.3,.5),(.3,.5)),((.3,.5),(.3,0)),((.3,0),(.3,-.5)),
             ((.3,-.5),(-.3,-.5)),((-.3,-.5),(-.3,0)),((-.3,0),(-.3,.5)),
             ((-.3,0),(.3,0))]
    for i,ch in enumerate(text):
        center=V(c)+u*size*(i-(len(text)-1)*.5)*.91
        for k in {'1':'12','2':'01643','0':'012345','8':'0123456'}[ch]:
            p,q=(center+size*(x*u+y*v) for x,y in strokes[int(k)])
            w=d.cross(q-p).normalized()*size*.062
            plate('Serial '+ch,[at(t,d,.011) for t in (p-w,p+w,q+w,q-w)],-d*.006,'mark')


def insignia(at,c,u,v,d,r):
    def star(radius,paint,gap):
        pts=[at(V(c)+radius*(u*sin(i*pi/5)+v*cos(i*pi/5))*(.43 if i%2 else 1),d,gap)
             for i in range(10)]
        plate('Five point insignia',pts,-d*.004,paint)
    for side in SIDES:
        for w,gap,paint in [(.31,.012,'mark'),(.157,.017,'panel')]:
            corners=[at(V(c)+u*side*x*r+v*y*w*r,d,gap) for x,y in
                     [(.57,-1),(2.13,-1),(2.13,1),(.57,1)]]
            plate('Insignia bar',corners,-d*.004,paint)
    star(r,'mark',.022)
    star(r*.631,'panel',.028)


def signed(v,k):
    return copysign(abs(v)**k,v)


def hull():
    collection('01  •  Forward shell, chine and shoulder')
    # The double curvature breaks into a narrow shoulder line at the nose.
    stations=[(11,2.32,.018,.012,.013,1.16),(10.51,2.37,.32,.261,.227,1.15),
        (9.53,2.463,.724,.566,.506,1.17),(8.37,2.526,.924,.723,.669,1.19),
        (7.52,2.543,1.013,.786,.71,1.2),(6.14,2.552,1.063,.854,.807,1.21),
        (5.08,2.591,1.168,.915,.841,1.15),(3.65,2.623,1.539,.97,.881,1.012),
        (1.56,2.621,2.07,.934,.919,.88),(-.29,2.623,2.261,.891,.951,.783),
        (-2.31,2.614,2.369,.816,1.013,.75),(-4.696,2.567,2.307,.75,.923,.736),
        (-6.52,2.519,2.244,.732,.833,.728),(-8.136,2.483,1.963,.535,.687,.714),
        (-8.74,2.474,1.353,.273,.399,.718),(-9.023,2.481,.561,.148,.224,.782)]
    rows=[]
    for x,z,w,h,b,k in curve(stations,6):
        row=[]
        for j in range(64):
            t=j*tau/64
            y=w*signed(cos(t),k)
            height=signed(sin(t),k)*(h if j<32 else b)
            if j<32:
                weight=min(1,max(0,(1.8-x)/5),max(0,(x+9)/1.3))
                height+=weight*(.102*exp(-((abs(y)-1.21)/.57)**2)-.286*exp(-(y/.92)**2))*sin(t)
            row.append(V((x,y,z+height)))
        rows.append(row)
    body=loft('Blended fuselage',rows,'skin')
    facepaint(body,lambda f:'radome' if f.center.x>8.37 else 'belly' if f.normal.z<-.31 else None)
    at=projector(body)
    for j in [18,36,54,72]:
        ring=rows[j]
        bead(ring+ring[:1],.009)
    for s in SIDES:
        d=Y*s
        seam=[r[0 if s>0 else 32] for r in rows[2:44]]
        bead(seam,.013,'line','Chine seam')
        stencil(at,'1208',(6.74,0,2.703),-X*s,Z,d,.216)
        hatch(at,(5.61,0,2.78),X*.326,Z*.157,d,'skin',True)
        tri=[at((x,0,z),d,.011) for x,z in [(7.46,2.847),(7.702,2.847),(7.581,2.669)]]
        for p,q in zip(tri,tri[1:]+tri[:1]): rod(p,q,.015,"mark","Ejection warning",8)
        for x in [7.86,8.034]:
            p=at((x,0,2.608),d)
            rod(p-d*.006,p+d*.012,.039,'line','Port',16)
            rod(p,p+d*.016,.022,'mark','Probe cap')
        for x,y,width in [(3.33,.579,.168),(1.178,.701,.524),(-4.361,.789,.523),
                          (-6.251,1.722,.174),(-7.041,.412,.184)]:
            hatch(at,(x,y*s,0),X*width,Y*.133,paint='skin' if width>.4 else 'mark',detail=width>.4)
        for i in range(6):
            hatch(at,(-2.624+.091*i,.231*s,0),X*.022,Y*.09,paint='line')
        bead([at((x,.427*s,0)) for x in [-.237,-1,-2.5,-4.37,-5.27,-6.39,-7.6]],.008)
        for x in [-2.129,-2.743,-3.359,-4.824,-5.738]:
            hatch(at,(x,s*1.77,0),X*.171,Y*.071)
    for x in [.531,-.374,-1.631,-5.918]:
        hatch(at,(x,0,0),X*.287,Y*.192,paint='skin',detail=True)
    plate('Chin optic',[(7.361,0,1.617),(7.681,.23,1.809),(8.316,0,1.906),
                        (7.681,-.23,1.809)],Z*.173,'glass')


def cockpit():
    collection('02  •  Canopy')
    hood=[(7.711,.121,.053),(7.416,.332,.239),(7.017,.499,.493),
          (6.304,.609,.665),(5.516,.616,.678),(4.802,.531,.517),
          (4.163,.372,.294),(3.892,.226,.173),(3.734,.142,.058)]
    rows=[]
    rail=[]
    for x,w,h in curve(hood,5):
        z=3.244+(7.711-x)*.064
        rows.append(oval((x,0,z),Y*w,Z*h,40))
        rail.append(oval((x,0,z-.02),Y*(w+.036),Z*.077,32))
    glazing=loft('Smoke tinted glass',rows,'glass')
    loft('Sill',rail,'frame')
    hoops=(9,30,36)
    for j in hoops:
        bead(rows[j][:21],.022 if j==30 else .014,'frame','Canopy hoop')
    for s in SIDES:
        bead([r[0 if s>0 else 20] for r in rail],.019,'line')
        for j in range(6,36,4):
            p=rail[j][0 if s>0 else 16]
            rod(p-Y*s*.006,p+Y*s*.012,.016,'mark','Stud',8)
    spine=[(4.18,3.514,.334,.211),(3.02,3.529,.489,.184),
           (1.614,3.436,.473,.173),(-.573,3.292,.274,.068)]
    loft('Dorsal fairing',[oval((x,0,z),w*Y,h*Z,24) for x,z,w,h in curve(spine)],'skin')
    return glazing,tuple(rows[j][0].x for j in hoops)


def engine(s):
    collection(('03  •  Port' if s>0 else '04  •  Starboard')+' propulsion')
    # Tilted DSI intake. The duct turns aft inside the shoulder.
    def mouth(x,y,z,w,h,k,rake):
        result=[]
        for i in range(32):
            t=i*tau/32
            v=h*signed(sin(t),k)
            u=w*signed(cos(t),k)
            result.append(V((x+v*rake,s*(y+u+v*rake*.673),z+v)))
        return result
    stations=[(-1.049,1.354,2.532,.876,.786,.68,0),(.334,1.396,2.529,.884,.786,.67,.01),
              (2.462,1.388,2.483,.836,.747,.621,.126),(3.684,1.431,2.431,.69,.663,.574,.339),
              (4.41,1.477,2.416,.557,.599,.596,.421),(4.626,1.499,2.41,.496,.538,.611,.421)]
    rows=[mouth(*p) for p in curve(stations,4)]
    rows.extend(mouth(x,1.499,2.41,w,h,.61,.421) for x,w,h in
                [(4.673,.469,.51),(4.66,.441,.486),(4.576,.436,.474),
                 (4.412,.409,.438),(4.138,.378,.398),(3.697,.301,.357)])
    duct=loft('Swept intake',rows,'skin')
    def intake(f):
        row=f.index//32
        if row>=23:
            return 'duct'
        if row>=20:
            return 'mark' if row<22 else 'line'
        return 'belly' if f.normal.z<-.25 else None
    facepaint(duct,intake)
    for i in (11,17):
        bead(rows[i]+rows[i][:1],.008,'line')
    for j in [4,5,6]:
        p=rows[16][j]
        rod(p,p+Z*.018,.024,'mark','Service plug')
    engine_rows=[(-2.19,2.546,.602,.634),(-4.521,2.513,.953,.887),
                 (-6.792,2.481,.939,.904),(-8.621,2.402,.804,.795),
                 (-9.16,2.375,.762,.76),(-9.832,2.37,.701,.701)]
    cowling=[oval((x,s*1.23,z),Y*w,Z*h,40) for x,z,w,h in curve(engine_rows,6)]
    engine=loft('Engine cowl',cowling,'skin')
    facepaint(engine,lambda f:'metal' if f.center.x < -9.14 else
              'panel' if f.center.x< -8.67 else 'belly' if f.normal.z<-.27 else None)
    for j in [12,18,24,26,29]:
        bead(cowling[j]+cowling[j][:1],.015,'petal' if j>=24 else 'line')
    def nozzle(x,r,depth=0):
        return [V((x+depth*(.5+.5*cos(t*18)),s*1.23+r*cos(t),2.37+r*sin(t)))
                for t in (tau*j/72 for j in range(72))]
    rings=[nozzle(*p) for p in [(-9.812,.698),(-9.898,.724),(-10.121,.701),
            (-10.256,.693,.066),(-10.491,.647,.079),(-11,.558,.122),
            (-10.984,.506,.122),(-10.592,.483),(-10.332,.42)]]
    nozzle_me=loft('Variable nozzle',rings,'metal')
    def nozzle_colors(f):
        row,col=divmod(f.index,72)
        if row>=6:
            return 'pipe'
        if row==2 or (3<=row<=4 and col%4<2):
            return 'petal'
    facepaint(nozzle_me,nozzle_colors)
    for i in range(0,72,4):
        bead([rings[j][i] for j in (2,3,4,5)],.011,'petal','Petal seam')
    # Blended fairings carry the canted fins down onto the upper shoulder.
    loft('Stabilizer pivot',[oval((x,2*s,z),Y*w,Z*h,20) for x,z,w,h in
          curve([(-5.97,2.719,.178,.156),(-7.284,2.741,.326,.274),
                 (-8.681,2.706,.272,.238),(-9.463,2.706,.082,.086)])],'panel')


def foil(s,kind):
    main=kind=='Delta'
    fore=kind=='Canard'
    fin=kind=='Fin'
    if main:
        root,tip=(1.92,.92,-8.55,.51),(7.5,-4.68,-6.39,.11)
        start=2.68
        slope=-.025
    elif fore:
        root,tip=(1.52,4.69,1.18,.22),(4.76,2.25,1.39,.08)
        start=2.91
        slope=.041
    elif fin:
        root,tip=(0,-5.97,-9.42,.24),(3.1,-8.82,-9.91,.08)
    else:
        root,tip=(0,-6.11,-9.41,.16),(1.16,-8.01,-9.51,.06)
    def point(v,t,h):
        span,le,te,b=[a+(c-a)*v for a,c in zip(root,tip)]
        x=le+(te-le)*t
        if main or fore:
            return V((x,s*span,start+(span-root[0])*slope+h*b*.5))
        if fin:
            return V((x,s*(2+.52*span+h*b*.5),2.8+span))
        return V((x,s*(1.95+.41*span+h*b*.5),2.49-span))
    stations=32 if main else 16
    rows=[]
    for j in range(stations+1):
        v=j/stations
        c=(root[1]-root[2])*(1-v)+(tip[1]-tip[2])*v
        edge=min(.145,(.214 if main else .183)/c)
        profile=[0,.009,edge,.164,.215,.308,.401,.516,.641,.739,.751,.828,.872,
                 1-edge*.679,1-edge*.221,1]
        # Blunt leading radius, cambered crown, sharp trailing edge.
        def height(t):
            return (2.969*sqrt(t)-1.26*t-3.516*t**2+2.843*t**3-1.015*t**4)/.60
        top=[point(v,t,height(t)) for t in profile]
        bottom=[point(v,t,-.838*height(t)) for t in profile[:0:-1]]
        rows.append(top+bottom)
    wing=loft(kind,rows,'skin')
    def colors(f):
        row,i=divmod(f.index,len(rows[0]))
        if row>=stations-1 or (fin and row>=stations-2):
            return 'cap'
        j=min(i,30-i)
        if j<=1 or j>=13:
            return 'cap'
        if j==9:
            return 'line'
        if i>15:
            return 'belly' if fore or main else 'panel'
        return 'panel' if j>9 else None
    facepaint(wing,colors)
    if main or fore:
        at=projector(wing)
        for j in ([7,17,25] if main else [4,13]):
            bead(rows[j][9:16],.011,'line','Control split')
            bead(rows[j][1:10],.006,'panel','Panel seam')
        bead([r[3] for r in rows[:-1]],.006,'panel','Slat seam')
        if main:
            insignia(at,(-5.178,5.624*s,0),Y,-X,Z,.339)
            for j in [6,11,15,21,25,28]:
                p=rows[j][8]
                hatch(at,p,X*.09,Y*.056,paint='panel')
            for j in [6,7,8,9]:
                hatch(at,rows[j][4],X*.058,Y*.029,paint='mark')
            p=rows[31][4]
            rod(p,p+Z*.026,.066,'port' if s>0 else 'starboard','Position lamp',20,.038)
        else:
            rod((3.068,s*1.218,2.868),(3.068,s*2.007,2.918),.144,'panel','Canard pivot',24)
    if fin:
        at=projector(wing)
        d=V((0,s,-.52)).normalized()
        up=V((0,.52*s,1)).normalized()
        stencil(at,'1208',(-8.31,2.54*s,3.831),-X*s,up,d,.279)
        insignia(at,(-8.805,3.012*s,4.856),-s*X,up,d,.209)
        bead(rows[6][2:14],.006,'panel')


def gear():
    collection('07  •  Landing gear')
    for x,y,r,w in [(5.3,0,.34,.11),(-.9,-2.2,.52,.18),(-.9,2.2,.52,.18)]:
        c=V((x,y,r))
        tire=[(-.951,.556),(-1,.719),(-.891,.924),(-.761,.977),
              (-.561,.996),(-.421,1),(-.366,.965),(-.31,1),
              (-.053,1),(0,.975),(.053,1),(.31,1),(.366,.965),(.421,1),
              (.561,.996),(.761,.977),(.891,.924),(1,.719),(.951,.556)]
        loft('Tyre',[oval(c+Y*w*t,X*r*q,Z*r*q,40) for t,q in tire],'tyre')
        rod(c-Y*w,c+Y*w,r*.582,'leg','Wheel rim',36)
        for s in SIDES:
            p=c+Y*w*s
            for radius,depth,paint in [(.497,.011,'line'),(.454,.019,'leg'),(.251,.029,'metal'),
                                       (.194,.047,'leg'),(.095,.054,'line')]:
                rod(p-Y*s*.003,p+Y*s*depth,r*radius,paint,'Wheel centre',24)
            for j in range(10):
                t=tau*j/10
                q=p+r*.353*(X*cos(t)+Z*sin(t))
                rod(q,q+Y*s*.021,.064*r,'line','Brake vent',8)
    for s in SIDES:
        p=V((-.9,1.96*s,.52))
        q=V((-.55,2.02*s,2.38))
        rod(p-Y*s*.061,p+Y*s*.335,.096,'metal','Axle')
        rod(p,p.lerp(q,.42),.082,'metal','Piston')
        rod(p.lerp(q,.332),q,.112,'leg','Main strut',16,.127)
        for j in [.133,.344,.571,.697]:
            rod(p.lerp(q,j),p.lerp(q,j+.033),.143,'mark','Clamp',16)
        rod(p.lerp(q,.396),(.35,1.75*s,2.3),.065,'leg','Drag brace')
        rod(p.lerp(q,.651),(-1.796,1.745*s,2.136),.066,'leg','Brace')
        bead([p+X*.08,p.lerp(q,.226)+X*.189,p.lerp(q,.523)+X*.163,p.lerp(q,.864)+X*.126],
             .018,'pipe','Hydraulic line')
        for dy in [-.043,.043]:
            bead([p.lerp(q,.106)+Y*dy,p.lerp(q,.231)+Y*dy-X*.235,p.lerp(q,.395)+Y*dy],
                 .036,'leg','Scissors')
        def door(u,v):
            return V((-.667+1.64*(u-.5-.105*v),s*(2.305+.307*v),2.535-v*.997))
        outline=[door(u,v) for u,v in [(0,0),(1,0),(.973,.736),(.815,1),(.167,.916),(.032,.768)]]
        plate('Main door',outline,-Y*s*.049,'belly')
        bead(outline+outline[:1],.013,'line')
        for u in [.23,.77]:
            rod(door(u,.119)-Y*s*.056,door(u,.859)-Y*s*.056,.028,'leg','Door rib')
        rod(door(.3,.72)-Y*s*.056,door(.76,.223)-Y*s*.056,.028,'leg','Door rib')
        for i in range(3):
            p=door(.31+i*.178,.62)
            rod(p,p+Y*s*.011,.027,'mark','Door fitting')
    p=V((5.3,-.14,.34))
    q=V((5.45,0,2.1))
    rod(p,p+Y*.28,.058,'metal','Front axle')
    rod(p,p.lerp(q,.423),.064,'metal','Oleo')
    rod(p.lerp(q,.354),q,.083,'leg','Nose strut',16,.091)
    rod(p.lerp(q,.478),(4.503,0,2.059),.05,'leg','Nose brace')
    for i in [.206,.345,.516]:
        rod(p.lerp(q,i),p.lerp(q,i+.038),.101,'mark','Oleo collar')
    bead([p+X*.025,p+X*.107+Z*.22,p+X*.153+Z*.49,p.lerp(q,.55)+X*.094],
         .013,'pipe','Brake line')
    rod((5.382,0,1.253),(5.593,0,1.253),.105,'metal','Lamp',24)
    rod((5.594,0,1.253),(5.61,0,1.253),.088,'cap','Lens',24)
    guard=[]
    for j in range(15):
        t=.59+j*.15
        guard.append([V((5.3+r*cos(t),y,.34+r*sin(t))) for r,y in
                      [(.385,-.128),(.385,.128),(.407,.128),(.407,-.128)]])
    loft('Mudguard',guard,'leg',False)
    plate('Forward door',[(4.192,.227,1.827),(5.614,.227,1.827),
          (5.451,.439,1.273),(4.497,.439,1.273)],Y*.044,'belly')


def smooth(x):
    x=max(0.,min(1.,x))
    return x*x*(3.-2*x)


def canopy_color(vertex,hoops,smoke,sky):
    # Opaque glass. Fade the reflected sky into the smoked lower pane as
    # the surface turns down towards the sill. Keep the hoop seals in shade.
    x,y,z=vertex.co
    up=vertex.normal.z
    sill=smooth((z-3.244-(7.711-x)*.064-.045)/.18)
    seal=1-.72*exp(-(min(abs(x-h) for h in hoops)/.066)**2)
    # The seat interrupts the reflection below the crown. Two soft patches
    # follow the curved shoulders of the forward screen and aft glazing.
    seat=exp(-((x-6.09)/.258)**2)*smooth((.98-up)/.24)
    screen=exp(-((x-6.98)/.405)**2-((up-.76)/.164)**2)
    aft=exp(-((x-5.26)/.476)**2-((up-.83)/.128)**2)
    haze=.085+.30*smooth((up-.32)/.62)
    amount=sill*seal*(haze*(1-.85*seat)+.59*screen+.36*aft)
    return [p+(d-p)*amount for p,d in zip(smoke,sky)]


def finish(glazing,hoops):
    # Common world-space pigment fields keep adjacent bevels and fairings in register.
    # CORNER storage retains crisp panel boundaries where two materials share a vertex.
    dark=linear('535c68')
    pale=linear('7e8791')
    reflection=linear('9fbacc')
    palette={key:linear(value) for key,value in PALETTE.items()}
    for me in bpy.data.meshes:
        colors=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
        cache={}
        for f in me.polygons:
            key=me.materials[f.material_index].name
            for i in f.loop_indices:
                vid=me.loops[i].vertex_index
                token=(vid,key)
                if token not in cache:
                    x,y,z=me.vertices[vid].co
                    rgb=palette[key]
                    if key=='skin':
                        u=x+.29*sin(1.72*y)+.09*sin(3.49*y+.853*x)
                        v=y+.47*sin(.71*x+z)+.084*cos(4.82*x)
                        field=(.49*sin(u*1.27+.547*v)+.35*sin(2.16*v-.46*u)
                               +.19*cos(2.31*u-.78*v)+.069*sin(5.3*v+.61*u))
                        amount=.05+.87*smooth((field+.061+.29*smooth((abs(y)-3)/3)
                                             +.41*smooth(z-3.47))/.278)
                        rgb=[p+(d-p)*amount for p,d in zip(pale,dark)]
                    if me==glazing:
                        rgb=canopy_color(me.vertices[vid],hoops,rgb,reflection)
                    variation=(.039*sin(6.21*x-2.91*y)+.028*sin(19.642*y+4.11*z)
                               +.016*sin(37.13*x+71.31*z))
                    dirt=.21*smooth((-x-6.833)/2.92)*exp(-((abs(y)-1.25)/.57)**2)
                    scale=1+variation-dirt if key in ('skin','panel','belly','metal','leg') else 1
                    cache[token]=(*(c*scale for c in rgb),1.)
                colors.data[i].color=cache[token]


def build():
    init()
    hull()
    glazing,hoops=cockpit()
    for side in SIDES:
        engine(side)
    collection('05  •  Delta and foreplanes')
    for side in SIDES:
        for kind in ('Delta','Canard'):
            foil(side,kind)
    collection('06  •  Canted stabilizers')
    for side in SIDES:
        for kind in ('Fin','Ventral'):
            foil(side,kind)
    gear()
    finish(glazing,hoops)
    objects=list(bpy.context.scene.objects)
    bounds=[(min(p[i] for o in objects for p in o.bound_box),
             max(p[i] for o in objects for p in o.bound_box)) for i in range(3)]
    print('Dragon', bounds, sum(len(o.data.loop_triangles) for o in objects),'triangles')
    for measured,expected in zip(bounds,[(-11,11),(-7.5,7.5),(0,5.9)]):
        assert all(abs(x-y)<.001 for x,y in zip(measured,expected)), measured
    contacts=[v.co for o in objects for v in o.data.vertices if v.co.z==0]
    for x,y in [(5.3,0),(-.9,-2.2),(-.9,2.2)]:
        assert any(abs(p.x-x)<.001 and abs(p.y-y)<.084 for p in contacts)
    for o in objects:
        me=o.data
        assert not me.validate() and me.color_attributes['Color'].domain=='CORNER'
        normals=[n.vector for n in me.corner_normals]
        for tri in me.loop_triangles:
            assert tri.area>1e-11 and sum(tri.normal.dot(normals[i]) for i in tri.loops)>=0, (o.name,tri.area)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True)


if __name__=='__main__':
    build()
