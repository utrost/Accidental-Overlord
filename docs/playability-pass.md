# Closer action, inhabited rooms and preparation choices

The five-improvement pass builds on the [six-character family](character-family.md). It keeps Phaser 2D, renderer-independent rules, the seven authored scenarios, save-free Chapter 1/Hold 20 and local-only release testing. Optional survival subsequently adds checkpoints under its [separate contract](rumor-economy.md).

## 1. Closer framing with explicit camera control

Starts use the compact 1.1 or desktop 1.3 zoom, focused four steps along the actual next Fighter route, with an allowance that keeps the entrance clear of the map controls on narrow/landscape screens. The first encounter is emphasized; the whole layout need not fit simultaneously. **VIEW**, **INFO → VIEW**, or **F** opens Fit, Follow fight, Entrance and Turnip Box actions. Off-screen landmark arrows in View keep the Box/entrance discoverable. Fit retains the full playable-floor overview, with tall-prop/label padding. The map toolbar sits below visible HUD/planning content and hides when that space is full; INFO remains available.

Follow is opt-in, uses a stable current engagement or an intruder nearer the Box, and stops moving between waves or while no intruder is present. View points toward an off-screen fight before showing landmark cues. Deliberate pan, zoom, inspection taps or tool selection stops follow. Rotation preserves a manual center and zoom; overview mode refits. Reduced motion replaces following with one explicit focus action. No simulation work waits for camera movement.

## 2. Event-driven combat and character motion

The existing painted ready poses are transformed in code rather than replaced with a new raster atlas. Movement has small steps/scurries; approaching attack readiness adds a small brace based on the actual progress/cooldown, then attack and recoil have separate short leans. Theft reaches for the sack; disarming crouches; filing uses a small writing motion. Escape retains its arrow/path and moving pose. Return-home movement retains HOME/WAIT state. A brief fading/tipping character and ground remnant distinguish a defeat from escape. These are bounded presentation objects, not occupied gameplay tiles.

Damage events carry the actual attacker id. Rat bites, Goblin spoon jabs and human strikes are drawn from that actor toward the victim; crowded scenes do not guess an attacker. Damage/cooldowns remain immediate and identical to the previous simulation. Poses expire after 180 ms recoil, 220 ms attack, or 420 ms specialist work; locomotion follows the existing 180 ms visual move. Reset/death cancels the body's motion state. Effects remain capped at twelve.

Reduced motion keeps static poses, immediate movement, health/intent, short static hit marks and fading feedback; no camera shake or automatic following. More detailed limb/weapon sprite animation can extend this procedural vocabulary later. This pass does not claim a hand-painted multi-frame atlas or hardware-device performance.

## 3. Connected, inhabited rooms

`roomComposition.ts` consumes the shared deterministic room groups. Each Treasury group has one storage chest; supporting tiles hold sacks/baskets over a connected boarded floor. Lairs retain one real bed per tile, varied blankets/straw, and a single shared bowl/furnishing for a connected group. Single cells, strips, L shapes and joins use the same rule. Joining tiles recomposes the group rather than stacking old props.

Boundaries retain corridor openings. Furniture remains low and below character depth; shared traps and Guard Zones keep separate readable layers. Bed occupancy follows actual creatures and updates without rebuilding terrain. Sparse back-wall roots, timber and static warm light reinforce the cellar across all maps. Decorations never enter navigation/collision state or change capacity, attraction, costs or pressure.

## 4. One preparation board

**PLAN**, **O**, or **INFO → GOAL** collects actual next-wave composition, reachable per-role objectives and paths, current coverage, first gaps, available defender budget, construction costs, paid rearming and Rumor pressure. **SHOW NEXT-WAVE ROUTES** enters inspection and overlays role-labelled routes. The ordinary Box route remains available outside planning.

Coverage counts current posts/home territories and applicable armed traps, not predicted damage or a promise of victory. Defenders may need to walk; Scouts disarm traps. Targeting and paths use the same next-wave state and shared specialist/navigation rules as spawning. Locked construction tools are omitted from costs. Existing mission teaching, mastery, risk and attraction detail remain scrollable.

## 5. Competing later-mission supplies

Missions 4–6 offer an optional one-time trade before wave one. Choose through Plan; keeping current stores or starting without a trade preserves the existing budget and strategy. Affordability, phase, mission membership and the one-choice limit are enforced in `applySupplyPlan`, shared by UI and legal recipes. Rejection changes nothing. Choices cannot be changed after spending their benefit, reset clears them, and result/goal cards identify the chosen plan.

| Incidents | Choice | Actual change | Opportunity cost |
|---|---|---|---|
| Municipal Rating / Door Aspirations | Hire defenders | +2 Loot, −4 Materials | One more paid Rat; two fewer traps or Doors |
| Municipal Rating / Door Aspirations | Bring tools | −2 Loot, +4 Materials | Two traps or Doors; one fewer paid Rat, no excavation |
| Known Nuisance | Supply cart | −1 Loot, +4 Materials, +8 Rumor | Materials cheaper than digging, with earlier pressure thresholds |
| Known Nuisance | Work quietly | +2 Loot, −6 Materials, −8 Rumor, floored at zero | Quieter pressure costs construction resources; rebuilding them costs more Loot and raises Rumor |

The first five missions retain their fixed teaching parties; their supply decisions trade real building/defender budgets. The finale's Rumor changes feed the existing bounded wave-3+ pressure rule, with its actual preview. No extra permanent progression or new mandatory mastery rule is introduced. Six additional legal recipes prove both branches can win. The quieter finale recipe explicitly pays three extra digs to recover the Materials it surrendered; the report records those costs and Rumor, rather than injecting resources.

## Verification

[Clean-build results and before/after evidence](playtest-notes/2026-11-18-five-improvements.md) pin the tested revision, artifact, timings and limits.

Use `npm run check`, regenerate the legal report, then run `scripts/browser-smoke.py --all-recipes --touch-input` against a clean retained artifact with its matching replay JSON. The original seventeen recipe transcripts must remain identical; the six new supply recipes add real native UI selections before their command schedules. `scripts/capture-playability.py` records all seven starts at four viewports, native camera/planning controls, manual intent through rotation, room-shape joins, timed real-clock motion sequences with frozen injected rules, and reset bounds. Run it again with `--reduced-motion`.

Fixtures establish presentation only. Legal replay establishes reproducibility. Physical-phone comfort, loading, recognition and human duration remain [#34](chapter-1-device-study.md); public/Alice deployment remains deferred.
