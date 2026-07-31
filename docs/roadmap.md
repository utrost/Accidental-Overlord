# Roadmap

## Current state

The repo has a first playable greybox prototype:

- Phaser 3 + TypeScript + Vite.
- Isometric grid rendering.
- Click/drag digging.
- Turnip Box Heart tile.
- Gold and greed counters.
- Hero spawning and grid pathfinding through dug tiles.
- Autonomous rat defenders.
- Simple melee combat.
- Greed-scaled waves.

This is intentionally ugly and small. Its job is to validate whether layout-first defense feels promising.

## Development principle

Do not build the full game yet.

Build small loops that answer one question at a time. Commit each useful slice. If a mechanic does not improve spatial decision-making, delay it.

## Phase 0: Greybox loop hardening

Goal: make the current prototype testable and less brittle.

- Add a deterministic starter corridor so mobile/quick testing is easier.
- Add visible path preview from selected entry to the Turnip Box Heart.
- Add clearer tile hover/selection feedback.
- Add game-over and wave-complete states.
- Add simple run summary: heroes defeated, gold gained, greed reached.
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
- Add greed from stored gold and room footprint.
- Add wave composition based on greed thresholds.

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

1. **Starter scenario** — create a known-good pre-dug route and first wave so testing is easy.
2. **Path preview** — show where heroes intend to walk; this directly supports layout strategy.
3. **Resource label pass** — align prototype labels to Loot/Rumor/Turnip Box, matching [Economy and Combat Design](economy-and-combat.md).
4. **Materials from digging** — add a simple Materials counter so digging starts feeding construction/trap economy.
5. **Wave resolution** — detect wave complete and pay rewards once, not only per kill.
6. **Rooms v0** — rectangular Treasury/Lair designations with simple effects.
7. **Tests** — extract pathfinding/grid math into pure functions and test them.

Recommended next task: starter scenario + path preview. It will make the prototype easier to evaluate from a phone later and clarify the core promise quickly.
