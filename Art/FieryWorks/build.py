"""Fiery Cross coastal utility house. Origin at centre of foundation."""
from pathlib import Path
from math import cos, sin, tau
from random import Random
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from site_kit import Site

kit = Site({
    'shell': ('ded8c7', .48, .51, 'concrete'),
    'salt': ('b7ae98', .42, .5, 'concrete'),
    'pad': ('a09989', .27, .57, 'concrete'),
    'roof': ('98988b', .45, .56, 'roof'),
    'oxide': ('995d41', .69, .55, 'steel'),
    'teal': ('58787b', .65, .55, 'paint'),
    'zinc': ('b0b7b2', .79, .56, 'alloy'),
    'slate': ('495356', .73, .6, 'steel'),
    'vent': ('222c2d', .56, .68, 'steel'),
    'pump': ('427370', .66, .62, 'paint'),
    'mark': ('e1b451', .59, .49, 'paint'),
})
box, beam = kit.box, kit.beam
rng = Random(391)
box('Flood plinth', 'pad', (0,.12,0), (13,.42,8), bevel=.08)
box('Damp course', 'roof', (-1,.52,0), (8.74,.47,5.5), bevel=.045)
box('Rendered shell', 'shell', (-1,2.16,0), (8.6,2.96,5.4), bevel=.085)
box('Drip edge', 'salt', (-1,3.68,0), (9.1,.23,5.93), bevel=.04)
box('Bitumen', 'roof', (-1,3.82,0), (8.87,.1,5.78))
for s in (-1,1):
    box('Parapet','shell',(-1,3.97,s*2.85),(9,.42,.19))
    box('Return','shell',(-1+s*4.39,3.96,0),(.21,.42,5.53))
    for x in (-4.96,-1.42,2.94):
        box('Pier','salt',(x,2.08,s*2.71),(.25,2.98,.22))
        box('Runoff','pad',(x,3.33,s*2.826),(.14,.45,.03))
        for j in range(4):
            h=rng.uniform(.32,1.4)
            box('Salt stain','salt',(x+.19+.074*j,3.57-h/2,s*2.706),(.068,h,.024),tint=rng.uniform(.99,1.29))
    box('Intake','vent',(.79,2.14,2.72*s),(3.35,1.84,.13))
    for j in range(8):
        box('Storm louvre','teal',(.79,1.34+.226*j,2.83*s),(3.39,.109,.23),tint=.85+.04*j)
    for x in (-.91,.79,2.49):
        box('Retainer','zinc',(x,2.14,2.94*s),(.07,1.93,.088))
    box('Door frame','slate',(-3.19,1.86,s*2.734),(2.29,2.36,.13))
    for k in (-1,1):
        box('Door leaf','teal',(-3.19+k*.541,1.86,s*2.81),(1.046,2.25,.08))
        box('Latch','zinc',(-3.19+k*.12,1.76,s*2.89),(.047,.48,.089))
    box('Threshold','pad',(-3.19,.49,s*3.12),(2.58,.39,.94))
    box('Hood','teal',(-3.19,3.17,s*3.21),(2.8,.126,1.1),bevel=.042)
    for x in (-4.38,-2):
        beam('Stay','slate',(x,2.58,s*2.66),(x,3.16,s*3.6),.05,6)
    beam('Rain leader','zinc',(-5.41,.3,s*2.34),(-5.41,3.69,s*2.34),.11)
    for y in (.65,2.81):
        box('Wall tie','oxide',(-5.39,y,s*2.34),(.35,.072,.27))

# Axial fans and raised hoods, with angled blades under transverse guards.
for x in (-2.98,.08):
    box('Curb','slate',(x,4,0),(2.63,.36,2.75))
    box('Condenser','salt',(x,4.42,0),(2.57,.58,2.69),bevel=.065)
    beam('Shroud','zinc',(x,4.68,0),(x,4.89,0),1.18,24)
    beam('Fan well','vent',(x,4.84,0),(x,4.92,0),1.062,24)
    for i in range(7):
        a=tau*i/7+x
        box('Fan vane','slate',(x+.61*cos(a),4.951,-.61*sin(a)),(.75,.05,.25),yaw=a+.34)
    beam('Hub','zinc',(x,4.91,0),(x,5.02,0),.31,12)
    for j in range(-3,4):
        w=(1.16**2-(j*.29)**2)**.5
        box('Guard','slate',(x,5.046,.29*j),(2*w,.036,.037))
    for s in (-1,1):
        box('Grip','slate',(x+s*.45,4.966,0),(.054,.185,2.15))

# Saltwater header with flanged risers and twin vertical pumps.
for s in (-1,1):
    z=s*1.26
    box('Mount','roof',(4.78,.47,z),(1.55,.34,1.41),bevel=.05)
    beam('Volute','pump',(4.78,.61,z),(4.78,1.57,z),.52,14)
    beam('Motor','slate',(4.78,1.48,z),(4.78,2.31,z),.34,12)
    for j in range(4):
        beam('Cooling fin','pump',(4.78,1.63+j*.15,z),(4.78,1.71+j*.15,z),.405,12)
    beam('Outlet','pump',(3.27,1.1,z),(4.5,1.1,z),.215)
    for x in (3.58,4.06):
        beam('Flange','oxide',(x,1.1,z),(x+.087,1.1,z),.295)
    beam('Branch','zinc',(5,1.17,z),(5.86,1.17,z),.17)
    beam('Bollard','mark',(5.92,.29,s*3.38),(5.92,1.42,s*3.38),.137)
    beam('Band','slate',(5.92,1.07,s*3.38),(5.92,1.24,s*3.38),.147)
beam('Manifold','pump',(5.81,1.17,-1.53),(5.81,1.17,1.53),.22)
beam('Supply','pump',(5.81,.28,0),(5.81,1.19,0),.21)
kit.save(here/'SaltHouse.blend', here.parents[1]/'frontend/src/fiery-works.js')
