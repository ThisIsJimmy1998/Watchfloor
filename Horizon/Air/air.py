"""Build original Watchfloor aircraft in metres. Run with Blender's bpy module.
python air.py Reaper Dragon [--preview] [--draft]
Local nose points east, port points north. Dimensions are artistic estimates.
"""
import sys
from pathlib import Path
from math import sin, cos, pi, copysign
import bpy
import bmesh
from mathutils import Vector as V

root = Path(__file__).resolve().parent
X, Y, Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
tau = 2*pi
sides = (-1,1)

def collection(name):
    global group
    group = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)

def paint(name, rgb, metal=0, rough=.52):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    rgba = tuple((c/255/12.92 if c<=10 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(rgb)) + (1,)
    m.diffuse_color = rgba
    m.roughness,m.metallic = rough,metal
    node = m.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',rgba),('Roughness',rough),('Metallic',metal)]:
        node.inputs[k].default_value=v
    return m

def start():
    global black, tire, steel, bright, soot, red, green, amber, glass, white, line
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    black=paint('Cavity','0f141a')
    tire=paint('Rubber','24262a',0,.85)
    steel=paint('Brushed titanium','84888a',.74,.3)
    bright=paint('Chrome','d2d7d6',.87,.18)
    soot=paint('Oxidised steel','403e3c',.58)
    red=paint('Port lens','c13229',.1,.22)
    green=paint('Starboard lens','189675',.12,.19)
    amber=paint('Safety yellow','f6bc36')
    glass=paint('Coated optic','123849',.47,.09)
    white=paint('Porcelain','e3e3dc')
    line=paint('Seal','474e56')

def obj(name, verts, faces, mat, smooth=False, bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(p) for p in verts],[],faces)
    mesh.materials.append(mat)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bevel:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for f in mesh.polygons:
            f.use_smooth=len(f.vertices)<=4
    mesh.update()
    o=bpy.data.objects.new(name,mesh)
    group.objects.link(o)
    return o

def loft(name, rings, mat, smooth=True, bevel=0):
    n=len(rings[0])
    faces=[]
    for a in range(0,(len(rings)-1)*n,n):
        for i in range(n):
            j=(i+1)%n
            faces.append((a+i,a+j,a+n+j,a+n+i))
    faces.extend([list(reversed(range(n))),list(range(len(faces),len(faces)+n))])
    return obj(name,sum(rings,[]),faces,mat,smooth,bevel)

def ellipse(center,u,v,n=28):
    return [V(center)+u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]

def rod(a,b,r,mat,name='Tube',r2=None,n=12):
    a,b=V(a),V(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    r2=r if r2 is None else r2
    return loft(name,[ellipse(a,u*r,v*r,n),ellipse(b,u*r2,v*r2,n)],mat)

def seam(ps,r=.007,mat=None,name='Panel break'):
    for a,b in zip(ps,ps[1:]):
        rod(a,b,r,mat or line,name,n=6)

def ball(c,d,m,name='Fairing',n=24):
    a,b,h=d
    rings=[]
    for j in range(n//2+1):
        t=pi*(j/n*2-.5)*.999
        rings.append(ellipse(V(c)+Z*h*sin(t),X*a*cos(t),Y*b*cos(t),n))
    return loft(name,rings,m)

def slab(name,points,offset,m,bevel=0):
    return loft(name,[list(points),[V(p)+V(offset) for p in points]],m,False,bevel)

def box(c,d,m,name='Case',bev=.004):
    x,y,z=c
    a,b,h=[v/2 for v in d]
    return slab(name,[(x+i*a,y+j*b,z-h) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],Z*2*h,m,bev)

def stencil(word,c,u,v,height,m):
    # Embossed condensed stencil lettering, converted to ordinary editable faces.
    from mathutils import Matrix
    font=bpy.data.curves.new('Stencil','FONT')
    font.body=word
    font.align_x='CENTER'
    font.align_y='CENTER'
    font.size=height*1.38
    font.extrude=.001
    font.resolution_u=3
    o=bpy.data.objects.new('Type',font)
    group.objects.link(o)
    dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    me.transform(Matrix((u,v,u.cross(v))).transposed().to_4x4())
    me.transform(Matrix.Translation(c))
    me.materials.append(m)
    group.objects.link(bpy.data.objects.new(word,me))
    bpy.data.objects.remove(o,do_unlink=True)
    bpy.data.curves.remove(font)

def star(c,u,v,r,m):
    pts=[V(c)+(u*sin(i*pi/5)+v*cos(i*pi/5))*r*(.4 if i%2 else 1) for i in range(10)]
    slab('Star',pts,u.cross(v)*.002,m)

def us(c,u,v,r):
    w=u.cross(v)
    def bars(radius,scale,h,m,z):
        center=V(c)+w*z
        slab('Bars',[center+r*(u*a*scale+v*b*h) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]],w*.002,m)
        rod(center,center+w*.003,r*radius,black,'Roundel',n=40)
    bars(1,1.9,.4,black,0)
    bars(.9,1.78,.245,white,.004)
    bars(.9,1.78,.075,black,.008)
    star(V(c)+w*.013,u,v,r*.89,white)

def body(name,stations,m,k=1,n=40):
    def signed(a):
        return copysign(abs(a)**k,a)
    return loft(name,[[V((x,b*signed(cos(tau*i/n)),z+h*signed(sin(tau*i/n)))) for i in range(n)]
                      for x,z,b,h in stations],m)

def foil(name,stations,d,m,edge=None,flap=None):
    # Stations describe leading edge, chord, and half-thickness.
    profile=[(0,0),(.014,.45),(.06,.75),(.16,.94),(.32,1),(.55,.8),(.76,.49),(.97,.14),(1,.07)]
    profile+=[(t,-z*.82) for t,z in profile[:0:-1]]
    rings=[[V(p)-X*(ch*t)+d*(h*z) for t,z in profile] for p,ch,h in stations]
    o=loft(name,rings,m)
    if edge or flap:
        o.data.materials.append(edge or m)
        o.data.materials.append(flap or m)
        for f in o.data.polygons:
            if len(f.vertices)>4: continue
            i=f.index%len(profile)
            if i in [0,1,15,16]: f.material_index=1
            if 6<=i<=10: f.material_index=2
    return o

def surface(o):
    """Sample the actual facet under a marking to keep decals on the airframe."""
    from mathutils.bvhtree import BVHTree
    mesh=o.data
    tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[p.vertices[:] for p in mesh.polygons])
    def at(c,normal=Z,gap=.005):
        a,n,idx,dist=tree.ray_cast(V(c)+normal*5,-normal)
        if a is None:
            raise ValueError(f'Outside {o.name}: {c}')
        return a+normal*gap
    return at

def paint_on(target,normal,draw,c):
    at=surface(target)
    count=len(group.objects)
    draw()
    for o in list(group.objects)[count:]:
        for vert in o.data.vertices:
            p=vert.co
            h=(p-V(c)).dot(normal)
            vert.co=at(p,normal,.012+h)
        o.data.update()

def station_line(o,index,n,m,r):
    # A thin, closed, square section seal follows a fuselage cross-section.
    ring=[p.co.copy() for p in o.data.vertices[index*n:(index+1)*n]]
    center=sum(ring,V())/n
    rings=[]
    for p in ring:
        d=(p-center).normalized()
        rings.append([p+X*(a*r)+d*(b*r*.7) for a,b in [(-1,-1),(-1,1),(1,1),(1,-1)]])
    loft('Access panel seal',rings+rings[:1],m,False)

def panel_on(at,x,y,a,b,m,normal=Z,gap=.007):
    points=[at((x+i*a,y+j*b,0),normal,gap) for i,j in [(-1,-.6),(-.72,-1),(.72,-1),(1,-.6),(1,.6),(.72,1),(-.72,1),(-1,.6)]]
    slab('Inspection cover',points,-normal*.016,m)

def reaper_trim(hull,trim,panel):
    at=surface(hull)
    for index in [3,5,8,12,15]:
        station_line(hull,index,64,trim,.005)
    for s in sides:
        c=(-2.52,s*.457,.043)
        paint_on(hull,Y*s,lambda:us(c,-s*X,Z,.154),c)
        c=(2.951,s*.54,.202)
        paint_on(hull,Y*s,lambda:stencil('AF   019',c,-s*X,Z,.102,line),c)
        for z in [.33,.377]:
            seam([at((x,0,z),Y*s) for x in [2.792,3.033]],.008,trim,'Placard')
        for x in [3.655,3.752,3.849]:
            p=at((x,0,.171),Y*s)
            rod(p-Y*s*.012,p+Y*s*.002,.022,trim,'Fastener')
        for x in [-.811,-1.285]:
            panel_on(at,x,.165*s,.166,.073,panel)
        for x in [.746,.948,1.141]:
            panel_on(at,x,.177*s,.069,.046,trim)
    panel_on(at,3.42,0,.118,.077,panel)

def dragon_trim(hull,pale,base,dark,mid):
    at=surface(hull)
    for index in [2,4,6,7,8]:
        station_line(hull,index,40,mid,.008)
    for s in sides:
        c=(6.416,s*.821,2.428)
        paint_on(hull,Y*s,lambda:stencil('62107',c,-s*X,Z,.165,pale),c)
        for x in [5.225,5.544,5.868]:
            p=at((x,0,2.619),Y*s)
            rod(p-Y*s*.025,p+Y*s*.002,.028,pale,'Fastener')
        tri=[at((x,0,z),Y*s) for x,z in [(6.963,2.592),(7.143,2.592),(7.053,2.411)]]
        seam(tri+tri[:1],.012,red,'Ejection seat warning')
        for x in [4.603,3.767,2.97]:
            panel_on(at,x,.688*s,.177,.076,pale)
        for x in [1.12,.944,.768,.592]:
            panel_on(at,x,.592*s,.052,.082,dark)
        seam([at((x,.357*s,0)) for x in [-1.2,-2,-3.5,-5.5,-6.38]],.008,line,'Spine channel')
    for x in [-2.56,-3.101,-4.482,-5.142]:
        panel_on(at,x,0,.218,.163,mid)
    for x in [-6.715,-6.972,-7.229]:
        panel_on(at,x,0,.074,.171,dark)

def reaper():
    skin=paint('Pearl gray','bcc6cc')
    panel=paint('Control surfaces','aeb8be')
    edge=paint('Leading edge','d1d5d6')
    trim=paint('Hatch seals','7a858d')
    blue=paint('Squadron band','283b55')
    collection('01  •  Pressure shell')
    stations=[(-5.09,.11,.22,.22),(-4.75,.1,.305,.28),(-4.1,.06,.375,.345),
              (-3,.02,.425,.4),(-1.9,0,.46,.445),(-.5,0,.48,.477),
              (1.1,.013,.49,.49),(1.68,.04,.50,.525),(2.2,.1,.515,.59),
              (2.85,.19,.54,.685),(3.45,.26,.566,.75),(3.98,.28,.585,.76),
              (4.35,.26,.59,.73),(4.68,.208,.568,.65),(4.96,.14,.508,.55),
              (5.2,.065,.402,.41),(5.38,0,.265,.26),(5.46,-.05,.12,.115),(5.49,-.064,.024,.03)]
    hull=body('Radome and fuselage',stations,skin,.81,64)
    hull.data.materials.append(panel)
    reaper_trim(hull,trim,panel)
    for p in hull.data.polygons:
        if p.center.z<-.13: p.material_index=1
    for s in sides:
        points=[]
        for x,z,b,h in stations[1:-1]:
            t=(-.11-z)/h
            if abs(t)<1:
                points.append((x,s*(b*(1-abs(t)**(2/.81))**(.81/2)+.003),-.11))
        seam(points,.006,trim)

        rod((5.31,s*.28,-.046),(5.7,s*.296,-.058),.024,steel,'Pitot',.009)
        for i in range(5):
            x=.58+i*.166
            box((x,s*.489,.08),(.12,.014,.058),trim,'Service port')
        for x in (1.88,2.03,2.18):
            box((x,s*.509,-.008),(.084,.015,.03),red if x==2.18 else white,'Rescue stencil')
    for x,z,r in [(1.36,.497,.167),(2.34,.711,.08),(-1.59,.433,.091)]:
        ball((x,0,z),(r,r*.69,r*.46),edge)
    rod((1.36,0,.53),(1.15,0,.85),.016,steel,'Aerial',.008)
    for x,z in [(1.8,-.463),(-1.7,-.427)]:
        slab('Blade antenna',[(x,-.014,z),(x-.21,-.014,z),(x-.23,-.014,z-.283),(x-.161,-.014,z-.27)],Y*.028,skin,.009)
    collection('02  •  Optical payload')
    rod((4.23,0,-.363),(4.23,0,-.513),.294,trim,'Azimuth ring',n=40)
    rod((4.23,0,-.484),(4.23,0,-.562),.28,skin,'Gimbal collar',n=40)
    ball((4.23,0,-.696),(.316,.323,.31),skin,'Sensor turret',40)
    for s in sides:
        c=V((4.23,.315*s,-.688))
        rod(c-Y*s*.04,c+Y*s*.008,.122,trim,'Trunnion',n=24)
        rod(c,c+Y*s*.013,.097,panel,'Trunnion cover',n=24)
    for y,z,r in [(-.072,-.70,.133),(.124,-.641,.061),(.102,-.791,.069),(-.029,-.89,.037)]:
        c=V((4.23,y,z))
        for length,rad,m in [(.295,r,soot),(.301,r*.86,bright),(.31,r*.78,black),(.312,r*.66,glass)]:
            rod(c+X*.183,c+X*length,rad,m,'Optical assembly',n=32)
    collection('03  •  Flight surfaces')
    for s in sides:
        stations=[((.71,s*.33,.093),1.82,.122),((.52,s*3.1,.124),1.52,.1),
                  ((.16,s*7.37,.21),1.082,.066),((-.11,s*9.93,.291),.768,.038),
                  ((-.18,s*10.06,.30),.64,.03)]
        wing=foil('Mainplane',stations,Z,skin,edge,panel)
        ball((-.353,s*10.055,.30),(.157,.027,.031),red if s>0 else green,'Position lens')
        for f in [.76,.97]:
            seam([V(p)-X*(ch*f)+Z*h*(.49 if f==.76 else .14) for p,ch,h in stations],.006,trim)
        for span in [3.1,5.18,7.37,9.38]:
            x=.52-(span-3.1)*.089
            chord=1.52-(span-3.1)*.107
            z=.124+(span-3.1)*.023
            seam([(x-.76*chord,span*s,z+chord*.032),(x-chord,span*s,z+.006)],.007,trim)
            ball((x-chord*.831,span*s,z-.057),(.25,.046,.052),panel,'Hinge fairing')
        c=(-.247,s*7.89,.307 if s>0 else .164)
        paint_on(wing,Z*s,lambda:us(c,Y*s,-X,.178),c)
        at=surface(wing)
        for y in [1.082,1.419,2.723,4.218,6.554,8.677]:
            panel_on(at,-.106-(y*.026),s*y,.075,.059,trim)
        for y in [1.773,3.1,5.177,7.37,9.38]:
            a=.71-(y-.33)*.083
            chord=1.82-(y-.33)*.108
            seam([at((a-chord*q,s*y,0)) for q in [.095,.16,.32,.55,.76]],.005,trim)
        seam([at((p[0]-ch*.16,p[1]*.999+s*.001,0)) for p,ch,h in stations],.005,trim)
        for y in (1.34,2.57,3.49):
            slab('Underwing pylon',[(.36,y*s-.053,.083),(-.79,y*s-.053,.064),(-.53,y*s-.053,-.29),(.15,y*s-.053,-.29)],Y*.106,panel,.023)
            box((-.185,y*s,-.295),(.901,.128,.067),trim,'Rack')
            for x in [-.39,.079]:
                box((x,y*s,-.345),(.102,.148,.037),steel,'Lug')
        d=V((0,-s*.716,.698))
        tail=[((-3.42,s*.178,.159),1.49,.078),((-4.4,s*1.756,1.78),.807,.041),
              ((-4.48,s*1.91,1.936),.742,.034)]
        foil('Butterfly tail',tail,d,skin,edge,panel)
        foil('Tip stripe',[((-4.344,s*1.666,1.686),.85,.049),((-4.4,s*1.756,1.78),.813,.048)],d,blue)
        seam([V(p)-X*(ch*.76)+d*(h*.49) for p,ch,h in tail],.006,trim)
        stencil('AF  019',(-4.483,s*1.292,1.204),-s*X,V((0,s*.697,.717)),.153,black)
    foil('Lower stabilizer',[((-3.245,0,-.187),1.35,.069),((-3.85,0,-1.388),.64,.035)],Y,panel)
    for s in sides:
        stencil('019',(-4.034,s*.065,-.671),-s*X,Z,.184,black)
    collection('04  •  Pusher engine')
    body('Dorsal inlet',[(-4.97,.284,.171,.178),(-4.68,.29,.253,.225),(-4.01,.306,.309,.32),
                         (-3.44,.346,.286,.323),(-3.36,.389,.256,.27)],skin,.87)
    rod((-3.415,0,.488),(-3.344,0,.488),.16,black,'Intake',n=36)
    box((-3.338,0,.488),(.023,.019,.32),edge,'Divider')
    for s in sides:
        rod((-4.361,.245*s,.194),(-4.811,.43*s,.257),.103,soot,'Exhaust',.08,24)
        rod((-4.81,.43*s,.257),(-4.818,.434*s,.258),.065,black,'Exhaust core',n=24)
    rod((-5.04,0,.113),(-5.233,0,.113),.201,soot,'Prop hub',n=32)
    body('Spinner',[(-5.61,.113,.01,.01),(-5.53,.113,.094,.094),(-5.37,.113,.166,.166),(-5.204,.113,.192,.192)],edge)
    for i in range(3):
        a=i*tau/3+.23
        d=Y*cos(a)+Z*sin(a)
        v=Y*sin(a)-Z*cos(a)
        def blade(r,b,t):
            return ellipse(V((-5.152,0,.113))+d*r-v*(r*.053),v*b+X*t,X*.019,16)
        loft('Propeller',[blade(.136,.046,.065),blade(.462,.096,.044),blade(.859,.094,.03),blade(1.164,.064,.015)],tire)
        loft('Tip flash',[blade(1.164,.064,.015),blade(1.24,.054,.01)],amber)
        loft('Blade tip',[blade(1.24,.054,.01),blade(1.287,.029,.008)],tire)

def main():
    sys.path.insert(0,str(root))
    for name,model in [('Reaper',reaper),('Dragon',dragon)]:
        if name not in sys.argv: continue
        start()
        model()
        print('Built',name,len(bpy.data.objects),'objects')
        bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')),compress=True)
        if '--preview' in sys.argv or '--draft' in sys.argv:
            from stage import shoot
            shoot(root,name,'--draft' in sys.argv)

def dragon():
    base=paint('Smoke gray','707986',.09)
    dark=paint('Graphite','56606d',.08)
    pale=paint('Mist','8d98a2',.06)
    edge=paint('Edge treatment','c0c7c9')
    mid=paint('Slate','67707a',.07)
    radome=paint('Dielectric nose','566370')
    canopy=paint('Smoked gold canopy','343339',.55,.107)
    hot=paint('Nozzle petals','615e58',.72,.38)
    collection('01  •  Chines and centrebody')
    front=[(10.17,2.16,.016,.017),(9.75,2.193,.243,.173),(9.21,2.219,.463,.343),
           (8.67,2.247,.613,.475),(8.035,2.25,.724,.58)]
    body('Radome',front,radome,.88)
    body('Radome collar',[(8.06,2.25,.729,.581),(8.00,2.25,.74,.591)],line,.88)
    after=[(8.014,2.25,.73,.584),(7.5,2.25,.78,.631),(6.45,2.226,.84,.715),
           (5.4,2.194,.87,.796),(4.8,2.168,.894,.857),(3.34,2.16,1.07,.873),
           (1.73,2.138,1.33,.86),(-.3,2.104,1.604,.821),(-3.5,2.075,1.628,.735),
           (-6.38,2.096,1.524,.587),(-8.25,2.09,1.375,.443),(-9.048,2.136,.683,.208),
           (-9.42,2.16,.133,.064)]
    hull=body('Blended fuselage',after,base,.716)
    dragon_trim(hull,pale,base,dark,mid)
    for s in sides:
        pts=[(x,s*b,z) for x,z,b,h in front[1:-1]+after[:7]]
        seam(pts,.013,mid,'Chine seam')
        slab('Nose chine',[(x,s*b*.937,z) for x,z,b,h in after[:6]]+
             [(3.34,s*1.74,2.258),(5.1,s*1.17,2.26),(6.74,s*.887,2.255),(8.014,s*.73,2.25)],Z*.034,mid,.009)
        rod((7.731,.557*s,2.693),(7.713,.615*s,2.756),.041,red,'Rescue marker')
    slab('Chin window',[(7.6,0,1.563),(7.83,.18,1.73),(8.24,0,1.776),(7.83,-.18,1.73)],Z*.122,glass)
    collection('02  •  Cockpit')
    shell=[(7.693,2.822,.117,.044),(7.327,2.858,.328,.182),(6.724,2.887,.514,.439),
           (6.3,2.903,.569,.553),(5.847,2.926,.563,.586),(5.43,2.961,.487,.483),
           (5.016,2.98,.314,.283),(4.875,2.983,.173,.122)]
    body('Canopy',shell,canopy,.968)
    body('Canopy frame',[(x,z-.027,b+.041,.103) for x,z,b,h in shell],dark,.8)
    body('Dorsal spine',[(5.667,2.865,.536,.441),(5.32,2.869,.54,.439),(4.79,2.91,.511,.313),
                         (3.146,2.871,.528,.227),(.71,2.846,.489,.155),(-1.92,2.729,.268,.131)],base)
    for i in [2,5]:
        x,z,b,h=shell[i]
        seam([V((x,b*cos(pi*j/24),z+h*sin(pi*j/24))) for j in range(25)],.019,dark,'Canopy bow')
    collection('03  •  Intakes and nacelles')
    for s in sides:
        def cross(x,y,z,w,h,rake=0):
            outline=[(.69,1),(1,.45),(.71,-.85),(.33,-1),(-1,-1),(-.87,-.35),(-.65,.46),(-.79,1)]
            return [V((x+rake*(a+b*.34),s*(y+w*a),z+h*b)) for a,b in outline]
        lips=cross(4.473,1.241,2.032,.585,.568,.213)
        duct=[cross(3.929,1.225,2.035,.679,.622,.132),cross(2.31,1.18,2.049,.86,.716),
              cross(.57,1.114,2.038,1,.759),cross(-2.09,1,2.018,1.147,.802),
              cross(-5.685,1.023,2,1.024,.668),cross(-7.619,1.046,2.057,.942,.516),
              cross(-9.133,1.408,2.139,.481,.21),cross(-9.5,1.801,2.188,.183,.083)]
        loft('Intake shoulder',[lips]+duct,base,False,.032)
        inner=cross(4.49,1.241,2.032,.519,.509,.208)
        loft('Intake lip',[[p+X*.052 for p in lips],lips],pale,False)
        loft('Inlet shadow',[[p+X*.064 for p in inner],inner],black,False)
        ball((4.006,.906*s,2.015),(.616,.217,.458),mid,'Intake bump')
        rings=[ellipse((x,.823*s,z),Y*b,Z*h,40) for x,z,b,h in
               [(.739,2.211,.727,.543),(-2.628,2.146,.883,.774),(-5.54,2.125,.899,.784),
                (-7.597,2.138,.802,.738),(-8.519,2.16,.691,.69)]]
        loft('Engine bonnet',rings,mid)
        def annulus(x,r,x1,r1,m,name):
            c=V((0,.823*s,2.16))
            return loft(name,[ellipse(c+X*x,Y*r,Z*r,48),ellipse(c+X*x1,Y*r1,Z*r1,48)],m)
        annulus(-8.51,.692,-8.719,.684,dark,'Shroud')
        annulus(-8.713,.671,-8.935,.664,soot,'Heat shield')
        annulus(-8.926,.67,-9.136,.627,hot,'Retaining band')
        annulus(-9.12,.627,-9.957,.511,black,'Exhaust throat')
        for j in range(18):
            def pt(t,x,r):
                a=tau*t/18
                return V((x,.823*s+r*cos(a),2.16+r*sin(a)))
            slab('Nozzle petal',[pt(j,-9.122,.645),pt(j+.948,-9.122,.645),
                pt(j+.948,-9.93,.531),pt(j+.474,-10.086,.516),pt(j,-9.93,.531)],X*.029,hot if j%3 else soot)
        for i in range(6):
            x=.168-i*.106
            box((x,1.751*s,2.822),(.059,.248,.019),line,'Vent')
    collection('04  •  Planform')
    for s in sides:
        def wingpt(t,q):
            return V((2.413-6.564*t-q*(10.534-7.493*t),s*(1.737+t*5.008),
                      2.45-.232*t+(.242-.191*t)*min(q*7.7,1.04,(1-q)*1.58)))
        def patch(name,coords,m,depth=.009):
            pts=[wingpt(t,q)+Z*depth for t,q in coords]
            # Follow the fore and aft bevels of the wing without warping markings.
            obj(name,pts,[tuple(range(len(pts))) if s>0 else tuple(reversed(range(len(pts))))],m)
        qs=[0,.042,.13,.342,.63,.78,.977,1]
        rings=[]
        for t in (0,.34,.72,1):
            ring=[wingpt(t,q) for q in qs]
            rings.append(ring+[V((x,y,2*(2.45-.232*t)-z-.021)) for x,y,z in reversed(ring)])
        plane=loft('Delta wing',rings,base,False)
        for m in [edge,mid,dark]:
            plane.data.materials.append(m)
        for f in plane.data.polygons:
            i=f.index%16
            if i in (0,14,15) or len(f.vertices)>4:f.material_index=1
            elif 5<=i<=9:f.material_index=2
            elif i in (1,13): f.material_index=3
        for q in [.13,.78,.977]:
            seam([wingpt(t,q) for t in [0,1]],.01,line)
        for t in [.489,.849]:
            seam([wingpt(t,.78),wingpt(t,1)],.01,line)
        for q in qs[1:5]:
            idx=qs.index(q)
            nextq=qs[idx+1]
            a,b,c=[(.18,.28,.21),(.28,.21,.43),(.21,.43,.337),(.43,.337,.47)][idx-1]
            patch('Dazzle',[(0,q),(a,q),(b,nextq),(0,nextq)],dark)
            patch('Tip cap',[(.955,q),(1,q),(1,nextq),(.955,nextq)],edge)
        patch('Dazzle',[(.78,.342),(.953,.342),(.953,.63),(.63,.63)],mid)
        c=wingpt(.714,.48)
        u=Y*s
        v=X
        at=surface(plane)
        for sign in sides:
            slab('Wing insignia',[at(c+u*a*sign+v*b,Z,.013) for a,b in [(.208,-.086),(.712,-.086),(.712,.086),(.208,.086)]],Z*.004,edge)
        paint_on(plane,Z,lambda:star(c,X,Y,.32,edge),c)
        for t in [.371,.526,.832]:
            seam([wingpt(t,q)+Z*.009 for q in qs[1:-2]],.006,mid)
        for t in [.366,.493,.584,.748]:
            x,y,z=wingpt(t,.719)
            panel_on(at,x,y,.104,.086,dark)
        for t in [.389,.417,.445]:
            x,y,z=wingpt(t,.193)
            panel_on(at,x,y,.058,.05,pale)
        ball(wingpt(1,.127),(.117,.032,.045),red if s>0 else green,'Position lens')
        foil('Canard',[((4.74,s*.903,2.476),3.268,.105),((2.099,s*3.677,2.562),1.09,.042),
                         ((1.958,s*3.78,2.57),.89,.028)],Z,mid,edge,pale)
        rod((3.336,s*.868,2.459),(3.336,s*1.925,2.505),.141,dark,'Canard pivot')
        d=V((0,s*.821,-.571))
        fins=[((-5.469,1.623*s,2.296),3.904,.147),((-8.038,s*3.385,4.907),1.57,.071),
              ((-8.293,s*3.56,5.163),1.314,.04)]
        fin=foil('Canted stabilizer',fins,d,mid,edge,dark)
        foil('Ventral strake',[((-5.889,1.652*s,1.973),3.124,.083),((-8.51,2.416*s,.953),.985,.031)],V((0,.798*s,.602)),dark,pale)
        c=V((-8.136,s*2.598,3.531))
        paint_on(fin,d,lambda:stencil('62107',c,-s*X,V((0,s*.571,.821)),.307,edge),c)
        ball((-7.44,s*1.722,2.414),(1.901,.297,.238),mid)
    landing(mid,pale)


def landing(mid,pale):
    collection('05  •  Undercarriage')
    def wheel(x,y,r,w):
        c=V((x,y,r))
        profiles=[(-1,.55),(-.98,.76),(-.81,.919),(-.547,.994),(-.231,1),
                  (-.19,.981),(-.15,1),(.15,1),(.19,.981),(.231,1),(.547,.994),
                  (.81,.919),(.98,.76),(1,.55)]
        loft('Tyre',[ellipse(c+Y*w*t,X*r*q,Z*r*q,40) for t,q in profiles],tire)
        rod(c-Y*w*1.04,c+Y*w*1.04,r*.589,pale,'Wheel rim',n=32)
        for s in sides:
            p=c+Y*w*s*1.034
            rod(p,p+Y*s*.009,r*.449,line,'Brake disc',n=28)
            rod(p,p+Y*s*.023,r*.251,steel,'Hub',n=24)
            for j in range(8):
                a=j*tau/8
                pt=p+(X*cos(a)+Z*sin(a))*r*.346
                rod(pt,pt+Y*s*.018,.024,white,'Bolt',n=8)
    for s in sides:
        wheel(-2.171,1.917*s,.493,.151)
        wheel(5.833,.151*s,.302,.089)
        a=V((-2.171,s*1.681,.493))
        b=V((-1.563,s*1.243,1.593))
        rod(a,a+Y*s*.259,.116,steel,'Axle')
        rod(a,a.lerp(b,.446),.082,bright,'Oleo')
        rod(a.lerp(b,.401),b,.117,white,'Strut')
        rod(a.lerp(b,.47),(-3.09,1.33*s,1.438),.054,pale,'Drag brace')
        rod(a.lerp(b,.73),(-1.186,1.73*s,1.932),.063,steel,'Upper link')
        slab('Main door',[(-2.995,s*2.129,1.748),(-1.21,s*2.129,1.732),(-1.426,s*2.135,.664),(-1.863,s*2.135,.664),(-2.174,s*2.135,1.16),(-2.995,s*2.129,1.169)],Y*s*.037,mid,.018)
        slab('Nose door',[(4.356,s*.276,1.532),(6.19,s*.276,1.532),(6.107,s*.404,1.021),(4.876,s*.404,1.021)],Y*s*.041,pale,.016)
    rod((5.833,-.16,.302),(5.833,.16,.302),.063,steel,'Axle')
    rod((5.833,0,.302),(5.633,0,1.66),.066,bright,'Oleo')
    rod((5.757,0,.836),(5.633,0,1.66),.097,white,'Nose strut')
    rod((5.756,0,.755),(4.616,0,1.51),.046,pale,'Brace')
    rod((5.674,-.118,.91),(5.86,-.118,.91),.1,steel,'Lamp')
    rod((5.858,-.118,.91),(5.878,-.118,.91),.085,white,'Lamp lens')

if __name__=='__main__':
    main()
