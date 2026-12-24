# Watchfloor rendering on Mac

WatchCamera is the required 3D renderer for this branch. The watch, menus, chart symbols, text, sensor controls and reports stay in the web interface. Three.js supplies CPU geometry, camera matrices and scene traversal. Unreal draws the world and returns colour and depth. The interface presents those images on 2D canvases. Neither the browser nor the installed player can substitute a local 3D picture.

## Start from source

Use macOS with Unreal Engine 5.9, Xcode and the Metal tools, Python 3.10 or later, Node 22 or later and npm. Open Xcode once. Set `UE_ROOT` if the engine is outside `/Users/Shared/Epic Games/UE_5.9`. Set `DEVELOPER_DIR` for a different Xcode location.

Double-click **Launch Watchfloor.command** or **Launch Unreal Camera.command**. Both build the interface, start the local service and run WatchCamera offscreen. The launcher opens [Watchfloor](http://127.0.0.1:8876/) after the matching renderer checks in. Keep Terminal open during play. Control-C stops the two processes. For the distributable app, follow the [Mac packaging steps](../macos/README.md).

The first run can take several minutes to compile shaders. The launcher checks the local Python environment, creates one if necessary and installs dependencies. Port 8876 must be free. The server accepts loopback connections only and preserves the existing restriction on starting with `APP_PASSCODE` set.

## How to verify a running player

- [Service status](http://127.0.0.1:8876/api/unreal/ready) reports `ready` and `presentation`. A healthy version 2 heartbeat proves the renderer is alive. It cannot confirm a particular frame was displayed.
- With the watch open in a browser, `window.CA.test.state().nativeGlobe` counts completed map presentations. Move the map and check that this increases.
- With a sensor open, `window.CA.test.sensor()?.stats()` reports the displayed `nativeSample`, the settled status and any renderer error. Moving the camera or advancing the clock should produce new sample IDs.
- If the service is interrupted the player can show a waiting or unavailable state. A stopped camera process closes the local launcher. Check `Unreal/Saved/Logs/WatchCamera.log` for a source build or `~/Library/Application Support/Watchfloor/Launch.log` for an installed copy.

## Frame contract

The service accepts local WFR1 mesh uploads and JSON view requests at `/api/unreal/frame`. A player request specifies presentation version 2, a unique sequence number, camera and projection matrices, light, and visible objects. The native process returns the same 32-bit little-endian sequence, RGBA8 in display space, and float32 depth in metres. Each response is limited to 1,920 pixels per side and 2.1 million pixels. The camera supports up to 420 mesh placements and 1.9 million vertices per view. Models are cached by content in the exchange directory. Missing meshes, wrong sequence numbers and incomplete payloads fail the capture.

The planning globe uses the watch’s solar direction, mapped day and night imagery and two weather grids. A finer grid covers the theatre. Lines and text remain interactive on the 2D chart. The hangar and site viewer submit their geometry to the same native capture. The aircraft and satellite views also supply terrain, sensor mode, wind, surface wetness and cloud coverage. Unreal resolves the sky, water, terrain, depth and lighting. The interface applies 2D sensor readouts, interference and image controls.

A photo requires a fresh matching frame at the requested time and camera pose. A failed request creates no exposure. Saved decisions keep their existing format. The new image cache uses a separate key so an older watch rebuilds its images through Unreal without displaying an old browser-rendered thumbnail. The original cache remains available to the older build.

## Verification

From the repository root, run the browser and exchange checks without Unreal.

```bash
npm ci
npm run build
npm test
python -m pytest -q tests/test_unreal_feed.py
npx playwright install chromium
npm run test:protocol
```

The last command uses simulated frame responses. It also verifies that the [Mac smoke test](../macos/README.md#check-a-local-build) rejects a uniform globe image and an aircraft frame with flat depth. To check live images, close other players, launch an isolated source build with fresh saves and run the native checks in a second terminal.

```bash
WATCHFLOOR_DATA_DIR="$(mktemp -d)" bash "Launch Unreal Camera.command"
```

```bash
npm run test:unreal
```

Use a seed 42 watch for playback. Review the globe and coast, each aircraft and both shore scenes. Check camera motion, shadow alignment, terrain coverage, the photo desk, rewind and the saved PNGs. The new atmosphere and water passes, static site water, foliage and light treatments need visual comparison on Metal. A Linux protocol pass cannot verify Unreal compilation, rendering speed or image quality.

## Authored models

| Game location | Requirements | Blender additions |
| --- | --- | --- |
| Yulin | AMPHIB, SORTIE | Type 075, three quay cranes, five large stores and workshop buildings, hardstands, container yards, stockpiles, mobile cranes, trucks, forklifts, a fuel pier with twin pipelines and overhead gantries, mooring hardware, gangways, a 1.28 km seawall and floating fenders |
| Yulin | SUBS | Surfaced and docked submarines, five cranes, two caisson gates, the fitting-out hall, nine workshops, container yards, stacked timber, covered bundles, formwork, steel plates and trusses, trucks, forklifts, dock paving, reclaimed ground, mooring posts, dock floats and three gangway types |
| Fiery Cross | RADARS, FIGHTERS | Radar trailer and turning array, parked fighter, control tower and operations wing, 18 aircraft shelters, three maintenance hangars, two flight offices, fire station, six workshops, two container lengths, covered and open stores, two fixed radomes, ten fuel tanks, two pump houses and armour stone along the exposed fill |
| Bashi Channel | COMBATANTS, BARRIER | Two destroyer deck arrangements, two workboat loads, fractured basalt, dune vegetation and beach deposits on both entrance islands |
| Scarborough Shoal and approaches | MILITIA, SAG, DREDGE | Six trawler finishes and cargo combinations, helicopter and clear decks, cruiser, dredger, eleven limestone outcrops and shell deposits on the cay |

Each watch selects a subset of requirements. Models follow the exercise's measured silhouettes. Some small details are reconstructions where the supplied images lack close views. Decoys, awnings and unmatched variants retain the game models. No photographs are sent to the renderer.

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
