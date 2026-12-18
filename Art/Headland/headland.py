"""Build the three normalized Bashi shoreline outcrops with Blender Python.

The scene supplies each outcrop's scale and attitude. In Blender Z is up.
Run python Art/Headland/headland.py to regenerate both sources and WFRs.
"""
from math import cos, sin, sqrt, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export

# Joint origins and relative crown heights. Split crest, stepped ledge,
# and a low fan of rubble around a single tilted plug.
GROUPS = {
    "a": (701, .16, -.12, [
        (-.48, .11, .70), (.25, .24, .63), (-.01, -.39, .53),
        (-.77, -.51, .25), (-.63, .65, .38), (.02, .78, .40),
        (.72, .53, .34), (.75, -.11, .41), (.54, -.64, .22),
        (-.32, -.84, .13)]),
    "b": (713, -.21, .18, [
        (-.38, .42, .64), (.37, .52, .49), (-.85, .27, .32),
        (-.54, -.03, .43), (.15, .04, .42), (.79, .24, .24),
        (.07, -.37, .33), (-.66, -.56, .18), (.75, -.41, .13),
        (-.21, -.80, .02), (.50, -.79, .10), (.03, .87, .29)]),
    "c": (727, .24, .09, [
        (.12, -.11, .71), (-.67, -.12, .46), (-.84, .31, .23),
        (-.49, .70, .24), (.04, .68, .34), (.63, .65, .12),
        (.78, .17, .42), (.71, -.45, .31), (.45, -.81, .24),
        (-.14, -.83, .19), (-.63, -.58, .11)]),
}


def cell(seed, sites):
    # Cut a convex island outline by the bisectors of neighbouring joints.
    loop = [Vector((x, y)) for x, y in [
        (-1, -.33), (-.7, -.87), (-.15, -1), (.61, -.94), (.93, -.58),
        (1, .26), (.73, .82), (.27, 1), (-.49, .94), (-.94, .54)]]
    for other in sites:
        if other == seed:
            continue
        normal, mid = other-seed, (other+seed)*.5
        clipped = []
        for a, b in zip(loop[-1:]+loop[:-1], loop):
            da, db = (a-mid).dot(normal), (b-mid).dot(normal)
            if (da < 0) != (db < 0):
                clipped.append(a.lerp(b, da/(da-db)))
            if db < 0:
                clipped.append(b)
        loop = clipped
    return [b for a, b in zip(loop[-1:]+loop[:-1], loop) if (b-a).length > .032]


class Basalt:
    def __init__(self, seed):
        self.rng = Random(seed)
        self.points, self.faces, self.values = [], [], []

    def point(self, position, value):
        self.points.append(Vector(position))
        self.values.append(value)
        return len(self.points)-1

    def join(self, rings):
        self.faces.append(rings[0][::-1])
        for lo, hi in zip(rings, rings[1:]):
            for i in range(len(lo)):
                a, b, c, d = lo[i-1], lo[i], hi[i], hi[i-1]
                if (self.points[a]-self.points[c]).length < (self.points[b]-self.points[d]).length:
                    self.faces.extend([(a,b,c), (c,d,a)])
                else:
                    self.faces.extend([(a,b,d), (b,c,d)])
        self.faces.append(rings[-1])

    def slab(self, loop, height, pitch, roll):
        rand = self.rng.uniform
        center = sum(loop, Vector((0,0))) / len(loop)
        pitch += rand(-.14, .14)
        roll += rand(-.13, .13)
        seam = rand(.52,.74)
        tone = rand(.70,1.21)
        rings = []
        # Course height, radial expansion, erosion, relative reflectance.
        # Bracket a recessed seam with two projecting ledges.
        courses = [(0,.72,.12,.48), (.30,1.04,.13,.70), (seam-.09,1,.08,.88),
                   (seam-.04,.89,.1,.52), (seam,1.02,.07,.88),
                   (.87,.98,.10,.99), (.965,.88,.12,1.26), (1,.67,.14,1.04)]
        corners = [(q-center)*rand(.86,1.05) for q in loop]
        for level, radius, erosion, light in courses:
            ring = []
            for v in corners:
                q = center+v*(radius+rand(-erosion,erosion))
                # Keep adjacent split faces aligned as the whole mass leans.
                z = -.95+(height+.95)*level + (q-center).dot(Vector((pitch,roll)))
                z += rand(-.016,.016) if level > .48 else rand(-.045,.045)
                x, y = q
                x += .095*z + .038*sin(6*y+z*3)
                y += .074*z + .028*cos(7*x+2*z)
                ring.append(self.point((x,y,z), tone*light*rand(.69,1.27)))
            rings.append(ring)
        self.join(rings)

    def tree(self):
        return BVHTree.FromPolygons(self.points, self.faces)

    def debris(self):
        # Cast chips into the hollows from above. Each crosses its support
        # surface, even when placed on an angled edge of the parent slab.
        tree = self.tree()
        rand = self.rng.uniform
        for _ in range(8):
            x, y = rand(-.82,.82), rand(-.82,.82)
            for j in range(3):
                p, n, _, _ = tree.ray_cast((x+rand(-.12,.12),y+rand(-.12,.12),2), (0,0,-1))
                if p is None or n.z < .4 or p.z < -.15 or p.z > .62:
                    continue
                size = rand(.055,.108) if j == 0 else rand(.019,.05)
                angle = rand(0,tau)
                dirs = [angle+i*tau/5+rand(-.36,.36) for i in range(5)]
                rings = []
                for z, scale, value in [(-.63,.64,.45), (.12,1,.94), (.58,.42,1.32)]:
                    ring = []
                    for a in dirs:
                        delta = Vector((cos(a)*scale*rand(.67,1.21), sin(a)*scale*.73, z+rand(-.11,.11)))
                        ring.append(self.point(p+delta*size, value*rand(.76,1.26)))
                    rings.append(ring)
                self.join(rings)

    def normalize(self, top):
        for axis, (lo,hi) in enumerate([(-1.025,1.025),(-.99,.99),(-.94,top)]):
            values = [p[axis] for p in self.points]
            minimum, maximum = min(values), max(values)
            for p in self.points:
                p[axis] = lo+(hi-lo)*(p[axis]-minimum)/(maximum-minimum)

    def bake(self, name):
        # Hemispherical visibility sampled per corner about the face normal.
        tree = self.tree()
        rays = []
        for i in range(24):
            r, a = sqrt((i+.5)/24), i*2.39996323
            rays.append(Vector((r*cos(a), r*sin(a), sqrt(1-r*r))))
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        mesh.update()
        colors, ids = [], []
        for f in mesh.polygons:
            orient = f.normal.to_track_quat('Z','Y')
            directions = [orient@ray for ray in rays]
            for idx in f.vertices:
                p = self.points[idx]
                start = p.lerp(f.center,.055)+.003*f.normal
                distances = [tree.ray_cast(start,d,.72)[3] for d in directions]
                ao = sum(1-d/.72 for d in distances if d is not None)/len(rays)
                damp = min(1,max(0,.6-2*p.z+.17*sin(11*p.x+5*p.y)+ao))
                value = self.values[idx]*max(.16,(1-ao)**1.45)
                # Basalt with warm oxidized surfaces and a cool wet foot.
                rgb = [(.155-.073*damp), (.145-.065*damp), (.128-.052*damp)]
                colors.extend([v*value for v in rgb]+[1])
            ids.append(int(f.center.z < .04))
        attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
        attr.data.foreach_set("color", colors)
        for finish, roughness in [("Basalt",.88), ("Wet",.51)]:
            mat = bpy.data.materials.new(finish)
            mat.roughness, mat.metallic = roughness, 0
            mat.use_nodes = True
            color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
            color.layer_name = "Color"
            shader = mat.node_tree.nodes.get("Principled BSDF")
            shader.inputs["Roughness"].default_value = roughness
            mat.node_tree.links.new(color.outputs[0], shader.inputs[0])
            mesh.materials.append(mat)
        mesh.polygons.foreach_set("material_index", ids)
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def build(variant, seed, pitch, roll, columns):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    rock = Basalt(seed)
    sites = [Vector((x,y)) for x,y,_ in columns]
    for site, (_,_,height) in zip(sites, columns):
        rock.slab(cell(site,sites),height,pitch,roll)
    # Recess the exposed ends and let each fracture set define a different
    # outline. Apply the warp before scattering so chips land on the ledges.
    for p in rock.points:
        x, y, z = p
        if variant == "a":
            p.x += .23*y - .16*sin(3*y) - .14*x*y
            p.y += .19*sin(4*x+.8*z)
        elif variant == "b":
            p.x += .21*x*y - .12*sin(5*y+z)
            p.y -= .28*x + .14*sin(5*x-1.3*z)
        else:
            p.x -= .26*y*x + .14*cos(5*y+.6*z)
            p.y += .24*x + .23*sin(4*x+z)
    rock.debris()
    top = {"a":.79, "b":.70, "c":.84}[variant]
    rock.normalize(top)
    name = "headland_"+variant
    rock.bake(name)
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
    bounds = ((-1.025,-.94,-.99),(1.025,top,.99))
    tones = {"Basalt": (.55,.55), "Wet": (.46,.44)}
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)), tones, bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1] <= 3900
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes() == data


if __name__ == "__main__":
    for key, params in GROUPS.items():
        build(key,*params)
