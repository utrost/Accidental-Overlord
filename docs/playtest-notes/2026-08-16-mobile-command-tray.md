# Mobile Command Tray Dogfood — 2026-08-16

## Scope

- Live target: `https://simiono.com/overlord/?v=a7ca15c`
- Local target: `http://127.0.0.1:5191/overlord/`
- Trigger: real mobile play reported the prototype is fun, but the flat touch-button bar does not scale as more build/monster actions arrive.
- Goal: replace the permanent compact bottom action list with a grouped command tray that can grow without adding one more always-visible button per mechanic.

## Design decision

Compact/mobile now uses a two-row command tray:

- Top-level tabs: `BUILD`, `MON`, `INFO`, `WAVE`, `RESET`.
- `BUILD` opens direct build/action chips: `DIG`, `TRAP`, `GUARD`, `TRES`, `LAIR`.
- `MON` opens the current monster chip: `RAT`.
- `INFO` opens map/navigation support: `PAN`.
- A short helper line explains the active category.

The tray keeps the interaction shallow: choose an action family, choose an exact action, then tap the map. It avoids deep nested menus and preserves direct Treasury/Lair selection rather than returning to the old cycling room button.

## Implementation evidence

Renderer-free tests now cover the command-tray structure:

- Stable category tabs are generated outside Phaser.
- `BUILD` owns the current dig/room/defense chips.
- `MON` owns `RAT`.
- `INFO` owns `PAN`.
- Category taps resolve separately from mode, wave, and reset actions.

Phaser remains the thin renderer/dispatcher for the tray. It rebuilds the compact controls when the selected category or selected mode changes and keeps the tray on the UI camera with the HUD.

## Verification

Local and CI verification for commit `a7ca15c`:

- `npm run check:docs`: passed.
- `npm test`: 46 files / 269 tests passed.
- `npm run build`: passed; generated `/overlord/assets/index-HJKLCMK4.js`.
- `git diff --check`: passed.
- GitHub Actions CI: passed.

Deployment verification:

- Uploaded `dist/` to the FTPS `/overlord/` target.
- Live `https://simiono.com/overlord/?v=a7ca15c` returned HTTP 200.
- Live HTML referenced `/overlord/assets/index-HJKLCMK4.js`.
- Live JS contained command-tray markers: `BUILD`, `Build: choose`, `Monsters: choose`, and `INFO`.
- `https://simiono.com/` still served the Garden root, not the game bundle.

Browser smoke:

- The title/start overlay dismissed normally.
- The compact tray was visible with the `BUILD` helper, `DIG`/`TRAP`/`GUARD`/`TRES`/`LAIR` action chips, and `BUILD`/`MON`/`INFO`/`WAVE`/`RESET` tabs.
- No obvious HUD/tray overlap was visible in the compact smoke viewport.
- Browser console reported no JavaScript errors.

## Remaining UX questions

This is a structural UI slice, not final mobile UX polish. Real-phone play should answer:

- Is `BUILD` then action acceptable, or should `DIG` remain globally visible because it is the primary verb?
- Is `MON` clear enough, or should the label become `RATS`, `MOBS`, or another in-world word?
- Does the helper line earn its vertical space on an actual phone?
- Do `WAVE` and `RESET` belong as permanent top-level tabs, or should `RESET` move into a pause/options affordance later?
- Should the next slice add contextual tile actions so tapping a dug tile proposes only valid build/monster choices?
