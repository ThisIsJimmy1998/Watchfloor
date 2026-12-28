# Visual asset sources

Watchfloor loads the map layers in `Content/Art` locally. Unless noted, the maps were retrieved on **2026-12-14**.

## Mission briefing

The conference uses three fictional briefers. Their camera portraits and
facial poses were created with OpenAI ImageGen, including a user-supplied
visual reference for Lt. Kerrigan. Their dialogue is synthetic speech
produced with OpenAI Sound. The player animates the portraits from the
local speech and timing files in `Content/Art/Call`.

The exercise markings, call interface and insignia are game artwork.
They do not depict real personnel or indicate agency endorsement.
The original `Content/Art/cast.png` triptych was created with OpenAI
ImageGen for the earlier edition.

## Daytime Earth maps

Both maps come from NASA Earth Observatory's December 2004
[Blue Marble Next Generation base map](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/).
They show historical land and ocean colors.

- **Global** — `Planet.jpg` is the original
  [5400 × 2700 JPEG](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/december/world.200412.3x5400x2700.jpg).
- **Western Pacific** — `Pacific.jpg` covers 100°E–142°E and 1°N–34°N.
  We cropped a 10080 × 7920 pixel region from
  [tile D1](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/december/world.200412.3x21600x21600.D1.jpg)
  starting 2400 pixels from the left and 13440 pixels from the top, then
  resampled it to 4032 × 3168 pixels. The original tile's SHA-256 is
  `6499c86513d02077cf309b2b65344af246bb9b2006017a3aecc3e5da4cb0f906`.

## Historical cloud texture

The alpha channel of `Clouds.png` (4096 × 2048) supplies the chart's light cloud overlay. It is a local copy of [fair_clouds_4k.png](https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png) from [the texture mirror](https://github.com/turban/webgl-earth). The exercise generates separate fictional weather cells.

## Night lights on the globe

NASA Earth Observatory, [Earth at Night, 2016 Black Marble grayscale maps](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).
The original project retrieved both worldwide composites on 2026-12-15.

- `Night.wfn` derives from the [13,500 × 6,750, 3 km grayscale image](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_3km_gray.jpg). `Tools/Geography/night_lights.py` reads the original project JPEG, stores every decoded 8-bit value in a lossless sparse grid and adds a 3 × 3 area average for distant views. The JPEG SHA-256 is `3fbc8aae3529dc1ebfcf3aa9361bd3dfc11d19950a6af6d8ed2df61bd8b0134d`.
- `Night.jpg` is the unmodified [3,600 × 1,800, 0.1° grayscale fallback](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg).

The game applies colour, daylight and haze to these historical observations. They do not describe current lighting conditions or changes in power supply.

## Scenery data

The native terrain uses [the earlier Watchfloor geographic dataset](https://github.com/ThisIsJimmy1998/Watchfloor/tree/4242bba098bcd7bd200f21015957c458ebe70b64/watchfloor/web/assets/geo). The [source notes](https://github.com/ThisIsJimmy1998/Watchfloor/blob/4242bba098bcd7bd200f21015957c458ebe70b64/docs/GEODATA.md) describe the original tiles. The native build reprojects and resamples them, grades the runway areas, adjusts shorelines and adds modeled structures. The derived OpenStreetMap and Overture databases remain under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The native game data and processing tools are available in [the project repository](https://github.com/ThisIsJimmy1998/Watchfloor/tree/codex/watchfloor-native-cpp).

- **OpenStreetMap** provides runways, taxiways, aprons, roads, railways, piers, breakwaters, coast, water and landmarks.
  © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License 1.0. From Geofabrik's and
  OpenStreetMap France's extracts and Overpass. The Overture Maps base and transportation themes fill gaps.
- The **Overture Maps** buildings theme (2026-12-16.0) supplies building footprints.
  © OpenStreetMap contributors, [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), Open Database License 1.0. It adds machine-made
  footprints from Google Open Buildings (CC BY 4.0), Microsoft ML Buildings (ODbL) and, in China, the East Asian
  building dataset at [doi:10.5281/zenodo.8174931](https://doi.org/10.5281/zenodo.8174931).
  The derived geometry in `Content/Art/Relief` and `Content/Art/Localities` is available under the ODbL 1.0. This includes the mapped Basco geometry and the street and building exclusions in the Hainan woodland layers.
- **Copernicus DEM GLO-30** supplies land heights. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018,
  provided under COPERNICUS by the European Union and ESA. All rights reserved.
- **ETOPO 2022** supplies regional and sea floor heights at 15 arc seconds. NOAA National Centers for Environmental Information, 2022,
  [doi:10.25921/fd45-gt74](https://doi.org/10.25921/fd45-gt74). Public domain.
- **ESA WorldCover** 10 m 2021 v200 supplies land cover. © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
  processed by the ESA WorldCover consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Sentinel-2 cloudless, 2016 edition** supplies regional colour.
  [Sentinel-2 cloudless - https://s2maps.eu](https://s2maps.eu) by [EOX IT Services GmbH](https://eox.at) (Contains modified Copernicus Sentinel data 2016 & 2017).
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Later editions are non-commercial and are not used.
- **Sentinel-2 Level-2A** clear passes of 2023 to 2026 supply local terrain and reef colours. Contains modified Copernicus Sentinel data 2023-2026,
  from the [open archive on AWS](https://registry.opendata.aws/sentinel-2-l2a-cogs/).
  [Batanes southwest](Tools/Geography/batanes.py) resamples the earlier game’s Copernicus GLO-30 elevations and Sentinel-2 Level-2A colours onto a 36 m grid. The submerged mesh edge uses ETOPO 2022 depths limited to 5 m. OpenStreetMap shorelines serve as a cross-check.
  In Subi Reef’s lagoon, the earlier cloud filter filled some gaps with the median colour of open water.
  The display texture blends likely gaps with nearby Sentinel-2 lagoon colours. These estimates add no measured imagery or depth coverage.


## Local terrain and coastal detail

- [2020 NOAA NGS Guam topobathymetric DEM](https://www.fisheries.noaa.gov/inport/item/64812) and [airborne lidar](https://www.fisheries.noaa.gov/inport/item/64811). NOAA Coastal Lidar Data accessed 24 December 2026. The National Geodetic Survey’s 1 m ground elevations were resampled into a terrain mesh. First-return intensity and heights were combined with Sentinel-2 colour. These derivatives have no NOAA affiliation or endorsement. [Elevation processing](Tools/Geography/GuamElevation/README.md) and [reflectance processing](Tools/Geography/GuamImagery/README.md).
- Meta and World Resources Institute (WRI), [Version 2 High Resolution Canopy Height Maps (CHMv2), 2026](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 Vantor. Accessed 24 December 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped, reprojected and filtered estimates inform tree placement, height and ground shading. The underlying commercial imagery is excluded.
- Michael Andrew Manalili (UP TCAGP / DA-SRA), [Sugarcane_LAREC_Mill_District](https://api.imagery.hotosm.org/stac/collections/openaerialmap/items/5b518afc4bda9e648eedbd9d), 30 March 2017, contributors of Open Imagery Network via OpenAerialMap, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A rotated and filtered sample supplies crop texture near Basa. The original photograph covers fields east of the departure corridor.
- Yihao Wu et al., [HHU24SWDSCS](https://doi.org/10.5281/zenodo.13852568), Zenodo, 2024, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Research paper](https://essd.copernicus.org/articles/17/2463/2025/). Shallow-water estimates near Fiery Cross and Scarborough were cropped, reprojected, resampled and quantized for the water material. Modelled depths fill gaps. The scenery is unsuitable for navigation.

## Visual comparison

The supplied desktop references and Google Earth Pro provided visual checks of land cover, development density, surface colour and shoreline appearance. Areas checked include Basa, Puerto Princesa, Andersen, Yulin, Yalong Bay, Fiery Cross, Subi, Scarborough, Batanes and three offshore areas. The game includes no imagery or tiles from Google Earth.

## Scanned surfaces

Poly Haven published [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Damaged Concrete Floor](https://polyhaven.com/a/damaged_concrete_floor) and [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) under [CC0](https://polyhaven.com/license). The Unreal textures contain colour, roughness and normal maps. The project records checksums for the source scans in `Tools/Art/CC0.sha256`.

## Aircraft, ships and scenery

The native models include original Watchfloor artwork converted from earlier revisions, new Blender models and assets generated by the project's own tools. The aircraft hangar and equipment exhibits use geometry from [Watchfloor 4242bba](https://github.com/ThisIsJimmy1998/Watchfloor/tree/4242bba098bcd7bd200f21015957c458ebe70b64). The visiting aircraft, Red patrols, Dragon landing gear and converted shipyard models use that same revision. Google Earth Pro served as a visual reference for comparing scenery. The game includes no Google Earth imagery or meshes. Vegetation, minor structures, parked aircraft and activity are illustrative. No Microsoft Flight Simulator content is included.

The support trucks, carts, technicians, lines and chocks at Blue aircraft stands come from the supplied *Watchfloor Operations* 3.2.0 desktop project. Its `frontend/src/airfield-support.js` and `airfield-crew.js` build the stand around the aircraft dimensions in `blue-aircraft.js`. The [offline converter](Tools/Art/stands.mjs) uses the original project's Three.js 0.182.0 dependency (MIT, © 2010–2025 three.js authors). Only the converted meshes are used in play.

The static airfield tow tractors and cargo dollies use new geometry made for this game. The tractor design follows the [ITB flight line tow vehicle](https://www.itbusa.com/flight-line-tow-vehicle), including its F-350 cab chassis and service deck. The manufacturer’s photographs were visual references only. Equipment assignments and paint schemes are illustrative.

## Radio

The 564 airfield speech clips and captions come from the [original game](https://github.com/ThisIsJimmy1998/Watchfloor/tree/4242bba098bcd7bd200f21015957c458ebe70b64/frontend/src). The [audio credit](Content/Rules/Radio-Attribution.txt) describes the scripted dialogue, Kokoro voices and processing. The native player decodes the supplied clips and mixes in the radio noise locally.

## Watch data and runtimes

The game propagates cached [CelesTrak general perturbations elements](https://celestrak.org/NORAD/documentation/gp-data-formats.php) using Skyfield and SGP4. The generator records catalogue numbers, source URLs, dates and element lines in `Rules/Generator/watchfloor/data/tle_cache.json`. The land mask derives from Natural Earth 1:50m land polygons. The saved exercise records its orbital inputs and fingerprint. Real catalogue tracks and locations coexist with fictional game capabilities, forces, events and decisions.

Apple provides the system JavaScriptCore framework. The bundled WatchWorld executable contains the Python runtime and orbital dependencies. Run the helper with `--licenses` or read the copy in the app's Resources directory for notices.
