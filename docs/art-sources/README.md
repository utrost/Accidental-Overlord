# Illustrated cellar source record

Four transparent cutouts were generated for this project on 2026-11-18 with the **built-in image_gen tool**, following the imagegen skill workflow. The PNGs were copied into the repository without pixel edits. The source hashes, dimensions, alpha ranges, and byte sizes are in [storybook-sources.json](storybook-sources.json).

| Asset | Saved source | Full source frame in world pixels | Ground anchor |
|---|---|---|---|
| Fighter | [fighter-v1.png](../../public/assets/storybook/fighter-v1.png) | 72 × 48 | 0.50, 0.96 |
| Thief | [thief-v1.png](../../public/assets/storybook/thief-v1.png) | 96 × 48 | 0.50, 0.96 |
| Rat | [rat-v1.png](../../public/assets/storybook/rat-v1.png) | 43 × 22.6 | 0.52, 0.91 |
| Turnip crate | [turnip-crate-v1.png](../../public/assets/storybook/turnip-crate-v1.png) | 84 × 42 | 0.50, 0.90 |

Frame dimensions include transparent margins, not just the visible body. Anchors are fractions of the source frame; the images are not cropped. The Thief used the generated Fighter as a style reference. It is a separate generated asset. No downloaded third-party image was supplied to the generator.

Final prompts: [Fighter and Rat](storybook-prompts.json), [Thief and reference input](thief-prompt.json), [turnip crate](turnip-crate-prompt.json). Generated material is identified as such; this record does not assign a new repository license. Existing OpenGameArt attributions remain with their unused legacy files.

The editable PNG source, prompt, frame metadata, and renderer code form the current source workflow. At load time `storybookAssets.ts` renders successive half-size surfaces into a texture three times its world-frame dimensions, preserving alpha and avoiding noisy large reductions in Canvas. The high-resolution source texture is then removed from the texture manager. Prepared textures are reused across scene resets. This runtime preparation does not change the checked-in source images or imply that their download sizes are optimized.

Terrain, cutaway faces, timber, state props, bedding, icons, and interface chrome remain authored in TypeScript/CSS. They share the warm earth, forest, cream, teal, and plum palette. Scout, Inspector, and Goblin retain the earlier vector treatment until [#42](https://github.com/utrost/Accidental-Overlord/issues/42) expands the character family.

The [reference sheet](../../public/art/reference.html) and [benchmark specification](../illustrated-cellar-benchmark.md) record the chosen visual targets. Browser captures show the actual game-size result; the full-resolution cutouts alone do not establish readability or device performance.
