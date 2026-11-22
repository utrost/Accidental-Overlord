import { isSurvivalContract, survivalContracts } from '../content/survivalContracts';
import { runUpgradeEffect } from './effectiveRules';
import { validBattleLedger } from './battleReportValidation';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { survivalUpgradeDefinitions } from '../content/survivalUpgrades';
import { seedHash } from './seededRandom';
import { SURVIVAL_VERSION, SURVIVAL_SEED_NAMESPACE } from './survivalTypes';
import { normalizeSurvivalSeed } from './survivalRun';
import { createInitialGameState, type GameState } from './state';
import { createRuntimeClock, type RuntimeClock } from './runtime';
import { activeEntries, boardForState, gridContains } from './board';
import { findGridPath } from './pathfinding';
import { effectiveCreature } from './effectiveRules';
import { heroMaximum } from './territorialSupport';

export const CHECKPOINT_SCHEMA = 1;
export const CHECKPOINT_MAX_BYTES = 1_000_000;
const stateKeys = ['cellarStories','battleLedger', 'survival', 'board', 'lessonProgress', 'tiles', 'rooms', 'traps', 'doors', 'guardZones', 'resources', 'stats', 'phase', 'wave', 'heartHp', 'heroesScheduled', 'heroesSpawnedThisWave', 'heroes', 'creatures'] as const;
export type RestoredCheckpoint = { state: GameState; clock: RuntimeClock; nextCreatureId: number };
export type RestoreResult = ({ ok: true } & RestoredCheckpoint) | { ok: false; message: string };
/** Only domain state: no scene metadata, Phaser handles, pointer modes, confirmation flags or real-time timestamps. */
export function createCheckpoint(state: GameState, clock: RuntimeClock, nextCreatureId: number): string | null {
  if (!state.survival || state.phase === 'wave-active') return null;
  const savedState = Object.fromEntries(stateKeys.filter(k => state[k] !== undefined).map(k => [k, state[k]]));
  const text = JSON.stringify({ schema: CHECKPOINT_SCHEMA, content: SURVIVAL_VERSION, state: savedState, nextHeroId: clock.nextHeroId, nextCreatureId });
  return restoreCheckpoint(text).ok ? text : null;
}
function demand(condition: unknown, message = 'The checkpoint is corrupt or incomplete.'): asserts condition { if (!condition) throw Error(message); }
function object(value: unknown): Record<string, unknown> { demand(value !== null && typeof value === 'object' && !Array.isArray(value)); return value as Record<string, unknown>; }
function number(value: unknown, min = 0, max = 1_000_000_000, integer = false): void { demand(typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max && (!integer || Number.isInteger(value))); }
function list(value: unknown, max: number): unknown[] { demand(Array.isArray(value) && value.length <= max); return value; }
function boolean(value: unknown): void { demand(typeof value === 'boolean'); }
function optionalNumber(value: unknown, min: number, max: number): void { if (value !== undefined) number(value, min, max); }
function point(value: unknown, state: GameState): void { const p = object(value); demand(gridContains(state.tiles, p.row as number, p.col as number)); }
function event(value: unknown, state: GameState): void {
  const e = object(value); number(e.raid, 1, 241, true); number(e.tier, 0, 3, true); demand(['quiet', 'complaint', 'inspection', 'organized-raid'].includes(String(e.id)));
  if (e.resolved !== undefined) boolean(e.resolved); if (e.applied !== undefined) boolean(e.applied);
  if (e.entryId !== undefined) demand(state.board!.entries.some(entry => entry.id === e.entryId));
  if (e.id === 'organized-raid') demand(typeof e.entryId === 'string');
}
/** Validation is complete before exposing a cloned state. Version changes reject rather than silently migrate old tuning. */
export function restoreCheckpoint(text: string): RestoreResult {
  try {
    demand(typeof text === 'string' && text.length <= CHECKPOINT_MAX_BYTES, 'Checkpoint too large or unreadable.');
    const payload = object(JSON.parse(text));
    demand(payload.schema === CHECKPOINT_SCHEMA && payload.content === SURVIVAL_VERSION, `This checkpoint uses another save/content version. Keep the original export; start a new ${SURVIVAL_VERSION} run.`);
    const raw = object(payload.state); demand(Object.keys(raw).every(k => (stateKeys as readonly string[]).includes(k)));
    // Narrow only at this schema boundary; every consumed field is checked below before returning it.
    const state = raw as unknown as GameState;
    const run = object(raw.survival); demand(run.version === SURVIVAL_VERSION); demand(typeof run.seed === 'string' && normalizeSurvivalSeed(run.seed) === run.seed);
    demand(typeof run.contract === 'string' && isSurvivalContract(run.contract)); boolean(run.restless);
    demand(['maintenance-cellar', 'chapter-one-finale-cellar', 'treasury-temptation-cellar'].includes(String(run.layout)));
    boolean(run.extended); boolean(run.retired); demand(!run.extended || run.contract === 'standard'); demand(!run.restless || (run.extended && state.wave >= 12)); demand(!run.retired || run.contract === 'standard'); const taught = list(run.taughtRoles, 2); demand(taught.every(r => r === 'goose' || r === 'priest') && new Set(taught).size === taught.length);
    const chunks=list(run.mapChunks,2);demand(chunks.length===0||chunks.length===2);demand(chunks.every(c=>typeof c==='string'&&/^(alcove|elbow|junction):(mirror|identity)$/.test(c)));
    const streams = object(run.streams); for (const key of ['parties', 'upgrades', 'events']) { number(streams[key], 0, 0xffffffff, true); demand(streams[key] === seedHash(`${SURVIVAL_SEED_NAMESPACE}:${run.seed}:${key}`)); }
    const upgrades = list(run.upgrades, 80); for (const id of upgrades) demand(typeof id === 'string' && Object.hasOwn(survivalUpgradeDefinitions, id));
    for (const id of new Set(upgrades)) demand(survivalUpgradeDefinitions[id as keyof typeof survivalUpgradeDefinitions].repeatable || upgrades.filter(x => x === id).length === 1);
    const claims = list(run.claimedMilestones, 80); for (const w of claims) number(w, 3, 237, true); demand(claims.every(w => Number(w) % 3 === 0) && new Set(claims).size === claims.length && claims.length === upgrades.length);
    const offers = list(run.pendingOffers, 3); demand(offers.length === 0 || offers.length === 3); demand(new Set(offers).size === offers.length); for (const id of offers) demand(typeof id === 'string' && Object.hasOwn(survivalUpgradeDefinitions, id));
    const sectors = list(run.sectors, 2); demand(sectors.every(id => id === 'east-store' || id === 'south-burrow') && new Set(sectors).size === sectors.length);
    if (run.contract === 'split-cellar') demand(sectors.includes('east-store'));
    const board = object(raw.board); number(board.rows, 8, 24, true); number(board.cols, 8, 24, true); demand(board.rows === (sectors.includes('south-burrow') ? 24 : 20) && board.cols === (sectors.includes('east-store') ? 24 : 20));
    const tiles = list(raw.tiles, 24); demand(tiles.length === board.rows); let hearts = 0;
    tiles.forEach((line, row) => { const cells = list(line, 24); demand(cells.length === board.cols); cells.forEach((cell, col) => { const tile = object(cell); demand(tile.row === row && tile.col === col && ['rock', 'dug', 'heart'].includes(String(tile.kind))); if (tile.kind === 'heart') hearts++; }); });
    demand(hearts === 1); point(board.box, state); demand(state.board!.box.row === 10 && state.board!.box.col === 10); demand(state.tiles[state.board!.box.row][state.board!.box.col].kind === 'heart');
    const entries = list(board.entries, 3); demand(entries.length > 0); const entryIds = new Set<string>(); for (const value of entries) { const e = object(value); demand(['front', 'east', 'south'].includes(String(e.id)) && !entryIds.has(String(e.id))); entryIds.add(String(e.id)); point(e, state); number(e.opensAfter, 0, 239, true); demand(state.tiles[e.row as number][e.col as number].kind === 'dug'); }
    demand(entryIds.has('front') && entryIds.has('east') === sectors.includes('east-store') && entryIds.has('south') === sectors.includes('south-burrow'));
    for (const e of state.board!.entries) { demand(e.row === (e.id === 'south' ? 23 : 0) && e.col === (e.id === 'east' ? 23 : e.id === 'south' ? 10 : 0)); demand(e.id === 'front' || (run.contract === 'split-cellar' && e.id === 'east') ? e.opensAfter === 0 : e.opensAfter >= 3 && e.opensAfter <= state.wave); }
    for (const field of ['rooms', 'traps', 'doors', 'guardZones'] as const) {
      const grid = list(raw[field], 24); demand(grid.length === board.rows); grid.forEach((line, row) => {
        const cells = list(line, 24); demand(cells.length === board.cols); cells.forEach((value, col) => {
          if (value === null) return; demand(state.tiles[row][col].kind !== 'rock');
          if (field === 'rooms') demand(value === 'lair' || value === 'treasury');
          else { const cell = object(value); if (field === 'traps') { demand(cell.kind === 'spike-trap'); number(cell.usesRemaining, 0, 1, true); if(cell.module!==undefined)demand(['spike','spring','alarm'].includes(String(cell.module))); } if (field === 'doors') demand(cell.state === 'open' || cell.state === 'closed'); if (field === 'guardZones') { demand(cell.row === row && cell.col === col); number(cell.radius, 1, 3, true); number(cell.capacity, 1, 1, true); } }
        });
      });
    }
    for (const key of ['loot', 'materials', 'rumor']) number(object(raw.resources)[key]);
    for (const key of Object.keys(createInitialGameState().stats)) number(object(raw.stats)[key], 0, 1_000_000_000, true);
    for (const key of Object.keys(createInitialGameState().lessonProgress)) number(object(raw.lessonProgress)[key], 0, 1_000_000_000, true);
    demand(['preparing', 'wave-complete', 'run-won', 'game-over'].includes(String(raw.phase)), 'Only preparation, aftermath and result checkpoints can be resumed; active raids restart from their last checkpoint.');
    number(raw.wave, 0, 240, true); number(raw.heartHp, 0, 20); number(raw.heroesScheduled, 0, 5, true); number(raw.heroesSpawnedThisWave, 0, 5, true);
    demand(state.stats.lastRewardedWave <= state.wave && state.stats.wavesSurvived <= state.wave && claims.every(w => Number(w) <= state.wave));
    if (state.phase === 'wave-complete' || state.phase === 'run-won') demand(state.stats.lastRewardedWave === state.wave && state.stats.wavesSurvived === state.wave);
    if (state.phase === 'preparing') demand(state.wave === 0);
    if (state.phase === 'run-won') demand(state.wave >= survivalContracts[state.survival!.contract].raids && state.heartHp > 0);
    if (state.phase === 'run-won') demand(offers.length === 0 && (!run.extended || run.retired || state.wave === 240));
    if (state.phase === 'game-over') demand(state.heartHp === 0);
    if (state.phase !== 'game-over') demand(state.heartHp > 0);
    if (!run.extended) demand(state.wave <= survivalContracts[state.survival!.contract].raids);
    if (run.contract === 'small-crew') demand(list(raw.creatures, 6).length <= 6);
    if (run.restless) demand(run.ordinance !== undefined);
    const ids = new Set<string>(); for (const field of ['heroes', 'creatures'] as const) {
      for (const value of list(raw[field], field === 'heroes' ? 5 : 24)) {
        const actor = object(value); demand(typeof actor.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(actor.id) && !ids.has(actor.id)); ids.add(actor.id); point(actor, state); demand(state.tiles[actor.row as number][actor.col as number].kind !== 'rock');
        demand(typeof actor.kind === 'string' && Object.hasOwn(field === 'heroes' ? heroDefinitions : creatureDefinitions, actor.kind)); number(actor.hp, Number.MIN_VALUE, 100);
        if (field === 'heroes') { number(actor.progress, 0, 1.5); optionalNumber(actor.alarmRemaining,0,3);if(actor.facing!==undefined){const f=object(actor.facing);demand(actor.kind==='shieldbearer'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([r,c])=>f.row===r&&f.col===c));} point(actor.objective, state); if (actor.entryId !== undefined) demand(entryIds.has(String(actor.entryId))); optionalNumber(actor.supportRemaining, 0, 6); optionalNumber(actor.supportCooldown, 0, 1.5); optionalNumber(actor.slowRemaining, 0, 1); optionalNumber(actor.slowImmunity, 0, 3); optionalNumber(actor.stolenLoot, 0, 3); if (actor.escaping !== undefined) boolean(actor.escaping); demand(Number(actor.hp) <= heroMaximum(state, value as GameState['heroes'][number])); }
        else { number(actor.cooldown, 0, 10); optionalNumber(actor.supportRemaining, 0, actor.kind === 'goose' ? 4 : 6 + runUpgradeEffect(state, 'fungusBudget')); if (actor.home !== undefined) { point(actor.home, state); const home = object(actor.home); number(home.radius, 1, 3, true); number(home.capacity, 1, 1, true); } demand(Number(actor.hp) <= effectiveCreature(state, actor.kind as GameState['creatures'][number]['kind']).hp); }
      }
    }
    demand(state.heroes.filter(h=>h.kind==='shieldbearer').length<=1&&(!state.heroes.some(h=>h.kind==='shieldbearer')||state.wave>=8));
    if (state.phase !== 'game-over') demand(state.heroes.length === 0);
    for (const c of state.creatures) { demand(!state.board!.entries.some(e => e.row === c.row && e.col === c.col), 'A saved defender occupies a reserved entrance. Repost it before saving.'); if (c.kind === 'fungus') demand(c.home === undefined && state.rooms[c.row][c.col] === 'lair'); if (c.kind === 'goose') demand(c.home?.row === c.row && c.home.col === c.col && c.home.radius === 2); if (c.home && c.kind !== 'goose') demand(JSON.stringify(c.home) === JSON.stringify(state.guardZones[c.home.row][c.home.col])); }
    demand(state.stats.rewardedHeroesDefeated <= state.stats.heroesDefeated);
    demand(state.heroesScheduled === state.heroesSpawnedThisWave);
    if (state.phase === 'game-over') demand(state.stats.lastRewardedWave === state.wave - 1);
    if (run.ordinance !== undefined) { const o = object(run.ordinance); demand(run.restless && ['heavy-boots', 'cold-cellar', 'drilled-party'].includes(String(o.id))); number(o.fromRaid, 13, 238, true); demand((Number(o.fromRaid) - 13) % 3 === 0); demand(o.throughRaid === Math.min(240, Number(o.fromRaid) + 2)); boolean(o.waived); const price = object(o.price); number(price.loot, 4, 1e9, true); number(price.materials, 2, 1e9, true); demand(state.wave + 1 >= Number(o.fromRaid) && state.wave <= Number(o.throughRaid)); }
    if (run.nextEvent !== undefined) event(run.nextEvent, state); for (const value of list(run.eventHistory, 16)) event(value, state);
    if(run.farmRestoration!==undefined){number(run.farmRestoration,0,3,true);demand(run.contract==='standard'&&run.extended&&state.wave>=12);}
    if(run.restorationEnding!==undefined){boolean(run.restorationEnding);demand(run.restorationEnding===true&&run.farmRestoration===3&&run.retired===true&&state.phase==='run-won');}
    if(run.gossip!==undefined){
      const g=object(run.gossip),p=object(g.plan);number(g.raid,7,240,true);demand(g.raid===p.wave&&Number(g.raid)<=state.wave+1&&['treasure','safety'].includes(String(g.direction)));
      number(p.heroesToSpawn,2,5,true);number(p.budget,2,5,true);number(p.effectiveRumor);demand(p.eventId==='quiet'&&p.budget===p.heroesToSpawn);
      const kinds=list(p.heroKinds,5);demand(kinds.filter(k=>k==='shieldbearer').length<=1&&(!kinds.includes('shieldbearer')||Number(p.wave)>=8));demand(kinds.length===p.heroesToSpawn&&kinds[0]==='fighter'&&kinds.every(k=>typeof k==='string'&&Object.hasOwn(heroDefinitions,k))&&kinds.slice(1).includes(g.direction==='treasure'?'thief':'inspector'));
      point(p.entry,state);demand(state.board!.entries.some(e=>e.id===p.entryId&&e.row===(p.entry as {row:number}).row&&e.col===(p.entry as {col:number}).col&&e.opensAfter<Number(p.wave)));
      if(Number(g.raid)===state.wave+1)demand((['preparing','wave-complete'].includes(state.phase)||(state.phase==='run-won'&&run.retired===true))&&(!run.nextEvent||object(run.nextEvent).id==='quiet'));
    }
    if (run.committedRaid !== undefined) { const p = object(run.committedRaid); number(p.wave, 1, 240, true); number(p.heroesToSpawn, 1, 5, true); number(p.budget, 1, 5, true); number(p.effectiveRumor); demand(['quiet', 'complaint', 'inspection', 'organized-raid'].includes(String(p.eventId))); const kinds = list(p.heroKinds, 5); demand(kinds.filter(k=>k==='shieldbearer').length<=1&&(!kinds.includes('shieldbearer')||Number(p.wave)>=8));demand(kinds.length === p.heroesToSpawn && kinds.every(k => typeof k === 'string' && Object.hasOwn(heroDefinitions, k))); point(p.entry, state); demand(entryIds.has(String(p.entryId))); }
    demand(activeEntries(state, Number.MAX_SAFE_INTEGER).every(entry => findGridPath({ start: entry, goal: boardForState(state).box, rows: state.tiles.length, cols: state.tiles[0].length, isPassable: p => state.tiles[p.row][p.col].kind !== 'rock' && !state.doors[p.row][p.col] }).length > 0), 'Checkpoint has a blocked ordinary entrance route.');
    if(raw.cellarStories!==undefined){const stories=list(raw.cellarStories,3),seen=new Set();for(const value of stories){const st=object(value);demand(['tenants','floor','door'].includes(String(st.id))&&!seen.has(st.id));seen.add(st.id);number(st.setupWave,0,state.wave,true);if(st.payoffWave!==undefined){number(st.payoffWave,Number(st.setupWave),state.wave,true);demand(Number(st.payoffWave)>0);}}}
    if (raw.battleLedger !== undefined) demand(validBattleLedger(raw.battleLedger, state), 'The saved battle report is invalid or too large.');
    number(payload.nextHeroId, 1, 1_000_000_000, true); number(payload.nextCreatureId, 1, 1_000_000_000, true);
    for (const c of state.creatures) { const suffix = /^rat-(\d+)$/.exec(c.id); if (suffix) demand(Number(suffix[1]) < Number(payload.nextCreatureId)); }
    for (const h of state.heroes) { const suffix = /^hero-(\d+)$/.exec(h.id); if (suffix) demand(Number(suffix[1]) < Number(payload.nextHeroId)); }
    return { ok: true, state: structuredClone(state), clock: createRuntimeClock(payload.nextHeroId as number), nextCreatureId: payload.nextCreatureId as number };
  } catch (error) { return { ok: false, message: error instanceof SyntaxError ? 'Checkpoint unreadable. Paste the complete exported text; your current run and saved progress were kept.' : error instanceof Error ? error.message : 'The checkpoint is unreadable. Keep the original export and start a new run.' }; }
}
