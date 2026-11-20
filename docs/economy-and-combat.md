# Economy and Combat Design

This is a broader design-direction document, not the exact current implementation. For the implemented rulebook, see [Current Mechanics Reference](current-mechanics-reference.md). The original scenarios implement Loot, Materials, Rumor, Lair-derived capacity, Treasury/Lair rooms, Guard Zones, traps, passive Rats/Goblins, four intruder roles, Doors/Seals, authored maps and optional lesson evaluation. The optional mode additionally implements the support, upgrades, contracts, expansion, pressure and checkpoint systems summarized below. Food, Labor, production chains, upkeep and proposed extra rooms in this design are not implemented.

## Design intent

Accidental Overlord should be an **architectural/economic defense game** first.

The player should mostly think:

> How do I shape this cellar so my weird little ecosystem survives the next group of idiots?

The game should not drift too early into deep crafting, survival automation, or tactical RPG micromanagement. Those directions are tempting, but the core promise is stronger and clearer: **the dungeon layout is the tower, and the system fights for you**.

## Core loop spine

1. Prepare the dungeon.
2. Spend limited resources on space, rooms, creatures, traps, and upkeep.
3. Heroes arrive with goals.
4. Defenders and traps resolve mostly autonomously.
5. Aftermath creates loot, salvage, food, damage, and rumor.
6. Rumor makes the next wave more dangerous.
7. The Turnip Box Heart must survive.

## Resource model

Use a small resource set with strong identities.

### Spendable resources

#### Loot / Coins

**Meaning:** coins, purses, weapons sold badly, hero junk with resale value.

**Sources:**

- Defeated heroes.
- Loot piles and Treasury rooms.
- Surviving waves.
- Occasionally hero rations/equipment converted after combat.

**Sinks:**

- Hiring or directly summoning creatures.
- Paying creature upkeep for intelligent monsters.
- Room upgrades.
- Emergency repairs or rush construction.
- Bribes, later.

**Design role:**

Loot is the flexible money resource. It is easy to understand, but dangerous to hoard because visible wealth increases Rumor.

Coins should be useful, but not emotionally central. The farmer still cares more about the original turnip box than wealth.

#### Materials

**Meaning:** stone, wood, scrap metal, broken shields, planks, bones, hinges, rope, junk.

**Sources:**

- Digging rock.
- Salvaging defeated hero equipment.
- Dismantling rooms or traps.
- Workshop processing.
- Special terrain deposits, later.

**Sinks:**

- Building rooms.
- Reinforcing walls and doors.
- Building traps.
- Repairing damage.
- Upgrading dungeon infrastructure.

**Design role:**

Materials keep construction grounded in the physical dungeon. Basic traps and structures should cost mostly Materials and Labor, not only coins.

#### Food

**Meaning:** turnips, mushrooms, hero rations, questionable stew, things rats should not eat but will.

**Sources:**

- Food room / fungus garden.
- Hero rations after combat.
- Farm supply, if represented abstractly.
- Certain creatures or rooms producing edible fungus/vermin.

**Sinks:**

- Monster upkeep.
- Healing/resting.
- Attracting beasts.
- Keeping morale stable.

**Design role:**

Food is the soft cap on creature count. It makes the dungeon feel inhabited without turning the game into a full farming sim.

### Capacity and pacing resources

#### Labor

**Meaning:** work capacity from the farmer, imps, goblins, rats dragging planks poorly, or hired help.

**Sources:**

- Base farmer labor.
- Worker creatures.
- Workshop/labor rooms.
- Better food or morale improving work speed.

**Sinks:**

- Digging.
- Construction.
- Repairs.
- Resetting traps.
- Hauling loot/materials, later.

**Design role:**

Labor is the pacing limiter. It allows actions to take time without adding many crafting ingredients.

For MVP, Labor can be hidden or simplified. It becomes important once construction, repairs, and trap resets need timing pressure.

#### Lair capacity

**Meaning:** how many creatures the dungeon can support physically.

**Sources:**

- Lair rooms.
- Creature-specific habitats.
- Upgrades or room adjacency bonuses.

**Sinks:**

- Creature population.

**Design role:**

Prevents endless monster stacking and makes room placement matter.

#### Storage capacity

**Meaning:** how much Loot, Materials, and Food can be held safely.

**Sources:**

- Treasury.
- Store room.
- Food room.
- Workshop storage.

**Sinks / risks:**

- Overflow wastes resources or increases Rumor.
- Larger storage attracts thieves and inspectors.

### Pressure resource

#### Rumor / Greed / Attention

**Meaning:** how much the outside world thinks the cellar is worth raiding.

**Sources:**

- Stored Loot.
- Dungeon footprint.
- Defeated heroes.
- Escaped heroes.
- Fancy rooms.
- Famous monsters.
- Obvious fortifications.
- The growing myth of the First Turnip.

**Sinks:**

None by default. Rumor is pressure, not currency.

Possible later reductions:

- Bribes.
- Scapegoats.
- Fake reports.
- Letting inspectors leave with boring conclusions.

**Effects:**

- Bigger waves.
- Stronger hero tiers.
- More specialized parties.
- Boss/inspection events.
- Narrative titles.
- Smarter pathing if scouts escape.

**Design role:**

Rumor is the wanted level. It makes success dangerous.

### Sacred non-resource

#### Turnip Box Heart

**Meaning:** the farmer's original box of turnips, absurdly mistaken for a relic, royal treasure, or forbidden artifact.

**Sources:**

None. It exists from the beginning.

**Sinks:**

None. It must not become spendable.

**Failure:**

If heroes destroy or steal the Turnip Box Heart, the run ends.

**Design role:**

The Turnip Box Heart is the emotional center and the main joke. Mechanically it is the Heart. Narratively it is just turnips.

## Resource sources and sinks

### Digging

Creates:

- Space.
- Materials.
- Occasionally discoveries.

Costs:

- Labor.
- Time.
- Possibly Food if workers are involved.

Risks:

- Larger footprint can increase Rumor.
- New routes may make pathing worse if the player creates shortcuts.

### Defeated heroes

Create:

- Loot.
- Materials/salvage.
- Food/rations.
- Rumor, especially if witnesses escape.

Risks:

- Bodies or dropped gear may attract attention.
- Strong heroes may damage rooms before dying.

### Rooms

Create or modify resource flow:

- **Turnip Box Heart:** loss target, not an economy room.
- **Treasury:** stores Loot, increases Rumor, attracts thieves.
- **Lair:** increases creature capacity and rest quality.
- **Food Room / Fungus Garden:** produces Food.
- **Workshop:** improves Materials efficiency and unlocks traps.
- **Guard Post:** improves defender response but makes the dungeon look organized, increasing Rumor.
- **Training Pit:** improves defenders but creates noise/Rumor.
- **Store Room:** increases Materials/Food capacity.

### Monsters

Consume:

- Food.
- Lair capacity.
- Sometimes Loot/Coins as pay.

Produce:

- Defense.
- Labor, if worker type.
- Rumor, if impressive or terrifying.

### Traps

Consume:

- Materials.
- Labor to build.
- Labor and/or Materials to reset.

Produce:

- Damage.
- Delay.
- Fear/morale effects.
- Salvage opportunities from victims.

## Monster acquisition

Use two acquisition models.

### Direct summon / hire

The player spends resources for immediate defenders.

Example:

```text
Hire Goblin Guard
Cost: 6 Loot
Upkeep: 1 Food per cycle
Requires: 1 Lair capacity
```

Direct hiring is simple, reliable, and expensive.

### Passive attraction

Creatures arrive if the dungeon provides the right conditions.

Example:

```text
Rats may arrive when:
- food scraps exist
- dug earth exists
- Rumor is low or medium
- Rat Nook or messy cellar conditions exist
```

Example:

```text
Troll may arrive when:
- large Lair exists
- Food production is stable
- stored Loot is high
- dungeon depth/footprint is sufficient
```

Passive attraction is cheaper but requires planning. It also makes creatures feel like inhabitants rather than tower purchases.

### MVP recommendation

- Start with direct rat placement using Loot.
- Add Lair capacity and Food upkeep later.
- Add passive attraction once room identity exists.

## Trap economy

Traps should cost mostly **Materials + Labor**, not mostly Loot.

### Example traps

#### Spike Pit

```text
Build cost: 4 Materials, 2 Labor
Reset cost: 1 Labor
Effect: damages first hero entering tile
Rumor: +1 if discovered or survived
```

#### Swinging Farm Rake

```text
Build cost: 2 Wood/Materials, 1 Scrap, 1 Labor
Reset cost: 1 Labor
Effect: low damage, high comedy, small morale hit
Reliability: questionable
```

#### Reinforced Door

```text
Build cost: 6 Materials, 3 Labor
Reset/repair: Materials if damaged
Effect: delays heroes, creates chokepoints
Rumor: increases if visible/scouted
```

#### Turnip Decoy Crate

```text
Build cost: 2 Wood, 1 Food, 1 Labor
Effect: may distract thieves/scouts
Risk: if discovered, Rumor increases because now everyone thinks decoys prove the real box matters
```

## Combat model

Combat should be lightweight, deterministic-ish, and legible.

The combat system should answer:

- Who blocks whom?
- How long does a hero survive in this layout?
- Does this monster survive?
- Does morale break?
- Was this chokepoint good?
- Did the player's layout matter?

It does not need full tabletop RPG complexity.

### Recommended stats

Each hero/creature has:

```text
HP
Damage
Attack interval
Armor
Morale
Speed
Role
Size / blocking
Target priority
```

### Simple damage formula

Start with deterministic damage:

```text
damage_taken = max(1, attacker_damage - defender_armor)
```

Avoid hit chance early. Misses can be hard to read and make layout outcomes feel random.

### Example defenders

#### Rat

```text
HP: 3
Damage: 1
Attack interval: fast
Armor: 0
Morale: fragile
Speed: fast
Role: swarm
Size: small
Upkeep: tiny Food
```

#### Goblin Guard

```text
HP: 8
Damage: 2
Attack interval: medium
Armor: 1
Morale: medium
Speed: medium
Role: skirmisher
Size: normal
Upkeep: Food + occasional Loot
```

#### Troll

```text
HP: 24
Damage: 5
Attack interval: slow
Armor: 2
Morale: stubborn
Speed: slow
Role: blocker/bruiser
Size: large
Upkeep: high Food
```

### Example heroes

#### Amateur Hero

```text
HP: 8
Damage: 2
Attack interval: medium
Armor: 0
Morale: shaky
Speed: medium
Goal: reach the Turnip Box Heart
```

#### Knight

```text
HP: 20
Damage: 4
Attack interval: slow
Armor: 3
Morale: high
Speed: slow
Goal: reach the Turnip Box Heart
```

## Morale

Morale can become one of the best story-generating systems.

### Hero morale drops when

- Injured.
- Party members die.
- Isolated.
- Surrounded.
- Finds too many monsters.
- Reaches the supposed relic and discovers turnips.
- Encounters something absurdly unfair.

### Hero morale rises when

- Party includes a priest, bard, or leader.
- Heroes outnumber defenders.
- Heroes damage the Turnip Box Heart.
- Heroes steal visible Loot.

### Monster morale drops when

- Hungry.
- Unpaid.
- Unsupported.
- Fighting alone.
- Lair destroyed.

### Design opportunity

Escaped heroes should increase Rumor. A hero who reaches the box and escapes after discovering it contains turnips may be even worse:

> The knight reached the sacred crate, opened it, saw turnips, panicked, and escaped. Rumor +8.

## Hero objectives

Not all heroes should target the same thing.

### Fighter

Goal: reach and damage the Turnip Box Heart.

### Thief

Goal: steal visible Loot, then escape.

### Scout / Torchbearer

Current Scout: disarm/map a reachable armed trap, then escape for Rumor. A direct improvement to future-wave intelligence is a design possibility, not an implemented escape effect.

### Priest

Current survival-only Priest: finite path-reachable party healing. Repelling monsters and sanctifying rooms remain design possibilities.

### Inspector

Goal: enter, document illegal cellar expansion, and escape. Low combat threat, high legal/Rumor threat.

### Bard

Goal: survive and escape with a better story than the truth. Extremely dangerous to Rumor.

## Turn structure

Use **real-time simulation with clear phases**, not pure turn-based combat.

### Preparation phase

Player can:

- Dig.
- Build.
- Assign creatures.
- Place traps.
- Review expected hero path.

### Incursion phase

Heroes enter. Creatures and traps resolve autonomously. Player watches the system, with minimal or no mid-wave micromanagement.

### Aftermath phase

Resolve:

- Loot.
- Salvage.
- Food/rations.
- Repairs.
- Creature injuries/upkeep.
- Rumor changes.
- Next threat preview.

### Why not pure turn-based?

Turn-based combat risks turning the game into a tactical RPG about individual actions. That weakens the central idea that dungeon architecture is the player's main weapon.

### Why not continuous full sim?

A continuous sim can become hard to read and hard to balance. Wave/phase boundaries preserve readability and give the player time to reason.

## RPG ruleset stance

Do not import a full open-source RPG ruleset for MVP.

### Why not full SRD-style rules?

Full tabletop systems bring baggage:

- Ability scores.
- Classes.
- Levels.
- Spell lists.
- Saving throws.
- Feats.
- Inventory loadouts.
- Complex action economy.

That complexity does not directly serve layout-first defense.

### What to borrow

Borrow concepts from lightweight RPGs:

- Clear roles.
- Small stat blocks.
- Morale.
- High lethality.
- Named enemy types.
- Consequences for survivors.

But implement a bespoke tiny combat model tuned for readability.

## Resource bloat guardrails

Do not add early:

- Iron, copper, silver, crystal, etc. as separate production chains.
- Deep recipe trees.
- Terraria-style crafting stations.
- Monster essence currencies.
- Weapon crafting as a main loop.
- Gear inventories per creature.

Possible later jokes/upgrades are fine, but they must not become the spine.

## MVP implementation order

Historical implementation order proposed early in the prototype:

1. Rename/label the Heart as Turnip Box in UI and docs.
2. Add starter scenario and path preview.
3. Split current Gold into early `Loot` naming.
4. Add Materials from digging.
5. Make traps cost Materials, not Loot.
6. Add Food as a visible but simple upkeep counter.
7. Add Lair capacity.
8. Add wave aftermath summary: Loot gained, Materials gained, Food gained/lost, Rumor gained.
9. Add one hero role that does not target the Turnip Box: Thief or Scout.
10. Add morale/flee for heroes.

Several of these items are now implemented in the greybox. For the exact current implementation, use [Current Mechanics Reference](current-mechanics-reference.md). For active future work, use [Roadmap](roadmap.md).

## Historical code candidates

These candidates are preserved as design history. They are no longer the active next-step recommendation.

### Candidate A: Resource labels only

Smallest change. Rename prototype UI from Gold/Greed/Heart to Loot/Rumor/Box while keeping the same internal variables.

### Candidate B: Materials from digging

Add a `materials` counter. Digging costs Loot or Labor later, but immediately grants Materials. This makes digging feel physical.

### Candidate C: Starter scenario plus path preview

Still the best playability improvement. It makes economy/combat decisions easier to evaluate on phone and desktop.

## Historical recommendation

This recommendation is preserved as design history. It is no longer active because the starter scenario, resource label pass, and Materials counter are already implemented in the greybox.

Original recommendation: do Candidate C first, then Candidate A/B:

1. Starter scenario + path preview.
2. Resource label pass: Loot/Rumor/Box.
3. Materials counter from digging.

This keeps the game testable before adding more systems.

## Optional mode — reviewed 2026-11-20

[Rumor Economy](rumor-economy.md) implements standard twelve-raid play, three short contracts (12/15/18), nine upgrade tradeoffs, finite Fungus/Goose support and Priest healing, authored expansion and announced events. Standard success offers ordinary or Restless continuation up to 240 raids with explicit retirement. Versioned local preparation checkpoints support resume/export/import; interrupted combat returns to preparation. Chapter 1 and Hold 20 remain save-free. Procedural maps, later chapters and permanent campaign progression remain future design. See the [current state](current-prototype.md) and [active roadmap](roadmap.md).
