# Completed implementation milestones — snapshot 2026-11-19

Historical snapshot archived 2026-11-20. Use the [active roadmap](../roadmap.md) for remaining work. This records the completed implementation sequence as it stood on November 19. [Tracking issue #1](https://github.com/utrost/Accidental-Overlord/issues/1) contains the published audit; its checklists now reflect merged implementation, with physical-phone/player evidence #34 and public release #15 remaining. The [current prototype](../current-prototype.md) describes behavior; [historical plans](../history/README.md) retain earlier milestones.

## 1. Retain the runtime hardening

The P1 pass implemented timing/scheduler parity, route safety, reachable objectives, protected UI input, fresh interaction state, mission-aware waves/tutorials, recap maintenance, resize/short-viewport layout, legal balance recipes, and reproducible local release tooling. [P1 build evidence](../playtest-notes/2026-11-17-p1-local-validation.md) records tests and limitations.

Exit: keep legal command replay identical at 30/60/120 FPS and after recoverable long frames; all seven scenarios remain selectable and completable. Public deployment [#15](https://github.com/utrost/Accidental-Overlord/issues/15) remains deferred under the local-only instruction.

## 2. Retain the verified P2 local implementation

| Work | Issues | Local behavior / exit criterion |
|---|---|---|
| Capacity, result cards, occupancy | [#13](https://github.com/utrost/Accidental-Overlord/issues/13), [#16](https://github.com/utrost/Accidental-Overlord/issues/16), [#17](https://github.com/utrost/Accidental-Overlord/issues/17) | Shared arrival assignment, all actual endings, symmetric Door exclusion; failed edits spend nothing |
| Owned state and rendering lifetimes | [#23](https://github.com/utrost/Accidental-Overlord/issues/23), [#24](https://github.com/utrost/Accidental-Overlord/issues/24) | One state identity; extracted renderers; repeated resets clear objects/tweens |
| Rural proof and asset families | [#18](https://github.com/utrost/Accidental-Overlord/issues/18), [#25](https://github.com/utrost/Accidental-Overlord/issues/25), [#26](https://github.com/utrost/Accidental-Overlord/issues/26), [#27](https://github.com/utrost/Accidental-Overlord/issues/27), [#28](https://github.com/utrost/Accidental-Overlord/issues/28), [#29](https://github.com/utrost/Accidental-Overlord/issues/29) | Phone/desktop proof precedes family; recognizable roles/materials/state and documented provenance |
| HUD, touch, combat, inspection | [#19](https://github.com/utrost/Accidental-Overlord/issues/19), [#30](https://github.com/utrost/Accidental-Overlord/issues/30) | 44-pixel targets, reachable mute, live HP/intent, bounded effects, legible phone views |
| Explicit gameplay additions | [#31](https://github.com/utrost/Accidental-Overlord/issues/31), [#32](https://github.com/utrost/Accidental-Overlord/issues/32), [#33](https://github.com/utrost/Accidental-Overlord/issues/33) | Bounded visible Rumor, seven actual authored maps, optional mastery with legal examples; [scoped decisions](../p2-design-decisions.md) |
| Documentation and behavior gates | [#20](https://github.com/utrost/Accidental-Overlord/issues/20), [#21](https://github.com/utrost/Accidental-Overlord/issues/21), [#22](https://github.com/utrost/Accidental-Overlord/issues/22) | Current rules, one roadmap, dated history, mission-aware smoke checks, no historical wording gates |

Local automated exit met: full quality gate, updated legal balance/control report, all 17 native recipes including normal-clock Hold 20, bounded reset lifecycle, phone-size/desktop/short-landscape visual proof, clean retained artifact, and actual local rollback. The [P2 validation record](../playtest-notes/2026-11-18-p2-local-validation.md) pins these checks. This establishes local implementation/automation; the next human/device exit below remains unfulfilled.

## 3. Retain the integrated illustrated family

[Graphics tracking issue #38](https://github.com/utrost/Accidental-Overlord/issues/38) sequences the production pass. The [playable benchmark](../illustrated-cellar-benchmark.md) completes #39; the [six-character family](../character-family.md) completes #42 with a size/silhouette sheet and small game exports. The [five-improvement pass](../playability-pass.md) implements terrain/room detailing (#40/#43), close framing and optional follow (#41), procedural motion (#45), consolidated planning (#48) and later-mission supplies (#49). The [rural interface family](../rural-interface.md) implements #44 across HUD, controls, inspection, planning, selection, introductions, recaps and results. Retain the integrated family with clean local viewport/focus/input/lifecycle proof and all 23 legal recipes. Human/device observations remain the next unfulfilled exit.

## 4. Retain optional Rumor Economy and extended cellar play

[Roadmap #52](https://github.com/utrost/Accidental-Overlord/issues/52) separates the original 12-raid foundation/upgrades (#53/#54) from roster (#55), world mechanics (#56) and resumable extended sessions (#57). All four follow-up areas are implemented locally: Angry Goose, Priest, two authored expansion pockets with announced entrances/events, and versioned checkpoints with deliberate continuation/retirement. The [current contract](../rumor-economy.md) defines finite support, 24×24/two-sector boards, five intruders, 24 defenders, capped pressure and a 240-raid session ceiling. All seven original scenarios retain their behavior.

The [historical first-milestone evidence](../playtest-notes/2026-11-18-rumor-economy.md) remains v1 evidence. The [retained v2 validation record](../playtest-notes/2026-11-18-extended-cellar.md) pins v2 roles, legal success/control strategies, three representative 200-raid policies, full-state checkpoint/interruption comparisons, four viewports/both motion modes, measured presentation budgets and unchanged 23 legacy transcripts. The local automated exit is met through [PR #78](https://github.com/utrost/Accidental-Overlord/pull/78): 668 tests, paired 200-raid strategies and a loss control, a legal 240-raid ceiling, full-state recovery and unchanged original transcripts. That v2 artifact remains retained; the follow-up below owns the current local preview.

Preserve these automated exits when changing costs, entries, support or saves. #52 retains the actual human/device observation exit below; native replay duration and resource abundance do not establish player pacing, difficulty or enjoyment.

## 5. Retain the verified decisions and personality follow-up

The [November 19 contract](../cellar-decisions.md) implements optional Restless continuation to address measured late-game surplus, three short seeded contracts, three spatial upgrade specializations, explanatory battle reports and contextual Jan/village notes with illustrated milestones. [Current rulebook](../rumor-economy.md). Chapter 1 and Hold 20 keep their authored simulation; older optional-mode exports remain available, with no silent tuning migration.

Local automated exit met: 712 tests, 3,328 paired pure raids, 804 frame-rate comparison raids and 2,431 native waves/raids, including 271 preparation reloads, 49 combat interruptions and 67 terminal reloads. Legal success/control policies, resource curves, four viewports/both motion settings, bounded reports, actual older-version export preservation, deterministic art exports and a byte-identical independent rebuild are retained in the [validation record](../playtest-notes/2026-11-19-cellar-decisions.md). That tested v3 artifact remains retained; the tactical follow-up below now owns the primary preview. [PR #79](https://github.com/utrost/Accidental-Overlord/pull/79) carries the implementation and proof. Human enjoyment, pacing and phone/public exits remain below.

## 6. Retain tactical clarity and viewing controls

[PR #80](https://github.com/utrost/Accidental-Overlord/pull/80) adds role-filtered routes/clean map, first-gap inspection, bounded readable annotations and unobstructed Fit framing; a maintenance board with confirmed atomic paid trap rearming; pause and retained per-run 1×/2× combat viewing; and focused battle reports with recent history, truthful paused state and result returns. Preparation stays at normal time. New runs/reset/restore start at 1×. Existing authored scenarios, tuning and compatible v3 checkpoints remain unchanged. [Control contract](../tactical-cellar.md).

Local automated exit met: 739 tests, eight release-tool tests, 748 paired pure raids/123 restorations and 614 completed native waves/raids, including all 23 legacy strategies at both speeds, all short-contract controls, the spatial styles, a 200-raid Restless run and a complete real-clock 2× run. Both motion settings cover four viewports. The byte-identical independent rebuild and actual warm-profile upgrade/rollback/reactivation leave the tested artifact active at the primary local preview. [Source-pinned validation](../playtest-notes/2026-11-19-tactical-cellar.md). Preserve these exits when modifying timing, costs, checkpoint state or renderer ownership. Human/device exits remain below.

## 7. Retain the live portrait roster

[PR #81](https://github.com/utrost/Accidental-Overlord/pull/81) adds actual-health/intent portrait cards, wounded-first defenders and identity-based FIND actions. Native N / INFO / PLAN entry pauses active combat and preserves pause until explicit resume. Five viewports include narrow desktop with a nonoverlapping keyboard legend. Costs, tuning and compatible v3 checkpoints stay unchanged.

Local automated exit met: 744 tests, unchanged 23 legal legacy transcripts, 116 completed native waves/raids, 112 card/viewport cases in both motion settings, a byte-identical independent rebuild and actual warm-profile upgrade/rollback/reactivation. The [roster validation](../playtest-notes/2026-11-19-live-roster.md) pins that tested artifact; the guide follow-up below owns the current local preview.

## 8. Retain role reference and player motion choices

[PR #82](https://github.com/utrost/Accidental-Overlord/pull/82) adds a nine-role field guide with goals/counterplay, effective defender values, mission-aware locks and a sticky native role index. Opening during combat preserves the existing inspection pause; the reference cannot recruit or unlock tools. The [guide contract](../field-guide.md) separates role reference, live occupants and actual next parties.

Local automated exit met: 750 tests, unchanged 23 legal transcripts, 116 completed native waves/raids, 134 card/viewport cases across both motion settings, 20 native role-jump viewport cases, 13 role/availability closeups, a byte-identical rebuild and warm upgrade/rollback/reactivation. The [guide validation](../playtest-notes/2026-11-19-field-guide.md) pins that tested artifact.

[PR #83](https://github.com/utrost/Accidental-Overlord/pull/83) adds immediate page-level full/reduced motion, bounded actor refresh, follow/shake cancellation and persistent VIEW Back/Escape. It preserves pause/speed, explicit Fit framing and compatible checkpoint state. The [motion contract](../motion-choice.md) separates page preference from run state. Current local exit: 750 tests, unchanged 23 legal transcripts, 116 completed native waves/raids, both-motion viewport regression, 140 measured switches including legal 24-defender/mixed-roster imports, byte-identical rebuild and warm upgrade/rollback/reactivation. The [motion validation](../playtest-notes/2026-11-19-motion-choice.md) owns the current local artifact; human/device and public exits remain below.

## 9. Obtain unavailable player/device evidence

[#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains open: no phone or fresh player is available this pass. Use the [build-pinned protocol and evidence form](../chapter-1-device-study.md). Observe first-move comprehension, tool/risk discovery, failures, maintenance, rotation, and a complete Hold 20 session on a physical phone. Record device, duration, screenshots, and assistance verbatim.

Exit: actual observations on the tested build, actionable findings, and follow-up fixes rechecked on that device. Automated screenshots/replay cannot satisfy this exit.

## 10. Release only after separate deployment authorization

Retain the tested local artifact, then deploy the same bytes to the existing target when credentials and authorization are available. Verify revision, assets, cache behavior, and all mission features against the served release. [Local release procedure](../local-release-testing.md).

## Later work

[#35](https://github.com/utrost/Accidental-Overlord/issues/35) is implemented: connected-room capacity, pressure, attraction, messages, inspection, and previews share deterministic grouping and preserve tuning. [Refactor validation](../playtest-notes/2026-11-18-room-group-consolidation.md).

New chapters, procedural maps and deeper bureaucracy require separate scope/design and player evidence. Survival checkpointing and extended sessions have the explicit local contract above; human pacing and broader balance remain unproven. They are not hidden requirements of this local P2 pass.
