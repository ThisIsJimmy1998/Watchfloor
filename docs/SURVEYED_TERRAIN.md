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

Blue's three airfields stand on their surveyed runways. `field-anchors.js` holds each mapped runway (its two ends and the height
of the ground along it) and works out the point on the Earth that the field's own (0, 0) falls on, so that the model's main
runway and the mapped one share a middle and a line. The rules keep their own round point for each base, and the landing
times they ask of `blue-flight.js` are worked out about it (`layoutOf(home, true)`). An aircraft on the
ground is counted there too. A sighting by a crew in its climb is taken from the drawn climb, so its bearing and range agree with the picture. Bautista and Andersen once laid a coast, a town and
hills of their own. Where the survey is drawn they keep only what they claim: `ground.claim = {outline, level, lawn}`, set in
`scenes-blue.js`. `yieldPlain` shows the lawn, hides the coast and drops everything beyond the outline; `ground.surveyed` then keeps
its shore and its sea chart out of the world's. The country is brought to `level` round a claim, but not where it lies more than
25 to 60 m off it or at the water's edge, so a cliff or a beach keeps its height.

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
