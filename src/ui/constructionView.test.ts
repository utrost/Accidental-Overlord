import {it,expect} from 'vitest';
import {createSurvivalRun} from '../simulation/survivalRun';
import {blueprintFocusView} from './constructionView';
it('previews a room on a planned dig rather than rejecting the unchanged rock tile',()=>{
 const s=createSurvivalRun('turnips'),before=structuredClone(s),sketch={mode:'lair' as const,commands:[{type:'dig' as const,row:1,col:2}]};
 const view=blueprintFocusView(s,sketch,{row:1,col:2});expect(view.ok).toBe(true);expect(view.message).toContain('BLUEPRINT');expect(view.message).toContain('Lair');expect(s).toEqual(before);
 sketch.commands.push({type:'dig',row:1,col:2});expect(blueprintFocusView(s,sketch,{row:1,col:2}).ok).toBe(false);expect(s).toEqual(before);
});
