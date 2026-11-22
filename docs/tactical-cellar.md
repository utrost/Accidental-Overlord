# Tactical cellar controls

Implemented 2026-11-19 during the additional four-hour enhancement pass. These tools help players read and maintain the existing game. They preserve enemy parties, combat tuning, authored maps, costs and optional-mode content version v3.

## Tactical map

PLAN → TACTICAL MAP or VIEW → TACTICAL MAP opens the actual next-wave routes. Filter all routes or one announced intruder role; CLEAN MAP hides route lines and preparation labels. The selected lens lasts for the current run and resets on mission selection, restart or checkpoint restoration.

Dots follow the production navigation/objective queries. A hollow ring marks the first route tile without current defender or armed-trap coverage. Support creatures do not count as attackers and traps do not count against Scouts. Coverage is a current-post snapshot, not a promise about arrival time, damage, future objectives or victory. Each route offers direct inspection of its gap and target.

Preparation labels keep an eleven-pixel screen font while zooming. A deterministic viewport budget prioritizes targets and fired traps, culls off-screen labels, separates labels and connects them to their tile. A small viewport shows fewer annotations. LOOK and the full planning/maintenance boards remain available for details omitted from the map. Quiet support budget labels appear when the support creature is selected; active combat continues to show their budgets.

## Maintenance

PLAN → MAINTENANCE lists fired traps, their total current rearm cost and wounded living defenders. Inspect a work tile or wounded defender without spending. Rumor Economy also links to its existing preparation-only POSTS controls. There is no new healing, revival or refund.

REARM ALL FIRED TRAPS is an explicit, paid preparation action. Review the quantity and price, then confirm. The action checks the current mission unlock, phase, fired-tile set, effective upgrade price and available Materials. It executes the ordinary legal rearm commands on a candidate state and commits the complete batch only if every command succeeds. Failure changes nothing. It awards the same lesson credit as those individual commands. Armed traps are excluded. Repeated or stale confirmations cannot charge twice. Individual TRAP rearming remains available, including during combat, when a player wants to prioritize work.

## Combat time

During combat the compact WAVE button becomes PAUSE / RESUME. SPACE or K toggles combat pause; E or INFO → TIME opens a time card and pauses active combat. Returning from that card, including Escape or Back, keeps combat paused. Choosing 1× or 2× resumes deliberately. The card can also set the next battle speed during preparation.

Pause freezes the simulation, including income, arrivals, cooldowns, support and movement. Inspection, camera controls and the existing legal construction tools remain usable; construction pays its usual costs. Actor tweens and procedural motion freeze as well. The simulation retains fixed 1/60-second steps at either viewing speed. Accelerated combat stops at its phase boundary, so unused accelerated time cannot produce preparation income behind a results or upgrade card. Preparation always uses normal time. Battle endings clear pause and keep the selected combat speed for this run; preparation remains at normal speed and the next battle still requires confirmation. The HUD names a selected 2× next-battle preference. Mission changes, reset and checkpoint restore start with normal viewing controls. Viewing controls are not saved domain state and need no checkpoint migration. Interrupted-raid recovery retains its existing preparation rollback.

Held keyboard actions cannot confirm, reset, toggle pause or repeatedly open a card; zoom repetition remains available. Dismissible cards support Escape. After a run ends, the WAVE position becomes RESULTS and SPACE reopens the actual results without resetting the cellar.

## Live roster

N / INFO → UNITS / PLAN → UNITS opens larger portraits and current health/intent for intruders or defenders. Wounded defenders sort first by actual health fraction; support uses effective budgets. At most 64 cards render, with an explicit additional-unit count. Empty groups describe the current snapshot without recommending locked tools.

Opening during combat pauses simulation and actor motion. Back, Escape, planning and FIND keep that pause; resume remains deliberate. FIND resolves current unit identity, refreshes gracefully if it has left, and inspects its present tile at readable zoom without a gameplay command. Preparation snapshots can be refreshed. Finished runs retain a route back to RESULTS. No new units, balance rules, save fields or persistent progression are added.

## Reports

The default report summarizes actual totals and up to six leading contributors. LOSSES, SUPPORT and ALL POSTS show separate views of the same bounded observations. RECENT RAIDS shows up to 24 completed battle samples already stored in the ledger. End-of-battle stores are explicitly distinguished from profit; preparation purchases and income can change the next sample. Quiet posts are counted without labelling them useless. Support rows describe healing and honks rather than irrelevant melee totals.

Contributor links inspect the recorded first-participation tile in the current cellar; the creature may have moved or died. Terminal inspection can return through RESULTS / SPACE. The report remains explanatory and never predicts the next outcome.

## Verification boundary

Use renderer-free parity/command tests, native Firefox inputs, all four standard viewports, rotation, both motion settings, and legacy legal transcripts. Record the source revision and artifact separately from older proof. Physical-phone/player observations and public hosting remain unavailable/deferred under the standing local-only instruction.


## November 21 inspection and planning update

The [eight-improvement follow-up](eight-cellar-improvements.md) adds concise PLAN priorities, actual NEXT/LIVE party portraits and separate paused-map/resume exits across active inspection cards, including VIEW and reports. Back/Escape retains pause; explicit resume preserves selected speed. Candidate upgrade review uses shared effective/eligibility rules and a separate bounded mark layer. Special Delivery's two target routes and wet movement follow its [authored incident contract](special-delivery.md); this changes neither original mission timing nor seeded content v3.


The [November 22 follow-up](next-eight-improvements.md) adds construction blueprints, compact identity-based inspection, patterned tactical layers, historical event timelines, named defender records and Jan callbacks. Its separately scoped paid gossip/farm projects use explicit seeded content v4; v3 statements above describe the earlier slice. [Current-source validation](playtest-notes/2026-11-22-next-eight.md) is separate from earlier evidence.
