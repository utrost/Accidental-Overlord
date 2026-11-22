# Local Release Testing

Public and Alice uploads remain deferred under the standing local-only instruction. Reviewed 2026-11-22. The existing public target is `https://simiono.com/overlord/`; its older deployment was observed during the November 17 audit and was not rechecked in this documentation pass. It is not evidence for the current source tree. Alice/Tailscale preview is a separate optional target.

## Build identity

Use the Node version in `.node-version` and the checked-in dependency lock:

```bash
npm ci
npm run check
```

The production build includes the full source revision in `version.json`, an `overlord-revision` HTML meta tag, and a short build marker on modal cards. A build from modified source is visibly marked as containing local changes. `sourceDate` is the source commit timestamp, or `SOURCE_DATE_EPOCH` when explicitly supplied, so rebuilding the same revision does not introduce a fresh timestamp into the bundle.

## Prepare and serve an artifact

From a clean tested checkout:

```bash
python3 scripts/release.py prepare --dist dist --output .tmp/releases/candidate
python3 scripts/release.py activate --artifact .tmp/releases/candidate --root .tmp/local-site
python3 scripts/release.py serve --root .tmp/local-site --host 127.0.0.1 --port 5194
```

For an uncommitted local experiment, `prepare --allow-dirty` is available. Keep that artifact identified as a local experiment; it does not represent a clean source revision.

Open `http://127.0.0.1:5194/overlord/`. The server listens on loopback by default. It neither installs a service nor writes to public hosting. The artifact contains a SHA-256 manifest for every file, including copied public assets. Activation verifies the artifact, copies it into a retained release directory, and atomically changes only the managed `overlord` link. It refuses an existing unmanaged directory and leaves unrelated files in the local site root alone.

Verify both ordinary and cache-busted URLs against the artifact:

```bash
python3 scripts/release.py verify --artifact .tmp/releases/candidate \
  --url http://127.0.0.1:5194/overlord/ --require-cache-policy
```

The local server sends `no-store` for HTML, revision/manifest metadata, and unhashed public assets. Hashed JavaScript and CSS use immutable caching and remain served from a shared immutable asset store after candidate switches or rollback, so a cached older entrypoint can still load its bundle. The verifier compares all served bytes with the tested artifact and rejects stale or missing files.

## Exercise rollback

`activate` prints `current` and `previous` artifact paths. Keep this output with the validation record. To restore the previous build:

```bash
python3 scripts/release.py activate --artifact /path/from/previous --root .tmp/local-site
python3 scripts/release.py verify --artifact /path/from/previous \
  --url http://127.0.0.1:5194/overlord/ --require-cache-policy
```

The previous artifact and its assets remain available under `.tmp/local-site/.releases/`. The regression suite exercises activation, rollback, stale responses, corrupt artifacts, cache policy, and preservation of an unrelated root page.

## Browser regression runner

The runner uses Python's standard library and a running Firefox WebDriver server. Supply a local Firefox executable if its wrapper cannot start a headless browser. Start `geckodriver --host 127.0.0.1 --port 4447` separately, then:

```bash
npm run playtest:report -- .tmp/balance-report.md --json .tmp/playtest-replays.json
python3 scripts/browser-smoke.py \
  --app-url http://127.0.0.1:5194/overlord/ \
  --replay-file .tmp/playtest-replays.json \
  --output .tmp/browser-smoke
```

Optional arguments are `--browser-binary /absolute/path/to/firefox` and `--webdriver-url http://127.0.0.1:4447`. The output includes full-viewport screenshots, browser/version metadata, explicit checks, and legal mastery replays for all eight authored scenarios. Results compare HP/resources, spawns, defeats, escapes, and defender losses. `--reduced-motion` repeats the suite with the actual browser preference enabled. `--touch-input` enables Firefox testing touch capabilities and exercises native TouchEvents for taps, drags, pinch, remaining fingers, UI consumption, and mode changes. The test preferences are defined in [Mozilla’s preference source](https://searchfox.org/firefox-main/source/modules/libpref/init/StaticPrefList.yaml); this is explicit emulation, not a physical device.

Layout and lifecycle cases use scene fixtures. The complete challenge uses native command-tray and map clicks from the generated legal transcript; it accelerates time through Phaser's normal update path. Its preparation waits match the harness: three simulated seconds before maintenance, after each successful command, and before a wave. Tests cover all eight incident selector actions at 320×568, 390×844, 844×390, and 1440×900, orientation transitions, tile picking, Planning clicks, recap maintenance, reset/unlocks, keyboard isolation, six-second frame recovery, timestamped mid-wave input, and hidden-tab resume, minimum touch targets, live unit inspection, actual mission results, state identity, bed occupancy, and repeated renderer teardown. Add `--all-recipes` to include every success variant and comparison control: this exercises actual defeats, survival without optional mastery, and result-card resets. To inspect sustained rendering with normal browser time, add `--real-time`. Only the native strategy replays use real time; isolated fixture checks still use a manual clock. No replay frame is manually advanced in this mode. It takes real preparation waits and complete combat periods, records per-wave progress and bounded presentation counts, and samples headless frame intervals. These measurements describe this automated desktop/browser environment, not physical-phone performance or human session duration.

This is headless browser evidence, not a real-phone or fresh-player study. The remaining manual gate is the [Browser Smoke Checklist](browser-smoke-checklist.md).

Use `--recipe-id municipal-rating-paperwork-escaped` to diagnose one named transcript without replaying the whole backlog. It still runs the layout/lifecycle fixtures and requires replay/build identity to match. Preparation-jitter tests compare every recipe at 3.00, 3.07, and 3.30 seconds; this catches setups that depend on a defender still walking home when combat begins.

`python3 scripts/capture-visual-proof.py --app-url http://127.0.0.1:5194/overlord/ --all-layouts` captures full-size mixed-family/grayscale fixtures, untouched starting layouts, and the original seven maps through native selector actions (Special Delivery has its own new capture helper). `python3 scripts/capture-feedback-proof.py` captures theft, disarming, citations, combat health, death, and home return from injected states advanced through the real simulation/event path. It also verifies transient effects expire and twelve completed scene restarts retain the same object/camera/pointer/global-handler counts. Add `--reduced-motion` to the feedback tool to repeat with that preference. These tools require a running WebDriver, support `--webdriver-url`/`--browser-binary`/`--output`, and label injected fixtures separately from untouched starts; neither establishes player/balance/device evidence.

## Current seeded and extended survival

From the clean artifact source, generate current v4 transcripts with exact preparation waits:

```bash
node scripts/generate-survival-report.mjs .tmp/short-seeded.json
node scripts/generate-role-world-report.mjs .tmp/role-world.json
node scripts/generate-extended-report.mjs .tmp/extended.json
python3 scripts/capture-extended-proof.py --app-url http://127.0.0.1:5194/overlord/ \
  --replay-file .tmp/role-world.json --capture-roles --output .tmp/role-native
```

Use `--recover-every 3 --reduced-motion` to exercise actual page reloads and equality of the complete checkpoint domain state, including pending choices, expanded grids, depleted support and allocators. `--interrupt-every 30` abandons active combat, restores the saved preparation and repeats the same committed party; `--restore-results` reloads defeat/retirement cards before reset. Compressed `.json.gz` transcripts are accepted. `--run-index` selects a case; `--real-time` uses normal browser time and never manually advances the replay clock. Camera framing is diagnostic presentation setup; gameplay commands use native canvas/DOM input. The runner selects visible floor edges when a foreground painted defender obscures a destination's center.

`capture-expanded-presentation.py` checks four viewport sizes, role/choice/sector dialogs, native expansion, Fit and picking, import/delete/denied storage. Its smaller-board renderer fixture is explicitly separated from legal balance evidence. `--late-replay-file` restores validated final checkpoints from the legal extended pack through the import UI, then checks retirement/defeat cards, focus, scrolling, action reachability and reset at all four viewports. `capture-storage-recovery.py` separately injects quota/corrupt/incompatible storage faults while using native construction and recovery controls. It checks preserved stored slots, latest in-memory export, fresh-page resume and previous-valid recovery. These fault fixtures are not balance evidence. All tools accept local application/driver URLs and record the actual build. `capture-survival-proof.py` is the historical v1 runner; current v4 transcripts also contain wait, world and defender-management actions and require the extended runner.

## Cellar decisions, contracts and reports

`node scripts/generate-cellar-decisions-report.mjs contracts .tmp/contracts.json` generates legal success/control policies for each short contract. Use groups `styles`, `extended`, and `ceiling` for the new spatial upgrades, ordinary/Restless comparisons and the 240-raid boundary. Each pack deeply compares its full future transcript with every-third-raid checkpoint restoration and retains legal milestone checkpoints.

Replay those packs with `capture-extended-proof.py`; it selects the actual contract, uses native continuation/exemption controls and compares complete final battle ledgers. `capture-cellar-decisions.py --pack .tmp/contracts.json --pack .tmp/styles.json --output .tmp/decisions-ui` imports legal milestone/result checkpoints through the native UI and checks setup fields, illustrated offers, reports, inspect links, contract endings, Restless choice/payment and older-content archival at four viewports. Add `--reduced-motion` and the appropriate artifact/driver URLs. Storage incompatibility is an explicitly injected fault fixture, separate from legal balance evidence. See the [preceding feature record](playtest-notes/2026-11-19-cellar-decisions.md).

## Future public release

When FTPS access is available and a public deployment is requested, use the same tested artifact rather than rebuilding different source. Upload to the existing `/overlord/` application directory, retain the old artifact and hashed assets, upload assets before the new HTML entry point, and apply equivalent cache rules using the host's supported configuration. Verify the public URL with `release.py verify`, inspect all eight incident selector actions in a fresh browser, and record the served revision. Restore the retained artifact if verification fails. Confirm the unrelated domain root remains intact.

The FTPS account path, upload configuration, and actual host cache behavior are not yet available. Public release and live rollback have therefore not been exercised; [issue #15](https://github.com/utrost/Accidental-Overlord/issues/15) remains incomplete. The scripts deliberately provide no remote upload operation.

## Optional HUD profiling

`node scripts/benchmark-hud.mjs` measures the renderer-free compact maintenance HUD with a deliberately injected fixture. `node scripts/benchmark-hud.mjs --ref 2a69495` repeats the same fixture against the earlier source without changing the checkout. Compare output hashes before interpreting CPU timings. The tool records Node/source identity, warmup/sample counts, and timings; it is not a balance gate, browser FPS test, or phone performance result.


## Tactical controls and compatible local upgrades

The [preceding motion validation](playtest-notes/2026-11-19-motion-choice.md) pins the preceding motion artifact; current source-specific release proof is linked from [current state](current-prototype.md). The [preceding guide record](playtest-notes/2026-11-19-field-guide.md) retains its source-specific role-reference proof; the [preceding roster record](playtest-notes/2026-11-19-live-roster.md) retains its dated live-unit proof. The [preceding tactical record](playtest-notes/2026-11-19-tactical-cellar.md) retains its timing and sustained-run proof. `capture-tactical-controls.py` uses retained legal current-content checkpoints and native inputs to test role filters, clean map, actual label bounds/texture reuse, paid maintenance, paused construction, held-key behavior, retained speed and terminal result returns at all four viewports. Repeat with `--reduced-motion`.

Add `--roster` to verify native N / PLAN / INFO entry, paused identity-based FIND, health meters and portrait loading at those viewports plus 700×720. Its additional injected nine-role fixture establishes presentation only and is labelled separately from legal checkpoint/native battle evidence.

`--guide` includes the roster matrix and adds the illustrated role reference at all five viewports, exact paused state/event/tick preservation, live-roster and terminal returns, and native mission-3 selection to verify locked role/habitat guidance cannot unlock controls.

Both native replay runners accept `--battle-speed 2 --pause-every 3`. Speed is selected through the actual time card when needed, remains selected during maintenance, and resets on a new run or checkpoint restoration; preparation stays at normal time. `node scripts/generate-cellar-decisions-report.mjs playback .tmp/playback.json` creates the focused legal 200-raid Restless policy and paired every-third-raid restoration expectation. Replay with preparation recovery interval 9, combat interruption interval 30, pause interval 5 and terminal restoration. Use `--real-time` for the separate ordinary-browser-clock case.

The retained [warm-release runner](playtest-notes/2026-11-19-tactical-cellar/warm-release.py) accepts `--old-artifact`, `--new-artifact`, `--site-root`, `--app-url`, `--webdriver-url` and `--output`. It performs actual managed local activation, verifies served hashes/cache policy, and uses one browser profile across upgrade, rollback and reactivation. The compatible v3 checkpoint/domain and allocators resume exactly, while viewing preferences reset. The case covers compatible v3→v3 revisions; it does not establish migration between incompatible content versions. Public/Alice writes remain outside this local procedure.

`capture-guide-portraits.py --app-url URL --webdriver-url DRIVER --output DIR` uses native element key input to jump to all nine roles and four mission-3 availability sections without purchasing or injecting state. It records zero completed raids. Production proof requires the immutable version endpoint; `--allow-dev-build` is explicitly dirty discovery only.

`capture-motion-choice.py --app-url URL --webdriver-url DRIVER --output DIR` runs the [motion-choice contract](motion-choice.md) with one native legal partial raid and 50 repeated switches across five sizes, plus 20 switches on two imported legal late endings. Repeat with `--reduced-motion`. It reports zero completed raids; the camera-shake diagnostic changes presentation only. Device preference, explicit page choice and reload fallback are recorded separately.

## Current documentation screenshots

Use [the gallery](screenshots/README.md) for current presentation and capture provenance. `python3 scripts/capture-documentation.py --app-url http://127.0.0.1:5194/overlord/ --webdriver-url http://127.0.0.1:4451 --output .tmp/documentation-captures` records native selector, paid campaign setup, planning, partial combat, roster and VIEW controls. It requires a clean production `version.json`, records exact source/browser/viewport metadata, injects no domain state and completes no waves. The gallery additionally uses matching-source tactical and role-reference runners; their legal-checkpoint imports and presentation fixtures are disclosed separately.

Do not replace dated validation screenshots with new-build captures. Add a new dated gallery folder, retain raw capture reports and image hashes, and update the gallery link/README image when the current application changes. Recheck the visible build marker against the release manifest.


For the eight-improvement slice, also run `scripts/capture-eight-improvements.py --app-url URL --output DIR` under both initial motion preferences. It uses native actions and a retained legal milestone import, verifies five viewport sizes, explicit paused exits, actual party counts, read-only candidate review/map/choice and DOM cleanup, and labels partial play/imported preceding raids. The only `--allow-development` path is dirty discovery, never retained clean-build proof. Read-only comparisons hold the scene clock fixed and exclude the scene-facing message; paused freeze comparisons include complete state, ticks and poses. `browser-smoke.py --all-recipes` compares the second crate HP as well as original counters.

The [November 21 validation](playtest-notes/2026-11-21-eight-improvements.md) retains its preceding v3 artifact and compatible warm upgrade/rollback evidence. The [November 22 second-eight validation](playtest-notes/2026-11-22-next-eight.md) retains its preceding v4 artifact and the explicit v3→v4 incompatibility procedure below. The [player-flow validation](playtest-notes/2026-11-22-player-flow.md) pins the current compatible-v4 release.


## Construction, timeline and voluntary goals — v4

The [second eight-improvement contract](next-eight-improvements.md) defines the current `rumor-economy-v4` content boundary. The checkpoint envelope stays schema 1. Older v3 saves remain preserved/exportable but cannot resume in v4; use the matching retained build or explicitly confirm a new run. No silent conversion is performed. Original incidents remain save-free.

Generate paid-choice success/control policies and the legal disarm-to-breach diagnostic from the clean artifact source:

```bash
node scripts/generate-cellar-decisions-report.mjs choices .tmp/choices.json
node scripts/generate-timeline-proof.mjs .tmp/timeline.json
python3 scripts/capture-extended-proof.py --app-url http://127.0.0.1:5194/overlord/ \
  --replay-file .tmp/choices.json --output .tmp/choices-native \
  --battle-speed 2 --pause-every 3 --recover-every 3 --restore-results
python3 scripts/capture-next-eight.py --app-url http://127.0.0.1:5194/overlord/ \
  --checkpoint-pack .tmp/choices.json --timeline-pack .tmp/timeline.json \
  --output .tmp/next-eight-ui
```

Use the helper's `--help` for browser/driver paths. Repeat feature checks with `--reduced-motion --touch-input`. The feature helper labels four legal checkpoint imports and completes only their one raid-13 suffix; imported prior history does not become native raid coverage. Its grayscale probe changes browser canvas display only, never the retained PNG. Bounded timeline records explain observed ordering, not causal certainty or a rewind.

`verify-content-upgrade.py` exercises a single warm browser across two named artifacts with different content versions: matching native paid checkpoints resume exactly; incompatible exports remain byte-for-byte downloadable; cancelled replacement preserves the old slot; confirmed replacement archives it; rollback and reactivation retain their matching saves. It accepts `--old-artifact`, `--new-artifact`, `--site-root`, `--app-url`, `--webdriver-url` and `--output`; operate only on a managed local root. The [November 22 record](playtest-notes/2026-11-22-next-eight.md) retains its exact invocation, seven stages and byte/cache verification. Public deployment remains deferred.


## Player flow and compatible v4 presentation release

The [player-flow contract](player-flow-improvements.md) adds guidance/workspace/preferences/continuation without changing v4/schema-1 checkpoints. `capture-player-flow.py --app-url URL --output DIR --checkpoint-pack CHOICES --legacy-checkpoint-report PREVIOUS_WARM_REPORT` covers native tasks/paid commands, real repair failures, dock/140% reflow, reload and exact compatible continuation/result handling. It labels storage faults and imported terminal/older history. Repeat under both initial motion preferences. Development flags are discovery-only. The helper reports its one complete prologue wave and separate partial second wave; imports and warm preparation checks add no completions.

The motion helper now expects explicit remembered choices after reload. Follow device/default behavior is a different setting, not a silent reload reset. Re-run it with current compatible contract/playback packs. `verify-compatible-release.py` renews the compatible warm runner for v4→v4 artifacts without a dated v3 label. Supply the same `--old-artifact`, `--new-artifact`, `--site-root`, `--app-url`, `--webdriver-url` and `--output` arguments; it activates only the managed local root. Keep older dated helpers/reports intact. See [current validation](playtest-notes/2026-11-22-player-flow.md) for source, byte-identical rebuild, native packs and exclusions.

The [final-eight record](playtest-notes/2026-11-22-final-eight.md) pins the reviewed v5 artifact, independent rebuild and seven-stage v4→v5 raw-export/rollback check. Keep v4 exports with their matching old artifact; v5 changes topology and late parties and does not migrate those saves. The retained local preview is still the testing target; no public/Alice deployment is implied.
