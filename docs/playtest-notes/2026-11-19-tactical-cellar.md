# Tactical cellar controls — local validation

Historical source-pinned validation. The preview/artifact statements below describe this November 19 run; use [current state](../current-prototype.md) for the active local build and [the current gallery](../screenshots/README.md) for fresh captures.

Executed 2026-11-19 for [PR #80](https://github.com/utrost/Accidental-Overlord/pull/80), within the additional four-hour enhancement timebox. [Implemented control contract](../tactical-cellar.md). Public/Alice deployment and physical-phone/player observations remain deferred.

## Tested source and release

- Application revision: `44f38c63d4789d2667fbb1a99b72affe255d0849`, clean build.
- Artifact: `2ecaa3e6a1ec3b7d8a91fa4485e96be10137f865053f9b1858f623615cdf8b7b`.
- Retained local artifact: `.tmp/releases/tactical-cellar-final`; primary preview: `http://127.0.0.1:5194/overlord/`.
- The [manifest](2026-11-19-tactical-cellar/release/manifest.json) pins all 27 files. An [independent clean worktree rebuild](2026-11-19-tactical-cellar/release/repro-comparison.json) produces identical hashes and artifact identity.
- Later proof/documentation commits preserve this application: `src/` and `public/` are checked against the tested revision before merge. The working-tree gate build is separate from the clean retained distributable.

## Result

The pass implements four connected improvements: role-filtered tactical routes with first-gap/target inspection and a clean map; a maintenance board with confirmed atomic paid rearming; explicit pause and retained per-run 1×/2× combat viewing; and focused battle-report tabs with recent history and result returns. Existing costs, authored scenarios, parties, tuning and v3 checkpoint schema/content remain unchanged. Preparation uses the normal clock; new runs/reset/restore start with normal viewing controls.

The final gate passes **739 Vitest tests across 113 files**, eight release-tool tests, documentation links/contracts, TypeScript and production build. [Gate result](2026-11-19-tactical-cellar/quality.json), [execution log](2026-11-19-tactical-cellar/quality-gate.log).

The final-source reports contain **748 paired pure raids** with 123 restorations and **614 completed native waves/raids**. The native recovery packs include 67 preparation reloads, 33 combat interruptions and 17 terminal reloads. Four additional partial UI probes verify retained speed and paused construction; imported terminal states and injected smoke fixtures are excluded from the gameplay total.

| Native pack | Cases | Completed waves/raids | Viewing / recovery |
|---|---:|---:|---|
| campaign-2x | 23 | 112 | 2×; pause every 3; 65 recorded checks per pack |
| campaign-1x-reduced | 23 | 112 | 1×; pause every 3; 65 recorded checks per pack |
| styles-2x | 3 | 36 | 2×; fixed-step render-clock acceleration; 9 prep / 6 combat / 3 terminal restores |
| contracts-2x-reduced | 12 | 138 | 2×; fixed-step render-clock acceleration; 36 prep / 21 combat / 12 terminal restores |
| restless-200-2x | 1 | 200 | 2×; fixed-step render-clock acceleration; 22 prep / 6 combat / 1 terminal restores |
| normal-clock-2x | 1 | 12 | 2×; actual browser clock; 0 prep / 0 combat / 1 terminal restores |
| UI speed/state comparison, both motion settings | 2 packs | 4 | Matching full state/events at 1×/2×; 72 card/viewport cases |

All final expected legacy, contract, specialization and selected long-run transcripts deeply equal their counterparts from the preceding `79d9623` v3 build. The [comparison record](2026-11-19-tactical-cellar/unchanged-rules.json) pins the prior inputs and canonical hashes. The 23 legacy transcripts retain SHA-256 `ad9fdcded7261f4d957715ff6557049618e5ab429903bce7c5be4c5e8543b0b5`.

## What was verified

- Both UI packs use native controls at 320×568, 390×844, 844×390 and 1440×900. Each records ten checks and 36 card/viewport cases. Actual Phaser labels retain an eleven-pixel screen font, do not overlap and reuse textures while panning. Fit clears the fixed tool strip; compact inspection/panning no longer repeats the planning notice over the map.
- Role filters follow the actual announced objectives; retained absent-role filters explicitly show zero. Clean mode hides planned routes/preparation labels while inspection remains available. Gap and contribution links focus real current tiles without spending.
- Native maintenance cancels without changes, then charges one complete confirmed batch at the current effective price. Renderer-free tests additionally verify mission locks, changed work/price, insufficient funds, repeated confirmation, upgraded pricing, ordinary lesson credit and atomic rollback on a late validation failure.
- The same imported legal v3 checkpoint produces identical full domain state, events and combat ticks at 1× and 2×. A 30-second pause leaves state and actor poses unchanged. Time-card Back/Escape preserves pause, held Space toggles once, paid paused construction advances no combat ticks, and its cost appears immediately in the active report. The selected 2× speed survives maintenance and the next confirmed raid; restore resets it.
- Current paused reports say combat is paused. Overview/loss/support/all-post/recent tabs separate actual observations without labelling quiet posts useless. Terminal inspection returns through RESULTS / SPACE. Preparation/terminal planning does not present future charges as an ended run's next action.
- Native legal success and defeat controls compare HP, resources, parties, ticks, losses, support, entries, events, offers and final battle ledgers. Preparation reloads compare complete serialized state and allocator counters; interrupted combat restores the same preparation and party. Actual result reloads and resets restore the baseline object/texture/keyboard-handler counts.
- The maintained 200-raid Restless strategy finishes with Box 20 HP, 200 Loot and 57 Materials. This establishes reproducibility at the selected viewing speed, not human difficulty or enjoyment. The real-clock trial uses the ordinary browser clock throughout a complete 12-raid run; synthetic clock steps are disabled for that pack.

## Local activation and rollback

The primary preview first served the preceding tested `79d9623` artifact `210d7e0f…`. The same warm browser then loaded the new `44f38c6` build, rolled back to `79d9623`, and reloaded `44f38c6` again. It finishes on the new artifact.

- [Previous release verification](2026-11-19-tactical-cellar/release/primary-before.json).
- [Upgrade verification](2026-11-19-tactical-cellar/release/upgrade-verify.json).
- [Actual rollback verification](2026-11-19-tactical-cellar/release/rollback-verify.json).
- [Final reactivation verification](2026-11-19-tactical-cellar/release/reactivation-verify.json).
- [Warm-browser state/cache observations](2026-11-19-tactical-cellar/release/warm-browser.json.gz): four checks across four served revisions/stages, with both forward and backward compatible checkpoint recovery.

The [warm-release runner](2026-11-19-tactical-cellar/warm-release.py) uses one browser/profile across the previous v3 build, upgrade, rollback and reactivation. Native Rat/trap placement creates the checkpoints. HTML metadata, executing client marker and version endpoint agree at every stage; the compatible saved domain and allocators resume exactly. The 2× viewing preference is deliberately absent from the checkpoint. These probes complete no additional raids and are excluded from the gameplay total.

## Representative presentation

| State | Evidence |
|---|---|
| Small-phone overview with readable target/work labels | [320×568 map](2026-11-19-tactical-cellar/visuals/ui-normal/tactical-map-320x568.png) |
| Desktop tactical map | [1440×900 map](2026-11-19-tactical-cellar/visuals/ui-normal/tactical-map-1440x900.png) |
| Paid maintenance work list | [320×568 board](2026-11-19-tactical-cellar/visuals/ui-normal/maintenance-320x568.png) |
| Retained next-battle speed | [320×568 HUD](2026-11-19-tactical-cellar/visuals/ui-normal/next-battle-2x-320x568.png) |
| Paused purchase and truthful report | [Active report](2026-11-19-tactical-cellar/visuals/ui-normal/paused-purchase-report.png) |
| Recent completed battle samples | [Phone report](2026-11-19-tactical-cellar/visuals/ui-normal/report-recent-390x844.png) |
| Final challenge at 2× | [Hold 20 result](2026-11-19-tactical-cellar/visuals/campaign-2x/challenge-victory.png) |

The [screenshot index](2026-11-19-tactical-cellar/screenshots.json) identifies the curated unchanged full-frame captures. Raw reports enumerate the full capture sets; unselected discovery captures remain ignored scratch data. No new bitmap art was generated in this pass.

## Reproduce and inspect

Use the pinned Node version and dependencies, build/retain a clean checkout, and run `npm run check`. Generate `campaign`, `styles`, `contracts` and `playback` inputs with the existing report scripts. The `playback` group is a focused legal 200-raid Restless policy paired with every-third-raid checkpoint restoration.

```bash
npm run playtest:report -- .tmp/campaign.md --json .tmp/campaign.json
node scripts/generate-cellar-decisions-report.mjs styles .tmp/styles.json
node scripts/generate-cellar-decisions-report.mjs contracts .tmp/contracts.json
node scripts/generate-cellar-decisions-report.mjs playback .tmp/playback.json
```

`browser-smoke.py --all-recipes --touch-input --battle-speed 2 --pause-every 3` exercises the legacy 2× pack; repeat at default 1× with `--reduced-motion`. `capture-tactical-controls.py` repeats the UI matrix in both motion settings using compatible checkpoints from the retained preceding v3 style pack. `capture-extended-proof.py` runs the specialization/contract packs with `--battle-speed 2 --pause-every 3 --recover-every 3 --interrupt-every 6 --restore-results`; contracts additionally use reduced motion. The 200-raid pack uses pause interval 5, preparation recovery interval 9 and interruption interval 30. The real-clock specialization uses `--run-index 0 --real-time --battle-speed 2 --restore-results`. Supply `--app-url`, a free `--webdriver-url`, `--replay-file` and `--output` as appropriate.

[Compressed raw reports and metrics](2026-11-19-tactical-cellar/metrics.json) retain identities and observations. Run `python3 docs/playtest-notes/2026-11-19-tactical-cellar/summarize.py` to recompute totals and the [SHA-256 file manifest](2026-11-19-tactical-cellar/sha256.json).

## Limits and outstanding exits

Firefox is headless; viewport dimensions and TouchEvents are emulation. Native legal replays and the real-clock case are automated observations, not fresh-player comprehension or physical-phone evidence. The bounded scene/entity counters are aftermath/lifecycle samples; driver wall times are not device FPS, heap use or human session duration. Existing art assets are unchanged.

Hosted CI did not execute any steps because account billing/spending restrictions prevented job startup; the [captured annotation](2026-11-19-tactical-cellar/release/hosted-ci.json) records this separately from local gates. Billing settings and branch protections were not changed. [Physical-phone/player study #34](https://github.com/utrost/Accidental-Overlord/issues/34), [public release #15](https://github.com/utrost/Accidental-Overlord/issues/15) and the human/device exits in tracking issues #1/#52 remain open. No public or Alice deployment was performed.
