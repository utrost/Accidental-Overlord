> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Current Mechanics Reference

This is the rulebook for the playable greybox prototype. It documents the mechanics that exist in code today, not the larger design direction.

For design intent and possible future systems, see [Mechanics Direction](../mechanics.md) and [Economy and Combat Design](../economy-and-combat.md).

For a player-facing walkthrough, see [Player Guide](../player-guide.md).

## Map and coordinates

- The logical map is a 20×20 grid.
- Grid coordinates are `row, col`.
- Heroes enter at `0,0`.
- The Turnip Box is at `10,10`.
- The isometric view is only a rendering projection; pathfinding and simulation use the 2D grid.
- `src/simulation/pathfinding.ts` owns renderer-free grid pathfinding with injected bounds/passability and an optional movement-cost seam.
- Starter tiles form a known-good dug route from the entry to the Turnip Box.

## Phases

The prototype has five phases:

- `preparing` — player can dig, build, place Doors, place rats, place traps, and start a wave.
- `wave-active` — heroes spawn and the autonomous simulation resolves.
- `wave-complete` — wave has finished; starting the next wave is allowed.
- `run-won` — the active mission's planned waves have been survived; build/wave actions are locked until reset.
- `game-over` — the Turnip Box was destroyed; build actions are locked until reset.

## Starting state

- Loot: 18
- Materials: 0
- Rumor: 0
- Turnip Box HP: 20
- Wave: 0
- Base rat capacity: 2
- Rooms: none
- Guard Zones: none
- Traps: none
- Rats: none

## Player controls

Desktop:

- `D` — Dig mode.
- `V` — Seal mode; close redundant plain corridors for 2 Materials while preserving the hero route to the Turnip Box.
- `B` — Door mode; build closed route valves on redundant plain corridors for 2 Materials. Thieves and wave-4 veteran fighters can open them during waves.
- `R` — Rat placement mode.
- `S` — Spike Trap placement mode.
- `G` — Guard Zone mode.
- `T` — Treasury room mode.
- `L` — Lair room mode.
- `P` — Pan mode.
- Mouse wheel — zoom.
- `+` / `-` — zoom.
- `SPACE` — ask to start the next wave; press `SPACE` again to confirm before the wave actually starts.
- `SPACE` while title/start card is visible — dismisses the card and does not also start a wave.
- `H` — spawn one hero for quick testing.
- `C` — ask to discard the current no-save run; press `C` again to confirm while a run is in progress.

Mobile/compact uses a command tray:

- Top-level tabs: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`.
- `BUILD` opens direct action chips: `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, `LAIR`.
- `MON` opens the monster chip: `RAT`.
- `INFO` opens map navigation/inspection support: `PAN`.
- In prep and wave-complete phases, `WAVE` requires a second tap to confirm before starting the next wave.
- During in-progress runs, `RESET` requires a second tap to confirm before discarding the current no-save run.

The title/start card appears before play and blocks map clicks until dismissed. It includes the seven-lesson prologue task and the first rat-placement move, with touch labels in compact layouts and keyboard labels on desktop. It hides the background HUD/touch controls under a stronger modal backdrop, so first-run counters do not compete with the task briefing. After dismissal, the initial prep HUD does not repeat the opening `Intro:`/first-rat tutorial paragraphs. Its start action unlocks optional generated audio cues. Terminal `run-won` and `game-over` states show a restart card. After start, `M` toggles generated cues and the HUD reports `Audio: ON/OFF`. On compact/mobile wave-complete screens, the staged defense `Hint:`, `Next prep:` steps, `Prep:` risk/maintenance summary, and `Next wave:` summary render in a separate `Planning window` dialogue instead of the top status HUD. The planning dialogue is tappable: expanded copy shows `[tap to hide]`, and collapsed copy shows `Planning hidden — tap to show`.

Touch gestures:

- Drag in `PAN` mode to move the map.
- Pinch to zoom.
- Two-finger movement pans while pinching.

## Camera and rendering helpers

- Minimum zoom: 0.55.
- Maximum zoom: 1.8.
- Compact initial zoom: 0.72.
- Desktop initial zoom: 0.95.
- The HUD and touch controls use a UI camera so they remain pinned while the dungeon pans/zooms.
- The low-poly tile-art spike is renderer-plan based: `src/phaser/tileFacetRenderer.ts` adds broad shaded facets for rock, dug, and Turnip Box tiles while preserving procedural diamond fallbacks and path-overlay priority.
- HUD room/defense summary includes guarded vs. unguarded rat counts.
- During `preparing` and wave 0, the HUD can show a short story intro and contextual tutorial prompts for the first economy steps: the first hero broke into the root cellar, the farmer defended himself, more heroes are coming, starting Loot can buy rats directly, digging converts Loot into Materials, and later lessons unlock Guard Zones and Spike Traps. Locked tools cannot be executed before their unlock. Selected missions can replace that prologue prompt with focused first-step guidance: Mission 2 teaches reachable Treasury bait and rat coverage, Mission 3 teaches route Spike Traps, nearby rats, and rearming fired traps, Mission 4 teaches evidence targets plus Inspector exit interception, Mission 5 teaches route-safe Door delays plus capable Door openers, and Mission 6 teaches combining all Chapter 1 tools in a compact finale.
- During `preparing` and `wave-complete`, the HUD previews the next wave's total hero count and fighter/thief/scout/inspector composition.
- The next-wave preview reason shows next wave number, effective Rumor after Treasury wave-start pressure, reachable Treasury count, reachable armed trap count, and reachable evidence count.
- During `preparing` and `wave-complete`, the HUD also shows monster attraction and its Lair/Treasury/Guard factor breakdown.
- Seal mode closes redundant plain dug corridors for 2 Materials and refuses edits that would cut the hero route from entry to the Turnip Box. Door mode uses the same redundant-route guard, builds a closed route valve for 2 Materials, and shows `DOOR`/`OPEN` labels.
- During `run-won` and `game-over`, the HUD shows renderer-free ending text instead of next-wave prep; selected missions can supply mission-specific success/loss wording.
- During the title/start and terminal restart cards, `src/ui/titleView.ts` supplies tested overlay text while a responsive HTML presenter owns the scrollable modal card rendering.
- Blue path preview shows the current path from entry to Turnip Box when reachable.
- Orange path preview appears for thieves/scouts in escaping state, including thieves that found no Loot.
- Pointer focus draws a highlighted tile outline and shows banner hints for rock, corridor engagement limits on/off the current Turnip Box route, Treasury Loot risk, Guard Zone radius/capacity, rat Guard Zone assignment, and armed/fired Spike Trap danger. In Dig, Seal, Room, Trap, Guard, and Rat modes, pointer focus previews the selected action before placement, including exact build costs and contextual invalid-placement reasons such as missing Materials, wrong terrain, remote digging, occupied rooms/traps, blocked Turnip routes, or fired-trap rearm needs. The same focused/tapped tile also shows a `Tile actions:` summary with only valid contextual choices (`DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, `LAIR`, `RAT`, `REARM`, or `INSPECT`). Late post-wave route-screen/final-hold prompts now reference those `Tile actions:` labels directly so the planning text and tile inspection use the same language. Explicit `?dogfood=route-screen` and `?dogfood=final-hold` launch states exist only for focused late-wave dogfood and are generated from deterministic staged recipe helpers rather than persisted saves. Placement clicks may immediately replace the hint with the action result.
- Prep risk summary shows Treasury Loot at risk, armed/fired trap counts, Materials needed to fully rearm fired traps, Scout risk when the next wave can include Scouts, Inspector citation risk, and Door opening risk when the selected next wave includes a Thief or veteran Fighter.
- Prep/wave-complete overlays can label Treasury tiles as `RISK n`, fired traps as `REARM nM`, closed Doors as `CAN OPEN` when the actual upcoming roster includes Thieves or wave-4+ veteran Fighters, and armed traps as `PATH +` when specialists may treat them as route-cost tiles.
- Spike Trap markers display `ARMED` or `FIRED` labels so fired traps are not only communicated by dimming.
- Hero markers display compact role labels: `F` fighter, `T` thief, `S` scout, `I` inspector.

## Resources

### Loot

Current uses:

- Digging costs Loot.
- Rats cost Loot.

Current sources:

- Defeating heroes in rat combat grants immediate Loot.
- Wave aftermath grants Loot.

### Materials

Current uses:

- Treasury tiles cost Materials.
- Lair tiles cost Materials.
- Guard Zones cost Materials.
- Spike Traps cost Materials to build.
- Sealing redundant plain corridors costs Materials.
- Building Doors on redundant plain corridors costs Materials.
- Fired Spike Traps cost Materials to manually rearm in Trap mode.

Current sources:

- Digging rock creates Materials.
- Wave aftermath grants Materials.

### Rumor

Rumor is pressure, not spendable currency.

Current sources:

- Digging increases Rumor.
- Treasury tiles add base Rumor at wave start; connected Treasury footprints add a small extra vault pressure bonus.
- Defeating heroes with rats increases Rumor.
- Thieves escaping from the entry after visiting Treasury increase Rumor by their content-defined escape Rumor value, even if they found no Loot.
- Scouts escaping from the entry after disarming a Spike Trap increase Rumor by their content-defined escape Rumor value.
- Inspectors escaping from the entry after inspecting built evidence increase Rumor by their content-defined escape Rumor value.
- Trying to start a wave with no route to the Turnip Box increases Rumor.
- Specialists choose a role-reachable objective or fall back to the Turnip Box; they retarget if a Door makes their assigned objective unreachable.

Current mission effect: selectable missions and Hold 20 have fixed authored parties. Rumor does not change those rosters. The following thresholds apply only to the freeform planner used in lower-level tests:

- Higher Rumor increases future hero counts at one extra hero per 15 Rumor, capped by the global wave maximum.
- Higher Rumor can add extra thieves/scouts when the dungeon has multiple matching reachable Treasury/trap targets, and can add one late Inspector when reachable evidence exists.
- Scout pressure is deliberately capped to one Scout through wave 3; double-Scout pressure can start from wave 4 at 15+ Rumor.

## Tile rules

Placement checks for digging, rooms, Guard Zones, Spike Traps, trap rearming, and rats are centralized in `src/simulation/placement.ts`. Current placement mutations go through `src/simulation/commands.ts`, and player modes are mapped to those commands by `src/ui/playerPlacementCommand.ts` so preview/click messages share the same command vocabulary.

### Rock

- Blocks movement.
- Can be dug only when orthogonally adjacent to existing passable dungeon terrain: a dug corridor, a room tile, or the Turnip Box tile.

### Dug earth

- Passable.
- Can receive rooms, Guard Zones, Spike Traps, Doors, and rats.
- Plain corridor tiles with no room, trap, Door, Guard Zone, rat, or hero can be sealed back into rock during prep/wave-complete for 2 Materials, but only if the hero entry still has a path to the Turnip Box afterward.
- Plain corridor tiles that are not part of the only non-Door route can receive a Door for 2 Materials.

### Turnip Box tile

- Passable.
- The main fighter objective.
- If reduced to 0 HP, the game enters `game-over`.

## Digging

Digging a rock tile:

- requires orthogonal adjacency to existing passable dungeon terrain: dug corridor, room tile, or Turnip Box tile
- costs 1 Loot
- grants 2 Materials
- adds 1 Rumor
- changes that tile from `rock` to `dug`

Digging fails if:

- the target is outside the map
- the target is not rock
- the target is not orthogonally adjacent to an existing corridor, room, or the Turnip Box
- the player has no Loot, unless the call is an internal free dig used by tests/setup

## Sealing corridors

Sealing a dug corridor tile:

- is allowed only during `preparing` or `wave-complete`
- costs 2 Materials
- changes a plain dug corridor tile back to `rock`
- does not refund Loot or reduce Rumor
- is refused if the hero entry would no longer have a path to the Turnip Box afterward

Sealing fails if:

- the target is outside the map
- the target is rock or the Turnip Box
- the tile has a room, Spike Trap, Guard Zone, stationed creature, or active hero
- Materials are insufficient
- the tile is part of the only current Turnip route
- the wave is active or the run is already won/lost


## Doors

Doors are route valves, not permanent walls.

Building a Door:

- is allowed on plain dug corridors during buildable phases
- costs 2 Materials
- starts closed
- refuses occupied/built tiles and any tile that would leave the entry-to-Turnip route dependent on a closed Door

Closed Doors:

- block early Fighters, Scouts, and Inspectors for pathfinding
- can be crossed by Thieves and by veteran Fighters from wave 4 onward
- switch to `open` when an eligible opener steps through them

Open Doors:

- are passable to everyone
- close automatically when the wave completes
- display as `OPEN` until the end-of-wave reset

## Rooms

Rooms are currently single-tile overlays on dug tiles. There are no room rectangles or room HP yet. Orthogonally connected room footprints now matter in two narrow prototype cases: connected Treasury footprints add a small wave-start pressure bonus, and connected Lair footprints add a small capacity bonus.

Current overlay stacking rule:

- The terrain, room, Guard Zone, trap, and entity layers are separate.
- Room placement only blocks another room.
- Guard Zone placement only blocks another Guard Zone.
- Trap placement only blocks another trap.
- Rat placement only blocks another rat and rock.
- As a result, a dug tile can currently combine overlays such as room + trap + Guard Zone + rat unless one specific placement rule blocks it. This is greybox behavior, not final room/occupancy design.

Room placement fails if:

- the target is outside the map
- the target is not dug
- the tile already has a room
- Materials are insufficient

### Treasury

- Build cost: 4 Materials.
- Placement: dug tile only.
- Wave-start effect: +1 base Rumor per Treasury tile.
- Connected footprint effect: each orthogonally connected Treasury footprint of at least two tiles adds +1 additional vault pressure at wave start.
- Placement success message, placement affordance text, and pointer focus: report the connected Treasury footprint size, base Rumor, connected-vault bonus when unlocked, and current Loot at risk.
- Thief effect: enables thieves in later waves and gives thieves an alternate objective.
- Thief targeting: thieves choose the nearest reachable Treasury tile by actual path length from the entry.
- If no reachable Treasury exists for a thief, the thief falls back to the Turnip Box objective.

### Lair

- Build cost: 3 Materials.
- Placement: dug tile only.
- Effect: +1 rat capacity per Lair tile.
- Connected footprint effect: each orthogonally connected Lair footprint of at least two tiles adds +1 rat capacity.
- Pointer focus: reports the inspected Lair footprint size, local rat-capacity contribution, connected-footprint bonus, current total rat capacity, and bed status (`occupied`, `open guarded`, or `open unguarded`).
- Prep labels: occupied Lair beds show the occupant kind (`RAT BED`/`GOB BED`), open guarded beds show `GOB BED`, and open unguarded beds show `BED`.
- Current rat capacity formula: `2 + Lair tile count + connected Lair footprint bonus`.
- Monster-attraction effect: Lairs are habitat. At wave completion, attraction can passively bring rats to Lair tiles if capacity is open.

## Monster attraction

Monster attraction is the first passive creature-growth mechanic. It exists so the player can build a dungeon that draws defenders over time instead of only buying rats directly. Monster roster v1 keeps the visible total attraction score, but arrivals are chosen from a small deterministic profile instead of always becoming rats.

Current visible attraction score:

```text
attraction = Lair tiles × 2 + connected Lair footprint bonus + Treasury tiles + Guard Zones
```

Wave-completion arrival rules:

- Checked only when a wave completes.
- Each full 4 general attraction can bring one rat.
- From wave 2 onward, goblin interest can bring one Goblin Stabber when the dungeon has a guarded Lair bed and enough Treasury/Guard appeal.
- At most 2 creatures can arrive from attraction after one wave.
- Passive arrivals cannot exceed open Lair-derived creature capacity.
- Passive arrivals require unoccupied Lair tiles; these are shown as open Lair beds in prep labels/focus text.
- Goblins prefer a guarded Lair tile; open guarded beds are marked `GOB BED` while unguarded beds are marked `BED`. Rats use remaining free Lair tiles.
- If there is no open capacity or no free Lair tile, no creature arrives.
- Attracted creatures cost no Loot; rats remain the direct Rat-mode placement creature.
- Attracted creatures use the same capacity-limited Guard Zone assignment as stationed rats. A full covering zone reroutes them to another open zone, or leaves them unguarded when all zones are full. Previews and real arrivals claim beds consistently; there are no arrivals after terminal victory.

## Creature abilities

Creature abilities v1 are passive, content-defined combat hooks. They are intentionally small and automatic so the player still designs the dungeon before combat instead of micromanaging units during a wave.

Current passive abilities:

- `swarm-bite` on Rats: when a rat attacks a hero that has at least one other adjacent rat, the attack deals content-tuned +1 damage. This makes rat groups more valuable than isolated rats without adding buttons. When the bonus fires, the simulation emits a `creature-ability-triggered` event and the renderer shows a content-defined `SWARM` alert at the hero tile.
- `guard-ambush` on Goblin Stabbers: when a goblin with a Guard Zone home attacks a hero inside that territory, the attack deals content-tuned +2 damage and reports an ambush cause if that attack defeats the hero. This makes guarded goblins feel like skirmishers rather than green rats. When the bonus fires, the simulation emits a `creature-ability-triggered` event and the renderer shows a content-defined `AMBUSH` alert at the hero tile.

Ability feedback is renderer-readable plain event data: ability id, creature id, hero id, label, tile, and damage bonus. The Phaser scene only displays those events; it does not recalculate combat ability conditions.

Ability tuning is defined with the creature content in `src/content/creatures.ts` and covered by scenario tests that compare isolated vs. grouped rats and unguarded vs. guarded goblins. Rat base HP/damage is currently tuned high enough that the documented first-wave recipe survives wave 1 and the staged-defense report baseline survives through wave 3 after the current Rumor pacing adjustment; the +1/+2 ability bonuses remain intentionally small while room shapes and first-wave pacing are still greybox.

## Guard Zones

Guard Zones are single-tile markers that create a territory for rats.

- Build cost: 2 Materials.
- Radius: 3 Manhattan tiles.
- Capacity value: 1. The value is stored, shown in Guard Zone inspection text, and enforced for new station assignments.
- Placement: dug tile only.

Guard Zone placement fails if:

- the target is outside the map
- the target is not dug
- that tile already has a Guard Zone
- Materials are insufficient

Rat interaction:

- Guard Zone inspection text reports assigned rats vs enforced capacity, including full and legacy over-capacity states.
- A rat placed inside a Guard Zone uses that zone as home only when the zone has open capacity.
- If the covering zone is full, the rat is rerouted to the nearest open Guard Zone.
- If not inside a zone, a rat uses the nearest open Guard Zone as home when one exists.
- If every Guard Zone is full, the rat remains unguarded.
- A rat with a home Guard Zone responds to heroes inside that zone's radius.
- When no valid target remains, a rat with a home returns toward the Guard Zone marker.
- Rats without a Guard Zone still fight adjacent heroes like basic defenders.

## Traps

Traps are single-tile overlays on dug tiles. There is currently one trap type.

Trap placement fails if:

- the target is outside the map
- the target is not dug
- the tile already has a trap
- Materials are insufficient

### Spike Trap

Content values:

- Build cost: 2 Materials.
- Trigger: hero enters the trap tile.
- Damage: 2.
- Uses per wave: 1.
- Rearm cost: 1 Material.
- Affects: heroes.

Behavior:

- A newly built Spike Trap starts armed.
- When a hero steps onto an armed Spike Trap, the trap deals 2 damage and spends its use.
- A fired trap remains on the tile, dimmed/empty, with 0 uses.
- Trap markers show `ARMED` while uses remain and `FIRED` after the use is spent.
- Prep overlays can show `PATH +` on armed traps when the next wave can include specialists that treat armed traps as route-cost tiles.
- Fired traps do not automatically rearm at wave start.
- In Trap mode, clicking/tapping a fired trap manually rearms it.
- Manual rearming spends 1 Material and restores the trap to 1 use.
- Clicking/tapping an already armed trap reports that it is already armed.
- If Materials are insufficient, the fired trap stays empty.
- Trap kills increment defeated-hero stats, but do not grant immediate Loot or Rumor.

## Creatures

### Rat

Content values:

- Cost: 2 Loot.
- HP: 8.
- Damage: 3.
- Move cooldown: 0.45 seconds.
- Attack cooldown: 0.7 seconds.
- Role: swarm defender.

Placement rules:

- Rats can be placed on dug or Turnip Box tiles, not rock.
- Rat placement fails if rat capacity is full.
- Rat placement fails if another rat already occupies the tile.
- Rat placement fails if Loot is insufficient.

Behavior:

- Rats act autonomously.
- Rats attack adjacent heroes.
- Guarded rats can move toward heroes inside their home territory.
- Rats return toward their home Guard Zone when idle.
- A rat killed by a hero is removed and increments the rats-lost stat.

## Heroes

### Shared escape/morale rules

- Escaping heroes head back toward the entry and are removed when they reach it.
- Escaped heroes raise the Rumor delta defined by their content role.
- Fighter morale spike: fighters have `moraleFleeHp: 2`. If a fighter survives damage at 2 HP or lower, they stop brawling, switch objective to the entry, emit a `hero-fleeing` event, show `FLEE`, and can escape for Rumor +1.
- Thieves and Scouts still use their existing objective-completion escape rules; the fighter rule is the only general morale rule currently implemented.

Heroes spawn at the entry tile. Wave heroes spawn over time, 650 ms apart. The browser and playtest harness share fixed 1/60-second updates and one scheduler. Timestamped input observes elapsed simulation ticks before applying commands, including between rendered frames. Replays agree at 30, 60, and 120 FPS. Active long-frame time is carried forward; each render frame has a bounded catch-up workload. Overdue input applies after catch-up without rewinding, and hidden-tab pause time is excluded on resume. Victory uses the selected mission’s wave count, and stops without extra terminal arrivals.

A hero is removed when:

- defeated by rats
- defeated by a trap
- a fleeing fighter escapes at the entry
- a thief escapes, even if it stole 0 Loot
- a scout escapes after disarming a trap
- an inspector escapes after inspecting evidence

### Fighter

Content values:

- Base HP: 6.
- HP per wave: +1.
- Spawned HP formula: `6 + current wave`.
- Damage: 1.
- Move rate: 1.65 progress units per second.
- Attack interval: 0.8 seconds.
- Objective: Turnip Box.
- Ability: melee attack.
- Escape Rumor: +1 when morale breaks and the fighter escapes.
- Morale flee threshold: 2 HP.

Behavior:

- Paths from the entry to the Turnip Box through passable tiles.
- If adjacent to a rat, attacks the rat instead of moving.
- If damaged but still alive at 2 HP or lower, morale breaks. The fighter switches objective to the entry, stops brawling with adjacent rats while fleeing, emits `hero-fleeing`, and shows a `FLEE` alert.
- If a fleeing fighter reaches the entry, it leaves the wave and emits a renderer-free escape aftermath event with hero kind, stolen Loot `0`, and Rumor delta. The banner message states: `Fighter fled at low morale. Rumor +1: surviving heroes now know the cellar fights back.`
- If standing on the Turnip Box tile, damages the Turnip Box.
- Normal Door/Seal edits preserve a permanent entry-to-Box route even with every Door closed. Existing Doors are considered together, and new Doors cannot strand active heroes away from the entry.

### Thief

Content values:

- Base HP: 4.
- HP per wave: +1.
- Spawned HP formula: `4 + current wave`.
- Damage: 1.
- Move rate: 1.65 progress units per second.
- Attack interval: 0.8 seconds.
- Steal amount: up to 3 Loot.
- Escape Rumor: +1.
- Objective: Treasury.
- Abilities: melee attack, steal Loot, escape.

Behavior:

- Thieves appear in later waves only when at least one reachable Treasury exists.
- A thief chooses the nearest reachable Treasury by path length from the entry.
- If no reachable Treasury exists, it falls back to the Turnip Box objective.
- When moving toward a Treasury or the entry, thieves assign extra movement cost to armed Spike Trap tiles, so they prefer safer routes when one exists.
- If adjacent to a rat, it attacks the rat instead of moving.
- On reaching a Treasury tile, it steals up to 3 Loot from current resources. If no Loot is available, it steals 0.
- After reaching Treasury, it enters an explicit escaping state and switches objective to the entry, even when it stole 0 Loot.
- While escaping, it is highlighted and an orange route to the entry is shown.
- If it reaches the entry while escaping, it leaves the wave and emits a renderer-free escape aftermath event with hero kind, stolen Loot, and Rumor delta. The banner message states the consequence: `Thief escaped with 3 Loot. Rumor +1: greed spreads, and future parties expect treasure.` Empty-handed thieves still raise Rumor with a failed-robbery story.
- If a thief is defeated after stealing, the prototype does not currently restore stolen Loot.

### Scout

Content values:

- Base HP: 4.
- HP per wave: +1.
- Spawned HP formula: `4 + current wave`.
- Damage: 1.
- Move rate: 1.8 progress units per second.
- Attack interval: 0.8 seconds.
- Escape Rumor: +1.
- Objective: armed Spike Trap.
- Abilities: melee attack, disarm trap, escape.

Behavior:

- Scouts appear in later waves only when at least one reachable armed Spike Trap exists.
- A scout chooses the nearest reachable armed Spike Trap by path length from the entry.
- Fired traps and unreachable traps are ignored as objectives.
- If no reachable armed trap exists, it falls back to the Turnip Box objective.
- If adjacent to a rat, it attacks the rat instead of moving.
- When moving toward an objective, Scouts assign extra movement cost to non-target armed Spike Trap tiles, so they prefer safer routes when one exists.
- Fired traps do not add Scout movement cost.
- If every route crosses an armed trap, the Scout still takes a valid route and can disarm the trap it reaches.
- On reaching an armed Spike Trap tile, it disarms the trap: `usesRemaining` becomes `0`; no Materials are refunded.
- If its chosen target trap has already fired by the time it arrives, it treats the fired trap as mapped, enters an explicit escaping state, and switches objective to the entry instead of waiting for the player to rearm the trap.
- After disarming or finding the target already fired, it enters an explicit escaping state and switches objective to the entry.
- While escaping, it has an orange route to the entry.
- If it reaches the entry while escaping, it leaves the wave and emits a renderer-free escape aftermath event with hero kind, stolen Loot `0`, and Rumor delta. The banner message states the consequence: `Scout escaped after mapping the traps. Rumor +1: the village learns which floor spikes are real.`

### Inspector

Content values:

- Base HP: 5.
- HP per wave: +1.
- Spawned HP formula: `5 + current wave`.
- Damage: 1.
- Move rate: 1.45 progress units per second.
- Attack interval: 0.9 seconds.
- Citation Rumor: +1 when evidence is filed.
- Escape Rumor: +2 more if the Inspector reaches the entry.
- Objective: built evidence.
- Abilities: melee attack, inspect evidence, escape.

Behavior:

- Inspectors appear from wave 4 when effective Rumor is at least 12 and at least one evidence tile is reachable.
- Evidence tiles are rooms, Spike Trap tiles, and Guard Zone centers.
- An Inspector chooses the nearest reachable evidence tile by path length from the entry.
- If no reachable evidence exists, it falls back to the Turnip Box objective.
- If adjacent to a rat, it attacks the rat instead of moving.
- On reaching evidence, it emits `evidence-inspected`, shows `FILED`, immediately adds citation Rumor +1, enters an explicit escaping state, and switches objective to the entry.
- While escaping, it has an orange route to the entry.
- If it reaches the entry while escaping, it leaves the wave and emits a renderer-free escape aftermath event with hero kind, stolen Loot `0`, and Rumor delta. The banner message states the consequence: `Inspector escaped with evidence. Rumor +2: the village now suspects zoning violations under the turnips.`

## Combat and movement

Simulation update order:

1. Creatures update.
2. Heroes update.
3. Wave completion is checked.

Combat range and occupancy:

- Current entity occupancy is soft: moving heroes do not reserve or avoid rat-occupied tiles.
- Melee range is Manhattan distance `<= 1`, so same-tile overlap and orthogonal adjacency both count as melee range.
- Diagonal tiles are not melee range.

Creature update:

- Creature cooldowns tick down by elapsed time.
- A rat chooses the first hero it should engage.
- If the target is farther than adjacent and the rat cooldown is ready, the rat moves one path step toward the target.
- If the target is adjacent and the rat cooldown is ready, the rat deals damage only if the hero tile still has engagement room that tick.
- Current rat engagement limit by hero tile shape: narrow corridor/dead-end tiles with at most two passable orthogonal neighbors allow 1 rat engager per tick; wider junction/room-like tiles allow 2 rat engagers per tick.
- If no target exists and the rat has a home Guard Zone, it moves one path step back toward home.

Hero update:

- A hero attacks an adjacent rat if one exists.
- Thief steal/escape, Scout disarm/already-fired-target/escape, and Inspector evidence/escape checks happen before normal movement.
- A fighter standing on the Turnip Box damages it.
- Otherwise, the hero moves one path step toward its current objective when movement progress reaches 1.
- If a hero cannot find a path to its current objective during movement, a message is shown and the hero remains in place.

Pathfinding:

- Uses grid pathfinding over non-rock tiles.
- Orthogonal movement only.
- No diagonal movement.
- If no path exists, movement or spawn fails depending on context.
- Fighters currently use unweighted shortest-path movement.
- Thieves use the same renderer-free pathfinding seam with a lighter role-specific movement cost for armed Spike Traps, preferring safer routes when one exists.
- Scouts use role-specific movement cost: non-target armed Spike Traps are expensive, fired traps are normal cost, and the Scout's current target tile remains enterable.

## Rewards and stats

Immediate hero defeat by rat combat:

- +3 Loot.
- +2 Rumor.
- `heroesDefeated += 1`.
- `stats.lootGained += 3`.

Hero defeat by trap:

- +0 Loot.
- +0 Rumor.
- `heroesDefeated += 1`.

Rat death:

- `ratsLost += 1`.

Wave aftermath reward:

- Paid when all scheduled heroes have spawned and no heroes remain.
- Paid once per wave.
- Uses only newly defeated heroes since the last rewarded wave.
- Loot reward: `max(1, newlyDefeatedHeroes)`.
- Materials reward: `max(1, newlyDefeatedHeroes)`.
- `wavesSurvived` updates to the completed wave.

Important consequence:

- A trap-killed hero does not grant immediate Loot, but still counts as a newly defeated hero for wave aftermath.

## Wave lifecycle

Starting a wave:

1. If already in `wave-active`, no new wave starts.
2. If no route exists from entry to Turnip Box, no wave starts and Rumor increases by 1.
3. Wave number increments by 1.
4. Treasury room Rumor is added: +1 base Rumor per Treasury tile plus +1 for each connected Treasury footprint of at least two tiles.
5. Fired traps stay empty unless the player manually rearms them in Trap mode.
6. A wave plan is created from wave number, current Rumor, reachable Treasury count, and reachable armed trap count.
7. Heroes are scheduled to spawn 650 ms apart.
8. The banner reports the wave size and specialist counts if relevant.

Next-wave preview:

- Shown only during `preparing` and `wave-complete`.
- Uses `nextWave = current wave + 1`.
- Uses `effectiveRumor = current Rumor + Treasury wave-start pressure`, matching base Treasury tile Rumor plus the connected-vault footprint bonus before the wave plan is created.
- Uses current reachable Treasury count and current reachable armed trap count.
- If Treasury/trap targets exist but are unreachable, the reason line reports them as total-but-not-reachable and they do not attract specialists.
- Hidden during `wave-active`, `run-won`, and `game-over`.

Wave size formula:

```text
heroesToSpawn = min(2 + wave + floor(rumor / 5), 10)
```

Hero composition:

- All planned heroes are fighters by default.
- If `wave >= 2` and at least one reachable Treasury tile exists, the wave can include thieves.
- Thief count is `min(reachableTreasuryCount, thresholdLimit, remaining slots)`, where `thresholdLimit` is 1 below Rumor 10 and 2 at Rumor 10+.
- If `wave >= 3` and at least one reachable armed trap exists, the wave can include scouts.
- Scout count is `min(reachableArmedTrapCount, thresholdLimit, remaining slots)`, where `thresholdLimit` is 1 below Rumor 15 and 2 at Rumor 15+.
- Remaining planned heroes are fighters.

Wave completion:

- Occurs when all scheduled wave heroes have spawned and no heroes remain.
- Phase changes to `wave-complete` for waves 1–6.
- Wave aftermath reward is paid once.
- Monster attraction is checked once and can add passive free rats and Goblin Stabbers before the next prep phase continues.
- Completing wave 7 changes phase to `run-won`, emits a `run-won` event, skips passive monster attraction, and locks build/wave actions until reset.
- The `run-won` HUD states that the Turnip Box survived wave 7, reports remaining Box HP, defeated heroes, lost defenders, and current Rumor, then prompts `C` or `RESET`.
- Starting another wave is allowed after waves 1–6.

## Turnip Box and game over

- Turnip Box starting HP: 20.
- Fighters damage the Turnip Box for 1 per attack when standing on the Turnip Box tile.
- If Turnip Box HP reaches 0, phase becomes `game-over`.
- Build actions return early in `game-over` and `run-won`.
- Confirmed `C` or `RESET` starts a fresh prototype state; terminal title-card reset actions restart directly because the run is already over.

## HUD counters

Desktop HUD shows:

- phase
- current mode
- Loot
- Materials
- Rumor
- Turnip Box HP
- Wave
- Treasury tile count as `T`
- Lair tile count as `Lair`
- Guard Zone count as `G`
- armed/total Spike Trap count as `Spike:armed/total`; when at least one trap is fired, this expands to `Spike:X armed / Y fired`
- rats/current capacity as `Rats:count/capacity`
- defeated heroes as `Def`
- rats lost as `Rats` in the run summary
- waves survived as `Surv`
- cumulative Loot gained
- cumulative Materials gained
- active threat summary as `Threats: F:n T:n S:n Esc:n`, omitting zero-count roles and using `Threats: none` when no heroes are active
- prep risk summary during `preparing` and `wave-complete`: Treasury Loot at risk, armed/fired trap counts, Materials needed to rearm all fired traps, and Scout risk when the next wave can include Scouts
- next-wave preview during `preparing` and `wave-complete`: `Next wave: ...` plus a desktop `Why: ...` line explaining wave number, effective Rumor, reachable Treasury count, and reachable armed trap count; compact HUD includes the `Next wave:` summary on its second line
- monster-attraction summary during `preparing` and `wave-complete`: `Attraction: ...` plus a desktop factor breakdown for Lair habitat, connected Lair bonus, Treasury bait, and Guard safety
- ending summary during `run-won` and `game-over`: title, outcome-specific summary, and reset prompt from `src/ui/runEndingView.ts`

Compact HUD shows the same core state in abbreviated form and includes the active threat summary, prep risk summary, monster-attraction summary, next-wave summary, or ending summary on the second line when applicable.

## Audio cues

- `src/phaser/audioPresenter.ts` documents the current audio decision: generated WebAudio oscillator cues, no external audio assets, and no audio license burden.
- Browser audio remains muted until the player dismisses the title/start card, which provides the required user gesture. The `M` key toggles cue playback after start.
- Current cue ids: `dig`, `wave-start`, `trap`, `steal`, and `ending`.
- There is no ambient loop, music, volume slider, or imported sound pack yet.

## Known intentional simplifications

- Rooms are tile overlays, not contiguous shaped rooms.
- Room shapes are still single-tile overlays with connected-footprint bonuses, not rectangles.
- Fighters, thieves, and scouts are the current hero roles.
- Spike Trap is the only trap.
- Trap disarming exists only through Scouts. Trap-aware path-cost steering exists for Scouts and Thieves. Player-side trap information is limited to armed/fired labels, prep rearm-risk labels, and HUD summaries; there is no predictive trap-coverage or route-impact overlay yet.
- No save/load.
- No ambient soundtrack, music, volume slider, or imported sound assets; only generated optional cues exist.
- No automated browser interaction tests.
- No path-cost steering around defenders.
- No full morale system; only the fighter low-HP fleeing spike exists.
- No Food or Labor resource in the playable prototype.
- No creature upkeep.
- No hero armor, morale, ranged attacks, party support, or inventory.
