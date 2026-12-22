"""Fiery Cross transit and service sheds. Rebuild with Python and bpy."""
from math import sin, cos, tau
from pathlib import Path
from random import Random
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
import export

# Length, span, eaves, loading bays, one-based open bays, paint and seed.
SHEDS = {
    "blue": (72,34,9,3,(), "blue",105),
    "pair": (72,34,9,3,(2,3), "blue",106),
    "grey": (72,34,9,3,(3,), "grey",107),
    "west": (64,30,9,3,(1,), "blue",35),
    "slate": (64,30,9,3,(), "grey",36),
    "long": (86,26,7.5,7,(5,6), "blue",33),
}
# Optical finish, SAR and IR from target-works.js.
PALETTE = {
    "blue": ("5d83a6",.92,.7), "grey": ("aeb4b9",.94,.72),
    "wall": ("b9b5a8",.7,.55), "render": ("a9a59a",.7,.55),
    "galv": ("b9bec2",.95,.6), "glass": ("2d3f4b",.5,.42),
    "door": ("7b8288",.9,.6), "dark": ("33373b",.7,.5),
    "roofDark": ("4d555c",.9,.7), "void": ("16181a",.12,.4),
    "steel": ("8a9096",.95,.58), "rust": ("956248",.92,.7),
    "red": ("b5382c",.9,.55), "white": ("e7e8e3",.9,.5),
}
materials = {}
faces = []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    materials.clear()
    for key in PALETTE:
        mat = bpy.data.materials.new(key)
        mat.roughness, mat.metallic = (.84,0) if key in ("wall","render","void") else (.53,.33)
        mat.use_nodes = True
        color = mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name = "Color"
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = mat.roughness
        shader.inputs["Metallic"].default_value = mat.metallic
        mat.node_tree.links.new(color.outputs[0],shader.inputs[0])
        materials[key] = mat


def face(points,mat,k=1):
    rgb = [((v+14.025)/269.025)**2.4 for v in bytes.fromhex(PALETTE[mat][0])]
    factors = k if isinstance(k,list) else [k]*len(points)
    colors = [v for f in factors for v in [*(min(1,c*f) for c in rgb),1]]
    faces.append((points,colors,list(materials).index(mat)))


def part(name):
    vertices, polys, colors, ids = {}, [], [], []
    for points, rgba, material in faces:
        polys.append([vertices.setdefault(p,len(vertices)) for p in points])
        colors.extend(rgba)
        ids.append(material)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(list(vertices),[],polys)
    for mat in materials.values():
        mesh.materials.append(mat)
    mesh.polygons.foreach_set("material_index",ids)
    attr = mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="CORNER")
    attr.data.foreach_set("color",colors)
    mesh.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))
    faces.clear()


def solid(lo,hi,mat,k=1):
    face(lo[::-1],mat,k*.6)
    face(hi,mat,k)
    for j in range(len(lo)):
        face([lo[j-1],lo[j],hi[j],hi[j-1]],mat,[k*.75,k*.75,k,k])


def box(x,y,z,l,w,h,mat,k=1):
    def loop(t):
        return [(x+a*l/2,y+b*w/2,t) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    solid(loop(z),loop(z+h),mat,k)


def panel(x,y,z,l,h,mat,k=1):
    p = [(x+a*l/2,y,z+b*h) for a,b in [(-1,0),(1,0),(1,1),(-1,1)]]
    face(p if y<0 else p[::-1],mat,k)


def roof(l,w,h,paint,rand):
    eave, rise = w/2+.7, w*.11
    top = h+rise
    for side in [-1,1]:
        def pt(x,u,offset):
            return (x,side*u*eave,top-rise*u+offset)
        def strip(x,width,start,end,z,mat,k):
            corners = [pt(x+a*width/2,u,z) for a,u in [(-1,start),(1,start),(1,end),(-1,end)]]
            face(corners[::side],mat,k)
        n = round(l/3.6)
        dx = l/n
        strip(0,l+1,0,1,0,paint,.68)
        for j in range(n*3):
            x = -l/2+(j+.5)*dx/3
            shade = rand(.89,1.11)
            if rand(0,1)<.09:
                shade *= rand(.69,1.25)
            strip(x,dx/3,0,1,.035,paint,[shade*.91,shade,shade*1.09,shade*.91])
            # Folded standing seam, occasional wider sheet splice.
            a = x-dx/6
            rib = .068 if j%3==0 else .034
            for sign in [-1,1]:
                pts = [pt(a+rib*sign,0,.035),pt(a,0,.11),pt(a,1,.11),pt(a+rib*sign,1,.035)]
                face(pts[::-sign*side],paint,.63 if sign<0 else 1.22)
            for _ in range(2):
                x0 = x+rand(-.48,.48)
                u = rand(.62,.96)
                face([pt(x0,u,.053),pt(x0+rand(.02,.14),u,.053),pt(x0+.04,1,.053)][::side],
                     paint,rand(.61,.9))
            if rand(0,1)<.10:
                strip(a+.085,.043,.84,1,.058,"rust",.82)
        for j in range(1,n,3):
            x = -l/2+(j+.49)*dx
            strip(x,dx*.62,.255,.585,.122,"steel",.71)
            strip(x,dx*.52,.28,.56,.14,"galv",rand(.97,1.34))
            for u in [.35,.42,.49]:
                strip(x,dx*.53,u-.0025,u+.0025,.161,"steel",.86)
            strip(x,.064,.28,.56,.164,"galv",.67)
            for s in [-1,1]:
                strip(x+s*dx*.26,.07,.57,.72,.075,paint,.69)
        box(0,side*eave,h-.21,l+1,.15,.25,paint,.76)
        box(0,side*(eave+.09),h-.32,l+.4,.37,.22,"steel",.79)
        box(0,side*(eave+.27),h-.21,l+.4,.063,.17,"galv")
        for i in range(round(l/3)):
            x = ((i+.5)/round(l/3)-.5)*l
            box(x,side*(eave+.12),h-.36,.09,.41,.19,"roofDark")
        for s in [-1,1]:
            x = s*(l/2+.5)
            face([pt(x,0,-.21),pt(x,1,-.21),pt(x,1,.04),pt(x,0,.04)][::s*side],paint,.8)
            strip(x-s*.19,.38,0,1,.087,paint,1.08)
    box(0,0,top-.08,l*.82,1,.23,paint,.82)
    for i in range(round(l/22)):
        x = ((i+.5)/round(l/22)-.5)*l
        def ring(r,z):
            return [(x+r*cos(tau*j/12),r*sin(tau*j/12),top+z) for j in range(12)]
        solid(ring(.64,-.16),ring(.52,.28),"galv")
        solid(ring(.46,.28),ring(.46,.62),"dark")
        for z in [.37,.48,.6]:
            solid(ring(.55,z),ring(.51,z+.048),"steel")
        solid(ring(.62,.63),ring(.42,.76),"galv",1.12)
    part("Roof • folded panels, skylights and ridge vents")


def envelope(l,w,h,count,rand):
    # Leave the first three metres under the front canopy recessed.
    b = w/2
    dh = min(5.5,h*.72)
    box(0,1.5,0,l,w-3,h,"wall")
    box(0,-b+1.5,dh,l,3,h-dh,"wall")
    for s in [-1,1]:
        x = s*l/2
        face([(x,-b-.7,h),(x,b+.7,h),(x,0,h+w*.11)][::s],"wall",.9)
        for j in range(-4,5):
            y = j*w/9
            box(x,y,0,.23,.18,h,"render")
            if j%2==0:
                box(x+s*.09,y,h*.57,.19,2.75,1.73,"dark")
                for k in range(8):
                    box(x+s*.21,y,h*.57+.13+.19*k,.15,2.68,.087,"steel")
        box(x,0,0,.29,w,.51,"render",.84)
        box(x,0,h+.25,.24,3.7,1.24,"dark")
        for j in range(6):
            box(x+s*.14,0,h+.31+j*.19,.24,3.64,.091,"galv")
    bays = round(l/7)
    for s in [-1,1]:
        y = b*s
        for i in range(bays):
            x = ((i+.5)/bays-.5)*l
            length = l*.74/bays
            z = h*.8
            box(x,y+s*.067,z-.09,length+.22,.19,h*.125+.18,"steel",.81)
            for j in range(4):
                panel(x+length*(j-1.5)/4,y+s*.17,z,length/4-.063,h*.125,"glass",rand(.7,1.35))
            box(x,y+s*.18,z-.11,length+.31,.32,.09,"galv")
            box(x,y+s*.16,z+h*.125+.035,length+.32,.35,.08,"render",1.12)
            x -= .45*l/bays
            box(x,y,.41 if s>0 else dh,.19,.19,h-(.41 if s>0 else dh),"render")
        for i in range(count+1):
            x = -l/2+i*l/count
            if i in (0,count):
                x += .53 if i==0 else -.53
            box(x,y+s*.19,0,.19,.2,h-.3,"galv",.88)
            box(x,y+s*.52,h-.51,.19,.68,.2,"steel")
            for z in [.4,2.49,h-.89]:
                box(x,y+s*.16,z,.25,.31,.09,"roofDark")
            for j in range(3):
                panel(x+.21+j*.087,y+s*.015,.15,.083,rand(.42,1.97),"render",rand(.56,.86))
    box(0,b,0,l,.28,.48,"render",.85)
    part("Rendered shell • gables, clerestory and drainage")


def shutters(l,w,h,count,opened,rand):
    y = -w/2
    dh = min(5.5,h*.72)
    spacing = l/count
    for i in range(count):
        x = -l/2+(i+.5)*spacing
        for s in [-1,1]:
            wing = (spacing-7)/2
            cx = x+s*(3.5+wing/2)
            box(cx,y+1.5,0,wing,3,dh,"wall")
            box(cx,y,0,wing,.27,.48,"render",.78)
            box(x+s*3.57,y-.073,0,.21,.26,dh,"steel")
            box(x+s*3.67,y-.13,dh-.47,.34,.35,.23,"dark")
            box(x+s*3.67,y-.315,dh-.425,.26,.035,.15,"white")
            for j in range(4):
                panel(x+s*(3.89+j*.077),y-.012,dh-rand(.46,1.49),.069,.46,"render",.81)
        box(x,y-.48,dh,7.6,1.12,.26,"roofDark")
        box(x,y-1.04,dh+.18,7.62,.075,.1,"galv")
        if i+1 in opened:
            box(x,y+2.88,0,7,.22,dh,"void")
            box(x,y+1.46,0,7,2.94,.069,"dark")
            for s in [-1,1]:
                box(x+s*3.46,y+1.5,0,.088,3,dh,"void",1.74)
                for j in [1,2]:
                    box(x+s*3.37,y+j,0,.11,.13,dh,"dark",.62)
            box(x,y+1.5,dh-.075,7,3,.08,"void")
            box(x,y,dh-.39,7,.14,.39,"door")
        else:
            box(x,y+.07,0,7,.21,dh,"door",rand(.89,1.06))
            for j in range(1,36):
                panel(x,y-.061,dh*j/36,6.93,.064 if j%6==0 else .025,
                      "dark" if j%6==0 else "door",.86 if j%6==0 else .68)
            box(x,y-.067,0,7,.136,.14,"dark")
            for s in [-1,1]:
                box(x+s*2.91,y-.14,.76,.31,.091,.07,"galv")
        if count==3:
            cx = x+(-1 if i==1 else 1)*6.1
            box(cx,y-.1,0,1.47,.24,2.64,"roofDark")
            box(cx,y-.24,.053,1.27,.12,2.49,"door")
            panel(cx,y-.31,1.42,.87,.68,"glass")
            box(cx+.39,y-.35,1.06,.24,.1,.065,"galv")
            box(cx-1.32,y-.25,.79,.57,.49,.78,"red",.86)
            box(cx-1.32,y-.51,1.18,.31,.04,.11,"white")
            box(cx,y-.41,2.68,1.98,.88,.12,"steel")
    part("Loading bays • shutters, entries and work lights")


def build(key,l,w,h,count,opened,paint,seed):
    reset()
    rand = Random(seed).uniform
    roof(l,w,h,paint,rand)
    envelope(l,w,h,count,rand)
    shutters(l,w,h,count,opened,rand)
    name = "workshop_"+key
    path = HERE/(name+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    points = [export.axes(v.co) for obj in bpy.context.scene.objects for v in obj.data.vertices]
    assert max(sum(c*c for c in p) for p in points)<2500
    bounds = [tuple(f(axis) for axis in zip(*points)) for f in (min,max)]
    export.ASSETS[name] = (str(path.relative_to(export.ROOT)),{k:v[1:] for k,v in PALETTE.items()},bounds)
    data = export.encode(name)
    export.validate(name,data)
    assert export.HEADER.unpack_from(data)[1]<=32000
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    output = export.OUTPUT/(name+".wfr")
    output.write_bytes(data)
    assert output.read_bytes()==data


if __name__ == "__main__":
    for variant,spec in SHEDS.items():
        build(variant,*spec)
