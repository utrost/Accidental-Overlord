# Compact Prep-Risk Dogfood — 2026-08-13

## Scope

- Live baseline target: `https://simiono.com/overlord/?phonecheck=c3dc905`
- Local fix target: `http://127.0.0.1:4191/overlord/?compactprep=local`
- Live fix target: `https://simiono.com/overlord/?compactprep=live-20260813`
- Viewport: headless Chrome window `390×844`; actual browser canvas reported `500×757`, which triggers compact HUD.
- Input method: Chrome DevTools Protocol pointer clicks against the visible title button, bottom touch controls, and canvas tiles with touch emulation enabled. This is synthetic touch-control evidence, not a real thumb-reach test.
- Goal: decide whether the remaining compact `Prep:` sentence after wave 2 is still crowded enough to warrant one compact-only text trim.

## Flow tested

The same compact touch route from the previous pass was repeated through wave 2:

1. Started from the title card using the visible start button.
2. Used bottom controls for the first-wave recipe: `RAT`, `DIG`, `GUARD`, `RAT`, then `WAVE`.
3. Used bottom controls for wave-2 depth prep: `DIG`, `LAIR`, `TRAP`, `RAT`, `LAIR`, then `WAVE`.
4. Captured screenshots after wave 1 and after wave 2.

## Baseline finding

The compact/touch labels were correct after the previous slice:

- Initial prompt used `Tap RAT` and `Tap WAVE`.
- Wave-1 guidance used `Tap DIG`, `Tap LAIR`, and `Tap TRAP`.
- Wave-2 guidance used `Tap TRAP`, `Tap GUARD`, and `Tap LAIR`.
- The banner used `Tap WAVE for the next wave`.

The remaining crowding was the wave-2 compact prep-risk line. It still included the full desktop Lair-bed explanation:

```text
Lair beds: 1 occupied / 1 open — 0 guarded, 1 unguarded. Goblins prefer guarded open beds; rats use any open Lair.
```

That copy is useful on desktop, but in compact wave-complete it pushed the panel toward a wall of text during the Scout-prep moment.

## Fix applied

Added a renderer-free compact option to `createPrepRiskView(...)` and passed the existing compact flag from `createHudLines(...)`.

Desktop keeps the full Lair-bed explanation.

Compact uses a short Lair-bed summary instead:

```text
Lair: 1/2 beds used; 1 open, unguarded.
```

The tile labels are unchanged.

## Post-fix smoke

The local and live compact touch routes again reached wave 2 completion. Live smoke used `https://simiono.com/overlord/?compactprep=live-20260813` after deployment and reported `CONSOLE_ERRORS []`.

OCR on the wave-2 screenshot confirmed:

- `Tap TRAP`, `Tap GUARD`, and `Tap LAIR` remained visible.
- `Prep:` still includes Treasury/trap/Scout risk.
- The Lair copy now reads `Lair: 1/2 beds used; 1 open, unguarded.`
- The removed compact text no longer includes `Goblins prefer guarded open beds; rats use any open Lair`.

Local preview console only reported the known unrelated `/favicon.ico` 404; no game errors appeared.

## Decision

This was a small compact-only text-density fix, not a tutorial rewrite or mechanics change. It should be deployed and live-smoked with the same touch route before continuing into wave-3/4 route-screen guidance.
