import { describe, expect, it } from 'vitest';
import { createMechanicIntroView, shouldShowMechanicIntro } from './mechanicIntroView';

describe('mechanic intro splash view model', () => {
  it('introduces the Inspector with absurd humor and concrete counterplay before wave 7', () => {
    const view = createMechanicIntroView(7, { compact: false });

    expect(view).toMatchObject({
      title: 'NEW NUISANCE: INSPECTOR',
      eyebrow: 'Lesson 7 / Evidence bureaucracy',
      buttonLabel: 'START THE PAPERWORK INCIDENT',
    });
    expect(view?.body.join('\n')).toContain('portable clipboard tribunal');
    expect(view?.body.join('\n')).toContain('rooms, traps, Doors, and Guard Zones');
    expect(view?.body.join('\n')).toContain('Rumor now, then escape');
    expect(view?.body.join('\n')).toContain('Intercept the square purple nerd');
  });

  it('uses touch-specific copy on compact mechanic intros', () => {
    const view = createMechanicIntroView(7, { compact: true });

    expect(view?.body.join(' ')).toContain('tap WAVE again');
    expect(view?.body.join(' ')).not.toContain('press SPACE again');
  });

  it('keeps compact splash cards short enough to clear their buttons', () => {
    for (let wave = 1; wave <= 7; wave += 1) {
      const view = createMechanicIntroView(wave, { compact: true });
      expect(view?.body).toHaveLength(3);
      expect(view?.body.join('\n').length).toBeLessThanOrEqual(260);
    }
  });

  it('has one splash for every tutorial lesson that introduces a mechanic or role', () => {
    const expectedTitles = [
      'FIRST PROBLEM: FIGHTER',
      'NEW MECHANIC: DIGGING',
      'NEW PROBLEM: THIEF',
      'NEW ROOM: LAIR',
      'NEW PROBLEM: SCOUT',
      'NEW MECHANIC: DOOR',
      'NEW NUISANCE: INSPECTOR',
    ];

    expect(Array.from({ length: 7 }, (_, index) => createMechanicIntroView(index + 1, { compact: false })?.title)).toEqual(expectedTitles);
  });

  it('only requests splash screens for tutorial waves that have not already been shown', () => {
    expect(shouldShowMechanicIntro(7, new Set([1, 2, 3, 4, 5, 6]))).toBe(true);
    expect(shouldShowMechanicIntro(7, new Set([1, 2, 3, 4, 5, 6, 7]))).toBe(false);
    expect(shouldShowMechanicIntro(8, new Set())).toBe(false);
  });
});
