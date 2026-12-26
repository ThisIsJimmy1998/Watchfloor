# Watch rules for JavaScriptCore

The native application creates one context per watch and loads the checked-in
`Content/Rules/watch.js`. The script runs locally. Unreal owns graphics and persistence.

From this directory use `npm install`, `npm run build`, and `npm test`. The build also accepts
`ESBUILD` pointing to a local esbuild 0.27.7 executable. Tests require Node and access to
git commit `4242bba`. No npm installation is needed to run the tests on the checked-in script.

The simulation, reporting and scoring dependency closure under `src/` is preserved byte
for byte from that commit. The adapter computes the original detector geometry on the
CPU, samples the original cloud and evidence model, and supplies scene descriptors to
Unreal. Descriptor coordinates and pan are metres east and south from the sensor cue.
The native launch feed closes 60 seconds after lift. The underlying physical climb and
flight schedule are unchanged.

## Calling the bridge

`watchRequest(JSON.stringify(request))` returns a JSON string with `ok` and, on failure,
`why`. Use the original generated world with its own decision log. The host saves time,
the latest time reached and the world identity alongside the log. All times are watch seconds.

- `picture` projects known exercise sites, effects, METOC, orbit trails, sensor reach and risk estimates into the native chart. Set `details` to include per-site display state and profile comparisons.
- `cue` advances or dismisses a watch alert. Manual and automatic event selection use the original eligibility, ordering and filters. A save includes the state needed to resume those filters.
- `open` takes `world`, optional `save`, and the same selection fields as `read`.
- `read` accepts `t, asset, pir, mode, pan, field, width, height, plan, eventLimit`.
  Only enable `detectIntercept` while the player watches an aircraft live. It may
  record a challenge. Otherwise the read is safe for scrubbing.
- `action` takes `action` and ordered `args`. See the switch in bridge.js for
  commands and test/parity.test.mjs for the complete exposure and report workflow.
- `save` returns the version 1 decision log under `save`. The world stays separate.
- `brief`, `events`, `search`, `fixes`, `shot`, `worksheet`, `draft`, `report`, `grade`
  and `assess` request details outside the regular refresh loop.

- `radio` returns the original airfield calls, captions and clip offsets. Subscriber state is local to this runtime. The decision log does not contain playback preferences.

### Viewing a watch

Use `read` to sample a collector. The same time and course history drive scene traffic and the evidence camera. The free camera may be steered inside its original limits. The orbital preview uses the scheduled pass before and after the collection window and keeps the shutter closed. The one-minute departure view follows a common course at each field. None of these views adds a decision. Changing the selected aircraft can expose an eligible intercept through the existing live intercept check.

Run `node Tests/traffic.mjs --bundle --generated` from the project root after generating the test watches. The native build also runs the bundled rules through Apple JavaScriptCore in `Tests/check.sh`.
