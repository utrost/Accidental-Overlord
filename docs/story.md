# Story Direction

Narrative direction with current delivery notes reviewed 2026-11-20. The [current prototype](current-prototype.md) and [active roadmap](roadmap.md) distinguish implemented systems from future story possibilities.

## Core premise

A turnip farmer named **Jan Janssen** accidentally becomes the villain of a growing heroic legend.

Jan did not set out to rule anything. He wanted quiet and one good box of turnips stored safely in the cellar. The first adventurer mistook the root cellar for a forgotten crypt and, inexplicably, tried to loot the turnips. Jan defended himself. The hero's gear was hidden nearby, but the real prize — the sacred, stupid, initial box of turnips — stayed in the cellar. Rumors grew. More adventurers came. The defensive cellar slowly became a dungeon, then a lair, then a regional problem.

The heroes do **not** know the prize is turnips. That misunderstanding is the point: every role invents a better explanation than vegetables. Fighters think Jan guards a relic chest. Thieves hear about shiny loot. Scouts see suspicious floor spikes. Inspectors eventually decide the cellar is an unlicensed hostile workplace.

## Tone

- Playful, dry, and slightly absurd.
- The farmer remains sincere: everything is self-defense, even when the turnip patch has a moat.
- The world gets more dramatic faster than the farmer does.
- Heroes speak in genre clichés; the farmer responds with rural practicality.

## Narrative engine

The story is not a linear campaign first. It is a justification for systemic escalation:

- More visible loot attracts more attention, but the object the farmer actually defends is still the turnip box.
- More defeated heroes create bigger rumors.
- Bigger rumors attract stronger parties.
- Stronger parties force deeper excavation and stranger allies.

This makes **greed** the central narrative/statistical pressure meter.

## Escalation ladder

### Act 1: Root Cellar Misunderstanding

- Enemies: amateur adventurer, bard, apprentice thief, village tough.
- Rooms: Turnip Box Heart, Rat Nook, Coin Pile.
- Creatures: rats, angry geese, cellar spiders.
- Mood: comic accident.

### Act 2: The Rumor Economy

- Enemies: organized parties with roles: tank, torchbearer, priest, archer.
- Rooms: Lair, Treasury, Guard Post, Training Pit.
- Creatures: dire rats, goblin tenants, cave dogs.
- Mood: the farmer starts making deliberate defensive improvements while still claiming innocence.

### Act 3: Royal Attention

- Enemies: knights, tax officials, inspectors, siege engineers.
- Rooms: Workshop, Trap Room, Hatchery, Barracks.
- Creatures: trolls, imps, fungus beasts, accountant goblins.
- Mood: bureaucracy meets dungeon logistics.

### Act 4: Accidental Sovereignty

- Enemies: paladins, royal army, rival overlords, dragon auditors.
- Rooms: Throne Room, Vault, Ritual Garden, Diplomatic Pit.
- Creatures: elites with needs and opinions.
- Mood: the farmer now accidentally governs a monster micro-state.

## Recurring jokes and motifs

- The farmer keeps naming military structures after farm utilities: "Lower Root Annex", "Turnip Moisture Defense Ditch".
- Official letters escalate from warnings to treaties.
- Hero parties leave reviews or rumors after surviving.
- The Crown misunderstands the farmer as a mastermind because the dungeon layout is effective.
- Everyone assumes the box must contain relics, royal jewels, or forbidden magic; it contains turnips.
- Monsters respect the farmer because he pays on time and provides dry bedding.

## Story delivery for MVP

The extensive 2026-08-25 playtest changed this from “lightweight flavor” to “the tutorial spine.” The early game should introduce one mechanic at a time through staged waves:

- first Fighter: Jan, one rat, and the Turnip Box misunderstanding;
- first Thief: visible Treasury Loot and escape/Rumor pressure;
- first Lair support beat: why more rats need space;
- first Trap/Scout beat: strong traps invite disarmers;
- first Door beat: Doors are route valves, not walls;
- first Inspector beat: built dungeon evidence has bureaucratic consequences.

Keep individual dialogue short, but make each line teach the current problem before combining it with earlier systems.

Current lightweight delivery surfaces:

- The title/start card names Jan Janssen, frames the root-cellar misunderstanding before any map clicks are active, and makes the first task Jan's Turnip Box rather than an abstract objective.
- The initial HUD stays compact after the title card; it does not repeat a long prose intro while the player is learning the first rat placement. Selected missions can swap that seam into mission-specific first-step guidance: Mission 2 introduces **Visible Wealth Was A Mistake** with reachable Treasury bait, Mission 3 introduces **Suspicious Floor Technology** with a Spike Trap, nearby rat, and rearm reminder, Mission 4 introduces **Municipal Dungeon Rating** with evidence targets, citation Rumor, and paperwork escape risk, Mission 5 introduces **Door With Aspirations** with route-safe Door delay, and Mission 6 introduces **Known Nuisance** as the combined Chapter 1 incident.
- `hold-20` now uses its every-five-wave milestone pauses as **Rumor Recap** cards. These are not cutscenes or dialogue trees; they are short safe-pause story screens with three jobs: what the world believes, what Jan thinks, and what the player should maintain next.
- Mechanic introductions and mission-specific guidance teach the selected incident. The permanent HUD uses concise actual-party previews; complete objectives/planning have a scrollable home. The wave-preview view model still provides tested `Bark:` variants, but the condensed runtime HUD does not display all of that prose.
- Short defeat/survival barks.
- Role-specific aftermath barks now include thieves spreading greed stories, scouts mapping trap floors, Inspectors filing zoning citations, and low-morale fighters warning that the cellar fights back.
- Rumor is visible in status and the bounded extra-visitor preview. A separate threshold-based greed title is not part of the active HUD.
- All seven selectable scenarios have their own win/loss title, actual wave/HP/resource/loss summary, and lesson feedback. Focused mastery is optional; survival completes the incident.
- Terminal restart cards preserve the cellar/turnip tone and use the actual selected mission. The final Hold 20 recap retains the real run statistics.

## `hold-20` recap-dialogue spine

The optional twenty-wave Challenge tells the Chapter 1 escalation in four tiny cards:

- **Wave 5 — Complaint received:** the village now believes Jan's cellar has opening hours; Jan blames an overly formal turnip label; the player is nudged to repair, rearm, and keep Treasury bait defended.
- **Wave 10 — Planning card, not a shop:** survivors report a maintained hostile agricultural facility; Jan starts keeping spare rats and a list of things heroes step on; the player is told that maintenance and escape prevention now matter.
- **Wave 15 — Administratively famous:** a municipal file exists, with tabs; Jan learns that doors, traps, and rats count as infrastructure; the player is told to guard evidence routes before the final complaints.
- **Wave 20 — Twenty held, unfortunately:** the cellar is officially a known nuisance; the turnips are safe and Jan remains legally confused; the card resolves the challenge without pretending it became a 100-wave chronicle.

No dialogue trees, cutscenes, or heavy narrative system until the core loop is fun.

## Current optional-run delivery

The seeded mode includes contextual Jan/village notes, announced world responses and three static illustrated milestone cards (repairs, paperwork and safe turnips). Success art appears only after success. These are bounded event/card presentations, not a dialogue tree, physical Jan unit or authored Chapter 2. [Current rules](rumor-economy.md), [illustration sources](art-sources/README.md), [fresh screenshots](screenshots/README.md).

## Example wave barks

Available, tested wave-preview bark examples (not all displayed by the condensed HUD):

- "Bootprints in the carrot beds. Fighters are coming to thump the Turnip Box."
- "Someone bragged about the shiny boxes. Thieves are coming for Treasury Loot."
- "Someone noticed the pointy floor. Scouts are coming to poke the traps first."
- "The village heard about gold and suspicious spikes. Thieves and scouts are arguing over who gets bitten first."
- "Rumor is loud, but the bait is hidden. Fighters are marching at the turnips."

Broader future examples:

- "A bard has composed something libelous. Three heroes arrive to verify the rhyme."
- "The village calls it a crypt now. The farmer calls it downstairs."
- "A knight demands lawful inspection of the turnip cellar."
- "A survivor reports organized rats. The Crown is concerned."
- "A fighter runs home wheezing about tactical turnips. Nobody believes the turnips are tactical."
- "The treasury is now visible from the road. This may have been a mistake."
- "A rumor says the cellar contains the First Turnip. The farmer insists it is just a box."
- "The heroes shout, 'Relinquish the relic!' The farmer checks whether they mean the turnips."
