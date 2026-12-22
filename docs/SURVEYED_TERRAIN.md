# The surveyed terrain

The sensor's free look and its pictures of the ground draw the land from baked survey data where it exists: heights, a
cloud-free true-colour picture, a land-cover map, roads, buildings, airfields and piers. The files are static, under
`watchfloor/web/assets/geo/`; their format and sources are the geodata pipeline's (`index.json` lists what exists).
The rules do not read any of it. Their coast and land test (`geo.js`) are unchanged.

## How it is drawn

| file | what it does |
|---|---|
| `geo-worker.js` | Fetches and decodes the files off the main thread and resamples them into square tiles of one size; draws roads, runways and roofs into a tile as distances to their edges; raises building footprints and piers into meshes. |
| `geo-tiles.js` | The quadtree of tiles, what the index holds, and the graphics memory: five array textures of 120 layers (about 130 MB), the longest unused layer reused first. |
| `geo-terrain.js` | Chooses the tiles a lens can resolve, draws them in one or two instanced calls, paints them, and bends them to meet a hand-built place. |
| `geo-buildings.js` | Stands up to eight squares of town near the lens, each of 0.02 degrees. |
| `world-ground.js` | Joins it to the rest of the world: `survey()` is called for each picture with the camera placed. |

A tile gives way to its four children only when all of them that show have arrived, so there is never a hole. A picture
that wants more tiles than there is room for is drawn a little coarser all over. Open sea takes no layer on the card.

All the views of a page share one library (`geoLibrary()` in `geo-tiles.js`): the index, one or two workers, and up to 72 broad
tiles held in memory (about 80 MB). `main.js` calls `warm(places)` when a watch opens, with every base and requirement. It prepares
the broad tiles round each and puts the fine files there in the browser's cache, so a sensor opened later has its land in its
first picture.

## From ten metres down to the runway

The picture has cells of about eleven metres. Everything finer is worked out from it, and nothing is put where the picture or the
cover map does not show it.

- **Plots.** `sharpen()` in `geo-worker.js` takes the softness off the picture and draws its edges up steep where they are, so a
  field keeps its colour and its outline. The colour tile's fourth byte is how sharp an edge runs there (bunds are drawn on it);
  the slope tile's fourth byte is the way the plots run (furrows follow it).
- **Woods.** The painted canopy is `canopy-shade.js`, read toward the eye by its own height. It stands where the cover map has trees and
  where the picture is darker and greener than the ground about it. Within a few hundred metres `flora.js` stands trees.
- **Rivers.** The water engine's chart of the shore has cells of 375 m and draws no water inland of it. The terrain draws the water
  there itself, with the sky and the sun in it.
- **Buildings.** The footprints are the survey's. Nearly all heights are unknown: `heightFor()` gives one by region, kind, footprint and
  how closely the neighbours stand. Roof and wall colours are the region's; a roof broader than a cell takes the picture's colour.
  These heights and colours are reconstructed, not measured.

## When there is no survey

`survey()` returns false and the region's own country (`region.js`, `target-ground.js`, the horizon view's painted land)
is drawn as before when: the page was opened from a folder or is the single-file edition; `index.json` is missing; the
coarse tiles have not arrived yet; or the lens can see land that no file covers.

## Hand-built places

A scene keeps its ground. A scene that lays a piece of coast is cut out of the terrain by its own rectangle and met at the
height of its edge. The difference between its level and the surveyed one is spread over 24 km around it. Basa lays only
its airfield, so the survey is drawn up to its fence, and the fields, villages and hills its scene dressed the plain with
are dropped the first time the survey is drawn (`yieldPlain`). The nearest eight places are handled in one picture.
Off a place's open sides the ground is its own only where its chart has water: dry land there is the survey's.

A scene whose `ground.yields` is true (Batan and Itbayat) steps out of the world while the survey is drawn: its models are
hidden, and its chart and its claim on the ground are ignored. Set it on a place that the survey has better.

The ground is also held below a shallow cone about the lens, so that no real hill swallows an aircraft whose climb was
planned over lower ground, and below the line of sight of a picture of a target, so that no hill hides one.
