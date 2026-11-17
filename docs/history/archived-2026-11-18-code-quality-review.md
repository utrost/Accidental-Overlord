> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Code Quality Review

This review began as an earlier architecture/code-quality snapshot after the greybox reached rooms, guard zones, mobile controls, camera pan/zoom, and temporary OGA sprites. It is now maintained as a current risk register plus historical context. For exact current mechanics use [Current Mechanics Reference](../current-mechanics-reference.md), and for the current architecture target use [Architecture](../architecture.md).

## Executive summary

The prototype is in a healthy early state:

- TypeScript strict mode is enabled.
- The repo has CI.
- Core logic is partially extracted into `src/gameLogic.ts`.
- There are meaningful Vitest tests for the most important pure rules.
- Documentation is already stronger than typical prototypes.

The main remaining risk is also clear:

> `src/main.ts` is still the composition-heavy Phaser scene.

That was acceptable while proving the greybox loop. Renderer-free simulation, placement, objective, pathfinding, and UI view-model seams now carry most current rules, but future features should still extract touched renderer/input responsibilities rather than growing `src/main.ts` indefinitely.

## Current metrics

Measured current checked state:

- TypeScript: 71 source/test files.
- Markdown: 17 project documentation/credit files.
- CI workflow: 1 YAML file.
- Tests: 212 Vitest tests across 32 files.

Current verification state:

```text
npm run check
✓ Markdown links OK
✓ Browser smoke checklist OK
✓ Placement command seam OK
✓ 212 tests passed
✓ production build passed
```

Known warning:

- Vite reports a large JS chunk because Phaser is bundled. This is acceptable for now.

## High-priority findings

### P1 — Simulation behavior is still partially coupled to Phaser scene state

Evidence:

- `src/main.ts` still owns scene composition and stores entity arrays, while sprite objects live in Phaser-side registries keyed by entity id.
- `GameScene.update()` delegates the tick to `updateSimulation()`, which owns rat AI, hero movement, combat, traps, thief/scout behavior, heart damage, wave completion, and passive monster-attraction arrivals.
- Phaser reacts to simulation events for tweens, sprite destruction, camera shake, and messages.

Why it matters:

- Harder to test combat and AI without a browser.
- Harder to add hero roles and alternate objectives cleanly.
- Harder to do a later Three.js/Babylon spike.
- Harder to debug/replay/snapshot game state.

Recommendation:

Status update: the simulation extraction exists and owns current rat AI, hero movement, combat, trap triggers/disarms, thief steal/escape, scout disarm/escape, Turnip Box damage, wave completion, and passive monster-attraction arrivals. Keep extending this seam for behavior changes rather than putting new rules directly in Phaser.

Minimum target:

```ts
type GameState = { ... };
type GameCommand = { ... };
type SimEvent = { ... };
function updateSimulation(state: GameState, dt: number): SimEvent[];
```

This function now exists. Sprite references are scene-side registries, and objectives/pathfinding are renderer-free. The remaining cleanup is mostly scene composition: rendering/input/HUD/touch controls still live together in `src/main.ts`.

### P1 — `src/main.ts` has too many responsibilities

Current responsibilities still concentrated in one file:

- asset loading
- scene setup
- keyboard input, with key-to-action mapping now covered by `src/phaser/inputController.ts`
- touch buttons, with button labels/active states/direct room actions now described by `src/ui/modeView.ts`
- pointer/tile picking, while mode-to-placement-command mapping now lives in `src/ui/modeView.ts`
- camera/pinch/wheel controls
- HUD/banner/touch-control object lifecycle, while HUD text content comes from `src/ui/hudView.ts`
- tile, room, guard-zone, trap, prep-risk, focus, and path overlay drawing, with path/risk/focus planning now collected by `src/phaser/tileOverlayRenderer.ts`
- path preview
- entity spawn presentation specs and movement offsets now come from `src/phaser/entityPresentation.ts`; actual sprite creation/tweens still happen in `src/main.ts`
- entity sprite/label tween reactions to simulation events
- scene-side wave start orchestration, title/restart overlay rendering, generated WebAudio playback, and run-won/game-over/reset UI behavior
- run-won/game-over handling

Why it matters:

The file is already large while the game is still tiny. Every new feature will increase merge/review risk.

Recommendation:

Split gradually, not with a giant rewrite. The pure/state extraction steps are done; the next useful splits are Phaser-facing modules when touched:

Status update: `src/phaser/tileOverlayRenderer.ts`, `src/phaser/inputController.ts`, `src/ui/modeView.ts`, and `src/phaser/entityPresentation.ts` now exist as first thin seams for overlay plans, keyboard actions, mode/touch state, and hero/creature presentation specs. `src/main.ts` still performs actual Phaser object allocation, pointer coordinate conversion, scene timers, and tween calls, so later renderer/controller extraction can keep moving visual work without changing behavior.

Next useful splits:

1. A fuller `DungeonRenderer.ts` once tile/room/trap drawing needs another visual pass.
2. A fuller entity renderer/lifecycle wrapper if sprite creation/destruction starts spreading again.
3. Pointer/touch controller extraction if mobile controls need gesture-specific changes.

### P1 — Content registries must stay maintained

Status update: current heroes, creatures, rooms, tiles, traps, and global balance values now live in typed JSON-compatible registries under `src/content/`. Keep new content in those registries and add behavior hooks narrowly.

Historical examples that were solved or reduced:

- room labels/colors/effects are conditionals
- mode messages are nested ternaries
- rat/hero HP, cost, damage, speed, cooldowns are inline numbers
- wave spawn timing and rewards are inline numbers
- asset keys are hardcoded in `preload()` and rendering

Why it matters:

Roadmap content will multiply:

- rooms
- traps
- hero roles
- creature types
- objectives
- wave compositions

Recommendation:

Keep new content in the existing typed registries:

```ts
export const balance = {
  heartHp: 20,
  wave: { spawnIntervalMs: 650, maxHeroes: 10 },
};
```

```ts
export const roomDefinitions = {
  treasury: { label: 'Treasury', materialCost: 4, waveRumor: 1 },
  lair: { label: 'Lair', materialCost: 3, ratCapacity: 1 },
};
```

### P1 — Placement player actions now route through one command seam

Status update: `src/simulation/placement.ts` centralizes validation and structured failure reasons for digging, rooms, Guard Zones, traps, trap rearming, and rats. `src/simulation/commands.ts` applies those commands and returns structured result messages/events, while `src/simulation/guardZoneAssignment.ts` owns enforced Guard Zone home selection. `src/ui/playerPlacementCommand.ts` is the renderer-free bridge from player modes (`dig`, `rat`, `guard`, `trap`, `treasury`, `lair`) to command objects and keeps UI-specific message adornment out of the executor. `src/main.ts` has one placement execution wrapper instead of separate scene-local placement methods.

Previously, placement logic was spread across:

- `placeRoom()`
- `placeGuardZone()`
- `placeTrap()`
- `placeRat()` in `src/main.ts`
- rendering overlay order in `redrawTiles()`

Remaining risks:

- overlay stacking is documented but still greybox-only
- future room rectangles/doors/new buildables need validator and command-result updates before UI wiring

Recommendation:

Keep extending centralized placement validation with structured reasons whenever a new buildable or occupancy rule is added.

## Medium-priority findings

### P2 — Mutating helpers return too little information

Status update: current placement commands now go through `src/simulation/commands.ts` and return structured results/messages/events after validation. Some legacy helpers still return booleans for setup/compatibility paths, so prefer command execution for new player actions.

Current functions still sometimes mutate state and return `boolean`:

- `digTile`
- `placeRoom`
- `placeGuardZone`
- `finishWave`

This is fine short-term, but weak for UI, tests, undo/replay, and diagnostics.

Recommendation:

Gradually return structured results/events while still allowing internal mutation during the transition.

### P2 — Historical: isometric coordinate extraction

Status update: fixed. `src/iso/coordinates.ts` owns tile/screen projection and depth helpers with tests.

Historical note:

Recommendation:

Extract to `src/iso/coordinates.ts` and add round-trip tests.

### P2 — Historical: pathfinding generalization before thief objectives

Status update: fixed. `src/simulation/pathfinding.ts` exposes renderer-free grid pathfinding with injected passability and optional movement cost. `src/simulation/objectives.ts` centralizes fighter/thief/scout objectives and escape behavior.

Historical note:

- global `ROWS`/`COLS`
- all non-rock tiles are passable
- one start/goal style

Before thieves target Treasury, pathfinding should accept goal and passability strategies.

Suggested API:

```ts
function findPath(start: GridPoint, goal: GridPoint, options: {
  rows: number;
  cols: number;
  isPassable(point: GridPoint): boolean;
}): GridPoint[];
```

### P2 — No lint/format guard yet

Current scripts:

```json
{
  "dev": "vite --host 0.0.0.0",
  "build": "tsc && vite build",
  "preview": "vite preview --host 0.0.0.0",
  "test": "vitest run",
  "check:docs": "python3 scripts/check-markdown-links.py",
  "check": "npm run check:docs && npm test && npm run build"
}
```

Recommendation:

Add later:

- ESLint with TypeScript rules
- Prettier or equivalent formatter
- `npm run check` combining lint/test/build

Not urgent enough to block gameplay iteration today, but worth doing before the codebase splits further.

## Positive findings

- `src/gameLogic.ts` and `src/simulation/*` have no Phaser dependency. Preserve this.
- Tests cover behavior, not only snapshots.
- Resource language has stabilized around Loot / Materials / Rumor.
- The Turnip Box premise is consistently represented in code/docs.
- CI runs the shared `npm run check` gate.
- Temporary asset licensing is documented under `public/assets/oga/CREDITS.md`.

## Recommended refactor before the next gameplay feature

Current recommendation: **Wave intro barks v1 can proceed as the next gameplay/readability slice**, because room footprint consequences are now renderer-free and documented. Keep bark generation in a pure UI/simulation helper derived from the wave plan and pressure reasons before Phaser renders it.

Opportunistic extractions when touched:

1. `src/phaser/trapRenderer.ts` or `src/phaser/tileOverlayRenderer.ts` for trap/risk/tile labels.
2. `src/phaser/heroRenderer.ts` for hero marker/label lifecycle.
3. `src/phaser/inputController.ts` for pointer/keyboard/touch mode handling.

The old step-by-step extraction plan below has been completed or superseded by the current renderer-free modules.

## Completed historical extraction plan

Completed:

1. `src/content/balance.ts` centralizes global run/wave values.
2. `src/iso/coordinates.ts` owns isometric projection/picking/depth helpers.
3. `src/simulation/state.ts`, `src/simulation/events.ts`, and `src/simulation/commands.ts` define state, command, and event seams.
4. `src/simulation/updateSimulation.ts` owns current rat/hero tick behavior, combat, traps, thief/scout behavior, Turnip Box damage, wave completion, and passive monster-attraction arrivals.
5. Treasury-targeting thieves and trap-targeting scouts were added through simulation/objective seams rather than scene-only logic.

## Architectural acceptance criteria

A future feature is architecturally healthy if:

- its core behavior can be tested with Vitest and no browser
- Phaser code only renders/animates/handles input
- new content is mostly data, not conditionals in many files
- placement failure reasons are explicit
- docs explain player-facing behavior and engineering implications
- CI remains green

## Current conclusion

The project is still clean enough to steer. Current seams are strong enough for small readability/gameplay slices, as long as new behavior remains renderer-free first.

Remaining risk: `src/main.ts` still owns rendering/input/UI composition and will become hard to review if every visual feature adds more inline drawing/lifecycle code.

Recommendation: **continue with Guard-zone polish next**, and extract Phaser renderer/input helpers opportunistically when that slice touches territory overlays, rat stationing, or input mode handling.
