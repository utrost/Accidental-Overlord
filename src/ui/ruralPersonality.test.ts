import { expect, it } from 'vitest';
import { createSurvivalRun } from '../simulation/survivalRun';
import { ruralNote, milestoneIllustration } from './ruralPersonality';
import { continueSurvival } from '../simulation/extendedSurvival';

it('keeps cosmetic selection deterministic and independent of gameplay random streams', () => {
  const s = createSurvivalRun('turnips'), before = structuredClone(s), note = ruralNote(s);
  for (let n = 0; n < 20; n++) expect(ruralNote(s)).toEqual(note);
  expect(s).toEqual(before); expect(note.jan).toMatch(/^Jan:/); expect(note.notice).toMatch(/^Village notice:/);
  const lines = new Set(Array.from({ length: 12 }, (_, wave) => ruralNote({ ...s, wave }).jan));
  expect(lines.size).toBeGreaterThan(1);
});
it('ties notices to the actual waiting ordinance and never depicts safe turnips after defeat', () => {
  const s = createSurvivalRun('turnips'); s.wave = 12; s.phase = 'run-won'; continueSurvival(s, true);
  const note = ruralNote(s); expect(note.notice).toContain('PLAN lists the actual terms');
  expect(milestoneIllustration(s)?.path).toContain('paperwork');
  s.phase = 'game-over'; s.heartHp = 0;
  expect(milestoneIllustration(s)).toBeUndefined(); expect(ruralNote(s).jan).toContain('seized the vegetables');
});
it('puts safe-turnip art on actual success and maintenance art on ordinary milestones', () => {
  const s = createSurvivalRun('turnips');
  expect(milestoneIllustration(s)).toBeUndefined();
  s.phase = 'wave-complete'; s.wave = 3; expect(milestoneIllustration(s)?.path).toContain('repairs');
  s.wave = 6; expect(milestoneIllustration(s)?.path).toContain('paperwork');
  s.phase = 'run-won'; s.wave = 12; expect(milestoneIllustration(s)?.path).toContain('turnips');
});
