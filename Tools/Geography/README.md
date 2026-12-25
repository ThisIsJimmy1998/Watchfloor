# Local terrain

The native player reads nine local terrain grids, nine colour textures, three canopy grids and detailed Guam cliff elevations. No network, access token or original reference folder is needed to play.

## Source and scale

- The three `Relief` grids use a 14 m pitch near each field. Spacing increases toward the horizon. The pitch describes the mesh spacing. The Philippine fields use the coarser GLO-30 surface model. Andersen uses the 1 m NOAA DEM within coverage and GLO-30 beyond it. Heights use a quarter-metre encoding.
- Each grid includes the field elevation, coastline distance, ground colour, land cover, simplified building footprints and road segments. The simulation and renderer use the same departure axis. The sampled surface supplies the altitude under the navigation camera during flight.
- Each Philippine grid has 4,100 primary outlines. A compressed `WFI1` file adds 8,200 lower-detail footprints from the same sources. A spatial index rejects additions that intersect another roof. The runtime also checks shoreline distance, slope and airfield clearance. Missing secondary files leave the primary scenery usable.
- The six `Localities` grids store height and colour. Sampling intervals are 10 m at Fiery Cross, 12 m at Subi, 20 m at Yulin, 27 m at Basco and 34 m at Scarborough. Coast vectors correct for missing or reclaimed land. The east and west Yulin basins use separate grids. Four east-basin building sites use graded inland elevations so terrain does not cover the roofs. The east basin, west basin and Fiery Cross also have local street and building vectors. The current rules issue assignments around Fiery Cross, Yulin, Scarborough and the Bashi Channel. Subi and Basco are retained scenery assets. The ten types of requirements are drawn from the original scenario.
- The game grades pavement, infers unknown building heights and keeps the runway approaches clear of scenery. It adds procedural vegetation and pavement wear. Field boundaries inside the crop mask and vessels used in the exercise are invented.

The [original survey notes](https://github.com/ThisIsJimmy1998/Watchfloor/blob/4242bba098bcd7bd200f21015957c458ebe70b64/docs/GEODATA.md) describe source layers and coverage. See [credits and licences](../../ATTRIBUTION.md).

## Sources and limits of detail

| Area | Source measurements | What Unreal draws |
| --- | --- | --- |
| Andersen | [1 m NOAA ground elevations](GuamElevation/README.md), [lidar returns](GuamImagery/README.md) and 10 m Sentinel-2 colour | An 8,192 × 4,096 terrain texture spanning 5,120 × 2,560 m, with a 2 m mesh in 7,000 selected cliff cells |
| Basa and Bautista | 10 m Sentinel-2 colour, GLO-30 heights, building outlines, [canopy estimates and a local farm sample](Philippines/README.md) | 8,192 × 4,096 textures on 1.5 m and 1 m grids, respectively. The 5 cm farm sample adds crop grain at Basa only. It provides no runway imagery. |
| All three airfields | Meta/WRI CHMv2 with approximately 1.1–1.2 m spacing | Estimated canopy heights on a 4 m grid constrain the distribution and scale of the instanced foliage. Each launch scene uses a 3,072 × 1,536 ground darkening mask generated from placed crowns. Individual trees are illustrative. |
| Fiery Cross and Scarborough | Sentinel-2 colour and [10 m satellite-derived shallow-water estimates](https://doi.org/10.5281/zenodo.13852568) | Survey alpha stores the seabed depth in eighths of a metre. The water material falls back to the regional model where soundings are missing or deep. |
| Yulin, Subi and Batanes | Satellite colour, existing coastal grids and mapped features. Canopy estimates inform Yulin and Batanes. | Local textures align with terrain even when a camera centres on a different collection point. |

Pixel spacing of the output describes the renderer’s sampling grid. In particular, the 0.50 m intermediate Guam raster combines laser intensity and heights with multispectral colour. The 0.625 m texture pitch in Unreal does not imply that the source is sub-metre RGB photography. Local modifications include runway grading and clearance, shoreline blends, new pavement, authored hangars and estimated roofs. The visual references span different years. Flight and collection views are intended for gameplay only.

## Check or regenerate

For a clean checkout with NumPy and Pillow installed, run `python Tests/survey.py`. This checks the delivered terrain, canopy masks, shared patch edges, heights at reference points, material assignments and scene order. With source images available it also verifies their registration, depth channels and Unreal import hashes. The optional `--dem` argument independently projects and compares the interiors of all 7,000 detailed cells.

Rebuilding the assets requires the earlier revision in Git history. The following commands run from the project root. Allow several GB of scratch space. The source scripts operate offline once the public datasets are cached.

```sh
mkdir -p Saved/GeoInputs
source_revision=4242bba098bcd7bd200f21015957c458ebe70b64
git archive "$source_revision" watchfloor/web/assets/geo | tar -xf - -C Saved/GeoInputs
geo=Saved/GeoInputs/watchfloor/web/assets/geo
python3.14 -m venv Saved/GeoInputs/py
. Saved/GeoInputs/py/bin/activate
python -m pip install numpy Pillow scipy pyproj rasterio h5py
curl --fail --location https://zenodo.org/records/13852568/files/HHU24SWDSCS.nc -o Saved/GeoInputs/HHU24SWDSCS.nc
```

Follow the linked [elevation](GuamElevation/README.md), [lidar](GuamImagery/README.md) and [canopy and farm](Philippines/README.md) instructions in separate scratch directories. Set `elev`, `laser` and `ph` below to those directories. The first two contain different files named `andersen.tif`. The third contains the canopy TIFFs and `Sugarcane.tif`.

```sh
elev=/private/tmp/wf_dem_guam
laser=/private/tmp/wf_ortho_guam
ph=/private/tmp/wf_ph_data
python Tools/Geography/terrain.py --geo "$geo"
python Tools/Geography/infill.py --bake
python Tools/Geography/locations.py --geo "$geo"
python Tools/Geography/survey.py
python Tools/Geography/guam.py --dem "$elev/andersen.tif" --colour "$laser/andersen.tif"
python Tools/Geography/canopy.py --source "$ph"
python Tools/Geography/luzon.py --data "$ph"
python Tools/Geography/coastal_survey.py --trees "$ph"
```

Keep this order so the terrain generator does not overwrite the detailed Guam grid. The final steps create the texture inputs under `Saved/Survey`. Build the editor target and run the Unreal import before packaging.

```sh
"./Build Mac.command"
editor="/Users/Shared/Epic Games/UE_5.9/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
"$editor" "$PWD/Watchfloor.uproject" -run=PythonScript -script="$PWD/Tools/Art/bake_survey.py" -nullrhi -nosound -unattended -nop4
python Tests/survey.py --dem "$elev/andersen.tif"
```
