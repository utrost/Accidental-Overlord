import type { Mode } from '../ui/modeView';

export type KeyboardAction =
  | { type: 'set-mode'; mode: Mode }
  | { type: 'spawn-hero' }
  | { type: 'show-objectives' }
  | { type: 'show-camera' }
  | { type: 'toggle-pause' }
  | { type: 'show-time' }
  | { type: 'show-units' }
  | { type: 'toggle-audio' }
  | { type: 'zoom-in' }
  | { type: 'zoom-out' }
  | { type: 'start-wave' }
  | { type: 'reset-scene' }
  | { type: 'none' };

const keyboardActions: Record<string, KeyboardAction> = {
  'keydown-D': { type: 'set-mode', mode: 'dig' },
  'keydown-V': { type: 'set-mode', mode: 'seal' },
  'keydown-B': { type: 'set-mode', mode: 'door' },
  'keydown-J': { type: 'set-mode', mode: 'goose' },
  'keydown-U': { type: 'set-mode', mode: 'fungus' },
  'keydown-R': { type: 'set-mode', mode: 'rat' },
  'keydown-P': { type: 'set-mode', mode: 'pan' },
  'keydown-O': { type: 'show-objectives' },
  'keydown-F': { type: 'show-camera' },
  'keydown-K': { type: 'toggle-pause' },
  'keydown-E': { type: 'show-time' },
  'keydown-N': { type: 'show-units' },
  'keydown-I': { type: 'set-mode', mode: 'inspect' },
  'keydown-T': { type: 'set-mode', mode: 'treasury' },
  'keydown-L': { type: 'set-mode', mode: 'lair' },
  'keydown-G': { type: 'set-mode', mode: 'guard' },
  'keydown-S': { type: 'set-mode', mode: 'trap' },
  'keydown-H': { type: 'spawn-hero' },
  'keydown-M': { type: 'toggle-audio' },
  'keydown-PLUS': { type: 'zoom-in' },
  'keydown-MINUS': { type: 'zoom-out' },
  'keydown-SPACE': { type: 'start-wave' },
  'keydown-C': { type: 'reset-scene' },
};

export function getKeyboardAction(eventName: string, repeat = false): KeyboardAction {
  const action = keyboardActions[eventName] ?? { type: 'none' };
  // Held confirmation/pause keys must never start, stop and restart a battle.
  if(repeat&&action.type!=='zoom-in'&&action.type!=='zoom-out')return {type:'none'};
  return action;
}

export const keyboardActionEvents = Object.keys(keyboardActions);
