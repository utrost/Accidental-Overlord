# Code Quality Review

This review captures an earlier architecture/code-quality state after the greybox reached rooms, guard zones, mobile controls, camera pan/zoom, and temporary OGA sprites. It is preserved as historical review material; for exact current mechanics use [Current Mechanics Reference](current-mechanics-reference.md), and for the current architecture target use [Architecture](architecture.md).

Later work has added content registries, traps, Thief v1, and more renderer-free simulation coverage, so metrics and sequencing notes below may be stale even when the architectural risks remain useful.

## Executive summary

The prototype is in a healthy early state:

- TypeScript strict mode is enabled.
- The repo has CI.
- Core logic is partially extracted into `src/gameLogic.ts`.
- There are meaningful Vitest tests for the most important pure rules.
- Documentation is already stronger than typical prototypes.

The main risk is also clear:

> `src/main.ts` is becoming the game engine.

That was acceptable while proving the greybox loop, but it should not continue through thieves, traps, hero roles, morale, creature ecology, and possible 3D experiments. The next engineering priority should be extracting a renderer-independent simulation layer.

## Current metrics

Measured excluding `.git`, `node_modules`, and `dist`:

- TypeScript: 21 source/test files after Content Registry v0.
- Markdown: 12 project documentation files.
- CI workflow: 1 YAML file.
- Tests: 47 Vitest tests.

Current verification state after Content Registry v0:

```text
npm test
✓ 47 tests passed

npm run build
✓ built
```

Known warning:

- Vite reports a large JS chunk because Phaser is bundled. This is acceptable for now.

## High-priority findings

### P1 — Simulation behavior is still partially coupled to Phaser scene state

Evidence:

- `src/main.ts` still defines scene-side `Rat` and `Hero` objects with Phaser sprite references.
- `GameScene.update()` now delegates the tick to `updateSimulation()`, which owns rat AI, hero movement, combat, heart damage, and wave completion.
- Phaser reacts to simulation events for tweens, sprite destruction, camera shake, and messages.

Why it matters:

- Harder to test combat and AI without a browser.
- Harder to add hero roles and alternate objectives cleanly.
- Harder to do a later Three.js/Babylon spike.
- Harder to debug/replay/snapshot game state.

Recommendation:

Continue the simulation extraction while implementing Treasury-targeting Thief.

Minimum target:

```ts
type GameState = { ... };
type GameCommand = { ... };
type SimEvent = { ... };
function updateSimulation(state: GameState, dt: number): SimEvent[];
```

This function now exists. The remaining cleanup is to move sprite references into a scene-side registry and keep extending objectives/pathfinding in pure code.

### P1 — `src/main.ts` has too many responsibilities

Current responsibilities in one file:

- asset loading
- scene setup
- keyboard input
- touch buttons
- pointer/tile picking
- camera/pinch/wheel controls
- UI/HUD text
- tile rendering
- sprite overlays
- path preview
- entity spawning
- entity movement
- combat
- wave lifecycle
- game-over handling
- coordinate math

Why it matters:

The file is already large while the game is still tiny. Every new feature will increase merge/review risk.

Recommendation:

Split gradually, not with a giant rewrite:

1. `src/iso/coordinates.ts`
2. `src/content/balance.ts`
3. `src/simulation/GameState.ts`
4. `src/simulation/updateSimulation.ts`
5. `src/phaser/DungeonRenderer.ts`
6. `src/phaser/HudView.ts`

### P1 — Hardcoded content will slow extensibility

Examples:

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

Move toward typed content registries:

```ts
export const balance = {
  heartHp: 20,
  rat: { costLoot: 2, hp: 5, damage: 2, moveCooldown: 0.45, attackCooldown: 0.7 },
  hero: { baseHp: 6, hpPerWave: 1, moveRate: 1.65, attackDamage: 1, attackInterval: 0.8 },
  wave: { spawnIntervalMs: 650, maxHeroes: 10 },
};
```

```ts
export const roomDefinitions = {
  treasury: { label: 'Treasury', materialCost: 4, waveRumor: 1 },
  lair: { label: 'Lair', materialCost: 3, ratCapacity: 1 },
};
```

### P1 — Placement rules were fragmented

Status update: `src/simulation/placement.ts` now centralizes validation and structured failure reasons for digging, rooms, Guard Zones, traps, and rats. The remaining follow-up is to route more Phaser input paths through typed command execution rather than validation plus scene-local mutation.

Previously, placement logic was spread across:

- `placeRoom()`
- `placeGuardZone()`
- `placeTrap()`
- `placeRat()` in `src/main.ts`
- rendering overlay order in `redrawTiles()`

Remaining risks:

- overlay stacking is documented but still greybox-only
- future room rectangles/doors/manual trap rearming need validator updates before UI wiring

Recommendation:

Keep extending centralized placement validation with structured reasons whenever a new buildable or occupancy rule is added.

## Medium-priority findings

### P2 — Mutating helpers return too little information

Current functions often mutate state and return `boolean`:

- `digTile`
- `placeRoom`
- `placeGuardZone`
- `finishWave`

This is fine short-term, but weak for UI, tests, undo/replay, and diagnostics.

Recommendation:

Gradually return structured results/events while still allowing internal mutation during the transition.

### P2 — Isometric coordinate math is private and untested

`tileToScreen()` and `screenToTile()` are private scene methods. They are foundational for touch accuracy.

Recommendation:

Extract to `src/iso/coordinates.ts` and add round-trip tests.

### P2 — Pathfinding should be generalized before thief objectives

Current `findPath()` assumes:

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
  "test": "vitest run"
}
```

Recommendation:

Add later:

- ESLint with TypeScript rules
- Prettier or equivalent formatter
- `npm run check` combining lint/test/build

Not urgent enough to block gameplay iteration today, but worth doing before the codebase splits further.

## Positive findings

- `src/gameLogic.ts` has no Phaser dependency. Preserve this.
- Tests cover behavior, not only snapshots.
- Resource language has stabilized around Loot / Materials / Rumor.
- The Turnip Box premise is consistently represented in code/docs.
- CI runs `npm ci`, `npm test`, and `npm run build`.
- Temporary asset licensing is documented under `public/assets/oga/CREDITS.md`.

## Recommended refactor before the next gameplay feature

Before Treasury-targeting Thief, do a small architecture slice:

### Step 1 — Extract balance constants

Create:

- `src/content/balance.ts`

Move:

- initial resources
- heart HP
- rat cost/HP/damage/cooldowns
- hero base HP/speed/damage/cooldowns
- wave spawn interval/max heroes
- room/guard costs if not moved to definitions

Add tests only where constants drive behavior.

### Step 2 — Extract isometric coordinate math

Create:

- `src/iso/coordinates.ts`
- `src/iso/coordinates.test.ts`

Move:

- `tileToScreen`
- `screenToTile`
- depth helper if useful

Test:

- round trip for entry, heart, and a few edge points
- origin/size configuration

### Step 3 — Introduce simulation state/types

Create:

- `src/simulation/GameState.ts`
- `src/simulation/events.ts`
- `src/simulation/commands.ts`

Keep it simple. Do not move everything yet.

### Step 4 — Extract entity update rules

Move the core of rat/hero update from `GameScene.update()` into a pure function.

Test:

- hero advances toward objective
- rat in guard zone moves toward covered hero
- rat returns home when no target exists
- hero damages heart
- heart reaches game-over

### Step 5 — Implement Treasury-targeting Thief on the simulation layer

Only after the above should the thief be added.

## Architectural acceptance criteria

A future feature is architecturally healthy if:

- its core behavior can be tested with Vitest and no browser
- Phaser code only renders/animates/handles input
- new content is mostly data, not conditionals in many files
- placement failure reasons are explicit
- docs explain player-facing behavior and engineering implications
- CI remains green

## Current conclusion

The project is still clean enough to steer. The next few commits matter: either we extract simulation boundaries now, or every new feature will make `src/main.ts` harder to untangle.

The first architecture slice is now underway: balance constants, isometric coordinate math, initial renderer-free state/events, and first entity helpers have been extracted. The remaining risk is that `GameScene.update()` still owns most tick orchestration and sprite-coupled entity arrays.

Recommendation: **do one more simulation extraction slice before Treasury-targeting Thief**, moving hero/rat tick updates and heart damage into pure simulation events.
