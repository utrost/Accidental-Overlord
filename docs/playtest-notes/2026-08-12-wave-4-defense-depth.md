# Playtest Balance Report

Generated: 2026-08-12

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then staged Lair, trap, rat, and route-depth reinforcement upgrades.
- **Trap-heavy baseline** (`trap-heavy`): Alternative tuning recipe: invests the first upgrade into redundant Spike Traps before adding treasure bait.
- **Treasury-heavy baseline** (`treasury-heavy`): Greedy tuning recipe: adds reachable Treasury pressure early so thief targeting remains visible in reports.

## Wave summaries

| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Undefended baseline | 1 | F3 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| First-wave recipe only | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| First-wave recipe only | 2 | F4 | wave-complete | 20 | 14 | 4 | 9 | 0 | 4 | 1 | hero-escaped×4 |
| First-wave recipe only | 3 | F5 | game-over | 0 | 20 | 4 | 13 | 2 | 0 | 2 | heart-damaged×21 |
| Staged defense | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Staged defense | 2 | F4 | wave-complete | 20 | 8 | 2 | 13 | 0 | 4 | 1 | hero-escaped×4 |
| Staged defense | 3 | F4 S1 | wave-complete | 20 | 19 | 5 | 23 | 4 | 1 | 3 | hero-escaped×1, trap-disarmed×1 |
| Staged defense | 4 | F6 S1 | wave-complete | 20 | 16 | 5 | 32 | 1 | 6 | 5 | hero-escaped×6 |
| Staged defense | 5 | F8 S1 | game-over | 0 | 19 | 5 | 34 | 1 | 0 | 6 | heart-damaged×20 |
| Trap-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Trap-heavy baseline | 2 | F4 | wave-complete | 20 | 10 | 6 | 13 | 0 | 4 | 1 | hero-escaped×4 |
| Trap-heavy baseline | 3 | F4 S1 | game-over | 0 | 16 | 6 | 18 | 2 | 1 | 2 | heart-damaged×20, hero-escaped×1, trap-disarmed×1 |
| Treasury-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Treasury-heavy baseline | 2 | F2 T2 | wave-complete | 20 | 17 | 5 | 18 | 2 | 2 | 1 | hero-escaped×2 |
| Treasury-heavy baseline | 3 | F4 T2 | game-over | 0 | 17 | 5 | 27 | 2 | 2 | 2 | heart-damaged×20, hero-escaped×2 |

## Reading the table

- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** proves onboarding, not the whole run. Later failure is acceptable unless wave 1 regresses.
- **Staged defense** is the current solo-tuning baseline. With the third route-depth upgrade it now survives wave 4 intact; wave 5 is the new earliest staged cliff.
- The current wave-4 defense-depth slice teaches an explicit route kill-zone extension rather than another global tuning change: connect one more Lair tile, then station three rats directly on the main approach. This catches enough fighters through morale breaks/escapes to preserve the Turnip Box, while trap-heavy and greedy layouts still fail earlier.
- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.

