import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
await mkdir('.tmp/extended-cellar',{recursive:true});
const bundle=resolve('.tmp/extended-cellar/recipes.mjs');
await build({entryPoints:['src/simulation/survivalRecipes.ts'],outfile:bundle,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
const {runSurvivalRecipe}=await import(pathToFileURL(bundle));
const cases=[
 ['turnips','supported-defenders',{maxRaids:200,goose:'near'}],
 ['quiet-cellar','trap-investment',{maxRaids:200,sectors:['east-store'],goose:'near'}],
 ['seed-13','guard-investment',{maxRaids:200,sectors:['south-burrow'],goose:'near'}],
 // A deliberately overexpanded policy is a loss control, not a fourth advertised success.
 ['turnips','supported-defenders',{maxRaids:200,sectors:['east-store','south-burrow'],goose:'near'}],
];
const runs=[];
for(const [index,[seed,approach,options]] of cases.entries()){
 let baseline;
 for(const restoreEvery of [0,3]){
  const start=performance.now();const r=runSurvivalRecipe(seed,approach,1/60,true,'normal',{...options,restoreEvery});
  assert(r.finalCheckpoint,'Every stable ending must remain recoverable');
  if(index<3)assert.equal(r.raids.length,200);
  assert.equal(r.finalPhase,index<3?'run-won':'game-over');
  if(baseline)assert.deepEqual({...r,recoveries:[]},baseline);else baseline=r;
  runs.push({...r,options:{...options,restoreEvery},expected:index<3?'success':'control'});
  console.log(seed,approach,options.sectors??[],restoreEvery,r.finalPhase,r.raids.length,'HP',r.heartHp,'actions',r.actions.filter(a=>!('wait' in a)).length,'recoveries',r.recoveries.length,Math.round(performance.now()-start)+'ms');
 }
}
const output={revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:Boolean(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()),content:runs[0].version,settleSeconds:3,method:'Legal commands and exact waits; uninterrupted/restored transcripts compared deeply; no injected game resources or state.',runs};
await writeFile(process.argv[2]??'.tmp/extended-cellar/extended-recipes.json',JSON.stringify(output,null,2)+'\n');
