# Micro-tutorial Live Dogfood — 2026-08-13

## Scope

- Target: `https://simiono.com/overlord/?dogfood=20260813-cdp2`
- Repo commit inspected locally: `d4cc4c81faf79aa416e5b01e1d92c38e28a6bfc9`
- Browser: headless Google Chrome via Chrome DevTools Protocol, desktop viewport `1280×720`; compact viewport `390×844` for first-run/layout smoke.
- Goal: play the live build from title through at least wave 3 and judge whether the post-wave guidance/micro-tutorial is visible, actionable, and not too noisy.

## Flow tested

1. Loaded the live `/overlord/` build with a cache-busting query.
2. Dismissed the title card with `SPACE`.
3. Applied the documented first-wave recipe:
   - `R`: rat at `(0,4)`
   - `D`: dig `(1,4)`, `(1,5)`
   - `G`: Guard Zone at `(1,4)`
   - `R`: rat at `(1,5)`
4. Started wave 1 and waited for `wave-complete`.
5. Applied the wave-2 depth recipe shown by the guidance:
   - `D`: dig `(1,6)`, `(2,6)`, `(2,7)`, `(2,8)`
   - `L`: Lair at `(2,6)`
   - `S`: Spike Traps at `(2,7)` and `(1,6)`
   - `R`: rat at `(2,6)`
   - `L`: Lair at `(2,8)`
6. Started wave 2 and waited for `wave-complete`.
7. Applied the wave-3 Scout prep:
   - `D`: dig `(3,8)`
   - `L`: Lair at `(3,8)`
   - `R`: rats at `(2,7)` and `(1,6)` where capacity allowed
8. Started wave 3 and waited for `wave-complete`.
9. Captured desktop screenshots at title, initial prep, recipe-prep, and after waves 1-3.
10. Captured compact screenshots at title and initial prep. A compact through-wave reproduction using coordinate automation was not reliable enough to treat as a gameplay result, but the initial compact layout was still useful for HUD/title fit.

## Positive checks

- Title card is readable and modal on both desktop and compact viewports. Background HUD/touch controls do not compete with the premise.
- Initial prep HUD stays lighter than later prep states; it shows the story intro and first action hint without the advanced risk/attraction/wave-preview block.
- The first-wave recipe was actionable through the live UI. After applying it, the HUD showed `L:12 M:2 R:2`, `G:1`, `Rats:2/2`, `Guarded:1`, and the banner confirmed: `Rat stationed for guard zone 1,5. It will respond inside that territory.`
- Wave 1 completed with the Turnip Box intact. The post-wave guidance was visible before the next wave and gave concrete steps: dig a side spur, build a Lair, add a Spike Trap before spending all Loot on rats, and preserve Materials for the Lair + Spike plan.
- Wave 2 completed with the Turnip Box intact. The guidance was visible before wave 3 and clearly introduced Scout counterplay: add/rearm Spike Traps, build Guard support near the trap approach, and add connected Lair space if rats cannot fit.
- Wave 3 completed with the Turnip Box intact. The guidance was visible before wave 4 and clearly shifted from side-room prep to route-screening: place sacrificial rats on the main approach, optionally add Guard territory, and watch fired-trap rearm cost.
- The player does have a next-action direction after each completed wave. The prompts are long, but they are concrete enough to follow without opening the dogfood report.

## First confusing moment

The first confusing moment is not a rules blocker but a visual/cognitive-load one: after wave 1 the HUD becomes a dense block of text. The useful `Hint:` and `Next prep:` copy is present and actionable, but it competes with `Prep:`, `Attraction:`, `Next wave:`, and `Bark:` lines in the same top-left panel.

This is manageable on desktop, but a real human tester could easily read the first two lines and miss the exact numbered actions. If we polish one prompt later, the highest-leverage change is probably not new content; it is presentation priority: keep the `Hint:` / `Next prep:` block visually first and consider shortening or moving secondary diagnostics after the numbered actions.

## Compact/mobile observations

- Compact title card fits and remains readable at `390×844`; no clipping or HUD bleed-through was visible.
- Compact initial prep after title dismissal shows the HUD, banner, map, and bottom touch controls. The HUD covers the upper-left part of the map but does not clip or overlap the touch controls.
- I did not record compact post-wave guidance as a pass/fail finding because coordinate-driven gameplay automation was not reliable enough on the compact viewport. The desktop post-wave screenshots already show the guidance text is long; compact should be manually checked on a real touch device before calling the prompt layout fully validated.

## Console findings

No JavaScript exceptions appeared during the dogfood pass.

The live build does emit 404 resource errors for prototype OGA assets because the Phaser preload paths are absolute `/assets/...` while the app is deployed under `/overlord/`:

```text
https://simiono.com/assets/oga/iso-parts/rocks01.png 404
https://simiono.com/assets/oga/iso-parts/mushroom01.png 404
https://simiono.com/assets/oga/cave-extras/hole01.png 404
https://simiono.com/assets/oga/iso-parts/boxes01.png 404
https://simiono.com/assets/oga/iso-parts/chest01.png 404
```

The game still renders because the procedural/low-poly fallback layer is present, but this is a real live-deploy bug and should be fixed before judging the OGA visual spike.

## Findings

### F1 — Live asset paths ignore the `/overlord/` base path

- Severity: Medium
- Category: Console / Visual asset loading
- Evidence: repeated live 404s for `/assets/oga/...`.
- Expected: assets should load from `/overlord/assets/oga/...` or via `import.meta.env.BASE_URL`.
- Actual: Phaser requests root-relative `/assets/oga/...`, which misses on `simiono.com`.
- Suggested next action: add a tiny asset-path helper for Phaser preload paths, update `src/main.ts`, run `npm run check`, deploy, and live-smoke that the 404s disappear.

### F2 — Desktop post-wave guidance is actionable but dense

- Severity: Low
- Category: UX / readability
- Evidence: after waves 1-3, `Hint:` and `Next prep:` are visible and useful but share one panel with diagnostics.
- Expected: the player sees the next two or three actions before deciding to press the next wave.
- Actual: the actions are visible and specific, but the panel is dense enough that secondary diagnostic lines compete with the guidance.
- Suggested next action: do not rewrite the prompt yet. First fix the asset-path console noise, then run one manual compact/touch pass. If the prompt still feels crowded, adjust presentation order/spacing through `hudView`/`microTutorialView` rather than adding a larger tutorial system.

## Prompt-fix decision

No prompt fix was made in this pass. The micro-tutorial prompts are long but not blocked: they were visible before pressing the next wave and gave enough concrete next actions to reach wave 3. The only obvious live blocker found is the non-prompt asset path issue.

## Suggested next slice

Fix the live OGA asset path 404s before another visual/readability pass. Then repeat a shorter manual compact/touch dogfood focused only on whether the post-wave `Hint:` / `Next prep:` text wraps acceptably after wave 1 and wave 2.
