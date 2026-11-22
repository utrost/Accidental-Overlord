# Construction, consequences and a farm worth defending

This contract owns the second eight improvements under [#85](https://github.com/utrost/Accidental-Overlord/issues/85): #88/#89 (UX), #96/#97 (UI), #102/#106 (humor), #112/#113 (mechanics). Testing remains local; human enjoyment and physical-phone usability remain open in #34/#52.

## Construction blueprint — #88

Preparation only. First supported commands are Dig, Lair and Treasury; at most 64 commands in an ordered sketch. PLAN opens the blueprint. Select a brush, tap cells, REVIEW, then explicitly COMMIT or CANCEL. Repeating the same command removes it; drag Dig deduplicates cells. A planned Dig can precede a room on that tile. Invalid steps are marked and the entire plan is uncommittable. Hover guidance and focus marks preview the same sequential candidate, including a room on its preceding planned dig. The quote runs ordinary unlocked command validation on a cloned candidate, including exact resource deltas, room-group capacity, pressure and lesson effects. It makes no charge or allocation. Confirm revalidates the whole domain and unlock set before applying the candidate once. Any changed quote needs another review. No refund, combat rewind or creature duplication is involved.

Ghost marks and sketches are ephemeral. Cancel, pinch, resize, another modal, run replacement, restore and phase change discard them without spending. Closing the blueprint review itself keeps the sketch. Unsupported tools must leave the sketch before ordinary construction resumes. No blueprint enters a checkpoint.

## Battle timeline — #89

The existing latest-battle report keeps the latest 96 decisive events in simulation order, with fixed-step tick, sequence, recorded position and available actor/effect amount. Earlier omissions are counted. Events include trap triggers/disarms, Door openings, citations, defender/intruder defeats, escapes, theft and crate damage. This is a trace, not a causal inference or full replay. SHOW focuses the recorded location and explicitly distinguishes it from current occupants. Active report navigation pauses combat and retains explicit resume. The next battle replaces the timeline; recent-24 aggregate trends remain separate. Import validation bounds and checks the trace.

## Compact inspection and tactical grammar — #96/#97

Compact inspection keeps stable native button nodes while live text changes, preserving an in-progress press and keyboard focus. It shares current inspection/intent models and occupies the existing 44px party/helper row. Stable identity keeps the card and world selection on the selected unit’s current tile without moving the camera; departure clears actions and the focus outline. Historical event locations remain fixed rather than following current occupants. Expanded detail lists all current occupants on the selected tile. Inspection spends nothing. A valid fired-trap action opens an explicit paid confirmation; commit checks the live trap and unlocks again. Lifecycle controls retain their existing rows.

Tactical layers separate routes, Guard territory and support reach, or combine them. Routes carry role letters, uncovered gaps crossed hollow rings, territory corner brackets/cross marks, Fungus reach a circled plus and Goose reach double circles. Escape paths carry chevrons. The key names every symbol; color is supplemental. Support uses shared open-path/Door rules and current budgets; territory is the geometric response boundary, not reachable-path coverage. Clean map hides optional layers. One persistent symbol layer draws above furnishings and below units/HP; it creates no per-cell objects or textures. Existing annotation budgets bound labels; reset/resize reuses those owners.

## Names, records and Jan — #102/#106

Defender names use a stateless cosmetic namespace over run seed, role and immutable entity ID; the visible ID disambiguates repeated names. No renaming or permanent progression. Names follow movement, FIND, checkpoint restore and the latest report's death records. Role, HP and intent remain primary. Personal figures describe only the bounded latest battle, never invented lifetime achievements. Names need no save fields or gameplay draws.

At most three cosmetic two-beat chains remember successful Lair, trap and Door construction, then an actual held encounter with resident staff/Lair, trap trigger or Door opening. Each setup/payoff occurs once in a run, regardless of reopening the optional ledger. Explicit wave numbers preserve ordering; terminal text quotes the actual historical event without promising survivors. Run reset clears the chains; v4 checkpoints validate and restore them. No dialogue tree or extra raid confirmation is added.

## Paid gossip — #112

Optional seeded preparation before raid 7 or later, below the 240-raid cap. Only a quiet world event, at least two visitors and a non-lead slot different from the requested role qualify. Treasure gossip replaces the first eligible non-lead slot with a Thief; safety complaints replace one with an Inspector. A fixed charge of 3 Loot + 1 Material has no applicable upgrade discount. Lead, count (maximum five), entrance, HP tuning, Rumor and ordinance remain unchanged. Ordinary live objective reachability and fallback apply to that specialist. No fixed teaching incident receives new roles. This is distinct from paying to waive an ordinance.

The review shows the exact ordered resulting party and charge; cancel spends nothing. Confirmation atomically validates the quote and commits the displayed quiet event/party once. Later construction cannot reroll it; reopening, WAVE and restore cannot charge again. The next raid returns to ordinary planning unless another gossip is bought. Retiring or finishing the farm with an unused paid future party keeps that commitment in the result checkpoint and grants no refund. No-choice party generation keeps the established seed namespace.

## Farm restoration — #113

Standard run only, after explicit raid-12 continuation, during preparation and before raid 240. Short contracts and the raid-12 finish/continue choice keep their existing rules. Sequential one-time milestones cost: farmhouse roof 12 Loot/8 Materials; orchard fence 20/12; kitchen 28/16. Total 60 Loot/36 Materials. Every purchase has an exact quote and separate confirmation, revalidates atomically and can fail without a partial charge.

The reward is finite visible story progress and an optional explicit ending after all three purchases. No healing, income, Rumor reduction, upgrade or permanent combat power. Ordinary retirement remains available; players can keep their reserves, buy a partial project, finish and continue, or separately confirm returning upstairs. The ending clears pending offers, retires once and uses the existing run-won lifecycle. No project is required to survive or retire. The 240-raid cap remains.

## Compatibility and evidence

This slice introduced seeded content `rumor-economy-v4`, checkpoint envelope schema 1. The v4 boundary adds validated story continuity, exact gossip-party commitments, finite project progress and bounded event traces. Earlier v3 exports are rejected for resume and preserved for raw export through SAVED RUN. No silent migration. The seed namespace remains `rumor-economy-v2`; no-choice gameplay tuning/streams are unchanged. Original authored incidents and Hold 20 remain save-free.

Automated comparisons must distinguish ordinary gameplay projections from newly recorded cosmetic/trace state, paid-choice policies from injected fixtures, native completed raids from imported histories, and browser layouts from actual phone/player observations. The [November 22 validation](playtest-notes/2026-11-22-next-eight.md) retains the clean artifact, legal policy comparisons, native replays and warm-browser compatibility checks. The [current screenshot gallery](screenshots/README.md) records source identity and evidence type for every image.

The subsequent [final-eight contract](final-eight-improvements.md) advances optional gameplay to v5 for map chunks, trap modules and Shieldbearers. This slice’s dated v4 validation remains evidence for its own artifact; use the [current record](playtest-notes/2026-11-22-final-eight.md) for the latest build.
