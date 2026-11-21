import { applyGameCommand, type CommandOptions, type CommandResult } from './commands';
import type { PlacementCommand } from './placement';
import type { GameState } from './state';
import { getRatCapacity } from '../gameLogic';

export type RecipeExecutor = (command: PlacementCommand, options?: CommandOptions) => CommandResult;
export type PlaytestRecipe = {
  id: string;
  missionId?: string;
  label: string;
  purpose: string;
  evidenceKind: 'player-replay';
  expected: 'win' | 'control';
  setup: (state: GameState, execute: RecipeExecutor) => CommandResult[];
  afterWave?: (state: GameState, wave: number, execute: RecipeExecutor) => CommandResult[];
  maxWaves?: number;
  supplyPlanId?: string;
};

const rat = (row: number, col: number): PlacementCommand => ({ type: 'place-creature', row, col, creature: 'rat' });
const dig = (row: number, col: number): PlacementCommand => ({ type: 'dig', row, col });
const trap = (row: number, col: number): PlacementCommand => ({ type: 'place-trap', row, col, trap: 'spike-trap' });
const room = (row: number, col: number, kind: 'treasury' | 'lair'): PlacementCommand => ({ type: 'place-room', row, col, room: kind });
const guard = (row: number, col: number): PlacementCommand => ({ type: 'place-guard-zone', row, col });
const door = (row: number, col: number): PlacementCommand => ({ type: 'place-door', row, col });
const executeAll = (execute: RecipeExecutor, commands: PlacementCommand[]) => commands.map(command => execute(command));

const firstWave = [rat(0, 4), dig(1, 4), dig(1, 5), rat(1, 5)];
const doorBypass = [dig(1, 0), dig(1, 1), dig(1, 2), door(0, 1)];
const finaleSetup = [...doorBypass, trap(0, 2), trap(0, 4), guard(0, 5), room(0, 6, 'treasury'), room(0, 7, 'lair'), room(0, 8, 'lair'), rat(0, 5), rat(0, 6), rat(0, 7), rat(0, 8)];

const baselineRecipes: PlaytestRecipe[] = [
  recipe('undefended', 'Undefended baseline', 'No defense: the first Fighter must destroy the Box.', [], 'control'),
  recipe('first-wave-recipe', 'First-wave recipe only', 'Legal onboarding: two rats and two adjacent digs, with no locked Guard Zone.', firstWave),
  {
    ...recipe('staged-defense', 'Staged defense', 'Add each teaching tool only after its prologue unlock.', firstWave),
    afterWave: (state, wave, execute) => {
      const upgrades: Record<number, PlacementCommand[]> = {
        1: [dig(1, 6)],
        2: [room(0, 7, 'treasury')],
        3: [dig(2, 5), dig(2, 6), room(1, 4, 'lair'), room(1, 5, 'lair')],
        4: [dig(1, 7), trap(0, 2), trap(0, 6)],
        5: doorBypass,
      };
      return [...executeAll(execute, upgrades[wave] ?? []), ...rearmFired(state, execute), ...replaceDefenders(state, execute, [[0, 4], [1, 5], [0, 5], [0, 8]])];
    },
  },
  {
    ...recipe('trap-heavy', 'Trap-heavy baseline', 'Wait for the trap unlock, then maintain two defended route traps.', firstWave),
    afterWave: (state, wave, execute) => [...executeAll(execute, wave === 4 ? [trap(0, 2), trap(0, 6)] : []), ...(wave >= 4 ? rearmFired(state, execute) : [])],
  },
  {
    ...recipe('treasury-heavy', 'Treasury-heavy baseline', 'Use legal digging to fund two Treasury tiles after the Treasury unlock.', firstWave),
    afterWave: (_state, wave, execute) => executeAll(execute, wave === 1 ? [dig(1, 6)] : wave === 2 ? [room(0, 6, 'treasury'), room(0, 7, 'treasury')] : []),
  },
  recipe('visible-wealth-undefended', 'Mission 2 undefended Treasury', 'Defend the Box but leave the Treasury and escape route exposed.', [room(0, 6, 'treasury'), rat(10, 9)], 'control', 'visible-wealth-was-a-mistake'),
  recipe('visible-wealth-guarded', 'Mission 2 guarded Treasury', 'Defend reachable Treasury bait with two nearby rats.', [room(0, 6, 'treasury'), rat(0, 5), rat(0, 7)], 'win', 'visible-wealth-was-a-mistake'),
  {
    ...recipe('suspicious-floor-success', 'Mission 3 trap-and-rearm success', 'Guard two route traps and pay to rearm only fired traps.', [trap(0, 2), trap(0, 4), rat(0, 3), rat(0, 5)], 'win', 'suspicious-floor-technology'),
    afterWave: (state, _wave, execute) => rearmFired(state, execute),
  },
  recipe('suspicious-floor-ignored-rearm', 'Mission 3 ignored rearm control', 'The first Fighter consumes the route trap; the side trap remains exposed to Scouts. No wave or trap-state injection.', [trap(0, 2), dig(1, 2), trap(1, 2), rat(10, 9)], 'control', 'suspicious-floor-technology'),
  recipe('municipal-rating-intercepted', 'Mission 4 evidence-defense success', 'Defend entry-side evidence with two rats at a widened junction; stop Inspectors before paperwork escapes.', [trap(0, 1), dig(1, 1), rat(0, 2), rat(1, 1)], 'win', 'municipal-dungeon-rating'),
  // Station before creating the distant evidence post, so the Rat remains at the Box.
  // The reverse order assigns a long home walk whose starting position depends on UI delays.
  recipe('municipal-rating-paperwork-escaped', 'Mission 4 paperwork escape control', 'Station a Box defender before building distant, unguarded evidence.', [rat(10, 9), guard(0, 2)], 'control', 'municipal-dungeon-rating'),
  {
    ...recipe('door-delay-success', 'Mission 5 Door delay success', 'Build a legal bypass and Door, then replace lost defenders between waves.', [door(0, 1), rat(0, 4), rat(0, 5)], 'win', 'door-with-aspirations'),
    afterWave: (state, _wave, execute) => replaceDefenders(state, execute, [[0, 4], [0, 5], [0, 6], [0, 7]]),
  },
  recipe('door-delay-no-door-control', 'Mission 5 no-Door control', 'One rat and no Door expose unmaintained route pressure; this is a weak-defense control, not an isolated Door efficacy comparison.', [guard(0, 5), rat(0, 5)], 'control', 'door-with-aspirations'),
  {
    ...recipe('known-nuisance-success', 'Mission 6 finale success', 'Combine budget bait, a route-safe Door, traps, Lairs, and paid maintenance.', finaleSetup, 'win', 'known-nuisance'),
    afterWave: (state, _wave, execute) => [...rearmFired(state, execute), ...replaceDefenders(state, execute, [[0, 5], [0, 6], [0, 7], [0, 8], [0, 9]])],
  },
  recipe('known-nuisance-neglected-paperwork', 'Mission 6 neglected paperwork control', 'Build evidence and bait without defenders; combined pressure must remain dangerous.', [room(0, 6, 'treasury'), guard(0, 2)], 'control', 'known-nuisance'),
  {
    ...recipe('hold-20-staged-proof', 'Hold 20 staged proof', 'Maintain the Chapter 1 setup, grow Lair capacity, and replace casualties through twenty real runtime waves.', finaleSetup, 'win', 'hold-20'),
    maxWaves: 20,
    afterWave: (state, wave, execute) => holdTwentyMaintenance(state, wave, execute),
  },
  { ...recipe('hold-20-neglected-control', 'Hold 20 neglected control', 'No setup or injected resources: the exposed Box must fail.', [], 'control', 'hold-20'), maxWaves: 20 },
  {
    ...recipe('delivery-front-posts','Delivery: wet approach, dry front posts','Protect both routes before the fork with dry stationed Rats, Lair capacity and paid trap maintenance. This front interception avoids wet walking.',[room(0,3,'lair'),room(0,4,'lair'),trap(0,1),trap(0,6),rat(0,4),rat(1,4),rat(0,5)],'win','special-delivery'),
    afterWave:(state,_wave,execute)=>[...rearmFired(state,execute),...replaceDefenders(state,execute,[[0,4],[1,4],[0,5],[0,3]])],
  },
  {
    ...recipe('delivery-split-posts','Delivery: split defense','Keep a guarded delivery branch and an unguarded Box Rat. The wet main approach buys travel time before the Box; rearm manually.',[rat(10,9),room(2,5,'lair'),guard(2,6),rat(2,6),rat(2,5),trap(1,5),trap(0,7)],'win','special-delivery'),
    afterWave:(state,_wave,execute)=>[...rearmFired(state,execute),...replaceDefenders(state,execute,[[0,5],[0,4],[2,6]])],
  },
  {
    ...recipe('delivery-wet-reinforcements','Delivery: wet reinforcement post','A legal wet Guard Zone delays its own walking Rats as well as intruders. Compare actual wet departures with dry front posts; keep a separate delivery defender.',[room(0,4,'lair'),guard(0,6),rat(0,6),rat(0,4),rat(2,6),trap(0,1),trap(1,5)],'win','special-delivery'),
    afterWave:(state,_wave,execute)=>[...rearmFired(state,execute),...replaceDefenders(state,execute,[[0,5],[0,4],[2,6]])],
  },
  recipe('delivery-neglected-control','Delivery: neglected second crate','No setup: the short delivery branch must fail while the original Box remains a separate objective.',[],'control','special-delivery'),

];

// Each supply branch is a real selected-mission run from the normal budget.
export const playtestRecipes: PlaytestRecipe[] = baselineRecipes.flatMap(base => {
  const branches: Record<string,string[]>={ 'municipal-rating-intercepted':['hire-defenders','bring-tools'], 'door-delay-success':['hire-defenders','bring-tools'], 'known-nuisance-success':['supply-cart','quiet-cellar'] };
  return [base,...(branches[base.id]??[]).map(supplyPlanId=>({ ...base,id:`${base.id}-${supplyPlanId}`,label:`${base.label} · ${supplyPlanId}`,supplyPlanId,
    purpose:`${base.purpose} Chosen supply trade: ${supplyPlanId}.`,
    ...(supplyPlanId==='quiet-cellar'?{setup:(_state:GameState,execute:RecipeExecutor)=>executeAll(execute,[...doorBypass,dig(2,0),dig(2,1),dig(2,2),...finaleSetup.slice(doorBypass.length)])}:{}),
  }))];
});

function recipe(id: string, label: string, purpose: string, commands: PlacementCommand[], expected: 'win' | 'control' = 'win', missionId?: string): PlaytestRecipe {
  return { id, label, purpose, missionId, expected, evidenceKind: 'player-replay', setup: (_state, execute) => executeAll(execute, commands) };
}

function rearmFired(state: GameState, execute: RecipeExecutor): CommandResult[] {
  const results: CommandResult[] = [];
  for (let row = 0; row < state.traps.length; row += 1) {
    for (let col = 0; col < state.traps[row].length; col += 1) {
      const current = state.traps[row][col];
      if (current && current.usesRemaining < 1 && state.resources.materials >= 1) results.push(execute({ type: 'rearm-trap', row, col }));
    }
  }
  return results;
}

function replaceDefenders(state: GameState, execute: RecipeExecutor, stations: number[][]): CommandResult[] {
  const results: CommandResult[] = [];
  for (const [row, col] of stations) {
    if (state.creatures.length >= getRatCapacity(state.rooms) || state.resources.loot < 2) break;
    if (!state.creatures.some(creature => creature.row === row && creature.col === col)) results.push(execute(rat(row, col)));
  }
  return results;
}

function holdTwentyMaintenance(state: GameState, wave: number, execute: RecipeExecutor): CommandResult[] {
  const results: CommandResult[] = [];
  const upgrades: Record<number, PlacementCommand[]> = {
    3: [dig(1, 7), room(1, 7, 'lair')],
    4: [dig(1, 8), room(1, 8, 'lair')],
    5: [guard(0, 9)],
    6: [dig(1, 9), room(1, 9, 'lair')],
    7: [room(1, 10, 'lair')],
    8: [trap(2, 10), trap(4, 10)],
    10: [trap(6, 10), trap(8, 10)],
  };
  const commands = upgrades[wave] ?? [];
  // Materials are earned through visible adjacent digs, never injected or granted.
  const materialCost = commands.reduce((total, command) => total + (command.type === 'place-room' ? 3 : command.type === 'place-trap' ? 2 : command.type === 'place-guard-zone' ? 2 : 0), 0);
  const fired = state.traps.flat().filter(current => current && current.usesRemaining < 1).length;
  results.push(...digForMaterials(state, execute, materialCost + fired));
  results.push(...executeAll(execute, commands));
  results.push(...rearmFired(state, execute));
  results.push(...replaceDefenders(state, execute, [[0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [1, 7], [1, 8], [1, 9], [1, 10], [2, 10]]));
  return results;
}

function digForMaterials(state: GameState, execute: RecipeExecutor, required: number): CommandResult[] {
  const results: CommandResult[] = [];
  while (state.resources.materials < required && state.resources.loot > 0) {
    let dug = false;
    for (let row = 1; row < state.tiles.length && !dug; row += 1) {
      for (let col = 0; col < Math.min(7, state.tiles[row].length) && !dug; col += 1) {
        if (state.tiles[row][col].kind !== 'rock') continue;
        if (![[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]
          .some(([r, c]) => state.tiles[r]?.[c]?.kind && state.tiles[r][c].kind !== 'rock')) continue;
        results.push(execute(dig(row, col)));
        dug = true;
      }
    }
    if (!dug || !results.at(-1)?.ok) break;
  }
  return results;
}

/** Low-level setup fixture retained for runtime cadence tests; reports use the gated executor. */
export function applyKnownNuisanceSuccessSetup(state: GameState): CommandResult[] {
  return executeAll(command => applyGameCommand(state, command), finaleSetup);
}
