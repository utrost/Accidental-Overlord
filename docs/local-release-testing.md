# Local Release Testing

Public uploads are deferred while the hardening and P2 builds are tested locally. The existing public target is `https://simiono.com/overlord/`; its older deployment is not evidence for the current source tree. Alice/Tailscale preview is a separate optional target.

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

Optional arguments are `--browser-binary /absolute/path/to/firefox` and `--webdriver-url http://127.0.0.1:4447`. The output includes full-viewport screenshots, browser/version metadata, explicit checks, and legal mastery replays for all seven scenarios. Results compare HP/resources, spawns, defeats, escapes, and defender losses. `--reduced-motion` repeats the suite with the actual browser preference enabled. `--touch-input` enables Firefox testing touch capabilities and exercises native TouchEvents for taps, drags, pinch, remaining fingers, UI consumption, and mode changes. The test preferences are defined in [Mozilla’s preference source](https://searchfox.org/firefox-main/source/modules/libpref/init/StaticPrefList.yaml); this is explicit emulation, not a physical device.

Layout and lifecycle cases use scene fixtures. The complete challenge uses native command-tray and map clicks from the generated legal transcript; it accelerates time through Phaser's normal update path. Its preparation waits match the harness: three simulated seconds before maintenance, after each successful command, and before a wave. Tests cover all seven selector actions at 320×568, 390×844, 844×390, and 1440×900, orientation transitions, tile picking, Planning clicks, recap maintenance, reset/unlocks, keyboard isolation, six-second frame recovery, timestamped mid-wave input, and hidden-tab resume, minimum touch targets, live unit inspection, actual mission results, state identity, bed occupancy, and repeated renderer teardown. Add `--all-recipes` to include every success variant and comparison control: this exercises actual defeats, survival without optional mastery, and result-card resets. To inspect sustained rendering with normal browser time, add `--real-time`. Only the native strategy replays use real time; isolated fixture checks still use a manual clock. No replay frame is manually advanced in this mode. It takes real preparation waits and complete combat periods, records per-wave progress and bounded presentation counts, and samples headless frame intervals. These measurements describe this automated desktop/browser environment, not physical-phone performance or human session duration.

This is headless browser evidence, not a real-phone or fresh-player study. The remaining manual gate is the [Browser Smoke Checklist](browser-smoke-checklist.md).

Use `--recipe-id municipal-rating-paperwork-escaped` to diagnose one named transcript without replaying the whole backlog. It still runs the layout/lifecycle fixtures and requires replay/build identity to match. Preparation-jitter tests compare every recipe at 3.00, 3.07, and 3.30 seconds; this catches setups that depend on a defender still walking home when combat begins.

`python3 scripts/capture-visual-proof.py --app-url http://127.0.0.1:5194/overlord/ --all-layouts` captures full-size mixed-family/grayscale fixtures, untouched starting layouts, and all seven maps through native selector actions. `python3 scripts/capture-feedback-proof.py` captures theft, disarming, citations, combat health, death, and home return from injected states advanced through the real simulation/event path. It also verifies transient effects expire and twelve completed scene restarts retain the same object/camera/pointer/global-handler counts. Add `--reduced-motion` to the feedback tool to repeat with that preference. These tools require a running WebDriver, support `--webdriver-url`/`--browser-binary`/`--output`, and label injected fixtures separately from untouched starts; neither establishes player/balance/device evidence.

## Future public release

When FTPS access is available and a public deployment is requested, use the same tested artifact rather than rebuilding different source. Upload to the existing `/overlord/` application directory, retain the old artifact and hashed assets, upload assets before the new HTML entry point, and apply equivalent cache rules using the host's supported configuration. Verify the public URL with `release.py verify`, inspect all seven selector actions in a fresh browser, and record the served revision. Restore the retained artifact if verification fails. Confirm the unrelated domain root remains intact.

The FTPS account path, upload configuration, and actual host cache behavior are not yet available. Public release and live rollback have therefore not been exercised; [issue #15](https://github.com/utrost/Accidental-Overlord/issues/15) remains incomplete. The scripts deliberately provide no remote upload operation.

## Optional HUD profiling

`node scripts/benchmark-hud.mjs` measures the renderer-free compact maintenance HUD with a deliberately injected fixture. `node scripts/benchmark-hud.mjs --ref 2a69495` repeats the same fixture against the earlier source without changing the checkout. Compare output hashes before interpreting CPU timings. The tool records Node/source identity, warmup/sample counts, and timings; it is not a balance gate, browser FPS test, or phone performance result.
