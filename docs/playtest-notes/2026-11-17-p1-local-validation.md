# P1 Local Hardening Validation — 2026-11-17

The audit backlog is [tracking issue #1](https://github.com/utrost/Accidental-Overlord/issues/1). This record covers the P1 implementation and its local evidence. Public deployment is deferred at the user's explicit request; no public or Alice service is updated by this work.

## Tested local build

The clean implementation revision is `7ccc04474954b774be971a063caa518db71a6edd`, on local branch `fix/p1-hardening-local`. The retained artifact is `.tmp/releases/p1-7ccc044`, served during this validation at `http://127.0.0.1:5194/overlord/`. That shared preview URL now hosts the newer [P2 candidate](2026-11-18-p2-local-validation.md); reactivate the retained P1 artifact when reproducing this dated record. Evidence/report updates do not rebuild or replace that tested artifact. Nothing was pushed and no GitHub issue was closed.

The [browser result](2026-11-17-p1-browser/results.json) records its complete artifact identifier, clean build identity, matching replay revision, Firefox version, and **30 passing checks**. [Served-file verification](2026-11-17-p1-browser/served-files.json) compares every file and cache-busted URL with the manifest: **24 matching responses**. [Repeated build hashes](2026-11-17-p1-browser/build-reproducibility.json) show **11 byte-identical files** from two clean builds. [Rollback evidence](2026-11-17-p1-browser/rollback.json) records switching to the retained clean `8de294c` artifact and restoring `7ccc044`: 24 verified responses in each direction, retained hashed assets, and an unchanged unrelated local root fixture. This is a local rollback exercise, not a public-host test.

## Implementation status

| Issue | Local implementation | Verification |
|---|---|---|
| [#2](https://github.com/utrost/Accidental-Overlord/issues/2) | Shared fixed-step simulation, spawn and timestamped input clock; fractional/long-frame time retained; hidden-tab pause preserved | All legal recipes agree at 30/60/120 FPS; mid-frame command replay, six-second frame recovery, and visibility resume checks |
| [#3](https://github.com/utrost/Accidental-Overlord/issues/3) | Harness uses runtime spawn cadence, actual mission threshold, normal attraction, and explicit preparation time | Mission/challenge replays, no premature win reversal, no terminal arrivals |
| [#4](https://github.com/utrost/Accidental-Overlord/issues/4) | Door/Seal edits consider all existing Doors as closed and preserve a permanent ordinary-hero route | Combined Door/Seal tests, rejection without spending, active specialist escape safety |
| [#5](https://github.com/utrost/Accidental-Overlord/issues/5) | Specialists select role-reachable objectives or the Box; unreachable assigned targets are replaced | Closed-Door Scout/Inspector regressions and role-aware overlay checks |
| [#6](https://github.com/utrost/Accidental-Overlord/issues/6) | HUD, Planning, controls, and modals consume input; gesture shielding lasts until all pointers end | Native Planning click, command-tray replay, outside-release and gesture-state checks |
| [#7](https://github.com/utrost/Accidental-Overlord/issues/7) | Fresh run interaction state and raw pointers; bounded pointer pool; execution gates use completed lessons | Native reset/cancellation, mission switch, locked execution, active-wave unlock timing |
| [#8](https://github.com/utrost/Accidental-Overlord/issues/8) | Runtime and preview share the selected mission plan; risk warnings and labels use its roles | Every wave of all seven scenarios checked against runtime composition |
| [#9](https://github.com/utrost/Accidental-Overlord/issues/9) | Mission-specific introductions and maintenance; focused missions do not replay prologue unlock advice | Trap mission locked-tool check, Door opener lesson, mixed-role finale opening, upcoming-role maintenance, challenge guidance |
| [#10](https://github.com/utrost/Accidental-Overlord/issues/10) | Waves 5/10/15 recaps return to preparation; ordinary wave confirmation follows later | Three recap lifecycle checks and the complete native challenge replay |
| [#11](https://github.com/utrost/Accidental-Overlord/issues/11) | Stable world coordinates, resize-aware world/UI cameras, rebuilt compact controls, focal zoom | Portrait → landscape → desktop → portrait, native tile picking and resource spending |
| [#12](https://github.com/utrost/Accidental-Overlord/issues/12) | Scrollable HTML modal flow, responsive mission actions, keyboard focus and 44px modal buttons | All seven mission actions at 320×568, 390×844, 844×390, and 1440×900 |
| [#14](https://github.com/utrost/Accidental-Overlord/issues/14) | Legal success/control transcripts with unlocks, costs, maintenance, and every attempted command recorded | Seven scenario success proofs; ignored controls expose failures/theft/disarms/escapes; native Hold 20 matches resources |
| [#15](https://github.com/utrost/Accidental-Overlord/issues/15) | Build marker, revision metadata, verified local artifacts, activation and rollback tooling | Local release and cache checks; **public release/live rollback remain deferred** |

The [#13](https://github.com/utrost/Accidental-Overlord/issues/13) prerequisite is also implemented: passive Rats and Goblins use the shared capacity-limited Guard Zone assignment, reroute to an open zone, or remain unguarded when all zones are full. Attraction forecasts use the upcoming completed wave, including the first Goblin-eligible break, and terminal runs forecast no arrivals. Historical UI dogfood helpers are kept separate from legal balance recipes.

## Automated evidence

The current automated gate passes **469 Vitest tests across 67 files**, **8 Python release tests**, documentation checks, TypeScript, and the production build. Consecutive production builds from unchanged source produced byte-identical files.

Run `npm run check` for documentation contracts, local release tests, Vitest, TypeScript, and the production build. Run `npm run playtest:report -- .tmp/balance.md --json .tmp/playtest-replays.json` to regenerate legal command and wave evidence. The checked-in [Balance Report](2026-11-17-p1-browser/balance-report.md) records the normal mission resources and every command; rejected commands fail report generation.

The browser runner is [`scripts/browser-smoke.py`](../../scripts/browser-smoke.py), documented in [Local Release Testing](../local-release-testing.md). Its [machine-readable result](2026-11-17-p1-browser/results.json) names the actual browser and checked target. [Challenge results](2026-11-17-p1-browser/challenge-replay.json) preserve each wave's phase, Box HP, Loot, Materials, and Rumor.

## Browser evidence and limits

Headless Firefox uses exact iframe dimensions to avoid the browser window's minimum width. Layout/lifecycle checks use explicit fixtures. The complete challenge replays the legal transcript through native tray/map clicks, advancing time through Phaser's ordinary update path; the resource totals match the renderer-independent harness at every wave. Both paths wait three simulated seconds before maintenance, after each successful command, and before starting a wave, allowing defenders to return home and cooldowns to settle. Mid-wave input is tested separately at a fixed 620 ms timestamp across render rates.

Visual review covered the [desktop selector](2026-11-17-p1-browser/selector-1440x900.png), [small-phone selector](2026-11-17-p1-browser/selector-320x568.png), [phone play view](2026-11-17-p1-browser/play-390x844.png), [landscape maintenance card](2026-11-17-p1-browser/planning-844x390.png), and [challenge victory](2026-11-17-p1-browser/challenge-victory.png). Placeholder artwork remains visible and is separate P2 work.

This does not establish real-device touch ergonomics, GPU performance, audio feel, fresh-player comprehension, or a 20–35 minute human session. Those remain [#34](https://github.com/utrost/Accidental-Overlord/issues/34). Runtime error capture begins once the game is ready; required textures and served artifact bytes are checked separately. Historical device notes retain their original build/date and are not evidence for the new local build.

## Remaining scope

The graphics families, complete documentation/roadmap reconciliation, deeper rendering/state refactors, authored maps, Rumor consequences, lesson-goal tracking, symmetric Door occupancy, and complete mission ending copy remain separate P2/P3 work. In particular, a Box-survival replay can still allow specialist escapes. Fixed mission parties currently ignore Rumor when selecting enemies, so the report does not prove adaptive pressure or successful lesson evaluation.

Public FTPS access is not configured here. Local-only testing follows the user's instruction; [#15](https://github.com/utrost/Accidental-Overlord/issues/15) must remain open until the tested artifact is uploaded to the existing host and public cache/feature parity and rollback are exercised.
