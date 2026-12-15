# Continuous operations integration contract

The new default experience is a continuous, fictional 24-hour exercise. The existing
turn trainer remains available for saved sessions. Python owns scenario facts and
the event ledger; the browser interpolates and presents the immutable timeline.

## Payload (view: continuous)

- `id`, `seed`, `epoch` (ISO UTC), `duration` (86400 seconds), `label`.
- `assets`: `{id,name,kind,side,description,sensor?,route:[{t,lat,lon,alt}],color?}`.
  `kind` is ship, aircraft, transport, satellite, ground, or logistics; `side` is red,
  blue, or neutral. Positions use degrees and altitude in kilometres. Routes span
  the full timeline and are ordered by time. Fictional movement is labelled.
- `satellites`: `{id,name,kind:'satellite',side:'blue',sensor,route,provenance}`.
  Provenance includes NORAD catalogue number, element epoch, age days, source,
  status and fingerprint. Only validated SGP4 samples may appear here.
- `events`: `{id,t,kind,side,title,detail,asset?,pir?,severity?,end?,effects?}`;
  deterministic, sorted, unique IDs. No browser-generated adjudication.
- `pirs`: `{id,title,question,priority,lat,lon,issued,deadline,category}`.
- `weather`: `{id,name,lat,lon,radius_km,intensity,alt,velocity_lon,velocity_lat}`;
  synthetic systems positioned from t=0 using velocity in degrees/hour.
- `briefing`: `{title,subtitle,chapters:[{eyebrow,title,body}]}`.
- `meta`: provenance, assumptions, agent status, metrics.
- `collections`: optional immutable collection jobs/results.

`watchfloor.continuous.build_world(seed=42, epoch=None) -> dict` constructs payload.
`snapshot(world,t) -> dict` reconstructs state; `issue_collection(world,command) -> dict`
validates a fictional task and returns a new world. Commands carry `t`, `asset`,
`pir`, `nonce`. Rewind is read-only: commands are allowed only at latest committed
time; reject attempts to overwrite past outcomes. Browser progress alone is not a
server mutation. Agent outputs and collection outcomes must be repeatable.

## Renderer contract

`frontend/src/world.js` exports `createWorld(container, payload, callbacks)` returning:
`{update(t, options), resize(), setView(name), focus(assetId), destroy(), diagnostics()}`.
`options` includes `weather`, `orbits`, `labels`, `trails`, `cinematic`, `quality`.
`callbacks.onSelect(id)` handles selection; `callbacks.onStatus(text)` handles loading
or WebGL errors. Named views: theatre, globe, orbital, surface. Renderer owns its
canvas and pointer input; main.js owns the RAF, simulation clock and interface.
Root owns npm dependencies and build; renderer uses local `three` imports.

## Ownership and acceptance

- World renderer: world.js and asset geometry helpers; realistic Earth texture,
  lighting, atmosphere, clouds, day/night, trails, picking, camera transitions.
- Engine: continuous.py, continuous orbit export, tests/test_continuous.py.
- Red/White: continuous_agents.py, data/continuous_scenario.json, agent tests.
- Integration: main.js, styles, build, app routing, briefing, documentation, CI.

Every implementation must work without a model key. Scripted roles are labelled;
fictional entities must not be represented as observed real-world deployments.
All assets and dependencies ship locally; runtime CDN calls are unnecessary.
