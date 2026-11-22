import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { applyGameCommand } from './commands';
import { commitBlueprint, quoteBlueprint, type BlueprintCommand } from './constructionBlueprint';

describe('reviewed construction transactions', () => {
  const commands: BlueprintCommand[] = [{type:'dig',row:1,col:2},{type:'place-room',room:'lair',row:1,col:2}];
  it('quotes sequential dependencies without spending and commits exactly ordinary commands', () => {
    const state=createSurvivalRun('turnips'),before=structuredClone(state),ordinary=structuredClone(state);
    const quote=quoteBlueprint(state,commands);expect(quote.ok).toBe(true);expect(state).toEqual(before);
    for(const command of commands)expect(applyGameCommand(ordinary,command).ok).toBe(true);
    expect(quote.delta).toEqual({loot:-1,materials:-1,rumor:1});
    expect(commitBlueprint(state,commands,quote.signature).ok).toBe(true);expect(state).toEqual(ordinary);
  });
  it('rejects stale quotes, duplicate/invalid cells, phase changes and locked tools atomically', () => {
    const state=createSurvivalRun('turnips'),q=quoteBlueprint(state,commands);state.resources.loot--;
    let before=structuredClone(state);expect(commitBlueprint(state,commands,q.signature).ok).toBe(false);expect(state).toEqual(before);
    const duplicate=quoteBlueprint(state,[commands[0],commands[0]]);expect(duplicate.ok).toBe(false);expect(duplicate.cells[1].ok).toBe(false);
    expect(quoteBlueprint(state,commands,['dig']).ok).toBe(false);
    state.phase='wave-active';before=structuredClone(state);expect(commitBlueprint(state,commands,quoteBlueprint(state,commands).signature).ok).toBe(false);expect(state).toEqual(before);
  });
  it('bounds plans and includes connected footprint consequences in the candidate',()=>{
    const s=createSurvivalRun('turnips');expect(quoteBlueprint(s,Array(65).fill(commands[0])).ok).toBe(false);
    const q=quoteBlueprint(s,[{type:'place-room',room:'lair',row:0,col:2},{type:'place-room',room:'lair',row:0,col:3}]);
    expect(q.ok).toBe(true);expect(q.summary.some(x=>x.includes('capacity'))).toBe(true);
  });
});
