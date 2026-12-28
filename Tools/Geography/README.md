# Local terrain

The native player reads nine local terrain grids, nine base colour textures, two wider Hainan land textures, three airfield canopy grids, additional harbour and island vegetation and detailed Guam cliff elevations. No network, access token or original reference folder is needed to play.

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
| All three airfields | Meta/WRI CHMv2 with approximately 1.1–1.2 m spacing | Estimated canopy heights on a 4 m grid constrain the distribution and scale of the instanced foliage. Placed crowns cast a ground shading mask of 4,608 × 3,072 at Basa and 3,072 × 1,536 at Bautista and Andersen. Individual trees are illustrative. |
| Fiery Cross and Scarborough | Sentinel-2 colour and [10 m satellite-derived shallow-water estimates](https://doi.org/10.5281/zenodo.13852568) | Survey alpha stores the seabed depth in eighths of a metre. The water material falls back to the regional model where soundings are missing or deep. |
| Yulin, Subi and Batanes | Satellite colour, existing coastal grids and mapped features. Canopy estimates inform Yulin and Batanes. | Local textures align with terrain even when a camera centres on a different collection point. |

Pixel spacing of the output describes the renderer’s sampling grid. In particular, the 0.50 m intermediate Guam raster combines laser intensity and heights with multispectral colour. The 0.625 m texture pitch in Unreal does not imply that the source is sub-metre RGB photography. Local modifications include runway grading and clearance, shoreline blends, new pavement, authored hangars and estimated roofs. The visual references span different years. Flight and collection views are intended for gameplay only.

## Check or regenerate

For Subi alone, run `python Tools/Geography/coastal_survey.py --subi-only` with the original local geography tiles in `Saved/GeoInputs/watchfloor/web/assets/geo`. Import `Saved/Survey/T_Subi.jpg` using `Tools/Art/import_survey.py`. This reuses the existing RGB texture and material. The old cloud filter left patches of open-sea colour in the lagoon. Because the archived tiles lack a cloud mask, the converter infers likely gaps from connected dark areas inside the lagoon and interpolates nearby colours. It protects the shelf, entrance and shore. These estimates affect display colour only. Subi has no HHU24 depth layer.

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
python Tools/Geography/batanes.py --geo "$geo"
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

## Comparing the airfields in Google Earth Pro

Open [AirfieldViews.kml](../../Review/AirfieldViews.kml) and expand **Watchfloor scenery review** in Temporary Places. Double-click a field name. Once the flight stops, compare the coastline, road crossings, grass boundaries and apron shapes. Keep north at the top and use the runway end markings to align the scale. Google Earth's window aspect ratio and field of view affect the final crop.

| Field | Player inspection | North-up test frame | Ground width in Unreal |
| --- | --- | --- | --- |
| Basa | East apron, 16 s after lift | 49 | 6,600 m |
| Bautista | Passenger terminal, 18 s before lift | 51 | 4,480 m |
| Andersen | South terrace, 17 s after lift | 53 | 6,250 m |

In the native player choose **Airfield review** from the title screen. Select **North up**, **Apron** or **Landscape**. Use 1, 2 or 3 to change fields and Tab to cycle angles. Pan with the arrows, zoom with the wheel, press R to reset and H to hide the controls. Esc returns to the title screen. Review uses the same field meshes with a fixed morning sun, no sensor filter and no live weather. The player can inspect them without opening a watch.

The three overhead test frames are diagnostic. They hide cloud and fog and remove camera roll after the scored watch. The airborne camera, visibility rules, flight times and player controls are unchanged. Run the packaged test followed by `Tests/gallery.sh` with NumPy and Pillow available to copy the frames to `Review/Overviews`. Normal views remain in `Review`. Regenerate the bookmarks with `python Tools/Geography/compare.py` and validate them with `python Tests/survey.py`. The game never reads a KML file or requests imagery from Google Earth.

The Philippines grids use observations from several dates. The Basa channel uses a smooth contour of inland WorldCover water samples. The historical colour mosaic helps distinguish exposed sediment. A buffer excludes roads, and a shallow fringe blends into the gravel. These sources cannot establish the seasonal water level on a specific day. Water height follows the local mesh and does not model floods, tides or seasonal changes. The seasonal tones, roof finishes, facade details, service courts and vehicles are estimates. The comparison images are suitable for visual checks at the neighbourhood scale.

### Comparing the coastline

Open [CoastalViews.kml](../../Review/CoastalViews.kml) and expand **Watchfloor coastal review** in Temporary Places. It includes Fiery Cross Reef, the Yulin coast, Scarborough Shoal, Subi Reef, Batanes and Yalong Bay. It uses the same local origins and headings as the scenery generator. The bookmarks exclude game activity. The Bashi Channel exercise also uses three fictional outcrops, so its background cannot be matched exactly in Earth.

In the coastal inspection, press **5** to see both ends of Batan clear of the controls. The short side of the default view spans 20.28 km at sea level. One zoom step returns to a 15.6 km span. The three islands to the southwest use 36 m background relief and colours sampled from the local tiles. They have no modeled buildings or fine surf. The 27 m Batan grid and Basco scenery retain their original detail.

Run `python Tests/validate_batanes.py` to check the grid and framing. Add `--geo "$geo"` to compare against the original elevation, colour and shoreline data, or `--menu /path/to/MenuRun` to inspect the 1600 × 900 player capture of view 37. Run `python Tools/Geography/compare.py` after changing bookmarks in a checkout with the Review directory.

Compare the shapes of the lagoons, the slope of the land and the transition from shallows to open water. Imagery dates, glare, cloud, tidal state and stitching can change the apparent shoreline. The inspection is a visual check. The game retains its own elevation grids, water depths, imagery and modeled detail.


### Terrain and woodland detail

The ridge files (`.wfp`) store the difference between the regional mesh and the sampled relief. Their outer edges join the surrounding terrain at its original heights. [ridges.py](ridges.py) rebuilds these patches without exaggerating the heights. At Basco, [basco.py](basco.py) prepares the mapped lots, vegetation and roads in `.wfb`. For the two Hainan coastlines, [hainan_edge.py](hainan_edge.py) extends the ground across the old tile boundary. [hainan.py](hainan.py) and [hainan_grove.py](hainan_grove.py) place the undergrowth and tree canopies in `.wfh` and `.wfg`. The canopy estimates constrain the height and spacing. Individual tree positions, building materials and roof shapes are illustrative.

The two Hainan background meshes use the same land shading as their harbour grids. The baker resamples elevation and colour on shorter triangle edges near the bays and up to 13 km inland. It filters the tidal mask on a 12 m grid so banks can cross between vertices. The ports keep the original shared vertices, and the more distant mountains keep the wider spacing. These adjustments affect the rendered coast only.

The land textures at Yulin and Yalong Bay cover 24,576 m on each side, starting at local east −13,056 m and south −15,360 m. Each 4,096 × 4,096 texture samples the archived satellite colour at a 6 m pitch. The source has roughly 10 m spacing. The original harbour textures supply the canopy detail at the centre and blend into the wider view near their edges. Water keeps the original charts.

A full coastal bake produces both inland textures. To rebuild them separately, keep `Saved/Survey/T_Yulin.jpg` and `Saved/Survey/T_YulinWest.jpg` from the original coastal bake, then run `python Tools/Geography/coastal_survey.py --hainan-land-only`. Import `T_YulinLand.jpg` and `T_YulinWestLand.jpg` from the same directory with [import_survey.py](../Art/import_survey.py). Run `python Tests/survey.py` after importing.

From the project root, use the geography environment and archived tiles to run `python Tools/Geography/hainan_edge.py`. Run `python Tests/validate_hainan_edge.py` with NumPy to check both meshes without the source tiles. It verifies the shared edges, triangle winding, dry slopes and tidal spacing in the wide sensor view, and checks that the second harbour stays clear of the first harbour’s background relief.

[reef_shelf.py](reef_shelf.py) extends the Fiery Cross water mesh to the northeast and filters the outlying samples at the spacing of the rendered mesh. Use **C** inside the title screen review to inspect it. [OffshoreViews.kml](../../Review/OffshoreViews.kml) covers three more ocean locations. The original exercise uses an invented island setting in open water for the channel scenario. Keep its appearance separate from any geographic comparison.


### Checking the Andersen plateau

Run `python Tests/validate_guam.py` with NumPy, Pillow and a C++20 compiler. This exercises the runtime grading function against the packaged terrain and checks runway contact and the four sides of each local cliff patch. To compare directly with the source mosaic, add `--dem /path/to/andersen.tif`. With the original regional raster cache, `--source` reconstructs the ridge samples. The coast is interpolated near lidar gaps. A match at a lidar sample measures the conversion error and cannot establish absolute survey accuracy.

## Runway signs and light fixtures

Distance boards use the interval and two-sided numbering convention in the [FAA airport signing guide, AC 150/5340-18H](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC-150-5340-18H-Airport-Signs.pdf#page=73). Each number represents thousands of feet of remaining pavement. The game divides any extra length between the two ends and skips boards that would block a taxiway. The holding signs face the taxiway, with a yellow boundary symbol on the reverse.

The lettering, metal cases and mounting hardware are original game geometry. Board locations and fixture details are illustrative at all three airfields. Pavement lengths and the launch path come from the game. Keep the distinction in mind when comparing a frame with an aerial photograph.
