# Playtest Balance Report

Generated: 2026-08-12

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then staged Lair, trap, and rat reinforcement upgrades.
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
| Staged defense | 4 | F6 S1 | game-over | 0 | 22 | 5 | 25 | 1 | 0 | 3 | heart-damaged×20 |
| Trap-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Trap-heavy baseline | 2 | F4 | wave-complete | 20 | 10 | 6 | 13 | 0 | 4 | 1 | hero-escaped×4 |
| Trap-heavy baseline | 3 | F4 S1 | game-over | 0 | 16 | 6 | 18 | 2 | 1 | 2 | heart-damaged×20, hero-escaped×1, trap-disarmed×1 |
| Treasury-heavy baseline | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Treasury-heavy baseline | 2 | F2 T2 | wave-complete | 20 | 17 | 5 | 18 | 2 | 2 | 1 | hero-escaped×2 |
| Treasury-heavy baseline | 3 | F4 T2 | game-over | 0 | 17 | 5 | 27 | 2 | 2 | 2 | heart-damaged×20, hero-escaped×2 |

## Reading the table

- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** proves onboarding, not the whole run. Later failure is acceptable unless wave 1 regresses.
- **Staged defense** is the current solo-tuning baseline. With the softened Rumor-per-hero threshold it now survives wave 3 after one Scout disarms a trap; wave 4 is the new earliest staged cliff.
- The current wave-3 defense-depth slice keeps double Scouts delayed until wave 4 and raises the Rumor threshold for extra hero count. This makes the staged second Lair/trap/rat reinforcement a viable beginner-defense baseline through wave 3, while trap-heavy and greedy layouts still expose useful failure modes.
- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.

