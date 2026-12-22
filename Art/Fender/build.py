"""Construct a 3.3 x 6.5 m pneumatic fender. Run with Python + bpy."""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import bpy
from mathutils import Vector
from bake import bake

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
random = Random(143)
X = Vector((1,0,0))
Y = Vector((0,1,0))
Z = Vector((0,0,1))
C = Z*.5
materials = {}


def finish(kind, wet):
    key = (kind, wet)
    if key not in materials:
        m = bpy.data.materials.new(kind + (' • wash' if wet else ' • exposed'))
        m.roughness = .27 if wet else (.5 if kind == 'steel' else .79)
        m.metallic = .7 if kind == 'steel' else 0
        m.use_nodes = True
        nodes = m.node_tree.nodes
        color = nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Color'
        shader = nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = m.roughness
        shader.inputs['Metallic'].default_value = m.metallic
        m.node_tree.links.new(color.outputs[0], shader.inputs['Base Color'])
        materials[key] = m
    return materials[key]


def surface(name, kind, rings, closed=False):
    """Welded rings around an axis, each containing (position, sRGB) pairs."""
    n = len(rings[0])
    verts, colors = [], []
    for row in rings:
        for p, rgb in row:
            verts.append(p)
            tide = p.z - .08*sin(4*p.x+2*p.y)
            # Water darkens the casing below a broken line of salt deposits.
            factor = random.uniform(.92,1.08) * (.72 if tide < .15 else 1)
            salt = random.uniform(4,20) if .12 < tide < .26 else 0
            colors.append(tuple((((v*factor+salt)/255+.055)/1.055)**2.4 for v in rgb)+(1,))
    faces = []
    for i in range(len(rings) if closed else len(rings)-1):
        a, b = i*n, ((i+1)%len(rings))*n
        for j in range(1 if n == 2 else n):
            k = (j+1)%n
            faces.append((a+j,a+k,b+k,b+j))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for wet in (False,True):
        mesh.materials.append(finish(kind,wet))
    attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for dst, col in zip(attr.data, colors):
        dst.color = col
    for face in mesh.polygons:
        face.use_smooth = True
        face.material_index = int(face.center.z < .18)
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)


def radial(i,n):
    return Y*cos(tau*i/n)+Z*sin(tau*i/n)


def turn(name, kind, profile, n, center=C, axis=X, start=Y, closed=False):
    tangent = axis.cross(start)
    rays = [start*cos(tau*i/n)+tangent*sin(tau*i/n) for i in range(n)]
    surface(name,kind,[[(center+axis*x+ray*r,color) for ray in rays]
                       for x,r,color in profile], closed)


def grey(v):
    return (v,v+2,v+4)


# Rolled shoulders, raised vulcanisation seams and shallow contact shadows.
half = [(0,1.65,21),(.26,1.65,23),(.31,1.65,34),(.65,1.65,32),
        (.966,1.65,36),(.985,1.659,48),(1.015,1.659,39),(1.034,1.65,27),
        (1.39,1.65,34),(1.72,1.65,27),(2.2,1.65,20),(2.3,1.65,32),
        (2.5,1.61,38),(2.68,1.51,36),(2.82,1.34,32),(2.93,1.10,30),
        (3,.78,32),(3.04,.45,21),(3.04,.08,15)]
turn('Cord reinforced bladder','rubber',
     [(-x,r,grey(v)) for x,r,v in half[:0:-1]]+
     [(x,r,grey(v)) for x,r,v in half],48)

rust = (119,79,49)
iron = (79,79,74)
zinc = (148,146,135)
for x in (-2,0,2):
    turn('Chafe belt','dark',[(x+d,r,grey(v)) for d,r,v in [
        (-.25,1.638,22),(-.25,1.667,41),(-.226,1.678,67),
        (-.207,1.67,36),(.207,1.67,33),(.226,1.678,62),
        (.25,1.667,43),(.25,1.638,22)]],48)
    turn('Transverse lashing','steel',
         [(x+.021*sin(tau*j/6),1.691+.021*cos(tau*j/6),rust if j==2 else iron)
          for j in range(6)],72,C,X,Y,True)
    for i in range(12):
        ray = radial(i,12)
        t = X.cross(ray)
        shade = random.randrange(39,56)
        # Compressed tyre sidewalls follow the curvature of the air chamber.
        rings = []
        for radius,height,value in [(.60,1.657,25),(1,1.655,21),(1,1.71,36),
                                    (.95,1.738,shade),(.83,1.75,shade+9),
                                    (.64,1.747,shade),(.54,1.726,shade+4),(.54,1.69,22)]:
            row = []
            for j in range(16):
                angle = tau*j/16
                a = .395*radius*sin(angle)/1.7
                pos = C+X*(x+.249*radius*cos(angle))+(ray*cos(a)-t*sin(a))*height
                row.append((pos,grey(value)))
            rings.append(row)
        surface('Sacrificial tyre','dark',rings,True)

# Streaks left by contact with painted hulls along the upper shoulders.
for i in (1, 2, 3, 5):
    for sign in (-1,1):
        for _ in range(6):
            a = i+random.uniform(.2,.8)
            x = sign*random.uniform(.42,.78)
            width = random.uniform(.005,.028)
            length = random.uniform(.06,.16)
            rows = []
            for d, w, value in [(-length,.18,34),(0,1,random.randrange(49,84)),(length,.3,36)]:
                rows.append([(C+X*(x+d)+radial(a+d*.23+k*w*width,12)*1.654,
                              (value,value,value-4)) for k in (-1,1)])
            surface('Transfer scuff','rubber',rows)

for i in range(12):
    ray = radial(i,12)
    t = X.cross(ray)
    for sign in (-1,1):
        axis = X*sign
        turn('Longitudinal stay','dark',
             [(d,r,grey(v)) for d,r,v in [(.11,.024,50),(.34,.024,54),
              (.35,.044,69),(1.65,.044,50),(1.66,.024,64),(1.89,.024,52)]],
             8,C+ray*1.686,axis,ray)
        # Galvanised ferrules with oxidised crimp edges.
        for d in (.35,1.65):
            turn('Crimp','steel',[(d-.045,.034,rust),(d-.03,.05,zinc),
                 (d+.03,.05,iron),(d+.045,.034,rust)],8,C+ray*1.686,axis,ray)
        path = [(2.12,1.69),(2.36,1.69),(2.53,1.64),(2.70,1.54),
                (2.85,1.37),(2.96,1.12),(3.04,.8),(3.09,.42)]
        rows = []
        for j,(x,r) in enumerate(path):
            dx,dr = path[min(j+1,len(path)-1)]
            px,pr = path[max(j-1,0)]
            normal = (ray*(dx-px)-axis*(dr-pr)).normalized()
            rows.append([(C+axis*x+ray*r+normal*.032*cos(tau*k/6)+t*sign*.032*sin(tau*k/6),
                          iron if j in (0,7) else grey(53)) for k in range(6)])
        surface('Bridle','dark',rows)

for axis in (X,-X):
    turn('Collector ring','steel',[(3.087+.047*sin(tau*j/8),.42+.047*cos(tau*j/8),
         rust if j in (5,6) else iron) for j in range(8)],36,C,axis,Y,True)
    turn('Service flange','steel',[(3,.39,rust),(3.07,.39,iron),(3.09,.37,zinc),
         (3.09,.24,iron),(3.1,.22,rust),(3.1,.01,iron)],32,C,axis)
    for i in range(12):
        turn('Stud','steel',[(3.08,.035,rust),(3.125,.035,iron),(3.13,.026,zinc),
             (3.13,.003,zinc)],6,C+radial(i,12)*.31,axis)
    turn('Valve cover','steel',[(3.09,.16,iron),(3.15,.16,rust),
         (3.17,.13,(153,113,56)),(3.17,.003,(176,134,68))],12,C,axis)
    turn('Lifting eye','steel',[(.025*sin(tau*j/8),.105+.025*cos(tau*j/8),iron)
         for j in range(8)],16,C+axis*3.12,Z,X,True)

bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Pneumatic.blend')),compress=True)
bake()
