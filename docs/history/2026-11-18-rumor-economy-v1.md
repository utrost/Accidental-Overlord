# Historical v1 contract — superseded by v2

This dated document describes the first twelve-raid milestone. Use the [current contract](../rumor-economy.md) for the local build.

# Rumor Economy prototype

Optional work for [#53](https://github.com/utrost/Accidental-Overlord/issues/53) and [#54](https://github.com/utrost/Accidental-Overlord/issues/54), with the first support defender from [#55](https://github.com/utrost/Accidental-Overlord/issues/55). This is a short, save-free prototype, not the later endless/persistent game. Existing Chapter 1 and Hold 20 rules remain unchanged.

## Run contract

Choose **RUMOR ECONOMY** in the incident selector. Enter 1–32 ASCII letters, digits, underscores or hyphens; case and surrounding whitespace normalize. The canonical seed is visible in planning, choices and results. PLAN / GOAL → COPY / VIEW SEED exposes a selectable field. RESET restarts that seed with fresh entities, interaction state, offers and resources. Results also offer another seed or the original incidents.

Version `rumor-economy-v1` owns the seed hash, integer random mixer, content/tuning and ordering. A seed selects one of three existing authored layouts: Maintenance, Chapter 1 Finale, or Treasury Temptation. It does not procedurally excavate new terrain. Starting stores are **26 Loot, 18 Materials, 0 Rumor**; the Box has 20 HP. All Chapter 1 tools and Fungus hiring are available. Ordinary placement, capacity, costs and route checks still apply.

A run ends after **12 completed raids**, or when the Box reaches zero HP. Terminal transitions/rewards happen once. After raids **3, 6 and 9**, preparation pauses for one of three upgrades. There is no raid-12 offer. Review the cellar without choosing, then use WAVE or PLAN → CHOOSE UPGRADE to reopen the same offers. Choosing does not start combat; the ordinary two-step WAVE confirmation follows.

The descriptor contains independent `parties`, `upgrades` and reserved `events` seed domains. Draws are keyed by ordinal instead of consuming a shared mutable generator. Inspecting, resizing or reopening a card cannot reroll anything. The complete party is committed at raid start. Reproduction requires the same **version, seed and command/choice schedule**; seed alone does not fix a player's build, timing or outcome. There is no save/resume or cross-version migration in this milestone.

A future checkpoint must retain the owned map/overlays, resources, phase/wave, hero spawn counters, live units with HP/cooldowns/support budgets, lesson/stat progress, descriptor seed/version/layout/domain seeds, chosen/claimed/pending upgrades and committed party. It must also retain the fixed runtime accumulator/ticks, remaining spawn sequence, entity-ID counters and pending rule events. Resume establishes a fresh wall-clock origin. Phaser objects, DOM focus, gestures and camera animation are presentation, not a checkpoint. Unknown content versions require explicit rejection or a tested migration; seed alone cannot restore an interrupted raid.

## Party budget and counterplay

Before raid `w`, compute current Rumor plus connected Treasury pressure and active upgrade pressure, clamped at zero. Party size is capped at **5**:

`min(5, 1 + floor((w - 1) / 3) + seeded extra + Rumor extra)`

The seeded extra is one slot after raid 3 when its independent keyed draw is below 0.4. The Rumor extra is one slot after raid 3 at effective Rumor **60+**. No unbounded health/reward multiplier is added. Existing hero HP scaling and spawn cadence apply.

The role pool always contains Fighter. Thief becomes eligible from raid 2 with reachable Treasury; Scout from raid 3 with a reachable armed trap; Inspector from raid 5 with reachable evidence. Multi-unit parties retain a Fighter lead; a one-unit early party may be a specialist. Other roles are seeded draws from this eligible pool. Existing objective retarget/fallback rules prevent inaccessible targets from stranding a raid. The actual next party and route risks use this same planner. Previewing is read-only.

Counterplay includes watching the actual party, guarding specialist escape paths, limiting exposed evidence and unnecessary Rumor, budgeting rearm costs, and buying extra beds/defenders before late raids. The raid budget, seed and version are shown in the planning reason; the mode does not borrow fixed teaching-wave pressure descriptions.

## Upgrade pool

All six core upgrades are eligible at each milestone until chosen. Each can be chosen **once per run**. Choices have no immediate purchase price; their listed drawbacks change subsequent rules. Typed numeric effects and the card text share the same content tuning. Effects combine additively through shared effective-rule queries; they never mutate global content. Discounts and damage have a minimum of one; capacity has a minimum of one. Existing occupants remain when capacity falls, but no hiring or arrivals may exceed the new limit. Durability grants its current-HP increase once, and new recruits/arrivals use the effective maximum.

| Upgrade | Benefit | Drawback |
|---|---|---|
| Sharpened scrap | Traps deal +2 damage | +2 Rumor before every raid |
| Salvaged springs | New traps cost 1 fewer Material | Every rearm costs 1 extra Material |
| Stout defenders | +3 maximum/current defender HP | Capacity decreases by 1 |
| Dry bedding | Lair tiles cost 1 fewer Material | Hiring any defender costs 1 extra Loot |
| Sheltered burrow | +1 defender damage while standing on a connected Lair of at least 2 tiles | Treasury tiles cost 2 extra Materials |
| Quiet ledger | −2 pre-raid Rumor, including room pressure, total minimum zero | Traps deal 1 less damage, minimum 1 |

Shelter uses the same orthogonal connected-room calculation as ordinary capacity and inspection. Inspect a qualifying Lair to see **Shelter active**. It does not grant damage merely for owning beds elsewhere. Fungus does not attack, so it gains no damage from Shelter. Costs, trap damage/rearm, defender HP/capacity, and pre-raid pressure are visible in the run charter and normal placement previews.

Three deterministic emergency supplies prevent an empty chooser if an imported/diagnostic state exhausts the core pool: Village credit (+3 Loot/+3 Rumor), Scrap delivery (+4 Materials/+4 Rumor), Loose change (+1 Loot/+1 Material/+2 Rumor). They can repeat across milestones but cannot bypass the once-per-milestone claim. There are still only three finite decisions, with no selling/refunding/resource conversion loop. Normal fresh runs have enough core offers without needing these fallbacks.

These are tradeoffs, not an assertion of competitive balance. The fixed legal seed pack covers all six selected upgrades and three approaches. Cheap construction can become expensive maintenance; durability reduces simultaneous hiring; quiet pressure weakens trap damage; Shelter requires actual posts and makes bait expensive. The paired controls record failures when late construction/material supply is skipped. No upgrade was required by every winning approach. Broader domination/choice-quality conclusions need human play and a larger tuning sample.

The construction/rearm break-even is explicit: Salvaged Springs changes Materials by `rearms − new traps` after selection. In the maintained trap recipes it costs **4, 6 and 7 extra Materials** on `turnips`, `quiet-cellar` and `seed-13`; it is a poor fit for heavily reused floor. A separate legal `quiet-cellar` one-use policy builds **15** discounted traps, never rearms, and wins raid 12 with 20 Box HP, saving **15 Materials** in construction. This establishes a viable niche rather than making every pick equally useful in every setup. The nine main successes have an empty intersection of selected upgrade IDs: no individual upgrade appears in every win. These are finite recipe observations, not proof of global balance.

## Fungus Tender role contract

Fungus is available **only in Rumor Economy**: MON → FUNGUS on compact controls, **U** on desktop. It costs **4 Loot** before modifiers, has **6 HP**, consumes one shared capacity slot and must be planted on a Lair **between raids**. It never arrives passively in Chapter 1. Failed hiring spends nothing. Ordinary Rats/Goblins retain their statistics.

A Tender stays on its tile, has no Guard territory, movement, attack or melee-coverage contribution. It heals another living, damaged, non-Fungus defender along an **open dug path of at most two steps**; rock and closed Doors block support. Target priority is lowest current/effective-maximum HP ratio, then stable entity ID. Each action heals at most **2 HP**, capped at the effective maximum, with a **1.2-second cooldown**. Each Tender has an independent **6-HP total per raid**, refilled only when the next raid starts. It cannot heal during preparation, heal itself/another Tender, resurrect, or replenish its budget by waiting. Raid end freezes support; reset allocates fresh state. Multiple Tenders cannot sustain each other.

Heroes can kill a Tender. Place melee defenders ahead of it and inspect actual paths rather than measuring through walls. The placement range overlay marks reachable tiles; role inspection states HP, range and remaining healing. Its persistent `N/6 MEND` label, bounded `+N HP` feedback and gentle mend pose expose support and depletion without relying solely on color. Reduced motion retains the text and HP feedback and suppresses the transform.

The isolated placement control on seed `seed-0` digs the same three cells, builds the same two Lairs, hires the same three Rats and buys the same Tender. Only its Lair position changes. Near `(1,3)` wins twelve raids; rear `(1,10)` heals nobody and loses at raid 10. Both choose the same three upgrades and make no paid replacements. This establishes a legal placement-dependent effect, not a claim that healing is mandatory.

The generated painted sprite, retained original and exact prompt are documented in [art provenance](../art-sources/README.md). Terrain, state art and UI remain code-native.

## Validation and next observations

Generate the legal evidence pack with `node scripts/generate-survival-report.mjs .tmp/rumor-economy/survival-recipes.json`. It records every accepted player command/choice, raid costs/stores/party/offer/outcome, arrivals, healing and losses. Rejected affordability/occupancy candidates are not issued as player commands. No budget, terrain, health, wave or entity fixtures are injected.

The pack includes `turnips`, `quiet-cellar`, `seed-13`, their neglected controls, three omitted-adaptation controls, and the equal-map near/rear `seed-0` pair. Main approaches are supported defenders, maintained traps, and territory/room investment. Paid midpoint adaptations are necessary for supported defenders on `quiet-cellar`, traps on `turnips`, and guards on `seed-13`. Pure frame-rate tests compare full results/events at 30/60/120 FPS and five-second frames.

[Build-pinned validation](../playtest-notes/2026-11-18-rumor-economy.md) records the completed checks. The original 23 transcripts must remain identical, and native browser replays must agree with the exact clean artifact. Browser automation is not human/device evidence. No phone or player is available this pass; [#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains separate. Public/Alice deployments remain deferred under [#15](https://github.com/utrost/Accidental-Overlord/issues/15).

Future player questions: Can the player predict an upgrade's drawback before choosing? Does reviewing the cellar help? Can they explain why healing stopped or why a late party became larger? Can they identify the failed defense from inspection and the result? Record assistance, observed duration and difficulty before asserting a 15–30-minute session, good balance or replay value. Goose, Priest, expansion/frontier mechanics, persistence and longer runs remain later epics in [#52](https://github.com/utrost/Accidental-Overlord/issues/52).
