# Inspector/Bureaucrat Design Spike

Status: implemented as **Inspector v1** in the current greybox.

## Objective

The Inspector is a comic specialist who targets evidence when reachable and otherwise falls back to the Turnip Box. Their objective is to reach an evidence tile — any reachable built dungeon signal such as a Treasury, Lair, Guard Zone center, or Spike Trap tile — then leave with paperwork proving that the farmer's cellar is definitely, technically, a dungeon.

## Spawn condition

Selectable missions use authored base parties: the prologue introduces Inspectors in wave 7, Municipal Rating and the combined scenarios use their own teaching schedules. They do not depend on the old generic freeform threshold. From Known Nuisance wave 3 / Hold 20 wave 6, effective Rumor 80 plus reachable evidence changes the single extra pressure visitor from Fighter to Inspector. See [current rules](current-mechanics-reference.md).

The separate lower-level freeform planner can replace one Fighter slot at wave 4+, Rumor 12+, with reachable evidence. That is not the selectable mission spawn contract.

## Consequence

If the Inspector reaches evidence, they immediately file a citation, add Rumor +1, switch to escaping, and run back to the entry. If they escape:

- Rumor rises by another 2.
- The escape aftermath explicitly says the village now suspects zoning violations under the turnips.
- No Loot is stolen and no Materials are changed.

## Counterplay

The player counters Inspectors with already-readable systems:

- intercept them with guarded creatures;
- make their route pass through armed traps;
- avoid exposing high-value evidence routes without defenses;
- use `SEAL` and route shaping to keep redundant evidence branches less attractive when possible.

## Implementation notes

- Content lives in `src/content/heroes.ts` with objective `evidence` and ability `inspect-evidence`.
- Evidence targeting lives in `src/simulation/objectives.ts`.
- Wave pressure counts reachable evidence through `src/simulation/waveTargetPressure.ts`.
- Inspector inspect/escape resolution lives in `src/simulation/updateSimulation.ts` and emits `evidence-inspected` with citation Rumor +1, plus the existing `hero-escaped` aftermath if the Inspector reaches the entry.
- UI role label is `I`; next-wave preview includes Inspector count/reason/bark.

## Deferred follow-ups

- Bureaucrat naming/skin remains flavor-only; the implemented role is called Inspector.
- Compliance panic modifiers, fake permits, or decoy rooms remain future work until playtests show the current mission/challenge playtests needs another counterplay layer.
