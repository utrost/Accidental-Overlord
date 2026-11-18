# Chapter 1 Mission Contracts — Root Cellar Accident

Current local contracts, reconciled 2026-11-18. All six incidents are implemented; the optional Hold 20 challenge reuses the same infrastructure. Survival is required completion; focused lesson mastery is visible optional evaluation. See [P2 decisions](p2-design-decisions.md), [exact rules](current-mechanics-reference.md), and the [active roadmap](roadmap.md).

Chapter goal: teach the core loop in Jan Janssen's first public misunderstanding. Each mission should be short, mobile-readable, and focused on one primary lesson. New mechanics may appear in copy before they become buttons, but the player should not be asked to operate a tool before the mission has taught it.

Duration ranges below are design targets, not measured fresh-player or physical-phone durations for this build. The [device/player study](chapter-1-device-study.md) is unperformed.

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
- **Status:** playable local mission
- **Target duration:** 10–14 minutes
- **Starting situation:** Jan has learned to survive basic trespass and now tries storing valuables near turnips because apparently chests are comforting.
- **Unlocked / foregrounded actions:** Treasury, Dig, Rat, and Wave. Other structures remain locked in this focused incident.
- **Wave/event shape:** Four authored teaching parties introduce Fighters and Thieves. Treasury availability changes objectives, not the fixed roster. The map contains a vault alcove.
- **Primary lesson:** Protect the Loot reserve and Thief escape routes. Treasury changes targets and adds room pressure; this focused lesson's roster stays fixed.
- **Win condition:** Survive four waves with the Box intact. Optional mastery: build Treasury and finish with at least the starting 20 Loot reserve.
- **Loss/failure joke:** The village concludes Jan's root cellar has “liquidity,” which is inaccurate, flattering, and bad.
- **Non-goals:** Do not introduce traps, inspectors, taxation, or broad room economies yet; keep the lesson about Treasury risk/reward and Thief routes.

## Suspicious Floor Technology

- **Mission id:** `suspicious-floor-technology`
- **Status:** playable local Trap/Scout mission
- **Target duration:** 10–16 minutes
- **Starting situation:** The Treasury incident made Jan rich enough to buy pointy boards. The cellar now has obvious flooring decisions and not enough shame.
- **Unlocked / foregrounded actions:** Dig, Rat, Spike Trap, Rearm, and Wave. Treasury is locked; Scouts provide specialist counter-pressure.
- **Wave/event shape:** Early Fighters demonstrate trap damage, then Scouts route toward armed traps to disarm evidence, with at least one safe-route vs trap-route layout question.
- **Primary lesson:** Traps are burst damage and routing tools, but they need placement, rearming, and protection from Scouts.
- **Win condition:** Survive four waves with the Box intact. Optional mastery: trigger a trap and pay to rearm a fired trap.
- **Loss/failure joke:** Jan's “floor improvements” are cited as either illegal carpentry, attempted hero composting, or both.
- **Non-goals:** Do not make Scouts a full investigation system yet; do not add new trap types or complex trap combos before Spike Trap readability is solid.

## Municipal Dungeon Rating

- **Mission id:** `municipal-dungeon-rating`
- **Status:** playable local Inspector/evidence mission
- **Target duration:** 10–16 minutes
- **Starting situation:** Jan has the tools and Materials to build traps, Guard Zones, and defenders, plus an existing reputation. Structures start unbuilt; player-created evidence gives the Inspector something to file.
- **Unlocked / foregrounded actions:** Dig, Rat, Guard Zone, Spike Trap, and Wave. Inspector counterplay is evidence awareness plus route interception; Doors stay unavailable until Mission 5.
- **Wave/event shape:** Mixed low-pressure parties include Inspectors who visit player-built reachable evidence and escape with citations while other intruders distract defenders. Without reachable evidence, they fall back to the Box.
- **Primary lesson:** Some enemies do not need to destroy the Turnip Box to hurt the run; evidence and escape routes are strategic pressure.
- **Win condition:** Survive four waves with the Box intact. Optional mastery: build evidence and intercept an Inspector before escape; preventing its citation also counts. There is no hidden Rumor victory threshold.
- **Loss/failure joke:** Jan receives a municipal dungeon rating despite submitting no application, business hours, or dungeon.
- **Non-goals:** Do not build full bureaucracy/tax systems yet; keep Inspector behavior readable as evidence + escape rather than a large civic simulation.

## Door With Aspirations

- **Mission id:** `door-with-aspirations`
- **Status:** playable local Door delay-valve mission
- **Target duration:** 10–16 minutes
- **Starting situation:** A redundant bypass is already dug, ready for Jan to install a route-safe Door. No Door starts built; placement creates questions of access control, fire safety, and rural optimism.
- **Unlocked / foregrounded actions:** Dig, Seal, Door, Guard Zone, Rat, and Wave. Route preview and placement warnings stay obvious; earlier room/trap systems stay out of this slice so Door timing is the lesson.
- **Wave/event shape:** Short waves compare ordinary Fighters who route around a closed Door with Thieves and veteran Fighters who can open it; the no-Door control demonstrates a failing weak defense, not an isolated measurement of Door benefit.
- **Primary lesson:** Doors and seals are route valves, not magic walls; the Turnip Box route must remain legal and readable. See [Door Lesson Decision](door-lesson-decision.md).
- **Win condition:** Survive four waves with the Box intact. Optional mastery: build a legal Door and observe a capable opener. The authored map starts with a redundant bypass.
- **Loss/failure joke:** The Door achieves civic personhood before Jan achieves sleep, then fails to explain itself to a Fighter.
- **Non-goals:** Do not add lock/key systems, door ownership, or procedural breach teams yet; decide only the first readable Door rule.

## Known Nuisance

- **Mission id:** `known-nuisance`
- **Status:** playable local Chapter 1 finale
- **Target duration:** 14–20 minutes
- **Starting situation:** Jan is now a documented local problem. Everyone brings their own theory of what the cellar is, and every theory is armed or notarized.
- **Unlocked / foregrounded actions:** All Chapter 1 tools: Dig, Seal, Door, Rat, Guard Zone, Trap, Rearm, Treasury, Lair, Wave, and route/evidence inspection.
- **Wave/event shape:** Five finale waves mix Fighters, Thieves, Scouts, and Inspectors. The deterministic success recipe combines Treasury bait, route-safe Door delay, Spike Traps with maintenance, Lair-supported rats, and guarded evidence/exit routes.
- **Primary lesson:** A compact dungeon plan can balance greed, delay, damage, and evidence control; Jan can survive classification only by combining previous lessons.
- **Win condition:** Survive five waves with the Box intact. Optional mastery: build Treasury, Lair, and Door, trigger a trap, and pay to rearm. From wave 3, effective Rumor 40 adds one Fighter; 80 with reachable evidence substitutes an Inspector in that extra slot. There is no additional hidden failure threshold.
- **Loss/failure joke:** The authorities upgrade Jan from “confused farmer” to “known nuisance,” which he considers libel with better stationery.
- **Non-goals:** Do not introduce Chapter 2 roles, rival overlords, save/load, or endless pacing; this is the culmination of Chapter 1 tools, not the start of survival mode.

## Implementation notes

- Keep every mission data-first: id, status, duration, starting situation, unlocked actions, wave/event shape, win/loss, and copy keys should be expressible without Phaser.
- All six incidents are currently playable. Future contract changes must explicitly distinguish implementation from intent and required completion from optional mastery.
- Each declared starting-layout key selects an actual distinct authored map. Phone/fresh-player lesson readability remains unverified this pass; [study #34](chapter-1-device-study.md).
- If a mission requires a new system, first add the narrow renderer-free seam and a deterministic test, then wire the Phaser scene.
- Mission failures should teach one adjustment. If the failure explanation needs three paragraphs, the mission is doing too much.

## Hold Twenty, Unfortunately

- **Mission id:** `hold-20`
- **Status:** playable optional challenge, no saves
- **Target duration:** 20–35 minutes is a design target, not a measured human result
- **Starting situation:** 24 Loot, 12 Materials, 14 Rumor, own maintenance-pocket layout
- **Unlocked / foregrounded actions:** all Chapter 1 tools
- **Wave/event shape:** 20 authored base parties; first five fixed, later bounded Rumor visitors; recaps after 5/10/15/20
- **Primary lesson:** replace defenders, rearm, and adapt the layout through repeated maintenance
- **Win condition:** survive 20 waves with the Box intact; no extra optional tool gate
- **Loss/failure joke:** Jan's maintained agricultural facility receives unsolicited public review
- **Non-goals:** persistence, leaderboard, daily seed, 100-wave mode, or a parallel survival engine

Duration ranges throughout this document remain design targets. Legal automated replays accelerate simulation and cannot validate session length or comprehension.
