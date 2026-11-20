# Cellar decisions and personality — 2026-11-19

Historical source-pinned feature validation. Preview activation below belongs to this recorded run; [current state](../current-prototype.md) identifies the active local artifact.

This pass implements the five approved follow-ups: optional pressure against late-game surplus, explanatory battle reports, short seeded contracts, spatial upgrade specializations, and illustrated rural personality. [Design decisions](../cellar-decisions.md), [current rulebook](../rumor-economy.md). Chapter 1 and Hold 20 retain their authored simulation.

## Tested source and artifact

The clean frozen application is [`79d9623cfaa9aefd939069b61f5063f55db27dd2`](https://github.com/utrost/Accidental-Overlord/commit/79d9623cfaa9aefd939069b61f5063f55db27dd2), content `rumor-economy-v3`, checkpoint schema `1`, source timestamp `2026-11-19T12:36:00.000Z`. Later commits improve proof tooling, retain evidence and clarify documentation; `src/` and `public/` remain unchanged from that source. Discovery runs against earlier intermediate revisions are excluded from the totals below.

Retained artifact: `.tmp/releases/cellar-decisions-reviewed`. SHA-256 artifact id **`210d7e0f5d43db58794489417b4211790937bf7e4e505d8bf52ab77d5f5282aa`**. [Manifest](2026-11-19-cellar-decisions/release/release-manifest.json), [build identity](2026-11-19-cellar-decisions/release/version.json). The [candidate verifier](2026-11-19-cellar-decisions/release/candidate-verification.json) matches all **56 ordinary/cache-busted responses** at `http://127.0.0.1:5201/overlord/`. Metadata and unhashed art use `no-store`; hashed bundles use immutable caching.

An [independent clean-worktree rebuild](2026-11-19-cellar-decisions/release/repeat-build-verification.json) produces the same artifact id and all 27 file hashes with the same locked dependencies. [Fresh build log](2026-11-19-cellar-decisions/release/repeat-build.log). It does not overwrite the browser-tested candidate.

The [real-version transition fixture](2026-11-19-cellar-decisions/release/version-transition/report.json) imports an actual retained v2 checkpoint into its matching clean `117c0b7` build, then switches that same local origin to v3. The original text stays exportable and cannot silently resume; only confirmed new-run replacement archives it and saves a valid v3 start. Five native release/storage/cache checks and four captures pass. Actual rollback verifies 50 previous-release responses, followed by 56 on reactivation, with each version’s hashed JavaScript still available across the switch. This uses a separate loopback site/profile, not player data or public hosting. [Exact fixture runner](2026-11-19-cellar-decisions/release/verify-version-transition.py), [preserved older export](2026-11-19-cellar-decisions/release/version-transition/v3-preserved-export.png).

Primary local preview is **http://127.0.0.1:5194/overlord/**. [Activation](2026-11-19-cellar-decisions/release/primary-activation.json) and [56-response verification](2026-11-19-cellar-decisions/release/primary-verification.json) match the frozen artifact. Actual rollback to the retained v2 artifact passes [50 responses](2026-11-19-cellar-decisions/release/rollback-verification.json); [reactivation](2026-11-19-cellar-decisions/release/primary-reactivation.json) then passes [all 56 again](2026-11-19-cellar-decisions/release/primary-reactivation-verification.json). Previous artifact id: `47308615e648e8cf01dcbe348ce611c8f9cc7d93a77dce13b89220335a660765`. No public/Alice hosting was changed.

The full local gate passes **712 Vitest tests in 109 files**, **eight Python release tests**, documentation links/contracts, TypeScript and the production build. [Application gate](2026-11-19-cellar-decisions/quality-gate.log), [final full gate](2026-11-19-cellar-decisions/final-quality-gate.log), [deterministic art export check](2026-11-19-cellar-decisions/art-export-check.log). GitHub Actions could not start because the account reports failed payments or an exceeded spending limit; no billing settings were changed.

## Implemented behavior

| Area | Local behavior |
|---|---|
| Restless village | Explicit alternative after the standard twelve raids; per-raid surplus levy and three-raid announced conditions, fixed optional exemption price, visible WAVE charges, no debt or automatic combat |
| Contracts | Scrap shortage: 12 raids, scarce Materials; Small crew: 15 raids, six defenders including support; Split cellar: 18 raids, eastern store/entrance open from raid one; actual goals, guidance, reset, checkpoints and endings |
| Spatial styles | Reclamation club refunds fired traps with a damage drawback; Lone watch rewards isolated defenders inside their assigned Guard Zone; Spore network heals across three connected Lair steps with a hiring drawback |
| Reports | Actual HP damage/finishing blows, used spatial bonuses, actual network healing, honks, losses, Box attackers, specialist actions, charges and combat economy; inspect recorded posts without spending |
| Rural personality | Deterministic contextual Jan remarks and village notices, three companion paintings on existing milestone/result surfaces, no extra per-raid interruption or gameplay random draw |
| Recovery/UI | Bounded report/checkpoint data; incompatible older exports remain available before confirmed replacement; scrollable short-view cards and sticky Back, native contract selector help, modal focus/Space protection |

The [rulebook](../rumor-economy.md) owns exact tuning and eligibility. Reports keep at most 64 defense participants, ten intruders and 24 recent samples. Damage excludes overkill. The economy delta runs from WAVE through the ending, including combat purchases; preparation spending and exemptions are outside it. The cap is disclosed when reached. Older v1/v2 tuning cannot silently resume under v3; the raw older export is retained before a confirmed replacement, and archival failure leaves it stored.

## Economy diagnosis and counterplay

The preceding [clean v2 record](2026-11-18-extended-cellar.md) already shows surplus after capped escalation: representative 200-raid policies end with 3,270/844, 2,362/455 and 2,285/665 Loot/Materials. The new comparison holds version, seed and maintenance algorithm constant within v3; it does not interpret changed v2/v3 seed offers as a causal pressure comparison.

| `turnips`, supported policy, 200 raids | Box HP | Final Loot / Materials | Defenders lost | Paid hires | Exemptions |
|---|---:|---:|---:|---:|---:|
| Ordinary continuation | 20 | 3,798 / 951 | 122 | 17 | 0 |
| Restless, accept conditions | 20 | 200 / 57 | 352 | 16 | 0 |
| Restless, buy announced exemptions | 20 | 181 / 51 | 122 | 17 | 63 |

In the final 50 raids, ordinary stores grow from 2,789 to 3,798 Loot and 705 to 951 Materials. Restless accepting conditions stays within 190–214 Loot / 53–64 Materials; buying exemptions stays within 169–188 / 47–57. Mean simulated combat time is 11.37 seconds ordinarily, 18.64 accepting conditions, and 11.37 buying exemptions. The ordinary and exempt combat/casualty curves overlap.

![Same legal maintenance algorithm, ordinary and Restless economy, duration and casualties](2026-11-19-cellar-decisions/resource-curves.png)

[CSV](2026-11-19-cellar-decisions/resource-curves.csv), [vector figure](2026-11-19-cellar-decisions/resource-curves.svg), [aggregation and plot source](2026-11-19-cellar-decisions/summarize.py). The levy bounds hoarding in these policies and the conditions change casualties/duration. **Most replacement is passive attraction**: higher casualties did not produce more paid hires. This does not establish greater human maintenance effort, difficulty or enjoyment. Both continuation choices remain available; no uncapped enemy growth was introduced.

## Legal recipes, timing and restoration

All recipe packs retain accepted commands, exact preparation waits, choices, responses, maintenance and final checkpoints. They use actual costs/unlocks/capacity; they do not inject resources, entities, health, upgrades or wave numbers. Native camera centering is diagnostic presentation setup, while gameplay uses canvas/DOM controls.

| Pure paired pack | Cases | Completed raids across both runs | Full-state restores |
|---|---:|---:|---:|
| [Contracts](2026-11-19-cellar-decisions/pure/contracts.json.gz) | 12 | 276 | 45 |
| [Spatial styles](2026-11-19-cellar-decisions/pure/styles.json.gz) | 3 | 72 | 12 |
| [Extended comparisons](2026-11-19-cellar-decisions/pure/extended.json.gz) | 8 | 2,500 | 413 |
| [Automatic ceiling](2026-11-19-cellar-decisions/pure/ceiling.json.gz) | 1 | 480 | 80 |

Total: **3,328 paired raids and 550 restores**. Every-third-raid restoration deeply matches the entire future transcript, battle ledger and checkpoint, excluding only the diagnostic recovery list. Nine maintained short-contract cases finish at their actual 12/15/18-raid goals with 20 Box HP; three unprotected controls lose at raid one. Each style produces its claimed effect: 14 Materials reclaimed, 108 actual spatial-upgrade damage, and 40 actual three-step healing events respectively.

The extended pack also covers ordinary east/south policies to raid 200, Restless east/south to 120, and an uncovered south control that loses at raid ten. That control fails before Restless can be selected; it establishes entrance-coverage risk, not a defeat caused by the new pressure. The separate 240-raid case reaches the automatic ending with 20 HP, 186 Loot / 53 Materials and all 79 milestone claims. These are specific reproducible policies, not balance guarantees for arbitrary seeds or strategies.

[Timing comparisons](2026-11-19-cellar-decisions/pure/timing.json.gz) deeply match all ten selected futures at **30/60/120 FPS and recoverable five-second frames: 804 simulated raids across the variants**. [Exact timing helper](2026-11-19-cellar-decisions/check-timing.mjs).

The current [standard pack](2026-11-19-cellar-decisions/pure/standard-short.json.gz) contains 17 cases / 167 raids; the [role/world pack](2026-11-19-cellar-decisions/pure/role-world.json.gz) contains eight / 140. The [23 original mission/challenge transcripts](2026-11-19-cellar-decisions/pure/campaign-replays.json.gz), 112 waves, are [fully equal](2026-11-19-cellar-decisions/pure/campaign-parity.json) to retained main `4c6021c`: normalized SHA-256 `ad9fdcded7261f4d957715ff6557049618e5ab429903bce7c5be4c5e8543b0b5`. [Current campaign balance report](2026-11-19-cellar-decisions/pure/campaign-balance.md).

## Native browser verification

All fixed-artifact recipe packs are complete: **2,431 native waves/raids**, **271 preparation reloads**, **49 deliberately interrupted raids**, and **67 terminal reloads**. This includes 2,207 survival raids in the table and 224 original-scenario waves below. Extra UI, storage, renderer and release-transition fixtures are excluded from those raid totals.

| Pack | Raids | Preparation reloads | Combat interruptions | Result reloads | Mean wall ms / rule tick |
|---|---:|---:|---:|---:|---:|
| [short-normal](2026-11-19-cellar-decisions/native/short-normal/report.json.gz) | 174 | 0 | 0 | 15 | 5.11 |
| [short-reduced](2026-11-19-cellar-decisions/native/short-reduced/report.json.gz) | 174 | 45 | 27 | 15 | 5.48 |
| [long-normal](2026-11-19-cellar-decisions/native/long-normal/report.json.gz) | 850 | 0 | 0 | 6 | 6.82 |
| [long-reduced](2026-11-19-cellar-decisions/native/long-reduced/report.json.gz) | 450 | 147 | 14 | 4 | 6.93 |
| [ceiling-reduced](2026-11-19-cellar-decisions/native/ceiling-reduced/report.json.gz) | 240 | 79 | 8 | 1 | 7.28 |
| [role-world-normal](2026-11-19-cellar-decisions/native/role-world-normal/report.json.gz) | 140 | 0 | 0 | 8 | 6.70 |
| [standard-normal](2026-11-19-cellar-decisions/native/standard-normal/report.json.gz) | 167 | 0 | 0 | 17 | 3.61 |
| [normal-clock](2026-11-19-cellar-decisions/native/normal-clock/report.json.gz) | 12 | 0 | 0 | 1 | normal clock |

The uninterrupted long pack covers all three 200-raid comparisons, both 120-raid Restless expanded-entry policies and the raid-ten loss control. The reduced-motion pack covers the 200-raid accepting policy, both 120-raid entries and the same loss control with repeated recovery. The separate 240-raid case reaches and reloads the automatic ending.

Each native raid matches observed Box HP, resources, defender count, party, entrance, event, offers, completed rule ticks and support effects against its pure transcript. Complete final battle ledgers also match. Preparation reloads compare the entire saved domain state and allocators; combat interruptions return to the committed preparation and replay that party. Every recipe’s actual reset restores starting scene/object/texture/keyboard counts and clears unit motion/effects.

Recorded aftermath maxima across these survival packs are 181 scene children, 62 owned entity objects, 24 actors/motion records, 12 effects and 98 textures. Labels/actors affect texture counts; reset returns to each case’s own baseline. These are aftermath samples, not active-frame peaks or heap/GPU measurements. Wall timings describe this concurrent headless browser/driver setup and are not comparative phone benchmarks.

[Aggregate metrics](2026-11-19-cellar-decisions/metrics.json), [selected screenshot inventory](2026-11-19-cellar-decisions/screenshots.json), [SHA-256 inventory](2026-11-19-cellar-decisions/sha256.json). All full native reports/replays and execution logs are retained; 73 selected screenshots from fifteen packs accompany them, plus four separate real-version transition captures. The screenshot inventory distinguishes captured files from the selected retained subset.


The new UI matrices each pass **seven checks / 45 card-and-viewport cases / 54 captures**, in normal and reduced motion. Four viewport sizes are covered: 320×568, 390×844, 844×390 and 1440×900. Native contract selection, select-popup Space isolation, illustrated choices, report return/inspection, actual contract endings, explicit Restless continuation, one-time exemption spending, exact positive WAVE charges, sticky Back and older-export archival all pass. A full cold-cellar checkpoint is made usable through native defender dismissal, then a paid Goose hire demonstrates the actual two-honk introduction at phone size; this branch is required rather than skipped when capacity is full.

The expanded-presentation passes each cover four viewports and **32 late-result/viewport combinations** from all eight extended cases, plus native expansion/choice/import/deletion, role teaching, Fit and tile picking. The 8×12 renderer-only board is labeled as an injected presentation fixture. The separate storage suite passes four quota/denied/corrupt/incompatible recovery checks. These fixtures establish UI/failure behavior and are not counted as legal balance strategies or additional replay raids.

All 23 original mission/challenge recipes also pass natively in both motion settings: **112 waves and 65 layout/input/lifecycle checks per pass**, including emulated TouchEvents. The independent twelve-raid normal-clock sample matches its pure transcript and reloads its result. Accelerated passes still use production 60 Hz rule frames; only their time source is advanced.

## Art and presentation

The three milestone paintings use the **built-in image_gen tool**. [Exact final prompts and reference/edit mode](../art-sources/milestone-prompts.json), [originals and provenance](../art-sources/README.md), [export recipe/hashes](../art-sources/milestone-exports.json). Unmodified 1536×1024 originals stay outside `public/`; the three served 864×576 WebPs total **272,142 bytes**. They load on demand in HTML cards and do not add Phaser textures. At most one is visible at once; this is an asset/design budget, not a measured phone-memory result.

Selected final-artifact examples:

- [Illustrated choice on desktop](2026-11-19-cellar-decisions/visuals/ui-normal/reclamation-choice-1440x900.png).
- [Network report on phone](2026-11-19-cellar-decisions/visuals/ui-normal/spore-network-report-390x844.png), [active post inspection](2026-11-19-cellar-decisions/visuals/ui-normal/lone-watch-inspected-post.png).
- [Contract ending in short landscape](2026-11-19-cellar-decisions/visuals/ui-normal/split-cellar-result-844x390.png).
- [Actual late-run charge confirmation](2026-11-19-cellar-decisions/visuals/ui-normal/pressure-confirmation-844x390.png), [older-content export](2026-11-19-cellar-decisions/visuals/ui-normal/older-content-export.png).
- [Native cold-cellar Goose introduction](2026-11-19-cellar-decisions/visuals/ui-normal/cold-cellar-goose-introduction.png), [240-raid automatic ending](2026-11-19-cellar-decisions/visuals/ceiling-reduced/00-turnips-supported-defenders-result.png).

## Reproduction

Use Node 24 and the frozen application source above. `npm ci && npm run check` performs the repository gate. The clean artifact contains the same `src/` and `public/` bytes as the later evidence commit; do not rebuild a different revision and relabel it as the tested artifact.

```bash
node scripts/generate-cellar-decisions-report.mjs contracts .tmp/contracts.json
node scripts/generate-cellar-decisions-report.mjs styles .tmp/styles.json
node scripts/generate-cellar-decisions-report.mjs extended .tmp/extended.json
node scripts/generate-cellar-decisions-report.mjs ceiling .tmp/ceiling.json
node docs/playtest-notes/2026-11-19-cellar-decisions/check-timing.mjs
```

Start a local artifact server and Firefox WebDriver, then replay a retained input against that exact build, for example:

```bash
python3 scripts/capture-extended-proof.py \
  --app-url http://127.0.0.1:5201/overlord/ --webdriver-url http://127.0.0.1:4450 \
  --replay-file docs/playtest-notes/2026-11-19-cellar-decisions/pure/native-short.json.gz \
  --reduced-motion --recover-every 3 --interrupt-every 6 --restore-results \
  --output .tmp/repeated-contract-proof
```

Use `pure/native-long-normal.json.gz`, `pure/native-long-reduced.json.gz` and `pure/ceiling.json.gz` for the sustained cases; the reduced sustained packs interrupt every 30 raids. `--real-time --run-index 0` with `pure/styles.json.gz` selects the separate twelve-raid normal-clock sample. UI/fault/expanded tools and full flags are documented in the [local release procedure](../local-release-testing.md). Rebuilding/generating reports from a later documentation-only commit changes identity metadata; either use the frozen source/artifact or record the successor identity honestly.

Rebuild the static figure and aggregate retained reports with `python3 docs/playtest-notes/2026-11-19-cellar-decisions/summarize.py --root docs/playtest-notes/2026-11-19-cellar-decisions --output .tmp/repeated-analysis --final`. This optional analysis requires Matplotlib; the normal game build does not. JSON evidence is losslessly gzip-compressed with deterministic timestamps.

## Limits and remaining exits

Headless Firefox 159.0 uses Canvas rendering, muted audio and emulated viewports/touch. Accelerated combat still advances production runtime rule frames at 60 Hz; the normal-clock sample is recorded separately. Driver wall times include rule/render/driver work and exclude preparation/reloads; they are not phone FPS or human session duration. Aftermath object counts are bounded presentation samples, not a JavaScript heap/GPU-memory measurement.

No physical phone or fresh player was available. [#34](https://github.com/utrost/Accidental-Overlord/issues/34) and the player/device exit in [#52](https://github.com/utrost/Accidental-Overlord/issues/52) stay open. The [device protocol](../chapter-1-device-study.md) now includes questions about contracts, report comprehension, spatial choices, Restless counterplay and personality; all observations remain unperformed. Public/Alice deployment remains deferred under the local-only instruction and [#15](https://github.com/utrost/Accidental-Overlord/issues/15). Automated evidence does not establish enjoyment, real-device performance or public-release readiness.
