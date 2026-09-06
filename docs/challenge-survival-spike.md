# Challenge / Survival Spike

Date: 2026-09-05

## Decision

- **Proposal:** `hold-20` is the first optional challenge shape.
- **Infrastructure rule:** reuse mission/scenario contracts; do not create a parallel survival run system.
- **Pacing rule:** no 100 manual button presses; use milestone screens every 5 waves if the mode grows longer.
- **Explicit deferrals:** no daily seed, leaderboard, meta-progression, save/resume, procedural event deck, or 100-wave chronicle in this slice.

## Why `hold-20` first

Chapter 1 now has six selectable greybox missions. The next optional mode should test whether players want a longer pressure curve after they understand the tools, but it must not hijack the product back into a flat endless prototype.

`hold-20` is deliberately plain: survive twenty waves in one cellar using the same known Chapter 1 mechanics. It is long enough to expose layout durability, repeated trap/door maintenance, and Rumor escalation without pretending the game has a campaign economy or procedural story deck yet.

Daily seeds, weird constraints, and a 100-wave chronicle are tempting, but each adds a second product question. The first question should be simpler: does a longer Chapter 1 ruleset stay readable and fun when it is treated as one mission-like challenge?

## Mission-shaped contract

The challenge should be represented as mission/scenario data, roughly:

```ts
{
  id: 'hold-20',
  chapter: 'challenge',
  title: 'Hold Twenty, Unfortunately',
  status: 'planned',
  targetDurationMinutes: { min: 20, max: 35 },
  startingLayout: 'chapter-one-finale-cellar',
  startingResources: { loot: 24, materials: 12, rumor: 14 },
  initialUnlockedActions: 'chapter-one-all-tools',
  wavePlan: 'hold-20-escalation', // tested contract exists; runtime remains gated while status is planned
  winCondition: 'survive-planned-waves',
  lossCondition: 'turnip-box-destroyed',
}
```

This means future code should extend the current mission registry and wave-plan adapter rather than adding a separate survival runner, separate title menu, or separate run lifecycle.

## Pacing shape

- Waves 1-5: recap Chapter 1 finale pressure with forgiving counts.
- Milestone 5: Jan receives a complaint that his cellar now has "hours".
- Waves 6-10: increase mixed-role pressure and force trap/door maintenance.
- Milestone 10: one short planning card; do not add a shop or campaign layer yet.
- Waves 11-15: emphasize Rumor consequences and evidence/escape pressure.
- Milestone 15: warn that the cellar has become administratively famous.
- Waves 16-20: finale-style mixed waves; no boss required for the first challenge.
- Milestone 20: terminal success card and deterministic run summary.

Milestones are important because a long mode without breaks becomes twenty repeated `WAVE` presses. The milestone cards should be short, skippable, and mission-aware.

## Player-facing contract

If implemented, the start screen should label the mode as optional and post-Chapter-1:

- `CHALLENGE: HOLD 20`
- `Optional longer cellar test — no saves yet`
- `Uses Chapter 1 tools; expects you to know Treasury, Traps, Doors, Guards, and paperwork.`

It should not imply persistence, unlock rewards, leaderboards, daily rotation, or campaign completion.

## Implementation guardrails for a later slice

1. `hold-20` is registered with `chapter: 'challenge'` metadata as a planned, non-playable mission-shaped record.
2. `hold-20` now has a deterministic wave/milestone contract, but remains `planned` until challenge readability/UI is explicitly exposed.
3. The exact wave/milestone count is tested before UI is added.
4. Playtest report grouping now includes real `hold-20` staged/control wave rows: the staged proof reaches the wave-15 milestone before failing on wave 16, while the neglected control fails immediately.
5. Reuse `createMissionWavePlan(...)`, title mission button descriptors, run-ending view models, and playtest report grouping.
6. Tune the wave-16 cliff before browser UI claims the challenge is playable.
7. Browser-smoke the selector density again if a challenge button appears on the title card.
8. Do not add save/resume inside this slice; if a 20-wave mode proves too long without saves, reopen the persistence decision first.

## Non-goals

- No daily seed or calendar rotation.
- No leaderboard, score upload, accounts, or cloud state.
- No meta-progression rewards or unlock currency.
- No save/resume, mid-wave snapshot, or Continue/New/Abandon UI.
- No procedural event deck or generated complaint letters yet.
- No 100-wave chronicle and no flat list of 100 manual waves.
- No new Chapter 2 enemy roster solely for this challenge.

## Consequences

- **Mission Implementation Roadmap Slice 25** is a landed design-spike slice, and `hold-20` now has a planned, non-playable registry placeholder.
- The `hold-20` deterministic wave/milestone contract is landed: exactly 20 waves, stage labels, milestone cards after waves 5/10/15/20, terminal wave-20 copy, and no boss.
- The staged proof now reaches the wave-15 milestone before failing on wave 16; the next implementation candidate is a challenge wave-16 tuning/readability slice, not a playable survival runtime yet.
- If `hold-20` becomes playable later, it should first prove wave-20 survival or deliberately document a shorter challenge envelope in its own mission-sectioned playtest report before any public release claim.
