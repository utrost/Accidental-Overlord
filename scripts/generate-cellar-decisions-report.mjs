import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const group = process.argv[2] ?? 'contracts';
const outputPath = process.argv[3] ?? `.tmp/cellar-decisions/${group}.json`;
const dir = resolve('.tmp/cellar-decisions');
await mkdir(dir, { recursive: true });
const bundle = resolve(dir, `recipes-${group}.mjs`);
await build({ entryPoints: ['src/simulation/survivalRecipes.ts'], outfile: bundle, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
const { runSurvivalRecipe } = await import(pathToFileURL(bundle));
const specs = [];
const add = (label, seed, approach, options, expected = 'run-won') => specs.push({ label, seed, approach, options, expected });
if (group === 'contracts') {
  for (const [contract, maxRaids] of [['scrap-shortage', 12], ['small-crew', 15], ['split-cellar', 18]]) {
    for (const [seed, approach] of [['turnips', 'supported-defenders'], ['quiet-cellar', 'trap-investment'], ['seed-13', 'guard-investment']])
      add(`${contract}/${approach}`, seed, approach, { contract, maxRaids, goose: 'near', captureMilestones: true });
    add(`${contract}/unprotected`, 'turnips', 'neglect', { contract, maxRaids }, 'game-over');
  }
} else if (group === 'styles') {
  add('reclamation', 'seed-0', 'trap-investment', { maxRaids: 12, specialization: 'reclamation', reposition: false, captureMilestones: true });
  add('lone-watch', 'turnips', 'guard-investment', { maxRaids: 12, specialization: 'lone-watch', reposition: false, captureMilestones: true });
  add('spore-network', 'seed-13', 'supported-defenders', { maxRaids: 12, specialization: 'spore-network', reposition: false, captureMilestones: true });
} else if (group === 'extended') {
  add('steady/original', 'turnips', 'supported-defenders', { maxRaids: 200, goose: 'near' });
  add('restless/adapt', 'turnips', 'supported-defenders', { maxRaids: 200, restless: true, goose: 'near', captureMilestones: true });
  add('restless/exempt', 'turnips', 'supported-defenders', { maxRaids: 200, restless: true, exemptions: true, goose: 'near' });
  add('steady/east', 'quiet-cellar', 'trap-investment', { maxRaids: 200, sectors: ['east-store'], goose: 'near' });
  add('steady/south', 'seed-13', 'guard-investment', { maxRaids: 200, sectors: ['south-burrow'], goose: 'near' });
  add('restless/east', 'quiet-cellar', 'trap-investment', { maxRaids: 120, restless: true, sectors: ['east-store'], goose: 'near' });
  add('restless/south', 'seed-13', 'guard-investment', { maxRaids: 120, restless: true, sectors: ['south-burrow'], goose: 'near' });
  add('uncovered/south', 'seed-13', 'guard-investment', { maxRaids: 60, restless: true, sectors: ['south-burrow'], rearDefense: false, goose: 'near' }, 'game-over');
} else if (group === 'choices') {
  const common={maxRaids:30,goose:'near',captureMilestones:true};
  add('reserves/control','turnips','supported-defenders',common);
  add('gossip/treasure','turnips','supported-defenders',{...common,maxRaids:24,gossip:'treasure'});
  add('gossip/safety','turnips','supported-defenders',{...common,maxRaids:24,gossip:'safety'});
  add('gossip/treasure-undermaintained','turnips','supported-defenders',{...common,maxRaids:24,gossip:'treasure',maintainUntil:6,reposition:false},'game-over');
  add('gossip/safety-undermaintained','turnips','supported-defenders',{...common,maxRaids:24,gossip:'safety',maintainUntil:6,reposition:false},'game-over');
  add('farm/invest','turnips','supported-defenders',{...common,farm:'invest'});
  add('farm/finish','turnips','supported-defenders',{...common,farm:'finish'});
  add('combined/gossip-project','turnips','supported-defenders',{...common,maxRaids:24,gossip:'treasure',farm:'invest'});
} else if (group === 'playback') {
  add('restless/adapt', 'turnips', 'supported-defenders', { maxRaids: 200, restless: true, goose: 'near', captureMilestones: true });
} else if (group === 'ceiling') {
  add('restless/ceiling', 'turnips', 'supported-defenders', { maxRaids: 240, restless: true, goose: 'near', captureMilestones: true });
} else throw new Error('Choose contracts, styles, extended, playback, ceiling, or choices.');

const runs = [], comparisons = [];
for (const spec of specs) {
  const start = performance.now();
  const baseline = runSurvivalRecipe(spec.seed, spec.approach, 1 / 60, true, 'normal', spec.options);
  assert.equal(baseline.finalPhase, spec.expected, spec.label);
  assert(baseline.finalCheckpoint, `Missing final checkpoint: ${spec.label}`);
  if (spec.expected === 'run-won'&&spec.options.farm!=='finish') assert.equal(baseline.raids.length, spec.options.maxRaids, spec.label);
  if(spec.options.farm==='finish')assert(baseline.restorationEnding&&baseline.farmRestoration===3&&baseline.raids.length<spec.options.maxRaids);
  const resumed = runSurvivalRecipe(spec.seed, spec.approach, 1 / 60, true, 'normal', { ...spec.options, restoreEvery: 3 });
  assert.deepEqual({ ...resumed, recoveries: [] }, baseline, `Restored future differed: ${spec.label}`);
  const recoveredRaids = resumed.recoveries;
  comparisons.push({ label: spec.label, pairedRaids: baseline.raids.length + resumed.raids.length, recoveries: recoveredRaids, fullTranscriptEqual: true });
  const metrics = {
    reclaimedMaterials: baseline.trapsTriggered.reduce((sum, e) => sum + (e.recoveredMaterials ?? 0), 0),
    spatialUpgradeDamage: baseline.spatialHits.reduce((sum, e) => sum + e.upgradeDamage, 0),
    threeStepHeals: baseline.healed.filter(e => e.networkSteps === 3).length,
    exemptions: baseline.actions.filter(a => a.world === 'exemption').length,
    checkpointBytes: Buffer.byteLength(baseline.finalCheckpoint),
    gossipPurchases:baseline.actions.filter(a=>'gossip' in a).length,projectPurchases:baseline.actions.filter(a=>a.project==='invest').length,
    reportParticipants: baseline.battleLedger.report.defenses.length + baseline.battleLedger.report.intruders.length,
  };
  if (spec.label === 'reclamation') assert(metrics.reclaimedMaterials > 0);
  if (spec.label === 'lone-watch') assert(metrics.spatialUpgradeDamage > 0);
  if (spec.label === 'spore-network') assert(metrics.threeStepHeals > 0);
  runs.push({ ...baseline, label: spec.label, options: spec.options, metrics });
  console.log(spec.label, baseline.finalPhase, baseline.raids.length, 'HP', baseline.heartHp, JSON.stringify(baseline.resources), JSON.stringify(metrics), `${Math.round(performance.now() - start)} ms`);
}
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const dirty = Boolean(execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim());
await writeFile(outputPath, JSON.stringify({ revision, dirty, group, content: runs[0].version, settleSeconds: 3,
  method: 'Legal commands, exact preparation waits and actual unlock/cost gates. Baseline and every-third-raid restoration deeply compare the complete future transcript, reports and checkpoints. No resources, health, entities or wave numbers are injected.',
  runs, comparisons,
}, null, 2) + '\n');
console.log('Wrote', outputPath, comparisons.reduce((sum, c) => sum + c.pairedRaids, 0), 'paired raids');
