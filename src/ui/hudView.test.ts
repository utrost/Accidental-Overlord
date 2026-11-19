import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { createInitialGameState } from '../simulation/state';
import { visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createCommandLegendLines, createHudLines } from './hudView';

describe('hud view model', () => {
  it('separates desktop HUD into readable sections and leaves command shortcuts out of the text wall', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    const lines = createHudLines({ state, mode: 'dig', compact: false });

    expect(lines).toContain('━━ STATUS ━━');
    expect(lines).toContain('━━ GUIDANCE ━━');
    expect(lines).toContain('━━ NEXT WAVE ━━');
    expect(lines.join('\n')).not.toContain('D: dig');
    expect(lines.join('\n')).not.toContain('SPACE: wave');
    expect(lines.filter(line => line === '')).not.toHaveLength(0);
  });

  it('builds command legend lines for a separate bottom screen strip', () => {
    const legend = createCommandLegendLines({ audioSettings: { enabled: false, volume: 0.6 } });

    expect(legend).toEqual([
      'DIG D   SEAL V   DOOR B   RAT R   GUARD G   TRAP S   TREASURY T   LAIR L   LOOK I   UNITS N   PAN P   PLAN O   VIEW F',
      'WAVE/PAUSE SPACE   PAUSE K   TIME E   HERO H   ZOOM Wheel/+/-   AUDIO M: unmute generated cues / Audio: OFF   RESET C',
    ]);
  });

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
    const phaseLine = lines.find(line => line.includes('Phase:')) ?? '';
    const resourceLine = lines.find(line => line.includes('Loot: 7')) ?? '';
    const roomLine = lines.find(line => line.includes('T:1 Lair:1')) ?? '';
    const gainLine = lines.find(line => line.includes('Loot gained:')) ?? '';

    expect(phaseLine).toContain('Phase: preparing');
    expect(phaseLine).toContain('Mode: TRAP');
    expect(resourceLine).toContain('Loot: 7');
    expect(resourceLine).toContain('Materials: 5');
    expect(resourceLine).toContain('Rumor: 2');
    expect(resourceLine).toContain(`${balance.heartHp - 7}`);
    expect(roomLine).toContain('T:1 Lair:1 G:1 Spike:1 armed / 1 fired Defenders:1/3 Guarded:0 Unguarded:1');
    expect(roomLine).toContain('Def:2 Lost:1 Surv:2');
    expect(gainLine).toContain('Loot gained: 9');
    expect(gainLine).toContain('Materials gained: 4');
    expect(lines).toContain('Threats: F:1 S:1 Esc:1');
    expect(lines.find(line => line.includes('Risk: 7 Loot in 1 Treasury'))).toContain('Traps: 1 armed / 1 fired — need 1 Material to fully rearm');
    expect(lines.find(line => line.includes('Risk: 7 Loot in 1 Treasury'))).not.toContain('Scout risk');
    expect(lines).toContain('Attraction: 4 — no passive arrivals available; open Lair beds, capacity, or guarded Lair space first.');
    expect(lines).toContain('Lair habitat 2, connected Lair bonus 0, Treasury bait 1, Guard safety 1. Goblin interest 5.');
    expect(lines).toContain('Next wave: 2 heroes — 2 fighters.');
    expect(lines).toContain('Bark: Two Fighters arrive because the cellar now has bedding and a reputation.');
    expect(lines).toContain('Lesson 4: Lairs make defenders reliable — Lair space supports more rats before the route gets crowded. Unlocks after: TRAP.');
    expect(lines.join('\n')).not.toContain('M: unmute generated cues');
    expect(lines.join('\n')).not.toContain('Audio: OFF');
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
    expect(lines[1]).toContain('Bark: Someone saw Jan storing valuables near the turnips and invented a better story.');
    expect(lines[1]).toContain('Next wave: 1 hero — 1 thief.');
  });

  it('keeps the initial desktop HUD to status plus the first prologue lesson instead of repeating the intro card', () => {
    const state = createInitialGameState();

    const lines = createHudLines({ state, mode: 'dig', compact: false });

    expect(lines.some(line => line.startsWith('Intro:'))).toBe(false);
    expect(lines.some(line => line.startsWith('Tutorial:'))).toBe(false);
    expect(lines).toContain('Next wave: 1 hero — 1 fighter.');
    expect(lines).toContain('Bark: He thinks Jan Janssen is guarding a relic chest. It is turnips.');
    expect(lines).toContain('Lesson 1: one confused Fighter — One rat on the route can stop one idiot with a sword. Unlocks after: DIG.');
    expect(lines.some(line => line.includes('Attraction:'))).toBe(false);
    expect(lines.some(line => line.includes('Prep:'))).toBe(false);
  });

  it('keeps the initial compact HUD summary free of intro paragraphs while showing the first prologue lesson', () => {
    const state = createInitialGameState();

    const lines = createHudLines({ state, mode: 'dig', compact: true });

    expect(lines[1]).not.toContain('Intro:');
    expect(lines[1]).not.toContain('Tutorial:');
    expect(lines[1]).toContain('Next wave: 1 hero — 1 fighter.');
    expect(lines[1]).toContain('Bark: He thinks Jan Janssen is guarding a relic chest. It is turnips.');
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

  it('shows staged-defense guidance after completed waves on desktop but keeps compact HUD short', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;

    const desktop = createHudLines({ state, mode: 'dig', compact: false });
    const compact = createHudLines({ state, mode: 'dig', compact: true });

    expect(desktop).toContain('Hint: Lesson 3 is Treasury bait — build one reachable Treasury and keep a rat near the route before the Thief arrives.');
    expect(desktop).toContain('Next prep: show the Thief one shiny mistake');
    expect(desktop).toContain('1. Press T and build one reachable Treasury on a defended dug side tile.');
    expect(compact[1]).not.toContain('Hint:');
    expect(compact[1]).not.toContain('Next prep:');
    expect(compact[1]).not.toContain('Tap GUARD');
  });

  it('keeps compact wave-complete planning text out of the HUD wall', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 1 };
    state.rooms[1][4] = 'lair';

    const compact = createHudLines({ state, mode: 'trap', compact: true });

    expect(compact[1]).not.toContain('Hint:');
    expect(compact[1]).not.toContain('Next prep:');
    expect(compact[1]).not.toContain('Next wave:');
    expect(compact[1]).not.toContain('Prep:');
    expect(compact[1]).not.toContain('Attraction:');
    expect(compact[1]).not.toContain('Bark:');
  });

  it('shows run ending text in desktop and compact HUDs', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 7;
    state.stats.wavesSurvived = 7;
    state.stats.heroesDefeated = 14;
    state.stats.ratsLost = 3;
    state.resources.rumor = 22;
    state.heartHp = 9;

    const desktop = createHudLines({ state, mode: 'dig', compact: false });
    const compact = createHudLines({ state, mode: 'dig', compact: true });

    expect(desktop).toContain('Run survived: seven lessons held');
    expect(desktop).toContain('The Turnip Box survived wave 7 with 9 HP. 14 heroes defeated, 3 defenders lost, Rumor 22.');
    expect(compact[0]).toContain('AO WON DIG');
    expect(compact[1]).toContain('Run survived: seven lessons held');
    expect(compact[1]).not.toContain('Next wave:');
  });

  it('shows active mission ending text in desktop and compact HUDs', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 4;
    state.stats.wavesSurvived = 4;
    state.stats.heroesDefeated = 6;
    state.stats.ratsLost = 1;
    state.resources.rumor = 9;
    state.heartHp = 8;

    const desktop = createHudLines({ state, mode: 'dig', compact: false, mission: visibleWealthWasAMistakeMission });
    const compact = createHudLines({ state, mode: 'dig', compact: true, mission: visibleWealthWasAMistakeMission });

    expect(desktop).toContain('Mission survived: Visible Wealth Was A Mistake');
    expect(desktop).not.toContain('Run survived: seven lessons held');
    expect(compact[1]).toContain('4/4 waves held · Box 8 HP');
  });

  it('shows Mission 2 first-step guidance in HUD copy', () => {
    const state = createInitialGameState();
    state.resources = { loot: 20, materials: 4, rumor: 4 };

    const desktop = createHudLines({ state, mode: 'treasury', compact: false, mission: visibleWealthWasAMistakeMission });
    const compact = createHudLines({ state, mode: 'treasury', compact: true, mission: visibleWealthWasAMistakeMission });

    expect(desktop).toContain('Mission 2: Visible Wealth Was A Mistake.');
    expect(desktop).toContain('Tutorial: Build one reachable Treasury, then station a rat where thieves must pass. The shiny box is budget and bait.');
    expect(compact[1]).toContain('Tap TRES');
  });
});
