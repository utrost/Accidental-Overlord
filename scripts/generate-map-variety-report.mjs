import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const output=process.argv[2]??'.tmp/final-eight/pure/maps.json';await mkdir(dirname(output),{recursive:true});await mkdir('.tmp/final-eight',{recursive:true});
await build({stdin:{contents:"export {createSurvivalRun} from './src/simulation/survivalRun';export {assembleSurvivalMap,validateAssembledMap} from './src/simulation/mapChunks';export {getRatEngagementLimitAt} from './src/simulation/corridorRules';export {findHeroPath} from './src/simulation/entityRules';",resolveDir:process.cwd()},outfile:'.tmp/final-eight/maps.mjs',bundle:true,platform:'node',format:'esm',logLevel:'silent'});
const {createSurvivalRun,assembleSurvivalMap,validateAssembledMap,getRatEngagementLimitAt,findHeroPath}=await import(pathToFileURL(resolve('.tmp/final-eight/maps.mjs'))),maps=[];
for(let i=0;i<60;i++){
 const seed=`chunks-${i}`,state=createSurvivalRun(seed),a=assembleSurvivalMap(state.survival.layout,seed);assert.deepEqual(state.tiles,a.tiles);assert.deepEqual(a,assembleSurvivalMap(state.survival.layout,seed));assert(validateAssembledMap(a.tiles));
 const open=state.tiles.flat().filter(t=>t.kind==='dug');const route=findHeroPath(state,{kind:'fighter'},{row:0,col:0},{row:10,col:10});assert(route.length>0);
 maps.push({seed,layout:state.survival.layout,chunks:a.chunks,fallback:a.fallback,topologySha256:createHash('sha256').update(JSON.stringify(a.tiles)).digest('hex'),buildable:open.length,wideEngagementCells:open.filter(p=>getRatEngagementLimitAt(state,p)===2).length,ordinaryRouteSteps:route.length-1,seams:[{row:0,col:10},{row:11,col:10}].map(p=>({at:p,routeSteps:findHeroPath(state,{kind:'fighter'},{row:0,col:0},p).length-1}))});
}
const unique=new Set(maps.map(m=>m.topologySha256)).size;assert(unique>20);assert(new Set(maps.map(m=>m.wideEngagementCells)).size>2);
const invalids=[[],[{id:'invalid',cells:[[0,0]]}],[{id:'alcove',cells:[[3,0]]}],[{id:'alcove',cells:[[0,0],[0,0]]}]];for(const library of invalids){const a=assembleSurvivalMap('maintenance-cellar','invalid',library);assert(a.fallback&&validateAssembledMap(a.tiles));}
await writeFile(output,JSON.stringify({revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:!!execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim(),maps,uniqueTopologies:unique,invalidLibraryFallbacks:invalids.length},null,2)+'\n');console.log(`${maps.length} seeds; ${unique} distinct validated topologies; ${invalids.length} known-valid fallbacks`);
