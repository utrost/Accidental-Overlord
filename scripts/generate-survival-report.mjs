import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = resolve('.tmp/rumor-economy');
await mkdir(dir, { recursive: true });
const bundle = resolve(dir, 'survivalRecipes.mjs');
await build({
  entryPoints: ['src/simulation/survivalRecipes.ts'],
  outfile: bundle,
  bundle: true,
  platform: 'node',
  format: 'esm',
  logLevel: 'silent',
});
const module = await import(pathToFileURL(bundle));
const runs = [...module.runSurvivalSeedPack(), ...module.runSurvivalControls()];
const output = {
  revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  dirty: Boolean(execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()),
  settleSeconds: 3,
  runs,
};
await writeFile(process.argv[2] ?? resolve(dir, 'survival-recipes.json'), JSON.stringify(output, null, 2) + '\n');
for (const r of runs)
  console.log(
    `${r.seed} ${r.approach}: ${r.finalPhase} raid ${r.raids.length}, HP ${r.heartHp}, ${r.actions.length} actions, healed ${r.healed.length}, ${r.upgrades.join(', ')}`,
  );
if (
  runs.some(
    (r) => ((r.adapt && r.approach !== 'neglect') || r.supportPlacement === 'near') && r.finalPhase !== 'run-won',
  )
)
  process.exitCode = 1;
