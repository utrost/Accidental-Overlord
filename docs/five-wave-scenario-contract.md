# Five-Wave Scenario Contract

Status: historical pre-prologue five-wave design/fixture contract. It is superseded by the [current mission rules](current-mechanics-reference.md) and is not evidence for the November build.

This contract defines what a complete short run should feel like before title screens, ending screens, bosses, or richer art are added. It is backed by `src/simulation/fiveWaveContract.ts` and `src/simulation/fiveWaveContract.test.ts`.

## Wave arc

1. **Wave 1 — setup**
   - Rumor pressure: 0
   - Targets: no reachable Treasury, no reachable armed trap pressure
   - Expected plan: 3 fighters
   - Purpose: prove the starter corridor/rat/trap basics.

2. **Wave 2 — first thief pressure**
   - Rumor pressure: 5
   - Targets: 1 reachable Treasury
   - Expected plan: 5 heroes including a thief
   - Purpose: teach that visible wealth attracts a different objective.

3. **Wave 3 — combined specialist pressure**
   - Rumor pressure: 10
   - Targets: reachable Treasury plus reachable armed trap
   - Expected plan: 7 heroes including thief and scout pressure
   - Purpose: make the player defend treasure and trap information at the same time.

4. **Wave 4 — climax pressure**
   - Rumor pressure: 15
   - Targets: 2 reachable Treasury tiles and 1 reachable armed trap
   - Expected plan: 9 heroes with stronger specialist mix
   - Purpose: stress connected-room greed and trap counterplay.

5. **Wave 5 — final hold**
   - Rumor pressure: 20
   - Targets: 2 reachable Treasury tiles and 2 reachable armed traps
   - Expected plan: 10 heroes, the current max, with thief and scout pressure
   - Purpose: final proof that the dungeon can survive a short complete run.

## Elite/boss decision

Current decision: `defer-boss-until-late-wave-readability-is-proven`.

A boss or elite hero is tempting, but adding one before late-wave readability is proven would hide basic pacing and discoverability problems. The five-wave loop is now playable and Inspector v1 supplies a non-combat climax; keep the next decision focused on whether final-hold guidance and evidence counterplay are legible before adding a named elite.

## Done-before-ending criteria

Before Slice 17 adds run ending text, the repo should be able to answer:

- Can the wave planner produce the five-step pressure curve deterministically?
- Can a player see the next pressure before committing?
- Can the game distinguish losing the Turnip Box from surviving the final hold?
- Are future bosses/elites still explicitly deferred instead of implied as current behavior while Inspector v1 remains documented as current?
