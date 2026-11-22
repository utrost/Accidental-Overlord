import type {GameState} from '../simulation/state';
const forms={trap:['Unauthorized Pointiness','Floor Tooth Registration','Commission for the Prevention of Pointy Commissions'],guard:['Excessive Spoon Readiness','Territorial Loitering Permit','Spoon Readiness Oversight Oversight Form'],treasury:['Suspiciously Shiny Storage','Unlicensed Temptation','Declaration of Excessively Declared Shininess'],lair:['Unapproved Bedding Density','Collective Napping Variance','Emergency Subcommittee on Organised Snuggling']} as const;
/** The category was captured when the citation happened, never inferred from a later map. */
export function citationPaperwork(state:GameState):string[]{
 const report=state.battleLedger?.report,retained=(report?.timeline??[]).filter(e=>e.kind==='evidence-inspected'),offset=Math.max(0,(report?.citations??0)-retained.length);
 return retained.map((e,i)=>({e,ordinal:offset+i})).filter(x=>x.e.evidence).slice(-3).map(({e,ordinal})=>{
  const choices=forms[e.evidence!];return `Form ${state.wave}-${e.sequence}: ${choices[Math.min(choices.length-1,ordinal)]} · actual ${e.evidence} at ${e.at.row},${e.at.col}. Filed: Rumor +${e.amount??0} immediately. An Inspector escape adds +2 separately; filing alone does not prove an escape. Cosmetic paperwork; no fee or loot.`;
 });
}
