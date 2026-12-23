# Watchfloor environment backlog

This board follows the original game's camera views. Keep aircraft models, the map, sensor specifications, collection limits and scoring unchanged. The renderer supplies scenery, never evidence or targeting decisions.

## Next sprint

Prioritize B06 playback under load. Separate first entry, terrain refinement and native transfers. Repeat the longer climb on a continuously awake Mac, alternating EO and IR. Rotate to the lagoon and wider maritime approaches, including night and radar. Keep diagnostic angles separate from views available to a player.

| ID | Priority | View and intended feature | What to investigate | Acceptance check |
| --- | --- | --- | --- | --- |
| B06 | High | Basa EO, 1.3° radar to 42° pan from 224° to 236° | The first long frame is shorter. The moving view can still drop to 678 × 543 and fewer new native images can arrive during a turn. Trace transfers, GPU work and native delivery during the same motion. | Reduce stalls without losing distinct samples or detail. Recheck start, repeat pans, holds, display size and adaptive playback in alternating pairs. |
| B09 | Medium | Basa EO at 258° and 230°, horizon | A faint boundary and diagonal streaks remain visible on distant slopes. | Check the view through climb and in IR, preserving ground heights and the actual shoreline. |
| B32 | High | Exercise 42, LEGION 6 EO on PIR-3, seek back 900 s and return | One watch run concurrent with offline testing had 0.625% changed green samples on return. An isolated rerun passed the same 0.2% limit. | Log tile, town and native readiness before both captures. Repeat under load without relaxing the existing comparison. |
| B33 | Medium | AMPHIB berth 2 IR and MILITIA rafted boats at 46,110 s | In Unreal, night hull sides blend into decks. At the berth the deck-to-side separation measured 16 gray levels against 70 in the local view. | Compare both angles under the same sun. Preserve geometry, authored thermal values, radar returns and overhead deck appearance. |

## Held foliage and maritime cameras · 3247A5D1

**B31 · Basa on rewind.** With MQ9-2 at 739 s, use 258°/+0.7°/16° EO, climb to 750 s and rewind. The moving camera keeps its 14% transition band. A held lens or still now picks the same level of detail on first arrival and on return. Switching from motion to a hold refreshes the tree buffers even if the pose stays unchanged.

The short 22-step Metal test held at 2,261 × 1,811. Before the change the return added 28,588 triangles and differed at 30,911 pixels. With the change both draws contained 611,867 triangles. Just 21 pixels differed, by at most six channel levels. One cold and one warm plant now match in the regression test. Repeated computer sleep interrupted the longer 331-frame timing comparisons. No improvement to flight speed or native coverage is claimed from the short test.

**B32 · Satellite rewind.** The original LEGION 6 playthrough passed a repeat on the previous build with 0.0303% differing samples. Even when the same Unreal image was ready and two canvas checks matched 700 ms apart, 43 then 24 terrain requests were pending. The return showed finer terrain at the same clock. Recheck with all visible survey work complete before judging repeatability.

**B33 · Night hull shading.** Matched 12 native and 12 local views of the fill and pipeline at DREDGE, the MILITIA lagoon and AMPHIB berths. Both renderers showed the intended boats and structures. The contrast issue remains open. No thermal settings or gameplay parameters changed.

## Mavulis and the Bashi Channel · 460C5341

**B30 · A rectangle in the sea.** From 12.7 km away at 3,400 m altitude, point the 12° EO lens at Mavulis on a 116.3° bearing at 10,800 s. The submerged shelf south of the island had a second, straight-edged piece of land visible in both renderers. A coarse height sample extended about 219 m beyond the terrain cut. The retained island now uses the full 800 m water margin already defined by its own chart. Batan and Itbayat still use the survey. No source elevation or coastline files changed.

In matched captures, the extra land disappeared from 12.7 km, 3.2 km and the reverse bearing at 3.5 km, in both Unreal and the browser. A 4.1 km overhead view shows continuous water around the rock. These are diagnostic views with the surrounding island scenes enabled. The earlier open-water view from COMBATANTS alone omitted Mavulis. Native night IR and SAR also returned depth. The Scarborough tests now verify water at the former cay and use the Bashi islands to test shoreline deposits, foam motion and satellite replay.

**B06 and B31 · Moving climb.** In exercise 42, order MQ9-2 at 610 s and hold the lens above through a 331-frame climb from 739 to 750 s. On the M2 Pro, EO averaged 28.5 displayed frames/s with a 192 ms maximum gap. IR averaged 29.2 with a 167 ms gap. Only the first sample of each run displayed the native layer. Local scenery carried the rest of the climb as the camera moved in space. Never present these rates as Unreal frame rates or try to stretch a stationary image across the moving view.

The same held EO sample returned with 32,153 changed pixels concentrated in tree crowns and shadows. The warm IR comparison was exact. The total triangle count increased even though an instrumented repeat selected the same tree plots and town meshes. A single coconut switched from 168 to 1,164 triangles on a return inside the detail transition band. Verify a held-view fix in the game before closing B31.

## Hills above Basa · E3EFFC02

**B09 · A moving skyline.** Seed 42, MQ9-2 EO at Basa, 57 s, 218.17°/−4.09°/16°. Pan by 0.25° and rewind. The same 73 visible tiles and the same native image could show different ridges. Eviction of an offscreen survey tile changed the height correction for the Subic terrain by about 301 m. Remember the best finite height for each fixed centre, accepting refinements and resetting for a new frame, centre, survey or terrain instance. This retains no tile.

The original hold and rewind differed at 17,733 pixels. A controlled eviction of tile 7/478/441 reproduced the jump at 17,740 pixels in the previous version. Under the same eviction, only eight pixels changed on the revised 2,261 × 1,811 display, all within rows 307–309. The two wide controls and the close rain control matched exactly. At 258°/6.4° on the ground both EO and IR rewound identically. At 739 and 750 seconds in the climb the two IR holds matched exactly. The EO pairs differed at 15 and five pixels below the skyline. The faint slope streaks still need a separate review.

**B08 · Bautista trees.** At 57 s the current surveyed runway 27 holding heading is 47.53°. Reviewed the 3° lock, the historical 44° bearing, wider foliage and thermal images in both renderers. The four trees by the service yard had similar rotations in pairs but varied heights and overlapping crowns. No detached crowns or visible gap justified changing the models in the 12 holds.

## Fiery Cross, Yulin and the field camera · A7611412

**B06 · Field camera turns.** At Basa, move from the radar to a 42° EO view and pan 12° in 40 frames. The old angular cutoff discarded registered Unreal samples during a turn of about 2°. For a parked EO or IR turret with depth, retain a sample only within the existing time and stationary-eye checks. The additional range requires an unchanged lens, advancing time, less than 3° of turn and a displacement bound of 6% across the entire frame. Local geometry fills the edges. Shutters, moving models, airborne and orbital views keep their prior rules.

On Apple M2 Pro, three alternating pairs at a fixed 791 × 634 moving raster showed native scenery in a median 32 of the first 40 frames, up from 21. Distinct samples went from 11 to 12. Median playback was 28.4 versus 28.0 fps and the median 95th-percentile gap was 49.6 versus 50.3 ms. Repeated pans were 29.8 fps for both. In three adaptive pairs per setting, median first-pan native coverage went from 19 to 30 on High and from 20 to 32 on Balanced. Those runs used different raster sizes and encountered system load. Both builds sometimes fell near 17 fps and 678 × 543. Keep B06 open for stalls and resolution under load.

**B12 · Basa concrete and bay number.** Rechecked MQ9-2 at 57 s in EO at 230°/+0.7°/42° and 218.17°/−4.09°/16° with clear skies and forced rain. Bay 2 stayed intact. Three short moving steps per condition left zero gaps across 1,842 sampled joint profiles. The pad pixels matched on rewind in all four views. Retain existing pavement and intentional paint gaps. The distant hills changed on the clear close rewind, outside the pavement crop. Follow up under B09.

**B29 · Yulin water at pier roots.** Inspect SUBS at 2,160 s, 310 m across, 90° azimuth and 75° elevation. Two pale rectangles appeared between piers at (−231.91, 250.49) and (−175.91, 428.32). The mapped coast and the cosmetic fill shared an outline with conflicting depth responses. Chart the coastline once and preserve the fill mesh. The first trial produced stepped surf fans. Use the stone response on three mapped western segments and the concrete wall response on two eastern quay segments. The natural shoreline beyond keeps its beach treatment. Verified across surveyed and offline views, all six western pier roots and five eastern roots from both scene origins. The outlines stayed fixed, as did all 96 sampled depths beside the piers.

**B28 · Fuel stand access.** In FIGHTERS at 2,160 s, centre the diagnostic camera at local (478, −262), 135° azimuth, 75° elevation, 17 m across. The diagonal road ended square, leaving a wedge of grass on one side and asphalt on top of the concrete on the other. Cut the asphalt and both shoulders along the slab edge, grade them up to the road and carry the same texture coordinates across the join. All 12 matched views passed in each renderer, including the 27 m oblique approach and IR. The initial repair restarted the shoulder tint in WebGL. Joining the surfaces reduced the green-channel step from 39.5 levels to 3.4 in the close view. The opposite entrance was pixel-identical in both renderers. The fix adds six triangles and preserves road claims, lane paint, placements and sensor tones.

## Harbour and coastline · 7941A85A

**B27 · Yulin pier decks.** At 2,160 seconds in the SUBS scene, inspect the second pier at local coordinates −250, −96 in a 90 m view, using 139° relative to the pier at 44° elevation. The surveyed ground showed wooded strips under the six concrete piers. Reserve water out to their mapped heads and exclude vegetation and duplicate buildings over the same area. Inspect all six shore connections from above. A close view can hide trees at the landward end.

**B06 · Terrain work during a pan.** In a surveyed Basa test a shoreline rebuild took 87 ms. Retain the last tile address for each depth when sampling adjacent points. Read its current state every time and clear the cache on retirement. A synthetic 120-slot comparison of twenty matched pairs reduced median CPU time from 45.8 to 25.6 ms with identical maps. Keep measuring first-turn stalls, moving resolution and distinct native frames separately.

## Coastal vegetation · 0AA9A43A

**B26 · Offshore trees.** In the seed 42 Andersen and Bautista climb views, six seconds after takeoff, palm and broadleaf crowns hung over the ocean. Switching to surveyed terrain retired the original plateau but the tree detail selector repopulated its old planting positions. Filter the roots once when the boundary changes, before the close and distant trees are separated. The same Andersen wide frame went from 1,053 and 1,182 foliage pixels to zero on either side of the jet. The native airfield suite checks those open-water areas. The placement test covers arrival during pause, wide angle, zoom and the retained fence road.

## Surveyed environments · F33B0050

**B24 · Paused terrain.** On a cold start at Basa, open MQ9-2 in EO and hold the watch at 57 seconds. Aim at 230° with pitch +0.7°. The terrain could finish downloading while the camera kept showing the first frame. The held camera now picks up finished terrain, buildings and vegetation in batches. Unavailable tree plots do not keep it drawing. Overhead views replace their cached image after the landscape changes. A cold browser test reached 73 tiles and 14 planted areas, stopped drawing and kept the watch at 57 seconds. To reproduce, run `node frontend/tests/survey-pause.browser.mjs` against a survey-enabled local server via `WATCHFLOOR_URL`.

**B25 · Missing depth in wide views.** In the 42° Basa view at 57 seconds, the terrain layer hid traffic outside the airfield fence. The native camera still received 50 collapsed vehicles in a 65-object request. Unreal rejected their transforms and dropped depth for the whole picture. The camera now omits hidden traffic before charging it to the vehicle limit. Check the wide frame for the radar tower, rotating antenna, glide slope mast and equipment shelter. An entirely hidden car must neither trigger a new frame nor hide a visible one.

**Registration checks.** The terrain survey governs the roads, shorelines and airfield boundaries. Use separate views for Yulin's finger piers and main quay. In the coastal airfields, check for stray reservoir models outside the mapped boundary. Check their construction separately in the fallback edition. At Bautista, wait for the terrain to load before inspecting the bay behind the climbing aircraft. On the Fiery Cross runway, compare dry, wet and rewound captures at matching points in the eight-frame Metal colour cycle. Depth and coverage must be identical across every intermediate step.

## Yulin and Fiery Cross · 3D535827

**B21 · Fiery Cross.** A separate mound at the end of the radar pad protruded through the earthwork. Both slopes now turn continuously around a rounded end. The cabinet by the weather radar has a plinth, rain hood and framed door. On exercise 42 at 2,160 seconds, compare the earthwork at −124,−93 with a 37 m span and 178°/56° and the cabinet at −150,−120 with a 62 m span and 148°/40°. These are diagnostic angles. All 11 matched views settled with the intended Unreal meshes. The plain pad was unchanged. The revetted pad went from 604 to 516 triangles, and the dome assembly from 762 to 844. The repeated updated EO image varied by at most two channel levels.

**B22 · Yulin.** In exercise 42, use PIR-2 SORTIE, true variant. Send MQ9-1 on a close order at 610 seconds and pause at 14,480. Inspect berth 2 at −135,−1223 with a 64 m span and 144.453°/37.026°. The browser drew 7.5 m pours under 10 m strips. Unreal already shaded 10 m pours. Both cameras now show one 10 m grid on the east wharf. Removing 159 duplicate strips kept the crane rails, berth number and dashed lanes intact.

**B23 · Yulin.** In the same watch, inspect the mooring at −392,−567 with a 32.846 m span and 140.958°/38.056°. The former discs and box are now a Blender float with a rubber rubbing strip, worn rim, bolted plate and forged eye. The first plate and eye blended together in haze, so the final model uses a lighter galvanized plate and a wider dark eye. Its four positions, dimensions and packed thermal and radar tones are preserved. Visibility of the opening depends on angle and haze. The native capture contains the verified 692-triangle part. All five camera poses matched in both Unreal and the preview.

### Follow-up experiments

- **B06.** On the Mac, paired transfers reduced mesh preparation time in all six pairs. At High, they also gave longer worst first-pan intervals in both pairs and could let a later upload use the remaining cache space ahead of a higher-priority mesh. Keep serial admission. Test an ordered pre-encode with bounded memory and no speculative uploads. Measure at High and Balanced separately, including moving raster and distinct native frames.
- **B12.** Compare the dry daytime hold above and exercise 4 at 13,800 seconds in light rain. Two directional filters softened distant seams and slightly increased measured near-line jitter. A third, close-only adjustment sharpened the edge by 13–15% but was barely visible in a full frame. All three experiments remain outside the release. Retain the existing lines and IR response. Inspect native and preview transitions and repairs near the threshold at display resolution.

## Navigation aids · 25BF29FB

B13 is complete at all three bases. The white plates had intersected the poles. The orange and white localiser now has fifteen grounded masts, supported panels and a common cable duct. The round beacon has a door, louvres, clad walls, a metal roof with seams and an antenna collar. Both assets are original Blender reconstructions. Their dimensions, alignment and clearances follow the existing field layouts.

Exercise 42 uses MQ9-2 on hold at Basa runway 21, 57 s. Inspect the localiser at 12.73°/+0.07°, 6.4° and 1.3°. Pan to 12.78°, check IR, then return to the original optical pose. Inspect the beacon at 234.62°/+0.2°, 2.6° and 1.3°. The wide check is at 230°/+0.7°, 42°. Trees still occlude part of the beacon. Nine native views settled with depth. Each of the eight tight crops contained the expected asset once. The first and returned EO close-ups matched byte for byte on each renderer.

The first native IR test showed a bright mast against dark foliage while the preview showed the opposite. A correction for the two stationary installations brings the centre shaft to 103.9/255 against 126.9 in Unreal. The local view reads 104.7 against 126.5. Check this lighting match again if the hemisphere or the native thermal fill changes.

The localiser uses 3,924 triangles per shared mesh, with one 282,540-byte upload. The beacon has 750 triangles and a 54,012-byte upload. The existing scene test counts 105 meshes at Andersen and about 799,852 triangles at Bautista. Reuse geometry or replace existing detail before adding more. The mid-pan resolution and delivery issues remain open under B06.

## Airfield motion, Fiery Cross and Scarborough · 417554CA

### B06 · First wide turn

The preview now prepares the traffic shaders and works on the existing distance meshes and shader bindings during idle time. The player can interrupt preparation. Airframes and camera limits are unchanged.

On the M2 Pro, three complete pairs used a fresh browser, a warm Unreal renderer and the same 791 × 634 moving raster. Exercise 42 starts on the Basa radar at 78 s, then sweeps a 42° lens across 224° to 236° in 40 frames from 57 s. These are medians. The first attempt at the second pair lost native output on the old build's last hold. Both sides of that pair were repeated. All three completed pairs showed a shorter worst first-pan interval. Throughput and native participation varied, and the remaining motion quality issue is open.

| Measurement | F23F393E | 417554CA |
| --- | ---: | ---: |
| First pan, longest interval | 126.3 ms | 84.2 ms |
| First CPU submission | 100.3 ms | 36.3 ms |
| First pan, intervals over 50 ms | 7 | 5 |
| First pan, browser fps | 23.2 | 21.9 |
| First pan, distinct native images / 40 | 13 | 8 |
| Repeat pans, browser fps | 27.9, 23.7 | 23.4, 24.4 |
| Repeat pans, distinct native images / 40 | 17, 17 | 13, 15 |
| First held image, wall time | 2.98 s | 3.18 s |

The first pan still sent 32,481,192 bytes of buffers. One additional adaptive pair went from 22.3 to 25.9 browser fps and 8 to 11 distinct native images. Both builds fell to 678 × 543 and returned to 2261 × 1811 on hold. Count actual Unreal samples separately from browser frames. No sustained speed increase has been established.

### Assets checked

- **B10.** The fence now has filtered diamond wire in the colour pass. At Bautista 27, 44° and 3°, the mesh remained visible without obvious sparkle in a nine-frame pan. All 23 native pairs retained the original depth masks and model sets. Across the central 22 m of the Basa road opening, peak RGB change was two levels in EO and zero in IR. The flanks showed wire. Gate tests cover all three fields.
- **B11.** Andersen 24L, RQ-180 01 at 221 s, 21° and 7°. The van and utility truck sit beyond the close shadow range. Soft tyre contacts add one draw and 20 triangles when visible. In nine native pairs the held view darkened 309 pixels by more than two levels below the vehicles and brightened none. Vehicle height is unchanged.
- **B18.** Exercise 42, RADARS at 2160 s. At −10,−40, 43 m and 155°/41° the Blender generator has a tank, louvres, exhaust, roof and two cabinet connections. Check the covered road crossing at 131,−62, 51 m and 175°/63° and the raised pad at −124,−93, 37 m and 178°/56°. Only the equipped site receives the model in EO and IR. Concealment sends no native packet. The alternate site keeps its own layout.
- **B19.** DREDGE at 10991.0493 s. Floats and collars were already connected. Both supported outlets now discharge into wet channels in the sand. In the 155°/21° inspection views at 608,168 and 568,228 the streams reach the bank. The 4.8 m/s jet speed is an artistic estimate. IR was identical at the outlet. The optical flow adds one draw and 1,080 triangles.
- **B20.** The north spit haul road follows the bend with continuous shoulders. All ten probes that missed the old road now hit the expected lane or shoulder. Road geometry dropped from 860 to 564 triangles.

The island comparison matched 27 poses per build. Each had 26 native images and one intentionally concealed optical view. Pause, rewind and the repeated outlet view reproduced the original pixels. The seven new Basa pavement and navigation views settled in both the local and native tests. Bay 2 stayed intact through a 0.05° pan. The localiser is the clearer visible defect.

## Fiery Cross and Basa · F23F393E

The paired Mac runs used exercise 42 and the same Unreal backend. Each build settled 28 Fiery Cross views and 16 field views with native depth. The comparison used the previous build 35D7C640. A separate offline run checked the local renderer.

| ID | Reproduction | Change and verification |
| --- | --- | --- |
| B16 | FIGHTERS, 2160 s, 1438,−330, 83 m and 0,−342, 100 m, 148° → 150° at 49° elevation | Concrete and painted courts occupied the same surface. Concrete now stops at the edges. Five courts have upright backboards, rims and painted keys. In the east view, green coverage changed by just 79 pixels out of 155,579 over the turn. In the central view the difference was 28 of 135,480. IR has lower contrast. |
| B17 | FIGHTERS, 2160 s, 758,−341 and 502,−318, 35 m, 130°/33°, EO and IR | Tank branches extended beyond the wall and the pump house was a blank box. The headers now meet a supported riser. Both sites load one Blender pump house each. The airfield still has six tanks and the harbour four. The paused and rewound harbour frames matched pixel for pixel. |
| B08 | Basa, 78 s, 222°, 1.3°, and 48 s, 258°, 6.4° | Closed trunk gaps, curved palm ribs and tucked in detached leaf sprays. The isolated foliage comparison retained draw calls and triangle counts across all 12 held views. |
| B09 | Basa, 258°, pitch +0.7°, 6.4° | The dark shelf was an inland ridge. After shading slopes and clearings, the largest adjacent-row brightness change fell from 29.14 to 5.28 in the measured strip. At 87.6 m above ground it fell from 7.75 to 1.96. |
| B15 | Same view, foreground grass | Filtering the grass along its long projected pixel axis cut variation between rows from 4.45 to 3.03 levels. The slow-pan error stayed within 0.03 levels of baseline, with no changed pixels in the lower pavement crop. |

The first 40-frame pan ran at 26.1 browser fps with 15 distinct native images and a 121 ms worst interval. Repeat pans ran at 29.6 and 29.7 fps. The previous run measured 25.7, 28.5 and 29.0 fps. The adaptive renderer fell from 791 × 634 to 678 × 543 during the new run, so the difference cannot establish a speed improvement at equal quality. Held views returned to 2261 × 1811. The first pan still had three intervals above 50 ms.

Three more paired runs held moving resolution at 791 × 634 in the test harness only. With a fresh browser and a warm Unreal backend, median first-pan rates were 25.4 fps before and 25.8 after. The longest interval changed from 126.1 to 120.8 ms. Distinct native samples fell from 13 to 11 of 40. The updated repeat pans averaged 28.3 and 28.6 fps at the median, with 17 distinct native samples each. B06 remains open.

The Blender model is [PumpHouse.blend](Art/Tank/PumpHouse.blend). Rebuild the source with `python Art/Tank/pump.py` in a Blender Python environment. To export artist edits directly, run `python Art/export.py reef_pump`. The original game layout and local overhead references informed the placement. The doors, roof, mechanical details and finishes are original interpretations.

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
| RADARS | Fiery Cross north spit | B18 records the hut, trenches and apron on the inspected approaches. Check both variants in Unreal. |
| FIGHTERS | Fiery Cross airfield | B16 and B17 cover the courts and two fuel facilities. Next check the loading shelter at 448,−262 and the abrupt paving transition. |
| AMPHIB | Yulin east pier | Check whether the pale hardstand behind berth two lacks wear, drainage and service hatches. Keep the working lane clear. |
| SORTIE | Yulin basin and harbour mouth | Pan from the pier to the basin and beyond both breakwaters. Check water contact and port transitions. |
| SUBS | Yulin submarine piers | B14 corrected the gangway collision. Continue down the remaining quay edges and inspect moorings under other lighting and sensor modes. |
| DREDGE | Scarborough lagoon entrance | The 215 m EO view and `float-pipe.js` confirm orange flotation collars at 12 m intervals along a continuous hose. Check couplings and shore contact at closer zoom and in motion. Preserve the gaps between collars. |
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
