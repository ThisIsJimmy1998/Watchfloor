# Operation CORAL SENTRY on one clock

This note records how the continuous game (3.1) was made from two earlier
editions: the turn trainer (2.2.4), which had the rules, and the continuous
"Coral Horizon" photography game (3.0), which had the look. It says what was
kept from each, what changed, and what was left out.

## The aim

Version 3.0 replaced the trainer's exercise with eighteen photo assignments
over invented traffic. It was handsome and it had a camera, but it had lost
the exercise: no ground truth to find, no risk in sending an aircraft, no
weather to plan round, no opponent with a plan, no report that could be right
or wrong for a reason. Version 3.1 puts Operation CORAL SENTRY back under the
3.0 interface and makes one deliberate change to it. In the trainer the player
tasked every collector and was handed a written finding. In 3.1 the player
tasks only the aircraft, operates every sensor, and reads the imagery.

## What each edition contributed

| From the turn trainer (2.2.4) | From Coral Horizon (3.0) |
| --- | --- |
| The scenario package: ten requirements with truth, benign and different-threat variants; four sectors; bases; air defences; laser and jammer sites; the White Cell's event pool; three reporting channels | The 3D globe with historical Earth imagery, day and night, and real orbits drawn from public elements |
| The seeded draw of requirements, twists, weather and events (`scenario.prepare_exercise`, `engine.Engine`) | One 86,400-second clock with pause, five speeds and rewind |
| Engagement risk for aircraft (`risk.py`) | The sensor console: frame, zoom, shutter |
| Laser dazzle and radar jamming (`risk.py`) | The spoken briefing with three portraits |
| The cloud field and cloud-free line of sight (`weather.py`) | The timeline, the side panel, the hangar of aircraft artwork |
| The Red commander's doctrine (`doctrine.py`) | Local server, Streamlit host and single-file standalone export |
| The interpretation report, its channels and escalation (`reportfmt.py`, `engine.py`) | Saved exposures kept in the browser |
| | The animated HQ-9B battery and laser dazzling site built for the shore camera (`defence-sites.js`), now the OPFOR site reference |
| The 100-point score against ICD 203, ICD 206 and collection doctrine (`scoring.py`) | |

The Python modules of the trainer are unchanged and still run the turn
trainer. The game's rules are ports of them to JavaScript, because the game
is adjudicated in the browser. `watchfloor/sentry.py` calls the trainer's own
draw, so seed 42 deals the same requirements, twists and weather pattern in
both editions; a test holds it to that.

## From turns to a clock

The trainer had four six-hour turns. The game keeps them as four reporting
periods on one clock, because the Red commander, the White Cell, the METOC
brief and the reporting channels all work by the period.

| In the trainer | In the game |
| --- | --- |
| A requirement is issued on a turn and due at the end of a turn | Issued at a time (an injected requirement arrives some minutes into its period) and due at the end of a period: its LTIOV |
| An aircraft is on station for the turn it is tasked | It flies a great-circle route at its cruise speed, climbs, holds an orbit, and stays until recalled, turned away or hit. A Reaper from Basa needs about two hours to reach the Bashi Channel |
| Engagement is rolled once a turn | The same period probability *p* is split: 1 − (1 − p)^0.5 on entering the orbit and 1 − (1 − p)^(1/12) for each further hour, so six hours on station carry exactly *p* |
| A satellite pass is tasked and yields a finding if the weather allows | Passes are computed to the second from the orbit. Nobody tasks them. The player must be on the sensor during the pass and take the exposure |
| Red acts once a turn on a snapshot of what it could observe | The same, at the start of each period. Moves that take time (a fighter patrol, a redeployed battery, a picket, reconnaissance of an airfield) take effect a period later |
| A report goes out on a channel at the end of the turn | A report is filed at any time and arrives at once, a period later by courier, or not at all if the channel is down |
| The turn ends when the player says so | The clock runs. It holds itself when a satellite reaches an open requirement, when a requirement arrives, an aircraft arrives or is engaged, and when J2 or the White Cell reports |

The watch is a pure function of the seed and the player's log of decisions
(orders, exposures, reports, escalations). Every random outcome is a hash of
the seed and a label, never a call to a random number generator, so a reload,
a rewind and the outbrief reach the same result, and an order cannot change
anything that happened before it. Tests hold the game to both.

## The new mechanic: operate the sensor, read the image

**Access.** A satellite can image a target while it is above its minimum
elevation (30° for optical, 25° for radar, as in `orbits.py`). Passes last
from one to five minutes. An optical satellite's ground sample distance is its
nadir figure divided by sin(elevation)^1.3, so the picture is sharpest at the
top of the pass. An aircraft's is its reference figure scaled by slant range.
Optical sensors need the sun at least 10° above the horizon at the target; an
aircraft turret switches to infrared at night, a tier coarser.

**The picture.** Each requirement has a scene of what is really there, built
from the trainer's truth for the variant drawn: ships with measurable hulls,
piers, aircraft, radars, barges, nets. The sensor view renders it at the
sensor's resolution and look angle with the sun where it is, the cloud deck
from the exercise's own weather field over it, and whatever OPFOR is doing to
that pass. A satellite gives a rectified plan view with relief displacement,
radar a plan view lit from the radar, an aircraft an oblique view.

**What the image supports.** Each exposure is rated, out of the player's
sight, for the level of knowledge it could support: none, detect, identify,
classify or target. Sharpness sets the ceiling (medium for identify, high for
classify, very high for target). Radar stops at identify and only where size,
outline and layout are enough. Infrared is one level below the same optical
image. An image with under a quarter of the evidence in frame and clear of
cloud supports nothing; under six tenths, detection only. Camouflage holds an
optical image to detection. A dazzled or jammed image supports nothing.

**The worksheet.** The player answers two or three questions about the image,
each with "not determinable from this image" as a choice. The outbrief
compares the answers with what that image could show: full credit for the
right answer, half for holding back when the image could have shown it, none
for a confident answer the image cannot support.

**Laser dazzle** follows `risk.py`: the chance on one optical pass is the
site's base risk, times a horizon mask (nothing below 15° elevation from the
laser, rising to full effect at 35°), times exp(−(θ/25°)²) for the angle θ at
the satellite between the target and the laser. A dazzled picture has a bloom at
its centre whose size grows with the effect. The watch sets a laser site's
base risk at 0.45 (`sentry.SITE_RISK`); the trainer's scenario file keeps its
0.25. The trainer resolves one tasking a period, and at that figure a player
who rides every pass met a dazzle in about one watch in three. At 0.45, over
43 seeds with a scripted analyst playing, two watches in three have at least
one dazzled daylight pass over a requirement; 12% of all daylight optical
passes over requirements are dazzled, and 42% of those over Hainan, the only
targets the three sites can reach. When the Red commander orders a satellite dazzled or jammed on a pass,
the site that does it is named, the effect is certain for the scene it is
aimed at and absent for the same satellite looking at another sector, and the
payload is offline for the next twelve hours.

**Jamming.** A jammer near a radar scene puts noise bands across the image,
with the same distance falloff as the trainer. Downlink jamming is different:
the Red commander denies one satellite's downlink for a period, and the
console shows no connection.

## The Red commander in the watch

`red-commander.js` began as a port of `doctrine.py` and keeps its stages,
lines of effort, moves and budget. The trainer's commander saw a pass as a
satellite, a sector and a time. On the watch's fixed constellation that gave
him the same picture on every seed, and he gave the same orders: in the third
period he interrupted CAPELLA-14 on every seed tried, and in the fourth
CAPELLA-13. The watch's commander differs in four ways.

- **The pass as a threat.** The snapshot gives each satellite's most
  threatening pass over each sector this period with what Red could work out
  for himself: elevation and sharpness from the public orbit and the
  published sensor, the chance of a clear line of sight from his own weather,
  how much time remains to read and report the image before his movements
  complete, and which of his lasers or jammers, if any, has the geometry to
  act. A camera's sharpness counts; a radar's hardly does, since radar
  identifies and no more. Cloud under a quarter clear means no measure is
  spent on that pass. A satellite he has already knocked out is not offered.
- **His own programme.** He knows which of his activities are under way this
  period. A sector with nothing under way is worth little protection.
- **A disposition.** Each exercise draws a commander who favours one of the
  three lines of effort (×1.14) and neglects another (×0.9), and whose
  judgment moves each option by up to 8% either way. Both come from the seed,
  so one exercise always has the same commander.
- **Restraint.** One satellite interruption a period, each one already
  ordered making the next worth a fifth less; a dazzle only from the second
  stage on; an interruption only where a site has at least a fifth of its
  full effect on that pass; one reporting channel a period; and no channel
  cut at all when one is already down for the period, whatever took it down.
  Before this last rule, in 9 of 43 scripted watches weather or an outage had
  one channel down in the final period while Red cut the other, and no report
  on a requirement issued in that period could arrive in time.

Over 43 seeds with a scripted analyst playing, the commonest set of satellite
moves in the third period is now made on 42% of seeds and in the fourth on
53%, from 100% in both; the commonest whole set of orders in either period is
made on 7% and 19%. The exercise day also varies by seed (below), which moves
the passes themselves.

## What was changed on purpose

- Each seed is played on its own day. `build_world` draws the exercise day
  from the seven that follow the newest cached element epoch, so the same
  real orbits give a different pass schedule from one exercise to the next.
  Elements are propagated up to nine days; a satellite whose elements would
  be stale before the watch ends narrows the choice of day.
- A close orbit is a tight wheel over the target: 9 km round it from 7.6 km up
  for the Reaper, 15 km from 15.2 km up for the Triton, so the turret looks
  down at 40° to 45° and sees the target from every side in about ten minutes.
  At 35 km the look was 12°, nearly side-on. Sharpness on the orbit is as it
  was (0.12 m and 0.60 m); the turret still reaches a neighbouring target out
  to 60 km and 68 km, shallower and coarser. Engagement risk is unchanged: it
  is computed for the station, which is deep inside the envelope either way.
- The OPFOR site scenes show the watch. `siteState(world, sim, site, t)`
  reads what a site is doing at time t and nothing later: a laser's domes
  follow the optical satellite highest above its 15° mask and its beam is on
  only during a pass it is dazzling; a battery's erected launchers follow its
  readiness (two at 0.80, three at 0.88, four at 0.95) and its engagement
  radar the nearest aircraft in its envelope. Reconnaissance of an airfield
  raises a battery against sorties from that field only, so it is told in
  words and not shown in the launchers.
- Satellites are not tasked. This removes the trainer's limit of one
  requirement per satellite per turn and replaces it with the player's
  attention: two passes at once cannot both be ridden well.
- The player takes and reads the image. The trainer's evidence cards (the
  written findings) are now the scenes' ground truth and the outbrief's text.
- Commercial satellites show a browse-quality preview during the pass. The
  full image is delivered six hours later (two under a surge), and the vendor
  may give the pass to another customer, as in the trainer.
- The score keeps the trainer's nine components and weights. Accuracy now
  also counts the exploitation worksheets, and "asset matched to requirement"
  is judged on exposures rather than taskings.

## What was not carried over

- **Live language models.** The trainer could run Red, White and a Blue
  advisor on a model. The game uses the rule-based Red commander and a seeded
  White Cell only, and has no advisor.
- **The instructor view** and the ten-vignette evaluation battery remain in
  the trainer.
- **The archive image** the trainer offered on turn one.
- **Fuel and endurance.** An aircraft holds until told otherwise. The one
  exception is the RQ-170, added after the reconciliation (below).
- **3.0's photo assignments**, fleet gallery, album and scripted flybys. Its
  aircraft hangar is kept. So are the HQ-9B battery and laser site scenes
  added to 3.0 on 15 December 2026: the two assignments that pointed the shore
  camera at them (PIR-19 and PIR-20) are gone with the rest, and the scenes
  now open from **OPFOR sites** and from each battery and laser in the Threat
  panel, lit by the sun at the watch time and doing what the watch has them
  doing.

## Two low-observable aircraft

The watch adds one RQ-170 Sentinel and one RQ-180 to the trainer's five
aircraft. They are data in `watchfloor/sentry.py` (`AIRCRAFT` and
`LOW_OBSERVABLE`), not in the trainer's scenario file: the turn trainer's
rules, saved exercises and seeded draws rest on its roster of five, and the
same seed must go on dealing the same exercise in both editions. The first
five aircraft of a compiled watch are the trainer's, in its order.

No rule was changed for them. Engagement risk is `risk.py`'s chain with its
existing susceptibility term, the factor that already separated a Reaper
(1.0) from a high-altitude aircraft (0.85). Their sensors go through the same
resolution tiers and the same rule that radar identifies and never classifies.
White Cell events, airspace closures, the stand-off restriction and Red's
detections apply to them as to any aircraft.

| | RQ-170 Sentinel | RQ-180 |
| --- | --- | --- |
| Public record | Acknowledged 2009. Flying wing, one engine, electro-optical and infrared video. Performance unpublished; open estimates of about 50,000 ft and five to six hours | Never acknowledged. Reported since 2013 as a large, very low-observable, high-altitude, long-endurance flying wing with an imaging radar and passive electronic sensors |
| Base | Basa. Its estimated endurance would not cover Guam to the South China Sea and back | Andersen, Guam, on the ground at D1 0000Z |
| Speed, altitude | 700 km/h, 15.2 km | 740 km/h, 18.3 km |
| Sensor | Video from a 15 km orbit, a look from about 45°: 0.45 m by day (high: classify, not target), 0.90 m infrared at night (identify) | Imaging radar from a 22 km orbit: 0.30 m (identify only) |
| Susceptibility | 0.25 | 0.12 |
| If hit, share shot down | 0.6 | 0.5 |
| Turnaround | 12 hours | 12 hours |
| Endurance | 6 hours | Not limited within the day |

Every figure is a training value. The sensor figures were chosen to sit in
the existing table, not to describe the real sensors: the RQ-170 flies twice
as high as a Reaper behind a smaller aperture, so it is given the tier below
the Reaper's; the RQ-180's radar is given the one-foot class that open
sources publish for airborne spotlight radars. The electronic sensors the
RQ-180 is reported to carry are not modelled.

**The one new mechanic is fuel, and only for the RQ-170.** An aircraft whose
data gives `endurance_hours` leaves its orbit when the fuel left is what the
flight home needs, with ten minutes in hand. The tasking option says how long
it can hold and when it must leave, and an order it could not fly is refused.
Without this the RQ-170 could be launched once and held inside a missile
envelope all day at a quarter of the risk, and every defended requirement
would have one obvious answer. With it the aircraft gives one look of two to
three hours over Yulin or Fiery Cross Reef and is then turning round for half
the day. No other aircraft has the field, so no other aircraft changed.

Two simplifications are left as they were. OPFOR detects a low-observable
aircraft on station in a defended sector as it detects any other, so its
presence still raises the sector's alert state in later periods. And the
score's force-preservation component counts aircraft, so one loss among seven
now costs a little less than one among five did.

## Red moves: locate and track

The rules for this are built and tested and are **switched off** in this build
(`tracks.LIVE` in `watchfloor/tracks.py`, carried to the browser as
`meta.moving_targets`). With the switch off every requirement is collected at
its named site exactly as before, and the tracks and reports ride in the
exercise unused. The switch waits for the sensor side: a console that cues to
an estimate, a scene that moves along its track, and a way to mark a fix.
What follows is how the watch is played when it is on.

**Which subjects move.** A requirement is tracked for every one of its
variants or for none, so that being tracked says nothing about what is there.

| Requirement | Feared | Benign | Different threat |
| --- | --- | --- | --- |
| COMBATANTS, Bashi Channel | Two destroyers in transit: a base course of 208° to 224° through the Luzon Strait at 16 to 20 kt, zig-zagging 8° to 18° either side, a leg of one to two hours | Cable ship and tug on the same course at 5.5 to 7 kt | Tender and surfaced submarine at 9 to 12 kt |
| SAG, east of Scarborough Shoal | Cruiser and three frigates forming up: a racetrack at 10 to 13 kt inside 42 km of the named point, a turn every hour to hour and a half | Four bulk carriers drifting south-west at about a knot | Replenishment group stopped, drifting at under a knot |
| The other eight | Fixed sites | | |

A transit that reaches the edge of its operating area (300 km from the named
site) takes station there on a racetrack at patrol speed. A track never
crosses the charted coast (15 km clear of the 1:50m coastline the game
draws), never leaves the theatre, and keeps 22 km from every other
requirement's site. The requirement's sector does not change: the air-defence
picture, Red's programme and the closures are the sector's, and the operating
area is sized so that they still describe the subject.

SORTIE at Yulin and the towed pens of BARRIER's benign variant are left as
fixed sites. Each has a fixed part (piers, an island) and a part that would
leave it, and one exposure is graded on how much of one site's evidence it
shows; splitting them needs a change to how findings are graded.

**What the analyst is given.** A last report comes with the requirement and a
new one ten to forty minutes into each later period while the requirement is
open: a position, a time, a course and a speed from another source. It is one
to four hours old when it arrives. The position is the subject's own, two to
eight kilometres out. The course and speed are what the source saw the
*feared* activity make good over three hours, within 20° and 3 kt, whatever is
really there: so a report cannot give the variant away, a group working a
racetrack is reported as nearly stationary and not as steaming off on its
present leg, and a cable ship reported at a destroyer's speed is found well
astern of where dead reckoning puts it. That is evidence, and it is earned by
looking.

**The estimate.** Dead reckoning from the newer of the last report received
and the last fix made, on the course and speed last reported or, once two
fixes stand whose exposures are twenty minutes to three hours apart, the
course and speed made good between the two most recent. A course made good is
used for one reporting period after its later fix. With the estimate goes a
radius: 8 km for a report or 1 km for a fix, growing each hour by
√((v·sin σ)² + δ²), with σ and δ the error in course and speed (20° and 3 kt
reported, 15° and 2 kt made good). About the datum lies the farthest-on
circle, which the class's top speed (30 kt) cannot have left. Over forty
seeds, in the hour after a report the feared transit lies inside the radius
86% of the time and the feared racetrack 73%; something else, moving
otherwise than reported, is outside it more often than not and always inside
the farthest-on circle.

The estimate at any moment uses only the reports received and the fixes
marked by that moment. It is a pure function of the exercise and the log, so
the watch still replays, and a fix marked later never moves where a sensor
was pointed earlier.

**Everything is addressed to the estimate.** An aircraft tasked to a moving
requirement is sent to the estimate, and its orbit goes with it: a little
each minute, and at the aircraft's own speed when a new report or a fix moves
the estimate at a stroke. The satellite accesses listed, the clock's hold
when a pass arrives, the weather, the counter-space risk and the engagement
risk are those of the estimate. Whether the subject is in the picture depends
on where it truly is.

**A fix.** The analyst marks, on one delivered exposure, where the subject is.
Nothing confirms it. It is the subject's position at the exposure's time,
known from the moment it is marked; a mark on empty sea is believed and
misleads the estimate. Marking the same exposure again replaces the mark, and
a mark can be withdrawn.

**The search.** Each kind of sensor can be made to look a certain distance
from its cue: how far the operator may steer and a quarter of its widest
field beyond.

| Sensor | Widest field | Steering | Search reach |
| --- | --- | --- | --- |
| Optical satellite | 40 km | 30 km | 40 km |
| Radar satellite | 100 km | 50 km | 75 km |
| Turret (MQ-9A, RQ-170, MQ-4C close) | 12 km | 12 km | 15 km |
| MQ-4C maritime radar, stand-off | 200 km | 150 km | 200 km |
| RQ-4B imaging radar, stand-off | 100 km | 100 km | 125 km |
| RQ-180 imaging radar | 60 km | 60 km | 75 km |

The optical satellites' and the turrets' figures are the console's today. The
radars' are proposed with these rules and are not yet in the console: a
wide-area radar's part in the watch is to find. On seed 42 a Reaper sent from
Basa on the report alone arrives two hours later at an estimate that could be
45 km out, with a sensor that searches 15 km; the Triton's radar covers the
whole area, cannot say what the contacts are, and fixes them for the Reaper.
Over forty seeds, on reports alone the feared transit is within a turret's
reach of the estimate 45% of the time in the hour after a report and 17% two
to four hours after; within an optical satellite's 87% and 50%; within a radar
satellite's 96% and 74%; and always within the maritime radar's. A cable ship
reported at a destroyer's speed is never within a turret's or an optical
satellite's reach of the estimate, and always within the maritime radar's.

**The worksheet and the score.** A moving requirement's worksheet has two more
lines: course (eight compass points, or none: stopped or drifting) and speed
(stopped or drifting, under 8 kt, 8 to 15, 15 to 25, over 25). They are graded
with the other lines, each line worth the same, so the worksheet is still one
rate inside the accuracy component and the outbrief still totals 100. A fixed
requirement's worksheet and score are unchanged. The answers are the true
track's: the course and speed of the leg under way at the exposure's time,
with a neighbouring band also right within 10° or 1 kt of its edge. They can
be had two ways. An image that identifies shows the heading of the hulls, and
an optical or infrared one shows the wake, whose transverse waves lie
2πV²/g apart (11 m at 8 kt, 38 m at 15 kt, 106 m at 25 kt); a radar image
shows the hull and not a wake that can be measured. Or two of the analyst's
fixes, both within 3 km of the subject, twenty minutes to three hours apart
and no more than three hours from the exposure, give the course and speed
made good, whatever the image. Where neither serves, "not determinable" is
the right answer and a correct band is a guess. Custody is not scored.

**The scripted analyst** searches as a competent operator would. It finds the
subject when the subject lies within the sensor's search reach of the
estimate, exposes on it and marks its fix there; it does not expose on empty
sea. It sends a sensor whose reach covers what the estimate could be out by
on arrival, a wide-area radar first when nothing narrower will do, keeps
that radar's fixes fresh while a sharper sensor comes in on them, and widens
the search when a look finds nothing, and sends a turret after the estimate
anyway where that risks nothing. It answers course and speed from the image,
or from two fixes where the image cannot say.

With the orbit data of 15 December 2026 and the switch on, the two release
seeds score 83 (seed 42) and 91 (seed 73), against 82 and 90 at the named
sites; an idle watch scores 5 either way. Over seeds 1 to 40, with seven
aircraft, the scripted analyst scores between 73 and 95 with a median of 85
at the named sites, and between 73 and 95 with a median of 86 against the
moving subjects; 20 of the 42 watches score the same, the largest fall is 7
points and the largest rise 2. Those forty watches hold 50 moving
requirements. The analyst found 49 of them, half within 1.2 hours of issue
and 46 within two. The ones that went wrong:

- **Seed 17**, a cable ship and tug issued in the last period and reported at
  a destroyer's speed. The wide-area aircraft were turning round. An RQ-170
  flew after the estimate and found nothing on seven looks, and two
  satellite passes searched to their limit while the subject lay 113 and
  162 km from the estimate. Withheld.
- **Seed 2**, a tender and submarine reported at 17 kt and making 10, while
  the Triton held the SAG. A Reaper orbited the estimate from the second
  hour and found nothing on 35 looks. A radar satellite found the subject at
  16 hours, the Triton held it, the Reaper read it, and the report went out
  in time.
- **Seeds 5, 35 and 40**, combatants issued in the last period: found by radar
  within an hour and a half, and no image sharp enough to classify before
  the LTIOV. On seed 40 the Reaper sent from Palawan to read them was shot
  down on the way to an image, which is the 7-point fall.
- **Seed 19**, a SAG issued four hours before the end whose one access came in
  the last five minutes. **Seed 42**, a SAG under an airspace closure: no
  sensor had a look. Both went the same way at the named site.

`scripts/release_offline.py` plays both release seeds against the moving
subjects on every run and prints the result under each watch's own line.


## Where the rules live

| Rule | Trainer (Python) | Game (JavaScript) | Held to the trainer by |
| --- | --- | --- | --- |
| Scenario draw | `scenario.py`, `engine.py` | compiled by `sentry.py` | `tests/test_continuous.py` |
| Cloud field, CFLOS | `weather.py` | `weather-field.js` | stored reference values checked from both sides |
| Engagement, dazzle, jamming | `risk.py` | `threat.js` | `frontend/tests/rules.test.js`; engagement risk for every aircraft over every defended sector is stored from `risk.py` and checked from both sides |
| Red commander | `doctrine.py` | `red-commander.js`, which now differs as set out above | budget, stage and repeatability tests; threat, restraint and disposition tests |
| Access and resolution | `orbits.py` | `sensors.js` | pass and look tests |
| Report | `reportfmt.py` | `reporting.js` | `frontend/tests/watch.test.js` |
| Score | `scoring.py` | `scoring.js` | weights sum to 100; guess, withhold and supported cases |
| Tracks, reports, the estimate | `tracks.py` (the watch's own; the trainer has none) | `tracks.js` | stored reference values checked from both sides (`scripts/make_fixtures.py`) |

`scripts/verify-watch.mjs` plays whole watches with a scripted analyst that
reads every image perfectly. With the orbit data of 15 December 2026, on seeds
42, 7, 73, 11 and 101 it scored between 81 and 92 and an idle watch scored 5,
so an exercise can be won and cannot be won by doing nothing. Over seeds 1 to
40 with those three it scored between 77 and 94, with a median of 85. Before
the Red commander was made to leave the last reporting channel up, seven of
those 43 watches scored under 70. Those figures are for the five aircraft.
With the two low-observable aircraft added, the two release seeds, 42 and 73,
score 82 and 90 and an idle watch still scores 5; the scripted analyst flies
the RQ-170 on both and loses it on seed 73. Over seeds 1 to 40 with seven
aircraft it scores between 73 and 95, with a median of 85.
