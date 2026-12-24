# Local terrain

The native player reads nine compressed grids. No network, access token or original reference folder is needed to play.

## Source and scale

- The three `Relief` grids use a 14 m pitch near each field. Spacing increases toward the horizon. The pitch describes the mesh spacing. The underlying elevation model is coarser. Heights use a quarter-metre encoding.
- Each grid includes the field elevation, coastline distance, ground colour, land cover, simplified building footprints and road segments. The simulation and renderer use the same departure axis. The sampled surface supplies the altitude under the navigation camera during flight.
- The six `Localities` grids store height and colour. Sampling intervals are 10 m at Fiery Cross, 12 m at Subi, 20 m at Yulin, 27 m at Basco and 34 m at Scarborough. Coast vectors correct for missing or reclaimed land. The east and west Yulin basins use separate grids. The east basin, west basin and Fiery Cross also have local street and building vectors. The current rules issue assignments around Fiery Cross, Yulin, Scarborough and the Bashi Channel. Subi and Basco are retained scenery assets. The ten types of requirements are drawn from the original scenario.
- The game grades pavement, infers unknown building heights and keeps the runway approaches clear of scenery. It adds procedural vegetation and pavement wear. Field boundaries inside the crop mask and vessels used in the exercise are invented.

The [original survey notes](https://github.com/ThisIsJimmy1998/Watchfloor/blob/4242bba098bcd7bd200f21015957c458ebe70b64/docs/GEODATA.md) describe source layers and coverage. See [credits and licences](../../ATTRIBUTION.md).

## Check or regenerate

Use Python 3 with NumPy and Pillow with WebP support. The first command checks the three packaged airfield grids without writing files.

```sh
python Tools/Geography/terrain.py --check
```

For an optional rebuild, run from the project root with the previous revision available in Git history. The commands below extract only its geographic inputs to a new temporary directory. The Yulin generator also reads the older shoreline coordinates directly from that revision. The old player is never executed.

```sh
source_revision=4242bba098bcd7bd200f21015957c458ebe70b64
work="$(mktemp -d)"
git archive "$source_revision" watchfloor/web/assets/geo | tar -xf - -C "$work"
python Tools/Geography/terrain.py --geo "$work/watchfloor/web/assets/geo"
python Tools/Geography/locations.py --geo "$work/watchfloor/web/assets/geo"
```
