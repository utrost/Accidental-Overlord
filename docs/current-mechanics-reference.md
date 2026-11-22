# Current Mechanics Reference

Implemented local rules updated 2026-11-22. This is the current rulebook; [mechanics direction](mechanics.md) and [economy/combat design](economy-and-combat.md) contain future intentions. Stats/costs are owned by `src/content/`; behavioral contracts are tested without Phaser.

## Scenarios and completion

The optional [Rumor Economy rulebook](rumor-economy.md) specifies its 12/15/18-raid contracts, deliberate ordinary/Restless continuation up to 240, local checkpoints, authored expansion/events, nine upgrade tradeoffs and finite Fungus/Goose/Priest roles. The ordinary incident rules below remain their baseline; run modifiers are scoped to the optional mode.

The save-free selector exposes every implemented incident. The eight authored incident/challenge maps are deterministic, newly allocated on reset, and distinct. Rumor Economy adds two bounded authored chunk sockets to three baseline maps; it is not an unlimited procedural world. The original incidents use a 20×20 logical grid, entry `(0,0)`, and Turnip Box `(10,10)` with 20 HP. Existing baseline corridors remain; authored alcoves/bypasses differ by mission.

| Scenario | Waves | Starting Loot / Materials / Rumor | Starting tools beyond Dig, Rat, Wave | Layout |
|---|---:|---|---|---|
| Root Cellar, Allegedly | 7 | 18 / 0 / 0 | None; tools unlock after lessons | Original teaching spine |
| Visible Wealth Was A Mistake | 4 | 20 / 4 / 4 | Treasury | Vault alcove |
| Suspicious Floor Technology | 4 | 18 / 7 / 6 | Trap, Rearm | Trap-workshop alcove |
| Municipal Dungeon Rating | 4 | 18 / 8 / 11 | Trap, Guard Zone | Evidence neck |
| Door With Aspirations | 4 | 18 / 8 / 8 | Seal, Door, Guard Zone | Pre-dug redundant bypass |
| Known Nuisance | 5 | 24 / 12 / 14 | All Chapter 1 tools | Bait/habitat pockets |
| Hold Twenty, Unfortunately | 20 | 24 / 12 / 14 | All Chapter 1 tools | Maintenance pocket |
| Special Delivery, Unfortunately | 3 | 18 / 10 / 0 | All ordinary Chapter 1 tools | Two-crate branch with wet cells |
| Rumor Economy | Standard 12; short contracts 12/15/18; standard continuation to 240 | Standard 26 / 18 / 0; contract overrides in its rulebook | All Chapter 1 tools, Fungus and Goose | Seed selects an authored baseline plus two validated chunks; Split starts with east sector |

Prologue unlocks follow **completed** lessons: Treasury after wave 2, Lair/Guard after 3, Trap/Rearm after 4, Door/Seal after 5. A locked action is rejected at command execution even if stale UI somehow selects it. Focused mission tools remain intentionally limited; for example Mission 3 has no Treasury.

Survive the selected wave count with Box HP > 0 to win. Box HP <= 0 loses. Optional mastery goals never silently block victory or create persistent unlocks. [Mission contracts](chapter-1-mission-contracts.md) and [P2 decisions](p2-design-decisions.md) define those goals. Results show selected title, actual waves/target, HP, kills, defender losses, resources, and mastery.

## Phases and time

`preparing` → `wave-active` → `wave-complete` → another wave, or `run-won` / `game-over`. Terminal states reject build/wave actions until reset. Wave start and discarding an in-progress run require a second activation; changing mode or using audio/objectives/map actions cancels pending confirmation. A pending prompt stays visible through hover updates.

Browser and balance harness share fixed 1/60-second updates and 650 ms hero spawn cadence. Input timestamps advance preceding simulation time before mutation. Catch-up per rendered frame is bounded, remaining time is retained, and hidden-tab time is excluded on resume. A win/loss transition occurs once. All scheduled heroes must have spawned and all heroes must have left/died for a wave to finish; no premature victory reversal exists.

## Controls and map inspection

Desktop: D Dig; V Seal; B Door; R Rat; S Trap/rearm; G Guard Zone; T Treasury; L Lair; I Inspect; O Objectives; F View; E Combat time; N Unit roster; K Pause; P Pan; M mute/unmute; wheel or +/- zoom; SPACE confirm wave / pause active combat / reopen results; C confirm reset. U plants Fungus and J stations Goose in survival; MON → POSTS manages defenders. H is a debug spawn in original incidents only, excluded from legal player/balance evidence.

Compact groups: `BUILD` contains unlocked `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, `LAIR`; `MON` contains `RAT` and, in survival, `FUNGUS`, `GOOSE`, `POSTS`; `INFO` contains `LOOK`, `PAN`, `VIEW`, `TIME`, `UNITS`, `AUDIO` (displayed as MUTE/UNMUTE), `GOAL`. `WAVE` and `RESET` remain direct lifecycle tabs. Every action target is at least 44×44 pixels; narrow 320-pixel screens use a second action row. Touch construction commits on release or a clear single-finger drag; starting a pinch does not build or spend. Drag in PAN; pinch zooms, with two-finger pan. Expanded survival overview permits 0.15–1.8; original-map zoom range is 0.55–1.8; initial framing fits the authored floor/props up to compact/desktop zoom 0.85/0.95 (minimum 0.55).

Planning collapses without spending resources. Short landscape planning is a dismissible scrollable card. Dialogs/HUD/tray consume input before map commands. `LOOK` or I selects visible unit bodies or floor tiles without spending and shows live occupant HP and actual intent. Unit inspection expands touch targets to at least 44 screen pixels and prefers a visible body or the nearest expanded target. N / INFO → UNITS opens a bounded portrait roster with actual HP/intent and identity-based FIND; opening during combat pauses it. PLAN / UNITS → ROLE GUIDE explains all ten roles and mission locks with a sticky role index; it cannot recruit or unlock content. The objectives card and results expose battle reports with actual HP damage, support/spatial contributions, losses and charges; long cards have a persistent Back control. The objectives card distinguishes required survival from optional mastery and shows pressure reasons in preparation.

PLAN → CONSTRUCTION BLUEPRINT sketches ordered Dig/Lair/Treasury work during preparation and quotes it without spending. Commit revalidates the entire candidate and applies all work or none. Compact inspection expands live identity/HP/intent; any paid rearm has a separate confirmation. Tactical layers use role letters, crossed gap rings, territory brackets and distinct support circles/plus signs; the legend explains geometric territory versus open-path reach. Reports retain the latest 96 decisive events with simulation times, recorded locations and omission counts. [Full control/bounds contract](next-eight-improvements.md).

## Resources and construction

| Action | Cost | Result / restriction |
|---|---|---|
| Dig | 1 Loot | Adjacent rock → dug; +2 Materials, +1 Rumor |
| Seal | 2 Materials | Empty plain dug corridor → rock; prep only; preserve ordinary route |
| Door | 2 Materials | Closed Door on plain dug tile; preserve ordinary route even with every Door closed |
| Rat | 2 Loot | 8 HP defender; require available global capacity and unoccupied non-rock tile |
| Treasury | 4 Materials | Dug tile room; +1 wave-start Rumor per tile and visible bait |
| Lair | 3 Materials | Dug tile room; +1 global creature capacity per tile |
| Guard Zone | 2 Materials | Dug center; Manhattan radius 3, assigned capacity 1 |
| Spike Trap | 2 Materials | Dug tile; armed, 2 damage, 1 use |
| Rearm | 1 Material | Fired trap → 1 use; armed trap is not charged again |

Digging requires orthogonal adjacency to passable dungeon terrain. Room/trap/Guard layers can overlap each other once per layer. A Door excludes room/trap/Guard overlays **symmetrically**, regardless of order. Sealing requires no overlays or occupants. Door validation also protects active heroes' exit routes. Rejected edits spend nothing and record no lesson progress. No construction on rock except Dig; the Box cannot be sealed or built over with room/structure overlays.

Orthogonally connected same-type room tiles form a footprint. Each footprint of at least two Treasury tiles adds +1 extra wave-start Rumor. Each footprint of at least two Lair tiles adds +1 extra capacity. Thus total creature capacity is `2 + Lair tiles + connected Lair bonus` (the historical API calls it rat capacity, but it bounds all defender kinds, including optional support roles).

Treasury is not a periodic Loot generator. Loot comes from combat/rewards; Treasury provides bait/attraction and wave-start pressure. Rumor is never a direct payment. The optional quieter finale supply trade lowers it as a pressure consequence.

Special Delivery adds a second required 8-HP crate at `(2,7)` and three wet walking cells. Its three-wave parties, budgets, route validation, timing/stacking and required-objective rules are defined in the [authored incident contract](special-delivery.md). These additions apply only to that save-free incident. Original Chapter 1/Hold 20 behavior is unchanged. The separately scoped [second improvement contract](next-eight-improvements.md) adds optional seeded v4 gossip/projects and cosmetic/trace checkpoint fields.

## Guard assignment and attraction

Direct Rats and passive arrivals use the same assignment: an open covering Guard Zone first, otherwise nearest open zone (deterministic distance/row/column order), otherwise unguarded. Full zones cannot silently overfill. A guarded creature responds inside its assigned territory and returns home when no target remains; an unguarded defender still fights adjacent intruders.

Attraction score is `2 × Lair tiles + connected Lair bonus + Treasury tiles + Guard Zones`. Each full 4 points proposes a Rat. From completed wave 2, guarded Lair habitat plus sufficient Goblin interest can propose one Goblin first. Goblin interest is `3 × min(guarded Lair tiles, 1) + Treasury tiles + Guard Zones`, threshold 5. At most two creatures arrive per nonterminal completion, limited by total capacity and unoccupied Lair beds. Goblins require a guarded bed; Rats use remaining beds. Arrivals cost no Loot. Preview and execution claim the same available beds/assignments. No arrivals occur after win/loss.

Bed props show open/occupied state and update as creatures move. A bed is a current tile occupant indicator, not ownership or a save location.

## Parties, Rumor, and previews

All selectable missions have authored base rosters. First five incidents retain fixed parties regardless of Rumor. Known Nuisance waves 1–2 and Hold 20 waves 1–5 are also fixed teaching waves.

Later combined/challenge waves use **effective Rumor** = current Rumor + upcoming Treasury room pressure:

| Effective Rumor | Consequence |
|---|---|
| Below 40 | Authored base party |
| 40–79 | One extra Fighter |
| 80+ with reachable evidence | One extra Inspector instead of that extra Fighter |
| 80+ without reachable evidence | One extra Fighter |

The extra slot is capped at one at all Rumor values. Preview and scheduler resolve the same roster before applying room Rumor once. Risks/overlays use that selected mission plan, not the generic freeform planner. Counterplay: guard escape routes, avoid unnecessary digging/exposed wealth, and prepare for the visible extra visitor. There is no hidden health/reward multiplier.

For lower-level freeform tests only, `createWavePlan` uses separate generic wave/target thresholds. Those formulas do not describe selectable mission rosters. The old five-wave fixture reports are historical and are not current balance proofs.

Rumor increases through Dig (+1), Treasury wave-start pressure, combat defeats (+2), filed evidence (+1), escaping heroes (+1 normally, +2 Inspector), and an invalid no-route wave-start attempt (+1). Normal legal route edits prevent a no-route map.

## Hero roles and navigation

| Role | Spawn HP | Movement tiles/s | Attack / interval | Objective and consequence |
|---|---|---:|---|---|
| Fighter | 6 + wave | 1.65 | 1 / 0.8s | Box; surviving damage at <=2 HP triggers flee; escape +1 Rumor |
| Thief | 4 + wave | 1.65 | 1 / 0.8s | Nearest reachable Treasury; steal up to 3 Loot then exit; escape +1 Rumor |
| Scout | 4 + wave | 1.8 | 1 / 0.8s | Nearest reachable armed trap; disarm then exit; escape +1 Rumor |
| Inspector | 5 + wave | 1.45 | 1 / 0.9s | Nearest reachable evidence; immediate citation +1 Rumor, then exit for +2 more |

Evidence is a Treasury, Lair, Guard center, or trap tile. Specialists with no role-reachable objective fall back to the Box; they retarget after relevant route changes. A Scout whose target has fired treats it as mapped and leaves. Inspectors are implemented and can attack defenders; their fallback can threaten the Box. Fixed rosters can include specialists without targets, so absence of Treasury/traps does not remove an authored visitor.

Closed Doors block ordinary Fighters, Scouts, and Inspectors. Thieves and Fighters from wave 4 can open them on passage; open Doors are passable until automatically closing at wave completion. Door/Seal edits account for all existing closed Doors when preserving a permanent entry-to-Box route.

Pathfinding is orthogonal. Thieves prefer safer paths around armed traps; Scouts avoid non-target armed traps more strongly. Fighters use unweighted routes. Escaping heroes target entry; occupancy is soft, so moving units may share tiles.

## Defenders and combat

| Defender | HP | Base damage | Move cooldown | Attack cooldown | Passive ability |
|---|---:|---:|---:|---:|---|
| Rat | 8 | 3 | 0.45s | 0.7s | +1 Swarm Bite when supported by another nearby Rat |
| Goblin Stabber | 4 | 3 | 0.35s | 0.8s | +2 Guard Ambush in guarded territory |

Creatures update before heroes. Melee range is Manhattan <=1, including the same tile. Narrow tiles with at most two passable orthogonal neighbors allow one creature engager per tick; wider junctions allow two. Defenders move/attack on cooldown; guarded defenders return toward their assigned center. Other defenders can block a movement step. A failed move consumes no attack cooldown, so waiting in preparation does not periodically exhaust readiness. Blocked home routes show WAIT and inspection explains that the defender is holding ready. Heroes attack adjacent defenders before proceeding to their objective. No direct attack targeting or unit steering is implemented.

Trap entry triggers 2 damage and spends its use. Fired traps remain until manually rearmed; no free wave-start reset exists. Trap kills count in defeated stats but grant no immediate Loot/Rumor. Creature combat kills grant +3 Loot and +2 Rumor. Defender death increments the historical `ratsLost` counter for every defender kind, including optional support roles. Once a wave resolves, newly defeated heroes yield `max(1, newly defeated)` Loot and Materials, paid once.

Damage events drive bounded brief numbers/rings; damaged, engaged, or inspected units show health bars. Escapers have an exit marker, returning defenders a HOME cue, and deaths fade a small remnant. Reduced motion uses static poses and immediate tile movement, and cancels follow/shake. VIEW switches it immediately; the page choice survives mission/reset/import and reload returns to device preference. Short static/fading feedback remains. [Motion contract](motion-choice.md). Labels/shapes supplement faction colors.

## Maintenance and endings

PLAN → MAINTENANCE lists fired traps and wounded defenders. Confirming REARM ALL pays the exact effective per-trap price for all currently fired traps, between waves only. Mission locks, changed work/price, insufficient funds or a failed constituent command reject the whole batch without changes. The ordinary individual rearm commands and lesson credit are preserved; no automatic/free rearming or healing is added.

During active combat, WAVE / SPACE / K toggles pause. E / INFO → TIME pauses and offers 1× or 2× viewing; Back/Escape keeps pause. Pausing freezes the complete simulation while inspection, camera and existing legal paid commands remain usable. Both speeds retain fixed simulation ticks. Preparation uses normal time; accelerated combat stops at its phase boundary, clears pause and keeps the chosen combat speed until a new run/reset/restore. Playback is not checkpoint state. Terminal WAVE becomes RESULTS and SPACE reopens results. [Tactical control contract](tactical-cellar.md).

Nonterminal wave completion pays rewards, closes Doors, checks passive attraction once, and returns to planning. Hold 20 recaps after 5/10/15 return to maintenance; the ordinary wave confirmation follows separately. At the selected final wave, victory pays the terminal reward, skips attraction, and shows actual results. The wave-20 recap retains actual run statistics. Reset creates fresh simulation, progress, mode/focus/confirmation/intro state, and renderer lifetimes.

Generated WebAudio cues require a user gesture and can be muted with M or INFO. There are no imported audio assets. Human pacing, comprehension, and physical-phone ergonomics remain unmeasured in this pass; [study protocol](chapter-1-device-study.md).

## Later-mission supply choices

Before wave one of missions 4–6, PLAN/O offers one optional resource trade. Missions 4/5 exchange 4 Materials for 2 Loot or 2 Loot for 4 Materials. The finale supply cart costs 1 Loot for 4 Materials and +8 Rumor; quieter work trades 6 Materials for 2 Loot and −8 Rumor (minimum zero). Keeping stores, or taking no trade, preserves the original budget. One choice per run; execution rejects invalid, late or unaffordable trades without changes. [Tradeoffs, camera, planning and presentation](playability-pass.md).

## Final-eight additions

The [owning contract](final-eight-improvements.md) specifies exact preparation undo boundaries, optional trap module rules, directional Shieldbearer protection and bounded map assembly. Those optional rules use v5 content; old exports remain downloadable for their matching build. PLAN exposes undo; LOOK → DETAILS exposes paid trap replacement; setup exposes a free seed map preview. Role audio, idle routines, defeat props and citation paperwork are cosmetic, bounded and equivalent-readable without sound or full motion. READING / MOTION / AUDIO has a remembered cue-volume control independent of mute.
