# Content Registry

Reviewed 2026-11-20. Content is JSON-compatible TypeScript data; renderer-independent simulation interprets it. [schema.ts](../src/content/schema.ts) owns the exact types. This is an internal registry, not an external mod loader or editor.

## Current modules

| Module | Data owned |
|---|---|
| [heroes.ts](../src/content/heroes.ts) | Fighter, Thief, Scout, Inspector and Priest base stats, objectives and ability identifiers |
| [creatures.ts](../src/content/creatures.ts) | Rat, Goblin Stabber, Fungus Tender and Angry Goose base stats, costs and role identifiers |
| [rooms.ts](../src/content/rooms.ts) | Treasury/Lair costs and base pressure/capacity effects |
| [traps.ts](../src/content/traps.ts) | Spike Trap cost, damage, use count, reset price and trigger identifier |
| [tiles.ts](../src/content/tiles.ts) | Rock, dug and Box terrain definitions |
| [balance.ts](../src/content/balance.ts) | Shared original-run constants, including spawn cadence and Box HP |
| [survivalUpgrades.ts](../src/content/survivalUpgrades.ts) | Nine optional run upgrade tradeoffs and bounded effect data |
| [survivalContracts.ts](../src/content/survivalContracts.ts) | Three short optional contracts and their authored constraints |

Five intruder kinds and four defender kinds exist in the registry. Mission wave plans and unlocks determine availability: Priest, Fungus and Goose are survival-only; Goblin recruitment is passive. Registry presence does not unlock a command. [Mission definitions](../src/simulation/missions.ts) and [scenario maps](../src/simulation/scenarioLayouts.ts) own their separate scenario data.

## Data, state and behavior

Definitions contain finite numbers, strings, booleans, arrays, plain objects and known behavior IDs. They contain no functions, random draws, Phaser/DOM objects or mutable run state. `assertJsonCompatibleContent` rejects nonfinite values and nonplain objects as well as unsupported values.

A definition describes a Rat's base HP; a run entity stores that particular Rat's current HP, tile and cooldowns. A hero objective ID selects behavior in simulation. `party-mend`, `spore-mend` and `territorial-honk` identify the optional support hooks; their finite budgets and reachability rules belong to [the survival rulebook](rumor-economy.md) and the corresponding simulation modules. Do not copy a shortened union type into documentation as a replacement for the schema.

[effectiveRules.ts](../src/simulation/effectiveRules.ts) applies run upgrades, contracts and optional pressure to shared cost/HP/capacity/damage/support queries. Preview, placement, combat, inspection and legal recipes must use those queries. Never mutate the base registry to implement a run upgrade or show unmodified base values as current effective values.

The historical trap field `usesPerWave` initializes use count; traps remain fired until paid rearming. It does not mean free wave-start resets. `affects: ['hero']` describes the current hero-entry targeting; it is not a generic targeting interpreter.

## Presentation boundary

Content presentation hints are plain data. [storybookAssets.json](../src/phaser/storybookAssets.json) owns painted frame/export metadata; native terrain/state drawings and interface code own their presentation lifecycles. No simulation module imports those assets or Phaser. [Art sources](art-sources/README.md) records originals, prompts and export hashes separately from gameplay tuning.

## Maintenance and validation

1. Add new kinds through the typed registries and their JSON-compatibility tests.
2. Add narrow simulation hooks for behavior, with deterministic legal command/preview tests.
3. Update effective-rule queries, availability and inspection together when adding modifiers.
4. Keep seed/content version changes explicit; incompatible checkpoints must reject without replacing the current run.
5. Verify role portraits/fallbacks, reset cleanup and actual unlocks in the browser when adding visible content.

Run `npm run check`. [Architecture](architecture.md), [development guidelines](development-guidelines.md) and [exact rules](current-mechanics-reference.md) describe the remaining contracts.
