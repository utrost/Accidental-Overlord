# Complete Loop Dogfood Notes — 2026-08-12

Target: `https://simiono.com/overlord/?v=f14323f`

Scope: solo dogfood/checklist substitute for unavailable external testers after the five-wave contract, run-ending state, title/start card, generated audio mute toggle, and low-poly entity silhouettes landed. This combines live browser smoke evidence with the deterministic playtest harness; it is not a full human feel test.

## Build

- URL: `https://simiono.com/overlord/?v=f14323f`
- Commit / build marker: `f14323f feat: add audio mute setting`
- Date: 2026-08-12
- Tester: Hermes solo dogfood
- Device / browser: Hermes browser session, desktop viewport
- Viewport: desktop browser session
- Audio on/off: title-card gesture unlocks generated audio; `M` toggled to mute during smoke; Audio off after mute smoke
- Live app script: `/overlord/assets/index-BPNimV8X.js`
- Console: No browser console errors observed on live load, title dismissal, `M` mute toggle, or HUD smoke.

## Run result

- Highest wave reached: 5 in deterministic staged-defense harness
- Result: won
- If lost, what destroyed or stole the Turnip Box? Not applicable for staged-defense baseline; comparison recipes still fail earlier.
- Final resources: staged-defense wave 5 ended with Loot 14 / Materials 2 / Rumor 47 / Turnip Box HP 20.
- Structures used: Rats, Lair, Guard-like staged rat screen via placement, Spike Traps; no early Treasury-heavy greed in the winning baseline.

## First confusion point

The complete-loop evidence still depends on a documented/staged recipe rather than obvious live discoverability. The biggest remaining unknown is whether a new tester can infer the wave-2 through wave-5 reinforcement pattern without reading the notes.

## Readability notes

- Title/start card: Live smoke still shows the title card as the first focused read; background HUD is hidden behind the modal.
- HUD/resource panel: After `SPACE`, HUD appears and the `M` toggle changes the audio status to `Audio:OFF` with banner confirmation.
- Tile/path/room readability: Deterministic reports show the staged route-depth/final-hold path can complete the five-wave loop; live visual smoke did not reveal overlay breakage.
- Hero/creature readability: Low-poly entity silhouettes remain visible in the live build from the previous smoke pass; no new overlap was introduced by the audio HUD text.
- Event aftermath messages: Harness still records escapes, trap triggers/disarms, and `run-won`; no new event-copy issue surfaced in this pass.
- Terminal win/loss card: `run-won` remains covered by deterministic tests and the staged-defense wave-5 report; not manually clicked through in live browser this pass.

## Balance notes

- Wave 1: First-wave recipe survives but lets three fighters escape, so it teaches survival more than clean defense.
- Wave 2: Staged defense survives with no Turnip Box damage but continued escapes/rumor growth.
- Wave 3: Scout pressure appears; staged defense survives with one scout disarm and several rat losses.
- Wave 4: Staged route-depth defense survives, but many heroes escape and Rumor climbs.
- Wave 5 / final hold: Staged defense reaches `run-won` with Turnip Box HP 20, but at high Rumor and with heavy rat losses.
- Did the run feel too generous, too punishing, or too opaque? Evidence says the tuned recipe is viable; likely opacity is the bigger risk than raw difficulty.

## Audio notes

- Helpful cues: Generated cue plumbing remains in place for dig, wave start, trap/disarm, steal, and endings.
- Annoying or too frequent cues: Unknown without a full human audio-on playthrough; the new `M` toggle is specifically there to contain this risk.
- Missing cue moments: No new cue request from this pass.
- Audio off after mute smoke: Pressing `M` after title dismissal showed `Audio:OFF` and the muted banner on live.

## Bugs or suspected bugs

```text
Severity: medium
Category: UX / onboarding
Where: complete five-wave loop
Steps: Start from the title card and try to survive without reading deterministic recipe notes.
Expected: A tester can infer roughly how to deepen defenses after waves 1-2.
Actual: Not proven yet; the winning path is still recipe-led.
Evidence: Staged-defense harness reaches run-won, while first-wave-only, trap-heavy, and treasury-heavy comparison recipes fail earlier.
```

No browser console errors observed in the live smoke portion.

## Deterministic harness evidence

| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Undefended baseline | 1 | F3 | game-over | 0 | 18 | 0 | 0 | 0 | 0 | 0 | heart-damaged×20 |
| First-wave recipe only | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| First-wave recipe only | 2 | F4 | wave-complete | 20 | 14 | 4 | 9 | 0 | 4 | 1 | hero-escaped×4 |
| First-wave recipe only | 3 | F5 | game-over | 0 | 20 | 4 | 13 | 2 | 0 | 2 | heart-damaged×21 |
| Staged defense | 1 | F3 | wave-complete | 20 | 13 | 3 | 5 | 0 | 3 | 0 | hero-escaped×3 |
| Staged defense | 2 | F4 | wave-complete | 20 | 8 | 2 | 13 | 0 | 4 | 1 | hero-escaped×4 |
| Staged defense | 3 | F4 S1 | wave-complete | 20 | 19 | 5 | 23 | 4 | 1 | 3 | hero-escaped×1, trap-disarmed×1 |
| Staged defense | 4 | F6 S1 | wave-complete | 20 | 16 | 5 | 32 | 1 | 6 | 5 | hero-escaped×6 |
| Staged defense | 5 | F7 S2 | run-won | 20 | 14 | 2 | 47 | 2 | 7 | 8 | hero-escaped×7, trap-triggered×3, trap-disarmed×1, run-won×1 |
| Trap-heavy baseline | 3 | F4 S1 | game-over | 0 | 16 | 6 | 18 | 2 | 1 | 2 | heart-damaged×20, hero-escaped×1, trap-disarmed×1 |
| Treasury-heavy baseline | 3 | F4 T2 | game-over | 0 | 17 | 5 | 27 | 2 | 2 | 2 | heart-damaged×20, hero-escaped×2 |

## One thing to fix before the next run

Turn the winning staged-defense route into clearer player-facing guidance or live-game hints. The loop is technically complete, but the next risk is that the successful defense pattern is too hidden unless the player reads the report.
