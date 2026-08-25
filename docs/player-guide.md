# Player Guide

This is the player-facing guide for the current greybox prototype. It explains how to survive a few waves and how to read what the dungeon is telling you. For exact numbers and formulas, see [Current Mechanics Reference](current-mechanics-reference.md). For implementation/testing notes, see [Current Prototype Guide](current-prototype.md).

## Goal

Protect the **Turnip Box** at the center of the cellar.

The current short-run goal is to survive **seven lesson waves**. If wave 7 resolves with the Turnip Box intact, the game enters a `run-won` ending summary. If the Turnip Box reaches 0 HP first, the game enters the separate loss summary.

There are currently **no save games**. Reloading the page, closing the tab, redeploying the prototype, or confirming `C`/`RESET` discards the current dungeon and starts a fresh run. Treat each attempt as a disposable seven-lesson experiment, not a persistent campaign. The only special launch states are dogfood URLs for testers: `?dogfood=route-screen` starts after wave 3 and `?dogfood=final-hold` starts after wave 4 so late guidance can be checked quickly.

Heroes enter from the top-left corner and follow dug corridors toward the Turnip Box unless a specialist has a better target:

- **Fighters** go for the Turnip Box.
- **Thieves** go for Treasury tiles, steal Loot, then try to escape. If one escapes, the banner reports stolen Loot and the Rumor increase.
- **Scouts** go for armed Spike Traps, disarm one, then try to escape. If one escapes, the banner reports that trap knowledge spread and shows the Rumor increase.

You do not control rats during a wave. Your job is to carve the route, place rooms, station rats, and build traps before pressing wave.

## Start the prototype

```bash
npm install
npm run dev
```

Open the Vite URL, usually:

```text
http://localhost:5173/
```

Private Alice preview, when deployed:

```text
http://100.123.149.120:5174/
```

You now land on a task-focused title card. It explains the seven-lesson goal and your first defender placement before any HUD counters appear. Read it, then press the card button or `SPACE` once to begin. This first gesture also enables the tiny generated sound cues; if you never click/start the card, the prototype remains silent. After play starts, press `M` to mute/unmute the generated cues; the HUD shows `Audio: ON` or `Audio: OFF`.

## Controls

Desktop:

- `D` — Dig mode.
- `V` — Seal mode; close redundant plain corridors for 2 Materials while keeping the Turnip Box reachable.
- `B` — Door mode; build closed route valves for 2 Materials. Thieves and wave-4 veteran fighters can open them during waves.
- `R` — Rat mode.
- `G` — Guard Zone mode.
- `S` — Spike Trap mode.
- `T` — Treasury mode.
- `L` — Lair mode.
- `P` — Pan mode.
- `SPACE` — dismiss the title card if visible; otherwise ask to start the next wave; press again to confirm.
- `H` — spawn one fighter for quick testing.
- `M` — mute/unmute generated audio cues.
- `C` — ask to discard the current run; press again to confirm while a run is in progress.
- Mouse wheel or `+` / `-` — zoom.

Compact/mobile uses a command tray:

- Top row: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`.
- Tap `BUILD` for `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, and `LAIR`.
- Tap `MON` for `RAT`.
- Tap `INFO` for `PAN`; tile inspection still happens by tapping/hovering the map.

The first tap chooses the action family; the second tap chooses the exact action chip. After that, tap the map as usual.

Starting a wave is deliberately staged. Press `SPACE` or tap `WAVE` once to get a `Start the next wave?` prompt. Confirming opens a one-time mechanic splash for that tutorial wave if it has not appeared yet; dismiss the splash or press/tap the same wave control again to start the wave. This prevents accidental wave starts while also giving new roles like Scouts and Inspectors a readable introduction before they arrive.

Mechanic splashes are intentionally absurd rather than dry help text. The Inspector card calls them a portable clipboard tribunal, explains that they target rooms, traps, Doors, and Guard Zones as evidence, file immediate Rumor, then try to escape with paperwork. The intended counterplay is simple: intercept the square purple nerd before the citation becomes official.

On desktop, the long keyboard shortcut list is not part of the HUD text wall. The HUD uses separated `STATUS`, `GUIDANCE`, and `NEXT WAVE` blocks, and the shortcuts sit in a two-line bottom strip (`DIG D`, `WAVE SPACE`, `AUDIO M`, `RESET C`, etc.).

Resetting an in-progress run is also deliberately two-step. Press `C` or tap `RESET` once to get a `Discard this run?` prompt, then press/tap the same control again to confirm. Changing mode/category or building cancels the pending confirmation.

After a wave, mobile keeps the top HUD short. The aftermath stays in its own banner, and the longer `Hint:`, `Next prep:`, numbered action recipe, `Prep:`, and `Next wave:` planning text appears in a separate `Planning window` dialogue instead of being mashed into the status HUD. Tap the planning dialogue to collapse it into a one-line `Planning hidden — tap to show` handle when you need to see the play field; tap the handle to bring the plan back.

## The three resources

### Loot

Loot is your flexible currency.

Spend it on:

- digging
- rats

Gain it from:

- rats defeating heroes
- wave aftermath rewards

### Materials

Materials are your construction resource.

Spend them on:

- Treasury tiles
- Lair tiles
- Guard Zones
- Spike Traps
- Doors
- rearming fired Spike Traps

Gain them from:

- digging rock
- wave aftermath rewards

### Rumor

Rumor is pressure. It is not spendable.

It rises when you dig, defeat heroes, build risky wealth, or let heroes/specialists escape. Higher Rumor means more heroes, and later it can add extra thieves or scouts if you have matching reachable Treasury/trap targets.

## First-wave recipe

A simple way to read the loop. The title card now carries the opening task briefing instead of mashing the premise into the HUD: protect the Turnip Box for five waves, place the first rat defender, then build/dig before confirming the wave. After the card is dismissed, the HUD starts with counters, threat/room status, current-mode help, and later economy/tutorial nudges only after you have entered the build loop.

1. Stay in `R` / Rat mode first. You start with 18 Loot, and rats cost 2 Loot.
2. Place one rat on the already dug starter corridor, a few tiles away from the entry.
3. Switch to `D` / Dig mode and dig two connected side tiles near that rat. Digging costs Loot but produces Materials and Rumor.
4. Switch to `G` / Guard mode and place a Guard Zone on the first side tile.
5. Switch back to `R` / Rat mode. Hover the second side tile; the preview should explain that the rat will be covered by the nearby Guard Zone.
6. Place a second rat on that guarded side tile.
7. Press `SPACE` / `WAVE`, then confirm.
8. Watch what happens. This starter recipe is now covered by a deterministic renderer-free scenario test: it should resolve wave 1 with the Turnip Box undamaged. With the morale spike, some badly hurt fighters may flee instead of dying, which is safe for the Turnip Box but still raises Rumor if they escape.

If the Turnip Box is damaged, you need a stronger kill zone closer to the path. If rats run around too late, improve Guard Zone placement. If heroes survive through a corridor, shape a narrower choke or add more defenders.

## Wave-3 defense-depth recipe

The first-wave recipe proves the opening. To carry that same dungeon through the current wave-3 Scout pressure, add depth between waves instead of only buying isolated rats.

After wave 1 completes:

1. In `D` / Dig mode, dig a small spur from the early route: tiles `(1,6)`, `(2,6)`, `(2,7)`, and `(2,8)`.
2. Place a Lair at `(2,6)` so the dungeon can support another rat.
3. Place Spike Traps at `(2,7)` and `(1,6)`.
4. Place a rat at `(2,6)`.
5. Place another Lair at `(2,8)`. Connected Lairs add a small capacity bonus.
6. Press `SPACE` / `WAVE`, then confirm for wave 2.

After wave 2 completes:

1. Dig `(3,8)`.
2. Place a Lair at `(3,8)`.
3. Place rats at `(2,7)` and `(1,6)` if the preview says capacity and Loot allow it.
4. Press `SPACE` / `WAVE`, then confirm for wave 3.

This staged recipe is covered by the deterministic playtest report. With current tuning it survives wave 3 with the Turnip Box undamaged after one Scout disarms a trap.

After wave 3 completes:

1. Dig `(3,7)`.
2. Place a Lair at `(3,7)`. This connects the lower Lair footprint and opens enough capacity for a deeper route screen.
3. Place rats directly on the main approach at `(0,6)`, `(0,7)`, and `(0,8)`.
4. Press `SPACE` / `WAVE`, then confirm for wave 4.

This third upgrade is also covered by the deterministic report. It survives wave 4 with the Turnip Box undamaged by turning the main route into a sacrificial rat screen.

After wave 4 completes, spend the final build window on depth and rearmed teeth:

1. Dig `(4,7)`, `(4,8)`, `(4,9)`, and `(3,9)` to mine enough Materials while opening a late side pocket.
2. Place Lairs at `(4,7)` and `(4,8)` to extend connected rat capacity.
3. Rearm the fired Spike Trap at `(1,6)`.
4. Place Spike Traps at `(0,9)`, `(0,10)`, and `(1,10)`.
5. Place rats at `(1,10)`, `(2,10)`, and `(3,9)`.
6. Press `SPACE` / `WAVE`, then confirm for wave 5.

This final-hold upgrade is legacy guidance from the older five-wave report. The current deterministic report now proves the smaller seven-lesson prologue reaches `run-won`, but the old final-hold chores are intentionally overbuilt and should be treated as comparison data until the next guidance/balance cleanup pass.

## Building a useful dungeon

### Dig corridors intentionally

Dug tiles are the paths heroes and rats can use. Rock blocks movement.

Narrow corridors matter: a narrow choke lets fewer rats attack the same hero at once, while wider junctions allow more rats to pile in. Hover dug tiles to see whether the tile is a narrow choke or wider junction on the current Turnip Box route.

Useful patterns:

- a short approach path from entry
- one or two defended choke points
- small side areas for rooms and Guard Zones
- avoid giant open spaces unless you are testing rat movement

### Use Guard Zones to make rats intentional

A Guard Zone gives rats a home territory.

- In Guard mode, hover a tile to preview the territory before building.
- In Rat mode, hover before placing a rat to see its expected assignment.
- Hover an existing Guard Zone to see assigned rats vs. enforced capacity.

Capacity is a hard assignment limit for new rats. If the covering zone is full, a new rat will choose the nearest open Guard Zone instead; if every zone is full, it remains unguarded and only fights nearby.

### Use Lairs when you need more rats

Rat capacity starts small. Lair tiles increase total rat capacity, and connected Lair footprints get a small extra capacity bonus. Hover a Lair to read it as a single burrow: connected tile count, entrances, occupied/open beds, local capacity, and total rat capacity.

If rat placement says you need more lair space, build Lair tiles on dug terrain.

Lairs also create monster attraction. After a wave, enough attraction can bring creatures for free if capacity and unoccupied Lair tiles are open.

Current attraction score:

```text
Lair tiles × 2 + connected Lair bonus + Treasury tiles + Guard Zones
```

Every full 4 general attraction can attract a rat after a wave. From wave 2 onward, a guarded Lair plus Treasury/Guard appeal can attract a Goblin Stabber. Passive attraction is capped at 2 creatures per wave. This makes Lairs the habitat, Treasury the bait, and Guard Zones the promise of safety.


### Use Doors as route valves

Doors are a softer version of sealing a corridor.

- Build them in `B` / Door mode on redundant plain corridors.
- A closed Door blocks early fighters, scouts, and inspectors, so it can push them toward your main kill path.
- Thieves can pick open a closed Door, and wave-4 veteran fighters can bash one open when they step through it. Once opened, it stays open until the wave ends.
- You cannot place a Door on the only route to the Turnip Box; there must still be a non-Door path for ordinary early heroes.

This makes Doors useful for shaping a backup route or treasury access without creating an absolute wall.

### Use Treasury as bait and risk

Treasury tiles increase wave-start Rumor. Connected Treasury footprints of at least two tiles add a small extra vault pressure bonus, so grouped vaults are more suspicious than scattered one-tile caches. Reachable Treasury tiles attract thieves. Hover a Treasury to read the connected footprint as one vault, including connected tile count, entrances, wave pressure, and current Loot at risk.

When you place Treasury, the message reports:

- connected vault size
- base wave-start Rumor pressure and any connected-vault bonus
- current Loot at risk

A Treasury near a defended route can act as bait. A Treasury far from defenders is an invitation for thieves to steal and escape.

### Use Spike Traps as delay/damage, not income

Spike Traps damage heroes but do not grant immediate Loot when they kill.

- Armed traps show `ARMED`.
- Armed traps can show `PATH +` during prep when Scouts/Thieves may treat them as route-cost tiles.
- Fired traps show `FIRED`.
- In Trap mode, tap a fired trap to spend Materials and rearm it.
- Scouts can target and disarm armed traps.

Traps are good for softening or redirecting pressure, but they are not a replacement for rat economy.

## Reading waves

The banner and HUD are deliberately blunt.

Watch for:

- `Next wave: ...` during prep/wave-complete — predicted hero count and specialist mix before you press wave.
- `Hint: ...` after a completed wave — a short nudge toward the next seven-lesson prologue beat: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, or Inspector paperwork.
- `Why: ...` during prep/wave-complete — wave number, effective Rumor after Treasury pressure, reachable Treasury count, reachable armed trap count, and reachable evidence count driving that preview. If an Inspector is predicted, the line also reminds you that evidence can file Rumor +1 before escape.
- `Threats: F:n T:n S:n Esc:n` — active fighters, thieves, scouts, and escaping specialists.
- `RISK n` on Treasury — Loot is exposed there.
- `REARM nM` on fired traps — Materials needed to fully rearm.
- `Attraction: ...` — whether your rooms can passively draw free rats or goblins after the next completed wave.
- Rat groups bite harder when more than one rat surrounds the same hero; watch for the `SWARM` alert when the bonus bite fires.
- Guarded goblins hit harder when they ambush heroes inside their home Guard Zone; watch for the `AMBUSH` alert.
- Orange path — a thief or scout is escaping to the entry.
- `STEAL`, `DISARM`, `FILED`, `ESCAPE`, `SWARM`, and `AMBUSH` alerts — major specialist and creature-ability events.

Wave composition is based on wave number, Rumor, reachable Treasury targets, reachable armed trap targets, and reachable evidence. The next-wave preview uses the same planner as wave start, including Treasury Rumor pressure, so if you build more valuable or suspicious rooms you can see the specialist trouble before committing. Disconnected Treasury/trap/evidence bait can still create Rumor/risk, but it will not attract a thief/scout/Inspector specialist unless the target is reachable from the entry.

## What each hero wants

### Fighter

Fighters are direct. They path to the Turnip Box, fight adjacent rats, and damage the Turnip Box when they reach it.

Counterplay:

- defended chokepoints
- enough rats near the route
- wider junctions if you want more rats to engage at once

### Thief

Thieves can appear from wave 2 onward when reachable Treasury exists. They path to reachable Treasury, steal up to 3 Loot, then escape to the entry.

They prefer safer routes around armed Spike Traps when a route exists.

Counterplay:

- place Treasury near defended corridors
- put Guard Zones where thieves must pass
- watch orange escape paths and intercept before the thief reaches entry

### Scout

Scouts can appear from wave 3 onward when armed Spike Traps exist. They path to a reachable armed trap, disarm it, then escape to the entry.

They strongly prefer safer routes around non-target armed traps.

Counterplay:

- do not rely on a single exposed trap
- guard trap approaches
- rearm fired traps between waves if Materials allow

### Inspector

Inspectors can appear from wave 4 onward when effective Rumor is at least 12 and reachable evidence exists. Evidence means rooms, Spike Trap tiles, or Guard Zone centers.

When an Inspector reaches evidence, it shows `FILED`, immediately adds Rumor +1, then escapes toward the entry with paperwork. If it reaches the entry, it adds another Rumor +2 with zoning-violation aftermath copy.

Counterplay:

- read the `Inspector risk:` prep line before starting late waves
- guard evidence routes with rats and Guard Zones
- rearm traps before the Inspector route becomes safe paperwork walking
- use `SEAL` on redundant branches if they expose evidence without improving defense

## How to improve after a failed wave

Ask what actually failed:

- **Heroes reached the Turnip Box:** add rats or improve the defended route.
- **Rats arrived too late:** move Guard Zones closer to the route or station rats inside coverage.
- **Rats died quickly:** avoid spreading them too thin; use chokepoints and aftermath rewards to rebuild.
- **A thief escaped:** move Treasury closer to defenders or guard the escape route.
- **A scout disarmed traps:** protect trap approaches or use traps as bait instead of the only defense.
- **An Inspector filed evidence:** move defenders onto evidence routes, rearm trap routes, or seal redundant exposed branches before the next wave.
- **No resources left:** dig more carefully; digging gives Materials but also raises Rumor.

## Current greybox limits

This is still a prototype.

- Rooms are single-tile overlays, not shaped room rectangles yet.
- Guard Zone capacity is enforced for new assignments.
- Rats and passive Goblin Stabbers are the current defender creatures.
- Fighter, Thief, Scout, and Inspector are the current hero roles.
- Spike Trap is the only trap.
- There is no save/load; browser reloads and resets discard the current dungeon/run state.
- There is no music, ambient loop, volume slider, or imported sound pack; only small generated cues for readability, with `M` as a mute/unmute toggle.
- Art is temporary/prototype-readable, not final. The current low-poly pass is generated tile facet shading over the old greybox diamonds plus generated role silhouettes for heroes and defenders.

Treat every wave as a layout experiment: change the dungeon shape, run the wave, and use the HUD/banner to understand why it worked or failed.
