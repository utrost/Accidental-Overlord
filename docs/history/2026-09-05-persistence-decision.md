# Persistence Decision

Date: 2026-09-05

## Decision

- **Decision:** defer save/progress persistence for Chapter 1 greybox builds.
- **Smallest safe form if revisited:** a versioned localStorage record containing only completed mission ids and a schema version.
- **Current mission-select behavior:** all implemented Chapter 1 missions remain selectable for playtest builds.
- **Explicit non-goals:** no saved dungeons, mid-wave resume, campaign economy, cloud accounts, or cross-device sync in the current prototype.

## Why this choice

Chapter 1 now exists as six playable greybox missions, but the product question is still readability, not retention. The start screen is currently a playtest selector: it lets a tester jump directly to the prologue, the focused Treasury/Trap/Inspector/Door lessons, or the Known Nuisance finale. Hiding later missions behind persistence would slow down QA before the missions have proven that they are understandable.

The current runs are also intentionally disposable. A reload, reset, or fresh deploy should be cheap and unsurprising while the mission contracts, wave tuning, title-card density, and guidance copy are still moving quickly. Persisting a half-built dungeon now would introduce migration, stale-save, and reset semantics before there is enough game worth preserving.

## Practical contract for the current build

- Chapter 1 implemented missions are selectable from the title card with no account, profile, or previous completion requirement.
- Reloading the browser starts from the normal title card and does not restore a previous dungeon.
- `RESET`/`C` remains a destructive no-save action guarded by a second activation during an in-progress run.
- Dogfood query parameters may continue to create deterministic staged runs for QA, but they are fixtures, not save files.
- Player-facing docs must describe the prototype as save-free until a persistence implementation slice lands.

## If persistence becomes worth adding

The first persistence implementation should be smaller than a full save system:

1. Add a renderer-free progress snapshot type with `schemaVersion` and `completedMissionIds` only.
2. Add a tiny localStorage adapter around one key, with corrupt/missing/unknown-version fallbacks.
3. Add optional completion marking at terminal mission success.
4. Keep all implemented missions selectable in development/test builds unless a separate progression UX decision changes that.
5. Add a visible `Clear progress` action only after progress exists, and guard it with confirmation.

Full dungeon state should wait for a later RunState snapshot seam. Mid-wave resume is especially deferred because it would need durable entities, timers, wave phase, opened Doors, trap states, active heroes, pathing targets, tutorial splash state, and UI mode restoration.

## Consequences

- **Slice 24 — Mission-select progression v1** should not add persistence by default. It should either keep the current all-implemented-missions selector honest, or add only non-persistent visual grouping/status if the title screen needs clarity.
- **Phase 7 / persistence work** remains a later product decision after fresh-player readability and Chapter 1 mission tuning are better understood.
- **Public/current docs** should prefer the phrase "save-free playtest selector" over "campaign progression" for the current build.

## Non-goals

- No saved dungeons or resume-after-reload.
- No mid-wave or wave-complete runtime snapshot.
- No campaign economy, meta-progression, unlock currency, or rewards track.
- No cloud accounts, backend persistence, cross-device sync, or leaderboards.
- No migration framework beyond the future minimal progress-key fallback described above.
