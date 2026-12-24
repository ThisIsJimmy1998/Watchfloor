"""Subi southern row, from Radar Installation.png. Dimensions match scenic-props."""
from pathlib import Path
from math import sin, cos, tau
from random import Random
import sys
import bpy
import bmesh
from mathutils import Vector

out = Path(__file__).resolve().parent
sys.path.insert(0, str(out.parent))
from site_kit import Site

src = out.parents[1] / 'frontend/src'
palette = {
    'membrane': ('e6e4dd', .55, .41, 'fabric'),
    'seal': ('9b9c9a', .48, .42, 'rubber'),
    'parge': ('d0c7b4', .72, .53, 'concrete'),
    'pad': ('aca79c', .68, .51, 'concrete'),
    'cap': ('838482', .81, .48, 'roof'),
    'galvanized': ('949997', .93, .48, 'steel'),
    'grille': ('3a4442', .82, .57, 'steel'),
    'salt': ('dcd4bb', .76, .51, 'paint'),
    'oxide': ('91563c', .81, .56, 'steel'),
    'warning': ('b38740', .79, .52, 'paint'),
    'lamp': ('ffdc9a', .72, .73, 'light'),
}

kit = Site(palette)
rng = Random(108)
box, beam = kit.box, kit.beam

# Cut each geodesic tile at the footing. Recess the joints into the
# shell with a bevel around each tile instead of an overlaid wire mesh.
sphere = bmesh.new()
bmesh.ops.create_icosphere(sphere, subdivisions=3, radius=13.8)
datum = Vector((0, 11.05, 0))
for face in sphere.faces:
    corners = []
    points = [v.co + datum for v in face.verts]
    for a,b in zip(points,points[1:]+points[:1]):
        if a.y >= 4.86:
            corners.append(a)
        if (a.y >= 4.86) != (b.y >= 4.86):
            corners.append(a.lerp(b,(4.86-a.y)/(b.y-a.y)))
    if not corners:
        continue
    centre = sum(corners,Vector())/len(corners)
    inner = [v.lerp(centre,.042) + face.normal*.036 for v in corners]
    n = len(corners)
    kit.mesh('Compression strip','seal',corners+inner,
             [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    kit.mesh('Salted panel','membrane',inner,[tuple(range(n))],rng.choice([.91,.97,1,1,1.04]))
sphere.free()

for name,m,r,low,high in [
        ('Footing','pad',13.47,-.08,.32), ('Drum','parge',12.1,.31,4.56),
        ('Waterline','cap',12.21,.32,.74), ('Gallery','pad',14.95,4.54,4.85),
        ('Flashing','galvanized',12.76,4.84,5.03)]:
    beam(name,m,(0,low,0),(0,high,0),r,32)

def radial(angle,r,h):
    return (sin(angle)*r,h,cos(angle)*r)

for i in range(24):
    a = tau*i/24
    beam('Picket','galvanized',radial(a,14.43,4.84),radial(a,14.43,5.94),.063,5)
    for y in (5.32,5.91):
        beam('Handrail','galvanized',radial(a,14.43,y),radial(a+tau/24,14.43,y),.055,5)
    if i in (0,12):
        continue
    if i%2:
        box('Reveal','grille',radial(a,12.01,2.67),(2.83,1.39,.35),a)
        for j in range(4):
            box('Louvre','cap',radial(a,12.22,2.14+.32*j),(2.87,.12,.24),a)
    else:
        box('Downpipe','galvanized',radial(a,12.14,2.42),(.2,4.29,.32),a)
        box('Collar','oxide',radial(a,12.14,1.12),(.26,.28,.39),a)

box('Door','grille',(0,1.63,12.08),(2.52,2.73,.31))
box('Awning','cap',(0,3.19,13.05),(3.5,.23,2.48))
box('Sconce','lamp',(0,3,12.52),(.63,.16,.21))
box('Step','pad',(0,.1,14.14),(3.85,.24,1.42))
box('Passage','parge',(0,1.4,-15.6),(3.87,2.84,8.35))
box('Joint roof','cap',(0,2.93,-15.6),(4.28,.24,8.4))
box('Apron','pad',(0,.1,-24),(20,.34,13.9),bevel=.11)
box('Annex','parge',(0,2.24,-24),(17.9,4,11.2),bevel=.13)
box('Fascia','salt',(0,4.28,-24),(18.48,.36,11.78))
for j in range(9):
    x = (j-4)*2
    box('Patch','cap',(x,4.51,-24),(1.989,.13,11.31),tint=rng.uniform(.82,1.13))
    box('Standing seam','galvanized',(x+.94,4.59,-24),(.096,.09,11.29))
for s in (-1,1):
    box('Shutter','grille',(s*5,1.72,-18.4),(3.4,2.94,.19))
    for x in (3.1,6.9):
        beam('Bollard','warning',(s*x,.25,-17.65),(s*x,1.4,-17.65),.13,7)
    box('Chiller','salt',(s*5,5.23,-24),(3.3,1.32,4.53),bevel=.09)
    for z in (-25.1,-22.9):
        beam('Fan well','grille',(s*5,5.86,z),(s*5,6,z),.93,12)
        for j in range(-2,3):
            box('Guard','galvanized',(s*5+.31*j,6.018,z),(.071,.064,1.86-.19*abs(j)))
    for j in range(7):
        length = rng.uniform(.36,2.51)
        box('Runoff','pad',(s*8.956,4.1-length/2,-28+j*1.37),
            ( .038,length,rng.uniform(.08,.43)),tint=rng.uniform(.77,1.13))
kit.save(out/'SouthRow.blend',src/'subi-works-dome.js')

# Torn-off frames half buried in the shoal near the stranded hulls.
palette.update({
    'pits': ('492c20', .79, .51, 'steel'),
    'flaked': ('ac693e', .84, .55, 'steel'),
    'bilge': ('594c37', .72, .44, 'steel'),
})
kit = Site(palette)
frames = []
for i,h in enumerate((.38,1.14,1.68,1.5,1.92,1.85,1.27,.83,.54,.32)):
    x = (i-4.5)*1.32
    z = rng.uniform(-.18,.18)
    rib = [(x,-1.68,3.2),(x,-.28,.72),(x,.11,z),(x+rng.uniform(-.31,.31),h,z-.27)]
    for j,(a,b) in enumerate(zip(rib,rib[1:])):
        kit.beam('Angle iron','pits',a,b,.126,5)
    if i:
        for j in (0,1,2):
            if j==2 and i in (2,6,7):
                continue
            points=[frames[-1][j],rib[j],rib[j+1],frames[-1][j+1]]
            plate=points+[p[:2]+(p[2]-.116,) for p in points]
            kit.mesh('Bent strake','bilge' if j<2 else 'oxide',plate,
                     [(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],
                     rng.uniform(.72,1.19))
            if j==2:
                kit.beam('Exposed edge','flaked',points[2],points[3],.081,5)
    frames.append(rib)
for j in range(2):
    kit.beam('Collapsed rail','flaked',(-5.4,.42,.43+j*.62),(2,.94,1+j*.76),.093,6)
for i in range(7):
    kit.beam('Twisted stanchion','oxide',(-5.4+i*1.23,.42+i*.086,.43+i*.095),
             (-5.4+i*1.23,.42+i*.086,1.05+i*.117),.069,5)
for i in (0,3,6):
    kit.beam("Rail support","pits",(-5.4+i*1.23,.42+i*.086,.43+i*.095),
             (-5.4+i*1.23,-.95,.12),.1,5)
kit.save(out/'HullFragment.blend',src/'subi-works-hulk.js')
