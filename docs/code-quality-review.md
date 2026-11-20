# Code Quality Review

Local review updated 2026-11-20. Earlier counts and suggested slices are [archived](history/archived-2026-11-18-code-quality-review.md). Run `npm run check` for current automated counts; they are reported with build evidence rather than copied into multiple status documents.

## Implemented corrections

Runtime and harness share a fixed-step scheduler, mission thresholds, and timing. Legal recipes pass through unlock/command validation; injected fixtures are clearly separate. Route validation considers all Doors, specialists resolve role-reachable objectives/fallbacks, UI input is consumed, and reset allocates fresh interaction state.

The scene now owns one run-state identity rather than hydrating/copying simulation fields. Dungeon rendering and entity presentation lifetimes are bounded in separate modules. Renderer teardown covers objects, registries, labels, effects, and tweens; live bed updates avoid rebuilding terrain for occupant movement. Painted nine-role exports and milestone illustrations have retained originals, prompts and deterministic export metadata; native terrain/state art and interface chrome stay in their renderer modules.

Symmetric overlay compatibility prevents order-dependent Door combinations. Mission-specific generic endings remove duplicate special cases and report real state. Lesson counters update only after successful commands/events; optional mastery stays separate from survival. Rumor and authored maps have explicit design decisions and executable behavioral contracts.

Connected-room calculations now share one deterministic flood fill and footprint-bonus rule. Capacity, pressure, attraction, build messages, inspection, and placement previews use this module; [#35 evidence](playtest-notes/2026-11-18-room-group-consolidation.md) covers isolation, edges, repeated contact, and merging bonused groups without changing tuning.

## Remaining tradeoffs

- `main.ts` still coordinates camera, audio, input, modals, and HUD. Extract further only around a concrete lifecycle/ownership need; no broad framework rewrite is required.
- Parallel grids remain acceptable at this scale; connected-room queries share the same implementation and do not store a separate mutable index.
- Terrain props rebuild after map edits; live beds update independently. Measure actual physical-phone cost before adding caches/pooling complexity.
- Automated balance and native browser replay cannot establish first-time discovery, touch ergonomics, or real session duration. [#34](chapter-1-device-study.md) is unperformed.
- Public FTPS credentials/host behavior are unavailable; local release/rollback is tested, public activation is deferred.

## Gate policy

Keep rule tests behavioral and renderer-independent. Browser checks cover native input/layout/lifecycle; fixtures are labeled. Documentation checks validate link/schema health, not historical wording or source-call counts. Record exact revision, dirty flag, browser/device, and evidence type. Preserve historical reports as dated observations, not standing proof of current behavior.
