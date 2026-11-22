import {describe,it,expect} from 'vitest';
import {preparationRoutine,defeatReaction} from './entityPersonality';
import {citationPaperwork} from './citationPaperwork';
import {createInitialGameState} from '../simulation/state';
import {beginBattleReport,recordBattleEvents} from '../simulation/battleReport';
describe('event-backed cellar personality',()=>{
 it('limits routines to real idle, living preparation occupants and suppresses pause/reduced motion/combat',()=>{const s=createInitialGameState(),c={id:'g',kind:'goblin' as const,row:0,col:3,hp:4,cooldown:0};s.creatures=[c];const before=JSON.stringify(s);expect(preparationRoutine(s,c,false,false)).toBe('spoon');expect(preparationRoutine(s,c,true,false)).toBeNull();expect(preparationRoutine(s,c,false,true)).toBeNull();expect(JSON.stringify(s)).toBe(before);s.phase='wave-active';expect(preparationRoutine(s,c,false,false)).toBeNull();s.phase='preparing';c.hp=0;expect(preparationRoutine(s,c,false,false)).toBeNull();});
 it('uses finite defeat props and a static reduced-motion treatment',()=>{expect(defeatReaction('fighter',false)).toMatchObject({prop:'shield',duration:600,travel:8});expect(defeatReaction('inspector',true)).toEqual({prop:'forms',duration:240,travel:0,angle:0});expect(defeatReaction('thief',false).prop).toBe('sack');});
 it('uses retained actual evidence only, bounds forms, and keeps the original category after map edits',()=>{const s=createInitialGameState();expect(citationPaperwork(s)).toEqual([]);beginBattleReport(s,{row:0,col:0});s.wave=1;s.phase='wave-active';for(let i=0;i<5;i++)recordBattleEvents(s,[{type:'evidence-inspected',heroId:'i',at:{row:0,col:3},rumorDelta:1,evidence:'trap'}]);s.traps[0][3]=null;const lines=citationPaperwork(s);expect(lines).toHaveLength(3);expect(lines.every(l=>l.includes('actual trap')&&l.includes('Rumor +1')&&l.includes('escape adds +2'))).toBe(true);});
});
