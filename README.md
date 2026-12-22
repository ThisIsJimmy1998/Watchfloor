# Watchfloor

**Watchfloor** is a contested ISR game. You are the imagery analyst and
collection manager for Operation CORAL SENTRY, a fictional 24-hour crisis in
the South China Sea, played on a 3D globe against one running clock. You task
the aircraft, ride the satellites' orbits, operate each collector's sensor,
exploit the imagery yourself and report to the Commander before each deadline,
while an opposing force and a White Cell work against your plan.

On a Mac with Xcode and Unreal Engine 5.9, double-click **Launch Unreal Camera.command** to use the live 3D camera with the original game. See [camera setup and coverage](Unreal/README.md) for requirements, sensor behavior and local testing.

> **Watchfloor is an unvalidated training game.** The places, bases and
> satellites are real and named. The crisis, the units, the events and every
> image are invented. All imagery is computer-generated. The game provides no
> operational instruction and cannot control a real sensor, aircraft or
> satellite. Sensor resolutions, engagement probabilities and laser and
> jamming figures are notional.

This edition joins two earlier ones. It keeps the globe, the sensor console,
the briefing and the timeline of the continuous "Coral Horizon" edition (3.0),
and restores the rules of the turn trainer (2.2.4): requirements with hidden
ground truth, asset trade-offs, engagement risk, weather, a doctrinal Red
commander, White Cell events, reporting channels, formal reports and a scored
outbrief. One thing is new: **no one tasks a satellite, and no image explains
itself.** Satellites pass when their orbits bring them; you must be on the
sensor, take the exposure, and work out what the picture shows.

The turn trainer itself remains available at `?mode=trainer` in the Streamlit
host. [What was restored and what changed](docs/CORAL_SENTRY.md) is set out in
the design note.

## A watch

The four workflow tabs at bottom right are **1 Requirements, 2 Tasking &
Sensors, 3 Imagery, 4 Report**. Each shows what is waiting. The highlighted
tab points to the most time-sensitive work. You can open them in any order.

- **Brief.** The J2, the collection manager and the METOC officer set out the
  question, your collectors and the conditions. Each comes up on a comms
  channel and their words are typed out as they are said; nothing is spoken
  aloud and the portraits are stills. A click or Enter shows the whole of the
  line, the next press goes on, and **Play briefing** runs all three through.
- **Step 1, Requirements.** Read the requirements. Three priority intelligence requirements (PIRs)
   are open at D1 0000Z; three more arrive during the day (eight in all on the
   heavy load, which forces triage). Each names a target, the level of
   knowledge asked (identify, classify or target), the sharpness that level
   needs, and the latest time the information is of value (LTIOV).
   Select a PIR to read its location or latest estimate, reporting window,
   evidence and report status. For a two-part question you can switch between
   the fixed and moving subjects.
- **Step 2, Tasking & Sensors.** Choose a PIR under **Plan by PIR** to compare
   aircraft and satellite passes, or choose **Task** beside an aircraft.
   **Plan collection** opens that PIR's collection plan. Choose **Other part**
   to switch between the fixed site and the moving estimate when a PIR has both.
   Three MQ-9A Reapers are parked on Luzon and Palawan; an
   MQ-4C Triton and an RQ-4B Global Hawk hold over the Philippine Sea; and
   two low-observable aircraft wait on the ground, an RQ-170 at Basa and an
   RQ-180 on Guam (see [the seven aircraft](#the-seven-aircraft)). Every
   available orbit shows its arrival time, sensor resolution, expected conditions,
   time to collect and engagement risk. Collection time ends at the reporting
   deadline or the latest safe return, whichever comes first. Allow enough time
   to exploit the image and deliver your report. Open **Sensor limits, fuel and
   risk** to compare modes or inspect the full calculation.
   An aircraft flies at its own speed, holds where you
   send it, and reserves time for a flight home. If an airborne collector
   lacks the fuel for a new assignment and the return trip, its tasking
   option changes to **Return for fuel**. After landing it needs time to
   refuel and complete maintenance before you can launch it again.
   An aircraft sent after a subject under way that does not find it at the
   estimate searches for it by itself: its crew flies a pattern out from the
   datum, examines what it finds, and calls you when it
   holds a contact matching the last report. A radar finds quickly; a turret
   under cloud searches slowly and can fail. The crew says where the contact
   is and never what it is: identifying it is yours, from an exposure. On the
   aircraft's card you can stop the search, hold the aircraft, send it back
   to the estimate, or tell the crew its contact is not the subject; on the
   tasking page you can send it to hold at the estimate and not search.
   Two requirements are asked in two parts: a place, and what may have left
   it. The large ships at Yulin are collected at the harbour; the column they
   would make at sea is a target of its own (for example, PIR-2b beside PIR-2), reckoned
   and not reported, and may not be there at all. An exposure answers for the
   part it shows, and the report rests on both.
- **Ride the orbits.** Eight satellites fly real orbits from public elements.
   They are never tasked. An access alert gives the duration and peak of
   each pass over an open requirement. **Next event** jumps to the next alert.
   The clock starts at **1×** when you enter the live exercise. Choose **1×**,
   **10×**, **50×**, **100×** or **1000×**. The timeline shows progress.
   Alerts, menus and working on imagery all leave the clock running.
- **Operate a sensor.** From Tasking & Sensors, choose **Sensor** on a collector
   or use **Sensor overview** to compare current access. Aircraft feeds show the
   airfield, takeoff and the first two minutes after liftoff. An aircraft in
   transit shows **Standby**. Open that console to follow the assignment, adjust
   the clock or retask the aircraft. The picture returns automatically when
   any active PIR comes within range of an onboard sensor, including radar.
   This can happen before the station ETA. The local view also returns on
   final approach. Satellites follow their ground tracks and slew onto a
   target before access opens.
   Use the camera panel to zoom and steer. Click an arrow for one step or
   hold it for repeated movement. **Lock forward** (**L**) follows the
   aircraft’s heading through turns and keeps the camera level. Zoom remains
   available. Unlock to steer again. **R** returns to the target. Wait for the
   top of the pass and take the exposure. An aircraft that carries more than one sensor shows them
   beside its name: click one, or press **M** to step through them (a
   Reaper's camera, infrared and radar). A collector with one sensor has no
   such control. The picture is rendered from what is really there, as that
   sensor would see it at that moment.
- **Step 3, Imagery.** Exploit the imagery. Open an exposure from the library. Magnify it,
   adjust it, measure hulls and aircraft on the ground, compare it with
   another image of the target, and record what it shows on the worksheet.
   In comparison mode, the header, sensor details and **Save chip** follow the
   image on screen. The worksheet stays with the original exposure. Choose
   **Back to** on the image to return to your measurements and zoom level.
   "Not determinable from this image" is an answer, and often the right one.
- **Step 4, Report.** Report before the LTIOV. File an Initial Phase Interpretation Report (IPIR), or a
   Supplemental report (SUPIR) that supersedes it. Cite the images, state what
   they show, give your certainty (possible, probable, confirmed), list the
   limitations, and choose a reporting channel that is up. The desk updates the
   delivery estimate while you type. Check that it still arrives by the deadline.
   For a two-part PIR, check the separate counts of exploited and cited images
   for each part. The age beside each source updates while you draft. Expand the
   filed reports to check whether a courier has delivered an earlier assessment.
   A failed transmission or a courier running late keeps the PIR open. Select
   **Report → Resend… → Reuse report** to copy a previous assessment into an
   empty draft. Review the evidence, choose another channel and file it. An
   extension can also put a courier already in flight back inside the deadline.
   You may also report with caveats, withhold, or spend one of two LTIOV extensions.
- **Outbrief.** At D2 0000Z the watch closes. The outbrief shows your score
   against ICD 203, ICD 206 and collection doctrine, what was really at every
   target, what each image could support, and what the Red commander did and
   why. Save it as a single HTML file.

**Esc** opens the game menu from the map or sensor console.
**New Game** draws a different seed with a new PIR lineup, issue times and
weather pattern. **Restart Game** replays the current seed. Both ask for
confirmation and start at 00:00 UTC at 1×. Named saves stay available.
**Load game → The watch you left** recovers the last watch with progress.
**Save game** names a snapshot. **Load game** restores the clock, orders,
exposures, findings, fixes and reports, then continues at **1×**. A reload also starts
at **1×**. Use **Return to game** or press Esc again to close the menu. If another dialog is open, Esc closes it first. Use **Map** to leave a
sensor feed. **Ctrl+S** (Cmd+S on a Mac) saves at once under the default name,
from the sensor console and the exploitation desk as well. The watch in
progress is also kept automatically, as before, and is listed as the autosave.
See [Where your work is kept](#where-your-work-is-kept).

**Requirements** shows each requirement’s ID and priority separately.
For example, **PIR-2** identifies the question and **Priority 1** gives it
the highest priority. The ID stays the same regardless of priority.

**Collection Management** marks each assigned aircraft with **Tasked** and its PIR.
The row shows the runway queue and release time, departure phase, en route ETA
or on-station activity. Select **Retask** to change the assignment.
The **Task Aircraft** list updates as you watch. **Review** opens the
restrictions for an aircraft that cannot take another order, including
its return for fuel or time in maintenance.

**Airfield traffic.** Open a Reaper feed at the start of the watch.
The view follows nearby traffic and zooms gently
as an aircraft takes off or approaches. Any manual adjustment takes over.
Press **R** to let it follow again. Opening any sensor from the map sets
the shared game clock to **1×**. Click the speed in the top right to choose
**1×**, **10×**, **50×**, **100×** or **1000×**, or use **↑** and **↓** to
step between speeds. Switching collectors within the sensor console or
returning to the map keeps the current speed. At higher speeds the radio
samples current calls and skips missed transmissions.
Each visiting flight keeps its callsign from approach through departure.
Switching feeds at the same field won’t replay a clearance. F-16, F-22 and
F-35 engines build from a low rumble as they line up, grow louder on the
runway and fade into the distance after liftoff. Leaving the airfield
feed cuts off its radio. The map, cameras and saved frames use the same
simulation time and position to determine sunrise, dusk and night.

If your aircrew spots an unidentified aircraft, choose **Report to J2**
on the sensor console, in the alert or under **Requirements** within 30
game minutes. The card shows the time left and stays available if the feed
goes offline in transit. The last position stays on the map for five
minutes. An available Blue fighter investigates automatically. J2 reports
the outcome even if the fighter loses contact or cannot confirm the
identification. Select **Review investigation** or open **Requirements →
Investigation results** to see the messages in sequence. These reports are
optional and do not change the main PIR score.

Aircraft radar turns with the flight track. At wide zoom you can follow
the coastline, ridges, roads and towns. Zoom in to inspect individual
piers and ships. Press **R** to return to the cue if you have panned away.

You can encounter Red patrols away from the assigned target. A return
on a broad radar sweep can resolve into a ship as you narrow the field.
Patrol ships and harbor support craft are distinct from a PIR's subject.
At Yulin a sortie can leave smaller ships in port. During optical
deception, netted shapes can appear on vacated berths. Compare the
harbor with imagery from out at sea before drawing a conclusion.

Visitors share the runway at Basa, Antonio Bautista and Andersen. Check the
wait and arrival estimate when tasking a collector. You can change or cancel
a queued launch. A radar-only aircraft gets a scenery view while the radar
is off at the field. You cannot take an exposure from that view.

**J-20 intercepts.** A nearby patrol can challenge the collector you are
watching. A Mandarin radio warning appears in red and the clock returns
to 1×. **Retask** starts a withdrawal and opens the assignment list.
**Proceed** gives you three to four minutes of exercise time to collect
if a target is in reach. Staying on course without answering also risks
loss. Closing the feed never cancels an engagement. Once an aircraft is
lost, its sensor shows static and the time the feed ended.

Under **Esc → Audio**, set the volume of radio calls, fighter takeoffs and ambient effects
separately, toggle captions or run a radio check. Synthetic voices and the
airfield scenery work offline. The visiting flights follow a fictional schedule
and the landscape is an artistic reconstruction.

**OPFOR sites** shows what threatens your collectors as it stands at the
watch time. An HQ-9B battery erects its launchers by its readiness: two of
four at its standing state, three once an ISR flight over its sector has
alerted it, all four when it has been alerted twice. Its engagement radar
turns to the nearest of your aircraft inside its envelope. A laser dazzling
site's domes follow the optical satellite overhead and park when there is
none; its beam is on only while that site is dazzling a pass, which is by
day, when optical satellites image. Each scene is lit by the sun at its own
place. The
**Threat** panel gives the same state in a line for every battery, laser and
jammer, and links each battery and laser to its scene. **Hangar** shows your
own aircraft the same way: a model of each of the seven types, with its wheels
down or up.

## The seven aircraft

| Aircraft | Starts | Sensors (the first is the one it opens on) | Supports | Risk inside a battery's reach | Limit |
| --- | --- | --- | --- | --- | --- |
| MQ-9A Reaper × 3 | Parked at Basa (two) and Antonio Bautista (one) | MTS-B turret: camera, 0.12 m, and infrared, 0.30 m. AN/APY-8 Lynx radar, 0.30 m, to 80 km | Camera: identify, classify, target. Infrared: a level lower. Radar: identify only, through cloud, darkness and camouflage | Full: 27% a period over Fiery Cross Reef, 50% at Yulin | Slow: three to four hours to Yulin or Fiery Cross. Every sensor needs the close orbit |
| MQ-4C Triton | Holding, Philippine Sea | AN/ZPY-3 maritime radar from either orbit: ship imaging, 2 m, and a ground strip map, 3 m. MTS-B turret within 68 km: camera, 0.6 m, and infrared, 1.2 m | Ship radar identifies large ships; the strip map detects; the camera classifies | Stand-off is low or none; the close look is 0.85 of a Reaper's | The turret is out of reach from stand-off off a defended target. The radar identifies nothing ashore |
| RQ-4B Global Hawk | Holding, Philippine Sea | MP-RTIP imaging radar, 0.6 m, from stand-off. Nothing else: the Block 40 has no camera | Identify only | None outside the ring at the reefs; about 11% off Yulin | Radar never classifies or targets |
| RQ-170 Sentinel | Parked at Basa | Video from a penetrating orbit at 50,000 ft: camera, 0.45 m, and infrared, 0.90 m. No radar | Identify and classify by day; identify in infrared | A quarter of a Reaper's: 7% over Fiery Cross Reef, 15% at Yulin | Six hours of fuel, twelve hours to turn round, one aircraft, cannot target |
| RQ-180 | Parked at Andersen, Guam | Imaging radar, 0.3 m, from a penetrating orbit. Nothing else | Identify only, through cloud and at night | An eighth of a Reaper's: 3% over Fiery Cross Reef, 7% at Yulin | Four to five hours away at the start, twelve hours to turn round, one aircraft |

Each aircraft carries what its real counterpart is publicly documented to
carry, and the operator of its sensor chooses among them. An aircraft opens
on the sensor it always used: the camera by day and infrared at night on a
close orbit, the radar from stand-off. The Reaper's radar is the new
capability: under cloud, at night or over camouflage it still makes a
picture, but a radar picture identifies by size, outline and layout and
supports nothing finer, so it answers the requirements that ask you to
identify and no others, and the Reaper still has to fly its close orbit
inside the defences to use it. None of the eight satellites carries both a
camera and a radar (WorldView Legion, Pléiades Neo and SkySat are optical;
Capella, ICEYE and Umbra are radar), so no satellite has a choice.

The two low-observable aircraft are there to give a choice, not an escape.
The RQ-170 is the only aircraft that can classify inside a missile battery's
reach at a risk a careful analyst would accept, but it has fuel for one look
of two to three hours and then is gone for half the day, so it answers one
defended requirement, not three. It cannot support targeting: the radars on
Fiery Cross Reef still need a Reaper's close orbit or a sharp satellite pass.
The RQ-180 puts a radar anywhere at little risk, in any weather, but a radar
only identifies, and the aircraft is on the ground four hours away when the
watch opens while the Global Hawk is already holding. Low observability
divides the risk; it does not remove it. Either aircraft can be lost.

What is public about these two aircraft is thin. The RQ-170 was acknowledged
in 2009 and its performance has never been published; an Army recognition
manual lists a span of 20 m, and satellite imagery of one beside an MQ-9
measures about 12 m. The RQ-180 has never been officially acknowledged. Their
sensors, speeds, altitudes, endurance and susceptibility in the game are
training values chosen to sit consistently beside the other aircraft, and the
RQ-180's shape in the Hangar is a representative one drawn from press
reporting. The Hangar says so under each model.

## What acts on the picture

| Condition | What you see | What it costs |
| --- | --- | --- |
| Look angle | A satellite low on the horizon sees a coarser, more oblique picture than one overhead. An aircraft on a close orbit wheels round the target and looks down at it from about 40°, from every side in turn; toward the sun the sea is washed out by glint. | Ground sample distance worsens off nadir; the level the image supports falls with it |
| Cloud | The cloud deck over the target, from the same seeded field the map and the METOC table show, with its shadows | A target under cloud is not seen; a low look angle has more cloud to look through |
| Darkness | An optical satellite has nothing to image without the sun. An aircraft turret opens on infrared; its daylight camera can still be chosen and shows the dark | Infrared shows shape and heat, not markings: one level lower. An exposure of the dark supports nothing |
| Imaging radar | Aircraft radar follows the flight track. Satellite radar stays north-up. Both image through cloud and darkness | Radar shows size, outline and layout. It can identify, never classify or target |
| Laser dazzle | A bright spot in the middle of the picture, larger the closer the laser is to the line of sight. Only targets near a laser site are exposed: in this laydown, those on Hainan | What is under the bloom is lost; a dazzle the Red commander orders also takes the payload offline for twelve hours |
| Radar jamming | Noise bands across the image | A heavily jammed image supports nothing |
| Downlink jamming | No connection to the satellite | No picture until the jamming lifts, three to five hours later; the console says when |
| Camouflage, concealment and deception | Nets, smoke and decoys over the target | An optical image, camera or infrared, supports detection at most; radar sees through it, a satellite's or an aircraft's |
| Commercial order | A browse preview while the pass lasts; the full image is delivered hours later, if the vendor does not give the pass to another customer | The image may arrive after the LTIOV |

## What works against you

- **OPFOR air defences.** Missile batteries on Fiery Cross Reef and at
  Yulin, a frigate at Scarborough Shoal, a fighter alert on Hainan and two
  batteries on the mainland. The risk to an
  aircraft is computed from readiness, willingness to fire, the share of the
  orbit inside the envelope, kill probability, range and the aircraft itself.
  Half of a six-hour orbit's risk is taken crossing into the envelope and the
  rest hour by hour. OPFOR's willingness to fire rises steadily through the
  day, and a battery goes to a raised state three hours after an aircraft is
  first detected in its sector. A hit shoots the aircraft down or sends it
  home for repair.
- **The Red commander.** A computer opponent reviews the picture every
  twenty to forty minutes. Red scouts can see a change in how many aircraft
  are parked at a Blue airfield. Local radars and occasional satellite looks
  can pick up aircraft in flight. Reports take time to arrive and lose value
  as they age. The commander uses these reports, public orbits and evidence
  of channel use to anticipate where you might fly. Your orders, intended
  targets and photographs stay private. Ships can change course in response
  to that estimate even when the player is looking elsewhere.
  At each review the commander can put one measure in
  motion, and he can have three in force or in preparation at once. A measure
  takes time to come into force (minutes for a jammer or a closure, hours for
  a destroyer or a battery) and lasts some hours. He shapes for the first five
  to seven hours, blinds until about midday and denies after that: deception, counter-reconnaissance, downlink jamming, satellite dazzle
  or jamming, airspace closures, a fighter patrol, a redeployed battery, a
  destroyer on picket, and attacks on your reporting channels. He weighs each
  satellite pass by the threat it poses: how sharp the sensor is at that
  geometry, whether cloud already hides the target, whether the imagery could
  be reported before his movements complete, and whether one of his lasers or
  jammers has the geometry to act. Each exercise draws its own commander, who
  favours one line of effort and neglects another, so two exercises seldom
  see the same orders. He interrupts at most one satellite in six hours, cuts
  one reporting channel at a time, and leaves your last electronic channel up
  when the other is already down. After the watch, expand the review
  history under **Where Red expected Blue aircraft** in the outbrief to see
  which reports reached Red, where the commander expected activity and
  when patrols changed course. Watches saved before this update retain
  their original opponent behaviour for replay.
- **The White Cell.** Seeded friction and support: a ground abort, a closed
  airfield, an exploitation backlog, a stand-off restriction, a collision
  avoidance manoeuvre, a pre-empted satellite, a severed cable, a geomagnetic
  storm, a moved deadline, a partner's tipper, a surge of commercial capacity.
  Each arrives at a time of its own, anywhere in the day, and lasts as long as
  what it models: a fouled runway is cleared in two or three hours, a cut
  cable takes most of a shift. The notice says until when.
- **The clock.** The watch is one continuous 24 hours. Nothing in it happens
  because a turn has come round. Requirements arrive through the day and each
  is due by its own LTIOV, which follows from what it asks: six to ten hours
  for a movement, eight to thirteen for a build-up, thirteen to nineteen for
  works on the ground, and three hours more at priority two. METOC issues a
  forecast at 0000Z, 0600Z, 1200Z and 1800Z. The line under the clock gives
  the next requirement due, the next forecast and the time left; the marks
  above the time bar are the LTIOVs of the requirements issued so far and the
  forecasts. An LTIOV extension adds four hours and can be asked for in the
  last three hours before the deadline.
- **Weather.** A seed selects fair skies, showers, a front, monsoon or a
  typhoon. A mountain can be visible from below the deck while its summit
  disappears into cloud. Overcast softens shadows. Wind carries rain across
  the lens and raises whitecaps at sea. Storms can light up the cloud deck
  in an optical feed. The system’s reduced motion setting disables lightning
  flashes.
- **The questions.** Some requirements are wrong: what is at the target is
  benign, or is a different threat from the one asked about. Report what the
  imagery shows.

## The view from an aircraft's turret

While a feed is live, use the aircraft’s optical or infrared turret to look around.
The console keeps your assignment and playback speed when the feed enters standby.
On reacquisition, it points at the PIR in range.

- **Pitch, zoom and yaw** share a panel on the right. Click or hold the arrows,
  use **A** and **D** to swivel, or click a bearing on the compass strip. The
  yaw readout shows the current heading in degrees. In a plan view, the
  arrows pan across the picture.
- **H** turns the camera ahead to the horizon. The globe's Surface view of such an aircraft opens the same way.
  **Page Up** and **Page Down** lift and lower the line of sight. **Shift + arrows** or a drag looks around.
  The wheel and **+ / −** change the lens. **R** puts it back on the target.
- **The pitch slider** beside the zoom slider reads and sets the line of sight: the top of its track is level (0°),
  the bottom straight down (90°). It follows every other way the look moves. The keys go 14° above level; the mark
  then stays at the top and the readout says how far above.
- **Task** opens the current aircraft's orders beside its live feed. You can launch, retask,
  cancel a queued launch or recall the aircraft here. **Esc** closes the panel. The game clock
  continues to run. Click the speed at the top right to change it without leaving the feed.
- The red dot and **Live** mark the view ahead. Return to a target to use the shutter.
- Aircraft that carry only radar show **Airfield view** at launch and on return.
  The radar is off and the shutter is disabled in that view. Over a PIR,
  radar looks at the ground or sea. A satellite looks along its pass.

On an aircraft radar feed, **TRACK UP** shows the direction of travel at the top of the image.
The compass points north as the aircraft turns. A Global Hawk can circle a stand-off station
while keeping the reef centred. **AZ** is the bearing from the reef to the aircraft. Each
exposure keeps the orientation at capture. Previously recorded radar pictures remain north-up.

To see the handoff in seed 42, task **MQ-9A 03** to **PIR-3, Fiery Cross Reef** on a
close orbit at about 00:01 UTC. Watch the launch from Antonio Bautista Air Base.
When the picture switches to **Standby**, increase the speed in the top right.
At about 01:48 UTC the radar should pick up the reef. Slow down and watch the
turret take over when the aircraft closes to camera range. Weather, launch queues
and later orders can change the timing.

In a live view, the horizon, clouds, sun and night sky follow the aircraft's
position and the watch clock. Wind raises whitecaps and rain streaks across
the lens. The airfield view is for observation only. To collect evidence,
return to a PIR and use the shutter while a target is in range.
Sources for the star data are in `watchfloor/web/assets/ATTRIBUTION.md`.

### Places to look for

- At Basa, watch the departing fighters from the holding area. After
  liftoff, turn back toward the tower to find the shaded fighter stands
  and the curved roofs of the maintenance hangars.
- At Antonio Bautista and Andersen, check the entry markings as your
  aircraft taxis and follow the ground crews along the apron.
- At Fiery Cross Reef, follow the runway to the north spit. Compare the
  buildings and service roads in daylight imagery and radar.
- At Yulin, compare the harbour and the offshore search area. Pay attention
  to the size and shape of vessels in the service basin and at the piers.
  To see how weather changes the evidence, send **RQ-170 01** to **PIR-2**
  on a close orbit at the start of seed 42 or 73. Around 01:43 UTC, the
  camera can see the harbour through gaps in the clouds in seed 42. The
  same view is clear in seed 73. Check the image before reporting an
  empty berth.

These are original, procedural scenes. The regional coastline, photographs
and charted locations guide the layouts. Individual buildings, streets,
vegetation and intervening terrain are artistic approximations. Nearby
vehicles and pedestrians are drawn when a crew is watching. Their positions
come from the watch clock, so returning to a view at the same time preserves
continuity. Parked vehicles and static displays stay put.

## Quick start

Requires Python 3.10 or later and a browser with WebGL. No model API key is
needed. The built browser assets are in the repository.

```bash
git clone https://github.com/ThisIsJimmy1998/Watchfloor.git
cd Watchfloor
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m watchfloor.continuous_server --port 8765
```

Open [Watchfloor locally](http://127.0.0.1:8765). The local application binds
only to loopback, keeps browser sessions apart and saves each exercise under
`runs/continuous/`. Stop it with Ctrl+C. If `APP_PASSCODE` is set the local
server refuses to start; use the authenticated Streamlit host instead.

The Streamlit launch opens the same game by default:

```bash
.venv/bin/python -m streamlit run watchfloor/app.py
```

Open [the watch](http://localhost:8501), or
[the turn trainer](http://localhost:8501/?mode=trainer). The Mac launcher and
`deploy/start.sh` start this host.

**New exercise** in the outbrief draws another seed, and offers the heavy
requirement load. A seed fixes the requirements, their ground truth, the
weather, the day the satellites' orbits are flown on, the Red commander's
disposition, the White Cell's events and every roll of the dice.

The offline HTML includes 32 engine-generated seeds at the chosen requirement
load. New Game favours unplayed seeds. The active seed survives a reload when
browser storage is available. Load game can switch back to a bundled seed to
open a matching save. The local server draws from the full seed range.

To make one self-contained HTML file that plays in a browser with no server:

```bash
npm ci
npm run build
.venv/bin/python scripts/standalone.py dist/Coral-Sentry.html --seed 42
```

### Publishing the standalone file with GitHub Pages

`.github/workflows/pages.yml` builds that file, plays its watch to the end and
publishes it. It runs on a push to `main` or to
`codex/watchfloor-continuous-world`. Two repository settings must be made by
an owner first; a workflow cannot make them:

1. **Settings > Pages > Build and deployment > Source: GitHub Actions.** Until
   this is set the repository has no Pages site and nothing can be deployed.
2. **Settings > Environments > github-pages > Deployment branches.** GitHub
   allows only the default branch to deploy. To publish from
   `codex/watchfloor-continuous-world`, add it there.

The workflow's first job reads the Pages setting and stops with these
instructions if it is missing, before anything is built. Pages on a public
repository is a public web address.

## Where your work is kept

The server holds the compiled exercise and the clock. Your orders, exposures,
worksheets and reports are kept in the browser that played the watch, with the
pictures in the browser's own database. Clearing site data removes them. The
watch is replayed from that record, so a reload, a saved game and the outbrief all
give the same result.

A named save (**Esc → Save game**) is that record, the time on the clock and where
you had the interface, and nothing else: no ground truth and no pictures. It
is a few kilobytes. Saves are kept in the browser under their own keys, so a
new watch never touches them, and one is loaded only into the exercise it was
made in (the same seed, load and exercise data); a save of anything else is
refused with the reason. Loading a save keeps the watch you left, once, as
"The watch you left", in case the load was a mistake. After a load the
exposures' pictures are drawn again from their records where the browser does
not hold the right ones, so the library and the exploitation desk work as they
did. A watch gone back to and played the same way gives the same outbrief as
one never saved.

**Export** gives a save as a file and as one line of text to copy; **Import**
takes either, and checks it before it joins the list. That moves a watch
between browsers and keeps it through cleared storage. A page shown inside
another site's frame is often not allowed to download a file or to keep
storage: the game finds out what it can, offers the text first where a
download would fail, says plainly when the browser is not keeping saves, and
never opens a browser dialog. In Streamlit, **Export player ledger** downloads the
requirements issued and due through the saved time; it never carries the
ground truth or Red's decisions.

## Data and presentation limits

- **Orbital replay.** The exercise day starts at 00:00 UTC on one of the
  seven days after the newest cached element epoch; the seed chooses which,
  so the pass schedule differs between exercises. The tracks are propagated
  with Skyfield and SGP4 from public CelesTrak elements, which are up to nine
  days old by the end of the latest day. They are a replay, not a live feed.
  A satellite's ground sample distance and its national or commercial status
  are training values assigned to a real orbit.
- **The browser holds the truth.** The compiled exercise, with the ground
  truth of every requirement, is sent to the browser, which adjudicates the
  watch. The interface withholds it until the outbrief; that is a rule of the
  game, not access control. Do not use the game where a trainee must be
  prevented from reading the answers.
- **Illustrative imagery.** The game renders original 3D models at the
  sensor's resolution and viewing angle. Length, outline, layout, wake and
  shadow help an interpreter distinguish them. The sensor responses and
  terrain are approximations for play.
- **Simple flight.** Aircraft fly great-circle routes at a cruise speed, with
  turnaround and repair times. Simulated endurance is six hours for the
  RQ-170, 30 hours for the RQ-4B and 24 hours for the other aircraft.
  Transit and holding count against the same budget across retaskings,
  including time flown before the watch. The three Blue airfields share
  runway time between local air traffic and collectors. Flight clearances
  and basing rights beyond those airfields are simplified.
- **Mobile and fixed subjects.** Red patrols, scouts and deployments
  follow the watch clock, including when no camera is on them. At a fixed
  installation, moving crews and vehicles can change the picture while
  the site stays in place. Some requirements depend on seeing what
  remains moored or parked. A subject keeps its named sector as it moves.
  The analyst searches among fishing and merchant traffic, marks fixes
  and reports course and speed. Civilian sailings are fictional.
- **Red and White are rules.** The Red commander and the White Cell follow
  the turn trainer's doctrine model and event pool with seeded choices. No
  language model plays either role in this edition, and there is no Blue
  advisor. Those remain in the turn trainer.

The [design note](docs/CORAL_SENTRY.md) gives the rules and their sources, and
the [payload contract](docs/CONTINUOUS_CONTRACT.md) describes what the server
hands the browser.

## Verification

With the Python and npm dependencies installed and Node 22 or later:

```bash
.venv/bin/python -m pytest -q
npm test
npm run build
.venv/bin/python scripts/release_offline.py --output dist/Coral-Sentry.html
```

`npm test` runs the rules in Node: geometry, the weather field against the
Python trainer's values, satellite access, sensor reach, what an image
supports, engagement risk, dazzle and jamming, the Red commander, the replay
of a watch, reporting and scoring. `scripts/release_offline.py` builds
standalone files for seeds 42 and 73 in a temporary directory, checks that
each is self-contained, and plays each to the end with a scripted analyst
(`scripts/verify-watch.mjs`): the watch must run, an idle watch must lose and
the scripted analyst must score at least 55. Under each watch it prints how
the subjects under way were found. Only then does it write the requested
file.

`scripts/make_fixtures.py` rewrites the stored exercise the Node tests play
(`frontend/tests/fixtures/world-42.json`) and the reference values that hold
`frontend/src/tracks.js` and `frontend/src/sorties.js` to
`watchfloor/tracks.py`. Run it after a change to what an exercise contains.

To play the start of a watch in a real browser against a running local
application (the typed briefing, the four steps, the speeds, task an aircraft,
ride a satellite pass, take an exposure, exploit it, file a report, save the
watch, play on, go back to the save, export and import it, reload, read the
outbrief):

```bash
.venv/bin/python -m watchfloor.continuous_server &
npx playwright install chromium
npm run test:browser
npm run test:fpv
```

`scripts/verify_local.py` compares a running local application with this
checkout, and `scripts/verify_display_orbits.py` compares every exported orbit
sample with a separate calculation.

## Source layout

```text
watchfloor/sentry.py                 Operation CORAL SENTRY drawn for one seed from the trainer's scenario,
                                     each aircraft's sensors, and the two low-observable aircraft
watchfloor/tracks.py                 subjects under way: true tracks, locating reports and the estimate's
                                     arithmetic; neutral shipping; sorties from Fiery Cross; and the switch
watchfloor/continuous.py             the compiled exercise: scenario plus pinned SGP4 orbits
watchfloor/continuous_server.py      local application, sessions, saves and the clock checkpoint
watchfloor/continuous_app.py         Streamlit host
watchfloor/engine.py, risk.py, weather.py, doctrine.py, scoring.py
                                     the turn trainer's rules, which the game's rules are ported from
frontend/src/game.js                 the watch: a replay of the analyst's decisions against the exercise
frontend/src/sensors.js, threat.js, weather-field.js, red-commander.js
                                     access and resolution, air defence and counter-space, cloud, Red
frontend/src/tracks.js               the estimate of a subject under way, fixes, course and speed, search reach,
                                     and the neutral vessels near a place
frontend/src/sorties.js              where each aircraft of a sortie is at a time: stand, taxiway, runway, patrol
frontend/src/target-scenes.js, target-models.js, sensor-view.js
                                     what is at each target and how each sensor sees it
frontend/src/world-frame.js, world-ground.js, sensor-aim.js
                                     the one world the sensors look at: its frame, the sea and country of
                                     the map round the targets, and where each sensor is pointed
frontend/src/viewfinder.js, camera-session.js, exploit.js
                                     the sensor console and the exploitation bench
frontend/src/cast.js, transmission.js
                                     the mission briefing and the typed transmissions of the briefers
frontend/src/workflow.js             the watch in four steps: what is waiting at each, and which needs the analyst
frontend/src/saves.js, saves-ui.js, pictures.js
                                     named saves, their dialog, and the exposures' pictures drawn again from the record
frontend/src/reporting.js, report-desk.js, scoring.js, outbrief.js
                                     the report, its scoring and the outbrief
frontend/src/site-viewer.js, shore-scene.js, defence-sites.js
                                     the OPFOR site reference and its animated scenes
frontend/src/hangar.js, gallery-aircraft.js, tracking-art.js
                                     the Hangar's five aircraft models and their chart silhouettes
frontend/src/world.js, main.js       the globe and the watch floor around it
frontend/tests/                      rule tests (Node) and the browser play-through
scripts/                             standalone export and release checks
watchfloor/web/continuous.js, .css   the bundled browser application
watchfloor/web/assets/               Earth imagery and artwork, with credits
```

## Legacy turn trainer reference

The sections below describe the retained **turn-based trainer**, opened with
`?mode=trainer`. The game above ports its rules to one running clock; where the
two differ, the [design note](docs/CORAL_SENTRY.md) says how.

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
select this legacy workflow. The root URL opens the continuous watch. Existing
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
| Susceptibility | 1.0 for a medium-altitude Reaper, 0.85 for a high-altitude aircraft. In the continuous game, 0.25 for the RQ-170 and 0.12 for the RQ-180 |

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
  guardrails.py    the network allow-list; scenario text passed to models as data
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
- **Red satellite coverage is simulated.** The exercise generates limited observation windows from the scenario seed. Red receives delayed reports of activity alongside its radar and airfield reconnaissance. These windows do not model the trajectories of individual real-world satellites.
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
- **Browsers.** Playwright exercises the game in Chromium and WebKit, including simulated touch controls. Physical touch devices may behave differently.
- **Dependencies.** Tested with the versions in `requirements.txt`; the Streamlit range is capped at the tested release. The PDF export needs `reportlab` (the printable HTML page does not).

### Security and data handling

- Outbound requests go only to the allow-listed model endpoint and to the orbit catalogues. The browser views make no network requests.
- Secrets are read from the environment or `.env`, which is git-ignored. A key entered in the app stays in that browser session's memory and is never written to disk or to the log. Saved exercises and logs are written under `runs/`, also git-ignored.
- The trainee's free-text inputs are sent to the configured model as data.
