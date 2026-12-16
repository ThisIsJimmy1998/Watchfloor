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
| The seeded draw of requirements, twists, weather and events (`scenario.prepare_exercise`, `engine.Engine`) | One 86,400-second clock with pause, five speeds (1, 10, 50, 100 and 1000 times) and rewind |
| Engagement risk for aircraft (`risk.py`) | The sensor console: frame, zoom, shutter |
| Laser dazzle and radar jamming (`risk.py`) | The briefing with three portraits, their words typed out as transmissions (no voice, no moving faces) |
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

The trainer has four six-hour turns. The game first kept them as four
reporting periods on one clock, because the Red commander, the White Cell, the
METOC brief and the reporting channels all worked by the period. It no longer
does: the watch is one continuous 24 hours, and nothing in it happens because a
turn has come round. The section *One continuous clock*, below, says what each
thing goes by instead and why.

| In the trainer | In the game |
| --- | --- |
| A requirement is issued on a turn and due at the end of a turn | The starters are issued at the opening and the rest at seeded minutes through the day. Each is due by its own latest time of value (LTIOV), a date-time group that follows from what it asks and its priority |
| An aircraft is on station for the turn it is tasked | It flies a great-circle route at its cruise speed, climbs, holds an orbit, and stays until recalled, turned away or hit. A Reaper from Basa needs about two hours to reach the Bashi Channel |
| Engagement is rolled once a turn | The same six-hour probability *p* is split: 1 − (1 − p)^0.5 on entering the orbit and 1 − (1 − p)^(1/12) for each further hour, so six hours on station carry exactly *p* |
| A satellite pass is tasked and yields a finding if the weather allows | Passes are computed to the second from the orbit. Nobody tasks them. The player must be on the sensor during the pass and take the exposure |
| Red acts once a turn on a snapshot of what it could observe | He looks at the picture every twenty to forty minutes and can put one measure in motion at each look, with no more than three in force or in preparation at once. Each measure takes its own time to come into force and lasts its own time |
| The White Cell's events are drawn for a turn and last the turn | The same events are drawn. Each falls at a seeded minute and lasts as long as what it models |
| A report goes out on a channel at the end of the turn | A report is filed at any time and arrives at once, six hours later by courier, or not at all if the channel is down |
| The turn ends when the player says so | The clock runs. It holds itself when a satellite reaches an open requirement, when a requirement arrives, an aircraft arrives or is engaged, and when J2, METOC or the White Cell reports |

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
aircraft turret opens on infrared at night, a tier coarser. Which sensor an
aircraft looks through is its operator's choice among those it carries ("A
choice of sensor", below).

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
0.25. The trainer resolves one tasking a turn, and at that figure a player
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
the Red commander denies one satellite's downlink for three to five hours,
and the console shows no connection.

## The Red commander in the watch

`red-commander.js` began as a port of `doctrine.py` and keeps its stages,
lines of effort, moves and budget. The trainer's commander saw a pass as a
satellite, a sector and a time. On the watch's fixed constellation that gave
him the same picture on every seed, and he gave the same orders: in the third
turn he interrupted CAPELLA-14 on every seed tried, and in the fourth
CAPELLA-13. The watch's commander differs in five ways. (His tempo, which is
the sixth, is under *One continuous clock*.)

- **The pass as a threat.** The snapshot gives each satellite's most
  threatening pass over each sector in the five hours ahead with what Red could work out
  for himself: elevation and sharpness from the public orbit and the
  published sensor, the chance of a clear line of sight from his own weather,
  how much time remains to read and report the image before his movements
  complete, and which of his lasers or jammers, if any, has the geometry to
  act. A camera's sharpness counts; a radar's hardly does, since radar
  identifies and no more. Cloud under a quarter clear means no measure is
  spent on that pass. A satellite he has already knocked out is not offered.
- **His own programme.** He knows which of his activities are under way: each
  from eight hours before the adversary could ask about it until it is
  complete. A sector with nothing under way is worth little protection.
- **A disposition.** Each exercise draws a commander who favours one of the
  three lines of effort (×1.14) and neglects another (×0.9), and whose
  judgment moves each option by up to 8% either way. Both come from the seed,
  so one exercise always has the same commander.
- **What the collector carries.** Each pass and each detected aircraft is
  reported to him with whether the collector carries a camera, a radar or
  both, which is what its type is published as carrying. Nets and a laser are
  measures against a camera; a delayed downlink is the measure against a
  radar. He no longer covers an activity on account of an aircraft that
  carries only a radar (the Global Hawk, the RQ-180): before, any detected
  aircraft was taken to be photographing. Against a collector that carries
  both (a Reaper, the Triton) camouflage keeps three quarters of its worth:
  the radar will still say that something is there and roughly what, and
  cannot classify it. The same factor would apply to dazzling a satellite
  that carried both; no satellite in the game does. The trainer's
  observations, which name one sensor, read as they did.
- **Restraint.** One satellite interrupted in six hours, each one already
  ordered making the next worth a fifth less; a dazzle only from the second
  stage on; an interruption only where a site has at least a fifth of its
  full effect on that pass; one reporting channel cut at a time, and none for
  four hours after one of his outages ends; and no channel cut at all while
  one is silent, whatever silenced it. The White Cell keeps the same rule from
  its side: an outage it has drawn waits until a link that is already down
  comes back. Before this rule, in 9 of 43 scripted watches weather or an
  outage had one channel down in the last six hours while Red cut the other,
  and no report on a requirement issued then could arrive in time. Now, in
  all 42 watches of the scripted run, played and unplayed, there is no minute
  at which both electronic links are down.

Variety was measured when the watch ran by periods (the commonest set of
satellite moves in the third period on 42% of seeds and in the fourth on 53%,
from 100% in both) and again on the continuous clock; the second set of
figures is under *One continuous clock*. The exercise day also varies by seed
(below), which moves the passes themselves.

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
presence still raises the sector's alert state some hours later. And the
score's force-preservation component counts aircraft, so one loss among seven
now costs a little less than one among five did.

## A choice of sensor

A collector used to have one sensor, fixed by how it was tasked and by the
sun. Each now carries the sensors its real counterpart is publicly documented
to carry (`SENSORS` and `SATELLITE_SENSORS` in `watchfloor/sentry.py`, each
entry with its source), and the operator of its sensor chooses among them in
the console. The figures are training values set inside the public class of
each sensor so that the collectors keep their places in the trainer's table of
tiers; where the record gives no figure the entry is marked notional.

| Collector | Sensors, in the order the console steps through them | Source | Notional |
| --- | --- | --- | --- |
| MQ-9A Reaper | Camera (EO) 0.12 m at 12 km, to 60 km. Infrared (IR) 0.30 m. Radar (SAR) 0.30 m, to 80 km, not steeper than 60° | MTS-B turret: U.S. Air Force fact sheet. AN/APY-8 Lynx: General Atomics data sheet (imaging to 80 km, "very fine to 3 m"); Sandia 1999 (0.1 m spotlight, 0.3 m strip map, depression 5° to 60°) | The turret figures are the trainer's. The radar is given the published strip-map figure |
| MQ-4C Triton | Ship radar (ISAR) 2 m on a ship, 8 m on anything else, to 320 km. Ground strip map (SAR) 3 m, to 320 km. Camera 0.60 m at 22 km, to 68 km. Infrared 1.20 m | AN/ZPY-3 MFAS: Northrop Grumman and U.S. Navy (maritime surface search, inverse synthetic aperture, spot and strip synthetic aperture modes). AN/DAS-3 MTS-B turret | No resolution is published for any radar mode. ISAR keeps the trainer's figures; the strip map's 3 m is notional |
| RQ-4B Global Hawk (Block 40) | Radar (SAR) 0.60 m, to 300 km | U.S. Air Force and DOT&E annual reports: the Block 40's only sensor is the AN/ZPY-2 MP-RTIP radar | The figure is the trainer's |
| RQ-170 Sentinel | Camera 0.45 m at 22 km, to 68 km. Infrared 0.90 m | The Air Force fact sheet names no sensor; analysts assess an electro-optical and infrared turret | Everything |
| RQ-180 | Radar (SAR) 0.30 m, to 120 km | Press reporting of an imaging radar and passive electronic sensors | Everything |
| WorldView Legion 4, 6 | Camera 0.30 m at nadir | Data sheet: 34 cm panchromatic, 1.36 m eight-band multispectral | |
| Pléiades Neo 4 | Camera 0.30 m | Airbus: 30 cm panchromatic, 1.2 m six-band multispectral | |
| SkySat-C3 | Camera 0.50 m | Planet: 50 cm product, panchromatic and four bands | |
| Capella-13, -14 | Radar 0.40 m | Capella Space: X-band, spotlight to 0.5 m | |
| ICEYE-X49 | Radar 0.80 m | ICEYE: X-band, Spot 1 m, Spot Fine 0.5 m | |
| Umbra-07 | Radar 0.35 m | Umbra: X-band, spotlight 0.25 to 1 m | |

**No satellite has a choice.** None of the eight carries both a camera and a
radar: three types are optical telescopes and three are radars, and no
payload is invented for a real satellite. An optical satellite's bands are
not offered as modes either. Each collects its panchromatic band and a
coarser multispectral set together, none carries short-wave infrared, and the
game's rules (sharpness, cloud, daylight, dazzle, camouflage) say nothing that
differs between one band and another: the picture drawn is already the
pan-sharpened product of both, so a second position would be a label with no
effect. A radar satellite's spotlight, strip and scan modes are the console's
zoom from a wide field to the sensor's limit.

**Three aircraft have a choice; two do not.** The Reaper has three sensors,
the Triton four and the RQ-170 two. The Global Hawk in the trainer's roster is
a Block 40, which carries a radar and no camera (the Block 30, retired in
2022, carried a camera, an infrared sensor and a radar), and the RQ-180 is
given the radar it is reported to carry and nothing else.

**The control.** In the console an aircraft that carries more than one
sensor shows them beside its name, the one in use lit. A click chooses one;
**M** steps through those that can be used. A collector with one sensor has
no control. On opening, the sensor is the one the game always used: the
profile's own, and infrared in the dark where the profile's is a camera.
Choosing that one again hands the choice back, so a console left alone at
dusk goes over to infrared as before, and a player who never touches the
control plays the game he played. The choice is the console's own state, like
the steering: it belongs to the sitting, and what the log keeps is the mode
of each exposure taken.

What can and cannot be chosen:

- A sensor **out of range** of what the aircraft is cued to is struck
  through with the reason, and cannot be chosen: the Triton's turret from
  stand-off off a defended target ("beyond the camera's 68 km"), a Reaper's
  camera past 60 km where its radar still reaches.
- A radar asked to look **steeper than it can** is struck through the same
  way. Only the Lynx has a published limit (60° of depression); a close orbit
  looks at 40°.
- The **daylight camera in the dark** can be chosen and is honest: the
  picture is dark, the console says there is no daylight at the target, and
  an exposure taken supports nothing.
- **Infrared by day** can be chosen. It is a level below the camera, as at
  night.
- A sensor chosen that cannot look at a new target the aircraft is cued to is
  let go, and the console returns to the one it opens on.

**The rules follow the mode.** Nothing was added but the choice. A look is
through one sensor, and every rule that already went by the mode goes by the
mode chosen: a camera's sharpness coarsens with range and a radar's does not;
cloud hides from the camera and the infrared camera and not from a radar;
camouflage holds a camera or infrared image to detection and a radar sees
through it; infrared is a level below the same optical image; a radar image
identifies where size, outline and layout are enough and never classifies or
targets; a radar report is "probable" at best and lists radar as a limitation.
The exposure records the mode, the desk draws it again in that mode, and an
exposure cannot be recorded in a mode the collector does not carry. The
search against a subject under way is the mode's: a Reaper's camera searches
15 km from its cue and its radar 31 km (a 25 km field, steered 25 km: the
band a Lynx strip map images from a Reaper's height, laid where the operator
asks, inside 80 km); the Triton's ship
radar searches 200 km from either orbit.

Lasers and jammers act on satellites only, as before. No laser in the laydown
can reach an aircraft's turret (they stand on the mainland and on Hainan, and
their beams go up), and a jammer's effect is drawn for a satellite pass. So
the game has no dazzled look that can be changed to radar: the collectors
that are dazzled have one sensor. The countermeasures an aircraft can answer
by changing sensor are cloud, darkness and camouflage.

**Close and stand-off.** The profile still fixes the orbit; the sensor is
the operator's among those usable from it. What this does to the trade-offs:

- **The Reaper** gains an answer to cloud, darkness and camouflage, and only
  to the question "what is there": its radar identifies on the four
  requirements a radar can identify (AMPHIB, DREDGE, SAG, SORTIE) and detects
  on the other six, which ask it to classify or target and still need the
  camera and a clear sky. It must fly the same close orbit at the same full
  risk to use the radar; the Global Hawk gets the same answer from stand-off
  at none, and the RQ-180 at an eighth. Its radar also finds: a subject under
  way that is beyond the camera's search and inside 31 km is found and
  fixed by the Reaper itself.
- **The Triton** flown close keeps its radar, so on a close look it finds a
  ship with the radar and reads it with the turret, by day to the level of
  classify. That is one aircraft doing two jobs where the defences let it fly
  close, and at 0.85 of a Reaper's risk where they do not. Its turret is half
  as sharp as a Reaper's and at night identifies only. From stand-off over an
  undefended strait the station is close enough for the turret; off a
  defended target it is not. Its ground strip map detects ashore and
  identifies nothing, so it does not replace the Global Hawk.
- **The RQ-170** chooses between its camera and infrared and has no radar.
  Analysts have supposed one; it is not confirmed and is not given.

**Tasking and the hangar.** A tasking option names the other sensors the
aircraft carries with what each would give from that orbit, and for a
subject under way how far its widest-searching sensor reaches. The hangar
lists each type's sensors. The watch's own record of each of the trainer's
five aircraft is rewritten to name every sensor; the trainer's scenario file,
which says the Reaper's radar is "not used in this exercise", describes the
turn trainer and is left as it is.

**The scripted analyst** uses the sensor an orbit opens on unless another
tells more than any image already held of the requirement, or is the one that
can find a subject under way. It takes a second exposure in an hour only when
a sensor shows more than the first did, and it prefers an aircraft that can
answer at the level asked to one that merely searches wider. Over the two
release seeds and seeds 1 to 40 it took 441 exposures from aircraft and chose
a sensor for 48 of them: the Reaper's radar 32 times (21 identifications on
SAG and DREDGE, 11 detections under cloud on requirements a radar cannot
read) and the Triton's ship radar from a close orbit 16 times, nearly all to
fix a subject under way for its own turret.

With the orbit data of 15 December 2026 the two release seeds score 82
(seed 42) and 93 (seed 73), from 84 and 92 before the choice; an idle watch
scores 5. Over those two and seeds 1 to 40 the scripted analyst scores
between 73 and 94 with a median of 85 and a mean of 86.0, from 73 to 95, 86.5
and 86.0; 14 of the 42 watches score the same, 13 rise (the most by 6) and 15
fall (the most by 4). Nine watches score 90 or more, from ten. The choice has
not removed the weather and countermeasure problem: a radar answers under
cloud only where a radar can answer at all. Where a watch falls it is mostly
the score's own arithmetic: a requirement answered early by one Reaper's
radar has no second source, and an aircraft sent close is sometimes lost
(eleven aircraft in the 42 watches, from nine). The figures in "Red moves"
below are those of the edition before.

## Red moves: locate and track

The subjects of two requirements are under way, and the analyst has to find
them and keep track of them. One switch turns this on (`tracks.LIVE` in
`watchfloor/tracks.py`, carried to the browser as `meta.moving_targets`), and
it is on. An exercise compiled with it off, or stored before it existed, is
played with every subject at its named site exactly as before; the tests
keep that exercise beside the live one so that a fixed requirement is seen to
be, show and score what it always did.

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
area is sized so that they still describe the subject. That is a
simplification with a visible edge. A transit that has run its 300 km from
the Bashi Channel is off the north-west of Luzon, and an airspace closure or
a stand-off restriction declared for "the Bashi Channel" still applies to the
aircraft sent after it, though the engagement risk it flies through is
worked out where it actually is.

SORTIE at Yulin and the towed pens of BARRIER's benign variant are left as
fixed sites. Each has a fixed part (piers, an island) and a part that would
leave it, and one exposure is graded on how much of one site's evidence it
shows; splitting them needs a change to how findings are graded.

**What the analyst is given.** A last report comes with the requirement and a
new one four to seven hours after the last while the requirement is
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
used for six hours after its later fix. With the estimate goes a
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
| MQ-9A Lynx radar, when its operator chooses it | 25 km | 25 km | 31 km |

These are the sensor console's own limits (`SEARCH` in `tracks.js`, which
`sensor-aim.js` reads), and they go by the sensor in use: the Triton flown
close has its turret's 15 km until its operator changes to the radar. The optical satellites and the turrets have what they
always had. The radars were given their wide fields with these rules: a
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
be had two ways. An image that identifies shows the heading of the hulls and
their wake, whose transverse waves lie 2πV²/g apart (11 m at 8 kt, 38 m at
15 kt, 106 m at 25 kt); that holds for an optical, an infrared or a radar
image, because the pictures draw the wake to that rule for all three and a
radar fine enough to identify is fine enough to show it. Or two of the analyst's
fixes, both within 3 km of the subject, twenty minutes to three hours apart
and no more than three hours from the exposure, give the course and speed
made good, whatever the image. Where neither serves, "not determinable" is
the right answer and a correct band is a guess. Custody is not scored.

**Asset matched to requirement.** An exposure counts as a sensor well matched
when it identifies the activity, and for half when it only detects. A radar
exposure on which the analyst fixed a subject under way, and fixed it truly
(the mark that stands on it is within 3 km of the subject), now counts as
matched in full: finding the group is what a wide-area radar is sent to do.
A radar exposure with a mark on empty sea, or with its fix withdrawn, is a
detection as before, and an optical exposure earns nothing extra for carrying
a fix. The component is still 10 of the 100 points.

**Red's counter-space draws.** Whether a laser dazzles or a jammer spoils one
satellite pass is one seeded draw for that pass. A fixed site's passes never
move, and the draw is named by the pass's start as before. A pass over a
subject under way opens a few seconds sooner or later whenever the estimate
moves, so its draw is named by the satellite's revolution instead: marking a
fix cannot re-roll what Red did to a pass. (The chance itself is that of the
point looked at, so a fix that moves the estimate nearer a laser still raises
it.) A commercial vendor's bump is drawn the same way.

### What the sensors show

**The cue is on the glass.** For a subject under way the sensor is cued to
the estimate. On arrival it shows a field wide enough to hold the ring the
estimate could be out by, or its widest field if that is narrower, and the
console draws over the picture: a marker where dead reckoning puts the
subject, with its course, speed and the radius; the ring of that radius; a
line back to the datum (a triangle for a report, a cross for a fix); and the
farthest-on circle about the datum. The data line gives the datum, its age
and the radius. **C** hides the cue and shows it again. It is console
graphics drawn over the glass from the estimate alone: it knows nothing of
where the subject is, and none of it is in a recorded exposure or in the
desk's redraw of one.

**The subject is where it is.** Its scene stands in the world at its true
place at each moment and nowhere else, so a frame on the estimate may show
open sea, and the evidence an exposure holds is counted where the subject
truly was. The hulls of a group under way turn together to the course of the
leg, coming round at a degree and a half a second through a change of course,
and keep their stations; each trails the wake of the leg's speed, drawn to
the Kelvin rule. A group that is stopped lies as it was first found, with no
wake. The frame a picture is drawn in does not change at a boundary until the
sensor is well past it, and an exposure names its frame and is drawn again in
it.

**Finding with radar.** A hull is a strong reflector. In a radar field so
wide that a ship is smaller than a sample it is still a bright return: a
point whose size says a little of the ship's and nothing of its shape. As the
field is narrowed the point gives way to the hull, and its length can be
measured. An optical picture has no such thing: in a 40 km field a ship is
its wake. The radar's open sea is wind clutter that reads the same at every
field.

**Neutral shipping.** Merchant ships and fishing boats share the water. Each
exercise compiles them from its seed (`make_traffic` in `tracks.py`, carried
as `traffic`): bulk carriers, tankers, vehicle carriers, heavy-lift and
survey ships on four lanes (the trunk route through the Bashi Channel, the
Balintang Channel, the lane up the west of Luzon past Scarborough Shoal, and
Manila to Hong Kong), keeping to the right of the lane at 8 to 20 kt, and
eight fishing boats on each of two grounds working short legs at a few knots.
A vessel keeps 7 km off the charted coast and 14 km from every requirement's
site. They are in every sensor's picture, each on its course with the wake of
its speed, and nothing marks them: there are no labels, and nothing in a
vessel's record says what it is to a requirement. Over forty seeds a moving
subject has a median of seven merchant ships within 100 km of it and two
within 50 km; near Scarborough Shoal the fishing fleet adds eight and three.
So the Triton's 200 km field shows around ten to fifteen returns and a radar
satellite's 100 km field three or four, and within 15 km of the subject there
is usually no other vessel and never more than five. A pair of returns close
together is the clue; narrowing the field settles it. Shipping changes
nothing the rules decide: accesses, risk and the replay are the same with it
taken out. The scripted analyst does not search among it (it tells the
subject apart as a competent reader would once a sensor that can find it is
on it), so the scores below are not lowered by it.

**Marking a fix.** On the console, within half a minute of taking an exposure
of a subject under way, **F** and a click on the subject marks the fix on
that exposure; the estimate is at once reckoned from it, the sensor re-centres
on it, and the aircraft following the estimate, the satellite accesses and
the map are worked out again. At any later time the same is done on the
exploitation desk (**Mark fix**, then a click), where the fix that stands on
an exposure is drawn on it and can be withdrawn. A fix needs a delivered
exposure, so a commercial image is fixed when the vendor delivers it. On the
desk the measuring line gives a length and a true bearing from where it
starts to where it ends: laid along a hull from stern to bow it is the
heading. Beside the worksheet the desk says what the fixes give: the course
and speed made good between this exposure's fix and the nearest other, or
between this exposure's and that of the image it is compared with.

**Aircraft fly.** Where the aircraft on the Fiery Cross apron are real they
fly a programme the exercise compiles from its seed (`make_sorties` in
`tracks.py`, carried on the requirement as `sorties`): a pair of fighters in
the feared variant, one of the large uncrewed aircraft in the different one.
A sortie leaves its stands, taxies to the far end, takes off, flies a
racetrack 22 to 45 km from the reef at 5 to 8 km of height, comes back down a
three-degree approach, lands and taxies in; the next does not start until it
is back and turned round. So one pair is away at a time, six to eight
aircraft stand on the apron at every moment of every watch (seven or eight
of the uncrewed), and the worksheet's "five to eight" is always the answer.
Fighters are up for an hour to an hour and a half, the uncrewed aircraft for
two and a half to four and a half. An aircraft in the air is drawn at its height: an optical
picture displaces it by its height over the tangent of the look, and its
shadow lies apart from it on the ground. Any sensor that is looking at the
right place at the right time catches it. Decoys do not fly.

**The scripted analyst** searches as a competent operator would. It finds the
subject when the subject lies within the sensor's search reach of the
estimate, exposes on it and marks its fix there; it does not expose on empty
sea. It sends a sensor whose reach covers what the estimate could be out by
on arrival, a wide-area radar first when nothing narrower will do, keeps
that radar's fixes fresh while a sharper sensor comes in on them, and widens
the search when a look finds nothing, and sends a turret after the estimate
anyway where that risks nothing. It answers course and speed from the image,
or from two fixes where the image cannot say.

With the orbit data of 15 December 2026 the two release seeds score 84
(seed 42) and 92 (seed 73), against 82 and 90 when the same exercises are
played at the named sites; an idle watch scores 5 either way. Over seeds 1 to
40 with those two, with seven aircraft, the scripted analyst scores between
73 and 95 with a median of 85 at the named sites, and between 73 and 95 with
a median of 87 against the moving subjects; 15 of the 42 watches score the
same, the largest fall is 6 points and the largest rise 3. Most of the rise
is the matching rule above: a radar exposure that fixed the subject no longer
counts as half a use. Those watches hold 54 moving requirements. The analyst
found 52 of them, half within 1.2 hours of issue and 48 within two. The ones
that went wrong:

- **Seed 17**, a cable ship and tug issued in the last six hours and reported at
  a destroyer's speed. The wide-area aircraft were turning round, and nine
  looks at the estimate found nothing. Withheld.
- **Seed 2**, a tender and submarine reported at 17 kt and making 10, while
  the Triton held the SAG. A Reaper orbited the estimate from the second
  hour and found nothing on 35 looks. A radar satellite found the subject at
  16 hours, the Triton held it, the Reaper read it, and the report went out
  in time.
- **Seeds 5, 35 and 40**, combatants issued in the last six hours: found by radar
  within an hour and a half, and no image sharp enough to classify before
  the LTIOV. On seed 40 the Reaper sent from Palawan to read them was shot
  down on the way to an image, which is the 6-point fall.
- **Seed 19**, a SAG issued four hours before the end whose one access came in
  the last minutes. **Seed 42**, a SAG under an airspace closure: no sensor
  had a look. Both went the same way at the named site.

`scripts/release_offline.py` plays both release seeds on every run and prints,
under each watch's own line, how each subject under way was found.


## Blue's airfields: leaving and coming home

Blue's three bases stand in the world as places, and each sortie begins and ends at one as a flight seen from
the aircraft's own sensor. None of this is a rule: the replayed route, every access, risk, fuel figure and score
are what they were (the scripted analyst scores what it scored), and a base is no requirement, has no worksheet
and no evidence.

**The places** (`blue-bases.js`, `scenes-blue.js`). Andersen Air Force Base on Guam, Basa Air Base on Luzon and
Antonio Bautista Air Base at Puerto Princesa are built where the exercise puts them, by the same ground, water
and works engines as the target scenes, and are stood up only for a picture that can see them.

| Base | From knowledge of the place | Fill |
|---|---|---|
| Andersen | Two parallel runways, 06L/24R (3,218 m) and 06R/24L (3,409 m), about 066 degrees true, on a limestone plateau about 188 m up that ends in cliffs above a narrow coastal terrace; the main ramp and the base south of the runways, a second ramp north of them with a helicopter squadron; a large munitions area in the forest; Tarague's beach under the cliffs to the north, Pati Point to the east, Ritidian Point at the island's north-west tip, the wartime Northwest Field west of the base with a tracking station and a missile-defence battery on it, Mount Santa Rosa south of the field, the village of Yigo on the road south. A bomber base: bombers, tankers and transports on rotation, fighters deployed | The coast and the cliff line are drawn from memory of the map, not surveyed, and are set out about the exercise's point for the base (which is a few kilometres south-west of the real runways); every taxiway, stand, hangar, street and building; how many of each aircraft stand on the ramp (four bombers, four tankers, two airlifters, two Hercules, six fighters, four helicopters) |
| Basa | One runway, 03/21, on the Pampanga plain among rice fields; the base on its western side; the Philippine Air Force's fighter wing (FA-50s) lives here; a large new apron, fuel storage and a warehouse built for visiting transports; Floridablanca to the south-west; a lahar river from the Zambales range; Mount Pinatubo and that range to the west, Mount Natib to the south, Mount Arayat (1,026 m) alone on the plain 36 km to the north-east | Runway length (2,600 m), the true bearing (028), every taxiway, stand, shelter, building, street, canal and village; the mountains are plain cones with spurs, set at their true bearings, distances and heights; the field is drawn at the level of the plain's sheet, not at its 46 m |
| Antonio Bautista | Puerto Princesa's single runway, 09/27 (2,600 m), from the town to the shore of the Sulu Sea, shared by the city's airport (terminal and apron on the north side, along the main avenue) and the air base (south side); the city on every landward side; the port on the bay to the south-west; Palawan's mountains behind the city (Thumb Peak, Mount Beaufort) | The shape of both coasts, the town's streets, the port, every building; which airliners stand at the terminal (three A320-size jets in made-up colours and a commuter turboprop) and what stands on the air force's aprons (two patrol aircraft, a Hercules, two light fighters, two helicopters); the field is drawn at 3 m, not its 22 m |

Each base has what such a base has: a parallel taxiway with links, holding positions and a holding pad at each end
of the runway; numbered stands; hangars with doors and aprons; sunshades and hardened shelters; an engine test cell
on a pad of its own; a fuel farm in its bund with a pipeline to hydrant pits on the ramp; munitions magazines in
rows behind banks inside a double fence, set apart; a fire station with its tenders out; the tower; operations and
squadron buildings; barracks, family housing on its own streets, a chapel, an exchange, a gymnasium, courts, a
pitch and track; a vehicle park; water towers; a perimeter road, a fence, gates with a guard post and blocks to
weave through; a localiser beyond each runway end, glide-path aerials, windsocks, a beacon and a surveillance radar
whose aerial turns; and airfield lighting that comes on with the dusk. A patrol truck drives the perimeter road.

**The ground and the relief.** Basa lays ground of its own only inside its fence (and for the river bed): the plain
round it is the world's own sheet of country, fields and all, so there is no square of anything round the base and
nothing to match. Andersen and Antonio Bautista stand on coasts and lay their own ground, forest and scrub, which
is what is there. Andersen's plateau is at its true height. Basa and Antonio Bautista are at the height of the
world's sheet (3 m): that sheet and the far land beyond it are flat, so a field raised to 46 m or 22 m would
stand on a step that is not there in life. Far relief is drawn by each scene as things of its own (`relief()`):
low cones with spurs in forest tones, tens of kilometres off, which the free look hazes and stands on the skyline.

**The aircraft** (`blue-aircraft.js`, `ramp-aircraft.js`). Each of Blue's aircraft is the Hangar's model at true
span. Its undercarriage is down on the ground and low in the air and gone once it has climbed away; the Reaper's
propeller turns while its engine runs; red, green and white navigation lights, a red beacon and white strobes burn
while the engine runs; and an infrared camera sees the engine's heat and its exhaust while it runs. Ground
equipment goes with its state: on the pad, ready, only the crew's truck and an extinguisher well clear; on its
stand, chocks, a power cart and cones; a refueller and a crew truck while turning round; a platform, tool trolleys
and a tug while in repair. The other aircraft on the ramps are scenery built from each type's true length and span.

**The flight** (`blue-flight.js`). The rules fly a point: at the minute an order takes effect it is over the base at
cruising speed, climbing on its type's climb, and at the end it comes down at its type's rate to be over the base
again and down within the minute (see "Height" below). The drawn aircraft:

- waits, when it is ready, on the holding pad beside the end of the runway in use (into the wind of the watch's
  weather), on its own numbered place, engine running. It is on its stand only while it is not available: turning
  round, in repair, or unserviceable. It starts up and taxies out to the pad in the last minutes before the rules
  have it ready, and taxies back to its stand if it goes unserviceable while it waits;
- at the second the rules launch it (the first whole minute at or after the order) moves off the pad, down the
  link and round onto the centreline, and rolls: about half a minute from moving off to brakes off. Nothing it has
  done before that depended on the order, so a watch played forward sees no jump;
- accelerates at its type's own rate, climbs straight ahead, turns on course and catches the rules' point by flying
  at most 1.3 times the rules' speed. They meet in position, height and heading six to fifteen minutes after the
  run begins; from there the drawn aircraft is the rules';
- on the way home leaves the rules' route in time to descend at its own rate, flies round to a straight final
  approach three degrees steep, and touches down at the second the rules land it. The landing run, the taxi in to
  its stand and the shut-down fall in the first minutes of its turn-round;
- flies one circuit if it is recalled within minutes, and abandons its take-off on the runway if recalled within
  seven minutes of launching. Two aircraft of one base that the rules launch in the same minute go 35 seconds apart.

The map's marker and track follow the drawn path near the field (`drawnRoute`).

The drawn path meets the rules' climb at the join, and leaves the rules' descent, with no step in height or in
pitch: the rules' aircraft is given the pitch of its own climb or descent, and the sight from the turret lets go of
the field's frame over the minute before the join and takes it up over the minute after the leaving. Measured on
every type, the two rates agree within 4% at the join and at the leaving and the pitch within 0.1°.

**The view** (`blue-sight.js`). Opening the sensor of an aircraft on the ground shows the airfield from its turret,
a metre or so above the pavement, level and ahead: it is the free look, with its controls, and nothing can be
collected through it. It looks across the pad at the runway, then along the runway, then ahead and a little down
in the climb, and when the drawn path joins the rules' route the same line of sight carries on as the turret's
ordinary free look (R returns it to the cued ground). Coming home the turret swings up from the ground it was on
to the way ahead. The status line says what the aircraft is doing: `Holding short of runway 21 · ready`,
`Cleared for take-off · entering runway 21`, `Take-off roll, runway 21 · 62 kt`, `On final, runway 21 · 2.3 km to
run`. The Triton, which opens on its radar, shows its turret's camera on the field and keeps it until M gives the
radar back.

The RQ-4B and the RQ-180 carry an imaging radar and no camera. Their operator has no picture on the ground or
below 600 m, where a radar does not transmit; the console says so and gives the status in words. Above that the
radar picture is the rules' own.

## One continuous clock

The watch ran on one clock from the start, but under it the day was still cut
into four six-hour periods: a requirement was due at the end of a period, the
White Cell's events began three minutes into one and ended with it, Red gave
three orders as each opened, and the timeline carried the bands P1 to P4.
With no turn to proceed to, that was machinery showing through. The periods
are gone. Each thing below now goes by a time of its own, drawn by the seed,
in hours and minutes that suit what it is.

**What is drawn is still the trainer's; when it falls is the watch's.**
`sentry.py` still calls the trainer's own draw, so a seed deals the same
requirements, the same variants and the same White Cell events in both
editions, and a test holds it to that. The trainer says which turn each falls
in. The watch reads that only as an order (the requirement the trainer issues
first arrives first) and as a bound (an event the trainer's pool allows in
turns 2 to 4 is not drawn before 0600Z). The minute is the watch's.

**Requirements.** The starters are issued at 0000Z. The rest arrive between
0130Z and 1830Z, each at a seeded minute in its own share of that window and
never within 45 minutes of another; over the 42 exercises of the scripted run
one arrives in every hour of the window. The LTIOV follows from what the
requirement asks:

| What it asks | Requirements | Of value for |
| --- | --- | --- |
| A movement: is it under way, has it sailed | COMBATANTS, SORTIE, SUBS | 6 to 10 hours |
| A build-up: is a force assembling | AMPHIB, SAG, FIGHTERS, MILITIA | 8 to 13 hours |
| Works: is something being built or laid | RADARS, DREDGE, BARRIER | 13 to 19 hours |

A priority-two requirement has three hours more: the staff can wait longer
for it. The time is drawn by the seed inside the band, counted from issue,
rounded to ten minutes, and never later than the decision at D2 0000Z. So the
latest a requirement can arrive still leaves it five and a half hours, which
is why the window closes at 1830Z. The requirement, the report desk, the map
and the tasking page give the LTIOV as a date-time group and the time left;
the timeline carries a mark at each issued requirement's LTIOV.

**An extension** adds four hours, can be asked for in the last three hours
before the LTIOV, and cannot carry it past the decision. It was "one period".
Four hours is long enough to matter (one more pass, or a sortie already
airborne arriving) and short enough that two of them do not cover a day.

**White Cell events** come through the day: none in the first twenty minutes,
no two within half an hour, and none after the hour past which that kind could
no longer matter. Each lasts as long as what it models.

| Event | Lasts | Not after | Why |
| --- | --- | --- | --- |
| Airfield closed (a fouled runway) | 1.5 to 3 h | 2000Z | The time to tow an aircraft clear and sweep |
| Ground abort (a turret fault) | 3 to 5 h | 2000Z | A line replacement and a ground run |
| Collision-avoidance manoeuvre | 2.5 to 4.5 h | 2130Z | A burn, then the payload is recalibrated over a couple of orbits |
| Satellite pre-empted | 3 to 6 h | 2130Z | A higher-priority collection deck, then back |
| Stand-off restriction | 3 to 6 h | 2100Z | A commander's restriction stands until the next review |
| Geomagnetic storm (relay down) | 3 to 6 h | 2200Z | The main phase of a storm |
| Cable cut (primary network down) | 5 to 9 h | 2200Z | Re-homing traffic onto a leased transponder |
| Exploitation backlog | 4 to 7 h, images 3 to 5 h late | 2000Z | A shift's queue |
| Vendor's priority offer | 5 to 8 h | 1630Z | An offer has to leave time to use it |
| The Commander's brief moves forward | takes 2 to 4 h off one LTIOV | 1800Z | Only a requirement that still has three hours afterwards is taken |
| Partner's tipper | at once | 2330Z | Needs no response |

An event with nothing to act on is still dropped and never announced.

**The Red commander** looks at the picture every twenty to forty minutes, the
first time ten to thirty-five minutes in, and can put one measure in motion at
each look. He can have three in force or in preparation at once: the
trainer's budget of three a turn, read as what his staff and forces can
sustain. A line of effort with nothing running comes first, so in the first
hour and a half he usually has one measure on each line, as he had in the
first turn. Each measure has a reaction time and a duration:

| Measure | Ready in | Lasts |
| --- | --- | --- |
| Downlink jamming | 6 to 15 min | 3 to 5 h |
| Channel disruption | 12 to 30 min | 3 to 5 h |
| Airspace closure | 15 to 30 min | 3.5 to 5.5 h |
| Camouflage and decoys | 30 to 60 min | 4 to 6 h |
| Fighter patrol | 45 to 90 min | 3 to 5 h |
| Reconnaissance of an airfield | 1.5 to 2.5 h | 4 to 6 h |
| Destroyer on picket | 2.5 to 4 h | 6 to 9 h |
| Battery redeployed | 3 to 5 h | 8 to 12 h |
| Satellite interruption | laid on one pass 15 min to 5 h ahead | payload offline 12 h |

What is switched on or declared is quick; what has to get somewhere takes
longer, and the heavier it is the longer it stays. A measure that could not
be in force for an hour before the decision is not ordered. He passes from
shaping to blinding at a seeded hour between 0500Z and 0700Z, and from
blinding to denying between 1100Z and 1300Z. A detection by his radars reaches
him, as something he can act on, two to four hours after it is made; with the
closure's own reaction time that gives an aircraft some hours on station
before the airspace is closed on it, where it used to have whatever was left
of the period. A measure used against a target is worth 0.55 as much for
three hours after it ends. `doctrine.py`, which decides once a turn for the
trainer, is untouched; `red-commander.js` reads the trainer's form of the
snapshot and the watch's by the same rules, and tests hold both.

Over the 42 exercises with the scripted analyst playing he gives 11 to 15
orders a watch (median 13; by the period it was always 12). The commonest set
of satellite moves is made on 19% of seeds in the first six hours, 50% from
0600Z to 1200Z, 21% from 1200Z to 1800Z and 38% in the last six (where the
commonest set is none: a late pass is no threat); the commonest whole set of
orders in any of those windows is made on 5% to 10%. By the period the same
script gave 48%, 48%, 38% and 60%, and 7% to 21%. He interrupts fewer
satellites (37 against 52 in the 42 watches) and cuts more channels for
shorter times (72 outages of four hours against 44 of six).

**Air defences.** OPFOR's willingness to fire is the trainer's figure for each
turn, held at the hour that turn opens and rising evenly between, with no
step. A battery goes to a raised state three hours after an ISR aircraft is
first detected in its sector, and an aircraft found there six hours on is a
second alert. The risk quoted for an orbit is the six-hour risk as things
stand at that minute.

**METOC** is the one thing on a schedule, because a weather centre is:
forecasts at 0000Z, 0600Z, 1200Z and 1800Z, each for the six hours after it.
Nothing else goes by them.

**The rest.** The courier takes six hours. A commercial image is delivered six
hours after collection, two under a vendor's offer. A locating report on a
subject under way comes four to seven hours after the last. Turn-round and
repair were already hours and are unchanged (3 hours for a Reaper, 6 from
Palawan and for the high-altitude aircraft, 12 for the low-observable two; 12
hours in repair), and so are the routes and launch timings. J2 gives notice
six hours before the decision. A report's precedence rises when its
requirement is due within six hours. In the score, a report is timely if it
arrives by its requirement's LTIOV, as before; nothing there went by the
period.

**The balance.** With the same scripted analyst, seed 42 scores 89 (82 by the
period) and seed 73 scores 93 (93); an idle watch scores 5. Over seeds 1 to 40
with those two the range is 78 to 94 with a median of 86 (73 to 94, median 85);
33 of the 42 watches are within two points of what they were and ten are
unchanged. The watches that move most are the ones whose requirements were
badly served by the period's ends. Seeds 6 and 42 rise seven points: each had
two or three requirements issued after 1800Z with under six hours to run,
which now arrive hours earlier. Seeds 30, 13 and 28 fall eight or nine: each
had a requirement about a movement (submarines, a sortie from Yulin) that the
period gave all day or twelve hours and that is now due in six to ten, before
a sharp enough image could be had. Fourteen aircraft are lost in the 42
watches against eleven.

The trainer (`?mode=trainer`) keeps its turns and its rules exactly.

## An aircraft that searches for its subject

Until now an aircraft sent after a subject under way flew to the estimate and
orbited it. If the subject was not within its sensor's reach the analyst saw
empty sea and searched by hand, or waited for the next report. The sensor never
went to the truth by itself, and that still holds for every satellite and for
the sensor on its own. What is new is the aircraft's crew doing what a crew
does: search out from the datum, find the contact, hold it, and call the
analyst.

**It starts by itself.** An aircraft that arrives on station for a moving
requirement looks about the datum: one on a close orbit flies its station
round once with its sensor on the sea (the time is the orbit's circumference
over its speed: eleven minutes for a Reaper, eight to eleven for the jets); a
stand-off radar sees the whole sweep in the scan it arrives on. If nothing
matching the report is there it begins a search and says so. The setting to hold instead is
on the tasking page: beside Launch or Retask there is "to hold at the
estimate, no search", and an aircraft sent that way does what every aircraft
did before. An aircraft tasked to a fixed requirement is unchanged, and
satellites never search.

**The pattern** is laid about the datum as the datum moves on the course and
speed last reported (IAMSAR Manual, volume II, chapter 5). With a course
reported it is a track-line search: a circuit along the reported track astern
of the datum and ahead of it, half a track spacing to either side, then
circuits a spacing farther out and a spacing longer. It goes astern first,
because a contact that has slowed is astern of where dead reckoning puts it and
one that has kept its speed is at the datum. With no way on reported it is an
expanding square. It ends at the farthest-on circle, which the subject cannot
have left. Track spacing is the sweep width of the sensor the crew searches
with (coverage factor 1).

**Sweep width** is twice the distance the console lets an operator steer that
sensor from its cue, so a crew sweeps what an operator could have searched
from the same place, and a radar sweeping about the aircraft itself sweeps no
wider than it can see from the height the aircraft has: no farther than its
horizon, and the Lynx only across the band its strip map images. The crew uses
the widest sweep it has at that moment, and looks at it every minute.

| Sensor | Sweep width | In the conditions of the moment |
| --- | --- | --- |
| MQ-4C maritime radar (stand-off) | 300 km | cloud and darkness do not matter |
| RQ-4B imaging radar (stand-off) | 200 km | the same |
| RQ-180 imaging radar | 120 km | the same |
| MQ-9A Lynx radar | 49 km from cruise; 43 km from 2 km up, 22 km from 1 km | the same |
| Turret camera (MQ-9A, RQ-170, MQ-4C close) | 24 km | times the share of sky that is clear; nothing once 60% is covered; nothing in the dark |
| Turret infrared | 14 km | times the share of sky that is clear; nothing once 60% is covered |

An aircraft on a close orbit flies the legs itself, at its cruise speed. One
on a stand-off orbit keeps its station and moves the radar's search point
along the pattern, shifting its station only when the point leaves the radar's
range. The difference the search fields taught is kept: sent alone to each of
the 54 moving requirements of the 42 exercises, the Triton's radar holds the
subject within seven minutes of arriving every time (half within five); a
Reaper finds 50 of 52, half within ten minutes and the slowest after four
and three-quarter hours; the RQ-170, with a turret and no radar, finds 42 of
53, is stopped by cloud on 16 and gives up the search on 14. The Reaper's
second miss is a cable ship reported at a destroyer's speed and lying 112 km
astern of the datum: on the narrower sweep the pattern had not reached it when
the LTIOV passed.

**What a crew can tell.** The sea holds 110 to 220 neutral vessels. A report
speaks of so many vessels in company (two for the transit, four for the
group), the same number whatever is really there, and that is all the crew is
asked to find. A sweep shows candidates: as many returns as the report speaks
of, close together. An imaging radar and a camera at its widest give places,
not movement, so any such cluster within 10 km (4 km for a camera) is worth a
look; the maritime radar tracks every contact and passes over a pair that is
not on like courses at like speeds. The crew examines candidates nearest the
datum first. A crew with a camera closes to 10 km and flies a pass abeam of
the vessels with the turret on them: half an orbit round them, from one bow
quarter to the other, which takes five and a half minutes in a Reaper and four
to four and a half in the jets. A crew with radar alone watches its track of
them until course and speed are known to the tolerance below: about half a
minute for an imaging radar, which places a hull to some tens of metres at
any range, and for the maritime radar, whose bearing error grows with range,
two and a half minutes at 50 km and five and a half at 150 km. Nothing in a
search waits a set time: each part takes what it takes to fly or to measure.
An examination tells whether the vessels are in company:

| Examined with | In company means |
| --- | --- |
| The turret | within 2 km, courses within 10°, speeds within 1 kt |
| The maritime radar | within 3 km, 15°, 1.5 kt |
| An imaging radar alone | within 6 km, 20°, 3 kt |

A contact that passes is held. One that does not is "examined and rejected",
in the log, and the search goes on. Nothing the crew says of a contact says
what it is: the words are "a contact matching the last report: two vessels in
company", for two destroyers and for a cable ship and a tug alike, and a test
holds every notice to that.

**A crew can be fooled, rarely, and only by radar alone.** Two merchants
following one another down a lane a few kilometres apart are, to an imaging
radar, two vessels in company. A crew that examines with the turret is not
taken in, and nor in practice is the Triton's. In the single-aircraft run the
Reaper examined and rejected 25 such pairs and the RQ-180 15; the Global Hawk
rejected 14 and held one for 95 minutes. In the 42 scripted watches no crew
held a wrong contact. When one does, the analyst's own look tells: the picture
shows two merchants apart, and an exposure of them supports nothing. The crew
gives a wrong contact up by itself when the vessels part company or when a new
locating report puts the subject more than 30 km from it, and at once when the
analyst says "Not the subject" or marks a fix more than 5 km from it. Its
contact reports are then withdrawn from that moment.

**The contact report** is a position and a time, good to a kilometre, sent
when the contact is first held and every five minutes while it is. It enters
the estimate beside the locating reports and the analyst's fixes: the datum is
the newest of the three, a fix standing before a contact report of the same
time. Course and speed come from the crew only as they come from fixes: once
two positions stand twenty minutes apart, the course and speed made good
between them. So the map, the accesses of other collectors and every sensor's
cue follow the contact while it is held, and the estimate ages from the last
contact report when the aircraft leaves, loses the contact under cloud (a
camera with no radar, after fifteen minutes unseen), or is driven off. The
estimate is still a pure function of the seed and the record: the search is a
consequence of the orders, and a save made during a search loads into the same
search.

**A contact report is not the analyst's finding.** It identifies nothing, it
is not a fix for the worksheet's course and speed, and it earns nothing for
matching a sensor to its task. Those are still the analyst's to establish from
an exposure, which the held contact makes easy to take. The 100 points are as
they were.

**Limits.** Fuel and time on station are the aircraft's own (the RQ-170 turns
for home in the middle of a pattern). The pattern ends at the farthest-on
circle, and the search ends when the requirement's LTIOV passes. A closure
turns the aircraft away as before. The risk of each hour is worked out where
the aircraft is flying, not at the orbit it was sent to, and the crew passes
over any leg, and will not close any contact, where the six-hour risk is more
than five points above that of the orbit it was sent to. When a search ends
with nothing held the analyst is told why, how many legs were flown and how
far out, and how many contacts were rejected.

**The analyst keeps control.** The sensor is his at any time, in free look
while the aircraft is off its cue. On the selected aircraft's card he can stop
the search and hold the aircraft where it is, send it back to orbit the
estimate, start it searching again, or tell it the contact is not the
subject. Each is an order in the record.

**Shown.** The notice when a crew holds a contact holds the clock whatever the
holds are set to, as a satellite reaching a target does, and "Operate the
sensor" on it opens the sensor on the contact. The map draws the pattern (the
part flown solid, the part to fly dashed), the crew's contact as a datum of
its own, and the aircraft's state in the crew's words. The dock's Sensors step
names an aircraft holding a contact. The outbrief's track sets each contact a
crew held, and each it rejected, beside the analyst's fixes, and says there
which were the subject.

**The balance.** With the scripted analyst using the crews as a player would
(it sends an aircraft whose crew would search by radar straight to a subject
it could not be sure of at the estimate, and tells a crew when the picture
shows its contact is not the subject), seed 42 scores 89 (89 before) and seed
73 scores 91 (93); over seeds 1 to 40 with those two the range is 78 to 95
with a median of 86.5 (78 to 94, median 86). All 54 moving requirements are
found before their LTIOV (54 before), half within 1.0 hour of issue (1.2) and
50 within two hours (48). A crew found the subject first on 18 of them, a
Reaper's on 11. Eleven aircraft are lost in the 42 watches (14 before), one of
them while flying a pattern.

## Height: the climb and the descent

An aircraft used to reach its cruising height ten minutes after launch whatever
it was, and to stay there until it landed; every look the tasking page
predicted was made from cruise. Each type now climbs and comes down at its own
rate, and every look the rules predict is from the height the aircraft will
really have.

**The law** (`CLIMB` and `climb_law` in `watchfloor/sentry.py`, flown by
`frontend/src/climb.js`). The rate of climb is proportional to the height
still to gain, plus a floor: dh/dt = k (H − h) + r, so an aircraft climbs
fastest off the runway and ever more slowly as it nears cruise. Its solution
is closed, so a height is the same function of the time since launch whatever
step the watch is worked out in, and a climb resumed from any height carries
on along the same curve. A descent is flown at a steady rate, timed to reach
the runway as the aircraft reaches its base; one recalled too close to its base
to lose its height that way comes down faster, and over the field if it must,
before it lands.

| Type | Cruise | To cruise | First rate | At cruise | Climbing for | Descent |
| --- | --- | --- | --- | --- | --- | --- |
| MQ-9A Reaper | 7.6 km | 30 min | 6 m/s | 2.8 m/s | 157 km | 20 min |
| MQ-4C Triton | 15.2 km | 35 min | 15 m/s | 2.8 m/s | 356 km | 25 min |
| RQ-4B Global Hawk | 18.3 km | 45 min | 15 m/s | 2.3 m/s | 431 km | 30 min |
| RQ-170 Sentinel | 15.2 km | 20 min | 20 m/s | 7.4 m/s | 233 km | 20 min |
| RQ-180 | 18.3 km | 25 min | 20 m/s | 6.8 m/s | 308 km | 25 min |

No rate of climb or time to height is published for any of the five. The
times to cruise are training figures, kept because nothing public contradicts
them; the first rates and the descents are assumed, and marked so in
`sentry.py`. The Air Force gives the Global Hawk a ceiling of 60,000 ft, the
height it flies here, so its rate near cruise is small; in service a heavy one
climbs in steps as it burns fuel.

**What reads the height.** The look from an aircraft (`aircraftLook`: elevation,
slant range and so sharpness, the horizon, the radar's steepness limit, the
airborne test), and so every look the rules take in the watch, were already
from the height the aircraft had. What predicts a look now predicts it from the
height on arrival: the tasking page's options, its GSD, elevation and cloud
lines and their warnings (and it says when the aircraft will still be climbing
on arrival), its search line, and the scripted analyst, which chooses from those
options. A crew's sweep is from the height the aircraft has. Engagement risk
and Red's detection of an aircraft do not read height, so a climbing aircraft
is neither safer nor more exposed for it.

**Where it matters.** No requirement in the 42 exercises lies within a
Reaper's climb of its base (the nearest, a group of ships off Luzon, passes
215 km from Basa), and the Triton and the Global Hawk open the watch at cruise
on their holding orbits. So in these exercises the climb changes the pictures
of the first half hour of a sortie, the descent home, and a target that a
player puts near a base, not the scores. A test puts a requirement 60 km from
Basa: the Reaper arrives ten minutes after launch at 3.1 km, and its turret
looks from 9.5 km of slant range at 19° instead of 11.8 km at 40°, so the
picture is sharper (9.5 cm against 11.8) and the line of sight through broken
cloud is longer.

**The search.** The Lynx's sweep was twice its 30 km steering, 60 km. It is now
the band its strip map images at full performance, on either side of the
aircraft: from 60° of depression (4.4 km out from 7.6 km up) to 30 km of slant
range (29 km out), so 49 km from cruise (Sandia's Lynx specification, DTIC
ADA529750, table 1: 7 to 30 km slant range at full performance, 5° to 60°
depression; GA-ASI's 2023 data sheet gives the same field of regard). Lower
down the 5° floor brings the far edge in: 43 km from 2 km up, 22 km from 1 km.
The console's field and steering for it are 25 km, one side's band. GA-ASI also
publishes a maritime surveillance range of 300 km for the Lynx; that is a
detection range for ships, not the width in which a crew can tell a pair in
company from merchants by imaging radar, and it is not modelled. The look about
the datum, the examination of a candidate and the minute-by-minute look at the
sweep are set out in "An aircraft that searches" above.

**The balance.** With the orbit data of 15 December 2026, seed 42 scores 89 (89
before) and seed 73 scores 91 (91); an idle watch scores 5. Over seeds 1 to 40
with those two the range is 78 to 96 with a median of 87 (78 to 95, median
86.5); 38 of the 42 watches score the same. Seed 12 rises ten points, and not by
any change to the requirement that moved: the Reaper searching for one subject
found it 21 minutes later, its aircraft came home later, and the scripted
analyst reported another requirement from an image both watches hold instead of
waiting for an aircraft that never came. All 54 moving requirements are still
found before their LTIOV, half within 1.1 hours of issue (1.0) and 50 within
two hours (50). Ten aircraft are lost in the 42 watches (eleven).

## Requirements in two parts

Two requirements were about a place and about something that may have left it.
At Yulin the question is whether the large ships have put to sea: the pier and
the moorings are a place, and a column at sea is not. At the northern entrance
to the Bashi Channel a merchant master has reported a line of buoys: the
entrance is a place, and the line may be an anchored barrier, two craft laying
mines, or a string of fish pens under tow that has long since gone on. Each was
one scene at one site, so the ships steamed for ever within a kilometre of the
harbour mouth and the tow never left the entrance. Each is now asked in two
parts.

**One requirement, two targets.** The requirement keeps its site: that is its
fixed part, and it is collected as every fixed requirement is. Its moving part
is a target of its own, named after it (PIR-3 and PIR-3b), and is located and
tracked as COMBATANTS and SAG are: it has a hidden true track, an estimate with
the radius it could be out by, fixes, and aircraft that fly to the estimate and
search. A sensor is pointed at either target and an aircraft is sent to either.
Everything asked, answered and scored is the one requirement: one question, one
LTIOV, one report, one row of the outbrief.

**What moves, and what does not.**

| Requirement | Variant | The place | The moving part |
| --- | --- | --- | --- |
| SORTIE | the ships have sailed | pier and moorings empty | four large ships in column, out by the swept channel and south at 13 to 16 kt |
| SORTIE | storm moorings | pier empty, four ships on the moorings | nothing: it does not exist |
| SORTIE | fast craft | four ships still alongside | eight fast craft in column, the same way at 22 to 27 kt |
| BARRIER | barrier | the entrance, with the barrier across it | the barrier and its two tenders, anchored: it does not move |
| BARRIER | fish pens | the entrance, empty | ten pens under tow at 3 kt down the channel, tens of kilometres off within hours |
| BARRIER | minelaying | the entrance, with the slicks of the runs made | two craft working runs of a mile across the entrance and back |

A sortie lies in harbour until it leaves, within twenty minutes of the time the
watch assumes, and its first leg runs straight out for 26 km inside the margins
a track otherwise keeps from the coast and from other sites. Nothing is made to
move that the worksheet says is anchored. The craft laying at the entrance move
within the site and need no locating; the tow does.

**How it is issued.** Whether the moving part exists at all is part of what is
asked, so nothing said of it may depend on what is there.

- SORTIE comes with a *reckoning*, not a report. No source holds a contact.
  The watch says where a column would be if the ships sailed when the
  indications began: from the harbour mouth at that time, on the course and at
  the speed of a standard departure. It is given once and it is true whatever
  is there. The estimate is dead reckoning from it, and where nothing has left
  it is an estimate of empty sea. No later report comes: any report that placed
  a contact would be false where nothing sailed, and its absence would say so.
- BARRIER comes with a *sighting*: a place and a time, and no course or speed.
  The first is the same in every variant, because the thing reported was at the
  entrance then whatever it was. Later sightings come four to seven hours
  apart, each where the thing then is.

The exercise compiled for each variant of the same seed gives the analyst the
same words, the same first report and the same target; `tests/test_parts.py`
holds that for both requirements.

**An honest search of empty sea.** An aircraft sent to the moving part does the
honest thing: its crew looks about the datum, flies its pattern, and, where
something is there, holds it and calls. Its words are the same whatever it
holds: "a column of vessels" for SORTIE, where the number differs, and "two
vessels in company" for BARRIER, where it does not. Where nothing has left, it
finds nothing. A crew now says what it has covered as each circuit of its
pattern is flown, and again when the search ends, so an empty sea is told while
it can still be used. That is information the analyst earns, as an empty pier
is. It is not imagery: an exposure of empty sea shows no part of the
requirement, supports nothing, and should not be cited.

**The worksheet** has its own lines for a requirement in two parts, and says in
plain words which part each line is about. SORTIE asks two things of the
harbour (hulls alongside; where the ships are) and three of what is to seaward
(what is under way, its course, its speed). BARRIER asks one of the entrance
(what lies across it) and four of the line (what was reported, what the objects
are, its course, its speed). A line is answered from an exposure that shows its
part. From an exposure of the other part its honest answer is "not determinable
from this image", which earns full credit, and a guess earns none. The desk's
compare list offers the exposures of both targets, each named by its part.

**Grading.** An exposure belongs to one target and records the share of that
part's evidence it shows; where the same frame shows the other part too (the
anchored barrier lies in the entrance) it records that share as well.
`supportOf` rates each part by the rule every exposure is rated by. What the
exposures support together is worked out from the parts (`evidenceState`):

- Each variant names the parts that have something to show, the reading each
  supports by itself, and whether it settles that reading by itself.
- The requirement's own reading is supported when every such part has been
  identified. The certainty is that of the weaker part, raised to confirmed by
  two kinds of sensor as for any requirement. The evidence is strong if each
  part was imaged to the level asked.
- One of two parts is part of the answer. It supports its own reading, and the
  requirement is half satisfied. Where the part settles its reading (ships seen
  alongside have not sailed) the report is judged as on any strong evidence.
  Where it does not (an empty pier says the ships have gone and not where) the
  reading is probable at most and the report should carry caveats.
- A report is judged against the reading its cited exposures support, so an
  analyst who saw only the harbour is not marked against fast craft he could
  not have seen. He loses half the collection credit for that requirement, and
  the outbrief tells him what was at sea.

So a player who images only the pier and reports it empty has part of the
answer: a probable, a caveated report, half the requirement satisfied. A player
who images the ships on their moorings has all of it.

**A requirement in one place is unchanged.** Every rule above is entered only
for a requirement that carries `parts`. The evidence record of 69,120 views
(`visible-record.mjs`) is byte for byte what it was. Each of the two
requirements has its own switch, `tracks.MIXED[key]["on"]`. Off, the
requirement is compiled as one site and the exercise is exactly the one
compiled before; `tests/test_parts.py` holds that for each switch alone and
for both, and the scripted analyst then scores what it scored before on every
one of the 42 watches.

**In the world.** Each part is its own scene. The harbour is built without the
column, and the column without the harbour, in open water at its true place,
turned to its course with the wake of its speed, so that nothing carries
Yulin's ground out to sea. The entrance and its island are the place's; the
barrier, the tow and the craft are the line's. The ships that will sail lie
alongside until they do.

**The scripted analyst** works both targets. It reads the place perfectly, so
once an image of the place settles the question it stops looking for what would
have left; where the place leaves the question open it searches. It sends no
second aircraft to a moving part reported at the place itself. Over the 42
watches it scores 78 to 96 with the parts, against 78 to 95 with every
requirement in one place; the median is 86.5 either way.

## Where the rules live

| Rule | Trainer (Python) | Game (JavaScript) | Held to the trainer by |
| --- | --- | --- | --- |
| Scenario draw | `scenario.py`, `engine.py` | compiled by `sentry.py` | `tests/test_continuous.py` |
| Cloud field, CFLOS | `weather.py` | `weather-field.js` | stored reference values checked from both sides |
| Engagement, dazzle, jamming | `risk.py` | `threat.js` | `frontend/tests/rules.test.js`; engagement risk for every aircraft over every defended sector is stored from `risk.py` and checked from both sides |
| Red commander | `doctrine.py` | `red-commander.js`, which now differs as set out above | budget, stage and repeatability tests on the trainer's form of the snapshot; threat, restraint, disposition and tempo tests |
| The crew's search: figures, and contact reports in the estimate | `tracks.py` `CREW`, `contacts_at`, `estimate` | `crew.js`; `tracks.js` `estimate`, `contactsAt` | `tests/test_search.py`; the stored reference with contact reports, checked from both sides; `frontend/tests/crew.test.js` |
| When things fall: issue times, LTIOVs, event times and durations, Red's tempo | `sentry.py` `issue_times`, `ltiov`, `EVENT_TIMING`, `RED_TEMPO` (the watch's own; the trainer goes by turns) | `game.js` `simulate`, `effectsAt` | `tests/test_timeline.py` (42 exercises); `frontend/tests/continuous-clock.test.js`, `watch.test.js`; `scripts/verify-watch.mjs` on every watch it plays |
| Access and resolution | `orbits.py` | `sensors.js` | pass and look tests |
| Report | `reportfmt.py` | `reporting.js` | `frontend/tests/watch.test.js` |
| Score | `scoring.py` | `scoring.js` | weights sum to 100; guess, withhold and supported cases |
| Tracks, reports, the estimate | `tracks.py` (the watch's own; the trainer has none) | `tracks.js` | stored reference values checked from both sides (`scripts/make_fixtures.py`) |
| Requirements in two parts: the switch for each key, what moves, what is issued, what each part supports | `tracks.py` `MIXED`, `compile_parts`, `make_reckoning`, `make_sightings` | `tracks.js` `movingPart`, `afloat`; `sensors.js` `supportOf`; `scoring.js` `evidenceState`; `target-data.js` `PARTED` | `tests/test_parts.py` (the same words in every variant; each switch alone and both); `frontend/tests/parts.test.js`, `parts-scenes.test.js` |
| Neutral shipping | `tracks.py` `make_traffic` | `tracks.js` `trafficNear`; drawn by `sensor-view.js` | stored positions checked from both sides; land, site and speed tests in `tests/test_tracks.py` |
| What each collector carries | `sentry.py` `SENSORS`, `SATELLITE_SENSORS`, `_profiles` (the watch's own; the trainer's roster names one sensor) | `sensors.js` `sensorsOf`, `sensorLook`, `modeOptions` | `tests/test_sensors.py` (the tables, and the profiles compiled from them unchanged); `frontend/tests/modes.test.js` (a look left alone is the look it was, for every aircraft, profile and range) |
| An aircraft's climb and descent | `sentry.py` `CLIMB`, `climb_law`, `climb_height` (the watch's own) | `climb.js`; flown by `game.js` | `tests/test_climb.py`; the stored reference of heights, checked from both sides (`frontend/tests/climb.test.js`) |
| Sorties from Fiery Cross | `tracks.py` `make_sorties`, `away` | `sorties.js`; drawn by `scenes-reef.js` | the apron count through stored programmes, checked from both sides; every minute of forty watches in `tests/test_tracks.py` |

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

## The horizon view (free look)

`sensor-horizon.js` draws what an aircraft's camera sees when it is lifted off its target: a true perspective camera
at the aircraft's place and height over a spherical Earth. `freeSight`/`gazeAt` in `sensor-aim.js` give the look;
the free-look path of `sensor-view.js` draws the world's own ground and scenes near the point looked at into a
frame, the air and cloud into another at about a quarter of the picture's samples, and a last pass (the glass)
puts the sea, the far land, the sky, the world's frame and the air together and passes the result through a lens
(bloom from whatever is brighter than the picture can hold).

- **Controls** (`camera-session.js`, `viewfinder.js`): H, Page Up and Page Down, Shift + arrows, drag, zoom, R, and
  the pitch slider (level at the top of its track, straight down at the bottom; the keys go to 14° above level).
  Only for an aircraft's camera; never for a radar in use or a satellite. No exposure can be taken in a free look.
- **Cloud** is one model from the aircraft to the horizon: where it stands is the evidence mask's own pattern
  (`sensor-atmosphere.js`), read a little broadly so that the mask's last cell of speckle is an eroded edge and not
  a scatter of specks; its tops have the plan view's masses and cells, with billows at three sizes shown only where
  a pixel of the lens can hold them; towers and anvils stand where the weather convects. A cloud's face is found by
  a march, taken as a face, and lit by how it lies to the sun. The evidence rule (`evidenceShown`) is not touched.
- **Deep convection** is a body of its own (`deckAt` in `sensor-horizon.js`, under `TOWERS`): where the field to the
  horizon says the weather convects, its outline is cut from the weather's density and the cloud tile read broadly
  (never from the fine mask), with towers, shoulders, storeyed turrets, a flat base, rain shafts and an anvil that
  is crossed as a sheet. The deck's own depth is capped. The body is gated by the weather's density, so in a
  cyclone's wall it is whole where the rule's cover is a little under one.
- **The night sky** (`star-catalogue.js`, data in `star-catalogue-data.js`, made by
  `scripts/build_star_catalogue.py`): 2,851 stars to magnitude 5.5 placed by sidereal time with precession, the
  Milky Way from a real outline catalogue, five planets from Keplerian elements, the Moon as seen from the aircraft
  with its phase and seas. Checked against an independent ephemeris in `frontend/tests/sky.test.js`. The globe's
  star background (`world.js`) uses the same catalogue.
- **From the ground up**: things standing in the world above the horizon line hide the sky and are veiled by the air
  only as far as themselves; the world's frame is exposed as the ground picture is, so a floodlit apron at night is
  a dark field with pools of light; from low down the country has fields, tree lines, woods, roads and villages.
- Everything shown is a pure function of the view, the watch's time and the picture's size.

## The region (everything outside the hand-built scenes)

`region.js` is the one rule for what is where: `regionAt(lat, lon)` (land, height, urban, core, worked, ponds,
mangrove, kind), `heightAt`, `landAt`, the coast as rings (`landRings`, `lakeRings`, `rivers`) and tables of summits,
cities, cores, airfields, roads and bridges. Data comes from `region-data.js` (built by `scripts/build_region.py`);
the tables are from knowledge and say so. `region-maps.js` lays the rule on a frame's map as one RGBA texture
(height, built-up, worked, ponds; 512 cells over the horizon view's 1,408 km square), which both the horizon view
(`sensor-horizon.js`: `groundAt`, the relief march, the fabric of towns, lamps, ponds, runways) and the world's sheet
(`worldLand` in `target-ground.js`, fed by `world-ground.js`) read, so the two agree.

- The relief is shading and a marched skyline over a sheet at sea level, not a displaced mesh. A scene keeps its own
  ground at its own height; its ground should be within tens of metres of `heightAt`; the pictures' fine relief is
  drawn only above 120 m.
- The coast of the pictures is the region's (1:10m). The coast of the rules is `geo.js`'s (1:50m) and is not touched.
- Nothing in the region is evidence or a requirement, and no rule reads it.

