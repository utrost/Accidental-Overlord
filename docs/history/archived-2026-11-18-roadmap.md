> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Roadmap

Current hardening status (2026-11-17): see the [P1 local validation record](../playtest-notes/2026-11-17-p1-local-validation.md) and [tracking backlog](https://github.com/utrost/Accidental-Overlord/issues/1). The P1 implementation is being tested locally; public release is deferred. The older slice narratives below are historical context and have not been reconciled into one active issue-linked roadmap yet.

## Current state

The repo has a first playable greybox prototype:

- Phaser 3 + TypeScript + Vite.
- Isometric grid rendering.
- Click/drag contiguous digging from existing corridors, rooms, or the Turnip Box, plus Seal mode and Door mode for controlling redundant plain corridor tiles with Turnip-route reachability guards.
- Turnip Box Heart tile.
- Loot, Materials, and Rumor counters.
- Hero spawning and grid pathfinding through dug tiles.
- Autonomous rat defenders.
- Simple melee combat.
- Rumor-scaled waves.
- Wave lifecycle states, wave-complete reward, game-over lock, tested wave-7 `run-won` ending for the seven-lesson prologue, and run summary counters.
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
- Post-wave defense guidance v2: after completed waves 1-6, desktop HUD lines show one lesson-shaped `Hint:` line and concrete `Next prep:` steps for the next prologue beat: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork. Compact/mobile moves those action prompts plus `Prep:` and `Next wave:` planning into a separate tappable `Planning window` dialogue so the top HUD remains status-first and the player can collapse the plan when inspecting the field.
- Compact touch guidance v1: first-run task copy lives on the compact title card with visible `Tap` control labels; post-wave prompts use visible `Tap` labels, `TRES` and `LAIR` are separate direct touch controls, compact banners say `Tap WAVE` instead of keyboard-only `SPACE` prompts, and compact Lair-bed prep risk uses a short summary.
- Mobile command tray v1: compact controls are grouped under `BUILD`, `MON`, and `INFO` tabs. Build actions remain direct chips (`DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, `LAIR`), monsters currently expose `RAT`, and `PAN` lives under `INFO`, so future mechanics can grow inside categories instead of adding permanent bottom buttons.
- Contextual tile actions v0: focused/tapped tiles add a tested `Tile actions:` summary listing only currently valid next choices such as `DIG` on adjacent rock, `SEAL`/`DOOR` on redundant plain corridors, `TRAP`/`GUARD`/`TRES`/`LAIR`/`RAT` on affordable dug tiles, `REARM` on fired traps, or `INSPECT` on existing rooms/traps/guard zones.
- Wave-start confirmation v1: `SPACE`/`WAVE` in prep states now requires a second confirmation before any wave-start side effects, preventing accidental starts while building on mobile.
- Reset confirmation v1: `C`/`RESET` during in-progress no-save runs now requires a second confirmation before discarding the dungeon.
- Room/Treasury placement polish v1: Treasury placement messages now report connected vault cluster size, wave-start Rumor pressure, and current Loot at risk.
- Content Registry v0: JSON-compatible TypeScript registries describe current heroes, creatures, rooms, tiles, and traps; `balance.ts` now holds only global run/wave constants.
- Renderer cleanup v1: HUD lines, title-card task briefing, follow-up tutorial prompts, placement affordance previews, and Spike Trap marker presentation are built by renderer-free view models, Phaser sprites are stored in id-keyed registries instead of on pure entity state, placement checks/commands return renderer-free structured results, pathfinding/objective resolution are renderer-free seams, and current-loop scenario regressions are covered.
- Current Mechanics Reference: exact current costs, stats, wave formula, rewards, placement restrictions, and known simplifications are documented separately from broader design direction.
- Prototype OpenGameArt CC0 sprites for tile feel-testing: rock clutter, dug holes, turnip-box placeholder, Treasury chest, and Lair mushrooms.

This is intentionally small and still placeholder-heavy, but it has crossed an important line: the current hosted build can be opened on a phone, played as a complete save-free run, and reach the `run-won` ending. The job of the next phases is no longer to prove that a loop exists; it is to make that seven-lesson prologue legible, robust, and worth polishing before adding breadth.

## Current status snapshot — 2026-08-25

- **Playable:** yes. The public greybox at `https://simiono.com/overlord/` is a short disposable seven-lesson browser run with title/start, wave-complete planning, win/loss restart cards, compact touch controls, optional generated audio cues, and deterministic dogfood launch states.
- **Recently verified:** the live build has reached `run-won` on a real phone and the Door readability follow-up was cache-busted-smoked after deployment. The game is technically playable, but an extensive playtest found that the teaching arc is now the main blocker.
- **Core loop evidence:** deterministic playtest recipes now reach the wave-7 `run-won` ending through the staged tutorial wave plan. Older route-screen/final-hold dogfood launchers still open directly into late planning states for focused UI checks.
- **Main product risk:** first-player comprehension. The prototype introduces too many mechanics before players understand the previous one; players build wrong because Fighters, Thieves, Scouts, Inspectors, Doors, Lairs, Traps, Treasury, and Turnip Box motivation are not demonstrated one by one.
- **New design direction from playtest:** rebuild the early run as a guided prologue with smaller, stronger waves; introduce one mechanic per wave; keep Jan Janssen as the farmer/story center in title, wave, and ending copy; and treat any 100-wave ambition as a later chaptered pacing plan, not a flat extension of the current five-wave formula. See [Extensive playtest redesign notes](../playtest-notes/2026-08-25-extensive-playtest-redesign.md).
- **Main engineering risk:** `src/main.ts` still owns much of the Phaser scene wiring, but the important rules and UI copy are already moving into renderer-free seams with tests. Keep reducing scene pressure opportunistically, not through a large rewrite.
- Inspector v1: from wave 4 at Rumor 12+ with reachable evidence (room/trap/Guard Zone), one Inspector can replace a Fighter slot, file a Rumor +1 citation at evidence, then escape with paperwork for another Rumor +2 if not stopped. Playtest says this role needs explicit staged introduction before it is fair to expect players to counter it.
- **Not yet:** save/load, procedural generation, full room rectangles, custom final art, level editor, meta-progression, bosses/elites, a physical Jan Janssen unit, or a long 100-wave campaign. These remain deferred until the teaching prologue is clear.

## Development principle

Do not build the full game yet.

Build small loops that answer one question at a time. Commit each useful slice. If a mechanic does not improve spatial decision-making, delay it.

The stable target shape is documented in [Product Vision](../product-vision.md): Accidental Overlord should grow into a mobile-first, chaptered mission game first, with open-ended/survival and 100-wave chronicle modes deferred until the mission loop is proven. The concrete forward implementation sequence lives in [Mission Implementation Roadmap](../mission-implementation-roadmap.md). Chapter 1 now has six selectable greybox missions through **Known Nuisance**; the [Persistence Decision](../persistence-decision.md) keeps current builds save-free with all implemented missions directly selectable, [Challenge / Survival Spike](../challenge-survival-spike.md) captures `hold-20` as the first optional longer-mode shape, the [Chapter 1 readability dogfood](../playtest-notes/2026-09-05-chapter-1-readability-dogfood.md) Mission 1 start-identity/helper gap is fixed, and `hold-20` is now startable as a no-save Challenge with a tested 20-wave milestone contract plus real report probes that reach wave 20.

The phase lists below describe broader design milestones. Some bullets already have greybox v0 implementations in the Current state section; those still remain here when the full/polished version is not done yet.

## Phase 0: Greybox loop hardening — substantially landed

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

## Phase 1: The dungeon is the tower — substantially landed in greybox form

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

## Phase 2: Creature ecology — first greybox pass landed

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

## Phase 3: Hero parties and rumor pressure — first greybox pass landed

Goal: make enemies more interesting than hit points.

- Add hero roles: fighter, thief, torchbearer/scout, inspector.
- Add party objectives: loot the Turnip Box Heart, steal gold, inspect and escape.
- Add morale/flee behavior for at least one role.
- Make escaped heroes increase future greed/attention.
- Add wave intro text driven by party type.

Exit criteria:

- A wave can be dangerous even if it is not numerically larger.
- Escapes feel like interesting failures, not bugs.

## Phase 4: First polished vertical slice — playable greybox achieved, polish still active

Goal: make a shareable 5-minute browser game.

- Replace shape placeholders with low-poly-inspired sprite/tileset art.
- Add title screen and tutorial prompts.
- Add 5-wave scenario with ending text.
- Add save-free run loop with restart.
- Add sound effects if low effort.
- Publish via GitHub Pages.

Exit criteria:

- Someone can open a URL, play without explanation, and finish or lose a short run.

Current assessment: the hosted build can already finish or lose a short run and has been won on mobile, but "without explanation" is not fully proven. Late-wave guidance, compact planning, and first-time understanding remain the active polish target before calling this phase release-candidate quality.

## Phase 5: Playtest readability and release-candidate hardening

Goal: turn the current complete greybox into a build that a fresh player can understand well enough to evaluate without the developer narrating every step.

Recommended slices:

- Real-device late-wave dogfood: replay `?dogfood=route-screen` and `?dogfood=final-hold` on an actual phone and capture whether `Tile actions: RAT/GUARD`, `REARM`, `LAIR`, and `SEAL` are visible at the moment of need.
- Compact Planning-window polish: if the phone dogfood shows text density or coverage problems, adjust only the renderer-free planning/tile-action copy or collapse behavior needed to keep the playfield usable.
- First-run fresh-player pass: record where a new player hesitates before wave 1 and whether the title card plus initial HUD explain Jan Janssen, the Turnip Box misunderstanding, and first rat/dig actions.
- Run-summary readability: consider adding one concise terminal-card summary line only if playtest feedback says the win/loss card feels too empty or uninformative.
- RC evidence pass: run `npm run check`, local browser smoke, compact screenshot review, CI, public deploy marker checks, and one cache-busted live smoke before tagging a candidate.

Exit criteria:

- At least one real-device phone pass verifies the full loop or staged late-wave states without obvious overlapping controls or unreadable planning text.
- A fresh tester can describe the basic loop: dig, build rooms/traps/guards, place/attract defenders, inspect tile actions, start waves twice-confirmed, survive or lose by the Turnip Box.
- Known blockers are documented as blockers; non-blocking polish is triaged into later phases.
- The public build is CI-green, cache-busted-smoked, and linked from the README/docs.

## Phase 6: Strategic depth before new systems

Goal: deepen decisions inside the proven five-wave loop without adding a campaign or broad content sprawl.

Candidate slices:

- Room-shape consequence v1: extend connected Treasury/Lair footprints into one additional tested decision, still short of a full room editor.
- Door v0 landed: closed route valves cost Materials, block ordinary hero pathing, open when thieves or wave-4 veteran fighters pass through, close after waves, and show prep `Door risk` / `VET OPEN` readability cues through renderer-free tests.
- Placement correction polish: decide whether `SEAL`/`DOOR` need better previews, abandoned-wing handling, or remains a strict redundant-corridor tool.
- Trap/guard route readability: add only the smallest overlay/copy improvement needed to explain why a route screen works.
- Creature roster second pass: add at most one new creature behavior if it answers a specific layout question and fits existing Lair/Guard/attraction seams.
- Hero-role second pass: tune Inspector readability/counterplay or add an elite only after playtest evidence says the five-wave climax needs a different problem, not merely more enemies.

Exit criteria:

- Two different player-made layouts produce visibly different wave-4/wave-5 outcomes that can be explained from tile focus, planning copy, and the current mechanics reference.
- New rules live in content registries or renderer-free simulation/UI seams and are covered by deterministic tests.

## Phase 7: Persistence and shareability decision

Goal: decide whether the game should remain a disposable five-wave toy or grow into saveable dungeons.

Candidate slices:

- Persistence design spike landed in [Persistence Decision](../persistence-decision.md): Chapter 1 greybox builds stay save-free; future persistence, if approved, starts with completed mission ids only.
- RunState snapshot seam: if full dungeon persistence is approved later, add a pure versioned snapshot/restore contract before browser storage or Continue/New UI.
- Shareable seed/state spike: consider a lightweight encoded recipe or dogfood-state URL before full save files if the immediate need is sharing test scenarios.
- Continue/New/Abandon UX: only after the snapshot and storage seams exist, add player-facing resume controls with destructive-action confirmations.

Exit criteria:

- Either saves are explicitly deferred with rationale, or a tested renderer-free snapshot/storage seam exists before runtime UI wiring.
- Reload behavior is no longer ambiguous in player-facing docs.

## Phase 8: Art, sound, and presentation pass

Goal: replace enough placeholder presentation to make the game charming while preserving the readability that made the greybox work.

Candidate slices:

- Finalize the low-poly toybox art direction for one small asset family at a time.
- Replace temporary CC0 tile feel-test sprites with custom or generated project-owned assets once the gameplay surfaces stabilize.
- Add a tiny run-summary flourish or ending illustration only after the terminal card remains readable on phone.
- Decide whether generated audio cues are enough or whether licensed/owned sound assets are worth the maintenance.

Exit criteria:

- Visual upgrades do not hide path previews, tile actions, role labels, trap state, or Planning-window text.
- Asset provenance is documented and the build remains small enough for the public static page.

## Phase 9: Larger game expansion — explicitly post-vertical-slice

Goal: only after the short-loop vertical slice is readable and fun, decide whether Accidental Overlord wants to become a larger game.

Possible directions:

- Procedural dungeon starts or challenge seeds.
- Meta-progression or unlocks.
- Larger creature ecology and happiness/upkeep.
- Multiple entry points and broader hero party logic.
- Level editor or shareable dungeon challenges.
- Backend/cloud features.

Exit criteria:

- Expansion starts from playtest evidence and a fresh roadmap, not from leftover early brainstorming.
- The five-wave short run remains playable as a stable baseline while experiments happen elsewhere.

## Deferred until after vertical slice

- Procedural generation.
- Meta-progression.
- Large creature happiness simulation.
- Backend/cloud features.
- Full saved dungeons, unless Phase 7 explicitly approves a small persistence slice.
- Level editor.
- Fancy/custom asset pass beyond readability-first polish.
- Boss/elite roles and broader Bureaucrat systems until Phase 5 feedback says the five-wave climax needs them; Inspector v1 is already the current late-wave evidence specialist.

## Immediate next implementation candidates

The extensive 2026-08-25 playtest changed the priority, and [Product Vision](../product-vision.md) now fixes the target shape: mobile-first, mission/chapter-based, humor-as-tutorial, with survival/100-wave modes deferred. The active work is to turn the current seven-lesson prologue into the first mission and then grow chaptered levels from that seam. For exact slice order, files, and exit criteria, use the active [Mission Implementation Roadmap](../mission-implementation-roadmap.md).

1. **`hold-20` first exposed-challenge dogfood** — `hold-20` is now startable as a no-save Challenge with Rumor Recap cards, so the next work should be evidence-led: browser/phone play the exposed selector and recap cards, then fix any concrete density, readability, or late-wave guidance issue before adding save/resume or broader survival/100-wave systems.

Recently landed follow-ups:

- **`hold-20` Rumor Recap cards** — the existing every-five-wave Challenge milestone pauses now tell the 1–20 escalation as short story screens: what the world believes, what Jan thinks, and what maintenance problem comes next. This adds story delivery without cutscenes, dialogue trees, persistence, or a broader narrative system.
- **`hold-20` selector/runtime milestone presentation** — the challenge is startable through an explicitly labeled `START HOLD 20` affordance, uses mission-specific 20-wave runtime completion instead of the seven-wave prologue boundary, and presents milestone pauses after waves 5/10/15/20 without adding save/resume, daily seeds, leaderboards, meta-progression, bosses, or a 100-wave chronicle.
- **`hold-20` wave-16 finale-band tuning** — final-band pressure was reduced and late milestone maintenance added so the staged proof now reaches wave 20 with HP remaining. The neglected control still fails immediately; UI exposure remains deferred to selector/runtime presentation.
- **`hold-20` wave-8 tuning/readability** — tuning reduced the first maintenance band pressure and added named staged maintenance after waves 5–9. The proof reached the wave-15 milestone before failing on wave 16, setting up finale-band tuning.
- **`hold-20` real recipe proof/control** — the skipped scaffold became real report evidence: its initial staged all-tools proof reached wave 8 before the Turnip Box fell, and the neglected control failed immediately, setting up the targeted challenge-tuning slice.
- **`hold-20` recipe/report scaffold** — the deterministic report now has a planned Challenge section with success/control scaffold rows that are explicitly skipped while `hold-20` stays non-playable, preventing an empty table from being mistaken for a passed 20-wave run.
- **`hold-20` wave-plan contract** — `src/simulation/holdTwentyChallenge.ts` now defines exactly 20 deterministic waves, stage labels, every-five-wave milestones, terminal wave-20 copy, and no boss; the challenge remains planned/non-playable until recipes prove it.
- **`hold-20` registry placeholder** — the optional challenge now exists as planned mission/scenario data with `chapter: 'challenge'`, Chapter 1 all-tools assumptions, a 20-wave win target, no playable runtime state, and no title-card button yet.
- **Mission 1 start-identity/helper follow-up** — the prologue's first active banner and HUD tutorial now explicitly say `Mission 1: Root Cellar, Allegedly`, name the initial Dig/Rat/Wave loop, and stop Mission 6's compact build helper from promising future tool unlocks when every Chapter 1 tool is already visible.
- **Run-length/prologue reachability slice** — surviving wave 5 now continues into lesson waves 6 and 7; surviving wave 7 enters `run-won`, and deterministic playtest recipes/reporting use the same staged tutorial wave plan as Phaser.
- **Prologue wave contract v1** — `src/simulation/tutorialWavePlan.ts` now defines seven explicit teaching beats with small hero mixes, Jan/Turnip misunderstanding motivation copy, player lessons, and unlock hints; HUD previews and Phaser wave spawning use the staged prologue composition while post-prologue previews preserve the freeform Rumor/target planner.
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
- **Wave intro barks v1** — next-wave previews now include a short `Bark:` line driven by fighter/thief/scout/Inspector composition and reachable Treasury/trap/evidence pressure.
- **Escaped hero aftermath text** — thief/scout/fighter/Inspector escape events now carry role, stolen Loot, and Rumor delta, and the banner explains whether greed spread from stolen treasure, scouts mapped the trap floor, an Inspector reported zoning violations, or a low-morale fighter warned that the cellar fights back.
- **Tile overlay renderer seam** — path preview keys, prep-risk labels, and focused-tile highlight/coverage planning now come from `src/phaser/tileOverlayRenderer.ts`, leaving `src/main.ts` to do the actual Phaser drawing.
- **Input mode controller seam** — mode messages, touch active states, direct Treasury/Lair touch actions, mode-to-command mapping, and keyboard shortcut actions are tested outside `src/main.ts`.
- **Entity presentation seam** — hero/creature sprite, label, pulse, movement offset, and depth specs are tested in `src/phaser/entityPresentation.ts` while Phaser object lifecycles stay keyed through `SpriteRegistry`.
- **Morale/fleeing spike** — badly hurt fighters now have one scoped morale rule: they can flee toward the entry and raise Rumor if they escape.
- **Inspector evidence specialist** — Inspectors now appear from wave 4 when Rumor 12+ and reachable evidence exists, file immediate Rumor +1 citations at rooms/traps/Guard Zones, then escape for another Rumor +2 zoning-violation aftermath if not stopped.
- **Five-wave scenario contract** — `src/simulation/fiveWaveContract.ts` now locks the short-run pressure curve from setup through final hold and explicitly defers bosses/elites until late-wave readability says the run needs another climax.
- **Run-ending states v1** — wave 7 survival now enters a tested `run-won` phase with farmer-overlord ending copy, while Turnip Box destruction keeps a separate loss summary.
- **Title/start overlay v1** — the prototype opens with a tested premise/start card and terminal win/loss states show one-button restart cards.
- **Generated audio cues spike** — tiny WebAudio oscillator cues for dig, wave start, trap/disarm, steal, and endings are wired after the start card unlocks audio; no assets or licenses were added. A minimal `M` mute/unmute setting now appears in HUD copy.
- **Low-poly tile facet spike** — rock, dug earth, and Turnip Box tiles now get tested broad facet render plans and Phaser facet drawing while preserving path readability.
- **Solo dogfood/playtest harness** — `docs/playtest-report-template.md` and the first live dogfood note capture manual QA findings, while `src/simulation/playtestHarness.ts` adds deterministic wave-summary probes for undefended, first-wave recipe, and staged-layout baselines.
- **First-run HUD/modal declutter** — title/restart cards now hide background HUD/touch controls behind a stronger modal backdrop, and wave-0 prep HUD suppresses advanced risk/attraction/next-wave lines until the basic dig/rat loop has room to breathe.
- **Mission 3 greybox** — **Suspicious Floor Technology** is playable with a four-wave Fighter/Scout trap lesson, Spike Trap/Rearm foregrounded from the start, first-step HUD copy, post-wave rearm/Scout hints, and deterministic success/ignored-rearm report recipes.
- **Mission 4 greybox** — **Municipal Dungeon Rating** is playable with a four-wave Fighter/Inspector evidence lesson, first-step HUD copy, post-wave citation/escape hints, and deterministic guarded-intercept/escaped-paperwork report recipes.
- **Mission 5 greybox** — **Door With Aspirations** is playable with a four-wave Fighter/Thief Door lesson, route-safe Door placement foregrounded, first-step HUD copy, post-wave opener hints, and deterministic Door-delay/no-Door control report recipes.
- **Door lesson decision** — documented in [Door Lesson Decision](../door-lesson-decision.md): Doors stay as route-safe delay valves, not specialist blockers or magic walls. Mission 4 remains Inspector-first; Mission 5 can reuse existing Door/Seal mechanics without adding keys, locks, ownership, repair workers, breach squads, or reinforced-door tech trees.
- **Wave-2 survivability/balance pass** — rat base HP/damage was tuned through content data, the staged-defense upgrade now reinforces with Lair/trap/rat support, and the generated report includes trap-heavy and treasury-heavy comparison recipes. The previous wave-2 cliff now moves to wave 3.
- **Low-poly entity silhouettes** — fighters, thieves, scouts, rats, and goblins now use tested generated polygon silhouettes instead of all sharing circle markers; compact role labels remain above heroes.
- **Complete-loop dogfood note** — a docs-gated 2026-08-12 note combines live smoke of the polished build with deterministic five-wave staged-defense evidence and names recipe discoverability as the next UX risk.
- **Post-wave defense guidance v2** — completed-wave HUD text now turns the seven-lesson prologue into short in-game hints for waves 2-7: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork.
- **Post-wave micro-tutorial prompts v2** — the wave-complete HUD now follows each hint with concrete next actions (`Press` desktop keys or `Tap` compact labels) for the next lesson, so the staged prologue is less dependent on reading the dogfood report.
- **Compact wave-complete HUD density pass** — compact wave-complete keeps actionable `Hint:`/`Next prep:`, `Prep:`, and `Next wave:` lines while suppressing lower-priority `Attraction:` and `Bark:` diagnostics so phone-sized planning moments do not become a wall of text.
- **Compact touch guidance pass** — compact tutorials now use `Tap` prompts, `TRES` and `LAIR` are direct room actions, compact wave banners say `Tap WAVE`, and a synthetic touch-control route reaches wave 2.
- **Compact prep-risk trim** — compact prep risk now shortens Lair-bed detail to `Lair: used/open` copy while desktop keeps the full goblin/rat preference explanation.
- **Mobile command tray v1** — compact controls now group actions under `BUILD`, `MON`, and `INFO` tabs, with direct build chips for `DIG`/`SEAL`/`TRAP`/`GUARD`/`TRES`/`LAIR`, a `RAT` monster chip, and `PAN` under info so future actions do not keep expanding the bottom bar.
- **Contextual tile actions v0** — focused/tapped tiles now show a renderer-free `Tile actions:` summary that proposes only currently valid choices: `DIG` for adjacent rock, `SEAL` for redundant plain corridors, build/monster choices for affordable dug tiles, `REARM` for fired traps, and `INSPECT` for existing rooms/traps/guard zones.
- **Route-screen/final-hold dogfood launcher** — explicit `?dogfood=route-screen` and `?dogfood=final-hold` URLs now build deterministic staged wave-complete states from the same tested playtest recipe helpers, skip the title card, and open directly into late Planning-window checks for `RAT`/`GUARD`, `REARM`, and `LAIR` readability.
- **Seal corridor v0** — `V`/`SEAL` closes redundant plain dug corridors for 2 Materials during prep/wave-complete, refuses built/occupied tiles, and tests that heroes still have an entry-to-Turnip path after the closure.

Recommended next order:

1. **Real-device route-screen/final-hold dogfood** — on an actual phone, open `https://simiono.com/overlord/?v=<sha>&dogfood=route-screen` and `?dogfood=final-hold` to verify whether contextual `Tile actions:` plus the Planning window make `RAT`/`GUARD`, `REARM`, and `LAIR` prep legible before starting the next wave.
2. **Defer new roles/art until guidance feedback lands** — boss/elite roles, broader Bureaucrat systems, saved dungeons, and custom art should wait until the complete five-wave loop is discoverable enough.
