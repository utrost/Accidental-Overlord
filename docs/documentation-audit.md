# Documentation and issue audit — 2026-11-20

This pass reconciles repository documentation and issue bookkeeping with the merged game, and refreshes current screenshots. It changes documentation and a repeatable screenshot helper; it does not change gameplay, assets, save format or deployments.

## Reviewed baseline

- Repository documentation baseline: `655e4d858f798c98bd9f671380893d5a6b1aaec5`, merged through PR #83.
- Tested application source: `8568b4d08a8abca4dbb9fd51bf8545baf8cf0bd6`; clean artifact `f2c427ec1889248fb60fcfa007ac9975b88e15449fbf1666f4ee5e9e5039fc2f`.
- `src/` and `public/` are identical between that tested source and the documentation baseline. [Comparison](screenshots/2026-11-20/source-comparison.json).
- Local served bytes/cache policy reverified at `http://127.0.0.1:5194/overlord/`. [Verification](screenshots/2026-11-20/served-verification.json).
- Reviewed every top-level document in `docs/`, README, art provenance, dated-history boundaries, current validation references, all 70 GitHub issues and the closed prototype milestone. [Documentation index](README.md) classifies the full document set. Historical raw reports and observations retain their own source identity.

## Corrections

| Stale or misleading material | Reconciliation |
|---|---|
| Repeated optional-mode summaries still said twelve raids, six upgrades, save-free, expansion/monsters future | Current summaries distinguish standard/short contracts, nine upgrades, finite support/territorial roles, authored sectors, ordinary/Restless continuation to 240 and local checkpoints |
| Persistence decision named `rumor-economy-v2` while the game writes v3 | Current schema/content, compatibility rejection, interrupted-raid rollback and presentation-state exclusions documented |
| Current art/state prose still described only six characters | Nine-role family and ten crate/character textures documented; actual exported byte totals separated from milestone/unused legacy public files |
| Animation handoff still assigned future atlas work to completed #45 | Procedural implementation is complete; painted multi-frame poses remain a future art option |
| Registry example unions omitted support abilities/roles and optional data modules | Replaced shortened copied schema with linked authoritative types, all current modules, effective-rule/availability boundaries and validation guidance |
| Compact control reference omitted VIEW/TIME/UNITS and optional MON actions | Full current groups/keys, paused roster/guide and page motion behavior documented |
| UI guidelines said saves were absent; development checklist required Alice uploads | Mission versus optional-run persistence separated; local-only production proof is the standing requirement; actual hosted-CI limits separated from local results |
| Active roadmap accumulated eight sections of completed milestones | Preserved the exact preceding narrative in a dated history snapshot; active sequence now focuses on actual observation/public exits and baseline regression contracts |
| P2 pass status said no push/issue closure without historical context | Original pass distinguished from subsequent merged/closed implementation |
| “latest” balance filename and old preview paragraphs could appear current | Added explicit dated-source/history pointers; original metrics and reports remain unchanged |
| Design prose implied escaped Scouts make later parties smarter and Priest repulsion exists | Current disarm/escape and finite healing separated from proposed future abilities |

Broader product/mechanics/economy documents remain design direction, with current scope notes and authoritative rulebook links. They do not promise Food, Labor, production chains, later chapters, procedural maps, physical Jan or permanent campaign progression. Dates in historical proof were not mass-updated to imply revalidation.

## Fresh screenshots and browser checks

The [new gallery](screenshots/2026-11-20/README.md) selects 23 unedited captures from the unchanged clean build, with individual hashes and raw metadata. README and player/art/status/release docs now lead to this gallery. Older screenshots remain in their original validation records.

- Ten native fresh-page/campaign/setup captures, with two paid Rats and one partial wave; no injected domain state or completed wave.
- Tactical/roster/guide runner: sixteen checks, 67 card/viewport cases, and two full native raids with identical 1×/2× state/events/ticks. Imported legal preparation/terminal checkpoints are disclosed. Its separate nine-role layout fixture is excluded from the gallery.
- Thirteen native role/availability closeups, three selected; no gameplay changes or completed raids.
- All three runs recorded no runtime errors. Exact viewport sizing, render-loop stepping and audio muting are diagnostic setup.

Only the two completed comparison raids are additional completed native evidence in this pass. Earlier full legacy/motion/recovery results remain the [November 19 source-pinned validation](playtest-notes/2026-11-19-motion-choice.md); imported checkpoints, partial probes and older completions are not counted again. These fresh captures use one initial motion setting; earlier paired-motion evidence remains dated.

## GitHub bookkeeping and actual remaining work

The issue audit found **70 issues: 66 closed and four open**, with no new implementation defect requiring an issue. The prototype milestone is already closed with eleven closed issues and zero open children. Existing closure evidence remains valid for its own milestones.

| Issue | State to retain | Remaining exit |
|---|---|---|
| [#1](https://github.com/utrost/Accidental-Overlord/issues/1) | Open | 32/34 original children complete; retain #34 and #15 |
| [#15](https://github.com/utrost/Accidental-Overlord/issues/15) | Open | Actual public upload, served build/cache/features and live rollback; local tooling is complete |
| [#34](https://github.com/utrost/Accidental-Overlord/issues/34) | Open | Actual fresh-player/physical-phone Chapter 1 and complete Hold 20 observations |
| [#52](https://github.com/utrost/Accidental-Overlord/issues/52) | Open | Actual optional-survival player/device observations; epics #53–57 and their implementation children are complete |

Updated and read back 14 issue bodies: #1, #15, #20–#22, #34, #35, #38 and #52–#57. Closed #35’s original acceptance boxes now match its [merged connected-room proof](playtest-notes/2026-11-18-room-group-consolidation.md). Graphics/optional-mode epics and documentation issues now point to current status while retaining historical completion evidence. The closed milestone description explicitly distinguishes its v1 scope from current v3. All issue states/labels and the milestone’s closed state were preserved. [Write/read-back receipt](screenshots/2026-11-20/issue-reconciliation.json), [final 70-issue inventory](screenshots/2026-11-20/issue-inventory.json). Issue reconciliation does not grant deployment authorization or replace the missing observations.

No physical phone/player is available under the user's standing constraint. Hosting/FTPS configuration is unavailable and local-only testing remains in effect. The public site was not rechecked in this pass; the August-build observation belongs to the November 17 audit. Hosted CI was rechecked on November 20: [PR #84](https://github.com/utrost/Accidental-Overlord/pull/84), documentation head `5b7a433`, [run 44714126328](https://github.com/utrost/Accidental-Overlord/actions/runs/44714126328), executed zero steps because the job was rejected by the account billing/spending restriction. [Actual job/annotation receipt](screenshots/2026-11-20/hosted-ci.json). No billing/protection setting was changed.

## Verification

The full local `npm run check` passed on 2026-11-20: recursive Markdown links/checklist schema, eight release-tool tests, 750 Vitest tests across 115 files, TypeScript and the production build. [Retained gate output](screenshots/2026-11-20/quality-gate.log). The usual Phaser bundle-size advisory remains; it is not a failed build. The gallery manifest verifies image SHA-256 and exact dimensions; the served release verification checks ordinary/cache-busted bytes and cache policy. The [current release procedure](local-release-testing.md) documents capture renewal. No public or Alice upload is part of this audit.
