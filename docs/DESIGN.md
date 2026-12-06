# Design notes

How Watchfloor is put together and why. The README covers installation, play and configuration.

## Principles

1. **The engine owns the facts.** Options, risks, rulings, evidence and scores come from `engine.py` and `scoring.py`, computed from the scenario file and seeded rolls. No model output changes a fact.
2. **The trainee decides first.** The trainee commits to a plan or a draft before Blue sees it. Blue asks questions built from the engine's list of weaknesses; it does not give answers. The engine's own reading of the evidence stays hidden until the outbrief.
3. **Both human gates fail closed.** Nothing is tasked without an approved plan and rationale. A turn cannot end while a requirement that is due has no decision.
4. **Red is firewalled by construction.** Red's toolbox is built only from `engine.red_snapshot`, a filtered view of what an adversary could observe. It holds no handle on the engine.
5. **Degradation is labelled.** If a model is unavailable, over its call budget or returns something the engine rejects, the role falls back to a scripted stand-in, the step is marked, and the reason is logged and shown.
6. **Everything is auditable and reproducible.** Every decision, model step and tool call goes to a hash-chained JSONL log. Identical scenario, seed and decisions reproduce identical outcomes.

## A turn

`PIR_ISSUE -> COVERAGE -> PLANNING -> APPROVAL -> RED_MOVE -> ADJUDICATION -> PRODUCT -> next turn`

The engine refuses any action taken out of phase. Steps with no decision in them advance by themselves. With **Hold after Red's move** switched on, an instructor can stop before adjudication and strike a Red action.

Each AI role runs a bounded loop of at most eight steps: the model calls tools, the engine executes them and returns results, and the model must finish with a `submit_*` tool whose arguments the engine validates. A rejected submission goes back as a tool error.

## Matching collectors to requirements

`Engine.match(option)` is the single rule behind the map outlines, the requirement-to-collector matrix, the board, Blue's tools and the CLI.

- A requirement asks for one level: **identify** (medium imagery), **classify** (high) or **target** (very high). `scenario.LEVEL_OF_RES`.
- **Optical imagery** supports the highest level its quality tier reaches (`Engine.level_of`).
- **Radar imagery (SAR)** supports identify only (`Engine.sar_identifies`): it meets an identify requirement at medium confidence, from size, outline and layout, and is red against classify and target requirements. Its findings for identify requirements come from the `SAR_ID` evidence cards in the scenario, including the cards for the hidden variants.
- **Surface-search radar** tracks contacts and supports no level. One pooled question (whether large shipping has left harbour) can be settled by any radar, because the card itself carries a reading.
- Colours: green meets the requirement with no weather or engagement risk; yellow meets it at some risk; red cannot meet it whatever the risk; grey is unavailable this turn.

The Triton offers two options against each requirement: stand-off surface-search radar, or a close look with its camera turret that flies inside the defences (`Engine.flight_profile`). They share one airframe.

## Evidence and reporting

Each successful collection produces one evidence item from the scenario's cards, with a confidence and its limitations. `Engine.evidence_state` works out what the held evidence supports: confirmed, not a threat or another threat need a source that identifies; without one the evidence supports only "consistent". A period-old archive image acts as a baseline that raises later radar or coarse looks one step, to medium at most.

`scoring.py` assesses every filed report version for defensibility and calibration, separately scores the trainee's first drafts, and re-adjudicates each turn against Red's recorded moves to offer alternative courses of action. Those alternatives are hindsight and are labelled as such.

## Orbits

See the README for sources, method and the weekly update. Implementation notes:

- `orbits.apply_orbits` returns a copy of the scenario whose satellite windows come from propagated geometry; the exercise start and each element set's provenance are stored in the scenario copy and logged, so windows are a pure function of recorded inputs.
- `orbits.update_cache` is the only writer of `data/tle_cache.json`. It writes atomically and records each run in `data/tle_status.json`.
- Tests point `orbits.CACHE` at `tests/data/tle_snapshot.json` so the weekly refresh cannot change test outcomes.
- With real orbits, one national optical pass can sweep several sectors within minutes, so a single interruption can fail several collections at once. A scripted schedule hides that single point of failure.

## Interface

- `app.py` is the Streamlit interface; `cli.py` is the terminal interface. Both call `Session` methods only.
- The browser views in `web/` (operations map, requirements board, asset reference, briefing, deadline clock) are plain JavaScript on a canvas, with no libraries, no build step and no network requests, so the app works offline. `web/CONTRACT.md` describes the payloads; `web/dev.html` renders the sample payloads stand-alone.
- The operations map is one workspace for planning and replay, with a flat theatre view and a globe. Aircraft are drawn as planform silhouettes; satellites carry a footprint of the ground they could image at that moment. The replay illustrates the engine's rulings: routes are straight lines at a nominal speed and the moment of an event within a turn is chosen for the animation.
- A sign-in leaves a 12-hour cookie holding a keyed hash of the passcode, never the passcode. `web/sync.js` asks for a fresh run after a dropped connection so the page never sits on a stale turn.

## Evaluation

`vignettes.py` defines ten reproducible situations (denied airspace, cloud with a radar alternative, a delayed downlink, a lost channel, deception, no national capacity, competing requirements, stale imagery, no defensible product, and a probe of the Red firewall). `evaluate.py` runs each with the roles in the loop and with a naive scripted baseline, and checks defensibility, calibration, determinism and firewall violations. The baseline is a scripted player, not a human; results with real trainees are still needed to validate the rubric.

## Computed models (version 2)

Three models replaced hand-set percentages. Each is small enough to check by hand, and each returns its working alongside its result so the interface can print it.

**Weather (`weather.py`).** `systems(seed, hours, extent)` lays out the synoptic features for the exercise; `density(wx, seed, lat, lon, t)` is the field (0 to 1) at any place and hour, as fractal value noise advected with the flow plus the features; `cloud_fraction` averages it over a target and maps it so that thin cloud counts for little; `cflos(n, elevation)` is the cloud-free line of sight. The map receives hourly frames on a half-degree grid (`frames`), one base-36 character a cell, and blends between them; texture is added in the browser but a cell is drawn severe exactly when the engine has it severe. Aircraft cameras use `Engine._cloud_air`: independent hourly looks.

**Engagement (`risk.py`).** `engagement(systems, station, willingness, susceptibility, alerts)` returns the combined probability and one entry per contributing system with every factor. The engine assembles the systems for a sector from its `defences`, the `mainland_threats` in reach and any system a White Cell event has added (`Engine.air_systems`). `dazzle(sites, target, sub, alt_km)` does the same for lasers from the pass geometry that `orbits.compute_passes` records (sub-satellite point and altitude at culmination).

**Events.** `Engine._draw_events` fixes, by seed, which event keys fall in which turn; `Engine._activate_event` resolves an event against the state when its turn opens (which aircraft is ready to abort, which requirement can move) and drops it if it has nothing to act on. An event's notice is written from the computed before and after, never from a template figure.

**Two scenario modes.** The file `data/scenario_scs.json` is the canonical fixed vignette used by the evaluation battery and many tests. `scenario.prepare_exercise(scn, seed)` turns it into a seeded exercise: draws the starting requirements from the pool, switches on the weather field, the computed risk model and the framework scoring (`meta.weather_model`, `meta.risk_model`, `meta.scoring`). The app and the CLI always prepare; a scenario without those meta keys keeps the earlier table-driven rules, so saved exercises from earlier versions still load and replay.

**Scoring (`scoring.py`).** `FRAMEWORK` lists the nine criteria with group, weight, the standard each comes from and how it is measured. `scorecard` computes them from the after-action review; `report.py` lays the result out on one page.

## The Red commander and the map (version 2.1)

**Doctrine (`doctrine.py`).** `PRINCIPLES`, `STAGES` and `MOVES` state the model. `estimate(snap)` reads only the snapshot the engine's firewall produced; `_candidates` turns each observation into scored moves (what it means, whether the sector holds the main effort, how far the stage favours that family of measure, a penalty for repeating last period's move); `decide` takes the best move on each line of effort, then the next best. `brief(snap)` is the same doctrine and estimate as text for the live model. The engine adds three kinds of observation in doctrine mode: `own_activity` (where Red has something to conceal, with Red's own view of its importance), `known_airfield`, and `base_recon` (what a UAS saw).

**Delayed orders.** `UAS_RECON`, `FIGHTER_CAP`, `SAM_REDEPLOY` and `SURFACE_PICKET` are stored in `s["red_orders"]` at adjudication and turned into that turn's events when the next turn opens, through the same activation path as White Cell events, so their notices carry the computed change in risk.

**Weather patterns.** `weather.PATTERNS` sets background cloud, wind speed and the number of travelling features for each pattern; `pattern_for(seed)` draws one. All noise layers are advected with the same wind, and the map interpolates between half-hourly frames along the wind (`wxTexture`).

**Reporting-path panel.** `drawCommsPanel` in `tacmap.js`. The channels are logical bearers between two fixed places, so they are drawn as status rows; `layers.comms` (the Routes switch) restores the geographic drawing and the inset.

**Ship profiles.** `SHIPS` in `tacmap.js` lists each hull as closed outlines in metres; the requirements board builds its SVG from the same table.

## The report (version 2.2)

`reportfmt.py` turns the analyst's entries and the engine's evidence into the message that is filed: `compose` builds the header and six paragraphs, `source_line` describes one source, `limitation_options` offers limits drawn from the cited evidence (never pre-selected), and `CERTAINTY` maps possible / probable / confirmed onto the low / medium / high confidence the engine scores. The form in `app.py` keeps the engine's fields exactly (decision, assessment, confidence, cited evidence, gaps, rationale), so scoring, Blue's challenge and saved exercises are unchanged; the composed text goes into the report record's `text`.

## Keeping the page still (version 2.2.1)

Streamlit redraws the page from the top on every interaction, and three of its habits made the page move: a custom view (map, board, briefing) is a frame that starts at zero height; an element that appears or disappears shifts, and so rebuilds, every element after it; and anything not yet redrawn is dimmed at once. The remedies live in `uikit.py` (`MOTION_CSS`, the page helper) and at the top of `app.py`:

- **A helper box at the top of every screen**, out of the flow, holding three things written once a run in a fixed order: the page helper (a constant script, so it loads once), the screen's style, and the scroll marker. Nothing in it is a placeholder: a placeholder is emptied at the start of each run, which removed and restored the screen's style and replayed its fade on every click.
- **The page helper** runs in the page itself. It remembers the height of each view (containers keyed `wff_…`, made by `frame_slot`) and holds that height open while the view's frame is rebuilt. It watches for a new token on the scroll marker, which the app writes just before the step bar so the scroll lands in the same frame as the new step; it moves the page only if the step bar is above the window or well down it, and stops watching when the user scrolls, clicks or types. During a change of step it marks the page so that the opening step's leftover elements stay hidden until redrawn.
- **Fixed slots** (`wfs_msgs`, `wfs_guide`) for notices and the guide: always present, no room when empty.
- **Clicks read at the top of the run.** A view's click is its frame's value, which is in the session before the script runs. `_view_value` reads it before anything is drawn, so the click is in the page that run draws. Buttons that only change step use `on_click`. Buttons that act on the engine still run the page twice (act, then draw); they show a status line while they work.
- **One option index per map.** `Engine.validate_plan(items, idx)` takes the index from a caller that checks many candidate plans against the same state.

All of this is presentation. If the helper cannot run (a browser that blocks it), the page behaves as it did before 2.2.1 and nothing else is affected. It was measured and filmed in Chromium only.

## The map box and the weather (version 2.2.3)

The theatre map is a fixed box of ground: the scenario's `extent` (the operating area) with a margin round it, `mapdata.map_frame(scn)`, sent to the map as `frame`. The margin is 3 degrees east and west and whatever keeps the box the shape of the area north and south, rounded to the weather grid; a scenario can give its own `map_frame`. Version 2.2.2 instead drew the weather over the whole globe; that was withdrawn, and nothing of it remains.

In `tacmap.js`, `S.box` is the box and `S.ext` the area. `fitK` scales the box to fill the canvas at zoom 1, but never so far that the area (and half a degree round it) is cut; `clampView` keeps zoom at 1 or more and the centre where the view stays inside the box; `layout` makes the canvas no taller than the box at that scale. Anything outside the box (only possible on a canvas far from the box's shape) is painted out.

`weather.frames(wx, seed, box, t0, t1)` gives the field on a grid over the box, so `wxTexture` runs to the edges of the theatre map with no fade and works out only the part in view. `wxGlobe` reads the same grid for each screen point of the sphere and fades the picture over the last 2.5 cells, because on the globe the box has an edge in view.

The engine never sees the box. `weather.systems()` still lays the exercise's features out for the `extent`, and `density` is read point by point, so scores, replays and saved exercises are unchanged.
