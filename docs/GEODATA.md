# Geographic data

The sensor views stand on real places. This page says where the data comes from, how it reaches the repository, what the
baked files hold and how far to trust each layer. `watchfloor/web/assets/ATTRIBUTION.md` carries the credits.

The data is scenery. No rule, score or worksheet answer reads it. The rules keep their own coast (`watchfloor/web/geo.js`).

## How it is made
1. `scripts/geodata/areas.json` lists the places: 21 areas, the one-degree tiles of the surrounding regions, and the theatre.
2. A push to the branch `geodata-pipeline` that changes `scripts/geodata/**` starts `.github/workflows/geodata.yml`. The
   runner runs `run.py`, which cuts every source to the tile grid without changing its values, and stores the extracts as
   one commit on the branch `geodata-cache`. The next run copies what it already has. To fetch a stage again, raise its number in `VERSION` in `run.py`.
3. `bake.py` turns the extracts into the files the browser reads. It needs no network, and the same cache gives the same bytes:

```
git fetch origin geodata-cache
git worktree add --detach ../geocache FETCH_HEAD
pip install -r scripts/geodata/requirements.txt
python scripts/geodata/bake.py --cache ../geocache --out watchfloor/web/assets/geo
python scripts/geodata/relief.py
node scripts/geodata/departures.mjs
python -m pytest tests/test_geodata.py && node --test frontend/tests/geodata.test.js
```

Delete `watchfloor/web/assets/geo` before a full bake. `--only basa,subic` bakes a few areas for a trial; its manifest names only those.

## Flight terrain

Regenerate `watchfloor/web/assets/relief.bin` after changing survey data. The camera loads this file once before showing the first surveyed picture. WebP tiles add surface detail independently. Run `node frontend/tests/terrain-depth.browser.mjs` against a local test server to compare the range pass before loading imagery, after sharpening and after evicting the imagery.

Run `node scripts/geodata/departures.mjs` after regenerating the relief. It writes rounded-up local terrain maxima to `frontend/src/departure-heights.js` for the displayed climb, so the same flight path is available before FPV opens and after a replay. The game rules and route timing are unchanged.

The little-endian WFR1 file contains the four-byte magic, a uint32 land patch count, then one uint16 tuple (depth, x, y, maximum height code) per patch. Each patch has 33 × 33 north-to-south samples in row order, with a uint16 height in quarter metres (zero means sea) and a uint16 RGB565 base colour. Addresses follow the display grid in `geo-tiles.js`. Each finer edge follows the adjacent coarse edge. The CPU uses the same triangle diagonal and samples as the colour and range shaders.

## Sources
| Layer | Source | Licence | Date of the data |
|---|---|---|---|
| Land height, levels 1 and 2 | Copernicus DEM GLO-30 | Copernicus DEM licence: free, with attribution | 2011 to 2015 |
| Height at level 0, sea floor at every level | NOAA ETOPO 2022, 15 arc seconds | public domain | 2022 |
| Land cover | ESA WorldCover 10 m v200 | CC BY 4.0 | 2021 |
| Colour, levels 0 and 1 | Sentinel-2 cloudless, 2016 edition, by EOX | CC BY 4.0 | May 2016 to April 2017 |
| Colour, level 2 | Sentinel-2 Level-2A, median of the nine clearest passes over each scene tile | Copernicus Sentinel data terms: free, with attribution | 2023 to 2026 |
| Runways, roads, piers, coast, water, landmarks | OpenStreetMap (Geofabrik extracts, Overpass, or Overture's copy) | ODbL 1.0 | December 2026 |
| Building footprints | Overture Maps buildings, release 2026-12-16.0 | ODbL 1.0 | December 2026 |

Later editions of Sentinel-2 cloudless are for non-commercial use only. Do not swap them in.
The vector files are a database derived from OpenStreetMap and stay under the ODbL.

## Files
Everything is under `watchfloor/web/assets/geo/`. `index.json` names every tile and area; a page must ask for nothing else.
A level has `per` tiles to the degree. Tile `x = floor(lon * per)`, `y = floor(lat * per)` is `{level}/{x}_{y}.{layer}` and covers
`x/per` to `(x+1)/per` east and `y/per` to `(y+1)/per` north. Rasters are plain longitude and latitude, first row north.

| Level | Tile | Height grid | Colour | Cover |
|---|---|---|---|---|
| 0 theatre | 5 degrees | 1201 nodes, 460 m | 1200 px, 460 m | 1200 px, 460 m |
| 1 region | 1 degree | 1201 nodes, 93 m | 1200 px, 93 m | 1200 px, 93 m |
| 2 site | 0.1 degree | 361 nodes, 31 m | 1000 px, 11 m | 1200 px, 9 m |

`index.json` `files` gives the layer names. Heights and cover are lossless WebP, colour is lossy WebP.

- `height.webp`: `metres = R*256 + G + B/256 - 32768`. Samples are nodes: the edge rows and columns lie on the tile's edge and equal the
  neighbour's at the same level. Levels do not meet exactly: blend or hang a skirt.
- `colour.webp`: sRGB, pixels are cells.
- `cover.webp`: the red channel is the WorldCover class (10 tree, 20 shrub, 30 grass, 40 crop, 50 built, 60 bare, 80 water,
  90 wetland, 95 mangrove, 100 moss). 0 is open sea or no data.
- `buildings.bin`, `roads.bin` (level 2): little-endian 16-bit words. A 32-bit count, then for each record a word with the class in its low
  byte and the value in its high byte, a word with the number of points, and the points. A coordinate `q` is
  `(q / 65535 * 1.2 - 0.1)` of a tile's width from its west or south edge. `scripts/geodata/codec.py` writes and reads them and holds the class tables.
  A building's value is its height in metres (0: not known); a road's is its width.
- `areas/{id}.json`: named features uncut, in millionths of a degree from `origin`. `g` is `line`, `ring` or `point`; `k` is the kind.

## What the bake changes
- **Ground under buildings.** GLO-30 measured the tops of roofs and trees. On built-up ground and airfields the bake takes the lowest of the
  surrounding 200 m and smooths it, except on slopes. Forest keeps its canopy, which adds up to about 20 m.
- **Runways.** Along each mapped runway the ground is a smooth curve fitted to the measured heights, graded into the land over 150 m.
- **New land.** GLO-30 shows sea where land was made after 2011 to 2015: all of Fiery Cross and Subi, most of Mischief, some
  of Yulin. Recent near-infrared finds the dry ground. Its height there is a notional 3.5 m, with a 90 m slope at the shore.
  Works narrower than about 90 m stay out of the heights; the mapped piers and breakwaters are in the area files.
- **Reef depth.** At the six reef areas the depth down to about 20 m comes from how green the water is. It is an estimate without soundings:
  the shape is right, the metres are not to be trusted, and dark coral reads too deep.
- **Colour.** The recent passes wear the tone of the 2016 mosaic through one fixed curve a channel. The sun's glitter is taken off open water with the near-infrared.
- **Cloud on Mount Iraya.** The summit of Batan is under cloud in every pass. `without_cap` paints it with the shade of the clear slopes about it.
- **Sea floor.** Elsewhere, within 1.5 km of a shore ETOPO's 460 m coast does not match the 10 m one, so the depth there is an invented even slope.
- **Grain.** Heights are rounded to 0.25 m (site), 0.5 m (region) or 1 m (theatre) on low ground and more coarsely on mountains, to save space.
  At levels 0 and 1 the sea floor below 150 m keeps only its broad shape.
- **Building heights.** A few are mapped. For large footprints without one, the height is how far GLO-30's surface stands above the
  ground: good to a few metres and only for what stood there by 2015. The rest are 0.
- **Small buildings.** Each area drops footprints below its `smallest` area in square metres (in `index.json`), to save space.

## Reefs in the browser's own code
`scripts/geodata/reef_charts.py` reads the baked colour and depth of Fiery Cross, Scarborough, Subi and North Danger and writes
`frontend/src/reef-charts.js`: for each reef a grid of 24 to 48 m cells holding a depth class and how far into the lagoon the cell
lies, about 65 KB of text in all. `reef-survey.js` reads it back as a sounding for the sea's chart. Run the script again after a bake.
Three things in those pictures are not the survey's:
- Fiery Cross is drawn 146 m south-south-east of where it is, so that the built apron lies where the FIGHTERS rule looks. Its radar
  station is a kilometre from the RADARS rule's point, which is open sea; `sensor-aim.js` (`SUBJECT`) centres that picture on the station.
- At Scarborough a cut nine metres deep is made in the southern rim's sand apron, for the vessels of the DREDGE requirement.
- The outer shores of Fiery Cross and Subi are the mapped ones; the buildings are the hand-built ones, set down where the real
  ground has room (`reef-plan.js`). Subi's lagoon side stands up to 200 m inside the real lagoon.

## How accurate
| Layer | Position | Value |
|---|---|---|
| Land height | better than 10 m | GLO-30 states under 4 m vertical error (90%); worse on steep slopes and under canopy |
| Land cover | 10 m cells | about 3 cells in 4 right (the producer's figure is 76.7% worldwide) |
| Colour | about 10 m | matched by eye and by curve, not a measurement |
| Runways, roads, piers | usually 2 to 5 m, as traced by volunteers | widths are mapped for few roads; the rest are typical widths for the class |
| Buildings | usually 2 to 5 m | machine-made outlines miss and invent some; nearly all heights are unknown |
| Sea floor | 460 m cells | interpolated between sparse soundings |

## What each area has
Sizes are megabytes of baked files. Counts of every kind are in `index.json`.

| Area | Tiles | Height | Colour | Cover | Buildings | Roads | Features | What is mapped and what is missing |
|---|---|---|---|---|---|---|---|---|
| theatre | 25 | 8.96 | 2.24 | 0.94 | 0.0 | 0.0 | 0.0 | Rasters only. |
| regions | 63 | 23.71 | 6.34 | 2.72 | 0.0 | 0.0 | 0.0 | Rasters only. |
| yulin | 15 | 0.72 | 1.26 | 0.45 | 1.94 | 0.25 | 0.39 | Both naval bases: piers, breakwaters, base outlines, roads, buildings, 21 radar features and 5 launch-pad features (at 18.19 N, 109.48 E) are mapped. Structures at sea in the screenshots of December 2026 were not compared with the map. |
| lingshui | 4 | 0.25 | 0.77 | 0.33 | 0.86 | 0.1 | 0.1 | Runway, taxiways, hangars and 10 radar features are mapped. Heights are not. |
| xuwen | 4 | 0.2 | 0.5 | 0.31 | 0.47 | 0.04 | 0.06 | Town, roads and coast only. No air-defence site is mapped. |
| zhanjiang | 4 | 0.2 | 0.76 | 0.39 | 1.74 | 0.13 | 0.12 | Naval piers, the city and 2 radar features are mapped. No S-400 or laser site is. |
| wenchang | 3 | 0.11 | 0.28 | 0.09 | 0.2 | 0.02 | 0.07 | 7 launch-pad features, hangars and roads are mapped as outlines. Towers and assembly halls have no shape or height. |
| woody | 9 | 0.13 | 0.14 | 0.01 | 0.01 | 0.01 | 0.05 | Runway, taxiways, tanks, 19 radar features (18 domes) and 571 building outlines are mapped. No launcher site is. |
| fiery-cross | 6 | 0.17 | 0.09 | 0.0 | 0.01 | 0.0 | 0.02 | Runway, apron, taxiways, 4 towers, roads and 191 building outlines are mapped. No radar or radome is mapped, and no heights. The mapped coast follows the reef edge: take the shore from the heights. |
| subi | 4 | 0.05 | 0.03 | 0.01 | 0.01 | 0.0 | 0.02 | Runway, taxiways, 6 radar features (4 domes), towers, 2 cranes and 186 building outlines are mapped. Heights are not. |
| north-danger | 6 | 0.09 | 0.04 | 0.0 | 0.0 | 0.0 | 0.02 | The cays, their harbours and 77 buildings are mapped. |
| mischief | 4 | 0.06 | 0.08 | 0.01 | 0.01 | 0.0 | 0.02 | Runway, taxiways, 20 radar features (19 domes) and 254 building outlines are mapped. Heights are not. |
| shantou | 4 | 0.2 | 0.98 | 0.43 | 3.55 | 0.2 | 0.44 | Airfield, city, 5 cranes and 3 radar features are mapped. No laser site is. |
| scarborough | 9 | 0.16 | 0.11 | 0.0 | 0.0 | 0.0 | 0.01 | Colour and estimated depth show the whole reef and the entrance. There is nothing built to map. |
| zhangzhou | 4 | 0.29 | 0.94 | 0.43 | 2.12 | 0.24 | 0.16 | Runway, taxiways, 17 bunkers, hangars and town are mapped. No jamming site is. |
| bautista | 7 | 0.44 | 0.58 | 0.11 | 1.7 | 0.12 | 0.23 | Runway, both aprons and town are mapped. Military buildings are outlines only. |
| subic | 5 | 0.36 | 0.51 | 0.15 | 1.34 | 0.16 | 0.43 | Airport, wharves, shipyard, 4 cranes and town are mapped. |
| jianqiao | 4 | 0.21 | 0.86 | 0.45 | 2.8 | 0.75 | 0.54 | Runway, 30 bunkers, hangars, 6 cranes and city are mapped. |
| basa | 12 | 0.8 | 1.84 | 0.88 | 8.14 | 1.08 | 2.28 | Runway, taxiway, aprons, hangars, housing and roads are mapped and match the screenshots in place and outline. Heights are not mapped. |
| clark | 6 | 0.39 | 1.06 | 0.5 | 4.89 | 0.71 | 0.52 | Both runways, aprons and town are mapped. |
| manila | 6 | 0.23 | 1.37 | 0.35 | 9.38 | 2.37 | 1.1 | Ports and airport are mapped. Footprints under 100 square metres are dropped. |
| batanes | 14 | 0.4 | 0.41 | 0.09 | 0.17 | 0.05 | 0.19 | Basco and Itbayat strips, villages and piers are mapped. Open water of the Bashi Channel has only the coarse levels. |
| guam | 12 | 0.52 | 0.9 | 0.33 | 0.76 | 0.37 | 0.56 | Andersen: both runways, taxiways, aprons, hangars, 186 bunkers. Most building heights are missing. |

What the map lacks has to be rebuilt from photographs, and the code that does it should say so. Everywhere that means the heights and roofs of
nearly all buildings; at Fiery Cross the radars as well; and the exercise's air-defence, laser and jamming sites, which are notional.

The game's base points are not on the real airfields. From the point, the middle of the real main runway is 263 m east and 384 m south at Basa,
986 m east and 236 m north at Bautista, and about 3.2 km east and 3.5 to 4.0 km north at Andersen.
