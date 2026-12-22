"""Regenerate terminal almond trees with Blender Python, Z-up in metres."""
from pathlib import Path
from math import cos, sin, tau, sqrt
from random import Random
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export

UP = Vector((0,0,1))
CENTER = UP*5
LEAVES = ["657d43", "5d774b", "71884d", "516a3a", "658353", "627738"]
BARK = "6c5842"


def radial(a):
    return Vector((cos(a),sin(a),0))


class Tree:
    def __init__(self, seed):
        self.rng = Random(seed)
        self.rand = self.rng.uniform
        self.points, self.colors, self.faces = [], [], []

    def point(self, p, hexcolor, light):
        self.points.append(p.copy())
        self.colors.append([((v+14.025)/269.025)**2.4*light for v in bytes.fromhex(hexcolor)])
        return len(self.points)-1

    def limb(self, centers, radii, sides):
        axis = (centers[-1]-centers[0]).normalized()
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        ring = []
        streak = [self.rand(.68,1.19) for i in range(sides)]
        for p, r in zip(centers,radii):
            last, ring = ring, []
            for i in range(sides):
                a = tau*i/sides
                off = (u*cos(a)+v*sin(a))*r*self.rand(.93,1.07)
                q = p+off
                q.z = max(0,q.z)
                ring.append(self.point(q,BARK,streak[i]*min(1,.51+.48*q.z)))
            if last:
                for j in range(sides):
                    self.faces.append((last[j-1],last[j],ring[j],ring[j-1]))
        self.faces.append(ring)

    def rosette(self, p, radius, angle):
        # Alternate the leaf rise and roll. The broad distal shoulders
        # droop away from the curved center ridge of each blade.
        rand = self.rand
        tone = self.rng.choice(LEAVES)
        for i in range(9):
            a = angle + 2.4*i + rand(-.18,.18)
            d, w = radial(a), radial(a+tau/4)
            h = rand(-.52,.09)+.14*i
            scale = radius*rand(.77,1.20)*(1-.023*i)
            blade = (d+h*UP)*scale
            side = (w+UP*rand(-.41,.41))*scale*rand(.28,.38)
            tip = p+blade
            mid = p+blade*.52+UP*scale*rand(.13,.21)
            left = p+blade*.61+UP*scale*.069
            tip += w*rand(-.045,.045)*scale
            color = tone if i < 7 else self.rng.choice(LEAVES+["88964a"])
            if self.rng.random() < .019:
                color = self.rng.choice(["a77f38","96532c"])
            base = self.point(p,color,.63)
            ridge = self.point(mid,color,1.32)
            l = self.point(left-side,color,.94)
            r = self.point(left+side,color,.86)
            t = self.point(tip,color,1.21)
            self.faces.extend([(base,l,ridge),(ridge,l,t),(base,ridge,r),(ridge,t,r)])

    def grow(self, tiers, lean):
        rand = self.rand
        bend = radial(rand(0,tau))
        def trunk(z):
            return UP*z+lean*(z/9)**1.5+bend*(.16*sin(z*1.1))
        levels = [0,.29,1.06,2.24,3.48,5.0,6.6,7.82,8.54]
        self.limb([trunk(z) for z in levels],[.46,.39,.295,.27,.225,.194,.14,.095,.033],9)
        for i in range(7):
            d = radial(i*tau/7+rand(-.27,.27))
            self.limb([trunk(rand(.56,.91)),d*.48+UP*.19,d*rand(.79,1.44)+UP*.018],
                      [.195,.158,.036],5)
        phase = rand(0,tau)
        for count, start, reach, lift in tiers:
            phase += 2.4
            for i in range(count):
                a = phase+tau*i/count+rand(-.22,.22)
                d,w = radial(a),radial(a+tau/4)
                root = trunk(start+rand(-.23,.23))
                span = reach*rand(.87,1.08)
                high = lift+rand(-.27,.28)
                elbow = root+d*span*.31+UP*high*.55+w*rand(-.23,.23)
                fork = root+d*span*.63+UP*high*.78
                tip = root+d*span+UP*high+w*rand(-.18,.18)
                self.limb([root,elbow,fork,tip],[.127,.092,.059,.017],5)
                scale = rand(.72,.86)
                self.rosette(tip,scale,a)
                for j in range(5):
                    base = elbow if j < 2 else fork
                    side = (-1 if j%2 else 1)
                    target = base + d*span*rand(.12,.32)+w*side*rand(.44,.98)
                    target += UP*rand(-.12,.66)
                    if j == 4:
                        target = fork+UP*rand(.52,.94)-d*.25
                    mid = base.lerp(target,.53)+d*.045-UP*.035
                    self.limb([base,mid,target],[.051,.032,.009],3)
                    self.rosette(target,scale*rand(.83,1.09),a+side)
        self.rosette(trunk(8.54),.82,phase)
        # Keep the root fixed as the canopy is fitted to the instancer.
        for axis,limit in enumerate((4.55,4.55,9.65)):
            scale = limit/max(abs(p[axis]) for p in self.points)
            for p in self.points:
                p[axis] *= scale
        assert max((p-CENTER).length for p in self.points)<7

    def bake(self,name):
        # Sample overhead transmittance through the actual crown. Keep
        # indirect skylight in the lowest tiers and the shaded bark.
        tree = BVHTree.FromPolygons(self.points,self.faces)
        rays = []
        for i in range(12):
            z = (i+.5)/12
            rays.append(radial(2.4*i)*sqrt(1-z*z)+UP*z)
        rgba = []
        for p,color in zip(self.points,self.colors):
            visibility = sum(tree.ray_cast(p+d*.035,d,5)[0] is None for d in rays)/len(rays)
            light = .51+.71*visibility
            rgba.extend([light*color[0]*(1+.13*visibility),light*color[1],light*color[2],1])
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points,[],self.faces)
        mesh.polygons.foreach_set("use_smooth",[True]*len(self.faces))
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
        attr.data.foreach_set("color",rgba)
        mat = bpy.data.materials.new("Talisay")
        mat.roughness, mat.metallic = .81,0
        mat.use_nodes = True
        color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name = "Color"
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = mat.roughness
        mat.node_tree.links.new(color.outputs[0],shader.inputs[0])
        mesh.materials.append(mat)
        mesh.update()
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def build(key,seed,lean,tiers):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    name = "talisay_"+key
    tree = Tree(seed)
    tree.grow(tiers,Vector((*lean,0)))
    tree.bake(name)
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    points = [export.axes(p) for p in tree.points]
    bounds = [tuple(f(axis) for axis in zip(*points)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{"Talisay":(.42,.42)},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1] <= 9000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes() == data


if __name__ == "__main__":
    build("a",434,(.53,-.22),[(7,2.63,3.61,1.55),(7,4.4,3.52,1.37),(6,6,2.82,1.31),(5,7.6,1.85,.95)])
    build("b",468,(-.71,.37),[(6,2.24,3.32,1.78),(8,3.91,3.78,1.56),(7,5.9,3.22,1.64),(4,7.65,1.51,.91)])
    build("c",552,(.23,.79),[(8,2.82,3.68,1.82),(7,4.87,3.4,1.4),(5,6.39,2.76,.95),(5,7.81,2.04,.82)])
