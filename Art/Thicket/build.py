"""Salt-tolerant evergreen crowns. Blender Z up, metre scale."""
from pathlib import Path
from random import Random
from math import sin, cos, tau
import bpy
from mathutils import Vector
import bmesh
from bake import HEIGHTS, bake

Z = Vector((0,0,1))
X = Vector((1,0,0))


def ray(angle):
    return Vector((cos(angle),sin(angle),0))


def build(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    rng = Random(ord(key)*385)
    r = rng.uniform
    # Each tier specifies number of leaders, reach and height above roots.
    tiers, lean, green = {
        'a': ([(7,1.69,1.57),(8,1.87,2.93),(7,1.44,4.05),(4,.71,4.64)],.37,(.087,.151,.056)),
        'b': ([(5,1.34,1.21),(8,1.91,2.43),(7,1.68,3.73),(5,1,4.57),(1,0,5.13)],.72,(.065,.137,.062)),
        'c': ([(8,1.85,1.32),(8,1.94,2.61),(7,1.68,3.91),(3,.58,4.28)],-.51,(.105,.154,.053))
    }[key]
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    bm.verts.index_update()
    unit = [v.co.copy() for v in bm.verts]
    topo = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    verts,colors,faces = [],[],[]

    def point(p,c,k):
        verts.append(p)
        colors.append(tuple(v*k for v in c)+(1,))

    def limb(path,n):
        base = len(verts)
        for j,(center,size) in enumerate(path):
            for i in range(n):
                point(center+ray(tau*i/n)*size,(.084,.065,.038),r(.42,1.06))
                if j:
                    a = base+(j-1)*n+i
                    b = base+(j-1)*n+(i+1)%n
                    faces.append((a,b,b+n,a+n))

    def axis(h):
        return X*(lean*(h/5)**1.6)+Z*h
    limb([(axis(h),w) for h,w in [(0,.31),(.36,.23),(1.27,.185),(2.83,.097),(4.61,.04)]],7)
    for count,reach,height in tiers:
        phase = r(0,tau)
        for i in range(count):
            a = phase+tau*(i+r(-.18,.18))/count
            out = ray(a)
            h = height+r(-.34,.34)
            origin = axis(h)+out*(reach*r(.84,1.12))
            root = axis(max(.07,h*.49-.26))
            bend = root.lerp(origin,.53)+ray(a+1.57)*r(-.24,.24)-Z*.17
            limb([(root,.098),(bend,.074),(origin,.026)],4)
            # Uneven compound masses back the individual terminal sprays.
            size = Vector((r(.89,1.22),r(.87,1.25),r(.81,1.19)))
            tint = (.36+h*.103)*r(.75,1.13)
            start = len(verts)
            for v in unit:
                p = origin+v*size*r(.19,.56)
                light = (.32+.17*v.z+.10*out.dot(v))*r(.66,1.21)
                point(p,green,tint*light)
            faces.extend(tuple(start+j for j in f) for f in topo)
            for j in range(11):
                angle = a+r(-.25,.25)+(j%5-2)*1.11
                d = (ray(angle)+Z*(r(.39,2.05) if j>=5 else r(-.93,.09))).normalized()
                base = origin+d*size*.20
                forward = (d+X*lean*.33+Z*r(-.26,.45)).normalized()
                side = (ray(angle+1.57)+Z*r(-.8,.8)).normalized()
                normal = forward.cross(side).normalized()
                side = normal.cross(forward)
                length = r(.78,1.21)
                hue = r(.69,1.44)
                shade = (green[0]*hue,green[1],green[2]*(1.52-.52*hue))
                light = tint*r(.71,1.28)*(.91+.31*d.z)
                # A bowed spine carries pairs of overlapping, lobed leaflets.
                start = len(verts)
                curl = r(.05,.22)
                def spine(t):
                    return base+forward*(length*t)+normal*(curl*t*(1.65-2*t))
                for t in (0,.24,.5,.75,1):
                    point(spine(t),shade,light*(.36+.87*t))
                for sign in (-1,1):
                    outer = len(verts)
                    for k in range(7):
                        t = k*.125+.125
                        lobe = k%2==0
                        width = r(.22,.33)*(1-.38*t) if lobe else r(.045,.086)
                        t += r(.037,.094) if lobe else 0
                        p = spine(t)+side*(sign*width)-normal*width*r(-.13,.23)
                        point(p,shade,light*((.86+.43*t) if lobe else .64))
                    for k in range(4):
                        i = start+k
                        m = outer+2*k
                        strip = [(i,i+1,m)]
                        if k<3:
                            strip.append((m,i+1,m+1))
                        if k>0:
                            strip.append((i,m,m-1))
                        faces.extend(f if sign==1 else f[::-1] for f in strip)
    # Scale each side independently to retain the pivot at the root.
    scales = [(bound/max(abs(p[i]) for p in verts if p[i]*s>0))
              for i,bound in enumerate((3,3)) for s in (-1,1)]
    height = HEIGHTS[key]/max(p.z for p in verts)
    for p in verts:
        p.x *= scales[int(p.x>0)]
        p.y *= scales[2+int(p.y>0)]
        p.z = height*(p.z if p.z > .45 or p.z == 0 else .15+.66*p.z)
    mesh = bpy.data.meshes.new('Wind-pruned canopy')
    mesh.from_pydata(verts,[],faces)
    attr = mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for dst,col in zip(attr.data,colors):
        dst.color = col
    for f in mesh.polygons:
        f.use_smooth = True
    m = bpy.data.materials.new('Evergreen')
    m.roughness = .79
    m.use_nodes = True
    tex = m.node_tree.nodes.new('ShaderNodeVertexColor')
    tex.layer_name = 'Color'
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .79
    m.node_tree.links.new(tex.outputs[0],shader.inputs['Base Color'])
    mesh.materials.append(m)
    obj = bpy.data.objects.new('Coastal evergreen '+key,mesh)
    bpy.context.collection.objects.link(obj)
    path = Path(__file__).with_name('thicket_'+key+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bake(key)


for key in HEIGHTS:
    build(key)
