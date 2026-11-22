# Player Guide

Jan wanted turnips and quiet. Build a cellar that can survive the visitors without aiming attacks yourself. Updated 2026-11-21. This guide describes the current local build; [the rulebook](current-mechanics-reference.md) has exact values.

## Pick a mission

All incidents are directly selectable. Chapter 1 and Hold 20 have no saves or persistent mission unlocks. Optional Rumor Economy has local preparation checkpoints; choose RESUME / MANAGE SAVED RUN from the selector. An interrupted raid restarts from its last preparation checkpoint.

| Incident | Required completion | Optional lesson to try |
|---|---|---|
| **Root Cellar, Allegedly** | Hold 7 teaching waves | Follow the progressively unlocked tools |
| **Visible Wealth Was A Mistake** | Hold 4 waves | Build Treasury; finish with at least 20 Loot |
| **Suspicious Floor Technology** | Hold 4 waves | Trigger a trap and pay to rearm it |
| **Municipal Dungeon Rating** | Hold 4 waves | Build evidence and intercept an Inspector before escape |
| **Door With Aspirations** | Hold 4 waves | Build a legal Door and observe an opener |
| **Known Nuisance** | Hold 5 waves | Combine Treasury, Lair, Door, and maintained traps |
| **Hold Twenty, Unfortunately** | Hold 20 waves | Maintain a defense across the full challenge |

The maps differ: look for the vault/work/evidence alcoves, the Door mission's ready bypass, and the finale/challenge habitat pockets. Mission tools are deliberately limited. Suspicious Floor has traps and Rats, not Treasury. Surviving and demonstrating the optional lesson are reported separately; missing mastery does not secretly revoke a win.

The [current screenshot gallery](screenshots/README.md) shows the selector, map, planning, maintenance and inspection controls on the retained local build.

## First moves

On phone, tap `MON`, then `RAT`, then a dug corridor near the incoming route. On desktop, press R and click. A Rat costs 2 Loot and fights nearby intruders automatically. Dig adjacent rock with `BUILD → DIG` or D: each tile costs 1 Loot and gives 2 Materials, while increasing Rumor by 1.

Tap `WAVE` twice, or press SPACE twice, when ready. The first activation asks for confirmation. If a lesson introduction appears, read/dismiss it to begin. Watch where heroes and defenders meet. After the wave, use the Planning guidance, repair your plan, and replace losses before confirming the next wave. There is no countdown that forces preparation to end.

## Controls

Compact controls stay in five shallow groups: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`. Only unlocked tools appear. `INFO → LOOK` inspects units/tiles, `PAN` drags the map, `VIEW` frames the map and controls motion, `MUTE/UNMUTE` changes audio, `TIME` controls combat viewing, `UNITS` opens the portrait roster, and `GOAL` shows completion and lesson progress. During combat WAVE becomes PAUSE / RESUME; after the run it becomes RESULTS. Single-finger taps build on release and drags build along the route. Pinch zooms without spending; two fingers can pan. Planning can hide/show; short landscape uses a scrollable card with a return action.

| Keyboard | Action |
|---|---|
| D / V / B | Dig / Seal / Door |
| R / S / G | Rat / Trap (also rearm) / Guard Zone |
| T / L | Treasury / Lair |
| U / J (survival only) | Fungus Tender / Angry Goose |
| I / P / O | Inspect / Pan / objectives |
| F / E | View controls / combat time |
| N | Unit roster; pauses active combat |
| K or SPACE during combat | Pause or resume |
| M | Mute or unmute |
| Wheel or +/- | Zoom |
| SPACE twice | Confirm next wave |
| C twice | Confirm discarding an active run |

Clicking a HUD, tray, or dialog action consumes that click. LOOK spends nothing. Tap an actual unit body to read its current HP and intent; role letters F/T/S/I support the equipment silhouettes. Damaged/fighting units show health bars; exit arrows mean escape, HOME means returning to territory, and WAIT means another defender blocks the home route. Status and aftermath are distinct from the optional Planning window.

## Build a defense

Treasury costs 4 Materials and attracts interest; it is bait, not a passive Loot mint. Lair costs 3 and increases creature capacity. Two connected Lair tiles earn an extra capacity bonus; two connected Treasury tiles earn extra Rumor pressure. Empty Lair beds can draw free Rats or a guarded Goblin after nonfinal waves, subject to capacity. Watch open/occupied bedding and the attraction preview.

Guard Zones cost 2 Materials and assign one defender each, radius 3. Full zones send new defenders to another open zone or leave them unguarded. Traps cost 2 Materials, hit for 2 once, then need 1 Material to rearm in TRAP mode. A Rat near the trap can stop a Scout before it disarms it.

Doors and Seals each cost 2 Materials. Use them on redundant plain corridors; the game refuses changes that would make the Box reachable only through a closed Door. The Door mission starts with a bypass. Ordinary Fighters, Scouts, and Inspectors route around closed Doors; Thieves and wave-4+ Fighters can open them. Defend the route after an opener passes. A Door cannot share a room, trap, or Guard marker.

## Read the visitors and risks

Fighters head for the Box and may flee when nearly defeated. Thieves carry a sack toward Treasury and escape with up to 3 Loot. Scouts probe armed traps and leave after disarming/mapping them. Inspectors carry a clipboard to evidence, file a Rumor citation, then try to escape. If their target is inaccessible they choose a reachable fallback; a locked Door is not a permanent specialist prison.

The next-wave preview describes the actual selected mission party. Early teaching waves are fixed. From Known Nuisance wave 3 and Hold 20 wave 6, effective Rumor 40 adds one Fighter; 80 plus reachable evidence changes that extra visitor to an Inspector. The extra slot never grows beyond one. The preview includes upcoming Treasury pressure, so build changes can change the preview before a wave.

Avoid unnecessary digging, defend escape routes, and prepare for the shown party. Wider junctions let two defenders engage per tick; a narrow tile allows one. A success with a broken optional lesson still teaches something: use `GOAL` and the result card to see what was demonstrated.

## When a run fails

Check the actual ending and inspect the weak route. Replace lost defenders, avoid spending your last Loot on unneeded expansion, and rearm fired traps. Protect valuable/evidence paths instead of assuming every visitor targets turnips. Use a redundant route before trying to install a Door.

Hold 20 pauses for recaps after 5, 10, and 15. Returning from the card returns to maintenance; it does not automatically start combat. Twenty held is the endpoint. No campaign save, endless wave 100, or Chapter 2 is hidden behind the selector.

The current automated results establish reproducible strategies and responsive browser layout. They do not establish how a new player understands the game or how it feels on a physical phone. [That study remains pending](chapter-1-device-study.md).

## See the fight and plan ahead

Start views now focus on the first encounter. Open VIEW, F, or INFO → VIEW to fit the playable map, find the Entrance or Turnip Box, or follow combat. Following is optional; pan, zoom, inspect a tile or choose a building tool to take control again. Reduced motion uses a single focus action.

VIEW also offers REDUCE MOTION / ALLOW FULL MOTION. Reduction immediately stops follow and shake, uses static poses and snaps movement to tiles. Full motion does not automatically turn following on. Your choice keeps combat pause/speed and is remembered through reload/reset/mission changes. READING / MOTION / AUDIO offers Follow device and RESET TO DEFAULTS, as well as larger UI text and remembered mute. [Motion details](motion-choice.md).

PLAN, O, or INFO → GOAL shows next-wave routes, current defense coverage, gaps, defender budget and rearming costs. TACTICAL MAP filters the announced intruder roles or selects a clean map; hollow rings mark first uncovered tiles. Inspect a route gap or target directly. Coverage is guidance, not a guarantee that defenders survive. MAINTENANCE lists wounded defenders and fired traps. REARM ALL quotes the full current price and asks for confirmation; cancellation or insufficient Materials changes nothing. Use TRAP mode when you want to rearm individual traps first.

Pause an active battle with K, SPACE or PAUSE. Inspect, pan, plan or build with ordinary costs while everything in the simulation is frozen. E / INFO → TIME pauses combat and offers 1× or 2× viewing. Back or Escape keeps combat paused; choose a speed or RESUME deliberately. Speed changes viewing time only; preparation always uses normal time, and your chosen combat speed stays selected for this run. The HUD shows BATTLE 2× during maintenance; the next battle still needs confirmation. Reset and checkpoint restore start at 1×. RESULTS / SPACE reopens a finished run's results after inspection.

N, INFO → UNITS or PLAN → UNITS opens the cellar roster. It pauses active combat and shows larger portraits, actual health, support budgets and intent. Switch between intruders and defenders; wounded defenders appear first. FIND follows the selected unit's current position and opens its inspection at a readable zoom without spending. Back keeps combat paused; K, SPACE or RESUME continues. During preparation, REFRESH updates the snapshot after arrivals or returning defenders. A finished run can return to RESULTS.

PLAN → ROLE GUIDE or UNITS → ROLE GUIDE opens the [illustrated field guide](field-guide.md). Read each intruder's goal and counterplay, compare defender roles and current costs, and check which support/habitat tools this mission allows. JUMP TO ROLE stays beside Back while scrolling and goes directly to a role. Goblins join through passive attraction; the guide cannot buy them. LIVE UNITS returns to current occupants. The guide pauses active combat and keeps it paused when you return; it does not forecast the next party or spend resources.

Reports open on an overview. Use LOSSES, SUPPORT, ALL POSTS and RECENT RAIDS to review the same observed battle without scrolling through every quiet defender. Recent store totals are end-of-battle snapshots, not profits. Missions 4–6 also offer one optional supply trade before wave one: compare its stated costs and pressure with the next-wave preview. Keep your stores if the trade does not suit your plan. [Full choice table](playability-pass.md), [tactical control details](tactical-cellar.md).

## Seeded contracts and longer sessions

Choose RUMOR ECONOMY, enter a seed and choose a contract before START. Standard play holds 12 raids; Scrap shortage has 12 with scarce Materials and only one Material per dig; Small crew has 15 with six defenders maximum, including support; Split cellar has 18 with the eastern entrance open from raid one. The preview names the actual approaching party. Contracts finish at their stated count.

Choose one upgrade every three raids before the ending. Each offer shows its style, benefit, drawback and combined next-raid values. Review the cellar first if needed; the same offers remain, and WAVE waits for your choice. The sticky BACK control returns without choosing. RESET restarts the same seed and contract; reproduction also needs the same game version and decisions.

After the standard twelve raids, finish or explicitly choose ordinary continuation or **Restless village**. Both allow retirement from PLAN and end by raid 240. Restless charges a surplus levy above 40 Loot / 24 Materials and announces changing three-raid conditions. PLAN and the normal WAVE confirmation show the terms. Prepare for the condition or pay the fixed exemption price; no automatic combat or debt is added.

MON → FUNGUS (U) plants a stationary Lair healer: six healing HP per raid within two open-path tiles. MON → GOOSE (J) stations a territorial defender with four brief slowing honks; put damaging defenders beside its crossing. Priest intruders heal their party up to six HP; put a defender beside them to interrupt healing. Inspect actual budgets, ranges and maximum HP: upgrades and Restless notices can modify them. Budgets refill at WAVE, not while waiting or reposting.

Try different layouts with the new upgrades: Reclamation returns one Material when a trap fires, but lowers damage; Lone watch rewards an isolated Rat/Goblin inside its assigned Guard Zone, with fewer beds; Spore network increases healing and reaches three steps through connected Lairs, with higher hiring costs. Inspection shows active territory/network range. These are run-local choices, not permanent unlocks.

After raid 3, PLAN → EXPAND previews optional eastern storage or southern Lairs. Review costs and the new entrance before confirmation. Split cellar already starts with the east store. Defend each announced approach, guard inspection evidence, or decide whether a complaint is worth two Materials. Staying in the original cellar is legal in the standard contract.

To reuse beds and defenders, LOOK at an open destination, then MON → POSTS or PLAN → MOVE / DISMISS DEFENDERS. Reposting works between raids and preserves HP/support; dismissal gives no refund. Fungus needs a Lair, and entries must stay clear.

## Understand the battle

Open PLAN → LAST BATTLE or BATTLE REPORT on a result card. Read who damaged the Box, which posts/traps contributed, who healed or honked, and which defenders were lost. Finishing blows and damage exclude overkill. Spatial bonuses, Lair-network healing and reclaimed Materials are counted when actually used. INSPECT links go to those recorded posts without spending.

The economy summary covers WAVE through the battle ending. Paid preparation exemptions and building before WAVE are outside it; combat-time purchases, theft, rewards and charges are inside. A quiet post is not automatically useless, and a coverage preview does not promise victory. While combat is active, a report is a snapshot and combat continues.

## Save and recover optional runs

PLAN → SAVED RUN exposes selectable export text, validated/confirmed import and explicit deletion. Reloading an interrupted raid returns to its preparation checkpoint, including pre-raid resources and choices. Chapter 1 and Hold 20 remain save-free.

Keep an export before changing builds or browsers. Current v5 rules cannot resume older v1/v2/v3/v4 exports. Older stored data remains visible as an export and is archived before a confirmed new run replaces it; use the matching old build to resume that old export. Storage failure keeps the latest valid snapshot exportable in the tab and preserves stored progress. Deletion names both checkpoints and the older export. See the [exact contract and recovery rules](rumor-economy.md).


## Two crates, priorities and readable parties

TRY SPECIAL DELIVERY is a short three-wave challenge. Both the Box and delivery crate must survive. Fighters alternate targets, and wet floor slows walking for both sides. Defend the branch or intercept before the fork; a wet Guard post also delays your own Rats. LOOK, PLAN and the party strip explain actual targets and wet rules. VIEW → FIND DELIVERY CRATE locates the second objective. [Full incident rules](special-delivery.md).

Tap NEXT/LIVE portraits to inspect the actual party, counts, goals and entry. LIVE shows living intruders; `+N due` means visitors still scheduled to enter. PLAN starts with a few current priorities: fired traps, wounded defenders, a breach or the incoming party. These links inspect first; paying and starting a wave retain their ordinary confirmations.

Active inspection pauses the fight. PAUSED MAP / Back / Escape returns with it still paused; RESUME BATTLE continues at your selected speed. Preparation and completed runs have no combat resume. At a survival improvement, REVIEW compares actual values and SHOW ELIGIBILITY ON MAP highlights current positions without applying the choice. VIEW returns to that candidate or clears marks. CHOOSE still applies one of the fixed offers exactly once.

Escaped intruders may leave optional reviews on PLAN/report/results. The village classification explains an actual current milestone. Both are cosmetic, with no hidden stats, rewards or pressure. [Presentation contract](eight-cellar-improvements.md).


## Sketch, inspect and read what happened

Open PLAN → CONSTRUCTION BLUEPRINT between encounters. Choose DIG, LAIR or TREASURY, then tap cells. Repeat a command to remove it; switch brushes to put a room after a planned dig. REVIEW shows net stores, capacity, pressure and invalid steps. COMMIT builds the entire valid sketch; CANCEL spends nothing. Pinch, rotation or another menu discards it. BACK from review keeps it. Ordinary tools work after cancellation.

On a compact screen, LOOK shows the selected occupant or tile in the existing row above the command tray. Tap the summary or DETAILS to expand HP, intent, name and all current occupants. Select another occupant by identity from expanded detail or UNITS. Inspection is free; a fired trap’s REARM opens a paid confirmation. Leaving or resetting a run clears the selection.

TACTICAL MAP can isolate ROUTES, TERRITORY or SUPPORT. Read the symbol key: role letters follow routes; a crossed ring marks a gap; brackets/crosses show guard territory; a circled plus shows Fungus reach; double rings show Goose reach. Clean map hides those optional marks. Territory is a response boundary; support follows real open paths and closed Doors.

BATTLE REPORT → TIMELINE lists the latest 96 important events in order. SHOW opens the recorded tile and labels it HISTORICAL: occupants shown there are current, not a replay. Earlier omissions are disclosed. Named defenders’ records describe the latest encounter only. Jan’s optional running complaints refer to actual construction and later encounter events; none changes combat.

## Give the village a story, or restore the farm

In seeded v5, PLAN → VILLAGE GOSSIP is optional preparation from raid 7 onward on quiet raids. REVIEW TREASURE or REVIEW SAFETY shows the exact replacement party. Confirm spends 3 Loot + 1 Material once; the lead and party size stay fixed. Treasure brings a Thief, safety an Inspector; their normal fallback applies if there is no reachable specialist target. Cancel keeps the ordinary party. Gossip does not waive an ordinance.

After continuing the standard twelve-raid run, PLAN → RESTORE THE FARM offers a roof (12 Loot/8 Materials), fence (20/12), then kitchen (28/16). Each has a separate review and confirmation. Investment consumes defense reserves without granting combat bonuses or income. After all three, separately choose RETURN TO THE FARM to finish, keep defending, or retire normally. Short contracts keep their original endings; no project is compulsory. [Exact rules and compatibility](next-eight-improvements.md).


## First moves, placement help and a desktop workspace

The prologue offers three optional map tasks: station a Rat, watch it engage, then inspect its health or actual loss record. FIND EXAMPLE marks one currently legal Rat tile for free; you still choose and pay the placement. Other legal positions count. HIDE removes the reminder; PLAN → OPTIONAL FIRST MOVES reopens it. Tasks are not required to survive.

After a rejected map placement, HELP explains the actual failure and current shortfall, occupancy or mission constraint. Choose a currently legal available brush or SHOW the cell. For blocked Door/Seal edits, SHOW also marks the existing protected ordinary route. Nothing is built or refunded automatically; changing tools clears marks.

On a desktop at least 1100×720, PLAN → DOCK PLAN BESIDE MAP keeps current objectives, coverage and selected-unit details beside the map. The sidebar scrolls; normal map construction still pays its usual costs. Collapse it or use the existing modal board. Compact sizes hide the dock. It shows paused combat when you explicitly open planning; ordinary live combat hides it, and TIME resumes.

The selector now promotes a compatible saved preparation, with actual contract/seed/raid/stores and a small read-only map. CONTINUE restores it; a terminal checkpoint says REVIEW SAVED RESULT. Corrupt/incompatible data is not advertised as resumable, and a previous-valid fallback is identified. Incidents remain save-free and directly selectable. Import/delete/new-run replacement confirmations remain in SAVED RUN.

## More preparation choices

PLAN → UNDO PREPARATION BUILD reviews the latest supported transaction. Up to 20 successful builds/rearms/blueprints/module replacements can be reversed exactly; raids, other domain changes, reset and reload end the history. Undo never heals battle damage or rewinds combat.

In Rumor Economy setup, PREVIEW SEED MAP inspects the exact authored-chunk board before starting. LOOK at a trap → DETAILS offers a 2-Material module replacement. Spring pushes one legal tile backward; Alarm calls nearby Rats/Goblins for 3 seconds; both deal zero damage and require paid 2-Material rearming. Replacement keeps the current charge; it does not refill a fired trap. Shieldbearers from raid 8 reduce frontal melee damage: flank or use spikes. The facing marker, field guide and battle timeline explain actual protection.

READING / MOTION / AUDIO remembers volume independently of mute. Every cue has visible/text state feedback. Quiet preparation routines and crossed defeat props are cosmetic; reduced motion suppresses routines and keeps static defeat feedback. LAST BATTLE → PAPERWORK optionally shows forms from actual recorded citations, beside the real Rumor effects. [Exact limits](final-eight-improvements.md).
