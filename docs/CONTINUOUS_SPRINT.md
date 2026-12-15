# Continuous operations delivery notes

## Player experience

**Coral Horizon is an unvalidated photography game. It provides no military or
operational instruction.** The default mode follows a replayable 24-hour day.
The separate turn trainer remains available at `?mode=trainer`.

- **Play briefing** plays three local narration clips. Portraits blink,
  shift their gaze and respond to the speech. The browser can fall back
  to synthesized speech.
- Five unmanned Blue camera aircraft start parked at three airfields without
  coverage or pictures. Eight satellite cameras move automatically.
  Open **Task aircraft**, select **Choose PIR** beside a parked aircraft,
  then select an open photo requirement (PIR) on the globe or in the list
  to launch. Clicking a parked aircraft skips the first step.
- Select an airborne aircraft label to watch the trip. At the latest point
  in playback, use **Assign** in the feed to switch to another open PIR.
  On arrival, visible assigned subjects appear first, then other service
  boats before unrelated freighters.
- The globe shows up to ten contact symbols and keeps their numbers
  across gaps. Open a camera for a detailed view.
- **Blue hangar.** Select **Hangar** to browse the original roster artwork.
  Five active labels share three designs. Two additional concepts are available
  for preview only. See the [gallery controls](CINEMATIC.md#blue-hangar).
- Photograph rescue, research, survey, support, floating transfer and
  container vessels. The album counts distinct vessel and aircraft types.
  Shore scenes include a steel shipyard with a hull under repair.
  Drag to frame, toggle the grid with `G`, zoom to at least 1.5× and press
  `Space` to take a photo. The shutter saves the crop and pauses playback.
  Zoom the still to 1.5× to inspect scene details such as cargo on deck
  or scaffolding around the hull. The aircraft question uses the direction
  the main aircraft faces in the photo. Near a diagonal, either adjacent
  frame edge is accepted.
  **Compare** lets you choose an earlier picture and drag a divider across
  both frames. EO and SAR are stylized visual filters.
- Red responds to the player's actions. Check **OPFOR** for ongoing
  interruptions, return times and recent events. Wait for the feed to return or
  choose **Switch cameras** to keep working on another feed.
- Open **Photo roll** to browse your ten most recent pictures.
  Select a thumbnail to see the full frame and choose **Save JPEG** to keep
  the original. Check the photo album in **Review** for progress on four goals.
  Rewinding hides pictures and answers from later in the day.
- **Storage.** The browser keeps the ten most recent JPEGs in IndexedDB and up to
  200 distinct assessments by game time plus drone assignments in local storage.
  Each exercise uses its ID, seed and epoch. Failed writes fall back to memory.
- **Reports.** The offline HTML report includes assessments and in-memory notes
  through the selected time. Streamlit's JSON player ledger uses the last server
  checkpoint and omits browser-only records. Both exclude hidden Red decisions.

## Work packages and acceptance

| Work package | Delivered behavior | Acceptance evidence |
| --- | --- | --- |
| World presentation | Three.js Earth, atmosphere, cloud layers, day/night lighting, moving assets, selectable cameras and a cinematic briefing | Browser smoke checks and renderer diagnostics; bundled local textures and JavaScript |
| Time and orbits | Absolute 24-hour clock, pause, acceleration, reverse playback, pinned public TLEs and SGP4 tracks | Deterministic replay, full-day route coverage, orbit provenance and independent propagation tests |
| Red and White | 14 scenario requirements and four coastal assignments, a local Red opponent and White Cell notices | Red decision, history, replay, effect and reference tests |
| Photography | Three fictional coastal scenes, travel, adjustable cameras, JPEG roll, PNG prints and a comparison view | Autopilot, framing, weather, film roll, assessment and photo evidence tests |
| Server records | Preserved results and delivery times | Delivery, evidence acceptance and ledger integrity tests |
| Local application | Loopback server on port 8765, isolated browser sessions, atomic saves and playback checkpoints | Local server tests cover sessions, persistence, command validation and access restrictions |
| Regression review | Requirement statuses, White priority changes, no pre-delivery result labels, clear scripted-agent status | Python engine tests and browser timeline tests |

## Running the increment

```bash
.venv/bin/python -m watchfloor.continuous_server --port 8765
```

Open `http://127.0.0.1:8765`. The continuous server binds only to loopback and
persists exercises under `runs/continuous/`. If `APP_PASSCODE` is configured, it
refuses to start; use the existing authenticated Streamlit application rather
than bypassing that setting. No model key is needed or used by continuous actors.

## Photo evidence and replay

All 20 assignments can earn photo credit. The browser adapts 14 scenario
questions in [photo-assignments.js](../frontend/src/photo-assignments.js)
and adds six assignments across five shore scenes in
[coastal-stories.js](../frontend/src/coastal-stories.js). The last two
scenes, a surface-to-air missile battery and a laser dazzler site, are
built in [defence-sites.js](../frontend/src/defence-sites.js).

Check the assignment’s subject, time window, filter (EO color or SAR
monochrome) and minimum clarity. Framing, zoom and
fictional weather affect clarity. Drone photos count toward the assignment
active at the shutter, even if you switch assignments while paused. Satellite
photos can earn credit for matching assignments automatically after review.

PIR-05 and PIR-18 each need a qualifying photo in two separate windows. Only
the clearest shot in each window counts. For other assignments, retakes of
the same subject from the same camera at the same time count once.
**Requirements** and **Review** show credit at the photo’s game time.

These results derive from saved assessments, independently of the ten-photo
roll. Earlier artwork can change which answers fit a photo. In that case
the browser keeps the original assessment and disables new questions for
that frame. The player can still view and download a retained JPEG.
The server ledger stays unchanged. The shared server contract is in
[CONTINUOUS_CONTRACT.md](CONTINUOUS_CONTRACT.md).

## Factual boundaries and retained legacy features

- Satellite paths replay a fixed exercise day. The game excludes invalid,
  missing or stale elements. It has no live position feed.
- Ships, aircraft, cargo, staging sites, decisions, weather and camera effects
  are fictional. The [scenario actors](CONTINUOUS_AGENTS.md) generate traffic
  and White Cell events. The [browser opponent](../frontend/src/red-player.js)
  responds to activity in the photo game and records its choices for replay.
  These systems run locally without a language model.
- Fog of war applies to the player interface only. The browser still receives
  hidden routes and events. The coverage circles and clarity scores are game
  rules independent of the server's collection checks.
- Historical Blue Marble textures, moving clouds and UTC lighting give
  way to a chart at close zoom. Ships and shore sites use separate 3D
  artwork with simulated weather and grain. These images are fictional.
- Continuous motion is speed-bounded and replayable; fuel, collision avoidance,
  hydrodynamics and air-traffic clearance are not operational simulations.
- Collections produce rule-based evidence and confidence estimates. They never
  contact spacecraft operators or establish real activity.
- The legacy trainer retains its turn gates, live-model roles, formal report
  writing, communications model, doctrine model and scored outbrief. Those systems
  have not been silently represented as features of the continuous mode.

## Orbital display check

Run `.venv/bin/python scripts/verify_display_orbits.py` offline from the
repository root. The bundled replay starts on 15 December 2026 at 00:00 UTC.
The check validates the pinned snapshot, source metadata, element epochs,
checksums and fingerprints. It compares exported latitude, longitude and
height against a separate batched Skyfield / SGP4 calculation using WGS84
and the same inputs. The eight tracks contain 11,528 samples at 60-second
intervals, including both endpoints of the day.

The command prints aggregate counts and maximum errors and exits nonzero
on a mismatch. It verifies export rounding. Real-world accuracy remains
untested. The regression uses a separate frozen November fixture.

## Game verification

Run these checks from the repository root. With the local server running,
compare the served page, JavaScript and CSS with this checkout and check
the camera roster and Red contacts in a fresh in-memory game.

```bash
.venv/bin/python scripts/verify_local.py http://127.0.0.1:8765
```

**Use `--live-world` only with a disposable server and a separate `--data-dir`.**
It checks the served roster by requesting `/api/world` without a session cookie.
Each such request creates a new save.

For a standalone export, pass one or more HTML files to the photo check.

```bash
node scripts/verify-photo-game.mjs _site/index.html
```

The check reads the game data from each file and runs the local source
against it. It tests all 20 assignments independently, including each
required window and the final credit count. Each assignment gets a fresh watch.
Rendering and full-day playthroughs need separate checks.

## Verification commands

```bash
.venv/bin/python -m pytest -q tests/test_continuous.py tests/test_continuous_agents.py
.venv/bin/python -m pytest -q tests/test_continuous_server.py tests/test_display_orbits.py
npm test
npm run build
```

Server integration tests require permission to bind a local port. A sandbox
`PermissionError` at socket setup is an environment restriction, not a passing
server check. Browser visual checks and application launch should be reported
separately from deterministic engine tests. GitHub coordination and review status
belong to the actual branch/PR; these notes do not imply a remote PR was opened.
