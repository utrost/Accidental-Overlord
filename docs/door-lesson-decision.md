# Door Lesson Decision

Original decision: 2026-09-04. Historical rationale retained; the Door mission and route-safe edits are implemented. Use the [current rules](current-mechanics-reference.md) and [mission contracts](chapter-1-mission-contracts.md) for executable behavior.

## Decision

- **Decision:** Doors are delay valves, not specialist blockers or magic walls.
- **Mission placement:** Door teaching remains Mission 5 (`door-with-aspirations`); Mission 4 should teach Inspectors first.
- **First implementation rule:** closed Doors cost Materials, preserve a valid route, delay most early Fighters, and can be opened by Thieves or veteran Fighters.
- **Explicit deferrals:** no keys, locks, ownership, repair workers, breach squads, or reinforced-door upgrade trees yet.

## Why this choice

The current game is becoming mission-shaped rather than survival-first. Mission 3 just taught that visible trap danger invites a specialist response. The next clean chapter beat should be Inspector/evidence pressure, because it explains why rooms, traps, and guard zones now matter socially before adding another route-control tool.

Doors already have a useful small rule in the greybox: they sit on dug corridors, cost Materials, keep the Turnip Box route legal, block ordinary early Fighters, and become open when a Thief or wave-4+ Fighter reaches them. That is enough for a first readable lesson. Treating them as specialist-only blockers would overlap too much with Scout/Inspector role teaching; treating them as magic walls would break the route-as-tower premise.

## Practical contract

For the first Door-focused mission:

- Door placement must remain route-safe: the player cannot cut the only path to the Turnip Box.
- A closed Door should be understandable as time bought, not permanent safety.
- Heroes who can open a Door should create a visible `door-opened` event and leave the Door open for the rest of that wave.
- The lesson should ask the player to compare an open corridor, a sealed shortcut, and one delayed route valve.
- Door copy should stay comic but instructional: Jan built a rectangle with opinions; heroes can still make it someone else's problem.

## Consequences

- **Mission 4 — Municipal Dungeon Rating** should proceed before the Door mission and focus on Inspector/evidence/Rumor clarity.
- **Mission 5 — Door With Aspirations** can reuse existing Door/Seal mechanics instead of inventing locks.
- Future reinforced Doors or breach specialists are upgrades for later chapters, after the basic valve rule proves readable on mobile.

## Non-goals

- No lock/key inventory.
- No door ownership or permission system.
- No repair worker loop.
- No breach squad specialist yet.
- No reinforced-door tech tree in Chapter 1.
