# Continuous Red and White cells

`watchfloor.continuous_agents.build_scenario(seed=42)` compiles the fictional part
of the continuous world. It returns fresh JSON-compatible `assets`, `events`,
`pirs`, `weather`, `briefing`, and `meta` fields. The shared engine adds real-object
orbit samples and adjudicates collections. The authored scenario is
`watchfloor/data/continuous_scenario.json`.

## What is implemented

The authored fleet contains 34 moving entities: 23 Red exercise assets, eight
neutral civilian contacts, and three Blue collection aircraft. It includes
surface survey vessels, support vessels, engineering-material transports,
floating logistics vessels, cargo aircraft, survey aircraft, ferries and merchant
traffic. Every unit, movement, cargo and staging site is fictional. Geographic
coordinates locate the exercise; they do not assert a real deployment.

Routes cover 86,400 seconds in 300-second samples. Each step follows a spherical
great-circle bearing and is bounded by the unit's declared speed. Climbs and
descents are bounded to 4 m/s. Red aircraft fly through offshore waypoints and
return to their fictional home site for bounded recovery; they never hover at a
waypoint. The Blue aircraft represent illustrative long-endurance collectors.
Fuel, acceleration, collision avoidance and air-traffic clearance are not
operational models. Renderers interpolate this authoritative route; they do not
invent movement or results.

## Red's information boundary and decisions

Red is a **scripted, deterministic finite-state actor, with no live LLM**. Its
ordered policy consumes an allowlisted copy of its own scalar state and current
local synthetic weather. Blue tasking, evidence, PIRs, collection results and
future White injects are never passed into the policy. The God’s-eye renderer
shows exercise truth, which is broader than Red's permitted observations.

The implemented tools are `navigate`, `weather_slow`, `load_material`,
`unload_material`, `hold_station`, `resume_route`, `recover_aircraft`,
`publish_manifest`, and `maintenance_check`. They control actual route speed,
dwell and recovery, cargo quantities and public manifest records. Weather slows
maritime motion. Scheduled maintenance stops motion for a bounded interval.
Cargo quantities change only when handling completes. A seeded hash controls
initial separation, nominal speed and weather-field displacement; repeated seeds
produce identical timelines without sharing random global state.

Each recorded decision includes its asset, timestamp, tool, observation snapshot,
short rule description, deterministic decision ID and resulting state. Changes
are recorded immediately; routine movement is reported at most every three
hours. This is an inspectable authored simulation rather than an agent that
responds to newly issued Blue collections.

## Requirements and White Cell

Fourteen requirements are issued across the day. Their categories include
movement, logistics, identification, civilian ambiguity, weather, flight activity,
humanitarian verification, track continuity, change detection, recovery and final
assessment. Each includes a fixed geographic collection area, asset references,
issue time, deadline, priority and preferred sensor. The collection area does not
follow an asset automatically; it can remain useful for movement monitoring
after a referenced vessel departs.

White Cell is a **scripted deterministic causal schedule, with no live LLM**.
Twelve injects have actual collection effects: sensor availability, local sensor
quality, requirement confidence and priority. Every inject has a severity,
bounded interval, explicit recovery event and, where relevant, an earlier causal
dependency. Temporary priority overrides differ from the baseline requirement
priority. Recovery expires the modifier; it does not retroactively improve a
collection made during a disruption.

## Authoritative effect schema

An event carries an `effects` array. Each element is:

```json
{
  "type": "sensor_quality",
  "operation": "multiply",
  "value": 0.55,
  "target": {
    "sensor": "EO",
    "region": {"lat": 18.45, "lon": 111.65, "radius_km": 260}
  },
  "start": 5400,
  "end": 14400,
  "reason": "Synthetic haze reduces optical contrast."
}
```

Intervals are half-open: `start <= t < end`. Target fields are conjunctive: an
optional `asset` refers to a collecting asset, `pir` to a requirement, `sensor` to
`EO`, `SAR` or `RF`, and `region` tests the requirement's collection location.

| Type | Operation | Meaning |
| --- | --- | --- |
| `availability` | `set` | `false` prevents the targeted collector from collecting. |
| `sensor_quality` | `multiply` | A factor in `[0,1]` modifies collection quality. |
| `confidence` | `multiply` | A factor in `[0,1]` modifies result confidence. |
| `priority` | `set` | Temporarily replaces requirement priority; 1 is highest. |
| `classification` | `set` | Reserved contextual label; no authored inject currently uses it. |

The engine must apply these effects during collection adjudication and snapshot
reconstruction. Browser styling alone is not an implementation of an effect.
An event's `dependencies` array contains earlier event IDs. Recovery events use
`recovers` and occur exactly at the original event's `end`. Events are sorted by
timestamp and stable ID; IDs are unique within a scenario.

## Verification

`tests/test_continuous_agents.py` verifies seed repeatability, independent output
objects, motion and climb bounds, no stationary airborne fixed-wing motion,
own-state information filtering, actual route stops, handling and recovery,
implemented tools, valid requirement references, meaningful priority changes,
effect intervals, causal recoveries and fail-closed payload validation. Shared
engine tests verify that active effects alter collection adjudication and that
historical playback remains immutable.
