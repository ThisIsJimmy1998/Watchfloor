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

The local Unreal project renders both aircraft and satellite imagery offscreen on Metal. Four recent completed images are kept per lens, keyed by watch time, view projection, scene, sensor and platform type. Exact matches are reused across a seek. For a settled satellite preview up to 4.2 megapixels the lens also keeps the finished view before the controls are drawn. Changes to cloud cover or resolution invalidate that image. Jammed, dark or dazzled views and new exposures bypass it. Loading another save clears the images. It receives the in-game projection, pose, object transforms, visible variants, sensor mode and illumination. It renders a transparent layer from the Blender models and eligible scene meshes. The original game draws most terrain, water, wakes and atmospheric effects and applies sensor processing. The globe, assignments, sensor availability, grading, reports and save format stay in the game.

| Game location | Requirements | Blender additions |
| --- | --- | --- |
| Yulin | AMPHIB, SORTIE | Type 075, three quay cranes, three stores buildings, mooring hardware, gangways, a 1.28 km seawall and floating fenders |
| Yulin | SUBS | Surfaced and docked submarines, five cranes, two caisson gates, the fitting-out hall, mooring posts, dock floats and three gangway types |
| Fiery Cross | RADARS, FIGHTERS | Radar trailer and turning array, parked fighter, control tower and operations wing, 18 aircraft shelters, two fixed radomes, ten fuel tanks and armour stone along the exposed fill |
| Bashi Channel | COMBATANTS, BARRIER | Two destroyer deck arrangements, two workboat loads, fractured basalt, dune vegetation and beach deposits on both entrance islands |
| Scarborough Shoal and approaches | MILITIA, SAG, DREDGE | Six trawler finishes and cargo combinations, helicopter and clear decks, cruiser, dredger, eleven limestone outcrops and shell deposits on the cay |

Each watch selects a subset of requirements. Models follow the exercise's measured silhouettes. Some small details are reconstructions where the supplied images lack close views. Decoys, awnings and unmatched variants retain the game models. No photographs are sent to the renderer.

The camera sends colour and depth from one Unreal capture. Its 32-bit depth channel preserves the distance to the model even when the game places the projection camera over 100 km from the scene. The lens tests each model against foreground geometry and writes the visible depth into the film's contact shading pass. An opaque quay can hide part of a hull. An opening in a crane or ship can reveal the water beyond it. The original shapes still cast shadows on browser terrain. During the colour pass their solid faces are suppressed only when a matching depth image is available.

The game keeps its own camera available throughout. During a small pan the lens reprojects the latest matching sample onto the water plane. Fast turns, missing samples and unavailable services leave the original view visible. An optical or thermal scene with active concealment keeps the original masks and image. Radar follows the existing detection rules. The shutter records the original exposure immediately and uses only a matching native image for refinement. Closing the feed or timing out keeps the original rendering available.

## Test on Mac

Start the launcher. With the frontend dependencies installed, run the checks below in a second terminal from the project root. Set `WATCHFLOOR_CHROME` if Chromium is installed outside Playwright's default location. Set `WATCHFLOOR_GPU=1` for Metal in the native camera checks.

```bash
npm test
python -m pytest tests/test_unreal_feed.py
node frontend/tests/unreal.browser.mjs --all
WATCHFLOOR_GPU=1 node frontend/tests/unreal-depth.browser.mjs
WATCHFLOOR_GPU=1 node frontend/tests/unreal-playback.browser.mjs
WATCHFLOOR_URL="http://127.0.0.1:8876/?unreal=1" npm run test:browser
```

The browser checks use isolated examples of the ten sites. They verify matching frame IDs, nonempty pixel data and a completed draw in the original lens. They also exercise free look, an IR still after an optical preview, and satellite EO, IR and SAR projections. The full watch check with the Unreal flag requires a completed native satellite sample and the same image after a fifteen-minute rewind. Compare the resulting `work/unreal-*-lens.png` pictures to the corresponding `-raw.png` files. The raw files show just the native layer in linear light. The screenshots reflect the exercise's resolution limits. Pass an individual case such as `turret`, `tower` or `dragon` instead of `--all` to isolate a view.

The depth test moves an opaque surface from behind a held ship to halfway up the hull, then above the vessel and back. It checks for complete occlusion and exact recovery at three distances. It also flags visible pixels from the original solid proxy.

The playback test uses the seed 42 watch. It opens a sensor at the latest time, rewinds 30 seconds inside the console, checks that capture is locked and then runs the clock. It matches displayed samples to requests for LEGION 4, MQ-9A and RQ-4. The optical checks follow the changing satellite projection and the aircraft camera transform. Radar retains the original plan view.

### Yulin camera comparisons

Run these cases to inspect the quay, fitting-out hall, dock states, gangways and floating equipment. The last case checks the vacant berth from orbit after departure.

```bash
node frontend/tests/unreal.browser.mjs quay-crane pier-overhead dry-dock wet-dock dock-gate ship-hall dock-thermal dock-radar
node frontend/tests/unreal.browser.mjs pier-brow boat-brow service-ladder tender-stairs berth-spacer floating-fender berth-overhead
```

Compare `work/before-<case>.png` with `work/unreal-<case>-lens.png`. The elevated pier and radar cases use the satellite projection. The wet and dry cases share a camera position. Check that the gate moves clear when the dock is flooded and that the maintenance variant shows the whole hull on its original blocks. Each crane base follows the track, while the upper assembly takes the boom heading for that exercise. The camera also takes up to 64 visible instances of moving road traffic from the game per frame, preserving their colours and poses over the native paving.

### Fiery Cross camera comparisons

Run the following six cases with the local renderer active to compare the same camera position before and after a complete Unreal sample.

```bash
node frontend/tests/unreal.browser.mjs shelters orbital-shelters tank-farm harbour-tanks station station-radar
```

For each case, compare `work/before-<case>.png` with `work/unreal-<case>-lens.png`. The optical views include low morning sun and a later satellite look. The two tank farms share a model scaled to the exercise dimensions. The station domes are permanent scenery. The north spit’s variable radar installation still follows the exercise.

The camera builds fixed sections once, before browser culling can reorder the island’s draw indices. Only original faces replaced by Blender assets are excluded from the Unreal copy. The browser retains the entire scene for immediate display, concealment and fallback. The renderer fits the directional shadow range to the submitted mesh bounds so that distant camera positions still resolve local shadows.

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

Both Bashi islands and the shared Scarborough cay now render in Unreal. Each uses the original indexed surface, elevations and waterline. The island material continues inland from the sand to the wooded crest. The beach and hillside share local texture coordinates, with the Earth curvature applied per vertex in free look. The browser retains the original terrain when a pan uncovers new ground. The fill in the dredging scenario stays separate.

Three variations each of driftwood and stranded vegetation, broken coral and shells, and beach grasses with trailing vines fit the original shore slopes. The cay stays bare of grass. These small details are artistic reconstructions. Their placement follows the terrain independently of the lens and the same shoreline budget applies. The deposits have no tasking or evidence role.

The WFR1 terrain vertices use the last two bytes for the surface type (1 for an island, 2 for the cay) and the fraction of the slope from dry ground to the waterline. Optical foam follows the game's water clock. The underlying terrain uses the site's radar and thermal values. The game continues to provide breaking waves, sea colour and weather.

```bash
node frontend/tests/unreal.browser.mjs free-strand bashi-strand tide-line beach-vines wooded-crest beach-radar
node frontend/tests/unreal.browser.mjs cay-orbit cay-bend shell-drift cay-heat
```

At the western ridge, verify that the native depth covers the entire image. In free look, inspect the transition through the trees for a straight edge where sand meets land. The cay test changes just the foam phase, rewinds it and checks for unchanged terrain depth and a close match in colour across independent Metal captures. A second test requires an identical held satellite image in the game.

## Artist workflow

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

The first connection can take longer while geometry is uploaded locally. Each frame has a bounded mesh and vertex budget. If the 512 MiB exchange cache fills, the server can reclaim hash-verified WFR copies left by earlier runs. A mesh accepted during the current run stays available through a pause or rewind. A large overview may use the original models for background detail. This is a hybrid development build. Native terrain, water, weather and a standalone packaged renderer are still in progress. The depth test covers opaque surfaces. Wakes, transparent surfaces and small camera movements still rely on the game’s original effects and reprojection.
