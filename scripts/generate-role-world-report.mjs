import {build} from 'esbuild';
import {writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
await mkdir('.tmp/extended-cellar',{recursive:true});
const path=resolve('.tmp/extended-cellar/role-recipes.mjs');await build({entryPoints:['src/simulation/survivalRecipes.ts'],outfile:path,bundle:true,platform:'node',format:'esm',logLevel:'silent'});
const {runSurvivalRecipe}=await import(pathToFileURL(path));
const cases=[
 ['seed-0',{maxRaids:12,goose:'near',reposition:false}],['seed-0',{maxRaids:12,goose:'far',reposition:false}],
 ['seed-14',{maxRaids:12,interceptor:'near',reposition:false}],['seed-14',{maxRaids:12,interceptor:'far',reposition:false}],
 ['turnips',{maxRaids:24}],['turnips',{maxRaids:24,ignoreEvents:true}],
 ['seed-13',{maxRaids:30,sectors:['south-burrow']}],['seed-13',{maxRaids:30,sectors:['south-burrow'],ignoreOrganized:true}],
];
const runs=cases.map(([seed,options])=>({...runSurvivalRecipe(seed,'supported-defenders',1/60,true,'normal',options),options}));
assert(runs[0].gooseSlows.length>0&&runs[1].gooseSlows.length===0&&runs[0].stats.heroesDefeated>runs[1].stats.heroesDefeated);
assert(runs[0].inspections.length===0&&runs[1].inspections.length>0); // defended inspection evidence versus exposed evidence
assert(runs[2].priestHeals.length===0&&runs[3].priestHeals.length>0);
assert(runs[4].resources.loot>runs[5].resources.loot&&runs[4].resources.materials<runs[5].resources.materials);
assert.equal(runs[6].finalPhase,'run-won');assert.equal(runs[7].finalPhase,'game-over');
const output={revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:Boolean(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()),settleSeconds:3,runs};
await writeFile(process.argv[2]??'.tmp/extended-cellar/role-world-recipes.json',JSON.stringify(output,null,2)+'\n');
for(const r of runs)console.log(r.seed,r.options,r.finalPhase,r.raids.length,r.heartHp,'Priest mends',r.priestHeals.length,'Goose honks',r.gooseSlows.length,'citations',r.inspections.length);
