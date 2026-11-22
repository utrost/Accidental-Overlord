import type {GameState} from './state';
/** Scene messages are presentation; a quote must still reject any changed domain fact. */
export function domainSignature(state:GameState):string {
 return JSON.stringify(Object.fromEntries(Object.entries(state).filter(([key])=>!['message','nextCreatureId','missionId'].includes(key))));
}
