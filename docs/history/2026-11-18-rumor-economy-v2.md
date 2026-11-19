# Historical v2 contract

Preserved from main `4c6021c` before the November 19 follow-up. These are the previous rules; use the [current rulebook](../rumor-economy.md) for v3.

# Rumor Economy

The optional seeded mode adds territorial/support roles, authored cellar expansion, announced world responses, local checkpoints and deliberate extended survival. It implements the roster/world/session sequence in [#52](https://github.com/utrost/Accidental-Overlord/issues/52). The seven original Chapter 1/Hold 20 scenarios retain their authored maps, rules and save-free behavior. The [historical v1 contract](2026-11-18-rumor-economy-v1.md) and [first-milestone evidence](../playtest-notes/2026-11-18-rumor-economy.md) describe the earlier build, not current seed outcomes.

## Start, finish and continue

Choose **RUMOR ECONOMY** in the selector. Seeds accept 1–32 ASCII letters, digits, `_` or `-`; surrounding whitespace/case normalize. PLAN → COPY / VIEW SEED exposes selectable text. `rumor-economy-v2` identifies the seed algorithm, content and tuning. Reproduction requires the same version, seed, legal actions and timing, not just the seed.

A seed selects Maintenance, Finale or Treasury Temptation terrain. Starting stores are **26 Loot / 18 Materials / 0 Rumor**, Box **20 HP**. All Chapter 1 tools, Fungus and Goose are available. There is no procedural map generator or persistent mission unlock.

Hold twelve raids, choosing one of three fixed offers after **3, 6 and 9**. A choice returns to preparation; WAVE still needs its ordinary confirmation. At raid **12**, finish with the turnips safe or explicitly continue. Continuing applies no second payout and requires a raid-12 choice before raid 13. Later choices occur every three raids. PLAN → RETIRE ends a completed extended raid without another reward. No forced preparation timer or automatic raid start is added.

An extended session ends by defeat, voluntary retirement, or the explicit **240-raid limit**. This is bounded extended survival, not a claim of unlimited content or balanced endless play. The party remains at most five, defender capacity at most 24, and HP scaling stops at raid level 18. The six core modifiers apply once each; later supplies are finite immediate grants. Event history retains the last sixteen special responses; summaries show recent/distinct upgrades rather than printing an ever-growing ledger.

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

The six core choices apply once per run through shared effective rules; global content remains immutable. Current-HP durability is granted once; new recruits/arrivals use the effective maximum. Discounts/damage/capacity have minimum one, and reduced capacity retains existing occupants while rejecting additional hires/arrivals.

| Upgrade | Benefit | Drawback |
|---|---|---|
| Sharpened scrap | +2 trap damage | +2 pre-raid Rumor |
| Salvaged springs | −1 Material for new traps | +1 Material each rearm |
| Stout defenders | +3 maximum/current defender HP | −1 shared capacity |
| Dry bedding | −1 Material per Lair | +1 Loot per hired defender |
| Sheltered burrow | +1 damage while standing on a connected Lair of at least two tiles | +2 Materials per Treasury |
| Quiet ledger | −2 pre-raid Rumor, final minimum zero | −1 trap damage, minimum one |

If fewer than three unchosen core offers remain, the pool includes repeatable emergency supplies: Village credit (+3 Loot/+3 Rumor), Scrap delivery (+4 Materials/+4 Rumor), Loose change (+1 Loot/+1 Material/+2 Rumor). Each milestone still accepts exactly one choice. There are no repeated permanent-stat grants. Supplies support continued maintenance rather than unbounded power growth. Springs has Materials break-even `rearms − new traps`; it favors disposable new floor over repeated rearming.

## Checkpoints and recovery

Survival saves locally after accepted preparation construction/management/choices, at stable aftermath/results, and immediately before WAVE. Reopening a tab starts at the selector: **RESUME / MANAGE SAVED RUN** resumes the stored checkpoint. A raid interrupted by reload restarts from its last preparation checkpoint, including pre-raid resources and committed choices. It is not an exact mid-combat resume. Mid-raid purchases are rolled back with that interrupted raid. Ordinary incidents remain save-free.

Checkpoint **schema 1 / content `rumor-economy-v2`** stores only domain state: grids/board/entries, seed and all keyed-domain seeds, resources, units/HP/cooldowns/support, allocators, wave/reward/lesson flags, upgrades/claims/offers, event history/current response and committed party. Stable checkpoints have no active spawn sequence, pending combat events or accumulated real time. Restoration creates a fresh runtime clock and interaction state; no Phaser objects, pointer gestures, confirmations, DOM focus or wall-clock timestamp is serialized.

The loader validates size, versions, dimensions/cells, seed-domain identity, content IDs, finite values, entrance routes, sector consistency, units and reward counters before exposing a cloned state. It rejects active-raid/corrupt/incompatible data without mutating a run. There is no silent migration from v1 or across future content versions: keep the original export and use its matching build, or start fresh.

The store keeps one current and one previous valid checkpoint. Atomic per-key writes preserve known-good stored progress on quota/denied-storage failure; the latest valid snapshot remains exportable in the current tab. PLAN → SAVED RUN exposes selectable export text and a validated, confirmed import. Replacing a valid saved checkpoint with another seed, and deleting both local slots, require named confirmation. Invalid import preserves saved/current progress. Deletion leaves the current cellar open; later preparation actions can save it again. Checkpoints are local to this browser and origin, not cloud synchronization.

## Evidence and limits

Use `npm run check`, `node scripts/generate-survival-report.mjs`, `node scripts/generate-extended-report.mjs`, and `python3 scripts/capture-extended-proof.py` against the matching local artifact. Replays record legal commands, exact preparation waits and choices; injected fixtures are labeled separately. The [extended validation record](../playtest-notes/2026-11-18-extended-cellar.md) records the tested revision, retained recipes, browser metrics and remaining limits.

Initial legal 200-raid successes cover staying in the original cellar, eastern expansion and southern expansion, each compared with repeated restoration. The combined three-entry policy has an explicit loss control. These automated recipes establish reproducibility and bounded behavior; a solved policy can remain stable after the pressure cap. They do not establish enjoyable long-run pacing, human difficulty or unlimited replay value.

No physical phone or fresh player was available. [#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains open for real observations. Public/Alice deployment remains deferred under [#15](https://github.com/utrost/Accidental-Overlord/issues/15). Generated Goose/Priest art and exact prompts are retained in [art provenance](../art-sources/README.md).
