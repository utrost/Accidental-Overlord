> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Mission Implementation Roadmap

Current hardening status (2026-11-17): see the [P1 local validation record](../playtest-notes/2026-11-17-p1-local-validation.md) and [tracking backlog](https://github.com/utrost/Accidental-Overlord/issues/1). The P1 implementation is being tested locally; public release is deferred. The older slice narratives below are historical context and have not been reconciled into one active issue-linked roadmap yet.

Date: 2026-09-03

This roadmap translates the [Product Vision](../product-vision.md) into a concrete implementation sequence. The goal is to move Accidental Overlord from a complete seven-lesson greybox run into a **mobile-first chaptered mission game** without losing the renderer-free seams, deterministic tests, and readability discipline that already make the prototype maintainable.

The older [Next 20 Slices Roadmap](../next-20-slices.md) is now mostly implementation history for the first vertical-slice greybox. This document is the active forward roadmap for the mission/chapter pivot.

## Product target

Build missions first, not endlessness.

A mission is a small scenario contract with a title, premise, starting layout/resources, unlocked actions, planned waves/events, win/loss conditions, intro/ending copy, and one or two lessons. The current seven-lesson prologue should become **Mission 1: Root Cellar, Allegedly**.

## Guiding rules

- **Mission data owns structure.** Mission id, chapter, starting state, unlocks, waves, win/loss descriptors, and copy keys should live in typed data before UI screens depend on them.
- **Renderer-free first.** Add mission, unlock, chapter, and results behavior in pure simulation/UI view models before Phaser wiring.
- **One question per slice.** Each slice below answers one design or engineering question and should be small enough for a focused TDD commit.
- **Mobile-first command pressure.** If a mission does not need a command yet, keep it hidden or disabled. Do not grow the compact command tray early just because a mechanic exists in the codebase.
- **Humor teaches rules.** Mission intro/failure/success copy should explain what happened, why it matters mechanically, and why Jan Janssen finds this unfair.
- **No survival fork.** Any future challenge/survival mode should reuse the mission/scenario infrastructure. Do not create a parallel run system.
- **No physical Jan yet.** Jan remains story/UI presence until a dedicated design spike accepts a mechanical role.
- **Keep current behavior and planned behavior separate.** Current mechanics belong in current docs; planned mission breadth belongs here or product/design docs.

## Current baseline

The repository already has:

- a tested `GameState` and `createInitialGameState()` in `src/simulation/state.ts`;
- seven staged tutorial wave lessons in `src/simulation/tutorialWavePlan.ts`;
- tested win/loss ending view models;
- renderer-free command, placement, pathfinding, objective, wave-preview, tutorial, title, HUD, mobile-tray, and playtest-report seams;
- a public short-run prototype that can reach `run-won` after wave 7.

The next work should not add a new hero or monster first. It should add the mission layer that lets the current prologue become one named scenario, then use that layer to build Chapter 1.

## Phase A — Mission contract foundation

### Slice 01 — Mission type and registry seam

**Status:** Landed in `src/simulation/missions.ts` with a tested JSON-compatible registry for `root-cellar-allegedly`.

**Question:** Can the game describe a mission without involving Phaser?

**Player outcome:** None visible yet; this is the data seam that prevents mission logic from scattering through the scene.

**Implementation notes:**

- Add a typed mission contract with id, title, chapter, summary, target duration, starting layout key, starting resources, initial unlocked actions, wave plan kind, win/loss descriptors, and copy keys.
- Register `root-cellar-allegedly` as the only playable mission.
- Keep the contract JSON-compatible where practical, but use TypeScript string unions for safety.
- Do not add a mission-select UI in this slice.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missions.test.ts`
- `src/simulation/tutorialWavePlan.ts`
- `docs/content-registry.md`
- `docs/current-prototype.md`

**Exit criteria:** A test can look up `root-cellar-allegedly` and assert its title, chapter, initial resources, unlocks, wave plan reference, and win/loss descriptors.

### Slice 02 — Mission initial-state factory

**Status:** Landed in `createGameStateForMission('root-cellar-allegedly')`; it currently preserves the existing prologue baseline and applies mission starting resources only.

**Question:** Can a mission create the same starting run the prototype uses today?

**Player outcome:** Starting the game still feels identical, but the start is now mission-driven.

**Implementation notes:**

- Add a pure `createGameStateForMission(missionId)` or equivalent factory.
- Initially delegate to `createInitialGameState()` and then apply mission-specific resources/layout/unlocks only where needed.
- Preserve current starter corridor, Turnip Box HP, resources, phase, and empty hero/creature state.
- Add tests that compare the mission-created state against current expected baseline fields.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missions.test.ts`
- `src/simulation/state.ts`
- `src/gameLogic.ts`
- `docs/architecture.md`

**Exit criteria:** The prologue mission factory starts in `preparing`, wave `0`, with current resources/layout behavior preserved.

### Slice 03 — Active mission id in run state

**Status:** Landed as a narrow Phaser-facing run wrapper in `src/phaser/sceneState.ts`, not as a broad `GameState` field.

**Question:** Can runtime code know which mission produced the current run?

**Player outcome:** None visible yet; future copy, unlocks, results, and dogfood states can ask a single source of truth.

**Implementation notes:**

- Add `missionId` to `GameState` only if the code needs it at runtime; otherwise keep it in a small run/session wrapper. Prefer the narrowest shape that avoids passing globals through every view.
- Existing tests should make the chosen ownership explicit.
- Keep save/load concerns out of scope.

**Files likely touched:**

- `src/simulation/state.ts`
- `src/simulation/missions.ts`
- `src/simulation/updateSimulation.test.ts`
- `src/ui/hudView.ts`
- `docs/architecture.md`

**Exit criteria:** Any renderer-free view model that needs mission identity can receive it without importing Phaser or hardcoding the prologue.

### Slice 04 — Prologue wave plan adapter

**Status:** Landed in `createMissionWavePlan(...)`, and `src/main.ts` now uses the mission adapter instead of importing the tutorial plan directly.

**Question:** Can Mission 1 use the existing seven-lesson wave plan through the mission registry?

**Player outcome:** The current seven-lesson run remains unchanged, but its wave plan is no longer an implicit global prototype assumption.

**Implementation notes:**

- Add a function such as `createMissionWavePlan(mission, wave, state)` that calls `createTutorialWavePlan()` for `root-cellar-allegedly`.
- Preserve post-prologue/freeform behavior if current code has it after wave 7, but keep wave-7 `run-won` unchanged.
- Keep the existing tutorial lesson data in place until later slices decide whether it should move into mission content.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/tutorialWavePlan.ts`
- `src/simulation/tutorialWavePlan.test.ts`
- `src/ui/wavePreviewView.ts`
- `src/ui/wavePreviewView.test.ts`

**Exit criteria:** Tests prove Mission 1 waves 1–7 produce the same hero kinds and lesson concepts as the current tutorial plan.

## Phase B — Convert the running game to Mission 1

### Slice 05 — Phaser start path loads a mission

**Status:** Landed. `GameScene` hydrates its initial run fields from `createSceneRunStateForMission('root-cellar-allegedly')`, while dogfood launchers can still override the staged state afterward.

**Question:** Can the actual game scene start from the mission factory without visual regression?

**Player outcome:** No intended visible change; this is the point where the live prologue becomes a named mission under the hood.

**Implementation notes:**

- Replace direct initial-state creation in `src/main.ts` with the mission factory for `root-cellar-allegedly`.
- Keep reset behavior creating a new run of the same active mission.
- Keep title/start card behavior exactly as it is unless mission title copy is trivially injected.

**Files likely touched:**

- `src/main.ts`
- `src/simulation/missions.ts`
- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `docs/current-prototype.md`

**Exit criteria:** Existing tests pass and a browser smoke can start, reset, and reach the same initial playable state.

### Slice 06 — Dogfood launchers become mission scenarios

**Question:** Can deterministic dogfood starts identify both the mission and the staged state?

**Player outcome:** Late-wave phone QA URLs keep working while becoming less special-case.

**Implementation notes:**

- Update `?dogfood=route-screen` and `?dogfood=final-hold` builders to start from the mission factory.
- Add mission id to dogfood scenario metadata or labels where helpful.
- Preserve exact URLs and current staged behavior.

**Files likely touched:**

- `src/simulation/dogfoodScenarios.ts`
- `src/simulation/dogfoodScenarios.test.ts`
- `src/main.ts`
- `docs/browser-smoke-checklist.md`
- `docs/current-prototype.md`

**Exit criteria:** Existing dogfood tests still pass and both documented dogfood URL names remain valid.

### Slice 07 — Mission-aware run ending copy

**Status:** Landed for the renderer-free HUD ending and terminal restart card seams. Mission 2 now has selected-mission success/failure copy for Treasury-as-budget-and-bait, while the historical generic prologue fallback remains for non-mission/default calls.

**Question:** Can win/loss cards describe the mission result instead of a generic run ending?

**Player outcome:** The terminal card can say Jan survived the specific misunderstanding, not just that wave 7 ended.

**Implementation notes:**

- Keep `runEndingView` renderer-free.
- Pull mission success/failure copy keys or short copy from the mission registry.
- Do not create a campaign progress system yet.
- Include the Turnip Box loss route separately from success.

**Files likely touched:**

- `src/ui/runEndingView.ts`
- `src/ui/runEndingView.test.ts`
- `src/simulation/missions.ts`
- `src/main.ts`
- `docs/story.md`

**Exit criteria:** Tests cover Mission 1 success and Turnip Box failure copy with Jan/turnip-specific language.

### Slice 08 — Mission-aware title card

**Question:** Can the title/start card introduce the selected mission without becoming a menu?

**Player outcome:** The first screen frames the run as **Root Cellar, Allegedly** and gives one concrete first action.

**Implementation notes:**

- Add optional mission title/subtitle/briefing input to `createTitleView()`.
- Keep the same one-button start flow.
- Keep compact layout readable; no mission select yet.
- The title card can mention that this is the prologue mission.

**Files likely touched:**

- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/main.ts`
- `docs/current-prototype.md`

**Exit criteria:** The renderer-free title view has a tested Mission 1 variant and default/fallback copy still works.

## Phase C — Unlocks and mobile command pressure

### Slice 09 — Mission unlock model

**Status:** Landed in `resolveMissionUnlockedActions(...)` for Mission 1, including one-lesson-at-a-time unlock progression from tutorial wave data.

**Question:** Can available player actions be computed from mission/tutorial progress?

**Player outcome:** Early mobile controls stop advertising mechanics before the player has learned them.

**Implementation notes:**

- Define action ids for build, monster, info, wave, and reset controls.
- Add a pure function that returns available/locked actions for mission id plus wave/progress.
- Start with Mission 1: wave 0 exposes only the current required basics; later completed waves unlock Treasury, Lair, Trap, Door, and Inspector-related info when their lessons arrive.
- Decide whether locked actions are hidden or disabled per surface; for compact/mobile, prefer hiding until needed.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/ui/modeView.ts`
- `src/ui/modeView.test.ts`
- `src/ui/mobileCommandTrayView.test.ts`
- `src/ui/selectedTileActionsView.ts`

**Exit criteria:** Tests prove compact action lists shrink/expand according to Mission 1 progress.

### Slice 10 — Command tray uses mission unlocks

**Status:** Landed. `createMobileCommandTrayView(...)` and `createTouchControlView(...)` accept mission unlocks; `GameScene` threads current Mission 1 progress into the compact controls and blocks locked direct mode switches with a friendly message.

**Question:** Can compact controls show only mission-appropriate actions?

**Player outcome:** The first few screens are less intimidating on phone.

**Implementation notes:**

- Thread available action ids into `createMobileCommandTrayView()`.
- Keep desktop keyboard shortcuts allowed only if the action is available, or show a clear locked message if pressed early.
- Keep `WAVE`, `RESET`, and `INFO/PAN` available according to current safety rules.
- Avoid adding new CSS/layout unless button count changes expose a real overlap issue.

**Files likely touched:**

- `src/ui/modeView.ts`
- `src/ui/modeView.test.ts`
- `src/phaser/inputController.ts`
- `src/phaser/inputController.test.ts`
- `src/main.ts`
- `docs/ui-guidelines.md`

**Exit criteria:** Compact tray tests show `TRES`, `LAIR`, `TRAP`, and `DOOR` hidden before their mission lessons and visible afterward.

### Slice 11 — Placement commands respect locks

**Status:** Partly covered by the landed UI/controller gating: contextual tile actions are filtered by mission unlocks and direct mode changes are blocked. A pure command-seam guard can still be added later if mission unlock state moves deeper than the Phaser controller.

**Question:** Can early keyboard/touch shortcuts fail safely when a mission has not unlocked the mechanic?

**Player outcome:** A player cannot bypass the tutorial by pressing hidden desktop keys or old habit shortcuts.

**Implementation notes:**

- Add an unlock check before applying placement commands, preferably before resource mutation.
- Return a friendly, short locked message that points to the upcoming lesson.
- Keep tests renderer-free through command or placement seams.

**Files likely touched:**

- `src/simulation/commands.ts`
- `src/simulation/commands.test.ts`
- `src/ui/playerPlacementCommand.ts`
- `src/main.ts`
- `docs/current-mechanics-reference.md`

**Exit criteria:** Attempting locked `door`, `trap`, `treasury`, or `lair` placement before its unlock leaves state/resources unchanged and produces tested feedback.

### Slice 12 — Tutorial guidance reads unlock state

**Question:** Can post-wave guidance stop recommending actions that are not yet available?

**Player outcome:** The `Planning window` and HUD guidance match the actual buttons/keys on screen.

**Implementation notes:**

- Thread mission progress/unlocks into `microTutorialView`, `defenseGuidanceView`, or the narrowest current guidance seam.
- Remove duplicated assumptions about which wave teaches which action if the mission registry now owns them.
- Keep copy short and mission-specific.

**Files likely touched:**

- `src/ui/microTutorialView.ts`
- `src/ui/microTutorialView.test.ts`
- `src/ui/defenseGuidanceView.ts`
- `src/ui/postWaveDialogueView.ts`
- `src/simulation/missions.ts`

**Exit criteria:** Tests prove each Mission 1 completed-wave prompt references only actions that are either already unlocked or explicitly about to unlock.

## Phase D — Chapter 1 mission content scaffold

### Slice 13 — Chapter and mission-select data

**Status:** Landed, then expanded through Chapter 1. `missionDefinitions` now lists all six Chapter 1 missions in order and all six are selectable/playable greybox incidents.

**Question:** Can the game list missions and locked placeholders without starting them?

**Player outcome:** Future levels have a visible home, but only the prologue is playable at first.

**Implementation notes:**

- Add chapter metadata and mission availability status to the mission registry.
- Add locked placeholder definitions for Chapter 1 missions from the product vision: `visible-wealth-was-a-mistake`, `suspicious-floor-technology`, `municipal-dungeon-rating`, `door-with-aspirations`, and `known-nuisance`.
- Do not implement their gameplay yet.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missions.test.ts`
- `docs/story.md`
- `docs/product-vision.md`
- `docs/current-prototype.md`

**Exit criteria:** Tests can enumerate Chapter 1 missions in order and show only Mission 1 as playable.

### Slice 14 — Start screen / mission select v0

**Status:** Landed, then expanded to interaction v2. The title view accepts the Chapter 1 mission list, renders playable mission button descriptors for Mission 1, Mission 2, and Mission 3, keeps locked later incidents as copy-only rows, and Phaser can hydrate/start the clicked mission while wave planning reads `this.activeMissionId`.

**Question:** Can the player see the prologue as the first mission instead of being dropped directly into a run?

**Player outcome:** The start screen exposes `Start Prologue` plus locked later mission titles.

**Implementation notes:**

- Extend title/start UI just enough to show the current playable mission and locked placeholders.
- Keep one-click/tap start for Mission 1.
- Do not add save slots, profile progress, campaign persistence, or settings menus.

**Files likely touched:**

- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/main.ts`
- `src/style.css`
- `docs/current-prototype.md`

**Exit criteria:** Title view tests cover one playable mission, locked placeholders, and compact-readable labels.

### Slice 15 — Chapter 1 design contracts

**Status:** Landed in [Chapter 1 Mission Contracts](../chapter-1-mission-contracts.md), with a regression test ensuring every registered Chapter 1 mission has the required contract fields.

**Question:** Can each Chapter 1 mission state its lesson before code breadth begins?

**Player outcome:** None visible yet; this avoids adding missions as vague content dumps.

**Implementation notes:**

- Create a docs contract for each Chapter 1 mission: premise, lesson, starting resources/layout, unlocks, wave count, hero-role focus, win/loss text direction, and explicit non-goals.
- Keep implementation order independent: contracts can exist before playable missions.
- Make Mission 2 the smallest possible Treasury/Thief lesson, not a full economy redesign.

**Files likely touched:**

- `docs/chapter-1-mission-contracts.md`
- `docs/story.md`
- `docs/mechanics.md`
- `docs/mission-implementation-roadmap.md`
- `README.md`

**Exit criteria:** The docs define all six Chapter 1 mission contracts with one primary lesson each.

### Slice 16 — Mission 2 greybox: Visible Wealth Was A Mistake

**Status:** Landed as a renderer-free mission/playtest foundation, then given first-step player guidance. Mission 2 is now marked playable in the registry, has a four-wave Fighter/Thief incident plan, starts with Treasury budget and Treasury unlocked, and the deterministic playtest report includes guarded/undefended Treasury recipes. Its selected-start banner and HUD tutorial now explain Treasury as both budget and bait before wave 1.

**Question:** Can a short mission teach Treasury as both help and bait?

**Player outcome:** A new playable mission focuses on visible wealth, Thief behavior, and Rumor consequence.

**Implementation notes:**

- Use the mission registry to make Mission 2 playable only if manual selection is available; no persistent unlocks yet.
- Reuse existing Treasury/Thief mechanics.
- Start from a small layout/resources setup that forces one Treasury decision quickly.
- Keep wave count low, likely 3–4 waves.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/tutorialWavePlan.ts` or new `src/simulation/missionWavePlans.ts`
- `src/simulation/playtestHarness.ts`
- `src/simulation/playtestReport.test.ts`
- `docs/chapter-1-mission-contracts.md`
- `docs/player-guide.md`

**Exit criteria:** Deterministic mission test/report proves Mission 2 can be won and that a Thief can steal/escape if Treasury is undefended.

### Slice 17 — Mission-specific playtest reports

**Status:** Landed, then expanded by Mission 3. `src/simulation/playtestReport.ts` now attaches each recipe run to a mission definition and emits separate Mission 1, Mission 2, and Mission 3 Markdown sections. The report command is unchanged, and the generated report includes mission id/title, planned wave count, recipe count, per-wave resources, Turnip Box HP, defeated/escaped counts, and notable events.

**Question:** Can balance evidence be generated per mission rather than per global run?

**Player outcome:** None directly; mission tuning stops relying on one historical staged recipe.

**Implementation notes:**

- Add mission id to named playtest recipes and report headings.
- Preserve existing report command behavior.
- Include wave count, result phase, mission id/title, resources, Turnip HP, defeated/escaped counts, and notable role events.

**Files likely touched:**

- `src/simulation/playtestReport.ts`
- `src/simulation/playtestReport.test.ts`
- `src/simulation/playtestRecipes.ts`
- `scripts/generate-playtest-report.mjs`
- `docs/playtest-notes/latest-balance-report.md`

**Exit criteria:** `npm run playtest:report -- docs/playtest-notes/latest-balance-report.md` can output at least Mission 1, Mission 2, and Mission 3 recipe sections.

### Slice 18 — Mission 3 greybox: Suspicious Floor Technology

**Status:** Landed. Mission 3 is playable from mission select, starts with Spike Trap/Rearm/Rat/Dig/Wave unlocked, uses a four-wave Fighter/Scout plan, adds first-step Trap/Scout HUD guidance plus post-wave rearm/Scout hints, and the deterministic report covers both trap-and-rearm success and ignored-rearm control recipes.

**Question:** Can a mission teach Spike Traps and Scout counterplay without also teaching everything else?

**Player outcome:** A short mission centered on traps firing once, rearming, and Scouts disarming obvious danger.

**Implementation notes:**

- Reuse existing Trap/Scout mechanics.
- Keep Treasury optional or prebuilt only if needed to fund the lesson.
- Keep Doors and Inspectors unavailable.
- Add deterministic recipes for trap-heavy success and ignored-rearm failure.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missionWavePlans.ts`
- `src/simulation/scenarios.test.ts`
- `src/ui/microTutorialView.ts`
- `docs/chapter-1-mission-contracts.md`
- `docs/current-mechanics-reference.md`

**Exit criteria:** Mission 3 can be won with trap use, and tests prove Scouts interact with armed traps in the mission wave plan.

## Phase E — Door, Inspector, and finale readability

### Slice 19 — Door lesson design decision

**Status:** Landed in [Door Lesson Decision](../door-lesson-decision.md). Decision: Doors are route-safe delay valves, not specialist blockers or magic walls. Door teaching remains Mission 5; Mission 4 should teach Inspector/evidence first.

**Question:** Should Doors remain specialist blockers, become delay valves, or be hidden until later?

**Player outcome:** Door behavior becomes less misleading before the Door-focused mission lands.

**Implementation notes:**

- Write a short decision note comparing current Door behavior with the product vision's `delay/route valve` language.
- Use existing playtest evidence about dead ends and veteran fighters.
- Do not change code in the same slice unless the decision is a tiny copy/doc correction.

**Files likely touched:**

- `docs/door-design-decision.md`
- `docs/current-mechanics-reference.md`
- `docs/mission-implementation-roadmap.md`
- `docs/ui-guidelines.md`

**Exit criteria:** The repo says exactly what Doors mean for Mission 5 before implementation changes continue.

### Slice 20 — Mission 4 greybox: Municipal Dungeon Rating

**Status:** Landed. Mission 4 is playable from mission select, starts with Dig/Rat/Guard Zone/Spike Trap/Wave unlocked, uses a four-wave Fighter/Inspector plan, adds first-step Inspector/evidence HUD guidance plus post-wave citation/escape hints, and the deterministic report covers both guarded-intercept success and unguarded-paperwork escape control recipes.

**Question:** Can Inspectors be taught as evidence/escape pressure instead of surprise punishment?

**Player outcome:** A short mission makes paperwork pressure funny and fair.

**Implementation notes:**

- Reuse existing Inspector evidence behavior.
- Construct a small mission that deliberately creates evidence and then teaches how to intercept the Inspector before escape.
- Keep Doors out unless the prior Door decision says they are needed for route delay.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missionWavePlans.ts`
- `src/ui/wavePreviewView.ts`
- `src/ui/heroIntentView.ts`
- `docs/chapter-1-mission-contracts.md`
- `docs/inspector-bureaucrat-spike.md`

**Exit criteria:** Mission 4 preview, wave bark, and aftermath copy all explain filed evidence and escaped-paperwork Rumor.

### Slice 21 — Mission 5 greybox: Door With Aspirations

**Status:** Landed. Mission 5 is playable from mission select, starts with Dig/Seal/Door/Guard Zone/Rat/Wave unlocked, uses a four-wave Fighter/Thief/opener plan, adds first-step Door delay HUD guidance plus post-wave opener hints, keeps Door placement route-safe, and the deterministic report covers both Door-delay success and no-Door pressure control recipes.

**Question:** Can Doors teach delay/routing without creating unwinnable sealed-path confusion?

**Player outcome:** A short mission shows Doors as a tactical delay, not a magic wall.

**Implementation notes:**

- Implement any chosen Door behavior/copy changes from the Door decision.
- Keep all reachability guards intact.
- Add a test for a Door helping but not fully preventing a capable hero from progressing.
- Keep placement preview especially explicit on mobile.

**Files likely touched:**

- `src/simulation/placement.ts`
- `src/simulation/commands.ts`
- `src/ui/placementAffordanceView.ts`
- `src/ui/trapView.ts` or new `src/ui/doorView.ts`
- `src/simulation/missionWavePlans.ts`
- `docs/chapter-1-mission-contracts.md`

**Exit criteria:** Mission 5 can be won, Door placement has tested feedback, and no test fixture can close the only Turnip route.

### Slice 22 — Mission 6 finale: Known Nuisance

**Status:** Landed. Mission 6 is playable from mission select, starts with every Chapter 1 build/monster/wave action unlocked, uses a five-wave Fighter/Thief/Scout/Inspector finale plan, adds first-step finale HUD guidance plus post-wave combination hints, and the deterministic report covers both a combined-tools success and neglected-paperwork failure control recipe.

**Question:** Can Chapter 1 combine early roles into one readable final incident?

**Player outcome:** Chapter 1 ends with a small multi-role mission and a strong Jan punchline.

**Implementation notes:**

- Combine Fighter, Thief, Scout, Inspector, Treasury, Lair, Trap, Guard, and Door only after Missions 2–5 each taught their core lesson.
- Keep wave count and text density lower than survival mode.
- Add finale success/failure copy but no boss yet.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missionWavePlans.ts`
- `src/ui/runEndingView.ts`
- `src/simulation/playtestRecipes.ts`
- `docs/chapter-1-mission-contracts.md`
- `docs/story.md`

**Exit criteria:** Deterministic report shows one winning finale recipe and at least one understandable failure recipe.

## Phase F — Chapter UX, persistence decision, and challenge seed

### Slice 23 — Chapter completion state spike

**Status:** Landed in [Persistence Decision](../persistence-decision.md). Decision: defer save/progress persistence for Chapter 1 greybox builds; keep all implemented missions directly selectable for playtesting; if revisited, start with a versioned completed-mission-id record only, not saved dungeons.

**Question:** Does the game need persistence after Chapter 1 exists, and what is the smallest safe form?

**Player outcome:** Either the game remains intentionally session-only, or progress starts to survive reloads in a narrow tested way.

**Implementation notes:**

- Write the design before code: what progress means, whether mission unlocks require persistence, how reset/clear works, and what happens across deploys.
- If approved, add a versioned localStorage contract in a later slice, not here.
- If rejected, update docs to say all missions are selectable for playtest builds.

**Files likely touched:**

- `docs/persistence-decision.md`
- `docs/current-prototype.md`
- `docs/roadmap.md`
- `docs/ui-guidelines.md`

**Exit criteria:** A clear go/no-go decision exists before any save/progress code is written.

### Slice 24 — Mission-select progression v1

**Status:** Landed as save-free mission-select clarity. Because [Persistence Decision](../persistence-decision.md) deferred progress storage, the title card now explicitly says it is a no-progress playtest selector while keeping all implemented Chapter 1 missions directly startable.

**Question:** Can the start screen represent Chapter 1 progress without becoming a campaign system?

**Player outcome:** Players can choose or unlock Chapter 1 missions in a simple, understandable way.

**Implementation notes:**

- Persistence is deferred: keep all implemented missions selectable and mark future/unimplemented missions locked.
- If later persistence is approved, store only completed mission ids and schema version.
- Keep destructive reset/clear progress behind confirmation.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/main.ts`
- `docs/player-guide.md`
- `docs/current-prototype.md`

**Exit criteria:** Implemented missions can be started from the title screen and progress behavior matches the persistence decision.

### Slice 25 — Challenge/survival design spike

**Status:** Landed in [Challenge / Survival Spike](../challenge-survival-spike.md), then promoted through proof/tuning into a playable Challenge entry. Proposal: `hold-20` is the first optional challenge shape, still mission/scenario-shaped, with milestones every 5 waves and no daily seed, leaderboard, save/resume, procedural deck, or 100-wave chronicle yet. The registry now contains `hold-20` as `chapter: 'challenge'`, `status: 'playable'`, with a 20-wave win target and runtime Rumor Recap cards.

**Question:** What optional post-Chapter-1 mode can reuse missions without becoming 100 flat waves?

**Player outcome:** None yet; this contains survival ambition until missions prove the loop.

**Implementation notes:**

- Define one optional challenge shape: daily seed, hold-20, rats-only, inspectors-only, or survival cellar.
- Reuse the mission contract shape with procedural or generated wave/event references.
- Include milestone screens every 5–10 waves if considering longer runs.
- Do not implement runtime code unless Chapter 1 missions are playable and understandable.

**Files likely touched:**

- `docs/challenge-survival-spike.md`
- `docs/product-vision.md`
- `docs/mission-implementation-roadmap.md`
- `docs/roadmap.md`

**Exit criteria:** The repo has one concrete challenge/survival proposal and still explicitly rejects 100 manual button presses.

### Slice 26 — `hold-20` wave-plan contract

**Status:** Landed. `src/simulation/holdTwentyChallenge.ts` defines exactly 20 deterministic waves, stage labels for recap/maintenance/rumor/finale pressure, milestone breaks after waves 5/10/15/20, terminal wave-20 copy, and no boss. This contract now feeds the playable no-save Challenge runtime.

**Question:** Can a longer Chapter 1 challenge be specified as mission data before runtime survival UI exists?

**Player outcome:** None yet; the challenge remains hidden/non-playable, but future implementation has a tested wave and pacing contract.

**Implementation notes:**

- Add a renderer-free `hold-20` wave-plan/milestone helper instead of adding a separate survival runner.
- Assert exactly 20 waves and milestone breaks after waves 5, 10, 15, and 20.
- Keep `createGameStateForMission('hold-20')` returning `null` until deterministic success/control recipes prove the mode can be presented honestly; after Slice 31 it returns a normal challenge initial state.
- Do not add a title-card challenge button in this slice.

**Files likely touched:**

- `src/simulation/missions.ts`
- `src/simulation/missions.test.ts`
- `docs/challenge-survival-spike.md`
- `docs/roadmap.md`

**Exit criteria:** Tests prove the 20-wave/milestone contract exists and `hold-20` remains non-playable.

### Slice 27 — `hold-20` recipe/report scaffold

**Status:** Landed. Deterministic report generation now includes a planned Challenge section for `hold-20` with success/control scaffold rows, both skipped with an explicit planned/non-playable reason. It does not fake a passed 20-wave result.

**Question:** Can the repo represent a success recipe and a control/failure recipe for a 20-wave challenge without claiming it is playable yet?

**Player outcome:** None yet; testers and future code get a report shape that can prove or reject challenge readability before the mode is exposed.

**Implementation notes:**

- Add recipe ids for a future `hold-20` success path and at least one failure/control path.
- Extend playtest report grouping so challenge sections can be emitted separately from Chapter 1 missions.
- Keep recipe execution conservative; placeholders must not fake a passed 20-wave survival result.
- Keep `hold-20` status planned and the title-card challenge button absent.

**Files likely touched:**

- `src/simulation/playtestRecipes.ts`
- `src/simulation/playtestReport.ts`
- `src/simulation/playtestReport.test.ts`
- `docs/challenge-survival-spike.md`
- `docs/roadmap.md`

**Exit criteria:** The report has a tested challenge section shape and still does not advertise `hold-20` as startable.

### Slice 28 — `hold-20` real recipe proof/control

**Status:** Landed. The skipped scaffold is now real deterministic evidence: a staged all-tools proof uses the hidden challenge wave plan and reaches wave 8 before the Turnip Box falls, while the neglected control fails immediately. `hold-20` stays `planned` and hidden because the proof does not survive to wave 20 yet.

**Question:** Can one reasonable all-tools layout survive the 20-wave contract, and can one contrasting control fail for an understandable reason?

**Player outcome:** None until the evidence is green; after this slice, the team can decide whether a hidden Challenge button is honest enough to expose.

**Implementation notes:**

- Add the minimum state factory/test harness support needed to run `hold-20` without changing `status: planned` or the title card.
- Implement a real success recipe and a real failure/control recipe through existing command helpers.
- Require wave 20 `run-won` only for the success recipe if the tuning evidence supports it; otherwise land the earliest reproducible cliff as the finding and keep the challenge hidden.
- Keep save/resume and daily/leaderboard/meta systems out of scope.

**Files likely touched:**

- `src/simulation/playtestRecipes.ts`
- `src/simulation/playtestReport.ts`
- `src/simulation/playtestReport.test.ts`
- `src/simulation/playtestHarness.ts`
- `docs/playtest-notes/latest-balance-report.md`
- `docs/roadmap.md`

**Exit criteria:** The report contains actual `hold-20` wave rows for both recipes or an explicitly tested, named cliff that explains why the challenge remains hidden.

### Slice 29 — `hold-20` wave-8 tuning/readability

**Status:** Landed. Tuning reduced waves 8 and 9 from all-tools pileups into a gentler maintenance band, and the staged recipe added named milestone maintenance after waves 5–9. At this slice boundary the deterministic report reached the wave-15 milestone before failing on wave 16, with the neglected control still failing immediately.

**Question:** Was the wave-8 cliff a balance problem, a recipe maintenance problem, or evidence that `hold-20` is too long for the current no-save greybox? Current answer: mixed. The first cliff was mostly recipe/pressure ramp debt; after tuning, the remaining cliff is the wave-16 finale band.

**Player outcome:** None until a challenge button exists; the team now has a sharper next decision about whether the final five waves are viable without persistence.

**Implementation notes:**

- Started with RED assertions around the existing wave-8 cliff so the tuning change could not hide it.
- Preferred recipe/pressure tuning at named seams over increasing Turnip Box HP broadly.
- Kept `hold-20` `status: planned` and hidden at that boundary because wave-20 proof was still absent.
- Left save/resume, daily seeds, leaderboard, meta-progression, and playable challenge UI out of scope.

**Files likely touched:**

- `src/simulation/holdTwentyChallenge.ts`
- `src/simulation/playtestRecipes.ts`
- `src/simulation/playtestReport.test.ts`
- `src/simulation/playtestReport.ts`
- `docs/playtest-notes/latest-balance-report.md`
- `docs/challenge-survival-spike.md`
- `docs/roadmap.md`

**Exit criteria:** Met for this tuning slice: the report names the post-tuning wave-16 cliff and docs keep the challenge hidden.

### Slice 30 — `hold-20` wave-16 finale-band tuning

**Status:** Landed. Final-band pressure was reduced at waves 16–19, and the staged recipe now adds late-route traps/guard/rats after wave 15 plus rearm maintenance through wave 19. The deterministic report reaches wave 20 with HP remaining, while the neglected control still fails immediately. This provided the evidence needed for the later selector/runtime exposure slice.

**Question:** Is the wave-16 cliff a final-band balance problem, a missing late-run maintenance mechanic, or proof that the current no-save greybox should stop at 15 waves? Current answer: mixed but solvable. The final band needed less stacked pressure and a visible late-maintenance step; the 20-wave envelope is now plausible in deterministic evidence.

**Player outcome:** None until a challenge button exists; the team now has honest wave-20 evidence for the next selector/runtime presentation slice.

**Implementation notes:**

- Started with RED assertions around the current wave-16 cliff.
- Preferred named finale-band pressure/maintenance tuning over increasing Turnip Box HP broadly.
- Kept `hold-20` `status: planned` and hidden at this slice boundary even after wave-20 proof.
- Left save/resume, daily seeds, leaderboards, meta-progression, and 100-wave chronicle systems out of scope.

**Files likely touched:**

- `src/simulation/holdTwentyChallenge.ts`
- `src/simulation/playtestRecipes.ts`
- `src/simulation/playtestReport.test.ts`
- `src/simulation/playtestReport.ts`
- `docs/playtest-notes/latest-balance-report.md`
- `docs/challenge-survival-spike.md`
- `docs/roadmap.md`

**Exit criteria:** Met for this tuning slice: the report names wave-20 success, and docs keep the playable/hidden decision explicit.

### Slice 31 — `hold-20` selector/runtime milestone presentation

**Status:** Landed. Deterministic evidence proved the 20-wave envelope, so `hold-20` is now startable through an explicitly labeled `START HOLD 20` Challenge affordance. Runtime uses mission-specific win-wave options so the challenge no longer ends at the seven-wave prologue boundary, and `src/ui/challengeMilestoneView.ts` presents milestone pauses after waves 5/10/15/20 without adding save/resume or broader survival systems.

**Question:** Can `hold-20` be exposed as a small optional Challenge button without crowding the title card, confusing it with Chapter 1 progression, or implying save/resume/leaderboard systems that do not exist?

**Player outcome:** A player can deliberately start the proven 20-wave challenge and see the 5/10/15/20 milestone copy at the right moments, while still understanding that this is an optional no-save challenge.

**Implementation notes:**

- Start with RED title-view/mission-selector contracts that keep six Chapter 1 missions distinct from one optional Challenge entry.
- Add runtime milestone presentation from `holdTwentyMilestoneForCompletedWave(...)` without adding save/resume or a broader survival mode.
- Browser-smoke selector density before enabling any challenge button claim.
- Keep 100-wave chronicle, daily seeds, leaderboards, meta-progression, bosses, and Chapter 2 out of scope.

**Files likely touched:**

- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/simulation/missions.ts`
- `src/ui/runEndingView.ts` or the wave-complete/milestone presenter seam
- `src/main.ts` only for final Phaser wiring
- `docs/player-guide.md`
- `docs/current-prototype.md`
- `docs/roadmap.md`

**Exit criteria:** Met locally for this slice: `hold-20` is startable only through an explicitly labeled Challenge affordance, six Chapter 1 mission buttons remain distinct, milestone copy appears after waves 5/10/15/20, and docs do not imply persistence or broader survival systems.

### Slice 32 — `hold-20` Rumor Recap cards

**Status:** Landed. The existing every-five-wave Challenge milestone pauses now tell the 1–20 escalation as compact story-dialogue cards. Each card has three tested beats — what the world believes, what Jan thinks, and what the player should maintain next — so the challenge feels like a rising misunderstanding instead of twenty repeated `WAVE` presses.

**Question:** Can the `hold-20` story be told through safe-pause recap screens without adding dialogue trees, cutscenes, persistence, or a broader narrative system?

**Player outcome:** After waves 5/10/15/20, the player sees the world reclassify Jan's cellar from complaint to maintained hostile farm room to municipal file to official known nuisance, while the practical next-step text still teaches maintenance.

**Implementation notes:**

- Keep story delivery renderer-free in `src/ui/challengeMilestoneView.ts`.
- Reuse the already-wired Challenge milestone overlay rather than adding a second modal stack.
- Keep compact cards to three short body lines so phone layout remains viable.
- Keep broader story systems, dialogue history, unlocks, and persistence out of scope.

**Files touched:**

- `src/ui/challengeMilestoneView.ts`
- `src/ui/challengeMilestoneView.test.ts`
- `docs/story.md`
- `docs/current-prototype.md`
- `docs/challenge-survival-spike.md`
- `docs/architecture.md`
- `docs/roadmap.md`

**Exit criteria:** Rumor Recap cards appear for waves 5/10/15/20, compact copy stays bounded, full tests/build pass, and a browser smoke verifies a recap card does not crowd the phone-sized overlay.

## Suggested implementation order

1. Slices 01–04: mission data, mission factory, mission id ownership, wave plan adapter.
2. Slices 05–08: convert live prologue to Mission 1, keep dogfood launchers, make title/ending mission-aware.
3. Slices 09–12: mission unlocks, mobile command tray gating, locked placement feedback, guidance consistency.
4. Slices 13–15: chapter/mission-select data and Chapter 1 design contracts.
5. Slices 16–18: first new missions around Treasury/Thief and Trap/Scout, plus mission-aware playtest reports.
6. Slices 19–22: Door decision, Inspector lesson, Door lesson, Chapter 1 finale.
7. Slices 23–32: persistence decision, progression/select UX, optional challenge/survival spike, planned `hold-20` wave-contract staging, recipe/report scaffolding, real recipe proof/control, wave-8 tuning/readability, wave-16 finale-band tuning, challenge selector/runtime milestone presentation, and Rumor Recap cards.

If `src/main.ts` grows too much while wiring the start screen or mission selection, pause content work and extract the smallest additional renderer-free UI/presenter seam needed before continuing.

## Definition of done for each slice

- New behavior starts with a failing test where practical.
- Simulation and UI decisions live in renderer-free modules before Phaser wiring.
- Player-facing docs are updated when controls, rules, mission availability, or current behavior changes.
- `npm run check` passes.
- `git diff --check` passes before commit.
- Browser smoke covers start, reset, compact/mobile controls touched by the slice, and console errors.
- If public behavior changes are deployed, the live URL is cache-busted-smoked and the current hosted status docs are updated.

## Current concrete task

Continue from the next small post-challenge-exposure readability/playtest slice unless a newer decision changes priority.

Do not broaden `hold-20` into save/resume, daily seeds, leaderboards, or a 100-wave chronicle. The next work should be evidence-led: browser/phone play the no-save challenge, then fix selector density, recap-card readability, or late-wave guidance issues that the smoke/playtest actually exposes.
