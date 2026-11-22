# Final eight improvements · local validation, 2026-11-22

Implemented for [PR #119](https://github.com/utrost/Accidental-Overlord/pull/119): [#87](https://github.com/utrost/Accidental-Overlord/issues/87), [#100](https://github.com/utrost/Accidental-Overlord/issues/100), [#104](https://github.com/utrost/Accidental-Overlord/issues/104), [#105](https://github.com/utrost/Accidental-Overlord/issues/105), [#107](https://github.com/utrost/Accidental-Overlord/issues/107), [#109](https://github.com/utrost/Accidental-Overlord/issues/109), [#110](https://github.com/utrost/Accidental-Overlord/issues/110) and [#114](https://github.com/utrost/Accidental-Overlord/issues/114). These complete the 29 implementation proposals in #85. [Rule contract](../final-eight-improvements.md), [current gallery](../screenshots/README.md).

## Tested release

- Clean application: [`4873c8da4da75f8009c35a0b8e59f14ae9e32ce4`](https://github.com/utrost/Accidental-Overlord/commit/4873c8da4da75f8009c35a0b8e59f14ae9e32ce4).
- Artifact: `b09b70b3f9e37a6ae3bb4c55f1df45a322b756257f063ad6386e0a07d2e00602`, retained at `.tmp/releases/final-eight-reviewed`.
- Active local preview: `http://127.0.0.1:5194/overlord/`. The isolated candidate used port 5214. No public or Alice upload.
- [Manifest](2026-11-22-final-eight/release/manifest.json), [candidate bytes/cache policy](2026-11-22-final-eight/release/candidate-verify.json), [primary verification](2026-11-22-final-eight/release/primary-final-verify.json), [independent rebuild](2026-11-22-final-eight/release/rebuild-comparison.json): **28 byte-identical release files**.
- Later documentation/evidence commits preserve the tested `src/` and `public/` trees. Dirty discovery and earlier application captures are excluded from the final counts/gallery.

The complete local gate passes **848 tests in 133 files**, eight Python release-tool tests, documentation checks, TypeScript and production build. [Application gate](2026-11-22-final-eight/application-gate.log), [final repository gate](2026-11-22-final-eight/quality-gate.log), [clean build](2026-11-22-final-eight/clean-build.log). The known Phaser chunk-size advisory remains non-failing. [Recomputed metrics](2026-11-22-final-eight/metrics.json), [standalone verifier](2026-11-22-final-eight/summarize.py), [hash manifest](2026-11-22-final-eight/sha256.json).

## Implemented behavior

| Issue | Behavior and direct evidence |
|---|---|
| #87 | Twenty transient complete preparation transaction snapshots cover successful construction, paid rearm, module replacement and atomic blueprints. Undo restores resources, occupants, allocator, lessons and story effects. Rejected commands add nothing. Raid/progression/domain changes, reset and restore clear/invalidate history; no combat rewind or persisted history. Pure full-state chains and native paid replacement/undo match exactly. |
| #100 | Door timber, Goblin spoon, Goose honk and citation envelopes follow actual events, beside existing cues. Gesture-gated Web Audio has four voices, eight starts/second and per-cue suppression; ended/muted/reset voices disconnect. Independent remembered volume/mute leaves run saves untouched. Existing text, HP, state markers and visible attack/support feedback carry the same information silently. Headless checks do not assess heard quality. |
| #104 | Eligible living idle Rat/Goblin/Goose preparation occupants get a small bedding/spoon/clipboard routine. No logical movement, healing, resource gain or readiness change. Pause/combat/reduced motion suppress routines; at most 24 props and no new textures. Ownership clears on replacement/death/reset. |
| #105 | Optional PAPERWORK uses the evidence category captured in actual citation timeline events, with increasingly absurd bounded titles. At most three retained filings; jokes show immediate Rumor and separate possible escape consequence. Later map edits cannot invent a category or escape. No forced dismissal, fees, loot or occupancy. |
| #107 | Actual defeat creates a crossed shield, sack, forms or generic remnant, never on escape. Shared effect cap 12, finite 600 ms full/240 ms static reduced treatment; reset/restore tears down owned objects/tweens. Real Shieldbearer continuations plus separately labeled one-HP graphics fixtures check reactions and expiry. |
| #109 | Survival-only confirmed 2-Material module replacement preserves armed/fired charge. Spike retains baseline damage/rearm rules; one-charge Spring pushes to the previous legal tile and Alarm permits finite nearby Rat/Goblin response, both zero damage with 2-Material rearm. Scouts disarm all modules; no free reset/refund. Shared placement, maintenance, inspection, planning and reports use actual module costs/state. Selection outlines now use transparent fill so they cannot mask the selected bell/coil. |
| #110 | From raid 8, at most one nonlead Fighter slot can become a Shieldbearer. Facing follows its last orthogonal step. Front melee reduction is 1, minimum 1; adjacent allies qualify, protection never stacks/crosses closed Doors, and side/rear/same-cell attacks and traps bypass it. Actual prevention appears in the timeline/inspection. A distinct painted pavise, B facing marker and ten-role guide explain the role. |
| #114 | Two fixed 3×3 authored sockets deterministically assemble alcoves, elbow bypasses and broad junctions, with identity/reflection transforms and four attempts. Validation preserves connected entry/Box, buildable space and expansion seams, with a known-valid fallback. Free PREVIEW SEED MAP uses the exact starting board. Original authored incidents remain unchanged; exact editable terrain/chunk metadata is saved under v5. |

[Art provenance and exact Shieldbearer prompt](../art-sources/shieldbearer-prompt.json), [export verification](2026-11-22-final-eight/art-verification.log). Eleven character/crate exports total 404,497 bytes; new props are TypeScript graphics and audio downloads remain zero bytes.

## Rules, legal counterplay and compatibility

All **27 authored-incident recipe records**, covering 122 waves, deeply equal the preceding v4 build’s complete records. [Parity receipt](2026-11-22-final-eight/campaign-parity.json), [campaign report](2026-11-22-final-eight/pure/campaign.md), [full records](2026-11-22-final-eight/pure/campaign.json.gz). Optional survival deliberately changes: **content `rumor-economy-v5`, checkpoint schema 1**. V4 seeds/exports are not silently reinterpreted.

Five new legal policies compare spikes, springs and alarms through twelve raids, plus frontal/flanking Shieldbearer formations staged through ordinary paid construction, dismissal and reposting. All module policies hold the Box at 20 HP. The same raid-8 Shieldbearer party meets the same stores and living HP in the formation comparison: frontal posts suffer **10** shield blocks, flanks **1**, and flanks defeat one additional intruder; both retain Box 20. This is a scoped formation example, not proof that one formation or module is universally superior. [Full policies and 30/60/120 FPS, five-second recovery and restore comparisons](2026-11-22-final-eight/pure/final.json.gz).

The current pure packs contain **29 survival policies / 608 baseline raids** and **1,216 paired recovery raids**. These include choices (182), contracts (138), specializations (36), 200-raid Restless playback (200), and the new module/formation policies (52). The final five also compare complete records at each rendering schedule. [Choices](2026-11-22-final-eight/pure/choices.json.gz), [contracts](2026-11-22-final-eight/pure/contracts.json.gz), [styles](2026-11-22-final-eight/pure/styles.json.gz), [long playback](2026-11-22-final-eight/pure/playback.json.gz).

A **60-seed sweep produces 43 distinct validated topologies**, with deterministic rebuilds, ordinary routes, both seams and four invalid-library fallback cases. It records differing buildable/wide-engagement space instead of claiming an unlimited generator. [Map sweep](2026-11-22-final-eight/pure/maps.json.gz).

One warm browser visits **seven v4/v5 stages**. The old retained build creates a real paid Rat checkpoint. Upgrade refuses v4 resume and exposes its exact raw export. Actual rollback resumes v4 and buys a trap; canceling replacement preserves it. A confirmed new v5 run archives v4 verbatim and buys its own Rat/trap. Reload resumes v5 exactly; another old-build rollback preserves v5 and imports matching v4; final reactivation imports matching v5. All staged bytes/cache checks pass and the reviewed artifact remains active locally. No raid is counted in this release probe. [Warm report](2026-11-22-final-eight/release/warm-browser.json.gz), [upgrade](2026-11-22-final-eight/release/upgrade-verify.json), [rollback](2026-11-22-final-eight/release/rollback-verify.json), [final reactivation](2026-11-22-final-eight/release/final-reactivation-verify.json).

## Final-source native coverage

**628 complete native waves/raids** use ordinary canvas/DOM pointer and keyboard controls, with separately flagged emulated touch cases. Time is controlled/accelerated; these are not human-duration or physical-phone observations.

| Pack | Complete waves/raids |
|---|---:|
| All 27 authored recipes, full and reduced motion | 244 |
| Eight gossip/farm success/control policies | 182 |
| Three module policies | 36 |
| Both complete eight-raid Shieldbearer recipes | 16 |
| All twelve short-contract success/control cases | 138 |
| Final-eight feature packs, one new raid plus two imported-history continuations each | 6 |
| Paired tactical/guide packs | 4 |
| Paired original player-flow regression packs | 2 |

Each advanced replay checks every raid against the generated resources, HP, party, timing and losses, uses actual confirmed choices/rearming/reposting, and checks terminal restoration where applicable. Native contract cases are partitioned into first eight, Split supported and last three; their labels cover the same twelve pure cases without duplicates. [Native choices](2026-11-22-final-eight/native/choices/report.json.gz), [modules](2026-11-22-final-eight/native/module-replays/report.json.gz), [formations](2026-11-22-final-eight/native/shield-replays/report.json.gz), [contract partitions](2026-11-22-final-eight/native/contracts-first-eight/report.json.gz), [Split supported](2026-11-22-final-eight/native/contract-split-supported/report.json.gz), [remaining contracts](2026-11-22-final-eight/native/contracts-last-three/report.json.gz).

The feature packs verify exact native undo, free previews/cancellation, paid module replacement/charge preservation, actual fired-alarm maintenance, independent volume/mute reload and 140% controls at four viewports. Actual paused Shieldbearers survive two motion rebuilds per continuation without domain/tick/facing changes; twenty later transitions per pack remain bounded. [Full](2026-11-22-final-eight/native/final-normal/report.json.gz), [reduced/touch](2026-11-22-final-eight/native/final-reduced/report.json.gz). Each pack imports two legal raid-7 preparations; their preceding fourteen raids are excluded from its three new completions.

Paired tactical packs check 134 layout cases in total, six intruder/four defender reference entries, native role jumps, mission locks, paused purchases and result return. Two explicit ten-role layout fixtures test presentation only. Two motion packs check 140 transitions and import late legal 18/200-raid endings without replaying their prior history. The six one-HP defeat fixtures test actual defeat presentation/expiry/reset only. The three-module workshop buys all three traps and both replacements legally, without combat. [Tactical](2026-11-22-final-eight/native/tactical-normal/report.json.gz), [motion](2026-11-22-final-eight/native/motion-normal/report.json.gz), [comic fixture](2026-11-22-final-eight/native/comic-normal/report.json.gz), [static fixture](2026-11-22-final-eight/native/comic-reduced/report.json.gz), [workshop](2026-11-22-final-eight/native/trap-workshop/report.json.gz).

**Nine partial native probes are excluded** from the complete total: four tactical, two player-flow, two motion and one documentation encounter. Storage corruption/denial, camera diagnostics and imported result/history fixtures are labeled in their reports. Failed discovery/harness trials and the earlier application build are also excluded. The harness now counts explicit routine/facing ownership, lets display movement settle and samples the inside edges of the 58×30 floor diamond at encounter zoom beside large bodies, uses the actual content version and can reset a deliberately nonterminal formation recipe. No rule, resource or actor is injected to make a legal recipe succeed.

The **38-image current gallery** is uncropped/uncomposited and pinned to this exact application/artifact. [Image hashes, dimensions and evidence classes](../screenshots/2026-11-22-final-eight/screenshots.json). Previous galleries retain their original image bytes and source identities.

## Remaining limits

No physical phone/fresh player is available. Human comprehension, touch comfort, heard sound quality, pacing and enjoyment remain unmeasured under [#34](https://github.com/utrost/Accidental-Overlord/issues/34)/[#52](https://github.com/utrost/Accidental-Overlord/issues/52); use the [study protocol](../chapter-1-device-study.md). Public/Alice deployment remains deferred under [#15](https://github.com/utrost/Accidental-Overlord/issues/15), and original audit #1 retains those two exits.

Hosted CI for this application ran **zero steps**: account payments/spending restrictions prevented startup. This is not an executed hosted test pass or an observed test failure. [Job receipt](2026-11-22-final-eight/release/ci-job.json), [annotation](2026-11-22-final-eight/release/ci-annotations.json). Local gates remain separate; no billing/protection changes or administrative merge bypass were used.
