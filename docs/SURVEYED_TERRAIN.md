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

## Yards on a mapped harbour

The two bases at Yulin (`scenes-yulin.js`) give their whole country to the survey and keep only their yards. The yards were laid
out by hand on an invented harbour and still are, in their own metres; `settlement.js` divides that layout into blocks and moves each block, as one piece,
onto the real quay, pier or flat ground named for it in `yulin-plan.js`. A draft made with `settle` does this to every part it draws.
`settlement().undo()` reads a real position back in the yard's metres, which is how the tests hold the placement sets.

| on `userData.ground` | what it does |
|---|---|
| `works` | Rectangles, each turned as its quay lies, that the terrain is held level under and cut away inside (`levelled`, `overWater`). |
| `standing` | The first point of each mapped pier and breakwater the scene stands up itself, so that the survey's plain one is not raised inside it. |
| `whole` | Nothing of the scene is drawn where the survey is, but what is marked `userData.real` (Sanya and its country). |
| a land mesh's `userData.yields` | `true`: drawn only without the survey. `'fill'`: only with it, a bare fill just above the water for ground made since the cover map of 2021. |

`yulin-coast.js` is the mapped coast, piers and breakwaters of both harbours, cut from `assets/geo/areas/yulin.json`.

Two requirement points lie farther from the real berths than their own frame reaches: the submarine piers' (1.39 km) and the east
pier's (1.6 km). The points do not change. `registration.js` gives such a picture two frames: the rules' own for the aim, sun, cloud, laser and
evidence, and for the ground, ships and scenes one shifted so that the real berths have the point's own coordinates. The cloud drawn over a berth is therefore the
cloud the evidence rule counts there. The shift is whole within 3 km of the point and gone at 6.9 km. An aircraft's free look is not shifted: lifted off the target, it
is pointed at the real berths instead.
