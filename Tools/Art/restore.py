"""Restore the project's authored Blender mesh exports from their original revisions.
Only needed to recover or update the checked-in .wfr files. Requires both git histories.
"""
from pathlib import Path
import struct
import subprocess
import zlib

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / 'Content' / 'Art' / 'Models'
RELEASE = '4242bba098bcd7bd200f21015957c458ebe70b64'
HORIZON = '1de49f41d487da19af7320207a4c4b9ec82ab8a8'
ASSETS = """
amphib destroyer destroyer054 destroyer055_helo destroyer_helo destroyer054_helo
trawler0 trawler_cargo1 trawler_cargo0 trawler_cargo2
workboat dredger ssbn ssn dragon radarhead radarsite reef_dome
shelter_open shelter_closed tower workshop_blue farm_tank freight_20 freight_40
reef_office reef_fire delivery_box delivery_tarp mobile_90 portal_base portal_upper
coco_a talisay_a thicket_a
""".split()


def original(commit, file):
    return subprocess.check_output(['git', 'show', commit+':'+file], cwd=ROOT)


def falcon():
    """Horizon stores already-reflected centimetres and linear vertex paint."""
    raw = original(HORIZON, 'Horizon/Unreal/Content/Watchfloor/Meshes/Falcon.wfm')
    assert raw[:4] == b'WFM1'
    blob = zlib.decompress(raw[8:])
    n, count = struct.unpack_from('<II', blob)
    verts = bytearray()
    offset = 8+19*n
    assert len(blob) == offset + 4*count + 8 and blob[-8:] == bytes(8)
    for x,y,z,nx,ny,nz,r,g,b,rough in struct.iter_unpack('<3f3b4B', blob[8:offset]):
        verts += struct.pack('<3f3b7B2x',x/100,z/100,y/100,nx,nz,ny,232,r,g,b,150,rough,35)
    return struct.pack('<4sII', b'WFR1', n, count) + verts + blob[offset:-8]


if __name__ == '__main__':
    MODELS.mkdir(parents=True, exist_ok=True)
    for name in ASSETS:
        data = original(RELEASE, 'Unreal/Content/Models/'+name+'.wfr')
        assert data[:4] == b'WFR1'
        (MODELS / (name+'.wfr')).write_bytes(data)
    (MODELS / 'falcon.wfr').write_bytes(falcon())
