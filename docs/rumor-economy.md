# Rumor Economy

The optional seeded mode adds territorial/support roles, authored cellar expansion, announced world responses, local checkpoints, short contracts and deliberate extended survival. The [November 19 follow-up](cellar-decisions.md) adds Restless village, spatial specializations, explanatory battle reports and contextual rural illustrations. It implements the roster/world/session sequence in [#52](https://github.com/utrost/Accidental-Overlord/issues/52). The seven original Chapter 1/Hold 20 scenarios retain their authored maps, rules and save-free behavior. The [historical v1 contract](history/2026-11-18-rumor-economy-v1.md) and [first-milestone evidence](playtest-notes/2026-11-18-rumor-economy.md) describe the earlier build, not current seed outcomes.

## Start, finish and continue

Choose **RUMOR ECONOMY** in the selector. Seeds accept 1–32 ASCII letters, digits, `_` or `-`; surrounding whitespace/case normalize. PLAN → COPY / VIEW SEED exposes selectable text. `rumor-economy-v5` identifies the seed algorithm, content and tuning. Reproduction requires the same version, seed, legal actions and timing, not just the seed. The contract and continuation choice are part of reproduction. The existing v2 layout/party/event seed namespace is retained deliberately; v4 added paid gossip, finite farm projects, story continuity and bounded traces. V5 adds validated authored map chunks, trap modules and directional Shieldbearers, so no-choice topology and late parties can change. Older exports are not migrated. The [historical v2 rulebook](history/2026-11-18-rumor-economy-v2.md) belongs to the preceding build.

A seed selects a Maintenance, Finale or Treasury Temptation baseline and two validated 3×3 authored chunks. PREVIEW SEED MAP shows the exact board without starting or replacing a run. Standard starting stores are **26 Loot / 18 Materials / 0 Rumor**, Box **20 HP**. Choose a contract before START; it stays fixed for the run.

| Contract | Goal | Fixed constraints |
|---|---|---|
| Rumor Economy | 12 raids | Standard stores, 2 Materials per dig, capacity cap 24; offers continuation |
| Scrap shortage | 12 raids | 8 starting Materials, 1 Material per dig |
| Small crew | 15 raids | At most six defenders, including support and passive arrivals |
| Split cellar | 18 raids | Eastern sector, Treasury and entrance open from raid 1; 26 Loot after discovery, 22 Materials |

Short contracts choose every three raids before their final raid and end without continuation. Split cellar uses the same authored sector geometry, with no player expansion charge or added starting Rumor. Its original and eastern entrances both have an ordinary route to the Box; each party still announces just one entrance. All Chapter 1 tools, Fungus and Goose are available. Map assembly is bounded to authored sockets and a fixed retry budget; there is no unlimited procedural world or persistent mission unlock.

In standard play, hold twelve raids, choosing one of three fixed offers after **3, 6 and 9**. Short contracts likewise offer a choice every three raids before their actual ending. A choice returns to preparation; WAVE still needs its ordinary confirmation. In the standard contract at raid **12**, finish with the turnips safe or explicitly choose ordinary continuation or **Restless village**. The latter adds the announced rules below; ordinary continuation has no surplus levy or ordinances. Continuing applies no second payout and requires a raid-12 choice before raid 13. Later choices occur every three raids. PLAN → RETIRE ends a completed extended raid without another reward. No forced preparation timer or automatic raid start is added.

An extended session ends by defeat, voluntary retirement, a separately confirmed completed farm project ending, or the explicit **240-raid limit**. This is bounded extended survival, not a claim of unlimited content or balanced endless play. The party remains at most five, defender capacity at most 24, and HP scaling stops at raid level 18. The nine core modifiers apply once each; later supplies are finite immediate grants. Event history retains the last sixteen special responses; summaries show recent/distinct upgrades rather than printing an ever-growing ledger.

## Optional gossip and farm projects

The [November 22 contract](next-eight-improvements.md) owns these voluntary v4 decisions. Quiet preparation from raid 7 onward can spend exactly 3 Loot/1 Material once to replace one non-lead party slot with a Thief or Inspector. Exact party and charge are reviewed before commitment; fixed events stay fixed, party/HP caps and ordinances keep their terms, and ordinary live target fallback remains. No choice preserves ordinary generation.

After raid-12 standard continuation, three one-time farm milestones cost 12/8, 20/12 and 28/16 Loot/Materials. They consume reserves, grant no combat power/income and can offer a separately confirmed farm ending. Ordinary retirement and continued defense remain available; short contracts and the 240-raid cap keep their rules. Human pacing/enjoyment remain unmeasured.

## Parties, entrances and Rumor

Domain-separated stateless keyed draws own parties, upgrades and events. Previewing, resizing or reopening a card does not advance a generator. At raid start the planner commits the exact party and entrance shown in preparation. Party size is:

`min(5, 1 + floor((raid - 1) / 3) + seeded extra + Rumor extra)`

After raid 3, the keyed extra has probability 0.4 and effective Rumor **60+** adds one slot, still within five. The role pool starts with Fighter; reachable Treasury admits Thief from raid 2, armed traps admit Scout from 3, evidence admits Inspector from 5, and Priest is eligible from 7 with at most one Priest in a normal party. Multi-unit parties retain a Fighter lead. Old authored teaching parties never receive these additions. H debug spawning is disabled in seeded runs.

Each party uses one announced entrance. Every active entrance must retain an ordinary route to the Box with all Doors closed. Door/Seal combinations validate all entries before spending. Specialists/fleeing Fighters return to their own spawn entrance; inaccessible objectives use the shared reachable-target/Box fallback. Entry floors are reserved for intruders, and occupied arrivals queue at the normal 650 ms cadence until the entry clears. Survival defenders route around occupants and avoid entry floors, including when returning home.

Special events are committed once during aftermath, before subsequent building or upgrades. Rumor tiers are **12 / 30 / 60**; special responses begin at raid 5 and have a minimum three-raid interval. Reopening or changing Rumor later in that preparation cannot reroll a committed response. Consequences are bounded:

| Response | Consequence | Concrete counterplay |
|---|---|---|
| Fence complaint | At most 1 Loot lost at the next raid start | Accept the small levy, or PLAN → MEND FENCE for 2 Materials and −4 Rumor |
| Inspection | One existing party slot becomes a reachable Inspector, or a Fighter fallback; no extra party slot | Guard evidence and its escape path; observe the actual role preview |
| Organized raid | Chooses an exposed secondary entrance without adding party slots | Prepare the announced approach or repost defenders before WAVE |

Inspections/organized raids need tier 2+ and an eligible evidence target/secondary entrance. The deck avoids repeating the last special family when alternatives exist. No event closes a route, silently opens an entrance, changes global hero stats, or adds surprise combat-time penalties.

## Restless village

Restless village is an explicit standard-run continuation choice after raid 12, fixed until retirement/reset. It keeps the five-intruder, 24-defender and 240-raid limits. Every raid charges a surplus levy at accepted WAVE:

- Loot: `floor(max(0, Loot - 40) / 10)`.
- Materials: `floor(max(0, Materials - 24) / 8)`.

No debt or levy applies below those reserves. Building/rearming before WAVE changes the charge. The existing complaint levy remains separate. PLAN shows the exact current charge; the existing two-step wave confirmation shows charges and condition. Nothing starts automatically.

Three-raid blocks begin at raids 13, 16, 19 and so on. A seeded offset rotates through all three conditions without consecutive repeats. Aftermath commits the next block, its condition and a fixed exemption price before later preparation choices. Inspecting/reloading cannot reroll or reprice it.

| Ordinance | Effect without exemption | Counterplay |
|---|---|---|
| Boot safety standard | Trap damage −2, minimum one | Combine damaging defenders and Goose territory, or pay for an exemption |
| Draft inspection | Fungus healing budget −3 HP, Goose budget −2 honks, minimum one | Rely on traps/posted defenders, protect useful support range, or pay |
| Village drill weekend | +3 current/maximum intruder HP; base raid scaling still caps at 18 | Layer damage, intercept Priests, or pay |

An exemption costs 12% of each store when announced, rounded up, minimum **4 Loot / 2 Materials**. A successful payment waives only that block’s condition through its printed final raid; the surplus levy remains. Payment is optional, atomic, and accepted at most once. If stores are insufficient, nothing is spent; preparation and WAVE remain available after any pending upgrade choice. A new block resets the waiver and commits its own price. Conditions change shared effective queries, support refills and actual hero maximums; no hidden combat-time draw is added.

## Authored expansion and saturated layouts

PLAN → EXPAND opens the same two seed-ordered offers after raid 3. Preview shows the affected coordinates and exposure before explicit confirmation. There are at most two sectors and a **24 × 24** board. Existing coordinates, rooms, overlays, inhabitants and Box are preserved. The previewed corridor footprint uncovers rock, including its connection inside the old bounds; existing dug cells stay dug. Failure spends nothing. Board metadata supplies dimensions, Box and entries to rules, picking, overlays and framing. Historical scenarios use a compatibility adapter without modifying their grids.

| Pocket | Cost and discovery | Exposure |
|---|---|---|
| Eastern root store | 8 Materials, +6 Rumor; Treasury at 2,22 and +6 Loot | Extends to column 23, entry 0,23; joins the original route at 0,10 |
| Southern mushroom stores | 6 Materials, +3 Rumor; connected Lairs at 21,11 and 22,11 | Extends to row 23, entry 23,10, thirteen steps from the Box |

A new entry is announced during preparation and becomes eligible for the next explicit WAVE. Declining expansion remains legal and has a long-run recipe. Fit uses a wider overview zoom range **0.15–1.8** on expanded boards; ordinary maps retain **0.55–1.8**. Landmarks, panning and inspection restore a useful close view.

LOOK at a destination, then MON → POSTS or PLAN → MOVE / DISMISS DEFENDERS. Choose a defender and confirm its new post, or explicitly dismiss it. Management is preparation-only. Reposting has no resource cost and needs an open route of at most 48 steps plus a free dug destination; Fungus needs a Lair, entrances/Doors cannot be occupied. It preserves HP, cooldown and remaining support. A Rat/Goblin uses an available nearby Guard Zone, otherwise holds locally; a Goose's fixed territory follows its post. Dismissal gives no refund. This handles finite beds and the 24-defender cap without free healing or a selling loop.

## Support and territorial roles

All support paths measure actual open corridor steps; rock and closed Doors block them. Teaching cards explain the first Goose hire and first previewed Priest party, then return to preparation. Their labels, inspection and bounded event feedback remain available with reduced motion.

| Role | Hiring/stats before modifiers | Rule and limits | Counterplay |
|---|---|---|---|
| Fungus Tender | 4 Loot, 6 HP, one bed; Lair, preparation only | Stationary, no melee/home; heal living damaged non-Fungus defenders within 2 steps; 2 HP / 1.2 s, **6 HP total each raid**; lowest HP ratio then stable ID | Protect its post and put patients within open-path range; no self/other-Tender healing or resurrection |
| Angry Goose | 4 Loot, 7 HP, one shared slot; dug post, preparation only | Stationary, no melee; radius/path range 2; **4 honks each raid**; halve movement for 1 s, then 2 s immunity; cooldown 1.6 s; nearest eligible target then stable ID | Pair it with damaging defenders on a mandatory crossing; it does not slow attacks or refresh/stack control |
| Priest intruder | 5 HP + capped raid level, 1 damage / 0.9 s, move rate 1.45 | Advances toward Box; heal living damaged non-Priest/non-escaping intruders within 2 steps; 2 HP / 1.5 s, **6 HP total**; lowest ratio then stable ID | An adjacent defender interrupts healing while Priest fights; ordinary traps still damage it; no self/other-Priest healing or chasing patients indefinitely |

Support budgets refill only at the next raid start. Waiting or reposting cannot refill them. Dead/escaped actors leave targeting; support does not resurrect or alter paths. Two Priests cannot sustain one another. Goose can slow Priest movement, but interrupting its healing requires an adjacent defender.

## Upgrades

The nine core choices apply once per run through shared effective rules; global content remains immutable. Current-HP durability is granted once; new recruits/arrivals use the effective maximum. Discounts/damage/capacity have minimum one. Capacity modifiers apply to habitat capacity before the contract/session cap: building additional beds can offset a penalty, and excess habitat can absorb it at the cap. Reduced capacity retains existing occupants while rejecting additional hires/arrivals until there is space.

| Upgrade | Benefit | Drawback |
|---|---|---|
| Sharpened scrap | +2 trap damage | +2 pre-raid Rumor |
| Salvaged springs | −1 Material for new traps | +1 Material each rearm |
| Stout defenders | +3 maximum/current defender HP | −1 shared capacity |
| Dry bedding | −1 Material per Lair | +1 Loot per hired defender |
| Sheltered burrow | +1 damage while standing on a connected Lair of at least two tiles | +2 Materials per Treasury |
| Quiet ledger | −2 pre-raid Rumor, final minimum zero | −1 trap damage, minimum one |
| Reclamation club | A fired trap recovers 1 Material; a disarmed one recovers none | −1 trap damage, minimum one; manual paid rearming remains |
| Lone watch | Rat/Goblin inside its assigned Guard Zone deals +2 damage with no other defender within one tile | −1 shared capacity; nearby support also breaks isolation |
| Spore network | Fungus budget +2 (8 total), and up to three steps entirely through connected Lair tiles | +1 Loot per hired defender; ordinary open-path range remains two |

Offers prefer three different styles while at least three remain; each card previews the combined next-raid stats without applying it. Inspecting a sentry shows whether Lone watch is active and highlights its assigned territory. Fungus inspection highlights actual reachable support tiles, including its Lair network. Trap inspection shows effective damage and reclamation. Reclamation can make a standard one-Material rearm net zero after firing; Scouts break that return, and rearming still has to be paid before the next trigger.

If fewer than three unchosen core offers remain, the pool includes repeatable emergency supplies: Village credit (+3 Loot/+3 Rumor), Scrap delivery (+4 Materials/+4 Rumor), Loose change (+1 Loot/+1 Material/+2 Rumor). Each milestone still accepts exactly one choice. There are no repeated permanent-stat grants. Supplies support continued maintenance rather than unbounded power growth. Springs has Materials break-even `rearms − new traps`; it favors disposable new floor over repeated rearming.

## Battle reports and rural notes

PLAN → LAST BATTLE and result cards expose a report in every mode. The runtime records actual HP damage (no overkill), finishing blows, healing, honks, lost defenders, specialist actions, and the particular intruders that damaged the Box. Defense rows identify their first participation post and link directly to map inspection. Spatial upgrade damage and healing that required the three-step Lair network are credited only when used. Reports distinguish surplus and complaint charges and Material reclamation.

The economy delta spans WAVE through the actual ending, including rewards, theft, charges and any purchases during combat. Preparation spending/exemptions fall outside that delta. Reports retain the latest battle, at most 64 defense participants and ten intruders, plus 24 recent economy/outcome samples; there is no per-frame history. Advice follows observed events and does not predict victory or declare a quiet defender useless.

Jan remarks and village notices derive from actual outcomes/conditions with a separate stateless cosmetic key. They never consume gameplay streams. Existing upgrade/milestone/result surfaces carry three static painted illustrations: repairs, paperwork and safe turnips. Defeat never uses safe-turnip art. Cards scroll at short viewports; art is loaded only when displayed, and all rules remain in text. [Art provenance and exact prompts](art-sources/README.md).

## Checkpoints and recovery

Survival saves locally after accepted preparation construction/management/choices, at stable aftermath/results, and immediately before WAVE. Reopening a tab starts at the selector: **RESUME / MANAGE SAVED RUN** resumes the stored checkpoint. A raid interrupted by reload restarts from its last preparation checkpoint, including pre-raid resources and committed choices. It is not an exact mid-combat resume. Mid-raid purchases are rolled back with that interrupted raid. Ordinary incidents remain save-free.

Checkpoint **schema 1 / content `rumor-economy-v5`** stores only domain state: grids/board/entries, seed and all keyed-domain seeds, resources, units/HP/cooldowns/support, allocators, wave/reward/lesson flags, upgrades/claims/offers, event history/current response, committed party, fixed contract, continuation/ordinance terms and bounded battle ledger/timeline, cosmetic Jan chains, exact paid gossip commitment and finite farm progress/ending, selected map chunks, fitted trap modules and valid terminal intruder facings/alarms. Stable checkpoints have no active spawn sequence, pending combat events or accumulated real time. Restoration creates a fresh runtime clock and interaction state; no Phaser objects, pointer gestures, confirmations, DOM focus or wall-clock timestamp is serialized.

The loader validates size, versions, dimensions/cells, seed-domain identity, content IDs, finite values, entrance routes, sector consistency, units and reward counters before exposing a cloned state. It rejects active-raid/corrupt/incompatible data without mutating a run. There is no silent migration from v1/v2/v3 or across future content versions: keep the original export and use its matching build, or start fresh.

The store keeps one current and one previous valid checkpoint, plus one bounded raw older-content export. An incompatible current slot remains visible for export and is archived before a confirmed new run overwrites it. If archival hits quota, the older current slot remains and the new snapshot is exportable in memory. Atomic per-key writes preserve known-good stored progress on quota/denied-storage failure; the latest valid snapshot remains exportable in the current tab. PLAN → SAVED RUN exposes selectable export text and a validated, confirmed import. Replacing a valid saved checkpoint with another seed, and deleting the local checkpoints and older export, require named confirmation. Invalid import preserves saved/current progress. Deletion leaves the current cellar open; later preparation actions can save it again. Checkpoints are local to this browser and origin, not cloud synchronization.

## Evidence and limits

The [final-eight validation](playtest-notes/2026-11-22-final-eight.md) owns current-source checks. The player-flow record retains compatible-v4 proof. The [preceding v4 validation record](playtest-notes/2026-11-22-next-eight.md) retains the content-boundary introduction; earlier proof below remains revision-specific. Use `npm run check`, `node scripts/generate-survival-report.mjs`, `node scripts/generate-cellar-decisions-report.mjs`, and `python3 scripts/capture-extended-proof.py` against the matching local artifact. Replays record legal commands, exact preparation waits and choices; injected fixtures are labeled separately. The [preceding v3 validation record](playtest-notes/2026-11-19-cellar-decisions.md) records the tested revision, retained recipes, ordinary/Restless resource curves, browser metrics and remaining limits. The [previous v2 extended record](playtest-notes/2026-11-18-extended-cellar.md) remains historical evidence.

The preceding v2 legal 200-raid successes cover staying in the original cellar, eastern expansion and southern expansion, each compared with repeated restoration. The combined three-entry policy has an explicit loss control. These automated recipes establish reproducibility and bounded behavior; a solved policy can remain stable after the pressure cap. They do not establish enjoyable long-run pacing, human difficulty or unlimited replay value.

No physical phone or fresh player was available. [#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains open for real observations. Public/Alice deployment remains deferred under [#15](https://github.com/utrost/Accidental-Overlord/issues/15). Generated character/milestone art and exact prompts are retained in [art provenance](art-sources/README.md).

## V5 trap workshop and Shieldbearers

The [final-eight contract](final-eight-improvements.md) owns exact module prices, triggers, bounded alarm response, legal pushback, shield facing/protection and authored chunk interfaces. Inspect a trap → DETAILS to review a replacement, then explicitly confirm. Replacement preserves its armed/fired charge; spring/alarm deal zero damage and keep a 2-Material rearm. Spike upgrades do not affect those alternate modules. Scouts disarm all three. Shieldbearers can replace one nonlead Fighter from raid 8; same-cell/side/rear melee and traps bypass the frontal reduction. Party previews and the ten-role guide show availability.

PLAN → UNDO PREPARATION BUILD restores one of the latest 20 supported transactions exactly. Raid/progression changes, reset and import clear history; it is never saved. Audio, routines, defeat props and optional report paperwork remain presentation-only.
