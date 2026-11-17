# Browser Smoke Checklist

Use this manual checklist after `npm run check` for UI/readability slices. The goal is not exhaustive QA; it is the shared browser gate that catches broken clicking, focus text, compact controls, HUD overlap, and console errors before a slice is called done.

## Scope

Run this when a change touches Phaser rendering, HUD text, input handling, controls, placement previews, camera/zoom behavior, or player-facing documentation that claims something can be verified in the browser.

Repeated P1 regressions now have a focused native Firefox WebDriver runner: see [Local Release Testing](local-release-testing.md). Run it against the built local artifact, including the generated challenge transcript. Keep this manual checklist for visual review and real-device evidence that headless automation does not establish.

## Before you start

- [ ] Run `npm run check` and keep the output for the slice note.
- [ ] Know whether you are checking local preview, Alice preview, or both.
- [ ] Open browser developer tools before the first interaction so console errors are not missed.
- [ ] Start from a clean page load and use confirmed `C` or `RESET` if a prior run left state behind.

## Local preview

- [ ] Start the local dev server with `npm run dev`.
- [ ] Open `http://localhost:5173/overlord/`.
- [ ] Confirm the title/start card is visible and readable before play, including all six Chapter 1 missions, the Hold 20 challenge, and the build marker. Scroll short cards and confirm every action remains reachable.
- [ ] Dismiss the title/start card with the button or `SPACE`; confirm the canvas, compact/status HUD, resource panel, mode text, and wave controls are visible without obvious overlap or repeated `Intro:`/first-rat tutorial paragraphs.
- [ ] Keep the browser console open for the whole smoke pass.

## Alice preview

- [ ] Deploy when the slice affects playability/UI: `./scripts/deploy-alice-tailscale.sh`.
- [ ] Check the service responds: `curl -I --max-time 10 http://100.123.149.120:5174/overlord/`.
- [ ] Open `http://100.123.149.120:5174/overlord/`.
- [ ] Repeat the same interaction pass used locally and note any difference from local behavior.

## Desktop keyboard

Select **Known Nuisance** for all-tools checks. Separately confirm a fresh prologue exposes only Dig/Rat/Wave and rejects locked construction, including during an active lesson.

- [ ] Press `D` and verify Dig mode is selected.
- [ ] Press `R` and verify Rat mode is selected.
- [ ] Press `S` and verify Spike Trap mode is selected.
- [ ] Press `G` and verify Guard Zone mode is selected.
- [ ] Press `T` and verify Treasury mode is selected.
- [ ] Press `L` and verify Lair mode is selected.
- [ ] Press `P` and verify Pan mode is selected.
- [ ] On a fresh page, press `SPACE` once and verify it dismisses the title card without immediately starting wave 1.
- [ ] Press `SPACE` again from prep and verify it shows the `Start the next wave? Press SPACE again to confirm.` prompt without spawning heroes.
- [ ] Press `SPACE` a third time and verify the mission-appropriate introduction appears when needed; acknowledge it to start the wave. A modal acknowledgement must not also trigger an extra canvas action.
- [ ] Press `H` only for quick testing when needed and verify a single hero appears.
- [ ] Press `C` once and verify it shows the `Discard this run? Press C again to confirm.` prompt without restarting.
- [ ] Change mode, then press `C` again and verify the prompt appears again instead of restarting from the cancelled confirmation.
- [ ] Press `C` twice in a row and verify the run resets to a playable starter state.
- [ ] Use `+`, `-`, and the mouse wheel and verify zoom does not hide essential HUD text.

## Pointer hover and focus

- [ ] Hover the Turnip Box, open dug corridor, rock, a room tile, a Guard Zone, a rat, and a trap when present.
- [ ] Confirm focus text names the tile/object and gives useful current-state detail.
- [ ] Confirm selected-action preview text changes with the current mode before clicking.
- [ ] Confirm route/danger/territory overlays remain readable and do not cover the core HUD.
- [ ] Confirm the new shaded tile facets do not make rock/dug/Turnip Box/path dots ambiguous.

## Click and drag digging

- [ ] Select `D` / `DIG`.
- [ ] Click a connected rock tile next to the starter corridor and verify it digs, spends Loot, and grants Materials.
- [ ] Drag across adjacent connected rock tiles and verify repeated digging works without needing separate mode changes.
- [ ] Attempt an invalid disconnected dig and verify the failure message is understandable.
- [ ] Verify pan dragging still works in `P` / `PAN` mode and does not accidentally dig.

## Mode changes

- [ ] Build or attempt each current placement mode at least once: rat, Spike Trap, Guard Zone, Treasury, and Lair.
- [ ] Verify successful placements update resources and HUD counters.
- [ ] Verify an invalid placement shows a specific reason, not a silent failure.
- [ ] Start a wave and confirm placement controls no longer mutate the map in ways they should not during active combat.
- [ ] If the run reaches `run-won` or `game-over`, confirm the terminal restart card appears and map clicks no longer change the cellar.
- [ ] Use reset and confirm the previous mode/state does not leave stale overlays behind.

## Compact controls and touch

Use mobile emulation or a narrow browser viewport if no physical phone is available.

- [ ] Confirm compact command tray tabs are visible and tappable: `BUILD`, `MON`, `INFO`, `WAVE`, and `RESET`.
- [ ] Tap `BUILD` and verify the submenu shows currently unlocked actions. Known Nuisance includes `DIG`, `SEAL`, `DOOR`, `TRAP`, `GUARD`, `TRES`, and `LAIR`; the fresh prologue must not show its locked tools.
- [ ] Tap `MON` and verify the submenu shows `RAT`; tap `INFO` and verify the submenu shows `PAN`.
- [ ] From `BUILD`, tap `TRES` and `LAIR` separately and verify each selects the matching room mode clearly.
- [ ] Tap `WAVE` once and verify it asks `Start the next wave? Tap WAVE again to confirm.` without spawning heroes or adding route-failure Rumor.
- [ ] Tap `WAVE` again and acknowledge the selected mission’s introduction when present. Verify the actual spawned roles match the preview.
- [ ] Tap `RESET` once and verify it asks `Discard this run? Tap RESET again to confirm.` without restarting; tap a different category and verify the pending reset confirmation is cancelled.
- [ ] Tap `RESET` twice in a row and verify the run restarts.
- [ ] After a wave completes in compact view, verify the top HUD stays short and the longer `Hint:` / `Next prep:` / `Prep:` / `Next wave:` planning text appears in a separate `Planning window` dialogue below the aftermath banner.
- [ ] Tap the `Planning window` and verify it collapses to `Planning hidden — tap to show`, revealing more of the play field without spending Loot or Materials or changing a map tile; tap the handle and verify the full plan returns. Short landscape view opens the full plan in a scrollable card.
- [ ] Tap a tile in each selected mode and verify it follows the same rules as desktop clicks.
- [ ] Focus/tap adjacent rock and verify the banner includes `Tile actions: DIG`; focus/tap an affordable redundant dug corridor and verify only currently valid actions are proposed (for example `SEAL · TRAP · GUARD · TRES · LAIR · RAT`).
- [ ] Focus/tap an existing room or armed trap and verify the banner proposes `INSPECT` instead of duplicate build buttons; focus/tap a fired trap and verify `REARM` appears when affordable.
- [ ] Drag in `PAN` mode and verify the map moves instead of placing/digging.
- [ ] Pinch or emulate zoom if available and verify essential HUD/controls remain usable.
- [ ] Confirm the title card and terminal restart card remain readable in the compact viewport, and that the initial compact HUD after dismissal does not repeat the long opening intro/tutorial text.

## Resize, reset, and challenge maintenance

- [ ] Check 320×568, 390×844, 844×390, and 1440×900. Resize a running scene across portrait/landscape and compact/desktop boundaries; controls and the camera must relayout without reloading.
- [ ] After resizing, click a known adjacent rock tile and confirm the highlighted tile, dug tile, and single Loot charge agree.
- [ ] Press/drag from the HUD or Planning window onto the map; confirm the gesture does not dig or build underneath. Release outside the canvas and confirm the next map gesture works.
- [ ] Reset from an unrestricted mission into Mission 2 or 3. Confirm Dig mode, fresh focus/intro history/confirmations, and rejection of locked commands.
- [ ] Complete prologue lesson 2. Treasury must remain locked during the wave and appear in the tray immediately after completion.
- [ ] At Hold 20 recaps after waves 5/10/15, return to maintenance, replace a defender or rearm a trap, and explicitly confirm the next wave. Dismissing the recap alone must not start combat.
- [ ] Tab through modal actions, including a scrolled short-viewport selector. Space must activate only the focused modal action.

## Audio cues

- [ ] After dismissing the title card, dig a tile and listen for a short subtle cue.
- [ ] Start a wave and listen for a different wave cue.
- [ ] Trigger or disarm a trap / steal event if convenient and confirm the cue is not distracting.
- [ ] If audio is silent, confirm the game still plays normally and note browser/audio-output conditions.

## Console inspection

- [ ] Confirm there are no uncaught exceptions.
- [ ] Confirm there are no repeated warnings or failed asset requests during normal play.
- [ ] If the browser reports a Phaser/Vite warning, decide whether it is known harmless or needs a regression issue/test.
- [ ] Copy any real error text into the slice note or follow-up issue.

## Record the result

In the final slice note, include:

- [ ] Which target was checked: local, Alice preview, or both.
- [ ] Browser/viewport used.
- [ ] Any console output that matters.
- [ ] Any visible regression promoted into a test or follow-up slice.

Short format:

```text
Browser smoke: local Chrome, desktop + compact viewport, no console errors. Alice preview unchanged/not redeployed because docs-only.
```
