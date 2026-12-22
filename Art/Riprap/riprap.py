"""Rebuild the three Fiery Cross armour stone strips with python Art/Riprap/riprap.py."""
from itertools import product
from math import atan2, cos, sin, tau, hypot
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export

# As in scenes-reef.js fill and target-ground.js land.
SENSORS = {"limestone": (.28, .38)}
PALETTE = ("a19e94", "acaaa2", "918f89", "938e81", "b5af9f", "bcb8af",
           "aaa79a", "878884", "a9a18e", "bcb4a5", "85837b", "97948b")
SIGNS = (-1, 1)
SLOPE = hypot(1, 1.5)


def quarry(rng, cuts):
    # Start from bedding planes. Slice along oblique fractures, keeping each
    # new facet planar and sharing cut vertices between adjacent polygons.
    points = [Vector(p) for p in product(SIGNS,repeat=3)]
    faces = []
    def cap(ids, normal):
        centre = sum((points[i] for i in ids), Vector())/len(ids)
        axis = normal.orthogonal()
        cross = normal.cross(axis)
        faces.append(sorted(ids, key=lambda i: atan2(cross.dot(points[i]-centre),
                                                     axis.dot(points[i]-centre))))
    for axis, sign in product(range(3), SIGNS):
        n = Vector()
        n[axis] = sign
        cap([i for i,v in enumerate(points) if v[axis]==sign],n)
    for _ in range(cuts):
        n = Vector([rng.uniform(-1,1) for _ in range(3)]).normalized()
        offset = rng.uniform(.91,1.28)
        d = {i:n.dot(points[i])-offset for f in faces for i in f}
        if max(d.values()) < .08 or min(map(abs,d.values())) < .025:
            continue
        edges, keep = {}, []
        for face in faces:
            out = []
            for a,b in zip(face[-1:]+face[:-1],face):
                if (d[a]>0) != (d[b]>0):
                    edge = tuple(sorted((a,b)))
                    if edge not in edges:
                        edges[edge] = len(points)
                        points.append(points[a].lerp(points[b],d[a]/(d[a]-d[b])))
                    out.append(edges[edge])
                if d[b] < 0:
                    out.append(b)
            if out:
                keep.append(out)
        faces = keep
        cap(list(edges.values()),n)
    return points, faces


class Stones:
    def __init__(self):
        self.verts, self.faces, self.colors = [], [], []

    def stone(self, rng, x, z, radius, chip=False):
        points, faces = quarry(rng, rng.randint(2,4) if chip else rng.randint(8,13))
        # Local u along the shore, v down the bank, w normal to the incline.
        angle = rng.random()*tau
        tilt = rng.uniform(-.31,.31)
        a,b = radius*rng.uniform(.92,1.23), radius*rng.uniform(.64,1.07)
        c = min(.49,radius*rng.uniform(.54,.9))
        lift = rng.uniform(-.12,.17)*radius
        local = {}
        for i in sorted({k for face in faces for k in face}):
            p,q,r = points[i]
            u = a*p
            v,w = b*q*cos(tilt)-c*r*sin(tilt), b*q*sin(tilt)+c*r*cos(tilt)+lift
            dx = u*cos(angle)-v*sin(angle)
            down = u*sin(angle)+v*cos(angle)
            local[i] = Vector((dx,(1.5*down+w)/SLOPE,(1.5*w-down)/SLOPE))
        # Scale the complete block, never flatten its corners against a tile edge.
        scale = min(1,.604/max((p.z*1.5+p.y)/SLOPE for p in local.values()))
        offsets = [(16,x),(.79,-z),(3.099,z/1.5)]
        limits = [-16,-4.34,-.49]
        for axis, (upper,centre) in enumerate(offsets):
            low,high = min(p[axis] for p in local.values()),max(p[axis] for p in local.values())
            scale = min(scale,(upper-centre)/high,(limits[axis]-centre)/low)
        pigment = [((v+14.025)/269.025)**2.4 for v in bytes.fromhex(rng.choice(PALETTE))]
        index, shades = {}, {}
        for i, p in local.items():
            point = Vector((x,-z,z/1.5))+p*scale
            index[i] = len(self.verts)
            self.verts.append(point)
            exposure = max(0,min(1,.44+(1.5*p.z+p.y)/SLOPE/radius*.76))
            ao = (.43+.64*exposure)*rng.uniform(.88,1.12)
            tide = max(0,min(1,(1.21-point.z+rng.uniform(-.12,.12))/1.12))
            shades[i] = [k*ao*(1-tide*wet) for k,wet in zip(pigment,(.66,.56,.59))]
        for face in faces:
            a1,b1,c1 = (local[i] for i in face[:3])
            assert (b1-a1).cross(c1-a1).dot(a1) > 0
            self.faces.append([index[i] for i in face])
            salt = rng.uniform(.85,1.12)
            self.colors.extend(tuple(k*salt for k in shades[i])+(1,) for i in face)

    def link(self, name, material):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts,[],self.faces)
        mesh.materials.append(material)
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="CORNER")
        attr.data.foreach_set("color",[v for col in self.colors for v in col])
        mesh.update()
        assert not mesh.validate()
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def build(name, seed):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    stone = bpy.data.materials.new("limestone")
    stone.roughness = .89
    stone.use_nodes = True
    vc = stone.node_tree.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    shader = stone.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = stone.roughness
    stone.node_tree.links.new(vc.outputs[0],shader.inputs[0])
    rng = Random(seed)
    blocks, rubble = Stones(), Stones()
    # Progressive best-candidate placement fills the largest gaps first.
    sites = []
    for j in range(116):
        radius = rng.uniform(.54,.76) if j<64 else rng.uniform(.37,.58)
        def clearance(site):
            x,z = site
            return min((hypot(x-u,(z-v)*SLOPE/1.5)/(radius+r)
                        for u,v,r in sites),default=1)
        margin = radius*.9
        x,z = max(((rng.uniform(-16+margin,16-margin),rng.uniform(.03,3.71))
                   for _ in range(45)),key=clearance)
        sites.append((x,z,radius))
        blocks.stone(rng,x,z,radius)
    for j in range(19):
        centre = rng.uniform(-15.35,15.35)
        z = rng.uniform(-.06,.54) if j<15 else rng.uniform(.7,3.5)
        for _ in range(3):
            rubble.stone(rng,centre+rng.uniform(-.44,.44),z+rng.uniform(-.17,.17),
                         rng.uniform(.093,.264),True)
    blocks.link("Armour stone",stone)
    rubble.link("Broken scree",stone)
    source = "Riprap/"+name+".blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(export.ROOT/source),compress=True)
    limits = ((-16,-.5,-.8),(16,3.1,4.35))
    export.ASSETS[name] = (source,SENSORS,limits)
    blob = export.encode(name)
    nv = export.HEADER.unpack_from(blob)[1]
    rows = list(export.VERTEX.iter_unpack(blob[12:12+nv*24]))
    bounds = tuple(tuple(fn(row[i] for row in rows) for i in range(3)) for fn in (min,max))
    assert all(lo <= x <= hi for row in rows
               for lo,x,hi in zip(limits[0],row,limits[1]))
    assert max(y-z/1.5 for _,y,z,*_ in rows)<.73
    export.ASSETS[name] = (source,SENSORS,bounds)
    export.validate(name,blob)
    assert nv <= 10400
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+".wfr")
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == "__main__":
    for suffix, seed in zip("abc",(9712,672,3914)):
        build("riprap_"+suffix,seed)
