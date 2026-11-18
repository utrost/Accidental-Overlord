# Content Registry

Heroes, creatures, rooms, traps, terrain, and global balance values are defined in JSON-compatible TypeScript records; renderer-independent simulation interprets those records. Reviewed 2026-11-18. The authoritative types are [schema.ts](../src/content/schema.ts); examples below explain the boundary rather than replacing that source.

This is not a full modding system yet. The goal is to prevent hardcoded-special-case growth while keeping TypeScript refactors fast and safe.

## Design rule

Content definitions describe **what exists**. Simulation code decides **what happens**.

Content files may contain:

- strings
- numbers
- booleans
- arrays
- plain objects
- ids that point to known behavior hooks

Content files must not contain:

- functions
- Phaser objects
- DOM/window access
- mutable runtime state
- random values

## Three layers

### 1. Static content data

Examples:

- hero HP
- creature attack damage
- movement rate
- trap trigger id
- room material cost
- tile passability
- sprite/color presentation hints

### 2. Runtime simulation state

Examples:

- this thief currently has 2 HP
- this rat is standing at row/col
- this trap already fired this wave
- this thief stole 3 Loot and is escaping

### 3. Behavior code

Examples:

- objective `turnip-box` paths to the Turnip Box
- objective `treasury` paths to a Treasury tile
- ability `steal-loot` subtracts Loot and switches objective to `escape`
- trap trigger `hero-enters-tile` fires on movement events

## Content modules for v0

Use TypeScript modules containing JSON-shaped objects first. They can later be copied to actual `.json` files if external editing/modding becomes useful.

```text
src/content/
  schema.ts      # reusable definition types and JSON compatibility helper
  heroes.ts      # fighter, thief, scout, inspector
  creatures.ts   # rat, goblin
  rooms.ts       # treasury, lair
  traps.ts       # spike-trap
  tiles.ts       # rock, dug, heart
  balance.ts     # only global run/wave constants
```

## v0 schema shape

### Shared shapes

```ts
type ResourceCost = {
  loot?: number;
  materials?: number;
};

type PresentationDefinition = {
  color: number;
  strokeColor?: number;
  assetKey?: string;
};
```

### Hero definitions

```ts
type HeroDefinition = {
  id: string;
  label: string;
  hp: number;
  hpPerWave: number;
  moveRate: number;
  attackDamage: number;
  attackInterval: number;
  objective: 'turnip-box' | 'treasury' | 'trap' | 'evidence' | 'escape';
  abilities: Array<'melee-attack' | 'steal-loot' | 'disarm-trap' | 'inspect-evidence' | 'escape'>;
  stealLoot?: number;
  escapeRumor?: number;
  moraleFleeHp?: number;
  presentation: PresentationDefinition;
};
```

### Creature definitions

```ts
type CreatureDefinition = {
  id: string;
  label: string;
  hp: number;
  cost: ResourceCost;
  damage: number;
  moveCooldown: number;
  attackCooldown: number;
  role: 'swarm-defender' | 'guard-skirmisher';
  abilities: Array<'swarm-bite' | 'guard-ambush'>;
  abilityTuning?: {
    swarmBite?: { damageBonus: number; label: string };
    guardAmbush?: { damageBonus: number; label: string };
  };
  presentation: PresentationDefinition;
};
```

### Room definitions

```ts
type RoomDefinition = {
  id: string;
  label: string;
  materialCost: number;
  effects: {
    waveRumor?: number;
    ratCapacity?: number;
  };
  presentation: PresentationDefinition;
};
```

### Trap definitions

```ts
type TrapDefinition = {
  id: string;
  label: string;
  materialCost: number;
  trigger: 'hero-enters-tile';
  damage: number;
  usesPerWave: number;
  resetCost?: ResourceCost;
  affects: string[];
  presentation: PresentationDefinition;
};
```

Current Spike Trap data uses `affects: ['hero']` as descriptive targeting data. The current simulation hook still applies `hero-enters-tile` traps to any hero entering the tile; future trap logic should either interpret `affects` explicitly or remove the field if generic hero traps remain enough.

### Tile definitions

```ts
type TileDefinition = {
  id: string;
  label: string;
  passable: boolean;
  diggable: boolean;
  objective?: 'turnip-box' | 'treasury' | 'trap' | 'evidence' | 'escape';
  presentation: PresentationDefinition;
};
```

## Validation expectations

Tests should prove:

1. Every content registry is JSON-compatible.
2. Every hero kind used in wave composition has a definition.
3. Every creature kind used in simulation has a definition.
4. Every room kind used in placement has a definition.
5. Fighter/Thief/Scout/Inspector/Rat/Goblin behavior reads from definitions.
6. Spike Trap v0 is defined as content data and interpreted by simulation trigger code, not scattered inline constants.

## Maintenance policy

The first registry migration is complete for current heroes, creatures, rooms, tiles, traps, and global balance values. Keep the registry boundary stable as content grows:

1. Add new heroes, creatures, rooms, tiles, and traps through `src/content/*` definitions first.
2. Keep registry objects JSON-compatible and free of runtime state or behavior functions.
3. Keep `balance.ts` for globals only: initial resources, Turnip Box HP, wave spawn interval, and max heroes.
4. Add narrow simulation behavior hooks for new objectives, abilities, and trap triggers instead of scattering inline constants across `src/main.ts`.
5. Extend JSON-compatibility and behavior tests whenever a registry gains a new kind or field.

Do not block the prototype on a full schema validator or editor. TypeScript plus JSON-compatibility tests are enough for now.
