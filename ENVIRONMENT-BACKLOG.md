# Watchfloor environment backlog

This board follows the original game's camera views. Keep aircraft models, the map, sensor specifications, collection limits and scoring unchanged. The renderer supplies scenery, never evidence or targeting decisions.

## Next sprint

Continue B06, B08 and B09. Check B15 in the same low-angle views. Then inspect one of the unverified PIR locations below. Pick the most visible issue that can be built and checked in the same sprint. Keep unfinished work open with a reproducible view. In the following sprint, choose another location so each pass advances coverage of the whole watch.

| ID | Priority | View and intended feature | What to investigate | Acceptance check |
| --- | --- | --- | --- | --- |
| B06 | High | Basa EO, radar close-up to 42° pan from 224° to 236° | Large geometry uploads and shader compilation delayed the first wide view. The first pan still has two intervals over 50 ms. Profile the first 120 ms, including newly allocated buffers and shader variants. | Repeat in separate browser sessions. Track cold and warm intervals, native participation, unique samples and detail. Watch the first frame for shading changes. |
| B15 | Medium | Basa, 48 s, 258°, horizon below the glide-slope mast | The field under the grass has flat horizontal stripes. Compare the ground material and its texture filtering in both renderers. | Look for variation at a grazing angle, with stable colour through a slow pan and unchanged markings. |
| B08 | High | Basa at 222° and 258°, Bautista runway 27 forward lock at 44°, 3° | Repeated rounded tree crowns, squared trunks and palms with folded fronds. Check the spacing, crown geometry and leaf opacity at changing zoom. | Inspect silhouettes against the sky, variation across the line, grounded trunks and smooth transitions through zoom. |
| B09 | Medium | Basa EO at 258° and 230°, horizon | The distant foothills meet a dark horizontal band. Determine whether the regional ground, water or relief creates the edge. | No hard boundary across the hills at both angles or during a climb. Inspect EO and IR and preserve the actual shoreline. |
| B10 | Medium | Bautista runway 27 forward at 44°, 3° | Perimeter fence reads as separate posts and top rail. Inspect whether mesh disappears with distance. | Ensure plausible filtered infill at medium range, visible wire close up and no sparkling along the fence. |
| B11 | Medium | Andersen 24L forward at 21°, 7° | Truck and fire engine have weak contact shadows. Check receiver height and direction of sunlight. | Grounded tyres at low angles and across daylight changes, no floating or duplicated shadows. |
| B12 | Medium | Basa wide hold, 57 s at 230° | Pale slab seams repeat and the hold number fades at shallow angles. Check paving variation, paint filtering and wear separately. | Inspect close and wide views after rain and in daylight. Preserve designed gaps in lettering and stop bars. |
| B13 | Medium | Approach beyond both ends of each runway | Localiser arrays still use repeated poles and small white plates. Navigation beacon is a simple cylinder with conical roof. | Identify both at playable zoom before prioritizing. If visible, inspect references, then build housings, supports and service connections. |

## Playback and terrain · 35D7C640

| ID | View | Finding and change | Verification |
| --- | --- | --- | --- |
| B05 | Basa, MQ-9A 02 EO, 78 s, 222.36°, 1.3°, pitch +0.7° | The local renderer stopped building distant villages after 3.5 ms, even on the last draw before pause. It now finishes visible villages when the view settles and preserves the moving budget. | The first settled local view contains all six villages. Pause, repeat and rewind stayed within two brightness levels. The radar continued to advance with the watch. |
| B06 | Basa, 1.3° to 42° | Started shaders together, packed static coastal meshes directly and passed large uploads to the browser as blobs. The bridge avoids redundant cache scans and frame copies. Unreal retains recently used scenery within the existing vertex allowance and encodes depth and colour in parallel. | Partial. The biggest stall fell from 524 to 122 ms in the comparison below. Repeated pans had no intervals over 50 ms. |
| B07 | Basa 258° and Andersen forward, both directions at all three bases | Tall, wide, single triangles made the verge look spiked. Shared roots, narrow tapered strips, curved taller blades and revised placement now keep the vegetation clear of the paint. | Six holding areas passed clearance and geometry checks. Inspected the local pan and Unreal frames. The underlying ground still needs attention in B15. |
| B14 | Yulin SUBS, true variant at 2,160 s, local −435, −104, 34 m wide, 219°/46° | A bollard passed through the gangway. Only the Unreal marker had moved. Local geometry, plate and paint now use the same station. | Verified 36 anchor positions across the variants and inspected the landing, ladder, pier and overhead in Unreal. |

The timing check used exercise 42 on an M2 Pro with Chromium and Metal. Both frontend builds used a fresh browser connected to the same updated Unreal backend. Each sweep measured 39 intervals between 40 browser frames. Native counts include reused samples. Raster size during motion was 791 × 634 on the updated run, with 2,261 × 1,811 held. Retain the adaptive quality setting. Forcing 960 px during motion slowed the wide pan.

| Pan | Previous fps | Updated fps | Previous p95 | Updated p95 | Intervals over 50 ms, before → after | Frames using Unreal, before → after | Distinct Unreal samples, before → after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 13.5 | 25.6 | 269.5 ms | 61.5 ms | 13 → 2 | 6 → 20 | 3 → 9 |
| Second | 25.2 | 27.6 | 49.7 ms | 45.5 ms | 1 → 0 | 29 → 37 | 11 → 16 |
| Third | 26.4 | 28.1 | 47.5 ms | 42.8 ms | 0 → 0 | 35 → 37 | 13 → 17 |

## Navigation aids · E47DE322

The first pass used exercise 42, MQ-9A 02 holding short of runway 21 at Basa, heading 343°, EO, pitch +0.7°. Times are elapsed seconds. The old local build was D680844E. These changes are in E47DE322.

| ID | Reproduction | Intended object and cause | Change and check |
| --- | --- | --- | --- |
| B01 | 78 s, 222°, 1.3° lens, centered at 222.36° | Rotating surveillance antenna. A flat orange box and an unsupported drive replaced the physical mounting. | Blender reflector, rear truss, feed, secondary array, bearing, platform and cross-braced legs. Confirm tower and head reach Unreal, rotate together at the drive and restore the same angle after rewind. |
| B02 | 48 s, 258°, 6.4° | Glide-slope mast. Three identical white boxes and one plain pole obscured its purpose. | Lattice supports, segmented panel banks, brackets, cables and base. Verify the two approaches face opposite ways. |
| B03 | Same view as B02 | The white cube housed navigation equipment. There were no fittings, access doors or ventilation. | Shared Blender shelter with ventilation, service conduits, access hardware, panels and weathering, also at localiser arrays. Check the actual mesh ID in the frame. |
| B04 | 57 s, 230°, 42° and B02 | Thin solid taxi and runway paint lost coverage. Separate yellow and backing polygons could hit different pixels. | Filter both edges together on the depth-tested pavement overlay. The same overlay follows native and local paving. Preserve the 30 m centerline dashes and 20 m gaps. Verify across zoom levels and in motion. |

The three fields share the new navigation aids. Their placements are original game scenery. The editable Blender source lives in [Art/FieldNavigation](Art/FieldNavigation). Run the build script in a Blender Python environment with `--bake` to export edits to the shared camera geometry. Running it without this flag rebuilds the Blender source as well.

## Coverage queue

The following candidates come from older captures. Reproduce them on the current build before changing the art. An uninspected view is not a confirmed defect.

| PIR | Place | Next inspection |
| --- | --- | --- |
| RADARS | Fiery Cross north spit | Inspect the plain radome pad, abrupt paths, cable routing and contact shadows at the station. |
| FIGHTERS | Fiery Cross airfield | Compare the tank manifold and pump house from the harbour in EO and IR. Verify whether access doors and pipe supports resolve. |
| AMPHIB | Yulin east pier | Check whether the pale hardstand behind berth two lacks wear, drainage and service hatches. Keep the working lane clear. |
| SORTIE | Yulin basin and harbour mouth | Pan from the pier to the basin and beyond both breakwaters. Check water contact and port transitions. |
| SUBS | Yulin submarine piers | B14 corrected the gangway collision. Continue down the remaining quay edges and inspect moorings under other lighting and sensor modes. |
| DREDGE | Scarborough lagoon entrance | Confirm whether the orange dashes are intentional floats along the dredging pipe. Zoom in on couplings and water contact before proposing changes. |
| MILITIA | Lee of Scarborough Shoal | Inspect reef detail, shallows, boats and surrounding water as the view leaves the collection area. |
| SAG | East of Scarborough Shoal | Look along the horizon and across wakes at different heights. |
| COMBATANTS | Bashi Channel | Compare the strait and land silhouettes during zoom and satellite playback. |
| BARRIER | Northern Bashi Channel | Check distant approaches, occlusion and scene transitions during a full pan. |

## Working agreement

1. A playtester captures the original game using isolated saves. Record the exercise, base or PIR, observer, sensor, time, camera pose, displayed resolution, motion and weather. Save matched frames locally with the issue ID.
2. Identify what the object represents, check local references and trace the cause. Separate missing art from streaming, depth, shading or sampling errors. Hand the evidence to an artist or rendering engineer.
3. Keep editable Blender work, reproducible exports and sensor-aware materials together. Test the resulting Unreal geometry and fallback in the actual view. Respect existing draw and triangle budgets.
4. A separate verifier inspects the delivered build, including moving and held views, original gameplay controls, native sample IDs, frame timing and rewind. Run the automated tests and a watch with isolated data. Reopen failed items. Record residual issues and the next priority.
5. Keep local evidence under the ignored work directory. Keep one Unreal instance active at most. Maintain a working rollback and preserve all player saves. Verify the installed bundle and launcher independently of the source checkout.
