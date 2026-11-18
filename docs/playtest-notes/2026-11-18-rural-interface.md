# Rural interface validation — 2026-11-18

[Issue #44](https://github.com/utrost/Accidental-Overlord/issues/44) extends the established illustrated family across HUD, controls, planning, inspection, selection, introductions, recaps and results. The [interface specification](../rural-interface.md) records palette, typography, state and ownership decisions. This record establishes local automated/browser results; it provides no physical-phone or fresh-player observations.

## Tested artifact

Clean game source: `550f92e9eec1d59a794e86e96216d651ee8bd301`. [Release manifest](2026-11-18-rural-interface/release-manifest.json): `968495471ac93c28c1e9fd1e296f3ed8eee6d3c892c2f4a8d8151ac87007b1a8`. The retained artifact is `.tmp/releases/rural-interface-44`, now served at `http://127.0.0.1:5194/overlord/`. Later evidence/documentation commits do not change the tested game source or public files.

The paired baseline serves clean source `b77dce6134ccfe4b9f058a48072542efee83fe9b`, retained from the previous five-improvement pass. [Primary activation](2026-11-18-rural-interface/activation-primary.json) identifies that previous artifact for rollback. [Served-byte verification](2026-11-18-rural-interface/served-primary.json) confirms **44 ordinary/cache-busted responses** and the expected cache policy against the new manifest. No public or Alice service is changed.

## Implementation

- Shared forest, brass and parchment materials with system serif headings and sans-serif body text. Four named resource cards retain supporting icons, exact values and actual wave/target information. Resource labels/numerals have distinct vertical space; the narrow sidebar fits the longest challenge progress without overlapping the title.
- Rounded command, journal, planning, helper, shortcut and map-tool surfaces use one bounded `InterfaceChrome` decoration layer. Checked selection, hover, pending exclamation marks and unavailable dashes supplement color. Pending wave/reset notices and tray helpers explicitly name the second activation. Active/terminal WAVE cannot activate.
- Parchment selectors, introductions, camera cards, recaps and endings share headings, a leaf seal, matching action states and numbered mission stamps. Planning becomes a ledger with Incident goal, Next wave & coverage, Supplies and Field notes. Existing guidance and rules remain intact.
- Full UI bounds still consume map input, including blank decorative corners. HTML dialogs retain whole-card scrolling, enabled-action focus trapping and keyboard isolation; disabled supplies are skipped. Buttons have visible focus and readable unavailable states. The canvas is focusable and names primary shortcuts. No new images or fonts are downloaded.

## Validation

The [quality gate](2026-11-18-rural-interface/quality-gate.txt) passes **585 Vitest tests across 88 files**, **8 Python release tests**, recursive documentation checks, TypeScript and production build.

The [normal browser suite](2026-11-18-rural-interface/browser/results.json) passes **65 checks**, and the [reduced-motion suite](2026-11-18-rural-interface/reduced-browser/results.json) passes **43 checks**, including emulated native TouchEvents. All seven mission selectors/endings, resizing, tile picking, protected input, confirmations, recaps and renderer cleanup pass. [Native replay results](2026-11-18-rural-interface/browser/native-replays.json) cover **23 legal strategies, 247 construction commands and 112 waves**, including a complete Hold 20. Presentation bounds have zero recorded failures. All 23 full renderer-free transcripts are [identical to the preceding build](2026-11-18-rural-interface/recipe-comparison.json); the [regenerated report](2026-11-18-rural-interface/balance-report.md) retains both successes and failure controls.

The focused interface script passes **12 checks in each motion mode**. [Normal proof](2026-11-18-rural-interface/after/interface-proof.json) and [reduced-motion proof](2026-11-18-rural-interface/reduced-interface/interface-proof.json) cover 320×568, 390×844, 844×390, 1440×900, 700×720, 1024×768 and 1280×600. Checks include:

- All seven selector actions, planning/recap/result bounds, scrolling and minimum 44-pixel canvas/48-pixel HTML targets.
- Native modal focus cycles, disabled supply skipping, reachable audio, wave/reset confirmation without spending, and protected journal/HUD corners.
- Rebuilding identical controls preserves selected dark lettering; eight scene resets per mode destroy the old decoration layer, unregister its surfaces, and retain one layer with stable scene children.
- Seven computed HTML text/background pairs, including small labels and disabled choices, exceed 4.5:1; the lowest measured pair is **4.56:1**. This is a named-pair calculation, not an assertion about every anti-aliased pixel or arbitrary user styles.

All **14 paired maintenance/combat rule states match** across the seven before/after viewports: [comparison](2026-11-18-rural-interface/paired-state-comparison.json). These are paused injected fixtures with native controls; they do not demonstrate player strategy. Raw proof JSON is retained unchanged. [Capture retention](2026-11-18-rural-interface/capture-retention.json) lists the curated checked-in screenshots; other raw capture names refer to regenerable output retained in `.tmp/interface-44`, not additional checked-in images.

| View | Before | After |
|---|---|---|
| Phone maintenance | [390×844](2026-11-18-rural-interface/before/maintenance-390x844.png) | [390×844](2026-11-18-rural-interface/after/maintenance-390x844.png) |
| Desktop combat | [1440×900](2026-11-18-rural-interface/before/combat-1440x900.png) | [1440×900](2026-11-18-rural-interface/after/combat-1440x900.png) |
| Narrow maintenance | [320×568](2026-11-18-rural-interface/before/maintenance-320x568.png) | [320×568](2026-11-18-rural-interface/after/maintenance-320x568.png) |
| Landscape combat | [844×390](2026-11-18-rural-interface/before/combat-844x390.png) | [844×390](2026-11-18-rural-interface/after/combat-844x390.png) |

Additional examples: [selector](2026-11-18-rural-interface/after/selector-390x844.png), [planning ledger](2026-11-18-rural-interface/after/planning-1440x900.png), [keyboard focus](2026-11-18-rural-interface/after/planning-focus-390x844.png), [wave confirmation](2026-11-18-rural-interface/after/confirmation-390x844.png), [disabled supplies](2026-11-18-rural-interface/after/supplies-disabled-focus-390x844.png), [inspection](2026-11-18-rural-interface/after/inspection-1440x900.png) and [result card](2026-11-18-rural-interface/after/result-390x844.png).

The [integrated graphics proof](2026-11-18-rural-interface/integration/playability-proof.json) reruns the existing camera/room/motion tool on this exact artifact: **28 native mission/viewport starts**, connected-room grouping/redraw checks, **seven timed motion sequences** and **eight resets** pass. The [developed phone view](2026-11-18-rural-interface/integration/developed-focus-390x844.png) and [room composition](2026-11-18-rural-interface/integration/room-compositions-1440x900.png) show the interface with the established family. This completes the local integration exit for [graphics tracker #38](https://github.com/utrost/Accidental-Overlord/issues/38), alongside its previously completed children. Captured runtime errors and unhandled rejections are absent in these checks.

## Reproduction and limits

Use the Node version in `.node-version`, run `npm run check`, and follow [Local Release Testing](../local-release-testing.md) to prepare a clean artifact and matching replay report. With Firefox WebDriver running, use:

```bash
python3 scripts/capture-interface-proof.py --app-url http://127.0.0.1:5194/overlord/ --output .tmp/interface-proof
python3 scripts/capture-interface-proof.py --app-url http://127.0.0.1:5194/overlord/ --reduced-motion --output .tmp/interface-proof-reduced
```

Use `--baseline` against the retained preceding artifact for matching fixtures without asserting the new interface states. Firefox 159.0 uses Canvas; TouchEvents are emulated on a desktop browser. Automated replays accelerate simulation and do not establish human session duration, physical-phone comfort, hardware WebGL performance or fresh-player comprehension. Those observations remain [#34](https://github.com/utrost/Accidental-Overlord/issues/34). Public-host release and live cache verification remain [#15](https://github.com/utrost/Accidental-Overlord/issues/15). Remote CI availability is reported separately from the successful local gate.
