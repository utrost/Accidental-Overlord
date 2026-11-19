# Illustrated field guide — local validation

Executed 2026-11-19 for [PR #82](https://github.com/utrost/Accidental-Overlord/pull/82), within the additional four-hour enhancement window. [Guide contract](../field-guide.md), [player controls](../player-guide.md). Public/Alice deployment and human/device observation remain deferred.

This retains the original PR #82 evidence. [Current prototype](../current-prototype.md) identifies the current primary preview.

## Tested release

- Application revision: `a719f8b8729b045d63f1e791d6c81c4e68c59edb`, clean build.
- Artifact: `70cd5ab742f02969723343f0587ed1a096201c0ce3f916492a31152f87fd1f32`.
- Local artifact: `.tmp/releases/role-guide-reviewed`; preview used for this validation: `http://127.0.0.1:5194/overlord/`.
- [Manifest](2026-11-19-field-guide/release/manifest.json), [served-byte/cache check](2026-11-19-field-guide/release/candidate-verify.json) and [independent clean rebuild](2026-11-19-field-guide/release/repro-comparison.json) pin all 27 files with identical artifact identity.
- Later evidence/documentation commits preserve the tested `src/` and `public/` trees. The gate's working-tree build is separate from this retained clean distributable.

## Behavior and checks

PLAN → ROLE GUIDE or UNITS → ROLE GUIDE explains all nine roles with existing portraits, specialist goals/counterplay, current effective defender health/costs and support budgets. Availability follows the selected mission and earned teaching unlocks. Goblins remain passive arrivals; support/Priests remain specific to Rumor Economy. The guide distinguishes a role reference from the actual next party and live roster. It invokes no gameplay commands or unlocks.

The sticky JUMP TO ROLE select goes directly to a role while keeping Back reachable. Native keyboard choice stays inside the modal; the selected heading remains below the toolbar. Active combat pauses on entry and stays paused through group changes, role jumping, Back and LIVE UNITS until deliberate resume. Preparation remains normal time. Finished runs return to their actual results. Rules, maps, prices, existing assets and compatible v3 checkpoints remain unchanged.

The complete gate passes **750 tests across 115 files**, eight release-tool tests, documentation, TypeScript and production build. [Gate log](2026-11-19-field-guide/quality-gate.log).

The final-source browser reports complete **116 native waves/raids**: 112 across all 23 legacy success/control recipes at 2× with periodic pause, and four full UI speed-comparison raids across both motion settings. Each UI pack records 16 checks and 67 card/viewport cases, including ten native role-jump cases. Four partial UI raids, imported terminal states, smoke fixtures and the two explicitly injected nine-role unit-layout fixtures are excluded from completed gameplay totals. Thirteen additional native role/availability closeups and four warm-release checks complete no additional raids. [Recomputed metrics](2026-11-19-field-guide/metrics.json).

- All 23 regenerated campaign transcripts deeply equal the preceding tested build, retaining canonical SHA-256 `ad9fdcded7261f4d957715ff6557049618e5ab429903bce7c5be4c5e8543b0b5`. [Comparison](2026-11-19-field-guide/unchanged-rules.json).
- Both motion settings cover 320×568, 390×844, 844×390, 1440×900 and 700×720. All nine guide portraits load. Group navigation, 44-pixel jump controls and role headings fit. Native End/arrow input selects roles; N while the select is focused cannot open the live roster or reach the scene.
- A legal paused checkpoint preserves complete domain state, events and combat ticks through guide/roster navigation and thirty seconds of paused time. Existing maintenance, paid paused construction, map labels, speed parity, terminal inspection and reports remain green.
- Native mission-3 selection labels support/Priests as mode-specific and Goblin habitat tools as locked. Returning to MON does not expose support controls or spend resources. Renderer-free tests cover all original missions, progressive unlocks, missing mission metadata, effective upgrade costs/health and active/waived Cold cellar budgets.
- A separate native keyboard closeup pass selects all nine roles plus four mission-3 availability sections. The exact layout, health, stores and occupants stay unchanged. No gameplay state is injected. [Closeup report](2026-11-19-field-guide/native/portraits/report.json.gz).

## Local upgrade and rollback

One warm browser/profile loaded the preceding tested roster artifact `01911d5`, upgraded to `a719f8b`, rolled back to `01911d5`, and reactivated `a719f8b`. Native Rat/trap placement creates compatible v3 checkpoints. Complete domain state/allocator counters resume exactly; HTML, executing client and version endpoint agree at every stage. Served bytes/cache policy pass and viewing preferences reset deliberately. The final guide artifact remains active locally. [Warm report](2026-11-19-field-guide/release/warm-browser.json.gz), [upgrade](2026-11-19-field-guide/release/upgrade-verify.json), [rollback](2026-11-19-field-guide/release/rollback-verify.json), [reactivation](2026-11-19-field-guide/release/reactivation-verify.json).

## Presentation samples

| State | Unchanged full-frame capture |
|---|---|
| Direct role jump and Goose counterplay | [Phone guide](2026-11-19-field-guide/visuals/portraits/angry-goose-390x844.png) |
| Priest healing and interruption | [Priest reference](2026-11-19-field-guide/visuals/portraits/priest-390x844.png) |
| Goblins join through habitat | [Goblin reference](2026-11-19-field-guide/visuals/portraits/goblin-stabber-390x844.png) |
| Support is locked in mission 3 | [Locked Fungus](2026-11-19-field-guide/visuals/portraits/locked-fungus-tender-390x844.png) |
| Priest does not appear in mission 3 | [Locked Priest](2026-11-19-field-guide/visuals/portraits/locked-priest-390x844.png) |
| Short-landscape navigation | [844×390 guide](2026-11-19-field-guide/visuals/ui-normal/role-guide-defenders-844x390.png) |
| Complete native Hold 20 | [Actual result](2026-11-19-field-guide/visuals/campaign-2x/challenge-victory.png) |

[Screenshot index](2026-11-19-field-guide/screenshots.json) identifies all 21 curated captures. No new bitmap art was generated.

## Reproduce and limits

Run `npm run check`. Generate the clean campaign pack with `generate-playtest-report.mjs` and replay `browser-smoke.py --all-recipes --touch-input --battle-speed 2 --pause-every 3`. Run `capture-tactical-controls.py --guide` in both motion settings and `capture-guide-portraits.py` against the immutable artifact; production closeups require its version endpoint and matching client marker. The optional development flag is explicitly dirty discovery only. [Local release procedure](../local-release-testing.md), [warm-release helper](2026-11-19-tactical-cellar/warm-release.py). Run `python3 docs/playtest-notes/2026-11-19-field-guide/summarize.py` to recompute totals and [proof hashes](2026-11-19-field-guide/sha256.json).

Headless Firefox and TouchEvents are emulation, not a physical phone or fresh player. The [preceding roster record](2026-11-19-live-roster.md) and [tactical record](2026-11-19-tactical-cellar.md) retain their dated source-specific evidence, including sustained optional runs; those totals are not relabelled as guide-source proof. Human/device study #34 and public release #15 remain pending.

Hosted CI executed no steps because account billing/spending restrictions blocked startup. The [actual annotation](2026-11-19-field-guide/release/hosted-ci.json) is separate from the passing local gate. Billing and protection settings were not changed.
