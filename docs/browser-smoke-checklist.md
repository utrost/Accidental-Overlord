# Browser Smoke Checklist

Use after `npm run check` for rendering/input/UI changes. Record actual evidence, not prechecked boxes. The repeatable native Firefox runner is described in [local release testing](local-release-testing.md); the [physical-phone/fresh-player protocol](chapter-1-device-study.md) is a separate unperformed study.

## Scope

Check native controls, mission contracts, layout/rotation, reset/lifecycle, map readability, combat feedback, and console errors. Fixtures establish isolated layout/behavior only. Legal native replay establishes reproducibility, not human comprehension or session duration.

## Before you start

- [ ] Run `npm run check`; record exact revision, dirty flag, and results.
- [ ] Identify dev versus retained production artifact and its manifest id.
- [ ] Use 320×568, 390×844, 844×390, and 1440×900 viewports, plus portrait/landscape transitions.
- [ ] Start a clean page with console/runtime error capture. Keep audio conditions explicit.

## Local preview

- [ ] Open Vite's printed URL (normally `http://localhost:5173/overlord/`) or the retained loopback artifact at `http://127.0.0.1:5194/overlord/`.
- [ ] All eight incident selector actions remain reachable; content scrolls without overlapping buttons. Record the build marker.
- [ ] Dismiss with a native button or Space. That activation does not also start a wave or modify the map.
- [ ] Start close to the first encounter. VIEW/F finds Entrance and Box; Fit shows all playable terrain. Follow is opt-in and stops after manual input; rotation preserves deliberate pan/zoom. INFO → VIEW remains reachable when the planning panel fills the map.

- [ ] PLAN/O shows actual next-wave routes, coverage gaps, resource budget and rearming costs; TACTICAL MAP filters actual announced roles, marks the first coverage gap, opens its tile without spending and offers a clean map. Labels remain readable while zooming without overlap or object growth.
- [ ] CONSTRUCTION BLUEPRINT sketches Dig/Lair/Treasury sequentially without spending, quotes cumulative stores/footprints, marks invalid/repeated cells, and commits all or none. Cancel, pinch, other menus, rotation, reset and restore clear ephemeral plans; stale quotes need review.
- [ ] Compact LOOK uses the reserved 44px row, follows stable unit identity and clears departed selection. Expanded detail exposes overlapping occupants; paid Rearm has a separate validated confirmation and respects mission locks. Keyboard/native touch and short landscape remain usable.
- [ ] Tactical ROUTES/TERRITORY/SUPPORT/ALL isolation uses actual shared eligibility. Role letters, crossed gap rings, territory brackets/crosses and distinct support circles/plus signs survive grayscale review. Clean view hides optional marks. Repeated changes retain bounded labels/textures/owned objects.
- [ ] TIMELINE keeps latest-96 decisive events ordered by simulation tick with recorded positions, discloses omissions and labels map focus as historical. Current occupants are not represented as past state. Active navigation stays paused until explicit resume.
- [ ] Named defender identity survives movement/FIND/compatible restore and latest-report deaths; role/HP/intent remain primary. Jan chains trigger only from successful construction and actual later events, at most three chains, without mandatory raid clicks or gameplay draws.
- [ ] Seeded v4 gossip review/cancel is free; eligible quiet parties show exact once-paid substitutions and preserve lead/caps/ordinances. Projects cost exact one-time milestone prices after standard continuation; cancellation preserves reserves, explicit completion offers an ending and no combat reward. Old v3 exports remain downloadable, not silently migrated.
- [ ] MAINTENANCE quotes effective trap costs, cancels without changes, charges one complete confirmed batch, rejects stale/unaffordable/locked work without partial changes, and preserves individual rearming.
- [ ] Combat PAUSE / RESUME, SPACE / K and E / INFO → TIME freeze full state and actor poses, preserve pause on Back/Escape, and keep the selected combat speed through maintenance and restore normal speed on a new run/reset/restore. Native 1×/2× replays match. Held Space toggles once. Terminal inspection returns through RESULTS / SPACE.
- [ ] Report OVERVIEW/LOSSES/SUPPORT/ALL POSTS/RECENT RAIDS filters preserve actual observations and give reachable inspection and result/planning returns.
- [ ] Missions 4–6 supply trades pay their stated costs once before wave one, reject late/unaffordable choices, reset cleanly and agree with pressure previews/results. Current stores remain valid.
- [ ] Connected Treasury/Lair single cells, strips, L shapes and joining tiles recompose deterministically; actual occupied beds and shared trap/Guard states remain readable.
- [ ] Timed locomotion/attack/recoil/specialist/death sequences remain bounded; reduced motion preserves information and has no automatic camera following.

## Mission contracts

- [ ] Select each incident; confirm its starting resources, map, tool limits, and first-step guidance.
- [ ] Prologue starts with Dig/Rat/Wave; Treasury remains locked during active lesson 2 and appears after completion.
- [ ] Mission 3 never recommends/executes locked Treasury. Reset from all-tools into a focused incident rejects stale tools.
- [ ] Preview counts, specialist risk/overlays, and actual spawned roles agree for every playable wave.
- [ ] Known Nuisance wave 3 / Hold 20 wave 6 show bounded +1 Rumor visitors at effective 40; 80 with reachable evidence changes the extra role to Inspector. Earlier teaching waves stay fixed.
- [ ] GOAL distinguishes required survival from optional lesson progress. Rejected commands do not count; reset clears progress.
- [ ] All eight incident wins/losses name the actual incident, target waves, HP, resources, losses, and lesson result. Final Hold 20 recap retains actual stats.
- [ ] Recaps at 5/10/15 return to maintenance; next combat requires ordinary confirmation.

## Desktop keyboard

- [ ] Known Nuisance: D/V/B/R/S/G/T/L/I/P/O select correct tools; wheel/+/- zoom preserves the pointed world position.
- [ ] M changes audio. SPACE twice starts a wave; changing mode cancels confirmation. C twice resets an active run.
- [ ] Focused HTML dialogs consume Space exactly once. Modal keyboard navigation and visible focus work.
- [ ] H is a debug spawn and is excluded from legal strategy evidence.

## Pointer hover and focus

- [ ] Hover/click shows correct tile affordances, costs, blocked reasons, and contextual actions.
- [ ] LOOK/I body taps select the visible occupant; live HP and actual target/escape/home intent update without spending.
- [ ] Focus/route/territory overlays stay readable above terrain and under units.

## Click and drag digging

- [ ] Native click and drag dig adjacent rock once per tile, charging correct resources.
- [ ] HUD, banner, Planning, tray, and modal clicks do not dig/build underneath.
- [ ] A drag beginning on UI stays consumed; releasing outside canvas restores the next map gesture.
- [ ] Door + Seal combinations preserve an ordinary route with every Door closed. Door and room/trap/Guard exclusions match in either order and failed commands spend nothing.

## Mode changes

- [ ] Switching tools cancels pending wave/reset confirmation and refreshes focus.
- [ ] Mission changes clear mode/focus/intro history/confirmations/gesture state; new run state is independent.
- [ ] Repeated mission changes/restarts remove entity sprites, labels, bars, effects, and tweens without growing pointer handlers.
- [ ] Lair bed art follows occupants moving away/returning without replacing unrelated tile props.

## Compact controls and touch

- [ ] BUILD/MON/INFO/WAVE/RESET remain shallow and reachable after rotation; every command target and Planning collapse surface is >=44 pixels high, including the 320-pixel two-row action tray; action targets are also >=44 pixels wide.
- [ ] BUILD exposes only unlocked DIG/SEAL/DOOR/TRAP/GUARD/TRES/LAIR; MON exposes RAT; INFO exposes LOOK/PAN/VIEW/TIME/MUTE or UNMUTE/GOAL.
- [ ] Native mute/unmute changes setting and label without spending or changing wave state. Objectives return to the same prep/combat phase.
- [ ] Planning collapses; short landscape uses a scrollable returnable card. Guidance never traps required actions off-screen.
- [ ] Pinch/two-finger pan must not build or spend. Single-finger tap/drag still builds once per intended tile; UI-started gestures and mode changes cancel pending touch edits. Record physical-device observations separately when available.

## Visual and combat readability

- [ ] Phone/desktop scenes show cohesive earth/rock/timber/straw materials and unmistakable entry versus turnip crate.
- [ ] Treasury valuables, connected boundaries/openings, open/occupied bedding, all four hero roles, Rat/Goblin, Door open/closed, trap armed/fired, and Guard territory are distinguishable at normal zoom.
- [ ] Repeat mixed scene in grayscale; geometry/role letters/state labels support color. Record uncertainty rather than assuming recognition.
- [ ] Damage/HP, escape, engagement, death, and home return stay legible without excessive effects or banners; reduced-motion setting suppresses extra motion.

## Balance and challenge replay

- [ ] Regenerate legal success/control report with source identity; all commands pass actual mission unlocks and resources.
- [ ] Use `--replay-file` against the exact retained artifact: the generated native commands and all 20 waves match HP/resources/phase. Record the current generated command count.
- [ ] Compare 30/60/120 FPS, long-frame recovery, timestamped input, and visibility resume; do not label injected fixtures a player strategy.

## Console inspection

- [ ] No uncaught exceptions, rejected promises, missing active assets, or repeated errors during the complete suite.
- [ ] Record exact error text/reproduction and promote meaningful regressions into behavior tests.

## Record the result

- [ ] Target/revision/dirty/artifact; browser/version, viewport/input, date, and evidence type.
- [ ] Checks run/skipped, results, screenshots, legal report/native transcript, errors, and limitations.
- [ ] State identity/reset object/tween counts and actual win/loss metadata.
- [ ] Physical-phone/fresh-player study remains unperformed until an actual session; never merge browser fixtures into that evidence.

## Live roster

- [ ] N, INFO → UNITS and PLAN → UNITS open the roster. Active combat and actor poses pause; Back/Escape/FIND preserve pause and explicit RESUME continues.
- [ ] Portraits, actual HP meters, effective support budgets, wounded-first sorting and current-ID FIND actions remain usable at 320×568, 390×844, 844×390, 1440×900 and narrow desktop 700×720. Verify the wrapped keyboard legend stays below the map.
- [ ] Refresh empty/departed units and terminal navigation safely. Separate injected nine-role portrait/layout fixtures from legal native gameplay evidence.
- [ ] PLAN/UNITS → ROLE GUIDE loads all nine portraits with reachable group/roster/return controls at all five sizes. Switching pages, Back and LIVE UNITS preserve active pause and full state; actual terminal results remain reachable.
- [ ] Native JUMP TO ROLE selects the requested role, keeps its heading below the sticky toolbar and retains 44-pixel controls at all five sizes. Letter keys in the select cannot open game tools or the roster.
- [ ] Select mission 3 natively: the guide labels support/Priests as mode-specific and Goblin habitat tools as locked; returning does not enable or buy them. Check effective upgrade/ordinance costs and budgets with renderer-free tests.

## Motion preference

- [ ] VIEW motion choice works at all five viewports under both initial device preferences. Reduction cancels existing follow/shake, keeps current combat pause/speed and snaps actors to current tiles with baseline transforms.
- [ ] Repeat native switches without growth in children, owned objects, motion registrations, effects, textures or tweens. Complete domain/ticks remain unchanged while paused; distinguish the presentation-only shake diagnostic from gameplay.
- [ ] Native reset, mission change and checkpoint restoration retain the page choice; fresh-page reload restores device preference. No run or checkpoint field is added.

## Remote previews

Public and Alice uploads are deferred under the current local-only instruction. No smoke check implicitly authorizes deployment. If separately requested later, use the tested artifact and [release verification procedure](local-release-testing.md), then record the actual served revision and repeat the matrix.

## Optional seeded mode

- [ ] Select Rumor Economy, enter a valid seed with native text input, and confirm invalid input cannot start or alter the map.
- [ ] Check setup/choice/seed/result cards at 320×568, 390×844, 844×390 and 1440×900; verify scrolling, focus and protected UI input.
- [ ] Replay the legal seed pack with `scripts/capture-extended-proof.py`; compare every party, offer, resource/HP count and ending against the matching clean revision.
- [ ] Review and reopen all three milestone choices; no reroll or premature wave. The short run has no raid-12 offer until explicit continuation.
- [ ] Inspect the Fungus range, live healing and depleted label; verify reduced motion and same-seed resets clear units/offers/state without accumulating renderer objects.

## Extended survival

- [ ] Goose range/depletion and Priest interruption/finite healing match actual party previews; role cards return to preparation.
- [ ] Expansion preview/confirmation preserves cells, resources on rejection and ordinary routes from every entry; picking/Fit/landmarks work after resize.
- [ ] Seeded complaints, inspections and organized entries match runtime; repeated previews do not reroll.
- [ ] Resume reloads preparation, pending offers, expanded boards and terminal results without duplicate rewards; no combat-time resume claim.
- [ ] Export/import/delete/new-run confirmations preserve valid progress on invalid data or denied/quota storage; textarea typing never reaches map controls.
- [ ] Repost/dismiss preserve health/budgets and obey preparation, habitat, destination and entry reservations.
- [ ] At raid 12, finish/continue works once; later choices, retirement and 240-raid bound remain usable with bounded summaries and presentation.

## Optional v3 contracts, reports and rural cards

- [ ] Select Standard, Scrap shortage, Small crew and Split cellar with native fields; verify actual goals, starting stores, initial east entry and fixed constraints. Space in a select or after lost focus must not activate the scene.
- [ ] Complete legal short-contract success/control recipes; verify choices before each actual ending, no contract continuation and reset to the same seed/contract.
- [ ] Use Reclamation, Lone watch and Spore network in legal runs. Inspect effective costs, territory/range and actual report contributions; Scouts do not refund disarmed traps, adjacent allies break isolation, and broken Lairs/closed Doors block the extended network.
- [ ] Open battle reports from planning and results. Check capped damage, finishing blows, support, losses, Box attackers and separate charges. Inspect links spend nothing; Back remains reachable while scrolling long cards.
- [ ] Choose Restless continuation explicitly after twelve standard raids. Verify no duplicate payout, fixed three-raid terms, optional atomic exemption, accurate WAVE charge, ordinary continuation unchanged, and restored prices/reports.
- [ ] Check illustrated choices/results and all actions at 320×568, 390×844, 844×390 and 1440×900 in both motion modes. Phone offers use one column; safe-turnip art never appears on defeat.
- [ ] Keep an older incompatible export visible; require confirmation before replacing it, archive before overwriting, preserve it on quota failure, and delete only through the named confirmation.

Use the matching clean artifact and the [current native/pure procedure](local-release-testing.md). Imported legal checkpoints are distinct from explicitly injected storage faults. Real phone/player observations remain the separate study.


## Eight improvements

- [ ] PLAN priorities refresh from actual traps/HP/party/last breach, inspect without spending and preserve explicit next-wave confirmation.
- [ ] NEXT/LIVE portraits, counts, goals, entry and pending arrivals fit compact, desktop and short viewports; reset leaves one native strip.
- [ ] Roster/guide/party/VIEW/PLAN/report/TIME distinguish PAUSED MAP and RESUME BATTLE, preserve selected speed, and freeze full domain/ticks/poses. Native role jump keeps its heading below the full toolbar.
- [ ] Candidate review/map marks preserve actors, stores, fixed offers, gameplay streams and checkpoints at the same simulation time; existing validated choice applies once. Include repeatable supplies and actual Fungus/Door/Lair eligibility.
- [ ] Only actual escaped survivors review; comic classification explains current facts, resets/restores deterministically and changes no rules.
- [ ] Delivery teaches both required objectives, alternating targets and wet walking. Reject isolating Door/Seal edits without paying, compare legal distinct defenses, friendly/enemy wet travel and unattended second-crate failure at 30/60/120 FPS and long frames.
- [ ] Original 23 legal transcripts and compatible seeded v3 recovery remain unchanged. Label clock control, fixtures and imported preceding raids separately from native completions.


## Player flow and remembered presentation

- [ ] Prologue optional tasks advance only after actual Rat placement, its encounter and explicit health/loss inspection; finding/hiding/reopening guidance is free. Changing mission/reset clears it.
- [ ] Real rejected capacity/funds/occupancy/unlock/route placements give current repair guidance; only currently legal available brushes appear. SHOW derives the protected route from shared validation and marks clear on tool/context change.
- [ ] At 1100×720 and full desktop, dock PLAN in the reserved sidebar, interact legally with the map and inspect current facts. Collapse, resize through 700×720/compact and preserve focus/input/pause boundaries. Live combat hides the dock; paused inspection does not silently resume.
- [ ] Apply 100/120/140% text at phone, small portrait, short landscape and desktop. Cards/trays reflow, native targets remain at least 44px and map/legend bounds do not overlap.
- [ ] Remember text/mute/Full or Reduced motion across reload/reset/restore; Follow device and defaults restore device precedence. Denied/corrupt preferences remain usable with truthful feedback and no run-save mutation.
- [ ] Selector promotes only a validated compatible preparation/result, with bounded preview and correct contract/raid/goal. No-save, terminal, previous-valid, incompatible/corrupt and denied cases remain truthful; original incident actions and import/replacement/deletion confirmations remain available.

## Final eight improvements

- [ ] Undo ordinary builds, creature placement, atomic blueprint and module replacement completely; rejected commands add no history. Verify 20-entry bound, raid/progression/reset/reload boundaries and stale quote rejection.
- [ ] Preview multiple actual seeded maps without saving/replacing; start the reviewed map and inspect both expansion seams, picking and fit. Original authored missions keep their terrain.
- [ ] Fit Spike/Spring/Alarm through native confirmed payments, preserve fired/armed charge, compare real rearm prices in planning/maintenance/inspection and replay finite spring/alarm encounters.
- [ ] Inspect the actual Shieldbearer party, portrait/facing and recorded prevention; compare legal frontal/flanking raid-8 continuations, both motion settings and crowded cells.
- [ ] Verify independent volume/mute reload and zero active voices on mute/reset; silent play retains all information. Check idle routine eligibility, static defeat equivalents, real citation forms, all object limits and teardown.
- [ ] Test explicit v4→v5 raw-export preservation, cancellation, matching-build rollback and native import. No silent content migration.
