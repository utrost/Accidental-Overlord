# Chapter 1 Readability Dogfood — 2026-09-05

## Target and build

- Target: local strict-port Vite preview at `http://127.0.0.1:5188/overlord/`.
- Build under test: local `main` after `44f49d8 docs: define hold-20 challenge shape`, with the in-progress readability note/test change applied.
- Browser/viewport: browser automation default desktop viewport, which currently triggers compact/touch UI because the height is under the game's compact threshold.
- Gate context: before the note existed, the docs contract test failed as RED with missing `docs/playtest-notes/2026-09-05-chapter-1-readability-dogfood.md`. Runtime smoke was then performed before writing this note.

## Mission selector smoke

- The title card loaded cleanly.
- Save-free selector copy was visible: `No saves. Jan's Turnip Box: still turnips.`
- All six Chapter 1 mission buttons were visible and readable:
  - `START PROLOGUE`
  - `START VISIBLE WEALTH`
  - `START SUSPICIOUS FLOOR`
  - `START MUNICIPAL RATING`
  - `START DOOR ASPIRATIONS`
  - `START KNOWN NUISANCE`
- No body/button overlap was visible.
- Bottom button spacing from the card edge looked safe.
- Console after the selector/mission smoke: no messages and no JavaScript errors.

## First-move readability by mission

- Root Cellar, Allegedly: starts in compact `DIG` with Loot/Materials/Rumor visible, a one-fighter next-wave bark, and only `DIG` in the build row. This is playable and uncluttered, but it does not visibly name Mission 1 after dismissal; the first active prompt is `Needs an undug rock tile.`
- Visible Wealth Was A Mistake: starts with Mission 2 named in the HUD and direct copy to tap `TRES`, then `MON/RAT`, then `WAVE`; `DIG` and `TRES` are visible in the build row.
- Suspicious Floor Technology: starts with Mission 3 named in the HUD and direct copy to tap `BUILD/TRAP`, then `MON/RAT`, then `WAVE`; `DIG` and `TRAP` are visible.
- Municipal Dungeon Rating: starts with Mission 4 named in the HUD and direct copy to use `BUILD/GUARD` or `BUILD/TRAP`, then `MON/RAT`; `DIG`, `TRAP`, and `GUARD` are visible.
- Door With Aspirations: starts with Mission 5 named in the HUD and direct copy to tap `BUILD/DOOR`, place it on a redundant corridor, and station rats nearby; `DIG`, `SEAL`, `DOOR`, and `GUARD` are visible.
- Known Nuisance: starts with Mission 6 named in the HUD and direct copy to combine `TRES`, `TRAP`, `DOOR`, `GUARD`, and `MON/RAT`; all Chapter 1 build chips are visible in the compact row.

## Findings

### Positive checks

- The six-mission selector is now visually stable in the tested compact-height viewport.
- Mission 2 through Mission 6 each name their mission and first lesson immediately after selection.
- Compact command chips match the mission lesson: early missions show fewer tools, later missions expose the relevant Chapter 1 set.
- No console errors appeared during the selector and first-state mission clicks.

### Readability concerns

- Mission 1 is the only selected start that does not visibly say `Mission 1: Root Cellar, Allegedly` after dismissal. The title card frames it, and the HUD is uncluttered, but a fresh tester might not connect the first active `DIG` prompt to the prologue mission identity.
- The compact HUD for Missions 4-6 is readable but dense. Mission 6 especially combines HUD tutorial text and the start banner at top-left; it fits in this viewport, but it should be checked on an actual phone before claiming fresh-player clarity.
- The `Build: choose an available action, then tap the map. More tools unlock after later lessons.` helper is still generic in later missions where all or most tools are already available. It is not wrong, but it could be more mission-aware.

## Suggested next slice

Add a tiny mission-start readability follow-up before `hold-20` implementation:

1. Make Mission 1's first active HUD/banner explicitly say `Mission 1: Root Cellar, Allegedly` and name the first `DIG`/`RAT` learning loop after title dismissal.
2. Consider a renderer-free compact helper variant for missions where no further tools unlock, so Mission 6 does not imply more lessons are still coming.
3. Re-smoke the six mission first states at phone size, with special attention to Mission 6's top-left text density.

Do not implement `hold-20` yet; the existing six-mission Chapter 1 path has one small first-state clarity gap worth fixing first.
