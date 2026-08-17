# Roadmap

## Current state

The repo has a first playable greybox prototype:

- Phaser 3 + TypeScript + Vite.
- Isometric grid rendering.
- Click/drag contiguous digging from existing corridors, rooms, or the Turnip Box, plus Seal mode for closing redundant plain corridor tiles with a Turnip-route reachability guard.
- Turnip Box Heart tile.
- Loot, Materials, and Rumor counters.
- Hero spawning and grid pathfinding through dug tiles.
- Autonomous rat defenders.
- Simple melee combat.
- Rumor-scaled waves.
- Wave lifecycle states, wave-complete reward, game-over lock, tested wave-5 `run-won` ending, and run summary counters.
- Camera panning/zooming for mobile inspection and desktop mouse-wheel testing.
- Rooms v0/v2 footprint prototype: Treasury and Lair overlays, material build costs, Treasury base rumor pressure plus a connected-vault pressure bonus, Lair-based rat capacity, and a connected-Lair footprint capacity bonus.
- Monster attraction v2 / Monster roster v1: Lair habitat, connected Lair footprints, Treasury bait, and Guard Zones create an attraction score that can passively add free rats or Goblin Stabbers after completed waves when capacity and Lair beds are open. Goblins require wave 2+, guarded Lair space, and enough Treasury/Guard appeal.
- Guard Zones v1: material-cost guard markers, visible territory radius, Guard-mode placement preview showing covered territory before build, enforced station-assignment capacity for new rats, and rats that respond within/return to assigned territory.
- Simulation extraction v1: centralized balance constants, tested isometric coordinate helpers, renderer-free `GameState`/command/event types, pure rat/hero tick updates, combat, Turnip Box damage, and wave-completion events.
- Creature readability v0: rat movement is tweened instead of snapping, stationed rats subtly wobble, and guard-zone response shows a small alert marker.
- Treasury-targeting Thief v1: later waves can include thieves when reachable Treasury exists; high Rumor can add more thief pressure from multiple reachable targets; thieves choose the nearest reachable Treasury, prefer safer routes around armed traps when possible, steal Loot, visibly carry it along an orange escape route, then try to escape back to the entry and raise Rumor if successful.
- Trap v0: Spike Traps cost Materials, arm on dug tiles, trigger when heroes step on them, require explicit player rearming after firing, show labeled armed/fired markers, can be disarmed by Scout heroes, influence Scout/Thief routing via path cost, and show prep `PATH +` route-cost labels when specialists may care.
- Hero intent readability v1: hero markers show role labels, HUD summarizes active threats, and key thief/scout/escape events use explicit alerts.
- Corridor consequences v1: narrow corridor/dead-end hero tiles allow only one rat engager per tick, while wider junction/room-like tiles allow two; tile focus explains the engagement limit.
- Corridor and danger readability v1: pointer tile focus highlights the selected tile and explains rock, current Turnip Box route corridors, Treasury vault identity/entrances/pressure/Loot risk, Lair burrow identity/entrances/bed occupancy/capacity, Guard Zone radius/capacity, and armed/fired Spike Trap state.
- Treasury/trap danger UI v1: prep risk summary and overlays show Treasury Loot at risk, fired-trap rearm Materials, and Scout risk from armed traps.
- Wave composition v1: Rumor still scales hero count, matching reachable Treasury/trap targets can add up to two thieves/scouts at higher Rumor thresholds, and next-wave HUD barks now explain the party premise in one comedic line before the detailed `Why:` pressure text.
- Post-wave defense guidance v1: after completed waves 1-4, desktop HUD lines show one staged-recipe `Hint:` line for depth, Scout counterplay, route screens, and the final hold. Later route-screen/final-hold prompts now point players at contextual `Tile actions:` cues (`RAT`/`GUARD`, `REARM`/`LAIR`) instead of relying only on keyboard-mode memory. Compact/mobile moves those action prompts plus `Prep:` and `Next wave:` planning into a separate tappable `Planning window` dialogue so the top HUD remains status-first and the player can collapse the plan when inspecting the field.
- Compact touch guidance v1: first-run task copy lives on the compact title card with visible `Tap` control labels; post-wave prompts use visible `Tap` labels, `TRES` and `LAIR` are separate direct touch controls, compact banners say `Tap WAVE` instead of keyboard-only `SPACE` prompts, and compact Lair-bed prep risk uses a short summary.
- Mobile command tray v1: compact controls are grouped under `BUILD`, `MON`, and `INFO` tabs. Build actions remain direct chips (`DIG`, `SEAL`, `TRAP`, `GUARD`, `TRES`, `LAIR`), monsters currently expose `RAT`, and `PAN` lives under `INFO`, so future mechanics can grow inside categories instead of adding permanent bottom buttons.
- Contextual tile actions v0: focused/tapped tiles add a tested `Tile actions:` summary listing only currently valid next choices such as `DIG` on adjacent rock, `SEAL` on redundant plain corridors, `TRAP`/`GUARD`/`TRES`/`LAIR`/`RAT` on affordable dug tiles, `REARM` on fired traps, or `INSPECT` on existing rooms/traps/guard zones.
- Wave-start confirmation v1: `SPACE`/`WAVE` in prep states now requires a second confirmation before any wave-start side effects, preventing accidental starts while building on mobile.
- Reset confirmation v1: `C`/`RESET` during in-progress no-save runs now requires a second confirmation before discarding the dungeon.
- Room/Treasury placement polish v1: Treasury placement messages now report connected vault cluster size, wave-start Rumor pressure, and current Loot at risk.
- Content Registry v0: JSON-compatible TypeScript registries describe current heroes, creatures, rooms, tiles, and traps; `balance.ts` now holds only global run/wave constants.
- Renderer cleanup v1: HUD lines, title-card task briefing, follow-up tutorial prompts, placement affordance previews, and Spike Trap marker presentation are built by renderer-free view models, Phaser sprites are stored in id-keyed registries instead of on pure entity state, placement checks/commands return renderer-free structured results, pathfinding/objective resolution are renderer-free seams, and current-loop scenario regressions are covered.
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

Guard-zone polish v1 has landed: Guard-mode placement preview, Rat-mode station-assignment text, guarded/unguarded rat summary feedback, and enforced Guard Zone capacity/assignment inspection are now in place. New rats choose covering/open Guard Zones, reroute when the covering zone is full, or remain unguarded when every zone is full.

For a bite-sized implementation sequence beyond the three immediate candidates, see [Next 20 Slices Roadmap](next-20-slices.md).

Recently landed follow-ups:

- **Wave composition v1** — more role variation from Rumor thresholds.
- **Broader path-cost tuning** — thieves now prefer safer routes around armed traps when another route exists; fighters remain direct and scouts keep trap-target semantics.
- **Room/Treasury placement polish v1** — Treasury placement explains connected vault size, wave-start Rumor pressure, and Loot risk.
- **Specialist readability pass v1** — prep/wave-complete HUD previews next wave composition and explains the Rumor/Treasury/trap reasons before the player commits.
- **Room footprint/path/specialist tuning v1** — connected Lair footprints grant a small capacity bonus, armed traps get prep `PATH +` route-cost labels, and specialist planning counts only reachable Treasury/trap targets.
- **Monster attraction v1** — rooms/guards now create a readable attraction score and completed waves can passively bring rats into open Lair capacity.
- **Monster roster v1** — passive attraction can now choose Goblin Stabbers as a second creature type when guarded Lair space plus Treasury/Guard appeal make the dungeon look organized enough.
- **Creature abilities v1** — content-defined passive abilities now make rat groups bite harder and guarded goblins ambush harder inside their home territory.
- **Creature ability readability v1** — swarm and ambush bonuses now emit plain simulation events and show `SWARM`/`AMBUSH` combat alerts at the affected hero tile.
- **First-run tutorial v1** — wave-0 HUD prompts explain the farmer self-defense premise, starting Loot, rat placement, digging for Materials, and the first Guard/Trap option.
- **Ability tuning playground** — rat swarm and guarded-goblin ambush values now live with creature content and have scenario coverage comparing isolated vs. supported defenders.
- **First-wave recipe validation** — the player-guide starter recipe now has a renderer-free scenario regression proving it survives wave 1 with the Turnip Box undamaged.
- **Browser interaction smoke checklist** — `docs/browser-smoke-checklist.md` now defines the shared local/Alice manual smoke gate for desktop keyboard, pointer hover, click/drag dig, mode changes, compact controls, and console inspection.
- **Placement command cleanup** — player placement modes now map through one renderer-free command bridge before `applyGameCommand`, with an architectural check preventing `src/main.ts` from regrowing per-mode placement executors.
- **Room-group inspection v1** — pointer focus now explains connected Treasury/Lair footprints with group size, current effect, and future shape/bed-assignment hints.
- **Lair bed assignment readability** — tile focus and prep labels now explain occupied/open Lair beds, guarded vs. unguarded open beds, and goblin preference for guarded beds.
- **Guard Zone capacity enforcement decision** — Guard Zone capacity now limits new rat assignments; full covering zones reroute to the nearest open zone or leave the rat unguarded if every zone is full.
- **Room footprint v2 prototype** — connected Treasury footprints now unlock a +1 vault pressure bonus, Lair/Treasury placement previews explain whether a tile is isolated or completing a footprint, and room adjacency has a second tested consequence without adding rectangles.
- **Wave intro barks v1** — next-wave previews now include a short `Bark:` line driven by fighter/thief/scout composition and reachable Treasury/trap pressure.
- **Escaped hero aftermath text** — thief/scout/fighter escape events now carry role, stolen Loot, and Rumor delta, and the banner explains whether greed spread from stolen treasure, scouts mapped the trap floor, or a low-morale fighter warned that the cellar fights back.
- **Tile overlay renderer seam** — path preview keys, prep-risk labels, and focused-tile highlight/coverage planning now come from `src/phaser/tileOverlayRenderer.ts`, leaving `src/main.ts` to do the actual Phaser drawing.
- **Input mode controller seam** — mode messages, touch active states, direct Treasury/Lair touch actions, mode-to-command mapping, and keyboard shortcut actions are tested outside `src/main.ts`.
- **Entity presentation seam** — hero/creature sprite, label, pulse, movement offset, and depth specs are tested in `src/phaser/entityPresentation.ts` while Phaser object lifecycles stay keyed through `SpriteRegistry`.
- **Morale/fleeing spike** — badly hurt fighters now have one scoped morale rule: they can flee toward the entry and raise Rumor if they escape.
- **Inspector/Bureaucrat design spike** — Inspectors are documented as a planned comic specialist with objective/spawn/consequence/counterplay, with a recommendation to defer implementation until after the five-wave slice.
- **Five-wave scenario contract** — `src/simulation/fiveWaveContract.ts` now locks the short-run pressure curve from setup through final hold and explicitly defers bosses/elites until the contract is playable.
- **Run-ending states v1** — wave 5 survival now enters a tested `run-won` phase with farmer-overlord ending copy, while Turnip Box destruction keeps a separate loss summary.
- **Title/start overlay v1** — the prototype opens with a tested premise/start card and terminal win/loss states show one-button restart cards.
- **Generated audio cues spike** — tiny WebAudio oscillator cues for dig, wave start, trap/disarm, steal, and endings are wired after the start card unlocks audio; no assets or licenses were added. A minimal `M` mute/unmute setting now appears in HUD copy.
- **Low-poly tile facet spike** — rock, dug earth, and Turnip Box tiles now get tested broad facet render plans and Phaser facet drawing while preserving path readability.
- **Solo dogfood/playtest harness** — `docs/playtest-report-template.md` and the first live dogfood note capture manual QA findings, while `src/simulation/playtestHarness.ts` adds deterministic wave-summary probes for undefended, first-wave recipe, and staged-layout baselines.
- **First-run HUD/modal declutter** — title/restart cards now hide background HUD/touch controls behind a stronger modal backdrop, and wave-0 prep HUD suppresses advanced risk/attraction/next-wave lines until the basic dig/rat loop has room to breathe.
- **Playtest harness summary output** — `npm run playtest:report -- docs/playtest-notes/<file>.md` now generates a deterministic Markdown wave table for named recipes.
- **Wave-2 survivability/balance pass** — rat base HP/damage was tuned through content data, the staged-defense upgrade now reinforces with Lair/trap/rat support, and the generated report includes trap-heavy and treasury-heavy comparison recipes. The previous wave-2 cliff now moves to wave 3.
- **Low-poly entity silhouettes** — fighters, thieves, scouts, rats, and goblins now use tested generated polygon silhouettes instead of all sharing circle markers; compact role labels remain above heroes.
- **Complete-loop dogfood note** — a docs-gated 2026-08-12 note combines live smoke of the polished build with deterministic five-wave staged-defense evidence and names recipe discoverability as the next UX risk.
- **Post-wave defense guidance v1** — completed-wave HUD text now turns that staged dogfood route into short in-game hints for wave-2 depth, Scout counterplay, wave-4 route screens, and the final hold. The later route-screen/final-hold prompts now explicitly reference contextual `Tile actions:` cues so touch players can inspect route tiles for `RAT`/`GUARD`, `REARM`, and `LAIR` opportunities before starting the next wave.
- **Post-wave micro-tutorial prompts v1** — the wave-complete HUD now follows each hint with concrete next actions (`Press D/L/S/G/R`, costs, and final-hold chores) so the staged route is less dependent on reading the dogfood report.
- **Compact wave-complete HUD density pass** — compact wave-complete keeps actionable `Hint:`/`Next prep:`, `Prep:`, and `Next wave:` lines while suppressing lower-priority `Attraction:` and `Bark:` diagnostics so phone-sized planning moments do not become a wall of text.
- **Compact touch guidance pass** — compact tutorials now use `Tap` prompts, `TRES` and `LAIR` are direct room actions, compact wave banners say `Tap WAVE`, and a synthetic touch-control route reaches wave 2.
- **Compact prep-risk trim** — compact prep risk now shortens Lair-bed detail to `Lair: used/open` copy while desktop keeps the full goblin/rat preference explanation.
- **Mobile command tray v1** — compact controls now group actions under `BUILD`, `MON`, and `INFO` tabs, with direct build chips for `DIG`/`SEAL`/`TRAP`/`GUARD`/`TRES`/`LAIR`, a `RAT` monster chip, and `PAN` under info so future actions do not keep expanding the bottom bar.
- **Contextual tile actions v0** — focused/tapped tiles now show a renderer-free `Tile actions:` summary that proposes only currently valid choices: `DIG` for adjacent rock, `SEAL` for redundant plain corridors, build/monster choices for affordable dug tiles, `REARM` for fired traps, and `INSPECT` for existing rooms/traps/guard zones.
- **Route-screen/final-hold dogfood launcher** — explicit `?dogfood=route-screen` and `?dogfood=final-hold` URLs now build deterministic staged wave-complete states from the same tested playtest recipe helpers, skip the title card, and open directly into late Planning-window checks for `RAT`/`GUARD`, `REARM`, and `LAIR` readability.
- **Seal corridor v0** — `V`/`SEAL` closes redundant plain dug corridors for 2 Materials during prep/wave-complete, refuses built/occupied tiles, and tests that heroes still have an entry-to-Turnip path after the closure.

Recommended next order:

1. **Real-device route-screen/final-hold dogfood** — on an actual phone, open `https://simiono.com/overlord/?v=<sha>&dogfood=route-screen` and `?dogfood=final-hold` to verify whether contextual `Tile actions:` plus the Planning window make `RAT`/`GUARD`, `REARM`, and `LAIR` prep legible before starting the next wave.
2. **Defer new roles/art until guidance feedback lands** — Inspector/Bureaucrat, boss/elite roles, saved dungeons, and custom art should wait until the complete five-wave loop is discoverable enough.
