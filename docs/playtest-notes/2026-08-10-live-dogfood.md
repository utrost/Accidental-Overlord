# Live Dogfood Notes — 2026-08-10

Target: `https://simiono.com/overlord/?dogfood=2026-08-10`

Scope: solo dogfood substitute for unavailable external playtesters. Checked live load, title/start flow, first-wave start, console output, and a phone-sized title screenshot.

## Environment

- Desktop browser viewport: 1280×633 via Hermes browser session.
- Mobile screenshot viewport: 390×844 via headless Chrome.
- Live app script: `https://simiono.com/overlord/assets/index-CK4-DXqt.js`.
- Canvas present: desktop canvas client size 1280×633.
- Console: no JavaScript errors observed on load, title dismissal, or first wave start.

## Observed flow

1. Live page loaded with the expected title: `Accidental Overlord — Greybox`.
2. Title/start card was visible and readable.
3. First `SPACE` dismissed the title card and revealed the normal prep view.
4. The prep view clearly showed the starter route, Turnip Box, HUD, and bottom controls.
5. Second `SPACE` started wave 1; three fighter markers appeared on the entry path and the HUD showed `AO WAVE` plus `Threats: F:3`.

## Findings

### Low — HUD behind title card visually competes with the modal

- Category: UX / visual
- Where: title/start card, desktop and mobile.
- Expected: title card is the only strong first-read element.
- Actual: the underlying top-left HUD remains visible through the dim overlay. It is not interactive, but it creates visual noise behind the first-run explanation.
- Evidence: desktop and mobile screenshots both show HUD text behind the card.
- Suggested fix: increase overlay opacity or hide/dim the HUD layer more strongly while the title card is open.

### Low — Compact title card fits, but with little side margin

- Category: visual / compact layout
- Where: 390×844 mobile screenshot.
- Expected: title card feels comfortably framed on a phone-sized viewport.
- Actual: card is readable and not clipped, but it nearly spans the full width. Bottom controls are visible but small/dim under the modal.
- Suggested fix: keep the current layout acceptable for now; revisit if real-device taps feel cramped.

### Low — First prep HUD is dense for a brand-new player

- Category: UX / onboarding
- Where: after first `SPACE`, before wave 1.
- Expected: first action is clear enough without reading the docs.
- Actual: the mode message says “Dig, place rats, then press SPACE or WAVE,” which is good, but the top-left HUD presents many counters and lines at once. This is readable for us, but probably intimidating for a first tester.
- Suggested fix: if playtest confusion appears, consider a wave-0 compact HUD mode that suppresses advanced pressure/attraction lines until after the first wave.

## Positive checks

- No live asset loading failure.
- simiono.com root was not overwritten by the `/overlord/` app deploy.
- Title card blocks the first start as intended: first `SPACE` only dismisses the card, second `SPACE` starts wave 1.
- First wave actor labels are readable at desktop zoom.
- Low-poly tile facets do not hide the starter path in the checked views.

## Deterministic follow-up added

Added `src/simulation/playtestHarness.ts` and `src/simulation/playtestHarness.test.ts` to make solo tuning less subjective:

- undefended baseline: wave 1 is a bad-layout loss and emits `heart-damaged`;
- documented first-wave recipe: survives wave 1 with Turnip Box undamaged;
- staged-layout envelope: records wave summaries after the first recipe plus a post-wave defense upgrade.

## Next suggested slice

If we continue without external testers, the best next slice is probably one of:

1. **HUD first-run declutter** — hide advanced lines until wave 1 is survived.
2. **Playtest balance summary output** — make the harness produce a small Markdown/JSON wave table for several recipes.
3. **Low-poly entity silhouettes** — only if actor readability becomes the biggest visual issue.
