# Watchfloor

**Operation Coral Sentry** is a native, single-player Unreal Engine 5.9 game for Apple silicon. Manage one 24-hour watch in the western Pacific. Decide where to send the aircraft, catch satellite passes, interpret the images and get reports to the commander before the deadlines.

The scenario, units, weather, capabilities, imagery and risk model are fictional. All times use the exercise clock. The game works locally with no server, browser or account.

[View screenshots from the standalone game](Review/README.md)

## Play on Mac

If you have the standalone build, unzip **Watchfloor Native Mac.zip** and open **Watchfloor Native.app**. The app contains the cooked game and engine. It works offline.

The Git branch contains the source and game assets. Double-click **Play Watchfloor.command** from a source checkout to build and play. Source builds use Xcode with Metal tools and the Epic installation at `/Users/Shared/Epic Games/UE_5.9/Engine`. Set `UE_ENGINE_DIR` and `DEVELOPER_DIR` if those applications live elsewhere. Allow time for the first native build and shader compilation.

1. Choose **Begin watch**. Three requirements are open at midnight. Three more arrive during the day. Select one on the chart or in the right-hand list.
2. Choose **Plan collection**. Compare arrival times, fuel and exposure risk. Choose **Task & follow** to travel with an aircraft. You can recall it, change its assignment or use standoff radar with the two high-altitude aircraft.
3. For an early collection, choose **PIR-1**, **Tasking**, **Satellites**, **LEGION-4**, then **Jump to pass**. The first pass runs from 0002Z to 0004Z. Wait for the best detail in the middle of the pass. This opening pass is clear. Clouds can obscure later opportunities.
4. Press **C** when the sensor is ready. Open **Imagery** and examine the saved frame. Zoom, pan or measure two points on the same ground plane. Tall objects, pitched surfaces and coastlines can bias a measurement.
5. Enter your observed count, save the assessment and choose confidence and delivery channel. Direct takes 2 minutes, relay 10 minutes and courier 30 minutes. The delivery time counts toward the deadline. A supplemental report can revise an earlier assessment.
6. At midnight, review the scored debrief. Timeliness, accuracy, confidence, detail, freshness and aircraft losses matter. Export a text summary with the watch log.

## Flight visibility

Each of Basa, Bautista and Andersen has a single authored departure path shared by all routes. The camera follows a 40-second takeoff roll, then shows exactly **60 simulated seconds from wheels-up**. It switches to standby during transit and restores imagery when a requirement is in range or the aircraft reaches final approach. The runway video is for navigation. Collection requires a live target view.

| Control | Action |
|---|---|
| 1, 2, 3, 4 | Requirements, tasking, imagery, report |
| Space, N | Pause or resume, advance to the next event |
| Drag and scroll on chart | Pan and zoom |
| Arrows or right drag in a sensor | Steer the gimbal |
| Scroll or + / – | Zoom between 0.4× and 16× over targets, or 0.75× and 16× during flight |
| R, L, M | Reset view, toggle lock, cycle available collection modes |
| C, H | Capture a frame, hide or restore the feed controls |
| Esc | Leave the feed or open the menu |

The watch saves after actions, at game-minute boundaries and on exit. Resume replays the command history and restores stored PNGs. Source builds use `Saved/Operations`. Shipping builds use Unreal's per-user saved directory, normally `~/Library/Application Support/Epic/Watchfloor/Saved/Operations`. New watches use separate folders. The previous browser edition uses a different save format.

## Scenery

Each launch scene uses a local terrain mesh, mapped roads and building footprints, a graded runway and a hand-built flight line. The map, buildings, surface models and imagery are all stored locally. See [how the terrain was made](Tools/Geography/README.md) and [data credits](ATTRIBUTION.md).

| Place | Features in the native game |
|---|---|
| Basa | Runway 21, eastern taxi loop, hangars and cultivated foothills |
| Antonio Bautista | Runway 09, terminal apron, city blocks and the break from land to sea |
| Andersen | Runway 06R, offset parallel runway, hardstands and the plateau above the ocean |
| Fiery Cross and Subi | Reclaimed shorelines, runway orientation, concrete aprons, maintenance areas and parked aircraft |
| Yulin | Harbour, quays, five berths, ships and a rising hinterland |
| Scarborough | Reef colours, shallows and fishing boats |
| Batanes | Basco coast, relief, graded airstrip and offshore ships |
| Maritime search | An exercise ship group on open water |

The art pass used the supplied desktop references and Google Earth Pro for supplementary visual checks at Batanes and Puerto Princesa. Buildings, trees, aircraft, activity and seabed detail are illustrative. The source imagery spans multiple years. The scenes are local reconstructions for play and have no surveyed accuracy guarantee.

## Project layout

- `Source/Watchfloor/Simulation` implements the clock, flights, runway queue, passes, access rules, campaign events, reporting, score and validated replay in portable C++20.
- `Source/Watchfloor/World`, `Art` and `Sites.cpp` build and light the local 3D scenes. `Sensor.cpp` drives the Unreal camera and gimbal. The chart projects the supplied [historical imagery](ATTRIBUTION.md) into a native Unreal texture.
- `CoralHUD.cpp`, `Desk.cpp` and `Archive.cpp` implement the interface, local storage, evidence tools and debrief.
- [Blender and material tools](Tools/Art/README.md) regenerate the included runtime assets. Python is only used by the art tools. The player and simulation run entirely in Unreal C++.

## Build and verify

```sh
./Tests/check.sh
"./Build Mac.command"
./Tests/render.sh
"./Package Mac.command"
./Tests/shipping.sh
```

The first test needs a C++20 compiler. The Metal test renders the real watch in an offscreen viewport, exercises capture and reload, and writes 24 review frames to `Saved/QA/Run`. It uses a separate save directory. The packaging command cooks a local, ad-hoc signed Mac app. The archive lands in `dist/Watchfloor Native Mac.zip`. The last test unpacks it, verifies the signature and replays the watch in the shipping executable. Public distribution requires separate signing and notarization.

## Scope

The game preserves the 24-hour collection, imagery analysis, reporting and scoring loop from [the preceding version](https://github.com/ThisIsJimmy1998/Watchfloor/tree/4242bba098bcd7bd200f21015957c458ebe70b64). This rewrite uses six count-based requirements and 29 scheduled satellite opportunities. Flight movement, risk, clouds and opposing activity use seeded game rules. Thermal and radar imagery are visual approximations. The terrain and structures are authored representations. The game does not reproduce every rule, orbital prediction, two-part search or report field of the previous edition.
