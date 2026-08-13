# Compact Guidance Dogfood — 2026-08-13

## Scope

- Live baseline target: `https://simiono.com/overlord/?compactdogfood=04d6499`
- Local fix target: `http://127.0.0.1:4189/overlord/?compactfix=local`
- Viewport: headless Chrome window `390×844`; actual browser canvas reported `500×757`, which still triggers the compact HUD path.
- Input method: Chrome DevTools Protocol keyboard events plus canvas coordinate clicks. The tile mapping was validated by the first-recipe screenshot before continuing.
- Goal: verify whether the post-wave `Hint:` / `Next prep:` guidance is visible and usable in compact layout after wave 1 and wave 2.

## Flow tested

1. Dismissed the title card with `SPACE`.
2. Applied the first-wave recipe:
   - `R`: rat at `(0,4)`
   - `D`: dig `(1,4)`, `(1,5)`
   - `G`: Guard Zone at `(1,4)`
   - `R`: rat at `(1,5)`
3. Started wave 1 and waited for `wave-complete`.
4. Applied the wave-2 depth prep from the compact guidance:
   - `D`: dig `(1,6)`, `(2,6)`, `(2,7)`, `(2,8)`
   - `L`: Lair at `(2,6)`
   - `S`: Spike Traps at `(2,7)` and `(1,6)`
   - `R`: rat at `(2,6)`
   - `L`: Lair at `(2,8)`
5. Started wave 2 and waited for `wave-complete`.

## Baseline finding

The compact title and initial prep screens were readable. The touch buttons remained visible and usable at the bottom.

The post-wave guidance itself was visible and actionable, but the live baseline compact HUD was too dense after wave completion:

- After wave 1, `Hint:` and `Next prep:` were visible before starting wave 2, but they shared the same panel with `Prep:`, `Attraction:`, `Next wave:`, and `Bark:` diagnostics.
- After wave 2, the same issue was more obvious: Scout prep was readable, but `Attraction:` and `Bark:` pushed the panel into a long wall of text.
- The bottom touch buttons stayed visible, but the map lost too much vertical room during the planning moment.

No JavaScript errors appeared. The previous OGA 404s were gone after the asset-path fix. The only local-preview console noise during the fix smoke was a missing `favicon.ico`, which is unrelated to the game assets.

## Fix applied

Added a compact wave-complete HUD contract in `src/ui/hudView.test.ts`:

- compact `wave-complete` keeps `Hint:` / `Next prep:`
- keeps `Prep:` and `Next wave:`
- omits lower-priority `Attraction:` and `Bark:` diagnostics from the compact HUD during wave-complete only

Implemented the smallest renderer-free change in `src/ui/hudView.ts`: compact wave-complete diagnostics now include only prep risk and next-wave summary. Desktop HUD and compact non-wave-complete prep still keep the fuller diagnostics.

## Post-fix smoke

After the local fix, compact wave-complete HUDs were shorter:

- Wave 1 complete still shows the depth hint, three action steps, material warning, `Prep: no Treasury risk; no trap maintenance`, and `Next wave: 4 heroes — 4 fighters`.
- Wave 2 complete still shows the Scout hint, three action steps, trap/Scout/Lair-bed prep summary, and `Next wave: 6 heroes — 5 fighters, 1 scout`.
- `Attraction:` and `Bark:` no longer consume compact wave-complete space.
- Wave-complete banner remains visible below the HUD, and touch controls remain visible.

## Prompt-fix decision

A prompt content rewrite was not needed. The compact problem was presentation density, not bad instructions. The fix keeps the action prompts and removes two secondary diagnostic lines only for compact wave-complete planning.

## Suggested next slice

Deploy the compact HUD filter, live-smoke the cache-busted `/overlord/` build, and then repeat one short live compact pass through wave 2. If the HUD still feels crowded on a real phone, the next minimal slice should shorten the longest wave-2 prep-risk sentence rather than adding a full tutorial system.
