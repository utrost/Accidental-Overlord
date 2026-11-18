# Extended cellar validation — 2026-11-18

This pass implements Angry Goose #67, Priest #68, authored world expansion #69–72 and resumable extended sessions #73–76, completing the local implementation exits of epics #55–57. [Current rules and recovery contract](../rumor-economy.md). The original six Chapter 1 incidents and Hold 20 retain their authored behavior. Public/Alice hosting and physical-phone/fresh-player evidence remain deferred.

## Tested source and artifact

The clean frozen application is [`117c0b74672b0ed06f3ebd64bee60aba10b42ffe`](https://github.com/utrost/Accidental-Overlord/commit/117c0b74672b0ed06f3ebd64bee60aba10b42ffe), content `rumor-economy-v2`, checkpoint schema `1`, source timestamp `2026-11-18T17:07:54.000Z`. Later changes in this PR document evidence and improve the proof tools; they do not change `src/` or `public/` after that revision.

Retained artifact: `.tmp/releases/extended-cellar-ready`, SHA-256 artifact id `47308615e648e8cf01dcbe348ce611c8f9cc7d93a77dce13b89220335a660765`. Candidate URL: `http://127.0.0.1:5198/overlord/`. The [candidate verifier](2026-11-18-extended-cellar/release/candidate-verification.json) matches all 50 ordinary/cache-busted responses, including both new PNGs. Metadata/unhashed files use `no-store`; hashed bundles use immutable caching. The previous local artifact is retained for rollback.

Primary local preview is **http://127.0.0.1:5194/overlord/**. [Activation](2026-11-18-extended-cellar/release/primary-activation.json) and [50-response verification](2026-11-18-extended-cellar/release/primary-verification.json) match the same tested artifact. Actual rollback to the previous local release passed [46 checks](2026-11-18-extended-cellar/release/rollback-verification.json), followed by verified reactivation of the new build. Previous retained artifact: `d8f7fe09d97e080c5e27140ec913daa05f83d1319868f5f2e76535a8f316ab51`.

The complete local gate passes **668 Vitest tests in 102 files**, **eight Python release tests**, documentation links/contracts, TypeScript and production build. [Frozen-source gate](2026-11-18-extended-cellar/quality-gate.log) and [final gate](2026-11-18-extended-cellar/final-quality-gate.log). GitHub Actions could not start because the account reports failed payments or an exceeded spending limit; this is independent of the passing local gate. No billing settings were changed.

## Implemented contracts

| Area | Behavior and bounded exit |
|---|---|
| Goose | Paid, stationary territorial defender; four finite honks per raid, open-path range two, expiring half-speed with immunity and deterministic target ordering; no melee or stacked permanent slow |
| Priest | Previewed party support, finite six-HP healing budget, reachable non-Priest patients, deterministic priority and interruption by adjacent defenders; Box fallback rather than endless support |
| Presentation | Two painted role exports, live budget/intent inspection, range and depleted states, short teaching cards and reduced-motion behavior |
| Boards/sectors | Explicit grid/Box/entry metadata, unchanged legacy adapter, two paid authored pockets with preview and atomic validation; maximum 24×24, existing rooms/overlays/occupants preserved; previewed rock corridors uncovered |
| Entries/events | One announced approach per party; closed-Door route safety from every entry, occupied-entry queue; seeded complaints, inspections and organized raids with warning/counterplay, finite cooldown and 16-event history |
| Maintenance | Preparation-only repost/dismiss with habitat, capacity, open-route and entry checks; no healing, cooldown refresh or refund; guards can defend exposed approaches |
| Duration | Explicit finish or continuation at raid 12; improvement every three later raids, voluntary retirement, 240-raid ceiling, 24 defenders, five intruders and HP scaling capped at level 18 |
| Recovery | Validated domain-only checkpoints at stable boundaries, previous-valid slot, local resume/export/import/delete/new-run confirmations; interrupted combat returns to its saved preparation |

All numerical tuning, eligibility, sector costs/discoveries, event responses and migration policy are in the [rulebook](../rumor-economy.md). Version mismatches reject rather than silently migrate. Browser-local saves do not cross origins without explicit export/import; Chapter 1/Hold 20 remain save-free.

## Legal strategies and controls

The [short pack](2026-11-18-extended-cellar/pure/short.json.gz), [role/world pack](2026-11-18-extended-cellar/pure/role-world.json.gz), [extended pack](2026-11-18-extended-cellar/pure/extended.json.gz) and [native extended input](2026-11-18-extended-cellar/pure/extended-native.json.gz) retain every accepted construction, exact preparation wait, upgrade, event response, expansion and management action. They do not inject money, entities, upgrades or HP. Preparation settles for three simulated seconds at each recorded wait. Native camera positioning is diagnostic presentation setup; commands still use canvas/DOM input.

| Seed / policy | Outcome | Interpretation |
|---|---|---|
| `seed-0`, Goose near / far | Both hold 12; 26 / 0 honks, 24 / 21 kills, Loot 76 / 61; inspection citations 0 / 1 | Territory across the approach improves defense; the paid far post is a positional control |
| `seed-14`, interceptor near / far | Both hold 12; Priest mends 0 / 1, kills 25 / 23, Loot 87 / 77 | Interception prevents support rather than increasing all defender stats |
| `turnips`, respond / ignore complaints | Both hold 24; Loot 184 / 182, Materials 44 / 48, Rumor 138 / 146 | Response trades Materials for a bounded economy/pressure benefit |
| `seed-13`, south maintained / organized approach ignored | Maintained holds 30 at 20 HP; ignored approach loses at raid 14 | Announced entry defense matters; ignored control uses legal defender dismissal |
| `turnips`, supported defenders, no expansion | Retires after 200 at 20 HP; Loot 3270, Materials 844, Rumor 2094 | Useful finite-board/no-expansion strategy |
| `quiet-cellar`, traps, east sector | Retires after 200 at 20 HP; Loot 2362, Materials 455, Rumor 2183 | Trap maintenance and an exposed second entry |
| `seed-13`, guards, south sector | Retires after 200 at 20 HP; Loot 2285, Materials 665, Rumor 2088 | Guard investment, replacements and preparation-only reposting |
| `turnips`, both sectors, same supported policy | Defeat at raid 100, 0 HP; 99 raids held | Exposure exceeds this policy's coverage despite remaining resources; not an advertised fourth success |

Each extended pure case is rerun with a checkpoint restore every three raids. The complete future transcripts are deeply equal after removing the diagnostic recovery list: **1,400 completed raids and 231 restores** across paired runs. [Pure execution log](2026-11-18-extended-cellar/pure/extended.log). Focused tests also compare 30/60/120 FPS and recoverable five-second frames with expanded entries, role support and events. An additional [240-raid ceiling pair](2026-11-18-extended-cellar/pure/session-ceiling-pure.json.gz) completes all 79 milestones and compares uninterrupted play with 80 restores, including the terminal checkpoint. [Execution log](2026-11-18-extended-cellar/pure/session-ceiling.log). The three representative strategies above retire at 200; the separate ceiling case reaches the automatic limit. Its native 240-raid replay also passes, including terminal reload and exact reset.

![Resource and pressure curves for the four legal extended cases](2026-11-18-extended-cellar/resource-curves.png)

[CSV](2026-11-18-extended-cellar/resource-curves.csv), [vector export](2026-11-18-extended-cellar/resource-curves.svg) and [plot source](2026-11-18-extended-cellar/plot-resource-curves.py) retain the pure baseline curves; paired restored runs are identical.

These recipes demonstrate legal differences and reproducibility. Successful policies accumulate ample resources once pressure reaches its cap; neither difficulty across arbitrary seeds nor human pacing/enjoyment is established. Finite escalation is deliberate. This is bounded extended survival, not unlimited authored content.

## Native browser and recovery evidence

Headless Firefox 159.0 uses Canvas rendering, muted audio and native canvas/DOM controls, with actual TouchEvent emulation in the original-scenario suites. Accelerated combat still advances the production runtime at 60 Hz; a separate twelve-raid run uses the normal browser clock. Emulated phone viewports and headless CPU timings are not physical-phone performance or human session duration.

Completed fixed-artifact packs:

- 17 short seeded recipes / 166 raids / 339 actions in each motion mode.
- Eight role/world success-control cases / 140 raids / 559 actions in each motion mode; reduced motion repeatedly reloads checkpoints.
- All 23 original mission/challenge recipes / 112 waves / 247 construction actions in each motion mode, including TouchEvents, selection, input, reset and lifecycle fixtures. Full pure transcripts also [match baseline `b12fc0a`](2026-11-18-extended-cellar/pure/legacy-parity.json): [before](2026-11-18-extended-cellar/pure/legacy-before.json.gz) and [after](2026-11-18-extended-cellar/pure/legacy-after.json.gz) preserve all 23 normalized transcripts.
- One twelve-raid normal-clock run / 23 construction actions matching the pure transcript exactly.
- A 30-raid south-sector recovery case with nine safe reloads, interruptions at raids 10/20/30 and a restored retirement result; full checkpoint state and allocators match after every reload.
- Four-viewport presentation matrices in both motion modes: 320×568, 390×844, 844×390, 1440×900. These cover role teaching, pending-choice reload, exact paid sector application, unchanged original rooms/occupants, no automatic combat, Fit, expanded picking, focus/Space protection, validated import and confirmed deletion. Late retirement/defeat checkpoints from all four legal cases also pass sixteen viewport/result combinations per motion mode, including scroll-to-action reachability and reset. A labeled 8×12 renderer-only fixture supplements pure differently-sized-board tests; it is not a balance strategy.
- Native storage-fault checks: quota failure preserves both slots and exports the latest legal in-memory construction; a fresh page resumes the last stored action; corrupt current data exposes the previous valid checkpoint; incompatible storage/import preserves current and stored data with actionable copy. Fault injection is explicitly separated from legal balance evidence.

The sustained pack is complete. Three 200-raid successes and the raid-100 loss control match their pure transcripts in uninterrupted native play and in reduced-motion native play with repeated full-state reloads and combat interruption. The separate native ceiling case reaches the automatic 240-raid ending, reloads that result and resets cleanly. Across the recorded recipe packs: **2,518 native waves/raids**, **279 preparation reloads**, **24 deliberately interrupted raids**, and **6 terminal reloads**. These totals exclude extra UI/renderer fixtures.

| Pack | Recorded raids | Preparation reloads | Combat interruptions | Result reloads | Mean wall ms / rule tick |
|---|---:|---:|---:|---:|---:|
| short-normal | 166 | 0 | 0 | 0 | 3.58 |
| short-reduced | 166 | 0 | 0 | 0 | 3.54 |
| controls-complete-normal | 140 | 0 | 0 | 0 | 6.98 |
| controls-complete-reduced | 140 | 39 | 0 | 0 | 6.88 |
| normal-clock | 12 | 0 | 0 | 0 | normal clock |
| recovery-boundary | 30 | 9 | 3 | 1 | 7.96 |
| long-normal | 700 | 0 | 0 | 0 | 7.55 |
| long-reduced | 700 | 231 | 21 | 4 | 7.39 |
| session-ceiling | 240 | 0 | 0 | 1 | 7.11 |

The two legacy packs add 112 waves each, 23 recipes each and 65/43 fixture checks respectively. Raw reports/transcripts are retained under `2026-11-18-extended-cellar/native/` as reproducible gzip JSON; filenames identify each pack and motion mode. [Measured totals and timings](2026-11-18-extended-cellar/metrics.json).

## Presentation budgets and measurement method

The runner samples every raid aftermath and checks these fixed guards: at most 10,000 scene children, entity-owned objects at most `4 × live actors + 24`, no more than 12 effects or 1,024 textures, exactly one motion record per live actor, and the same twenty keyboard events/listener counts throughout a run. Every result reset must return to the fresh seed's exact child/texture/listener baseline with zero entity-owned and motion objects. These are bounded presentation counts, not a measured JavaScript heap limit.

Observed aftermath peaks across the seeded native packs: 221 scene children, 61 entity-owned objects, 24 actors/motion records, 12 effects and 110 textures. All guards and exact reset baselines pass. The complete per-raid samples remain in the compressed reports.

The [measurement report](2026-11-18-extended-cellar/metrics.json), recalculated by the [retained-data aggregator](2026-11-18-extended-cellar/aggregate-native.py), retains observed peaks, per-pack and per-raid timing estimates. Accelerated packs must average no more than 16.7 ms per fixed rule tick. The estimate is `1,000 × timed native combat wall seconds ÷ fixed rule ticks`: it includes update/Canvas render and WebDriver overhead, excludes preparation/reload time, and reports per-raid p95/max separately. The normal-clock pack records real elapsed duration and is excluded from the CPU-budget comparison. These headless desktop estimates do not establish phone frame rate, thermal behavior or absence of every possible pause.

## Visual proof and asset provenance

Representative four-viewport screenshots: [320 expansion overview](2026-11-18-extended-cellar/visuals/presentation-ready-normal/expanded-fit-320x568.png), [390 southern bed inspection](2026-11-18-extended-cellar/visuals/presentation-ready-normal/southern-bed-390x844.png), [short-landscape recovery](2026-11-18-extended-cellar/visuals/presentation-ready-normal/saved-run-844x390.png), [desktop expansion confirmation](2026-11-18-extended-cellar/visuals/presentation-ready-normal/expansion-confirm-1440x900.png). Live new roles: [Goose](2026-11-18-extended-cellar/visuals/controls-complete-normal/live-goose.png), [Priest](2026-11-18-extended-cellar/visuals/controls-complete-normal/live-priest.png), [reduced-motion Goose](2026-11-18-extended-cellar/visuals/controls-complete-reduced/live-goose.png). The complete normal screenshot selection and reduced-motion Fit matrix are retained alongside these examples.

The integrated game exports are [Goose](../../public/assets/storybook/goose-game-v1.png) and [Priest](../../public/assets/storybook/priest-game-v1.png), generated with the built-in image tool and documented [prompt set/provenance](../art-sources/README.md). The halo-bearing Priest iteration is retained and replaced by the clean-alpha edit. `npm run art:export -- --check` verifies source/export hashes. Ten active textures total 363,321 bytes; large generation originals stay outside the served game assets.

## Reproduce and interpret

Use the pinned application source and clean retained release artifact; later documentation/tooling changes do not alter its gameplay. See [local release/testing procedure](../local-release-testing.md) for generation, artifact/cache verification and the separate historical v1 runner.

```bash
# Run WebDriver separately; select another driver port for concurrent processes.
python3 scripts/capture-extended-proof.py \
  --app-url http://127.0.0.1:5198/overlord/ \
  --replay-file docs/playtest-notes/2026-11-18-extended-cellar/pure/extended-native.json.gz \
  --output .tmp/extended-native
python3 scripts/capture-extended-proof.py \
  --app-url http://127.0.0.1:5198/overlord/ --webdriver-url http://127.0.0.1:4448 \
  --replay-file docs/playtest-notes/2026-11-18-extended-cellar/pure/extended-native.json.gz \
  --recover-every 3 --interrupt-every 30 --restore-results --reduced-motion \
  --output .tmp/extended-restored
python3 scripts/capture-expanded-presentation.py \
  --late-replay-file docs/playtest-notes/2026-11-18-extended-cellar/pure/extended-native.json.gz \
  --output .tmp/expanded-ui
python3 scripts/capture-storage-recovery.py --output .tmp/storage-recovery
```

The browser runner compares every raid's party, entry, event, offers, resources, HP, defender count, elapsed ticks and support counts. Reload checks compare the complete checkpoint domain state, grids, entities, budgets, pending choices, event state and both ID allocators; interaction mode/confirmations reset. Combat interruption repeats the same saved party rather than pretending to resume an exact combat frame. Terminal reload preserves result identity and does not repay rewards.

Physical-phone/fresh-player work remains [#34](https://github.com/utrost/Accidental-Overlord/issues/34), using the [device-study protocol](../chapter-1-device-study.md), now with an optional extended-cellar follow-up. Public release remains [#15](https://github.com/utrost/Accidental-Overlord/issues/15). No tester/device or hosting credentials were available; no public/Alice deployment occurred. Broader human balance, long-session comfort and device performance remain unobserved.
