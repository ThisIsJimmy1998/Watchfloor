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
| `pirs` | Requirements: `id`, `key`, `question`, `priority`, `sector`, target `lat`/`lon`/`extent_m`, `issued` and `deadline` in seconds (the starters at 0, the rest at seeded minutes; the deadline is the LTIOV, which follows from `asks`, one of `movement`, `build-up`, `works`, and from the priority), `min_res`, `level`, and the hidden `variant`, `reading`, `truth`, `finding`. A requirement whose subject is under way (`moving`) also has `motion` (`top_kn`, and the `accuracy` a locating report is good to: `km`, `deg`, `kn`), `reports` (each `id`, `received`, `t`, `lat`, `lon`, `course`, `kn`, `source`; `t` is the time described and may be before the watch) and the hidden `track`: waypoints `t`, `lat`, `lon` from seven hours before the watch to its end, joined by great circles at steady speed, and `axis`, the base course its formation is laid along (null for a group that drifts). A fixed site has `moving: false`, `motion: null`, `reports: []`, `track: null`, `axis: null`. `lat` and `lon` are always the named site. Every requirement has `sorties`: the flying programme of its apron, empty unless real aircraft stand on it. A sortie is `n`, `slots` (the stands it empties), `taxi`, `off`, `on`, `in` (seconds: leaving the stands, starting the take-off run, touching down, back on the stands), and its patrol: `bearing` and `range_km` of the racetrack's centre from the reef, `leg_km`, `alt_m`, `kn` |
| `traffic` | Neutral shipping: each vessel `id`, `kind` (`bulk`, `tanker`, `roro`, `heavylift`, `survey`, `fishing`), `kn`, a `route` of waypoints `t`, `lat`, `lon` (it is in the world between the first and the last), and where the model needs them `L` (length), `tint`, `size`. Nothing in it relates a vessel to a requirement |
| `assets` | Seven aircraft, the trainer's five first: `sensors` (the sensing modes the aircraft carries, in the order the console steps through them: each `mode` of `EO`, `IR`, `SAR` or `ISAR`, `gsd`, `label`, `source`; a camera has `ref_km` and `max_km`, a radar `range_km`, `search` (its row of the search table) and where they apply `land_gsd` and `max_el`), `profiles` (the orbit, the `mode` it opens on and `night_mode`, with that sensor's ground sample distance and reach copied in), `speed_kmh`, `cruise_alt_km`, `home`, `holding`, turnaround, susceptibility, `endurance_hours` (a number for an aircraft that must leave for fuel, otherwise null), and a starting `route`. A `close` profile has `orbit_km` (the radius flown round the target), `gsd` at `ref_km` of slant range (the range on that orbit) and `max_km`, the turret's farthest useful range; a `standoff` profile has `range_km` |
| `satellites` | Eight satellites: `sensor`, nadir `gsd`, `sensors` (a list of one: no satellite here carries a camera and a radar), `national`, vendor `bump_risk`, element `provenance`, and a `route` sampled every 60 s |
| `threats`, `asat`, `event_systems` | Air defences; laser and jammer sites, each with the watch's own `risk` for one pass at ideal geometry (`sentry.SITE_RISK` for lasers); the systems Red can add |
| `weather` | The seeded cloud field: pattern, flow, systems, noise seed, and the `box` it is drawn in |
| `white_events` | The White Cell's drawn events in time order: `id`, `key`, `t` (the second it falls, on a minute), `duration`, `delay` and `shift` in seconds (how long its effect lasts; how late a backlog makes a picture; how much a moved brief takes off an LTIOV; 0 where the kind has none), `kind`, `title`, `text` with the blanks the browser fills (`{until}`, `{delay}`, `{deadline}`, `{latency}` and the thing acted on), `effect`, and seeded `candidates` to act on |
| `comms` | Reporting channels, each with `delay_hours` (6 for the courier) and the ways it can fail |
| `doctrine` | The Red commander's principles, stages, moves and sources |
| `narratives`, `briefing` | Text for outcomes, and the three briefing speakers |
| `meta` | `version`, `load`, `moving_targets` (whether the watch is played against the moving subjects' estimates; true), the figures the continuous clock goes by (below), `escalations`, rules (minimum elevations, minimum sun), assumptions, orbit provenance, and the saved clock: `briefed`, `playback_time`, `playback_high_water`, `playback_rate` |

The payload includes the ground truth. The interface withholds it until the
outbrief. That is a rule of the game and not access control.

## Commands (`api.setValue`)

| Command | Effect |
| --- | --- |
| `{type: "continuous_briefed"}` | Records that the briefing has been seen |
| `{type: "checkpoint", t, high_water, rate, playing}` | Saves the clock. The high-water mark never moves back. `rate` is kept as the nearest of the speeds the transport offers: 1, 10, 50, 100, 1000 |
| `{type: "restore", t, high_water, rate}` | The player has loaded a named save: the clock and the high-water mark become the save's, so here alone the high-water mark may move back. The watch is left held and briefed |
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
it. Fixes are read only when `meta.moving_targets` is true. An exposure of a
subject under way also records `ref`, the estimate (`lat`, `lon`) the sensor
was cued to when it was taken, and every exposure records `frame`, the name
of the frame its picture was drawn in. The exposure's `aim` and the measuring
tool's metres are east and south of `ref` (of the site, for a fixed
requirement), so a mark on the exposure is a place on the Earth, and the
desk draws the exposure again where it was taken whatever the estimate has
become since. An exposure without them is read as before. An exposure's `mode` is the
sensor it was taken through, which since `sentry-5` is the operator's choice
among those the collector carries; `addShot` refuses a mode the collector
does not carry. The choice itself is not logged: like the steering it is the
console's state for one sitting, and the log holds what was taken. The pixels of
each exposure are kept in IndexedDB (`watchfloor.imagery`) by shot id; if the
browser refuses storage they last for the session.

A save whose `meta.version` is not the current `VERSION` is refused and a new
watch is started. Change `VERSION` in `watchfloor/continuous.py` whenever the
payload's meaning changes. It became `sentry-2` in 3.2.0: the exercise day is
drawn by the seed, close orbits are tight wheels, and laser sites carry the
watch's own risk, so a 3.1 save describes a different exercise. It became
`sentry-3` when requirements began to carry tracks and locating reports, and
`sentry-4` when the watch began to be played against them, with neutral
shipping and sorties compiled into the exercise, and `sentry-5` when each
collector began to carry a list of sensors for its operator to choose among.
It became `sentry-6` when the periods went: the exercise carries times and
durations where it carried periods, so nothing made before can be replayed in
it. It became `sentry-7` when aircraft crews began to search: an aircraft on
station for a subject under way no longer flies what it flew. It became
`sentry-9` when two requirements began to be asked in two parts: the record then
names targets an earlier exercise did not have. (`sentry-8` is another change's.) The browser's record is keyed by the exercise's `id`, which is a hash of the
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
`showOutbrief()` and `showSites(site)`, and `saves` (`store`, `now()`, `save(name)`, `load(save)`,
`quick()`, `show()`, `pictures()`). `frontend/tests/browser.mjs` uses them to reach a pass
without waiting for it.

## Requirements in two parts

A requirement asked in two parts (`tracks.MIXED`, each key with its own switch)
is carried as its fixed site with `parts` beside it; every other requirement
has `parts: null`.

- `parts.fixed` and `parts.moving`: `id` and `name`, the words the worksheet
  and the desk use for each part.
- `parts.moving` also has `target` (the moving part's own name: the
  requirement's id and `b`), `title`, `extent_m`, `motion` (`top_kn`,
  `accuracy`, `company` and, where the number of vessels differs by variant,
  `words`), `report` (`reckoned` or `sighting`), `reports` (each with `kind`)
  and, hidden, `track` (null where nothing is there), `axis` and `leaves`
  (when a sortie puts to sea).
- `parts.shows`, hidden: for each part that has something to show, `reading`
  and `sure`.

In the watch the moving part is a target of its own: `simulate` puts it in
`sim.pirs` after its requirement, with `of` naming the requirement. `pirsAt`
gives requirements; `targetsAt` gives everything a sensor can be pointed at. In
the record an order, an exposure, a fix and a crew's contact report name the
target they were made against (`PIR-3` or `PIR-3b`); a report names the
requirement. An exposure of one target that also shows the other part carries
`also`, the share of that part's evidence in the frame.

A crew that has flown a circuit of its pattern with nothing held raises
`search_covered`, a notice like `crew_search`.

## An aircraft crew's search

`meta.crew` is what a crew goes by (compiled from `tracks.CREW`): `settle`
(seconds at the datum before a pattern begins), `examine` (`camera`, `radar`:
seconds to examine one candidate) and `examine_km`, `detect` and `company`
(for each of `turret`, `maritimeRadar`, `standoffRadar`, `radar`,
`tacticalRadar`: how close together returns must be to be worth examining, and
how close and how alike in course and speed to be vessels in company),
`camera` (`blind`, `night`), `contact_every`, `contact_km`, `disagree_km`,
`release_km`, `risk_margin`, `retry` and `lost`. A moving requirement's
`motion` has `company`, the number of vessels its reports speak of.

In the record, an order may carry `search: false` (the aircraft goes to the
estimate and its crew does not search), and an order with `crew` in place of
a requirement is a word to the crew of the aircraft named: `hold`, `datum`,
`search` or `reject`. `game.order(asset, pir, profile, t, {search: false})`
and `game.crew(asset, word, t)` write them; a word the crew cannot act on is
refused and not kept.

`simulate` adds to what it returns:

| Field | Meaning |
| --- | --- |
| `contacts` | The crews' contact reports: `id`, `pir`, `asset`, `t` (when sent), `at` (the time of the position; the same), `lat`, `lon`, `hold`, and `void` (the time from which it is withdrawn) once a wrong contact is given up |
| `holds` | Each contact held: `n`, `asset`, `pir`, `from`, `until`, `by` and `foundBy` (the sensor that examined and the sensor that found), `reports`, `end`, and the hidden `subject` and `key` (whether it was the subject; which vessels it was). The interface reads `holdAt(sim, asset, t)`, which gives neither |
| `searches` | Each pattern: `asset`, `pir`, `from`, `until`, `kind`, `axis`, `spacingKm`, `sensor`, `mode`, `sweepKm`, `frame` (the datum and the course and speed it moves on), `points` (kilometres along and across the axis), `reached` (when each was reached), `skipped`, `end`. `searchAt(sim, asset, t)` gives the points on the ground at a time |
| `rejections` | Candidates examined and passed over |
| `crew` | For each aircraft, its crew's state through the watch in words; `crewAt(sim, asset, t)` |

A requirement in `sim.pirs` whose subject is under way has `contacts` (its
own), and its `aim(t, asOf)` reads them: `estimate(reports, fixes, motion, t,
asOf, contacts, contactKm)`. A datum may now be of `kind` `contact`, with the
`asset` that sent it, and `by` may be `contacts`. Events of kind
`crew_search`, `crew_examine`, `crew_rejected`, `contact`, `contact_lost`,
`contact_released`, `search_exhausted`, `search_suspended` and
`search_stopped` carry `asset` and `pir`; `contact` always holds the clock.

## The continuous clock

The watch is one continuous 24 hours and the exercise has no `periods` and no
`period_seconds`. What it goes by is in `meta`, in hours unless said otherwise:

| Field | Meaning |
| --- | --- |
| `metoc_hours` | The hours at which METOC issues a forecast: `[0, 6, 12, 18]` |
| `extension_hours`, `extension_window_hours` | What an extension adds to an LTIOV (4), and how long before the LTIOV it can be asked for (3). It cannot carry the LTIOV past `duration` |
| `brief_leaves_hours` | When the Commander's brief moves forward, the requirement it takes must still have this long to run (3) |
| `decision_notice_hours` | J2 gives notice of the decision this long before it (6) |
| `commercial_latency_hours`, `surge_latency_hours` | Delivery of a commercial image (6), and under a vendor's priority offer (2). A satellite's own `latency_hours` is 0 for national tasking |
| `repair_hours`, `sat_disable_hours` | An aircraft in repair (12); a payload offline after an ordered interruption (12) |
| `posture`, `posture_hours` | OPFOR's willingness to fire as a multiple of each sector's own: the figures, and the hours between them (6). The browser takes the value at a time by going evenly from one figure to the next |
| `red_capacity` | How many measures the Red commander can have in force or in preparation at once (3) |
| `red` | His tempo: `review` and `first_review` (minutes between looks, and before the first), `stages` (`blind`, `deny`: the bands of hours in which he reaches each), `horizon` (how far ahead he plans against the public orbits), `lead` (how long before a requirement's issue its activity is under way), `again` (how long after a measure ends it is worth less against the same target), `interrupt_every`, `channel_rest`, `alert_after`, `alert_every`, `notice` (a band: how long a detection takes to reach him), `warning` (minutes needed to lay a site on a pass), and `measures`: for each measure a `ready` band and an `hours` band |

The browser draws every time inside a band with `roll(seed, label)`, so the
same exercise always has the same schedule. `simulate` keeps what lasts as
`effects`: `{kind, target, from, until}` with `kind` one of `ccd`, `denied`,
`closeDenied`, `satDown`, `downlink`, `comms`, `baseClosed`, `nmc`, `ped`,
`surge`, `recon`, `system`. `effectsAt(sim, t)` gives what is in force at a
time. `sim.red` is the Red commander's orders, one record each with the time
it was given, his stage and estimate, and the measure with `ordered`, `from`
and `until`; `sim.reviews` is how many times he looked; `sim.white` is the
White Cell's events as applied, with `at` and `until`.

The snapshot the Red commander is handed is in time form: `t`, `stage`, `end`,
`tempo` (the exercise's `meta.red`), `capacity`, `budget` (1 at a look) and
`seed`, with `observations` as before and three changes: an
`aircraft_detection` carries `t_detected`, an `own_history` row carries
`t_used` and `until`, and each measure still running is an `own_measure` with
`state` (`preparing` or `in force`), `from` and `until`. The trainer's form
(`turn`, `max_turn`, a budget for the turn, `turn_detected`, `turn_used`) is
still read by `red-commander.js`, by the same rules.

A save's `summary` has `left`, the seconds to the decision at the save's
latest time, where it had `period` and `periods`.

## Named saves

`frontend/src/saves.js`. A save is `{watchfloor_save: 1, id, name, saved_at, build, exercise: {id, seed, load,
epoch, title, version}, t, high_water, rate, summary, ui, log}`: the browser's record (`log`, whole, with any field
this build does not know), where the clock stood, and the interface. `exercise.id` is the world's `id` without its
`.watch.<token>` or `.offline.<run>` suffix, the fingerprint of seed, load, scenario and orbits; a save is loaded
only where it matches. Saves are kept one to a key in `localStorage` (`watchfloor.save.v1.<id>`), apart from the
record of the watch in progress. As text a save is `WATCHFLOOR-SAVE-1.<Z|J>.<base64url>.<check>` (deflated where
the browser can); as a file it is the JSON. Loading replaces the log, replays it, and sends `restore`. The
pictures are not in a save: `frontend/src/pictures.js` draws each exposure again from its record
(`viewOfShot` and the sensor renderer) when the library holds no picture for it, or holds the picture of another
exposure that had the same id on another line of the watch (each picture is marked with a hash of its record).
