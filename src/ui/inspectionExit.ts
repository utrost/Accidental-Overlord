import type { GameState } from '../simulation/state';
import type { ModalView } from '../phaser/modalPresenter';
export function withPausedExit(view:ModalView,state:Pick<GameState,'phase'>,paused:boolean):ModalView {
  if(state.phase!=='wave-active'||!paused)return view;
  return {...view,closeLabel:'Return to the map with combat still paused',backLabel:'PAUSED MAP',buttonLabel:'RETURN TO PAUSED MAP',
    resumeAction:{id:'inspection:resume',label:'RESUME BATTLE'},subtitle:`Combat paused · ${view.subtitle}`};
}
