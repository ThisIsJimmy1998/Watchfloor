# Watchfloor on Apple silicon

The local build includes the original interface in a WebKit window, the game service, all tracked web assets and a cooked Unreal Shipping camera. The target is an Apple silicon Mac with macOS 14 or later. Players can drag Watchfloor from the disk image to Applications. The build uses local ad hoc signatures. Public distribution still needs Developer ID signing and notarization.

Run one player at a time. Both the original Terminal launcher and the installed app use port 8876 on the loopback interface. Quit the app with Command-Q, or stop the original launcher with Control-C in its Terminal window, before opening the other player.

The standalone window has its own WebKit storage. Its service writes saves under `~/Library/Application Support/Watchfloor/Saves` and startup messages to `~/Library/Application Support/Watchfloor/Launch.log`. The older browser player keeps its existing data. An app update does not require replacing either save directory.

## Build on a development Mac

Use an arm64 Python 3.13, Node with npm, Xcode and Unreal Engine 5.9. Set `UE_ROOT` and `DEVELOPER_DIR` if needed. Run these commands at the repository root. Stage outside cloud-synced folders because Finder metadata can invalidate a bundle's strict signature check.

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install -r macos/requirements.txt
npm ci
npm run build
npm test
macos/camera.sh
macos/window.sh
macos/server.sh
export WATCHFLOOR_STAGE="$(mktemp -d /private/tmp/WatchfloorMac.XXXXXXXX)"
.venv/bin/python macos/assemble.py
macos/disk-image.sh
```

The service build checks creation of an offline watch. Assembly verifies that the web bundle matches the source fingerprint and packages only tracked web files. The default output is `work/Watchfloor Mac.dmg`. Supply a new output path to the disk image script if a previous disk image already exists.

## Check a local build

Close any running player before testing the bundled camera. The smoke test uses temporary saves, a private browser session and an ephemeral port. Check for the UI readiness message in the output.

```sh
"$WATCHFLOOR_STAGE/install/Watchfloor.app/Contents/MacOS/Watchfloor" --smoke-test
```

For the three terrain checks, start a separate local service with `.venv/bin/python -m watchfloor.continuous_server --port 18877 --data-dir work/qa-saves`. In a second shell run the following with a Playwright Chromium installation, or set `WATCHFLOOR_CHROME` to a Chromium executable.

```sh
export WATCHFLOOR_URL=http://127.0.0.1:18877/
export WATCHFLOOR_GPU=1
node frontend/tests/survey-pause.browser.mjs
node frontend/tests/survey-flight.browser.mjs
node frontend/tests/terrain-depth.browser.mjs
```

The depth test compares the same 640 × 360 range image before and after texture loading and eviction. The pause test holds surface imagery until the camera stops with the fixed terrain already visible. It checks that the view fills in and then stops repainting. The flight test replays the RQ-170 climb from Basa, expands the lens from 14° to 42° and pans east. The survey must remain visible throughout the turn. Frame timing is diagnostic and varies with hardware and load.

## Check the airfield scenery

The Blender files and their export scripts live under `Art`. For example, run `blender -b -t 2 --python-exit-code 1 -P Art/BasaShelter/build.py -- --bake` from the repository root to export the existing shelter model, then `npm run build` to update the web bundle. The game sends the indexed mesh to the packaged camera at runtime. Keep the web bundle and Mac camera configuration together when updating a player.

For a repeatable check, use the RQ-170 01 on the ground at Basa, 51 seconds into a watch. Set pitch to +0.4°, then compare yaw 171° at a 20° lens and 172° at an 11° lens. Check the curved roof and inset door. Switch to Andersen, then Bautista, then back to Basa. Repeat the sequence to exercise scene cleanup. The Mac configuration keeps parallel rendering enabled and finishes render graph cleanup before releasing scene data. Test the cooked app as well as the editor on scene changes.
