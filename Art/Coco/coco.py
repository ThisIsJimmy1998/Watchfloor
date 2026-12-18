"""Run python Art/Coco/coco.py with bpy to rebuild three ten-metre coconut palms."""
from math import sin, cos, pi, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export

UP = Vector((0,0,1))
TOP = Vector((1.13,0,10))
GREEN = [
    ["667c39","536831","75813d","566f37","698945"],
    ["50743a","426334","63803a","607934","689449"],
    ["797c38","606830","60713c","738541","759452"]
]


class Mesh:
    def __init__(self):
        self.verts, self.faces, self.colors = [], [], []

    def point(self, p, color, brightness):
        self.verts.append(tuple(p))
        self.colors.append(tuple(brightness*((k+14.025)/269.025)**2.4
                                 for k in bytes.fromhex(color))+(1,))
        return len(self.verts)-1

    def connect(self, a, b):
        for i in range(len(a)):
            self.faces.append((a[i-1],a[i],b[i],b[i-1]))

    def link(self, name, mat):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts,[],self.faces,shade_flat=False)
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        attr.data.foreach_set("color",[v for col in self.colors for v in col])
        mesh.update()
        assert not mesh.validate()
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def shaft(rng):
    wood = Mesh()
    ring = []
    h = -.15
    # Scars of shed sheath bases run obliquely around the shaft.
    while h < 9.96:
        bark = rng.choice(["867567","99846d","907861","8c7c6d"])
        phase = rng.random()*tau
        for dz, bump, light in [(0,.004,.47),(.023,.014,1.22),(.062,0,.93)]:
            level = min(10,h+dz)
            t = max(0,level/10)
            radius = .14-.05*t+.96*max(.12-t,0)+1.8*max(t-.93,0)+bump
            centre = Vector((1.13*t*(2-t),-.33*t*(1-t),level))
            row = []
            for i in range(8):
                a = tau*i/8
                p = centre+Vector((radius*cos(a),radius*sin(a),.026*sin(a+phase)))
                if h < 0 and dz == 0:
                    p.z = -.179
                row.append(wood.point(p,bark,light*rng.uniform(.75,1.12)*(.69+.46*t)))
            if ring:
                wood.connect(ring,row)
            ring = row
        h += rng.uniform(.22,.36)
    wood.faces.append(tuple(ring))
    # Short broken sheath stubs and clusters of young fruit.
    for j in range(17):
        a = 2.4*j
        out = Vector((cos(a),sin(a),0))
        side = UP.cross(out)
        base = TOP-UP*(.59-.029*j)+out*.092
        end = base+out*rng.uniform(.24,.4)+UP*rng.uniform(.06,.36)
        ids = [wood.point(p,"906d44",k) for p,k in
               [(base-side*.119,.52),(base+side*.119,.47),(end+side*.07,.91),
                (end+out*.035+UP*.035,1.14),(end-side*.087,.86)]]
        wood.faces.append(tuple(ids))
        if j%3:
            centre = TOP+out*rng.uniform(.32,.43)-UP*rng.uniform(.04,.27)
            prev = []
            for h,w in [(-.15,.05),(-.04,.12),(.095,.101),(.15,.045)]:
                row = [wood.point(centre+Vector((w*cos(i*tau/5),w*sin(i*tau/5),h)),
                                  "9a903e",.68+h*2) for i in range(5)]
                if prev:
                    wood.connect(prev,row)
                prev = row
            wood.faces.append(tuple(prev))
    return wood


def frond(mesh, rng, j, variant):
    upper = j/16
    old = j < (2,1,3)[variant]
    angle = j*2.4+variant*1.5+rng.uniform(-.117,.117)
    out = Vector((cos(angle),sin(angle),0))
    side = UP.cross(out)
    reach = rng.uniform(3.39,4.32)*(1-.54*upper**4)
    lift = rng.uniform(.62,.91)+upper*.96
    drop = rng.uniform(1.9,3.06)-3.49*upper**2
    if j == 16:
        lift,drop = 1.59,-1.47
    curl = rng.uniform(-.57,.57)
    twist = rng.uniform(-.32,.32)
    tint = rng.choice(["957045","a47a46"]) if old else GREEN[variant][(j+variant)%4 if j<14 else 4]
    rib = "a88552" if old else "728547"
    def spine(t):
        return TOP+out*(reach*t)+UP*(4*lift*t*(1-t)-drop*t*t)+side*(curl*t*t)
    # Taper the petiole to a triangular rachis.
    prev = []
    for k in range(14):
        t = k/13
        centre = spine(t)
        w = .014+.081*(1-t)**2
        row = [mesh.point(centre+side*(s*w)+UP*(h*w),rib,(.46+t*.6)*light)
               for s,h,light in [(-1,-.39,.87),(1,-.39,.83),(0,.78,1.32)]]
        if prev:
            mesh.connect(prev,row)
        prev = row
    # The overlapping inner portions of the pinnae form a shaded fold.
    # Preserve the broken silhouette by stopping well short of their tips.
    if not old:
        prev = []
        for k in range(12):
            t = (k+1)/13
            row = []
            for s in (-1,0,1):
                w = (.13+.245*sin(pi*t))*(.86+.17*sin(j+3*k+s))
                start = spine(t)
                tangent = (spine(t+.005)-spine(t-.005)).normalized()
                bend = UP*(.046+abs(s)*w*(.25+.28*t+twist*s))
                p = start+side*(w*s)+tangent*(abs(s)*w*(.18+.44*t))-bend
                row.append(mesh.point(p,tint,(.51+.19*upper)*(1+.13*abs(s))))
            if prev:
                for i in range(2):
                    mesh.faces.append((prev[i],row[i],row[i+1],prev[i+1]))
            prev = row
    # Each pinna bends away from the midrib, sweeping forwards and down.
    for k in range(32):
        for s in (-1,1):
            if rng.random() < (.26 if old else .024):
                continue
            t = .087+.887*(k+rng.uniform(.02,.94))/32
            segment = int(t*13)
            base = spine(segment/13).lerp(spine((segment+1)/13),t*13-segment)
            tangent = (spine(t+.005)-spine(t-.005)).normalized()
            span = (.16+.63*sin(pi*t)**.72)*rng.uniform(.79,1.19)
            if old:
                span *= rng.uniform(.48,.96)
            sweep = rng.uniform(.18,.4)+.44*t
            fall = .46+.5*t+twist*s+rng.uniform(-.15,.15)+(.46 if old else 0)
            width = rng.uniform(.059,.108)*(1-.37*t*t)
            light = (.68+.59*upper)*rng.uniform(.77,1.23)
            if not old:
                light *= (.95-.14*upper)*(1+.057*sin(j*1.7))
            roll = rng.uniform(-.46,.46)
            prev = []
            for u,w in [(0,.47),(.35,1),(.73,.62),(1,0)]:
                p = base+span*(side*(s*u)+tangent*(sweep*u)+UP*(.15*u-fall*u*u))
                if w:
                    across = (tangent+UP*(roll*u))*width*w
                    row = [mesh.point(p+sign*across,tint,light*(.7+.43*u+sign*.118))
                           for sign in (-1,1)]
                    if prev:
                        mesh.faces.append(tuple((prev+row[::-1])[::s]))
                    prev = row
                else:
                    tip = mesh.point(p,("a58a4c" if old else "71833e") if rng.random()<.084 else tint,light*(1.1 if old else .97))
                    mesh.faces.append(tuple((prev+[tip])[::s]))


def build(variant):
    name = "coco_"+"abc"[variant]
    rng = Random(721+variant*316)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    mat = bpy.data.materials.new("palm")
    mat.roughness = .82
    mat.use_nodes = True
    vc = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Color"
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = mat.roughness
    mat.node_tree.links.new(vc.outputs[0],shader.inputs[0])
    shaft(rng).link("Ring scars and crown",mat)
    for j in range(17):
        mesh = Mesh()
        frond(mesh,rng,j,variant)
        mesh.link("Frond %02d" % j,mat)
    source = "Coco/"+name+".blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(export.ROOT/source),compress=True)
    tones = {"palm":(.42,.42)}
    export.ASSETS[name] = (source,tones,None)
    blob = export.encode(name)
    count = export.HEADER.unpack_from(blob)[1]
    verts = list(export.VERTEX.iter_unpack(blob[12:12+count*24]))
    bounds = tuple(tuple(fn(v[i] for v in verts) for i in range(3)) for fn in (min,max))
    export.ASSETS[name] = (source,tones,bounds)
    export.validate(name,blob)
    radius = max((x*x+(y-6)**2+z*z)**.5 for x,y,z,*_ in verts)
    print("radius",radius,flush=True)
    assert count <= 10000 and radius < 7 and bounds[0][1] >= -.18
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    path = export.OUTPUT/(name+".wfr")
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == "__main__":
    for variant in range(3):
        build(variant)
