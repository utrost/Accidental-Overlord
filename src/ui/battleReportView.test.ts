import { expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { beginBattleReport, recordBattleEvents, registerBattleIntruder } from '../simulation/battleReport';
import { createBattleReportView } from './battleReportView';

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
