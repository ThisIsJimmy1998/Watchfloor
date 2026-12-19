"""Bake both editable airfield buildings against the site's surface palette."""
import sys
import re
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import export

source = (export.ROOT.parent/'frontend/src/target-works.js').read_text().split('export const P = {')[1].split('};')[0]
palette = {k:(bytes.fromhex(c),float(s),float(t)) for k,c,s,t in re.findall(
    r'(\w+): tone\(0x(\w{6}), ([\d.]+), ([\d.]+)\)',source)}
bounds = {'reef_fire':((-17.5,0,-8.75),(17.5,8.96,9.04)),
          'reef_office':((-17.155,0,-6.92),(17.155,9.94,12.9))}


def bake(name):
    export.ASSETS[name] = ('FlightServices/'+name+'.blend',
                           {k:v[1:] for k,v in palette.items()},bounds[name])
    blob = export.encode(name)
    export.validate(name,blob)
    count = export.HEADER.unpack_from(blob)[1]
    assert count <= 27000
    for row in export.VERTEX.iter_unpack(blob[12:12+count*24]):
        assert sum(x*x for x in row[:3]) < 26**2
    export.OUTPUT.mkdir(parents=True,exist_ok=True)
    (export.OUTPUT/(name+'.wfr')).write_bytes(blob)


if __name__=='__main__':
    for key in bounds:
        bake(key)
