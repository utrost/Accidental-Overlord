# Illustrated character family

Implementation of [#42](https://github.com/utrost/Accidental-Overlord/issues/42), following the [playable cellar benchmark](illustrated-cellar-benchmark.md). The original six roles use transparent painted sprites in the same warm storybook family. That original visual pass did not change simulation content or costs. Optional Rumor Economy subsequently adds Fungus Tender, Angry Goose and Priest, with separately documented [rules](rumor-economy.md), [provenance](art-sources/README.md) and [original optional-role validation](playtest-notes/2026-11-18-extended-cellar.md); the shared sheet now shows ten roles, including the later Shieldbearer.

## Size and role cues

Open `/overlord/art/characters.html` for the [equipment and silhouette sheet](../public/art/characters.html). The phone samples use the measured mixed-scene zoom 0.719056974 at 390×844; desktop uses 1.3 at 1440×900. These are CSS-pixel samples of the actual game exports. Fit varies with the authored map and viewport; the preferred compact zoom is 1.1 and the minimum for original maps is 0.55. Expanded seeded boards permit an overview down to 0.15. Narrow/short-landscape scenes therefore require pan/zoom or inspection for detail. Do not infer that fine features are legible at every fit scale.

| Role | Large shape and equipment | Neutral/action-ready pose | Grayscale distinction to assess |
|---|---|---|---|
| Fighter | Round shield, domed steel helmet, broad body | Planted boots; sword lowered in front | Round shield and helmet; the widest armored stance |
| Thief | Pointed low hood and bulky sack | Bent knees, forward lean, lockpick held out | Low hood, projecting sack and crouched outline |
| Scout | Tall pointed cap, large cream feather, staff and rolled map | Upright forward lean, map in hand | Feather and pointed cap rise above the other humans; staff/map break the outline |
| Inspector | Square hat, long straight coat, large cream clipboard | Upright planted stance, quill raised | Flat hat top and pale rectangular clipboard contrast with the Scout's tapered shape |
| Rat | Low horizontal body, round ears, long curved tail | Alert nose and forward paws | Lowest silhouette; rounded ears and curved tail |
| Goblin | Wide pointed ears, oversized spoon, short bent legs | Spoon raised, hand on hip, toothy grin | Wide lateral ears and large spoon bowl; clearly taller than Rat and shorter than humans |

Village clothing is teal/cream/brown. Inhabitants use plum fur or plum clothing, with olive skin on the Goblin. Color supports the shapes; it does not replace role labels, live inspection or named health information. Tiny lockpick, spectacles, quill and facial expression are large-art details, not reliable phone-size role cues. Equipment reinforces current roles and adds no weapon or ability rule.

## Presentation contracts

The [shared frame manifest](../src/phaser/storybookAssets.json) owns display frame, anchor, export path and source name. Human frames are 48–56 world pixels high; Rat is 22.6, Goblin 38, and Fungus/Goose 44. Transparent frame widths are not hitbox widths. Feet/paws share the tile's ground anchor; images do not move the logical occupied tile. Source frames are uncropped. Same upper-left light, front three-quarter view, restrained outlines and textured cloth/wood apply throughout the family.

`EntityRenderer` owns image creation, movement, labels, HP and effects; the UI camera ignores world sprites. Existing isometric depth conventions and transient effect limits remain. Images reuse a shared texture per kind. Hero label anchors move to −65 and HP to −57 world pixels, clear of the Scout's feather and Inspector's hat; Rat/Goblin bars also sit above their bodies. Initial framing reserves 76 pixels above the highest floor for these labels. Visible body height informs inspection, with the existing 44-screen-pixel minimum on touch. When occupants coincide, one body may cover another; tile inspection lists every occupant and HP/intent at that tile.

The original six-role pass introduced no persistent selection glow, attack flash, animation time or simulation state. Reduced motion retains the existing behavior. The old vector drawings remain explicit missing-texture fallbacks. Resets destroy image instances, bars, labels, effects and tweens while retaining shared game textures. The original six-role pass used seven textures including the Box; the current ten-role family uses eleven.

## Sources and exports

[Source record](art-sources/README.md) retains unmodified originals, exact prompts/style references, hashes and anchors. The source workflow is flattened PNG + prompt + metadata; layered painting or a skeletal rig is not claimed. The separate ImageMagick export command reduces and encodes RGBA PNGs without cropping or retouching originals. At the six-role baseline, seven served files totaled 261,294 bytes; the former four high-resolution game-loaded sources totaled 6,665,660. The current ten exports total 363,321 bytes. The reference sheet loads the same small exports. This measures encoded asset size and theoretical decoded RGBA size, not device performance.

## Animation handoff for #45

The later [playability pass](playability-pass.md) implements an event-driven procedural motion vocabulary using these ready images. It adds steps, bites/jabs/strikes, recoil, specialist work, defeat and escape/home feedback without a new raster atlas. The pose/frame list below remains the extension guide for more detailed painted limb animation, not a claim that a multi-frame atlas has been supplied.

The single image per role is an expressive ready pose, not an animation sheet. Further art may use the following presentation frames/poses with the same frame sizes and anchors:

| Family | Required follow-up poses |
|---|---|
| All six | Ready/idle; two alternating movement contacts and a passing pose; recoil; defeated/exit treatment |
| Fighter | Shield brace, sword anticipation/contact/recovery |
| Thief | Sneak contacts, reach/grab sack, loot escape, close combat |
| Scout | Look/map check, kneeling disarm, escape, close combat |
| Inspector | Clipboard check, write/stamp evidence, paperwork escape, close combat |
| Rat | Scurry contacts, bite anticipation/contact/recovery, home rest |
| Goblin | Hop/step contacts, spoon jab anticipation/contact/recovery, guard/home rest |

Keep equipment inside the full frame; use anchor-aligned sibling frames in a future atlas rather than independently cropped exports. Attach presentation to existing movement/damage/objective/death events. Visual anticipation must not delay a hit, advance a route or change cooldowns; interrupted movement/reset must cancel temporary poses. Retain reduced-motion alternatives and the effect/object caps. Additional painted directions, atlas packing and limb-pose timings remain possible future art work. #45 is complete through procedural motion; it does not claim a painted multi-frame atlas.

## Review evidence

[Clean-build validation and captures](playtest-notes/2026-11-18-character-family.md) pin the actual tested source, artifact, browser, results and limitations.

`scripts/capture-visual-proof.py` records mixed scenes with role letters both present and hidden, in color/grayscale at four viewports, plus the seven untouched authored maps when passed `--all-layouts`. `scripts/capture-character-family.py` checks six Image kinds in adjacent crowd fixtures, native mouse/emulated-touch body inspection with no resource changes, above-body HP placement, real combat/event effects, effect expiry, sixteen full-family create/reset cycles and the reference sheet. Fixtures inject entities/resources and are presentation evidence only. Campaign replay remains a separate legal-command check. Physical-phone performance, fresh-player recognition and human comfort remain [#34](chapter-1-device-study.md).

## Optional mode — reviewed 2026-11-20

[Rumor Economy](rumor-economy.md) implements standard twelve-raid play, three short contracts (12/15/18), nine upgrade tradeoffs, finite Fungus/Goose support and Priest healing, authored expansion and announced events. Standard success offers ordinary or Restless continuation up to 240 raids with explicit retirement. Versioned local preparation checkpoints support resume/export/import; interrupted combat returns to preparation. Chapter 1 and Hold 20 remain save-free. Unbounded procedural worlds, later chapters and permanent campaign progression remain future design. See the [current state](current-prototype.md) and [active roadmap](roadmap.md).

The [final-eight pass](final-eight-improvements.md) adds a generated Shieldbearer with a broad rectangular pavise, teal intruder clothing and a live code-drawn direction marker. [Original and prompt](art-sources/shieldbearer-prompt.json) join the same uncropped export pipeline. Idle bedding/spoon/clipboard routines and crossed shield/sack/paper defeat props are authored TypeScript graphics, with no additional textures. They remain cosmetic and bounded; reduced motion suppresses routines and uses static crossed remnants.
