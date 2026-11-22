import {describe,it,expect} from 'vitest';
import {createSurvivalRun} from '../simulation/survivalRun';
import {applyGameCommand} from '../simulation/commands';
import {beginBattleReport,recordBattleEvents} from '../simulation/battleReport';
import {defenderName,defenderRecord,janStorySections} from './cellarCharacters';
import {createCheckpoint,restoreCheckpoint} from '../simulation/survivalCheckpoint';
import {createRuntimeClock} from '../simulation/runtime';

describe('named cellar inhabitants and factual Jan callbacks',()=>{
 it('keeps deterministic disambiguated names through movement, restore and last-battle death records',()=>{
  const s=createSurvivalRun('turnips');applyGameCommand(s,{type:'place-creature',creature:'rat',row:0,col:2},{entityId:'rat-1'});
  const rat=s.creatures[0],name=defenderName(s,rat);expect(name).not.toBe(defenderName(s,{...rat,id:'rat-2'}));rat.col=3;expect(defenderName(s,rat)).toBe(name);
  const r=restoreCheckpoint(createCheckpoint(s,createRuntimeClock(),2)!);expect(r.ok).toBe(true);if(r.ok)expect(defenderName(r.state,r.state.creatures[0])).toBe(name);
  beginBattleReport(s,{row:0,col:0});recordBattleEvents(s,[{type:'creature-damaged',creatureId:rat.id,at:rat,amount:8,hp:0},{type:'creature-lost',creatureId:rat.id}]);
  expect(defenderRecord(s,rat.id)).toContain('LOST');expect(defenderName(s,{id:rat.id,kind:rat.kind})).toBe(name);
 });
 it('sets up only successful construction, pays off once on actual events and never consumes streams',()=>{
  const s=createSurvivalRun('turnips'),streams=structuredClone(s.survival!.streams);
  expect(janStorySections(s)).toEqual([]);applyGameCommand(s,{type:'place-trap',trap:'spike-trap',row:0,col:2});
  expect(janStorySections(s)[0].lines.join(' ')).toContain('floor');
  const before=structuredClone(s);applyGameCommand(s,{type:'place-trap',trap:'spike-trap',row:0,col:2});expect(s).toEqual(before);
  beginBattleReport(s,{row:0,col:0});s.wave=1;s.phase='wave-active';recordBattleEvents(s,[{type:'trap-triggered',heroId:'hero-1',trap:'spike-trap',at:{row:0,col:2},damage:2}]);
  expect(janStorySections(s)[0].lines.join(' ')).toContain('answered');
  expect(s.cellarStories).toHaveLength(1);expect(s.survival!.streams).toEqual(streams);
 });
 it('starts no more than three chains and does not infer deaths, escapes or success',()=>{
  const s=createSurvivalRun('turnips');for(let c=2;c<5;c++)applyGameCommand(s,{type:'place-room',room:'lair',row:0,col:c});
  expect(s.cellarStories).toHaveLength(1);s.phase='game-over';expect(janStorySections(s)[0].lines.join(' ')).not.toContain('committee has');
  expect(janStorySections(createSurvivalRun('turnips'))).toEqual([]);
 });
});
