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
python -m pytest tests/test_geodata.py && node --test frontend/tests/geodata.test.js
```

Delete `watchfloor/web/assets/geo` before a full bake. `--only basa,subic` bakes a few areas for a trial; its manifest names only those.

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
- **Sea floor.** Elsewhere, within 1.5 km of a shore ETOPO's 460 m coast does not match the 10 m one, so the depth there is an invented even slope.
- **Grain.** Heights are rounded to 0.25 m (site), 0.5 m (region) or 1 m (theatre) on low ground and more coarsely on mountains, to save space.
  At levels 0 and 1 the sea floor below 150 m keeps only its broad shape.
- **Building heights.** A few are mapped. For large footprints without one, the height is how far GLO-30's surface stands above the
  ground: good to a few metres and only for what stood there by 2015. The rest are 0.
- **Small buildings.** Each area drops footprints below its `smallest` area in square metres (in `index.json`), to save space.

## How accurate
| Layer | Position | Value |
|---|---|---|
| Land height | better than 10 m | GLO-30 states under 4 m vertical error (90%); worse on steep slopes and under canopy |
| Land cover | 10 m cells | about 3 cells in 4 right (the producer's figure is 76.7% worldwide) |
| Colour | about 10 m | matched by eye and by curve, not a measurement |
| Runways, roads, piers | usually 2 to 5 m, as traced by volunteers | widths are mapped for few roads; the rest are typical widths for the class |
| Buildings | usually 2 to 5 m | machine-made outlines miss and invent some; nearly all heights are unknown |
| Sea floor | 460 m cells | interpolated between sparse soundings |
