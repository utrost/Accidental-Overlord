# P2 Local Implementation Status

Historical implementation mapping for the overnight pass, 2026-11-17/18 (Europe/Berlin); status reconciled 2026-11-20. That initial pass performed no public/Alice upload, push or issue closure. Subsequent PRs merged the implementation and closed the completed child issues. “Implemented locally” describes source behavior; it does not assert device/player approval or remote deployment. The [active roadmap](roadmap.md) owns implementation order and remaining exits.

| Issue | Local implementation | Verification / limit |
|---|---|---|
| [#13](https://github.com/utrost/Accidental-Overlord/issues/13) | Shared capacity-limited Guard assignment for passive Rats/Goblins (P1 prerequisite retained) | Full-zone assignment and forecast/arrival contracts |
| [#16](https://github.com/utrost/Accidental-Overlord/issues/16) | Generic selected-mission win/loss cards; actual stats and lesson result; challenge recap keeps final stats | All seven win/loss views; Goblin deaths included in defender loss count |
| [#17](https://github.com/utrost/Accidental-Overlord/issues/17) | Shared symmetric Door versus room/trap/Guard compatibility | Both placement orders reject without spending |
| [#18](https://github.com/utrost/Accidental-Overlord/issues/18) | Phone/desktop rural style proof, palette/light/scale/workflow/provenance | Original vector source; staged visual fixtures; physical-device approval pending |
| [#19](https://github.com/utrost/Accidental-Overlord/issues/19) | Grouped compact status/actions, >=44-pixel targets, narrow two-row tray, INFO mute and objectives | Native compact controls, viewport framing and resize checks |
| [#20](https://github.com/utrost/Accidental-Overlord/issues/20) | Current documentation reconciled; intent/history/evidence distinguished | Recursive links and current document schema; exact rules sourced from code |
| [#21](https://github.com/utrost/Accidental-Overlord/issues/21) | One concise issue-linked active roadmap | Older narratives archived with explicit dates/status |
| [#22](https://github.com/utrost/Accidental-Overlord/issues/22) | Current mission smoke matrix; historical wording/source-count gates retired | Behavioral mission/runtime, native UI, and legal replay contracts replace them |
| [#23](https://github.com/utrost/Accidental-Overlord/issues/23) | One owned run state; no per-frame hydration/copy-back; single allocator ownership | Native identity and repeated reset/terminal contracts |
| [#24](https://github.com/utrost/Accidental-Overlord/issues/24) | Dungeon/entity creation, updates, props, effects, and teardown extracted | Object/registry/tween cleanup; entity creation does not rebuild terrain |
| [#25](https://github.com/utrost/Accidental-Overlord/issues/25) | Rural rock/earth, timber village entry, leafy turnip crate | Normal phone/desktop views, role-aware route overlay, authored-map framing |
| [#26](https://github.com/utrost/Accidental-Overlord/issues/26) | Treasury valuables; connected room edges/openings; straw beds with live occupancy | Staged mixed-family views; bed movement/return lifecycle check |
| [#27](https://github.com/utrost/Accidental-Overlord/issues/27) | Shared intruder faction identity, distinct Fighter/Thief/Scout/Inspector equipment and labels | Phone/desktop/grayscale mixed-family views; real recognition study pending |
| [#28](https://github.com/utrost/Accidental-Overlord/issues/28) | Rat/Goblin silhouettes, grounded movement, engagement/home/idle inspection | Actual unit presentation and state inspection; motion preference supported |
| [#29](https://github.com/utrost/Accidental-Overlord/issues/29) | Geometric Door/trap states and Guard notice/territory stakes | Full terrain overlay ordering; states differ beyond color |
| [#30](https://github.com/utrost/Accidental-Overlord/issues/30) | Live HP/intent inspection, health bars, bounded damage/death/escape feedback | Native body-tap inspection, actual combat intent, bounded lifetimes and motion preference |
| [#31](https://github.com/utrost/Accidental-Overlord/issues/31) | Explicit fixed teaching waves and bounded late Rumor visitor | Threshold/effective-room-pressure/reachability tests; preview and scheduler parity |
| [#32](https://github.com/utrost/Accidental-Overlord/issues/32) | Seven fresh deterministic authored maps selected by declared layout key | Unique signatures, initial routes, actual legal strategies |
| [#33](https://github.com/utrost/Accidental-Overlord/issues/33) | Visible required survival versus optional mastery; successful commands/events track progress | All missions have a legal mastery example; reset/result/progress checks |
| [#34](https://github.com/utrost/Accidental-Overlord/issues/34) | **Not fulfilled:** no phone or fresh player available | [Protocol and evidence form](chapter-1-device-study.md) prepared; no observations fabricated |

The [gameplay decisions](p2-design-decisions.md) define the scoped additions; the [visual specification](p2-visual-style.md) records the asset family. The [P2 validation record](playtest-notes/2026-11-18-p2-local-validation.md) pins the clean artifact and local evidence. Automated/browser evidence identifies the tested revision and distinguishes staged presentation fixtures from legal player replays.
