import {build} from 'esbuild';
import {writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const bundle=resolve('.tmp/ceiling-recipes.mjs');
await build({entryPoints:['src/simulation/survivalRecipes.ts'],outfile:bundle,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
const {runSurvivalRecipe}=await import(pathToFileURL(bundle));
const runs=[];
for(const restoreEvery of [0,3]){
 const r=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:240,goose:'near',restoreEvery});
 assert.equal(r.raids.length,240);assert.equal(r.finalPhase,'run-won');assert.equal(r.retired,false);assert.equal(r.heartHp,20);
 const p=JSON.parse(r.finalCheckpoint);assert.equal(p.state.survival.claimedMilestones.length,79);assert.equal(p.state.stats.lastRewardedWave,240);
 if(runs[0])assert.deepEqual({...r,recoveries:[]},runs[0]);runs.push(r);
 console.log(restoreEvery,'240 raids; 79 milestones; HP',r.heartHp,'recoveries',r.recoveries.length);
}
const header={revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:Boolean(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()),content:'rumor-economy-v2',method:'Legal 240-raid ceiling; exact waits; deep equality of uninterrupted/restored future transcripts; no gameplay injection.'};
assert.equal(header.dirty,false);
const root=resolve('../../.tmp/extended-cellar');
await writeFile(resolve(root,'session-ceiling-pure.json'),JSON.stringify({...header,runs},null,2)+'\n');
await writeFile(resolve(root,'session-ceiling-ready.json'),JSON.stringify({...header,runs:[runs[0]]},null,2)+'\n');
