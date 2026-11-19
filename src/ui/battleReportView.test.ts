import { expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { beginBattleReport, recordBattleEvents, registerBattleIntruder, type DefenseContribution } from '../simulation/battleReport';
import { createBattleReportView, battleReportSummary } from './battleReportView';

it('explains observed specialist actions and exposes the actual defense tile', () => {
  const s = createInitialGameState();
  s.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 8, cooldown: 0 }];
  beginBattleReport(s, { row: 0, col: 0 });
  registerBattleIntruder(s, { id: 'hero-1', kind: 'scout', row: 0, col: 1, hp: 3, progress: 0, objective: { row: 0, col: 1 } });
  s.phase = 'wave-complete'; s.wave = 1;
  recordBattleEvents(s, [{ type: 'trap-disarmed', heroId: 'hero-1', trap: 'spike-trap', at: { row: 0, col: 1 } }]);
  const view = createBattleReportView(s);
  expect(view.body.join(' ')).toContain('Scouts disarmed 1 trap');
  expect(view.body.join(' ')).toContain('Box untouched');
  expect(view.actions).toContainEqual(expect.objectContaining({ id: 'battle:focus:0:2' }));
  expect(view.body.join(' ')).not.toContain('ineffective');
});

it('includes paid commands in a paused active snapshot but excludes later preparation purchases',()=>{
  const s=createInitialGameState();s.phase='wave-active';beginBattleReport(s,{row:0,col:0});
  s.resources.materials-=2;
  expect(battleReportSummary(s).join(' ')).toContain('-2 Materials');
  s.battleLedger!.report.after={...s.resources};s.battleLedger!.report.outcome='held';s.phase='wave-complete';
  s.resources.materials-=3;
  expect(battleReportSummary(s).join(' ')).toContain('-2 Materials');
  expect(battleReportSummary(s).join(' ')).not.toContain('-5 Materials');
});

it('describes paused and running snapshots without advancing or changing the battle',()=>{
  const s=createInitialGameState();s.phase='wave-active';beginBattleReport(s,{row:0,col:0});
  const before=structuredClone(s);
  expect(createBattleReportView(s,'overview',{paused:true}).subtitle).toContain('combat is paused');
  expect(createBattleReportView(s).subtitle).toContain('battle continues');
  expect(s).toEqual(before);
});

it('separates losses and support without hiding quiet posts or claiming store differences are profit',()=>{
  const s=createInitialGameState();beginBattleReport(s,{row:0,col:0});
  const participant=(id:string,kind:DefenseContribution['kind'],lost=false):DefenseContribution=>({id,kind,lost,at:{row:0,col:Number(id)},damage:0,kills:0,healing:0,networkHealing:0,slows:0,remainingHp:lost?0:4,materialsRecovered:0,upgradeDamage:0});
  s.battleLedger!.report.defenses=[participant('1','rat',true),participant('2','fungus'),participant('3','goose'),participant('4','goblin')];
  s.battleLedger!.report.defenses[1].healing=6;s.battleLedger!.report.defenses[2].slows=3;
  s.battleLedger!.recent=[{wave:1,loot:9,materials:4,boxDamage:2,lost:1,ticks:600}];
  s.phase='run-won';
  const losses=createBattleReportView(s,'losses'),support=createBattleReportView(s,'support');
  expect(losses.actions?.filter(a=>a.id.startsWith('battle:focus:')).map(a=>a.id)).toEqual(['battle:focus:0:1']);
  expect(support.actions?.filter(a=>a.id.startsWith('battle:focus:'))).toHaveLength(2);
  expect(support.body.join(' ')).toContain('6 HP healed');expect(support.body.join(' ')).toContain('3 slowing honks');
  expect(createBattleReportView(s,'overview').body.join(' ')).toContain('2 recorded participants had no');
  expect(createBattleReportView(s,'all').body.join(' ')).toContain('Goblin Stabber at 0,4');
  const recent=createBattleReportView(s,'recent');
  expect(recent.body.join(' ')).toContain('not per-battle profits');
  expect(recent.body.join(' ')).toContain('stores 9 Loot / 4 Materials');
  expect(recent.actions).toContainEqual({id:'battle:results',label:'BACK TO RESULTS'});
});
