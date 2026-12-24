"""Run with Blender Python. Local +Z faces the apron in each yard."""
from pathlib import Path
import sys
from math import sin, cos, pi

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from site_kit import Site

palette = {
    'limewash': ('cac8b9', .35, .52, 'concrete'),
    'salt': ('aeaba1', .33, .49, 'concrete'),
    'skirt': ('79796e', .38, .5, 'concrete'),
    'blue': ('63849a', .72, .58, 'roof'),
    'zinc': ('a7acaa', .78, .58, 'steel'),
    'teal': ('44716f', .76, .54, 'paint'),
    'oxide': ('905742', .68, .54, 'steel'),
    'guard': ('dfae4d', .66, .52, 'paint'),
    'steel': ('525c60', .86, .54, 'steel'),
    'void': ('263238', .19, .45, 'rubber'),
    'pane': ('405661', .24, .43, 'glass'),
    'lamp': ('ffd9a2', .45, .62, 'light'),
}


def build(kind, length, depth):
    pump = kind == 'pump'
    kit = Site(palette)
    box, pipe = kit.box, kit.beam
    a, b = length / 2, depth / 2
    box('Cast base', 'skirt', (0,.44,0), (length,.88,depth), bevel=.045)
    box('Rendered masonry', 'limewash', (0,2.88,0), (length-.16,4,depth-.16))
    # Drained roof behind a raised rim. Vary the membrane strips and
    # the oxidised flashing so the repairs are visible from overhead.
    box('Roof deck','steel',(0,4.95,0),(length,.18,depth))
    for j in range(12):
        x = (j-5.5)*length/12
        box('Membrane', 'salt', (x,5.055,0), (length/12-.034,.04,depth-.2),
            tint=[.83,.86,.8,.92,.86][j%5])
    for s in [-1,1]:
        box('Parapet','limewash',(0,5.18,s*(b-.12)),(length,.32,.24))
        box('Capping','zinc',(0,5.37,s*(b-.12)),(length,.06,.26))
        box('End return','salt',(s*(a-.12),5.19,0),(.24,.34,depth-.48))
        for x in [-a+1,a-1]:
            pipe('Downpipe','zinc',(x,.18,s*(b+.04)),(x,4.96,s*(b+.04)),.1,8)
            for y in [1.1,3.8]:
                box('Strap','oxide',(x,y,s*(b+.04)),(.24,.09,.23))
        for i in range(4):
            z = (i-1.5)*2.58
            box('End light','pane',(s*(a-.06),3.57,z),(.08,1.15,2.2))
            box('Sun hood','salt',(s*(a+.08),4.19,z),(.45,.12,2.34))
            box('Transom','zinc',(s*a,3.54,z),(.06,.07,2.21))
        for i in range(-2,3):
            x=i*4.9
            box('Column','salt',(x,2.85,s*(b-.02)),(.34,3.98,.23))
            for j,h in enumerate([.65,.41,1.12]):
                box('Rain streak','skirt',(x+.29+j*.105,4.85-h/2,s*(b-.055)),
                    (.074,h,.068), tint=1.45+j*.14)
    for x in [-7.35,7.35]:
        box('Door frame','steel',(x,2,b),(4.34,4,.27))
        box('Roller door','teal' if pump else 'zinc',(x,1.9,b+.15),(4.04,3.76,.08))
        for j in range(11):
            box('Slat','steel',(x,.26+j*.324,b+.21),(4,.045,.056))
        box('Rain hood','blue',(x,4.24,b+.64),(4.75,.18,1.44),bevel=.04)
        box('Work light','lamp',(x,4.095,b+.47),(.95,.14,.17))
        for s in [-1,1]:
            pipe('Guard','guard',(x+s*2.23,0,b+.57),(x+s*2.23,.97,b+.57),.11,8)
            pipe('Band','steel',(x+s*2.23,.65,b+.57),(x+s*2.23,.79,b+.57),.12,8)
    for x in [-2.45,2.45]:
        box('Intake','void',(x,2.8,b),(3.9,1.98,.22))
        for i in range(8):
            box('Louvre','teal',(x,1.98+i*.237,b+.18),(3.88,.116,.18))
    for x in [-6,0,6]:
        box('Fan plinth','skirt',(x,5.19,-1.8),(4,.25,3.84))
        box('Exhaust casing','zinc',(x,5.88,-1.8),(3.55,1.17,3.36),bevel=.09)
        pipe('Cowling','steel',(x,6.46,-1.8),(x,6.66,-1.8),1.46,20)
        pipe('Vent','void',(x,6.65,-1.8),(x,6.68,-1.8),1.27,20)
        for i in range(6):
            t=i*pi/3
            box('Fan blade','skirt',(x+.67*cos(t),6.71,-1.8-.67*sin(t)),(1.08,.04,.29),yaw=t+.2)
        pipe('Hub','zinc',(x,6.68,-1.8),(x,6.81,-1.8),.31,10)
        for side in [-1,1]:
            box('Guard rail','steel',(x,6.75,-1.8+side*1.2),(2.32,.19,.12))
        for i in range(-2,3):
            box('Grille','steel',(x+i*.43,6.86,-1.8),(.045,.055,2.55))
    if pump:
        for i in range(2):
            z=1.2+i*1.14
            pipe('Header','teal',(-10,5.76,z),(10,5.76,z),.32,12)
            for x in [-10,10]:
                pipe('Return','teal',(x,5.05,z),(x,5.81,z),.31,12)
            for x in [-9,-4,4,9]:
                pipe('Flange','oxide',(x-.08,5.76,z),(x+.08,5.76,z),.43,12)
                box('Saddle','skirt',(x,5.27,z),(.42,.4,.9))
    else:
        box('Monitor base','pane',(0,5.55,2.33),(19,.95,3.12))
        for j in range(16):
            box('Folded panel','blue',((j-7.5)*1.24,6.1,2.33),(1.23,.21,3.85),tint=[.9,1,.94,1.06][j%4])
            box('Standing seam','zinc',((j-7.5)*1.24+.59,6.22,2.33),(.075,.085,3.82))
    kit.save(here / (kind+'.blend'), here.parents[1] / 'frontend/src' / ('yulin-works-'+kind+'.js'))


build('pump',24,13)
build('freight',26,12)
