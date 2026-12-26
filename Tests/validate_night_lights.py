"""Check the local native night atlas against the pinned browser source."""
import argparse
import hashlib
import io
import os
from pathlib import Path
import subprocess
import tempfile
from PIL import Image

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source',type=Path,help='Original Black Marble JPEG instead of local git')
parser.add_argument('--atlas',type=Path,default=root/'Content/Art/Night.wfn')
args=parser.parse_args()
original='98f2c9533eae6231639bd63841d2e5b542283f4d:watchfloor/web/assets/earth-lights.jpg'
raw=args.source.read_bytes() if args.source else subprocess.check_output(['git','show',original],cwd=root)
if hashlib.sha256(raw).hexdigest()!='3fbc8aae3529dc1ebfcf3aa9361bd3dfc11d19950a6af6d8ed2df61bd8b0134d':
    raise ValueError('Unexpected Black Marble source')
Image.MAX_IMAGE_PIXELS=13500*6750
with Image.open(io.BytesIO(raw)) as img:
    if img.mode!='L' or img.size!=(13500,6750):
        raise ValueError('Source mode or dimensions changed')
    gray=img.tobytes()
if hashlib.sha256(gray).hexdigest()!='bc7a45b599a3e209af178a3aefe1cc5836a205f52e08397cbdbe29a45980b31f':
    raise ValueError('JPEG decoder output differs from the original 8-bit source')
with tempfile.TemporaryDirectory(prefix='night-test-',dir=root/'Tests') as folder:
    exe=Path(folder)/'test'
    subprocess.run([os.environ.get('CXX','clang++'),'-std=c++20','-Wall','-Wextra','-Werror','-O3',
                    '-I'+str(root/'Source/Watchfloor'),str(root/'Tests/NightAtlasTests.cpp'),'-lz','-o',str(exe)],check=True)
    subprocess.run([str(exe),str(args.atlas)],input=gray,check=True)
