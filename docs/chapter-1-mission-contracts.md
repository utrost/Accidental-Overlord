# Chapter 1 Mission Contracts — Root Cellar Accident

These contracts turn the product vision's Chapter 1 arc into small buildable mission targets. They are not final level scripts; they are the reference shape for implementation slices before adding mission breadth.

Chapter goal: teach the core loop in Jan Janssen's first public misunderstanding. Each mission should be short, mobile-readable, and focused on one primary lesson. New mechanics may appear in copy before they become buttons, but the player should not be asked to operate a tool before the mission has taught it.

## Root Cellar, Allegedly

- **Mission id:** `root-cellar-allegedly`
- **Status:** playable prologue
- **Target duration:** 5–8 minutes
- **Starting situation:** Jan has a tiny dug root cellar, a Turnip Box, enough Loot for a rat, and no official idea that this counts as dungeon infrastructure.
- **Unlocked / foregrounded actions:** Dig, Rat, Wave at start; Treasury, Lair, Guard Zone, Trap, Rearm, Door, and Seal unlock across the seven lessons.
- **Wave/event shape:** Seven staged tutorial waves using the existing Fighter, Thief, Scout, Door, and Inspector lesson plan.
- **Primary lesson:** The dungeon is the tower: place one defender, carve/extend routes, then start waves and observe whether the cellar shape works.
- **Win condition:** Survive the planned seven-wave prologue with the Turnip Box intact.
- **Loss/failure joke:** The Turnip Box is smashed by people who will later describe this as relic recovery rather than vegetable vandalism.
- **Non-goals:** Do not add mission selection complexity, save/load, physical Jan movement, or new hero roles here; this mission exists to stabilize the teaching arc.

## Visible Wealth Was A Mistake

- **Mission id:** `visible-wealth-was-a-mistake`
- **Status:** playable renderer-free greybox foundation
- **Target duration:** 10–14 minutes
- **Starting situation:** Jan has learned to survive basic trespass and now tries storing valuables near turnips because apparently chests are comforting.
- **Unlocked / foregrounded actions:** Treasury is foregrounded early; Dig, Rat, Wave remain available; Lair can appear late only if the level needs capacity contrast.
- **Wave/event shape:** Small Fighter probes escalate into Thieves once reachable Treasury value is visible, with at least one wave that tempts overbuilding wealth before enough defense exists.
- **Primary lesson:** Loot rooms help the economy but create pressure; visible wealth changes who comes and what they target.
- **Win condition:** Survive the planned theft incident while keeping at least one Treasury tile or enough Loot reserve to prove the economy loop.
- **Loss/failure joke:** The village concludes Jan's root cellar has “liquidity,” which is inaccurate, flattering, and bad.
- **Non-goals:** Do not introduce traps, inspectors, taxation, or broad room economies yet; keep the lesson about Treasury risk/reward and Thief routes.

## Suspicious Floor Technology

- **Mission id:** `suspicious-floor-technology`
- **Status:** playable Trap/Scout greybox
- **Target duration:** 10–16 minutes
- **Starting situation:** The Treasury incident made Jan rich enough to buy pointy boards. The cellar now has obvious flooring decisions and not enough shame.
- **Unlocked / foregrounded actions:** Spike Trap and Rearm are primary; Treasury remains available as bait; Scout appears as the specialist counter-pressure.
- **Wave/event shape:** Early Fighters demonstrate trap damage, then Scouts route toward armed traps to disarm evidence, with at least one safe-route vs trap-route layout question.
- **Primary lesson:** Traps are burst damage and routing tools, but they need placement, rearming, and protection from Scouts.
- **Win condition:** Survive the planned trap/scout waves with the Turnip Box intact and at least one trap having fired or been rearmed during the mission.
- **Loss/failure joke:** Jan's “floor improvements” are cited as either illegal carpentry, attempted hero composting, or both.
- **Non-goals:** Do not make Scouts a full investigation system yet; do not add new trap types or complex trap combos before Spike Trap readability is solid.

## Municipal Dungeon Rating

- **Mission id:** `municipal-dungeon-rating`
- **Status:** playable Inspector/evidence greybox
- **Target duration:** 10–16 minutes
- **Starting situation:** The cellar has traps, Guard Zones, defenders, and rumors. That means an Inspector can now be wrong with paperwork.
- **Unlocked / foregrounded actions:** Dig, Rat, Guard Zone, Spike Trap, and Wave. Inspector counterplay is evidence awareness plus route interception; Doors stay unavailable until Mission 5.
- **Wave/event shape:** Mixed low-pressure waves create reachable evidence, then Inspectors attempt to visit and escape with citations while other intruders distract defenders.
- **Primary lesson:** Some enemies do not need to destroy the Turnip Box to hurt the run; evidence and escape routes are strategic pressure.
- **Win condition:** Survive the inspection while preventing at least one major evidence escape, or keep Rumor under a mission-specific threshold after planned waves.
- **Loss/failure joke:** Jan receives a municipal dungeon rating despite submitting no application, business hours, or dungeon.
- **Non-goals:** Do not build full bureaucracy/tax systems yet; keep Inspector behavior readable as evidence + escape rather than a large civic simulation.

## Door With Aspirations

- **Mission id:** `door-with-aspirations`
- **Status:** playable Door delay-valve greybox
- **Target duration:** 10–16 minutes
- **Starting situation:** Jan installs a route-safe Door on a redundant corridor, immediately creating questions of access control, fire safety, and whether heroes can be delayed by rural optimism.
- **Unlocked / foregrounded actions:** Dig, Seal, Door, Guard Zone, Rat, and Wave. Route preview and placement warnings stay obvious; earlier room/trap systems stay out of this slice so Door timing is the lesson.
- **Wave/event shape:** Short waves compare ordinary Fighters who route around a closed Door with Thieves and veteran Fighters who can open it; the no-Door control proves raw route pressure is worse.
- **Primary lesson:** Doors and seals are route valves, not magic walls; the Turnip Box route must remain legal and readable. See [Door Lesson Decision](door-lesson-decision.md).
- **Win condition:** Survive planned breach waves while keeping a valid route and using at least one Door or seal to change path timing.
- **Loss/failure joke:** The Door achieves civic personhood before Jan achieves sleep, then fails to explain itself to a Fighter.
- **Non-goals:** Do not add lock/key systems, door ownership, or procedural breach teams yet; decide only the first readable Door rule.

## Known Nuisance

- **Mission id:** `known-nuisance`
- **Status:** playable Chapter 1 finale greybox
- **Target duration:** 14–20 minutes
- **Starting situation:** Jan is now a documented local problem. Everyone brings their own theory of what the cellar is, and every theory is armed or notarized.
- **Unlocked / foregrounded actions:** All Chapter 1 tools: Dig, Seal, Door, Rat, Guard Zone, Trap, Rearm, Treasury, Lair, Wave, and route/evidence inspection.
- **Wave/event shape:** Five finale waves mix Fighters, Thieves, Scouts, and Inspectors. The deterministic success recipe combines Treasury bait, route-safe Door delay, Spike Traps with maintenance, Lair-supported rats, and guarded evidence/exit routes.
- **Primary lesson:** A compact dungeon plan can balance greed, delay, damage, and evidence control; Jan can survive classification only by combining previous lessons.
- **Win condition:** Survive the finale waves with the Turnip Box intact and without letting the combined pressure spiral beyond the mission threshold.
- **Loss/failure joke:** The authorities upgrade Jan from “confused farmer” to “known nuisance,” which he considers libel with better stationery.
- **Non-goals:** Do not introduce Chapter 2 roles, rival overlords, save/load, or endless pacing; this is the culmination of Chapter 1 tools, not the start of survival mode.

## Implementation notes

- Keep every mission data-first: id, status, duration, starting situation, unlocked actions, wave/event shape, win/loss, and copy keys should be expressible without Phaser.
- Implement only one mission at a time. A locked contract may describe a future mechanic, but it should not imply that mechanic is already playable.
- Favor tiny maps and short incidents over large open-ended layouts until Chapter 1 proves that each lesson is readable on phone.
- If a mission requires a new system, first add the narrow renderer-free seam and a deterministic test, then wire the Phaser scene.
- Mission failures should teach one adjustment. If the failure explanation needs three paragraphs, the mission is doing too much.
