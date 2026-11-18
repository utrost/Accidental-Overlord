# P2 Local Implementation and Validation — 2026-11-18

The four-hour local pass implements the available P2 work from [tracking issue #1](https://github.com/utrost/Accidental-Overlord/issues/1). [The issue status table](../p2-implementation-status.md) maps 19 locally implemented items, including the retained #13 capacity prerequisite, to behavior and verification. [#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains **unfulfilled**: the user confirmed that no physical phone or fresh player is available. Its [protocol and evidence form](../chapter-1-device-study.md) are ready. No public/Alice upload, push, or GitHub issue closure occurred.

## Tested build

The clean code revision is `d3eca22a16263b24b3722bc3806cbadb47a67227` on local branch `feat/p2-local-pass`. The retained artifact is `.tmp/releases/p2-validated`, served on loopback at `http://127.0.0.1:5194/overlord/`. Its [manifest](2026-11-18-p2-browser/release-manifest.json) identifies artifact `9b128efe17a5fca20f95462eb4b668f36cfd963b78dbf60458ed05d8531c36c7`. Later documentation/evidence commits do not replace these tested bytes.

[Independent clean builds](2026-11-18-p2-browser/build-reproducibility.json) produced 11 identical files. [Served-file verification](2026-11-18-p2-browser/served-files.json) matched all 24 ordinary/cache-busted responses and checked no-store metadata/public assets versus immutable hashed bundles. Public-host behavior remains untested under the local-only instruction.

## Implementation

- One renderer-independent run state replaces scene hydration/copy-back. Bounded dungeon/entity renderers own props, units, labels, effects, and teardown. Twelve repeated resets leave no entity objects, registries, focus graphics, or tweens; live beds follow actual occupants.
- Original rural vector art replaces the active placeholders: earth/rock, timber entry, leafy turnip crate, valuables, connected room borders/openings, straw beds, four intruder roles, Rats/Goblins, Doors, traps, and Guard territory. Shared room/trap tiles preserve both props. [Palette, light, scale, workflow and provenance](../p2-visual-style.md) are documented.
- Compact status/actions, shallow command groups, reachable mute/objectives, and 44-pixel controls support narrow screens. Touch taps commit on release, drags remain deliberate, and pinch/UI gestures do not spend resources. Unit inspection expands touch targets while prioritizing visible bodies. Confirmation prompts remain visible and cancel when context changes.
- All missions have correct win/loss cards and optional lesson evaluation; Hold 20's final recap preserves real statistics. Health, damage/death feedback, escape/home states, and live intent inspection explain combat. Reduced-motion settings suppress motion.
- Seven declared layout keys select distinct authored maps. Bounded late Rumor consequences share preview/runtime rules; fixed teaching waves remain explicit. Successful commands/events track visible optional mastery separately from required survival. [Design decisions](../p2-design-decisions.md) define the exact scope.
- Current documentation now separates implementation, future intent, and dated history. One active roadmap replaces overlapping slice narratives; behavioral gates replace brittle historical wording/source-count checks.

## Automated checks

The final source gate passed **542 Vitest tests across 78 files**, **8 Python release tests**, recursive documentation checks, TypeScript with unused-local checking, and the production build. The existing large Phaser bundle warning remains; this pass does not claim a smaller engine download.

Tests include 1,554 seeded mixed-command attempts over 126 waves, immutable failure/resource/route/capacity contracts, mission-aware rosters/results/goals, and complete recipe agreement at 30/60/120 FPS. Browser fixtures separately cover six-second frame recovery, timestamped mid-wave input, and hidden-tab resume.

The [legal balance report](latest-balance-report.md) and [machine-readable transcripts](2026-11-18-p2-browser/legal-replays.json) start from ordinary mission resources, wave 1, declared maps, and actual unlocks. There are no injected resources/HP/waves in these recipes. Preparation waits are three simulation seconds before maintenance, after each command, and before each wave. The report records success variants, actual defeats, escapes, trap maintenance, optional-goal misses, and each attempted command. Comparison controls establish observed outcomes, not an isolated causal measurement of every tool's effectiveness.

## Browser and visual evidence

The [reduced-motion browser result](2026-11-18-p2-browser/reduced-motion/results.json) passed **59 checks**, including native replay of **17 recipes, 187 construction commands, and 86 waves**. Its [per-wave results](2026-11-18-p2-browser/reduced-motion/native-replays.json) match HP, resources, spawns, defeats, escapes, and defender losses. The entire 20-wave challenge uses native tray/map input. No captured runtime errors or unhandled rejections occurred after the game became ready.

Firefox 159.0 uses exact 320×568, 390×844, 844×390, and 1440×900 iframe viewports, plus short desktop HUD checks. This environment uses the Canvas renderer. [Touch gestures](2026-11-18-p2-browser/reduced-motion/touch-gestures.json) use explicitly enabled Firefox testing capabilities; they are emulated native TouchEvents, not a phone. [Lifecycle evidence](2026-11-18-p2-browser/reduced-motion/p2-renderer-lifecycle.json) checks state identity, local entity creation, bed occupancy/movement/return, and cleanup.

[Visual capture metadata](2026-11-18-p2-browser/visuals/visual-proof.json) identifies staged family fixtures versus untouched mission starts. Review the [phone family](2026-11-18-p2-browser/visuals/family-390x844.png), [desktop family](2026-11-18-p2-browser/visuals/family-1440x900.png), [320-pixel grayscale family](2026-11-18-p2-browser/visuals/family-320x568-grayscale.png), and [untouched phone map](2026-11-18-p2-browser/visuals/starting-layout-390x844.png). Fixtures deliberately inject props/units/resources to compare art; they are not balance or player evidence. The [early style proof](2026-11-18-p2-browser/early-style-proof/metadata.json) was inspected before expanding the family; it is an uncommitted process snapshot, and its desktop capture was cropped. Final captures above are full-size and revision-pinned. Normal phone zoom prefers 0.85, capped by the authored-floor fit; staged wide fixtures can therefore use a lower fit zoom.

## Profiling and limits

The optional [before](2026-11-18-p2-browser/hud-before.json)/[after](2026-11-18-p2-browser/hud-after.json) compact maintenance HUD microbenchmark uses identical output hashes. Median CPU time for 1,000 calls fell from about 500 ms to 115 ms in this Node environment. The injected fixture measures renderer-free HUD construction only. It does not establish whole-game FPS, physical-phone performance, or human session duration.

Normal-clock automated replay and local rollback evidence are recorded after their final runs. They do not fulfill the physical-phone/fresh-player study. Role recognition, touch comfort, GPU/audio/thermal behavior, first-move comprehension, perceived difficulty, and actual human Hold 20 duration remain unobserved. [#34](https://github.com/utrost/Accidental-Overlord/issues/34) and public deployment [#15](https://github.com/utrost/Accidental-Overlord/issues/15) remain open; connected-room consolidation [#35](https://github.com/utrost/Accidental-Overlord/issues/35) is separate P3 work.
