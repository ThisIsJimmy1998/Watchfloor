# Browser views: contract

Two views run inside one Streamlit custom-component iframe (`index.html`). Each is a single plain
JavaScript file with **no build step, no libraries and no network requests** (the app must work
offline; nothing may be fetched from a CDN, no web fonts, no images by URL).

```
web/index.html     Streamlit bootstrap (do not edit)
web/dev.html       stand-alone harness (do not edit):  dev.html?sample=samples/<file>.json
web/geo.js         window.CA_GEO = { land50: [ring, ...], coast110: [line, ...] }   (do not edit)
                   ring / line = [[lon, lat], ...]. land50 = closed land polygons near the theatre
                   (fill them); coast110 = global coastlines at low detail (stroke them on the globe).
web/tacmap.js      registers  window.CA.views.tacmap
web/briefing.js    registers  window.CA.views.briefing
web/samples/*.json real payloads produced by the Python side
```

## View interface

```js
window.CA = window.CA || {}; CA.views = CA.views || {};
CA.views.<name> = { render: function (root, payload, api) { ... } };
```

* `render` is called **every time Streamlit reruns the page**, usually with an identical payload.
  It must be idempotent: build the DOM once, keep state on a module-level object, and on later calls
  only apply what changed. Never restart an animation or reset the camera, the scrubber or the
  typewriter because `render` was called again. Treat `payload.id` (tacmap) as the identity of the
  scene: same id means "same scene, refresh the details"; a new id means "new scene, reset".
* `api.setValue(obj)` sends a JSON object to Python and triggers a rerun. Always include a fresh
  `nonce` (e.g. `Date.now() + Math.random()`) so two identical clicks are distinguishable.
* `api.setHeight(px)` sizes the iframe. Call it after layout and whenever the height changes
  (also on window resize). The iframe is as wide as its Streamlit column: design for 700 to 1400 px
  and do not overflow horizontally at 700.
* The page background is dark (`#0e1117`), text `#e6edf3`, accent `#4fc3f7`. Use system fonts.
* Python is the only authority. The views draw and animate what they are given. They never decide
  a result, never compute a risk and never invent an event.

## Values sent to Python

| View | When | Value |
|---|---|---|
| tacmap, plan mode | the trainee clicks an option icon | `{type:"toggle", key:"<option key>", nonce}` |
| briefing | the trainee finishes or skips the briefing | `{type:"briefing_done", skipped:<bool>, nonce}` |

## Test hooks (required; the Python end-to-end test drives the views through these)

```js
window.CA.test = {
  view: "tacmap" | "briefing",
  // tacmap
  optionXY(key)  -> {x, y} | null   // client coordinates of an option icon's centre, for a real mouse click
  state()        -> {mode, turnIndex, t, playing, projection, selected:[keys], done:<bool>}
  seek(seconds)                      // replay: jump within the current turn
  play(), pause(), setProjection("theatre" | "globe")
  // briefing
  state()        -> {index, total, typing:<bool>, done:<bool>}
  next(), skip()
};
```

## Version 4 payload changes (tacmap)

Everything below is already in the sample payloads in `samples/`. Fields not listed are unchanged.
Removed: `slots`, `national_left`, option `crewed`, the `mpa` icon, the `intercepted` event, aircraft status `down`.

### Both modes
* `satellites[]` adds `access_km` (radius on the ground within which the satellite can image: its **coverage
  footprint**), `swath_km` (width of the strip it images), `commercial` (bool), `state`
  (`ready | retask | checkout`), `state_text`, `ready_turn`.
* `bases[]` adds `reach` (sector ids its Reapers can reach). `bases[].aircraft[]`: `status` is now one of
  `ready | turnaround | repair | relocating | lost`, with `status_text` and `ready_turn` (int or null).
* `sectors[].features[]` adds `state`: `suspected | confirmed | benign | other`. In replay a feature may carry
  `reveal: {t, state, label}`: draw it as `suspected` with its `label` until turn-time `t`, then switch to
  `reveal.state` and `reveal.label` (a short "identified" flourish at `t` is welcome).
* `comms_net: {nodes[], links[], fx[]}`
  * `nodes[]`: `{id, kind: "cell" | "hq" | "ground_station", name, lat, lon, offmap?}`
  * `links[]`: `{channel, name, kind: "cable" | "satcom" | "courier", path: [[lat, lon], ...], relay?: {name, lat, lon},
    delay, up: bool, down_from: seconds | null}`. In plan mode a link is down for the whole turn when `up` is false.
    In replay it is up until `down_from` and down afterwards (`down_from: 0` = down all turn; `null` = up all turn).
  * `fx[]`: `{channel, cause, fx: "cut" | "jam" | "cyber" | "spoof" | "closure", lat, lon, label, title, t0, restore}`:
    the place and kind of the disruption; active from `t0` to the end of the turn (plan mode: always active).

### Plan mode
* `ready_assets` (int) replaces `slots`. There is **no cap** on the number of taskings; show "Plan: N taskings".
* `options[].kind` is `sat | air | archive`. An `archive` option (icon `archive`) is an off-the-shelf commercial
  image of a sector: it has no pass time (`tsec` null) and no base. `options[]` adds `commercial`, `identifies`
  (this collector can tell WHAT is there), `bump_risk`.

### Replay mode (per turn)
* `fx[]`: interference with a satellite: `{kind: "dazzle" | "jam" | "uplink_jam" | "downlink_jam" | "camouflage",
  t0, t1, lat, lon, sat, label}`. `lat/lon` is where it happens on the ground (the target, or the ground station
  for `downlink_jam`); `sat` is the satellite affected.
* `passes[]` adds `fx` (same vocabulary, or `bumped`, or null), `commercial`, `arrives` (turn), and
  `kind: "collect" | "clouded" | "jammed" | "bumped" | "archive"`. A pass with `archive: true` is an archive image:
  it is not tied to a satellite position.
* `sorties[]`: `cause` may be `DAMAGED` (with `damaged_after` seconds: hit, then flies home slowly, trailing smoke)
  as well as `ENGAGED` / `DENIAL`. A sortie with `ferry: true` is an aircraft re-basing (`base` -> `to_base`, no
  sector, no collection); events `launch` then `landed`. New event kinds: `damaged`, `landed`.
* `reports[]`: `{pir, channel, t, ok, late, arrives, text}`: a report the trainee sent over a channel at time `t`.
* `summary` adds `damaged[]`, `moved[]`, `reports_failed`.

## Version 5 payload changes (tacmap): Guam on the map, Hawaii in an inset

The samples in `samples/tacmap_*.json` are regenerated and already carry all of this.

* In a current exercise nothing is "off map": `bases[].offmap` is false and no node has `offmap`, so no
  "↗ off map" suffix and no edge-pinned arrow are drawn. BUT exercises saved by earlier versions still send
  their own older payload: `offmap: true` on a base and on the `hq` node, the old narrow `extent`, no
  `insets`, no `to_inset`, no `launched_ahead`, the `mpa` (P-8) icon and the `intercepted` event. Those must
  keep drawing exactly as they do today (edge-pinned with the arrow). Samples `tacmap_plan_legacy.json` and
  `tacmap_replay_legacy.json` are real payloads from such saves; `tacmap_replay_t4.json` is older still.
* `frame` (version 2.2.3): `{lon: [w, e], lat: [s, n]}`, the box of ground the theatre map shows and the
  weather grid covers: `extent` with a margin round it. The view cannot leave it. Absent in older payloads,
  where the box is the `extent`.
* `extent` is wider: `{lon: [107.0, 147.5], lat: [5.5, 24.5]}`. The operating area is the western third; **Anvil
  Main (Guam)** sits at 13.57 N, 144.90 E near the eastern edge with open ocean between. `geo.js` now includes
  Guam, the Marianas, Palau, Yap and the Hawaiian islands in `land50`.
* `insets[]` (top level, both modes): `{id, title, lon: [w, e], lat: [s, n]}`. One inset, `hawaii`
  (lon -160.6..-154.4, lat 18.6..22.5). Draw it as a small framed map-within-the-map with its own scale,
  showing the islands from `CA_GEO.land50`, its `title`, and any node whose `inset` equals its `id`.
* `comms_net.nodes[]`: the `hq` node is `{id: "hq", kind: "hq", name: "Theater intelligence center (Hawaii)",
  lat: 21.45, lon: -157.95, inset: "hawaii"}`. A node with `inset` is drawn INSIDE that inset at its true
  position there (Oahu), not on the main map.
* `comms_net.links[]` add `to_inset` (inset id or null) and `far_km` (length of the last leg in km, or null).
  When `to_inset` is set, the LAST point of `path` is the node inside the inset. Draw the link along `path` on
  the main map up to the second-to-last point, then continue it to the inset's node across the inset frame, with
  a visible break or "//" mark and the `far_km` distance on the long leg so nobody reads it as true scale.
  A satcom link still goes cell -> `relay` -> hq.
* `sorties[]` add `launched_ahead` (bool). When true the aircraft left its base BEFORE the turn opened: the first
  keyframe has a NEGATIVE time, so at t = 0 it is already part-way along its route (interpolate normally), and
  its `launch` event is at t = 0 with text "... is inbound from ...". Do not draw a take-off pulse at the base
  for it. The last keyframe may be later than the end of the turn (still flying home when the turn ends); the
  existing "still flying home from last turn" carry-over must keep working with these long legs.
* On the globe nothing changes in kind: Guam and Hawaii are simply at their true positions (the inset is a
  flat-map device only; on the globe draw the hq node and the links at true positions).

* Plan mode adds `focus_pir` (a requirement id or null; sample `tacmap_plan_focus.json`). When set, the analyst
  has selected that requirement on the requirements board: draw the option icons that serve OTHER requirements
  dimmed (still clickable), and mark the focus requirement's sector (a highlight ring or bracket and its
  "PIR-n" tag emphasised). `CA.test.state()` adds `focusPir`. When null, draw as before.

## The requirements board (`view: "pirboard"`)

A second view in the same component: `CA.views.pirboard = {render(root, payload, api), destroy()}` in
`web/pirboard.js`. Same rules as the other views: plain JS, no libraries, no network, idempotent `render`
(Streamlit calls it again with the same payload on every rerun), report height with `api.setHeight(h)`.

Payload (`samples/pirboard_*.json`):
```
{view: "pirboard", id, turn, max_turn, phase: "PLANNING" | "RED_MOVE" | "ADJUDICATION" | "PRODUCT" | "COMPLETE",
 clock: "D1 0000Z", selected: "PIR-3" | null,
 summary: {open, due_now, reported, closed, assets_ready, assets_total, escalations, comms_down: ["PRIMARY", ...]},
 pirs: [{id, question, priority (1 = highest) | null, sector: "C", sector_name, issued_turn,
         feature: {icon: "ship" | "warship" | "boats" | "radar" | "target", label, state: "suspected" | "confirmed" | "benign" | "other"},
         new (issued this turn), injected (an unplanned requirement from the White Cell),
         deadline (turn number), deadline_clock ("D1 1200Z": the moment the answer is due), extended (bool),
         turns_left, due_now, status: "open" | "reported" | "closed" | "expired",
         action (short text: what the analyst should do next), needs ("medium resolution"), stale_after (turns),
         coverage: null | {status: "covered" | "partial" | "gap", text, why, options (feasible options this turn),
                           identifying (how many of those can identify what is there)},
         tasked: [{key, label, asset, arrives (turn), identifies}],        // in the plan, or tasked this turn
         results: [{asset, ok, text, arrives}],                             // this turn's rulings, after adjudication
         evidence: [{id, source, collector, confidence: "low" | "medium" | "high", identifies, age_turns, stale, finding, limits: [..]}],
         pending: [{id, expected_delivery_turn}],
         report: null | {decision, confidence, turn, version, assessment, delivered (bool), delivery (text)}}]}
```
`pirs` arrives sorted (open and due first). `coverage` is present only while planning.

Values sent back: `{type: "select_pir", pir: "PIR-3" | null, nonce}` when the analyst selects or clears a
requirement. The view must show the selection at once without waiting for Python; `payload.selected` is
adopted only when `payload.id` changes or when no local selection has been made.

Test hooks (`window.CA.test`, set on render): `view === "pirboard"`; `state()` -> `{visible, turn, phase,
selected, detailOpen, height, width, tiles: [{id, status, due_now, x, y, w, h}], texts: [{s, x, y, w, h}]}`
(`texts` = the bounding boxes of every visible text element, for overlap and clipping checks);
`tileXY(id)` -> page coordinates of a tile's centre; `select(id | null)`.
