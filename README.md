# Accidental Overlord — Project Vision & Technical Specification

**Repo/project slug:** accidental-overlord
**Platform:** Web browser (desktop-first, mobile-friendly stretch goal)
**Genre:** Isometric dungeon-builder / reverse tower defense
**Stack:** Phaser 3 + TypeScript + Vite

## Play the current greybox prototype

The current hosted build is at [simiono.com/overlord](https://simiono.com/overlord/).

The current greybox is a **save-free Chapter 1 playtest selector**. It does not write runs or mission progress to `localStorage`, `sessionStorage`, IndexedDB, or a backend. Reloading the page or pressing reset discards the current dungeon/run state. All six implemented Chapter 1 greybox missions are selectable directly until explicit progress persistence is approved; see the [Persistence Decision](docs/persistence-decision.md). For late-wave mobile dogfood only, cache-busted URLs can still start from deterministic staged states: `?dogfood=route-screen` opens after wave 3, and `?dogfood=final-hold` opens after wave 4.

For local development:

```bash
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173/`.

New players should start with the [Player Guide](docs/player-guide.md). It explains the current save-free Chapter 1 selector, six playable greybox missions, resources, structures, hero roles, and how to diagnose failed waves.

Controls:
- `D` — dig mode; click/drag rock tiles adjacent to existing corridors/rooms to carve connected corridors.
- `V` — Seal mode; click redundant plain corridor tiles to close them for 2 Materials while keeping the Turnip Box reachable.
- `R` — rat mode; click dug tiles to station autonomous rat defenders for 2 loot.
- `G` — Guard mode; build guard-zone markers on dug tiles so rats have territory.
- `S` — Spike Trap mode; arm a damage trap on dug tiles. Fired traps stay empty until you tap them in Trap mode to spend reset Materials and rearm them; trap markers are labeled `ARMED` or `FIRED`.
- `T` — Treasury mode; build loot-storage rooms on dug tiles.
- `L` — Lair mode; build rat-capacity rooms on dug tiles.
- `P` — pan mode; drag the map. Mouse wheel or `+`/`-` zooms.
- `SPACE` — start a rumor-scaled wave; press again to confirm during prep states.
- `H` — spawn one hero for quick testing.
- `C` — reset the prototype; press again to confirm while a run is in progress.
- On compact/mobile screens, use the grouped bottom command tray: `BUILD`, `MON`, `INFO`, `WAVE`, and `RESET`, with direct chips such as `DIG`, `SEAL`, `TRAP`, `GUARD`, `TRES`, `LAIR`, `RAT`, and `PAN` under the relevant tabs.
- Focused/tapped tiles add a `Tile actions:` banner summary that proposes only currently valid contextual choices, such as `DIG` on adjacent rock, `SEAL` on redundant plain corridors, build/monster choices on affordable dug tiles, `REARM` on fired traps, or `INSPECT` on existing rooms/traps/guard zones.

Current slice: a 20×20 isometric rock grid, a Turnip Box Heart, known-good starter corridor, visible hero path preview, pointer tile focus hints for corridor engagement/readability and danger readability, Guard/Rat mode territory text for placement, station-assignment, and advisory capacity readability, prep-risk HUD/overlay cues for Treasury Loot risk, trap rearm needs, and armed-trap route cost, monster-attraction HUD text explaining passive rat/goblin arrivals from Lair/Treasury/Guard appeal, next-wave HUD preview/bark explaining upcoming fighter/thief/scout composition before wave start, contiguous click-digging from existing corridors/rooms, seal-mode corridor closing for redundant plain dug tiles with a tested Turnip-route reachability guard, hero pathfinding through dug tiles via renderer-free grid pathfinding with role-specific trap costs for Scouts and Thieves, rat defenders with narrow-corridor engagement limits, Guard Zones, Treasury/Lair room overlays with Treasury cluster/risk placement text and a connected-Lair footprint capacity bonus, passive free rat/goblin attraction after waves when attraction, capacity, and Lair beds are open, content-defined passive creature abilities for rat swarm bite and guarded-goblin ambush with `SWARM`/`AMBUSH` feedback alerts, one tested morale rule where badly hurt fighters flee and can raise Rumor if they escape, Spike Traps with labeled armed/fired/readability markers and Scout counterplay, rat capacity, camera pan/zoom, simple melee combat, Rumor-threshold wave compositions with extra thief/scout pressure when matching reachable dungeon targets exist, a historical five-wave scenario contract plus the active seven-lesson prologue wave plan, a tested `run-won` ending after surviving wave 7 plus separate Turnip Box loss text, Treasury-targeting thieves and trap-targeting scouts with centralized nearest-reachable objective resolution, orange escape-route preview, and tested role-specific escape aftermath text, hero role labels/threat summary, loot/materials/rumor/wave counters plus contextual farmer-story intro, tutorial hints, and selected-action placement affordances built from tested HUD/trap/hero-intent/tile-focus/placement/prep-risk/wave-preview/monster-attraction/onboarding/run-ending view models, prototype CC0 OpenGameArt sprites for feel-testing, Phaser-side sprite registries and tested input/entity presentation seams, and an Inspector/Bureaucrat role documented as planned/deferred rather than current behavior.

## Playtest-ready additions

- Title/start card names Jan Janssen, explains the root-cellar misunderstanding before map clicks are active; `SPACE` or the card button starts play, and terminal win/loss cards offer one-button reset with Jan-specific copy.
- Tiny generated WebAudio cues now cover dig, wave start, trap/disarm, steal, and ending moments after the title card is dismissed; `M` toggles cue playback, cue resolution has an optional enabled/volume setting, and there are no imported audio assets or audio licenses.
- Post-wave HUD hints now follow the seven-lesson prologue instead of the older five-wave dogfood route: after completed waves 1-6 the player gets one short nudge toward the next lesson (digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, Inspector paperwork), followed by concrete `Next prep:` steps with desktop keys or compact touch labels.
- Dogfood launch URLs (`?dogfood=route-screen` and `?dogfood=final-hold`) start from deterministic staged wave-complete states so phone checks can focus on late Planning-window and `Tile actions:` readability without replaying the whole opening every time.
- The first low-poly visual spike adds generated tile facets for rock, dug earth, and the Turnip Box while keeping procedural fallbacks and path overlays readable; entity presentation specs now expose tested low-poly silhouette IDs for later Phaser drawing/custom sprite replacement.

## Design documents

- [Product Vision](docs/product-vision.md) — target game shape: mobile-first, mission/chapter-based, humor-as-tutorial, and survival/100-wave modes deferred until the mission loop works.
- [Chapter 1 Mission Contracts](docs/chapter-1-mission-contracts.md) — concrete contracts for the six Root Cellar Accident missions before gameplay breadth.
- [Mission Implementation Roadmap](docs/mission-implementation-roadmap.md) — active forward slice sequence for turning the seven-lesson prologue into Mission 1, then building Chapter 1.
- [Persistence Decision](docs/persistence-decision.md) — Chapter 1 stays a save-free playtest selector for now; future persistence starts with tiny completed-mission progress, not saved dungeons.
- [Challenge / Survival Spike](docs/challenge-survival-spike.md) — optional `hold-20` shape that reuses mission contracts and rejects a flat 100-wave button march; it is now startable as an explicitly labeled no-save Challenge button with a tested 20-wave milestone contract, runtime milestone cards after waves 5/10/15/20, and deterministic report probes that can survive wave 20.
- [Story Direction](docs/story.md) — farmer-to-overlord premise, escalation ladder, tone, wave barks.
- [Player Guide](docs/player-guide.md) — how to play the current greybox, read waves, and improve after failures.
- [Current Prototype Guide](docs/current-prototype.md) — playable slice, controls, resources, structures, known limitations, testing notes.
- [Current Mechanics Reference](docs/current-mechanics-reference.md) — exact greybox rulebook: costs, stats, formulas, rewards, placement restrictions, and current simplifications.
- [Mechanics Direction](docs/mechanics.md) — player verbs, resources, rooms, creatures, heroes, MVP loop.
- [Economy and Combat Design](docs/economy-and-combat.md) — resource model, monster/trap costs, real-time phases, lightweight combat rules.
- [Content Registry](docs/content-registry.md) — JSON-compatible data definitions for heroes, creatures, rooms, traps, and tiles.
- [Architecture](docs/architecture.md) — module boundaries, renderer-independence rules, future simulation shape.
- [Development Guidelines](docs/development-guidelines.md) — TDD, quality gates, coding conventions, documentation rules.
- [UI Guidelines](docs/ui-guidelines.md) — standing Accidental Overlord UI contract for playfield visibility, touch controls, confirmations, and guidance surfaces.
- [Code Quality Review](docs/code-quality-review.md) — current architecture risks and prioritized refactor plan.
- [Inspector/Bureaucrat Design Spike](docs/inspector-bureaucrat-spike.md) — planned specialist role, counterplay, and recommendation to defer until after the 5-wave slice.
- [Five-Wave Scenario Contract](docs/five-wave-scenario-contract.md) — historical tested pressure curve for the pre-prologue five-wave hold; the live run now uses the seven-lesson tutorial contract before returning to freeform pressure.
- [Playtest Report Template](docs/playtest-report-template.md) — short form for solo dogfooding, hallway tests, and remote notes.
- [Extensive Playtest Redesign Notes](docs/playtest-notes/2026-08-25-extensive-playtest-redesign.md) — current pivot toward a staged tutorial/prologue, Jan Janssen story center, smaller stronger waves, Door dead-end prevention, and a later 100-wave pacing plan.
- [Live Dogfood Notes](docs/playtest-notes/2026-08-10-live-dogfood.md) — first solo QA pass on the simiono.com build.
- [Wave-3 Triage Report](docs/playtest-notes/2026-08-12-wave-3-triage.md) — generated deterministic wave-summary table showing that slower Rumor scaling and one-Scout wave 3 pressure softened but did not yet solve the next cliff.
- [Wave-3 Defense-Depth Report](docs/playtest-notes/2026-08-12-wave-3-defense-depth.md) — follow-up deterministic report showing the staged recipe now survives wave 3 and moves the cliff to wave 4.
- [Wave-4 Defense-Depth Report](docs/playtest-notes/2026-08-12-wave-4-defense-depth.md) — follow-up deterministic report showing a route-depth third upgrade moves the staged cliff to wave 5.
- [Wave-5 Final-Hold Report](docs/playtest-notes/2026-08-12-wave-5-final-hold.md) — follow-up deterministic report showing the staged final-hold recipe reaches `run-won` without broad tuning nerfs.
- [Complete Loop Dogfood Notes](docs/playtest-notes/2026-08-12-complete-loop-dogfood.md) — live smoke plus deterministic five-wave staged-defense evidence after title/audio/visual polish.
- [Micro-Tutorial Dogfood Notes](docs/playtest-notes/2026-08-13-micro-tutorial-dogfood.md) — live desktop wave-3 prompt pass, compact first-run smoke, and live OGA asset-path 404 finding.
- [Compact Guidance Dogfood Notes](docs/playtest-notes/2026-08-13-compact-guidance-dogfood.md) — compact wave-2 guidance pass and renderer-free HUD density fix.
- [Compact Touch Dogfood Notes](docs/playtest-notes/2026-08-13-compact-touch-dogfood.md) — touch-control compact pass through wave 2 and touch-specific prompt/control fixes.
- [Compact Prep-Risk Dogfood Notes](docs/playtest-notes/2026-08-13-compact-prep-risk-dogfood.md) — compact wave-2 prep-risk pass and Lair-bed summary trim.
- [Mobile Command Tray Dogfood Notes](docs/playtest-notes/2026-08-16-mobile-command-tray.md) — grouped compact command tray replacing the always-growing flat touch-button bar.
- [Route-Screen Guidance Slice](docs/playtest-notes/2026-08-17-route-screen-guidance.md) — late wave-3/4 planning prompts now reference contextual `Tile actions:` cues for route screens and final-hold prep.
- [Late-Wave Compact Dogfood Notes](docs/playtest-notes/2026-08-20-late-wave-compact-dogfood.md) — real-phone `run-won` evidence plus the staged route-screen/final-hold checklist for Phase 5 RC hardening.
- [Chapter 1 Readability Dogfood](docs/playtest-notes/2026-09-05-chapter-1-readability-dogfood.md) — six-mission selector and first-state smoke after Chapter 1 became fully selectable; its Mission 1 start-identity/helper follow-up is now implemented.
- [Art and Experience Direction](docs/art-direction.md) — readable isometric toybox, rural absurdity, cozy menace.
- [Low-Poly Aesthetic Design](docs/low-poly-aesthetic.md) — low-poly diorama style, palette, shape language, asset rules, first visual spike.
- [Roadmap](docs/roadmap.md) — current state, broad phases, exit criteria, recommended next tasks.
- [Mission Implementation Roadmap](docs/mission-implementation-roadmap.md) — active bite-sized forward implementation sequence for the mission/chapter pivot.
- [Next 20 Slices Roadmap](docs/next-20-slices.md) — historical bite-sized sequence that produced the current greybox vertical slice.

## CI and Alice Tailscale preview

GitHub Actions runs `npm ci` and `npm run check` on pushes and PRs. The check script runs docs/process gates, Markdown link validation, Vitest, the TypeScript compiler, and the production build.

To deploy a private preview server on Alice over Tailscale:

```bash
./scripts/deploy-alice-tailscale.sh
```

The script builds the app and installs/restarts a user-level `accidental-overlord.service` bound to Alice's current Tailscale IP on port `5174`.

---

## 1. Vision

You are not the hero. You are the thing under the mountain.

Accidental Overlord inverts the classic tower-defense formula. Instead of placing towers along a fixed path toward your base, you **excavate and build a living dungeon** from solid rock. Rooms you construct generate resources and house creatures. Those creatures **defend autonomously** — you don't aim or fire anything directly. Your core loop is architectural and economic: dig the right rooms, attract and place the right creatures, and shape the terrain itself into a killbox for the heroes who come to loot your treasure.

The tension of the game comes from **layout as strategy**: corridor width, room adjacency, chokepoints, and creature placement all matter more than any single click during combat.

### Design pillars
- **Indirect control.** The player designs the system; the system fights the battle. No unit micromanagement during waves.
- **The dungeon is the tower.** Every strategic decision (dig here, build this room, station this creature) is the equivalent of "placing a tower," but expressed through space and economy instead of a build menu on a fixed lane.
- **Legible chaos.** Isometric view must make it easy to read what's happening at a glance — creature states, intruder paths, room boundaries — even as fights get busy.

### 1.1 Narrative Framing

**Tone:** playful, comedic, escalating absurdity.

You play a simple farmer who wanted exactly two things: turnips and quiet. An adventurer broke in looking to loot a "forgotten crypt" that was, in fact, a root cellar, and tried to take the farmer's first stored box of turnips as if it were a holy relic. The farmer defended himself — entirely self-defense. Their coin, rations, and sword got buried nearby rather than reported to anyone, but the original box of turnips stayed in place as the cellar's absurdly misidentified prize. Then a second adventurer showed up, having heard a farmer killed a hero and has treasure now. Self-defense again. More loot. The cellar grows.

By the dozenth adventurer, the farmer has recruited some unusually large rats. By the thirtieth, the turnip patch has a moat. Eventually the Crown sends actual knights to investigate a string of missing persons, and finds not a farmhouse but a fortress sitting on a small kingdom's worth of hoarded treasure — guarded by things with too many teeth. The farmer, watching from a newly reinforced burrow, maintains throughout that all he wanted was to be left alone.

**Why it matters mechanically:** this gives a diegetic justification for escalating difficulty. The bigger the hoard, the more attention it draws, and the more (and tougher) adventurers show up — turning "wave scaling" from an arbitrary counter into "word is getting out about how much treasure is down there." It also naturally answers the open design question on wave pacing in favor of **greed-triggered** escalation over a fixed schedule.

---

## 2. Core Gameplay Loop

1. **Dig** — spend mana/labor to carve tiles out of solid rock, extending the dungeon.
2. **Build** — designate carved tiles as rooms (Lair, Treasury, Training Room, Hatchery, Guard Post, etc.).
3. **Attract / Summon** — rooms passively attract wandering creatures, or the player spends resources to summon them directly.
4. **Assign** — place creatures in rooms or patrol zones; they act autonomously based on role and AI state.
5. **Defend** — on a schedule (or triggered by depth/greed thresholds), intruder parties spawn at the map edge and path toward the dungeon's Turnip Box Heart/Treasury. Creatures engage automatically.
6. **Expand** — surviving a wave grants resources/reputation to dig deeper, unlock new room types and creature tiers, and escalate the loop.

Loss condition: the Turnip Box Heart is destroyed or stolen. Win condition (per level): survive N waves, or accumulate a gold/reputation target.

---

## 3. Target Technical Architecture

This section is the original/target architecture for a larger version of the project, not the exact current file layout. For the implemented greybox architecture today, see [Architecture](docs/architecture.md).

### 3.1 Stack rationale
- **Phaser 3** — mature 2D engine with solid input, camera, tilemap, and scene management. No native isometric support, but that math is straightforward to own directly and identical in effort across any 2D engine.
- **TypeScript** — type safety for the amount of state (tile grid, entity data, AI state machines) this genre accumulates.
- **Vite** — fast dev server and build, minimal config, pairs cleanly with Phaser + TS templates.
- **No backend for MVP.** Single-player, client-only. The original target assumed client-side persistence via `localStorage`, but the current greybox deliberately has no save/load yet; saved dungeons remain a later feature after the short-run loop is proven. A backend (leaderboards, cloud saves, shared dungeons) is a post-MVP stretch goal.

### 3.2 Project structure
```
dungeon-keeper-td/
├── src/
│   ├── main.ts                  # Phaser game config & bootstrap
│   ├── scenes/
│   │   ├── BootScene.ts         # asset loading
│   │   ├── GameScene.ts         # main gameplay
│   │   └── UIScene.ts           # HUD overlay (parallel scene)
│   ├── iso/
│   │   ├── IsoGrid.ts           # coordinate transforms, tile math
│   │   └── DepthSort.ts         # render-order / z-index helpers
│   ├── dungeon/
│   │   ├── DungeonMap.ts        # tile grid data model, dig/build ops
│   │   ├── Room.ts              # room definitions & effects
│   │   └── TileTypes.ts
│   ├── entities/
│   │   ├── Creature.ts          # base class + state machine
│   │   ├── Intruder.ts
│   │   └── CreatureRoster.ts    # per-type stats/behavior config
│   ├── ai/
│   │   ├── Pathfinding.ts       # A* over the dungeon grid
│   │   └── CombatResolver.ts    # engagement/damage resolution
│   ├── economy/
│   │   └── ResourceManager.ts   # gold, mana, upkeep
│   ├── ui/
│   │   ├── BuildPalette.ts
│   │   └── HUD.ts
│   └── data/
│       └── config.ts            # tunable constants (costs, speeds, etc.)
├── assets/
├── index.html
├── vite.config.ts
└── tsconfig.json
```

### 3.3 Isometric grid & rendering
- Logical world state lives on a **2D grid** (row, col); isometric is purely a rendering projection, not the data model.
- Standard 2:1 isometric transform:
  ```
  screenX = (col - row) * (tileWidth / 2)
  screenY = (col + row) * (tileHeight / 2)
  ```
- **Depth sorting:** every sprite's render depth = `row + col` (plus a small offset for height/elevation layers), recalculated when entities move. Phaser's `setDepth()` per-frame on moving entities; static tiles get depth set once at placement.
- Tile elevation (dug-out vs. solid rock vs. built room) affects sprite offset but not grid logic, keeping pathfinding simple.

### 3.4 Dungeon data model
- `DungeonMap` holds a flat array of `Tile` objects: `{ row, col, state: 'rock' | 'dug' | 'room', roomType?, hp? }`.
- Digging is an action with cost + time (mana/labor and a duration), transitioning `rock → dug`.
- Building assigns a `roomType` to contiguous `dug` tiles meeting size/shape requirements per room.
- Rooms are the unit of gameplay effect: a `Room` object references its constituent tiles and exposes effects (attraction rate, resource generation, creature capacity).

### 3.5 Creatures & AI
- **State machine per creature:** `Idle → Patrol/Work → Alert → Combat → (Flee | Dead)`.
- Creatures are attracted to rooms matching their preferences (e.g., a Troll wants a Lair near a Treasury); summoning directly bypasses this via cost.
- Combat is **stat + role resolution**, not projectile simulation — melee/ranged/support roles with simple to-hit and damage formulas, resolved on a tick rather than physics collision, to keep large fights performant and readable.

### 3.6 Intruder AI & pathfinding
- Intruders spawn at map-edge entry points and run **A\*** across the dungeon grid toward the Turnip Box Heart tile, using known/explored tiles only (fog-of-war optional stretch goal).
- Path costs can be weighted (e.g., traps or guard posts increase perceived cost), letting dungeon layout "steer" intruders without literal walls if desired.
- Intruders react to spotting a creature: may re-route, engage, or flee to call reinforcements, depending on type.

### 3.7 Economy
- Two primary resources: **Gold** (build/summon cost) and **Mana or Labor** (digging/action cost, regenerates over time or via specific rooms).
- Upkeep: creatures consume resources over time, creating a soft cap on dungeon size relative to economy — this is the primary pacing lever.

### 3.8 Performance considerations
- Target: smooth performance with dozens of creatures/intruders on screen simultaneously.
- Tile rendering should use a single tilemap layer where possible rather than per-tile sprites, to keep draw calls low; dynamic entities (creatures, intruders) as a separate sprite pool with object reuse instead of constant instantiate/destroy.

---

## 4. Original MVP Scope (Phase 1)

This checklist is preserved as the original scope framing. It is not the live implementation status tracker; the current playable slice is summarized near the top of this README and in [Current Prototype Guide](docs/current-prototype.md).

- [ ] Isometric grid rendering with correct depth sorting
- [ ] Dig mechanic (click-drag to carve rock → dug tile)
- [ ] One buildable room type (Lair) + one resource room (Treasury)
- [ ] One creature type with basic Idle/Alert/Combat state machine
- [ ] One intruder type with A* pathing to the Turnip Box Heart
- [ ] Basic combat resolution (melee only)
- [ ] Minimal HUD: gold counter, build palette, wave indicator
- [ ] Single hand-built level, 3–5 waves, win/lose conditions

## 5. Post-MVP / Stretch Goals

- Multiple creature tiers with distinct roles (ranged, support/healer, elite)
- Traps and environmental hazards
- Procedurally generated levels
- Fog of war / limited intruder knowledge of the dungeon
- Save/load via `localStorage`, multiple save slots
- Mobile touch controls
- Broader sound design: ambience, creature/hero flavor, volume controls
- Meta-progression across levels (persistent unlocks)
- Level editor

## 6. Explicit Non-Goals (for now)

- No multiplayer
- No backend/server component
- No direct unit control or manual targeting during combat
- No 3D models — sprite-based isometric only

---

## 7. Open Design Questions

- How aggressively should path-cost weighting let the player "shape" intruder routes vs. requiring literal wall/corridor control?
- ~~Wave pacing: fixed schedule vs. greed-triggered?~~ **Resolved:** greed-triggered, per the Narrative Framing (§1.1) — hoard size drives attention and escalation.
- Should creatures have needs/happiness (à la the genre's namesake) or stay purely functional for a leaner MVP?
