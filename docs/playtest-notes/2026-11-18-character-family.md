# Six-character family — local validation, 2026-11-18

[Issue #42](https://github.com/utrost/Accidental-Overlord/issues/42) completes the painted family with Scout, Inspector and Goblin, following the [#39 benchmark](2026-11-18-illustrated-benchmark.md). All six current roles now use the same generated storybook treatment. [Character specification](../character-family.md), [equipment/size/silhouette sheet](../../public/art/characters.html), and [originals, exact prompts and export provenance](../art-sources/README.md).

## Tested build

- Clean game source: [`bf95a578400bfad9906ebf75e032565085023d59`](https://github.com/utrost/Accidental-Overlord/commit/bf95a578400bfad9906ebf75e032565085023d59), `dirty: false`.
- Artifact: `2b371724e635d86172d5f0faa19b516bbe1ba0a5794f4e631a609fd6e4d4a1b1`, retained locally at `.tmp/releases/characters-42`. [Manifest](2026-11-18-character-family/release-manifest.json).
- Local preview: `http://127.0.0.1:5194/overlord/`; character sheet at `/overlord/art/characters.html`, playable staged map at `/overlord/?art-benchmark=1`.
- [Activation](2026-11-18-character-family/activation-primary.json) retains the previous benchmark release. [Served verification](2026-11-18-character-family/served-primary.json) checks 44 ordinary/cache-busted responses and cache policies. Seven game textures total 261,294 bytes; original PNGs are absent from the public artifact. Public/Alice hosting was not changed.

The later evidence commit adjusts capture/export tooling and documentation only. Source/public game files match the clean artifact revision above. Capture fixtures explicitly freeze the shared render/input simulation clock during inspection; the combat probe then resets that clock and advances the actual event path separately. They are not campaign balance or natural-duration observations.

## Visual comparison and interpretation

| View | Earlier benchmark: three roles still vectors | Complete painted family |
|---|---|---|
| Phone mixed scene | [390×844](2026-11-18-illustrated-benchmark/visuals/family-390x844.png) | [390×844](2026-11-18-character-family/visuals/family-390x844.png) |
| Desktop mixed scene | [1440×900](2026-11-18-illustrated-benchmark/visuals/family-1440x900.png) | [1440×900](2026-11-18-character-family/visuals/family-1440x900.png) |
| Phone, grayscale | [390×844](2026-11-18-illustrated-benchmark/visuals/family-390x844-grayscale.png) | [Role letters hidden](2026-11-18-character-family/visuals/family-390x844-no-letters-grayscale.png) |
| Desktop, grayscale | [1440×900](2026-11-18-illustrated-benchmark/visuals/family-1440x900-grayscale.png) | [Role letters hidden](2026-11-18-character-family/visuals/family-1440x900-no-letters-grayscale.png) |

The [reference capture](2026-11-18-character-family/characters/characters-reference.png) shows all six equipment/shape designs and game-size samples. Its [grayscale comparison](2026-11-18-character-family/characters/characters-reference-grayscale.png) removes the faction-color aid. Phone mixed-scene zoom is 0.719056974; desktop is 1.3. Narrow 320×568 fits at 0.55 and short landscape at 0.55528. Those smaller views preserve map/control access, but fine artwork needs inspection or zoom.

Authored distinctions visible in the comparison: Fighter's round shield and domed helmet; Thief's low hood and sack; Scout's tall feather and pointed cap; Inspector's square hat and rectangular cream clipboard; Rat's low body, round ears and tail; Goblin's lateral pointed ears, short body and broad spoon. Faces, lockpick, quill and spectacles are not reliable phone-size cues. Normal role labels remain enabled. This is visual inspection of authored differences, not measured recognition by a new player.

[Adjacent crowd, phone grayscale without letters](2026-11-18-character-family/characters/crowded-no-letters-grayscale-390x844.png), [desktop combat](2026-11-18-character-family/characters/crowded-combat-1440x900.png), and [phone inspection](2026-11-18-character-family/characters/crowded-inspected-390x844.png) check body overlap, supporting health bars, selection and effects. HP bars sit above their own bodies; image-height picking finds each role. Adjacent/overlapping actors still require labels or inspection in a dense fight. The animation handoff remains #45; this pass supplies one expressive ready pose per role and defines the required future frames.

## Automated results

- [Full source quality gate](2026-11-18-character-family/quality-gate.txt): **568 Vitest tests / 82 files**, **8 Python release tests**, recursive documentation checks, TypeScript and production build. Existing large Phaser chunk warning remains.
- `npm run art:export -- --check`: seven image exports and the shared public frame/export records reproduce exactly with the recorded ImageMagick version. All original hashes remain intact. Encoded game sprites fall from the previous four-source 6,665,660 bytes to 261,294 bytes for seven assets, a 96% reduction; theoretical decoded RGBA totals 691,728 bytes. This is an asset-size measurement, not a physical-phone performance claim.
- [Exact renderer-free comparison](2026-11-18-character-family/recipe-comparison.json): complete `runs` arrays for all **17** legal success/control recipes are identical to clean `0274b01`, including commands, messages, HP/resources, wave summaries, goals and endings. No simulation/content/statistics files changed.
- [Normal browser result](2026-11-18-character-family/normal-browser/results.json): **59 checks**, with **17 native strategies / 187 construction commands / 86 waves**. [Transcripts](2026-11-18-character-family/normal-browser/native-replays.json) include full Hold 20 and match expected HP, resources, spawning, defeats, escapes, defender losses and lessons. Replays use accelerated/manual time. [Challenge ending](2026-11-18-character-family/normal-browser/challenge-victory.png).
- [Reduced motion](2026-11-18-character-family/reduced-browser/results.json): **42 checks**. An additional full native campaign replay is not run in this mode.
- [Dedicated character proof](2026-11-18-character-family/characters/character-proof.json): **16 crowd states**, **24 native mouse inspections + 24 emulated native touch inspections** across four viewports, with no resource or frozen-entity changes; six image types and correct shared textures; above-body bars; real damage events/HP changes; effects expire; **16 complete six-role creation/reset cycles** leave zero entity objects, labels and tweens while retaining exactly seven textures. Both wide and narrow reference pages fit; all 24 sheet images load. No captured runtime errors after readiness.
- [Mixed/map proof](2026-11-18-character-family/visuals/visual-proof.json): **27 captures**, including color/grayscale with letters present/hidden at four sizes and all seven unique untouched starting layouts selected through native mission buttons. Broad browser checks additionally retain input protection, timestamped timing, 44-pixel controls, resets, locks, endings, recaps and [touch gestures](2026-11-18-character-family/normal-browser/touch-gestures.json).

Browser: Firefox 159.0, Canvas renderer. Touch is emulated native browser input. [Machine-readable summary](2026-11-18-character-family/validation-summary.json).

## Remaining evidence and work

Physical-phone loading, hardware WebGL, comfort, natural session duration and fresh-player role recognition remain unobserved under [#34](../chapter-1-device-study.md). No phone/player is available during this pass. Public deployment remains #15. Account billing/spending previously prevented GitHub Actions from starting; local results above do not imply a remote-CI pass.

The remaining graphics production work is terrain/landmarks (#40), framing (#41), inhabited rooms (#43), interface coverage (#44) and motion (#45). The small framing allowance here only accommodates the taller character labels and preserves the 320-pixel start-map fit; it does not close #41.
