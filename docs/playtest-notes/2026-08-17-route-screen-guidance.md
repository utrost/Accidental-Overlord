# Route-Screen Guidance Slice — 2026-08-17

## Scope

- Target behavior: post-wave guidance for the late staged route-screen and final-hold decisions.
- Repo commit before slice: `8f56ed7` (`feat: add contextual tile action hints`).
- Goal: make the existing wave-3/4 planning prompts use the same contextual `Tile actions:` language that the player now sees when inspecting tiles.

## Why this slice

The contextual tile-action prototype landed first. The next discoverability risk is that late-run guidance still described the route screen in abstract mode terms (`Press D/R/G`, `place rats on the approach`) while the live UI now exposes concrete tile-level affordances (`Tile actions: RAT`, `GUARD`, `REARM`, `LAIR`).

This slice keeps the mechanics unchanged and tightens the renderer-free guidance copy so the player can connect the Planning window to map inspection.

## Implemented guidance change

- Wave-3 / wave-4 prep now tells players to inspect the main Turnip route and use `Tile actions` to find `RAT`/`GUARD` approach spots.
- Wave-4 / final-hold prep now names `Tile actions: REARM` for fired traps and `LAIR` for connected Lair depth.
- Compact copy uses visible touch labels (`Tap INFO/PAN`, `Tap DIG`, `Tap RAT`, `Tap WAVE twice`) while desktop copy keeps keyboard labels.
- Follow-up launcher: `?dogfood=route-screen` and `?dogfood=final-hold` now skip the opening and start from tested staged wave-complete states so the phone pass can focus on late guidance.

## Tests

Renderer-free tests were tightened before implementation:

- `src/ui/microTutorialView.test.ts`
  - desktop wave-3 route-screen prompt now references `Tile actions` and `RAT/GUARD` spots;
  - desktop wave-4 final-hold prompt now references `Tile actions: REARM` and `LAIR`;
  - compact prompt now uses touch labels for the same route-screen/final-hold decisions.
- `src/ui/defenseGuidanceView.test.ts`
  - short `Hint:` lines now match the contextual action language.
- `src/simulation/dogfoodScenarios.test.ts`
  - explicit query parsing accepts only `route-screen` and `final-hold` dogfood IDs;
  - route-screen starts at `wave-complete` wave 3 with compact Planning-window `Tile actions` copy;
  - final-hold starts at `wave-complete` wave 4 with fired-trap `REARM` and final-hold copy.

## Verification

- RED focused tests failed first with the old copy still returned from `microTutorialView` and `defenseGuidanceView`.
- GREEN focused tests passed: `npm test -- src/ui/microTutorialView.test.ts src/ui/defenseGuidanceView.test.ts`.
- Full gate passed: `npm run check && git diff --check` (`51` Vitest files, `289` tests, production build asset `/overlord/assets/index-CKUngrqd.js`).
- Local browser smoke passed at `http://127.0.0.1:5190/overlord/?dogfood=route-screen` and `?dogfood=final-hold`: title card is skipped, wave-complete Planning window is visible, route-screen/final-hold prompts render with `Tile actions` copy, touch command tray remains visible, and the browser console reports no JavaScript errors.

## Expected dogfood focus

After this deploy, the next real-device pass should start around wave 3 and answer:

1. Does the Planning window make the player inspect the route instead of only reading text?
2. Are `Tile actions: RAT/GUARD`, `REARM`, and `LAIR` visible at the right moment?
3. Does `tap WAVE twice only after screen and traps are ready` prevent premature final-hold starts?
4. Does the Planning window plus banner feel like useful guidance, or too much text stacked over the field?

## Not changed

- No wave composition, stats, recipe coordinates, pathfinding, or combat rules changed.
- No new roles, bosses, saves, or art pass were added.
