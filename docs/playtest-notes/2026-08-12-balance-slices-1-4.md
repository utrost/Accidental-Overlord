# Playtest Balance Report

Generated: 2026-08-12

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then a small post-wave Lair, trap, and reinforcement upgrade.
- **Trap-heavy baseline** (`trap-heavy`): Alternative tuning recipe: invests the first upgrade into redundant Spike Traps before adding treasure bait.
- **Treasury-heavy baseline** (`treasury-heavy`): Greedy tuning recipe: adds reachable Treasury pressure early so thief targeting remains visible in reports.

## Wave summaries

| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Undefended baseline | 1 | F3 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| First-wave recipe only | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| First-wave recipe only | 2 | F5 | wave-complete | 20 | 17 | 4 | 11 | 1 | 4 | 1 | hero-escaped×4 |
| First-wave recipe only | 3 | F7 | game-over | 0 | 20 | 4 | 13 | 1 | 0 | 2 | heart-damaged×20 |
| Staged defense | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Staged defense | 2 | F5 | wave-complete | 20 | 11 | 2 | 15 | 1 | 4 | 1 | hero-escaped×4 |
| Staged defense | 3 | F6 S2 | game-over | 0 | 17 | 2 | 20 | 2 | 1 | 2 | heart-damaged×21, hero-escaped×1, trap-disarmed×1 |
| Trap-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Trap-heavy baseline | 2 | F5 | wave-complete | 20 | 13 | 6 | 15 | 1 | 4 | 1 | hero-escaped×4 |
| Trap-heavy baseline | 3 | F6 S2 | game-over | 0 | 16 | 6 | 18 | 1 | 1 | 2 | heart-damaged×21, hero-escaped×1, trap-disarmed×1 |
| Treasury-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Treasury-heavy baseline | 2 | F4 T2 | wave-complete | 20 | 7 | 4 | 19 | 1 | 5 | 2 | hero-escaped×5 |
| Treasury-heavy baseline | 3 | F7 T2 | game-over | 0 | 1 | 4 | 24 | 0 | 2 | 2 | heart-damaged×21, hero-escaped×2 |

## Reading the table

- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** proves onboarding, not the whole run. Later failure is acceptable unless wave 1 regresses.
- **Staged defense** is the current solo-tuning baseline for checking whether a reinforced post-wave plan reaches the next pressure step.
- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.

