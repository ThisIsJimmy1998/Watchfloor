# Watchfloor · Operation Coral Sentry

![A Reaper over Fiery Cross Reef in the Unreal briefing](Review/01-Brief.png)

You have one 24-hour watch to answer six questions about Fiery Cross Reef and Yulin. Assign a collector, take the picture, work out what it supports and get your assessment to the commander on time. A well-supported zero is a valid count. An empty section of a cropped picture is weak evidence for one.

This is the first playable native Mac build. It runs from Unreal C++ and uses new Blender models. The game is fictional. The imagery, schedules, flight profiles and sensor behavior are illustrative.

## Play on Apple Silicon

Open **Play Watchfloor.command** from this folder. It builds the game module on the first run and launches a 1440 × 900 game window. The initial build and shader compilation may take a few minutes.

The build here used Unreal Engine 5.9, Xcode 27.3 and the Apple Metal toolchain. The scripts assume the engine is in `/Users/Shared/Epic Games/UE_5.9/Engine` and Xcode is in `/Applications/Xcode.app`. Set `UE_ENGINE_DIR` or `DEVELOPER_DIR` for other install paths. The Unreal project is [Horizon.uproject](Unreal/Horizon.uproject).

| Command from this directory | Purpose |
| --- | --- |
| `./Build\ Mac.command` | Compile the native editor target |
| `./Play\ Watchfloor.command` | Launch the game with the installed Unreal runtime |
| `./Package\ Mac.command` | Build, cook, sign locally and archive an Apple Silicon Development app in `../dist/Watchfloor/Mac/Horizon.app` |
| `./Tests/check.sh` | Run the Clang simulation tests and Python geometry checks |

The app bundle and generated Xcode workspace are local build products. To generate the workspace for source editing, use the engine's Mac project generator from the Unreal folder.

```bash
cd Unreal
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
ENGINE="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
"$ENGINE/Build/BatchFiles/Mac/GenerateProjectFiles.sh" -project="$PWD/Horizon.uproject" -game -xcode -WaitMutex
```

## Your first watch

1. Read the three briefing cards with **Enter**, or skip to the chart. Select **Fiery Cross** and the flight line requirement. Click **Task aircraft**, compare arrival times and assign a collector. Switch to **Yulin** to assign another aircraft. You can use one per site.
2. Choose **Next event** to reach the first radar pass at 00:10Z. Check which site has access. Choose **Open SAR**, then **Capture**. A pass lasts six game minutes. Aircraft sensors become available when the aircraft reaches its station.
3. Open **Imagery**. Measure between points on the same surface, compare a second exposure, and record your interpretation. A partial view can support a detail without establishing a total. Use **Reset** on the sensor to recover the survey view. **Hangar** lets you inspect the aircraft and compare ships by silhouette and length.
4. Set confidence, compare the direct and courier delivery estimates and file your initial report. File a supplemental report if you get better evidence. The last assessment filed that arrives by the deadline is scored. The two sectors share two extensions, available in the final three hours before a deadline.
5. Check the clock at both sites. More questions open at 04:00Z, 10:00Z and 12:00Z. At midnight, compare your reports with what was present and use **Export HTML** to keep the results. [Example outbrief](Review/Example-outbrief.html) contains answers for the scripted test watch.

![Planning both sites on the same clock](Review/02-Chart.png)

| Control | Action |
| --- | --- |
| **1** · **2** · **3** · **4** | Chart, fleet plan, imagery, reports |
| **N** | Jump to the next scheduled event from the desk |
| **Space** · **M** · **R** | Capture, cycle available sensor modes, reset the camera |
| Drag · wheel · arrows | Pan, zoom, change camera angle. Drag to orbit in the hangar and on the airfield |
| **Esc** | Open the menu from the watch or sensor. Return to the watch from a desk or exhibit |
| **Cmd + S** | Save a quick snapshot |

Select **Menu** to pause, name a snapshot, load a previous watch or restart the same scenario. Saved watches store the ordered actions and unique identifiers of the original images. Keep the PNGs and their `.view` calibration files alongside the save. The editor runtime keeps them under `Unreal/Saved/Watch`. The packaged app uses its own macOS container. This build uses a new save format.

## In the game

| Tasking and imagery | Reference views |
| --- | --- |
| ![Seven aircraft and their different sensors and endurance](Review/01-Fleet.png) | ![F-16 lifting off from Basa Air Base](Review/16-Climb.png) |
| ![Measuring two parking positions in an exposure](Review/05-Ruler.png) | ![Type 055 in the identification guide](Review/13-Recognition.png) |

![Triton optical view over the three Yulin piers](Review/07-YulinOptical.png)

Basa is a live airfield view. **Follow**, **Runway** and **Overview** all show the same departure. **Next departure** advances the shared game clock. The F-16 is traffic and is separate from the seven taskable aircraft.

## Art and verification

The editable scenes are in [Air](Air), [Sea](Sea), [Reef](Reef), [Yulin](Yulin) and [Basa](Basa). [Cinema](Cinema) contains the linked Blender composition and Cycles stills. The game includes the exported geometry and Unreal materials. Using Blender's Python module 5.3.1, run `python Pipeline/export.py` to regenerate the mesh data, or pass case-sensitive names such as `Basa Falcon FalconClean`. The exporter reads evaluated geometry, preserves material colors and roughness, converts metres to centimetres and separates water. [Material source](Unreal/Content/Python/materials.py) recreates the three native Unreal materials.

For the scripted integration run, use the following from this folder.

```bash
./Play\ Watchfloor.command -WatchCheck -RenderOffscreen -unattended -nosound -stdout -FullStdOutLogOutput
```

The test uses an isolated `WatchCheck` directory. It exercises the airfield views, assigns aircraft, captures seven rendered PNGs, checks the ruler against 38 metres of surveyed spacing, files known answers, reloads a named save and exports a report. A clean run prints `WATCHFLOOR full day PASS  score 100`. This checks the renderer and reporting workflow. The test supplies the correct counts programmatically.

## Scope of this build

This milestone has two collection sites and a third airfield scene. It uses regional charts, fixed target populations within each watch and scheduled radar passes. A navigable globe, a full orbital model, moving two-part targets, the Red and White Cell systems, remaining locations and production art and sound are still in development.
