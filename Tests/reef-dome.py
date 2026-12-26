"""Check the delivered Fiery Cross exposures from Tests/footprint-render.sh."""
import argparse
import json
from pathlib import Path
import struct
import zlib

import numpy as np
from PIL import Image

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
# Zero-based WFV roof records. Nine of the nineteen smaller domes in the
# reference intentionally give way to the exercise pad and its cover.
RETAINED = {123, 126, 140, 168, 170, 172, 174, 185, 186, 187}
RESERVED = {137, 139, 154, 155, 157, 158, 180, 181, 182}


def check(run):
    slot = run/(run/'Current.txt').read_text().strip()
    assert slot.parent == run
    watch = json.loads((slot/'Watch.txt').read_text())
    assert watch['seed'] == 42 and watch['time'] == 14785
    data = (ROOT/'Content/Art/Localities/fiery-cross.wfv').read_bytes()
    magic, count, roads = struct.unpack_from('<4sII', data)
    raw = zlib.decompress(data[12:])
    assert magic == b'WFV1' and len(raw) == 4*(6*count+5*roads)
    roofs = np.frombuffer(raw, '<f4', 6*count).reshape(count, 6)
    centre = np.array([2190., 144.24])
    angle = np.deg2rad(44.8634458)
    s, c = np.sin(angle), np.cos(angle)
    rotation = np.array([[s, -c], [c, s]])
    road = roofs[97]
    assert np.allclose(road[:4], [1953.745, 49.367, 19.818, 19.743], atol=.01)
    diameter = .95*min(road[2:4])

    for n, east in enumerate((0., 0., 0., 96.), 1):
        path = slot/f'Frame-{n:04}.png'
        height, pitch, fov, yaw, x, y = map(float, path.with_suffix('.png.view').read_text().split())
        field = 2*height*np.tan(np.deg2rad(fov*.5))
        assert abs(field-1400.) < .1 and abs(pitch+90.) < .02 and abs(yaw) < .01
        assert abs(east-x) < .02 and abs(y) < .02
        with Image.open(path) as image:
            w, h = image.size
            luma = np.asarray(image.convert('L'))

        def visible(point, width, z):
            # The top of a tall tower projects slightly away from the aim.
            scale = w/field*height/(height-z)
            uv = (point-centre)@rotation-[east, 0.]
            u, v = [w/2, h/2]+scale*uv
            radius = .5*width*scale
            r = int(np.ceil(1.8*radius))+1
            dy, dx = np.mgrid[-r:r+1, -r:r+1]
            rho = np.hypot(dx+round(u)+.5-u, dy+round(v)+.5-v)/radius
            samples = luma[dy+round(v), dx+round(u)]
            core = samples[rho < .82].mean()
            verge = samples[(rho > 1.3) & (rho < 1.8)].mean()
            # Separate a bright, rounded cap from pale concrete or roof fill.
            return core > 180 and core-verge > 12

        seen = {i for i in RETAINED | RESERVED if visible(roofs[i, :2], .95*roofs[i, 2], 1.9)}
        assert seen == RETAINED, (n, 'changed dome coverage', seen ^ RETAINED)
        # The WFR sphere is 13 m across at a local height of 14 m.
        junction = visible(road[:2], diameter, 14.*diameter/13.)
        duplicate = visible(np.array([2036., 182.]), .82*13., .82*14.)
        assert junction and not duplicate, (n, 'junction dome', junction, 'obsolete dome', duplicate)
    print('Fiery Cross, four delivered photographs, one junction dome, ten retained and nine clear.')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Assertions must be enabled')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    check(parser.parse_args().run)
