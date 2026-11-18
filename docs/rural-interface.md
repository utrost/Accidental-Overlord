# Rural interface family

The interface pass for [#44](https://github.com/utrost/Accidental-Overlord/issues/44) extends the [illustrated cellar benchmark](illustrated-cellar-benchmark.md) across the running game's status, tools and dialogs. It uses native Phaser graphics/text and HTML/CSS. No additional images, fonts, network requests or asset provenance are required.

## Materials and hierarchy

`src/ui/interfaceTheme.ts` owns the named palette and system font families. It installs the same colors as CSS variables for HTML. Georgia headings and resource numerals pair with Arial/Helvetica labels and body text. Real resource names remain beside the coin, timber, speech and turnip symbols; values are never represented by icons alone.

| Material | Color | Use |
|---|---|---|
| Forest | `#22372b` | Status, journal, buttons and planning surfaces |
| Deep green | `#15281f` | Resource wells and progress track |
| Raised green | `#304936` | Guidance and hover |
| Brass | `#d4b476` | Selected actions, progress and primary choices |
| Parchment | `#efe1bc` | Incident cards and ledger body |
| Ink | `#f5e7c8` / `#29372a` | Light lettering on green / dark lettering on paper and brass |

The HUD preserves four distinct resource cards, actual wave/target text, selected tool, defender capacity and audio status. A thin wave strip supports the numeric progress. Compact labels have explicit vertical space above their numerals. The desktop lesson summary remains separate from the action legend.

## Controls and interaction states

The shallow `BUILD`, `MON`, `INFO`, `WAVE`, `RESET` groups and their unlocks remain intact. `PLAN` and `VIEW` keep their existing map positions and fallback access through `INFO`. Canvas targets remain at least 44×44 CSS pixels; HTML buttons are at least 48 pixels tall. No permanent action is added.

| State | Visible treatment | Behavior |
|---|---|---|
| Available | Forest face, brass highlight and outlined edge | Existing command or category |
| Selected | Brass face, dark label and checked corner | Current tool/category; check survives grayscale |
| Hover | Raised face and stronger edge | No resource or map change |
| Pending confirmation | Brass notice, exclamation mark and explicit confirmation helper | The existing second activation is still required |
| Unavailable | Muted but readable label and dash; patterned HTML choices | Active/terminal WAVE and unaffordable supplies cannot activate |
| Keyboard focus | Outlined and underlined DOM action; inset canvas outline | Existing shortcuts and modal Tab/Shift+Tab access remain available |

`InterfaceChrome` owns one decoration layer for registered text surfaces. Rebuilding a tray unregisters its old text objects; shutdown destroys the layer. Its cache includes registration identity so rebuilding identical controls still sets selected text colors correctly. Decoration stays inside the full text bounds used by the map input shield, including otherwise blank corners. Rounded panels do not create holes through which clicks can dig. The decoration layer has no command or simulation ownership.

## Cards and ledger

All selectors, introductions, maintenance, camera options, recaps and endings share parchment, a small leaf seal, serif titles, clear subtitles and matching actions. Mission choices add numbered stamps as visual support; their names and accessible labels remain readable. Long cards retain whole-card scrolling, so no sticky footer obscures content at short heights.

The planning ledger groups its existing information into **Incident goal**, **Next wave & coverage**, **Supplies** and **Field notes**. These are explicit sections supplied by the view model; gameplay rules and the flattened text remain unchanged. Labels such as Budget, Maintenance, World and Jan receive emphasis without replacing their wording. Supply choices keep disabled states and explain the existing tradeoffs.

Dialogs identify their title and subtitle to assistive technology. Initial focus stays at the introduction, enabled actions trap Tab/Shift+Tab, disabled actions are skipped, and dismissing a card restores prior focus where available. Pointer and keyboard events stay inside the modal. The canvas is focusable and describes the primary keyboard shortcuts.

## Verification and limits

The focused proof script is `scripts/capture-interface-proof.py`. Retain matching before/after maintenance and combat fixtures at 320×568, 390×844, 844×390, 1440×900, 700×720, 1024×768 and 1280×600. It also checks modal scrolling, minimum targets, protected panel corners, native wave/reset confirmation, audio, disabled supplies, focus cycling, contrast and eight teardown cycles. Fixtures are explicitly identified; they are not player strategies.

The [build-pinned validation record](playtest-notes/2026-11-18-rural-interface.md) retains paired captures, native input, contrast and cleanup results. Run the full repository quality gate and the existing browser smoke suite on a clean local production artifact. The [local release procedure](local-release-testing.md) preserves the tested bytes. Physical-phone performance and fresh-player understanding remain [#34](chapter-1-device-study.md); public-host release remains [#15](https://github.com/utrost/Accidental-Overlord/issues/15). The interface pass does not provide those unavailable observations or deploy publicly.
