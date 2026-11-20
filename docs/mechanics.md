# Mechanics Direction

This is a design-direction document, not the exact implemented rulebook. Current implemented costs, resources, hero roles, trap rules, and placement restrictions live in [Current Mechanics Reference](current-mechanics-reference.md).

## Design thesis

The dungeon is the tower.

The player should win or lose mostly because of spatial and economic decisions made before combat, not because of twitch control during combat.

See [Current Mechanics Reference](current-mechanics-reference.md) for the exact rulebook currently implemented in the greybox prototype.

See [Economy and Combat Design](economy-and-combat.md) for the broader resource model, monster/trap costs, real-time phase structure, and lightweight combat rules.

## Player verbs

### Dig

- Carve rock into navigable dungeon tiles.
- Digging increases greed/noise/attention because the dungeon footprint grows.
- Current greybox: instant connected click-digging with Loot cost and Materials/Rumor output.
- Later: digging takes labor/time and may require imps/workers.

### Build

- Convert dug tiles into rooms.
- Rooms are spatial structures, not menu upgrades.
- Room shape/size/adjacency should matter.

### Attract

- Rooms attract creatures passively.
- Direct summoning is allowed but more expensive.
- Creature choice should feel like ecology, not just purchasing towers.

### Assign

- The player can station creatures in rooms or zones.
- No mid-combat micromanagement.
- Good assignment creates preparedness; bad assignment creates comic disaster.

### Endure

- Heroes enter with goals and pathfinding.
- The player watches the system resolve.
- Between waves, the player adapts the dungeon.

## Core resources

### Gold / Loot

The playable greybox calls this **Loot**. Longer-term design may present it as coins/gold/hero junk. It is used for some actions and should remain dangerous to hoard because visible wealth increases attention.

### Labor / Mana

Used for digging and construction pacing. The MVP can avoid this, but the real game likely needs a second resource to stop gold from doing everything.

### Greed / Attention

The most important pacing variable.

Greed should increase when the dungeon becomes more worth raiding:

- Stored gold
- Treasury size
- Defeated heroes
- Dungeon footprint
- Famous creatures
- Visible defenses

Greed should drive:

- Wave size
- Enemy tier
- Party composition
- Boss/inspection events
- Rumor text

## Spatial strategy levers

The game should reward these choices:

- Long paths buy time.
- Chokepoints increase defender efficiency.
- Wide halls reduce congestion but expose defenders.
- Room adjacency creates bonuses/risks.
- Guard posts create reliable defense but increase attention.
- Treasury placement is a lure and liability.
- Dead ends can waste hero time if heroes have imperfect knowledge.

## Rooms

### Turnip Box / Cellar Heart

Primary loss target and emotional center of the dungeon. Mechanically it behaves like the Heart: if heroes destroy or steal it, the run ends. Narratively, it is not an ancient relic or treasure chest; it is the farmer's original box of turnips, which everyone else has wildly misinterpreted as something important.

### Treasury

Stores loot and increases Rumor. In the greybox, Treasury is a buildable room overlay on dug tiles: each tile costs Materials and adds one base Rumor at wave start, while connected Treasury footprints of at least two tiles add a small extra vault pressure bonus. Tile focus now names the connected footprint as a single Treasury vault, counts its entrances, reports wave pressure, and shows current Loot at risk. It attracts thieves, making room position a lure/liability.

### Lair

Provides creature capacity and rest. In the greybox, each Lair tile costs Materials and increases rat capacity by one, and connected Lair footprints of at least two tiles add a small connected-burrow capacity bonus. Tile focus now names the footprint as a single Lair burrow, counts entrances, reports occupied/open beds, and explains total rat capacity. This is still a tile-overlay habitat, not a full room-rectangle editor.

### Guard Post / Guard Zone

Defines patrol/station territory. In the greybox, a Guard Zone is a single dug-tile marker that costs Materials, shows a radius, and gives nearby/stationed rats a home territory: they respond to heroes inside the radius, then return instead of chasing forever.

### Training Pit

Improves creature stats over time. Creates noisy attention.

### Hatchery / Food Room

Supports upkeep. Without food, creatures become unhappy or leave.

### Workshop

Unlocks traps and reinforced doors.

## Creature roles

### Swarm defender

Cheap, many bodies, good in chokepoints. Example: rats.

### Bruiser

Slow, high health, blocks corridors. Example: troll.

### Skirmisher

Fast response, low durability. Example: goblin stabber.

### Support

Heals, buffs, or repairs. Example: fungus shaman.

### Worker

Digs/builds/repairs instead of fighting well. Example: imp or farmhand who asks no questions.

## Hero roles

### Fighter

Default melee intruder. Current greybox adds one tiny morale rule: a wounded fighter that survives at very low HP can break and flee toward the entry, raising Rumor if they escape.

### Torchbearer / Scout

Improves path knowledge, reveals traps, speeds party decisions.

### Thief

Targets Treasury over the Turnip Box Heart, steals a small amount of Loot, switches objective to the entry, and raises Rumor if it escapes.

### Priest

Counters undead/demonic creatures and heals allies.

### Knight

Armored tank; slow but hard to kill.

### Bureaucrat / Inspector

Implemented comic specialist. Selectable missions use their authored teaching parties; later Known Nuisance/Hold 20 waves can also add the bounded high-Rumor Inspector visitor. The wave-4/Rumor-12 threshold belongs only to the lower-level freeform planner, not the mission selector. Inspectors path to reachable rooms, Spike Trap tiles, or Guard Zone centers, with a reachable Box fallback. Reaching evidence files a citation for immediate Rumor +1 and sends them escaping to the entry. If they escape, Rumor rises by another +2; see [current rules](current-mechanics-reference.md) and the [Inspector/Bureaucrat Design Spike](inspector-bureaucrat-spike.md).

## Combat model

Keep combat deterministic-ish and legible:

- Grid/tick based engagement.
- No physics projectile chaos for MVP.
- Small stat set: hp, damage, attack interval, armor, morale.
- Roles matter more than raw numbers.

## Morale

Morale is a high-potential mechanic, but not MVP-critical. The greybox now has exactly one scoped morale spike: badly hurt fighters flee rather than fighting to the last hit point. Do not expand this into meters, corpse fear, or monster morale until the seven-lesson prologue is readable.

Possible later rules:

- Heroes flee when isolated, injured, or seeing too many corpses.
- Fleeing heroes increase rumor severity if they escape.
- Monsters flee when unpaid, hungry, or unsupported.

## Prologue contract

The implemented seven-lesson prologue teaches one confused Fighter, digging/Materials, Thief/Treasury, Lair support, Trap/Scout, Door breach, and Inspector evidence. It ends in `run-won` when wave 7 is survived. Five focused/finale missions and Hold 20 now accompany it; their current contracts are in [Chapter 1 Mission Contracts](chapter-1-mission-contracts.md). The older [Five-Wave Scenario Contract](five-wave-scenario-contract.md) remains historical comparison data for the pre-prologue pressure curve. Bosses and elites remain deferred.

## MVP mechanics target

The current playtest phase should prove this loop:

1. Player starts with a legal route and digs adjacent extensions or redundant paths.
2. Player spends Loot and Materials on rats, rooms, and guard zones.
3. Hero party follows a path.
4. Rats fight autonomously within/around their stationed territory.
5. Hero death grants Loot and raises Rumor.
6. Later Known Nuisance/Hold 20 waves use bounded Rumor consequences; earlier teaching parties remain fixed.
7. Box destruction ends in `game-over`; surviving the selected mission's wave count ends in `run-won` (seven for the prologue, twenty for Hold 20).

Everything else is optional until that loop creates interesting choices.

## Optional mode — reviewed 2026-11-20

[Rumor Economy](rumor-economy.md) implements standard twelve-raid play, three short contracts (12/15/18), nine upgrade tradeoffs, finite Fungus/Goose support and Priest healing, authored expansion and announced events. Standard success offers ordinary or Restless continuation up to 240 raids with explicit retirement. Versioned local preparation checkpoints support resume/export/import; interrupted combat returns to preparation. Chapter 1 and Hold 20 remain save-free. Procedural maps, later chapters and permanent campaign progression remain future design. See the [current state](current-prototype.md) and [active roadmap](roadmap.md).
