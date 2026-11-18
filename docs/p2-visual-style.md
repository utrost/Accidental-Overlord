# Rural cellar visual specification — 2026-11-18

This records the earlier P2 vector-family baseline. The active follow-up is the [illustrated cellar benchmark](illustrated-cellar-benchmark.md), which introduces painted Fighter, Thief, Rat, and crate cutouts alongside native terrain/state geometry and a redesigned HUD. The workflow and palette below describe the earlier pass; current sources and provenance are recorded with the benchmark.

The local style proof for [#18](https://github.com/utrost/Accidental-Overlord/issues/18) uses original code-native vector artwork. Phaser 2D remains the renderer. Broad polygons, solid material planes, and a consistent upper-left light create a tabletop cellar; there is no 3D migration or bitmap-generation pipeline.

## Palette and scale

| Material | Base | Lit plane | Shadow |
|---|---|---|---|
| Earth | `#73513b` | `#9a7650` | `#49342d` |
| Rock | `#49424d` | `#69616b` | `#302b36` |
| Farm wood | `#99633c` | `#c3915a` | `#573925` |
| Straw | `#c9a650` | `#efd184` | `#8b713d` |
| Turnips | `#eee0c3` | `#fff4d8` | `#b99bbd` |
| Intruders | `#74b9d1` | `#d4edf0` | `#355264` |
| Inhabitants | `#a98ac4` | `#d7bce9` | `#624a76` |
| Goblin skin | `#8fae63` | `#c2d796` | `#516b3d` |

The existing 58×30 world diamond remains the ground footprint. Props stay inside it, with low back edges and grounded contact shadows. Units use approximately 22–32 world-pixel silhouettes so the normal phone zoom still shows recognizable bodies, equipment, and faction bases. Labels support the silhouette rather than replacing it. Health bars appear only for damage, active combat, or inspection.

## Shape and state conventions

- Rock is a raised broad stone plane; earth is a recessed warm floor. Roots and stone clusters are sparse deterministic accents.
- The entrance is a timber threshold with a cold village pennant. The Box is a slatted farm crate filled with pale bulbs and angular green leaves.
- Treasury uses jars, a coin purse, and recovered gear. Lair uses a straw nest with a separate pillow/occupied-bed sign. Connected footprints have continuous boundaries with explicit corridor openings.
- Every hero has a cool faction base. Fighter has a shield and sword; Thief has a hood and sack; Scout has a hood, probe, and torch accent; Inspector has a square coat and large clipboard.
- Rat has a low body, ears, snout, whiskers, and curved tail. Goblin has a hunched body, oversized ears/head, and a farm-tool dagger. Neither uses the intruder's upright blue base.
- Doors have visible posts and a diagonal-braced plank slab, swung to the side when open. Armed traps show raised spikes; fired traps show an empty board and folded spikes. Guard territory has a wooden notice and tile outlines and boundary stakes, not color alone.
- Movement uses short grounded moves; damage briefly rings the tile and shows a number; return-home movement has a home cue; deaths fade a small remnant. Effects are bounded and cleaned up on reset. Reduce-motion settings suppress bobbing and large motion.

## Workflow and provenance

`DungeonRenderer` owns terrain, props, boundaries, and overlays. `EntityRenderer` owns unit objects, health/intent indicators, movement, and transient effects. The vector drawing helpers and palette are source assets: edit the code, inspect one representative scene on phone and desktop, then expand the family. Deterministic decoration has no gameplay randomness.

All new vector shapes are authored in this repository for this project. They contain no downloaded art, traced third-party artwork, fonts, or AI-generated bitmap assets. The repository has no general LICENSE file; this provenance record does not invent a redistribution license or claim a third-party grant. Legacy OpenGameArt files retain their original attribution if kept in the repository, but are removed from the active rural visual family. No external export is required: Phaser draws at display resolution. Screenshot evidence records the source revision and viewport; screenshots are validation output, not replacement source assets.

The first proof contains terrain, one turnip crate, an entrance, and representative units. Asset families follow only after that proof has been inspected at phone and desktop sizes. Real-phone visual approval remains part of the outstanding human/device study.
