# Extensive playtest redesign notes — tutorial, story, and wave arc

Date: 2026-08-25

Source: extensive playtest feedback from Uwe.

## High-level verdict

The current greybox has too many mechanics arriving as if the player already understands the genre model. The game is playable, but the learning curve is upside down: players are asked to build a plan before they know what a Fighter, Thief, Scout, Inspector, Door, Lair, Trap, Treasury, Guard Zone, or Turnip Box actually does.

The next design direction should pause feature breadth and rebuild the run as a **guided escalation**: one mechanic introduced, demonstrated, and then combined with the previous mechanic.

## Raw feedback captured

- Mechanics need to be explained and introduced one by one inside the game.
  - First: one Fighter, one rat, one fight.
  - Then one Thief.
  - Then demonstrate Doors, Lairs, Traps, Treasury, Scouts, Inspectors, etc. piece by piece, wave by wave.
  - Players currently build wrong because they do not know what problems are coming.
  - Nobody knows what an Inspector is.
- Prefer **stronger, smaller waves** instead of lots of Fighters.
- Current Door behavior creates dead ends: Fighters cannot open Doors, and Thieves/Scouts can be behind them.
- Fighters need clearer motivation for attacking the Turnip Box.
  - They do not know it is turnips; that misunderstanding is the whole point.
- The dungeon master / farmer should be present in the dungeon.
  - Name: **Jan Janssen**.
  - If Jan is killed, game over.
  - He probably wanders.
- The whole story could play out from the very first Fighter, killed by rats / Jan Janssen.
- Add humour dialogue/screens, slightly unhinged, getting more overlordish over time.
- Need a long-game plan: maybe 100 waves or so.
  - Current manual “call in a wave” may not be right for that shape.
  - Consider countdown or realtime pacing.

## Design implications

### 1. Tutorial is not a popup layer; it is the wave arc

The game should not explain ten systems in text and then ask the player to build. It should arrange early waves so the player sees exactly one new problem at a time.

Each early wave should answer:

1. What is coming?
2. What does it want?
3. What player action can answer it?
4. What happens if the player ignores it?
5. What new thing is now safe to add?

### 2. The five-wave vertical slice is no longer the right first-player arc

The existing five-wave short-run contract proves the engine can end. It does not prove a fresh player can learn. The replacement first-player arc should be a longer staged tutorial/prologue, even if the public prototype still only implements the first chapter.

### 3. Smaller, stronger waves are better for readability

A wave with six similar Fighters mostly creates clutter. A wave with one named problem is more legible:

- one Fighter tests basic defense;
- one Thief tests Treasury risk;
- one Scout tests Trap counterplay;
- one Inspector tests evidence/Rumor consequences;
- one veteran Fighter tests Doors and route valves.

Hero count should become a later pressure dial, not the main early escalation.

### 4. Door rules need a design decision

Current rule: Thieves and veteran Fighters can open Doors; ordinary Fighters and Scouts route around them. Playtest feedback says this can still create confusing dead-end or composition-order problems.

Possible decisions, to test before implementing broadly:

- **Option A: Doors are tutorial-locked until all affected roles are known.** Do not let players build Doors before the run has demonstrated who can open them and who cannot.
- **Option B: Doors block everyone until breached by a dedicated role.** Cleaner mental model, but could remove the thief trick.
- **Option C: Doors are one-way/owner-controlled gates.** More expressive but much more complex.
- **Option D: Doors become explicit “delay” tiles, not blockers.** Everyone can eventually bash through, but capable roles do it quickly/quietly.

Near-term recommendation: implement **tutorial gating + clearer preview copy** first, not a total Door rewrite.

### 5. Jan Janssen changes the loss condition and story center

Adding Jan as a physical actor can make the premise much stronger:

- The Turnip Box is not just an abstract heart; Jan is defending it.
- Fighters may think Jan guards a relic, not vegetables.
- Jan can introduce mechanics diegetically.
- A wandering Jan creates pathing/risk drama.

But Jan is a big mechanics change. He needs a separate design spike before code:

- Is Jan controllable, semi-autonomous, or fully wandering?
- Does he fight?
- Can rats defend him?
- Does he have HP?
- Is Turnip Box destruction still game over, or only Jan death?
- Does Jan start as the only defender before rats arrive?

Near-term recommendation: first add Jan as **story/UI presence** in prologue copy and title/wave screens; add him as a physical unit only after the tutorial wave arc is redesigned.

## Proposed staged prologue arc

This is not yet all implementation. It is the target design spine.

### Prologue 0: “This is a root cellar”

Player sees:

- Jan Janssen.
- The Turnip Box.
- One visible rat or rat nook.
- No broad build menu yet.

Goal: understand that the cellar is small, personal, and not a dungeon yet.

### Wave 1: One confused Fighter

Incoming:

- 1 Fighter.

Motivation copy:

- The Fighter thinks the Turnip Box is a relic chest.
- Jan knows it is turnips.

Mechanic introduced:

- Fighters walk to the Turnip Box and hit things in the way.
- Rats/Jan can kill a Fighter.

Player action:

- Place or rely on one rat.

Success lesson:

- “A rat in the route can stop one idiot with a sword.”

### Build lesson 1: Digging and Materials

Mechanic introduced:

- Dig one adjacent tile.
- Digging makes Materials.

No Treasury/Lair/Trap/Door yet.

### Wave 2: The Thief sees something shiny

Prerequisite:

- Treasury is introduced just before this, with one small build prompt.

Incoming:

- 1 Thief, maybe no Fighter.

Mechanic introduced:

- Thieves do not care about the Turnip Box first; they steal visible Loot.
- Escapes increase Rumor.

Success lesson:

- Treasure is useful but it advertises the cellar.

### Build lesson 2: Lair and rat support

Mechanic introduced:

- Lair allows more rats / better rat readiness.
- Keep it small: one Lair tile, one extra rat.

### Wave 3: One stronger Fighter

Incoming:

- 1 stronger Fighter or 2 small Fighters, not a crowd.

Mechanic introduced:

- Raw rat count and corridor width matter.
- Wider/narrower route consequence can be demonstrated.

### Build lesson 3: Trap

Mechanic introduced:

- Spike Trap is placed on a route.
- It fires once and needs rearming.

### Wave 4: Scout

Incoming:

- 1 Scout.

Mechanic introduced:

- Scouts inspect/disarm traps.
- Armed traps attract Scout attention.

Success lesson:

- Traps are strong, but obvious trap floors invite specialists.

### Build lesson 4: Door

Mechanic introduced:

- Door as a route valve/delay.
- Explicitly show which roles can open/breach it.

### Wave 5: Door breach demonstration

Incoming:

- 1 veteran Fighter or one Thief, depending on final Door design.

Mechanic introduced:

- Closed Doors are not walls.
- They delay, redirect, or invite certain roles.

### Wave 6: Inspector

Incoming:

- 1 Inspector, no crowd.

Mechanic introduced:

- Inspectors care about evidence, not turnips.
- Rooms/traps/guards can be evidence.
- Citations/Rumor are a consequence.

Success lesson:

- The dungeon is now socially/bureaucratically real.

### Later waves: Combination, not new concepts every time

After the prologue, start combining:

- Fighter + Thief.
- Scout + Trap pressure.
- Inspector + Door/Guard evidence.
- Veteran Fighter + route screens.

## 100-wave / long-run direction

A 100-wave plan should not be “100 manual button presses.” It needs pacing layers.

Potential structure:

- **Chapters**, not one flat wave list.
  - Chapter 1: Root cellar accident, waves 1-10.
  - Chapter 2: Rumor economy, waves 11-30.
  - Chapter 3: Royal attention, waves 31-60.
  - Chapter 4: Accidental sovereignty, waves 61-100.
- **Preparation countdown** after the tutorial phase.
  - Early tutorial: player manually starts waves after reading/executing one lesson.
  - Later: a visible countdown creates pressure but can be paused/extended by earned actions or difficulty mode.
- **Milestone screens** every 5 or 10 waves.
  - Jan gets more unhinged / overlordish.
  - The outside world escalates its misunderstanding.
- **Small hero parties with stronger identities** instead of huge crowds.
  - Keep the map readable.
  - Use role combinations and objectives as pressure, not only count.

Do not implement 100 waves immediately. First, make the first 6-10 waves teach and entertain correctly.

## Immediate implementation order

### Slice 1 — Prologue wave contract and tutorial gates

Goal: define a renderer-free staged wave plan for the first six learning beats.

Likely files:

- `src/simulation/tutorialWavePlan.ts` or extend `fiveWaveContract.ts` with a new prologue contract.
- `src/simulation/fiveWaveContract.test.ts` or a new `tutorialWavePlan.test.ts`.
- `src/ui/wavePreviewView.ts` tests/copy.
- Docs: `docs/roadmap.md`, `docs/current-prototype.md`, `docs/story.md`.

Acceptance:

- Tests prove waves 1-6 introduce one primary concept each.
- Wave preview copy names the concept and the hero motivation.
- Existing freeform wave math remains available for later/non-tutorial mode, or is explicitly replaced for now.

### Slice 2 — Jan Janssen story presence

Goal: put Jan in the game’s framing without yet making him a full pathing/combat unit.

Likely files:

- `src/ui/titleView.ts`
- `src/ui/tutorialView.ts`
- `src/ui/wavePreviewView.ts`
- `src/ui/runEndingView.ts`
- `docs/story.md`

Acceptance:

- First-run title names Jan Janssen.
- Early wave copy explains the Turnip Box misunderstanding.
- Win/loss copy can escalate Jan’s self-image slightly.

### Slice 3 — Smaller stronger wave tuning

Goal: reduce early wave clutter and make each wave’s one threat visible.

Likely files:

- `src/content/heroes.ts`
- `src/content/balance.ts`
- `src/simulation/wavePlanning*`
- playtest harness/report files.

Acceptance:

- Early waves have fewer heroes.
- Each introduced role survives long enough to be seen but can be countered by the taught action.
- Deterministic playtest report shows wave composition and outcomes.

### Slice 4 — Door dead-end prevention/gating

Goal: prevent players from using Doors before the game has explained the role-specific rule, and/or change Door behavior based on the selected design option.

Acceptance:

- Door build action is hidden/disabled until its lesson wave, or preview copy explicitly warns what it does.
- No tutorial wave creates a “heroes wait behind a door forever” state.
- Tests cover invalidated/blocked role objectives.

### Slice 5 — Physical Jan design spike

Goal: decide whether Jan becomes an actual unit and loss condition.

Output first:

- A short design doc with options and tradeoffs.
- No implementation until the unit contract is clear.

Questions:

- Is Jan controllable?
- Does he fight?
- How does he path?
- What does “killed” mean compared with Turnip Box destruction?
- How does this affect save/load and 100-wave pacing?

## Current recommendation

Do **not** continue by adding another mechanic. The first next code slice should be the **Prologue wave contract and tutorial gates**. It directly addresses the biggest playtest finding: players do not know what the game is asking them to do.
