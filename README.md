# Watchfloor

**Coral Horizon** is a 24-hour photography game set on a 3D globe. Explore the
South China Sea, photograph fictional traffic and shore facilities, and
compare observations across the day. Rewind the day to revisit a scene.

> **Continuous Operations is an unvalidated game.** It provides no military or
> operational instruction. All photographs are computer-generated. The game
> cannot control real cameras, drones or satellites.

The existing turn trainer remains available at
`?mode=trainer`, including its formal reporting, scoring and optional live models.

## Cinematic edition

Each new watch has **20 photo assignments**. Five unmanned Blue camera
aircraft start parked at three airfields. They stay there without coverage
or pictures until assigned. Eight satellite cameras move automatically.
Red contacts are photo subjects.

For a first flight, open **Task aircraft** and select **Choose PIR** on
**Blue 01**. Select **PIR-15 · Haikou waterfront** on the globe or in the
list to launch. Select **Blue 01** on the globe to open its camera. Watch
the trip at your current speed or use the playback controls to speed it up. Once the
aircraft arrives, zoom to 1.5× and press **Space**. Inspect the hull and
scaffolding in the saved frame.

On arrival, the camera shows visible subjects from your assignment first,
then other service boats before unrelated freighters. At sea, look for rescue,
research, survey, support, floating transfer and container vessels. Identify
five distinct vessel or aircraft types for the album. Ashore, frame the
hull under repair in the steel shipyard. Two assignments ask what Red has
emplaced on the coast: an HQ-9B surface-to-air missile battery near Sanya
and a laser dazzler site near Beihai. The systems are real types. Their
placement is notional. The watch also includes four
fictional Red naval contacts and five Red fighters. For the two-shift
assignment, photograph cargo traffic in each window. Color satellite shots of
air traffic can still count. Drone feeds only show fighters during a live pass.

Open **OPFOR** to see current and recent events. Red can respond to your
assignments and camera activity with a flyby, washout or signal breakup.
During a flyby, use **Follow live** or **Open live camera** during the
countdown. A flyby permanently removes that aircraft from the current watch.
Earlier photographs remain available. A washout or signal break can clear.

Choose **Earth** inside a feed to save a globe PNG, or **Save still** in **Fleet gallery** and
**Hangar**. The [cinematic edition guide](docs/CINEMATIC.md) covers live play,
gallery controls, photo goals, offline builds and GitHub Pages.

## Director, event log and handover

**Director** follows visible tracks on the map in 30-minute intervals. Drag to
take over. Select **Sound off** to enable ambient audio and notification tones.
**Log** searches public events through the current playback time. **Review**
shows imagery scores, delivered evidence, remaining gaps and replay links.
Use **File report** on a requirement to cite pictures, state your confidence
and separate your judgment from its limitations. The game score awards up
to 60 points for analysis and 40 for collection, with a breakdown in Review.

Review saves unfinished drafts separately for each subject in this browser.
**Timeline** summarizes the watch in four six-hour shifts. Choose
**Download outbrief** for the short printable summary or **Export offline report**
to keep a detailed HTML copy through the
current time. Reports and their revisions stay in this browser when local
storage is available. In Streamlit, **Export player ledger** downloads public exercise events
as JSON through the last saved playback checkpoint. It excludes local assessments
and notes. Neither export includes the hidden Red decision log.

## Quick start

Requires Python 3.10 or later and a browser with WebGL support. No model API key is
needed for continuous mode. Built browser assets are included in the repository.

```bash
git clone https://github.com/ThisIsJimmy1998/Watchfloor.git
cd Watchfloor
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m watchfloor.continuous_server --port 8765
```

Open [Watchfloor locally](http://127.0.0.1:8765). This local application binds only
to loopback, keeps browser sessions separate and saves exercises under
`runs/continuous/`. Stop it with Ctrl+C. If `APP_PASSCODE` is configured, this local
server refuses to start; use the authenticated Streamlit host instead.

The existing Streamlit launch also opens continuous mode by default:

```bash
.venv/bin/python -m streamlit run watchfloor/app.py
```

Open [Continuous Operations](http://localhost:8501), or
[the legacy turn trainer](http://localhost:8501/?mode=trainer). The existing Mac
launcher and `deploy/start.sh` start this Streamlit host. Existing saved trainer
session links remain supported.

If you change the browser source, rebuild the bundled assets with Node.js:

```bash
npm ci
npm test
npm run build
```

## A continuous watch

1. **Brief.** Meet the fictional watch director, flight lead and meteorologist.
   Select **Play briefing** for three bundled voices and animated portraits.
   Use the arrow keys to switch speakers or `Esc` to skip. Reopen **Mission
   brief** to hear them again.
2. **Explore.** Drag the Blue Marble globe and scroll to zoom. Sunlight,
   twilight and city lights follow the replay clock. The lights use
   [NASA's 2016 Black Marble maps](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).
   Close zoom fades into a chart. **Layers** controls coverage, weather, orbit paths, trails and labels.
   Pause, change speed from 1× to 3600×, reverse or scrub the timeline.
3. **Choose a camera.** Open **Task aircraft** to see your Blue drones.
   Select **Choose PIR** or click a parked drone on the globe, then pick
   an open photo requirement (PIR) to launch. Select a flying drone or
   satellite to open its camera. You can also select a numbered contact
   and choose **View via** followed by the drone or satellite name.
   To switch to another open PIR, return to the latest point in playback
   and choose **Assign** in the drone feed. Check the flight pattern before
   launch. Single-pass flights return home after their five-minute photo window.
   Retask them during the return leg or launch again after landing.
4. **Compose.** Switch between visible subjects with `←` and `→`. Use `↑` and `↓`
   to change speed, `P` to pause or resume and `G` for the grid. Scroll,
   pinch or use `+` and `-` to zoom, then drag to frame the subject. Press
   `R` to reset. At **1.5×** or higher, tap the shutter or press `Space`.
5. **Review.** The photo keeps its capture time. The watch keeps running
   at your chosen speed and direction. Press `P` to pause or resume while
   reviewing. Use **Compare** to check an
   earlier frame or **Retake** to keep your framing and try again before
   recording your observations. Zoom the still to **1.5×** and check which
   details you can see, such as a crane or cargo on deck. For aircraft,
   choose the edge the main aircraft faces. Near a diagonal, either
   adjacent edge counts. Select the subject and choose **Check match**,
   or **Leave unassessed** if the frame is unclear.
   Check **Requirements** for the subject, time, filter and minimum clarity.
   Drone photos count toward the assignment active at capture. Satellite
   photos can qualify without an assignment. PIR-05 and PIR-18 each require
   one qualifying photo in each of two separate windows.
6. **Keep a copy.** Use **Save print** in review to download your adjustments
   as a framed PNG. If the game warns that it could not store your photo
   permanently, save the print before leaving review. For an original JPEG,
   open **Photos**, select a picture and choose **Save JPEG**. The browser
   keeps the latest 10 photos, up to 200 distinct assessments and drone
   assignments per exercise. Rewinding hides later photos and answers until
   playback catches up.

## What is in the continuous simulation

| Layer | Implemented behavior |
| --- | --- |
| World | Historical Blue Marble globe with atmospheric lighting, a close-range chart and separate camera scenes for fictional subjects |
| Time | One absolute 86,400-second clock; deterministic pause, speed changes and reverse playback |
| Orbital data | Up to eight real-object tracks from validated public elements, propagated with Skyfield / SGP4; element epoch, age, source and fingerprint retained |
| Traffic | 36 moving pieces with 23 Red, eight civilian contacts and five Blue aircraft, plus three fictional support sites |
| Red | OPFOR shows active interruptions and up to four recent events that have ended. |
| White | 12 scheduled injects plus up to four traffic-driven priority changes with availability, quality, confidence or priority effects and explicit recovery |
| Requirements | 20 staggered PIRs including shore activities, energy projects, relief services, two Red defence sites and a day/night photo comparison |
| Evidence | The browser adds qualifying photo assessments to the player view. The server ledger stays unchanged. |
| Persistence | Local session saves and playback checkpoints; completed outcomes are preserved during rewind |

Red’s photography opponent runs locally and replays its action history.
Base routes and White Cell events still come from the scenario. No model key is required. The optional live-model setup below applies to the legacy trainer.

## Data and presentation limits

- **Orbital replay.** The bundled exercise starts at 00:00 UTC on
  15 December 2026, the day after the newest cached element epoch. These
  are simulated tracks. There is no live feed or guarantee of availability.
  New worlds omit missing, invalid or stale tracks. Existing saves keep
  their original inputs.
- **Fog of war is a display rule.** The browser receives the simulation state,
  including hidden tracks. Coverage limits what players see in the interface
  and provides no access control. Hiding the circles leaves visibility rules intact.
- **Illustrative 3D.** The map exaggerates symbol sizes. The globe and camera
  use historical textures. The [artwork credits](watchfloor/web/assets/ATTRIBUTION.md)
  document the textures and generated portraits. The imagery game
  renders fictional ships, aircraft and shore scenes with staged
  lighting. Clarity, haze and grain are game effects. The visuals provide
  neither live imagery nor a calibrated simulation of a sensor.
- **Fictional motion and weather.** Routes have speed and climb bounds, cargo dwell,
  aircraft recovery and maintenance. Fuel, collision avoidance, ship hydrodynamics
  and air-traffic clearance are not operational models. Weather is seeded synthetic
  exercise data, not a forecast.
- **Camera effects.** EO, RADAR and SAR are fixed game modes from the v2.2.4 roster. Weather, framing
  and zoom affect the game's clarity score. During a camera outage, wait for
  the countdown to finish or choose **Switch cameras**. The feed returns
  automatically if service resumes during the watch.
- **Different workflows remain explicit.** Continuous mode does not yet reproduce
  the legacy trainer's scored outbrief, report-writing gates, communications model
  or live Blue advisor. Those remain available in the turn trainer.

Implementation details and acceptance notes are in
[the integration contract](docs/CONTINUOUS_CONTRACT.md),
[the Red/White model](docs/CONTINUOUS_AGENTS.md) and
[the continuous sprint notes](docs/CONTINUOUS_SPRINT.md).

## Verification

With the Python and npm dependencies already installed and Node 24 or later,
run the offline release check from the repository root.

```bash
.venv/bin/python scripts/release_offline.py --output dist/Coral-Horizon.html
```

The script builds in a temporary directory, verifies standalone games for
seeds 42 and 73, and checks all 20 assignments separately for each seed.
It then plays a shared watch for each seed, reloads midway and checks both
photo comparisons, album points and the final review. Only after all checks
pass does it replace the requested file with the seed 42 game. Omit
`--output` to check without publishing. The shared web build stays untouched.

To replay just the campaign check against an existing export, run
`node scripts/verify-photo-game.mjs --campaign dist/Coral-Horizon.html`.
It uses the local game source and the exported game data, simulates correct
matches and skips image rendering.

Run the [offline display check](docs/CONTINUOUS_SPRINT.md#orbital-display-check)
to compare all 11,528 exported minute samples with a separate calculation.

```bash
.venv/bin/python scripts/verify_display_orbits.py
.venv/bin/python -m pytest -q tests/test_continuous.py tests/test_continuous_agents.py
.venv/bin/python -m pytest -q tests/test_continuous_server.py
npm test
npm run build
```

The engine tests cover replay determinism, orbit provenance, speed bounds,
information filtering, effect recovery, evidence acceptance and ledger integrity.
Frontend tests cover time interpolation, drone assignments, photo storage,
evidence matching, requirement state and White priority changes. Local
server integration tests require permission to bind a loopback port. No
continuous-mode test calls a live model.

To check a running local game or test all 20 assignments against a standalone
file, see [game verification](docs/CONTINUOUS_SPRINT.md#game-verification).
Use `--live-world` only on a disposable server because it creates a save.

## Continuous source layout

```text
watchfloor/continuous.py                  world, SGP4 access, collection and replay
watchfloor/continuous_agents.py           scripted Red/White actors and scenario validation
watchfloor/continuous_server.py           local application, sessions and persistence
watchfloor/data/continuous_scenario.json  fictional fleet, PIRs, weather and injects
frontend/src/                            3D renderer, interface, clock and state projection
frontend/tests/                          browser-side logic tests
scripts/verify_local.py                  local page, bundle and camera roster check
scripts/verify-photo-game.mjs            per-assignment check against standalone game data
watchfloor/web/continuous.js             bundled browser application
watchfloor/web/continuous.css            bundled styles
watchfloor/web/assets/                   local imagery and artwork
```

## Legacy turn trainer reference

The sections below describe the retained **turn-based trainer**, opened with
`?mode=trainer`. Its roles, scoring, orbital fallback rules and reporting workflow
are distinct from the continuous mode described above.

The trainee supports a notional staff through Operation CORAL SENTRY: four
six-hour reporting periods, requirements drawn from a pool, airborne and orbital
collectors, and alternative report-delivery channels. The seed determines the
exercise; the trainee commits a plan and reports through explicit gates.

### Legacy architecture

A **deterministic rules engine** owns every fact and every ruling. Three AI roles work around it, each in its own context with its own tools:

| Role | What it does | What it can never do |
|---|---|---|
| **Blue** advisor | Questions the trainee's plan and draft reports, using the engine's list of weaknesses. Offers an alternative plan on request | Task anything, give the answer, name the decision to take, or see the engine's rating of the evidence |
| **Red** commander | Plays a PLA theatre commander from a doctrine model: conceals, jams, dazzles, reconnoitres the trainee's airfields and moves defences forward, from what it can observe | See Blue's plan or evidence: its tools are built only from a filtered observation snapshot |
| **White Cell** | Announces injects and narrates the engine's rulings | Change a ruling or leave out a failure: the engine's own rulings are always printed beneath its text |

The trainee decides first, every time. Nothing is tasked and no report is filed without the trainee's approval and written rationale. Every model step, tool call and human decision is written to a hash-chained audit log, and outcomes are a pure function of the scenario, the seed and the decisions, so any exercise can be replayed exactly.

Without a model configured, the three roles run as **labelled scripted stand-ins** and the exercise still plays end to end. Anyone running the app can switch the roles to a live model with their own API key (below).

### Legacy launch

Requires Python 3.10 or later.

```bash
git clone https://github.com/ThisIsJimmy1998/Watchfloor.git
cd Watchfloor
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env            # add a model API key (optional; see below)
deploy/start.sh                 # http://localhost:8501/?mode=trainer
```

After starting the Streamlit app, open `http://localhost:8501/?mode=trainer` to
select this legacy workflow. The root URL now opens continuous mode. Existing
saved trainer session URLs remain supported. You can also start the host directly
with `.venv/bin/python -m streamlit run watchfloor/app.py`; it reads `.env` itself. On a Mac, double-click **Launch Watchfloor.command**: it creates the environment on first use, installs anything `requirements.txt` has gained since, and opens the browser.

With Docker:

```bash
docker build -t watchfloor .
docker run -p 8501:8501 --env-file .env watchfloor
```

#### Running the AI roles on a live model

The roles use any OpenAI-compatible chat-completions endpoint whose model supports function calling. There are two ways to connect one.

**In the app, with your own key (no files to edit).** Open **AI agent status** in the sidebar, switch on **Use my own API key**, choose the provider (Anthropic, OpenAI or OpenRouter), check the model name, paste the key and press **Connect**. The app makes one small real call with a tool to prove the key works, then runs Blue, Red and the White Cell live: for new exercises and for the one already open. The key is held in that browser session's memory only. It is not written to disk, to the saved exercise or to the audit log, it is sent only to the provider chosen, and **Forget key** removes it. A full exercise is roughly 70 model steps, billed by the provider to the key's owner.

**For a deployment, in `.env`.**

| Variable | Purpose |
|---|---|
| `LLM_API_KEY` | API key for the endpoint (or `LLM_API_KEY_FILE`, a file holding the key, re-read on every call) |
| `LLM_BASE_URL` | For example `https://api.anthropic.com/v1`, `https://api.openai.com/v1`, `https://openrouter.ai/api/v1` |
| `LLM_MODEL` | A model with function calling |
| `LLM_MAX_CALLS_PER_SESSION` | Optional cap on model calls per exercise; past it, the scripted stand-ins take over |

Setting only `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` or `OPENROUTER_API_KEY` also works: the endpoint and a default model are filled in. Hosts are allow-listed in `watchfloor/guardrails.py`. Never commit a key: `.env` is git-ignored, and a public deployment that should not spend its owner's money can simply leave it empty and let each visitor use their own.

Confirm the connection from the terminal:

```bash
.venv/bin/python -m watchfloor check
```

`check` prints either `OK` or the reason in plain words (key rejected, model not found, no credit, endpoint unreachable) and, where the provider allows, the models the key can use. The sidebar panel runs the same test and shows whether the current exercise is live and why any step fell back to a stand-in.

The client adapts to provider differences on its own (models that take `max_completion_tokens` instead of `max_tokens`, or that reject `temperature`), so changing model does not silently drop the roles to their stand-ins.

#### Access control

| Variable | Purpose |
|---|---|
| `APP_PASSCODE` | Passcode for the whole app. Set it for any deployment reachable by others |
| `INSTRUCTOR_PASSCODE` | Locks the instructor view (Red's moves, overrides, the outbrief mid-exercise). Unset, the view is an open toggle |

### Playing an exercise

1. **Start.** Enter a name and press **Start new exercise**. A short text briefing sets out the crisis and the rules. Leave **Show the first-turn guide** ticked the first time: a card above the steps says where to click and what to do at each point of turn one, and the map rings the icons to click. **Hide the guide** removes it; the sidebar toggle brings it back.
2. **Each turn** runs as steps along the top of the Exercise tab. There is no countdown.
   - **Requirements.** The White Cell's situation notices (the METOC brief and this turn's events, each with its arithmetic), then one tile per requirement: what is being looked for, where, its priority, the deadline, the collection available and the evidence held.
   - **1 · Plan.** Every collection option is an icon on the map, outlined by how it meets its requirement (green, yellow, red or grey). The cloud field moves with the time bar. Build a plan, write the reasoning, commit.
   - **2 · Blue and the collection gate.** Blue questions the plan. Task it, task Blue's alternative, task nothing, or revise and be questioned again.
   - **3 · What happened.** Red moves, the engine adjudicates, the White Cell narrates. The **Operations map** replays the turn with an event feed.
   - **4 · Reports.** Each report is written as an imagery interpretation report (see below): sources, observation, certainty and limits, analyst comment, channel. The message is composed as the fields are filled. Blue questions the draft; then file, qualify, withhold or escalate.
3. **Outbrief.** A score out of 100 against published standards, every requirement against what was really there, alternative courses of action, a replay of every turn, and a **one-page report** to export as a PDF.

Sessions save after every step. The address bar carries the session code, so a refresh resumes where the trainee stopped.

#### The rules in brief

The full rules, the event list and the model parameters are in the **Rules & orbits** tab during play.

| Topic | Rule |
|---|---|
| Requirements | Ten exist. Three are issued at the start and three more arrive at moments set by the seed, so exercises differ in what is asked and when. The **heavy** load (exercise options) issues four and four: more than the collectors can cover well, so the trainee must triage |
| Levels of intelligence | Each requirement asks to **identify** (needs medium imagery, 1 to 2.5 m, about NIIRS 4), **classify** (high, 0.4 to 1 m, about NIIRS 5) or **target** (very high, finer than 0.4 m, about NIIRS 6 and up) |
| Optical imagery | Meets a requirement at or above the tier it needs; every optical option carries its computed chance of cloud |
| Radar imagery (SAR) | The radar satellites and the Global Hawk (Block 40: radar only, no camera). Sees through cloud and at night. **Can identify, at medium confidence; can never classify or target** |
| Triton | At stand-off its AN/ZPY-3 maritime radar tracks every contact and, by inverse synthetic aperture radar, **identifies large ships only**. Its close look uses the camera turret instead (identify and classify), inside the defences |
| Aircraft at risk | Inside defended airspace an aircraft may be turned away, **mission-killed but able to self-recover** (in repair for two turns) or shot down |
| Satellites at risk | Red can interrupt a pass or delay a downlink; several mainland laser sites can dazzle optical sensors, and a jamming site can jam radar |
| Commercial orders | Always available, but the imagery arrives two turns later and the vendor may pre-empt the order |
| Stand-down | Every asset tasked then stands down: a Reaper for one turn, the Triton and Global Hawk for two, a national satellite for one |
| Communications | Three channels, each with a bearer and its own ways to fail, shown on the map as a reporting-path panel (which are up, how long each takes, what a report did). A report that does not arrive does not count |
| Hidden truth | In every exercise at least one requirement is not what its question assumes. Only collection that can identify reveals it |

### How a report is written

The reporting step follows the imagery interpretation report of joint reconnaissance reporting. The first report on a requirement is an **Initial Phase Interpretation Report (IPIR)**, the product of first-phase, time-dominant exploitation; a later report on the same requirement is a **Supplemental report (SUPIR)** that supersedes it. The analyst fills in:

| Part | What goes in it | Standard behind it |
|---|---|---|
| Imagery and sources | The sources the report rests on, each described: platform, sensor, when collected, how old, source confidence | ICD 206, sourcing |
| Observation | What the cited imagery shows (the simulation's findings, word for word), and the analyst's interpretation of what is at the target | ICD 203: intelligence kept apart from judgment |
| Certainty and limits | **Possible**, **probable** or **confirmed** (scored as low, moderate and high confidence), and the limitations to state, offered from the sources themselves | ICD 203: uncertainty expressed and explained |
| Dissemination | The channel, and whether to report, report with caveats, withhold, or ask for the deadline to move | |
| Analyst comment | The analyst's reasoning, in its own paragraph | ICD 203 |

As the fields are filled, the app composes the message as it would be filed: precedence (from the requirement's priority and deadline), date-time group, from and to, subject with report type and serial, the requirement and its latest time of value, then six numbered paragraphs. The filed message is kept with the report and can be reopened. The engine scores the same things as before (interpretation, confidence, cited sources, stated gaps, timeliness); the form changes how the analyst gets there, not what is judged.

### How the numbers are worked out

Nothing the trainee is shown is a hand-picked percentage. Each figure comes from a small model whose inputs are in `watchfloor/data/scenario_scs.json`, and every White Cell notice prints the arithmetic so it can be checked by hand. The inputs themselves (a battery's readiness, a laser's base chance) are **notional**: plausible for the type of system, not assessments of real ones.

#### Weather (`weather.py`)

Each exercise has one of five weather patterns for its whole length, drawn by the seed: **fair** (22%), **scattered showers** (26%), a **frontal passage** (20%), a **monsoon surge** (18%) or a **typhoon** (14%) that tracks across the area for all four periods. Within the pattern, one continuous cloud field is generated from the seed and carried across the map by the wind at cloud level (25 to 50 km/h), so a cloud keeps its shape and blows by: the map moves the earlier frame downwind and the later one upwind and blends them, the way a weather-radar loop looks. Grey-white is cloud, green to yellow rain, red to magenta severe convection. The theatre map shows the operating area (the dotted outline) and a margin round it, and the weather is drawn for exactly that box: edge to edge on the theatre map, which cannot be zoomed or dragged out of the box, and as that one patch on the globe. In the margin the weather is scenery; the engine only reads the field where an asset looks or flies.

- **Satellite, one look.** The engine reads the opaque cloud fraction *N* over the target at the moment of the pass and applies a cloud-free line-of-sight model: *P(clear) = (1 − N)^(1 + 0.5·tan(90° − elevation))*. Straight down needs one gap; a slanting look has a longer path through the cloud.
- **Aircraft camera, several looks.** A Reaper, or the Triton on a close look, holds its orbit and looks again as the cloud moves. Four hourly looks at a 60° look angle are treated as independent: *P(blocked all period) = Π (1 − P(clear at hour h))*.
- **Severe convection** (the red and magenta cells) grounds an aircraft's orbit there. Radar is unaffected by cloud.

The METOC brief each turn lists every sector's chance of a clear look at the start, middle and end of the period. What the map draws is the field the engine uses.

#### Aircraft engagement risk (`risk.py`)

For each air-defence system that can reach the aircraft's station:

*p = readiness × willingness to fire × share of the orbit inside the envelope × single-engagement probability of kill × range factor × aircraft susceptibility*

and systems combine as independent shots, *P = 1 − Π(1 − p)*.

| Factor | Meaning |
|---|---|
| Readiness | The system's state of alert. Rises by 8 points for every earlier turn in which OPFOR detected one of the trainee's aircraft in that sector |
| Willingness | The sector's rules of engagement, scaled up as the crisis escalates turn by turn |
| Envelope | How much of a 35 km orbit lies within the system's range |
| Range factor | Full at the site, down to 40% at the edge of the envelope |
| Susceptibility | 1.0 for a medium-altitude Reaper, 0.85 for a high-altitude aircraft |

A fighter patrol, a relocated battery or a picket destroyer announced by the White Cell is one more system in that calculation, so the notice reads, for example, "engagement risk rises from 27% to 45% (increased by 66%)" followed by each system's factors.

#### Laser dazzle and jamming

A few laser sites, placed at major PLA installations (the Southern Theater Command Navy headquarters at Zhanjiang, the Wenchang space launch site on Hainan, and Shantou), can dazzle an optical satellite. For each site with the satellite in view, the chance is the site's base figure × a horizon mask (zero below 15° elevation from the site, full above 35°) × exp(−(off-axis angle / 25°)²), where the off-axis angle is between the laser's line to the satellite and the camera's line of sight, computed from the real geometry of the pass. Sites combine as independent. Jamming sites sit on Fiery Cross Reef and Mischief Reef (where U.S. officials reported jamming equipment in 2018), Woody Island and Zhangzhou air base; the chance that one spoils a radar satellite's image is its base figure × exp(−(distance from the target / reach)²). The installations are real and public; that these particular systems are at them is notional.

#### The Red commander (`doctrine.py`)

Red is played as a PLA theatre commander. A doctrine model, built from open-source studies of PLA operational thought (RAND's *Systems Confrontation and System Destruction Warfare*, the Department of Defense's annual China report, *The Science of Military Strategy*), gives him seven principles: paralyse the opponent's reconnaissance-intelligence system at its key nodes and links; seize information dominance first; counter-reconnaissance; hide the true and show the false; war control (reversible measures before coercive ones); active defence (move forward in anticipation); and concentration on the key point. The campaign runs in three stages, *shape and observe*, *blind and confuse*, *deny*, which scale how readily he uses each kind of measure.

Each period he forms an estimate from his observation snapshot (where his main effort is, where ISR aircraft have been detected, what a reconnaissance UAS saw on a flight line, which channels carried reports) and spends a budget of three moves across three lines of effort: protect the main effort, break the flow of information, and counter-reconnaissance with forward defence. His moves:

| Move | Effect |
|---|---|
| Camouflage and decoys | An optical look at that sector this period is deceived |
| Degrade a downlink, interrupt a satellite | Imagery a period late, or no image and the satellite offline the next period |
| Disrupt a reporting channel | The channel is down this period and the next |
| Close airspace | Aircraft are turned away from the sector this period and the next |
| Reconnoitre an airfield by UAS | Next period Red sees what is ready to fly from it and where it can reach, and air defences facing aircraft from that base are one alert step higher |
| Fighter patrol, second SAM battery, picket destroyer | Ordered now, in place next period, announced to the trainee on arrival: one more system in the engagement calculation |

The rule-based commander scores every permitted move against the doctrine and the stage; a live-model Red Cell is given the same doctrine and estimate and chooses for itself. Either way every action must cite an observation the firewall allowed, and the instructor's **Red Cell** tab shows the estimate, the weighing of options and the principle behind each action. The model is a training abstraction, not a prediction of real behaviour.

#### White Cell events

One or two a turn, chosen by the seed and checked against the state of the exercise when they fire. The threat events now come from the Red commander; the White Cell's own cover what else bends a collection plan: a geomagnetic storm that takes down the satellite relay, a severed cable, a collision-avoidance manoeuvre, a national satellite pre-empted for a higher priority, a ground abort, an airfield closure, an exploitation backlog that delays radar imagery, a commercial vendor's offer of priority tasking, a decision brief moved up, a stand-off restriction over a sector, and a low-confidence partner report.

### Scoring (100 points)

The outbrief scores against published standards. The **criteria** are taken from those documents; the **weights** between them are a training design choice and can be changed in the scenario file (`meta.scoring_weights`).

| Criterion | Points | Standard |
|---|---|---|
| **Analytic tradecraft** | **60** | |
| Accuracy of judgments | 15 | ICD 203, tradecraft standard 8 |
| Expression of uncertainty | 15 | ICD 203, tradecraft standard 2 |
| Sourcing | 10 | ICD 203, tradecraft standard 1; ICD 206 |
| Evidence distinguished from assumption | 10 | ICD 203, tradecraft standards 3 and 4 |
| Timeliness and relevance | 10 | ICD 203, "timely"; tradecraft standard 5 |
| **Collection management** | **40** | |
| Requirements satisfied by collection | 15 | JP 2-0, JP 2-01; ATP 2-01 |
| Asset matched to requirement | 10 | JP 2-01 |
| Collection strategy (cueing, redundancy, mix) | 10 | ATP 2-01 (formerly FM 34-2) |
| Preservation of collection capability | 5 | JP 2-01 |

85 and above is highly defensible, 70 defensible, 50 partly defensible. Every figure is computed by the engine from the audit log, and each criterion in the outbrief shows the evidence behind its score. Four further indicators (unaided first drafts, collection yield, how often the advisor's plan was adopted, how many reports were revised after challenge) are shown for discussion and are not scored. **Export one-page report** produces a single-page PDF (or a printable HTML page): score, each criterion with its standard, every requirement against ground truth, strengths and points to work on.

Sources: Intelligence Community Directive 203, *Analytic Standards*, and ICD 206, *Sourcing Requirements for Disseminated Analytic Products* (Office of the Director of National Intelligence); Joint Publication 2-0, *Joint Intelligence*, and JP 2-01, *Joint and National Intelligence Support to Military Operations*; Army Techniques Publication 2-01, *Collection Management*.

### Instructor view

Switch on **Instructor view** in the sidebar (set `INSTRUCTOR_PASSCODE` to lock it). It adds the **Red Cell** tab, which shows for every turn, from the audit log:

1. **What Red could see**: the observation snapshot, grouped (its own sectors, public satellite passes, aircraft it detected, traffic it observed), with the observations it acted on marked.
2. **How Red decided**: each model step and each tool call with its arguments and what the tool returned; under the scripted adversary, the rule that fired.
3. **What Red did**: each action, the observation it cited and its stated reason, and anything the engine refused.
4. **What it did to Blue**: the collections and reports each action hit, beside what Blue had tasked and Red could not know, with a replay of the turn showing Red's moves.

The instructor can also pause play, hold after Red's move to strike an action before adjudication, and override a collection result; every intervention is logged.

### Satellite orbits

The eight satellites are real spacecraft on their real orbits. Collection windows are computed, not scripted.

| In the exercise | Spacecraft | NORAD ID | Sensor |
|---|---|---|---|
| LEGION-4, LEGION-6 | WorldView Legion 4 and 6 (Maxar) | 60453, 62901 | Optical |
| CAPELLA-13, CAPELLA-14 | Capella-13 and -14 (Capella Space) | 60419, 59444 | Radar imaging |
| PNEO-4 | Pléiades Neo 4 (Airbus) | 49070 | Optical |
| SKYSAT-C3 | SkySat-C3 (Planet) | 41774 | Optical |
| ICEYE-X49 | ICEYE-X49 (ICEYE) | 62384 | Radar imaging |
| UMBRA-07 | Umbra-07 (Umbra) | 58297 | Radar imaging |

**Method.** Element sets come from [CelesTrak](https://celestrak.org) by catalogue number and are propagated with [Skyfield](https://rhodesmill.org/skyfield/) (SGP4) from the exercise start. A window exists when the satellite culminates above 30° elevation over a sector (25° for radar); optical passes also need the sun above 10° at the target; image quality drops one tier below 55° elevation. The windows are illustrative geometry. They say nothing about any operator's real tasking, availability or customers.

**Validation.** Every element set is checked before it is stored: line format, both checksums, the expected catalogue number, a sane epoch, a plausible low-Earth orbit, and acceptance by the propagator. A new set replaces the stored one only if it passes and is not older, so a bad download never makes the data worse. Sets older than 14 days relative to the exercise start are flagged stale and that satellite falls back to labelled precomputed windows. Provenance (catalogue number, epoch, hash, source, fetch time) is written to the audit log at session start.

**Keeping the data current.** Element sets are refreshed weekly, three ways, so whichever fits the deployment is enough:

| Where | How |
|---|---|
| In the app | At start-up, if the stored sets were fetched more than seven days ago, a background refresh runs. Turn off with `ORBIT_AUTO_UPDATE=0` on an air-gapped host |
| On GitHub | `.github/workflows/update-orbits.yml` runs every Monday, validates, runs the orbit tests and commits the refreshed `watchfloor/data/tle_cache.json` |
| On a server | `deploy/update_orbits.sh` from cron: see `deploy/orbit-update.cron` |

By hand:

```bash
.venv/bin/python -m watchfloor.orbits status            # what is held, its age, any problems (no network)
.venv/bin/python -m watchfloor.orbits update            # fetch, validate, store, report
.venv/bin/python -m watchfloor.orbits update --source spacetrack   # use Space-Track.org instead
```

**Space-Track (optional).** With a free [Space-Track.org](https://www.space-track.org) account, set `SPACETRACK_USER` and `SPACETRACK_PASSWORD`. The updater then uses Space-Track for anything CelesTrak could not supply and cross-checks the two catalogues: it propagates both element sets to the same instant and reports the distance between them. All satellites are requested in one call, as Space-Track's usage policy asks.

### Verification

```bash
.venv/bin/python -m pytest -q                              # the full suite; no key or network needed
.venv/bin/python -m watchfloor.evaluate                    # ten-vignette battery, scripted roles
.venv/bin/python -m watchfloor.evaluate --llm              # the same battery against the configured model
.venv/bin/python -m watchfloor demo --orbits cached        # terminal walkthrough with a scripted trainee
.venv/bin/python -m watchfloor play --name "Your Name"     # play in the terminal
```

The tests cover the rules engine, the gates, the Red information firewall, determinism, audit-log tamper detection, the weather field and the risk models against their formulas, the requirement draw, every White Cell event, the scoring framework and the one-page export, the user interface played headlessly end to end, the orbit pipeline (including an independent check of pass times), the element-set updater against stand-in catalogues, and the live-model path over real HTTP against a stand-in endpoint. Tests always run with no model configured and against a frozen copy of the element sets, so they cannot spend money or change with the weekly refresh.

### Repository layout

```
watchfloor/
  engine.py        rules engine: phases, options, adjudication, evidence, gates
  agents.py        model client, the three roles and their scripted stand-ins
  tools.py         each role's toolbox and the bounded tool loop
  session.py       one exercise: orchestration, persistence, audit
  scoring.py       scoring framework, after-action review, alternatives
  weather.py       the seeded cloud field and cloud-free line of sight
  risk.py          engagement risk and laser dazzle, with their working
  scenario.py      loading, validation, drawing an exercise from the requirement pool
  report.py        the one-page outbrief (PDF and HTML)
  doctrine.py      the Red commander: PLA doctrine model, estimate and rule-based choices
  redview.py       the instructor's Red Cell view        tutorial.py   the first-turn guide
  orbits.py        element sets, validation, weekly update, pass computation
  config.py        environment and .env handling
  guardrails.py    fictional-content checks and the network allow-list
  app.py           Streamlit interface         cli.py   terminal interface
  mapdata.py, boarddata.py, assetdata.py, charts.py, viz.py, uikit.py   view data
  data/            scenario, coastline, stored element sets
  web/             browser views (plain JavaScript, no libraries, no network requests)
tests/             automated tests
deploy/            start, supervise and orbit-update scripts
docs/DESIGN.md     design notes: the map, the board, matching rules, evaluation
```

### Known limitations

- **The models are transparent, their inputs are notional.** The weather, engagement and laser models are simple, stated and checkable, but the parameters fed to them (readiness, probability of kill, willingness to fire, a laser's base chance, envelope radii) are illustrative values from no operational source. A reviewer with better numbers should change them in `data/scenario_scs.json`.
- **The scoring weights and bands are a design choice**, not a validated instrument. The criteria are from ICD 203 and joint doctrine; how many points each carries, and where "defensible" begins, should be tuned against real trainee runs.
- **The threat laydown is notional.** Air-defence, laser and jamming sites are placed for the exercise on real coastline. That China fields several ground-based laser systems able to dazzle satellites is public assessment; these particular sites and their effects are invented.
- **Red has no satellites of its own.** Red observes through its defended sectors, public orbits, aircraft it detects, traffic on a channel and UAS reconnaissance of airfields. Modelling Red's imaging satellites from public element sets is not in this release.
- **The Red doctrine model is an abstraction.** Its principles follow open-source studies; the weights that turn them into choices are a design judgment, visible in the instructor view and in `doctrine.py`.
- **Ship drawings.** Ship icons are side profiles drawn to scale from published dimensions and descriptions of the Type 055, 052D, 054B, 071 and 093; fittings are simplified and should be checked by someone who knows the hulls.
- **The report is modelled on the imagery interpretation report, not copied from a current form.** Its paragraphs follow the joint IPIR and SUPIR and the ICD 203 and 206 standards as publicly described; an agency's working templates, serial numbering and classification markings are not reproduced.
- **Platforms are real types, simplified.** Sensors and performance follow public fact sheets; numbers of aircraft, basing, turnaround times and survivability are simplified for training value. Full-motion video is grouped with still imagery by resolution, though it is rated on a separate scale (Video NIIRS), and NIIRS itself depends on more than ground sample distance.
- **Terms.** The three levels (identify, classify, target) are this exercise's ladder; some communities order "classify" before "identify". The confidence scale is low / medium / high, where ICD 203 says "moderate".
- **Radar identification is a rule, not a model.** Radar imagery identifies at medium confidence for requirements that ask only for identification; real performance depends on target, geometry and mode.
- **Blue asks only about weaknesses the engine has a rule for.** The trainee's written rationale is recorded but not assessed.
- **The rubric penalises over-confidence and avoidable silence, not under-confidence.**
- **The map replay illustrates the engine's rulings.** Sortie routes are straight lines at a nominal speed, and the moment of an engagement within a turn is chosen for the animation; only the result comes from the engine.
- **The briefing is text only.** Its wording changed in this release and the recorded voice clips were removed rather than left out of step with the screen.
- **One browser tab per session.** Two tabs on the same session code will fork the saved log.
- **Browsers.** This release was checked in Chromium; earlier builds were also checked in Firefox and WebKit. Not checked on touch screens.
- **Dependencies.** Tested with the versions in `requirements.txt`; the Streamlit range is capped at the tested release. The PDF export needs `reportlab` (the printable HTML page does not).

### Security and data handling

- Scenario content must be tagged unclassified and fictional or the engine refuses to load it (`guardrails.py`).
- Outbound requests go only to the allow-listed model endpoint and to the orbit catalogues. The browser views make no network requests.
- Secrets are read from the environment or `.env`, which is git-ignored. A key entered in the app stays in that browser session's memory and is never written to disk or to the log. Saved exercises and logs are written under `runs/`, also git-ignored.
- Do not enter classified or operational information. The trainee's free-text inputs are screened and are sent to the configured model as data.
