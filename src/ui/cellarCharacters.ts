import {seedHash} from '../simulation/seededRandom';
import type {CreatureKind,GameState} from '../simulation/state';
const names:Record<CreatureKind,readonly string[]>={
 rat:['Sir Nibble','Crumbwell','Lady Gnaw','Turnip Junior'],
 goblin:['Spoonathan','Mister Ladle','Grubbert','The Treasurer'],
 fungus:['Morel Support','Cap’n Compost','Spore Agnes','Mister Damp'],
 goose:['The Honk','Dame Feather','Clerk Quackless','Madam Objection'],
};
/** Cosmetic identity is a stateless function of the immutable entity ID, role and seed. No renaming. */
export function defenderName(state:GameState,unit:{id:string;kind:CreatureKind}):string {
 const pool=names[unit.kind];return `${pool[seedHash(`cellar-name:${state.survival?.seed??'incident'}:${unit.kind}:${unit.id}`)%pool.length]} · ${unit.id}`;
}
export function defenderRecord(state:GameState,id:string):string {
 const d=state.battleLedger?.report.defenses.find(d=>d.id===id);
 return d?`Last recorded battle ${state.battleLedger!.report.wave}: ${d.damage} damage, ${d.kills} finishing blows, ${d.healing} HP tended, ${d.slows} honks${d.lost?' · LOST':` · ${d.remainingHp} HP at report time`}.`:'No personal battle record yet.';
}
const lines={
 tenants:{setup:'Jan: “Temporary accommodation. I am absolutely not starting a tenants committee.”',payoff:'Jan: “Lair accommodation and surviving staff. The tenants committee would like a spoon rack.”'},
 floor:{setup:'Jan: “The floor has been instructed to discourage visitors. Politely, if possible.”',payoff:'Jan: “The floor answered. We shall revise the definition of politely.”'},
 door:{setup:'Jan: “A Door. At last, a firm boundary in this relationship.”',payoff:'Jan: “Someone opened it. Apparently boundaries are a discussion.”'},
};
export function janStorySections(state:GameState) {
 return (state.cellarStories??[]).slice(0,3).map(s=>({title:`Jan’s running complaint · ${s.id} · cosmetic`,lines:[
  `Setup after construction at wave/raid ${s.setupWave}: ${lines[s.id].setup}`,
  ...(s.payoffWave!==undefined?[`Callback from wave/raid ${s.payoffWave}: ${lines[s.id].payoff}`]:['Waiting for an actual encounter event; no outcome assumed.']),
 ]}));
}
