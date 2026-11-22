import {createSurvivalRun} from '../simulation/survivalRun';
import {createCheckpoint} from '../simulation/survivalCheckpoint';
import {createRuntimeClock} from '../simulation/runtime';
import {createContinuationCard} from './continuationView';
import type {SurvivalContractId} from '../content/survivalContracts';
import type {ModalView} from '../phaser/modalPresenter';
export function survivalMapPreview(seed:string,contract:SurvivalContractId):ModalView{
 const s=createSurvivalRun(seed,contract),checkpoint=createCheckpoint(s,createRuntimeClock(),1)!;
 const card=createContinuationCard({checkpoint,message:''})!;
 return{kind:'planning',closeLabel:'Keep the current cellar',title:'Preview the seeded cellar',subtitle:`${seed} · ${s.survival!.version}`,body:['This is the exact starting terrain for this seed and contract. Previewing spends nothing and does not replace a saved run.',`Authored chunks: ${s.survival!.mapChunks.join(' · ')||'Known-valid authored fallback'}. Narrow alcoves favour single posts; broad junctions offer room for flanks and shared engagement. The Box and expansion attachments stay fixed.`],continuation:{...card,mapCaption:'Read-only starting map · dark rock / earth floor / gold Turnip Box',title:'New run · reviewed starting map',lines:card.lines.filter(x=>!x.startsWith('Saved preparation')).concat(['Starting this map still asks before replacing existing saved progress.']),action:{id:'survival:preview-start',label:'START THIS MAP'}},buttonLabel:'KEEP CURRENT CELLAR'};
}
