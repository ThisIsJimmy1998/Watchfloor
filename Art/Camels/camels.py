"""Run python Art/Camels/camels.py with bpy to rebuild the three Yulin floats and WFRs."""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export

# SAR, IR, roughness, metallic. Match target-works.js tones.
FINISH = {
    "plate": (.7, .5, .71, .26),
    "rubber": (.25, .55, .91, 0),
    "timber": (.8, .55, .84, 0),
    "steel": (.95, .58, .48, .58),
}
PALETTE = {}
FACES = []
SIDES = (-1, 1)


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    for name, (_, _, rough, metal) in FINISH.items():
        m = bpy.data.materials.new(name)
        m.roughness, m.metallic = rough, metal
        m.use_nodes = True
        vc = m.node_tree.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Color"
        shader = m.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Roughness"].default_value = rough
        shader.inputs["Metallic"].default_value = metal
        m.node_tree.links.new(vc.outputs[0], shader.inputs[0])
        PALETTE[name] = m


def face(points, paint, kind="plate", light=None):
    rgb = [((v + 14.025) / 269.025) ** 2.4 for v in bytes.fromhex(paint)]
    rgba = [tuple(channel * k for channel in rgb) + (1,) for k in light or [1] * len(points)]
    FACES.append((points, rgba, list(PALETTE).index(kind)))


def part(name):
    mesh = bpy.data.meshes.new(name)
    verts, faces, colors, ids = {}, [], [], []
    for points, rgba, index in FACES:
        faces.append([verts.setdefault(p, len(verts)) for p in points])
        colors.extend(rgba)
        ids.append(index)
    mesh.from_pydata(list(verts), [], faces)
    for m in PALETTE.values():
        mesh.materials.append(m)
    mesh.polygons.foreach_set("material_index", ids)
    attr = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="CORNER")
    attr.data.foreach_set("color", [v for color in colors for v in color])
    mesh.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name, mesh))
    FACES.clear()


def rect(x, y, a, b, bevel=0):
    l, r, u, v = x-a/2, x+a/2, y-b/2, y+b/2
    c = bevel
    if c:
        return [(l+c,u), (r-c,u), (r,u+c), (r,v-c), (r-c,v), (l+c,v), (l,v-c), (l,u+c)]
    return [(l,u), (r,u), (r,v), (l,v)]


def circle(x, y, radius, n=8):
    return [(x+radius*cos(i*tau/n), y+radius*sin(i*tau/n)) for i in range(n)]


def slab(loop, z, top, color, kind="plate", closed=False):
    lo, hi = ([(x,y,h) for x,y in loop] for h in (z,top))
    if closed:
        face(lo[::-1], color, kind)
    face(hi, color, kind)
    for i in range(len(loop)):
        face([lo[i-1],lo[i],hi[i],hi[i-1]], color, kind, [.48,.48,.86,.86])


def paint(loop, z, color, kind="plate", light=None):
    face([(x,y,z) for x,y in loop], color, kind, light)


def fender(a, b, side, count, rng):
    # D-section rubber blocks on a continuous backing plate. Taper each end.
    slab(rect(0,side*(b+.05),2*a-.74,.14,.05), -.22,1.13,"414747",closed=True)
    step = (2*a-1)/count
    profile = [(.09,-.18),(.42,-.18),(.595,.04),(.595,.91),(.46,1.12),(.34,1.18),(.09,1.18)]
    for j in range(count):
        x = (j-(count-1)/2)*step
        h = step/2-.035
        rings = []
        for dx, scale in [(-h,.8),(-h+.105,1),(h-.105,1),(h,.8)]:
            rings.append([(x+dx,side*(b+.09+(d-.09)*scale),z) for d,z in profile])
        def rubber(loop, color, shades=None):
            face(loop[::side], color, "rubber", shades and shades[::side])
        rubber(rings[0][::-1],"1b1e20")
        rubber(rings[-1],"1b1e20")
        top = rng.choice(["333539","2e3034","36383a"])
        for k, (left,right) in enumerate(zip(rings,rings[1:])):
            for i, color in enumerate(["171a1e","171a1e","202327","2b2c30","393b3d","424446",top]):
                low, high = (.32,1) if i == 3 else (.55,.55) if k != 1 else (.9,1)
                rubber([left[i-1], left[i], right[i], right[i-1]], color, [low,high,high,low])
        # Recessed fasteners under the rubbing surface.
        for sign in SIDES:
            cx = x+sign*(h-.26)
            cy = side*(b+.225)
            paint(circle(cx,cy,.092),1.183,"141719","rubber")
            paint(circle(cx,cy,.049,6),1.186,"717472","steel")
            for r, tint in [(.106,"181b1f"),(.052,"666764")]:
                rubber([(u,side*(b+(.597 if r>.06 else .600)),v)
                        for u,v in circle(cx,.62,r)[::-1]],tint)
        for _ in range(4):
            u = x+rng.uniform(-.6,.6)*h
            z = rng.uniform(.32,.84)
            rubber([(u-.2,side*(b+.597),z),(u+.23,side*(b+.597),z+.032),
                    (u,side*(b+.597),z-.018)],"47494a")
    part("Rubbing strake %d" % side)


def boards(a, b, rng):
    # Stagger butt joints. Vary lightness across boards and darken perimeter.
    rows = round(2*b/.235)
    pitch = 2*b/rows
    for j in range(rows):
        y = -b+pitch*(j+.5)
        start = -a
        while start < a:
            end = start+(rng.uniform(1.4,4.6) if start == -a else rng.uniform(4,5.2))
            if a-end < 1.1:
                end = a
            length = end-start-.026
            x = (start+end)/2
            z = rng.uniform(1.096,1.105)
            tint = rng.choice(["786954","736453","7f705d","887660","695d50","706153"])
            shade = rng.uniform(.8,1.12)
            edge = .65 if j in (0,rows-1) else 1
            paint(rect(x,y,length,pitch-.018),z,tint,"timber",
                  [edge*shade*.82,edge*shade*.96,edge*shade,edge*shade*.72])
            paint(rect(x,y+pitch/2-.024,length,.02),z+.001,"9d8a73","timber")
            for sign in SIDES:
                paint(rect(x+sign*(length/2-.085),y,.038,.046),z+.003,"42382e","timber")
            for grain in range(3):
                u,v = x+rng.uniform(-.27,.27)*length,y+rng.uniform(-.062,.062)
                paint([(u-length*.19,v),(u+length*.2,v+.009),(u,v+.024)],
                      z+.0015+grain*.0005,rng.choice(["564a3c","948066"]),"timber")
            start = end
    part("Staggered hardwood decking")


def build(name, length, width):
    setup()
    rng = Random(round(width*100))
    a,b = length/2,width/2
    slab(rect(0,0,length-.08,width-.06,.21),-.5,1.035,"353f43",closed=True)
    slab(rect(0,0,length-.05,width-.04,.21),-.17,.17,"252c29",closed=True)
    slab(rect(0,0,length,width,.23),.92,1.09,"262626",closed=True)
    for s in SIDES:
        slab(rect(0,s*(b-.118),length-.5,.236),1.08,1.155,"515b60")
        slab(rect(s*(a-.405),0,.79,width-.46),1.08,1.146,"535b5e")
        for t in SIDES:
            slab(rect(s*(a-.825),t*(b-.115),.39,.18),1.149,1.16,"c59a50")
        for i in range(-int(a)+1,int(a)):
            paint(circle(i,s*(b-.126),.055,6),1.159,"959894","steel")
        # End plate stiffeners and streaks of oxidized paint.
        for i in range(-int(b/.66),int(b/.66)+1):
            y = i*.55
            slab(rect(s*(a-.037),y,.067,.086),.13,.94,"4e595e")
            for k in SIDES:
                u = y+k*.048
                face([(s*(a-.037),u,.9),(s*(a-.037),u+.06,.9),
                      (s*(a-.037),u+.018,rng.uniform(.22,.73))][::-s],"734e3b")
    part("Welded pontoon and coamings")
    boards(a-.78,b-.21,rng)
    for s in SIDES:
        fender(a,b,s,6 if length>12 else 4,rng)
        x = s*(a-.41)
        for y in ([0] if b<1 else [-b+.68,0,b-.68]):
            paint(circle(x,y,.307,12),1.149,"30393b")
            slab(circle(x,y,.256,12),1.146,1.18,"8c9392","steel")
            slab(circle(x,y,.211,12),1.18,1.193,"484e50")
            for t in SIDES:
                slab(rect(x+t*.075,y,.045,.13),1.192,1.22,"a0a2a0","steel")
        part("Flush access covers %d" % s)
    source = "Camels/"+name+".blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(export.ROOT/source),compress=True)
    export.ASSETS[name] = (source,{k:v[:2] for k,v in FINISH.items()},
                           ((-a,-.5,-b-.6),(a,1.22,b+.6)))
    blob = export.encode(name)
    export.validate(name,blob)
    assert export.HEADER.unpack_from(blob)[1] <= 12000
    path = export.OUTPUT/(name+".wfr")
    path.write_bytes(blob)
    assert path.read_bytes() == blob


if __name__ == "__main__":
    build("camel_small",11,1.2)
    build("camel_medium",11,1.6)
    build("camel_large",15,6.2)
