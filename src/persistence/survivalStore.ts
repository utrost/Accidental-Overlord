import { CHECKPOINT_MAX_BYTES, restoreCheckpoint } from '../simulation/survivalCheckpoint';
export const SAVE_KEY = 'accidental-overlord:survival:checkpoint';
export const BACKUP_KEY = 'accidental-overlord:survival:previous';
export const PRESERVED_KEY = 'accidental-overlord:survival:older-export';
export type CheckpointStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const unavailable = 'Local storage is unavailable or full. Keep this tab open and export your checkpoint from PLAN → SAVED RUN. Existing stored progress was kept.';
/** One bounded current slot plus a previous valid slot; localStorage setItem is atomic per key. */
export class SurvivalStore {
  private memory: string | null = null;
  private unsaved = false;
  private preserved: string | null = null;
  constructor(private storage: () => CheckpointStorage = () => window.localStorage) { }
  read(): { checkpoint: string | null; preserved?: string; message: string } {
    if (this.unsaved && this.memory) return { checkpoint: this.memory, ...(this.preserved ? { preserved: this.preserved } : {}), message: unavailable };
    try {
      const storage = this.storage(), current = storage.getItem(SAVE_KEY), previous = storage.getItem(BACKUP_KEY);
      const older = storage.getItem(PRESERVED_KEY);
      this.preserved = current && !restoreCheckpoint(current).ok && current.length <= CHECKPOINT_MAX_BYTES ? current : older && older.length <= CHECKPOINT_MAX_BYTES ? older : null;
      if (current && restoreCheckpoint(current).ok) { this.memory = current; return { checkpoint: current, ...(this.preserved ? { preserved: this.preserved } : {}), message: 'A local survival checkpoint is available. An interrupted raid restarts from preparation.' }; }
      if (previous && restoreCheckpoint(previous).ok) { this.memory = previous; return { checkpoint: previous, ...(this.preserved ? { preserved: this.preserved } : {}), message: 'Current checkpoint was unreadable; the previous valid checkpoint is available. Export it before starting another run.' }; }
      if (this.memory) return { checkpoint: this.memory, message: 'Stored data is unreadable; this tab still has a valid checkpoint to export.' };
      return { checkpoint: null, ...(this.preserved ? { preserved: this.preserved } : {}), message: current || previous ? 'Stored checkpoint is corrupt or uses another content version. Its raw older export is available below; it cannot resume under these rules. Import a compatible checkpoint, or explicitly delete it.' : 'No local survival checkpoint yet. Chapter 1 incidents and Hold 20 remain save-free.' };
    } catch { return { checkpoint: this.memory, ...(this.preserved ? { preserved: this.preserved } : {}), message: unavailable }; }
  }
  write(text: string): { ok: boolean; message: string } {
    const valid = restoreCheckpoint(text); if (!valid.ok) return { ok: false, message: valid.message };
    try {
      const storage = this.storage(), current = storage.getItem(SAVE_KEY);
      if (current === text) { this.memory = text; return { ok: true, message: 'Checkpoint already saved.' }; }
      // Archive incompatible data before overwriting it. A quota failure here
      // keeps the old current slot and leaves the new run exportable in memory.
      if (current && !restoreCheckpoint(current).ok && current.length <= CHECKPOINT_MAX_BYTES) { this.preserved = current; storage.setItem(PRESERVED_KEY, current); }
      if (current && restoreCheckpoint(current).ok) storage.setItem(BACKUP_KEY, current);
      storage.setItem(SAVE_KEY, text); this.memory = text; this.unsaved = false; return { ok: true, message: 'Survival checkpoint saved locally. Interrupted raids restart from the last preparation checkpoint.' };
    } catch { this.memory = text; this.unsaved = true; return { ok: false, message: unavailable }; }
  }
  /** Called only after a named confirmation action in the UI. */
  clear(): { ok: boolean; message: string } {
    try { const storage = this.storage(); storage.removeItem(SAVE_KEY); storage.removeItem(BACKUP_KEY); storage.removeItem(PRESERVED_KEY); this.memory = null; this.preserved = null; this.unsaved = false; return { ok: true, message: 'The saved survival run and older export were deleted.' }; }
    catch { return { ok: false, message: 'Storage could not be cleared. Your current run is intact; change the browser storage setting and try again.' }; }
  }
  export(): string | null { const result = this.read(); return result.checkpoint ?? result.preserved ?? null; }
}
