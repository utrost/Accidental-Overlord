# Illustrated cellar source record

Ten transparent cutouts were generated for this project on 2026-11-18 with the **built-in image_gen tool**, following the imagegen skill workflow. Unmodified full-resolution PNGs are retained in `originals/`, outside the served public directory. The source hashes, dimensions, alpha ranges, and byte sizes are in [storybook-sources.json](storybook-sources.json).

| Asset | Saved source | Full source frame in world pixels | Ground anchor |
|---|---|---|---|
| Fighter | [fighter-v1.png](originals/fighter-v1.png) | 72 × 48 | 0.50, 0.96 |
| Thief | [thief-v1.png](originals/thief-v1.png) | 96 × 48 | 0.50, 0.96 |
| Scout | [scout-v1.png](originals/scout-v1.png) | 52 × 52 | 0.50, 0.985 |
| Inspector | [inspector-v1.png](originals/inspector-v1.png) | 50 × 50 | 0.50, 0.985 |
| Rat | [rat-v1.png](originals/rat-v1.png) | 43 × 22.6 | 0.52, 0.91 |
| Goblin | [goblin-v1.png](originals/goblin-v1.png) | 38 × 38 | 0.50, 0.985 |
| Angry Goose | [goose-v1.png](originals/goose-v1.png) | 44 × 44 | 0.50, 0.97 |
| Priest | [priest-v1.png](originals/priest-v1.png) | 48 × 56 | 0.50, 0.97 |
| Fungus Tender | [fungus-v1.png](originals/fungus-v1.png) | 44 × 44 | 0.50, 0.97 |
| Turnip crate | [turnip-crate-v1.png](originals/turnip-crate-v1.png) | 84 × 42 | 0.50, 0.90 |

Frame dimensions include transparent margins, not just the visible body. Anchors are fractions of the source frame; images are not cropped. Thief, Scout, Inspector and Goblin used the generated Fighter as a style reference. They are separate generated assets. No downloaded third-party image was supplied to the generator.

Final prompts: [Fighter and Rat](storybook-prompts.json), [Thief and reference input](thief-prompt.json), [Scout, Inspector and Goblin](character-family-prompts.json), [turnip crate](turnip-crate-prompt.json), [Fungus Tender](fungus-prompt.json), [Goose](goose-prompt.json), [Priest generation and cutout edit](priest-prompt.json). The rejected Priest halo iteration is retained separately; the chosen cutout is the unmodified generated edit output. Generated material is identified as such; this record does not assign a new repository license. Existing OpenGameArt attributions remain with their unused legacy files.

The editable PNG source, prompt, frame metadata, and renderer code form the source workflow. These are flattened generated paintings, not layered PSDs or rigged characters. To change a character, edit/regenerate a sibling version, retain the chosen original and prompt, update [the frame manifest](../../src/phaser/storybookAssets.json), then run `npm run art:export`. That optional command requires ImageMagick 6 `convert`; its version and deterministic Lanczos/RGBA PNG recipe are recorded in [game-exports.json](game-exports.json). `npm run art:export -- --check` checks exact re-export bytes with that tool version. Normal builds need no image tooling.

Game exports are three pixels per world-frame pixel, alpha-preserving, uncropped, and separate from the originals. Only those eight small files enter the public build. Total: **290,281 bytes**, versus 13,795,239 bytes of originals; decoded RGBA is **761,424 bytes**. The preceding four-source benchmark loaded 6,665,660 bytes. The game now loads the exports directly and reuses eight textures across resets, with no runtime source decoding/resampling. Byte counts establish this asset budget, not measured physical-phone loading or memory performance.

Terrain, cutaway faces, timber, state props, bedding, icons, and interface chrome remain authored in TypeScript/CSS. They share the warm earth, forest, cream, teal, and plum palette. The six baseline character kinds and the mode-only Fungus Tender use the painted family. Existing vectors remain as asset-load fallbacks.

The [six-character reference sheet](../../public/art/characters.html), [cellar sheet](../../public/art/reference.html), [character specification](../character-family.md) and [benchmark specification](../illustrated-cellar-benchmark.md) record visual targets and the animation handoff. Browser captures show the game-size result; full-resolution cutouts alone do not establish readability or device performance.

The eighth cutout is the [Rumor Economy](../rumor-economy.md) Fungus Tender. Its original is retained unchanged, with a mushroom-cap/basket silhouette distinct from melee defenders. The supplied text prompt describes the established gouache palette; no image was supplied as a reference. Its source/frame/export metadata is included in the same deterministic pipeline. Browser captures establish only game-size automated presentation, not human readability or phone performance.
