# Low-Poly Aesthetic

The current 2D implementation uses broad, shaded vector planes and compact silhouettes to suggest a rural diorama. It remains Phaser 2D, with the existing logical grid and 58×30 isometric ground diamond. There is no 3D renderer migration.

Use the [rural visual specification](p2-visual-style.md) as the single palette/scale/light/workflow reference and [art direction](art-direction.md) for the player-facing identity. Terrain, props, and units are now an original coherent family rather than a mix of placeholder packs. Source assets live in `src/phaser/ruralArt.ts`; renderer lifetimes live in the extracted dungeon/entity renderers.

The [older long-form aesthetic exploration](history/archived-2026-11-18-low-poly-aesthetic.md) records earlier ideas, including asset/model workflows that are not requirements of this code-native family. New assets should first prove a readable silhouette/state at normal phone zoom, preserve route and selection readability, and record provenance. Physical-device approval remains outstanding under [#34](https://github.com/utrost/Accidental-Overlord/issues/34).
