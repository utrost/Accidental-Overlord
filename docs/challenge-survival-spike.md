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
  wavePlan: 'hold-20-escalation',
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

1. Add `challenge` or equivalent non-numbered chapter metadata to the mission registry.
2. Keep `hold-20` initially `planned` until a deterministic wave-plan contract exists.
3. RED-test the exact wave/milestone count before adding UI.
4. Reuse `createMissionWavePlan(...)`, title mission button descriptors, run-ending view models, and playtest report grouping.
5. Add deterministic success/control recipes before browser UI claims the challenge is playable.
6. Browser-smoke the selector density again if a challenge button appears on the title card.
7. Do not add save/resume inside this slice; if a 20-wave mode proves too long without saves, reopen the persistence decision first.

## Non-goals

- No daily seed or calendar rotation.
- No leaderboard, score upload, accounts, or cloud state.
- No meta-progression rewards or unlock currency.
- No save/resume, mid-wave snapshot, or Continue/New/Abandon UI.
- No procedural event deck or generated complaint letters yet.
- No 100-wave chronicle and no flat list of 100 manual waves.
- No new Chapter 2 enemy roster solely for this challenge.

## Consequences

- **Mission Implementation Roadmap Slice 25** can be marked as a design-spike slice once this document is linked and tested.
- The next implementation candidate should either be a fresh readability/dogfood pass across the six missions or a small `hold-20` registry placeholder slice, not an immediate full survival mode.
- If `hold-20` becomes playable later, it should generate its own mission-sectioned playtest report before any public release claim.
