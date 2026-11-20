# Development Guidelines

These guidelines exist to keep Accidental Overlord clean and extensible while it is still small.

## Primary rule

Keep gameplay rules testable without Phaser.

If a feature changes what happens in the game, prefer adding or extending pure logic in `src/gameLogic.ts` or a new `src/simulation/*` module before wiring it into `src/main.ts`.

## Current quality gate

Before committing any change:

```bash
npm run check
```

This runs the repository quality gate: recursive Markdown link checks, current documentation/checklist schema, local release/rollback tests, Vitest suite, and production build. Use narrower commands while iterating, but finish with `npm run check` before committing.

For local development, narrower commands are still useful:

```bash
npm test
npm run build
npm run check:docs
```

For documentation-only changes, `npm run check:docs` is the focused link/checklist shortcut.

For browser-facing changes, follow the manual [Browser Smoke Checklist](browser-smoke-checklist.md) after the automated gate. Record whether local preview, Alice preview, or both were checked.

The standing instruction is local-only testing for the current implementation and documentation passes. Use [Local Release Testing](local-release-testing.md); public and Alice deployment are deferred. The following command remains available for a separately requested Alice preview:

When deploying to Alice preview:

```bash
./scripts/deploy-alice-tailscale.sh
curl -I --max-time 10 http://100.123.149.120:5174/
```

## TDD rule

For new gameplay behavior:

1. Write or extend a Vitest test first.
2. Run the focused test and confirm it fails for the expected reason.
3. Implement the smallest code that makes it pass.
4. Run `npm test`.
5. Wire Phaser rendering/input only after pure behavior is covered.
6. Run `npm run build` and visually smoke-test the browser preview.

Good examples already in `src/gameLogic.test.ts`:

- starter route reaches the Turnip Box
- pathfinding avoids rock
- dig economy
- room placement/costs
- guard-zone radius/placement
- camera helper math
- wave completion/rewards

## What belongs in pure logic

Put these in pure modules:

- map creation
- pathfinding
- resource changes
- room effects
- guard zone assignment and radius checks
- wave planning and completion
- hero/creature stats and behavior rules
- placement validation
- command result/failure reasons
- isometric coordinate math
- renderer-free UI view models such as HUD lines, next-wave previews, monster-attraction summaries, hero intent labels, tile focus hints, and prep risk summaries

## What belongs in Phaser code

Keep these in Phaser-facing modules:

- sprite creation/destruction
- graphics drawing
- camera setup and movement
- input event binding
- UI text and touch buttons
- tweens/shake/sound
- asset loading
- browser smoke-test concerns

## Avoid these early traps

### Do not let `src/main.ts` become the game engine

`src/main.ts` is already large because greybox speed mattered. New features should reduce its responsibility, not increase it.

If a new feature adds more than one of the following to `src/main.ts`, consider extracting first:

- new entity state
- new combat rule
- new targeting rule
- new placement rule
- new resource effect
- new wave behavior
- new objective

### Do not duplicate placement checks

Room, guard-zone, trap, rat, and Door placement should not each invent their own checks in UI code. Centralize validation and return reasons.

Preferred shape:

```ts
type PlacementFailure =
  | 'out-of-bounds'
  | 'not-dug'
  | 'occupied'
  | 'not-enough-materials'
  | 'not-enough-loot';
```

### Do not hardcode future content in conditionals everywhere

Small unions are fine, but avoid scattering every new room/hero/creature across many switch statements. Move toward typed definition registries:

```ts
const roomDefinitions = {
  treasury: { label: 'Treasury', materialCost: 4, waveRumor: 1 },
  lair: { label: 'Lair', materialCost: 3, ratCapacity: 1 },
} as const;
```

### Do not import Phaser into simulation code

If a pure module imports Phaser, stop and split the type/state into renderer-free and renderer-specific parts.

Bad:

```ts
type Rat = { row: number; col: number; sprite: Phaser.GameObjects.Arc };
```

Better:

```ts
type CreatureState = { id: string; row: number; col: number; kind: CreatureKind; hp: number };
type CreatureSprites = Map<string, Phaser.GameObjects.Arc>;
```

## TypeScript conventions

- Keep `strict` mode on.
- Prefer explicit domain types over loosely shaped objects.
- Use discriminated unions for game commands/events.
- Avoid `as` casts unless bridging renderer/input code to a narrow pure type.
- Prefer named constants in content/balance modules over magic numbers in scene code.
- Keep helper functions small and behavior-named.

## Testing conventions

Tests should describe behavior, not implementation.

Good:

```ts
it('places guard zones only on dug tiles and spends materials', () => { ... });
```

Less useful:

```ts
it('updates array cell', () => { ... });
```

Test categories to maintain:

- starter scenario contracts
- pathfinding contracts
- economy/resource contracts
- placement validation
- wave lifecycle
- hero objectives
- creature behavior
- camera/coordinate math
- renderer smoke checks through browser tooling when UI changes

## Documentation conventions

Keep README concise. Put detailed design in `docs/`. The [documentation index](README.md) classifies current contracts, design intent and dated history. Update the owning contract and current-state summary when behavior changes; avoid copying schema unions, undated test counts or deployment claims into multiple pages. Link to source-specific proof. Renew the [current gallery](screenshots/README.md) from a clean retained build, preserving old proof images and recording imports/fixtures honestly.

Recommended docs:

- `docs/story.md` — premise/tone/escalation/barks
- `docs/mechanics.md` — verbs/resources/rooms/heroes/creatures
- `docs/economy-and-combat.md` — resource/combat design
- `docs/art-direction.md` — vibe/readability/UI tone
- `docs/low-poly-aesthetic.md` — visual language
- `docs/architecture.md` — system boundaries and future structure
- `docs/development-guidelines.md` — engineering rules
- `docs/code-quality-review.md` — historical/current critical review and refactor priorities
- `docs/roadmap.md` — phases and next tasks

When a core premise changes, update all layers:

1. story docs
2. mechanics docs
3. architecture/roadmap if affected
4. README/current slice
5. in-game HUD/messages
6. tests/build/link checks

## Git and CI expectations

Every meaningful slice should be:

1. Tested locally.
2. Built locally.
3. Checked against a retained local production artifact when it affects playability/UI. Alice/public uploads require a separate request.
4. Committed with a clear message.
5. Pushed.
6. Checked in GitHub Actions when available. The November 19 hosted jobs were rejected before any steps by an account billing/spending restriction; record that limitation and the separate local gate, and never report a hosted pass without execution.

Known harmless warning:

- Vite chunk-size warning from Phaser bundle size. Ignore until performance or load time becomes a real issue.

## Near-term refactor sequence

Completed architecture-slice steps:

1. `src/content/balance.ts` centralizes first greybox tuning constants.
2. `src/iso/coordinates.ts` extracts isometric projection/picking/depth helpers.
3. `src/simulation/state.ts` defines an initial renderer-free `GameState` and entity state types.
4. `src/simulation/events.ts` defines initial `GameCommand` and `SimEvent` unions.
5. `src/simulation/entityRules.ts` extracts first rat/hero territory helpers.
6. `src/simulation/updateSimulation.ts` owns current rat AI, hero movement, melee combat, trap triggers/disarms, thief steal/escape behavior, scout disarm/escape behavior, Turnip Box damage, wave completion, and passive monster-attraction arrivals.
7. Content registries define current heroes, creatures, rooms, tiles, and traps as JSON-compatible data.
8. `src/phaser/spriteRegistry.ts` keeps renderer sprites outside pure entity state.
9. `src/ui/hudView.ts` extracts desktop/compact HUD line creation into a tested renderer-free view model.
10. `src/simulation/placement.ts` centralizes placement validation and player-readable failure reasons for digging, rooms, Guard Zones, traps, and rats.
11. `src/simulation/commands.ts` applies current placement commands in pure state after validation.
12. `src/simulation/scenarios.test.ts` captures current-loop regression scenarios across placement, traps, thief escape, and wave rewards.
13. `src/simulation/pathfinding.ts` generalizes grid pathfinding behind the compatibility `findPath(...)` helper.
14. `src/simulation/objectives.ts` centralizes fighter/thief/scout spawn objectives and thief/scout escaping active objectives.
15. `npm run check` is the shared local/CI quality gate for Markdown links, architectural docs contracts, tests, and production build.
16. `src/ui/heroIntentView.ts`, `src/ui/trapView.ts`, `src/ui/tileFocusView.ts`, `src/ui/prepRiskView.ts`, and `src/ui/wavePreviewView.ts` keep current readability/HUD decisions testable without Phaser.
17. `src/ui/playerPlacementCommand.ts` maps player placement modes to the shared command seam, while `src/main.ts` uses one placement execution wrapper for dig/rat/guard/trap/room actions.
18. `src/simulation/roomGroups.ts` owns deterministic orthogonal room grouping and footprint bonuses for capacity, attraction, pressure, construction messages, inspection, and placement previews.
19. `src/ui/lairBedView.ts` explains open/occupied Lair beds and guarded goblin-preferred beds for tile focus and prep labels.
20. `src/simulation/guardZoneAssignment.ts` enforces Guard Zone capacity when choosing new rat home territories; UI previews should use the same helper instead of recoding assignment rules.

Remaining extraction before heavier feature growth:

1. Split Phaser rendering/input controllers only when the next touched area needs it.
2. Continue moving any new player-visible summaries or placement rules into renderer-free view models/validators before Phaser wiring.

