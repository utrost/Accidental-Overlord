import type {GameState} from './state';
import type {PlacementCommand} from './placement';
import type {SimEvent} from './events';
export const storyIds=['tenants','floor','door'] as const;
export type CellarStory={id:typeof storyIds[number];setupWave:number;payoffWave?:number};
/** At most three two-beat cosmetic chains; successful commands/events are the only triggers. */
export function recordStoryConstruction(state:GameState,command:PlacementCommand) {
  const id=command.type==='place-room'&&command.room==='lair'?'tenants':command.type==='place-trap'?'floor':command.type==='place-door'?'door':undefined;
  if(!id||state.cellarStories?.some(s=>s.id===id))return;
  (state.cellarStories??=[]).push({id,setupWave:state.wave});
}
export function recordStoryEvents(state:GameState,events:readonly SimEvent[]) {
  for(const story of state.cellarStories??[]) {
    if(story.payoffWave!==undefined)continue;
    const payoff=story.id==='floor'?events.some(e=>e.type==='trap-triggered'):story.id==='door'?events.some(e=>e.type==='door-opened'):
      events.some(e=>e.type==='wave-complete'||e.type==='run-won')&&state.creatures.length>0&&state.rooms.flat().includes('lair');
    if(payoff)story.payoffWave=state.wave;
  }
}
