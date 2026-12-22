"""Regenerate the two RADARS WFR1 meshes from their editable Blender sources."""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export as wfr

# frontend/src/target-vehicles.js RADAR, PATTERN, HUB and TYRE.
# Material prefix: (sRGB paint, SAR response, IR response)
palette = {
    'face': ('cfd3d0',1,.6), 'row': ('b1b6b3',1,.6), 'frame': ('4d5640',1,.6),
    'box': ('6b7360',1,.68), 'steel': ('3a3f3a',.95,.55), 'pad': ('8a8a82',.8,.5),
    'hut': ('8f958a',.9,.8), 'hutRoof': ('9da396',.9,.78), 'louvre': ('3c403c',.9,.92),
    'stack': ('2a2a29',.9,1), 'trench': ('4a3f30',.2,.45), 'spoil': ('9d8d68',.3,.5),
    'duct': ('7b7a72',.5,.52), 'cable': ('1c1d1e',.4,.5), 'drum': ('8a6a3a',.6,.5),
    'tank': ('b9bcb4',.9,.6), 'tyre': ('1d1e20',.55,.5), 'hub': ('565b55',.9,.5),
    'olive': ('5b6148',.95,.65), 'pine': ('47533a',.95,.65), 'sand': ('978f68',.95,.65),
    'peat': ('2e362b',.95,.65)
}

tones = {name: (sar, ir) for name, (_, sar, ir) in palette.items()}
assets = {
    'radarsite': ('Radars/Site.blend', tones, ((-6,.5,-3.85),(25.5,4.8,17.8))),
    'radarhead': ('Radars/Head.blend', tones, ((-5,0,-.95),(5,7.245383,.95))),
}

if __name__ == '__main__':
    wfr.ASSETS.update(assets)
    for key in assets:
        data = wfr.encode(key)
        wfr.validate(key, data)
        wfr.OUTPUT.mkdir(parents=True,exist_ok=True)
        path = wfr.OUTPUT / (key+'.wfr')
        path.write_bytes(data)
        assert path.read_bytes() == data
