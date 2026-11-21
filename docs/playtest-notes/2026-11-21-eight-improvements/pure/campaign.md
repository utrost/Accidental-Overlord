# Playtest Balance Report

Generated: 2026-11-21 · Source revision: 84dc4531556bcf5527bc3f88c45ea6754340ae69

Evidence: **player-replay**. All runs start from the selected mission’s normal resources, map, and wave 1. Every command uses the same unlock and placement gates as player input. No resources, HP, wave numbers, or trap states are injected.

Timing: shared fixed 1/60-second simulation, configured 650 ms spawn cadence, and the actual mission victory threshold. Preparation includes 3 simulated seconds before each maintenance stage, after every successful command, and before starting a wave, to settle cooldowns and home movement. Regression tests compare complete outcomes and command transcripts at 30, 60, and 120 FPS; long-frame recovery is tested separately.

These deterministic runs prove reproducibility, not fresh-player understanding or real-phone performance. Historical dogfood query states are injected UI fixtures and are excluded from this report.

## Mission 1 — Root Cellar, Allegedly (`root-cellar-allegedly`)

Status: playable · Planned waves: 7 · Recipes: 5

### Recipe purposes

- **Undefended baseline** (`undefended`): No defense: the first Fighter must destroy the Box.
- **First-wave recipe only** (`first-wave-recipe`): Legal onboarding: two rats and two adjacent digs, with no locked Guard Zone.
- **Staged defense** (`staged-defense`): Add each teaching tool only after its prologue unlock.
- **Trap-heavy baseline** (`trap-heavy`): Wait for the trap unlock, then maintain two defended route traps.
- **Treasury-heavy baseline** (`treasury-heavy`): Use legal digging to fund two Treasury tiles after the Treasury unlock.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Root Cellar, Allegedly | Undefended baseline | 1 | F1 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| Root Cellar, Allegedly | First-wave recipe only | 1 | F1 | wave-complete | 20 | 13 | 5 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | First-wave recipe only | 2 | F1 | wave-complete | 20 | 14 | 6 | 4 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | First-wave recipe only | 3 | T1 | wave-complete | 20 | 18 | 7 | 6 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | First-wave recipe only | 4 | F2 | wave-complete | 20 | 19 | 8 | 8 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | First-wave recipe only | 5 | S1 | wave-complete | 20 | 23 | 9 | 10 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | First-wave recipe only | 6 | F1 | wave-complete | 20 | 27 | 10 | 12 | 1 | 0 | 1 | none |
| Root Cellar, Allegedly | First-wave recipe only | 7 | I1 | run-won | 20 | 31 | 11 | 14 | 1 | 0 | 1 | run-won×1 |
| Root Cellar, Allegedly | Staged defense | 1 | F1 | wave-complete | 20 | 13 | 5 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Staged defense | 2 | F1 | wave-complete | 20 | 13 | 8 | 5 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Staged defense | 3 | T1 | wave-complete | 20 | 17 | 5 | 8 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Staged defense | 4 | F2 | wave-complete | 20 | 12 | 4 | 13 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Staged defense | 5 | S1 | wave-complete | 20 | 12 | 3 | 16 | 0 | 1 | 0 | hero-escaped×1, trap-disarmed×1 |
| Root Cellar, Allegedly | Staged defense | 6 | F1 | wave-complete | 20 | 10 | 7 | 21 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Root Cellar, Allegedly | Staged defense | 7 | I1 | run-won | 20 | 11 | 7 | 25 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1, evidence-inspected×1, run-won×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 5 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 2 | F1 | wave-complete | 20 | 14 | 6 | 4 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 3 | T1 | wave-complete | 20 | 18 | 7 | 6 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Trap-heavy baseline | 4 | F2 | wave-complete | 20 | 19 | 8 | 8 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Trap-heavy baseline | 5 | S1 | wave-complete | 20 | 20 | 5 | 9 | 0 | 1 | 0 | hero-escaped×1, trap-disarmed×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 6 | F1 | wave-complete | 20 | 21 | 5 | 10 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 7 | I1 | run-won | 20 | 22 | 5 | 13 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1, evidence-inspected×1, run-won×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 5 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 2 | F1 | wave-complete | 20 | 13 | 8 | 5 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 3 | T1 | wave-complete | 20 | 17 | 1 | 10 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 4 | F2 | wave-complete | 20 | 18 | 2 | 15 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 5 | S1 | wave-complete | 20 | 22 | 3 | 20 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 6 | F1 | wave-complete | 20 | 26 | 4 | 25 | 1 | 0 | 1 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 7 | I1 | run-won | 20 | 30 | 5 | 30 | 1 | 0 | 1 | run-won×1 |

### Command transcripts

Lesson evaluation — Undefended baseline: not yet demonstrated (0/7 waves). Survival goal required.

<details>
<summary>Command transcript: Undefended baseline (0 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|

</details>

Lesson evaluation — First-wave recipe only: demonstrated (7/7 waves). Survival goal required.

<details>
<summary>Command transcript: First-wave recipe only (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (0,4) | OK |
| 0 | dig (1,4) | OK |
| 0 | dig (1,5) | OK |
| 0 | place-creature rat (1,5) | OK |

</details>

Lesson evaluation — Staged defense: demonstrated (7/7 waves). Survival goal required.

<details>
<summary>Command transcript: Staged defense (21 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (0,4) | OK |
| 0 | dig (1,4) | OK |
| 0 | dig (1,5) | OK |
| 0 | place-creature rat (1,5) | OK |
| 1 | dig (1,6) | OK |
| 2 | place-room treasury (0,7) | OK |
| 3 | dig (2,5) | OK |
| 3 | dig (2,6) | OK |
| 3 | place-room lair (1,4) | OK |
| 3 | place-room lair (1,5) | OK |
| 3 | place-creature rat (0,5) | OK |
| 3 | place-creature rat (0,8) | OK |
| 4 | dig (1,7) | OK |
| 4 | place-trap (0,2) | OK |
| 4 | place-trap (0,6) | OK |
| 5 | dig (1,0) | OK |
| 5 | dig (1,1) | OK |
| 5 | dig (1,2) | OK |
| 5 | place-door (0,1) | OK |
| 5 | rearm-trap (0,2) | OK |
| 6 | rearm-trap (0,2) | OK |

</details>

Lesson evaluation — Trap-heavy baseline: demonstrated (7/7 waves). Survival goal required.

<details>
<summary>Command transcript: Trap-heavy baseline (8 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (0,4) | OK |
| 0 | dig (1,4) | OK |
| 0 | dig (1,5) | OK |
| 0 | place-creature rat (1,5) | OK |
| 4 | place-trap (0,2) | OK |
| 4 | place-trap (0,6) | OK |
| 5 | rearm-trap (0,2) | OK |
| 6 | rearm-trap (0,2) | OK |

</details>

Lesson evaluation — Treasury-heavy baseline: demonstrated (7/7 waves). Survival goal required.

<details>
<summary>Command transcript: Treasury-heavy baseline (7 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (0,4) | OK |
| 0 | dig (1,4) | OK |
| 0 | dig (1,5) | OK |
| 0 | place-creature rat (1,5) | OK |
| 1 | dig (1,6) | OK |
| 2 | place-room treasury (0,6) | OK |
| 2 | place-room treasury (0,7) | OK |

</details>

## Mission 2 — Visible Wealth Was A Mistake (`visible-wealth-was-a-mistake`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 2 undefended Treasury** (`visible-wealth-undefended`): Defend the Box but leave the Treasury and escape route exposed.
- **Mission 2 guarded Treasury** (`visible-wealth-guarded`): Defend reachable Treasury bait with two nearby rats.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 1 | F1 | wave-complete | 20 | 22 | 1 | 7 | 1 | 0 | 0 | none |
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 2 | T1 | wave-complete | 20 | 20 | 2 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 3 | F1 T1 | wave-complete | 20 | 21 | 3 | 13 | 1 | 1 | 0 | hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 4 | F1 T2 | run-won | 20 | 19 | 4 | 18 | 1 | 2 | 0 | hero-escaped×2, run-won×1 |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 1 | F1 | wave-complete | 20 | 17 | 1 | 6 | 0 | 1 | 0 | hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 2 | T1 | wave-complete | 20 | 21 | 2 | 9 | 1 | 0 | 0 | none |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 3 | F1 T1 | wave-complete | 20 | 29 | 4 | 14 | 2 | 0 | 0 | none |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 4 | F1 T2 | run-won | 20 | 37 | 6 | 20 | 2 | 1 | 1 | hero-escaped×1, run-won×1 |

### Command transcripts

Lesson evaluation — Mission 2 undefended Treasury: not yet demonstrated (1 Treasury built · reserve 19/20 Loot). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 2 undefended Treasury (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room treasury (0,6) | OK |
| 0 | place-creature rat (10,9) | OK |

</details>

Lesson evaluation — Mission 2 guarded Treasury: demonstrated (1 Treasury built · reserve 37/20 Loot). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 2 guarded Treasury (3 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room treasury (0,6) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,7) | OK |

</details>

## Mission 3 — Suspicious Floor Technology (`suspicious-floor-technology`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 3 trap-and-rearm success** (`suspicious-floor-success`): Guard two route traps and pay to rearm only fired traps.
- **Mission 3 ignored rearm control** (`suspicious-floor-ignored-rearm`): The first Fighter consumes the route trap; the side trap remains exposed to Scouts. No wave or trap-state injection.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 1 | F1 | wave-complete | 20 | 15 | 4 | 7 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 2 | F1 S1 | wave-complete | 20 | 19 | 4 | 10 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 3 | F2 S1 | wave-complete | 20 | 23 | 4 | 14 | 1 | 2 | 0 | hero-escaped×2, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 4 | F1 S2 | run-won | 20 | 27 | 4 | 18 | 1 | 2 | 0 | hero-escaped×2, trap-disarmed×1, run-won×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 1 | F1 | wave-complete | 20 | 19 | 6 | 9 | 1 | 0 | 0 | trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 2 | F1 S1 | wave-complete | 20 | 23 | 7 | 12 | 1 | 1 | 0 | hero-escaped×1, trap-disarmed×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 3 | F2 S1 | game-over | 0 | 26 | 7 | 14 | 1 | 0 | 1 | heart-damaged×20 |

### Command transcripts

Lesson evaluation — Mission 3 trap-and-rearm success: demonstrated (3 fired · 3 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 3 trap-and-rearm success (7 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-creature rat (0,3) | OK |
| 0 | place-creature rat (0,5) | OK |
| 1 | rearm-trap (0,2) | OK |
| 2 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,2) | OK |

</details>

Lesson evaluation — Mission 3 ignored rearm control: not yet demonstrated (1 fired · 0 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 3 ignored rearm control (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,2) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-trap (1,2) | OK |
| 0 | place-creature rat (10,9) | OK |

</details>

## Mission 4 — Municipal Dungeon Rating (`municipal-dungeon-rating`)

Status: playable · Planned waves: 4 · Recipes: 4

### Recipe purposes

- **Mission 4 evidence-defense success** (`municipal-rating-intercepted`): Defend entry-side evidence with two rats at a widened junction; stop Inspectors before paperwork escapes.
- **Mission 4 evidence-defense success · hire-defenders** (`municipal-rating-intercepted-hire-defenders`): Defend entry-side evidence with two rats at a widened junction; stop Inspectors before paperwork escapes. Chosen supply trade: hire-defenders.
- **Mission 4 evidence-defense success · bring-tools** (`municipal-rating-intercepted-bring-tools`): Defend entry-side evidence with two rats at a widened junction; stop Inspectors before paperwork escapes. Chosen supply trade: bring-tools.
- **Mission 4 paperwork escape control** (`municipal-rating-paperwork-escaped`): Station a Box defender before building distant, unguarded evidence.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 1 | F1 | wave-complete | 20 | 17 | 9 | 14 | 1 | 0 | 0 | trap-triggered×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 2 | I1 | wave-complete | 20 | 21 | 10 | 16 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 3 | F1 I1 | wave-complete | 20 | 25 | 11 | 19 | 1 | 1 | 0 | hero-escaped×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 4 | F1 I2 | run-won | 20 | 37 | 14 | 25 | 3 | 0 | 0 | run-won×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · hire-defenders | 1 | F1 | wave-complete | 20 | 19 | 5 | 14 | 1 | 0 | 0 | trap-triggered×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · hire-defenders | 2 | I1 | wave-complete | 20 | 23 | 6 | 16 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · hire-defenders | 3 | F1 I1 | wave-complete | 20 | 27 | 7 | 19 | 1 | 1 | 0 | hero-escaped×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · hire-defenders | 4 | F1 I2 | run-won | 20 | 39 | 10 | 25 | 3 | 0 | 0 | run-won×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · bring-tools | 1 | F1 | wave-complete | 20 | 15 | 13 | 14 | 1 | 0 | 0 | trap-triggered×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · bring-tools | 2 | I1 | wave-complete | 20 | 19 | 14 | 16 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · bring-tools | 3 | F1 I1 | wave-complete | 20 | 23 | 15 | 19 | 1 | 1 | 0 | hero-escaped×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success · bring-tools | 4 | F1 I2 | run-won | 20 | 35 | 18 | 25 | 3 | 0 | 0 | run-won×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 1 | F1 | wave-complete | 20 | 20 | 7 | 13 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 2 | I1 | wave-complete | 20 | 21 | 8 | 16 | 0 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 3 | F1 I1 | wave-complete | 20 | 25 | 9 | 21 | 1 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 4 | F1 I2 | run-won | 20 | 29 | 10 | 29 | 1 | 2 | 0 | hero-escaped×2, evidence-inspected×2, run-won×1 |

### Command transcripts

Lesson evaluation — Mission 4 evidence-defense success: demonstrated (4 Inspectors intercepted). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 4 evidence-defense success (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,1) | OK |
| 0 | dig (1,1) | OK |
| 0 | place-creature rat (0,2) | OK |
| 0 | place-creature rat (1,1) | OK |

</details>

Supply choice — Hire defenders. Trade 4 Materials for 2 Loot: one more paid Rat, two fewer traps or Doors.

Lesson evaluation — Mission 4 evidence-defense success · hire-defenders: demonstrated (4 Inspectors intercepted). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 4 evidence-defense success · hire-defenders (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,1) | OK |
| 0 | dig (1,1) | OK |
| 0 | place-creature rat (0,2) | OK |
| 0 | place-creature rat (1,1) | OK |

</details>

Supply choice — Bring tools. Trade 2 Loot for 4 Materials: two traps or Doors, one fewer paid Rat; no new excavation.

Lesson evaluation — Mission 4 evidence-defense success · bring-tools: demonstrated (4 Inspectors intercepted). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 4 evidence-defense success · bring-tools (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,1) | OK |
| 0 | dig (1,1) | OK |
| 0 | place-creature rat (0,2) | OK |
| 0 | place-creature rat (1,1) | OK |

</details>

Lesson evaluation — Mission 4 paperwork escape control: not yet demonstrated (0 Inspectors intercepted). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 4 paperwork escape control (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (10,9) | OK |
| 0 | place-guard-zone (0,2) | OK |

</details>

## Mission 5 — Door With Aspirations (`door-with-aspirations`)

Status: playable · Planned waves: 4 · Recipes: 4

### Recipe purposes

- **Mission 5 Door delay success** (`door-delay-success`): Build a legal bypass and Door, then replace lost defenders between waves.
- **Mission 5 Door delay success · hire-defenders** (`door-delay-success-hire-defenders`): Build a legal bypass and Door, then replace lost defenders between waves. Chosen supply trade: hire-defenders.
- **Mission 5 Door delay success · bring-tools** (`door-delay-success-bring-tools`): Build a legal bypass and Door, then replace lost defenders between waves. Chosen supply trade: bring-tools.
- **Mission 5 no-Door control** (`door-delay-no-door-control`): One rat and no Door expose unmaintained route pressure; this is a weak-defense control, not an isolated Door efficacy comparison.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Door With Aspirations | Mission 5 Door delay success | 1 | F1 | wave-complete | 20 | 15 | 7 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 Door delay success | 2 | T1 | wave-complete | 20 | 19 | 8 | 11 | 1 | 0 | 0 | door-opened×1 |
| Door With Aspirations | Mission 5 Door delay success | 3 | F2 | wave-complete | 20 | 27 | 10 | 15 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 Door delay success | 4 | F2 T1 | run-won | 20 | 31 | 11 | 19 | 1 | 2 | 1 | hero-escaped×2, door-opened×1, run-won×1 |
| Door With Aspirations | Mission 5 Door delay success · hire-defenders | 1 | F1 | wave-complete | 20 | 17 | 3 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 Door delay success · hire-defenders | 2 | T1 | wave-complete | 20 | 21 | 4 | 11 | 1 | 0 | 0 | door-opened×1 |
| Door With Aspirations | Mission 5 Door delay success · hire-defenders | 3 | F2 | wave-complete | 20 | 29 | 6 | 15 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 Door delay success · hire-defenders | 4 | F2 T1 | run-won | 20 | 33 | 7 | 19 | 1 | 2 | 1 | hero-escaped×2, door-opened×1, run-won×1 |
| Door With Aspirations | Mission 5 Door delay success · bring-tools | 1 | F1 | wave-complete | 20 | 13 | 11 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 Door delay success · bring-tools | 2 | T1 | wave-complete | 20 | 17 | 12 | 11 | 1 | 0 | 0 | door-opened×1 |
| Door With Aspirations | Mission 5 Door delay success · bring-tools | 3 | F2 | wave-complete | 20 | 25 | 14 | 15 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 Door delay success · bring-tools | 4 | F2 T1 | run-won | 20 | 29 | 15 | 19 | 1 | 2 | 1 | hero-escaped×2, door-opened×1, run-won×1 |
| Door With Aspirations | Mission 5 no-Door control | 1 | F1 | wave-complete | 20 | 17 | 7 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 no-Door control | 2 | T1 | wave-complete | 20 | 21 | 8 | 11 | 1 | 0 | 0 | none |
| Door With Aspirations | Mission 5 no-Door control | 3 | F2 | game-over | 0 | 21 | 8 | 11 | 0 | 0 | 1 | heart-damaged×20 |

### Command transcripts

Lesson evaluation — Mission 5 Door delay success: demonstrated (1 Doors built · 2 openings). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 5 Door delay success (3 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-door (0,1) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

Supply choice — Hire defenders. Trade 4 Materials for 2 Loot: one more paid Rat, two fewer traps or Doors.

Lesson evaluation — Mission 5 Door delay success · hire-defenders: demonstrated (1 Doors built · 2 openings). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 5 Door delay success · hire-defenders (3 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-door (0,1) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

Supply choice — Bring tools. Trade 2 Loot for 4 Materials: two traps or Doors, one fewer paid Rat; no new excavation.

Lesson evaluation — Mission 5 Door delay success · bring-tools: demonstrated (1 Doors built · 2 openings). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 5 Door delay success · bring-tools (3 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-door (0,1) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

Lesson evaluation — Mission 5 no-Door control: not yet demonstrated (0 Doors built · 0 openings). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 5 no-Door control (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

## Mission 6 — Known Nuisance (`known-nuisance`)

Status: playable · Planned waves: 5 · Recipes: 4

### Recipe purposes

- **Mission 6 finale success** (`known-nuisance-success`): Combine budget bait, a route-safe Door, traps, Lairs, and paid maintenance.
- **Mission 6 finale success · supply-cart** (`known-nuisance-success-supply-cart`): Combine budget bait, a route-safe Door, traps, Lairs, and paid maintenance. Chosen supply trade: supply-cart.
- **Mission 6 finale success · quiet-cellar** (`known-nuisance-success-quiet-cellar`): Combine budget bait, a route-safe Door, traps, Lairs, and paid maintenance. Chosen supply trade: quiet-cellar.
- **Mission 6 neglected paperwork control** (`known-nuisance-neglected-paperwork`): Build evidence and bait without defenders; combined pressure must remain dangerous.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Known Nuisance | Mission 6 finale success | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success | 2 | F1 S1 | wave-complete | 20 | 19 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Known Nuisance | Mission 6 finale success | 3 | F1 T1 I1 | wave-complete | 20 | 23 | 1 | 32 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success | 4 | F1 S1 I1 | wave-complete | 20 | 25 | 1 | 37 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success | 5 | F1 T1 S1 I1 | run-won | 20 | 37 | 3 | 47 | 3 | 1 | 3 | hero-escaped×1, trap-triggered×1, door-opened×1, evidence-inspected×1, run-won×1 |
| Known Nuisance | Mission 6 finale success · supply-cart | 1 | F1 T1 | wave-complete | 20 | 16 | 5 | 29 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success · supply-cart | 2 | F1 S1 | wave-complete | 20 | 18 | 5 | 33 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Known Nuisance | Mission 6 finale success · supply-cart | 3 | F1 T1 I1 | wave-complete | 20 | 22 | 5 | 40 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success · supply-cart | 4 | F2 S1 I1 | wave-complete | 20 | 21 | 4 | 47 | 0 | 4 | 2 | hero-escaped×4, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success · supply-cart | 5 | F2 T1 S1 I1 | run-won | 20 | 27 | 4 | 57 | 2 | 3 | 3 | hero-escaped×3, trap-triggered×2, door-opened×1, evidence-inspected×1, run-won×1 |
| Known Nuisance | Mission 6 finale success · quiet-cellar | 1 | F1 T1 | wave-complete | 20 | 16 | 1 | 16 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success · quiet-cellar | 2 | F1 S1 | wave-complete | 20 | 18 | 1 | 20 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Known Nuisance | Mission 6 finale success · quiet-cellar | 3 | F1 T1 I1 | wave-complete | 20 | 22 | 1 | 27 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success · quiet-cellar | 4 | F1 S1 I1 | wave-complete | 20 | 24 | 1 | 32 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success · quiet-cellar | 5 | F1 T1 S1 I1 | run-won | 20 | 36 | 3 | 42 | 3 | 1 | 3 | hero-escaped×1, trap-triggered×1, door-opened×1, evidence-inspected×1, run-won×1 |
| Known Nuisance | Mission 6 neglected paperwork control | 1 | F1 T1 | game-over | 0 | 21 | 6 | 16 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1 |

### Command transcripts

Lesson evaluation — Mission 6 finale success: demonstrated (1 Treasury · 2 Lair · 1 Door · 6 fired/4 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 6 finale success (20 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | dig (1,0) | OK |
| 0 | dig (1,1) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-door (0,1) | OK |
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-room treasury (0,6) | OK |
| 0 | place-room lair (0,7) | OK |
| 0 | place-room lair (0,8) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,6) | OK |
| 0 | place-creature rat (0,7) | OK |
| 0 | place-creature rat (0,8) | OK |
| 1 | rearm-trap (0,2) | OK |
| 1 | place-creature rat (0,9) | OK |
| 2 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,2) | OK |
| 3 | place-creature rat (0,5) | OK |
| 4 | rearm-trap (0,2) | OK |

</details>

Supply choice — Order a supply cart. Pay 1 Loot for 4 Materials and +8 Rumor: cheaper than digging, but attract pressure sooner.

Lesson evaluation — Mission 6 finale success · supply-cart: demonstrated (1 Treasury · 2 Lair · 1 Door · 8 fired/6 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 6 finale success · supply-cart (23 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | dig (1,0) | OK |
| 0 | dig (1,1) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-door (0,1) | OK |
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-room treasury (0,6) | OK |
| 0 | place-room lair (0,7) | OK |
| 0 | place-room lair (0,8) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,6) | OK |
| 0 | place-creature rat (0,7) | OK |
| 0 | place-creature rat (0,8) | OK |
| 1 | rearm-trap (0,2) | OK |
| 1 | place-creature rat (0,9) | OK |
| 2 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,4) | OK |
| 3 | place-creature rat (0,5) | OK |
| 4 | rearm-trap (0,2) | OK |
| 4 | rearm-trap (0,4) | OK |
| 4 | place-creature rat (0,5) | OK |

</details>

Supply choice — Work quietly. Trade 6 Materials for 2 Loot and −8 Rumor: quieter pressure costs construction; digging back the Materials costs more Loot and raises Rumor again.

Lesson evaluation — Mission 6 finale success · quiet-cellar: demonstrated (1 Treasury · 2 Lair · 1 Door · 6 fired/4 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 6 finale success · quiet-cellar (23 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | dig (1,0) | OK |
| 0 | dig (1,1) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-door (0,1) | OK |
| 0 | dig (2,0) | OK |
| 0 | dig (2,1) | OK |
| 0 | dig (2,2) | OK |
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-room treasury (0,6) | OK |
| 0 | place-room lair (0,7) | OK |
| 0 | place-room lair (0,8) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,6) | OK |
| 0 | place-creature rat (0,7) | OK |
| 0 | place-creature rat (0,8) | OK |
| 1 | rearm-trap (0,2) | OK |
| 1 | place-creature rat (0,9) | OK |
| 2 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,2) | OK |
| 3 | place-creature rat (0,5) | OK |
| 4 | rearm-trap (0,2) | OK |

</details>

Lesson evaluation — Mission 6 neglected paperwork control: not yet demonstrated (1 Treasury · 0 Lair · 0 Door · 0 fired/0 rearmed). Optional mastery; Box survival determines completion.

<details>
<summary>Command transcript: Mission 6 neglected paperwork control (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room treasury (0,6) | OK |
| 0 | place-guard-zone (0,2) | OK |

</details>

## Challenge — Hold Twenty, Unfortunately (`hold-20`)

Status: playable · Planned waves: 20 · Recipes: 2

### Recipe purposes

- **Hold 20 staged proof** (`hold-20-staged-proof`): Maintain the Chapter 1 setup, grow Lair capacity, and replace casualties through twenty real runtime waves.
- **Hold 20 neglected control** (`hold-20-neglected-control`): No setup or injected resources: the exposed Box must fail.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Hold Twenty, Unfortunately | Hold 20 staged proof | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 2 | F1 S1 | wave-complete | 20 | 19 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 3 | F1 T1 S1 | wave-complete | 20 | 23 | 1 | 30 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 4 | F1 T1 I1 | wave-complete | 20 | 28 | 5 | 40 | 3 | 0 | 2 | trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 5 | F1 T1 S1 I1 | wave-complete | 20 | 31 | 4 | 50 | 2 | 2 | 3 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 6 | F3 T1 | wave-complete | 20 | 37 | 2 | 57 | 2 | 2 | 5 | hero-escaped×2, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 7 | F3 T1 S1 | wave-complete | 20 | 36 | 5 | 68 | 2 | 3 | 8 | hero-escaped×3, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 8 | F2 T1 S1 | wave-complete | 20 | 38 | 2 | 75 | 2 | 2 | 9 | hero-escaped×2, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 9 | F2 T1 I1 | wave-complete | 20 | 39 | 2 | 86 | 2 | 2 | 11 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 10 | F2 T1 S1 I2 | wave-complete | 20 | 45 | 2 | 99 | 2 | 4 | 13 | hero-escaped×4, trap-triggered×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 11 | F1 T1 S1 I2 | wave-complete | 20 | 45 | 1 | 112 | 1 | 4 | 14 | hero-escaped×4, trap-triggered×1, trap-disarmed×1, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 12 | F2 T1 I2 | wave-complete | 20 | 40 | 2 | 123 | 0 | 5 | 16 | hero-escaped×5, trap-triggered×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 13 | F1 T1 S2 I2 | wave-complete | 20 | 36 | 1 | 134 | 0 | 6 | 18 | hero-escaped×6, trap-disarmed×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 14 | F2 T1 S1 I2 | wave-complete | 20 | 34 | 2 | 147 | 1 | 5 | 20 | hero-escaped×5, trap-triggered×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 15 | F1 T1 S1 I3 | wave-complete | 20 | 30 | 1 | 160 | 0 | 6 | 22 | hero-escaped×6, trap-triggered×1, trap-disarmed×1, door-opened×1, evidence-inspected×3 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 16 | F1 T1 I2 | wave-complete | 20 | 31 | 2 | 171 | 1 | 3 | 23 | hero-escaped×3, trap-triggered×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 17 | F1 T1 S1 I1 | wave-complete | 20 | 30 | 1 | 179 | 1 | 3 | 25 | hero-escaped×3, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 18 | F1 T1 I2 | wave-complete | 20 | 35 | 3 | 191 | 2 | 2 | 27 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 19 | F2 T1 S1 I1 | wave-complete | 20 | 31 | 2 | 199 | 0 | 5 | 29 | hero-escaped×5, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 20 | F2 T2 S1 I2 | run-won | 20 | 27 | 1 | 212 | 1 | 6 | 31 | hero-escaped×6, trap-triggered×2, door-opened×1, evidence-inspected×2, run-won×1 |
| Hold Twenty, Unfortunately | Hold 20 neglected control | 1 | F1 T1 | game-over | 0 | 24 | 12 | 14 | 0 | 0 | 0 | heart-damaged×20 |

### Command transcripts

Lesson evaluation — Hold 20 staged proof: demonstrated (20/20 waves). Survival goal required.

<details>
<summary>Command transcript: Hold 20 staged proof (98 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | dig (1,0) | OK |
| 0 | dig (1,1) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-door (0,1) | OK |
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-room treasury (0,6) | OK |
| 0 | place-room lair (0,7) | OK |
| 0 | place-room lair (0,8) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,6) | OK |
| 0 | place-creature rat (0,7) | OK |
| 0 | place-creature rat (0,8) | OK |
| 1 | rearm-trap (0,2) | OK |
| 1 | place-creature rat (0,9) | OK |
| 2 | rearm-trap (0,2) | OK |
| 3 | dig (1,3) | OK |
| 3 | dig (1,4) | OK |
| 3 | dig (1,7) | OK |
| 3 | place-room lair (1,7) | OK |
| 3 | rearm-trap (0,2) | OK |
| 3 | rearm-trap (0,4) | OK |
| 3 | place-creature rat (0,5) | OK |
| 3 | place-creature rat (1,7) | OK |
| 4 | dig (1,8) | OK |
| 4 | place-room lair (1,8) | OK |
| 4 | rearm-trap (0,2) | OK |
| 4 | rearm-trap (0,4) | OK |
| 4 | place-creature rat (0,5) | OK |
| 4 | place-creature rat (1,8) | OK |
| 5 | place-guard-zone (0,9) | OK |
| 5 | rearm-trap (0,2) | OK |
| 5 | rearm-trap (0,4) | OK |
| 5 | place-creature rat (0,5) | OK |
| 6 | dig (1,5) | OK |
| 6 | dig (1,6) | OK |
| 6 | dig (1,9) | OK |
| 6 | place-room lair (1,9) | OK |
| 6 | rearm-trap (0,2) | OK |
| 6 | rearm-trap (0,4) | OK |
| 6 | place-creature rat (0,5) | OK |
| 6 | place-creature rat (0,6) | OK |
| 6 | place-creature rat (1,9) | OK |
| 7 | place-room lair (1,10) | OK |
| 7 | rearm-trap (0,2) | OK |
| 7 | rearm-trap (0,4) | OK |
| 7 | place-creature rat (0,6) | OK |
| 7 | place-creature rat (1,10) | OK |
| 7 | place-creature rat (2,10) | OK |
| 8 | dig (2,0) | OK |
| 8 | dig (2,1) | OK |
| 8 | place-trap (2,10) | OK |
| 8 | place-trap (4,10) | OK |
| 8 | rearm-trap (0,2) | OK |
| 8 | rearm-trap (0,4) | OK |
| 8 | place-creature rat (0,5) | OK |
| 9 | rearm-trap (0,2) | OK |
| 9 | rearm-trap (0,4) | OK |
| 9 | place-creature rat (0,6) | OK |
| 10 | dig (2,2) | OK |
| 10 | dig (2,3) | OK |
| 10 | place-trap (6,10) | OK |
| 10 | place-trap (8,10) | OK |
| 10 | rearm-trap (0,2) | OK |
| 10 | rearm-trap (0,4) | OK |
| 10 | place-creature rat (0,6) | OK |
| 11 | dig (2,4) | OK |
| 11 | rearm-trap (0,2) | OK |
| 11 | rearm-trap (0,4) | OK |
| 11 | place-creature rat (0,5) | OK |
| 12 | rearm-trap (0,2) | OK |
| 12 | rearm-trap (0,4) | OK |
| 12 | place-creature rat (0,6) | OK |
| 13 | dig (2,5) | OK |
| 13 | rearm-trap (0,2) | OK |
| 13 | rearm-trap (0,4) | OK |
| 13 | place-creature rat (0,6) | OK |
| 14 | rearm-trap (0,2) | OK |
| 14 | rearm-trap (0,4) | OK |
| 14 | place-creature rat (0,6) | OK |
| 15 | dig (2,6) | OK |
| 15 | rearm-trap (0,2) | OK |
| 15 | rearm-trap (0,4) | OK |
| 15 | place-creature rat (0,6) | OK |
| 16 | rearm-trap (0,2) | OK |
| 16 | rearm-trap (0,4) | OK |
| 16 | place-creature rat (0,5) | OK |
| 17 | dig (3,0) | OK |
| 17 | rearm-trap (0,2) | OK |
| 17 | rearm-trap (0,4) | OK |
| 17 | place-creature rat (0,6) | OK |
| 18 | rearm-trap (0,2) | OK |
| 18 | rearm-trap (0,4) | OK |
| 18 | place-creature rat (0,6) | OK |
| 19 | rearm-trap (0,2) | OK |
| 19 | rearm-trap (0,4) | OK |
| 19 | place-creature rat (0,6) | OK |

</details>

Lesson evaluation — Hold 20 neglected control: not yet demonstrated (0/20 waves). Survival goal required.

<details>
<summary>Command transcript: Hold 20 neglected control (0 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|

</details>

## Challenge — Special Delivery, Unfortunately (`special-delivery`)

Status: playable · Planned waves: 3 · Recipes: 4

### Recipe purposes

- **Delivery: wet approach, dry front posts** (`delivery-front-posts`): Protect both routes before the fork with dry stationed Rats, Lair capacity and paid trap maintenance. This front interception avoids wet walking.
- **Delivery: split defense** (`delivery-split-posts`): Keep a guarded delivery branch and an unguarded Box Rat. The wet main approach buys travel time before the Box; rearm manually.
- **Delivery: wet reinforcement post** (`delivery-wet-reinforcements`): A legal wet Guard Zone delays its own walking Rats as well as intruders. Compare actual wet departures with dry front posts; keep a separate delivery defender.
- **Delivery: neglected second crate** (`delivery-neglected-control`): No setup: the short delivery branch must fail while the original Box remains a separate objective.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Special Delivery, Unfortunately | Delivery: wet approach, dry front posts | 1 | F2 | wave-complete | 20 | 13 | 1 | 2 | 0 | 2 | 0 | hero-escaped×2, trap-triggered×1 · Delivery 8 HP · Wet departures: 0 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: wet approach, dry front posts | 2 | F2 S1 | wave-complete | 20 | 21 | 2 | 7 | 2 | 1 | 0 | hero-escaped×1, trap-triggered×1 · Delivery 8 HP · Wet departures: 0 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: wet approach, dry front posts | 3 | F4 | run-won | 20 | 33 | 4 | 14 | 3 | 1 | 1 | hero-escaped×1, trap-triggered×1, run-won×1 · Delivery 8 HP · Wet departures: 0 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: split defense | 1 | F2 | wave-complete | 20 | 20 | 3 | 4 | 2 | 0 | 0 | trap-triggered×2 · Delivery 8 HP · Wet departures: 2 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: split defense | 2 | F2 S1 | wave-complete | 20 | 28 | 3 | 9 | 2 | 1 | 0 | hero-escaped×1, trap-triggered×2 · Delivery 8 HP · Wet departures: 3 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: split defense | 3 | F4 | run-won | 20 | 44 | 5 | 17 | 4 | 0 | 0 | trap-triggered×2, run-won×1 · Delivery 8 HP · Wet departures: 4 intruder / 0 defender |
| Special Delivery, Unfortunately | Delivery: wet reinforcement post | 1 | F2 | wave-complete | 20 | 13 | 2 | 2 | 0 | 2 | 0 | hero-escaped×2, trap-triggered×1 · Delivery 8 HP · Wet departures: 0 intruder / 1 defender |
| Special Delivery, Unfortunately | Delivery: wet reinforcement post | 2 | F2 S1 | wave-complete | 20 | 21 | 3 | 7 | 2 | 1 | 0 | hero-escaped×1, trap-triggered×1 · Delivery 8 HP · Wet departures: 0 intruder / 1 defender |
| Special Delivery, Unfortunately | Delivery: wet reinforcement post | 3 | F4 | run-won | 20 | 33 | 5 | 14 | 3 | 1 | 1 | hero-escaped×1, trap-triggered×1, run-won×1 · Delivery 8 HP · Wet departures: 0 intruder / 1 defender |
| Special Delivery, Unfortunately | Delivery: neglected second crate | 1 | F2 | game-over | 20 | 18 | 10 | 0 | 0 | 0 | 0 | none · Delivery 0 HP · Wet departures: 3 intruder / 0 defender |

### Command transcripts

Lesson evaluation — Delivery: wet approach, dry front posts: demonstrated (3/3 waves · Box 20 HP · Delivery 8/8 HP). Survival goal required.

<details>
<summary>Command transcript: Delivery: wet approach, dry front posts (9 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room lair (0,3) | OK |
| 0 | place-room lair (0,4) | OK |
| 0 | place-trap (0,1) | OK |
| 0 | place-trap (0,6) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (1,4) | OK |
| 0 | place-creature rat (0,5) | OK |
| 1 | rearm-trap (0,1) | OK |
| 2 | rearm-trap (0,1) | OK |

</details>

Lesson evaluation — Delivery: split defense: demonstrated (3/3 waves · Box 20 HP · Delivery 8/8 HP). Survival goal required.

<details>
<summary>Command transcript: Delivery: split defense (11 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (10,9) | OK |
| 0 | place-room lair (2,5) | OK |
| 0 | place-guard-zone (2,6) | OK |
| 0 | place-creature rat (2,6) | OK |
| 0 | place-creature rat (2,5) | OK |
| 0 | place-trap (1,5) | OK |
| 0 | place-trap (0,7) | OK |
| 1 | rearm-trap (0,7) | OK |
| 1 | rearm-trap (1,5) | OK |
| 2 | rearm-trap (0,7) | OK |
| 2 | rearm-trap (1,5) | OK |

</details>

Lesson evaluation — Delivery: wet reinforcement post: demonstrated (3/3 waves · Box 20 HP · Delivery 8/8 HP). Survival goal required.

<details>
<summary>Command transcript: Delivery: wet reinforcement post (9 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room lair (0,4) | OK |
| 0 | place-guard-zone (0,6) | OK |
| 0 | place-creature rat (0,6) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (2,6) | OK |
| 0 | place-trap (0,1) | OK |
| 0 | place-trap (1,5) | OK |
| 1 | rearm-trap (0,1) | OK |
| 2 | rearm-trap (0,1) | OK |

</details>

Lesson evaluation — Delivery: neglected second crate: not yet demonstrated (0/3 waves · Box 20 HP · Delivery 0/8 HP). Survival goal required.

<details>
<summary>Command transcript: Delivery: neglected second crate (0 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|

</details>

## Reading the table

- Success recipes must reach their mission’s final wave with the Box alive. Every attempted command, including a rejection, appears above; a rejected command fails the regression gate.
- The undefended prologue and challenge controls fail on wave 1. Mission 2’s control can protect the Box while still losing Loot to escaping Thieves; survival alone is not proof of good Treasury defense.
- Mission 3’s ignored-rearm control reaches Scout disarm pressure through actual play. Mission 4’s control shows citation and escape events, without skipping the first wave.
- The Door success and weak no-Door control differ in defender placement and maintenance. They exercise Door behavior and failure pressure; they do not isolate the quantitative benefit of a Door.
- Challenge maintenance replaces casualties, pays for rearming, and digs adjacent rock when more Materials are needed. Coordinates and costs follow the same public rules as ordinary play.
- Box HP alone hides escaped Thieves, Scouts, morale-broken Fighters, and Inspectors. Read Loot, Rumor, casualties, and escape/citation events alongside survival.
- Missions 1–5 retain fixed teaching parties. Known Nuisance from wave 3 and Hold 20 from wave 6 add at most one pressure visitor: a Fighter at effective Rumor 40, replaced by an Inspector at 80 when evidence is reachable. Previews use the same rule.
- Human/device evidence and the longer intended mission durations remain unproven by accelerated simulation. Follow the browser smoke checklist and record real-session evidence separately.

