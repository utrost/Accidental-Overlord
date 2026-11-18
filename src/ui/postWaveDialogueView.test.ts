import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createPostWaveDialogueLines } from './postWaveDialogueView';

describe('post-wave dialogue view model', () => {
  it('moves compact post-wave planning into a separate dialogue window', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 8, materials: 4, rumor: 11 };
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 0 };
    state.rooms[1][4] = 'lair';

    const lines = createPostWaveDialogueLines(state, { compact: true });

    expect(lines[0]).toBe('Planning window  [tap to hide]');
    expect(lines).toContain('Hint: Lesson 2 is digging — carve one adjacent rock before spending, so Materials feel earned instead of mysterious.');
    expect(lines).toContain('Next prep: learn digging for Materials');
    expect(lines).toContain('1. Tap DIG and carve one adjacent rock tile off the existing corridor.');
    expect(lines.some(line => line.startsWith('Prep:'))).toBe(true);
    expect(lines.some(line => line.startsWith('Next wave:'))).toBe(true);
  });

  it('stays empty outside compact wave-complete planning', () => {
    const state = createInitialGameState();

    expect(createPostWaveDialogueLines(state, { compact: true })).toEqual([]);
    state.phase = 'wave-complete';
    expect(createPostWaveDialogueLines(state, { compact: false })).toEqual([]);
  });

  it('can collapse to a one-line handle so the play field is visible', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    expect(createPostWaveDialogueLines(state, { compact: true, collapsed: true })).toEqual([
      'Planning hidden — tap to show',
    ]);
  });

  it('shows late prologue Door and Inspector planning in compact dialogue', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 5;

    const doorLines = createPostWaveDialogueLines(state, { compact: true });
    expect(doorLines).toContain('Next prep: make one Door a delay');
    expect(doorLines).toContain('1. Tap DOOR and place one Door on a redundant plain corridor, never the only Turnip path.');

    state.wave = 6;
    const inspectorLines = createPostWaveDialogueLines(state, { compact: true });
    expect(inspectorLines).toContain('Next prep: prepare for paperwork');
    expect(inspectorLines).toContain('2. Tap RAT or GUARD on the exit route, because filed paperwork still must escape.');
  });
});

it('keeps extended survival planning to a small handle instead of covering the compact map',async()=>{
 const {createSurvivalRun}=await import('../simulation/survivalRun');const state=createSurvivalRun('turnips');state.phase='wave-complete';state.wave=30;state.survival!.extended=true;
 const lines=createPostWaveDialogueLines(state,{compact:true});expect(lines).toHaveLength(1);expect(lines[0]).toContain('PLAN');
});
