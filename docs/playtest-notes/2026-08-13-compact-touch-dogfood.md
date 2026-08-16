# Compact Touch Dogfood — 2026-08-13

## Scope

- Live baseline target: `https://simiono.com/overlord/?touchdogfood=1940f9b`
- Local fix target: `http://127.0.0.1:4190/overlord/?touchfix=local2`
- Live fix target: `https://simiono.com/overlord/?touchguidance=live-20260813`
- Viewport: headless Chrome window `390×844`; actual browser canvas reported `500×757`, which still triggers the compact HUD path.
- Input method: Chrome DevTools Protocol pointer clicks against the visible title button, bottom touch controls, and canvas tiles. Chrome touch emulation was enabled, but this is still synthetic-coordinate evidence rather than a real finger ergonomics test.
- Goal: verify whether a touch-only player can follow the compact first-run and post-wave guidance through wave 2 without keyboard-only prompts or the shared `ROOM` control getting in the way.

## Flow tested

1. Dismissed the title card by clicking the visible `START CELLAR DEFENSE` button.
2. Applied the first-wave recipe using bottom controls rather than keyboard shortcuts:
   - `RAT`: rat at `(0,4)`
   - `DIG`: dig `(1,4)`, `(1,5)`
   - `GUARD`: Guard Zone at `(1,4)`
   - `RAT`: rat at `(1,5)`
   - `WAVE`: start wave 1
3. Waited for wave 1 to complete.
4. Applied wave-2 depth prep using bottom controls:
   - `DIG`: dig `(1,6)`, `(2,6)`, `(2,7)`, `(2,8)`
   - `LAIR`: Lair at `(2,6)`
   - `TRAP`: Spike Traps at `(2,7)` and `(1,6)`
   - `RAT`: rat at `(2,6)`
   - `LAIR`: Lair at `(2,8)`
   - `WAVE`: start wave 2
5. Waited for wave 2 to complete.

## Baseline finding

The previous compact HUD density pass worked: after wave 1 and wave 2 the compact wave-complete panel no longer showed the lower-priority `Attraction:` or `Bark:` diagnostics.

Touch-specific issues remained:

- The compact first-run tutorial still said `Press R` and `SPACE starts the wave`, even though the user sees bottom touch buttons.
- Post-wave micro-tutorial steps still said `Press D`, `Press L`, `Press S`, and `Press G`.
- The old shared `ROOM` touch control made the wave-2 `Press L` instruction awkward on touch: the player had to know that `ROOM` cycles Treasury/Lair.
- The wave-complete banner still said `Press SPACE for the next wave` even while a visible `WAVE` button was present.

No game JavaScript errors appeared. Local preview still logs missing `/favicon.ico`; this is unrelated to game assets.

## Fix applied

Added renderer-free contracts and small view-model changes:

- Compact first-run tutorial now uses `Tap RAT` and `Tap WAVE` copy.
- Compact micro-tutorial steps now use `Tap DIG`, `Tap LAIR`, `Tap TRAP`, `Tap GUARD`, and `Tap RAT` labels.
- Bottom touch controls now expose `TRES` and `LAIR` as separate direct buttons instead of one cycling `ROOM` button.
- Compact banners translate `Press SPACE for the next wave` to `Tap WAVE for the next wave`.

Desktop keyboard copy remains unchanged.

## Post-fix smoke

The local and live compact touch routes reached wave 2 completion using only visible touch controls plus canvas tile taps. Live smoke used `https://simiono.com/overlord/?touchguidance=live-20260813` after deployment and reported `CONSOLE_ERRORS []`.

OCR/visual checks confirmed:

- Initial prompt: `Tap RAT ... Tap WAVE when ready.`
- Pre-command-tray bottom controls visible at the time of this pass: `DIG`, `RAT`, `TRAP`, `GUARD`, `TRES`, `LAIR`, `PAN`, `WAVE`, `RESET`. Current builds group those actions under the mobile command tray; see [Mobile Command Tray Dogfood](2026-08-16-mobile-command-tray.md).
- After wave 1: `Tap DIG`, `Tap LAIR`, `Tap TRAP`; banner says `Tap WAVE for the next wave.`
- After wave 2: `Tap TRAP`, `Tap GUARD`, `Tap LAIR`; banner says `Tap WAVE for the next wave.`
- The route survived wave 2; no game console errors were emitted.

## Remaining caveat

This is still a synthetic compact/touch smoke. It verifies copy, button visibility, and the touch-control path through wave 2, but real-device finger targeting should still be checked later before calling mobile ergonomics done.
