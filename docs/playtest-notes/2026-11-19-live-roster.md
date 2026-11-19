# Live cellar roster — local validation

Executed 2026-11-19 for [PR #81](https://github.com/utrost/Accidental-Overlord/pull/81), within the additional four-hour enhancement window. [Player controls](../player-guide.md), [presentation contract](../tactical-cellar.md). No public/Alice deployment or human/device session was performed.

This retains the original PR #81 evidence. The [subsequent guide record](2026-11-19-field-guide.md) covers its role-reference follow-up; [current prototype](../current-prototype.md) identifies the current primary preview.

## Tested release

- Application revision: `01911d5ed4df0e8b061368b4cfdf2b407fd3c734`, clean build.
- Artifact: `a608266cc4f4e0526472ab3e940c5c8b37b8d2c7cb3174b15988db64a57f0e63`.
- Local artifact: `.tmp/releases/live-roster-final`; preview used for this validation: `http://127.0.0.1:5194/overlord/`.
- [Manifest](2026-11-19-live-roster/release/manifest.json), [candidate served-byte/cache verification](2026-11-19-live-roster/release/candidate-verify.json) and [independent byte-identical rebuild](2026-11-19-live-roster/release/repro-comparison.json) cover all 27 files.
- Later evidence/helper commits preserve the tested `src/` and `public/` trees. The gate's working-tree build is separate from this clean retained distributable.

## Behavior and checks

N / INFO → UNITS / PLAN → UNITS opens a portrait roster with actual health, effective support budgets and shared map-inspection intent. Wounded defenders sort first. FIND resolves current unit identity and inspects its present tile at a readable zoom without paying for a command. Departed units refresh gracefully. Active combat and actor motion pause when the roster opens; Back, Escape and FIND preserve pause until explicit resume. Preparation remains at normal time. Results remain reachable after a finished run. A narrow-desktop layout correction reserves the wrapped keyboard legend below the map.

The complete gate passes **744 tests across 114 files**, eight release-tool tests, documentation checks, TypeScript and production build. [Gate log](2026-11-19-live-roster/quality-gate.log).

The final artifact completes **116 native waves/raids**: 112 waves across all 23 legacy success/control recipes at 2× with periodic pause, plus two full speed-comparison raids in each motion setting. Each UI pack records 13 checks and 56 card/viewport cases. Four partial UI raids, terminal imports, smoke fixtures and the two explicitly injected nine-role presentation fixtures are excluded from the completed-gameplay total. [Recomputed metrics](2026-11-19-live-roster/metrics.json).

- All 23 regenerated legal campaign transcripts deeply equal the preceding tested build, retaining canonical SHA-256 `ad9fdcded7261f4d957715ff6557049618e5ab429903bce7c5be4c5e8543b0b5`. [Comparison](2026-11-19-live-roster/unchanged-rules.json).
- Native PLAN and INFO entry work at 320×568. Empty intruders explain the snapshot. Stores, layout and health remain unchanged; ordinary preparation cooldowns may settle with elapsed time.
- Native N pauses active combat. Both live occupant groups, loaded portraits, health meters and every button fit 320×568, 390×844, 844×390, 1440×900 and 700×720. FIND preserves complete domain state, events and combat ticks, selects the current tile and uses readable zoom. Thirty seconds of paused time leaves state unchanged.
- The explicit nine-role fixture checks all five intruder and four defender portraits/cards at those five sizes. It establishes presentation, not legal gameplay or balance. Renderer-free tests cover effective HP/budgets, wound ordering, moving/departed IDs, bounded cards and empty/terminal guidance.
- Native 1× and 2× raids finish with identical full state, events and ticks in both motion settings. Existing tactical filters, annotations, atomic paid maintenance, paused paid construction, reports and result returns continue to pass. Campaign recipes include actual defeats and a complete Hold 20.

## Local upgrade and rollback

The same warm browser/profile loaded the preceding `44f38c6` artifact, upgraded to `01911d5`, rolled back to `44f38c6`, and reactivated `01911d5`. Native Rat/trap placement supplies compatible v3 checkpoints. At each stage HTML metadata, executing client and version endpoint agree, served hashes/cache policy pass, and complete domain state/allocator counters resume exactly. Viewing preferences reset deliberately. Four checks complete no additional raids. [Warm-browser report](2026-11-19-live-roster/release/warm-browser.json), [upgrade](2026-11-19-live-roster/release/upgrade-verify.json), [rollback](2026-11-19-live-roster/release/rollback-verify.json), [reactivation](2026-11-19-live-roster/release/reactivation-verify.json).

## Presentation samples

| State | Unchanged full-frame capture |
|---|---|
| Live wounded defenders | [Phone roster](2026-11-19-live-roster/visuals/ui-normal/legal-roster-defenders-390x844.png) |
| Find a current intruder | [Focused inspection](2026-11-19-live-roster/visuals/ui-normal/legal-roster-find-intruders.png) |
| All intruder roles — injected fixture | [Desktop roster](2026-11-19-live-roster/visuals/ui-normal/nine-role-fixture-intruders-1440x900.png) |
| All defender roles — injected fixture | [Small-phone roster](2026-11-19-live-roster/visuals/ui-normal/nine-role-fixture-defenders-320x568.png) |
| Short landscape — injected fixture | [Landscape roster](2026-11-19-live-roster/visuals/ui-normal/nine-role-fixture-intruders-844x390.png) |
| Wrapped keyboard legend | [700×720 inspection](2026-11-19-live-roster/visuals/ui-normal/roster-focus-desktop-700x720.png) |
| Complete native Hold 20 | [Actual result](2026-11-19-live-roster/visuals/campaign-2x/challenge-victory.png) |

[Screenshot index](2026-11-19-live-roster/screenshots.json). No new bitmap art was generated; portraits reuse the established nine-role assets.

## Reproduce and limits

Run `npm run check`. Generate a clean campaign pack with `node scripts/generate-playtest-report.mjs OUTPUT.md --json OUTPUT.json`, then replay `browser-smoke.py --all-recipes --touch-input --battle-speed 2 --pause-every 3`. Run `capture-tactical-controls.py --roster` against the clean artifact; repeat with `--reduced-motion`. Use separate free WebDriver endpoints. The [release procedure](../local-release-testing.md) and retained [warm-release helper](2026-11-19-tactical-cellar/warm-release.py) reproduce local activation/rollback. Run `python3 docs/playtest-notes/2026-11-19-live-roster/summarize.py` to recompute totals and the [proof hashes](2026-11-19-live-roster/sha256.json).

Headless Firefox dimensions/TouchEvents are emulation, not a physical phone or fresh player. The [preceding tactical record](2026-11-19-tactical-cellar.md) retains its separate 614-wave/raid and sustained-run evidence; these totals are not relabelled as roster-source proof. Simulation/content/save rules are unchanged. Human/device study #34 and public release #15 remain pending.

Hosted CI executed no steps because account billing/spending restrictions prevented startup. The [actual annotation](2026-11-19-live-roster/release/hosted-ci.json) is separate from the passing local gate. Billing and branch protection were not changed.
