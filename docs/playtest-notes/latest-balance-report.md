# Playtest Balance Report

Generated: 2026-11-17 · Source revision: eb4c6e4cb0a3a746b765bd0c2b826a27fede21bb (working tree)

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

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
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

<details>
<summary>Command transcript: Undefended baseline (0 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|

</details>

<details>
<summary>Command transcript: First-wave recipe only (4 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-creature rat (0,4) | OK |
| 0 | dig (1,4) | OK |
| 0 | dig (1,5) | OK |
| 0 | place-creature rat (1,5) | OK |

</details>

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

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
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

<details>
<summary>Command transcript: Mission 2 undefended Treasury (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-room treasury (0,6) | OK |
| 0 | place-creature rat (10,9) | OK |

</details>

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

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 1 | F1 | wave-complete | 20 | 15 | 4 | 7 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 2 | F1 S1 | wave-complete | 20 | 19 | 4 | 10 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 3 | F2 S1 | wave-complete | 20 | 23 | 4 | 14 | 1 | 2 | 0 | hero-escaped×2, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 4 | F1 S2 | run-won | 20 | 27 | 4 | 18 | 1 | 2 | 0 | hero-escaped×2, trap-disarmed×1, run-won×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 1 | F1 | wave-complete | 20 | 19 | 6 | 9 | 1 | 0 | 0 | trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 2 | F1 S1 | wave-complete | 20 | 23 | 7 | 12 | 1 | 1 | 0 | hero-escaped×1, trap-disarmed×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 3 | F2 S1 | game-over | 0 | 26 | 7 | 14 | 1 | 0 | 1 | heart-damaged×20 |

### Command transcripts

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

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 4 evidence-defense success** (`municipal-rating-intercepted`): Survive the incident with evidence and defended corridors; the event table also exposes paperwork that escapes.
- **Mission 4 paperwork escape control** (`municipal-rating-paperwork-escaped`): Defend the Box while leaving entry-side evidence unguarded.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 1 | F1 | wave-complete | 20 | 15 | 3 | 12 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 2 | I1 | wave-complete | 20 | 16 | 4 | 15 | 0 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 3 | F1 I1 | wave-complete | 20 | 20 | 5 | 20 | 1 | 1 | 1 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 evidence-defense success | 4 | F1 I2 | run-won | 20 | 21 | 6 | 27 | 0 | 3 | 1 | hero-escaped×3, trap-triggered×1, evidence-inspected×2, run-won×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 1 | F1 | wave-complete | 20 | 20 | 7 | 13 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 2 | I1 | wave-complete | 20 | 24 | 8 | 15 | 1 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 3 | F1 I1 | wave-complete | 20 | 32 | 10 | 19 | 2 | 0 | 0 | none |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 4 | F1 I2 | game-over | 0 | 32 | 10 | 25 | 0 | 2 | 1 | heart-damaged×20, hero-escaped×2, evidence-inspected×2 |

### Command transcripts

<details>
<summary>Command transcript: Mission 4 evidence-defense success (5 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-trap (0,2) | OK |
| 0 | place-trap (0,4) | OK |
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-creature rat (0,5) | OK |
| 0 | place-creature rat (0,6) | OK |

</details>

<details>
<summary>Command transcript: Mission 4 paperwork escape control (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-guard-zone (0,2) | OK |
| 0 | place-creature rat (10,9) | OK |

</details>

## Mission 5 — Door With Aspirations (`door-with-aspirations`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 5 Door delay success** (`door-delay-success`): Build a legal bypass and Door, then replace lost defenders between waves.
- **Mission 5 no-Door control** (`door-delay-no-door-control`): One rat and no Door expose unmaintained route pressure; this is a weak-defense control, not an isolated Door efficacy comparison.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Door With Aspirations | Mission 5 Door delay success | 1 | F1 | wave-complete | 20 | 12 | 13 | 12 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 Door delay success | 2 | T1 | wave-complete | 20 | 16 | 14 | 14 | 1 | 0 | 0 | door-opened×1 |
| Door With Aspirations | Mission 5 Door delay success | 3 | F2 | wave-complete | 20 | 24 | 16 | 18 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 Door delay success | 4 | F2 T1 | run-won | 20 | 28 | 17 | 22 | 1 | 2 | 1 | hero-escaped×2, door-opened×1, run-won×1 |
| Door With Aspirations | Mission 5 no-Door control | 1 | F1 | wave-complete | 20 | 17 | 7 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 no-Door control | 2 | T1 | wave-complete | 20 | 21 | 8 | 11 | 1 | 0 | 0 | none |
| Door With Aspirations | Mission 5 no-Door control | 3 | F2 | game-over | 0 | 21 | 8 | 11 | 0 | 0 | 1 | heart-damaged×20 |

### Command transcripts

<details>
<summary>Command transcript: Mission 5 Door delay success (6 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | dig (1,0) | OK |
| 0 | dig (1,1) | OK |
| 0 | dig (1,2) | OK |
| 0 | place-door (0,1) | OK |
| 0 | place-creature rat (0,4) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

<details>
<summary>Command transcript: Mission 5 no-Door control (2 attempts)</summary>

| After wave | Command | Result |
|---:|---|---|
| 0 | place-guard-zone (0,5) | OK |
| 0 | place-creature rat (0,5) | OK |

</details>

## Mission 6 — Known Nuisance (`known-nuisance`)

Status: playable · Planned waves: 5 · Recipes: 2

### Recipe purposes

- **Mission 6 finale success** (`known-nuisance-success`): Combine budget bait, a route-safe Door, traps, Lairs, and paid maintenance.
- **Mission 6 neglected paperwork control** (`known-nuisance-neglected-paperwork`): Build evidence and bait without defenders; combined pressure must remain dangerous.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Known Nuisance | Mission 6 finale success | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success | 2 | F1 S1 | wave-complete | 20 | 19 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Known Nuisance | Mission 6 finale success | 3 | F1 T1 I1 | wave-complete | 20 | 23 | 1 | 32 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success | 4 | F1 S1 I1 | wave-complete | 20 | 25 | 1 | 37 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success | 5 | F1 T1 S1 I1 | run-won | 20 | 37 | 3 | 47 | 3 | 1 | 3 | hero-escaped×1, trap-triggered×1, door-opened×1, evidence-inspected×1, run-won×1 |
| Known Nuisance | Mission 6 neglected paperwork control | 1 | F1 T1 | game-over | 0 | 21 | 6 | 16 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1 |

### Command transcripts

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

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Hold Twenty, Unfortunately | Hold 20 staged proof | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 2 | F1 S1 | wave-complete | 20 | 19 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 3 | F1 T1 S1 | wave-complete | 20 | 23 | 1 | 30 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 4 | F1 T1 I1 | wave-complete | 20 | 28 | 5 | 40 | 3 | 0 | 2 | trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 5 | F1 T1 S1 I1 | wave-complete | 20 | 31 | 4 | 50 | 2 | 2 | 3 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 6 | F2 T1 | wave-complete | 20 | 37 | 2 | 56 | 2 | 1 | 5 | hero-escaped×1, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 7 | F2 T1 S1 | wave-complete | 20 | 32 | 4 | 65 | 1 | 3 | 6 | hero-escaped×3, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 8 | F1 T1 S1 | wave-complete | 20 | 35 | 3 | 72 | 2 | 1 | 7 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 9 | F1 T1 I1 | wave-complete | 20 | 36 | 1 | 80 | 1 | 2 | 9 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 10 | F2 T1 S1 I1 | wave-complete | 20 | 39 | 3 | 91 | 2 | 3 | 12 | hero-escaped×3, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 11 | F1 T1 S1 I1 | wave-complete | 20 | 37 | 2 | 101 | 1 | 3 | 12 | hero-escaped×3, trap-triggered×1, trap-disarmed×1, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 12 | F2 T1 I1 | wave-complete | 20 | 33 | 1 | 108 | 0 | 4 | 14 | hero-escaped×4, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 13 | F1 T1 S2 I1 | wave-complete | 20 | 28 | 2 | 117 | 0 | 5 | 15 | hero-escaped×5, trap-disarmed×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 14 | F2 T1 S1 I1 | wave-complete | 20 | 24 | 1 | 125 | 0 | 5 | 16 | hero-escaped×5, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 15 | F1 T1 S1 I2 | wave-complete | 20 | 19 | 2 | 136 | 0 | 5 | 17 | hero-escaped×5, trap-triggered×1, trap-disarmed×1, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 16 | F1 T1 I1 | wave-complete | 20 | 21 | 1 | 143 | 1 | 2 | 17 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 17 | F1 T1 S1 | wave-complete | 20 | 19 | 2 | 149 | 1 | 2 | 19 | hero-escaped×2, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 18 | F1 T1 I1 | wave-complete | 20 | 25 | 2 | 157 | 2 | 1 | 20 | hero-escaped×1, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 19 | F2 T1 S1 | wave-complete | 20 | 21 | 1 | 162 | 0 | 4 | 21 | hero-escaped×4, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 20 | F2 T2 S1 I1 | run-won | 20 | 20 | 3 | 174 | 2 | 4 | 22 | hero-escaped×4, trap-triggered×2, door-opened×1, evidence-inspected×1, run-won×1 |
| Hold Twenty, Unfortunately | Hold 20 neglected control | 1 | F1 T1 | game-over | 0 | 24 | 12 | 14 | 0 | 0 | 0 | heart-damaged×20 |

### Command transcripts

<details>
<summary>Command transcript: Hold 20 staged proof (99 attempts)</summary>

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
| 7 | dig (2,0) | OK |
| 7 | place-room lair (1,10) | OK |
| 7 | rearm-trap (0,2) | OK |
| 7 | rearm-trap (0,4) | OK |
| 7 | place-creature rat (0,5) | OK |
| 7 | place-creature rat (1,10) | OK |
| 8 | dig (2,1) | OK |
| 8 | place-trap (2,10) | OK |
| 8 | place-trap (4,10) | OK |
| 8 | rearm-trap (0,2) | OK |
| 8 | place-creature rat (0,5) | OK |
| 9 | dig (2,2) | OK |
| 9 | rearm-trap (0,2) | OK |
| 9 | rearm-trap (0,4) | OK |
| 9 | place-creature rat (0,5) | OK |
| 9 | place-creature rat (0,6) | OK |
| 10 | dig (2,3) | OK |
| 10 | dig (2,4) | OK |
| 10 | place-trap (6,10) | OK |
| 10 | place-trap (8,10) | OK |
| 10 | rearm-trap (0,2) | OK |
| 10 | rearm-trap (0,4) | OK |
| 10 | place-creature rat (0,6) | OK |
| 10 | place-creature rat (2,10) | OK |
| 11 | rearm-trap (0,2) | OK |
| 11 | rearm-trap (0,4) | OK |
| 11 | place-creature rat (0,5) | OK |
| 12 | dig (2,5) | OK |
| 12 | rearm-trap (0,2) | OK |
| 12 | rearm-trap (0,4) | OK |
| 12 | place-creature rat (0,6) | OK |
| 13 | rearm-trap (0,2) | OK |
| 13 | rearm-trap (0,4) | OK |
| 13 | place-creature rat (0,6) | OK |
| 14 | dig (2,6) | OK |
| 14 | rearm-trap (0,2) | OK |
| 14 | rearm-trap (0,4) | OK |
| 14 | place-creature rat (0,6) | OK |
| 15 | rearm-trap (0,2) | OK |
| 15 | rearm-trap (0,4) | OK |
| 15 | place-creature rat (0,6) | OK |
| 16 | dig (3,0) | OK |
| 16 | rearm-trap (0,2) | OK |
| 16 | rearm-trap (0,4) | OK |
| 16 | place-creature rat (0,5) | OK |
| 17 | rearm-trap (0,2) | OK |
| 17 | rearm-trap (0,4) | OK |
| 17 | place-creature rat (0,6) | OK |
| 18 | rearm-trap (0,2) | OK |
| 18 | rearm-trap (0,4) | OK |
| 18 | place-creature rat (0,6) | OK |
| 19 | dig (3,1) | OK |
| 19 | rearm-trap (0,2) | OK |
| 19 | rearm-trap (0,4) | OK |
| 19 | place-creature rat (0,6) | OK |

</details>

<details>
<summary>Command transcript: Hold 20 neglected control (0 attempts)</summary>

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
- Fixed mission rosters currently ignore Rumor when choosing party composition. Rumor consequences remain separate gameplay work; these runs do not prove an adaptive-pressure system.
- Human/device evidence and the longer intended mission durations remain unproven by accelerated simulation. Follow the browser smoke checklist and record real-session evidence separately.

