import { describe, expect, it } from 'vitest';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { createObjectivesView } from './objectivesView';
import { createSurvivalRun, survivalMission } from '../simulation/survivalRun';

describe('objectives and maintenance card', () => {
  it('keeps focused mission guidance, completion, and optional mastery accessible without locked tools', () => {
    const mission = getMission('suspicious-floor-technology')!;
    const state = createGameStateForMission(mission.id)!;
    state.phase = 'wave-complete'; state.wave = state.stats.wavesSurvived = 2;
    const view = createObjectivesView(state, mission, false);
    expect(view.body.join(' ')).toContain('optional');
    expect(view.body.join(' ').toLowerCase()).toContain('rearm');
    expect(view.body.join(' ')).not.toContain('Attraction:');
    expect(view.body.join(' ')).not.toContain('press T');
    expect(view.buttonLabel).toBe('RETURN TO THE CELLAR');
  });
  it('does not present preparation advice as an active combat action', () => {
    const mission = getMission('hold-20')!, state = createGameStateForMission(mission.id)!;
    state.phase = 'wave-active'; state.wave = 6;
    const body = createObjectivesView(state, mission, true).body.join(' ');
    expect(body).toContain('hold 20 waves');
    expect(body).not.toContain('Next wave:');
    expect(body).not.toContain('Attraction:');
  });
  it('keeps tactical work within immediate reach and returns terminal planning to the actual result',()=>{
    const mission=getMission('known-nuisance')!,state=createGameStateForMission(mission.id)!;
    expect(createObjectivesView(state,mission,true).navigation?.map(a=>a.id)).toEqual(['party:open','roster:open','guide:intruders','undo:open', 'blueprint:open','show-routes','maintenance:open']);
    const s=createSurvivalRun('turnips');s.survival!.extended=true;s.survival!.restless=true;s.phase='game-over';s.wave=20;s.heartHp=0;
    const view=createObjectivesView(s,survivalMission,true);
    expect(view.navigation?.some(a=>a.id==='battle:results')).toBe(true);
    expect(view.sections.some(section=>section.title==='Incident result')).toBe(true);
    const charter=view.sections.find(section=>section.title==='Run charter')!.lines.join(' ');
    expect(charter).not.toContain('Current levy');expect(charter).not.toContain('PLAN → EXPAND');
    expect(view.actions.some(a=>a.id==='maintenance:open')).toBe(false);
  });
});
