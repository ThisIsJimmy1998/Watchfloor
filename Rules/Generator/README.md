# WatchWorld

This offline helper compiles the original continuous watch from Watchfloor revision
`4242bba098bcd7bd200f21015957c458ebe70b64`. The renderer and server are outside
this package. The original Python simulation code and catalogue are preserved.
The only data-loading change in those modules is that `tracks._coast` reads the
same Natural Earth 1:50m land rings from plain `data/land50.json`, extracted from
the original `window.CA_GEO.land50` without changing coordinates.

From the repository root, on Apple Silicon with Python 3.13 installed, run

```sh
Tools/Generator/build.sh
Binaries/Generator/WatchWorld --seed 42 --load standard --output "/tmp/Watch 42.json"
Binaries/Generator/WatchWorld --licenses
Binaries/Generator/work/venv/bin/python -B Tools/Generator/verify.py
```

Stage only the executable, preserving its execute bit. The PyInstaller build uses
local ad-hoc signing and embeds Python, Skyfield, SGP4, the scenario and notices.
Its one-file launcher requires a normal macOS process with access to system
semaphores. A restricted shell can block startup before Python runs.

`--seed` takes an integer. `--load` accepts `standard` and `heavy`. An optional
`--epoch` takes an ISO date or timestamp and defaults to the original day drawn
from the seed. An unzoned value is treated as UTC. Success atomically publishes
the complete `continuous.build_world` JSON at the output path. A nonzero exit
leaves previous output intact.

The bundled CelesTrak elements are the pinned December 2026 snapshot. WatchWorld
does not refresh it at runtime. Skyfield propagates every validated satellite via
SGP4 across 86,400 seconds, including both endpoints, at one-minute intervals.
The original freshness checks exclude unusable tracks and record the reasons in
`meta.orbit_exclusions`. A date far outside the snapshot can yield zero satellites.

## Regression tests

The historical tests use their own frozen orbital fixture. They cover compilation,
tracks, ships, weather, risk, pass geometry, display precision and catalogue
validation. The catalogue update tests start a local HTTP fixture on loopback.
Legacy turn-session and browser-server tests are outside this package.

```sh
Binaries/Generator/work/venv/bin/python -m pip install pytest==9.2.0
Binaries/Generator/work/venv/bin/python -B -m pytest -q -p no:cacheprovider -o pythonpath=Rules/Generator Rules/Generator/tests
```

To compare the binary against an existing checkout of the original game, pass
`--reference /path/to/checkout` to `Tools/Generator/verify.py`. It compares every
JSON field for both loads, an explicit timezone and a stale date, then verifies
that invalid requests cannot overwrite the last watch.
