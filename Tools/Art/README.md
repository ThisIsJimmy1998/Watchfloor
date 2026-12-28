# Native scenery and camera materials

The game reads the checked-in mesh exports in `Content/Art/Models`. The Unreal materials are stored alongside that directory. Blender and the source artwork are only needed to change the models.

## Editing the airfield

Each of the eight Blender scenes uses metres, +X forward, +Y right and +Z up. The transport aircraft sits on its wheels at grade. The hangar doors face +Y. The two reef scenes use `reef_hangar`, which keeps the original frame and footprint and uses lower seam caps and inset ridge grilles. The palm and canopy roots extend slightly below grade. The edge light uses a tagged emissive lens.

Open a scene in Blender, edit it and save it. Surface paint comes from the material's linear diffuse colour, roughness and metalness. Keep these synchronized with the Principled BSDF for consistent Blender previews. The exporter evaluates the mesh and its transforms, including objects that have been mirrored. Hide unused components from renders.

From the project root, use a Python environment with NumPy and Blender's bpy 5.3.1 module. For example, to rebake an edited hangar and validate the exports, run

```sh
python Tools/Art/airbase.py hangar --bake
python Tools/Art/check.py --blender
python Tools/Art/foliage.py --check
```

Running `airbase.py` without `--bake` builds a fresh model from the procedural source. Adding `--blend` in that mode replaces the editable scene. The model names are `hangar`, `reef_hangar`, `transport`, `windsock`, `floodlight`, `edge_light`, `grove` and `palm`. Omitting the names rebuilds all eight.

The foliage check compares all 14 small instanced meshes with fresh exports. The runtime combines them with the larger palm and broadleaf models. It draws progressively simpler crowns with increasing distance. The canopy mask records the resulting areas of shade on the terrain.

The remaining models come from Watchfloor's earlier Blender work. `restore.py` lists their source revisions and reconstructs the legacy exports when both Git histories are available. This includes converting the Falcon from centimetres in the Horizon export to the common mesh format. The game does not invoke Git.

## Recovering the aircraft and ships

The visitor, flyby and ship converters read the author's model generators at Git revision `4242bba`. Give Node a path to a Watchfloor checkout with its original geometry dependencies installed. The converters run offline and write the native triangle meshes. Only the prepared meshes ship in the player. Run from the native project root with a recent Node version that provides `node:module.registerHooks` and a Python environment with NumPy.

```sh
python3 Tools/Art/restore.py
python3 Tools/Art/dragon_rig.py
node Tools/Art/vessels.mjs ../Watchfloor
node Tools/Art/visitors.mjs ../Watchfloor
node Tools/Art/flyby.mjs ../Watchfloor
node Tools/Art/reef_aircraft.mjs ../Watchfloor
node Tools/Art/yard.mjs ../Watchfloor
node Tools/Art/station.mjs ../Watchfloor
node Tools/Art/sweeps.mjs ../Watchfloor
python3 Tools/Art/check.py
```

The Dragon export compares the combined triangles and paint of the seven moving parts against the original parked mesh. The visitor export also writes `World/VisitorRig.inl`, including hinges, light sockets, wing transforms and propeller or radome pivots. Keep that file with the matching meshes. The flyby converter prints its rotor and lens locations for comparison with `Localities/Flyby.inl`.

The five Blue hangar models can show landing gear movement. The MQ-9A also turns its propeller. At the fields the visiting aircraft use their own original schedules. The Red fighter uses the sortie clock for rotation and retraction, and vessel wash follows simulated speed and time. Air and sea traffic are drawn from the watch without adding decisions to the log.

Run `node Tests/airframes.mjs ../Watchfloor` from the project root for a temporary reconstruction of the procedural aircraft. It checks geometry, markings, hinged parts, propeller phase and lamp mounting. `node Tests/hulls.mjs ../Watchfloor` verifies the original hull vertices, night windows, crewed and uncrewed vessel poses and their watch times. Local numbered watches in `Saved/QA/VariantQA` avoid repeat generation.

The sea traffic uses the original indexed fishing boat sizes and paint schemes. The native hull format carries each room code through to the cabin lighting. Docked hulls have a separate support surface. The yard converter exports marked coaches, passengers and grouped vehicles for instancing. The station and offshore platform use independent mast rotation rates from the original clock.

### Blue aircraft stands

Use the supplied *Watchfloor Operations* 3.2.0 desktop project with its local Three.js 0.182.0 installation. The stand converter reads that project's working files directly. It bakes five service states for each of the five aircraft types, with the original vertex positions, colours, radar and thermal returns. The WFR material approximates the dry finishes. The native companion attaches one stand at a time using the existing flight state. The truck on the far Basa holding pad turns a quarter turn to stay within its actual pavement.

From the native project directory, use the generated standard seed 42 exercise and the matching rules bundle.

```sh
node Tools/Art/stands.mjs ../Watchfloor
python3 Tools/Art/check.py
node Tests/stand-support.mjs Saved/QA/Standard42.json ../Watchfloor
```

An optional second argument to the converter redirects the 25 files to a comparison directory. The original generators in `frontend/src` have these SHA-256 digests.

```text
c88f6679999437242613b3dc2753849ff8a28702fc798add7b3d0490d098d832  airfield-support.js
0aa5b7efcfeb1e1adbd3b0211038bc37f30e090751497bcb17e87dccb90bd711  airfield-crew.js
0d93b9526374eb506e552dd7da855085815cd10a7889f126bb9c25b2d4e59f53  blue-aircraft.js
ef86ef21686fa09896882bc87a6269aa331df7dd6d4c77b2f475f67110bf1e11  lacquer.js
```

## Material sources

After building WatchfloorEditor, run this commandlet from the project root to regenerate all eight materials.

```sh
editor="/Users/Shared/Epic Games/UE_5.9/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
"$editor" "$PWD/Watchfloor.uproject" -run=PythonScript -script="$PWD/Tools/Art/bake_all.py" -nullrhi -nosound -unattended -nop4
```

`M_Solid` reads local modelling coordinates for surface weathering and animation. `M_Land` uses metre-scale pavement joints and terrain grain. `M_Water` samples groups of directional gravity waves with a distance-dependent frequency limit. Wind and ocean movement use the game clock.

`M_Propeller` reads the alpha of the original swept blade geometry. The engine state selects the solid or integrated exposure. The shaft angle and pivot still follow the original watch. The four swept models cover the MQ-9A, KC-130, visiting uncrewed scout and reef pusher.

`M_ExhibitLight` combines the two original beam skins additively and displays the workshop lamp faces at full coverage. The watch controls when the beam fires. The exhibit animates the original fade and daylight response. Run `exhibit_light.py` alone to refresh this material.

`M_Afterburner` renders the visiting F-16, F-22 and F-35 exhaust volumes on takeoff. Their speed, height and watch time drive the original power and flow. The material uses one or two attached nozzle bounds and disappears on radar. Run `afterburner.py` alone to refresh it.

`M_Optics` is a camera post-process. Mode 0 applies colour displacement, slight softening and grain. Modes 1, 2 and 3 produce illustrative white-hot and radar views from the rendered image. They do not calculate physical temperature or radar returns.

The surface textures are stored in `Content/Art/Surfaces`. The material generator reuses these assets. The original scan checksums are in `CC0.sha256`. The look of a cloud depends on the exercise's seeded lattice and the camera projection. `M_Wake` uses speed-dependent mesh spacing and time-driven foam. `blue.mjs` and `exhibit.mjs` are offline artwork converters. They require the preceding version's geometry dependencies when regenerating the models. The Mac app reads their baked meshes directly.

The [terrain rebuild](../Geography/README.md) produces nine survey textures for `M_Land` and `M_Water`, plus two extended land surveys for the Yulin basins. Run `bake_survey.py` as an Unreal Python commandlet to import changed rasters and rebuild those materials, the solid surface material and the optics pass. Run `bake_ground.py` for changes limited to land and water shading. The local metre coordinates and the texture transform come from the same survey description. The airfield water mesh stores a biased shore distance in UV0.y for the swash zone at Andersen and Bautista. Reef tiles use their own depth channel. The limestone shader in `cliff.py` reads the interpolated lidar mesh normals and local height on the steep faces at Andersen.

## Mesh layout

WFR1 begins with a four-byte signature, little-endian vertex count and index count. Each 24-byte vertex carries three float coordinates in the source X, up, right basis, three signed normal bytes, the legacy radar response, linear RGB, heat response, roughness, metallic, slot and emitter tag. A little-endian uint32 index list follows. Unreal converts positions to centimetres and swaps the second and third coordinates. The colour alpha carries roughness. UV0 carries material class and metalness, UV1 and UV2 carry local coordinates, and UV3 retains the legacy responses.

`check.py` verifies file lengths, index ranges, triangle winding, normal lengths, anchor heights and principal dimensions. The optional Blender comparison bakes into a temporary directory and checks the results byte for byte.
