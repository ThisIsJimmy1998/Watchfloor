"""Editor-only material build. Runtime uses the saved cooked assets."""
import runpy
from pathlib import Path
for script in ('materials.py','sensor.py','wakes.py','propeller.py','exhibit_light.py','afterburner.py','navigation_clouds.py','cockpit.py','smoke.py','shore.py'):
    runpy.run_path(str(Path(__file__).with_name(script)),run_name='__main__')
