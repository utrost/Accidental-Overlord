import {describe,it,expect} from 'vitest';
import {CueAdmission} from './cueMixer';
import {resolveAudioCue} from './audioPresenter';
describe('finite event audio',()=>{
 it('rejects crowded voices, repeated cues and excess starts, then releases its history',()=>{const a=new CueAdmission();expect(a.admit('dig',0,4)).toBe(false);expect(a.admit('dig',0,0)).toBe(true);expect(a.admit('dig',119,0)).toBe(false);for(let i=1;i<8;i++)expect(a.admit('dig',i*120,0)).toBe(true);expect(a.admit('honk',900,0)).toBe(false);expect(a.admit('honk',1000,0)).toBe(true);a.clear();expect(a.admit('honk',1000,0)).toBe(true);});
 it('maps role cues only to the corresponding real event and preserves silence',()=>{const event={type:'hero-damaged' as const,heroId:'h',at:{row:0,col:1},amount:3,hp:2,attackerKind:'goblin' as const};expect(resolveAudioCue({type:'event',event})?.id).toBe('spoon');expect(resolveAudioCue({type:'event',event:{...event,attackerKind:'rat'}})).toBeNull();expect(resolveAudioCue({type:'event',event},{enabled:true,volume:0})).toBeNull();});
});
