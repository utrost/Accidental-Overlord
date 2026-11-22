# Active Roadmap

Updated 2026-11-22. This is the sole active work sequence. The [current prototype](current-prototype.md) describes implemented behavior; the [documentation index](README.md) separates contracts, design and historical evidence. Completed work is recorded in the [November 19 milestone snapshot](history/2026-11-19-implementation-milestones.md), with source-pinned validation rather than open implementation tasks.

## 1. Continue the remaining improvement proposals

[Tracker #85](https://github.com/utrost/Accidental-Overlord/issues/85) indexes 29 improvement proposals. Three slices implement **21 total**. The first two delivered four in each group:

| Group | First slice | Second slice |
|---|---|---|
| UX | [#86](https://github.com/utrost/Accidental-Overlord/issues/86) preparation priorities, [#92](https://github.com/utrost/Accidental-Overlord/issues/92) paused map/resume | [#88](https://github.com/utrost/Accidental-Overlord/issues/88) atomic construction blueprints, [#89](https://github.com/utrost/Accidental-Overlord/issues/89) historical event timeline |
| UI | [#95](https://github.com/utrost/Accidental-Overlord/issues/95) party portraits, [#98](https://github.com/utrost/Accidental-Overlord/issues/98) spatial upgrade review | [#96](https://github.com/utrost/Accidental-Overlord/issues/96) compact live inspection, [#97](https://github.com/utrost/Accidental-Overlord/issues/97) tactical patterns/layers |
| Humor | [#101](https://github.com/utrost/Accidental-Overlord/issues/101) actual survivor reviews, [#103](https://github.com/utrost/Accidental-Overlord/issues/103) village classification | [#102](https://github.com/utrost/Accidental-Overlord/issues/102) defender names/records, [#106](https://github.com/utrost/Accidental-Overlord/issues/106) Jan callbacks |
| Mechanics | [#108](https://github.com/utrost/Accidental-Overlord/issues/108) wet walking, [#111](https://github.com/utrost/Accidental-Overlord/issues/111) Special Delivery | [#112](https://github.com/utrost/Accidental-Overlord/issues/112) paid gossip, [#113](https://github.com/utrost/Accidental-Overlord/issues/113) voluntary farm restoration |

[First contract](eight-cellar-improvements.md) · [Special Delivery](special-delivery.md) · [second contract](next-eight-improvements.md) · [current-source validation](playtest-notes/2026-11-22-next-eight.md). Issue acceptance/closures follow the tested merged implementation. The third slice implements UX [#90](https://github.com/utrost/Accidental-Overlord/issues/90) contextual first moves, [#93](https://github.com/utrost/Accidental-Overlord/issues/93) placement repair and [#91](https://github.com/utrost/Accidental-Overlord/issues/91) prominent compatible continuation; UI [#94](https://github.com/utrost/Accidental-Overlord/issues/94) desktop workspace and [#99](https://github.com/utrost/Accidental-Overlord/issues/99) larger text/remembered preferences. [Player-flow contract](player-flow-improvements.md), [current validation](playtest-notes/2026-11-22-player-flow.md). The remaining **8 proposals** are:

| Group | Remaining issues |
|---|---|
| UX | [#87](https://github.com/utrost/Accidental-Overlord/issues/87) preparation undo |
| UI | [#100](https://github.com/utrost/Accidental-Overlord/issues/100) role/action sounds |
| Humor | [#104](https://github.com/utrost/Accidental-Overlord/issues/104) preparation routines, [#105](https://github.com/utrost/Accidental-Overlord/issues/105) citation paperwork, [#107](https://github.com/utrost/Accidental-Overlord/issues/107) comic defeat reactions |
| Mechanics | [#109](https://github.com/utrost/Accidental-Overlord/issues/109) trap modules, [#110](https://github.com/utrost/Accidental-Overlord/issues/110) Shieldbearer, [#114](https://github.com/utrost/Accidental-Overlord/issues/114) authored-chunk map variety |

The first-move/repair/workspace/accessibility pass is implemented. A next mechanics pass could pair trap modules with the Shieldbearer, after specifying their bounded rule contracts; undo and equivalent-visible audio cues remain separate UX/UI proposals. Remaining mechanics require their own bounded rule contracts, legal success/control examples and explicit compatibility; these proposals are not implemented by mentioning them here. The backlog assigns no delivery date or proof of enjoyment and does not authorize deployment.

## 2. Collect actual player and physical-phone observations

[#34](https://github.com/utrost/Accidental-Overlord/issues/34) is open. No phone or fresh player is available under the standing session constraint. Use the [study protocol and evidence form](chapter-1-device-study.md) against a pinned retained build when one becomes available.

Exit: observe first moves, tool/risk discovery, failure/recovery, maintenance, rotation and a complete Hold 20 session on a physical phone. Record build/artifact, device, duration, assistance and screenshots. Create follow-ups from actual findings and recheck fixes on that device. Automated Firefox screenshots, emulated touch, accelerated replays and older phone notes do not satisfy this exit.

[#52](https://github.com/utrost/Accidental-Overlord/issues/52) also retains a fresh-player/device observation exit for optional survival. Its foundation, upgrades, support/territorial roster, authored expansion and checkpoint/extended-session epics [#53](https://github.com/utrost/Accidental-Overlord/issues/53)–57 are implemented and closed. Reuse the optional study addendum; assess upgrade tradeoffs, role comprehension, pressure, save/recovery and the voluntary decision to continue or retire. Human enjoyment and pacing remain unmeasured.

## 3. Release the tested build when hosting is available

[#15](https://github.com/utrost/Accidental-Overlord/issues/15) remains open. Reproducible local artifacts, build identity, byte/cache verification and actual local warm-browser upgrade/rollback are implemented. The user requested local testing; hosting/FTPS configuration is unavailable. Public and Alice uploads remain deferred.

Exit after a separate deployment request: publish the chosen tested artifact to the existing target, verify served revision, HTML/assets, cache behavior, selector/features and live rollback. Use the [local release procedure](local-release-testing.md). The current public-host content was last observed in the November 17 audit; it was not rechecked during this documentation pass.

## 4. Close tracking work only after its remaining exits

[#1](https://github.com/utrost/Accidental-Overlord/issues/1) stays open for [#34](https://github.com/utrost/Accidental-Overlord/issues/34) and [#15](https://github.com/utrost/Accidental-Overlord/issues/15): 32 of its 34 original child issues are complete. [Graphics #38](https://github.com/utrost/Accidental-Overlord/issues/38) and all its children are closed. [#52](https://github.com/utrost/Accidental-Overlord/issues/52) stays open for its observation exit. These are the four remaining trackers from the earlier passes. The new improvement tracker [#85](https://github.com/utrost/Accidental-Overlord/issues/85) and its children are separate; completed implementation is not reopened or counted as missing work.

Hosted CI rejected the November 19 jobs before steps because of an account billing/spending restriction. Keep local gate results separate from hosted status. Restoring account CI service is an external prerequisite to obtaining an executed hosted check, not permission to bypass repository controls.

## Preserve the implemented baseline

- Six Chapter 1 missions and Hold 20, plus the separately scoped Special Delivery challenge: distinct authored maps, mission-aware tools/teaching/parties/results, fixed-step timing, legal route edits, protected input/reset and optional mastery.
- Nine-role illustrated family, rural HUD/dialogs, readable health/intent, connected room furnishings and procedural motion, with immediate player motion preference.
- Tactical routes/clean map, paid atomic maintenance, combat pause/1×/2×, portrait roster/FIND, nine-role guide and bounded explanatory battle reports.
- Optional seeded survival: standard twelve raids, short 12/15/18 contracts, nine upgrade tradeoffs, finite support, two authored expansion sectors, announced world responses, ordinary/Restless continuation to 240, retirement and explicit v4 preparation checkpoints, optional paid gossip and finite farm-restoration goals.

The [November 22 player-flow validation](playtest-notes/2026-11-22-player-flow.md) owns current-source evidence; [the current gallery](screenshots/README.md) records each image’s exact artifact. The November 21 record remains evidence for its preceding build. Repeat relevant behavioral/native checks when changing timing, unlocks, costs, map routes, checkpoint schema or renderer ownership; dated prior results alone cannot validate new application code.

## Future design decisions

The three remaining mechanics proposals are indexed in [#85](https://github.com/utrost/Accidental-Overlord/issues/85); refine their hypotheses with player findings when available. Procedural maps, Chapter 2+, campaign/meta progression, production/food/labor chains, physical Jan and painted multi-frame animation atlases remain unimplemented. A proposal may define a bounded prototype; its implementation and validation are separate work. No delivery date is assigned by the backlog. The current optional mode has a finite 240-raid ceiling; it is not unlimited procedural survival. [Product vision](product-vision.md) preserves longer-term intent.
