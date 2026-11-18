# Current Prototype

Reviewed locally on 2026-11-18. This page owns the implementation summary; the [mechanics reference](current-mechanics-reference.md) owns exact rules and the [roadmap](roadmap.md) owns remaining work. Public/Alice hosting is not updated during this local-only pass.

The [five-improvement pass](playability-pass.md) adds close encounter framing with explicit Fit/landmark/follow controls, event-attributed procedural combat motion, connected furnished rooms, a consolidated preparation/route board, and optional finite supply trades before wave one in missions 4–6. Original no-trade strategies retain their rules and budgets; six additional legal recipes cover the supply branches.

## Playable now

The optional [Rumor Economy](rumor-economy.md) mode adds a seed-selected authored layout, twelve bounded raids, three deterministic upgrade decisions and six core tradeoffs. A mode-only Fungus Tender provides finite stationary healing. RESET restarts the same seed; results also offer another seed or incident. It has no save/resume. Existing mission/Hold 20 rules and budgets remain unchanged.

All six Chapter 1 incidents and **Hold Twenty, Unfortunately** are directly selectable, with no stored progress. They use different deterministic starting maps and mission-specific resources, unlocks, rosters, introductions, planning, and win/loss cards. Survival through the selected wave count with the Box intact completes the incident. Focused mission mastery is visible and optional; see [mission contracts](chapter-1-mission-contracts.md).

The core loop is Dig → build/defend → confirm a wave → observe autonomous combat → maintain. Digging exchanges Loot for Materials and Rumor. Treasury is bait/room pressure, Lair supplies capacity and attraction, Guard Zones assign bounded territory, Spike Traps need paid rearming, and Doors delay capable or ordinary intruders differently while preserving an ordinary route. Rats can be stationed directly; Rats and Goblins can arrive passively into available Lair beds.

Fighters attack the Box or flee at low morale. Thieves steal from reachable Treasury, Scouts disarm reachable traps, and Inspectors file evidence and escape. Unreachable specialist targets fall back to the Box instead of stranding a wave. Inspectors are implemented. The first five incidents use fixed teaching parties; later Known Nuisance/Hold 20 waves add at most one Rumor visitor at explicit thresholds.

## Presentation and controls

The [illustrated cellar benchmark](illustrated-cellar-benchmark.md) combines painted cutouts for all six character roles and the turnip crate with warm native terrain, a visible excavation frontier, back-wall cutaways, timber entry, connected rooms, and state props. The [complete character family](character-family.md) adds matching Scout, Inspector and Goblin equipment/silhouettes, a size/grayscale reference sheet, and small served textures. [Art sources and provenance](art-sources/README.md) record the generated material. Bed occupancy updates with inhabitants. Shape, role letters, health bars, and live inspection support color cues. A structured resource HUD and matching forest/gold controls replace the dense status block.

The compact HUD separates resources/status from the shallow `BUILD`, `MON`, `INFO`, `WAVE`, `RESET` tray. Action targets are at least 44×44 pixels, including the two-row layout on 320-pixel screens. `INFO` provides `LOOK`, `PAN`, `VIEW`, `MUTE/UNMUTE`, and `GOAL`. Inspecting an occupant shows live HP and actual intent; tapping a visible unit body selects that occupant. Planning can collapse; short landscapes open a scrollable maintenance card. The [rural interface family](rural-interface.md) unifies HUD, checked tool selection, confirmation notices, disabled controls and parchment dialogs, with grouped planning sections, visible focus and scrolling. All mission-selector and terminal actions remain reachable in tested browser viewports.

Desktop keys: D Dig, V Seal, B Door, R Rat, S Trap/rearm, G Guard, T Treasury, L Lair, I Inspect, O Objectives, F View, P Pan, M Audio, +/- or wheel zoom, SPACE confirm wave, C confirm reset; U plants a Fungus Tender in Rumor Economy. The debug H spawn is not part of legal balance recipes.

## Runtime and implementation

A single run state is shared by commands and simulation; the scene does not hydrate/copy mirrored game fields. The fixed 1/60-second runtime and spawn scheduler are shared with the replay harness. Timestamped commands observe preceding simulation time, long frames retain backlog, visibility resume excludes paused time, and terminal transitions occur once. Dungeon and entity renderers own their objects, labels, tweens, and teardown independently of rules.

## Validation and limits

Run `npm run check` for current test counts and compiler/build results; counts are not manually maintained as a product requirement. [P1 evidence](playtest-notes/2026-11-17-p1-local-validation.md) records the earlier corrected runtime. [P2 implementation status](p2-implementation-status.md) maps every issue to local behavior and its verification limits. The [Rumor Economy validation](playtest-notes/2026-11-18-rumor-economy.md) pins the current artifact, eighteen seeded native strategies per motion mode, a normal-clock supported run and unchanged 23 legacy strategies. The [preceding rural interface validation](playtest-notes/2026-11-18-rural-interface.md) retains its paired viewport/focus/input proof. The [preceding five-improvement validation](playtest-notes/2026-11-18-five-improvements.md) retains camera/room/timed-motion evidence. The [preceding character-family validation](playtest-notes/2026-11-18-character-family.md) retains its six-role comparisons and unchanged campaign replays. The [earlier benchmark validation](playtest-notes/2026-11-18-illustrated-benchmark.md) retains its original four-cutout evidence. Retained P2 evidence describes the earlier tested revision. [Browser smoke checklist](browser-smoke-checklist.md) describes the current matrix and distinguishes fixtures from legal native replay.

The [P2 validation record](playtest-notes/2026-11-18-p2-local-validation.md) pins the retained clean build, browser results, visual proof, and legal balance evidence. Automated balance recipes use legal commands, actual tool unlocks, explicit preparation/maintenance time, and the production runtime. Success and control runs are reproducible; they do not measure human difficulty, duration, or discovery. Historical injected fixtures and August/September observations are dated evidence only.

**Unavailable this pass:** a physical phone and fresh player. [Study #34](chapter-1-device-study.md) remains unperformed. Browser layout checks do not prove touch feel, comprehension, or a human Hold 20 experience. Public release verification is also pending a separately authorized deployment. No saved dungeons, campaign progression, procedural maps, extra chapters, or 100-wave mode are implemented.
