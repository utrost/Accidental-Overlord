# Next 20 Slices Roadmap

Historical slice sequence; it is not an active parallel roadmap. Use the [active roadmap](roadmap.md) and [current prototype](current-prototype.md) for current implementation and evidence.
Date: 2026-08-09

This document turns the broad roadmap into roughly twenty small implementation slices. Each slice should be implemented as a focused TDD change, preferably one commit, with docs updated in the same commit when player-facing behavior changes.

## Guiding rules

- Keep the game a greybox until the loop is readable and strategically interesting.
- Prefer renderer-free simulation, placement, and UI view models first; Phaser should render and dispatch input, not own game rules.
- Every slice should answer one question about the game.
- Do not add content if the player cannot understand why it matters.
- Keep current behavior and planned behavior separate in docs.
- Before reporting a slice done, run `npm run check`, smoke the browser preview, and inspect the console.

## Phase A — Make the current loop trustworthy

### Slice 01 — Ability tuning playground

Status: landed. Rat `swarm-bite` and goblin `guard-ambush` tuning now live in `src/content/creatures.ts` and are covered by renderer-free scenario tests comparing isolated/supporting layouts.

**Question:** Do `SWARM` and `AMBUSH` bonuses change layout decisions enough to keep?

**Player outcome:** The player can see whether grouped rats and guarded goblins are meaningfully better than isolated defenders.

**Implementation notes:**

- Add scenario tests that compare isolated rats, paired rats, unguarded goblins, and guarded goblins against the same hero path.
- Keep tuning values in content/balance data, not scattered through simulation code.
- Document the chosen values and the reason they are still provisional.

**Files likely touched:**

- `src/content/creatures.ts`
- `src/simulation/updateSimulation.test.ts`
- `src/simulation/scenarios.test.ts`
- `docs/current-mechanics-reference.md`
- `docs/roadmap.md`

**Exit criteria:** Two simple fixture layouts show different combat outcomes because of ability positioning.

### Slice 02 — First-wave recipe validation

Status: landed. The player-guide starter recipe now has a renderer-free scenario regression that applies the recipe, runs wave 1 with scheduled spawn timing, defeats all planned fighters, and leaves the Turnip Box undamaged.

**Question:** Can a new player follow one obvious first-wave recipe and survive?

**Player outcome:** The first few clicks become a reliable learning path instead of a guessing exercise.

**Implementation notes:**

- Add an integration scenario for the documented first-wave recipe.
- If the recipe is brittle, tune starting Loot/Materials, first hero count, or first tutorial language.
- Keep tutorial copy short; avoid turning the HUD into a manual.

**Files likely touched:**

- `src/simulation/scenarios.test.ts`
- `src/ui/tutorialView.ts`
- `src/ui/tutorialView.test.ts`
- `docs/player-guide.md`
- `docs/current-mechanics-reference.md`

**Exit criteria:** The documented first-wave recipe is covered by a deterministic test and still passes after `npm run check`.

### Slice 03 — Browser interaction smoke checklist

Status: landed. `docs/browser-smoke-checklist.md` now defines the shared local/Alice manual smoke gate and `npm run check:docs` verifies that the checklist remains present and linked from contributor-facing docs.

**Question:** Which manual browser checks must every UI/readability slice pass?

**Player outcome:** Less chance that a green test suite hides broken clicking, focus, or HUD overlap.

**Implementation notes:**

- Create a lightweight manual smoke checklist for local and Alice preview.
- Include desktop keyboard, pointer hover, click/drag dig, mode changes, compact controls, and console inspection.
- Do not automate Playwright yet unless the checklist exposes repeatable regressions.

**Files likely touched:**

- `docs/development-guidelines.md`
- `docs/current-prototype.md`
- optionally `scripts/` if a tiny smoke helper is useful

**Exit criteria:** A contributor can follow one checklist and verify the live preview without remembering prior sessions.

### Slice 04 — Placement command cleanup

Status: landed. Player placement modes now map through `src/ui/playerPlacementCommand.ts` and `src/main.ts` has one `executePlayerPlacementCommand(...)` wrapper around `applyGameCommand(...)`; `npm run check:docs` guards the seam with `scripts/check-placement-command-seam.py`.

**Question:** Can all player build/dig/place actions go through the same command seam?

**Player outcome:** Placement results stay consistent between preview text, click results, and future undo/replay.

**Implementation notes:**

- Route any remaining scene-local placement mutation through `applyGameCommand` or a narrow command wrapper.
- Keep setup/test helpers allowed, but mark them as internal.
- Add tests for action result messages where the UI depends on them.

**Files likely touched:**

- `src/main.ts`
- `src/simulation/commands.ts`
- `src/simulation/commands.test.ts`
- `src/gameLogic.ts`
- `docs/code-quality-review.md`

**Exit criteria:** New player actions no longer require duplicating validation or resource mutation in `src/main.ts`.

## Phase B — Make rooms spatial, not decorative

### Slice 05 — Room-group inspection v1

Status: landed, then deepened. `src/simulation/roomGroups.ts` provides orthogonal connected-room groups; `src/ui/roomIdentityView.ts` now makes tile focus describe Treasury vaults and Lair burrows as one room with connected size, entrances, pressure/capacity, and bed occupancy rather than isolated floor paint.

**Question:** Can the player inspect connected Treasury/Lair groups as groups, not isolated tiles?

**Player outcome:** Connected rooms start to feel like footprints with readable effects.

**Implementation notes:**

- Add renderer-free room-group helpers for connected components.
- Show group size, current effect, and provisional future hint in tile focus.
- Do not implement rectangles yet.

**Files likely touched:**

- `src/simulation/roomGroups.ts`
- `src/simulation/roomGroups.test.ts`
- `src/ui/tileFocusView.ts`
- `src/ui/tileFocusView.test.ts`
- `docs/current-mechanics-reference.md`

**Exit criteria:** Hovering any connected Lair/Treasury tile explains the whole connected footprint.

### Slice 06 — Lair bed assignment readability

Status: landed. `src/ui/lairBedView.ts` now reports open/occupied Lair beds, guarded vs. unguarded open beds, and goblin-vs-rat preference; tile focus and prep labels use it.

**Question:** Can the player tell which Lair tiles support which creatures?

**Player outcome:** Passive arrivals and capacity feel less magical.

**Implementation notes:**

- Add a renderer-free view showing open/occupied Lair beds.
- Prefer labels/inspection text over new mechanics.
- Keep goblin preference for guarded Lair beds explicit.

**Files likely touched:**

- `src/simulation/monsterAttraction.ts`
- `src/simulation/monsterAttraction.test.ts`
- `src/ui/tileFocusView.ts`
- `src/ui/prepRiskView.ts`
- `docs/current-prototype.md`

**Exit criteria:** The HUD or tile focus can explain why a passive creature did or did not arrive.

### Slice 07 — Guard Zone capacity enforcement decision

Status: landed. Guard Zone capacity is now enforced for new rat assignments: covering open zones are used first, full covering zones reroute to the nearest open zone, and rats stay unguarded when every zone is full.

**Question:** Should Guard Zone capacity remain advisory or become enforced?

**Player outcome:** Guard assignments become either clearly loose or clearly rule-bound.

**Implementation notes:**

- Start with tests for current over-capacity behavior.
- Decide explicitly: enforce capacity now, or rename it as advisory coverage.
- If enforcing, rat placement should choose another zone or remain unguarded when full.

**Files likely touched:**

- `src/ui/guardZoneView.ts`
- `src/ui/guardZoneView.test.ts`
- `src/simulation/placement.ts`
- `src/simulation/placement.test.ts`
- `docs/current-mechanics-reference.md`

**Exit criteria:** The capacity rule is no longer half-communicated as future intent.

### Slice 08 — Room footprint v2 prototype

Status: landed. Connected Treasury footprints of at least two tiles now unlock +1 vault pressure at wave start, and Lair/Treasury placement previews explain isolated vs. connected footprint consequences before building.

**Question:** Does requiring small room footprints improve layout decisions?

**Player outcome:** Building a Lair/Treasury is a spatial commitment, not painting any single tile.

**Implementation notes:**

- Prototype one footprint rule, likely connected groups with minimum size before bonuses unlock.
- Do not add full drag rectangles or a room editor yet.
- Add placement affordance text that explains missing footprint requirements.

**Files likely touched:**

- `src/simulation/placement.ts`
- `src/simulation/roomGroups.ts`
- `src/ui/placementAffordanceView.ts`
- `src/ui/tileFocusView.ts`
- `docs/current-mechanics-reference.md`
- `docs/mechanics.md`

**Exit criteria:** A two- or three-tile room group creates a visibly different capacity/risk outcome than scattered single tiles.

## Phase C — Make waves tell better stories

### Slice 09 — Wave intro barks v1

Status: landed. `createWavePreviewView(...)` now produces a tested `Bark:` line from the same next-wave plan/reachable target pressure used by the numeric preview, and desktop/compact HUD lines show it before the detailed `Why:` line.

**Question:** Can the next wave tell the player why these heroes are coming?

**Player outcome:** Wave composition feels diegetic: thieves come for wealth, scouts come for traps, fighters come for the Turnip.

**Implementation notes:**

- Add renderer-free wave bark generation from wave plan and pressure reasons.
- Keep text short and comedic.
- Use existing preview data; do not duplicate wave logic.

**Files likely touched:**

- `src/ui/wavePreviewView.ts`
- `src/ui/wavePreviewView.test.ts`
- `src/ui/hudView.ts`
- `docs/story.md`
- `docs/current-prototype.md`

**Exit criteria:** Before pressing SPACE, the player sees one flavorful reason for the upcoming party.

### Slice 10 — Escaped hero aftermath text

Status: landed. `hero-escaped` events now carry hero kind, stolen Loot, and Rumor delta; `createEscapeAftermathView(...)` turns those pure events into tested thief/scout consequence messages that Phaser only displays.

**Question:** Do escapes feel like interesting failures instead of bugs?

**Player outcome:** When a thief/scout escapes, the player understands what future pressure changed.

**Implementation notes:**

- Convert escape aftermath messages into tested renderer-free event/HUD text.
- Include stolen Loot and Rumor delta where applicable.
- Keep Phaser only displaying the event.

**Files likely touched:**

- `src/simulation/updateSimulation.ts`
- `src/simulation/events.ts`
- `src/ui/heroIntentView.ts`
- `src/ui/hudView.ts`
- `docs/current-mechanics-reference.md`

**Exit criteria:** Escape messages state consequence and role-specific reason.

### Slice 11 — Morale/fleeing spike

Status: landed. Fighters now have one deterministic morale rule: if they survive damage at 2 HP or lower, they switch to escaping, show `FLEE`, and raise Rumor +1 if they make it back to the entry. No full morale meter was added.

**Question:** Does one simple morale rule add drama without simulation sprawl?

**Player outcome:** Some heroes flee, creating a different kind of danger if they escape.

**Implementation notes:**

- Start with one deterministic rule, e.g. thief/scout flee when injured below a threshold after completing objective, or fighter flees when alone and badly hurt.
- Add events and HUD text.
- Avoid full morale meters.

**Files likely touched:**

- `src/content/heroes.ts`
- `src/simulation/updateSimulation.ts`
- `src/simulation/updateSimulation.test.ts`
- `src/ui/heroIntentView.ts`
- `docs/mechanics.md`
- `docs/current-mechanics-reference.md`

**Exit criteria:** One tested flee condition creates a readable escape threat.

### Slice 12 — Inspector/Bureaucrat design-only spike

Status: landed. `docs/inspector-bureaucrat-spike.md` defines objective, spawn condition, consequence, and counterplay. The design recommendation was superseded after the five-wave loop became playable: Inspector v1 is now implemented as a late-wave evidence specialist that files Rumor +1 citations before escaping for another +2.

**Question:** Is the comic inspector role worth building soon?

**Player outcome:** None yet; this is a design containment slice.

**Implementation notes:**

- Write the role spec before code: objective, spawn condition, consequence, counterplay.
- Decide whether it belongs before or after the vertical slice.
- Keep it explicitly planned, not current.

**Files likely touched:**

- `docs/story.md`
- `docs/mechanics.md`
- `docs/roadmap.md`
- `docs/next-20-slices.md`

**Exit criteria:** The repo has a clear yes/no recommendation for implementing inspectors before the 5-wave slice.

## Phase D — Reduce `src/main.ts` pressure

### Slice 13 — Extract tile overlay renderer

Status: landed. `src/phaser/tileOverlayRenderer.ts` now creates a tested render plan for path preview keys, prep-risk tile labels, focused-tile highlights, and Guard Zone coverage while `src/main.ts` remains responsible for actual Phaser drawing.

**Question:** Can tile/room/trap/risk/focus drawing move out of `src/main.ts` without changing behavior?

**Player outcome:** No visible change; future visual slices become safer.

**Implementation notes:**

- Extract only Phaser drawing helpers and their small input data shapes.
- Do not move simulation logic into the renderer.
- Browser smoke before and after.

**Files likely touched:**

- `src/main.ts`
- `src/phaser/tileOverlayRenderer.ts`
- possibly `src/phaser/tileOverlayRenderer.test.ts` for pure geometry/input mapping
- `docs/architecture.md`
- `docs/code-quality-review.md`

**Exit criteria:** `src/main.ts` loses a meaningful chunk of drawing responsibility; visual output stays the same.

### Slice 14 — Extract input mode controller

Status: landed. Mode messages, the category-based mobile command tray, direct room action chips, touch-control active state, and mode-to-placement-command mapping now live in `src/ui/modeView.ts`; keyboard shortcut names map to tested actions in `src/phaser/inputController.ts`.

**Question:** Can keyboard/touch/pointer mode dispatch become testable without Phaser scene sprawl?

**Player outcome:** Fewer mode inconsistencies across desktop and compact controls.

**Implementation notes:**

- Extract mode labels, mode cycling, and selected command creation into renderer-free or thin Phaser-facing helpers.
- Keep actual pointer coordinate conversion in the scene unless a clean seam already exists.
- Add tests for direct Treasury/Lair touch controls and trap rearm/place command selection.

**Files likely touched:**

- `src/main.ts`
- `src/ui/modeView.ts`
- `src/ui/modeView.test.ts`
- `src/phaser/inputController.ts`
- `docs/architecture.md`

**Exit criteria:** Mode text and command selection are no longer nested conditionals inside `src/main.ts`.

### Slice 15 — Extract hero/creature presentation lifecycle

Status: landed. `src/phaser/entityPresentation.ts` now defines tested hero/creature sprite, label, pulse, movement offset, and depth specs while `SpriteRegistry` keeps Phaser objects keyed by entity id.

**Question:** Can entity sprite creation/destruction/tween reaction be isolated?

**Player outcome:** No rules change; smoother path for more creature/hero types.

**Implementation notes:**

- Keep `SpriteRegistry` as the base.
- Extract creation/update/destruction helpers for heroes, labels, and creatures.
- Do not change IDs or simulation state.

**Files likely touched:**

- `src/main.ts`
- `src/phaser/entityPresentation.ts`
- `src/phaser/spriteRegistry.ts`
- `src/phaser/spriteRegistry.test.ts`
- `docs/code-quality-review.md`

**Exit criteria:** Adding a new creature presentation no longer requires editing several distant chunks of `src/main.ts`.

## Phase E — Toward a five-wave vertical slice

### Slice 16 — Five-wave scenario contract

Status: landed. `src/simulation/fiveWaveContract.ts` and `docs/five-wave-scenario-contract.md` define the tested setup → first thief pressure → combined specialist pressure → climax pressure → final hold curve, with boss/elite deferred.

**Question:** What exactly is a complete short run?

**Player outcome:** The game has a target arc: start, escalation, climax, win/loss.

**Implementation notes:**

- Define the 5-wave composition and expected pressure curve in docs and tests.
- Keep it as a scenario contract before title/end screens.
- Include likely first boss/elite decision, even if deferred.

**Files likely touched:**

- `src/simulation/wavePlan.ts` or existing wave planning module
- `src/ui/wavePreviewView.test.ts`
- `src/simulation/scenarios.test.ts`
- `docs/roadmap.md`
- `docs/player-guide.md`

**Exit criteria:** A deterministic test can simulate or validate the planned 5-wave progression.

### Slice 17 — Run ending text v1

Status: superseded by the seven-lesson prologue reachability slice. The original implementation made wave 5 terminal; current `run-won` now fires after wave 7 while keeping the same renderer-free win/loss text seam and Turnip Box `game-over` separation.

**Question:** Can the game conclude a short run with the right tone?

**Player outcome:** Surviving the target wave produces a satisfying farmer/overlord punchline.

**Implementation notes:**

- Add a `run-won` or equivalent phase only if the 5-wave contract exists.
- Add renderer-free ending text for win and loss summaries.
- Keep restart simple.

**Files likely touched:**

- `src/simulation/state.ts`
- `src/simulation/updateSimulation.ts`
- `src/ui/hudView.ts`
- `src/ui/hudView.test.ts`
- `docs/story.md`
- `docs/current-mechanics-reference.md`

**Exit criteria:** The run can end in a tested win state without breaking current game-over behavior.

### Slice 18 — Title/start overlay v1

Status: landed. `src/ui/titleView.ts` provides tested start/restart card copy; the opening card now carries the task briefing and first rat-placement move with desktop/touch-specific labels. Phaser renders it as an initial modal that blocks map clicks until dismissed, and terminal `run-won`/`game-over` states show a restart card.

**Question:** Can someone open the URL and understand what kind of game this is before clicking?

**Player outcome:** The first impression has a title, premise, and one-button start/restart flow.

**Implementation notes:**

- Add a minimal overlay; do not build menus/settings.
- Reuse first-run intro copy rather than duplicate new lore.
- Make compact layout readable.

**Files likely touched:**

- `src/main.ts`
- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/style.css`
- `docs/current-prototype.md`

**Exit criteria:** Browser smoke shows a readable title/start state and clean transition into play.

### Slice 19 — Sound effects feasibility spike

Status: landed, then given a minimal settings pass. Decision is **go-generated-cues**: `src/phaser/audioPresenter.ts` maps tiny WebAudio oscillator cues for dig, wave start, trap/disarm, steal, and endings. Cues are muted until the title card is dismissed; no audio assets or licenses are added. The `M` key now toggles generated cues and the HUD reports `Audio: ON/OFF` through a tested renderer-free settings view.

**Question:** Can tiny audio cues improve readability without asset churn?

**Player outcome:** Key events such as dig, trap, steal, and wave start have optional feedback.

**Implementation notes:**

- Prefer generated/simple oscillator or very small CC0 effects.
- Keep the title-card user gesture for browser autoplay rules; use `M` for player mute/unmute rather than adding menus yet.
- Keep licensing documented.

**Files likely touched:**

- `src/phaser/audioPresenter.ts`
- `src/main.ts`
- `public/assets/` if CC0 audio is used
- `public/assets/oga/CREDITS.md` or new audio credits
- `docs/art-direction.md`

**Exit criteria:** A clear go/no-go decision, or four tiny licensed cues wired to existing events.

### Slice 20 — Low-poly art direction spike v1

Status: landed, then extended. `src/phaser/tileFacetRenderer.ts` defines tested rock/dug/Heart facet plans, and `src/phaser/entityPresentation.ts` now defines tested low-poly point plans for fighter, thief, scout, rat, and goblin silhouettes. Phaser draws broad low-poly-inspired tile planes and role shapes while preserving path/label readability. Final hand-authored sprites remain future art work.

**Question:** What is the cheapest visual upgrade that preserves readability?

**Player outcome:** The dungeon starts to look like Accidental Overlord, not generic greybox, without hiding mechanics.

**Implementation notes:**

- Replace or augment only one asset family first: rock/dug/heart, not everything.
- Keep procedural fallback.
- Browser-smoke readability at current zoom levels.

**Files likely touched:**

- `docs/low-poly-aesthetic.md`
- `docs/art-direction.md`
- `public/assets/`
- `src/main.ts` or asset registry if added first
- `public/assets/oga/CREDITS.md` or new credits file

**Exit criteria:** One small asset set proves the style direction and remains readable with HUD/path overlays.

## Phase F — Solo dogfood and post-playtest triage

### Slice 21 — Solo dogfood + playtest harness

Status: landed, then refreshed for the complete loop. The repo now has a reusable [Playtest Report Template](playtest-report-template.md), first [Live Dogfood Notes](playtest-notes/2026-08-10-live-dogfood.md), [Complete Loop Dogfood Notes](playtest-notes/2026-08-12-complete-loop-dogfood.md), and `src/simulation/playtestHarness.ts` with deterministic wave-summary probes for undefended, documented first-wave recipe, and staged-layout baselines.

**Question:** What can we learn before external playtesters are available?

**Player outcome:** The next improvements are driven by visible live-build issues and repeatable balance probes instead of new-feature guesses.

**Implementation notes:**

- Dogfood the live simiono.com build on desktop and compact/mobile.
- Record console, layout, first-action clarity, and obvious balance/readability issues.
- Add a short report template so later playtests are easy to collect.
- Add deterministic wave-summary helpers for comparing candidate recipes.
- Fix only blocking findings; otherwise leave nits as triage input.

**Files likely touched:**

- `docs/playtest-report-template.md`
- `docs/playtest-notes/*.md`
- `src/simulation/playtestHarness.ts`
- `src/simulation/playtestHarness.test.ts`
- `docs/roadmap.md`

**Exit criteria:** A live dogfood note exists, console/layout findings are captured, and `npm run check` covers the new balance probes.

### Slice 22 — First-run HUD/modal declutter

Status: landed. Title/restart cards now hide the background HUD and compact controls behind a stronger modal backdrop, the opening task/first-move copy has moved to the title card, and the initial wave-0 prep HUD omits advanced prep-risk, attraction, next-wave preview, and opening `Intro:`/first-rat `Tutorial:` paragraphs until after the player has entered the basic loop.

**Question:** Can first-run presentation stay readable without removing useful expert HUD lines later?

**Player outcome:** The first screen reads as premise and tutorial instead of a stack of counters, while later prep/wave-complete states still show planning pressure.

**Implementation notes:**

- Keep title-card modal treatment in `src/ui/titleView.ts` so copy/action/treatment remain tested.
- Keep the opening task and first rat-placement move on the title card rather than in the post-dismiss HUD.
- Hide background HUD/touch controls while title/restart cards are visible.
- Suppress only wave-0 advanced HUD lines and opening intro/tutorial paragraphs; keep economy/tutorial nudges after the player enters the loop and planning guidance after waves.
- Browser-smoke title, first dismiss, and second `SPACE` wave start.

**Files likely touched:**

- `src/ui/titleView.ts`
- `src/ui/titleView.test.ts`
- `src/ui/hudView.ts`
- `src/ui/hudView.test.ts`
- `src/main.ts`
- `docs/current-prototype.md`
- `docs/current-mechanics-reference.md`

**Exit criteria:** Title/restart cards no longer show competing HUD text behind them, and initial prep HUD keeps only core counters/current-action status before wave 1.

### Slice 23 — Playtest harness summary output

Status: landed. `src/simulation/playtestReport.ts` runs named recipes through the deterministic harness and formats a Markdown wave-summary table. `npm run playtest:report -- docs/playtest-notes/<file>.md` writes the report; the first checked-in output is [2026-08-11 Balance Report](playtest-notes/2026-08-11-balance-report.md).

**Question:** Can we compare balance envelopes before more human playtest notes exist?

**Player outcome:** Tuning decisions can target the first actual cliff instead of guessing about wave 5.

**Implementation notes:**

- Keep named recipes explicit and deterministic.
- Report wave, hero mix, result phase, Turnip Box HP, resources, defeated/escaped counts, rats lost, and notable events.
- Check one generated report into `docs/playtest-notes/` whenever the balance envelope changes intentionally.
- Treat generated output as evidence, not a pass/fail oracle.

**Files likely touched:**

- `src/simulation/playtestReport.ts`
- `src/simulation/playtestReport.test.ts`
- `src/simulation/playtestRecipes.ts`
- `scripts/generate-playtest-report.mjs`
- `package.json`
- `docs/playtest-notes/*.md`

**Exit criteria:** A command produces a Markdown report for named recipes, tests assert key report content, and the latest report is linked from the README.

### Slice 24 — Post-wave micro-tutorial prompts

Status: landed. `src/ui/microTutorialView.ts` now turns the seven-lesson prologue into concrete wave-complete planning steps for waves 1-6: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork. Desktop shows these in the HUD; compact/mobile routes them through `src/ui/postWaveDialogueView.ts` so the top status HUD does not become a wall of text. The compact planning dialogue is tappable/collapsible so phone players can reveal the play field, and the UI guidelines are captured in `docs/ui-guidelines.md`. Lifecycle buttons now follow the same commitment rule: `WAVE`/`SPACE` and in-progress `RESET`/`C` both require a second activation before side effects.

**Question:** Are the post-wave hints concrete enough to guide a tester without the dogfood report?

**Player outcome:** A player sees the next two or three build actions while still in the wave-complete planning moment.

**Implementation notes:**

- Keep the copy renderer-free and short enough for compact HUD smoke.
- Pull live costs from content/game definitions instead of hardcoding tutorial numbers.
- Treat this as guidance polish, not a full tutorial system.

**Files touched:**

- `src/ui/microTutorialView.ts`
- `src/ui/microTutorialView.test.ts`
- `src/ui/hudView.ts`
- `src/ui/hudView.test.ts`
- `docs/current-prototype.md`
- `docs/roadmap.md`

**Exit criteria:** Completed-wave HUD lines include a tested title plus actionable steps for waves 1-4.

## Suggested implementation order

1. Final-hold evidence is now in place: the staged recipe reaches `run-won` in the wave-5 report, while comparison recipes still fail earlier.
2. Post-wave micro-tutorial prompts now turn the staged route into concrete planning steps; compact/mobile renders them in a separate planning dialogue. Dogfood whether those steps are visible, understandable, and not too noisy before adding broader tutorial machinery.
3. Keep Inspector/Bureaucrat and boss/elite roles deferred until the complete five-wave loop has enough playtest feedback to prove another climax is needed.

The ordering intentionally alternates gameplay/readability with architecture cleanup. If `src/main.ts` becomes painful earlier, pull Slices 13–15 forward before adding more mechanics.

## Definition of done for each slice

- New or changed behavior has Vitest coverage at the renderer-free seam where possible.
- Player-facing docs are updated when controls, rules, or current behavior change.
- `npm run check` passes.
- `git diff --check` passes before commit.
- Local browser smoke shows no obvious HUD/canvas overlap and no console errors.
- If deployed, the live preview URL returns HTTP 200 and serves the new hashed asset.
