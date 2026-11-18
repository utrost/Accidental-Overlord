> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Architecture

Accidental Overlord is currently a small Phaser greybox, but the architecture should be treated as if the game may grow into a larger simulation or get a later 3D renderer spike.

## P1 runtime and UI boundaries — 2026-11-17

`src/simulation/runtime.ts` owns fixed-step accumulation, the configured spawn cadence, and mission-aware runtime options. `wavePlanning.ts` resolves the same plan for execution and previews. Render updates and input share a monotonic timestamp clock. Before a command mutates the run, the clock processes elapsed simulation time; overdue input applies after recovery without rewinding. Render catch-up is bounded and remaining time is retained. Phaser visibility/resume events rebase the clock so hidden-tab pause time is excluded. The harness uses this runtime and includes explicit preparation time before maintenance, after successful commands, and before each wave.

Mission-aware command execution is checked in `applyUnlockedGameCommand`; player input and balance transcripts use that gate. Low-level placement still supports explicit test fixtures. Role-aware navigation is shared by movement, specialist objective reachability, and pressure checks. Door/Seal validation requires a route that remains usable when every Door closes.

`src/ui/runInteraction.ts` creates fresh run-local modes, focus, confirmations, intro history, and gesture state. Phaser pointers reset with the run and on blur. `viewportLayout.ts` gives rendering a stable world origin and a resize-aware camera viewport, while the UI camera remains pinned. `src/phaser/modalPresenter.ts` renders scrollable HTML dialog cards above the canvas; native and Phaser UI events are consumed before map commands. The established simulation remains independent of DOM and Phaser.

`playtestRecipes.ts` now describes legal player replays with every attempted command retained. Historical dogfood-only helpers live in `dogfoodFixtures.ts` and are excluded from balance proofs. The source revision is emitted by Vite and verified in retained local artifacts; see [Local Release Testing](../local-release-testing.md).

## Architectural thesis

The game is not “Phaser logic with some helpers.” The intended shape is:

1. **Pure game rules and simulation** own what happens.
2. **Renderer/input layers** show that state and convert player input into commands.
3. **Content data** defines rooms, creatures, heroes, traps, tiles, costs, tuning, and presentation hints.

This protects the core design principle: **the dungeon is the tower**. Layout, economy, room placement, guard territory, and autonomous creatures should be testable without a browser canvas.

## Current implementation state

Current source files:

- `src/gameLogic.ts`
  - Pure TypeScript helpers for map setup, resources, rooms, guard zones, pathfinding, wave rewards, and camera math.
  - Has no Phaser import. This is good and should stay true.
- `src/content/balance.ts`
  - Centralized global tuning: initial resources, Turnip Box HP, and wave limits/spawn timing.
- `src/content/schema.ts`, `src/content/heroes.ts`, `src/content/creatures.ts`, `src/content/rooms.ts`, `src/content/tiles.ts`, `src/content/traps.ts`
  - JSON-compatible content registry for current fighter/thief/scout/rat/goblin/rooms/terrain/traps and future content additions.
- `src/iso/coordinates.ts`
  - Renderer-free isometric projection, reverse tile picking, and depth helpers.
- `src/simulation/missions.ts`, `src/simulation/holdTwentyChallenge.ts`
  - Renderer-free mission/challenge contract, registry lookup, Mission 1 wave-plan adapter, Mission 2 visible-wealth wave-plan adapter, Mission 3 suspicious-floor wave-plan adapter, Mission 4 municipal-rating wave-plan adapter, Mission 5 door-delay wave-plan adapter, Mission 6 known-nuisance wave-plan adapter, playable `hold-20` 20-wave challenge adapter/milestone contract, initial-state factories for all six Chapter 1 mission ids plus the Challenge, lesson-based action-unlock resolver, and no remaining locked Chapter 1 placeholders.
- `src/simulation/playtestReport.ts`
  - Renderer-free deterministic balance report generator. Recipe runs now carry their owning mission definition and the Markdown output groups wave summaries under Mission 1/Mission 2/Mission 3/Mission 4/Mission 5/Mission 6 plus Challenge headings with mission id/title and planned-wave counts, preserving the existing `npm run playtest:report -- <path>` command.
- `src/simulation/state.ts`
  - Initial renderer-free state shape for tiles, rooms, guard zones, resources, stats, phase, wave, heart HP, heroes, and creatures.
- `src/simulation/events.ts`
  - Initial command/event union types for renderer-independent player intent and simulation outcomes.
- `src/simulation/entityRules.ts`
  - First extracted renderer-free entity helpers: rat engagement, creature path step selection, role-aware hero path step selection, and home-return checks.
- `src/simulation/pathfinding.ts`
  - Renderer-free grid pathfinding with injected bounds/passability and an optional movement-cost seam for route steering.
- `src/simulation/objectives.ts`
  - Renderer-free hero objective resolution for fighter, thief, scout, Treasury/trap fallback, and escaping-role behavior.
- `src/simulation/placement.ts`
  - Renderer-free validation for current placement commands and structured failure reasons.
- `src/simulation/commands.ts`
  - Renderer-free command executor for current placement commands; validates first, mutates pure state, and returns messages/events for Phaser to present.
- `src/simulation/updateSimulation.ts`
  - Renderer-free tick loop for current heroes and rats: movement, melee damage, passive ability feedback events, trap triggers/disarms, thief steal/escape behavior, scout disarm/escape behavior, Turnip Box damage, creature/hero deaths, wave completion, monster-attraction arrivals, and emitted events.
- `src/simulation/monsterAttraction.ts`
  - Renderer-free monster-attraction scoring, arrival caps, free Lair-bed selection, and attracted-rat event generation.
- `src/ui/hudView.ts`
  - Renderer-free HUD line builder for desktop and compact layouts, including optional active-mission ending copy.
- `src/ui/titleView.ts`
  - Renderer-free title/start, mission-select-lite, per-playable-mission start button descriptors, and mission-aware terminal restart card copy/action model; Phaser owns only the card rendering and button dispatch.
- `src/ui/challengeMilestoneView.ts`
  - Renderer-free `hold-20` Rumor Recap card view model for waves 5/10/15/20. It keeps story delivery as plain title/subtitle/body/button data so Phaser owns only layout and interaction.
- `src/ui/tutorialView.ts`
  - Renderer-free first-run story intro and onboarding prompts for the farmer self-defense premise plus initial Loot → rat → dig Materials → early structure flow; selected missions can swap in Treasury/Thief or Trap/Scout first-step guidance.
- `src/ui/heroIntentView.ts`
  - Renderer-free hero role labels, intent strings, active threat summaries, and escape aftermath banner text for thief/scout/fighter morale escapes.
- `src/ui/trapView.ts`
  - Renderer-free Spike Trap marker view model for armed/fired labels and presentation state.
- `src/ui/roomIdentityView.ts`
  - Renderer-free room identity focus view for Treasury vaults and Lair burrows: connected tiles, entrances, pressure/capacity, and Lair bed occupancy.
- `src/ui/tileFocusView.ts`
  - Renderer-free tile focus/corridor-danger hint view model for rock, route, room identity, Guard Zone, and trap state.
- `src/ui/prepRiskView.ts`
  - Renderer-free prep risk summary and tile-label view model for Treasury Loot risk, fired-trap rearm Materials, and Scout risk.
- `src/ui/wavePreviewView.ts`
  - Renderer-free next-wave summary/bark/reason view model for prep and wave-complete readability.
- `src/ui/waveConfirmationView.ts`
  - Renderer-free wave-start confirmation prompt/phase guard that keeps first `SPACE`/`WAVE` activation side-effect free.
- `src/ui/resetConfirmationView.ts`
  - Renderer-free reset confirmation prompt/phase guard that keeps first `C`/`RESET` activation side-effect free during in-progress no-save runs.
- `src/ui/postWaveDialogueView.ts`
  - Renderer-free compact planning-dialogue builder that moves wave-complete `Hint:`, `Next prep:`, `Prep:`, and `Next wave:` text out of the top mobile HUD, with expanded/collapsed copy for the tappable hide/show handle.
- `src/simulation/monsterAttraction.ts`
  - Also exposes the renderer-free attraction summary/detail used by HUD lines.
- `src/phaser/sceneState.ts`
  - Renderer-free Phaser-facing adapter that hydrates scene-owned run fields from a mission-created `GameState`, including active mission id, entity id seeds, and initial banner copy.
- `src/phaser/spriteRegistry.ts`
  - Small Phaser-side registry that keeps sprite objects keyed by entity id, outside pure entity state.
- `src/phaser/tileOverlayRenderer.ts`
  - Thin Phaser-facing tile overlay render-plan seam that collects path, prep-risk label, and focused-tile highlight inputs for the scene without moving simulation logic into the renderer.
- `src/phaser/tileFacetRenderer.ts`
  - Tested low-poly tile facet render-plan seam for rock, dug, and Turnip Box tiles; `src/main.ts` still performs the Phaser drawing.
- `src/phaser/audioPresenter.ts`
  - Tested generated-audio cue mapping and feasibility decision for tiny WebAudio feedback cues without imported assets.
- `src/ui/audioSettingsView.ts`
  - Renderer-free ON/OFF audio settings copy and toggle helper for the `M` mute/unmute control.
- `src/ui/modeView.ts`
  - Renderer-free mode messages, mission-gated category-based mobile command tray, direct Treasury/Lair touch action chips, touch-control active states, and mode-to-placement-command mapping.
- `src/ui/selectedTileActionsView.ts`
  - Renderer-free contextual tile-action summaries for focused/tapped tiles, filtering proposed `DIG`/build/monster/rearm/inspect choices through mission action unlocks and the same placement validation seam used by commands.
- `src/phaser/inputController.ts`
  - Thin keyboard-action mapping for Phaser input events so shortcut dispatch is testable outside `GameScene`.
- `src/phaser/entityPresentation.ts`
  - Phaser-facing presentation specs for hero/creature sprite colors, labels, idle pulse tuning, low-poly silhouette point plans, and movement offsets/depths.
- `src/gameLogic.test.ts`, `src/content/*.test.ts`, `src/iso/*.test.ts`, `src/simulation/*.test.ts`
  - Vitest coverage for current pure rules and architecture seams.
- `src/main.ts`
  - Phaser scene, asset loading, input handling, title/restart overlay rendering, generated WebAudio playback, UI, rendering, entity sprites, wave spawning timers, camera controls, and reactions to simulation events.
  - It still has many UI/rendering responsibilities, but current combat/movement outcomes, mode dispatch data, entity presentation/silhouette specs, tile facets, generated-audio cue/settings selection, and part of tile overlay planning have moved out of the scene update loop.
- `public/assets/oga/`
  - Temporary CC0 prototype sprites and credits.

## Desired medium-term shape

Target module boundaries:

```text
src/
  content/
    schema.ts               # JSON-compatible content definition types and validation helpers
    balance.ts              # global run/wave tuning only
    tiles.ts                # terrain definitions: passability, diggability, presentation
    rooms.ts                # room definitions and effects
    creatures.ts            # rat/bruiser/etc definitions
    heroes.ts               # fighter/thief/etc definitions
    traps.ts                # trap definitions and presentation hints
    assets.ts               # Phaser asset keys and source paths, if presentation outgrows registries
  simulation/
    state.ts                # renderer-free state model
    commands.ts             # dig/build/place/start-wave commands
    updateSimulation.ts     # tick: movement, combat, objectives, events
    monsterAttraction.ts    # passive creature attraction scoring/arrival
    guardZoneAssignment.ts  # enforced guard-zone station assignment selection
    events.ts               # sim events emitted for renderer/UI
    placement.ts            # centralized placement/occupancy validation
    roomGroups.ts            # connected room footprint inspection helpers
    pathfinding.ts          # pathing independent of map globals
    objectives.ts           # hero spawn/active objective resolution
  iso/
    coordinates.ts          # tileToScreen/screenToTile/depth helpers
  phaser/
    GameScene.ts            # scene composition only
    DungeonRenderer.ts      # tile/entity/path/overlay drawing
    tileOverlayRenderer.ts  # current render-plan seam for tile/path/risk/focus overlays
    tileFacetRenderer.ts    # current low-poly tile facet render-plan seam
    audioPresenter.ts       # current generated-audio cue mapping/decision seam
    inputController.ts      # keyboard action mapping and later pointer dispatch helpers
    entityPresentation.ts   # current hero/creature presentation specs
    spriteRegistry.ts       # renderer objects keyed by entity id
    HudView.ts              # HUD, banner, touch controls
    InputController.ts      # keyboard/touch/pointer to commands
  ui/
    hudView.ts              # renderer-free HUD text/view model
    titleView.ts            # renderer-free title/start and terminal restart copy/action model
    tutorialView.ts         # renderer-free first-run story intro/onboarding prompts
    heroIntentView.ts       # renderer-free hero labels/threat summaries
    trapView.ts             # renderer-free trap marker text/presentation state
    roomIdentityView.ts     # renderer-free Treasury vault / Lair burrow identity focus text
    tileFocusView.ts        # renderer-free tile focus/corridor-danger hints
    prepRiskView.ts         # renderer-free prep risk summary and labels
    wavePreviewView.ts      # renderer-free next-wave composition preview and bark
    waveConfirmationView.ts # renderer-free wave-start confirmation copy/phase guard
    resetConfirmationView.ts # renderer-free reset confirmation copy/phase guard
    postWaveDialogueView.ts  # renderer-free compact wave-complete planning dialogue
    lairBedView.ts          # renderer-free open/occupied Lair bed labels and focus text
    modeView.ts             # renderer-free mode messages/touch-control state
    playerPlacementCommand.ts # maps player placement modes to command objects/messages
  gameLogic.ts              # temporary bridge while extracting modules
```

This does not need to be created all at once. Extract modules when a feature touches the responsibility.

## Renderer independence rule

Game rules must not depend on Phaser objects.

Allowed in pure modules:

- numbers, strings, booleans
- TypeScript types/interfaces
- arrays/maps/sets
- plain objects
- deterministic helper functions

Forbidden in pure modules:

- `Phaser.*`
- sprites, cameras, graphics, tweens
- DOM/window/document
- timers tied to browser APIs
- random values without injected seed/source

## State model direction

The current state is split across `GameScene` fields:

- tiles
- rooms
- guard zones
- resources
- stats
- phase
- wave
- heart HP
- heroes
- rats

Longer term, collect these into a renderer-free `GameState`:

```ts
type GameState = {
  tiles: Tile[][];
  rooms: RoomGrid;
  traps: TrapGrid;
  guardZones: GuardZoneGrid;
  resources: Resources;
  stats: RunStats;
  phase: GamePhase;
  wave: number;
  heartHp: number;
  heroesScheduled: number;
  heroesSpawnedThisWave: number;
  heroes: HeroState[];
  creatures: CreatureState[];
};
```

Renderer-specific sprite references should live outside simulation state, keyed by entity id:

```ts
type SpriteRegistry = Map<EntityId, Phaser.GameObjects.GameObject>;
```

The Phaser scene now keeps entity state arrays (`HeroState[]` / `CreatureState[]`) separate from sprite references. `src/phaser/spriteRegistry.ts` is the current lightweight registry; a later split can move the rest of entity drawing/tweening into `DungeonRenderer`.

## Commands and events

Player input should become commands:

```ts
type GameCommand =
  | { type: 'dig'; row: number; col: number }
  | { type: 'place-room'; row: number; col: number; room: RoomKind }
  | { type: 'place-guard-zone'; row: number; col: number }
  | { type: 'place-trap'; row: number; col: number; trap: TrapKind }
  | { type: 'rearm-trap'; row: number; col: number }
  | { type: 'place-creature'; row: number; col: number; creature: CreatureKind }
  | { type: 'start-wave' }
  | { type: 'reset' };
```

The current command union in `src/simulation/events.ts` is the placement seam for player build/dig/place actions. `src/ui/playerPlacementCommand.ts` maps Phaser modes to these typed placement commands and `src/main.ts` calls `applyGameCommand(...)` through one wrapper before updating scene-side sprites/HUD. Start-wave/reset are still scene orchestrations until a later lifecycle slice needs them.

Simulation should return events:

```ts
type SimEvent =
  | { type: 'message'; text: string }
  | { type: 'hero-spawned'; heroId: string }
  | { type: 'hero-moved'; heroId: string; to: GridPoint }
  | { type: 'hero-defeated'; heroId: string; cause: string }
  | { type: 'trap-triggered'; heroId: string; trap: TrapKind; at: GridPoint; damage: number }
  | { type: 'trap-disarmed'; heroId: string; trap: TrapKind; at: GridPoint }
  | { type: 'hero-escaped'; heroId: string; heroKind: HeroKind; stolenLoot: number; rumorDelta: number }
  | { type: 'loot-stolen'; heroId: string; amount: number; from: GridPoint }
  | { type: 'creature-lost'; creatureId: string }
  | { type: 'creature-moved'; creatureId: string; to: GridPoint }
  | { type: 'heart-damaged'; amount: number }
  | { type: 'wave-complete'; wave: number }
  | { type: 'run-won'; wave: number }
  | { type: 'game-over' };
```

Phaser reacts to events with sprites, tweens, sounds, and HUD messages. The simulation does not know how these are displayed.

## Map and occupancy direction

The current terrain/room/guard/trap data is split across parallel grids. That is acceptable for the greybox. Placement checks for digging, rats, rooms, Guard Zones, traps, and trap rearming now go through `src/simulation/placement.ts`, which returns structured failure reasons for renderer/UI messages; placement mutation goes through `src/simulation/commands.ts`. New rat Guard Zone homes are selected by `src/simulation/guardZoneAssignment.ts`, which enforces zone capacity before the renderer builds preview/click messages.

Near-term rule:

- Do not let UI methods independently invent placement rules.
- Add new buildables to the typed placement validator before wiring input.
- Keep returning structured failure reasons instead of bare booleans.

Longer-term cell model:

```ts
type Cell = {
  terrain: 'rock' | 'dug' | 'heart';
  room?: RoomKind;
  guardZone?: GuardZoneId;
  trap?: TrapKind;
  occupants: EntityId[];
};
```

## Pathfinding direction

Current pathfinding now goes through `src/simulation/pathfinding.ts`. The compatibility helper `findPath(...)` still exists in `src/gameLogic.ts`, but delegates to `findGridPath(...)` with injected bounds/passability. The helper supports an optional movement-cost seam for route steering while preserving unweighted behavior when no cost function is provided.

Hero movement now uses a renderer-free role-aware step helper in `src/simulation/entityRules.ts`. Fighters keep unweighted shortest-path movement. Thieves assign a moderate movement cost to armed Spike Traps so they prefer safer routes when one exists. Scouts assign a stronger cost to non-target armed Spike Traps while still allowing their current trap objective tile to be entered and disarmed; if another hero fires the target trap before the Scout arrives, the Scout treats it as mapped and escapes rather than waiting for a player rearm.

Current API shape:

```ts
findGridPath({
  start,
  goal,
  rows,
  cols,
  isPassable,
  movementCost,
});
```

Hero spawn and active objectives are centralized in `src/simulation/objectives.ts`:

- fighters target the Turnip Box
- thieves target the nearest reachable Treasury, falling back to the Turnip Box
- scouts target the nearest reachable armed Spike Trap, falling back to the Turnip Box
- escaping thieves and scouts target the entry

This will support:

- richer thief/scout counterplay
- creatures returning to guard zones
- multiple entries/objectives

## Asset strategy

Current OGA assets are temporary CC0 feel-testing assets. They must stay isolated under `public/assets/oga/` with credits.

Rules:

- CC0-only by default for checked-in prototype assets.
- Mixed-license assets require explicit documentation before import.
- Final visual identity should become custom Accidental Overlord art: rural root-cellar, turnips, farm tools, rats, cozy menace.
- Keep procedural/debug overlays available until custom readability is proven.

## Performance posture

Current full redraw/destroy/recreate tile sprite approach is fine for a 20×20 greybox.

Refactor trigger points:

- larger maps
- animated tiles
- many traps/rooms/entities
- mobile FPS issues
- frequent hover redraws

Expected next step is separating static terrain from dynamic overlays/path/entity layers.

## Non-goals for now

- No backend.
- No multiplayer.
- No full 3D migration.
- No deep crafting simulation.
- No full RPG ruleset.
- No save/load until the core loop is proven.

## Architecture decision record

Current decisions:

1. Browser playable via Phaser 3 + TypeScript + Vite.
2. Logic grid is 2D; isometric is rendering only.
3. Turnip Box is mechanically the Heart/loss target.
4. Rumor is pressure, not spendable currency.
5. Rooms and guard zones should create spatial/economic decisions.
6. Phaser is temporary renderer/input glue, not the owner of game rules.
7. A later 3D spike is allowed only if the simulation layer stays renderer-independent.
