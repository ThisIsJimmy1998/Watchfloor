"""Localiser in metres. Blender +X points down the runway, -Y across it.

The datum sits at grade below the centre post. The gravel is drawn by
the site, 40 mm above grade. Use --bake to re-export hand edits.
"""
from pathlib import Path
import sys
import bpy

ROOT = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT.parents[1] / 'Art/FieldNavigation'))
import build as nav
from build import beam, box, drum, solid, part


def localiserArray():
    # Low precast cable duct. It runs behind the shoe plates and enters
    # the ground at both ends. Keep the two leads seated in its open top.
    box(-.321,0,.079,.152,39.58,.148,'cast')
    for x in (-.353,-.289):
        box(x,0,.159,.046,39.51,.036,'seal')
    for i in range(-7,8):
        y = -2.8*i
        box(-.321,y,.186,.185,.193,.063,'zinc')
        if i < 7:
            box(-.321,y-1.4,.162,.157,.067,.056,'steel')
    part('01  Continuous duct, paired feeders and joint covers')

    for i in range(-7,8):
        y = -2.8*i
        # Tapered concrete shoulders, galvanized flange and two outriggers.
        def rect(x,w,d,h):
            return [(x+a*w/2,y+b*d/2,h) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]
        solid(rect(0,.8,.732,0),rect(0,.738,.68,.141),'cement')
        box(0,y,.17,.439,.616,.069,'steel')
        solid(rect(0,.314,.34,.20),rect(0,.206,.211,.38),'oxide')
        for s in (-1,1):
            beam((.02,y+s*.251,.199),(.02,y+s*.046,.775),.053,'vermillion')
        drum(0,y,.34,2.228,.09,'orange',6)
        drum(0,y,2.553,.047,.104,'sunbleached',6)
        # Split socket on the post, continuous coax up to the lower yoke.
        box(-.183,y,.272,.288,.142,.176,'gunmetal')
        box(-.087,y+.057,1.176,.042,.039,1.70,'seal')
        box(0,y,.748,.213,.217,.078,'vermillion')
        box(0,y,1.56,.217,.209,.041,'zinc')

        # Split weather covers end at a central saddle. The antenna's
        # leading and trailing faces stay at X = +/-400 mm. The lip of
        # each formed cover catches light on a glancing runway view.
        def rim(x):
            return [(x,y+a,2.25+h) for a,h in
                    ((-.04,-.208),(-.023,-.25),(.04,-.25),
                     (.04,.208),(.023,.25),(-.04,.25))]
        for s in (-1,1):
            solid(rim(s*.126),rim(s*.4),'white')
            box(s*.114,y,2.25,.045,.117,.465,'alloy')
        for h in (2.054,2.446):
            box(0,y,h,.338,.225,.064,'zinc')
        part('02  Antenna, mast and footing %02d' % (i+8))


nav.SOURCE = ROOT / 'Localiser.blend'
nav.OUTPUT = ROOT.parents[1] / 'frontend/src/field-localiser-mesh.js'
nav.ASSETS = (localiserArray,)
nav.PAINT.update(orange='d9661f',white='e7e8e3')

if __name__ == '__main__':
    if '--bake' in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(nav.SOURCE))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.context.preferences.filepaths.file_preview_type = 'NONE'
        nav.build()
        bpy.data.objects['localiserArray'].location.x = 0
        for key,sar,ir in [('orange',.9,.55),('white',.9,.5),('cement',.16,.56),
                           ('cast',.16,.58),('seal',.6,.5),('zinc',.95,.58)]:
            mat = bpy.data.materials[key]
            mat['SAR'],mat['IR'] = sar,ir
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                region = area.spaces.active.region_3d
                region.view_location = (0,0,1.3)
                region.view_distance = 27
        bpy.ops.wm.save_as_mainfile(filepath=str(nav.SOURCE),compress=True)
    nav.bake()
    nav.OUTPUT.write_text(nav.OUTPUT.read_text().replace('Art/FieldNavigation/build.py',
                            str(Path(__file__).resolve().relative_to(ROOT.parents[1]))))
