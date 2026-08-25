# Playtest Balance Report

Generated: 2026-08-25

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then staged Lair, trap, rat, route-depth, and final-hold reinforcement upgrades.
  - After wave 3 failures: Need more lair space before stationing another rat.; Need more lair space before stationing another rat.
  - After wave 4 failures: That trap is already armed.; Not enough Materials: need 2.; Not enough Loot: need 2.; Not enough Loot: need 2.; Not enough Loot: need 2.
- **Trap-heavy baseline** (`trap-heavy`): Alternative tuning recipe: invests the first upgrade into redundant Spike Traps before adding treasure bait.
- **Treasury-heavy baseline** (`treasury-heavy`): Greedy tuning recipe: adds reachable Treasury pressure early so thief targeting remains visible in reports.

## Wave summaries

| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Undefended baseline | 1 | F1 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| First-wave recipe only | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| First-wave recipe only | 2 | F1 | wave-complete | 20 | 14 | 4 | 4 | 0 | 1 | 0 | hero-escaped×1 |
| First-wave recipe only | 3 | T1 | wave-complete | 20 | 18 | 5 | 6 | 1 | 0 | 0 | none |
| First-wave recipe only | 4 | F2 | wave-complete | 20 | 19 | 6 | 8 | 0 | 2 | 0 | hero-escaped×2 |
| First-wave recipe only | 5 | S1 | wave-complete | 20 | 23 | 7 | 10 | 1 | 0 | 0 | none |
| First-wave recipe only | 6 | F1 | wave-complete | 20 | 27 | 8 | 12 | 1 | 0 | 0 | none |
| First-wave recipe only | 7 | I1 | run-won | 20 | 31 | 9 | 14 | 1 | 0 | 1 | run-won×1 |
| Staged defense | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Staged defense | 2 | F1 | wave-complete | 20 | 8 | 2 | 8 | 0 | 1 | 0 | hero-escaped×1 |
| Staged defense | 3 | T1 | wave-complete | 20 | 7 | 2 | 11 | 1 | 0 | 0 | none |
| Staged defense | 4 | F2 | wave-complete | 20 | 5 | 2 | 14 | 0 | 2 | 0 | hero-escaped×2 |
| Staged defense | 5 | S1 | wave-complete | 20 | 5 | 1 | 20 | 1 | 0 | 0 | none |
| Staged defense | 6 | F1 | wave-complete | 20 | 9 | 2 | 22 | 1 | 0 | 0 | none |
| Staged defense | 7 | I1 | run-won | 20 | 13 | 3 | 24 | 1 | 0 | 1 | run-won×1 |
| Trap-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Trap-heavy baseline | 2 | F1 | wave-complete | 20 | 10 | 6 | 8 | 0 | 1 | 0 | hero-escaped×1 |
| Trap-heavy baseline | 3 | T1 | wave-complete | 20 | 14 | 7 | 10 | 1 | 0 | 0 | none |
| Trap-heavy baseline | 4 | F2 | wave-complete | 20 | 15 | 8 | 12 | 0 | 2 | 0 | hero-escaped×2 |
| Trap-heavy baseline | 5 | S1 | wave-complete | 20 | 19 | 9 | 14 | 1 | 0 | 0 | none |
| Trap-heavy baseline | 6 | F1 | wave-complete | 20 | 23 | 10 | 16 | 1 | 0 | 0 | none |
| Trap-heavy baseline | 7 | I1 | run-won | 20 | 27 | 11 | 18 | 1 | 0 | 1 | run-won×1 |
| Treasury-heavy baseline | 1 | F1 | wave-complete | 20 | 13 | 3 | 3 | 0 | 1 | 0 | hero-escaped×1 |
| Treasury-heavy baseline | 2 | F1 | wave-complete | 20 | 10 | 4 | 11 | 0 | 1 | 0 | hero-escaped×1 |
| Treasury-heavy baseline | 3 | T1 | wave-complete | 20 | 14 | 5 | 16 | 1 | 0 | 0 | none |
| Treasury-heavy baseline | 4 | F2 | wave-complete | 20 | 15 | 6 | 21 | 0 | 2 | 0 | hero-escaped×2 |
| Treasury-heavy baseline | 5 | S1 | wave-complete | 20 | 19 | 7 | 26 | 1 | 0 | 0 | none |
| Treasury-heavy baseline | 6 | F1 | wave-complete | 20 | 23 | 8 | 31 | 1 | 0 | 0 | none |
| Treasury-heavy baseline | 7 | I1 | run-won | 20 | 27 | 9 | 36 | 1 | 0 | 1 | run-won×1 |

## Reading the table

- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** now survives the full seven-lesson prologue because the tutorial arc uses smaller staged waves; keep the undefended control to catch pressure regressions.
- **Staged defense** is the current solo-tuning baseline carried forward from the old five-wave hold. It is intentionally overbuilt for the smaller seven-lesson prologue while the next balance pass redesigns guidance/actions.
- Inspector citations appear as `evidence-inspected×n`; escaping Inspectors remain separate `hero-escaped×n` aftermath events.
- The former final-hold upgrade is now legacy comparison data: mine side rock for materials, extend the connected Lair, rearm one spent trap, add three route traps, and station three final-screen rats. Some late upgrade attempts may be unaffordable under the smaller tutorial economy, which is useful evidence for the upcoming balance/guidance pass.
- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.

