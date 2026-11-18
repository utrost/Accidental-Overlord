# Rumor Economy local validation — 2026-11-18

Completes the local first milestone for [#53](https://github.com/utrost/Accidental-Overlord/issues/53) and [#54](https://github.com/utrost/Accidental-Overlord/issues/54), including the Fungus prerequisites #64/#65. [Implemented rules and limits](../rumor-economy.md). No phone or fresh player is available; no public/Alice service is changed.

## Tested artifact

Clean game source: [`e9b014e3d099692453d00ac59ffaeecf77d6cebd`](https://github.com/utrost/Accidental-Overlord/tree/e9b014e3d099692453d00ac59ffaeecf77d6cebd). Content version: `rumor-economy-v1`. [Release manifest](2026-11-18-rumor-economy/release-manifest.json), artifact **`d8f7fe09d97e080c5e27140ec913daa05f83d1319868f5f2e76535a8f316ab51`**.

The retained artifact is `.tmp/releases/rumor-economy-m1-ready`; the primary local preview is **http://127.0.0.1:5194/overlord/**. [Primary activation](2026-11-18-rumor-economy/activation-primary.json) retains the previous rural-interface artifact for rollback. [Served-byte verification](2026-11-18-rumor-economy/served-primary.json) passes all **46 ordinary/cache-busted responses** and the cache policy against the new manifest. The secondary candidate server uses port 5195. Later evidence, policy-tool and documentation commits do not change `src/` or `public/` from this tested revision.

## Local gate and strategy evidence

The [full quality gate](2026-11-18-rumor-economy/quality-gate.log) passes **610 Vitest tests across 93 files**, **8 Python release tests**, current documentation checks, TypeScript and the production build. The Phaser chunk-size warning remains the existing build warning. Exact re-export verifies all **8 painted textures**, totalling **290,281 served bytes**, with unchanged retained originals and [Fungus provenance](../art-sources/fungus-prompt.json).

The [legal core pack](2026-11-18-rumor-economy/survival-recipes.json) contains seventeen runs: nine maintained successes across `turnips`, `quiet-cellar` and `seed-13`; three bare-cellar failures; three omitted-adaptation failures; and the equal-map near/rear healer pair on `seed-0`. It records accepted commands/choices, actual per-raid parties/offers/resources/HP, fixed ticks, arrivals, healing and losses. No resources, health, terrain, units or wave numbers are injected into these strategy runs.

| Proof | Normal | Reduced motion |
|---|---|---|
| Core native pack | [17 runs / 168 raids / 355 placement-and-choice actions](2026-11-18-rumor-economy/browser/report.json) | [17 / 168 / 355](2026-11-18-rumor-economy/reduced-browser/report.json) |
| One-use trap niche | [1 run / 12 raids / 31 actions](2026-11-18-rumor-economy/single-use/report.json) | [1 / 12 / 31](2026-11-18-rumor-economy/reduced-single-use/report.json) |
| Healer viewport/lifecycle | [4 viewports / 8 resets](2026-11-18-rumor-economy/presentation/report.json) | [4 / 8](2026-11-18-rumor-economy/reduced-presentation/report.json) |

Thus **18 native seeded strategies, 180 raids and 386 placement/upgrade actions pass in each motion mode**. Each raid matches the pure result, including its exact tick count, resources, population, committed party and pending offers. [Core normal transcripts](2026-11-18-rumor-economy/browser/native-replays.json), [core reduced transcripts](2026-11-18-rumor-economy/reduced-browser/native-replays.json), [niche normal](2026-11-18-rumor-economy/single-use/native-replays.json), [niche reduced](2026-11-18-rumor-economy/reduced-single-use/native-replays.json).

The supported `turnips` strategy also completes all **12 raids / 22 actions on the normal browser clock**, without accelerated simulation: [report](2026-11-18-rumor-economy/real-time/report.json), [transcript](2026-11-18-rumor-economy/real-time/native-replays.json). This is automated play, not a measured human session.

All **23 complete legacy transcripts are identical** to the preceding rural-interface build: [comparison](2026-11-18-rumor-economy/legacy-parity.json), [regenerated full source records](2026-11-18-rumor-economy/legacy-recipes.json), [balance report](2026-11-18-rumor-economy/legacy-balance-report.md). The [legacy browser suite](2026-11-18-rumor-economy/legacy-browser/results.json) passes **65 checks** and replays all **247 construction commands / 112 waves**, including Hold 20: [native records](2026-11-18-rumor-economy/legacy-browser/native-replays.json). Captured runtime errors/unhandled rejections are absent.

Pure tests compare full seeded results/events at **30, 60 and 120 FPS and five-second frames**. Other focused contracts cover blocked specialist objectives, nonconsuming previews, once-only claims, duplicate/invalid selection rejection, bounded emergency fallbacks, effective trap damage/recruit HP, finite healing, dead targets, closed paths and multiple Tenders.

## Choices, costs and failures

Milestone offers remain stable after raids **3, 6 and 9** through review, planning, resizing and reopening. Choosing returns to maintenance before the ordinary wave confirmation; raid 12 has results only. Invalid native seed entry, input Space/Enter protection, case/whitespace normalization, read-only copyable seeds, trapped Tab focus and 44-pixel actions pass at **320×568, 390×844, 844×390 and 1440×900**. Small-phone review caught and corrected a selector regression; the [retained 320-pixel selector](2026-11-18-rumor-economy/selector-320x568.png) preserves readable single-column mission names.

- Supported defenders on `quiet-cellar` win after paid midpoint bed/replacement investment; omitting it loses at raid 12.
- Traps on `turnips` need paid digging/material supply and capacity investment; omitting that adaptation loses at raid 12.
- Guards on `seed-13` win with additional beds/posts; the unexpanded setup loses at raid 11.
- On `seed-0`, the same paid map, three Rats and three upgrades win with the Tender at `(1,3)`. The rear Tender at `(1,10)` heals nobody and loses at raid 10. Only the Tender position changes.

All six core upgrades appear in the main successes; no upgrade ID appears in every one of the nine wins. This is evidence of legal alternatives in a finite seed pack, not proof of global balance or fun.

Salvaged Springs is deliberately unsuitable for repeatedly reused floor: Materials change by **rearms − new traps** after the choice. The maintained trap policies pay **4, 6 and 7 additional Materials** on the three seeds. A separate [legal one-use policy](2026-11-18-rumor-economy/single-use-policy.ts) on `quiet-cellar` wins with **15 new discounted traps and zero rearms**, saving **15 Materials**: [pure record](2026-11-18-rumor-economy/single-use-pure.json), plus both native proofs above. Choices have finite claims and no refund/sale conversion loop. Stronger claims about dominated picks, difficulty and preference need a larger sample and actual players.

## Healer presentation and lifecycle

Native hiring rejects non-Lair placement without spending; MON/FUNGUS and desktop U respect mode unlocks. The four viewport checks hire a Rat/Tender normally, play three actual raids, inspect a live heal, verify real-clock effect expiry and perform two resets. Both motion modes restore the original child count and empty entity/motion/offer state. Every full strategy result also restarts its seed with empty units/upgrades/offers and DIG mode. [Legacy lifecycle record](2026-11-18-rumor-economy/legacy-browser/renderer-lifecycle.json).

The role shows actual current/effective maximum HP, remaining `N/6 MEND`, reachable-path range, target/waiting/rest/depleted intent and restrained `+N HP` feedback. Reduced motion suppresses the pose transform while retaining state text. [320](2026-11-18-rumor-economy/fungus-320x568.png), [390](2026-11-18-rumor-economy/fungus-390x844.png), [landscape](2026-11-18-rumor-economy/fungus-844x390.png), [desktop](2026-11-18-rumor-economy/fungus-1440x900.png), [reduced](2026-11-18-rumor-economy/fungus-reduced-390x844.png), [later supported combat](2026-11-18-rumor-economy/fungus-live-inspection.png).

The [retention list](2026-11-18-rumor-economy/capture-retention.json) identifies sixteen curated screenshots. Other filenames in raw reports refer to regenerable `.tmp/rumor-economy` output, not additional checked-in images. Setup and choice captures include [phone seed entry](2026-11-18-rumor-economy/setup-390x844.png), [desktop start hierarchy](2026-11-18-rumor-economy/setup-1440x900.png), [320-pixel choices](2026-11-18-rumor-economy/choices-320x568.png) and [landscape choices](2026-11-18-rumor-economy/choices-844x390.png).

## Reproduction and evidence limits

Use Node from `.node-version`, `npm run check`, and the [local release procedure](../local-release-testing.md). Rebuild a clean revision and regenerate matching replay data for a new artifact. To recheck the retained source-pinned artifact with Firefox WebDriver running:

```bash
python3 scripts/capture-survival-proof.py --app-url http://127.0.0.1:5194/overlord/ --replay-file docs/playtest-notes/2026-11-18-rumor-economy/survival-recipes.json --output .tmp/rumor-repeat
python3 scripts/capture-survival-presentation.py --app-url http://127.0.0.1:5194/overlord/ --output .tmp/rumor-presentation
node scripts/generate-single-use-report.mjs docs/playtest-notes/2026-11-18-rumor-economy/survival-recipes.json .tmp/rumor-one-use/native-pack.json
python3 scripts/capture-survival-proof.py --app-url http://127.0.0.1:5194/overlord/ --replay-file .tmp/rumor-one-use/native-pack.json --run-index 17 --output .tmp/rumor-one-use/browser
```

Add `--reduced-motion` for that preference. Use `--real-time --run-index 0` for the supported normal-clock run. These scripts accept explicit WebDriver/Firefox paths; the tested binary is `/snap/firefox/current/usr/lib/firefox/firefox` and WebDriver was on port 4447. Firefox 159 uses Canvas here; touch input is emulated. Layout preconditions reset ordinary scenes; balance runs use native input and normal budgets. Automation is not physical-phone comfort, hardware WebGL performance, fresh-player comprehension, fun or a verified 15–30-minute human session. The [run contract](../rumor-economy.md) lists prepared player questions; #34 remains open.

GitHub Actions for the tested source [did not start](https://github.com/utrost/Accidental-Overlord/actions/runs/44333972584): the account reports failed payments or a spending limit requiring attention. This is separate from the passing local gate; no billing/protection setting was changed. Public/Alice release and hosted-cache verification remain deferred under #15.
