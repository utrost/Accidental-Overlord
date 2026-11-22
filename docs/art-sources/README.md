# Illustrated cellar source record

Ten transparent cutouts were generated for this project on 2026-11-18 with the **built-in image_gen tool**, following the imagegen skill workflow. Unmodified full-resolution PNGs are retained in `originals/`, outside the served public directory. The source hashes, dimensions, alpha ranges, and byte sizes are in [storybook-sources.json](storybook-sources.json).

| Asset | Saved source | Full source frame in world pixels | Ground anchor |
|---|---|---|---|
| Shieldbearer | [shieldbearer-v1.png](originals/shieldbearer-v1.png) | 72 × 48 | 0.50, 0.96 |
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

Final prompts: [Fighter and Rat](storybook-prompts.json), [Thief and reference input](thief-prompt.json), [Scout, Inspector and Goblin](character-family-prompts.json), [turnip crate](turnip-crate-prompt.json), [Fungus Tender](fungus-prompt.json), [Goose](goose-prompt.json), [Priest generation and cutout edit](priest-prompt.json), [Shieldbearer and Fighter style reference](shieldbearer-prompt.json). The rejected Priest halo iteration is retained separately; the chosen cutout is the unmodified generated edit output. Generated material is identified as such; this record does not assign a new repository license. Existing OpenGameArt attributions remain with their unused legacy files.

The editable PNG source, prompt, frame metadata, and renderer code form the source workflow. These are flattened generated paintings, not layered PSDs or rigged characters. To change a character, edit/regenerate a sibling version, retain the chosen original and prompt, update [the frame manifest](../../src/phaser/storybookAssets.json), then run `npm run art:export`. That optional command requires ImageMagick 6 `convert`; its version and deterministic Lanczos/RGBA PNG recipe are recorded in [game-exports.json](game-exports.json). `npm run art:export -- --check` checks exact re-export bytes with that tool version. Normal builds need no image tooling.

Game exports are three pixels per world-frame pixel, alpha-preserving, uncropped, and separate from the originals. Only those eleven small files from the character/crate export pipeline enter the public build; unused legacy OpenGameArt files are also retained under public assets and the milestone cards are accounted separately below. Character/crate export total: **404,497 bytes**, versus 19,228,902 bytes of originals; decoded RGBA is **1,052,304 bytes**. The preceding four-source benchmark loaded 6,665,660 bytes. The game now loads the exports directly and reuses eleven textures across resets, with no runtime source decoding/resampling. Byte counts establish this asset budget, not measured physical-phone loading or memory performance.

Terrain, cutaway faces, timber, state props, bedding, icons, and interface chrome remain authored in TypeScript/CSS. They share the warm earth, forest, cream, teal, and plum palette. The six baseline character kinds and mode-only Fungus Tender, Angry Goose, Priest and Shieldbearer use the painted family. Existing vectors remain as asset-load fallbacks.

The [ten-role reference sheet](../../public/art/characters.html), [cellar sheet](../../public/art/reference.html), [character specification](../character-family.md) and [benchmark specification](../illustrated-cellar-benchmark.md) record visual targets and the animation handoff. Browser captures show the game-size result; full-resolution cutouts alone do not establish readability or device performance.

The eighth cutout is the [Rumor Economy](../rumor-economy.md) Fungus Tender. Its original is retained unchanged, with a mushroom-cap/basket silhouette distinct from melee defenders. The supplied text prompt describes the established gouache palette; no image was supplied as a reference. Its source/frame/export metadata is included in the same deterministic pipeline. Browser captures establish only game-size automated presentation, not human readability or phone performance.


## November 19 narrative milestone family

Three companion illustrations were generated/edited with the **built-in image_gen tool**: [repairs](originals/milestone-repairs-v1.png), [village paperwork](originals/milestone-paperwork-v1.png), and [safe turnips](originals/milestone-turnips-v1.png). The first establishes Jan’s painted farmer identity; the other two use that image as an identity/style-preserving edit reference. All chosen 1536×1024 PNG originals are retained unchanged. No third-party image was supplied. [Exact final prompts and mode](milestone-prompts.json).

`npm run art:export` also produces uncropped 864×576 WebP card images with recorded Lanczos/quality settings. [Milestone export hashes, dimensions and byte counts](milestone-exports.json) are separate from the character frame manifest. The three served cards total 272,142 bytes; each decodes to 1,990,656 RGBA bytes. They load on demand in HTML cards, at most one visible at once; they do not add Phaser/entity textures. Browser caching is not a measured phone-memory result. `npm run art:export -- --check` verifies both families with the recorded ImageMagick version.

Art never replaces mechanical text. Repairs/paperwork accompany actual milestones; intact-turnip art appears only after success. The images are static in both motion modes. These flattened generated paintings are not layered source documents; create a sibling version and retain its prompt/original when revising them.

## November 22 Shieldbearer and code-native props

The Shieldbearer was generated with the built-in image_gen tool using the existing Fighter as a style/faction reference. Its chosen transparent original is retained unchanged; the [exact prompt](shieldbearer-prompt.json), 72×48 world frame, 0.50/0.96 anchor and deterministic three-pixel exports are recorded in the shared manifest. Its rectangular shield distinguishes the role; a native facing marker carries the actual protection direction, independently of the painted pose. The image is a flattened generated painting.

Spring coils, alarm bells, bedding/spoon/clipboard routines and crossed defeat shield/sack/paper props are authored in TypeScript; they add no imported/generated raster sources or textures. Audio consists of generated Web Audio envelopes, zero downloaded audio bytes, with four-voice/eight-start-per-second limits and a separate mute/volume control. These source-code effects have no external audio/image license dependency. [Exact lifetimes and rule boundaries](../final-eight-improvements.md).
