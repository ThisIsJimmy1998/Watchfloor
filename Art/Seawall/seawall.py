"""Rebuild Yulin's 64 m alternating quay faces with python Art/Seawall/seawall.py."""
from math import sin, cos, tau
from pathlib import Path
from random import Random
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export


def rgba(color, factor=1):
    return tuple(((c+14.025)/269.025)**2.4 * factor for c in bytes.fromhex(color)) + (1,)


class Veneer:
    # Coordinates in elevation. The face looks out to sea, along game +Z.
    def __init__(self):
        self.vertices, self.polys, self.colors = {}, [], []

    def face(self, points, depth, colors):
        self.polys.append([self.vertices.setdefault((x,-depth,y),len(self.vertices))
                           for x,y in points])
        self.colors.extend(colors)

    def rect(self, x, y, w, h, depth, tint, light=(1,1,1,1)):
        self.face([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],depth,
                  [rgba(tint,k) for k in light])

    def mesh(self, name, material):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(list(self.vertices),[],self.polys)
        mesh.materials.append(material)
        attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="CORNER")
        attr.data.foreach_set("color",[v for col in self.colors for v in col])
        mesh.update()
        bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))


def drain(surface, x, y, rng):
    # Rust leaching from a recessed iron grate beneath the apron.
    for i in range(9):
        u = x + (i-4)*.057
        base = rng.uniform(.98,2.13)
        surface.rect(u-.03,base,.061,y-base,.129,"83776a",(1,1,.56,.72))
    surface.rect(x-.38,y-.26,.76,.52,.132,"85847e",(.73,.88,1,1))
    surface.rect(x-.325,y-.19,.65,.38,.135,"4d4c45")
    surface.rect(x-.29,y-.157,.58,.30,.138,"393b38",(.94,.94,.54,.54))
    for n in range(-3,4):
        surface.rect(x+.08*n-.012,y-.16,.024,.31,.141,"696862",(.64,.82,1,.75))
    surface.rect(x-.33,y-.21,.66,.056,.15,"9f998e",(.85,.85,1.13,1.13))


def panel(surface, start, rng):
    # Two lifts per pour with a heavier cap. Continuous waterline across tiles.
    cement = rng.choice(["92948f","9b9c96","9a9993","959691","96948d"])
    previous = None
    for col in range(33):
        x = start+col*.25
        tide = .76+.115*sin(x*tau/16)+.084*sin(x*tau/4)+rng.uniform(-.068,.068)
        brightness = rng.uniform(.9,1.05)
        if abs(x) == 32:
            tide, brightness = .76,1
        column = []
        for y, tone, value in [
            (0,"444a46",.73),(.33,"515650",.93),
            (tide-.108,"64685b",.91),(tide,"676c60",1),
            (tide+.036,"85877c",1),(tide+.17,"929288",1.06),
            (1.39,cement,.92),(2.23,cement,1),(2.28,cement,.84),
            (2.39,cement,1.03),(3.28,cement,1),(3.77,cement,.76),
            (3.82,cement,.57),(3.85,"adaea7",1.04),(4.2,"a6a69f",.97)
        ]:
            shade = 1 if abs(x)==32 else rng.uniform(.94,1.066)
            column.append(((x,y),rgba(tone,value*brightness*shade)))
        if previous:
            for i in range(1,len(column)):
                quad = [previous[i-1],column[i-1],column[i],previous[i]]
                surface.face([q[0] for q in quad],.09,[q[1] for q in quad])
        previous = column

    # Cold joints, paired form tie plugs and hairline panel edges.
    surface.rect(start,2.266,8,.023,.096,"72746e")
    surface.rect(start,3.807,8,.028,.096,"61635f")
    for j in range(1,4):
        surface.rect(start+2*j,1.04,.022,2.76,.099,"797b74",(.89,1,1,.86))
    for j in range(8):
        x = start+j+.5
        for y in [1.61,2.59,3.48]:
            loop = [(x+.038*cos(k*tau/6),y+.038*sin(k*tau/6)) for k in range(6)]
            surface.face(loop,.12,[rgba("767771",k) for k in (1,.87,.81,.89,1.3,1.33)])
    for x in [start,start+8-.036]:
        surface.rect(x,0,.036,4.2,.112,"63645f",(.4,.4,1,1))
    surface.rect(start+.036,1.13,.024,3.07,.113,"aaa99f",(.68,.76,1,1))
    surface.rect(start+4,3.84,.04,.36,.108,"737571")

    # Broken cap arrises, isolated spalls and mineral trails.
    for j in range(23):
        x = start+rng.uniform(.22,7.78)
        y = rng.choice([3.8,3.8,2.25,4.19])
        width = rng.uniform(.033,.197)
        surface.face([(x-width,y),(x,y-rng.uniform(.025,.11)),(x+width*.64,y)],
                     .115,[rgba("777770",k) for k in (1,1.29,.76)])
    for j in range(13):
        x = start+rng.uniform(.28,7.72)
        y = rng.choice([3.79,3.76,2.25])
        h = rng.uniform(.27,min(1.88,y-1.08))
        color = rng.choice(["99988d","837d70","87877e","ada99b"])
        for k in range(3):
            u = x+k*.049
            w = rng.uniform(.026,.062)
            surface.face([(u+.015,y-h*rng.uniform(.53,1)),(u+w,y),(u,y)],
                         .102+k*.001,[rgba(cement,.97),rgba(color,.92),rgba(color)])
    for j in range(40):
        x = start+rng.uniform(.12,7.88)
        y = .76+.115*sin(x*tau/16)+.084*sin(x*tau/4)+rng.uniform(-.22,.1)
        surface.face([(x-.064,y),(x+.078,y+.015),(x,y+.043)],.106,
                     [rgba(rng.choice(["76786a","636958","87887f"]))]*3)


def build(name, seed, drains):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    m = bpy.data.materials.new("concrete")
    m.roughness = .88
    m.use_nodes = True
    node = m.node_tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Color"
    shader = m.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = m.roughness
    m.node_tree.links.new(node.outputs[0],shader.inputs[0])
    rng = Random(seed)
    for start in range(-32,32,8):
        surface = Veneer()
        panel(surface,start,rng)
        for x in drains:
            if start < x < start+8:
                drain(surface,x,3.13,rng)
        surface.mesh("Cast bay %d" % start,m)
    source = "Seawall/"+name+".blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(export.ROOT/source),compress=True)
    export.ASSETS[name] = (source,{"concrete":(.16,.56)},((-32,0,.09),(32,4.2,.15)))
    blob = export.encode(name)
    export.validate(name,blob)
    nv = export.HEADER.unpack_from(blob)[1]
    assert nv <= 14000
    for row in export.VERTEX.iter_unpack(blob[12:12+nv*24]):
        assert row[3:6] == (0,0,127) and .08999 <= row[2] <= .15001
    path = export.OUTPUT/(name+".wfr")
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == "__main__":
    build("seawall_a",871,[-19.2,5,21.1])
    build("seawall_b",431,[-27, -5.3,15])
