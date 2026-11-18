import type { ModalView } from '../phaser/modalPresenter';
export function createSavedRunView(checkpoint: string | null, message: string): ModalView {
  return {
    kind: 'planning', title: 'Saved survival run', subtitle: 'Local checkpoint recovery', body: [message, 'Survival saves at stable preparation, after building and choices, before WAVE, and after results. Reloading an interrupted raid returns to its last preparation checkpoint, including resources and offers. Chapter 1 and Hold 20 have no saves.', 'Export the checkpoint below for recovery on another browser. Import validates the entire checkpoint before replacing saved or current progress. Keep your export when changing game/content versions.'],
    inputs: [...(checkpoint ? [{ id: 'checkpoint-export', label: 'Export · select and copy this checkpoint', value: checkpoint, maxLength: 1_000_000, readOnly: true, multiline: true }] : []), { id: 'checkpoint-import', label: 'Import · paste a compatible checkpoint', value: '', maxLength: 1_000_000, multiline: true }],
    buttonLabel: 'RETURN', actions: [...(checkpoint ? [{ id: 'survival:resume', label: 'RESUME LAST CHECKPOINT' }] : []), { id: 'survival:import', label: 'VALIDATE AND IMPORT CHECKPOINT' }, { id: 'survival:delete', label: 'DELETE SAVED RUN…' }, { id: 'survival:setup', label: 'START A NEW SEEDED RUN…' }]
  };
}
