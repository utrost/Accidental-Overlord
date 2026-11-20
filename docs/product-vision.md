# Product Vision — Accidental Overlord

Accidental Overlord is a compact reverse tower-defense dungeon-builder about **Jan Janssen**, a turnip farmer whose root cellar is being misclassified into villainy by increasingly confident idiots.

Jan wanted turnips and quiet. The world saw a relic vault, a dungeon, an economic opportunity, a public safety issue, and eventually a foreign-policy problem.

This document defines the target shape of the game so future implementation slices can refer to one stable product direction instead of drifting between tutorial greybox, open-ended sandbox, and long survival mode.

Status reviewed 2026-11-20: the six Chapter 1 missions and optional Hold 20 already implement the mission structure below. Optional Rumor Economy now implements bounded extended survival, local checkpoints, authored sectors, announced events, support roles, short contracts, optional Restless pressure and nine upgrade tradeoffs; its [rulebook](rumor-economy.md) defines current behavior. Later chapters, campaign/meta progression, procedural content and the original migration sequence remain design/history rather than a parallel backlog. Proposed Priest abilities below beyond finite healing are design options, not implemented rules. Use the [current prototype](current-prototype.md) and sole [active roadmap](roadmap.md).

## One-sentence vision

**A mobile-first, mission-based reverse tower-defense roguelite where the dungeon itself is the weapon, each level is a short escalating misunderstanding, and absurd story copy teaches concrete mechanics.**

## Design pillars

### 1. The dungeon is the tower

The player should win or lose mostly because of spatial and economic decisions made before combat:

- where corridors go;
- where rooms sit;
- where defenders sleep or patrol;
- where traps and doors delay intruders;
- how much visible value the cellar advertises.

Combat resolves autonomously. The player does not aim, kite, or micro-manage units during waves. Their agency is architectural: build a system, then watch whether the system was stupid.

### 2. Mobile-first interaction, desktop-rich presentation

The primary interaction constraint is phone play:

- shallow command groups;
- large readable touch targets;
- short modal/tutorial copy;
- no mandatory hover;
- no giant permanent sidebars;
- no keyboard-only controls;
- readable HUD under combat pressure.

Desktop remains a richer version of the same game: more map visibility, hover inspection, keyboard shortcuts, and a larger planning surface. But any core mechanic that only works comfortably on desktop is suspect.

### 3. Missions before endlessness

The main game should be built around **short designed missions / levels**, not an open-ended first mode.

Open-ended dungeon builders are hard to teach, balance, finish, and playtest. Accidental Overlord's strongest shape is a series of small incidents in Jan's accidental career, each introducing or combining a few rules.

Open-ended survival can exist later, but only after the mission loop is proven.

### 4. Absurd humor is the teaching layer

Comedy is not decoration. It explains the rules.

Every new role or mechanic should arrive with absurd but concrete copy answering:

1. What is this thing?
2. What does it want?
3. What happens if ignored?
4. What player action counters it?
5. Why is this ridiculous in Jan Janssen's world?

Example tone:

- Fighter: thinks the Turnip Box is a relic chest.
- Thief: monetizes the misunderstanding.
- Scout: turns pointy floor technology into a safety report.
- Inspector: a portable clipboard tribunal of civic doom.
- Tax official: does not attack; audits stored loot into penalties.
- Priest: objects to unpaid undead internships.

### 5. Legible chaos

The game may become busy, but the player must always understand:

- where the Turnip Box is;
- where intruders are going;
- which role each intruder has;
- what rooms/traps/doors/guards are doing;
- why Rumor or other pressure changed;
- what to try differently next time.

If a mechanic cannot be explained through map state, role label, preview copy, aftermath copy, or a short card, it is probably too early.

## Target game shape

### Primary mode: chaptered missions

A mission is a self-contained scenario contract:

- title and story premise;
- starting cellar layout;
- starting resources;
- available commands/mechanics;
- wave/event plan;
- win condition;
- loss condition;
- intro card;
- ending/failure copy;
- one or two concrete lessons.

The seven-lesson prologue is now **Mission 1**, alongside five later Chapter 1 incidents. It is not the whole game.

### Secondary mode: challenge / survival

Optional modes should reuse mission/scenario infrastructure instead of becoming a separate game. The first concrete shape is [Challenge / Survival Spike](challenge-survival-spike.md): `hold-20`, a mission-shaped longer cellar test with Rumor Recap cards every five waves.

Other later possibilities remain:

- daily seed;
- survival variants beyond the implemented bounded seeded mode;
- weird constraints such as rats-only, no traps, inspectors-only;
- shareable dungeon layouts or seeds.

These should reuse the same mission/scenario infrastructure, not fork into a separate game.

### Deferred mode: 100-wave chronicle

A 100-wave version should not be 100 manual button presses.

If built, it should be a resumable survival/chapter mode with:

- milestone screens every 5–10 waves;
- procedural event decks;
- automatic or countdown raid pressure after the tutorial;
- generated letters, rumors, reviews, and complaints;
- save/resume support;
- deterministic seeds;
- chapter thresholds rather than a flat wave list.

This is explicitly post-mission-mode. Do not optimize the current greybox around 100 waves yet.

## Session length targets

### Tutorial prologue

**5–8 minutes.**

The prologue should teach one concept at a time: read a card, perform one action, watch one problem, laugh, learn, continue.

### Standard mission

**10–18 minutes.**

Enough time for a level gimmick, a small layout, several raids, one or two adaptations, and a funny win/loss resolution.

### Chapter finale

**20–30 minutes.**

Reserved for levels that combine several mechanics and feel like a real dungeon incident.

### Survival/challenge

**20–60+ minutes**, optional, for players who already know the rules.

## Proposed chapter arc

### Chapter 1: Root Cellar Accident

Goal: teach the core loop and make Jan's problem personal.

The concrete implementation contracts for these missions live in [Chapter 1 Mission Contracts](chapter-1-mission-contracts.md).

Possible missions:

1. **Root Cellar, Allegedly**
   - Teaches rats, digging, first Fighter, Turnip Box loss target.
   - Mood: Jan discovers that heroic trespass is louder than mice.

2. **Visible Wealth Was A Mistake**
   - Adds Treasury and Thief pressure.
   - Lesson: money helps, but visible money advertises the cellar.

3. **Suspicious Floor Technology**
   - Adds Spike Traps and Scouts.
   - Lesson: traps are powerful, but obvious traps invite specialists.

4. **Municipal Dungeon Rating**
   - Foregrounds Inspector evidence and Rumor consequences.
   - Lesson: the world now has paperwork about Jan's cellar.

5. **Door With Aspirations**
   - Teaches Doors as delay/route valves, not magic walls.
   - Lesson: closed rectangles are useful, confusing, and legally suspicious.

6. **Known Nuisance**
   - Combines early roles in a small finale.
   - Ending: Jan survives formal dungeon classification.

### Chapter 2: Rumor Economy

Goal: turn Rumor from a number into a world response.

Adds/foregrounds:

- multiple entries;
- larger room footprints;
- creature attraction choices;
- first support creature;
- smarter parties;
- Bards, Cartographers, Priests, better Thieves.

Ending: the village has a map. It is wrong but dangerous.

### Chapter 3: Royal Attention

Goal: make official response mechanically distinct from villagers and adventurers.

Adds/foregrounds:

- Workshop;
- stronger Doors/Traps;
- armored Knights;
- Tax Officials;
- Siege Engineers;
- more dangerous Inspectors.

Ending: the Crown sends paperwork, then violence.

### Chapter 4: Accidental Sovereignty

Goal: let the joke reach its natural absurd conclusion.

Adds/foregrounds:

- rival overlords;
- elite monsters;
- diplomatic incidents;
- royal army pressure;
- boss-style scenarios;
- Jan being recognized as a power while denying this in writing.

## Level anatomy

Future missions should be defined as data-first scenario contracts, roughly:

```ts
{
  id: 'root-cellar-allegedly',
  title: 'Root Cellar, Allegedly',
  chapter: 1,
  targetDurationMinutes: 8,
  startingLayout: 'small-root-cellar',
  startingResources: { loot: 3, materials: 0, rumor: 0 },
  unlockedActions: ['dig', 'rat', 'wave'],
  wavePlan: ['fighter-basics', 'digging-materials', 'second-fighter'],
  winCondition: 'survive-planned-waves',
  lossCondition: 'turnip-box-destroyed',
  introCard: 'jan-root-cellar-misunderstanding',
  endingCards: ['jan-survived-classification', 'turnip-box-smashed']
}
```

The exact shape can evolve, but this data should own mission structure rather than scattering it through Phaser scene code.

## Mechanic growth rules

Add a mechanic only when it answers a spatial or economic question.

Good additions:

- a hero role with a distinct objective and counterplay;
- a room whose shape, entrances, or adjacency changes decisions;
- a creature that rewards a specific layout style;
- a pressure source that makes greed/risk visible;
- a UI view that makes existing decisions understandable.

Bad additions:

- more HP without a new decision;
- more buttons without a new planning question;
- broad ecology simulation before the small loop is fun;
- save/load before there is a run worth saving;
- art polish that hides pathing, labels, or tile actions.

## Future role/creature direction

### Intruders

Each intruder should have objective, marker, intro card, counterplay, and aftermath copy.

- Fighter: reaches the Turnip Box and hits things.
- Thief: steals visible Loot and escapes with greed stories.
- Scout: disarms or reveals trap floors.
- Inspector: files evidence citations and escapes with paperwork.
- Bard: spreads Rumor if allowed to witness something dramatic.
- Priest: heals, suppresses monsters, or declares lairs spiritually noncompliant.
- Knight: slow armored breach problem.
- Tax Official: converts visible wealth into penalties rather than direct damage.
- Cartographer: makes future waves smarter if they escape.

### Defenders

Each defender should answer a layout question.

- Rats: cheap swarm bodies, strong in groups and chokepoints.
- Goblin Stabber: benefits from Guard Zones and organized lairs.
- Angry Geese: short-range territorial rural horror.
- Fungus Support: heals, slows, or makes areas unpleasant.
- Imp/Farmhand: repairs or rearms between waves; weak in combat.
- Troll: expensive body-blocker that changes corridor width decisions.

## Jan Janssen as a future unit

Jan should remain story/UI presence until a separate design spike resolves him mechanically.

Possible future role:

- semi-autonomous farmer unit;
- wanders between Turnip Box, tools, and cellar chores;
- can repair/rearm slowly if safe;
- creates loss or severe penalty if harmed;
- has opinions, not direct RTS controls.

Open questions:

- Is Jan controllable, semi-autonomous, or fully wandering?
- Does he fight?
- Can rats defend him?
- Does Jan death replace Turnip Box destruction, or add a second loss route?
- How does Jan work in missions, saves, and long survival?

Do not implement physical Jan until these are answered.

## Original migration sequence — historical

The sequence below records the original migration order; those seams and six missions are now implemented. It is preserved as design history, not active work. The [active roadmap](roadmap.md) owns current exits; the earlier [mission-slice narrative](history/archived-2026-11-18-mission-implementation-roadmap.md) is archived.

### Slice 1 — Commit this product vision

Create this document, link it from README/roadmap, and use it as the stable reference for future design decisions.

### Slice 2 — Mission contract seam

Add a renderer-free mission definition model:

- `src/simulation/missions.ts`
- `src/simulation/missions.test.ts`

It should define mission id/title/chapter, starting resources/layout key, unlocked commands, wave plan references, and win/loss descriptors.

No mission select UI yet.

### Slice 3 — Convert current prologue into Mission 1

Make the current seven-lesson run load from the mission registry as **Root Cellar, Allegedly**.

Acceptance:

- current tutorial wave plan preserved;
- current start resources/layout preserved;
- wave 7 still reaches `run-won`;
- deterministic playtest report still works.

### Slice 4 — Unlock/gating from mission data

Action availability should come from mission/tutorial state instead of exposing the full tray immediately.

Purpose:

- keep Doors hidden/disabled until taught;
- avoid showing Inspector/Door concepts too early;
- keep mobile command tray small at the start;
- make tutorial levels easier to reason about.

### Slice 5 — Mission-select/start screen v0

Add a simple start screen:

- Start Prologue;
- later locked/placeholder chapter missions;
- no save/load yet.

### Slice 6 — Chapter 1 mission roadmap

Define the first chapter's mission list in docs first, then implement one mission at a time.

## Current scope limits

- No open-ended sandbox as the primary mode.
- Optional extended survival is bounded at 240 raids; the proposed chronicle is not implemented narrative content.
- No physical Jan unit until a design spike is accepted.
- Checkpoints belong to optional seeded survival. Chapter 1 and Hold 20 remain save-free; there is no persistent campaign progression.
- No broad room editor before room consequences are clearer.
- No large creature ecology before the short mission loop is fun.
- No custom art pass that compromises readability.

## Decision summary

Accidental Overlord remains a **chaptered mission game**, with optional seeded survival alongside it. Each mission is a compact, replayable misunderstanding in Jan Janssen's rise from farmer to legally disputed micro-overlord. Mobile constraints shape the UI; desktop enriches the presentation. Humor teaches mechanics. The bounded survival prototype adds replayable decisions without implying that later chapters or the proposed 100-wave chronicle have been authored.

## Optional run milestone — updated 2026-11-19

The [Rumor Economy prototype](rumor-economy.md) implements short seeded contracts, nine upgrade tradeoffs, finite support/territorial roles, authored expansion, announced events and resumable extended sessions. The [November 19 follow-up](cellar-decisions.md) adds optional changing pressure, explanatory reports and rural personality. Procedural maps, later chapters and permanent progression remain outside the implemented scope. [Roadmap #52](https://github.com/utrost/Accidental-Overlord/issues/52) retains the actual player/device observation exit.
