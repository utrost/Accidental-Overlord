> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Current Prototype Guide

This guide describes what is playable right now. It is intentionally factual and implementation-facing so testing feedback can be mapped to code and design documents.

## Current local hardening — 2026-11-17

The implementation now shares one fixed-step runtime with the legal playtest harness, honors selected mission waves/unlocks/guidance, protects UI input, resets interaction and pointer state, and relayouts controls/camera after resizing. Modal cards use responsive HTML flow; the dungeon and pinned HUD remain Phaser 2D. Challenge recaps return to maintenance planning.

See the [local validation record](../playtest-notes/2026-11-17-p1-local-validation.md), generated [legal Balance Report](../playtest-notes/latest-balance-report.md), and [Local Release Testing](../local-release-testing.md). Public deployment is deferred at the user's request. Older live-device evidence below applies only to its dated build, not to this local implementation. Current mission parties are fixed plans; adaptive Rumor consequences remain future work.

## Historical status and implementation notes — August–September 2026

- The public greybox is a **complete save-free seven-lesson prologue run**: title card, prep/build phases, small staged Fighter/Thief/Scout/Door/Inspector lesson waves, wave-complete planning, `run-won` or `game-over`, and one-button restart cards.
- The `234fc61` live build has been **won on a real phone**. The terminal `Run survived` card fit the mobile screen with no obvious text/button overlap.
- The current build still includes **Inspector v1** as the first bold post-win specialist: late Rumor plus reachable built evidence can draw an Inspector who files paperwork and escapes for extra Rumor.
- The current build now has a renderer-free mission seam for **Mission 1: Root Cellar, Allegedly**. The mission registry can look up the prologue mission, adapt waves 1–7 to the existing tutorial plan, create the same initial state as the prototype baseline, and list the rest of Chapter 1 as data contracts. The Phaser scene now hydrates its initial run fields from that mission-created state, so the live prologue is Mission 1 under the hood.
- Mission 1 now gates build/touch/contextual actions by completed lesson waves. Early mobile command trays start with Dig/Rat/Wave instead of exposing Doors, Traps, Treasury, Lair, and Guard Zone before Jan has a reason to misunderstand them.
- The start card now presents Chapter 1 plus one optional Challenge as a tiny save-free selector: it states that no progress is stored, offers **Start Prologue: Root Cellar, Allegedly**, offers playable buttons for the other five Chapter 1 incidents, and exposes **Start Hold 20** as a separate longer challenge affordance. There is still no save/load or campaign persistence.
- Mission 1 now keeps its identity visible after the selector is dismissed: the first active banner/tutorial says `Mission 1: Root Cellar, Allegedly` and names the initial Dig/Rat/Wave learning loop instead of falling back to generic prototype copy.
- Terminal HUD endings and restart cards can now use the active mission: Mission 2 success/loss copy talks about Treasury-as-budget-and-bait instead of the generic seven-lesson prologue.
- Mission 2 now has first-step player guidance after selection: the initial banner and HUD tutorial tell the player to build a reachable Treasury, station a rat on the thief route, and start wave 1 only after the shiny mistake has teeth.
- Mission 3 is now playable as a Trap/Scout greybox: it starts with Spike Trap, Rearm, Rat, Dig, and Wave available, runs a four-wave Fighter/Scout plan, and uses Mission-specific HUD guidance about firing, rearming, and defending traps before Scouts arrive.
- Mission 4 is now playable as an Inspector/evidence greybox: it starts with Dig, Rat, Guard Zone, Spike Trap, and Wave available, runs a four-wave Fighter/Inspector plan, and uses Mission-specific HUD guidance about evidence targets, immediate citation Rumor, and stopping paperwork before it escapes.
- Mission 5 is now playable as a Door delay-valve greybox: it starts with Dig, Seal, Door, Guard Zone, Rat, and Wave available, runs a four-wave Fighter/Thief/opener plan, and uses Mission-specific HUD guidance about building only route-safe Doors, buying time, and defending the route after capable heroes open them.
- Mission 6 is now playable as the Chapter 1 finale greybox: it starts with every Chapter 1 tool available, runs a five-wave Fighter/Thief/Scout/Inspector plan, and uses Mission-specific HUD guidance about combining Treasury bait, trap rearming, Door delay, and paperwork interception without adding a boss or Chapter 2 systems.
- `hold-20` is now playable as a no-save optional Challenge in the selector. It uses the tested 20-wave escalation, all Chapter 1 tools, runtime **Rumor Recap** cards after waves 5/10/15/20, and challenge-specific terminal copy. Each recap card explains what the world now believes, what Jan thinks is happening, and what the player should maintain next. The deterministic staged proof reaches wave 20 with HP remaining, while the neglected control fails immediately; there is still no saved challenge state, daily seed, leaderboard, meta-progression, boss, or 100-wave chronicle.
- The first Door lesson decision is documented in [Door Lesson Decision](../door-lesson-decision.md): Doors remain route-safe delay valves without keys, locks, ownership, repair workers, breach squads, or reinforced-door upgrade trees.
- The Chapter 1 persistence decision is documented in [Persistence Decision](../persistence-decision.md): current greybox builds stay save-free, all implemented missions remain selectable for playtesting, and any later persistence should start with tiny completed-mission progress rather than saved dungeons.
- The deterministic playtest report is mission/challenge-sectioned: `npm run playtest:report -- docs/playtest-notes/latest-balance-report.md` now emits separate Mission 1, Mission 2, Mission 3, Mission 4, Mission 5, Mission 6, and Challenge sections with mission id/title, planned wave count, recipe count, resources, Turnip Box HP, defeated/escaped counts, notable events, and named challenge proof/control evidence.
- Deterministic dogfood launchers are available for focused checks: `?dogfood=route-screen` opens after wave 3, and `?dogfood=final-hold` opens after wave 4.
- The latest [Chapter 1 Readability Dogfood](../playtest-notes/2026-09-05-chapter-1-readability-dogfood.md) smoke-tested the selector and first active state for all six missions; the resulting Mission 1 post-dismiss identity/helper gap is now fixed.
- The active product direction is [Product Vision](../product-vision.md): mobile-first, mission/chapter-based, humor-as-tutorial, and survival/100-wave modes deferred until missions work. The active implementation sequence is [Mission Implementation Roadmap](../mission-implementation-roadmap.md), starting with the mission contract seam and Mission 1 conversion.

For exact current costs, stats, formulas, rewards, and placement restrictions, see [Current Mechanics Reference](../current-mechanics-reference.md).

For a player-facing walkthrough and first-wave recipe, see [Player Guide](../player-guide.md).

## Run locally

For UI/readability slices, use the manual [Browser Smoke Checklist](../browser-smoke-checklist.md) after the automated gate so local and Alice preview checks stay consistent.

```bash
npm install
npm run dev
```

Open the Vite URL, usually:

```text
http://localhost:5173/
```

## Alice/Tailscale preview

Deploy/update the private preview:

```bash
./scripts/deploy-alice-tailscale.sh
```

Current preview URL:

```text
http://100.123.149.120:5174/
```

## Controls

Desktop:

- `D` — Dig mode (dig connected rock only)
- `V` — Seal mode (close redundant plain corridors for 2 Materials; Turnip route must remain reachable)
- `B` — Door mode (build closed route valves for 2 Materials; thieves and veteran fighters can open them)
- `R` — Rat placement mode
- `S` — Spike Trap placement mode
- `G` — Guard Zone mode
- `T` — Treasury room mode
- `L` — Lair room mode
- `P` — Pan mode
- mouse wheel — zoom
- `+` / `-` — zoom
- `SPACE` — ask to start the next wave; press `SPACE` again to confirm
- `SPACE` while the title card is visible — dismiss/start without also starting a wave
- `H` — spawn one hero for quick testing
- `C` — ask to discard the current no-save run; press `C` again to confirm while a run is in progress
- `M` — mute/unmute generated audio cues

Mobile/compact uses a two-row command tray instead of exposing every action as a permanent bottom button:

- Top-level tabs: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`.
- `BUILD` opens direct action chips as they are unlocked: `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, `LAIR`.
- `MON` opens the monster chip: `RAT`.
- `INFO` opens map navigation/inspection support: `PAN`.
- `WAVE` is guarded by a confirmation tap in prep/wave-complete phases: first tap asks `Start the next wave?`, second tap opens that wave's mechanic splash if one has not been shown yet, and the splash button/next `WAVE` starts the wave.
- `RESET` is guarded by a confirmation tap during in-progress runs: first tap asks `Discard this run?`, second tap restarts the no-save prototype.
- The tray includes a short helper line for the active category so new rooms/creatures can be added under an existing group instead of growing the bottom bar forever.

The initial title card names Jan Janssen, explains the root-cellar misunderstanding, the seven-lesson prologue task, and the first rat-placement move before play. Its button/`SPACE` dismisses the card and unlocks generated audio cues. While the card is open, the background HUD/touch controls are hidden behind a stronger modal backdrop so the first read is Jan's problem, not the counters. Each tutorial wave also gets a one-time absurd-humor mechanic splash before it starts, so new roles/mechanics are introduced as their own readable card instead of being buried in HUD prose; the Inspector splash explains evidence targets, immediate Rumor filing, escape risk, and the need to intercept the square purple nerd. After start, the desktop HUD is grouped into separated `STATUS`, `GUIDANCE`, and `NEXT WAVE` blocks with blank-line spacing, while keyboard shortcuts live in a separate bottom command strip instead of being appended to the HUD text wall. The first prep HUD no longer repeats the `Intro:`/first-rat tutorial paragraphs; it stays to compact status, current-mode guidance, tile focus, and the command tray. When the run reaches `run-won` or `game-over`, a terminal card appears with a one-button reset action and Jan-specific win/loss copy. After start, the HUD shows `Audio: ON/OFF` and `M` toggles the generated cues without changing the chosen volume value. After completed waves 1-6, desktop HUD lines still show one short `Hint:` line plus a concrete `Next prep:` micro-tutorial. In compact/mobile wave-complete states, those planning lines move out of the top HUD into a separate `Planning window` dialogue below the aftermath banner, along with compact `Prep:` maintenance/risk and `Next wave:` summary text. Tap the planning dialogue to collapse it to `Planning hidden — tap to show`; tap the handle again to restore the full plan.

## Save/load state

There are currently **no save games or persistent mission unlocks**. The prototype does not persist dungeon/run state or Chapter 1 completion state to `localStorage`, `sessionStorage`, IndexedDB, files, or a backend service. Reloading the browser tab, closing the page, deploying a fresh build, or confirming `C`/`RESET` starts a new disposable run. All implemented Chapter 1 missions remain directly selectable in greybox/playtest builds; see [Persistence Decision](../persistence-decision.md) for the rationale and the tiny completed-mission-only shape to use if progress persistence is revisited. Explicit dogfood query parameters are the only exception: `?dogfood=route-screen` starts from the deterministic staged wave-3-complete route-screen planning state, and `?dogfood=final-hold` starts from the deterministic staged wave-4-complete final-hold planning state for focused phone checks.

This is intentional for the current greybox: the implemented missions are short disposable incidents and the main product risk is readability, not retention. Saved dungeons and resume-after-reload should be treated as future work after the core loop is worth preserving.

Touch gestures:

- drag in `PAN` mode to move the map
- pinch to zoom
- two-finger movement pans while pinching

## Current resources

### Loot

Flexible currency from defeated heroes and aftermath rewards. Digging currently costs Loot, and rats cost Loot.

### Materials

Construction resource. Digging rock produces Materials. Treasury, Lair, Guard Zones, Spike Traps, Doors, rearming, and sealing redundant corridors cost Materials.

### Rumor

Pressure, not spendable currency. Digging and defeating heroes increase Rumor. Treasury tiles add base Rumor at wave start, and connected Treasury footprints add a small extra vault pressure bonus. Higher Rumor increases future hero counts and, at higher thresholds, adds more specialist thief/scout/inspector pressure when matching reachable Treasury/trap/evidence targets exist.

### Turnip Box

The loss target. Mechanically it is the dungeon Heart. Narratively it is the farmer's original box of turnips, wildly misidentified by heroes as the First Turnip/relic.

## Current structures

### Dug tile

Passable terrain. Heroes and rats path through dug tiles and the Turnip Box tile. Rock blocks movement.

Digging is contiguous: new rock tiles can only be dug when orthogonally adjacent to an existing corridor, room tile, or the Turnip Box tile. This prevents disconnected island corridors.

### Treasury

- Build on dug tiles.
- Costs Materials.
- Adds one base Rumor at wave start per Treasury tile.
- Connected Treasury footprints of two or more tiles add a small +1 vault pressure bonus at wave start.
- Acts as an alternate thief objective and lure/liability.
- Placement affordance text, placement messages, and pointer focus report the connected Treasury vault identity, entrance count, base Rumor/bonus pressure, and current Loot at risk.
- Rectangular room shapes and room HP are not implemented yet; the current footprint rule is only orthogonal connectivity.

### Lair

- Build on dug tiles.
- Costs Materials.
- Adds rat capacity.
- Connected Lair footprints of two or more tiles add a small extra capacity bonus.
- Current capacity formula: base capacity plus Lair tile count plus one bonus for each connected Lair footprint of at least two tiles.
- Pointer focus reports the inspected Lair burrow identity, entrance count, bed occupancy, local capacity contribution/bonus, and current total rat capacity.
- Prep labels mark Lair beds as `RAT BED`/`GOB BED`/`BED` so passive-arrival space is visible before wave completion.
- Adds monster attraction for passive rat/goblin arrivals after waves.

### Monster attraction

- Calculated from `Lair tiles × 2 + connected Lair bonus + Treasury tiles + Guard Zones`.
- Shown in prep/wave-complete HUD text with a factor breakdown and arrival candidates.
- Checked only when a wave completes.
- Each full 4 general attraction can bring one free rat.
- From wave 2 onward, guarded Lair space plus Treasury/Guard appeal can attract one Goblin Stabber.
- Passive attraction is capped at 2 creatures per wave.
- Passive arrivals require open Lair-derived creature capacity and an unoccupied Lair tile.
- Goblins prefer guarded Lair beds; rats use remaining free Lair beds.
- Attracted creatures cost no Loot and use the same autonomous creature/Guard Zone behavior as manually stationed rats.

### Guard Zone

- Build on dug tiles.
- Costs Materials.
- Shows a territory radius.
- In Guard mode, pointer focus previews the territory covered by a prospective Guard Zone before placement.
- In Rat mode, pointer focus previews whether a prospective rat placement would join a covering Guard Zone, reroute to another open Guard Zone because the covering one is full, walk home to a nearest outside-radius Guard Zone, or remain unguarded.
- Inspecting an existing Guard Zone shows enforced assigned/capacity text such as `1/1 assigned (full; new rats choose another zone or stay unguarded)` or a legacy warning if old state exceeds capacity.
- Rats placed near/in a Guard Zone get it as home territory only when that Guard Zone has open capacity; otherwise they choose the nearest open Guard Zone or remain unguarded when every zone is full.
- Guarded rats respond to heroes in that territory and return home when idle.
- Rat movement is visually tweened instead of snapping, stationed rats subtly wobble, and guard-zone response shows a small `!` marker.
- Rats without a Guard Zone still behave like old adjacent defenders.
- Hero, creature, room, tile, and trap tuning now lives in JSON-compatible content registries under `src/content/`.

### Spike Trap

- Build on dug tiles.
- Costs Materials to build.
- Triggers when a hero steps onto its tile.
- Deals content-defined damage and spends one use.
- Fired traps remain empty/dim until manually rearmed.
- In Trap mode, tap/click a fired trap to spend its content-defined reset cost and restore its use.
- Tapping an already armed trap reports that it is already armed.
- Trap markers are labeled `ARMED` or `FIRED`, and the HUD expands the Spike counter when any trap is fired.
- Prep overlays can mark armed traps as `PATH +` when incoming specialists may treat them as route-cost tiles.
- Does not currently grant Loot when it defeats a hero; it is a defensive delay/damage tool, not a harvesting tool.

## Current entities

### Rat

- Costs Loot.
- Has content-defined HP 8, damage 3, attack cooldown, and simple movement cooldown.
- Fights heroes autonomously.
- If assigned to a Guard Zone, responds within that territory.
- Can die; lost rats are tracked in run summary.

### Goblin Stabber

- Arrives passively from monster attraction; there is no direct Goblin placement mode yet.
- Wants guarded Lair space and enough Treasury/Guard appeal, so it is a first test of creature preference rather than pure population growth.
- Has its own content-defined HP, movement cooldown, attack cooldown, damage, role, and presentation color.
- Uses the same current autonomous creature loop as rats: respond to Guard Zone territory, move toward heroes, fight adjacent heroes, and return home when idle.
- Has passive `guard-ambush`: a guarded goblin deals bonus damage when stabbing a hero inside its home territory.

### Creature abilities

- Rats have passive `swarm-bite`: rat attacks deal content-tuned +1 damage when another rat is also adjacent to the same hero.
- Goblin Stabbers have passive `guard-ambush`: guarded goblins deal content-tuned +2 damage against heroes inside their Guard Zone territory.
- Ability moments show short combat alerts at the affected hero tile: `SWARM` for rat pack bites and `AMBUSH` for guarded goblin strikes.
- Abilities are automatic. There are no combat buttons or mid-wave orders.
- Ability tuning now has scenario coverage comparing isolated/grouped rats and unguarded/guarded goblins, so future balance changes should move through content data and tests instead of hardcoded simulation constants.
- Current rat base tuning is deliberately sturdy enough for deterministic solo reports to get beyond the previous wave-2 cliff before later-wave tuning starts.

### Hero / Fighter

- Current main combat hero role.
- Spawns from entry.
- Paths to the Turnip Box.
- Attacks adjacent rats.
- Damages the Turnip Box when reaching it.
- Drops Loot and increases Rumor when defeated.
- Morale spike: if a fighter survives damage at 2 HP or lower, morale breaks; the fighter switches to escaping, shows flee/escape feedback, and tries to reach the entry.
- If a fleeing fighter escapes, Rumor rises by 1 because the village learns the cellar fights back.

### Thief

- Appears in later waves when at least one reachable Treasury exists.
- High Rumor can add a second thief when there are multiple reachable Treasury tiles.
- Paths to the nearest reachable Treasury target instead of the Turnip Box.
- Prefers safer routes around armed Spike Traps when another route exists.
- Steals up to 3 Loot, switches objective to the entry, and tries to escape.
- If the Treasury has no Loot, still enters the escaping state and runs back to spread the story.
- While escaping, the thief is highlighted and an orange escape route to the entry is shown.
- If the thief escapes, Rumor rises by 1 and the stolen Loot is gone.

### Scout

- Appears in later waves when at least one reachable armed Spike Trap exists.
- High Rumor can add a second scout when multiple reachable armed Spike Traps exist.
- Paths to the nearest reachable armed Spike Trap instead of the Turnip Box.
- Ignores fired and unreachable traps as objectives.
- Prefers safer routes around non-target armed traps when another route exists.
- On reaching an armed trap, disarms it, leaving the trap placed with 0 uses.
- If its target trap has already fired by the time it arrives, treats that as enough evidence and turns around instead of waiting for the player to rearm it.
- After disarming or finding the target already fired, switches objective to the entry and tries to escape.
- If the scout escapes, Rumor rises by 1.

### Inspector

- Appears from wave 4 when effective Rumor is at least 12 and at least one suspicious built evidence tile is reachable.
- Evidence tiles are current rooms, Spike Trap tiles, or Guard Zone centers.
- Paths to the nearest reachable evidence tile instead of the Turnip Box.
- On reaching evidence, emits `evidence-inspected`, shows `FILED`, immediately adds citation Rumor +1, switches objective to the entry, and runs back with paperwork.
- If the Inspector escapes, Rumor rises by another 2 with explicit zoning-violation aftermath copy.
- Uses compact role label `I` and a distinct square silhouette/color so the party composition is visible in the wave preview and on the map.

## Wave lifecycle

Current phases:

- `preparing`
- `wave-active`
- `wave-complete`
- `run-won`
- `game-over`

Rules:

1. Request wave start with `SPACE` or `WAVE`; confirm with the same control before any wave-start side effects happen.
2. If no route exists after confirmation, heroes argue outside and Rumor rises.
3. Wave number and Rumor determine scheduled hero count.
4. Reachable Treasury, reachable armed-trap, and reachable evidence targets determine specialist composition; higher Rumor can add extra thieves/scouts and one late Inspector.
5. Heroes spawn over time.
6. Wave completes when all scheduled heroes have spawned and no heroes remain.
7. Aftermath reward grants Loot and Materials.
8. If wave 7 completes, the phase becomes `run-won`; the HUD shows a tested survival summary and build/wave actions stay locked until reset.
9. If the Turnip Box reaches zero HP, game over locks further build actions until reset and shows separate loss text.

### Seven-lesson prologue contract

- The historical five-wave pressure curve remains tested in `src/simulation/fiveWaveContract.ts` as comparison data.
- The active renderer-free tutorial/prologue contract in `src/simulation/tutorialWavePlan.ts` defines seven reachable teaching beats: one confused Fighter, digging/Materials, Thief/Treasury, Lair support, Trap/Scout, Door breach, and Inspector evidence. The HUD next-wave preview, Phaser spawning, and deterministic playtest harness use the same staged prologue composition.
- Wave 1 teaches one Fighter on the route.
- Wave 2 keeps the Fighter pressure small while the player learns digging for Materials.
- Wave 3 introduces one Thief/Treasury lesson.
- Wave 4 introduces Lair support through two Fighters.
- Wave 5 introduces Scout/trap interaction.
- Wave 6 introduces Door delay/breach behavior.
- Wave 7 introduces Inspector evidence/paperwork and then reaches `run-won` if the Turnip Box survives.
- After the prologue contract, next-wave preview logic still falls back to the freeform Rumor/reachable-target wave planner for future chapter experiments.

## Current rendering

- Logical grid is 20×20.
- Isometric rendering is a projection of a 2D grid.
- The first low-poly visual spike is generated tile facets for rock, dug earth, and the Turnip Box plus generated low-poly entity silhouettes for fighters, thieves, scouts, rats, and goblins. These draw broad shaded planes/role shapes over the existing procedural readability layer and back off under path-preview dots so route readability stays dominant.
- Blue line shows current hero path from entry to Turnip Box.
- Orange line appears while a thief, scout, or inspector is escaping back to the entry, including empty-handed/evidence escapes.
- Pointer focus draws a bright tile outline and updates the banner with tile-specific hints or selected-action affordances: dig previews, room/trap/rat build costs, Treasury vault identity with connected tiles/entrances/wave pressure/Loot risk, Lair burrow identity with connected tiles/entrances/bed occupancy/capacity, contextual invalid-placement reasons, rock diggability, whether a dug corridor is a narrow choke or wider junction on/off the current Turnip Box route, Guard Zone radius/capacity, and armed/fired Spike Trap danger/rearm state. Focused/tapped tiles also add a renderer-free `Tile actions:` summary that lists only valid contextual choices such as `DIG`, `SEAL`, `TRAP`, `GUARD`, `TRES`, `LAIR`, `RAT`, `REARM`, or `INSPECT`. Placement clicks may immediately replace the hint with the action result.
- Prep risk cues summarize Treasury Loot at risk, Lair bed occupancy/open guarded/open unguarded counts, armed/fired trap counts, Materials needed to fully rearm fired traps, Scout risk when the next wave can include Scouts, Inspector risk when late-wave Rumor plus reachable evidence can file Rumor +1 citations, and Door risk when the next wave can include veteran fighters that breach closed Doors. In prep/wave-complete phases, Treasury tiles can show `RISK n`, occupied Lair beds can show `RAT BED`/`GOB BED`, open guarded Lair beds can show `GOB BED`, open unguarded Lair beds can show `BED`, fired traps can show `REARM nM`, closed Doors can show `VET OPEN`, and armed traps can show `PATH +` when specialists may treat them as route-cost tiles.
- Prep/wave-complete HUD lines include a next-wave preview. During the new prologue contract, preview copy is lesson-shaped (`Lesson 1: one confused Fighter`, unlock hints such as `Unlocks after: DIG`) and uses small staged compositions. After the prologue, the preview returns to freeform Rumor/target pressure with lines such as `Next wave: 10 heroes — 5 fighters, 2 thieves, 2 scouts, 1 inspector.`, a short `Bark:` line, and a `Why:` line with wave number, effective Rumor, reachable Treasury count, reachable armed trap count, and reachable evidence count. Completed-wave HUD lines also include staged-defense `Hint:` and `Next prep:` micro-tutorial copy for waves 1-6, matching the lesson order: digging/Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork. The first wave-0 prep screen keeps these advanced lines hidden until the player has started learning the basic dig/rat loop. Unreachable targets are reported as total-but-not-reachable bait and do not attract specialists.
- Heroes now use distinct low-poly role shapes plus compact role labels above their markers: kite-shield fighters (`F`), hooded-diamond thieves (`T`), scout-triangle scouts (`S`), and square inspectors (`I`). Rats are low-slung shapes; goblins use a pointed shape.
- Active threats are summarized in the HUD as `Threats: F:n T:n S:n I:n Esc:n`.
- Thief, Scout, Inspector, escape, and creature-ability moments show explicit alerts: `STEAL`, `DISARM`, `FILED`, `ESCAPE`, `SWARM`, and `AMBUSH`.
- When a thief, scout, or inspector escapes, the banner now shows tested renderer-free aftermath text with the role-specific reason, stolen Loot when applicable, and the exact Rumor delta.
- When the run is won or lost, `src/ui/runEndingView.ts` supplies renderer-free ending text for the desktop and compact HUDs.
- `src/ui/titleView.ts` supplies the title/start card and terminal restart card copy; Phaser renders the card and blocks map clicks until dismissed.
- `src/phaser/entityPresentation.ts` now exposes tested low-poly silhouette IDs and point plans for current hero/creature roles (`shield-kite`, `hooded-diamond`, `scout-triangle`, `inspector-square`, `low-slung-rat`, `pointed-goblin`) so Phaser drawing or future sprite replacement can vary entity shape without adding rules to pure state.
- `src/phaser/audioPresenter.ts` maps generated WebAudio cues for dig, wave start, trap/disarm, steal, and ending moments. Cues are muted until the player dismisses the title card, satisfying browser user-gesture audio rules without shipping audio assets. The cue resolver accepts an enabled/volume setting; `src/ui/audioSettingsView.ts` now provides tested ON/OFF HUD copy and a toggle helper used by the `M` key.
- Procedural diamonds remain the readability fallback.
- Temporary CC0 OpenGameArt sprites add texture but are not final art.
- HUD and touch controls use a separate UI camera so they stay pinned while the dungeon pans/zooms.
- HUD text, first-run story/tutorial prompts, next-wave previews and barks, post-wave defense guidance/micro-tutorial steps, monster-attraction summaries, Lair bed assignment summaries/labels, placement affordance messages, Spike Trap marker state, hero intent labels/threat summaries/escape aftermath messages, Guard Zone preview/guarded-rat summaries, tile focus/corridor-engagement hints, contextual selected-tile action summaries, mobile command tray grouping, and prep-risk summaries/labels are built by renderer-free view-model helpers so compact/desktop counters and copy can diverge intentionally without duplicating game rules in Phaser.
- Hero and rat sprites are kept in Phaser-side registries keyed by entity id; pure entity state no longer carries sprite references.

## Known limitations

- `src/main.ts` still owns rendering/input/UI wiring and scene-side sprite lifecycle reactions, but current combat/movement outcomes are emitted by `src/simulation/updateSimulation.ts`, player placement modes are mapped by `src/ui/playerPlacementCommand.ts` and validated/applied through `src/simulation/placement.ts` and `src/simulation/commands.ts`, Guard Zone home assignment is selected by `src/simulation/guardZoneAssignment.ts`, hero objectives come from `src/simulation/objectives.ts`, pathfinding goes through `src/simulation/pathfinding.ts`, HUD lines come from `src/ui/hudView.ts`, and sprite references live in `src/phaser/spriteRegistry.ts`.
- Rats/hero behavior is simple, but the current tick loop has renderer-free tests.
- There are three hero roles. Thief/scout behavior is still intentionally minimal, but wave composition now scales specialist count at Rumor thresholds when the dungeon has matching reachable targets.
- Traps exist only as Spike Trap v0: scouts can disarm them and route around non-target armed traps, prep labels show fired traps that need rearming and armed traps that influence specialist path cost, but there is no full predictive path/trap-coverage overlay yet.
- Thieves choose one reachable Treasury tile; there is no player-controlled target selection UI yet.
- No save/load: reloads, tab closes, redeploys, and reset all discard the current run.
- No ambient soundtrack or imported sound assets; only tiny generated optional cues exist after the title card is dismissed, with an `M` mute/unmute toggle.
- No custom final tiles/sprites yet; the current low-poly pass is generated tile facet shading plus generated entity silhouettes, not final art.
- No true room rectangles yet; rooms are still tile overlays. Connected Treasury/Lair footprints now have prototype bonuses and room-identity focus text, but there is no full room editor/shape system.
- No explicit station assignment UI; rat home is inferred from covering/open Guard Zones with enforced capacity.

## Current test coverage

Covered by Vitest:

- starter route reaches Turnip Box
- grid dimensions
- pathfinding avoids rock
- resource labels
- dig economy
- room placement/costs/counts
- rat capacity from Lair, including connected-footprint bonus
- Treasury/Lair room identity focus text with connected tiles, entrances, pressure/capacity, and bed occupancy
- Treasury wave Rumor, including connected-vault pressure bonus
- guard-zone grid/placement/radius/nearest lookup and enforced new-rat assignment/rerouting capacity
- camera zoom/pan helpers
- extracted isometric coordinate projection/picking/depth helpers
- centralized balance constants
- JSON-compatible content registry for heroes, creatures, rooms, tiles, and traps
- initial renderer-free simulation state, commands/events, and entity territory helpers
- pure hero/rat movement, melee combat, passive creature ability damage and `SWARM`/`AMBUSH` feedback events, Spike Trap trigger/damage/use spending/rearm cost/disarming, Turnip Box damage, thief target selection/steal/escape behavior, scout trap targeting/trap-aware routing/disarm/escape behavior, and wave-completion simulation updates
- documented first-wave recipe setup and wave-1 survival without Phaser timing
- staged wave-3 defense-depth recipe survival with one Scout disarm and the Turnip Box undamaged
- staged wave-4 route-depth recipe survival with the Turnip Box undamaged
- staged wave-5 final-hold recipe survival and `run-won` ending with the Turnip Box undamaged
- wave scaling and wave completion rewards
- run summary counters
- renderer-free HUD line creation, title/start and terminal restart card copy, generated audio cue mapping/decision/settings copy, low-poly tile facet render-plan creation, low-poly entity silhouette point-plan creation, first-run story intro/tutorial prompt selection, prologue wave lesson planning, post-wave defense guidance and concrete micro-tutorial steps, next-wave preview/bark creation with reachable-target pressure, monster-attraction scoring/arrival behavior, hero intent/threat summary/escape aftermath creation, tile focus/corridor-danger hint creation, prep-risk summary/label creation with trap route-cost and Door breach labels, Phaser-side sprite registry behavior, renderer-free placement validation/failure reasons, pure placement command execution, renderer-free grid pathfinding/objective resolution, and integrated current-loop scenario regressions

Not yet covered:

- Phaser rendering details
- touch layout by automated tests
- sprite lifecycle
- actual browser interaction sequences

## Recommended next testing notes

While testing manually, note:

- Can you tell what mode you are in?
- Can you see the path after OGA sprites are visible?
- Do guard-zone radius overlays help or clutter?
- Do rats return sensibly after responding?
- Does building Treasury/Lair/Guard Zone feel like a meaningful tradeoff?
- Does the grouped compact command tray stay readable under `BUILD`/`MON`/`INFO`?
- Does the Planning window help late-wave prep without covering too much of the field?
- Are `Tile actions` discoverable enough for `RAT`/`GUARD`, `REARM`, `LAIR`, and `SEAL` decisions?
- Is it clear why a placement failed?

These observations should feed room/guard-zone readability polish.
