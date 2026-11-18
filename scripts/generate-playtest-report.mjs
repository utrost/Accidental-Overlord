import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const outputPath = process.argv[2] ?? 'docs/playtest-notes/latest-balance-report.md';
const jsonIndex = process.argv.indexOf('--json');
const jsonOutputPath = jsonIndex >= 0 ? process.argv[jsonIndex + 1] : null;
if (jsonIndex >= 0 && !jsonOutputPath) throw new Error('--json requires an output path');
const tempDir = resolve('.tmp/playtest-report');
const bundlePath = resolve(tempDir, 'playtestReport.mjs');

await mkdir(tempDir, { recursive: true });
await build({
  entryPoints: ['src/simulation/playtestReport.ts'],
  outfile: bundlePath,
  bundle: true,
  platform: 'node',
  format: 'esm',
  logLevel: 'silent',
});

const module = await import(pathToFileURL(bundlePath).href);
const runs = module.runDefaultPlaytestRecipes();
const rejected = runs.flatMap(run => run.commands.filter(entry => !entry.result.ok));
const incomplete = runs.filter(run => run.recipe.expected === 'win' && run.finalPhase !== 'run-won');
if (rejected.length || incomplete.length) throw new Error(`Balance validation failed: ${rejected.length} rejected commands, ${incomplete.length} incomplete success recipes.`);
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const dirty = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim() ? ' (working tree)' : '';
const report = module.createPlaytestMarkdownReport(runs, { revision: revision + dirty });
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, report, 'utf8');
if (jsonOutputPath) {
  await mkdir(dirname(jsonOutputPath), { recursive: true });
  await writeFile(jsonOutputPath, JSON.stringify({ revision, dirty: Boolean(dirty), preparationSeconds: module.PLAYTEST_SETTLE_SECONDS, maintenanceSettleSeconds: module.PLAYTEST_SETTLE_SECONDS, commandSettleSeconds: module.PLAYTEST_SETTLE_SECONDS, runs }, null, 2) + '\n', 'utf8');
}
await rm(tempDir, { recursive: true, force: true });
console.log(`Wrote ${outputPath}`);
