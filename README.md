# Watchfloor

**Operation Coral Sentry** is a single-player Unreal Engine 5.9 game for Apple silicon. You have 24 hours to interpret the commander's questions, choose aircraft and satellite opportunities, examine the imagery and file reports. Each watch has a seed. Weather, unit behaviour, collection opportunities and deadlines can change from one seed to another.

[See earlier gameplay frames](Review/README.md) · [Scenery and credits](ATTRIBUTION.md) · [Original game revision](https://github.com/ThisIsJimmy1998/Watchfloor/tree/4242bba098bcd7bd200f21015957c458ebe70b64)

## Play

A source checkout contains the game and its assets. For your first build, see [Build and verify](#build-and-verify).

If the ZIP is already in the project’s `dist` folder, double-click **Play Standalone.command**. It checks the app signature and keeps a local copy outside the synced Desktop. Alternatively, unzip **Watchfloor Native Mac.zip** in an unsynced folder and open **Watchfloor Native.app**. This local build is ad hoc signed for testing on Apple silicon. It includes the cooked Unreal game, the rules bundle and the offline scenario generator. No separate Python installation, server, browser, network account or API key is needed to play.

**Full-resolution 3D** is available for detailed scenery and image review. By default Unreal scales the 3D scene to manage GPU load, then draws the controls at the output resolution. For a 100% scene render scale, quit the game and run the following command from the folder containing the extracted app. This setting lasts for one session. It can lower the frame rate and increase memory use, particularly at 4K. It leaves the flight rules, field of view and saved images unchanged.

```sh
open "Watchfloor Native.app" --args -WatchNativePixels
```

1. Select **Standard** for six requirements or **Heavy** for eight. Choose a seed from **1** to **2147483646** or let the game pick one. A requirement can include several subjects, such as a location and a moving group. The list grows as the watch unfolds.
2. For a repeatable first flight, enter seed **42**, choose Standard and begin a new watch. Step through the three speakers with the arrow keys or press **Esc** to go straight to the exercise. Select **MISSION BRIEF** on the chart to replay it. Choose **PIR-1**, **Plan collection**, **MQ-9A 01** and **Launch**. Hold **Shift** when clicking **Launch** to open the sensor and watch the departure at 1×. Watch the clock when advancing to arrival.
3. Use **Tasking** to compare the available profiles, arrival times, exposure risk and time on station. Choose crew search or hold at the estimated position for a moving subject. Review crew and air-contact messages in **Watch log**.
4. For a satellite opportunity on that same seed, select **PIR-3** and **LEGION-6**. A pass crosses Fiery Cross around **04:06:25Z**. Use the arrows to choose a pass. **First access** takes you to the start of the window. **Best look** advances to the best remaining opportunity. Check the forecast for the delivery time and any known outage. The passes depend on the exercise date and may be obstructed by weather or interference.
5. Press **C** or click the shutter when collection is available. The viewfinder holds the current preview during exposure. Choose **Exploit it now** on a saved frame to open it immediately. A delayed order shows the expected delivery time. In **Imagery**, examine the delivered frame, adjust its appearance, compare it with another image, measure features and record answers on the worksheet. You can update a moving estimate with a fix. Press **F** and click a subject within 30 simulated seconds of an eligible live exposure, or work from the delivered image later. Sloping terrain and tall objects affect measurements.
6. Use **Report** to cite observations, select a reading, describe limitations, set confidence and choose a channel. Check delivery time against the deadline. An extension, a supplemental assessment or withholding can be appropriate.
7. At watch close, **Performance** opens on the largest point loss. Select any of the nine rows to see the result, a recommendation and a link to a relevant PIR or event. The total rounds after adding the nine components. Analytic tradecraft is worth 60 points and collection management 40.
8. In **PIR review**, choose a requirement to compare the submitted judgment with ground truth. Page through **Filed reports** for the exact wording and citations. The image arrows switch delivered exposures. Click the image to enlarge it and press Esc to return. If a frame file is missing, the watch still shows its recorded metadata.
9. **OPFOR decisions** links each stage and order to its location when available. In **Timeline**, select a lane or event, step through it or play the sequence. **Review watch** reopens the watch log just before close. **Save outbrief** writes an HTML report, text summary and JSON assessment to the current watch folder, preserving earlier exports.

The score uses the findings and outstanding orders at filing. A later worksheet correction needs a new report to change the judgment. Withholding can earn credit for work that supports the decision, but does not count as an answer delivered. Two independent collectors must be cited by the deadline for corroboration. A radar fix that also identified the activity counts once. The delivery count excludes reports still in transit, failed transmissions and late arrivals.

### Departure and time controls

Each field uses one shared visual departure. The camera follows the paved link through the holding position, turns onto the runway and lines up before the takeoff roll. The underlying rules schedule taxi, runway release and lift. The launch feed runs until **60 simulated seconds after wheels-up**. The physical climb, transit time, fuel use and arrival calculations continue. Runway video is for navigation. A collection opportunity requires the appropriate sensor and access.

| Control | Action |
| --- | --- |
| 1–5 | Requirements, tasking, imagery, report and watch log |
| 6 | Forecast, risk, exercise sites and communications status |
| Space / N | Pause or resume / next eligible event |
| Clock controls | Rewind or play forward at 1×, 10×, 50×, 100× or 1000× |
| Drag / scroll on the chart | Pan / zoom |
| Layers | Toggle labels, satellite paths, trails, reach, forecast and scenario overlays |
| Drag the picture with the left or right mouse button / arrow keys | Aim the camera. Dragging releases the lock. The pitch and yaw controls also work with the mouse. |
| Scroll / + / − | Change the field of view. Zooming preserves the current tracking lock. |
| V / R | Look freely within range / return to the assigned view |
| L / M | Toggle tracking or heading hold / cycle available sensor modes |
| T | Follow local traffic while holding at an airfield |
| Tab | Choose a collector with the arrows and press Enter to switch |
| Comma / period | Select the previous or next eligible cue |
| I / B / G | Show sensor information, frame the site or toggle the grid |
| C / H | Capture an image / hide the feed controls |
| F | Mark a fix on eligible moving imagery |
| H / P on the chart | Hide chart controls / save a separate chart still |
| Scroll in Imagery | Zoom around the pointer. Drag a magnified A to pan both linked views. Scroll or drag on B to inspect it separately |
| + / − / 0 in Imagery | Zoom in, zoom out or fit. Select **1:1** to inspect original pixels. Use the arrows to pan when magnified |
| F5, Command+S or Control+S | Save a snapshot |
| F9 | Load a copy of the latest quick save |
| Esc | Back or menu, with alert filters, saved watches and the aircraft hangar |

### Imagery library

Open **Imagery** for up to six delivered images per page, newest capture first. The count of outstanding orders and the next delivery time appear above the images. Use the arrows to browse and **Enter** to review. Press **L** during review to return to the library. Replay shows only images that had arrived at the displayed time.

The Mac app supports Retina displays. Capture detail depends on the resolution at the time of exposure. Choose **1:1** to inspect the saved pixels. When marking a fix, click to set it. Dragging to pan preserves the last fix. Press **Esc** to return to the map from an image opened directly on the watchfloor.

On a MALE or HALE aircraft, pause the watch and press **M** to compare the available sensors. **EO**, **IR**, **SAR** and **ISAR** share the same viewing angle, aim point and zoom. Radar can see through cloud and may resolve less detail at high magnification. Satellite images stay north up. Previously saved images keep their original orientation and ruler calibration.

Choose **Compare** to see two delivered exposures of the same requirement. **A** holds the evidence. With three or more deliveries for that requirement, use **Cycle B** to change the reference. Check both timestamps and sensor modes before interpreting a change. The frames start linked. Use the wheel on B or drag a magnified B to move it independently. Cycling back to that reference restores its view. Choose **Link to A** to match A’s view again. Press **M** or choose **Measure**. Drag across a feature on A or select two ground points. The line shows ground distance and true bearing as you move. Release to keep the measurement. You can keep eight lines on the current frame. **Clear** removes them. Measurements leave the original pixels untouched.

### Planning map

**Satellite orbits** and **Movement trails** work independently. Airborne trails trace the preceding hour of flight, including holding orbits and returns. The path and sensor ring follow the same interpolated position between readings of the simulation. **H** hides operational overlays. A saved watch restores its selected track if the aircraft or satellite is still available. When a contact report is pending, **Report to J2** stays available until you send it, dismiss the card or the reporting period ends.

The **Theatre**, **Earth**, **Orbit** and **Surface** views share the same exercise time. Open **Layers** to select **Follow collector**. Panning stops the follow. Select an aircraft or satellite to inspect its track. **Sensor** opens the instrument view. **Task** opens aircraft orders. The four steps along the lower right open requirements, tasking, imagery and reporting.

The map draws the original MQ-9A, MQ-4C, RQ-4B, RQ-170 and RQ-180 silhouettes at the displayed scale and heading. Parking offsets separate aircraft at neighboring fields without changing their positions in the exercise. The cyan rings track sensor reach. A pulse identifies the selected aircraft. **Weather** displays the scenario’s cloud field and storms. Near the horizon, high clouds appear displaced from their shadows on the ground. Sunlight, twilight and city lights follow the watch date and UTC even with weather hidden. Pausing holds the scene. Scrubbing restores the atmosphere for the selected time.

On a fighter intercept, the red J-20 warning identifies the aircraft and shows the time left to respond. **Proceed** commits the aircraft to loss at expiry even if recalled afterward. **Retask** opens aircraft orders. The exercise records the response and the time of any new order separately. A pair of fighters can bank through the live EO or IR view. Their visual pass follows the watch clock and can move outside a narrow lens. It adds no tracks or evidence to collected imagery.

The upper-right indicator gives feed status. The map header shows elapsed time and weather. Use the bottom timeline for PIR deadlines. At sea, foam and ripples trail moving hulls and pause with the watch.

Use the menu to adjust radio volume, captions, jet noise and ambient sounds separately. The jet volume starts at 55%. Ambient effects, including the shutter, start off. The original tower and crew dialogue follows the watch. Pausing, replaying an earlier decision or switching away from the live feed ends a call.

### Worldwide night lights

The globe and briefing use the decoded 13,500 × 6,750 NASA Black Marble composite from the original game. A filtered image covers distant views. Zoom in for the individual observations. The observations date from 2016. Exercise date and time determine how much light appears.

From the project root, `python3 Tools/Geography/night_lights.py` converts the historical JPEG from Git. Run `python3 Tests/validate_night_lights.py` to compare every full-resolution and filtered sample, including tile boundaries. The converter needs NumPy and Pillow. The verifier needs Pillow, zlib and a C++20 compiler such as clang++. Both read the original JPEG from local Git history at 98f2c95. The tiles preserve every decoded grayscale value. The distant view uses a 3 × 3 average. Run `Tests/night-render.sh --uhd` to compare the fallback with the new atlas using the same camera, day, light cycle and watch at four worldwide viewpoints.

### Mission call and aircraft tasking

The introductory INDOPACOM J2 call plays locally with recorded voices, timed captions and animated camera portraits. The exercise clock stays stopped during the call. Click a speaker or their progress bar to replay a section. **Space** pauses playback, **C** toggles captions, **M** mutes speech and **Esc** enters the watch. **Mission brief** on the map reopens the call.

In the aircraft view, select **Task**. The board groups subjects by PIR and sorts the issued requirements by priority and deadline. Compare aircraft, their state and satellite imagery orders across rows. Select a row to see its question, orbital access, and the route options for your current aircraft. A possible pass is separate from an order.

Standard opens with three requirements and issues three during the watch. Heavy opens with four and issues four. Both draw from the same ten questions. Opening sectors must differ and incompatible questions cannot appear together. Random starts can retry up to twice if they draw either of the last two complete sets for that mode. Entering a specific seed bypasses retries. The first three or four PIR numbers are slots and do not identify particular questions.

### Red and White

New watches use two local controllers by default. To connect a language model, open **Red & White** on the title screen or the **Esc** menu. Choose OpenAI, Anthropic or OpenRouter, enter a model ID available to your account, and paste your API key in the masked field. Select a limit of 10, 30 or 60 calls per watch and choose **Test and connect**. Look for **Connected**. The test and live requests can incur charges. The key stays in memory for this session and is cleared on disconnect.

**Red** plans against you. It can revise orders after receiving delayed observations of flight activity or transmissions. It can also review its plan during quiet periods. It can send scouts, redirect a patrol, deploy decoys, disrupt a link or sensor, and divert eligible ships. What it can do depends on current commitments and the game situation. It sees its own picture of the exercise. Your collection orders, notes, imagery and answers stay private.

**White** applies the exercise rules. It can choose an eligible recipient for a disruption or support event, or defer the event once. It reviews extension requests against collection progress, available imagery, disruptions and deadlines. A request uses one allowance even when White declines it. Check the receipt and watch log for the ruling. The engine enforces eligibility, resolves effects and scores the watch.

During a request the exercise clock waits for the reply. **Esc** skips the request and pauses. The local controllers take over on a failed request or when the cap is reached. Two consecutive failures disconnect the provider. Check the counts in **Agent settings**. Red decisions are reviews and a single review may issue two orders. The outbrief shows the plan, trigger and source under **OPFOR decisions**. Select **Timeline** to inspect White rulings.

The exercise seed reproduces the scenario draw. New games and restarts roll a separate command seed for Red, so the same scenario can play differently. A save retains that seed and the accepted decisions. Replaying recorded time needs no new calls. A pre-2.6 save keeps its earlier rules, including announcement-only White. Restart the exercise or begin a new watch for the new controllers.

### Saved watches

The player saves after actions, at minute boundaries and on exit. A named save preserves the exercise, decision log, captured PNGs and their calibration. Loading it creates a working copy. A watch saved during replay reopens at the latest time reached, at 1×. A finished watch opens in the debrief. Snapshots also retain the chart layers. The saved-watches panel can recover the previous working watch. **Restart Game** starts a fresh copy of the exercise while retaining the prior watch. Replay is read-only until you return to the latest time. Closed watches stay read-only even at 24:00. Older logs may lack the exact times of worksheet edits. The game uses the observations retained in their filed reports where available. Older browser saves and saves from the first native prototype use other formats.

Editor builds use `Saved/Operations`. Packaged builds use Unreal's per-user Watchfloor saved directory. Automated tests use separate folders under `Saved/QA`. Packaged tests create a private player directory for each run.

## What runs inside the app

- [WatchWorld](Rules/Generator/README.md) runs the original Python scenario and orbital code from revision `4242bba`. It propagates the archived CelesTrak elements with Skyfield and SGP4. In the bundled exercise week, eight satellites each have 1,441 one-minute positions, including both endpoints. The seed selects the UTC day. The orbit set stays fixed across saves. The public elements used for these eight spacecraft have epochs on 20 December 2026. There is no live catalogue download.
- [The rules engine](Rules/Engine/README.md) runs in Apple's JavaScriptCore inside the Mac game. The rules calculate the watch, decisions, effects, moving estimates, reporting, delivery and scoring. The native bridge projects that state into the Unreal HUD and camera, and applies the revised launch cutoff.
- Unreal draws the world, instruments, chart and desks. It handles the original hangar models, notional site exhibits, scene geometry, atmospheric lighting, sensors, local saves and exports. The game has no browser renderer.
- [Terrain tools](Tools/Geography/README.md) and [Blender and material tools](Tools/Art/README.md) describe the offline scenery pipeline. The three departure scenes use mapped relief and footprints. Exercise sites use local coast grids or open-water scenes. Location references span several years. Buildings, vegetation, temporary works and vehicles include reconstructions.

The game is a fictional exercise. Public orbit data does not establish real sensor capabilities or operational availability. The navigation and sensor imagery is a reconstruction. Thermal and radar treatments are illustrative. Weather aloft is sampled from the exercise model, with approximations across wide frames. Evidence is saved at the game viewport resolution. Zooming a saved PNG cannot recover detail beyond its pixel grid.

## Local scenery and aircraft

Select **Airfield review** on the title screen to inspect the fields before starting a watch. Use **1**, **2** or **3** to switch fields, **Tab** to switch views, **H** to hide controls and **Esc** to return. Press **C** to inspect six coastal areas. Use **1–6** or **Tab** to change locations, the arrows and wheel to pan and zoom, and **R** to reset. Press **C** again to return to the fields. This review leaves the watch untouched.

Nine georeferenced surveys keep ground detail aligned with Unreal’s terrain and water as the camera turns. Both Yulin basins also use a wider 4,096 × 4,096 land texture so that the detailed surface continues inland beyond the harbor. The shoreline mesh follows the tidal boundary at finer spacing than the distant hills. The [source and coverage guide](Tools/Geography/README.md) distinguishes the measurements from the artwork.

- At Andersen the coastal slopes use NOAA ground heights. Laser intensity adds detail to the satellite colour. The steepest slopes use vertical layers of weathered rock. Breaking waves follow the mapped coast. Looking back late in the climb reveals the runway plateau and cliff face. The camera continues climbing above the runway datum as the sea drops away beneath it.
- Basa and Bautista each have an 8,192 × 4,096 ground texture and 12,300 mapped building footprints before clearances. Pitched roofs, walls and windows pick up the light as the camera moves. Crop boundaries and planting rows are estimates.
- The distant ridges at all three fields follow the original elevation samples more closely. The fields share tree models with shadows under the crowns, roads that follow the ground and worn taxiways. The hardstands at Andersen have slab patches, tyre traces and drains. At Bautista the passenger terminal has a segmented roof and a shaded approach.
- Fiery Cross and Scarborough water colour follows satellite-derived shallow depths where available. Scarborough’s reef colours vary with shallow depth and the satellite green channel. Inside Subi’s lagoon, nearby water colours fill four inferred gaps in the archived image. The fill provides no new depth or shoreline information. The Yulin basins have distinct quays and shore buildings. At Basco the roads and roofs follow the local street and building data. Heights over Yulin and Yalong Bay guide the density of the woodland. Moving craft and activity belong to the exercise.

[Google Earth bookmarks](Review/AirfieldViews.kml) use the centres of the three airfield inspections in the Metal test. The [coastal bookmarks](Review/CoastalViews.kml) open six shoreline views for checking the scenery. The [offshore bookmarks](Review/OffshoreViews.kml) mark three areas of open sea. The channel islands in the barrier exercise are fictional and provide the shore connection used by the original game. The [comparison guide](Tools/Geography/README.md#comparing-the-airfields-in-google-earth-pro) gives each camera width and frame number. Updates include the inland river at Basa, a shaded passenger hall at Bautista and the pale pavement and service roads at Andersen.

In the Blue hangar, select an aircraft and use **Wheels** to inspect its gear. The MQ-9A propeller, gear doors, visiting aircraft, Red fighter departures and ship wakes use articulated parts or time-dependent materials. Other Blue departures use the same five aircraft types, including the moving gear. A live aircraft never sees a duplicate of itself. The player also draws the watch’s background patrols where the camera can see them. The yard uses the original coach, passenger and vehicle artwork. The shipyard includes separate dry-dock mounts, cabin lights and cargo configurations. Surface traffic uses 45 fishing-boat size and paint combinations.

[Unedited gameplay frames](Review/README.md) include the three new apron views and separate north-up inspections. There is no Google Earth imagery in the game. The local comparisons helped check the broad layout. Airfield details, clouds, repetitive vegetation, coast transitions and instrument effects remain approximations.

## Build and verify

### Build from a fresh checkout

Use an Apple silicon Mac with Xcode, the Metal tools, Python 3.13 and Unreal Engine 5.9. Run commands in Terminal from the folder containing `Watchfloor.uproject`. The scripts look for Xcode in `/Applications/Xcode.app`, Unreal in `/Users/Shared/Epic Games/UE_5.9/Engine` and `python3.13` on your PATH. To override these defaults, set `DEVELOPER_DIR` to Xcode’s `Contents/Developer` folder, `UE_ENGINE_DIR` to the engine’s `Engine` folder or `WATCHWORLD_PYTHON` to your Python executable.

The first build creates the WatchWorld environment and installs the packages in [Tools/Generator/requirements.txt](Tools/Generator/requirements.txt). It needs access to Python wheels. For an offline build with a prepared wheel directory, set `PIP_NO_INDEX=1` and `PIP_FIND_LINKS` to that directory, including transitive dependencies for Apple silicon. The prepared meshes, geographical data and compiled rules are checked in. A regular build uses them directly. [Rebuild the rules bundle](Rules/Engine/README.md) if you edit the JavaScript.

- Run `"./Play Watchfloor.command"` to build and start the editor game.
- Run `"./Package Mac.command"` to build the editor target and create `dist/Watchfloor Native Mac.zip`. Then run `"./Play Standalone.command"` to verify and open it.

### Run the checks

Use a full Git clone for the comparison tests. They read files from revisions `4242bba` and `98f2c95`, which a downloaded source ZIP omits. The command-line suite uses Node.js and the C++ compiler supplied by Xcode. To run it independently of Unreal, run `./Tools/Generator/build.sh` once, then `./Tests/check.sh`. The checks can run offline once the helper, its Python environment and the original Git history are present.

For the rendering checks, set `PYTHON` to an interpreter with NumPy and Pillow. The following sequence builds and tests both versions of the game.

```sh
export PYTHON="${PYTHON:-python3}"
"$PYTHON" -c 'import numpy, PIL'
"./Build Mac.command"
./Tests/check.sh
./Tests/render.sh
"$PYTHON" Tests/frames.py
./Tests/package.sh
./Tests/shipping.sh
"$PYTHON" Tests/frames.py "$(cat Saved/QA/PackageTest.txt)/Player/Saved/QA/Run"
```

The command-line checks compare the preserved rules to the source revision, exercise both watch sizes in Apple JavaScriptCore and compare complete generated worlds. The 53 frames in the base Metal test use seeds 42, 38 and 17, render all ten types of requirement, check the launch cutoff, save and restore evidence, transmit a report and inspect the debrief. A control render repeats the same camera view with the terrain texture disabled to check its contribution on the GPU. The packaging script produces `dist/Watchfloor Native Mac.zip`. The last two commands exercise the actual archived app in an isolated directory.

Run `Tests/outbrief-render.sh` after the headless checks to inspect a closed Standard watch with no decisions. Supply an exercise JSON and its matching `Watch.txt` or raw decision log to review a played watch. The test runs in a fresh folder, checks every score component, PIR, OPFOR stage, timeline, duplicate exports and the final replay boundary. This test uses image metadata. The dedicated transition fixture also checks enlarging an actual exposure. Set `WATCHFLOOR_PLAYER` to the shipping executable to run the same checks on the packaged build.

Run `Tests/verify-player.sh` for the default editor checks in sequence. Use `Tests/verify-player.sh map blue` to test specific features. The independent editor tests in `Tests/menu-check.sh`, `Tests/map-render.sh`, `Tests/blue-render.sh`, `Tests/traffic-render.sh`, `Tests/sensor-render.sh`, `Tests/transition-render.sh`, `Tests/planning-render.sh`, `Tests/gallery-render.sh`, `Tests/beam-render.sh` and `Tests/radio-render.sh` each create a private watch or review session. Run one at a time. The radio test queues the actual speech without using the speakers or changing the player's settings.

Use `Tests/verify-player.sh clock night track map retask feed-orders footprint` for the planning map, chart layers, withdrawal, aircraft orders and shutter checks. The clock test captures 43 frames, including a full day sampled every two hours, a pair of 30-second dusk intervals and a return to a previous instant. The shutter test checks live zoom against the delivered image at 16∶9 and 16∶10. For the packaged game run `Tests/shipping-suites.sh` or `Tests/shipping-suites.sh --uhd map clock footprint`. The chart symbols can be regenerated from the original revision with `python3 Tools/Chart/pins.py`.

After running the map and transition checks, use `node Tests/save-history.mjs` to replay the native test histories with the original save code and compare the resulting decisions, imagery, reports and debrief. Use `node Tests/air-weather.mjs --generated` to check weather, daylight and camera access against a newly generated exercise. Both checks leave player saves untouched. Run `node Tests/chart-instrument.mjs` to compare the native globe, weather field, cloud measurements and sunrise thresholds with the browser implementation. Pass generated watch JSON paths to test other dates and conditions.

To repeat these controls and animation checks with the signed app, run `Tests/shipping-suites.sh`. It verifies the signature and runs the checks in a private directory. Add `--uhd` for the scalable checks at 3840 × 2160. Use `Tests/shipping-suites.sh --uhd map track library contact` to check map visibility, restored track selection, imagery delivery and air-contact reporting. The same checks run in the editor with `Tests/verify-player.sh map track library contact`. Each run records the SHA-256 of the tested ZIP alongside the captures. Use `WATCHFLOOR_ARCHIVE` to select a previous package.

Use `Tests/shipping-suites.sh mission redorders` for the opening briefing and the final OPFOR tab. Run `bash Tests/ruler-render.sh --uhd` in the editor to check the moving measurement and the released line. Additional editor checks include `bash Tests/library-alert-render.sh` and `bash Tests/smoke-render.sh`. Run `node Tests/reef-switch.mjs` after building the generator to verify the neighbouring radar and fighter views across sensor changes, concealment and replay.

Run `Tests/planning-render.sh --check-shutter` in the editor or `Tests/shipping-suites.sh shutter` on a package to verify the preview stays on screen during each exposure and that an ordinary screenshot cannot enter the evidence record. Use `Tests/shipping-suites.sh --uhd shutter` for 4K.

Run `Tests/air-radar.sh` to check two airborne radar exposures. A 96 m eastward change of aim should move landmarks along both screen axes at the test heading. The check compares the delivered photographs with the saved heading, pan and field of view. Run `WATCHFLOOR_BLUE_THERMAL=1 Tests/blue-render.sh` to compare four infrared pairs and the return to the optical channel. Both checks accept `--uhd`.

For a longer graphics check, add `--variants` to both the rendering and frame-check commands. The extended check renders 97 frames, including 44 views of the 30 exercise answers. The test samples ground roll, gear movement, a UAV departure and a moving cruiser. See [the gallery notes](Review/README.md) for the 4K checks. Run `python3 Tests/asset_scope.py` to write a local coverage report including exercise spoilers in `Saved/QA`.

Run `Tests/air-radar.sh --alignment --retina` to check the five aircraft types at 3456 × 2168. Use `Tests/air-radar.sh --retina` to check radar exposure, camera calibration and reload.

Run `node Tests/sensor-consistency.mjs` to compare the 30 outcomes across 12 watches, including orbital looks and reopened aircraft exposures. Run `Tests/shipping-suites.sh pairs neighbors intercept wake` with a Python environment containing Pillow and NumPy to check the standalone player's images. The first two checks compare matched EO, IR and radar scenes and overlapping sites at Scarborough and Yulin. The other two compare the flybys against frames with the fighters hidden and measure the changing wake relative to the hull. The optional `--uhd` switch comes before the suite names.

This build is locally signed and has not been notarized for distribution. The tests cover specific watches and boundary conditions. They do not certify every possible playthrough or establish photographic or survey accuracy.

### Compare the packaged generator with the original Git revision

After the standard shipping test, the following optional check runs the signed helper from the extracted app. It compares every generated field for four cases against the Python sources at `4242bba`. The cases include two watch sizes, a time-zone conversion and a date outside the orbital catalogue window. Only the test reference uses the original geographic JavaScript file as a source of coastline coordinates.

```sh
ref="$(mktemp -d)"
git archive 4242bba ':(glob)watchfloor/*.py' watchfloor/data watchfloor/web/geo.js | tar -xf - -C "$ref"
Binaries/Generator/work/venv/bin/python -B Tools/Generator/verify.py \
    --executable "$(cat Saved/QA/PackageTest.txt)/Watchfloor Native.app/Contents/Helpers/WatchWorld" \
    --reference "$ref"
```
