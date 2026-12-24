"""Rebuild only the two materials which use the survey textures."""
import runpy
from pathlib import Path
m=runpy.run_path(str(Path(__file__).with_name('materials.py')))
m['land']()
m['sea']()
