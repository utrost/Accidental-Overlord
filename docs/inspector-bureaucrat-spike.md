# Inspector/Bureaucrat Design Spike

Status: implemented as **Inspector v1** in the current greybox.

## Objective

The Inspector is a comic specialist who does not attack the Turnip Box directly. Their objective is to reach an evidence tile — any reachable built dungeon signal such as a Treasury, Lair, Guard Zone center, or Spike Trap tile — then leave with paperwork proving that the farmer's cellar is definitely, technically, a dungeon.

## Spawn condition

Current v1 trigger:

- Earliest wave: wave 4.
- Requires Rumor 12+.
- Requires at least one reachable evidence tile.
- Adds at most one Inspector to the planned wave composition and replaces one Fighter slot rather than increasing the total hero count.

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
- Compliance panic modifiers, fake permits, or decoy rooms remain future work until playtests show the current five-wave climax needs another counterplay layer.
