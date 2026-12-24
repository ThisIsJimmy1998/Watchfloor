"""Import the offline surveys, then compile their use in the game and EO feed."""
import runpy
from pathlib import Path

for name in ('import_survey.py','bake_ground.py','sensor.py'):
    runpy.run_path(str(Path(__file__).with_name(name)),run_name='__main__')
