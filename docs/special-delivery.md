# Special Delivery, Unfortunately

Implemented November 21, 2026 for [#108](https://github.com/utrost/Accidental-Overlord/issues/108) and [#111](https://github.com/utrost/Accidental-Overlord/issues/111). This bounded, save-free three-wave challenge opts into wet terrain and a second required objective. The six Chapter 1 missions, Hold 20 and seeded survival retain their existing simulation contracts.

## Authored incident

Select **TRY SPECIAL DELIVERY** from the incident selector. Start with 18 Loot, 10 Materials, 0 Rumor, the ordinary 20-HP Turnip Box at `(10,10)`, and an 8-HP delivery crate at `(2,7)`. Both crates must have positive HP after all three waves. Destroying either ends the run immediately; delivery damage does not reduce Box HP. No crate repair, crate reward, transport, carrying or persistent unlock is introduced. The delivery tile cannot be built on, sealed or occupied by a newly stationed defender; defend adjacent tiles.

The `delivery-cellar` map preserves the ordinary entrance and main route, adding dug cells `(1,5)`, `(2,5)`, `(2,6)`, `(2,7)`, `(1,4)` and `(3,5)`. The delivery branch forks at `(0,5)` and reaches the second crate in four steps, while the original Box retains its longer approach. The unopened `(1,6)` cell keeps a meaningful branch neck. Players can dig additional routes at ordinary prices.

All ordinary Chapter 1 tools are available from the beginning: Dig, Seal, Rat, Treasury, Lair, Guard Zone, Spike Trap/rearm and Door. Goose, Fungus and seeded improvements remain survival-only. Ordinary placement, capacity, attraction, room pressure, combat and reward rules apply. Parties are fixed; Rumor does not add visitors in this incident.

| Wave | Spawn order | Initial destinations |
|---|---|---|
| 1 | Fighter, Fighter | Box, Delivery |
| 2 | Fighter, Fighter, Scout | Box, Delivery, reachable trap or Box fallback |
| 3 | Fighter, Fighter, Fighter, Fighter | Box, Delivery, Box, Delivery |

Target alternation follows the actual zero-based party index: odd-index Fighters target Delivery, even-index Fighters target the Box. It does not depend on frame rate, surviving actors or cosmetic randomness. Scouts retain existing reachable-target selection and escape behavior. Introductions, PLAN, route overlays, party details and inspection announce both objectives. The HUD and results show separate HP. A delivery loss says which required crate was lost even when the Box is intact.

Every entry must retain an ordinary route to **both** required crates, including when all Doors close. Door/Seal edits also preserve active intruders' exits. Rejected edits spend nothing. Completion follows the existing fixed-step wave lifecycle and occurs only once. Restart and mission selection recreate all scenario metadata; another mode receives no delivery or wet-ground fields.

## Wet-ground rule

Three authored wet cells are `(0,6)`, `(0,7)` and `(1,5)`. They are free, permanent scenario terrain, not a purchasable tool or random event. Sealing and redigging a wet coordinate retains its underlying wet metadata; only passable cells display puddles. Ripple marks and **WET · WALK ½** labels identify the effect without relying only on color. LOOK explains it; PLAN lists coordinates.

- Moving intruders accumulate movement progress at **half** their ordinary rate while leaving a wet cell, including escaping intruders.
- Walking Rats/Goblins use **twice** their ordinary step-recovery cooldown after leaving a wet cell. A move still starts as an ordinary discrete step; the recovery delays subsequent walking/engagement readiness. Stationary Goose/Fungus have no walking to slow.
- Adjacent melee attack intervals, support cooldowns, support/Guard range in steps, Door eligibility and trap interactions do not change. A defender that has just moved still finishes that movement recovery before its next action.
- A Goose slow, where present in an isolated rule fixture, multiplies the wet modifier. The factors remain strictly positive. This authored incident does not grant Geese.
- Navigation keeps the existing shortest/role-weighted routes. Wetness changes travel time, not path costs, reachability or range. Route coverage counts positions; it is explicitly not a travel-time or victory forecast.

All timing runs in the shared 1/60-second simulation. Full/reduced-motion viewing and 1×/2× combat playback cannot alter wet rules. Optional fields are allocated only for this save-free incident. The seeded checkpoint schema/content version remains v3; no wet cells are inserted into survival checkpoints or older authored maps.

## Defensive hypotheses and reproducible evidence

The legal report recipes start from the normal map and budget, use actual unlock/placement gates, settle preparation for three simulated seconds around commands, and pay for maintenance. Their transcripts distinguish front interception, split Box/branch posts and a wet reinforcement post. The unattended control must lose Delivery while Box HP remains 20.

Wet travel diagnostics count actual departures from wet coordinates for each side. The split defense lets intruders traverse the wet approach; the wet-post strategy makes its own Rats pay the step-recovery penalty. Isolated timing fixtures compare wet/dry progress and adjacent melee, without presenting injected fixtures as player strategies or claiming that a particular victory was caused by wetness. Complete recipe comparisons cover 30/60/120 FPS and fractional preparation waits. Native browser replay checks both crate HP and ordinary resources/outcomes.

The retained source-specific report linked from [current state](current-prototype.md) records actual results and screenshots. These are deterministic legality/presentation checks, not physical-phone, fresh-player, pacing or enjoyment evidence. Those observation exits remain [#34](https://github.com/utrost/Accidental-Overlord/issues/34) and [#52](https://github.com/utrost/Accidental-Overlord/issues/52).


[Retained November 21 validation](playtest-notes/2026-11-21-eight-improvements.md) pins the legal strategies, failure control, actual wet departures, native results and clean local artifact.
