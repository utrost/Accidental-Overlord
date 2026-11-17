> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Art and Experience Direction

## Visual goal

Readable low-poly isometric toybox first, atmospheric dungeon later.

The project should not chase polished art before the mechanics work. The right early look is a charming low-poly board-game prototype: clean isometric tiles, strong silhouettes, clear colors, and tiny expressive entities.

See [Low-Poly Aesthetic Design](../low-poly-aesthetic.md) for the detailed visual language, palette, shape rules, and first visual spike.

Current implemented visual spike: generated low-poly-inspired tile facets for rock, dug earth, and the Turnip Box. This is deliberately not a final asset replacement; it proves broad shaded planes can add toybox depth while keeping route/path overlays readable.

## Style pillars

### Legible chaos

Combat can become busy, but the player must always understand:

- Where the Turnip Box Heart is.
- Where heroes are going.
- Which creatures are fighting, idle, fleeing, or dead.
- Which rooms are active.
- Why a path is blocked or attractive.

### Rural absurdity

This is not generic hell-lord fantasy. The farmer origin should remain visible:

- Root cellar materials.
- Turnips, crates, tools, fences, drainage ditches.
- Repurposed farm structures becoming dungeon infrastructure.
- Monsters living among practical agricultural clutter.

### Cozy menace

The dungeon should feel weirdly domestic:

- Straw bedding in lairs.
- Treasury as buried jars, sacks, and hero junk.
- Warning signs written like farm notices.
- Monsters treated as difficult livestock.

## Early prototype palette

- Rock: dark purple/charcoal.
- Dug earth: warm brown.
- Heart / turnip box: red/orange cellar core with visible pale turnips/crate silhouette.
- Heroes: bright blue/cyan.
- Defenders: purple/magenta.
- Gold/greed: warm yellow.

This palette already works in the greybox because factions are obvious.

## Entity readability

Use shape language before detailed sprites:

- Heroes: blue/cyan role markers; the current greybox uses compact `F`/`T`/`S` labels while art is placeholder.
- Rats: small purple clusters.
- Bruisers: large blocky silhouettes.
- Supports: ring/halo markers.
- Workers: small neutral shapes carrying tools.

## UI tone

The UI can carry a lot of character without art burden:

- Greed titles: "Suspicious Cellar", "Known Nuisance", "Royal Concern", "Illegitimate Barony".
- Wave messages as rumor snippets.
- Tooltips written in farmer logic.
- End-run summary as official complaint or tavern rumor.

## Audio direction

Current implemented audio spike: `src/phaser/audioPresenter.ts` maps tiny generated WebAudio oscillator cues to dig, wave start, trap/disarm, steal, and ending moments. The decision is **go for generated cues** rather than asset churn: no downloaded sound pack, no license burden, and no ambient loop yet. Audio stays muted until the title card is dismissed so browser autoplay rules are respected, and `M` toggles generated cues after start with HUD `Audio: ON/OFF` feedback.

Later audio direction:

- Muted cellar ambience.
- Digging as earthy thumps.
- Rats as comic skittering.
- Heroes as muffled overconfident barks.
- Greed threshold as distant rumor/town-bell sounds.

No broader sound design is needed until the loop survives playtesting.
