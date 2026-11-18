# Illustrated cellar benchmark validation — 2026-11-18

This delivers the first playable graphics benchmark for [#39](https://github.com/utrost/Accidental-Overlord/issues/39), within [graphics backlog #38](https://github.com/utrost/Accidental-Overlord/issues/38). [The visual specification](../illustrated-cellar-benchmark.md) records the chosen direction and production follow-ups. [Generated sources and exact prompts](../art-sources/README.md) distinguish the four painted cutouts from native terrain, state art, and interface code.

## Tested local build

Clean code revision: `0274b01e06a6340a628c96bee78322c6288706e8`. [Artifact manifest](2026-11-18-illustrated-benchmark/release-manifest.json): `48748b4d6e3e1c44624512bbd60b12d822befb4a20321ce889dd3bf28d9df57d`. The retained artifact is `.tmp/releases/graphics-39`. Later evidence/documentation commits do not replace these tested bytes.

The primary loopback preview now serves this artifact at `http://127.0.0.1:5194/overlord/`; use `?art-benchmark=1` for the staged scene and `art/reference.html` for the reference sheet. [Primary activation](2026-11-18-illustrated-benchmark/primary-activation.json) records the retained previous P2 release. [Served-byte/cache verification](2026-11-18-illustrated-benchmark/served-primary.json) passes all 34 ordinary/cache-busted responses, including the four new PNGs and reference page. Public/Alice hosting was not changed.

## Visual comparison

| View | Before | Clean illustrated build |
|---|---|---|
| Phone planning | [390×844](2026-11-18-illustrated-benchmark/before/planning-390x844.png) | [390×844](2026-11-18-illustrated-benchmark/benchmark/planning-390x844.png) |
| Phone combat | [390×844](2026-11-18-illustrated-benchmark/before/combat-390x844.png) | [390×844](2026-11-18-illustrated-benchmark/benchmark/combat-390x844.png) |
| Desktop planning | [1440×900](2026-11-18-illustrated-benchmark/before/planning-1440x900.png) | [1440×900](2026-11-18-illustrated-benchmark/benchmark/planning-1440x900.png) |
| Desktop combat | [1440×900](2026-11-18-illustrated-benchmark/before/combat-1440x900.png) | [1440×900](2026-11-18-illustrated-benchmark/benchmark/combat-1440x900.png) |

Both sets use the same compact staged layout and costed setup, then independently capture first contact through actual simulation. The [before metadata](2026-11-18-illustrated-benchmark/before/benchmark.json) describes a working-tree process snapshot based on `624e947`, with the benchmark loader and the preceding graphics. Its dirty flag is true. The [final captures](2026-11-18-illustrated-benchmark/benchmark/benchmark.json) are from the clean retained artifact, include narrow/landscape planning and combat views, and use native wave controls with a manually advanced clock. They are art/control fixtures, not campaign balance or human evidence.

The [reference-sheet capture](2026-11-18-illustrated-benchmark/controls/reference.png) records source silhouettes, palette, frame sizes, grounding, and interface targets. [Mixed family and untouched-map captures](2026-11-18-illustrated-benchmark/visuals/visual-proof.json) include phone/desktop/grayscale fixtures and all seven normal starting maps selected through native mission buttons. Remaining vector roles are visible in the mixed fixture; the whole character family is not claimed finished.

## Behavioral and browser verification

- [Full source gate](2026-11-18-illustrated-benchmark/quality-gate.txt): 568 Vitest tests across 82 files, 8 Python release tests, recursive documentation checks, TypeScript, and production build. The existing large Phaser bundle warning remains.
- [Exact before/after recipe comparison](2026-11-18-illustrated-benchmark/recipe-comparison.json): all 17 full renderer-free campaign transcripts are identical, including commands, messages, wave summaries, goals, and endings.
- [Clean production browser result](2026-11-18-illustrated-benchmark/normal-browser/results.json): 59 checks. [Native replays](2026-11-18-illustrated-benchmark/normal-browser/native-replays.json) exercise 187 construction commands across 86 waves, including the complete 20-wave challenge, with HP/resources/spawns/defeats/escapes/losses matching the legal recipes. Native campaign replay uses accelerated/manual time; this does not establish human session duration.
- [Reduced-motion result](2026-11-18-illustrated-benchmark/reduced-browser/results.json): 42 UI/runtime/input/lifecycle checks; an additional full campaign replay is explicitly not run in this mode.
- [Targeted benchmark controls](2026-11-18-illustrated-benchmark/controls/results.json): nine HUD layouts, no title/progress overlap, bounded resource text and goal, blank panel areas consuming input, and native trap placement and inspection and Rat stationing with correct costs. Entering inspection exposes contextual risk labels; returning to Dig clears them. Four prepared textures remain, all at most 288×144, and the large source textures are removed from the manager.

Browser: Firefox 159.0, Canvas renderer, emulated TouchEvents. Existing checks retain 44-pixel controls, planning/result dialogs, mission selection and locks, timestamped timing, touch/pinch/input protection, and cleanup across twelve mission resets. No captured runtime errors or unhandled rejections occurred after readiness. [Machine-readable summary](2026-11-18-illustrated-benchmark/validation-summary.json).

## Remaining scope

[#40–#45](https://github.com/utrost/Accidental-Overlord/issues/38) remain open for the complete production pass: richer terrain and room composition, framing refinements, Scout/Inspector/Goblin and full pose families, full interface coverage, and expressive motion. The original PNG sources total 6,665,660 bytes; runtime texture preparation improves sampling/cache size but does not reduce that download. A finished mobile asset budget is not established by this proof.

Physical-phone performance, hardware WebGL behavior, touch comfort, role recognition by fresh players, and human play duration remain unobserved under [#34](../chapter-1-device-study.md). Public deployment remains [#15](https://github.com/utrost/Accidental-Overlord/issues/15). GitHub Actions was last unable to start because of the account billing/spending restriction; no remote-CI pass is claimed.
