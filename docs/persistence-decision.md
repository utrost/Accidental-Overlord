# Persistence decision

Reviewed 2026-11-22. Chapter 1 and Hold 20 remain save-free and directly selectable. Optional Rumor Economy now has versioned local dungeon checkpoints under the separately implemented [extended survival contract](rumor-economy.md). The [September greybox decision](history/2026-09-05-persistence-decision.md) records the earlier deferral and proposed mission-id-only progress; it does not describe current seeded-mode recovery.

## Current boundaries

- No account, mission unlock save, campaign economy, cloud service or automatic cross-browser synchronization is introduced. All seven original scenarios retain their disposable runs and reset behavior.
- Only Rumor Economy serializes its renderer-independent domain state. Schema `1` and content `rumor-economy-v4` include the seed/streams, board/entries, resources, entity IDs and budgets, committed party, choices/events, fixed contract, continuation/ordinance terms, bounded battle ledger/timeline, cosmetic Jan chains, paid gossip commitment, finite farm progress/ending and terminal/reward state. Playback speed/pause, role-reference navigation and page motion preference are not checkpoint fields.
- Checkpoints are written at stable preparation/aftermath/results boundaries, after accepted preparation changes and before WAVE. An interrupted raid returns to its saved preparation; combat-time changes after that checkpoint are discarded. Exact mid-combat resume is not implemented.
- Restoration validates the complete payload before replacing the run, then creates fresh clock, interaction and renderer state. Unsupported versions reject with recovery copy rather than silently migrate or reinterpret tuning.
- Browser-local storage retains a current and previous valid checkpoint. Quota/denial keeps stored valid progress and the latest valid in-memory export. Corrupt current data can fall back to the previous slot. Export/import, delete and new-run replacement are explicit controls with confirmation where data is replaced or removed.
- Save behavior belongs to the optional run, not the Phaser scene graph. `survivalCheckpoint.ts` owns the schema; `persistence/survivalStore.ts` owns storage access. Simulation rules never access browser storage or DOM.

[V3 decisions/recovery validation](playtest-notes/2026-11-19-cellar-decisions.md) records legal restoration, interruption, older-export preservation and full-state comparisons. [Preceding motion validation](playtest-notes/2026-11-19-motion-choice.md) records compatible v3 warm-browser upgrade/rollback. The [preceding v2 validation](playtest-notes/2026-11-18-extended-cellar.md) retains its own malformed/version rejection and injected storage-fault checks; it is not current-version proof. Human/device observations and public deployment remain separate outstanding work.

The [v4 additions](next-eight-improvements.md) reject older v3 exports for resume and preserve them for raw export; there is no migration. Construction sketches, selected occupants, tactical layer choices and quote tokens are transient interaction/controller state. The [November 22 record](playtest-notes/2026-11-22-next-eight.md) tracks current-source recovery evidence.
