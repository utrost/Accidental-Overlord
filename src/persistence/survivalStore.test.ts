import { describe, it, expect } from 'vitest';
import { SurvivalStore, SAVE_KEY, BACKUP_KEY } from './survivalStore';
import { createSurvivalRun } from '../simulation/survivalRun';
import { createRuntimeClock } from '../simulation/runtime';
import { createCheckpoint } from '../simulation/survivalCheckpoint';
const memory = () => { const data = new Map<string, string>(); return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } }; };
const save = (seed = 'turnips') => createCheckpoint(createSurvivalRun(seed), createRuntimeClock(), 1)!;
describe('safe local checkpoint store', () => {
  it('retains previous valid progress when invalid imports or writes fail', () => { const m = memory(), store = new SurvivalStore(() => m); expect(store.write(save()).ok).toBe(true); const current = m.data.get(SAVE_KEY); expect(store.write('{bad').ok).toBe(false); expect(m.data.get(SAVE_KEY)).toBe(current); m.setItem = () => { throw Error('quota'); }; expect(store.write(save('other')).ok).toBe(false); expect(m.data.get(SAVE_KEY)).toBe(current); expect(store.read().checkpoint).toBe(save('other')); });
  it('recovers the previous valid checkpoint if the current slot is corrupt', () => { const m = memory(), store = new SurvivalStore(() => m); const old = save(); store.write(old); store.write(save('other')); expect(m.data.get(BACKUP_KEY)).toBe(old); m.data.set(SAVE_KEY, '{bad'); const r = store.read(); expect(r.checkpoint).toBe(old); expect(r.message).toContain('previous'); });
  it('explains denied storage and can export an in-memory valid checkpoint', () => { const m = memory(), store = new SurvivalStore(() => m); store.write(save()); m.getItem = () => { throw Error('denied'); }; expect(store.read().checkpoint).toBe(save()); expect(store.read().message).toContain('unavailable'); });
  it('requires explicit deletion and handles absent saves and inaccessible providers', () => { const m = memory(), store = new SurvivalStore(() => m); expect(store.read().checkpoint).toBeNull(); store.write(save()); expect(store.clear().ok).toBe(true); expect(m.data.size).toBe(0); const denied = new SurvivalStore(() => { throw Error('denied'); }); expect(denied.read().checkpoint).toBeNull(); expect(denied.write(save()).ok).toBe(false); });
});
