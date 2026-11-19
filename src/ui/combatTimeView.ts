import type { ModalView } from '../phaser/modalPresenter';
import type { CombatPlayback } from '../phaser/playbackClock';
import type { GameState } from '../simulation/state';

export function createCombatTimeView(state: GameState, playback: CombatPlayback): ModalView {
  const active = state.phase === 'wave-active';
  const terminal = state.phase === 'run-won' || state.phase === 'game-over';
  return {
    kind: 'view', closeLabel: active ? 'Return to paused combat' : 'Return to the cellar',
    title: active ? 'Combat paused' : 'Combat time', subtitle: `Selected combat speed ${playback.battleSpeed}× · take time to read the cellar.`,
    body: [
      active ? 'Combat is frozen while you review this card. Return keeps it paused; choose a speed below to resume.' : terminal ? 'This run has ended. Review the results or inspect the cellar.' : `The next battle is set to ${playback.battleSpeed}× speed. Preparation always uses the normal clock.`,
      'Paused combat freezes intruders, defenders, cooldowns, income, arrivals and support. You can inspect, pan, plan and use the same legal construction controls while paused.',
      '1× and 2× run the same fixed simulation steps. Speed changes how quickly you watch the battle, not attack strength or rewards. Your chosen combat speed stays selected for this run; preparation always uses normal time and the next raid still waits for confirmation.',
      'During combat: press K or tap PAUSE / RESUME in the WAVE position. Desktop E or INFO → TIME opens this card. Paused state and speed are local viewing controls; a restored run starts at 1×.',
    ],
    buttonLabel: active ? 'RETURN · KEEP PAUSED' : 'RETURN TO THE CELLAR',
    actions: terminal ? [{ id: 'battle:results', label: 'BACK TO RESULTS' }] : [
      { id: 'time:1', label: active ? 'RESUME AT 1×' : 'NEXT BATTLE AT 1×' },
      { id: 'time:2', label: active ? 'RESUME AT 2×' : 'NEXT BATTLE AT 2×' },
    ],
  };
}
