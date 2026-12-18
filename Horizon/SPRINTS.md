# Watchfloor development log

## Playable watch · 8c5677e

The [play guide](README.md) covers the current native build. Its first scenario joins Fiery Cross and Yulin on the same clock, with an additional live flight line at Basa. A watch spans a simulated day. The player can deploy seven aircraft, take exposures, compare and measure pictures, record uncertainty, submit initial and supplemental reports, save and reload, and export an outbrief.

- Five C++ test programs cover 1,000 single-sector seeds, 60 full watches and 60 alternate extension runs at five clock speeds, 512 two-site schedules, seven fleet profiles, archive integrity, HTML reporting and aircraft motion.
- The geometry suite checks 15 exports. It samples runway height, main gear and nosewheel contact, and clearance at all three piers.
- The Apple Silicon Development app and Unreal runtime both completed the scripted watch at 1440 × 900. The cleanly extracted app also passed at 1920 × 1080 and passed strict signature verification. The test recorded seven rendered exposures, measured a known 38 m separation and restored a named snapshot. The test supplied the correct answers and earned 100/100.
- The native tests ran offscreen with audio disabled. Direct keyboard, mouse and sound checks remain open. The build is locally signed. A release for other machines needs separate signing and distribution work.

## Next playable increment

Follow the original two-part Yulin requirement. The player should be able to distinguish the ships remaining at the piers from a group that may have departed. Preserve uncertainty until the player has collected evidence.

1. **Simulation** — Use a seeded movement timeline shared by the harbor, the offshore search, the watch clock, replay and debrief. Exercise both a departure and a case where no group leaves. Verify that a restored watch reproduces the same positions.
2. **Art** — Render offshore vessels and wakes from the existing Blender hulls. Check scale and occlusion in optical, infrared and radar views. Compare new renders with the provided references.
3. **Desk** — Allow switching between parts, showing the estimate and contact state, and citing separate frames. Keep answers hidden. Test stale, incomplete and contradictory evidence.
4. **Integration** — Play the new requirement through to its debrief and report what each frame could support. Keep the earlier watch reproducible when the scenario changes.

## Remaining work

| Area | What to verify in play |
| --- | --- |
| Globe and satellite access | A player can rotate and zoom the globe, follow eight independent satellites, see the next access and miss a pass. Planning and the live view agree at the same time. |
| Fleet and traffic | Aircraft can be retasked and have distinct sensor limits, endurance, search, service and return behavior. Runway traffic, radio and cockpit views agree on the same clock. |
| Contested watch | Red and White Cell events change the player's choices. The watch can replay their timing. Show the rationale in the outbrief. |
| Requirements and reporting | Restore scenario variety, priorities, optional heavy load, evidence thresholds, channel failure and recovery, multi-frame reports, scoring categories and resends. |
| Places and assets | Track every remaining reference folder and its in-game purpose. Include the other airfields, reefs, islands, harbors and offshore areas. Keep art sources editable. |
| Presentation | Compare real gameplay captures with reference framing and lighting. Improve surface detail, terrain, reefs, weather, animation, sound and the briefing. Check readability, frame pacing and memory on the Mac. |
| Release review | Exercise the full workflow with manual input and audio. Test saves across versions and inspect the packaged app independently. Review visual quality with the project owner. |

Use the earlier game's documented rules and workflows as reference. Keep the implementation and artwork original. Update this log with test results and remaining issues as each increment lands.
