# Architecture

The game uses Phaser 3 for browser input/presentation and plain TypeScript for rules. The 2D grid owns positions; isometric coordinates are a projection. This page describes the implementation updated on 2026-11-21. The [archived architecture](history/archived-2026-11-18-architecture.md) records earlier design sketches.

## Run ownership

`simulation/state.ts` defines `GameState`: grids, resources, entities, wave phase, counters, and lesson progress. `phaser/sceneState.ts` allocates one mission state plus scene-facing message/id metadata. `GameScene.state` is that object. `toSimulationState()` returns it by identity; there is no per-frame hydration or scalar copy-back. New mission/reset allocates a fresh run and fresh interaction state.

`supplyPlans.ts` owns optional one-run preparation trades and their phase/affordability checks. UI and legal playtest recipes invoke that same function; the chosen id belongs to the run and resets with it. `preparationPlan.ts` derives actual next-wave specialist routes, current coverage and construction/maintenance budget without predicting damage. `roomComposition.ts` consumes shared connected-room groups for deterministic focal/supporting props. `EntityMotion` owns bounded per-body pose transforms; damage metadata identifies the actual attacker without altering damage or cooldowns. `WorldTools` owns fixed map controls; camera follow is opt-in and yields to manual input. [Contracts and tradeoffs](playability-pass.md).

The scene separately owns UI interaction, the monotonic runtime clock, cameras, and audio. These are presentation/scheduling concerns, not duplicated game facts. `runInteraction.ts` owns mode, focus, confirmations, introduction history, and pointer-consumption state. Hero-id allocation lives only in the runtime clock; scene creature-id allocation is run-local metadata.

## Commands and simulation

`playerPlacementCommand.ts` converts a tool into a typed command. `applyUnlockedGameCommand` enforces mission unlocks at execution; `placement.ts` validates terrain, overlays, resources, capacity, and route safety before `commands.ts` mutates. Failed commands spend nothing and do not advance lesson progress. The shared symmetric overlay table excludes a Door from room/trap/Guard overlays in either placement order.

`runtime.ts` advances in fixed 1/60-second ticks, schedules configured 650 ms arrivals, and owns mission-aware victory thresholds. Render and input timestamps feed one clock. Bounded frame recovery retains remaining time; a command processes earlier elapsed ticks before mutation. Visibility resume rebases without simulating hidden-tab time. `updateSimulation.ts` resolves combat/movement, deaths/escapes, completion, rewards, passive attraction, and terminal events. Terminal transitions emit once and skip terminal attraction.

Events describe effects, including damage amount/location, movement, theft, citations, trap/door state, defeat, and completion. `lessonGoals.ts` counts successful player commands and actual events and derives required survival versus optional mastery. It changes no hidden victory condition. Chapter 1/Hold 20 progress is run-local; optional survival checkpoints include the applicable lesson counters.

## Scenario and navigation contracts

`missions.ts` owns the seven Chapter 1/challenge contracts and optional survival base definition; the seeded descriptor adds its contract/continuation rules. `scenarioLayouts.ts` dispatches each declared layout key to a fresh authored grid. `wavePlanning.ts` is shared by preview and execution, adding bounded `rumorPressure.ts` only after fixed teaching waves. `objectives.ts`, `entityRules.ts`, and `pathfinding.ts` share role-reachable routes. Door/Seal validation preserves an entry-to-Box path with every Door closed; active heroes cannot be stranded by new Doors.

`guardZoneAssignment.ts` is shared by direct and passive stationing. Previews claim arrival beds and assignments consistently with actual arrivals. Content stats and costs live in `src/content/`.

`roomGroups.ts` owns the single orthogonal, same-kind flood fill and the one-point bonus for each footprint of at least two tiles. Deterministic groups and sorted tile lists feed capacity, wave Rumor, attraction, construction messages, inspection, and nonmutating placement previews. A joining tile counts each neighboring group once. Joining already bonused groups retains one bonus for the resulting footprint; it does not add another bonus for every extension. Queries derive fresh results from the supplied grid, with no mutable cache or runtime import of `gameLogic.ts`. [#35 validation](playtest-notes/2026-11-18-room-group-consolidation.md) records the unchanged tuning and legal recipe transcripts.

## Presentation lifetimes

`DungeonRenderer` owns terrain, props, room boundaries, route/focus/territory layers, and live Lair-bed props. Terrain redraw destroys its previous tile objects; occupancy changes repaint only changed bed props. `EntityRenderer` owns hero/creature registries, role/activity labels, health bars, movement/idle tweens, and bounded transient effects. Mission load and scene shutdown clear all entities, labels, effects, and associated tweens. Dead and escaped units take distinct presentation paths.

`ruralArt.ts` owns deterministic native terrain/state drawings and the material/faction palette. `storybookAssets.ts` maps ten creature/intruder silhouettes to small checked-in RGBA exports from a shared frame manifest; eleven textures including the crate load directly and are reused across resets. Unmodified high-resolution originals stay outside public assets; the optional ImageMagick export script records exact source/export hashes. `CellarHud` owns resource cards, typography, and mission/status text in one container, with full panel bounds for input protection. Its renderer-free view reflects actual resources, wave parties, audio, capacity, and goals. No simulation module imports Phaser, DOM, or art. `ui/*View.ts` derives plain text/layout data from rules. `modalPresenter.ts` owns scrollable HTML dialogs and accessible focus; UI input is consumed before map input. `viewportLayout.ts` and `touchTrayLayout.ts` reserve a usable map viewport and minimum 44-pixel controls through resizing.

`interfaceTheme.ts` supplies shared canvas/HTML interface colors and font families. `InterfaceChrome` owns a single cached graphics layer for text-panel and button decoration, unregisters destroyed controls and tears down on scene shutdown. Input still uses the complete original text bounds. Planning sections are explicit view data, and modal variants select presentation without changing command or lifecycle rules. [Rural interface contracts](rural-interface.md).

The explicit `?art-benchmark=1` query selects a compact staged art fixture through `graphicsBenchmark.ts`. Its setup pays ordinary command costs and its wave controls use the normal Hold 20 scheduler. It is separate from the seven authored campaign/challenge layouts and from legal balance recipes. [Benchmark specification and provenance](illustrated-cellar-benchmark.md).

## Validation boundaries

Vitest covers rules, unlocks, timing equivalence, legal success/control recipes, goals, compatibility, and renderer-free UI contracts. `browser-smoke.py` tests real canvas/DOM controls, responsive layout, state identity, renderer cleanup, and a complete legal native Hold 20 transcript. Presentation fixtures are explicitly marked and do not establish balance. Reports include source revision and dirty status; retained artifact browser tests require that exact source identity.

Documentation gates check links/schema, not old prose or source-string counts. Release tools retain byte manifests and verify served content/cache/rollback locally. Physical-phone and fresh-player observation remains [#34](chapter-1-device-study.md). See [development guidelines](development-guidelines.md) for commands.

## Seeded run extension

`survivalRun.ts` allocates an optional versioned descriptor on the same owned state. Domain-separated keyed draws in `seededRandom.ts` feed pure party/offer planning; runtime commits the previewed party. `survivalUpgrades.ts` gates once-only milestone claims, and `effectiveRules.ts` supplies shared costs, HP, capacity, damage and pressure without mutating registries. `fungusTender.ts` and `territorialSupport.ts` own finite path-reachable support/control. The Phaser scene only presents input, range, choices and events. Existing mission definitions remain separate. [Run contract and tuning](rumor-economy.md).


`board.ts` adapts historical grids and exposes explicit survival dimensions, Box and entrances. `cellarExpansion.ts` validates an authored sector on a candidate state before atomically committing it. `worldEvents.ts` freezes bounded aftermath responses; the shared planner includes actual entrance/event composition. `defenderManagement.ts` owns preparation-only reposting/dismissal without healing or refunds. Survival navigation reserves entries and avoids occupied defender steps; legacy navigation remains unchanged.

`survivalCheckpoint.ts` serializes validated stable domain state and allocator counters. Restore is atomic, rejects unknown versions and creates a fresh clock, interaction state and renderer ownership. `persistence/survivalStore.ts` owns browser storage, one previous valid slot and in-memory failure recovery; no simulation module touches storage/DOM. Scrollable view models own export/import/expansion/management copy; the scene dispatches actions and rebuilds presentation after validated restore. See the [checkpoint contract](rumor-economy.md).


## Decisions, reports and optional pressure

`survivalContracts.ts` owns fixed optional scenario constraints. `villagePressure.ts` commits three-raid ordinances, fixed waiver prices and surplus-only levy queries; shared effective queries drive previews, initialization and combat. Ordinary continuation has no such effects. `battleReport.ts` aggregates actual events with bounded participants and recent samples; Box attackers are recorded at the damage site, spatial bonus damage excludes unused overkill, and Fungus emits network reach metadata at the actual healing site. Reports never feed combat decisions. Checkpoints validate their bounds and contract/ordinance consistency.

`ruralPersonality.ts` selects cosmetic notes with a separate stateless key. `milestoneArt.json` maps on-demand static card illustrations; those images never become entity textures. `modalPresenter.ts` owns native select/textarea fields, scrollable cards, a persistent Back toolbar and outside-focus keyboard isolation. Scene shortcuts ignore open HTML modals. Destroying a modal removes its document-level key guard.

## Tactical presentation and maintenance

`phaser/playbackClock.ts` adapts wall time to the existing fixed-step runtime. Normal viewing delegates to the original timestamp clock; pause consumes no simulation work and 2× combat stops at phase boundaries. Playback/lens state belongs to fresh run interaction state, outside checkpoints. Actor tweens and a separate procedural-motion clock follow viewing controls. `mapAnnotations.ts` places a bounded set of screen-size labels; the dungeon renderer reuses their text objects while the camera changes.

`simulation/maintenance.ts` quotes fired traps using effective prices and applies the ordinary unlocked rearm commands on a candidate state. It commits the complete batch atomically into the owned run identity, with ordinary lesson credit and no new tuning. Renderer-free tactical, maintenance and report views describe existing navigation, observations and costs. Native modal navigation exposes the tools above the long planning text. [Control contract](tactical-cellar.md).

`unitRosterView.ts` builds bounded portrait cards using the same entity-inspection helpers as the map. FIND resolves a unit ID against the current run instead of retaining a tile snapshot. Opening the roster shares the time card's active-combat pause; dismissing or focusing a unit preserves pause. Modal cards use native headings, health meters, images and buttons; no roster fields enter game state or checkpoints.

`roleGuideView.ts` is a reference view using shared content/effective queries and earned mission unlocks. Its portrait sections reuse modal layout without creating actors or textures. The modal's optional native section index lives in the sticky toolbar and scrolls to a role without invoking scene actions. The guide distinguishes live state, future party previews, passive arrivals and locked roles; all guide navigation uses the same inspection pause and invokes no gameplay commands. [Field-guide contract](field-guide.md).

The browser presentation preference defaults to device motion and remembers explicit overrides separately from run/checkpoint state. Renderer initialization applies the remembered setting before showing the map. `EntityRenderer.setReducedMotion` tears down its owned actors/tweens/effects and recreates current logical occupants with the same setting in `EntityMotion`; the scene cancels follow/shake on reduction. The choice preserves simulation pause/speed and does not automatically start follow. [Motion contract](motion-choice.md).


## Eight-improvement seams

`deliveryIncident.ts` owns optional scenario metadata and wet movement factors; mission/layout/objective registries opt in only Special Delivery. The existing validator preserves routes to both required targets. Runtime/battle reports expose separate crate damage without replacing Box state. No new checkpoint/content version is needed because seeded survival receives neither optional field.

`preparationPriorities.ts`, `partyView.ts`, `upgradeImpactView.ts` and `cellarPersonality.ts` derive read-only presentation from actual state. Candidate upgrade effects use the same effective rules, connected-room and Fungus reach helpers as combat. The party strip is one native scene-owned control; shutdown removes it. DungeonRenderer owns one bounded upgrade-mark layer, cleared on redraw/accepted choice/reset and destroyed with the other world layers. Preview selection is ephemeral interaction state, never a checkpoint claim. `inspectionExit.ts` provides consistent paused-map/resume labels; the scene preserves the shared playback clock and explicit speed controls. [Contracts](eight-cellar-improvements.md).


## Second eight-improvement seams

`constructionBlueprint.ts` runs ordinary unlocked commands sequentially on a cloned candidate, then compares a complete domain quote before atomically replacing fields in the owned state. `transactionSignature.ts` excludes scene messages and metadata. Blueprint commands/brushes, stable inspection identity, historical-location notes and tactical layer choice belong to fresh run interaction state. `CellarWorkflows` owns review tokens and new UI dispatch; its host adapter keeps scene rendering/lifecycle separate from pure transactions. One `MapActionBar` reuses the reserved party row and tears down on shutdown.

`contextualInspection.ts` shares the entity/tile inspection and mission gates, resolving IDs again for current occupants. `tacticalLayers.ts` shares Fungus/Goose open-path queries and Guard territory helpers; one persistent symbol layer above furnishings and below units paints bounded symbols without adding per-cell actors/textures. Dungeon annotations retain their bounded screen layout.

`battleReport.ts` retains a latest-96 decisive-event trace plus omission count, never a per-frame replay. `battleReportValidation.ts` bounds positions, ordering, IDs and ticks at restore. `cellarCharacters.ts` derives names from a separate stateless ID/seed namespace and reads latest-report personal figures. `cellarStories.ts` advances at most three two-beat cosmetic chains from successful commands and actual events. These strings/records never influence combat or gameplay draws.

`cellarProjects.ts` owns optional gossip and finite farm-restoration charges/eligibility/ending. The seeded planner returns the once-paid exact party for its target raid. Content v4 explicitly validates those commitments, farm progress and story/trace additions; v3 raw exports remain preserved rather than migrated. Original missions remain save-free. [Owning contract](next-eight-improvements.md).


## Guidance, workspace and preferences

`PlayerFlow` owns transient first-move/repair/dock coordination. `firstMoves.ts`, `placementRepair.ts`, `workspaceView.ts` and `continuationView.ts` derive renderer-free views. Repair shares the executor lock order, effective cost queries and the validator-owned permanent-route query. First moves use actual successful command/event/inspection hooks, with no domain/save fields. `WorkspacePresenter` owns one optional bounded sidebar with stable native actions; it shares the modal planning/inspection models.

`PreferenceStore` owns one bounded independently versioned presentation key. Device/default/explicit motion precedence, text scale and mute never enter checkpoints. The scene applies settings to fresh renderer initialization, DOM CSS reflow, HUD/tray geometry and viewport reservation; it removes its device listener and owned DOM panels at shutdown. The selector's seven-path SVG uses one already validated checkpoint projection; no second gameplay scene is created. [Owning contract](player-flow-improvements.md).

## Final-eight ownership

`preparationUndo.ts` owns 20 transient complete snapshots with domain-signature invalidation; the scene/workflow controllers record only accepted transactions and clear history at lifecycle boundaries. It does not serialize history or rewind the runtime clock. `trapModules.ts`, `shieldbearer.ts` and `mapChunks.ts` own optional v5 rules; placement/rearm/maintenance/previews use the same module costs. The checkpoint boundary validates modules, chunks, finite alarms and orthogonal shield facing and rejects earlier content. Exact editable terrain is stored.

`CueMixer` owns gesture startup, four voices, admission limits and node disconnection; preferences retain independent volume/mute. `entityPersonality.ts` supplies pure eligibility/reaction specs; EntityRenderer owns bounded preparation props, directional markers and defeat effects, all cleared on replacement. Citation forms use the evidence category recorded in the finite battle timeline, never current terrain. [Contract](final-eight-improvements.md), [current validation](playtest-notes/2026-11-22-final-eight.md).
