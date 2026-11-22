import {describe,it,expect} from 'vitest';
import {createInitialGameState} from './state';
import {beginBattleReport,recordBattleEvents,recordBattleTick,registerBattleIntruder} from './battleReport';
import {createBattleReportView} from '../ui/battleReportView';

describe('bounded decisive-event chronology',()=>{
 it('keeps disarm, defender defeat and breach in real event order with tick/position context',()=>{
  const s=createInitialGameState();s.creatures=[{id:'rat-1',kind:'rat',row:0,col:2,hp:1,cooldown:0}];beginBattleReport(s,{row:0,col:0});s.phase='wave-active';recordBattleTick(s);
  recordBattleEvents(s,[{type:'trap-disarmed',heroId:'hero-1',trap:'spike-trap',at:{row:0,col:1}},{type:'creature-damaged',creatureId:'rat-1',at:{row:0,col:3},hp:0,amount:1},{type:'creature-lost',creatureId:'rat-1'},{type:'heart-damaged',amount:2}]);
  expect(s.battleLedger!.report.timeline.map(e=>e.kind)).toEqual(['trap-disarmed','creature-lost','heart-damaged']);
  expect(s.battleLedger!.report.timeline[1]).toMatchObject({tick:1,at:{row:0,col:3}});
  const view=createBattleReportView(s,'timeline');expect(view.actions?.some(a=>a.id.startsWith('battle:event:'))).toBe(true);expect(view.body.join(' ')).toContain('sequence');
 });
 it('retains only 96 latest events, discloses omissions and begins a fresh trace next battle',()=>{
  const s=createInitialGameState();beginBattleReport(s,{row:0,col:0});
  for(let i=0;i<110;i++)recordBattleEvents(s,[{type:'evidence-inspected',heroId:'hero-1',at:{row:0,col:1},rumorDelta:1}]);
  expect(s.battleLedger!.report.timeline).toHaveLength(96);expect(s.battleLedger!.report.timelineDropped).toBe(14);
  beginBattleReport(s,{row:0,col:0});expect(s.battleLedger!.report.timeline).toEqual([]);
  expect(createBattleReportView(createInitialGameState(),'timeline').subtitle).toContain('No');
 });
 it('records actual citations and escapes without inventing causal links or rewarding display',()=>{
  const s=createInitialGameState();beginBattleReport(s,{row:0,col:0});registerBattleIntruder(s,{id:'hero-2',kind:'inspector',row:0,col:1,hp:3,progress:0,objective:{row:0,col:1}});
  recordBattleEvents(s,[{type:'evidence-inspected',heroId:'hero-2',at:{row:0,col:1},rumorDelta:2},{type:'hero-escaped',heroId:'hero-2',heroKind:'inspector',at:{row:0,col:0},stolenLoot:0,rumorDelta:1}]);
  expect(s.battleLedger!.report.timeline.map(e=>e.kind)).toEqual(['evidence-inspected','hero-escaped']);
  const before=structuredClone(s);createBattleReportView(s,'timeline');expect(s).toEqual(before);
 });
});
