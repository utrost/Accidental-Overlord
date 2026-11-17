> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Player Guide

This is the player-facing guide for the current greybox prototype. It explains what is playable now, how to start a mission, how to read the HUD, and how to diagnose failed waves. For exact numbers and formulas, see [Current Mechanics Reference](../current-mechanics-reference.md). For implementation/testing notes, see [Current Prototype Guide](../current-prototype.md).

## Goal

Protect Jan Janssen's **Turnip Box** at the center of the cellar.

The current game is a **save-free Chapter 1 mission plus Challenge selector**, not a persistent campaign. Pick one implemented incident or the optional `hold-20` challenge, build a small dungeon layout, start waves when ready, and survive that run's planned wave count with the Turnip Box intact.

If the Turnip Box reaches 0 HP first, the mission ends in the loss summary. If the final planned wave resolves with the Turnip Box intact, the mission enters its `run-won` summary.

You do not control rats during a wave. Your job is to carve routes, place rooms, station defenders, build traps/doors, read the next-wave warning, then commit with `WAVE`.

## Pick a mission

The title card is now a **save-free Chapter 1 + Challenge selector**. It says no progress is stored, lets you start any implemented Chapter 1 incident directly for playtesting, and labels `hold-20` as a separate optional Challenge.

Playable missions:

- **Root Cellar, Allegedly** — Mission 1 / prologue. Seven lesson waves. Starts with Dig, Rat, and Wave only, then unlocks Treasury, Lair/Guard, Trap/Rearm, Door/Seal, and Inspector lessons as the prologue advances.
- **Visible Wealth Was A Mistake** — Mission 2. Four waves about Treasury as both budget and thief bait. Starts with Dig, Rat, Treasury, and Wave.
- **Suspicious Floor Technology** — Mission 3. Four waves about Spike Traps, rearming, and Scouts who disarm traps. Starts with Dig, Rat, Trap, Rearm, and Wave.
- **Municipal Dungeon Rating** — Mission 4. Four waves about Inspectors, evidence, paperwork, and guarding the exit route. Starts with Dig, Rat, Trap, Guard Zone, and Wave.
- **Door With Aspirations** — Mission 5. Four waves about Doors as delay valves, not magic walls. Starts with Dig, Seal, Rat, Door, Guard Zone, and Wave.
- **Known Nuisance** — Mission 6 / Chapter 1 finale. Five mixed waves using every Chapter 1 tool: route shaping, Treasury bait, Lairs, Guard Zones, Traps/Rearm, Doors/Seal, Rats, and Wave.

Optional challenge:

- **Hold Twenty, Unfortunately** — `hold-20`. Twenty waves using all Chapter 1 tools, with **Rumor Recap** cards after waves 5, 10, 15, and 20. The first three return to maintenance planning; start the next wave explicitly after repairs and rearming. It is playable now through `START HOLD 20`, but it is still no-save: no challenge resume, daily seed, leaderboard, meta-progression, boss, or 100-wave chronicle.

## Start the prototype locally

```bash
npm install
npm run dev
```

Open the Vite URL, usually:

```text
http://localhost:5173/overlord/
```

For smoke-testing a built artifact instead of using Vite's file watcher, run:

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4191 --strictPort
```

Private Alice preview, when deployed:

```text
http://100.123.149.120:5174/overlord/
```

Tester-only dogfood URLs still exist for focused late-prologue checks:

- `?dogfood=route-screen` starts after wave 3.
- `?dogfood=final-hold` starts after wave 4.

## Controls

### Desktop

- `D` — Dig mode.
- `V` — Seal mode; close redundant plain corridors for 2 Materials while keeping the Turnip Box reachable.
- `B` — Door mode; build closed route valves for 2 Materials. Thieves and veteran fighters can open them during waves.
- `R` — Rat mode.
- `G` — Guard Zone mode.
- `S` — Spike Trap mode; click a fired trap in Trap mode to rearm it if you have Materials.
- `T` — Treasury mode.
- `L` — Lair mode.
- `P` — Pan mode.
- `SPACE` — dismiss the title card if visible; otherwise ask to start the next wave. Press again to confirm.
- `H` — spawn one fighter for quick testing.
- `M` — mute/unmute generated audio cues.
- `C` — ask to discard the current run. Press again to confirm while a run is in progress.
- Mouse wheel or `+` / `-` — zoom.

Keyboard shortcuts only work when the active mission has unlocked that action. Mission 1 intentionally begins with only Dig/Rat/Wave so the prologue can teach the toolset one lesson at a time.

### Compact / mobile

Mobile uses a command tray instead of a permanent button for every action.

- Top row: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`.
- Tap `BUILD` for currently unlocked build chips: `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, and `LAIR`.
- Tap `MON` for `RAT` when creature placement is unlocked.
- Tap `INFO` for `PAN`; tile inspection still happens by tapping or hovering the map.
- In early Mission 1, the tray only exposes the tools the current lesson has taught. Later missions can start with broader tool access.

The first tap chooses the action family; the second tap chooses the exact chip. Then tap the map as usual.

### Safe confirmations

Starting a wave is deliberately staged. Press `SPACE` or tap `WAVE` once to get a `Start the next wave?` prompt. Confirming may open a one-time mechanic splash for that tutorial wave; dismiss the splash or press/tap the same wave control again to start.

Resetting an in-progress run is also two-step. Press `C` or tap `RESET` once to get a `Discard this run?` prompt, then press/tap the same control again to confirm. Changing mode/category or building cancels the pending confirmation.

## Save/load state

There are currently **no save games or persistent mission unlocks**. The prototype does not persist dungeon/run state or Chapter 1 completion state to `localStorage`, `sessionStorage`, IndexedDB, files, or a backend service.

Reloading the browser tab, closing the page, deploying a fresh build, or confirming `C`/`RESET` starts a new disposable run. All implemented Chapter 1 missions remain directly selectable in greybox/playtest builds. See [Persistence Decision](../persistence-decision.md) for the rationale and the tiny completed-mission-only shape to use if progress persistence is revisited.

This is intentional for the current greybox: the implemented missions are short incidents and the main product risk is readability, not retention. Saved dungeons and resume-after-reload are future work after the core loop is worth preserving.

## The three resources

### Loot

Loot is flexible currency.

Spend it on:

- digging
- rats

Gain it from:

- rats defeating heroes
- wave aftermath rewards

### Materials

Materials are the construction resource.

Spend them on:

- Treasury tiles
- Lair tiles
- Guard Zones
- Spike Traps
- Doors
- rearming fired Spike Traps
- sealing redundant corridors

Gain them from:

- digging rock
- wave aftermath rewards

### Rumor

Rumor is pressure. It is not spendable.

It rises when you dig, defeat heroes, build risky wealth, or let heroes and specialists escape. Treasury tiles add wave-start Rumor pressure, and connected Treasury footprints add a small extra vault pressure bonus. All currently selectable missions and Hold 20 use fixed authored parties: higher Rumor does not change their next wave. The freeform planner used by low-level tests has Rumor thresholds, but it is not the current mission mode.

## Mission 1 first-wave recipe

Mission 1 now starts as a small prologue, not the old all-tools sandbox. The opening HUD says **Mission 1: Root Cellar, Allegedly** and names the initial Dig/Rat/Wave loop.

A safe first wave:

1. Choose `R` / `MON` → `RAT`.
2. Place one rat on the already dug starter corridor, a few tiles away from the entry.
3. Choose `D` / `BUILD` → `DIG`.
4. Dig one or two connected rock tiles near the route if you want extra Materials. Digging costs Loot, produces Materials, and raises Rumor.
5. Press `SPACE` / tap `WAVE`, confirm when prompted, then acknowledge the first mechanic card to release the wave.
6. Watch the first confused Fighter path toward the Turnip Box and see where the rat engages.

If the Turnip Box is damaged, place the rat closer to the path or make the route easier for the rat to intercept. If you are short on Materials later, dig a little more during prep, but remember that every dig raises Rumor.

The deterministic baseline uses rats at grid `(0,4)` and `(1,5)`, with adjacent digs at `(1,4)` and `(1,5)`. It uses no Guard Zone before that tool unlocks. See the [Balance Report](../playtest-notes/latest-balance-report.md) for complete legal command transcripts.

After early waves, the prologue unlocks the broader kit and in-game hints point to the next lesson: Treasury/Thief bait, Lair capacity, Trap/Scout counterplay, Door delay, and Inspector paperwork.

## Building a useful dungeon

### Dig corridors intentionally

Dug tiles are the paths heroes and defenders can use. Rock blocks movement.

Useful patterns:

- a short approach path from entry
- one or two defended chokepoints
- small side areas for rooms and Guard Zones
- redundant branches only when you have a plan for them

Hover or tap tiles to read route and placement feedback before committing.

### Use Guard Zones to make rats intentional

A Guard Zone gives rats a home territory.

- In Guard mode, hover/tap a tile to preview the territory before building.
- In Rat mode, hover/tap before placing a rat to see its expected assignment.
- Hover an existing Guard Zone to see assigned rats and enforced capacity.

Capacity is a hard assignment limit for new rats. If the covering zone is full, a new rat chooses the nearest open Guard Zone instead; if every zone is full, it remains unguarded and only fights nearby.

### Use Lairs when you need more defenders

Rat capacity starts small. Lair tiles increase total rat capacity, and connected Lair footprints get a small extra capacity bonus. Hover a Lair to read it as one burrow: connected tile count, entrances, occupied/open beds, local capacity, and total rat capacity.

Lairs also create monster attraction. After a wave, enough attraction can bring creatures for free if capacity and unoccupied Lair tiles are open.

Current attraction score:

```text
Lair tiles × 2 + connected Lair bonus + Treasury tiles + Guard Zones
```

Every full 4 general attraction can attract a rat after a wave. From wave 2 onward, a guarded Lair plus Treasury/Guard appeal can attract a Goblin Stabber. Passive attraction is capped at 2 creatures per wave.

### Use Treasury as bait and risk

Treasury tiles increase wave-start Rumor. Connected Treasury footprints of at least two tiles add a small extra vault pressure bonus, so grouped vaults are more suspicious than scattered one-tile caches. Reachable Treasury tiles attract Thieves.

A Treasury near a defended route can act as bait. A Treasury far from defenders is an invitation for thieves to steal and escape.

### Use Spike Traps as delay/damage, not income

Spike Traps damage heroes but do not grant immediate Loot when they kill.

- Armed traps show `ARMED`.
- Armed traps can show `PATH +` during prep when Scouts/Thieves may treat them as route-cost tiles.
- Fired traps show `FIRED`.
- In Trap mode, tap/click a fired trap to spend Materials and rearm it.
- Scouts can target and disarm armed traps.

Traps are good for softening or redirecting pressure, but they are not a replacement for defender economy.

### Use Doors as route valves

Doors are a softer version of sealing a corridor.

- Build them in Door mode on redundant plain corridors.
- A closed Door blocks early fighters, scouts, and inspectors, so it can push them toward your main kill path.
- Thieves can pick open a closed Door, and veteran fighters can bash one open when they step through it. Once opened, it stays open until the wave ends.
- You cannot place a Door on the only route to the Turnip Box; there must still be a non-Door path for ordinary early heroes.

This makes Doors useful for shaping a backup route or Treasury access without creating an absolute wall.

## Reading waves

The banner and HUD are deliberately blunt.

Watch for:

- `Next wave: ...` during prep/wave-complete — predicted hero count and specialist mix before you press wave.
- `Hint: ...` and `Next prep: ...` after completed waves — short nudges toward the next lesson or maintenance task.
- `Why: ...` during prep/wave-complete — wave number, effective Rumor after Treasury pressure, reachable Treasury count, reachable armed trap count, and reachable evidence count driving that preview.
- `Inspector risk: ...` when evidence plus Rumor can attract paperwork trouble.
- `Threats: F:n T:n S:n Esc:n` — active fighters, thieves, scouts, and escaping specialists.
- `RISK n` on Treasury — Loot is exposed there.
- `REARM nM` on fired traps — Materials needed to fully rearm.
- `Attraction: ...` — whether your rooms can passively draw free rats or goblins after the next completed wave.
- Orange path — a thief, scout, or inspector is escaping to the entry.
- `STEAL`, `DISARM`, `FILED`, `ESCAPE`, `SWARM`, and `AMBUSH` alerts — major specialist and creature-ability events.

On desktop, the HUD is grouped into `STATUS`, `GUIDANCE`, and `NEXT WAVE` blocks, with keyboard shortcuts in a bottom strip. On mobile, longer post-wave planning text lives in a separate `Planning window`; tap it to collapse or restore it when it covers the playfield.

## What each hero wants

### Fighter

Fighters are direct. They path to the Turnip Box, fight adjacent defenders, and damage the Turnip Box when they reach it.

Counterplay:

- defended chokepoints
- enough rats near the route
- wider junctions if you want more defenders to engage at once

### Thief

Thieves path to reachable Treasury, steal up to 3 Loot, then escape to the entry. If one escapes, the banner reports stolen Loot and the Rumor increase.

They prefer safer routes around armed Spike Traps when a route exists.

Counterplay:

- place Treasury near defended corridors
- put Guard Zones where thieves must pass
- watch orange escape paths and intercept before the thief reaches entry

### Scout

Scouts path to a reachable armed Spike Trap, disarm it, then escape to the entry. If one escapes, the banner reports that trap knowledge spread and shows the Rumor increase.

They strongly prefer safer routes around non-target armed traps.

Counterplay:

- do not rely on a single exposed trap
- guard trap approaches
- rearm fired traps between waves if Materials allow

### Inspector

Inspectors target reachable evidence: rooms, Spike Trap tiles, Doors, or Guard Zone centers.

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

- Six Chapter 1 greybox missions plus the optional `hold-20` Challenge are playable in the save-free selector.
- `START HOLD 20` is now present, but there is no save/resume, daily seed, leaderboard, meta-progression, boss, or broader survival/challenge runtime beyond the proven 20-wave envelope.
- There is no save/load; browser reloads and resets discard the current dungeon/run state.
- Rooms are single-tile overlays, not shaped room rectangles yet.
- Guard Zone capacity is enforced for new assignments.
- Rats and passive Goblin Stabbers are the current defender creatures.
- Fighter, Thief, Scout, and Inspector are the current hero roles.
- Spike Trap is the only trap.
- There is no music, ambient loop, volume slider, or imported sound pack; only small generated cues for readability, with `M` as a mute/unmute toggle.
- Art is temporary/prototype-readable, not final. The current low-poly pass is generated tile facet shading over the old greybox diamonds plus generated role silhouettes for heroes and defenders.

Treat every mission as a layout experiment: change the dungeon shape, run the wave, and use the HUD/banner to understand why it worked or failed.
