"""Run python Art/Wrack/wrack.py with bpy for three beached wrack strips."""
from pathlib import Path
from math import sin, cos, pi, tau
from random import Random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export

UP = Vector((0,0,1))
WOOD = ("a38d70","ab9780","917c62","ac9d89","b19e82","806b54")
KELP = ("666243","696339","7c6a41","545038","675239","827246")


def direction(angle):
    return Vector((cos(angle),sin(angle),0))


class Batch:
    def __init__(self, rng):
        self.rng = rng
        self.verts, self.faces, self.colors = [], [], []

    def point(self, pos, tint, light=1):
        # The buried edge picks up damp sand and crevice shade.
        damp = max(0,min(1,1-pos.z*11))
        rgb = tuple(((v+14.025)/269.025)**2.4*light*(1-damp*k)
                    for v,k in zip(bytes.fromhex(tint),(.51,.49,.45)))
        self.verts.append(pos)
        self.colors.append(rgb+(1,))
        return len(self.verts)-1

    def join(self, a, b):
        for i in range(len(a)):
            self.faces.append((a[i-1],a[i],b[i],b[i-1]))

    def stick(self, path, radius, taper, n, tint):
        # Transport a fluted, slowly twisting section down the branch.
        rng = self.rng
        grain = [rng.uniform(.63,1.27) for _ in range(n)]
        profile = [rng.uniform(.81,1.12) for _ in range(n)]
        rings = []
        axis = UP
        for j,p in enumerate(path):
            t = j/(len(path)-1)
            d = (path[min(j+1,len(path)-1)]-path[max(j-1,0)]).normalized()
            side = d.cross(axis).normalized()
            axis = side.cross(d).normalized()
            r = radius*(1-(1-taper)*t)*(1+.09*sin(t*tau*3))
            row = []
            for i in range(n):
                a = i*tau/n+t*.9
                outward = axis*cos(a)+side*sin(a)
                q = p+outward*r*profile[i]*rng.uniform(.95,1.05)
                if j in (0,len(path)-1):
                    q += d*r*rng.uniform(-.29,.29)
                light = (.88+.22*outward.z)*grain[i]*rng.uniform(.87,1.12)
                row.append(self.point(q,tint,light))
            if rings:
                self.join(rings[-1],row)
            rings.append(row)
        for end, sign in [(0,-1),(-1,1)]:
            outer = rings[end][::sign]
            p = path[end]
            d = (p-path[end-sign]).normalized()
            r = radius*(taper if end else 1)
            inner = []
            for i,idx in enumerate(outer):
                q = p+(self.verts[idx]-p)*.74
                inner.append(self.point(q+d*r*rng.uniform(-.23,.28),"cfb995",rng.uniform(.72,1)))
                if n>6 and i%2==0:
                    tip = self.point(q+d*r*rng.uniform(.58,1.31),"cfbc9b",1.21)
                    self.faces.append((outer[i-1],idx,tip))
            self.join(outer,inner)
            core = self.point(p-d*r*.22,"876d50",.73)
            for i in range(n):
                self.faces.append((inner[i-1],inner[i],core))

    def ribbon(self, path, width, tint):
        rng = self.rng
        prev = []
        for i,p in enumerate(path):
            t = i/(len(path)-1)
            d = path[min(i+1,len(path)-1)]-path[max(0,i-1)]
            side = (UP.cross(d).normalized()+UP*rng.uniform(-.52,.52))
            w = width*(.21+.9*sin(pi*t)**.65)
            row = [self.point(p+side*w*s,tint,.89+s*.16+t*.22) for s in (-1,1)]
            if prev:
                self.faces.extend([(prev[1],prev[0],row[1]),(prev[0],row[0],row[1])])
            prev = row

    def link(self, label, mat):
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata(self.verts,[],self.faces,shade_flat=False)
        if label.startswith("Wrack"):
            for poly in mesh.polygons:
                if len(poly.vertices)==3 and poly.index < self.chip_start:
                    poly.use_smooth=False
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        attr.data.foreach_set("color",[v for col in self.colors for v in col])
        mesh.update()
        assert not mesh.validate()
        bpy.context.collection.objects.link(bpy.data.objects.new(label,mesh))


def driftwood(batch, variant):
    rng = batch.rng
    length = (3.52,2.61,3.02)[variant]
    radius = (.123,.155,.099)[variant]
    path = []
    for j in range(19):
        t = j/18
        x = (t-.5)*length
        y = .17*sin(t*5+variant)+.048*cos(13*t+variant)
        z = .071+.044*sin(10*t+variant)+.032*cos(5*t)
        path.append(Vector((x,y,z)))
    batch.stick(path,radius,.43,18,WOOD[variant])
    # An exposed root fan at the butt, and high broken forks further out.
    for j in range(9):
        start = path[j%3 if j<4 else 4+3*(j-4)]
        angle = pi+(-1.23+j*.79) if j<4 else (-1)**j*rng.uniform(.59,1.37)
        extent = rng.uniform(.37,.78)
        height = .29 if j in (2,5) else rng.uniform(.02,.135)
        out = direction(angle)
        side = UP.cross(out)
        branch = []
        for k in range(8):
            t = k/7
            p = start+out*t*extent+side*.069*sin(t*6)
            p.z = start.z*(1-t)+.023*t+height*sin(t*pi)
            branch.append(p)
        batch.stick(branch,rng.uniform(.034,.062),rng.uniform(.18,.54),8,rng.choice(WOOD))
        for k in (3,5):
            shoot = direction(angle+(-1 if k==3 else 1)*rng.uniform(.46,.94))
            tip = branch[k]+shoot*rng.uniform(.16,.34)
            tip.z = rng.uniform(.014,.16)
            mid = (branch[k]+tip)*.5+side*.042
            batch.stick([branch[k],mid,tip],.018,.37,5,rng.choice(WOOD))


def strandline(batch):
    rng = batch.rng
    for j in range(4):
        start = Vector((rng.uniform(-2.51,1.99),(-1)**j*rng.uniform(.41,.71),.022))
        angle = rng.uniform(-.21,.21)
        out = direction(angle)
        side = UP.cross(out)
        path = [start+out*(k*.076)+side*.05*sin(k*.34)+UP*.034*sin(k*.31) for k in range(11)]
        batch.stick(path,.018,.37,5,"977b4e")
        for k,p in enumerate(path[1:]):
            for s in (-1,1):
                if rng.random()<.28:
                    continue
                d = (side*s+out*.56)*rng.uniform(.084,.294)*(1-.05*k)
                batch.ribbon([p,p+d*.38+UP*.046,p+d*.76+out*.024,p+d+UP*(.008-p.z)],
                             .021,rng.choice(("ab874d","a2895c","906e42","826139")))
    for j in range(18):
        x = rng.uniform(-2.84,2.84)
        y = rng.choice((-1,1))*rng.uniform(.23,.75)*(1-.051*abs(x))
        start = Vector((x,y,.021))
        out = direction(rng.uniform(-.51,.51))
        side = UP.cross(out)
        path = [start+out*.046*k+side*.037*sin(k*1.24)+UP*.016*sin(k*1.39)
                for k in range(9)]
        batch.ribbon(path,.017,rng.choice(KELP))
        for k in (1,2,4,7):
            p = path[k]
            d = (out*.43+side*(-1)**k)*rng.uniform(.067,.154)
            batch.ribbon([p,p+d*.41+UP*.039,p+d*.78+out*.023,p+d],.024,rng.choice(KELP))
    batch.chip_start = len(batch.faces)
    for j in range(92):
        x = rng.uniform(-3.1,3.1)
        y = rng.uniform(-1.02,1.02)*(1-.064*x*x)
        p = Vector((x,y,.006))
        u = direction(rng.uniform(-1.21,1.21))*rng.uniform(.027,.126)
        v = UP.cross(u)*rng.uniform(.23,.61)
        tint = rng.choice(WOOD+KELP)
        rim = [batch.point(q,tint,rng.uniform(.65,.98)) for q in
               (p-u,p-v,p+u*.84,p+v*.74)]
        tip = batch.point(p+UP*rng.uniform(.017,.047),tint,1.45)
        for i in range(4):
            batch.faces.append((rim[i-1],rim[i],tip))


def build(variant):
    name = "wrack_"+"abc"[variant]
    rng = Random(531+variant*125)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    mat = bpy.data.materials.new("wrack")
    mat.roughness = .88
    mat.use_nodes = True
    vc = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = mat.roughness
    mat.node_tree.links.new(vc.outputs[0],shader.inputs[0])
    wood, debris = Batch(rng), Batch(rng)
    driftwood(wood,variant)
    strandline(debris)
    wood.link("Bleached driftwood",mat)
    debris.link("Wrack and shell grit",mat)
    source = "Wrack/"+name+".blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(export.ROOT/source),compress=True)
    tones = {"wrack":(.25,.56)}
    export.ASSETS[name] = (source,tones,None)
    blob = export.encode(name)
    count = export.HEADER.unpack_from(blob)[1]
    verts = list(export.VERTEX.iter_unpack(blob[12:12+count*24]))
    bounds = tuple(tuple(fn(v[i] for v in verts) for i in range(3)) for fn in (min,max))
    export.ASSETS[name] = (source,tones,bounds)
    export.validate(name,blob)
    assert count <= 6500 and all(-.14<=y<=.48 and x*x+y*y+z*z<4.1**2 for x,y,z,*_ in verts)
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+".wfr")
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == "__main__":
    for variant in range(3):
        build(variant)
