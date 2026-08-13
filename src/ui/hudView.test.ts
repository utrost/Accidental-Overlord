import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { createInitialGameState } from '../simulation/state';
import { createHudLines } from './hudView';

describe('hud view model', () => {
  it('builds desktop HUD lines from renderer-free state', () => {
    const state = createInitialGameState();
    state.resources = { loot: 7, materials: 5, rumor: 2 };
    state.heartHp = 13;
    state.wave = 3;
    state.rooms[0][1] = 'treasury';
    state.rooms[0][2] = 'lair';
    state.guardZones[0][3] = { row: 0, col: 3, radius: 3, capacity: 1 };
    state.traps[0][4] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[0][5] = { kind: 'spike-trap', usesRemaining: 0 };
    state.heroes = [
      { id: 'hero-1', kind: 'fighter', row: 0, col: 0, hp: 6, progress: 0, objective: { row: 10, col: 10 } },
      { id: 'hero-2', kind: 'scout', row: 0, col: 1, hp: 4, progress: 0, objective: { row: 0, col: 4 }, escaping: true },
    ];
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 5, cooldown: 0 }];
    state.stats.heroesDefeated = 2;
    state.stats.ratsLost = 1;
    state.stats.wavesSurvived = 2;
    state.stats.lootGained = 9;
    state.stats.materialsGained = 4;

    const lines = createHudLines({ state, mode: 'trap', compact: false, audioSettings: { enabled: false, volume: 0.6 } });

    expect(lines[0]).toBe('Accidental Overlord — greybox');
    expect(lines.some(line => line.startsWith('Tutorial:'))).toBe(false);
    expect(lines[1]).toContain('Phase: preparing');
    expect(lines[1]).toContain('Mode: TRAP');
    expect(lines[1]).toContain('Loot: 7');
    expect(lines[1]).toContain('Materials: 5');
    expect(lines[1]).toContain('Rumor: 2');
    expect(lines[1]).toContain(`${balance.heartHp - 7}`);
    expect(lines[2]).toContain('T:1 Lair:1 G:1 Spike:1 armed / 1 fired Rats:1/3 Guarded:0 Unguarded:1');
    expect(lines[2]).toContain('Def:2 Rats:1 Surv:2');
    expect(lines[2]).toContain('Loot gained: 9');
    expect(lines[2]).toContain('Materials gained: 4');
    expect(lines[3]).toBe('Threats: F:1 S:1 Esc:1');
    expect(lines[4]).toContain('Risk: 7 Loot in 1 Treasury');
    expect(lines[4]).toContain('Traps: 1 armed / 1 fired — need 1 Material to fully rearm');
    expect(lines[4]).toContain('Scout risk');
    expect(lines[5]).toContain('Attraction: 4 — no passive arrivals available; open Lair beds, capacity, or guarded Lair space first.');
    expect(lines[6]).toBe('Lair habitat 2, connected Lair bonus 0, Treasury bait 1, Guard safety 1. Goblin interest 5.');
    expect(lines[7]).toBe('Next wave: 6 heroes — 4 fighters, 1 thief, 1 scout.');
    expect(lines[8]).toBe('Bark: The village heard about gold and suspicious spikes. Thieves and scouts are arguing over who gets bitten first.');
    expect(lines[9]).toBe('Why: Wave 4, effective Rumor 3 after Treasury pressure, 1 Treasury, 1 armed trap.');
    expect(lines[10]).toContain('M: unmute generated cues');
    expect(lines[10]).toContain('Audio: OFF');
  });

  it('builds compact HUD lines with abbreviated counters', () => {
    const state = createInitialGameState();
    state.phase = 'preparing';
    state.resources = { loot: 3, materials: 4, rumor: 5 };
    state.wave = 2;

    const lines = createHudLines({ state, mode: 'dig', compact: true, audioSettings: { enabled: false, volume: 1 } });

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('AO PREP DIG');
    expect(lines[0]).toContain('L:3 M:4 R:5');
    expect(lines[0]).toContain('W:2');
    expect(lines[0]).toContain('Audio:OFF');
    expect(lines[1]).toContain('Prep: no Treasury risk; no trap maintenance.');
    expect(lines[1]).toContain('Bark: Bootprints in the carrot beds. Fighters are coming to thump the Turnip Box.');
    expect(lines[1]).toContain('Next wave: 5 heroes — 5 fighters.');
  });

  it('shows desktop intro and tutorial lines for the initial rat placement', () => {
    const state = createInitialGameState();

    const lines = createHudLines({ state, mode: 'dig', compact: false });

    expect(lines).toContain('Intro: Last night a hero broke into your root cellar. You defended yourself. Now more are coming. Protect the turnips at all costs.');
    expect(lines).toContain('Tutorial: You start with 18 Loot. Press R, then click a dug corridor tile to place a rat for 2 Loot. SPACE starts the wave.');
    expect(lines.some(line => line.includes('Next wave:'))).toBe(false);
    expect(lines.some(line => line.includes('Attraction:'))).toBe(false);
    expect(lines.some(line => line.includes('Prep:'))).toBe(false);
  });

  it('includes the intro and tutorial in compact HUD summary text', () => {
    const state = createInitialGameState();

    const lines = createHudLines({ state, mode: 'dig', compact: true });

    expect(lines[1]).toContain('Intro: Last night a hero broke into your root cellar. You defended yourself. Now more are coming. Protect the turnips at all costs.');
    expect(lines[1]).toContain('Tutorial: You start with 18 Loot. Press R, then click a dug corridor tile to place a rat for 2 Loot. SPACE starts the wave.');
    expect(lines[1]).not.toContain('Next wave:');
    expect(lines[1]).not.toContain('Attraction:');
  });

  it('omits prep risk from active-wave HUD lines', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.rooms[0][1] = 'treasury';
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };

    const lines = createHudLines({ state, mode: 'dig', compact: false });

    expect(lines.some(line => line.includes('Prep:'))).toBe(false);
    expect(lines.some(line => line.includes('Next wave:'))).toBe(false);
  });

  it('shows staged-defense guidance after completed waves in desktop and compact HUDs', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;

    const desktop = createHudLines({ state, mode: 'dig', compact: false });
    const compact = createHudLines({ state, mode: 'dig', compact: true });

    expect(desktop).toContain('Hint: Wave 3 can bring Scouts — guard trap approaches and add another Lair so replacement rats fit.');
    expect(desktop).toContain('Next prep: prepare for Scouts');
    expect(desktop).toContain('1. Press S on fired Spike Traps to rearm them before starting wave 3.');
    expect(compact[1]).toContain('Hint: Wave 3 can bring Scouts — guard trap approaches and add another Lair so replacement rats fit.');
    expect(compact[1]).toContain('Next prep: prepare for Scouts');
    expect(compact[1]).toContain('2. Press G near the trap approach so rats answer Scouts before they disarm everything.');
  });

  it('keeps compact wave-complete guidance focused on actions over diagnostics', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 1 };
    state.rooms[1][4] = 'lair';

    const compact = createHudLines({ state, mode: 'trap', compact: true });

    expect(compact[1]).toContain('Next prep: prepare for Scouts');
    expect(compact[1]).toContain('Next wave:');
    expect(compact[1]).toContain('Prep:');
    expect(compact[1]).not.toContain('Attraction:');
    expect(compact[1]).not.toContain('Bark:');
  });

  it('shows run ending text in desktop and compact HUDs', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 5;
    state.stats.wavesSurvived = 5;
    state.stats.heroesDefeated = 14;
    state.stats.ratsLost = 3;
    state.resources.rumor = 22;
    state.heartHp = 9;

    const desktop = createHudLines({ state, mode: 'dig', compact: false });
    const compact = createHudLines({ state, mode: 'dig', compact: true });

    expect(desktop).toContain('Run survived: five waves held');
    expect(desktop).toContain('The Turnip Box survived wave 5 with 9 HP. 14 heroes defeated, 3 defenders lost, Rumor 22.');
    expect(compact[0]).toContain('AO WON DIG');
    expect(compact[1]).toContain('Run survived: five waves held');
    expect(compact[1]).not.toContain('Next wave:');
  });
});
