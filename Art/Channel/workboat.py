"""BARRIER tenders. Run with bpy 5.3: python -B workboat.py [--preview].
Two stern arrangements on one 18 m steel hull, waterline origin, bow +X.
"""
from math import sin, cos, pi, tau
from pathlib import Path
import sys
import bpy
from mathutils import Vector as V

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'Scarborough'))
import trawler as ship
from trawler import face, finish, box, drum, rod, rect, loft, SIDES

COLORS=dict(side='30465c',deck='8a949a',inner='3b5267',white='e4e6e2',roof='b4b8b3',
            glass='18222b',dark='25282b',cream='cfcfc2',stack='2c2e30',boot='15171a',
            anti='6a2620',rope='b8a77a',tyre='1a1b1d',spheres='111214',frame='b9bdb7',
            rail='5a6066',crate='3c78a8',barrel='b5372c',rim='7f271f',ring='c95325')


def sheer(x):
    return 1.5+max(0,x/9)**2.4


def half(x):
    b=max(0,(x-1.44)/7.56)
    a=max(0,(-x-6.84)/2.16)
    return max(.12,2.7*max(0,1-b**1.8)**.85*(1-.14*a*a))


def shell(x,z,s):
    b=max(0,(x-1.44)/7.56)
    a=max(0,(-x-6.84)/2.16)
    t=min(1,z/sheer(x))
    wl=max(.1,half(x)*.97*(1-.45*b**1.4)*(1-.12*a))
    return (x+(.3*a*a-1.6*b*b)*min(1.3,1-t),
            s*(wl+(half(x)-wl)*max(0,t)**1.5),z)


def hull():
    stations=[-9+i*.3 for i in range(61)]
    for s in SIDES:
        for x,X in zip(stations,stations[1:]):
            z,Z=sheer(x),sheer(X)
            for lo,hi,mat in [(-.9,0,'anti'),(0,.3,'boot'),(.3,.83,'side'),
                              (.83,1.3,'side'),(1.3,z,'side'),(z,z+.6,'side')]:
                H=Z+hi-z if hi>=z else hi
                L=Z if lo==z else lo
                face([shell(x,lo,s),shell(X,L,s),shell(X,H,s),shell(x,hi,s)][::-s],mat)
            y,Y=(half(x)-.06)*s,(half(X)-.06)*s
            face([(x,y,z),(X,Y,Z),(X,Y,Z+.6),(x,y,z+.6)][::s],'inner')
            face([(x,y,z+.6),(X,Y,Z+.6),shell(X,Z+.6,s),shell(x,z+.6,s)][::s],'side')
            if s>0:face([(x,-y,z),(X,-Y,Z),(X,Y,Z),(x,y,z)],'deck')
        x=9*s
        for lo,hi,mat in [(-.9,0,'anti'),(0,.3,'boot'),(.3,sheer(x),'side'),(sheer(x),sheer(x)+.6,'side')]:
            face([shell(x,lo,-1),shell(x,lo,1),shell(x,hi,1),shell(x,hi,-1)][::s],mat)
        for i in range(14):
            x=-8.82+i*1.25
            box(x,s*(half(x)-.1),sheer(x),.084,.104,.58,'inner')
    finish('01 | Steel hull and bulwarks')
    for s in SIDES:
        for i in range(4):
            x=-5.05+i*3.2
            k=len(ship.verts)
            for j in range(20):
                a=tau*j/20
                for l in range(8):
                    b=tau*l/8
                    r=.305+.095*cos(b)
                    X,Y,Z=shell(x+r*sin(a),.945+r*cos(a),s)
                    ship.verts.append((X,s*min(2.7486,abs(Y)+.057+.082*sin(b)),Z))
            for j in range(20):
                for l in range(8):
                    f=k+j*8; g=k+(j+1)%20*8
                    ship.faces.append((f+l,g+l,g+(l+1)%8,f+(l+1)%8)[::s])
                    ship.tags.append('tyre')
    finish('02 | Pneumatic fenders',True)
    for s in SIDES:
        for i in range(4):
            x=-5.05+i*3.2
            rod(shell(x,1.3,s),(x,s*(half(x)-.025),sheer(x)+.6),.027,'tyre',5)
    finish('03 | Hangers')


def cabin():
    loft(rect(2.9,0,1.5,5,3.8,.4),rect(2.75,0,3.8,4.3,3.4,.4),'white','roof')
    box(2.8,0,3.76,4.56,3.84,.16,'white',.4,'roof')
    # Front panes follow the lean of the pilothouse.
    for j in range(4):
        y=(j-1.5)*.644
        face([(5.15,y-.286,2.7),(5.15,y+.286,2.7),(5.01,y+.286,3.35),(5.01,y-.286,3.35)],'glass')
        rod((5.037,y-.21,3.34),(5.174,y+.11,2.75),.013,'dark',4)
    for s in SIDES:
        for j in range(4):
            x=2.19+j*.668
            face([(x-.29,s*1.806,2.7),(x+.29,s*1.806,2.7),
                  (x+.29,s*1.75,3.35),(x-.29,s*1.75,3.35)][::-s],'glass')
        box(2.92,s*1.87,1.76,4.7,.12,.12,'side')
        box(1.36,s*1.86,1.64,.87,.149,1.82,'roof')
        box(1.36,s*1.94,1.72,.76,.036,1.68,'white')
        box(1.36,s*1.97,2.72,.53,.038,.54,'glass')
        box(1.64,s*2.005,2.51,.144,.071,.043,'dark')
        for j in range(24):
            def at(k):return (3.81+.335*cos(tau*k/24),s*1.9,2.318+.335*sin(tau*k/24))
            rod(at(j),at(j+1),.067,'cream' if j%6==0 else 'ring',8)
        for x in [1,2.82,4.64]:drum(x,s*1.8,3.92,.035,.92,'white',6)
        for z in [4.37,4.84]:rod((1,s*1.8,z),(4.64,s*1.8,z),.032,'white')
        box(.534,s*1.02,2.69,.12,.61,.61,'glass')
    box(.43,0,1.61,.14,1.0,1.97,'roof')
    box(.35,0,1.68,.065,.88,1.83,'white')
    box(.305,0,2.65,.045,.62,.72,'glass')
    box(.27,.33,2.45,.083,.18,.046,'dark')
    drum(2.2,0,3.8,.09,2.8,'white',12,.045)
    rod((2.2,-.8,5.984),(2.2,.8,5.984),.08,'white',8)
    box(2.5,0,5.34,.3,1.1,.35,'white')
    drum(.9,-1.2,3.8,.16,1.1,'stack',12)
    drum(.9,-1.2,4.78,.179,.05,'dark',12)
    drum(6.9,0,sheer(6.9),.16,.7,'dark',10)
    box(7.6,0,sheer(7.6),.7,1,.4,'dark',.07)
    box(3.6,.57,3.92,1.14,1.26,.24,'roof',.08)
    box(3.6,.57,4.16,.94,1.06,.016,'dark')
    for j in range(9):box(3.6,.1+.115*j,4.174,1.04,.054,.038,'roof')
    finish('04 | Glazed pilothouse and access')


def routine():
    drum(-2.2,0,1.5,.2,1,'dark',12)
    box(-2.2,0,2.2,.3,1.4,.25,'dark')
    box(-6.6,1.3,1.5,1.3,1,.7,'crate',.05)
    for x in [-7.11,-6.09]:box(x,1.3,1.57,.072,1.038,.661,'crate')
    for j in range(6):box(-6.6,.88+j*.167,2.2,1.27,.14,.024,'crate')
    drum(-4,1.6,1.5,.3,.9,'barrel',20)
    for z in [1.56,1.83,2.09,2.36]:drum(-4,1.6,z,.323,.038,'rim',20)
    drum(-4,1.6,2.4,.265,.044,'barrel',20)
    drum(-4.14,1.6,2.444,.071,.025,'dark')
    for j in range(90):
        def rope(k):
            a=tau*k/18; r=.205+.0069*k
            return (-5.4+r*cos(a),-.8+r*sin(a),1.56+.001*k)
        rod(rope(j),rope(j+1),.061,'rope',5)
    finish('05 | Clear stern, crate and coiled line')


def loaded():
    for s in SIDES:
        y=s*.95
        box(-5.2,y,2,6.6,1.5,.18,'frame')
        for i in SIDES:
            box(-5.2,y+i*.62,2,6.6,.1,.5,'rail')
            for x in [-8.27,-5.17,-2.16]:box(x,y+i*.62,1.5,.13,.13,.5,'rail')
    box(-8.7,0,1.8,.5,3.6,.5,'rail')
    drum(-1.4,2,1.5,.1,2.2,'dark',6)
    rod((-1.4,2,3.7),(-3,1,4.1),.08,'dark',6)
    finish('05 | Stern racks and transom')
    for y in [-.95,.95]:
        for x in [-3.2,-5.1,-7.0]:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=.62,location=(x,y,2.8))
            ob=bpy.context.object
            ob.name='06 | Sphere'
            mesh=ob.data
            mesh.shade_smooth()
            mat=bpy.data.materials['spheres']
            mesh.materials.append(mat)
            attr=mesh.color_attributes.new(name='Color',domain='CORNER',type='FLOAT_COLOR')
            for j,loop in enumerate(mesh.loops):
                z=mesh.vertices[loop.vertex_index].co.z
                attr.data[j].color=(*(c*(1+.3*z) for c in mat.diffuse_color[:3]),1)


def build(rack):
    ship.PAINT=COLORS
    ship.setup()
    hull()
    cabin()
    loaded() if rack else routine()
    ship.presentation()
    s=bpy.context.scene
    cam=s.camera
    cam.location=(-12,-33,25)
    cam.rotation_euler=(V((0,0,2.3))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=21
    name='WorkboatSpheres' if rack else 'Workboat'
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
    if '--preview' in sys.argv:
        bpy.ops.mesh.primitive_plane_add(size=500)
        m=bpy.data.materials.new('Preview only')
        m.use_nodes=True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.018,.088,.155,1)
        bpy.context.object.data.materials.append(m)
        s.render.filepath=str(ROOT/(name+'.jpg'))
        s.render.image_settings.file_format='JPEG'
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    for option in (False,True):build(option)
