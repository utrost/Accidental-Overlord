# Final eight cellar improvements

Implementation contract for #87, #100, #104, #105, #107, #109, #110 and #114. These additions retain save-free authored incidents and renderer-independent rules. The optional survival content version advances to v5; earlier exports are retained for download rather than silently reinterpreted.

## Preparation undo

The latest 20 successful ordinary construction commands, paid trap rearms, module replacements and atomic blueprints can be undone, in reverse order. A snapshot includes resources, lesson/story effects, entities and the scene creature allocator. Presentation messages do not invalidate history. Every other domain mutation invalidates history; WAVE, replacement/reset/import and progression clear it explicitly. Combat purchases cannot enter preparation history. Rejected commands add nothing. Undo itself grants no refund beyond restoring that exact transaction. History is transient and never saved. An ID can be allocated again only after its entire uncommitted preparation transaction has ceased to exist; combat and persisted history cannot reuse it.

## Optional trap modules

Only Rumor Economy permits module replacement, in quiet preparation. A new trap is the existing Spike Trap: unchanged purchase, damage and paid rearm. Replacing any module costs 2 Materials, preserves its armed/fired charge and has no refund; replacing with the current module is rejected. There is no removal/salvage action. Spring and alarm rearm cost 2 Materials, one charge, unaffected by spike damage/reset upgrades. All modules trigger on a non-Scout entering the tile, and Scouts disarm all modules. Spring does zero damage and returns the intruder to its immediately previous legal tile, through no closed Door; it consumes the charge even if pushback cannot occur. No automatic rearm or repeat-push loop exists. Alarm does zero damage and marks that intruder for 3 simulated seconds. Living Rat/Goblin defenders within 3 open-path steps may respond outside their ordinary post; support units do not respond. Existing adjacent combat wins target priority. No movement, attack, health or support budget bonus is granted. At most five marked intruders and 24 responders exist. Reports distinguish module triggers from damage.

## Shieldbearer

Optional seeded parties can contain at most one Shieldbearer from raid 8, replacing a nonlead Fighter without increasing the five-person budget. It has 7 base HP, ordinary per-wave health growth, 1 melee damage, 0.9 second attacks and 1.35 tiles/second movement. It targets the Box and cannot open closed Doors. Its facing is the last actual orthogonal movement direction; before moving it faces the first route step (east fallback). It protects itself and orthogonally adjacent non-Shieldbearer allies by reducing melee damage by 1, to a minimum of 1, when the attacker's projection along its facing is positive. Same-cell and side/rear attacks bypass protection. Protection never stacks, crosses a closed Door/rock, or affects traps, healing or slowing. Prevented HP is reported separately, never credited as damage. The facing marker and inspection explain this rule; flanking is the counterplay.

## Authored map assembly

Survival keeps the 20×20 board, entry at 0,0, Box at 10,10 and expansion attachments at 0,10 / 11,10. Three 3×3 authored chunk types (alcove, elbow bypass, broad junction) occupy two fixed sockets, at rows 3–5 east of the spine and rows 7–9 west, touching column 10 through declared ports. Allowed transforms are identity and vertical reflection within the socket; no arbitrary rotation, translation, objective or entrance relocation. Each seed deterministically chooses a chunk/transform per socket with at most four candidate attempts. A validator checks dimensions, unique objective, connected open cells, ordinary entry→Box routing with all Doors closed, at least 24 buildable cells and both expansion seams. Invalid libraries/candidates use the known-valid authored baseline. Checkpoints store exact terrain and selected chunk IDs; v4 seeds are not migrated. The preview uses the same generated state as the new run.

## Presentation vocabulary

Audio uses generated Web Audio envelopes only (zero downloaded audio bytes), gesture-gated startup, independent 0–100% mix volume/mute, four concurrent voices, at most eight cue starts/second and 120 ms per-cue suppression. Door timber, Goblin spoon, Goose honk, trap, citation and existing cues follow actual events. Text, HP, module and event indicators provide equivalent information without audio. Nodes disconnect on ending and all voices stop on reset/shutdown/mute.

Preparation routines: Rat bedding, Goblin spoon polishing, Goose clipboard; eligible only in quiet preparation with a living idle defender, at most one small prop per defender, 24 total. They stay at the occupied cell, never alter state or resources and are suppressed during pause, combat, reduced motion and replacement. Cosmetic timers use presentation time.

Defeats: Fighter/Shieldbearer dropped shield, Thief sack, Inspector scattered forms, generic crossed remnant for other roles. Only actual defeat/loss events create them, never escape; at most 12 effect objects shared with existing feedback, at most 600 ms lifetime. Reduced motion shows a static crossed prop for 240 ms. Effects are cosmetic, below labels and cleared on reset/restore/shutdown.

Optional citation paperwork derives only from recorded evidence-inspected timeline entries and their real tile evidence category. At most three recent forms in the current report, deterministic title variants, no mandatory modal or new resource effect. Every joke states the real immediate Rumor and separate escape consequence. Historical forms remain historical when the map changes; papers have no map occupancy.

Selected-tile focus explicitly uses transparent fill: its outlines remain above props while the selected bell, coil, bedding and other state art remain visible. This corrects the graphics object’s opaque default fill.
