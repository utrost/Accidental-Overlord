# Playtest Balance Report

Generated: 2026-09-06

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Mission 1 — Root Cellar, Allegedly (`root-cellar-allegedly`)

Status: playable · Planned waves: 7 · Recipes: 5

### Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then staged Lair, trap, rat, route-depth, and final-hold reinforcement upgrades.
  - After wave 3 failures: Need more lair space before stationing another rat.; Need more lair space before stationing another rat.
  - After wave 4 failures: That trap is already armed.; Not enough Materials: need 2.; Not enough Loot: need 2.; Not enough Loot: need 2.; Not enough Loot: need 2.
- **Trap-heavy baseline** (`trap-heavy`): Alternative tuning recipe: invests the first upgrade into redundant Spike Traps before adding treasure bait.
- **Treasury-heavy baseline** (`treasury-heavy`): Greedy tuning recipe: adds reachable Treasury pressure early so thief targeting remains visible in reports.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Root Cellar, Allegedly | Undefended baseline | 1 | F1 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| Root Cellar, Allegedly | First-wave recipe only | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | First-wave recipe only | 2 | F1 | wave-complete | 20 | 14 | 4 | 4 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | First-wave recipe only | 3 | T1 | wave-complete | 20 | 18 | 5 | 6 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | First-wave recipe only | 4 | F2 | wave-complete | 20 | 19 | 6 | 8 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | First-wave recipe only | 5 | S1 | wave-complete | 20 | 23 | 7 | 10 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | First-wave recipe only | 6 | F1 | wave-complete | 20 | 27 | 8 | 12 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | First-wave recipe only | 7 | I1 | run-won | 20 | 31 | 9 | 14 | 1 | 0 | 1 | run-won×1 |
| Root Cellar, Allegedly | Staged defense | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Staged defense | 2 | F1 | wave-complete | 20 | 8 | 2 | 8 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Staged defense | 3 | T1 | wave-complete | 20 | 7 | 2 | 11 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Staged defense | 4 | F2 | wave-complete | 20 | 5 | 2 | 14 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Staged defense | 5 | S1 | wave-complete | 20 | 5 | 1 | 20 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Staged defense | 6 | F1 | wave-complete | 20 | 9 | 2 | 22 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Staged defense | 7 | I1 | run-won | 20 | 13 | 3 | 24 | 1 | 0 | 1 | run-won×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 2 | F1 | wave-complete | 20 | 10 | 6 | 8 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Trap-heavy baseline | 3 | T1 | wave-complete | 20 | 14 | 7 | 10 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Trap-heavy baseline | 4 | F2 | wave-complete | 20 | 15 | 8 | 12 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Trap-heavy baseline | 5 | S1 | wave-complete | 20 | 19 | 9 | 14 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Trap-heavy baseline | 6 | F1 | wave-complete | 20 | 23 | 10 | 16 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Trap-heavy baseline | 7 | I1 | run-won | 20 | 27 | 11 | 18 | 1 | 0 | 1 | run-won×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 2 | F1 | wave-complete | 20 | 10 | 4 | 11 | 0 | 1 | 0 | hero-escaped×1 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 3 | T1 | wave-complete | 20 | 14 | 5 | 16 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 4 | F2 | wave-complete | 20 | 15 | 6 | 21 | 0 | 2 | 0 | hero-escaped×2 |
| Root Cellar, Allegedly | Treasury-heavy baseline | 5 | S1 | wave-complete | 20 | 19 | 7 | 26 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 6 | F1 | wave-complete | 20 | 23 | 8 | 31 | 1 | 0 | 0 | none |
| Root Cellar, Allegedly | Treasury-heavy baseline | 7 | I1 | run-won | 20 | 27 | 9 | 36 | 1 | 0 | 1 | run-won×1 |

## Mission 2 — Visible Wealth Was A Mistake (`visible-wealth-was-a-mistake`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 2 undefended Treasury** (`visible-wealth-undefended`): Mission 2 bad-layout control: visible wealth draws a Thief who can steal and escape when Jan leaves the chest unguarded.
- **Mission 2 guarded Treasury** (`visible-wealth-guarded`): Mission 2 success baseline: place visible wealth with rats on the route and survive the short Treasury incident.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 2 | T1 | wave-complete | 20 | 18 | 1 | 6 | 0 | 1 | 0 | hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 undefended Treasury | 3 | F1 T1 | game-over | 0 | 15 | 1 | 8 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 1 | F1 | wave-complete | 20 | 17 | 1 | 6 | 0 | 1 | 0 | hero-escaped×1 |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 2 | T1 | wave-complete | 20 | 21 | 2 | 9 | 1 | 0 | 0 | none |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 3 | F1 T1 | wave-complete | 20 | 29 | 4 | 14 | 2 | 0 | 0 | none |
| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 4 | F1 T2 | run-won | 20 | 37 | 6 | 20 | 2 | 1 | 1 | hero-escaped×1, run-won×1 |

## Mission 3 — Suspicious Floor Technology (`suspicious-floor-technology`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 3 trap-and-rearm success** (`suspicious-floor-success`): Mission 3 success baseline: place route traps, keep rats close, and rearm fired floor danger before Scout pressure escalates.
  - After wave 1 failures: That trap is already armed.
  - After wave 2 failures: That trap is already armed.
  - After wave 3 failures: That trap is already armed.
- **Mission 3 ignored rearm control** (`suspicious-floor-ignored-rearm`): Mission 3 control: prove Scouts can disarm the obvious trap when Jan treats one fired spike floor as a complete plan.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 1 | F1 | wave-complete | 20 | 15 | 4 | 7 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 2 | F1 S1 | wave-complete | 20 | 19 | 4 | 10 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 3 | F2 S1 | wave-complete | 20 | 23 | 4 | 14 | 1 | 2 | 0 | hero-escaped×2, trap-triggered×1 |
| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 4 | F1 S2 | run-won | 20 | 27 | 4 | 18 | 1 | 2 | 0 | hero-escaped×2, trap-disarmed×1, run-won×1 |
| Suspicious Floor Technology | Mission 3 ignored rearm control | 2 | F1 S1 | game-over | 0 | 17 | 5 | 8 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1, trap-disarmed×1 |

## Mission 4 — Municipal Dungeon Rating (`municipal-dungeon-rating`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 4 inspector-intercept success** (`municipal-rating-intercepted`): Mission 4 success baseline: build clear evidence, then station rats on the exit route so filed citations do not escape as official Rumor.
- **Mission 4 paperwork escape control** (`municipal-rating-paperwork-escaped`): Mission 4 control: prove an Inspector can inspect evidence and escape with paperwork when Jan builds suspicious things but leaves the exit unguarded.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Municipal Dungeon Rating | Mission 4 inspector-intercept success | 1 | F1 | wave-complete | 20 | 15 | 3 | 12 | 0 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Municipal Dungeon Rating | Mission 4 inspector-intercept success | 2 | I1 | wave-complete | 20 | 16 | 4 | 15 | 0 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 inspector-intercept success | 3 | F1 I1 | wave-complete | 20 | 20 | 5 | 20 | 1 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 inspector-intercept success | 4 | F1 I2 | run-won | 20 | 24 | 6 | 26 | 1 | 2 | 0 | hero-escaped×2, evidence-inspected×1, run-won×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 2 | I1 | wave-complete | 20 | 19 | 7 | 14 | 0 | 1 | 0 | hero-escaped×1, evidence-inspected×1 |
| Municipal Dungeon Rating | Mission 4 paperwork escape control | 3 | F1 I1 | game-over | 0 | 19 | 7 | 17 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1, evidence-inspected×1 |

## Mission 5 — Door With Aspirations (`door-with-aspirations`)

Status: playable · Planned waves: 4 · Recipes: 2

### Recipe purposes

- **Mission 5 Door delay success** (`door-delay-success`): Mission 5 success baseline: build one route-safe Door and use the bought time to let rats cover the reopened corridor.
- **Mission 5 no-Door control** (`door-delay-no-door-control`): Mission 5 control: leave the corridor open so raw route pressure reaches the Turnip Box without a visible Door delay event.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Door With Aspirations | Mission 5 Door delay success | 1 | F1 | wave-complete | 20 | 12 | 11 | 12 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 Door delay success | 2 | T1 | wave-complete | 20 | 16 | 12 | 14 | 1 | 0 | 0 | door-opened×1 |
| Door With Aspirations | Mission 5 Door delay success | 3 | F2 | wave-complete | 20 | 24 | 14 | 18 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 Door delay success | 4 | F2 T1 | run-won | 20 | 28 | 15 | 22 | 1 | 2 | 1 | hero-escaped×2, door-opened×1, run-won×1 |
| Door With Aspirations | Mission 5 no-Door control | 1 | F1 | wave-complete | 20 | 17 | 7 | 9 | 0 | 1 | 0 | hero-escaped×1 |
| Door With Aspirations | Mission 5 no-Door control | 2 | T1 | wave-complete | 20 | 21 | 8 | 11 | 1 | 0 | 0 | none |
| Door With Aspirations | Mission 5 no-Door control | 3 | F2 | wave-complete | 20 | 29 | 10 | 15 | 2 | 0 | 0 | none |
| Door With Aspirations | Mission 5 no-Door control | 4 | F2 T1 | game-over | 0 | 29 | 10 | 16 | 0 | 1 | 1 | heart-damaged×20, hero-escaped×1 |

## Mission 6 — Known Nuisance (`known-nuisance`)

Status: playable · Planned waves: 5 · Recipes: 2

### Recipe purposes

- **Mission 6 finale success** (`known-nuisance-success`): Mission 6 success baseline: combine Treasury bait, route-safe Door delay, rearmed trap damage, and guarded paperwork exits.
- **Mission 6 neglected paperwork control** (`known-nuisance-neglected-paperwork`): Mission 6 control: build tempting evidence and loot but neglect the exit, proving the finale can fail for an understandable combined-pressure reason.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Known Nuisance | Mission 6 finale success | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Known Nuisance | Mission 6 finale success | 2 | F1 S1 | wave-complete | 20 | 21 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Known Nuisance | Mission 6 finale success | 3 | F1 T1 I1 | wave-complete | 20 | 29 | 2 | 33 | 2 | 1 | 1 | hero-escaped×1, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success | 4 | F1 S1 I1 | wave-complete | 20 | 33 | 1 | 40 | 1 | 2 | 1 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Known Nuisance | Mission 6 finale success | 5 | F1 T1 S1 I1 | run-won | 20 | 45 | 3 | 50 | 3 | 1 | 1 | hero-escaped×1, trap-triggered×1, door-opened×1, evidence-inspected×1, run-won×1 |
| Known Nuisance | Mission 6 neglected paperwork control | 1 | F1 T1 | game-over | 0 | 21 | 6 | 16 | 0 | 1 | 0 | heart-damaged×20, hero-escaped×1 |

## Challenge — Hold Twenty, Unfortunately (`hold-20`)

Status: planned · Planned waves: 20 · Recipes: 2

### Recipe purposes

- **Hold 20 staged proof** (`hold-20-staged-proof`): Challenge proof probe: reuse the Chapter 1 finale setup, then add milestone maintenance to prove the first fifteen hidden challenge waves before exposing the mode.
- **Hold 20 neglected control** (`hold-20-neglected-control`): Challenge control: run the all-tools challenge with no setup so the report proves obvious neglect still fails immediately.

### Wave summaries

| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Hold Twenty, Unfortunately | Hold 20 staged proof | 1 | F1 T1 | wave-complete | 20 | 17 | 1 | 21 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 2 | F1 S1 | wave-complete | 20 | 21 | 1 | 25 | 1 | 1 | 0 | hero-escaped×1, trap-triggered×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 3 | F1 T1 S1 | wave-complete | 20 | 26 | 2 | 29 | 2 | 1 | 1 | hero-escaped×1, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 4 | F1 T1 I1 | wave-complete | 20 | 34 | 2 | 37 | 2 | 1 | 1 | hero-escaped×1, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 5 | F1 T1 S1 I1 | wave-complete | 20 | 38 | 1 | 45 | 1 | 3 | 1 | hero-escaped×3, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 6 | F2 T1 | wave-complete | 20 | 47 | 3 | 53 | 3 | 0 | 2 | door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 7 | F2 T1 S1 | wave-complete | 20 | 53 | 5 | 62 | 3 | 1 | 3 | hero-escaped×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 8 | F1 T1 S1 | wave-complete | 20 | 56 | 5 | 68 | 2 | 1 | 3 | hero-escaped×1, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 9 | F1 T1 I1 | wave-complete | 20 | 54 | 6 | 76 | 1 | 2 | 3 | hero-escaped×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 10 | F2 T1 S1 I1 | wave-complete | 20 | 63 | 9 | 87 | 3 | 2 | 3 | hero-escaped×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 11 | F1 T1 S1 I1 | wave-complete | 20 | 64 | 10 | 95 | 1 | 3 | 3 | hero-escaped×3, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 12 | F2 T1 I1 | wave-complete | 20 | 62 | 11 | 102 | 0 | 4 | 3 | hero-escaped×4, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 13 | F1 T1 S2 I1 | wave-complete | 20 | 71 | 14 | 113 | 3 | 2 | 4 | hero-escaped×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 14 | F2 T1 S1 I1 | wave-complete | 20 | 80 | 17 | 124 | 3 | 2 | 5 | hero-escaped×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 15 | F1 T1 S1 I2 | wave-complete | 20 | 85 | 19 | 136 | 2 | 3 | 6 | hero-escaped×3, door-opened×1, evidence-inspected×2 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 16 | F1 T1 I1 | wave-complete | 20 | 77 | 9 | 142 | 0 | 3 | 6 | hero-escaped×3, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 17 | F1 T1 S1 | wave-complete | 20 | 75 | 8 | 146 | 0 | 3 | 6 | hero-escaped×3, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 18 | F1 T1 I1 | wave-complete | 20 | 76 | 7 | 153 | 1 | 2 | 7 | hero-escaped×2, trap-triggered×2, door-opened×1, evidence-inspected×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 19 | F2 T1 S1 | wave-complete | 20 | 77 | 6 | 159 | 1 | 3 | 7 | hero-escaped×3, trap-triggered×2, door-opened×1 |
| Hold Twenty, Unfortunately | Hold 20 staged proof | 20 | F2 T2 S1 I1 | run-won | 20 | 79 | 6 | 170 | 2 | 4 | 7 | hero-escaped×4, trap-triggered×2, door-opened×1, evidence-inspected×1, run-won×1 |
| Hold Twenty, Unfortunately | Hold 20 neglected control | 1 | F1 T1 | game-over | 0 | 24 | 12 | 14 | 0 | 0 | 0 | heart-damaged×20 |

## Reading the table

- Each mission section lists only recipes run against that mission state and wave plan, so Mission 1 prologue tuning no longer mixes with Mission 2 Treasury evidence.
- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** now survives the full seven-lesson prologue because the tutorial arc uses smaller staged waves; keep the undefended control to catch pressure regressions.
- **Staged defense** is the current solo-tuning baseline carried forward from the old five-wave hold. It is intentionally overbuilt for the smaller seven-lesson prologue while balance work catches up to the new teaching order.
- Post-wave guidance now follows the seven-lesson prologue order: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork.
- Inspector citations appear as `evidence-inspected×n`; escaping Inspectors remain separate `hero-escaped×n` aftermath events.
- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.
- Mission 2 proves visible wealth can become bait: the undefended Treasury recipe should show a thief escape, while the guarded Treasury recipe should survive the four-wave incident.
- Mission 3 proves Spike Trap lessons separately: the success recipe should fire and rearm traps, while the ignored-rearm recipe should expose Scout disarm pressure.
- Mission 4 proves Inspector pressure separately: the success recipe should show evidence citations while surviving the incident, while the control recipe should show an Inspector escape.
- Mission 5 proves Doors as delay valves: the success recipe should show a Door opening event while still surviving, while the no-Door control should expose raw route pressure.
- Mission 6 proves the Chapter 1 finale separately: the success recipe should survive mixed economy, trap, Door, and paperwork pressure, while the neglected-paperwork control should show an understandable failure.
- The staged proof now reaches wave 20 with HP remaining, while the neglected control fails immediately; keep the challenge hidden until selector density and runtime milestone presentation are proven.

