"""Rebuild six Yulin stockpile units with python -B Art/SteelStock/steelstock.py.

The caller supplies alignment, colour and the contact stain. In the WFR,
vertex byte 22 marks surfaces that multiply the chosen linear stock colour.
"""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'Workshop'))
from workshop import box, export, face, materials, PALETTE, panel, part, reset

SIDES = (-1,1)
PREVIEW = {"form":("d9aa53",.82,.61),"plate":("8a9096",.95,.58)}
PALETTE.clear()
PALETTE.update(timber=("8a6c48",.35,.52),galv=("b9bec2",.95,.6),steel=("8a9096",.95,.58),
               skin=("ffffff",1/255,.61))


def finish(kind):
    tint,sar,ir = PREVIEW[kind]
    # Reserve SAR code 1 for the tintable material until the final packing step.
    PALETTE["skin"] = ("ffffff",1/255,ir)
    reset()
    for name,rough,metal in [("timber",.86,0),("skin",.62,.22 if kind=="form" else .47)]:
        m = materials[name]
        m.roughness,m.metallic = rough,metal
        shader = m.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Metallic"].default_value = metal
        shader.inputs["Roughness"].default_value = rough
    tree = materials["skin"].node_tree
    mix = tree.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1
    mix.inputs[2].default_value = tuple(((v+14.025)/269.025)**2.4 for v in bytes.fromhex(tint))+(1,)
    shader = tree.nodes.get("Principled BSDF")
    tree.links.new(shader.inputs[0].links[0].from_socket,mix.inputs[1])
    tree.links.new(mix.outputs[0],shader.inputs[0])


def top(x,y,z,l,w,mat,k):
    face([(x+d*l,y+e*w,z) for d,e in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],mat,k)


def end(x,y,z,w,h,mat,k):
    pts = [(x,y+d*w,z+e*h) for d,e in [(-.5,0),(.5,0),(.5,1),(-.5,1)]]
    face(pts if x>0 else pts[::-1],mat,k)


def pallet(length,rng):
    l,w = .91*length,.91*2.7
    for y in (0,-1.061,1.061):
        box(0,y,.11,l,.305,.171,"timber",rng.uniform(.69,.9))
        for s in SIDES:
            for i in range(4):
                u = y+rng.uniform(-.142,.122)
                end(s*(l/2+.001),u,.121,.017,rng.uniform(.041,.152),"timber",.44)
    n = 5 if length<5 else 9
    for j in range(n):
        x = (j/(n-1)-.5)*(l-.27)
        box(x,0,.281,.27,w,.069,"timber",rng.uniform(.69,.98))
    part("01 • Timber runners and deck boards")


def form(n,height,rng):
    # Cast flanges bound a recessed web on each lift, with open shadow
    # beneath the upper lip. Stiffeners follow the cover bar spacing.
    for j in range(n):
        z = .35+j*.58
        h = .65 if j==n-1 else .58
        k = rng.uniform(.86,1)
        box(0,0,z,4.5,2.698 if j else 2.7,.068,"skin",k*.78)
        box(0,0,z+.066,4.298,2.497,h-.132,"skin",k*.68)
        box(0,0,z+h-.071,4.49,2.692,.071,"skin",k)
        for s in SIDES:
            for i in range(-2,3):
                x = 1.063*i
                box(x,s*1.287,z+.067,.094,.119,h-.136,"skin",k*.96)
                for t in SIDES:
                    if abs(i)==2 and t*i>0:
                        continue
                    u = x+t*.168
                    v = z+h*.53
                    # Tie sockets in the recessed face.
                    face([(u+.052*cos(a*tau/6),s*1.251,v+.052*sin(a*tau/6))
                          for a in range(6)][::-s],"skin",.19)
            for i in (-1,0,1):
                y = i*1.05
                box(2.193*s,y,z+.067,.107,.11,h-.136,"skin",k*.91)
            for y in (-.546,.546):
                end(2.152*s,y,z+.167,.68,.17,"skin",.48)
                end(2.156*s,y,z+.216,.462,.072,"skin",.23)
        # Thin dark line at the interface of two tiers.
        if j:
            for s in SIDES:
                panel(0,s*1.35,z+.004,4.477,.019,"skin",.25)
    part("02 • Flanged moulds, lifting recesses and tie sockets")

    z = height+.38
    box(0,0,z-.03,4.11,2.31,.03,"timber",.56)
    for i in range(11):
        y = (i-5)*.21
        k = rng.uniform(.79,1.18)
        top(0,y,z+.002,4.098,.198,"timber",[.71*k,k,.86*k,.77*k])
        for j in range(5):
            u = rng.uniform(-1.76,1.68)
            v = y+rng.uniform(-.083,.058)
            face([(u-.235,v,z+.004),(u+.274,v+.015,z+.004),(u,v+.031,z+.004)],
                 "timber",rng.uniform(.46,1.22))
    for x in (-1.15,0,1.15):
        top(x,0,z+.006,.256,2.304,"timber",.44)
        box(x,0,z,.17,2.59,.112,"skin",.97)
        for s in SIDES:
            top(x+.071*s,0,z+.114,.021,2.584,"skin",.68)
            for r,h,k in [(.059,.116,.61),(.038,.12,1)]:
                face([(x+r*cos(i*tau/6),s*1.037+r*sin(i*tau/6),z+h) for i in range(6)],"steel",k)
        for i in range(6):
            y = rng.uniform(-1.167,1.153)
            top(x+rng.uniform(-.044,.044),y,z+.115,.026,rng.uniform(.057,.159),"skin",.63)
    part("03 • Timber cover, three hold-down bars and hex bolts")


def plate(n,height,rng):
    # Six cut plates per pack, thin exposed highlights above dark interfaces.
    for j in range(n):
        base = .35+.58*j
        lift = .65 if j==n-1 else .504
        pitch = lift/6
        if j:
            for x in (-3.34,0,3.34):
                box(x,0,base-.076,.23,2.581,.076,"timber",.74)
        for i in range(6):
            z = base+i*pitch
            dx = rng.uniform(-.028,.028)
            dy = rng.uniform(-.012,.012)
            l = 9.4 if i==0 else 9.334
            w = 2.656 if i==0 else 2.629
            if i==0:
                dx,dy = 0,0
            k = rng.uniform(.67,.98)
            box(dx,dy,z,l,w,pitch-.001 if i==5 else pitch-.007,"skin",k)
            for s in SIDES:
                panel(dx,dy+s*(w/2+.001),z+pitch-.024,l-.035,.016,"skin",.95)
                end(dx+s*(l/2+.001 if i else l/2-.001),dy,z+.003,w-.021,.022,"skin",.35)
                for t in SIDES:
                    u = dx+t*rng.uniform(.57,3.8)
                    panel(u,dy+s*(w/2+.004),z+.015,rng.uniform(.24,1.46),.026,"skin",k*.63)
    part("02 • Plate packs, cut edges and separator blocks")

    z = height+.35
    # Scale patches and long rubbed tracks under the strapping.
    top(0,0,z,9.249,2.57,"skin",[.83,.76,.94,.69])
    for i in range(51):
        x,y = rng.uniform(-3.66,3.66),rng.uniform(-1.19,1.16)
        v = rng.uniform(.011,.102)
        face([(x-.61,y,z+.003),(x+.85,y+.014,z+.003),(x+.37,y+v,z+.003)],
             "skin",rng.uniform(.55,.97))
    for s in SIDES:
        x = s*9.4*.29
        top(x,0,z+.008,.252,2.576,"skin",.37)
        box(x,0,z-.017,.18,2.592,.065,"galv",.96)
        for t in SIDES:
            box(x,t*1.318,.345,.18,.062,height+.014,"steel",.84)
            box(x,t*1.306,z-.093,.224,.085,.103,"galv",.79)
            panel(x,t*1.35,.452,.116,.141,"steel",.58)
            top(x+t*.073,0,z+.05,.017,2.52,"galv",.63)
        panel(x,1.35,z-.314,.215,.141,"galv",.86)
    part("03 • Mill scale, zinc straps and edge protectors")


def build(kind,n):
    rng = Random(419*n+len(kind))
    finish(kind)
    length = 4.5 if kind=="form" else 9.4
    h = .65+.58*(n-1)
    pallet(length,rng)
    (form if kind=="form" else plate)(n,h,rng)
    name = f"stock_{kind}_{n}"
    path = HERE/(name+".blend")
    for obj in bpy.context.scene.objects:
        assert not obj.data.validate(),obj.name
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    bounds = ((-length/2,.11,-1.35),(length/2,h+(.50 if kind=="form" else .40),1.35))
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    blob = bytearray(export.encode(name))
    count = export.HEADER.unpack_from(blob)[1]
    tinted = 0
    for i in range(count):
        start = 12+i*24
        if blob[start+15]==1:
            assert len(set(blob[start+16:start+19]))==1
            blob[start+15] = export.byte(PREVIEW[kind][1])
            blob[start+22] = 1
            tinted += 1
    export.validate(name,blob)
    print(tinted,"tinted vertices")
    assert 0<tinted<count<=2700
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    out = export.OUTPUT/(name+".wfr")
    out.write_bytes(blob)
    assert out.read_bytes()==blob


if __name__ == "__main__":
    for kind in PREVIEW:
        for tier in range(1,4):
            build(kind,tier)
