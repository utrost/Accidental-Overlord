import {build} from 'esbuild';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import {writeFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const path=resolve('.tmp/cellar-decisions/timing-recipes.mjs');await build({entryPoints:['src/simulation/survivalRecipes.ts'],outfile:path,bundle:true,platform:'node',format:'esm',logLevel:'silent'});const {runSurvivalRecipe}=await import(pathToFileURL(path));
const cases=[
 ['scrap-shortage','turnips','supported-defenders',{maxRaids:12,contract:'scrap-shortage',goose:'near'}],
 ['small-crew','quiet-cellar','trap-investment',{maxRaids:15,contract:'small-crew',goose:'near'}],
 ['split-cellar','seed-13','guard-investment',{maxRaids:18,contract:'split-cellar',goose:'near'}],
 ['reclamation','seed-0','trap-investment',{maxRaids:12,specialization:'reclamation',reposition:false}],
 ['lone-watch','turnips','guard-investment',{maxRaids:12,specialization:'lone-watch',reposition:false}],
 ['spore-network','seed-13','supported-defenders',{maxRaids:12,specialization:'spore-network',reposition:false}],
 ['restless','turnips','supported-defenders',{maxRaids:30,restless:true,goose:'near'}],
 ['restless-exemption','turnips','supported-defenders',{maxRaids:30,restless:true,exemptions:true,goose:'near'}],
 ['restless-east','quiet-cellar','trap-investment',{maxRaids:30,restless:true,sectors:['east-store'],goose:'near'}],
 ['restless-south','seed-13','guard-investment',{maxRaids:30,restless:true,sectors:['south-burrow'],goose:'near'}],
];const checks=[];
for(const [label,seed,approach,options]of cases){const baseline=runSurvivalRecipe(seed,approach,1/60,true,'normal',options);const variants=[];for(const dt of [1/30,1/120,5]){const r=runSurvivalRecipe(seed,approach,dt,true,'normal',options);assert.deepEqual(r,baseline,label+' at '+dt);variants.push({frameSeconds:dt,raids:r.raids.length,fullTranscriptEqual:true});}checks.push({label,seed,approach,options,baselineRaids:baseline.raids.length,variants});console.log('PASS',label,baseline.raids.length,'raids at 30/60/120 FPS and 5-second frames');}
await writeFile('.tmp/cellar-decisions/timing.json',JSON.stringify({revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:Boolean(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()),checks},null,2)+'\n');
