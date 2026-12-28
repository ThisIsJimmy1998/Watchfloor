# Watch rules for JavaScriptCore

The native application creates one context per watch and loads the checked-in
`Content/Rules/watch.js`. The script runs locally. Unreal owns graphics and persistence.

Run `node --test test/*.test.mjs` from this directory to check the supplied script. The tests need Node.js and the original Git history including `4242bba` and `98f2c95`. They run offline without installing npm packages.

After changing the rules or bridge, rebuild `Content/Rules/watch.js` before running the tests or opening the game. The Mac build scripts use the checked-in bundle directly. From this directory run `npm install --no-package-lock` followed by `npm run build`. For an offline rebuild with an existing esbuild 0.27.7 executable, set `ESBUILD` to its path and run `node build.mjs`.

The parity suite compares unchanged simulation dependencies with `4242bba`.
Version 2.3 changes `game.js`, `reporting.js` and `scoring.js` and adds `worksheets.js`.
Each revised finding records the last sequence number at edit time. Reports use only
versions available at filing, including when a later edit shares the same second.
For older watches that kept only the final worksheet, explicit observations can
be recovered from the filed message as of its filing time. Earlier edits and their
exact timestamps cannot be reconstructed. Reading a watch leaves its log intact.

## Red and White

Open a new watch with a positive integer `commandSeed` separate from the world seed. This sets `log.command` to 1. If a save is supplied, only the saved settings apply. Omit the command seed for pre-2.6 fixtures. The simulation stays synchronous. The native host alone contacts a provider.

The host queries `agentNext` with the displayed time `t` and the furthest time reached `high`. Clamp advancement to `next`, passing it as the manual or automatic cue `limit`. A negative value means there is no pending decision. If `due` is true, send only the prompt to the provider. Keep the ticket ID and clock values local. Use the returned `field` to validate the reply before submitting `agentCommit` with the same ID and clock values.

- For `command`, supply `decision` with a listed plan and an array called `orders` of one or two choice IDs. Both orders must be compatible and affordable. Each resolves to a game action, target and provenance. A hold without another available action stays local.
- For `ruling`, supply `decision` with the option ID in `ruling` and one short sentence in `reason`. White can pick a legal outcome. Only the engine supplies times, resources and effects.
- For an unavailable or invalid response, send `fallback:true`. Stale tickets have no effect. Query again at the same instant before advancing, even after a successful commit. Red and White may both have business at that time.
- Earlier watches accept the legacy `choice` and `message` fields. With a disconnected provider, omit both operations. The local controllers use the watch state and seed.

Tests in `test/command-day.mjs` and `test/agent-day.mjs` accept the generated Standard42 and Heavy14 JSON paths. They use local replies and compare complete replays of the shipped bundle, including the event log, orders, score and outbrief. Run `node test/command-effects.mjs` to exercise deployment effects on Standard42. Use `test/command-variation.mjs` with the same two exercise paths to repeat the 288-watch local comparison.

## Sensor adapter

The adapter projects evidence with the native camera geometry, samples cloud cover
and supplies scene descriptors to Unreal. Descriptor coordinates and pan are metres
east and south from the sensor cue. Aircraft share one oblique view across EO, IR,
SAR and ISAR. Each band retains its own resolution, range and steering limits.
New airborne radar exposures carry `projection: "oblique"`. Older radar exposures
retain their recorded `radarTrack` or default to north-up. Satellites remain north-up.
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
- `redOrders`, `debriefReplay` and `outbrief` are available at watch close. The replay index
  merges recorded events, trajectories and report receipts without advancing the watch.

- `radio` returns the original airfield calls, captions and clip offsets. Subscriber state is local to this runtime. The decision log does not contain playback preferences.

### Viewing a watch

Use `read` to sample a collector. The same time and course history drive scene traffic and the evidence camera. The free camera may be steered inside its original limits. The orbital preview uses the scheduled pass before and after the collection window and keeps the shutter closed. The one-minute departure view follows a common course at each field. None of these views adds a decision. Changing the selected aircraft can expose an eligible intercept through the existing live intercept check.

Run `node Tests/traffic.mjs --bundle --generated` from the project root after generating the test watches. The native build also runs the bundled rules through Apple JavaScriptCore in `Tests/check.sh`.
