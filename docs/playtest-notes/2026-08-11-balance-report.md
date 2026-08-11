# Playtest Balance Report

Generated: 2026-08-11

This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.

## Recipe purposes

- **Undefended baseline** (`undefended`): Bad-layout control: proves the harness detects an obvious loss.
- **First-wave recipe only** (`first-wave-recipe`): Onboarding baseline: follows the player-guide recipe and then stops adding help.
- **Staged defense** (`staged-defense`): Solo-tuning baseline: player-guide wave 1, then one small post-wave Lair/Treasury/trap upgrade.

## Wave summaries

| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Undefended baseline | 1 | F3 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| First-wave recipe only | 1 | F3 | wave-complete | 20 | 16 | 3 | 6 | 1 | 2 | 1 | hero-escaped×2 |
| First-wave recipe only | 2 | F5 | game-over | 0 | 16 | 3 | 6 | 0 | 0 | 2 | heart-damaged×21 |
| Staged defense | 1 | F3 | wave-complete | 20 | 16 | 3 | 6 | 1 | 2 | 1 | hero-escaped×2 |
| Staged defense | 2 | F5 T1 | game-over | 0 | 9 | 2 | 12 | 0 | 1 | 2 | heart-damaged×21, hero-escaped×1, trap-triggered×1 |

## Reading the table

- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.
- **First-wave recipe only** proves onboarding, not the whole run. Later failure is acceptable unless wave 1 regresses.
- **Staged defense** is the current solo-tuning baseline for deciding whether wave 5 needs balance changes.

