# Watchfloor Unreal camera on macOS

Double-click **Launch Unreal Camera.command** at the repository root. The launcher builds the editor target, starts the local game server and runs the camera offscreen. It opens [Watchfloor with the Unreal camera](http://127.0.0.1:8876/?unreal=1) after the renderer publishes a new heartbeat. Keep Terminal open. Press **Control-C** there to stop both processes. Closing the browser alone leaves them running.

The browser owns the watch, rules and sensor controls. The camera receives scene geometry and view requests through the local server. Use the same browser profile and address to resume your watch. Local exercise files live in `runs/continuous/`, and the browser keeps the decision history. The renderer uses `Unreal/Saved/Exchange/` for temporary frames, heartbeats and cached meshes.

## First launch from a clone

Install Unreal Engine 5.9 for Mac, Xcode with the Metal toolchain and Python 3.10 or newer. Open Xcode once to finish setup. The default engine folder is `/Users/Shared/Epic Games/UE_5.9`. Set `UE_ROOT` to a different engine folder or `DEVELOPER_DIR` to a different Xcode developer directory if needed.

From the repository root, run the following to create an independent Python environment and launch the game.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
bash "Launch Unreal Camera.command"
```

The launcher can also do the Python setup automatically. It first checks this checkout's `.venv`, then a sibling `../Watchfloor/.venv`. If neither works it installs the requirements locally. The committed browser bundle is included. After changing browser source, rebuild it with `npm ci` and `npm run build` from the repository root.

## Troubleshooting

- Keep port 8876 available and use one renderer per exchange directory. The server binds to IPv4 loopback and preserves the original restriction on launching when `APP_PASSCODE` is configured.
- Allow time for first-run shader compilation. The launcher waits up to ten minutes. Check Terminal and `Unreal/Saved/Logs/WatchCamera.log` if setup fails.
- [Renderer status](http://127.0.0.1:8876/api/unreal/ready) should show `{"ready":true}` during use. To compare the original camera while the server is running, open [Watchfloor without the Unreal flag](http://127.0.0.1:8876/).

## What the lens shows

The local Unreal project renders both aircraft and satellite imagery offscreen on Metal. Four recent completed images are kept per lens, keyed by watch time, view projection, scene, sensor and platform type. Exact matches are reused across a seek. For a settled satellite preview up to 4.2 megapixels the lens also keeps the finished view before the controls are drawn. Changes to cloud cover or resolution invalidate that image. Jammed, dark or dazzled views and new exposures bypass it. Loading another save clears the images. Unreal receives the in-game projection, pose, object transforms, visible variants, sensor mode, wind, swell and illumination. It renders the Blender models, eligible scene meshes and a field of optical wave slopes and whitecaps. The game combines those waves with charted water depth, bottom colour, shelter, reflections, regional terrain and atmospheric effects before applying sensor processing. The globe, assignments, sensor availability, grading, reports and save format stay in the game.

| Game location | Requirements | Blender additions |
| --- | --- | --- |
| Yulin | AMPHIB, SORTIE | Type 075, three quay cranes, five large stores and workshop buildings, hardstands, container yards, stockpiles, mobile cranes, trucks, forklifts, a fuel pier with twin pipelines and overhead gantries, mooring hardware, gangways, a 1.28 km seawall and floating fenders |
| Yulin | SUBS | Surfaced and docked submarines, five cranes, two caisson gates, the fitting-out hall, nine workshops, container yards, stacked timber, covered bundles, formwork, steel plates and trusses, trucks, forklifts, dock paving, reclaimed ground, mooring posts, dock floats and three gangway types |
| Fiery Cross | RADARS, FIGHTERS | Radar trailer and turning array, parked fighter, control tower and operations wing, 18 aircraft shelters, three maintenance hangars, two flight offices, fire station, six workshops, two container lengths, covered and open stores, two fixed radomes, ten fuel tanks, two pump houses and armour stone along the exposed fill |
| Bashi Channel | COMBATANTS, BARRIER | Two destroyer deck arrangements, two workboat loads, fractured basalt, dune vegetation and beach deposits on both entrance islands |
| Scarborough Shoal and approaches | MILITIA, SAG, DREDGE | Six trawler finishes and cargo combinations, helicopter and clear decks, cruiser, dredger, eleven limestone outcrops and shell deposits on the cay |

Each watch selects a subset of requirements. Models follow the exercise's measured silhouettes. Some small details are reconstructions where the supplied images lack close views. Decoys, awnings and unmatched variants retain the game models. No photographs are sent to the renderer.

The camera sends colour and depth from one Unreal capture. Its 32-bit depth channel preserves the distance to the model even when the game places the projection camera over 100 km from the scene. The lens tests each model against foreground geometry and writes the visible depth into the film's contact shading pass. An opaque quay can hide part of a hull. An opening in a crane or ship can reveal the water beyond it. The original shapes still cast shadows on browser terrain. During the colour pass their solid faces are suppressed only when a matching depth image is available.

The game keeps its own camera available throughout. During a small pan the lens reprojects the latest matching sample onto the water plane. Fast turns, missing samples and unavailable services leave the original view visible. An optical or thermal scene with active concealment keeps the original masks and image. Radar follows the existing detection rules. The shutter records the original exposure immediately and uses only a matching native image for refinement. Closing the feed or timing out keeps the original rendering available.

An advancing view keeps each moving jet or service vehicle together with its live lights and shadows. A delayed frame containing an earlier vehicle position is discarded. During a pause or a photograph the camera requests the exact pose from Unreal. The game replaces an instanced traffic group only when every visible vehicle in it was submitted. Narrow views over raised airfields centre the shadow map at the local ground elevation.

Optical views carry surface moisture, current rainfall, light, two phases of the watch clock and the direction to the observer. The material uses them for water on pavement, rain impacts, damp ground and runoff. The game's cloud and visibility rules still apply. The renderer clears this effect for infrared, radar and older clients that omit the weather data.

## Test on Mac

Start the launcher. With the frontend dependencies installed, run the checks below in a second terminal from the project root. Set `WATCHFLOOR_CHROME` if Chromium is installed outside Playwright's default location. Set `WATCHFLOOR_GPU=1` for Metal in the native camera checks.

```bash
npm test
python -m pytest tests/test_unreal_feed.py
node frontend/tests/unreal.browser.mjs --all
node frontend/tests/unreal-lamps.mjs
WATCHFLOOR_GPU=1 node frontend/tests/unreal-depth.browser.mjs
WATCHFLOOR_GPU=1 node frontend/tests/unreal-playback.browser.mjs
WATCHFLOOR_GPU=1 node frontend/tests/unreal-airfield.browser.mjs
WATCHFLOOR_URL="http://127.0.0.1:8876/?unreal=1" npm run test:browser
```

The browser checks use isolated examples of the ten sites. They verify matching frame IDs, nonempty pixel data and a completed draw in the original lens. They also exercise free look, an IR still after an optical preview, and satellite EO, IR and SAR projections. The full watch check with the Unreal flag requires a completed native satellite sample and the same image after a fifteen-minute rewind. Compare the resulting `work/unreal-*-lens.png` pictures to the corresponding `-raw.png` files. The raw files show native solids in linear light. Wave slopes are data, so the raw diagnostic leaves the sea black. Use the lens image to inspect the water. The screenshots reflect the exercise's resolution limits. Pass an individual case such as `turret`, `tower` or `dragon` instead of `--all` to isolate a view.

The depth test moves an opaque surface from behind a held ship to halfway up the hull, then above the vessel and back. It checks for complete occlusion and exact recovery at three distances. It also flags visible pixels from the original solid proxy.

The playback test uses the seed 42 watch. It opens a sensor at the latest time, rewinds 30 seconds inside the console, checks that capture is locked and then runs the clock. It matches displayed samples to requests for LEGION 4, MQ-9A and RQ-4. The optical checks follow the changing satellite projection and the aircraft camera transform. Radar retains the original plan view.

### Airfield motion and shadows

The Fiery Cross test follows the lead fighter, its wingman and the UAV. It checks the landing gear during takeoff, retraction and landing, the infrared image, satellite rewind and separate EO and SAR exposures. Each held view must contain the expected airframe and one copy of each visible part. Run it against an isolated QA launcher by setting `WATCHFLOOR_URL` to that launcher's local address. The test writes the live camera images to `work/sorties/`.

```bash
node frontend/tests/unreal-sortie.browser.mjs
```

For an offline check, run the same command with `--protocol`. An in-memory service checks WFR1 uploads and supplies synthetic depth. Use the live run to inspect the resulting light, wheel contact and occlusion.

The parked fighter uses `dragon.wfr`. The seven `dragon_*.wfr` meshes for the moving aircraft share the same origin. Regenerate them together from `Art/FieryCross/Dragon.blend` with `Art/export.py`. The test in `frontend/tests/sortie-rig.test.js` checks that the combined parts preserve every original triangle, surface normal, colour and sensor value.

The Fiery Cross UAV starts and stops its rear propeller on the watch clock. As it gains speed, a swept three-dimensional blade exposure replaces the individual blades. Pausing and rewinding recover the same phase. The sortie check includes startup, taxi and two close views 18 ms apart. It also measures reflected light on the water above and below the climbing fighter.

Running propellers use WFR1 bytes 22 and 23 set to 0 and 13 on every vertex. Byte 20 gives fractional blade coverage. Unreal renders these meshes separately at the same time and projection as the solid scene. A nearer spinner or wing can hide them. Over solid geometry the renderer combines the two images in linear light. Over local scenery the camera carries coverage in alpha bytes 2 through 254 with the blade depth. Rebuild `M_Rotor` using the material command below with `rotor.py` in place of `surface.py`.

Run the following check on the isolated launcher to inspect the raw EO, IR and SAR samples, blade coverage against clear space, occlusion by a nearer surface and repeatability after a seek.

```bash
node frontend/tests/unreal-rotor.browser.mjs
```

The airfield test uses the parked observer during takeoff at Basa, Bautista and Andersen. It advances the clock by 0.14 seconds and checks that the old aircraft image disappears and that rewinding restores the held sample. It repeats the check on a passing van at Basa. Inspect the captures in `work/airfields/` for wheel contact during rotation and landing, gear movement in the climb and continuous shadows in both zoomed water tower views. The additional inspection angles are local to this test.

The same check books a local response alongside a routine flight of the same aircraft type. Both identifiers must reach Unreal in one exposure. Compare the runway with the parallel taxiway in the `*-pair.png` pictures. The night views use the watch weather. The C-17 rain views set full cloud cover while looking across the pavement at low altitude.

On solid uploaded meshes with byte 22 set to zero, WFR1 byte 23 can identify a headlamp, marker, cabin window or beacon (9 through 12). Terrain retains its original coastal coordinate. The optional EO `lamps` field carries the dusk level and seconds within the current watch hour. The lamp test checks colour, depth and phase on five reference panels, including ordinary paint. Missing data and non-optical frames clear the glow. Aircraft navigation halos and the landing light pool follow the live aircraft in the browser.

### Runway navigation aids

All three fields use `Art/Localiser/Localiser.blend` and `Art/Beacon/Beacon.blend`. These meshes share the field navigation material palette. Run the following from the repository root with Blender's bpy module to export an edited scene. Omitting `--bake` regenerates the model from its script.

```bash
python Art/Localiser/build.py --bake
python Art/Beacon/build.py --bake
npm run build
```

The browser places one array at each end, facing down the runway. A visible station sends the same fixed mesh to Unreal via WFR1. The gravel and the equipment shelter remain separate. The beacon's door faces local +X before placement. The outer wall uses radial normals. Both assets turn about the vertical axis only. For these two meshes the native thermal byte accounts for the difference between the preview's hemispheric light and the uniform thermal fill in `surface.py`. The original browser tones, optical and radar channels are unchanged.

Use `frontend/tests/unreal-airfield.browser.mjs` with an isolated renderer to check the actual model IDs at Basa in both the wide and close views. Each crop must contain one placement of its expected model. The same exercise with `--offline` draws from the local meshes.

### Wet surfaces

The following cases hold the camera and atmosphere fixed while comparing dry, rainy and drying surfaces. They also check the effect of rewinding, verify exact depth and coverage, and check that the last three sensors ignore optical rain. The saved lens images use the actual test weather.

```bash
node frontend/tests/unreal.browser.mjs stand-three free-stand runway-pours west-shop vault-heat roof-radar isar
```

### Yulin camera comparisons

Run these cases to inspect the quay, fitting-out hall, dock states, gangways and floating equipment. The last case checks the vacant berth from orbit after departure.

```bash
node frontend/tests/unreal.browser.mjs quay-crane pier-overhead dry-dock wet-dock dock-gate ship-hall dock-thermal dock-radar
node frontend/tests/unreal.browser.mjs pier-brow boat-brow service-ladder tender-stairs berth-spacer floating-fender berth-overhead
```

Compare `work/before-<case>.png` with `work/unreal-<case>-lens.png`. The elevated pier and radar cases use the satellite projection. The wet and dry cases share a camera position. Check that the gate moves clear when the dock is flooded and that the maintenance variant shows the whole hull on its original blocks. Each crane base follows the track, while the upper assembly takes the boom heading for that exercise. The camera also takes up to 64 visible instances of moving road traffic from the game per frame, preserving their colours and poses over the native paving.

For the two Yulin yards, run these additional comparisons. The first case checks the actual Unreal depth behind an open bay and the adjacent closed shutter.

```bash
node frontend/tests/unreal.browser.mjs west-shop east-hall green-store dock-fitting dispatch north-shops south-stores south-bays
node frontend/tests/unreal.browser.mjs crane-track pier-pours fuel-trunk fill-yard free-pier shop-heat vault-sar
```

The harbour uses the same axis origins as its existing joint strips, including the 1 km translation between the two east-wharf exercises. The 14 surfaces at the submarine piers and three at the east base retain the land mesh, dry dock cutouts, vertical edges, sensor values and Earth curvature. WFR1 byte 22 carries the surface code. Byte 23 stays clear for all these pieces.

| Code | Surface | Reference for the grid |
| --- | --- | --- |
| 8 | Yards behind the docks | Local ground axes |
| 9 | East berths | East wharf, 10 m pours |
| 10 | North wharf | Dry dock walls and crane tracks |
| 11 | Four mooring piers | First transverse joint, 7.6 m spacing |
| 12 | Service piers, jetty and tender berth | Long axis of each pier |
| 13 | Fuel pier | Pipe saddles, 12.6 m spacing |
| 14 | Reclaimed ground | Compacted sand by the work pontoon |
| 15 | South quay | Track along the seaward face |

Run `node --test frontend/tests/unreal-yulin.test.js` to check fixture poses, the openings in the two docks, terrain identity at both east-base origins and the roller door states in the exported Blender meshes. The native pass omits the decorative posts that crossed the new apertures. The browser retains all original geometry.

### Yulin vehicles and fuel pier

Compare the original and Unreal images at the same field of view. Check the truck colours in the parking lanes, the two fork positions, the open frames of the trusses and the end of the fuel pier. The alternate exercise adds two different boom headings. The last four cases cover free look, thermal, satellite SAR and a kilometre-wide satellite image.

```bash
node frontend/tests/unreal.browser.mjs hoist pump-arch van-queue load-lift sheet-load pickup trusses pipe-saddle
node frontend/tests/unreal.browser.mjs terminal van-orbit idle-boom outer-boom free-yard lift-heat service-sar yard-wide
```

The east yard has 114 equipment placements, shared by AMPHIB and SORTIE. The western yard has 102. The truck bodies, forklifts, stacked steel and pipe supports use their original positions and headings. Forty-six 12.6 m sections and two short end pieces span the original 590 m service run. The road markings and optional refrigeration units stay in the surrounding mesh.

The camera selects one level of detail for each visible yard. At 1.85 pixels per metre or higher, up to 76 visible pieces can use the detailed models within a shared 390,000 vertex budget. At longer ranges or with more equipment in frame, Unreal draws the compact versions in the yard sections. The original geometry still supplies the shadow silhouettes.

Only `delivery_box` and `delivery_tarp` use the ten-byte `paint` array. Each of its two groups contains linear RGB, radar and heat values in that order, first for the cab and then for the cargo. On these two meshes WFR1 vertex byte 22 selects fixed hardware (0), cab (1) or load (2). Colour variations reuse the same file. The renderer includes all ten bytes in the mesh pool key so that a rewind or pan cannot transfer paint between trucks.

### Stored materials and containers

The working yards use the original placement, height, colour and sensor values for each load. Both views of the east base share 1,133 placements. The submarine docks have 708. The two Fiery Cross origins share another 765. These counts include individual container tiers. Their source records live on the existing site mesh so a thousand new scene objects do not have to be updated on each frame.

The detail pass groups complete stacks by their centres in 40 m squares. At three or more pixels per metre, it selects whole groups near the centre of the lens first. The budget is 144 visible loads and 440,000 vertices per camera. More distant groups retain the compact cargo geometry in Unreal. The browser keeps the original geometry, including all shadow casters. Only the groups with a matching detailed sample lose their original opaque faces. Loading bay shadows account for the raised paving and the viewing angle.

The `stock_*` and `freight_*` models take one five-byte paint array in linear RGB, radar and heat order. Vertex byte 22 selects the fixed finish (0) or the seeded paint (1). The fittings, straps, runners and weathering keep their own finishes. The ground stain stays in the yard when the load changes detail.

```bash
node frontend/tests/unreal.browser.mjs locking-bars formwork sheet-steel canvas boards triple-stack rail-lane
node frontend/tests/unreal.browser.mjs freight-orbit steel-sar canvas-heat free-freight yard-wide
node frontend/tests/unreal.browser.mjs short-bay reef-stores reef-forms reef-freight-orbit reef-freight-sar
node --test frontend/tests/unreal-sections.test.js frontend/tests/unreal-yulin.test.js
```

Check that the empty spaces between stacks stay clear during a turn. Compare the corrugated roofs from orbit, the short containers beside the reef harbour and the exposed ends of the timber and plate bundles. The wide shot checks the compact level. The unit tests check that both island origins agree and every substitution fits the original stack.

### Fiery Cross camera comparisons

The two depots use `Art/Tank/PumpHouse.blend`. Export edits with `python Art/export.py reef_pump`. Running `python Art/Tank/pump.py` rebuilds the editable model from scratch. The west coupling is 1.82 m above its datum. The browser and Unreal share the pipework that connects to it. The two tank views below check for a single native pump house alongside six airfield tanks or four harbour tanks.

The north spit uses `Art/Generator/Generator.blend`. Run `python Art/Generator/generator.py` with Blender's bpy module to rebuild the source model, or edit it in Blender. Use `python Art/export.py reef_generator` to bake the mesh for Unreal. Only the equipped site has the generator. Check that both cables meet its cabinets, that the day tank rests on the smaller pad and that the covered runs continue across the road and down the raised slab. The other site keeps its existing layout. The concealed optical view stays on the browser path.

Run the following eight cases with the local renderer active to compare the same camera position before and after a complete Unreal sample.

```bash
node frontend/tests/unreal.browser.mjs shelters orbital-shelters tank-farm harbour-tanks station station-radar generator-house generator-thermal
```

For each case, compare `work/before-<case>.png` with `work/unreal-<case>-lens.png`. The optical views include low morning sun and a later satellite look. The two tank farms share a model scaled to the exercise dimensions. The station domes are permanent scenery. The north spit’s variable radar installation still follows the exercise.

The camera builds fixed sections once, before browser culling can reorder the island’s draw indices. Only original faces replaced by Blender assets are excluded from the Unreal copy. The browser retains the entire scene for immediate display, concealment and fallback. The renderer fits the directional shadow range to the submitted mesh bounds so that distant camera positions still resolve local shadows.

### Flight line, workshops and pavement

Both island origins place the same 43 native fixtures. The new buildings use the game's dimensions and door states. The main maintenance hangar has four sliding leaves with a 14.355 m opening between the middle two. The other two hangars are closed. The game still provides the roof plant, strip glazing and external supports. The workshop driveways, safety posts and fire engine remain at the original locations. The fine cladding, weathering and interiors are reconstructions.

```bash
node frontend/tests/unreal.browser.mjs west-vault hangar-apron east-vault vault-heat
node frontend/tests/unreal.browser.mjs flight-office fire-station shop-bays east-shops roof-radar
node frontend/tests/unreal.browser.mjs stand-three runway-pours free-stand
```

The door checks project a point on the doorway into the native depth image. The open bay must show a surface more than two metres inside the hangar. The corresponding point on the closed bay must return the door itself. The remaining checks cover both aprons, the landing zone, roof finishes and three sensor modes.

The native pavement follows the original 3 km runway, two end overruns, taxiway, six links and two aprons. WFR1 byte 22 identifies the surface, with 3 and 4 for the two aprons, 5 for the runway, 6 for taxi lanes and 7 for asphalt. The renderer works in local metres aligned to the existing markings. The material varies concrete colour between pours, softens fine cracks at distance and adds rubber along the wheel paths. The original transparent stains, lighting and guides remain. Long pavement triangles are split for free-look curvature. The game’s fitted shadow map supplies close shadows over native terrain at long viewing distances. Small differences between the original and replacement silhouettes can still affect their outlines.

### Trees and free look

The live camera uses the roots, scales, headings and colour variations of the original trees at both Yulin sites, Fiery Cross and the Bashi Channel entrance. Three Blender variations each of coconut palms, tropical almond trees and low evergreen thickets replace individual trees as the lens resolves them. Their fine botanical details are reconstructions. The browser continues to supply broad canopy coverage, the shadow on the ground, the range pass and immediate imagery during a slew.

The renderer takes at most 64 trees and 410,000 tree vertices within the total frame budget. The selection gives priority to the largest crowns near the aim point. Only roots actually submitted to a complete depth image are masked in the colour pass, even when the browser reorders its instance buffers. The original shadows can still differ from the silhouettes of individual fronds. In free look, the native material uses the game's wind, district coordinates and watch time. A change back to ordinary viewing clears the previous gust.

```bash
node frontend/tests/unreal.browser.mjs islet-canopy port-palms channel-palm salt-scrub reef-garden
node frontend/tests/unreal.browser.mjs spit-palm free-crown street-canopy grove-thermal trees-radar
```

The thermal view checks an oblique satellite projection at high zoom that used to time out. At this scale the two projection offsets can exceed the previous numeric limit. The renderer accepts the larger offsets only in those two matrix entries. The original sensor zoom and collection rules still apply.

### Coastal camera comparisons

Run the following eight checks in the original sensor lens. Each saves a pair of views in `work/`.

```bash
node frontend/tests/unreal.browser.mjs north-wall reef-corner coral-lip coral-plan islet-point channel-reef shoal-heat island-radar
```

At Fiery Cross, inspect the bend in the seawall under both the low morning sun and the satellite projection. The 32 m stone sections follow the slopes in the exercise and stop short of the concrete harbour. At Scarborough, look for the worn limestone above the tide line. The Unreal terrain mesh subdivides the game's actual rock surface for shading, retaining its height, outline and sensor tones. Three crowns and six smaller clusters follow each outcrop. At Bashi, the split basalt fits the same placements and angles as the large shelves in the game. The fine geology is an artistic reconstruction.

The camera selects up to 80 pieces and 490,000 vertices of shoreline detail per frame within the existing total limits. Priority depends on projected size and distance from the centre of the picture. A partially selected batch of basalt retains its original shapes underneath. The native stone material uses model coordinates for strata and mineral grain so those details stay attached when the camera changes origin. The original sea, foam, chart and capture rules still apply.

### Island terrain, shell banks and beach vegetation

Unreal renders both Bashi islands with their original indexed surfaces, elevations and waterlines. The island material continues inland from the sand to the wooded crest. The beach and hillside share local texture coordinates, with the Earth curvature applied per vertex in free look. The browser retains the original terrain when a pan uncovers new ground. At Scarborough the survey places water where an older scene had a sandy cay. The dredging scenario keeps its separate fill mesh.

Three variations each of driftwood and stranded vegetation, broken coral and shells, and beach grasses with trailing vines fit the original shore slopes. These small details are artistic reconstructions. Their placement follows the terrain independently of the lens and the same shoreline budget applies. The deposits have no tasking or evidence role.

The WFR1 terrain vertices use the last two bytes for the surface type (1 for the Bashi islands) and the fraction of the slope from dry ground to the waterline. Optical foam follows the game's water clock. The underlying terrain uses the site's radar and thermal values. The game continues to provide shore break, seabed colour and weather.

```bash
node frontend/tests/unreal.browser.mjs free-strand bashi-strand tide-line beach-vines wooded-crest beach-radar
node frontend/tests/unreal.browser.mjs strand-orbit strand-bend shell-drift strand-heat
node frontend/tests/unreal.browser.mjs shoal-water trawlers dredge
```

At the western ridge, verify that the native depth covers the entire image. In free look, inspect the transition through the trees for a straight edge where sand meets land. The strand-bend test changes just the foam phase, rewinds it and checks for unchanged terrain depth and a close match in colour across independent Metal captures. The orbital test requires an identical held satellite image in the game. At Scarborough, check that water covers the former cay and no native beach deposits appear among the boats or at the dredging site.

### Wind and swell

Inspect the water between vessels, then compare the same wave field with a ship in frame, over the Scarborough shelf and inside Yulin. The three open-water cases point into a gap in the Bashi Channel formation. They check continuous coverage in oblique, orbital and free look views. Each holds the pose fixed, changes wave time, varies gusts and rain, then restores the original parameters.

```bash
node frontend/tests/unreal.browser.mjs bluewater bluewater-orbit free-sea
node frontend/tests/unreal.browser.mjs waves escort-sea swell shelf harbour-ripple
node --test frontend/tests/unreal-camera.test.js
```

An EO request can carry an `ocean` array of 30 numbers. It snapshots the sea when the lens is exposed, before any geometry uploads.

| Indices | Contents |
| --- | --- |
| 0–2 | East and south coordinates of the water mesh centre and its width in metres |
| 3–5 | Tangent point and curvature for free look, all zero in a flat view |
| 6–9 | Wind direction in east and south axes, speed in metres per second and slope variance |
| 10–13 | Gust multiplier, rain fraction, tide in metres and the wrapped water clock |
| 14–29 | Four swell trains, each with two wave vector components, slope amplitude and phase in radians |

Unreal uses a 128 × 128 grid just below the waterline. The shader reconstructs positions in metres from the centre and span. A change of sensor, an incomplete depth submission or an invalid field hides this grid. The game’s chart controls how the wind sea fades in sheltered water, near land, in shallows and in heavy rain. IR, SAR and ISAR retain their original water responses. The distant free-look horizon still uses the game’s own surface.

The single Unreal capture carries optical wave data in the HDR range 16–17. The reply uses alpha byte 1 and zero depth for these pixels. Red and green encode surface slopes with a 0.5 bias and blue gives whitecap coverage. Only the world sea reads them. Alpha byte 255 still identifies solid colour with real depth and 0 identifies empty space. The sea cannot write over a nearer object or change an observation boundary. Rebuild `M_Sea` with the Unreal command below, substituting `sea.py` for `surface.py`.

### Ship wakes

Compare the overhead Bashi Channel formation with the same destroyer at the bow, along the hull and off the flight deck. The raised foam follows the original wake on each ship. Its strength depends on speed, hull length and beam. The three meshes appear in EO when the ship is moving fast enough to disturb the water and its beam covers at least eight pixels. The longer Kelvin arms and reflected hull stay in the game’s water pass. IR, SAR and ISAR keep the original wake responses.

```bash
node frontend/tests/unreal.browser.mjs bow-wave stern-wash shoulder wake-orbit free-wash
node frontend/tests/unreal.browser.mjs carrier-wash carrier-bow cruiser-crest cruiser-orbit launch-wash
node frontend/tests/unreal.browser.mjs wake-thermal wake-radar
node --test frontend/tests/unreal-wash.test.js
```

The bow, stern and orbital checks render the same camera without foam, advance the foam alone, then restore the first exposure. They measure only the pixels outside the solid hull. Changing watch time advances the material even when the camera is held still. Pausing the watch holds the pattern.

## Artist workflow

Rebuild the three optical wake meshes from the checkout root using Blender’s Python module.

```bash
python Art/BowWash/bowwash.py
python Art/SideWash/build.py
python Art/SternWash/sternwash.py
```

The reference hull is 100 m long and 14 m across. Its bow is at X = 50 m and its transom at X = −50 m. The camera places the propeller wash relative to the transom so the wake can shorten independently of the hull. For these three optical meshes, byte 19 of each WFR1 vertex stores foam coverage. The renderer passes the coverage, local coordinates and watch phase to `M_Wash`. To rebuild this material, use the Unreal command below with `wash.py` in place of `surface.py`.

To regenerate the Yulin models with Blender's Python module, run the following from the checkout root. The first three scripts rebuild the editable source files. The fourth exports the common set, including both crane finishes. The other scripts each rebuild their own Blender sources and export the corresponding meshes.

```bash
python Art/Portal/portal.py
python Art/Caisson/caisson.py
python Art/ShipHall/build_ship_hall.py
python Art/export.py
python Art/Boats/dock.py
python Art/Gangways/gangways.py
python Art/Camels/camels.py
python Art/Fender/build.py
python Art/Seawall/seawall.py
python Art/Bumper/build.py
python Art/Bollard/bollard.py
python Art/DockVault/dockvault.py
python Art/BasinShop/basinshop.py
python Art/EastHall/easthall.py
python Art/SouthPier/build.py
```

The last four generators build eleven editable Yulin buildings and the matching WFR meshes. Keep `Art/Workshop/workshop.py` and `Art/export.py` available when regenerating them. The eastern hall reuses the basin workshop roof and wall components. To export edited south pier Blender files without regenerating them, use `python Art/SouthPier/bake.py`.

Run these generators for the twelve yard models. The mobile cranes have separate boom orientations. Keep `Art/FuelPier/bake.py` with the pier generator to preserve the pipe seams and vertex colours.

```bash
python Art/CargoTruck/cargotruck.py
python Art/YardLift/yardlift.py
python Art/Lattice/lattice.py
python Art/MobileCrane/mobilecrane.py
python Art/FuelPier/build.py
```

To regenerate the two container lengths and twelve stockpile models shared by the harbour and the reef, run these generators. Use `python Art/Freight/bake.py` to export the containers after editing their Blender files.

```bash
python Art/Freight/build.py
python Art/SteelStock/steelstock.py
python Art/WharfStores/wharfstores.py
```

To regenerate the ten Fiery Cross building models, use the following scripts from the project root with Blender Python. The hangars reuse the geometry utilities in `Art/Yulin` and `Art/Shelters`. The flight services exporter reads the game palette from `frontend/src/target-works.js`.

```bash
python Art/Vault/vault.py
python Art/Workshop/workshop.py
python Art/FlightServices/build.py
```

To rebuild the coastal meshes, run the following scripts in a Blender Python environment with NumPy. Each writes three editable sources and three WFR files.

```bash
python Art/Riprap/riprap.py
python Art/Coral/build.py
python Art/Headland/headland.py
python Art/Wrack/wrack.py
python Art/Shingle/shingle.py
python Art/Spinifex/build.py
```

To rebuild the nine tree models in the same environment, run the following from the root.

```bash
python Art/Coco/coco.py
python Art/Talisay/talisay.py
python Art/Thicket/build.py
```

Restart the renderer after replacing model files to release cached geometry.

To regenerate the shared Unreal material after editing `surface.py`, first build the Mac target, then close the renderer. Run the following from the project root.

```bash
UE_ROOT="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.9}"
"$UE_ROOT/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" \
  "$PWD/Unreal/WatchCamera.uproject" -unattended -nosplash -nop4 -nosound -noanalytics \
  -nullrhi -run=pythonscript -script="$PWD/Unreal/Content/Python/surface.py"
```

The Blender source and generators live under `Art`. The project loads the committed WFR1 model files directly. Only regeneration requires a Python environment with Blender's `bpy` module. Run `python Art/export.py` for the common set and the `export_*.py` scripts under `Art/Bashi`, `Art/Boats`, `Art/Radars` and `Art/Flightline` for the other families. All positions are in metres. The exporter maps Blender coordinates to the game's east, up and south axes. The renderer converts to Unreal centimetres, and the sensor material reads optical colour, radar response, thermal response, roughness and metalness.

The first connection can take longer while geometry is uploaded locally. Each frame has a bounded mesh and vertex budget. If the 512 MiB exchange cache fills, the server can reclaim hash-verified WFR copies left by earlier runs. A mesh accepted during the current run stays available through a pause or rewind. A large overview may use the original models for background detail. This is a hybrid development build. Native terrain, water, weather and a standalone packaged renderer are still in progress. The depth test covers opaque surfaces. Long wake trails, transparent surfaces and small camera movements still rely on the game’s original effects and reprojection.
