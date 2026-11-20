# UI Guidelines

These rules are the standing UI contract for Accidental Overlord. Apply them before adding new mechanics or controls.

## Core priorities

1. **The playfield is sacred.** Persistent UI must not cover the dungeon without a hide, minimize, or modal-dismiss affordance. On compact screens, verify that the player can inspect the map after any guidance appears.
2. **Phone-first, desktop-preserved.** Improve touch/compact UX without breaking existing keyboard controls.
3. **No button sprawl.** Do not add a permanent bottom button for each new mechanic. Use shallow groups such as `BUILD`, `MON`, `INFO`, with direct `WAVE`/`RESET` only for major lifecycle actions.
4. **Common actions stay 1-2 taps away.** Avoid deep paths such as `Build -> Rooms -> Economy -> Treasury`.
5. **Keep `DIG` prominent.** Digging is the primary dungeon-building verb and should remain easy to discover. Adjacent corrective verbs such as `SEAL` belong near `DIG`, not as global clutter.
6. **Confirm run-changing commitments.** Wave start, discarding an active run, replacing/deleting a checkpoint and paid batch maintenance use explicit confirmation. The first activation explains; confirmation acts. Ordinary tile placement pays immediately through the shared command validation; it does not require a second placement tap.
7. **Separate UI jobs.** HUD shows status, banner shows aftermath, dialogue/window shows guidance, and command tray shows actions. Do not mash tutorial, status, aftermath, and controls into the same cramped block.
8. **Guidance surfaces are collapsible or dismissible.** Title cards can be modal. In-game planning/tutorial/dialogue surfaces must collapse, minimize, or close and leave a clear way back.
9. **Guidance names visible controls.** Compact copy should say `tap MON`, `tap RAT`, `tap WAVE twice`, or `tap RESET again`; desktop copy should say `press R`, `press SPACE twice`, or `press C again`.
10. **Prefer contextual help over clutter.** Tile focus, selected-action previews, and invalid-action reasons should explain the next likely action without adding permanent UI.
11. **Keep greybox copy honest.** If a feature is not implemented, say so. Chapter 1/Hold 20 have no saves or persistent mission progress. Optional survival has versioned preparation checkpoints; do not describe those as exact mid-combat resume.
12. **Test UI behavior renderer-free.** Command grouping, confirmations, HUD/dialogue copy, minimization, and previews should live in pure view-model seams with tests before Phaser wiring.
13. **Verify with the browser.** UI changes need the normal check suite plus at least a local browser smoke and console inspection. Public runtime changes need live cache-busted verification after deploy.

## Current applied decisions

- Compact controls use a grouped command tray instead of a flat action row.
- Compact command targets are at least 44×44 CSS pixels, with a two-row action tray at 320 pixels. `INFO` exposes mute/unmute and objectives without permanent extra buttons.
- `SEAL` lives in the compact `BUILD` tray beside `DIG`, with renderer-free placement validation and tile-action preview instead of a permanent extra bottom button.
- `WAVE`/`SPACE` needs a second activation before spawning heroes. During combat it toggles PAUSE/RESUME; after a run it reopens RESULTS. Roster, role-guide and time-card inspection preserve pause until explicit resume.
- `RESET`/`C` needs a second activation during in-progress runs before discarding the no-save dungeon.
- The first-run task briefing lives on the title card, not in the HUD.
- Implemented Chapter 1 missions and Hold 20 remain directly selectable with no campaign unlock save. The same selector separately exposes optional survival setup and compatible saved-run management.
- Tutorial-wave roles/mechanics get one-time absurd-humor splash cards before the wave starts; those cards must explain the concrete objective/consequence/counterplay, not just vibe.
- Desktop HUD keeps concise status, lesson progress, and the actual next party above a separate shortcut legend. Full guidance/objectives open from Planning or O in a scrollable card; they are not permanently expanded blocks.
- Compact post-wave planning text lives in a collapsible `Planning window`, separate from the HUD and aftermath banner.
- The [rural interface family](rural-interface.md) owns shared forest/brass/parchment colors, serif headings, resource cards, rounded controls, checked selections, explicit confirmations and readable unavailable states. HTML cards group planning content and share focus/scroll behavior; canvas decorations stay within the protected UI bounds.
