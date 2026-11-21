# Active Roadmap

Updated 2026-11-21. This is the sole active work sequence. The [current prototype](current-prototype.md) describes implemented behavior; the [documentation index](README.md) separates contracts, design and historical evidence. Completed work is recorded in the [November 19 milestone snapshot](history/2026-11-19-implementation-milestones.md), with source-pinned validation rather than open implementation tasks.

## 1. Continue the remaining improvement proposals

[Tracker #85](https://github.com/utrost/Accidental-Overlord/issues/85) indexes the 29 November 21 proposals. This six-hour slice implements **two from each group**, eight in total:

| Group | Implemented issues |
|---|---|
| UX | [#86 actionable preparation](https://github.com/utrost/Accidental-Overlord/issues/86), [#92 explicit paused-map/resume](https://github.com/utrost/Accidental-Overlord/issues/92) |
| UI | [#95 party portraits/counts](https://github.com/utrost/Accidental-Overlord/issues/95), [#98 spatial upgrade review](https://github.com/utrost/Accidental-Overlord/issues/98) |
| Humor | [#101 actual survivor reviews](https://github.com/utrost/Accidental-Overlord/issues/101), [#103 village classification](https://github.com/utrost/Accidental-Overlord/issues/103) |
| Mechanics | [#108 wet walking](https://github.com/utrost/Accidental-Overlord/issues/108), [#111 second-crate incident](https://github.com/utrost/Accidental-Overlord/issues/111) |

[Behavior contract](eight-cellar-improvements.md) · [Special Delivery rules](special-delivery.md). [Source-specific validation](playtest-notes/2026-11-21-eight-improvements.md) records the clean artifact, unchanged original transcripts and native/browser recovery proof; closures follow the merged implementation. The remaining **21 proposals** are six UX, five UI, five humor and five mechanics additions. The next candidates are [#88 construction blueprints](https://github.com/utrost/Accidental-Overlord/issues/88), [#89 an inspectable failure timeline](https://github.com/utrost/Accidental-Overlord/issues/89), [#96 compact contextual inspection](https://github.com/utrost/Accidental-Overlord/issues/96) and [#106 Jan callbacks](https://github.com/utrost/Accidental-Overlord/issues/106). These are proposed follow-ups, not part of this implementation slice.

New mechanics still require a bounded rule contract, legal success/control examples and explicit save/content compatibility. The backlog assigns neither delivery dates nor proof of enjoyment and does not authorize deployment.

## 2. Collect actual player and physical-phone observations

[#34](https://github.com/utrost/Accidental-Overlord/issues/34) is open. No phone or fresh player is available under the standing session constraint. Use the [study protocol and evidence form](chapter-1-device-study.md) against a pinned retained build when one becomes available.

Exit: observe first moves, tool/risk discovery, failure/recovery, maintenance, rotation and a complete Hold 20 session on a physical phone. Record build/artifact, device, duration, assistance and screenshots. Create follow-ups from actual findings and recheck fixes on that device. Automated Firefox screenshots, emulated touch, accelerated replays and older phone notes do not satisfy this exit.

[#52](https://github.com/utrost/Accidental-Overlord/issues/52) also retains a fresh-player/device observation exit for optional survival. Its foundation, upgrades, support/territorial roster, authored expansion and checkpoint/extended-session epics #53–57 are implemented and closed. Reuse the optional study addendum; assess upgrade tradeoffs, role comprehension, pressure, save/recovery and the voluntary decision to continue or retire. Human enjoyment and pacing remain unmeasured.

## 3. Release the tested build when hosting is available

[#15](https://github.com/utrost/Accidental-Overlord/issues/15) remains open. Reproducible local artifacts, build identity, byte/cache verification and actual local warm-browser upgrade/rollback are implemented. The user requested local testing; hosting/FTPS configuration is unavailable. Public and Alice uploads remain deferred.

Exit after a separate deployment request: publish the chosen tested artifact to the existing target, verify served revision, HTML/assets, cache behavior, selector/features and live rollback. Use the [local release procedure](local-release-testing.md). The current public-host content was last observed in the November 17 audit; it was not rechecked during this documentation pass.

## 4. Close tracking work only after its remaining exits

[#1](https://github.com/utrost/Accidental-Overlord/issues/1) stays open for #34 and #15: 32 of its 34 original child issues are complete. [Graphics #38](https://github.com/utrost/Accidental-Overlord/issues/38) and all its children are closed. #52 stays open for its observation exit. These are the four remaining trackers from the earlier passes. The new improvement tracker #85 and its children are separate; completed implementation is not reopened or counted as missing work.

Hosted CI rejected the November 19 jobs before steps because of an account billing/spending restriction. Keep local gate results separate from hosted status. Restoring account CI service is an external prerequisite to obtaining an executed hosted check, not permission to bypass repository controls.

## Preserve the implemented baseline

- Six Chapter 1 missions and Hold 20, plus the separately scoped Special Delivery challenge: distinct authored maps, mission-aware tools/teaching/parties/results, fixed-step timing, legal route edits, protected input/reset and optional mastery.
- Nine-role illustrated family, rural HUD/dialogs, readable health/intent, connected room furnishings and procedural motion, with immediate player motion preference.
- Tactical routes/clean map, paid atomic maintenance, combat pause/1×/2×, portrait roster/FIND, nine-role guide and bounded explanatory battle reports.
- Optional seeded survival: standard twelve raids, short 12/15/18 contracts, nine upgrade tradeoffs, finite support, two authored expansion sectors, announced world responses, ordinary/Restless continuation to 240, retirement and compatible v3 preparation checkpoints.

The [eight-improvement validation](playtest-notes/2026-11-21-eight-improvements.md) pins the current tested application artifact. [Fresh November 21 screenshots](screenshots/README.md) show that build. Repeat relevant behavioral/native checks when changing timing, unlocks, costs, map routes, checkpoint schema or renderer ownership; dated prior results alone cannot validate new application code.

## Future design decisions

The five remaining mechanics proposals are indexed in #85; refine their hypotheses with player findings when available. Procedural maps, Chapter 2+, campaign/meta progression, production/food/labor chains, physical Jan and painted multi-frame animation atlases remain unimplemented. A proposal may define a bounded prototype; its implementation and validation are separate work. No delivery date is assigned by the backlog. The current optional mode has a finite 240-raid ceiling; it is not unlimited procedural survival. [Product vision](product-vision.md) preserves longer-term intent.
