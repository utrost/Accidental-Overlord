# Art and Experience Direction

The implemented November 2026 family is an original rural tabletop cellar drawn in Phaser vector code. The source of truth for palette, scale, light, shapes, workflow, and provenance is the [rural visual specification](p2-visual-style.md). [Earlier visual ambitions](history/archived-2026-11-18-art-direction.md) are preserved as history.

The world should read as a farmer's storage space acquiring unwanted infrastructure: warm earth, broad cool rock, rough timber, straw beds, sacks/coins, recognizably leafy turnips, and awkward defenders. Intruders share a cool village identity; inhabitants have purple territory/body accents and distinct animal/green Goblin silhouettes. Humor comes from objects and readable intent, not tiny decorative text.

Terrain, entry, Box, rooms, all hero roles, Rats/Goblins, Doors/traps/Guard territory now use the same source family. Closed/open Doors and raised/fired spikes differ by geometry; occupancy changes bedding. Connected room boundaries leave corridor openings. Role letters, health bars, and inspection support the silhouettes at phone zoom. Effects stay brief and bounded so occupied tiles and routes remain visible.

`ruralArt.ts` contains editable source shapes. `DungeonRenderer` and `EntityRenderer` isolate asset/lifetime changes. No external raster pack is needed, and the active world no longer loads the old OpenGameArt placeholders. Retained third-party files keep their attribution; the new art claims no third-party license. The repository currently has no general LICENSE file, so ownership/provenance is recorded without inventing a redistribution license grant.

Proof is checked on phone/desktop browser viewports before family expansion, then revisited in mixed scenes and grayscale. Browser screenshots establish visual layout only. Physical-phone and fresh-player recognition require the [pending study](chapter-1-device-study.md).
