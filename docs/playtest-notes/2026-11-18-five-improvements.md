# Five improvements — local validation, 2026-11-18

Implemented closer framing, combat motion, inhabited rooms, consolidated preparation and later-mission supply dilemmas. [Design and exact rules](../playability-pass.md). This covers #40, #41, #43, #45, #48 and #49; full interface coverage #44 remains separate work.

## Tested artifact

- Clean game revision: [`b77dce6134ccfe4b9f058a48072542efee83fe9b`](https://github.com/utrost/Accidental-Overlord/commit/b77dce6134ccfe4b9f058a48072542efee83fe9b), `dirty: false`.
- Artifact: `6e172d0f233642668e6cfd1da6588dad81c1b5f6e203fe3eac0d7f284deb9cce`, retained at `.tmp/releases/playability-five-release`. [Manifest](2026-11-18-five-improvements/release-manifest.json).
- Local preview: `http://127.0.0.1:5194/overlord/`. [Activation](2026-11-18-five-improvements/activation-primary.json) retains the preceding character-family release. [Served verification](2026-11-18-five-improvements/served-primary.json) checks **44** ordinary/cache-busted responses and cache policy.
- The evidence follow-up changes documentation/capture tooling only; source/public game files remain identical to this tested revision. Public/Alice hosting was not changed.

## Visible changes

| Improvement | Before | Verified result |
|---|---|---|
| Phone start | [Previous authored finale start](2026-11-18-character-family/visuals/layout-known-nuisance-390x844.png) | [Closer 390×844 start](2026-11-18-five-improvements/presentation/start-known-nuisance-390x844.png), [320×568 entrance and Box cue](2026-11-18-five-improvements/presentation/start-known-nuisance-320x568.png) |
| Developed fight | [Previous mixed overview](2026-11-18-character-family/visuals/family-390x844.png) | [Optional close fight focus](2026-11-18-five-improvements/presentation/developed-focus-390x844.png), [grayscale](2026-11-18-five-improvements/presentation/developed-focus-grayscale-390x844.png) |
| Connected rooms | [Previous same mixed fixture](2026-11-18-character-family/visuals/family-1440x900.png) | [New same mixed fixture](2026-11-18-five-improvements/visuals/family-1440x900.png), [single/strip/L compositions](2026-11-18-five-improvements/presentation/room-compositions-1440x900.png), [joining tile](2026-11-18-five-improvements/presentation/room-joined-1440x900.png) |
| Preparation | Separate previews, risk labels and guidance | [Plan board](2026-11-18-five-improvements/presentation/planning-board-390x844.png), [role-labelled routes](2026-11-18-five-improvements/presentation/planning-routes-390x844.png) |
| Combat motion | [Attack at about 160 ms](2026-11-18-five-improvements/before-motion/before-combat-160-390x844.png) | [Attack at about 80 ms](2026-11-18-five-improvements/presentation/motion-combat-80-390x844.png), [160 ms](2026-11-18-five-improvements/presentation/motion-combat-160-390x844.png), [700 ms](2026-11-18-five-improvements/presentation/motion-combat-700-390x844.png) |

Starts are untouched selected authored missions with unchanged default resources. Mixed/developed/room and motion pictures inject explicit presentation fixtures; they are not player strategies. Camera framing intentionally differs between the previous overview and the new close view. The same-layout mixed comparison uses explicit Fit in the new build. Different room-shape fixtures are labelled separately.

The [before-motion record](2026-11-18-five-improvements/before-motion/motion-before.json) pins clean `bf95a57`, the retained character-family artifact, at the same 390×844 viewport, 1.1 zoom and camera center used by the new motion fixtures. Both run one actual rules tick, then freeze rules while ordinary browser presentation time advances. All seven baseline/current actor HP sets agree. Capture timings are measured, approximately 0/160/700 ms before and 0/80/160/320/700 ms after; they are independently sampled windows, not identical frames or a human-duration session.

The [new timed sequences](2026-11-18-five-improvements/presentation/playability-proof.json) include anticipation, exchange of attacks, defeat, theft/escape, disarming, filing and home-return locomotion. Poses transform the existing images; no painted multi-frame atlas is claimed. Actual attacker ids select bite/jab/strike feedback; cooldown/progress selects anticipation. Rules and HP stay frozen through the captured presentation windows and effects expire. [Reduced-motion attack](2026-11-18-five-improvements/reduced-presentation/motion-combat-160-390x844.png) retains health/state feedback with zero body rotation and no automatic following.

## Gameplay and regression evidence

- [Full source gate](2026-11-18-five-improvements/quality-gate.txt): **585 Vitest tests across 88 files**, **8 Python release tests**, recursive documentation checks, TypeScript and production build. The existing large Phaser bundle warning remains.
- [Complete original-recipe comparison](2026-11-18-five-improvements/recipe-comparison.json): all **17 original full transcripts are identical** to clean `bf95a57`. No-trade budgets, routes, statistics, combat timing, messages, wave summaries, goals and endings are preserved.
- [23-strategy legal balance report](2026-11-18-five-improvements/balance-report.md): six additional recipes select the actual supply trades from normal budgets and wave one. Both branches of Municipal Rating, Door Aspirations and Known Nuisance win without rejected commands. Keeping stores remains valid. The quiet finale pays three extra digs to replace surrendered Materials; costs and Rumor are recorded, not injected.
- [Normal native browser checks](2026-11-18-five-improvements/normal-browser/results.json): **65 checks**, **23 native strategies / 247 construction commands / 112 waves**, including full Hold 20. [Transcripts](2026-11-18-five-improvements/normal-browser/native-replays.json) match HP, resources, spawning, defeats, escapes, defender losses and lesson results; supply selections use native DOM controls. [Challenge ending](2026-11-18-five-improvements/normal-browser/challenge-victory.png). Native campaign time is accelerated/manual.
- [Reduced browser checks](2026-11-18-five-improvements/reduced-browser/results.json): **42 checks**. The full campaign replay is not repeated in this mode.
- [Presentation/control proof](2026-11-18-five-improvements/presentation/playability-proof.json) and [reduced proof](2026-11-18-five-improvements/reduced-presentation/playability-proof.json): **28 native mission/viewport starts in each mode**, covering all seven scenarios at 320×568, 390×844, 844×390 and 1440×900. Checks include close zoom, 44-pixel map controls, native Box/Fit navigation without spending, Plan/route access, opt-in follow versus reduced one-shot focus, manual pan stability and rotation preserving the world center.
- The same proofs check single/strip/L/merged room furnishings, stable object counts through eight redraws, unchanged resources, **seven timed motion sequences per mode**, capped/expired effects and **eight reset cycles per mode** leaving zero entity/motion/tween/route-label state and exactly two toolbar objects.
- [Six-role inspection and cleanup](2026-11-18-five-improvements/characters/character-proof.json): **24 native mouse + 24 emulated-touch inspections**, no resource or frozen-actor changes; **16 complete six-role create/reset cycles**, zero actor objects/labels/tweens after clearing, and seven reused textures. This rechecks body picking with procedural poses and crowded health/effects.
- [27 mixed/map captures](2026-11-18-five-improvements/visuals/visual-proof.json) retain role letters present/hidden, color/grayscale, four viewport sizes and seven distinct native-selected authored starts. Broad checks also retain mission locks, protected UI input, timestamped timing, long-frame recovery, anchored pinch, recaps and actual endings.

Browser: Firefox 159.0, Canvas renderer, emulated native touch. No captured runtime errors or unhandled rejections after readiness. [Machine-readable summary](2026-11-18-five-improvements/validation-summary.json).

## Limits and remaining work

Coverage is current post/territory/trap coverage, not a damage or victory prediction; guards may need to walk and Scouts disarm traps. Supply choices are optional, finite preparation changes, not permanent upgrades. More detailed limb/weapon art can extend the procedural animation later. The original benchmark reference sheet records its earlier static art target; the playability specification above owns the current behavior.

Physical-phone loading, hardware WebGL, comfort, fresh-player comprehension/recognition and human session duration remain unobserved under [#34](../chapter-1-device-study.md). Public deployment remains #15. Interface coverage #44 is the remaining child of the graphics pass. GitHub Actions previously could not start because of account billing/spending restrictions; local results do not imply remote CI success.
