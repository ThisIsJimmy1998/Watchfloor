"""Regenerate the three Scarborough coral and shell drift banks with bpy."""
from pathlib import Path
from math import sin, cos, sqrt, tau
from random import Random
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export

UP = Vector((0,0,1))
STONE = ["c2b7a1","afa998","c9b999","b1a18b","d8cdb5","a59882","b2a694","938977"]
CORAL = ["dcceb3","ded4be","c8b499","d7c7a7","c3bbaa"]
SHELL = ["e0dbc8","d9bca3","e4d5be","c2b39e","ded5bd"]


def radial(a):
    return Vector((cos(a),sin(a),0))


class Drift:
    def __init__(self, seed, pockets):
        self.rng = Random(seed)
        self.rand = self.rng.uniform
        self.points, self.colors, self.faces = [], [], []
        self.pockets = [Vector((x,y,0)) for x,y in pockets]

    def point(self,p,color,k):
        self.points.append(p.copy())
        self.colors.append([((c+14.025)/269.025)**2.4*k for c in bytes.fromhex(color)])
        return len(self.points)-1

    def join(self, rings, closed=True):
        for a,b in zip(rings,rings[1:]):
            for i in range(0 if closed else 1,len(a)):
                self.faces.append((a[i-1],a[i],b[i],b[i-1]))

    def scatter(self, width):
        # A compact central wash, a second interrupted ribbon and stray grains.
        while True:
            p = self.rng.choice(self.pockets)
            x = p.x+self.rng.gauss(0,width*1.22)
            y = p.y+self.rng.gauss(0,width*.60)
            if abs(x)<3.7 and abs(y)<1.46:
                return Vector((x,y,0))

    def rubble(self,p,r,n):
        rand = self.rand
        color = self.rng.choice(CORAL if n==8 else STONE)
        a = rand(0,tau)
        u, v = radial(a), radial(a+tau/4)*rand(.58,.92)
        tilt = rand(-.19,.19)
        height = rand(.75,1.42)
        rings = []
        angles = [(i+rand(-.24,.24))*tau/n for i in range(n)]
        profile = [(-.28,.75,.46),(.32,1,.86),(.74,.55,1.07)]
        if n==8:
            profile = [(-.32,.7,.55),(.17,1,.82),(.41,.95,.91),(.68,.8,1.08),(.82,.57,.95)]
        for h,radius,k in profile:
            ring = []
            for t in angles:
                d = u*cos(t)+v*sin(t)
                q = p+r*(radius*rand(.82,1.11)*d + UP*(height*h+tilt*cos(t)+rand(-.045,.045)))
                ring.append(self.point(q,color,k*rand(.75,1.18)))
            rings.append(ring)
        self.join(rings)
        self.faces.append(rings[0][::-1])
        self.faces.append(rings[-1])

    def socket(self,p,n,r,color):
        # Small ring of worn calcareous lip around a dark corallite recess.
        u = n.orthogonal().normalized()
        v = n.cross(u)
        rings = []
        for radius,z,k in [(1,-.23,.69),(.78,.26,1.14),(.49,.23,.83),(.38,.018,.27)]:
            ring = []
            for i in range(5):
                a = i*tau/5
                q = p+r*((u*cos(a)+v*sin(a))*radius+n*z)
                ring.append(self.point(q,color,k))
            rings.append(ring)
        self.join(rings)
        self.faces.append(rings[-1])

    def stick(self,p,d,r,color):
        axis = d.normalized()
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        rings = []
        for t,s,k in [(0,.95,.69),(.43,1,.94),(.9,.84,1.03),(1,.56,.87)]:
            ring=[]
            for i in range(6):
                a = i*tau/6
                q = p+t*d+r*((u*cos(a)+v*sin(a))*s*self.rand(.84,1.08)+u*sin(t*3)*.38)
                ring.append(self.point(q,color,k*self.rand(.77,1.12)))
            rings.append(ring)
        self.join(rings)
        self.faces.extend([rings[0][::-1],rings[-1]])

    def antler(self,p):
        rand = self.rand
        color = self.rng.choice(CORAL)
        a = rand(0,tau)
        d = radial(a)*rand(.32,.56)+UP*rand(.09,.25)
        p -= d*.5
        p.z = -.018
        self.stick(p,d,.075,color)
        for i,side in enumerate([-1,1,-1]):
            q = p+d*(.19+i*.27)
            twig = radial(a+side*rand(.63,1.32))*rand(.14,.25)+UP*rand(.08,.22)
            self.stick(q,twig,rand(.034,.056),color)

    def shell(self,p,r):
        # Broken fan with raised ribs, a stained hinge and scalloped margin.
        a = self.rand(0,tau)
        width = self.rand(.47,1.04)
        color = self.rng.choice(SHELL)
        edge = [self.rand(.73,1.05) for _ in range(9)]
        rows = []
        for t,k in [(.12,.54),(.58,1),(.89,.92),(1,1.18)]:
            row = []
            for i in range(9):
                b = (i/4-1)*width
                s = edge[i] if t>.8 else 1
                z = -.06+.25*sin(t*2.83)+.14*cos(b*1.8)+.08*(i%2)
                q = p+r*(radial(a+b)*t*s+UP*(z-.135))
                row.append(self.point(q,color,k*(.84+.18*(i%2))))
            rows.append(row[::-1])
        self.join(rows,False)

    def grow(self):
        # Separate the large pieces first, allowing flaked edges to overlap.
        placed = []
        for _ in range(21):
            r = self.rand(.15,.35)
            for attempt in range(80):
                p = self.scatter(.58)
                if all((p-q).length > .81*(r+s) for q,s in placed):
                    break
            placed.append((p,r))
            self.rubble(p,r,8)
        tree = BVHTree.FromPolygons(self.points,self.faces)
        for p,r in placed:
            for _ in range(6):
                origin = p+radial(self.rand(0,tau))*self.rand(0,.77)*r+UP
                q,n,_,_ = tree.ray_cast(origin,-UP)
                if q is not None and n.z>.23:
                    self.socket(q,n,r*self.rand(.088,.175),self.rng.choice(CORAL))
        for _ in range(12):
            self.antler(self.scatter(.68))
        for _ in range(96):
            self.rubble(self.scatter(.76),self.rand(.053,.154),5)
        for _ in range(150):
            self.rubble(self.scatter(.98),self.rand(.036,.078),4)
        for _ in range(36):
            self.shell(self.scatter(.89),self.rand(.097,.248))
        for axis,limit in enumerate((3.91,1.72)):
            factor = limit/max(abs(p[axis]) for p in self.points)
            for p in self.points:
                p[axis] *= factor
        for p in self.points:
            if p.z < 0:
                p.z *= .65
            assert -.16<=p.z<=.64 and p.length<4.6

    def bake(self,name):
        tree = BVHTree.FromPolygons(self.points,self.faces)
        rays = []
        for i in range(24):
            z = (i+.5)/24
            rays.append(radial(2.39996*i)*sqrt(1-z*z)+UP*z)
        rgba = []
        for p,color in zip(self.points,self.colors):
            occ = sum(tree.ray_cast(p+d*.002,d,.49)[0] is not None for d in rays)/len(rays)
            light = (1-.78*occ)*min(1,.72+max(0,p.z)*4)
            rgba.extend([v*light for v in color]+[1])
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points,[],self.faces)
        mesh.polygons.foreach_set("use_smooth",[True]*len(self.faces))
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        attr.data.foreach_set("color",rgba)
        mat = bpy.data.materials.new("Coral")
        mat.roughness, mat.metallic = .87,0
        mat.use_nodes = True
        color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name = "Color"
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = mat.roughness
        mat.node_tree.links.new(color.outputs[0],shader.inputs[0])
        mesh.materials.append(mat)
        mesh.update()
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def build(key,seed,pockets):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    name = "shingle_"+key
    bank = Drift(seed,pockets)
    bank.grow()
    bank.bake(name)
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    points = [export.axes(p) for p in bank.points]
    bounds = [tuple(f(axis) for axis in zip(*points)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{"Coral":(.35,.54)},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1] <= 9200
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes() == data


if __name__ == "__main__":
    build("a",891,[(-2.8,-.17),(-1,.39),(-.42,.34),(.88,.18),(2.27,-.42)])
    build("b",832,[(-2.67,.59),(-2,.14),(-.97,-.48),(1.65,.14),(2.55,.17)])
    build("c",816,[(-2.52,-.25),(-.49,-.38),(.42,-.31),(.53,.49),(2.78,.71)])
