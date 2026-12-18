"""Generate the Fiery Cross recognition models with Blender bpy and optional --preview.
Then run export_radars.py. All dimensions below are in the original scene's X, up, Z axes.
"""
from math import sin, cos, tau, hypot
from pathlib import Path
import random
import sys

import bpy
import bmesh
from mathutils import Vector as V

sys.dont_write_bytecode = True
root = Path(__file__).resolve().parent
sys.path.insert(0, str(root))
from export_radars import palette

bpy.context.preferences.filepaths.save_version = 0
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
sides = (-1,1)
parts = {}
rng = random.Random(21)


def finish(name, offset):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system='METRIC'
    materials = {}
    for key,(hexcolor,_,_) in palette.items():
        mat=bpy.data.materials.new(key)
        def linear(c):
            return ((c/255+.055)/1.055)**2.4
        mat.diffuse_color=(*[linear(c) for c in bytes.fromhex(hexcolor)],1)
        mat.metallic=.47 if key in ('steel','duct','hub','stack') else .07
        mat.roughness=.81 if key in ('spoil','tyre','trench') else .56
        mat.use_nodes=True
        shader=mat.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value=mat.diffuse_color
        shader.inputs['Metallic'].default_value=mat.metallic
        shader.inputs['Roughness'].default_value=mat.roughness
        materials[key]=mat
    for group,(verts,faces,colors) in parts.items():
        data=bpy.data.meshes.new(group)
        data.from_pydata([(x,-z,y+offset) for x,y,z in verts],[],faces)
        keys=list(dict.fromkeys(colors))
        for key in keys:
            data.materials.append(materials[key])
        for face,key in zip(data.polygons,colors):
            face.material_index=keys.index(key)
        bm=bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        assert all(e.is_manifold for e in bm.edges)
        bm.to_mesh(data)
        bm.free()
        tint=data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
        for p in data.polygons:
            color=data.materials[p.material_index].diffuse_color
            for i in p.loop_indices:
                tint.data[i].color=color
        data.update()
        scene.collection.objects.link(bpy.data.objects.new(group,data))
    parts.clear()
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')),compress=True)


def loft(m, rings):
    verts,faces,colors=parts.setdefault(group,([],[],[]))
    n=len(rings[0])
    first=len(verts)
    for layer,row in enumerate(rings):
        assert n==len(row)
        i=len(verts)
        verts.extend(row)
        if layer:
            for j in range(n):
                a,b=i+j,i+(j+1)%n
                faces.append((a,b,b-n,a-n))
                colors.append(m)
    faces.extend([tuple(range(first,first+n)),tuple(range(i,i+n))])
    colors.extend([m,m])


def box(m,center,l,h,w,axes=(X,Y,Z)):
    u,v,d=axes
    loft(m,[[V(center)+u*i*l/2+v*j*h/2+d*k*w/2 for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
            for k in sides])


def pipe(m,a,b,r,n=10,end=None):
    d=(V(b)-V(a)).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    loft(m,[[V(p)+(u*cos(j*tau/n)+v*sin(j*tau/n))*t for j in range(n)]
            for p,t in ((a,r),(b,end or r))])


def post(m,x,y,z,h,r,n=12,end=None):
    pipe(m,(x,y,z),(x,y+h,z),r,n,end)


def camouflage(cx,cy,cz,l,h,w):
    # Staggered blocks of lacquer on all four sides and roof.
    box('olive',(cx,cy,cz),l,h,w)
    for u,v,d,a,b,c in [(X,Y,Z,l,h,w),(Z,Y,X,w,h,l),(X,Z,Y,l,w,h)]:
        for side in sides:
            if d==Y and side<0:
                continue
            nx,ny=max(1,round(a/.38)),max(1,round(b/.38))
            for j in range(ny):
                i=0
                while i<nx:
                    count=min(nx-i,rng.choice((1,1,2,3)))
                    color=rng.choice(('olive','olive','olive','pine','pine','sand','peat'))
                    p=V((cx,cy,cz))+d*side*c*.5+u*a*((i+count*.5)/nx-.5)+v*b*((j+.5)/ny-.5)
                    if color!='olive':
                        box(color,p,count*a/nx,b/ny,.006,(u,v,d))
                    i+=count


group='01  Carriage • triple axles'
camouflage(0,1.2,0,11.993,.4,2.9)
box('steel',(0,.9,0),11.4,.24,1)
for x in (-2.75,-4.05,-5.35):
    pipe('steel',(x,.55,-1.2),(x,.55,1.2),.12)
    for s in sides:
        c=V((x,.55,1.2*s))
        loft('tyre',[[c+Z*d*s+(X*cos(j*tau/24)+Y*sin(j*tau/24))*r for j in range(24)]
                     for d,r in [(-.2,.47),(-.15,.55),(.15,.55),(.2,.47)]])
        for d in (-.1,0,.1):
            pipe('tyre',c+Z*(d-.025),c+Z*(d+.025),.55,20)
        pipe('hub',c+Z*.198*s,c+Z*.228*s,.292,16,.265)
        pipe('steel',c+Z*.22*s,c+Z*.249*s,.17,16)
        for k in range(8):
            p=c+Z*.222*s+(X*cos(k*tau/8)+Y*sin(k*tau/8))*.21
            pipe('pad',p,p+Z*.018*s,.024,6)
for s in sides:
    post('steel',5.2,.07,s*1.1,1.04,.1)
    box('steel',(5.2,.04,s*1.1),.37,.08,.36)

group='02  Cabin • AC and service steps'
camouflage(3.8,2.65,0,4.39,2.5,2.9)
camouflage(-5.2,1.95,0,1.59,1.1,2.6)
for s in sides:
    for x in (1.67,3.09,4.23,5.93):
        box('frame',(x,2.65,s*1.458),.077,2.48,.028)
    for y in (1.47,3.83):
        box('frame',(3.8,y,s*1.455),4.36,.067,.041)
    box('steel',(-5.2,1.96,s*1.31),1.35,.84,.06)
    for j in range(7):
        box('frame',(-5.2,1.62+.11*j,s*1.35),1.25,.054,.075)
box('steel',(3.65,2.45,1.48),.91,1.92,.055)
box('frame',(3.65,2.45,1.518),.79,1.78,.03)
box('pad',(3.89,2.36,1.55),.18,.045,.054)
for y in (1.84,3.06):
    post('hub',3.22,y,1.53,.16,.028)
for i in range(3):
    box('steel',(3.65,.16+.45*i,2.45-.35*i),.9,.08,.5)
    box('hub',(3.65,.199+.45*i,2.67-.35*i),.9,.02,.046)
for s in sides:
    pipe('steel',(3.65+s*.39,.06,2.56),(3.65+s*.39,1.28,1.52),.057,6)
    pipe('hub',(3.65+s*.43,.93,2.56),(3.65+s*.43,2.27,1.52),.028)
    pipe('hub',(3.65+s*.43,.93,2.56),(3.65+s*.43,.18,2.56),.028)
for x,z,l,h in [(4.6,.5,1.3,.36),(2.6,-.6,1,.3)]:
    box('box',(x,3.9+h/2,z),l,h,l)
    post('steel',x,3.9+h,z,.014,l*.4,20)
    post('hub',x,3.9+h,z,.032,.102)
    for j in range(10):
        p=(X*cos(j*tau/10)+Z*sin(j*tau/10))*l*.4
        pipe('box',(x,3.92+h,z),V((x,3.92+h,z))+p,.015,5)

group='03  Stabilizers and fixed bearing'
for x in (1.25,-1.9):
    box('frame',(x,1.15,0),.45,.3,6.9)
    for s in sides:
        box('pad',(x,.06,s*3.35),1,.12,1)
        for y,h,r,m in [(.12,.12,.31,'steel'),(.24,.86,.12,'hub'),(.66,.73,.18,'frame'),(1.39,.06,.19,'steel')]:
            post(m,x,y,s*3.35,h,r)
        box('steel',(x,1.15,s*2.12),.49,.35,.11)
camouflage(0,1.75,0,2.7,.7,2.7)
post('frame',0,2.1,0,1.3,.85,24,.7)
for h,r in [(2.14,1.07),(2.52,.88),(3.24,.84),(3.32,.91)]:
    post('steel',0,h,0,.08,r,24)
for i in range(20):
    post('hub',.94*cos(i*tau/20),2.22,.94*sin(i*tau/20),.067,.04,6)

group='04  Feeder ducts and exposed cable run'
def run(m,a,b,w,h):
    x,z=a
    dx,dz=b[0]-x,b[1]-z
    u=V((dx,0,dz)).normalized()
    box(m,(x+dx/2,h/2,z+dz/2),hypot(dx,dz),h,w,(u,Y,u.cross(Y)))


run('duct',(4.6,1.43),(4.6,3.21),.5,.12)
post('duct',4.6,.07,1.455,1.48,.105)
post('duct',4.6,0,3.2,.14,.316)
run('duct',(4.6,3.2),(12,8),.6,.12)
run('trench',(12,8),(19.2,12.6),1.1,.04)
heap=[]
for i in range(25):
    center=V((12.4+6.2*i/24,0,9.5+4*i/24))
    section=rng.uniform(.8,1.0) if 0<i<24 else .29
    heap.append([center+V((-.542*w,h,.84*w))*section*rng.uniform(.86,1.1)
                 for w,h in ((-.75,.004),(-.33,.4),(.01,.52),(.38,.39),(.75,.004))])
loft('spoil',heap)
for d in (-.25,0,.25):
    pipe('cable',(12,.086,8+d),(19,.086,12.47+d),.035,8)
for i in range(3):
    run('duct',(12+i*2.2,8+i*1.4),(13.2+i*2.2,8.77+i*1.4),1.5,.14)
pipe('drum',(10.5,.75,10.6),(10.5,.75,11.6),.28,16)
for z in (10.6,11.49):
    pipe('drum',(10.5,.75,z),(10.5,.75,z+.11),.75,24)
for i in range(13):
    pipe('cable',(10.5,.75,10.71+i*.06),(10.5,.75,10.762+i*.06),.5,16)

group='05  Generator shelter • pitched panels and exhaust'
box('hut',(22,1.45,14),6.96,2.9,4)
for s in sides:
    u=V((0,-.35,2*s)).normalized()
    v=u.cross(X)*s
    box('hutRoof',(22,3.075,14+s),7,.084,2.04,(X,v,u))
    for i in range(18):
        box('hutRoof',(18.66+i*.39,3.132,14+s),.039,.04,2.04,(X,v,u))
    loft('hut',[[(x,2.86,12),(x,2.86,16),(x,3.25,14)] for x in [22+3.42*s,22+3.49*s]])
for x in (20,22,24):
    box('louvre',(x,1.6,11.98),1.4,1.4,.05)
    for j in range(11):
        box('hut',(x,1+j*.122,11.938),1.38,.042,.09)
box('louvre',(18.477,1.05,14),.06,2.1,1)
box('hut',(18.44,1.05,14),.023,1.97,.85)
post('stack',24.4,2.98,14.9,1.32,.16,16)
post('stack',24.4,4.2,14.9,.07,.19,16)
pipe('tank',(20.5,.95,17.1),(23.5,.95,17.1),.7,24)
for x in (21,23):
    box('steel',(x,.2,17.1),.3,.4,1.2)
    pipe('hut',(x-.06,.95,17.1),(x+.06,.95,17.1),.699,24)
post('steel',22,1.6,17.1,.18,.16)
finish('Site',.5)

group='01  Rotating yoke'
post('frame',0,0,0,.5,.95,32)
post('steel',0,.06,0,.055,.95,32)
post('frame',0,.5,0,1.4,.5,16,.42)
for i in range(16):
    post('hub',.77*cos(i*tau/16),.5,.77*sin(i*tau/16),.065,.046,6)

up=V((0,cos(.2),-sin(.2)))
front=V((0,sin(.2),cos(.2)))
def p(x,h,n):
    return V((x,1.5,.55))+up*h+front*n


def panel(m,x,h,n,l,b,d):
    box(m,p(x,h,n),l,b,d,(X,up,front))


pipe('frame',(0,1.7,0),p(0,2.7,-.3),.3,12)
for s in sides:
    pipe('frame',(0,1.1,-.3),p(s*2.3,3.5,-.3),.097,8)
    pipe('steel',(0,.91,0),p(s*2.3,1.9,-.26),.071,8)
group='02  Array • five panels of eighteen elements'
panel('frame',0,2.7,0,10,5.4,.2)
for i in range(5):
    x=-4+i*2
    panel('box',x,2.7,-.102,1.966,5.34,.015)
    for j in range(18):
        h=(j+.36)*.3
        panel('row' if j%2 else 'face',x,h,.113,1.92,.216,.034)
        for d in (-.62,0,.62):
            panel('box',x+d,h,.131,.016,.214,.006)
    for d in (-.946,.946):
        for j in range(6):
            pipe('steel',p(x+d,j*.9+.257,.095),p(x+d,j*.9+.257,.13),.029,6)
group='03  Rear truss and electronics'
for h in (.3,1.9,3.5,5.1):
    panel('frame',0,h,-.21,9.8,.16,.215)
for x in (-4.6,-2.3,0,2.3,4.6):
    panel('frame',x,2.7,-.22,.18,5.24,.219)
for side in sides:
    for h in (.3,3.5):
        pipe('frame',p(side*4.6,h,-.21),p(side*2.3,h+1.6,-.21),.08,4)
        pipe('frame',p(side*2.3,h,-.21),p(0,h+1.6,-.21),.08,4)
for x in (-3.45,-1.15,1.15,3.45):
    c=p(x,2.7,-.55)
    box('box',c,1.5,1.1,.6)
    box('frame',c-Z*.303,1.29,.9,.052)
    for i in range(9):
        box('box',c-Z*.348+Y*(i*.084-.33),1.1,.036,.052)
    for side in sides:
        pipe('cable',c+X*side*.55-Y*.45,p(x+side*.72,1.9,-.26),.038,7)
top=p(0,5.75,0)
box('face',top,6.4,.22,.3)
for x in (-2.4,2.4):
    pipe('frame',p(x,5.4,0),p(x,5.7,0),.05,8)
for i in range(15):
    box('row',top+X*(i-7)*.4+Z*.15,.026,.22,.014)
finish('Head',0)

if '--preview' in sys.argv:
    scene=bpy.context.scene
    for obj in scene.objects:
        obj.location.z=3.9
    with bpy.data.libraries.load(str(root/'Site.blend')) as (src,dst):
        dst.objects=src.objects
    for obj in dst.objects:
        scene.collection.objects.link(obj)
    bpy.ops.mesh.primitive_plane_add(size=100,location=(0,0,.49))
    scene.world=bpy.data.worlds.new('Coastal daylight')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.64,.76,.92,1)
    bpy.ops.object.light_add(type='SUN')
    bpy.context.object.rotation_euler=(.58,.38,.21)
    bpy.context.object.data.energy=3.1
    bpy.context.object.data.angle=.11
    bpy.ops.object.camera_add()
    camera=scene.camera=bpy.context.object
    camera.data.type='ORTHO'
    scene.render.engine='CYCLES'
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1040
    scene.render.resolution_y=800
    scene.render.resolution_percentage=100
    for name,eye,aim,width in [('Front',(20,-38,23),(0,0,5.68),17.4),
                               ('Reverse',(-20,30,19),(0,0,5.4),17.4),
                               ('Pad',(-12,-42,69),(9,-7,2),42)]:
        camera.location=eye
        camera.rotation_euler=(V(aim)-V(eye)).to_track_quat('-Z','Y').to_euler()
        camera.data.ortho_scale=width
        scene.render.filepath=str(root/(name+'.png'))
        bpy.ops.render.render(write_still=True)
