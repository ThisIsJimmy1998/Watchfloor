# The exercise the server hands the browser

`watchfloor.continuous.build_world(seed, epoch=None, load="standard")` compiles
one exercise. The local server (`GET /api/world`), the Streamlit host and the
standalone file all hand the same object to
`CA.views.continuous.render(root, world, api)`. The browser plays the watch
from it; the server never adjudicates.

## Payload (`view: "continuous"`)

| Field | Contents |
| --- | --- |
| `id`, `seed`, `epoch`, `duration`, `label` | Identity of the exercise. `duration` is 86,400 s. `epoch` is the UTC start of the exercise day: with no `epoch` argument, one of the `DAY_SPREAD` (7) days after the newest cached element epoch, drawn by the seed, and never a day on which an element set would go stale before the watch ends |
| `sectors` | Fiery Cross Reef, Scarborough Shoal, Yulin, Bashi Channel: position, defended ring, willingness to fire |
| `bases` | Airfields the aircraft fly from |
| `pirs` | Requirements: `id`, `key`, `question`, `priority`, `sector`, target `lat`/`lon`/`extent_m`, `issued` and `deadline` in seconds, `min_res`, `level`, and the hidden `variant`, `reading`, `truth`, `finding`. A requirement whose subject is under way (`moving`) also has `motion` (`top_kn`, and the `accuracy` a locating report is good to: `km`, `deg`, `kn`), `reports` (each `id`, `received`, `t`, `lat`, `lon`, `course`, `kn`, `source`; `t` is the time described and may be before the watch) and the hidden `track`: waypoints `t`, `lat`, `lon` from seven hours before the watch to its end, joined by great circles at steady speed. A fixed site has `moving: false`, `motion: null`, `reports: []`, `track: null`. `lat` and `lon` are always the named site |
| `assets` | Seven aircraft, the trainer's five first: `profiles` (sensor mode, ground sample distance, reach), `speed_kmh`, `cruise_alt_km`, `home`, `holding`, turnaround, susceptibility, `endurance_hours` (a number for an aircraft that must leave for fuel, otherwise null), and a starting `route`. A `close` profile has `orbit_km` (the radius flown round the target), `gsd` at `ref_km` of slant range (the range on that orbit) and `max_km`, the turret's farthest useful range; a `standoff` profile has `range_km` |
| `satellites` | Eight satellites: `sensor`, nadir `gsd`, `national`, vendor `bump_risk`, element `provenance`, and a `route` sampled every 60 s |
| `threats`, `asat`, `event_systems` | Air defences; laser and jammer sites, each with the watch's own `risk` for one pass at ideal geometry (`sentry.SITE_RISK` for lasers); the systems Red can add |
| `weather` | The seeded cloud field: pattern, flow, systems, noise seed, and the `box` it is drawn in |
| `white_events` | The White Cell's drawn events by period, with seeded candidate targets |
| `comms` | Reporting channels, their delays and the ways each can fail |
| `doctrine` | The Red commander's principles, stages, moves and sources |
| `narratives`, `briefing` | Text for outcomes, and the three briefing speakers |
| `meta` | `version`, `load`, `moving_targets` (whether the watch is played against the moving subjects' estimates; false in this build), period length, Red's budget, escalations, rules (minimum elevations, minimum sun), assumptions, orbit provenance, and the saved clock: `briefed`, `playback_time`, `playback_high_water`, `playback_rate` |

The payload includes the ground truth. The interface withholds it until the
outbrief. That is a rule of the game and not access control.

## Commands (`api.setValue`)

| Command | Effect |
| --- | --- |
| `{type: "continuous_briefed"}` | Records that the briefing has been seen |
| `{type: "checkpoint", t, high_water, rate, playing}` | Saves the clock. The high-water mark never moves back |
| `{type: "reset", seed, load}` | Compiles a new exercise. `load` is `standard` or `heavy` |

Any other command is refused. Orders to aircraft, exposures, worksheets and
reports are not commands: they are the browser's record.

## The browser's record

`frontend/src/game.js` keeps one log for each exercise in `localStorage`
(`watchfloor.sentry.v1.[id, seed, epoch]`): `orders`, `shots`, `reports`,
`escalations`, `fixes`. `simulate(world, log)` replays the day from it. A fix
is `{id, pir, shot, t, at, lat, lon}`: marked at `t` on the exposure `shot`,
it is the subject's position at the exposure's time `at`. A later record for
the same `shot` replaces it from its own `t`; one with `clear: true` withdraws
it. Fixes are read only when `meta.moving_targets` is true. The pixels of
each exposure are kept in IndexedDB (`watchfloor.imagery`) by shot id; if the
browser refuses storage they last for the session.

A save whose `meta.version` is not the current `VERSION` is refused and a new
watch is started. Change `VERSION` in `watchfloor/continuous.py` whenever the
payload's meaning changes. It became `sentry-2` in 3.2.0: the exercise day is
drawn by the seed, close orbits are tight wheels, and laser sites carry the
watch's own risk, so a 3.1 save describes a different exercise. It became
`sentry-3` when requirements began to carry tracks and locating reports. The
browser's record is keyed by the exercise's `id`, which is a hash of the
compiled scenario, so a record made against an earlier compilation is not
picked up either.

## Hosts

| Host | `api.local` | `api.fixed` | New exercise |
| --- | --- | --- | --- |
| `continuous_server.py` | true | absent | any seed, either load |
| Streamlit (`continuous_app.py`) | absent | absent | from the sidebar |
| Standalone file (`frontend/offline.js`) | true | true | replays the one exercise in the file |

## Test hooks

`window.CA.test` exposes `state()`, `game()`, `world()`, `seek(t)`, `play()`,
`pause()`, `setRate(r)`, `setView(name)`, `tab(name)`, `select(id)`, `skip()`,
`hold({passes, events})`, `openCamera(collector, pir)`,
`openRequirement(pir)`, `openExploit(shot)`, `openReport(pir)`,
`showOutbrief()` and `showSites(site)`. `frontend/tests/browser.mjs` uses them to reach a pass
without waiting for it.
