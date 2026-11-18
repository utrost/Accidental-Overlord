# Active Roadmap

Updated 2026-11-18. This is the sole active implementation sequence. [Tracking issue #1](https://github.com/utrost/Accidental-Overlord/issues/1) contains the published audit; its checklists now reflect merged implementation, with physical-phone/player evidence #34 and public release #15 remaining. The [current prototype](current-prototype.md) describes behavior; [historical plans](history/README.md) retain earlier milestones.

## 1. Retain the runtime hardening

The P1 pass implemented timing/scheduler parity, route safety, reachable objectives, protected UI input, fresh interaction state, mission-aware waves/tutorials, recap maintenance, resize/short-viewport layout, legal balance recipes, and reproducible local release tooling. [P1 build evidence](playtest-notes/2026-11-17-p1-local-validation.md) records tests and limitations.

Exit: keep legal command replay identical at 30/60/120 FPS and after recoverable long frames; all seven scenarios remain selectable and completable. Public deployment [#15](https://github.com/utrost/Accidental-Overlord/issues/15) remains deferred under the local-only instruction.

## 2. Retain the verified P2 local implementation

| Work | Issues | Local behavior / exit criterion |
|---|---|---|
| Capacity, result cards, occupancy | [#13](https://github.com/utrost/Accidental-Overlord/issues/13), [#16](https://github.com/utrost/Accidental-Overlord/issues/16), [#17](https://github.com/utrost/Accidental-Overlord/issues/17) | Shared arrival assignment, all actual endings, symmetric Door exclusion; failed edits spend nothing |
| Owned state and rendering lifetimes | [#23](https://github.com/utrost/Accidental-Overlord/issues/23), [#24](https://github.com/utrost/Accidental-Overlord/issues/24) | One state identity; extracted renderers; repeated resets clear objects/tweens |
| Rural proof and asset families | [#18](https://github.com/utrost/Accidental-Overlord/issues/18), [#25](https://github.com/utrost/Accidental-Overlord/issues/25), [#26](https://github.com/utrost/Accidental-Overlord/issues/26), [#27](https://github.com/utrost/Accidental-Overlord/issues/27), [#28](https://github.com/utrost/Accidental-Overlord/issues/28), [#29](https://github.com/utrost/Accidental-Overlord/issues/29) | Phone/desktop proof precedes family; recognizable roles/materials/state and documented provenance |
| HUD, touch, combat, inspection | [#19](https://github.com/utrost/Accidental-Overlord/issues/19), [#30](https://github.com/utrost/Accidental-Overlord/issues/30) | 44-pixel targets, reachable mute, live HP/intent, bounded effects, legible phone views |
| Explicit gameplay additions | [#31](https://github.com/utrost/Accidental-Overlord/issues/31), [#32](https://github.com/utrost/Accidental-Overlord/issues/32), [#33](https://github.com/utrost/Accidental-Overlord/issues/33) | Bounded visible Rumor, seven actual authored maps, optional mastery with legal examples; [scoped decisions](p2-design-decisions.md) |
| Documentation and behavior gates | [#20](https://github.com/utrost/Accidental-Overlord/issues/20), [#21](https://github.com/utrost/Accidental-Overlord/issues/21), [#22](https://github.com/utrost/Accidental-Overlord/issues/22) | Current rules, one roadmap, dated history, mission-aware smoke checks, no historical wording gates |

Local automated exit met: full quality gate, updated legal balance/control report, all 17 native recipes including normal-clock Hold 20, bounded reset lifecycle, phone-size/desktop/short-landscape visual proof, clean retained artifact, and actual local rollback. The [P2 validation record](playtest-notes/2026-11-18-p2-local-validation.md) pins these checks. This establishes local implementation/automation; the next human/device exit below remains unfulfilled.

## 3. Retain the integrated illustrated family

[Graphics tracking issue #38](https://github.com/utrost/Accidental-Overlord/issues/38) sequences the production pass. The [playable benchmark](illustrated-cellar-benchmark.md) completes #39; the [six-character family](character-family.md) completes #42 with a size/silhouette sheet and small game exports. The [five-improvement pass](playability-pass.md) implements terrain/room detailing (#40/#43), close framing and optional follow (#41), procedural motion (#45), consolidated planning (#48) and later-mission supplies (#49). The [rural interface family](rural-interface.md) implements #44 across HUD, controls, inspection, planning, selection, introductions, recaps and results. Retain the integrated family with clean local viewport/focus/input/lifecycle proof and all 23 legal recipes. Human/device observations remain the next unfulfilled exit.

## 4. Validate the seeded Rumor Economy milestone

[Open-ended roadmap #52](https://github.com/utrost/Accidental-Overlord/issues/52) sequences the optional seeded prototype (#53), upgrades (#54), then roster (#55), world mechanics (#56) and persistence/longer sessions (#57). The [implemented contract](rumor-economy.md) bounds this first milestone to 12 raids, three upgrade choices, six tradeoffs and Fungus support. Keep all 23 original transcripts unchanged and require legal native seed-pack successes/controls, frame-rate parity, responsive choice/reset/inspection and build-pinned local evidence. The [build-pinned local exit](playtest-notes/2026-11-18-rumor-economy.md) is met: eighteen seeded native recipes per motion mode, three paid-adaptation controls, finite support, four-viewport focus/input/lifecycle proof and unchanged 23 legacy transcripts. The next local implementation adds Goose/Priest (#55), authored expansion/events (#56), versioned checkpoints and bounded extended sessions (#57); its [contract](rumor-economy.md) and [validation record](playtest-notes/2026-11-18-extended-cellar.md) separate current results from v1. Completion is tracked against the issue exit criteria and frozen local evidence.

## 5. Obtain unavailable player/device evidence

[#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains open: no phone or fresh player is available this pass. Use the [build-pinned protocol and evidence form](chapter-1-device-study.md). Observe first-move comprehension, tool/risk discovery, failures, maintenance, rotation, and a complete Hold 20 session on a physical phone. Record device, duration, screenshots, and assistance verbatim.

Exit: actual observations on the tested build, actionable findings, and follow-up fixes rechecked on that device. Automated screenshots/replay cannot satisfy this exit.

## 6. Release only after separate deployment authorization

Retain the tested local artifact, then deploy the same bytes to the existing target when credentials and authorization are available. Verify revision, assets, cache behavior, and all mission features against the served release. [Local release procedure](local-release-testing.md).

## Later work

[#35](https://github.com/utrost/Accidental-Overlord/issues/35) is implemented: connected-room capacity, pressure, attraction, messages, inspection, and previews share deterministic grouping and preserve tuning. [Refactor validation](playtest-notes/2026-11-18-room-group-consolidation.md).

New chapters, procedural maps and deeper bureaucracy require separate scope/design and player evidence. Survival checkpointing and extended sessions have the explicit local contract above; human pacing and broader balance remain unproven. They are not hidden requirements of this local P2 pass.
