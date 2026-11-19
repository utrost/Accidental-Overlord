# Player-controlled motion — local validation

Executed 2026-11-19 for [PR #83](https://github.com/utrost/Accidental-Overlord/pull/83), within the additional four-hour enhancement window. [Motion contract](../motion-choice.md), [player controls](../player-guide.md). Public/Alice deployment and human/device observation remain deferred.

## Tested release

- Application revision: `8568b4d08a8abca4dbb9fd51bf8545baf8cf0bd6`, clean build.
- Artifact: `f2c427ec1889248fb60fcfa007ac9975b88e15449fbf1666f4ee5e9e5039fc2f`.
- Local artifact: `.tmp/releases/player-motion-reviewed`; active preview: `http://127.0.0.1:5194/overlord/`.
- [Manifest](2026-11-19-motion-choice/release/manifest.json), [served-byte/cache check](2026-11-19-motion-choice/release/candidate-verify.json) and [independent clean rebuild](2026-11-19-motion-choice/release/repro-comparison.json) pin all 27 identical files and artifact identity.
- Later proof/documentation commits preserve the tested `src/` and `public/` trees. The gate's working-tree build is separate from this clean retained distributable.

## Behavior and checks

VIEW / F / INFO → VIEW now offers REDUCE MOTION / ALLOW FULL MOTION. Reduction immediately cancels follow/shake and refreshes current actors with baseline poses and immediate movement. Full motion does not start follow automatically; explicit Fit overview remains intact. The page choice survives reset, compatible checkpoint restoration and mission selection. Reload uses device preference again. VIEW keeps Back reachable while scrolling and supports Escape. Combat pause and speed, costs, rules, maps, assets and compatible v3 checkpoint fields remain unchanged.

The complete gate passes **750 tests across 115 files**, eight release-tool tests, documentation, TypeScript and production build. [Gate log](2026-11-19-motion-choice/quality-gate.log).

The final-source reports complete **116 native waves/raids**: 112 across all 23 legacy success/control recipes at 2× with periodic pause, plus four full UI speed-comparison raids across both initial motion settings. Those UI packs retain 134 card/viewport cases, including native guide jumping. The motion-specific packs add ten viewport cases and **140 measured native switches**. Six partial raids are excluded: four inherited UI probes and two legal partial motion trials. The imported late endings and four warm-release checks complete no additional raids. [Recomputed metrics](2026-11-19-motion-choice/metrics.json).

- All 23 regenerated campaign transcripts deeply equal the retained `a719f8b` guide build, retaining canonical SHA-256 `ad9fdcded7261f4d957715ff6557049618e5ab429903bce7c5be4c5e8543b0b5`. [Comparison](2026-11-19-motion-choice/unchanged-rules.json).
- Both initial device preferences cover 320×568, 390×844, 844×390, 1440×900 and 700×720. Each motion pack records eight checks, 50 repeated switches across five sizes and 20 switches on legal late-roster imports. Buttons remain reachable and at least 44 pixels. Back/Escape preserves pause; active-raid switches keep the selected 2× preference. Checkpoint restoration retains its existing reset-to-1× contract.
- Full pose animation is observed in a native legal partial raid. Reduced mode returns angles/scales/origins to their registered baseline and positions to current logical tiles. Complete paused domain state and combat ticks remain unchanged. An injected camera shake is explicitly a presentation diagnostic; no domain state is injected.
- Native reset, compatible checkpoint import and mission selection under both initial preferences retain the explicit page choice. Fresh-page reload restores actual device preference and the same executing build marker. No motion field enters saved domain state.
- Two larger checkpoints come from the retained legal [contract](2026-11-19-tactical-cellar/pure/contracts.json.gz) and [Restless](2026-11-19-tactical-cellar/pure/playback.json.gz) packs at `44f38c6`. Native import preserves the page choice. Twenty switches per motion pack preserve their exact domain and stable owned/motion/effect/texture/tween counts. Their 18/200 raids were **not replayed** in this pass and are not added to the completed total.
- Existing guide/roster navigation, nine-role presentation, paid maintenance, annotations, paused construction, speed parity and terminal report returns remain green in both regression packs. Explicit nine-role layout fixtures remain presentation evidence only.

| Motion case, same result under either initial preference | Actors registered | Renderer-owned objects | Effects / owned tweens | Textures |
|---|---:|---:|---:|---:|
| Partial raid, phone viewport | 2 | 4 | 0 / 0 | 42 |
| Imported Split cellar ending | 24 | 34 | 0 / 0 | 51 |
| Imported Restless ending, all four defender roles | 17 | 25 | 0 / 0 | 49 |

These are stable per-case lifecycle samples, not device FPS, peak heap or hardware performance claims.

## Local upgrade and rollback

One warm browser/profile loaded the preceding tested `a719f8b` guide artifact, upgraded to `8568b4d`, rolled back to `a719f8b`, and reactivated `8568b4d`. Native Rat/trap placement creates compatible v3 checkpoints. Complete domain state/allocator counters resume exactly; HTML, executing client and version endpoint agree at each stage. Served bytes/cache policy pass, and viewing controls start fresh. The reviewed motion build remains active locally. [Warm report](2026-11-19-motion-choice/release/warm-browser.json.gz), [upgrade](2026-11-19-motion-choice/release/upgrade-verify.json), [rollback](2026-11-19-motion-choice/release/rollback-verify.json), [reactivation](2026-11-19-motion-choice/release/reactivation-verify.json).

## Presentation samples

| State | Unchanged full-frame capture |
|---|---|
| Reduced motion and persistent Back | [Phone VIEW card](2026-11-19-motion-choice/visuals/motion-normal/reduced-390x844.png) |
| Small-phone controls | [320×568 VIEW](2026-11-19-motion-choice/visuals/motion-normal/reduced-320x568.png) |
| Short-landscape Back/scrolling | [844×390 VIEW](2026-11-19-motion-choice/visuals/motion-normal/full-844x390.png) |
| Device-default restoration | [Reduced device after reload](2026-11-19-motion-choice/visuals/motion-reduced/reload-device-default.png) |
| Legal 24-defender import, no new raids | [Split cellar map](2026-11-19-motion-choice/visuals/motion-normal/late-24-defenders.png) |
| Legal 17-defender import, no new raids | [Mixed Restless map](2026-11-19-motion-choice/visuals/motion-normal/late-17-defenders.png) |
| Complete native Hold 20 | [Actual result](2026-11-19-motion-choice/visuals/campaign-2x/challenge-victory.png) |

[Screenshot index](2026-11-19-motion-choice/screenshots.json) identifies all 16 curated captures. Existing bitmap assets are unchanged.

## Reproduce and limits

Run `npm run check`, generate the clean campaign pack with `generate-playtest-report.mjs`, and replay `browser-smoke.py --all-recipes --touch-input --battle-speed 2 --pause-every 3`. Run `capture-tactical-controls.py --guide` and `capture-motion-choice.py` under both initial preferences; add `--reduced-motion` for the latter. The optional development flag is explicitly dirty discovery only. [Local release procedure](../local-release-testing.md), [warm-release helper](2026-11-19-tactical-cellar/warm-release.py). Run `python3 docs/playtest-notes/2026-11-19-motion-choice/summarize.py` to recompute totals and [proof hashes](2026-11-19-motion-choice/sha256.json).

Headless Firefox and TouchEvents are emulation, not physical-phone or fresh-player evidence. The [guide](2026-11-19-field-guide.md), [roster](2026-11-19-live-roster.md) and [tactical](2026-11-19-tactical-cellar.md) records retain their dated source-specific proof; earlier sustained-run totals are not relabelled as current-source replays. Human/device study #34 and public release #15 remain pending.

Hosted CI executed no steps because account billing/spending restrictions blocked startup. The [actual annotation](2026-11-19-motion-choice/release/hosted-ci.json) is separate from the passing local gate. Billing and protection settings were not changed.
