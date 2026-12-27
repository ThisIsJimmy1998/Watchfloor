"""Build editable Blender airfield models and bake indexed WFR1 meshes for Unreal.

Use a Python environment with bpy 5.3.1, e.g. python airbase.py [hangar transport].
Pass --blend to save an editable scene alongside this file. Use --bake after
editing that scene. Native assets are in Content/Art/Models and need no Python.
"""
from math import sin, cos, tau, pi, radians
from pathlib import Path
from random import Random
import struct
import sys

import bpy
from mathutils import Vector as V

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'Content' / 'Art' / 'Models'
X, Y, Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
SIDES = (-1,1)
rng = Random()
palette = {}
vertices, polygons, paints, smooth = [], [], [], []


def linear(x):
    return ((x/255+.055)/1.055)**2.4


def pigment(key):
    if key not in palette:
        tone, rough, metal = key
        m = bpy.data.materials.new(tone)
        m.diffuse_color = (*[linear(n) for n in bytes.fromhex(tone)],1.)
        m.metallic = metal
        m.roughness = rough
        # Match the Principled surface to the paint exported for Unreal.
        bsdf = m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = m.diffuse_color
        bsdf.inputs['Metallic'].default_value = m.metallic
        bsdf.inputs['Roughness'].default_value = m.roughness
        if tone=='fff2cc':
            bsdf.inputs['Emission Color'].default_value = m.diffuse_color
            bsdf.inputs['Emission Strength'].default_value = 6.
        palette[key] = m
    return palette[key]


def finish(label):
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(vertices, [], polygons)
    slots = {k:i for i,k in enumerate(dict.fromkeys(paints))}
    for paint in slots:
        mesh.materials.append(pigment(paint))
    for face, paint, soft in zip(mesh.polygons,paints,smooth):
        face.material_index = slots[paint]
        face.use_smooth = soft
    assert not mesh.validate(), label
    mesh.update()
    obj = bpy.data.objects.new(label,mesh)
    bpy.context.scene.collection.objects.link(obj)
    for array in (vertices,polygons,paints,smooth):
        array.clear()


def add(ids, paint, soft=False):
    polygons.append(tuple(ids))
    paints.append(paint)
    smooth.append(soft)


def panel(points, paint):
    n = len(vertices)
    vertices.extend(points)
    add(range(n,len(vertices)),paint)


def loft(rings, paint, soft=True, caps=True):
    off = len(vertices)
    count = len(rings[0])
    for ring in rings:
        assert len(ring)==count
        vertices.extend(ring)
    if caps:
        add(reversed(range(off,off+count)),paint)
    for row in range(len(rings)-1):
        for i in range(count):
            a,b = off+i,off+(i+1)%count
            add((a,b,b+count,a+count),paint,soft)
        off += count
    if caps:
        add(range(off,off+count),paint)


def box(c, size, paint, basis=(X,Y,Z)):
    a,b,d = (axis*distance*.5 for axis,distance in zip(basis,size))
    if a.cross(b).dot(d)<0:
        a = -a
    cp = V(c)
    loft([[cp+i*a+j*b+k*d for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
          for k in SIDES],paint,False)


def ring(c,a,b,n=16):
    return [V(c)+a*cos(tau*i/n)+b*sin(tau*i/n) for i in range(n)]


def pipe(a,b,r,paint,n=10,r2=None):
    axis = (V(b)-V(a)).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    tip = r if r2 is None else r2
    loft([ring(a,u*r,v*r,n),ring(b,u*tip,v*tip,n)],paint)


def tint(paint, step):
    rgb = bytes(min(255,max(0,c+step)) for c in bytes.fromhex(paint[0]))
    return rgb.hex(),paint[1],paint[2]


zinc = ('a0a29e',.51,.49)
frame = ('747f82',.55,.29)
soot = ('303337',.78,.04)
white = ('dddcd3',.58,.1)
amber = ('e3a638',.58,.15)
orange = ('dd4c26',.68,.06)
concrete = ('a29d91',.90,.01)
pane = ('394e56',.16,.54)
lamp = ('fff2cc',.14,.07)


def hangar(reef=False):
    # 58 m maintenance bay, raised centre opening and paired bottom-rolling doors.
    wall = ('b7bcb9',.64,.24)
    trim = ('455963',.5,.43)
    roof = ('8e9290',.68,.25) if reef else ('868d8d',.61,.33)
    inside = ('62635e',.72,.21)
    oxidation = ('866f5c',.83,.09)
    apron = ('7d8581',.74,.16)
    aging = Random('hangar coastal weathering')

    # A folded seam needs two outer facets. Omit the hidden base and
    # end caps, saving four thousand triangles across the ribbed sheets.
    def fold(a,b,out,half,light=zinc,shade=frame):
        a,b=V(a),V(b)
        side=out.cross(b-a).normalized()*half
        panel([a-side,b-side,b+out,a+out],light)
        panel([a+out,b+out,b+side,a+side],shade)

    box((0,0,.08),(58,36,.16),concrete)
    box((0,-17.81,5.57),(57.8,.22,11),inside)
    for s in SIDES:
        box((28.8*s,0,5.62),(.21,35.78,11),inside)
        box((28.96*s,0,.67),(.09,35.9,1.26),concrete)
        # Weathered cladding, service windows and sills.
        for i in range(36):
            y = -17.5+i
            box((28.945*s,y,6.17),(.10,.992,9.89),tint(wall,rng.randrange(-10,7)))
            for dy in (-.34,0,.34):
                fold((28.99*s,y+dy,1.22),(28.99*s,y+dy,11.1),X*(.048*s),.025)
            # Runoff around fasteners collects at the plinth and below window sills.
            if aging.random()<.5:
                w=aging.uniform(.072,.27)
                low=aging.uniform(5.7,7.63)
                x=29.011*s
                drip=[(x,y-w,7.94),(x,y,low),(x,y+w,7.94)]
                panel(drip if s>0 else drip[::-1],tint(apron,aging.randrange(3,22)))
        for j in range(7):
            y = j*5.18-15.54
            box((29.06*s,y,8.68),(.16,4.36,1.46),frame)
            for k in range(4):
                box((29.15*s,y+(k-1.5)*1.06,8.69),(.038,.986,1.32),tint(pane,rng.randrange(-9,10)))
            box((29.17*s,y,7.94),(.27,4.44,.08),zinc)
        for j in range(4):
            y = j*11.8-17.7
            pipe((s*29.16,y,.22),(s*29.16,y,11.12),.089,zinc)
            pipe((s*29.16,y,.22),(s*29.39,y,.105),.089,zinc)
            for k in range(4):
                box((s*29.13,y,1+k*3),(.24,.21,.071),frame)
            # Scupper box, offset elbow and vertical corrosion stripe.
            box((s*29.29,y,10.91),(.51,.6,.48),tint(frame,-12))
            box((s*29.3,y,11.12),(.54,.64,.072),zinc)
            box((s*29.04,y,1.62),(.032,.45,.72),tint(oxidation,9))
        # Low wall flashing and paired intake grilles beneath the clerestory.
        box((s*29.05,0,1.25),(.11,35.94,.14),trim)
        for y in (-12.6,-8.3,12.5):
            box((s*29.09,y,4.93),(.2,3.37,1.91),trim)
            box((s*29.20,y,4.93),(.04,3.15,1.74),soot)
            for k in range(6):
                z=4.21+.276*k
                panel([(s*29.22,y-1.57,z+.16),(s*29.22,y+1.57,z+.16),
                       (s*29.42,y+1.57,z),(s*29.42,y-1.57,z)][::-s],zinc)
    for i in range(58):
        x=i-28.5
        box((x,-17.98,5.72),(.996,.12,10.8),tint(wall,rng.randrange(-11,5)))
    finish('01 • Reinforced plinth, cladding and clerestory')
    pitch = .106
    for s in SIDES:
        span = V((1,0,-s*pitch)).normalized()
        normal = span.cross(Y)
        basis = (span,Y,normal)
        for j in range(18):
            y = j*2.05-17.425
            p = V((s*14.79,y,12.69))
            # Aged and recently replaced groups of standing-seam roof sheets.
            step=14 if (s<0 and 5<=j<=7) or (s>0 and j==13) else -9 if j in (0,17) else 0
            sheet=tint(roof,rng.randrange(-12,10)+step)
            box(p,(29.75,2.046,.16),sheet,basis)
            if reef:
                # The original tall folds alias to dark dots at reef camera
                # distances. Broader shallow caps of matching zinc retain the
                # standing seams and stop before the ridge and rooflights.
                for dy in (-.51,.51):
                    line=p+Y*dy+normal*.078
                    lightwell=abs(y+dy-6.*round((y+dy+15.)/6.)+15.)<1.93
                    runs=((1.69,6.04),(8.76,29.05)) if lightwell else ((1.69,29.05),)
                    for lo,hi in runs:
                        u,v=sorted(((s*lo-line.x)/span.x,(s*hi-line.x)/span.x))
                        fold(line+span*u,line+span*v,normal*.019,.096,
                             tint(sheet,6),tint(sheet,-6))
            else:
                for k in range(4):
                    line=p+Y*(k*.51-.87)+normal*.079
                    fold(line-span*14.87,line+span*14.87,normal*.078,.039)
            # Tapered stains follow the fall of the roof into the eaves.
            run=span*s
            edge=p+run*14.37+normal*(.091 if reef else .103)
            for k in range(2):
                c=edge+Y*(k-.5)
                length=aging.uniform(.6,4.6)
                patch=[c-Y*.48-run*length,c-Y*.46,
                       c+Y*.46,c+Y*.48-run*(length*.34)]
                colour=oxidation if aging.random()<.17 else tint(sheet,aging.randrange(-33,-16))
                panel(patch[::s],colour)
        # Open, shadowed box gutter under the roof edge. Brackets land on
        # the scuppers, with short folded lips to catch the specular line.
        box((29.41*s,0,10.97),(.42,37.1,.18),trim)
        box((29.41*s,0,11.065),(.36,37.08,.028),soot)
        box((29.61*s,0,11.08),(.068,37.1,.23),frame)
        box((29.61*s,0,11.21),(.094,37.1,.056),zinc)
        for y in (-17.7,-5.9,5.9,17.7):
            box((29.44*s,y,10.93),(.41,.13,.39),zinc)
        for k in range(6):
            y = k*6.-15.
            box((s*7.4,y,13.59),(2.42,3.62,.18),frame,basis)
            box((s*7.4,y,13.71),(2.19,3.34,.095),('abb6b4',.27,.21),basis)
            for i in range(4):
                box((s*7.4,y-1.17+i*.78,13.81),(2.22,.064,.068),zinc,basis)
        for d in SIDES:
            # Gables at both ends of the maintenance bay.
            panel([(0,d*17.95,14.26),(s*29.3,d*17.95,11.1),(0,d*17.95,11.1)][::s*d],wall)
            box((s*5.1,d*18.04,12.48),(7.2,.21,1.24),trim)
            box((s*5.1,d*18.16,12.48),(7.04,.042,1.06),soot)
            for k in range(4):
                box((s*5.1,d*18.24,12.08+.25*k),(7.1,.17,.079),frame)
            box((s*14.8,d*18.46,12.68),(29.85,.19,.42),trim,basis)
        for i in range(7):
            y = -17.65+i*5.87
            box((s*28.45,y,5.64),(.42,.37,10.95),frame)
            box((s*14.2,y,10.89),(28.56,.22,.24),frame)
            for k in range(9):
                x = 3.15*k
                pipe((s*x,y,10.9),(s*(x+1.58),y,14.22-pitch*(x+1.58)),.074,frame,6)
                pipe((s*(x+3.15),y,10.9),(s*(x+1.58),y,14.22-pitch*(x+1.58)),.074,frame,6)
    box((0,0,14.26),(.72,37.16,.18),frame)
    for y in (-13,-7,-1,5,11):
        box((0,y,14.59),(1.66,3.21,.67),soot)
        for h in range(3):
            box((0,y,14.34+.21*h),(1.94,3.35,.071),frame)
        if reef:
            # Dark, recessed ridge grilles interrupt the pale sheet roof.
            # Separate the hood lips from the flashing below each vent.
            for s in SIDES:
                span=V((1,0,-s*pitch)).normalized()
                box((1.08*s,y,14.26),(.91,3.89,.14),frame,(span,Y,span.cross(Y)))
            box((0,y,14.96),(2.2,3.61,.116),trim)
            for s in SIDES:
                box((.96*s,y,15.03),(.28,3.61,.05),zinc)
                box((0,y+1.66*s,15.03),(1.64,.29,.05),zinc)
            for k in (-1,0,1):
                box((0,y+.89*k,15.025),(1.64,.16,.042),frame)
        else:
            box((0,y,14.97),(2.2,3.61,.17),zinc)
    finish('02 • Standing seams, ridge vents and Warren trusses')
    box((0,17.844,10.59),(58,.37,1.19),trim)
    for s in SIDES:
        box((s*25.94,17.83,5.1),(6.12,.27,10.),wall)
        for k in range(2):
            x = s*(20.2+k*3.92)
            y = 18.06+k*.29
            box((x,y,5.08),(7.7,.15,9.85),('657b80',.58,.32))
            for j in range(26):
                u=x+(j-12.5)*.292
                fold((u,y+.074,.23),(u,y+.074,9.93),Y*.048,.028)
            # Weather-resistant kickplate and field of vision for ground crews.
            box((x,y+.103,.98),(7.49,.051,.83),tint(trim,14))
            box((x,y+.131,3.27),(6.39,.078,.74),trim)
            for m in range(4):
                box((x+(m-1.5)*1.53,y+.179,3.27),(1.39,.038,.54),tint(pane,m*4))
            for h in (.47,4.33,9.76):
                box((x,y+.145,h),(7.68,.061,.127),trim)
            for edge in SIDES:
                box((x+edge*3.78,y+.146,5.08),(.122,.079,9.78),frame)
        box((s*27.87,17.993,1.37),(1.31,.13,2.48),trim)
        box((s*27.87,18.076,1.37),(1.18,.09,2.28),frame)
        box((s*27.87,18.13,1.9),(.83,.048,.67),pane)
        for k in range(4):
            x=s*(16.64+3.7*k)
            pipe((x,18.79,.04),(x,18.79,1.04),.108,amber)
            pipe((x,18.79,.69),(x,18.79,.86),.111,soot)
        for j in range(5):
            x = s*(2+5.68*j)
            box((x,18.29,10.99),(.99,.68,.21),frame)
            box((x,18.36,10.872),(.84,.47,.044),white)
        for j in range(3):
            box((s*(20.16+j*2.1),-16.,1.27),(1.87,2.37,2.21),inside)
    finish('03 • Sliding doors, safety rails and bay lamps')

    # Recessed service annex, visible through the open door. Keep it inside
    # the surveyed envelope to preserve side-road and apron clearances.
    box((-11.6,-13.74,2.3),(13.8,7.72,4.28),tint(wall,-28))
    box((-11.6,-13.63,4.49),(14.08,8.17,.22),trim)
    box((-11.6,-9.29,3.57),(14.11,1.69,.18),frame)
    for x in (-17.8,-13.4,-9.,-5.2):
        box((x,-8.57,1.82),(.12,.12,3.32),frame)
        box((x,-8.57,.54),(.16,.16,.71),amber)
    for x in (-16.22,-14.53,-12.84,-11.15):
        box((x,-9.84,2.02),(1.62,.13,1.64),white)
        box((x,-9.76,2.02),(1.44,.046,1.44),pane)
    box((-7.39,-9.84,1.41),(2.36,.17,2.5),trim)
    box((-7.39,-9.73,1.36),(2.16,.07,2.37),zinc)
    box((-7.39,-9.67,1.98),(1.87,.06,.61),pane)
    for s in SIDES:
        box((s*12.11,6.1,.167),(.09,22.4,.012),amber)
    finish('04 • Recessed service office and covered walkway')


def floodlight():
    box((0,0,.28),(1,1,.6),concrete)
    box((0,0,.65),(.72,.72,.104),frame)
    pipe((0,0,.62),(0,0,16.4),.19,zinc,14,.074)
    for s in SIDES:
        for t in SIDES:
            pipe((.28*s,.28*t,.69),(.28*s,.28*t,.8),.037,frame,6)
        pipe((0,0,15.06),(0,s*1.03,15.97),.048,frame,8)
    for j in range(2):
        box((0,0,15.93+.68*j),(.14,2.54,.09),frame)
        for k in range(4):
            a = .41-j*.17
            basis = (V((cos(a),0,-sin(a))),Y,V((sin(a),0,cos(a))))
            p = V((.22,(k-1.5)*.62,15.96+.68*j))
            box(p,(.28,.594,.48),soot,basis)
            box(p+.15*basis[0],(.039,.54,.398),white,basis)
            for i in range(3):
                box(p+.181*basis[0]+(i-1)*.122*basis[2],(.025,.508,.093),zinc,basis)
    finish('Apron • Tapered mast with twin banks')


def windsock():
    pipe((0,0,-.09),(0,0,.25),.41,concrete,16)
    for i in range(10):
        pipe((0,0,.25+i*.586),(0,0,.25+(i+1)*.586),.052,orange if i%2 else white)
    pipe((0,0,5.45),(.65,0,5.6),.028,frame)
    pipe((0,0,6.01),(.65,0,6.42),.028,frame)
    def cloth(t):
        r = .42-.245*t
        return ring((.65+t*3.6,.14*t*t,6.01-.64*t*t),Y*r,Z*r,20)
    for i in range(5):
        loft([cloth((i+j/4)/5) for j in range(5)],orange if i%2==0 else white,caps=False)
    finish('Windsock • Segmented fabric and pivot')


def edge_light():
    pipe((0,0,-.04),(0,0,.057),.155,concrete,20)
    pipe((0,0,.057),(0,0,.26),.046,amber)
    pipe((0,0,.26),(0,0,.32),.092,frame,16,.083)
    pipe((0,0,.32),(0,0,.43),.077,lamp,16,.052)
    pipe((0,0,.43),(0,0,.44),.054,zinc,16)
    finish('Edge • Frangible fitting')



def transport():
    """A parked fictional high-wing twin turboprop with gear down and props stopped."""
    skin = ('a0a7aa',.49,.25)
    belly = ('848c8e',.58,.22)
    graphite = ('343b3f',.36,.25)
    glass = ('30434f',.12,.49)
    tyre = ('252627',.83,.025)
    seam = ('5d666a',.48,.31)
    chromed = ('c2c7c7',.21,.79)
    stations = [
        (-16.5,5.62,.064,.10),(-16.,5.58,.21,.29),(-14.,5.4,.42,.62),
        (-11.,4.98,.91,1.08),(-8.3,4.46,1.48,1.56),(-6.7,4.01,1.85,1.98),
        (-5.5,3.75,2.0,2.19),(-4.7,3.69,2.04,2.25),(8.,3.69,2.04,2.25),
        (10.5,3.66,2.01,2.23),(11.9,3.63,1.92,2.08),(12.7,3.53,1.75,1.88),
        (13.4,3.39,1.53,1.61),(14.1,3.23,1.32,1.32),(14.4,3.18,1.24,1.20),
        (15.4,3.17,.95,.9),(16.,3.16,.64,.59),(16.38,3.18,.33,.305),(16.5,3.18,.06,.062)]
    def section(x):
        for a,b in zip(stations,stations[1:]):
            if a[0]<=x<=b[0]:
                t=(x-a[0])/(b[0]-a[0])
                return tuple(i+t*(j-i) for i,j in zip(a[1:],b[1:]))
        raise ValueError(x)
    def fuselage(x,a,lift=0):
        z,ry,rz=section(x)
        return V((x,(ry+lift)*sin(a),z+(rz+lift)*cos(a)))
    def barrel(x,offset=0):
        z,ry,rz=section(x)
        return ring((x,0,z),Y*(ry+offset),Z*(rz+offset),48)
    loft([barrel(x[0]) for x in stations[:-4]],skin)
    loft([barrel(x[0]) for x in stations[-5:]],('515b61',.59,.16))
    for x in (-11.,-8.3,-6.7,-4.7,-2.2,.3,2.8,5.3,7.8,10.5,14.4):
        loft([barrel(x-.012,.008),barrel(x+.012,.008)],belly,True,False)
    def surface(x0,x1,a0,a1,mat,depth=.02):
        # Subdivide the glazing along both curvature directions to follow the nose.
        nx = 5
        na = 6
        for i in range(nx):
            for j in range(na):
                pts = []
                for ii,jj in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]:
                    a = a0+(a1-a0)*jj/na
                    x = x0+(x1-x0)*ii/nx
                    pts.append(fuselage(x,a,depth))
                panel(pts if a1>a0 else list(reversed(pts)),mat)
    for side in SIDES:
        for a,b,x0,x1 in [(.022,.37,12.4,13.64),(.402,.72,12.24,13.52),
                            (.754,1.03,12.03,13.29),(1.06,1.31,11.69,13.01)]:
            surface(x0,x1,a*side,b*side,glass,.035)
        for x in (-4.34,5.8,8.56):
            surface(x-.21,x+.21,1.34*side,1.62*side,graphite,.025)
            surface(x-.16,x+.16,1.37*side,1.59*side,glass,.044)
        for x in (-3.09,9.79):
            surface(x-.59,x+.59,1.16*side,2.11*side,seam,.018)
            surface(x-.554,x+.554,1.18*side,2.09*side,skin,.036)
            surface(x-.205,x+.205,1.27*side,1.52*side,glass,.051)
            surface(x-.38,x-.17,1.71*side,1.74*side,graphite,.051)
        # Recessed cargo tie-downs, safety outline aft of the nacelle and belly fairing.
        for x in (-4.45,-3.6,-2.61,-1.55,-.42,.61,1.76,2.77,3.79,4.83,6.11,7.17,8.25):
            pipe(fuselage(x,side*1.93,.004),fuselage(x,side*1.93,.024),.042,seam,8)
        surface(4.71,4.79,side*.81,side*2.23,('aa613f',.64,.19),.02)
        for k in range(14):
            x=4.9+.083*k
            surface(x,x+.044,side*1.013,side*1.17,frame,.017)
        for x in (-3.87,2.02,7.23):
            box(fuselage(x,side*2.31,.026),(.35,.056,.063),graphite)
    for x in (5.1,6.5,10.2):
        box((x,0,6.06),(.49,.044,.39),frame)
    finish('01 • Pressure hull, deck glazing and access hatches')

    def foil(stations,side,mat):
        def rib(s,center,chord,z,depth):
            # X by -Z gives +Y. Reverse strips for the opposite wing.
            return [V((center+chord*cos(t)*.5,s*side,
                       z-depth*sin(t)*(.99+.39*cos(t))))
                    for t in [tau*i/24 for i in range(24)]]
        ribs = [rib(*row) for row in stations]
        loft(ribs if side>0 else list(reversed(ribs)),mat)
    for side in SIDES:
        foil([(0,.38,6.3,5.63,.687),(5.9,.35,5.91,5.58,.613),
              (10.9,.2,4.61,5.52,.49),(18.7,-.2,2.14,5.39,.181),
              (19.43,-.24,1.76,5.38,.13),(19.5,-.24,1.62,5.38,.07)],side,skin)
        foil([(0,-13.27,3.82,6.21,.39),(2.,-13.72,3.26,6.41,.27),
              (6.28,-14.66,1.86,6.84,.154),(6.48,-14.73,1.68,6.87,.11)],side,skin)
        for y in (3.46,5.04,8.55,11.26,14.01,15.84):
            chord = 5.8-max(0.,y-6.)*.27
            x=.35-max(0.,y-6.)*.04
            z=5.6-y*.015
            p=V((x-chord*.31,side*y,z-.24))
            loft([ring(p+X*d,Y*r,Z*r,12) for d,r in
                  [(-1.65,.017),(-1.11,.118),(-.39,.17),(.52,.17),(.78,.05)]],belly)
        for a,b in [((3.48,2,5.63),(3.29,5.92,5.58)),
                    ((3.29,5.92,5.58),(2.5,10.9,5.52)),
                    ((2.5,10.9,5.52),(.87,18.68,5.39))]:
            pipe((a[0],a[1]*side,a[2]),(b[0],b[1]*side,b[2]),.063,graphite)
        box((.28,side*19.47,5.38),(.26,.141,.103),('226557',.2,.15) if side>0 else ('a02b25',.2,.15))
    # Swept tail with a dark cap and separate rudder line.
    loft([ring((x,0,z),X*r,Y*width,20) for x,z,r,width in [
        (-10.76,5.77,4.68,.45),(-12.45,7.01,3.02,.33),(-14.15,10.73,1.77,.158),
        (-14.2,11.,1.61,.108)]],skin)
    pipe((-15.83,0,11.),(-12.61,0,11.),.095,graphite)
    for side in SIDES:
        pipe((-14.22,.27*side,6.79),(-15.25,.142*side,10.88),.035,frame,6)
        # Two-tone tail cap and navigation light.
        pipe((-15.44,.144*side,10.39),(-12.76,.144*side,10.39),.09,frame,6)
        pipe((-15.32,.163*side,10.11),(-12.77,.163*side,10.11),.046,white,6)
        def upper(y,a):
            rows=[(0,.38,6.3,5.63,.687),(5.9,.35,5.91,5.58,.613),(10.9,.2,4.61,5.52,.49),
                  (18.7,-.2,2.14,5.39,.181),(19.43,-.24,1.76,5.38,.13)]
            for lo,hi in zip(rows,rows[1:]):
                if lo[0] <= y <= hi[0]:
                    t=(y-lo[0])/(hi[0]-lo[0])
                    _,c,w,h,d=(i+(j-i)*t for i,j in zip(lo,hi))
                    return V((c+w*cos(a)*.5,y*side,h+d*sin(a)*(.99+.39*cos(a))+.016))
            raise ValueError(y)
        for y0,y1 in [(2.,5.9),(5.9,10.9),(10.9,18.7)]:
            for a in (.82,2.18,2.47):
                pipe(upper(y0,a),upper(y1,a),.018,seam,5)
        for y in (3.31,5.29,7.28,9.27,11.26,13.25,15.24,17.23):
            for i in range(8):
                a=.49+i*.27
                pipe(upper(y,a),upper(y,a+.27),.014,belly,4)
        for y in (4.28,8.28,12.3):
            a = upper(y,1.39)
            pipe(a-Z*.014,a+Z*.021,.168,frame,14)
            pipe(a+Z*.021,a+Z*.027,.139,tint(skin,-9),14)
    finish('02 • High wing, flap fairings and tailplane')

    for side in SIDES:
        center = V((0,6.14*side,4.95))
        def nacelle(table,mat):
            loft([ring(center+X*x+Z*dz,Y*r,Z*r,28) for x,dz,r in table],mat)
        nacelle([(-2.7,.15,.33),(-1.7,.09,.68),(.5,.12,.84),(3.56,.04,.89),(4.04,0,.815)],skin)
        nacelle([(4.03,0,.822),(4.31,0,.77),(4.38,0,.694)],belly)
        nacelle([(4.389,0,.624),(4.416,0,.62)],soot)
        nacelle([(4.41,0,.43),(4.67,0,.463),(4.87,0,.455),(5.19,0,.34),
                 (5.39,0,.19),(5.48,0,.04)],graphite)
        pipe(center+V((-.78,0,-.56)),center+V((-1.86,0,-.70)),.3,graphite,20,.26)
        pipe(center+V((-1.86,0,-.70)),center+V((-1.89,0,-.70)),.203,tyre,20)
        for i in range(6):
            a = i*pi/3+.26*side
            radial = Y*cos(a)+Z*sin(a)
            span = radial.cross(X)
            def blade(r,offset,w,t):
                return ring(center+4.75*X+r*radial+span*offset,
                            X*t + span*w*.31,span*w-X*t*.27,8)
            loft([blade(r,d,w,t) for r,d,w,t in [
                (.39,0,.115,.113),(.8,.01,.194,.103),(1.39,.055,.236,.086),
                (1.96,.17,.174,.042),(2.07,.21,.141,.039)]],soot)
            loft([blade(2.07,.21,.141,.039),blade(2.18,.27,.095,.026)],white)
    finish('03 • Geared nacelles and feathered six-blade propellers')

    def wheel(p,r,width):
        loft([ring(p+Y*width*t,X*r*f,-Z*r*f,20) for t,f in
             [(-.53,.56),(-.5,.78),(-.39,.967),(-.25,1),(.25,1),(.39,.967),(.5,.78),(.53,.56)]],tyre)
        pipe(p-Y*.56*width,p+Y*.56*width,r*.63,belly,20)
        pipe(p-Y*.61*width,p+Y*.61*width,r*.49,chromed,16)
        pipe(p-Y*.69*width,p+Y*.69*width,r*.27,frame,16)

    for side in SIDES:
        loft([ring((x,side*1.96,z),Y*r,Z*r,20) for x,z,r in [
            (-5.4,2.35,.1),(-4.21,2.11,.53),(-3.,2.12,.71),(.87,2.12,.68),(2.16,2.29,.33),
            (2.92,2.32,.087)]],belly)
        for x in (-2.89,-1.47,.01):
            pipe((x,side*2.07,.57),(x,side*2.07,1.86),.129,chromed,12)
            pipe((x,side*2.07,.57),(x+.58,side*1.97,1.69),.082,frame,10)
            for delta in (-.27,.27):
                wheel(V((x,side*(2.07+delta),.54)),.54,.34)
        wheel(V((11.53,.23*side,.417)),.417,.318)
        box((11.31,.56*side,1.42),(1.61,.064,.62),belly)
    pipe((11.53,0,.4),(11.84,0,2.13),.105,chromed,12)
    pipe((11.69,0,1.04),(10.77,0,1.76),.076,frame)
    pipe((11.53,-.39,.417),(11.53,.39,.417),.093,frame)
    finish('04 • Gear sponsons, oleos and bogie wheels')



def palm():
    bark = ('756954',.92,.01)
    detail = Random('coconut rachis')
    def trunk(t):
        return V((.71*t*t+.43*sin(4.*t),-.46*t*t,9.53*t))
    for i in range(47):
        a,b = (i-1)/46,i/46
        p,q = trunk(a),trunk(b)
        r = .147+.075*(1-a)+.15*max(0.,1.-a*7.)
        loft([ring(p,X*r,Y*r,10),ring(p.lerp(q,.21),X*r*.94,Y*r*.94,10),
              ring(q,X*r*.965,Y*r*.965,10)],tint(bark,rng.randrange(-22,16)),caps=False)
    finish('01 • Leaning trunk with ring scars')
    for k in range(22):
        a = k*2.4 + rng.uniform(-.19,.19)
        u,v = V((cos(a),sin(a),0)), V((-sin(a),cos(a),0))
        t = k/21
        p = trunk(.975+t*.022)
        reach = 2.1+2.31*sin(t*pi*.87)
        arch = 1.55+3.22*t
        droop = 4.33-2.69*t
        def frond(d):
            return p+u*(reach*d)+Z*(arch*d-droop*d*d)+v*.19*sin(d*4.)
        stem = tint(('7c7c3b',.85,.01),rng.randrange(-13,8))
        # Elder fronds wilt and desiccate. Young leaves unfurl light green.
        tone = '536939' if t<.77 else '637942'
        leaf = tint((tone,.88,.01),rng.randrange(-21,14)) if k>2 else bark
        loft([ring(frond(j/10),v*(.073-.006*j),Z*(.044-.0039*j),5)
              for j in range(11)],stem,caps=False)
        # Paired tapered leaflets with individual tips, folds and gaps.
        for side in SIDES:
            for j in range(22):
                d = .077+(.824/22)*(j+rng.uniform(-.24,.24))
                w = rng.uniform(.56,.85)*sin(d*pi)**.67
                tip = frond(d)+v*(side*w)+u*(.47+.19*d)-Z*(.12+w*rng.uniform(.27,.86))
                # The central rib keeps the blade in an arch before gravity
                # lowers the last third. Twist each pair independently.
                mid = frond(d).lerp(tip,.52)+Z*detail.uniform(.081,.19)
                q = frond(d+.037)
                r = frond(d)
                roll = detail.uniform(-.46,.46)
                fold = u*cos(roll)+Z*sin(roll)
                pts = [r,q,mid+fold*.079,tip,mid-fold*.058]
                leaf_tint = tint(leaf,rng.randrange(-14,16))
                for part,tri in enumerate(((0,1,4),(1,2,4),(2,3,4))):
                    panel([pts[i] for i in (tri if side>0 else reversed(tri))],
                          tint(leaf_tint,(-11,-3,5)[part]))
    finish('02 • Fronds in multiple stages of growth')
    # Older leaf bases fold back under the crown. Two hanging bunches
    # interrupt the straight shaft below the lowest live fronds.
    for k in range(13):
        angle = k*2.4
        u,v = V((cos(angle),sin(angle),0)),V((-sin(angle),cos(angle),0))
        start = trunk(.9+.06*k/12)+u*.108
        bend = start+u*.24+Z*.24
        tip = bend+u*.16-Z*detail.uniform(.33,.86)
        panel([start-v*.13,bend-v*.095,tip,bend+v*.076,start+v*.13],
              tint(('83653f',.97,.0),detail.randrange(-17,13)))
    for k in range(2):
        angle = k*2.57
        u,v = V((cos(angle),sin(angle),0)),V((-sin(angle),cos(angle),0))
        neck = trunk(.974)+u*.31-Z*.17
        pipe(trunk(.974),neck,.043,('776139',.89,.0),5,.021)
        for j in range(6):
            center = neck+(u*cos(j*2.4)+v*sin(j*2.4))*.16-Z*(.12+j*.062)
            loft([ring(center+Z*z,X*r,Y*r,6) for z,r in
                  ((-.141,.057),(-.028,.129),(.079,.107),(.143,.036))],
                 tint(('71773c',.81,.0),detail.randrange(-15,12)))
    finish('03 • Folded leaf bases and fruit')


def grove():
    # Low-cost group for the distant treeline. Irregular crowns have their
    # own downward falloff so the lower levels stay in self-shadow.
    species = ('4a6446','345442','54623c','36513a')
    for i in range(11):
        x,y = (i%4-1.5)*6.25+rng.uniform(-1.,1.), (i//4-1)*8.+rng.uniform(-1.,1.)
        h = rng.uniform(5.,9.3)
        pipe((x,y,-.7),(x+.32,y,h),.28,('544b37',.88,0.),6,.12)
        for j in range(3):
            a = rng.uniform(-.42,.42)+j*tau/3
            center = V((x+1.75*cos(a),y+1.75*sin(a),h+rng.uniform(-2.,.96)))
            r = rng.uniform(2.34,4.09)
            base = tint((species[i%4],.95,0.),rng.randrange(-15,19))
            pipe((x+.2,y,h*.56),center,.127,('554a33',.94,.01),5,.055)
            last = None
            for k,(z,radius) in enumerate([(-.69,.21),(-.29,.89),(.28,1.),(.72,.36)]):
                this = []
                for q in range(7):
                    theta = tau*(q+rng.uniform(-.16,.16))/7
                    magnitude = radius*rng.uniform(.77,1.27)
                    this.append(center+r*V((cos(theta)*magnitude,sin(theta)*magnitude,z+rng.uniform(-.24,.24))))
                if last:
                    loft([last,this],tint(base,-35+k*11),caps=False)
                else:
                    panel(list(reversed(this)),tint(base,-25))
                last = this
            panel(last,tint(base,12))
            for q in range(16):
                # Open irregular foliage around the silhouette of the canopy.
                theta = tau*(q+rng.random())/16
                side = V((-sin(theta),cos(theta),0))
                u = V((cos(theta),sin(theta),0))
                elev = rng.uniform(-.24,1.28)
                radial = u*cos(elev)+Z*sin(elev)
                tip = center+r*radial*rng.uniform(.98,1.28)
                fork = center+r*radial*.51
                mid = fork.lerp(tip,.61)+Z*r*.13
                left,right = mid-side*r*.26,mid+side*r*.27
                paint = tint(base,rng.randrange(-21,16))
                # Fold a side shoot back toward the wood, leaving an
                # irregular notch between adjacent groups of leaflets.
                panel([fork,left,tip,mid],paint)
                panel([fork,mid,right],tint(paint,-8))
                panel([mid,tip.lerp(right,.44),right],tint(paint,7))
    finish('Coastal foothills • Broken canopy')


def reef_hangar():
    # Carry the original layout and weathering into the coastal variant.
    rng.seed('hangar')
    hangar(reef=True)


def build():
    from bake import export
    OUT.mkdir(parents=True,exist_ok=True)
    models = [palm,grove,transport,hangar,reef_hangar,floodlight,windsock,edge_light]
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    unknown = set(args) - {fn.__name__ for fn in models}
    if unknown:
        raise ValueError('No model named ' + ', '.join(sorted(unknown)))
    for fn in models:
        if args and fn.__name__ not in args:
            continue
        rng.seed(fn.__name__)
        palette.clear()
        file = HERE / (fn.__name__+'.blend')
        if '--bake' in sys.argv:
            bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False)
        else:
            bpy.ops.wm.read_factory_settings(use_empty=True)
            bpy.context.scene.unit_settings.system = 'METRIC'
            fn()
            if '--blend' in sys.argv:
                bpy.context.preferences.filepaths.save_version = 0
                bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
        export(OUT / (fn.__name__+'.wfr'))


if __name__ == '__main__':
    build()
