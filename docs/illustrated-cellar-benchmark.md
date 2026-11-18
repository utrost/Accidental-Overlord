# Illustrated cellar benchmark

This records the original #39 art target. The subsequent [playability pass](playability-pass.md) owns current close framing, room furnishing, procedural motion, planning and supplies.

This is the first implementation step of [graphics tracking issue #38](https://github.com/utrost/Accidental-Overlord/issues/38), delivering the playable scene requested by [#39](https://github.com/utrost/Accidental-Overlord/issues/39). The earlier [vector specification](p2-visual-style.md) records the baseline. The current direction combines painted character/landmark cutouts with native isometric terrain and interface rendering in Phaser 2D.

## Play and review

Run `npm run dev` and open `/overlord/?art-benchmark=1`. The explicit query selects a staged compact staircase map, connected two-tile Treasury and Lair, a stationed Rat, Guard Zone, trap, and Turnip Box. The existing Hold 20 wave scheduler and ordinary unlocked controls remain active. Build, dig, inspect, pan/zoom, and confirm `WAVE` twice; no special combat rules are introduced. Reloading or resetting the scene restores the fixture. Selecting an ordinary mission restores its normal authored layout.

The fixture starts with Hold 20's actual budget and pays for every dig, room, Guard Zone, Rat, and trap through `applyUnlockedGameCommand`. It leaves 18 Loot and 2 Materials. Its compact map is deliberately staged: this is an art/control benchmark, not an eighth campaign mission or a legal balance recipe. Ordinary missions are unchanged by the query's existence.

Open `/overlord/art/reference.html` for the [compact reference sheet](../public/art/reference.html). The sheet includes the benchmark cutouts, world-frame sizes, palette, grounding, and interface targets. The subsequent [six-character sheet](../public/art/characters.html) records the complete [character family](character-family.md). [Sources, exact prompts, anchors, and provenance](art-sources/README.md) are retained in the repository.

[Validation and before/after captures](playtest-notes/2026-11-18-illustrated-benchmark.md) pin the clean artifact, ordinary campaign replay, and evidence limits.

## Selected treatment

- **Shapes and materials:** chunky silhouettes, warm worn soil, moss-grey stone, rough timber, pale leafy turnips, teal village clothing, and plum inhabitants. The entrance gains a roof, small lantern, and restrained warm glow. Straw beds use rounded nests and occupancy blankets.
- **Terrain:** show excavated floor and its orthogonal diggable frontier, with low stone faces on the back edges and open cutaway fronts. Distant unexcavated tiles no longer form a large repetitive carpet. Tile coordinates, dig rules, and collision remain unchanged.
- **Painted sprites:** Fighter, Thief, Rat, and the crate use the generated cutouts. Their facial/equipment shapes provide more personality than the baseline polygons. Broad native terrain and state art stay cheap to redraw and support arbitrary dungeon edits. The subsequent character pass adds matching Scout, Inspector and Goblin.
- **Light and scale:** warm upper-left highlights, grounded contact shadows, restrained lantern light, and a 58×30 ground diamond. Preferred zoom rises to 1.1 in compact layouts and 1.3 on desktop, with a full playable-floor Fit overview; current starts use the later close-encounter framing. Manual pan/zoom remains available.
- **Interface:** serif title/value typography, readable sans-serif guidance, forest-green panels, four named resource cards, and warm gold selected actions. Next-wave/active-threat information precedes the mission subtitle, with mode, defender capacity, and audio below. Desktop also shows the actual mission goal; compact controls keep the existing GOAL action. Confirmations remain explicit.

The implementation keeps native vectors for adaptable terrain/state geometry and uses painted cutouts where the game benefits from stronger silhouettes and material detail. It avoids a 3D migration. The original cutouts are preserved outside public assets. The subsequent character pass replaces the former roughly 6.7 MB of four game-loaded sources with seven game-size RGBA exports totaling 261 KB. Physical-phone load/performance still requires device evidence.

## Implementation seams and remaining production work

`CellarHud` owns its panel and text children, updates only when its view changes, and exposes the full panel bounds for input consumption. `cellarHudView.ts` derives actual mission/resources/progress without mutating the run. `cellarTerrainPlan.ts` returns deterministic render geometry without changing navigation. `DungeonRenderer` owns props and bed updates; `EntityRenderer` uses images for all six roles, retaining vectors as missing-texture fallbacks. Shared small textures are reused across resets and idle pulses preserve each image's source-to-world scale.

The later character pass completes #42. The playability pass implements #40 terrain, #41 framing, #43 inhabited rooms and #45 procedural motion with build-pinned proof. [#44 interface coverage](https://github.com/utrost/Accidental-Overlord/issues/44) remains separate work. This original benchmark alone does not establish those later results.

Record revision-pinned planning/combat captures at 390×844 and 1440×900, plus narrow/landscape checks, using `scripts/capture-cellar-benchmark.py`. The script uses native wave controls and actual simulation, with a manually advanced clock on the staged map. Separate campaign replays check ordinary layouts and outcomes. Physical-phone/fresh-player evidence stays in [#34](chapter-1-device-study.md), and public deployment remains deferred.
