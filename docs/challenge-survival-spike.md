# Challenge / Survival Spike

Status: the optional Hold 20 challenge is implemented locally. This document preserves its original proposal; current roster/pressure, recap maintenance, and evidence rules live in the [mechanics reference](current-mechanics-reference.md), [P2 decisions](p2-design-decisions.md), and [active roadmap](roadmap.md). Human duration and real-phone completion remain unverified this pass.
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

The following is the original proposal shape, retained as design history rather than the current TypeScript schema. The implemented challenge now uses its own `maintenance-cellar` map; duration remains an unverified design target. See [current mission contracts](chapter-1-mission-contracts.md).

```ts
{
  id: 'hold-20',
  chapter: 'challenge',
  title: 'Hold Twenty, Unfortunately',
  status: 'playable',
  targetDurationMinutes: { min: 20, max: 35 },
  startingLayout: 'chapter-one-finale-cellar',
  startingResources: { loot: 24, materials: 12, rumor: 14 },
  initialUnlockedActions: 'chapter-one-all-tools',
  wavePlan: 'hold-20-escalation', // tested contract exists; runtime uses Rumor Recap cards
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

Milestones are important because a long mode without breaks becomes twenty repeated `WAVE` presses. The milestone cards are now short **Rumor Recap** screens: each says what the world believes, what Jan thinks, and what maintenance problem comes next.

## Player-facing contract

If implemented, the start screen should label the mode as optional and post-Chapter-1:

- `CHALLENGE: HOLD 20`
- `Optional longer cellar test — no saves yet`
- `Uses Chapter 1 tools; expects you to know Treasury, Traps, Doors, Guards, and paperwork.`

It should not imply persistence, unlock rewards, leaderboards, daily rotation, or campaign completion.

## Implementation guardrails

1. `hold-20` is registered with `chapter: 'challenge'` metadata as a playable, explicitly optional mission-shaped Challenge record.
2. `hold-20` has a deterministic wave/milestone contract and is exposed only through the labeled `START HOLD 20` affordance.
3. The exact wave/milestone count is tested before UI is added.
4. Playtest report grouping now includes real `hold-20` staged/control wave rows: the staged proof reaches wave 20 with HP remaining, while the neglected control fails immediately.
5. Reuse `createMissionWavePlan(...)`, title mission button descriptors, run-ending view models, and playtest report grouping.
6. Keep the challenge save-free and separate from Chapter 1 progression until persistence is reopened intentionally.
7. Browser-smoke selector density whenever the challenge button or title-card copy changes.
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

- **Mission Implementation Roadmap Slice 25** is a landed design-spike slice, and `hold-20` has moved from placeholder/proof into a playable optional Challenge entry.
- The `hold-20` deterministic wave/milestone contract is landed: exactly 20 waves, stage labels, Rumor Recap cards after waves 5/10/15/20, terminal wave-20 copy, and no boss.
- The staged proof reaches wave 20 with HP remaining, and the runtime now exposes that same 20-wave envelope through selector and milestone presentation.
- Broader survival/chronicle systems remain deferred until real play feedback justifies them.
