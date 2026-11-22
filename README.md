# Accidental Overlord

A browser dungeon-defense game about Jan Janssen, his root cellar, and heroes who keep mistaking the turnips for a relic. Build the cellar; defenders fight autonomously.

The local prototype has **six selectable Chapter 1 missions, Hold 20, and the optional seeded [Rumor Economy](docs/rumor-economy.md) mode**. Rumor Economy adds Goose/Fungus support, Priest intruders, authored expansion, announced events and local checkpoints. Choose the standard 12-raid run or three short contracts (12/15/18 raids). Standard success offers ordinary continuation or Restless village up to 240 raids, with optional retirement. Restless adds announced conditions and a surplus levy; nine upgrade tradeoffs support different layouts. PLAN/results expose explanatory battle reports. Every scenario has an authored map, mission-aware tools and teaching, actual next-wave previews, and its own results. Chapter 1 and Hold 20 remain save-free, with no persistent mission unlocks. The game uses Phaser 3, TypeScript, and Vite; simulation rules run without a renderer.

The [eight-improvement slice](docs/eight-cellar-improvements.md) adds actionable preparation priorities, actual party portraits, explicit paused-map/resume exits, spatial upgrade review, survivor reviews and village classifications. [Special Delivery](docs/special-delivery.md) adds a three-wave challenge defending two required crates, with wet walking that slows both sides. Original missions retain their rules. The [second eight-improvement slice](docs/next-eight-improvements.md) adds atomic construction blueprints, historical battle timelines, compact inspection, pattern-based tactical layers, named defenders and Jan callbacks, paid gossip and voluntary farm restoration. Seeded checkpoints now use explicit v5 content; older exports remain downloadable with their matching build.

The [player-flow slice](docs/player-flow-improvements.md) adds optional on-map first moves, placement repair advice, a desktop planning dock, larger text/remembered motion and mute, and a prominent compatible Continue card.

The [final eight improvements](docs/final-eight-improvements.md) add exact preparation undo, trap modules, directional Shieldbearers, previewable authored map chunks, distinct generated audio with independent volume, idle routines, comic defeat props and real-citation paperwork. The improvement backlog now implements all 29 proposals. Survival content v5 intentionally preserves v4 exports for the matching old build; original missions remain save-free. [Current validation](docs/playtest-notes/2026-11-22-final-eight.md).

The November 2026 local pass adds an illustrated cellar benchmark and painted ten-role family, warm terrain and a structured resource HUD, readable unit health/inspection, 44-pixel compact controls with accessible mute, bounded Rumor consequences, and visible optional lesson goals. A [shared rural interface](docs/rural-interface.md) carries the forest/brass style into tools, planning and parchment dialogs. See [current state and evidence limits](docs/current-prototype.md). Automated browser checks are not physical-phone or fresh-player evidence. No person/device is available during this pass, so [#34](https://github.com/utrost/Accidental-Overlord/issues/34) remains open. Public and Alice deployments are deferred under the local-only testing instruction.

The [player-flow validation](docs/playtest-notes/2026-11-22-player-flow.md) tracks the current retained local build and proof. The [preceding November 22 validation](docs/playtest-notes/2026-11-22-next-eight.md) retains the second-eight artifact and its proof. The [preceding eight-improvement validation](docs/playtest-notes/2026-11-21-eight-improvements.md) retains its own source-specific runtime/browser/recovery evidence. The preceding [motion-choice validation](docs/playtest-notes/2026-11-19-motion-choice.md) retains its preceding tested preview, source-specific proof and actual warm-browser upgrade/rollback. The earlier [guide](docs/playtest-notes/2026-11-19-field-guide.md), [roster](docs/playtest-notes/2026-11-19-live-roster.md) and [tactical-control](docs/playtest-notes/2026-11-19-tactical-cellar.md) records retain their own verified revisions. [Current state](docs/current-prototype.md) links the earlier art, gameplay and recovery milestones.

The [playability pass](docs/playability-pass.md) adds close encounter views, optional fight following, readable combat motion, inhabited connected rooms, one preparation board and competing supply choices in later missions. The [tactical controls](docs/tactical-cellar.md) add role-filtered routes and a clean map, confirmed paid trap maintenance, combat pause/1×/2× viewing and focused battle-report tabs. Use PLAN/O for routes and maintenance, VIEW/F to find the Box or fit the map, E / INFO → TIME for combat speed, and K or SPACE to pause an active battle. N / INFO → UNITS opens a portrait roster with actual health, intent and FIND actions; opening it pauses combat. PLAN / UNITS → ROLE GUIDE explains all ten roles and mission availability, with a sticky jump control for direct lookup. VIEW also switches full/reduced motion immediately and keeps Back/Escape available.

![Known Nuisance on the November 22 player-flow build: warm cellar terrain, painted defenders, resource HUD and grouped planning controls](docs/screenshots/2026-11-22-player-flow/known-nuisance-desktop.png)

[Current screenshots and capture provenance](docs/screenshots/README.md) · [Documentation index](docs/README.md) · [November 20 documentation/issue audit](docs/documentation-audit.md)

## Run locally

Use the Node version in `.node-version` and the checked-in dependency lock.

```bash
npm ci
npm run dev
```

Open Vite's printed URL (normally `http://localhost:5173/overlord/`). Select an incident, station a Rat, then press `WAVE` twice to confirm. On phone, use `MON → RAT`; `INFO → LOOK` inspects and `INFO → MUTE` controls audio. [Player guide](docs/player-guide.md).

```bash
npm run check
npm run playtest:report -- .tmp/balance.md --json .tmp/replays.json
```

`check` runs documentation structure/links, local release-tool tests, behavioral Vitest tests, TypeScript, and a production build. [Browser smoke checks](docs/browser-smoke-checklist.md) additionally exercise native controls and a complete legal Hold 20 replay. [Local release testing](docs/local-release-testing.md) retains build manifests, verifies served bytes/cache policy, and supports rollback without a public upload.

## Documentation

| Need | Current document |
|---|---|
| Implementation status and limits | [Current prototype](docs/current-prototype.md) |
| Current screenshots and tested build | [Screenshot gallery](docs/screenshots/README.md), [current validation](docs/playtest-notes/2026-11-22-player-flow.md) |
| Work sequence and proposed improvements | [Roadmap](docs/roadmap.md), [29-issue backlog](https://github.com/utrost/Accidental-Overlord/issues/85) |
| How to play | [Player guide](docs/player-guide.md) |
| Exact implemented rules | [Mechanics reference](docs/current-mechanics-reference.md) |
| Mission completion versus optional mastery | [Mission contracts](docs/chapter-1-mission-contracts.md), [P2 decisions](docs/p2-design-decisions.md) |
| State, renderer, runtime, and validation boundaries | [Architecture](docs/architecture.md), [development guidelines](docs/development-guidelines.md) |
| Visual specification and provenance | [Illustrated benchmark](docs/illustrated-cellar-benchmark.md), [art direction](docs/art-direction.md) |
| Actual person/device study | [Study protocol](docs/chapter-1-device-study.md) |
| Longer-term product intent | [Product vision](docs/product-vision.md), [story](docs/story.md), [mechanics direction](docs/mechanics.md) |

Earlier plans and implementation narratives are [dated history](docs/history/README.md). Historical reports retain their original observations; they do not establish current-build behavior or replace a legal player replay.
