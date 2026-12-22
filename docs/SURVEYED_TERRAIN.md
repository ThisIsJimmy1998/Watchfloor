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
that wants more tiles than there is room for is drawn a little coarser all over.

## When there is no survey

`survey()` returns false and the region's own country (`region.js`, `target-ground.js`, the horizon view's painted land)
is drawn as before when: the page was opened from a folder or is the single-file edition; `index.json` is missing; the
coarse tiles have not arrived yet; or the lens can see land that no file covers.

## Hand-built places

A scene keeps its ground. A scene that lays a piece of coast is cut out of the terrain by its own rectangle and met at the
height of its edge. The difference between its level and the surveyed one is spread over 24 km around it. Basa lays only
its airfield, so the survey is drawn up to its fence, and the fields, villages and hills its scene dressed the plain with
are dropped the first time the survey is drawn (`yieldPlain`). The nearest eight places are handled in one picture.

The ground is also held below a shallow cone about the lens, so that no real hill swallows an aircraft whose climb was
planned over lower ground, and below the line of sight of a picture of a target, so that no hill hides one.
