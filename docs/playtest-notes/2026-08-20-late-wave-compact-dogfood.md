# Late-Wave Compact Dogfood — 2026-08-20

## Scope

- Live build under discussion: `https://simiono.com/overlord/?v=234fc61-restart`.
- Baseline commit for the shipped game behavior: `234fc61` (`feat: add seal corridor command`).
- Documentation follow-up commit: `8f48c9e` (`docs: update roadmap phases and status`).
- Goal: capture the first real-device evidence after the five-wave loop became winnable on phone, then define the next late-wave compact dogfood checks before adding new mechanics.

## Why this note exists

The project has moved from "does the loop exist?" to "can the player understand the loop without a narrator?" The deterministic harness already proves that the staged route can reach `run-won`. The current release-candidate risk is compact/mobile readability: the Planning window, contextual `Tile actions:`, command tray grouping, and second-tap wave confirmation all need to hold together during the late route-screen and final-hold decisions.

This note intentionally does **not** change mechanics. It turns the phone win screenshot and the staged dogfood URLs into an evidence checklist for the next implementation slice.

## Evidence captured so far

### Full phone run

- Result: reached the terminal `run-won` state on a real phone.
- Screenshot state: centered terminal modal with `Run survived` heading and the farmer-overlord ending copy.
- Readability result: the win card text and restart button fit the phone view; no obvious overlap with the dimmed dungeon/HUD behind the modal.
- Product implication: the short save-free five-wave loop is not just theoretically winnable in deterministic reports; it can be completed through the real compact UI.

### Current confidence

- The terminal win modal is readable enough for now.
- The complete-loop recipe remains valid after the recent compact UI, contextual tile-action, dogfood launcher, and `SEAL` slices.
- The next question is not whether to add bosses, Inspectors, saves, or art. It is whether late-wave planning can be understood by another player on the same phone surface.

## Staged dogfood URLs

Use a cache-busted `v=` value for the build under test.

- Route-screen checkpoint: `https://simiono.com/overlord/?v=<sha-or-note>&dogfood=route-screen`
- Final-hold checkpoint: `https://simiono.com/overlord/?v=<sha-or-note>&dogfood=final-hold`

The launchers skip the title card and open in deterministic wave-complete states:

- `route-screen`: after wave 3, focused on route-screen planning for the next specialist pressure.
- `final-hold`: after wave 4, focused on rearming, Lair depth, final rat/Guard placement, and committing to wave 5.

## Route-screen phone checklist

Open `?dogfood=route-screen` on a phone and answer:

1. Does the Planning window make it clear that the player should inspect the main Turnip route, not just read text?
2. When tapping route tiles, are `Tile actions: RAT` and/or `GUARD` visible in the moment where the player needs approach defenders?
3. Is the `BUILD` / `MON` / `INFO` tray understandable without remembering desktop keys?
4. Is `INFO` / `PAN` discoverable enough for inspecting route tiles, or does it feel like a hidden mode switch?
5. Does the Planning window cover too much of the field, or does the collapse/restore handle make inspection comfortable?
6. Does `Tap WAVE twice` read as useful safety, not as a broken first tap?

## Final-hold phone checklist

Open `?dogfood=final-hold` on a phone and answer:

1. Are fired traps visually obvious enough before reading the Planning window?
2. When tapping fired traps, is `Tile actions: REARM` visible at the right time?
3. Does the prompt make `LAIR` support feel like final-hold depth rather than optional decoration?
4. Does `SEAL` read as a useful corridor-correction tool, or is it just another unexplained `BUILD` chip?
5. Can the player tell when the final hold is ready enough to tap `WAVE` twice?
6. Does the terminal card remain readable if the run reaches `run-won` from this staged state?

## Pass/fail criteria for Phase 5 Slice 1

Pass for this evidence slice means:

- A note exists for the real phone `run-won` evidence.
- The staged route-screen/final-hold phone checklist is written and linked from the active docs.
- No feature breadth was added before checking the readability risk.
- The next implementation is evidence-driven: patch compact Planning-window/tile-action readability only if the staged dogfood exposes a concrete issue.

A failure to address in the next slice would be any of:

- The Planning window hides the field more than it helps.
- `Tile actions:` are not visible or not meaningful when the prompts mention them.
- The command tray makes late prep feel like mode hunting.
- `SEAL` appears in the tray but lacks enough preview/failure copy to be trusted.
- The player starts wave 5 early because `WAVE` confirmation or readiness copy is unclear.

## Not changed

- No wave composition, stats, pathfinding, recipe coordinates, or combat rules changed.
- No new roles, bosses, saves, persistence, procedural generation, or art pass were added.
- No claim is made that a fresh external tester can finish without help yet; that remains Phase 5 evidence work.
