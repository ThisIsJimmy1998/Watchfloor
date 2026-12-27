"""Check the first pen tow span in the private UHD variants run, with no image output."""
from pathlib import Path
import argparse
import json

import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('run', type=Path)
parser.add_argument('--baseline', action='store_true', help='expect pre-tow open water')
args = parser.parse_args()
meta = json.loads((args.run/'QA-94.json').read_text(encoding='utf-8-sig'))
expected = dict(step=94, seed=76, t=2802, asset='LEGION-4', pir='PIR-2b',
                key='BARRIER', variant='benign', mode='EO')
assert all(meta[k] == v for k, v in expected.items()), 'Unexpected view'
pen = meta['object']
assert pen['kind'] == 'pen' and abs(meta['width'] - 580.) < .01
image = np.asarray(Image.open(args.run/'QA-94.png').convert('RGB'))
height, width, _ = image.shape
assert (width, height) == (3840, 2160), 'The line subtends only 1.39 pixels in 4K'
scale = width/meta['width']
origin = np.array([width/2 + scale*(pen['x'] - meta['panX']) - .5,
                   height/2 + scale*(pen['z'] - meta['panZ']) - .5])
angle = np.radians(pen['heading'] - 51.)
delta = np.array([96*np.cos(angle) + 78*np.sin(angle),
                  96*np.sin(angle) - 78*np.cos(angle)])
length = np.linalg.norm(delta)
axis = delta/length
across = np.array([-axis[1], axis[0]])


def sample(first, last):
    grid = origin + np.arange(first*scale, last*scale)[:, None, None]*axis
    grid = grid + np.arange(-32., 33.)[None, :, None]*across
    x, y = grid[..., 0], grid[..., 1]
    ix, iy = x.astype(int), y.astype(int)
    fx, fy = (x-ix)[..., None], (y-iy)[..., None]
    return ((1-fy)*((1-fx)*image[iy, ix] + fx*image[iy, ix+1]) +
            fy*((1-fx)*image[iy+1, ix] + fx*image[iy+1, ix+1]))


# Confirm both rims are present at their expected distances before testing
# the 75 m gap between them. Compare the same line profile independently
# in three segments to reject isolated crests and diagonals from the wake.
for centre in (0., length):
    image_strip = sample(centre-18., centre+18.) @ [.2126, .7152, .0722]
    profile = image_strip.mean(axis=1)
    assert min(profile[:47].max(), profile[-47:].max()) > np.median(profile[85:-85])+16
swath = sample(24., 99.)
# Signed centre-minus-shoulder in sRGB, then the length of the median RGB
# vector. A thin dark or light line gives a sustained, registered response.
signal = swath[:, 4:-4] - .5*(swath[:, :-8]+swath[:, 8:])
dist = np.arange(-28, 29)
response = np.array([np.linalg.norm(np.median(part, axis=0), axis=1)
                     for part in np.array_split(signal, 3)])
peak = np.median(response[:, abs(dist) <= 2], axis=0).argmax() - 2
line = response[:, dist == peak].ravel()
water = np.percentile(response[:, abs(dist) >= 8], 90, axis=1)
print('Tow offset', peak, 'px. Segment responses', np.round(line, 2),
      'versus open-water P90', np.round(water, 2))
visible = (line > np.maximum(water*1.5, 1.35)).sum() >= 2
assert bool(visible) != args.baseline, 'Check centreline between the first two pens'
