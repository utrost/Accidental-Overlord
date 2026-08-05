# Roadmap

## Current state

The repo has a first playable greybox prototype:

- Phaser 3 + TypeScript + Vite.
- Isometric grid rendering.
- Click/drag contiguous digging from existing corridors, rooms, or the Turnip Box.
- Turnip Box Heart tile.
- Loot, Materials, and Rumor counters.
- Hero spawning and grid pathfinding through dug tiles.
- Autonomous rat defenders.
- Simple melee combat.
- Rumor-scaled waves.
- Wave lifecycle states, wave-complete reward, game-over lock, and run summary counters.
- Camera panning/zooming for mobile inspection and desktop mouse-wheel testing.
- Rooms v0: Treasury and Lair overlays, material build costs, Treasury rumor pressure, and Lair-based rat capacity.
- Guard Zones v0: material-cost guard markers, visible territory radius, Guard-mode placement preview showing covered territory before build, and rats that respond within/return to assigned territory.
- Simulation extraction v1: centralized balance constants, tested isometric coordinate helpers, renderer-free `GameState`/command/event types, pure rat/hero tick updates, combat, Turnip Box damage, and wave-completion events.
- Creature readability v0: rat movement is tweened instead of snapping, stationed rats subtly wobble, and guard-zone response shows a small alert marker.
- Treasury-targeting Thief v1: later waves can include a thief when Treasury exists; thieves choose the nearest reachable Treasury, steal Loot, visibly carry it along an orange escape route, then try to escape back to the entry and raise Rumor if successful.
- Trap v0: Spike Traps cost Materials, arm on dug tiles, trigger when heroes step on them, require explicit player rearming after firing, show labeled armed/fired markers, can be disarmed by Scout heroes, and influence Scout routing via path cost.
- Hero intent readability v1: hero markers show role labels, HUD summarizes active threats, and key thief/scout/escape events use explicit alerts.
- Corridor and danger readability v1: pointer tile focus highlights the selected tile and explains rock, current Turnip Box route corridors, Treasury Loot risk, Guard Zone radius, and armed/fired Spike Trap state.
- Treasury/trap danger UI v1: prep risk summary and overlays show Treasury Loot at risk, fired-trap rearm Materials, and Scout risk from armed traps.
- Content Registry v0: JSON-compatible TypeScript registries describe current heroes, creatures, rooms, tiles, and traps; `balance.ts` now holds only global run/wave constants.
- Renderer cleanup v1: HUD lines and Spike Trap marker presentation are built by renderer-free view models, Phaser sprites are stored in id-keyed registries instead of on pure entity state, placement checks/commands return renderer-free structured results, pathfinding/objective resolution are renderer-free seams, and current-loop scenario regressions are covered.
- Current Mechanics Reference: exact current costs, stats, wave formula, rewards, placement restrictions, and known simplifications are documented separately from broader design direction.
- Prototype OpenGameArt CC0 sprites for tile feel-testing: rock clutter, dug holes, turnip-box placeholder, Treasury chest, and Lair mushrooms.

This is intentionally small and still placeholder-heavy. Its job is to validate whether layout-first defense feels promising before investing in custom Accidental Overlord tiles and sprites.

## Development principle

Do not build the full game yet.

Build small loops that answer one question at a time. Commit each useful slice. If a mechanic does not improve spatial decision-making, delay it.

The phase lists below describe broader design milestones. Some bullets already have greybox v0 implementations in the Current state section; those still remain here when the full/polished version is not done yet.

## Phase 0: Greybox loop hardening

Goal: make the current prototype testable and less brittle.

- Add a deterministic starter corridor so mobile/quick testing is easier.
- Add visible path preview from selected entry to the Turnip Box Heart.
- Add clearer tile hover/selection feedback.
- Add game-over and wave-complete states.
- Add simple run summary: heroes defeated, loot gained, rumor reached.
- Fix pathing behavior so heroes do not spawn if no route exists, or explicitly mark them as scouting/lost.
- Add a few lightweight unit tests for grid conversion and pathfinding.

Exit criteria:

- A player can understand what happened without reading code.
- A wave can start, resolve, reward/punish, and reset.
- Build remains green with `npm run build`.

## Phase 1: The dungeon is the tower

Goal: prove that layout choices create different outcomes.

- Add entry selection or multiple entry points.
- Add corridor width consequences: congestion, blocking, or engagement limits.
- Add guard zones instead of manually placing rats as static dots.
- Add room rectangles: Turnip Box Heart, Treasury, Lair.
- Make Treasury position matter by influencing hero target/path.
- Add rumor from stored loot and room footprint.
- Add wave composition based on rumor thresholds.

Exit criteria:

- Two visibly different layouts produce meaningfully different combat outcomes.
- The player can explain why one layout worked better.

## Phase 2: Creature ecology

Goal: make defenders feel like autonomous inhabitants, not towers.

- Add creature roster data.
- Add needs-lite: rest location and upkeep only.
- Add patrol/alert/combat/rest states.
- Add one cheap swarm creature and one bruiser.
- Add room-based creature capacity.
- Add direct summon vs passive attraction distinction.

Exit criteria:

- Player decisions before combat determine defender readiness.
- Creatures can be misplaced or unsupported in ways that matter.

## Phase 3: Hero parties and rumor pressure

Goal: make enemies more interesting than hit points.

- Add hero roles: fighter, thief, torchbearer/scout, priest.
- Add party objectives: loot the Turnip Box Heart, steal gold, inspect and escape.
- Add morale/flee behavior for at least one role.
- Make escaped heroes increase future greed/attention.
- Add wave intro text driven by party type.

Exit criteria:

- A wave can be dangerous even if it is not numerically larger.
- Escapes feel like interesting failures, not bugs.

## Phase 4: First polished vertical slice

Goal: make a shareable 5-minute browser game.

- Replace shape placeholders with low-poly-inspired sprite/tileset art.
- Add title screen and tutorial prompts.
- Add 5-wave scenario with ending text.
- Add save-free run loop with restart.
- Add sound effects if low effort.
- Publish via GitHub Pages.

Exit criteria:

- Someone can open a URL, play without explanation, and finish or lose a short run.

## Deferred until after vertical slice

- Procedural generation.
- Meta-progression.
- Large creature happiness simulation.
- Backend/saved dungeons.
- Mobile-specific UI.
- Level editor.
- Fancy assets.

## Immediate next implementation candidates

Guard-zone polish v1 has started. The first landed step is Guard-mode placement preview plus guarded/unguarded rat summary feedback. Remaining guard-zone follow-ups should stay narrow:

- When placing or inspecting rats, make the assigned/nearest Guard Zone more legible than the current action message/HUD count.
- Add clearer capacity/assignment feedback before deciding whether to enforce hard per-zone capacity.
- Prefer readable assignment/count feedback before enforcing hard per-zone capacity.

After those follow-ups, revisit this order:

1. **Corridor consequences** — congestion, blocking, or engagement limits once corridor readability is good enough to explain those outcomes.
2. **Wave composition v1** — more role variation from Rumor thresholds.
3. **Broader path-cost tuning** — extend route costs beyond Scouts if/when other cautious roles need it.
4. **Room/Treasury placement polish** — clearer Treasury role, room adjacency ideas, or room rectangle experiments.
