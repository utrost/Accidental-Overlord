# Eight cellar improvements

November 21, 2026 implementation within the six-hour budget: two issues from each group in [#85](https://github.com/utrost/Accidental-Overlord/issues/85). Exact new gameplay rules belong to [Special Delivery](special-delivery.md). Existing [tactical controls](tactical-cellar.md), [field guide](field-guide.md) and [survival rules](rumor-economy.md) remain the shared foundations.

## Preparation and paused inspection — UX #86 / #92

PLAN begins with at most three deterministic priorities and a next-wave/required-improvement action. Actual damage to Delivery, a last-raid Box breach, fired traps with the effective full rearm quote, wounded living defenders and the real next party drive the list. Items open existing inspection/maintenance/party tools without paying or starting combat. The final action uses ordinary wave confirmation; pending fixed improvement offers must be resolved first. Reopening derives fresh priorities after commands, losses, purchases, choices, restore and mission changes.

Opening roster, role guide, party details, VIEW, PLAN, maintenance, tactical planning, report or TIME pauses an active battle. Inspection cards distinguish **PAUSED MAP** / **RETURN TO PAUSED MAP** from **RESUME BATTLE**. Back/Escape keeps the battle paused; explicit resume retains the selected 1×/2× speed. TIME can explicitly resume at a chosen speed. Preparation and terminal cards never offer a combat resume. Opening a new run or restoring a checkpoint retains the existing reset-to-1× playback contract.

The sticky guide toolbar includes its native role jump and both exits. Jump offsets include the toolbar and card padding. The modal owns keyboard/pointer input; activation cannot pass through to construction or start a wave. The party strip consumes pointer and activation keys while allowing ordinary letter shortcuts again when it regains focus.

## Party portraits and candidate review — UI #95 / #98

A single 44-pixel native party control reuses the existing role portraits and numerical counts. **NEXT** shows the actual planned party and accessible objective text. **LIVE** shows living occupants, with `+N due` for remaining scheduled arrivals. Opening details exposes role names, portraits, objectives and the announced entry; scheduled visitors are separate from living ones. Terminal runs hide the strip. Compact layouts reuse the helper row above the shallow action groups; desktop reserves a bounded row inside the HUD. No new bitmap assets are needed.

Survival milestone offers retain their existing once-only CHOOSE controls and add REVIEW. Review compares candidate/current effective HP, hiring/room/trap/rearm costs, capacity, pressure and support budget, including current ordinances. Repeatable emergency offers show the immediate supply/Rumor grant even if previously chosen. A shared read-only candidate copies only the upgrade list; no units, stores, offers, random streams or checkpoints change.

SHOW ELIGIBILITY ON MAP marks current qualifying/nonqualifying posts for Lone watch and connected-Lair shelter, actual Fungus reach before/after Spore network, and current trap/HP effects. It uses the same eligibility/grouping/path helpers as combat. Context positions carry a crossed thin ring; benefits use a heavier ring, with explicit PREVIEW text. Marks explain eligibility, not guaranteed output or victory. Coordinates are bounded to 64 marks and share the screen annotation budget. VIEW returns to review or clears preview marks. Accepted ordinary choice clears the preview; reset/restore/mission changes recreate interaction state.

## Survivor reviews and classification — Humor #101 / #103

PLAN, battle reports and results may show up to three reviews from actual escaped intruders in the latest completed encounter. No living, defeated or merely spawned visitor authors a review. Templates use escaped role, actual damage received and aggregate theft conservatively: an empty-handed Thief line is eligible only when the whole party stole zero Loot. Damage lines describe a recorded injury/attack, without claiming unhealed net HP loss. Review choice is deterministic from wave/index, uses no gameplay random draws and retains no additional history. Opening a new battle hides old reviews until its completed report. No extra mandatory card, sound, animation, reward, penalty or Rumor effect is added.

Classification is derived from current run facts, checked from the highest qualifying rank down. It can fall when current conditions no longer qualify; it is not permanent progression. PLAN/results/reports show its reason, without adding permanent phone HUD text or repeated announcements.

| Rank | Village classification | Current qualifying condition |
|---|---|---|
| 4 | Directorate of Subterranean Hostilities | At least 12 completed waves/raids |
| 3 | Regional Vegetable Security Concern | Current Rumor at least 40 |
| 2 | Facility of Aggressive Storage | At least three installed traps, Doors and Guard Zones in total |
| 1 | Concerned Vegetable Owner | Any furnished room tile, or at least two resident defenders |
| 0 | Ordinary Root Cellar, Allegedly | No higher condition |

Classification changes no stats, party, costs, pressure or unlocks. Fresh run/reset derives from fresh state; compatible restoration derives from restored state. Neither humor feature needs new save fields or a content-version migration. Human comprehension and whether these jokes land remain unmeasured.


[Source-specific local validation and release proof](playtest-notes/2026-11-21-eight-improvements.md) records the tested revision, actual native outcomes and observation limits.


The [November 22 follow-up](next-eight-improvements.md) adds construction blueprints, compact identity-based inspection, patterned tactical layers, historical event timelines, named defender records and Jan callbacks. Its separately scoped paid gossip/farm projects use explicit seeded content v4; v3 statements above describe the earlier slice. [Current-source validation](playtest-notes/2026-11-22-next-eight.md) is separate from earlier evidence.
