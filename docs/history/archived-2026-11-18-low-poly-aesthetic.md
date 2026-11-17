> Historical snapshot archived on 2026-11-18. Statements, metrics, and future tasks below describe the earlier document; they are not current validation. See the [current prototype](../current-prototype.md) and [active roadmap](../roadmap.md).

# Low-Poly Aesthetic Design Document

## Intent

Accidental Overlord should move toward a **low-poly diorama** look: readable, charming, angular, and tactile, like a small tabletop dungeon made from carved paper, painted wood, and toy pieces.

The goal is not realism. The goal is a coherent visual language that supports the mechanics:

- The map must stay readable at phone size.
- Dungeon layout must be understood immediately.
- Units must have strong silhouettes.
- Comedy should come from contrast: serious heroic fantasy entering a practical farmer-made cellar fortress.

## One-sentence art direction

A low-poly isometric cellar-dungeon diorama where rural farm materials gradually mutate into an accidental monster fortress.

## Style pillars

### 1. Readable low-poly, not noisy low-poly

Low-poly means simplified planes, facets, and strong silhouettes. It does **not** mean visual clutter or tiny triangles everywhere.

Use:

- Broad, flat-shaded planes.
- Limited detail per tile.
- Clear material blocks.
- Strong outline/edge contrast where needed.
- Few but meaningful highlights.

Avoid:

- Speckled texture noise.
- Over-detailed floor patterns.
- High-frequency cracks on every rock.
- Camera angles that hide paths behind walls.

### 2. Toybox / board-game physicality

The world should feel like something placed on a table:

- Chunky terrain pieces.
- Creatures like small stylized figurines.
- Rooms as readable board-game zones.
- Hero parties like bright pieces invading the board.

This supports the strategy layer: the player should feel like they are shaping a physical tactical model.

### 3. Rural absurdity

The low-poly look should not become generic fantasy. The farmer premise should remain visible:

- Wooden planks, crates, root baskets, fences, muddy drainage, straw, turnips.
- Farm tools repurposed as defenses.
- Treasury piles made of jars, purses, shields, and hero junk.
- Monsters sleeping in practical bedding rather than evil lairs.

### 4. Cozy menace

The dungeon should be threatening, but not grimdark.

- Warm cellar browns against cold heroic blues.
- Monsters look dangerous but slightly domestic.
- The Heart should feel like the original turnip crate/root-cellar core, not a demonic organ or magic relic.
- As greed rises, the visual language can shift toward true overlord territory.

## Camera and projection

### Preferred presentation

Keep the game fundamentally **isometric/top-down readable**, even if assets become 3D-style low-poly.

Recommended approach for web MVP:

- Continue Phaser 2D gameplay grid.
- Use low-poly-inspired 2D sprites/tiles first.
- Treat every tile as an isometric diamond with shaded facets.
- Use fake height, shadows, and facet planes instead of real 3D until the loop is proven.

A full 3D renderer is not needed for MVP. If real 3D is explored later, it should be a separate spike because it affects tooling, camera, path visibility, performance, and mobile input.

### Visual angle

- Isometric 2:1 grid remains the base.
- Walls should be low enough not to hide units.
- Tall props should sit near tile backs/corners or become transparent on hover/selection later.

## Shape language

### Tiles

- Rock: chunky dark faceted diamonds, slightly raised.
- Dug earth: lower, warmer, smoother, with a few broad planar facets.
- Rooms: dug tiles with colored insets and simple props.
- Heart: distinct crate/turnip-box shape, red/orange glow, central anchor.
- Entry points: bright/cold edge markers with heroic banners/torchlight.

### Heroes

Heroes should read as intruders immediately:

- Palette: blue/cyan/silver/white.
- Silhouette: upright, bright, pointy, self-important.
- Low-poly shape: angular helmet/shoulders, tiny sword/spear silhouettes.
- Motion: confident until morale breaks.

Role cues:

- Fighter: shield wedge.
- Thief: small hooded triangle, quick movement.
- Torchbearer/scout: warm torch dot, visibility cone later.
- Priest: pale/gold cross-like staff shape.
- Knight: large silver block, slow.
- Inspector: scroll/clipboard silhouette, absurdly non-combatant.

### Defenders

Defenders should feel like inhabitants rather than placed towers:

- Palette: purple, magenta, earthy red, fungal green.
- Silhouette: low, broad, asymmetrical, creature-like.
- Rats: small dark-purple triangular clusters with bright eyes.
- Goblins: hunched angular shapes with oversized heads/tools.
- Trolls: big blocky boulders with arms.
- Fungus creatures: faceted caps, pale green glow.
- Workers/imps: tiny tool-carrying pieces.

### Farmer / Overlord presence

The farmer does not need to be directly controllable in MVP. If represented:

- Small plain figure near the Turnip Box Heart or UI portrait.
- Straw hat / pitchfork silhouette.
- Gradually gains more ridiculous title props as greed increases.

## Material language

Use a small material set so assets stay consistent:

### Earth and rock

- Dark purple-brown base.
- Faceted side planes.
- Warm exposed dirt for dug paths.

### Wood

- Low-poly planks, fences, crates, beams.
- Slightly orange/brown to contrast rock.

### Straw / roots / turnips

- Straw as simple yellow angular strokes or patches.
- Turnips as small off-white/purple props.
- Roots as broad curved dark shapes, not thin noisy lines.

### Metal / hero gear

- Cool blue-grey highlights.
- Clean angular shapes.
- Should contrast with dirty organic dungeon materials.

### Gold / greed

- Saturated warm yellow.
- Used sparingly so it remains a gameplay signal.

## Palette

### Base palette

- Background void: `#151018`
- Deep rock: `#2a2530`
- Rock edge: `#41394a`
- Dug earth: `#574235`
- Dug edge: `#8a694d`
- Wood: `#8b5a35`
- Straw/turnip leaf warmth: `#c59f4a`
- Heart / turnip box red: `#b53d4a`
- Heart / turnip box glow: `#ffd08a`
- Defender purple: `#c76dff`
- Hero blue: `#6db7ff`
- Gold: `#f2c84b`

These can stay close to the current greybox palette so the prototype evolves rather than resets.

### Greed escalation palette

Greed should be visible over time:

1. **Suspicious Cellar** — mostly earth, wood, straw.
2. **Known Nuisance** — more gold highlights, clearer room markings.
3. **Royal Concern** — banners, warning signs, reinforced structures.
4. **Illegitimate Barony** — dramatic red/orange lighting, monster infrastructure, trophy clutter.

## UI and typography

The UI should remain plain and readable. Let the text carry the comedy.

- Use simple dark panels with warm text.
- Avoid ornate fantasy frames until later.
- Greed title should be prominent.
- Buttons can look like wooden board-game labels.
- On mobile, controls must be large and bottom-aligned.

Potential UI labels:

- Gold = `Loot buried`
- Greed = `Rumor`
- Heart = `Turnip box integrity`
- Wave = `Visitors`

These may be fun, but do not rename everything until onboarding is clear.

## Animation direction

Low-poly animation should be simple and snappy:

- Digging: tile drops from rock height to dug height with dust puff.
- Rats: jittery skitter hops.
- Heroes: confident bobbing march.
- Combat: short squash/pulse and impact flash.
- Death: piece tips over or pops into loot.
- Turnip box damage: shake + glow flicker.

Do not build full skeletal animation early. Use tweens and sprite swaps first.

## Implementation strategy

### Stage 1: Low-poly-inspired 2D greybox

Keep Phaser 2D. Improve the current vector shapes:

- Add shaded facets to diamonds.
- Add per-tile shadow plane.
- Add simple low-poly props for the Turnip Box Heart, entry, rats, heroes.
- Add hover/selection outline.
- Add mobile-safe HUD/buttons.

### Stage 2: Sprite/tile asset pass

Create a small consistent tileset:

- Rock tile.
- Dug tile.
- Turnip Box Heart tile.
- Entry tile.
- Treasury marker.
- Lair marker.
- Rat, fighter hero, thief hero.

Keep asset count tiny. The goal is proving style, not content volume.

### Stage 3: Diorama polish

Add:

- Ambient shadows.
- Height hints.
- Room props.
- Greed escalation overlays.
- More creature/hero silhouettes.

### Possible later 3D spike

Only after the 2D loop works, test whether a real low-poly renderer is worth it:

- Phaser + pre-rendered low-poly sprites.
- Three.js/Babylon.js for actual 3D.
- Blender pipeline to render isometric sprites.

The decision should be based on readability, asset workflow, mobile performance, and development speed.

## Asset production rules

- Every asset must be readable at 1× phone size.
- Every faction must be identifiable by color and silhouette.
- Every gameplay-relevant object must be clearer than decorative props.
- Prefer 3–5 large planes over many small details.
- One asset should be testable in-game before producing a set.

## First visual spike

Status: partially implemented for playtest. The current code adds a tested renderer-free facet plan in `src/phaser/tileFacetRenderer.ts` and Phaser draws broad top/left/right facet planes over rock, dug earth, and Turnip Box tiles. This proves the cheapest tile-family direction without replacing entities or room props yet.

Create a single-screen style test, not a full art pass.

### Goal

Replace the current flat diamonds/circles with low-poly-inspired vector shapes while preserving all gameplay. Current scope is tile-family facets only; entity silhouettes remain a later pass.

### Tasks

1. Landed: add a tested tile facet render plan with top/left/right facet colors.
2. Landed: draw broad rock/dug/Heart facets over the existing diamonds, with path-overlay-safe alpha.
3. Pending: draw the Heart as the original faceted turnip crate/root-cellar core rather than an imported placeholder crate.
4. Pending: draw rats as tiny purple triangular clusters.
5. Pending: draw heroes as bright blue low-poly pawn shapes.
6. Verify on desktop and phone via the Tailscale preview URL during playtest.

### Success criteria

- Screenshot should read as more low-poly/isometric than the previous flat grid, while remaining recognizably greybox.
- Player can still distinguish rock, dug path, Turnip Box Heart, rats, heroes.
- Mobile HUD remains usable.
- `npm run build` passes.

## Non-goals for the first art pass

- No full 3D engine.
- No Blender pipeline yet.
- No large tileset.
- No procedural terrain generation.
- No animation system rewrite.
- No polished UI skin.

## References to keep in mind

Not direct copying targets, but useful mental anchors:

- Low-poly mobile dioramas.
- Board-game terrain pieces.
- Stylized isometric tactics games.
- Cozy farming-game props, corrupted by dungeon logic.
- Dungeon Keeper mood filtered through a toy model and rural comedy.
