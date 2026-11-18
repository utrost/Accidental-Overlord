// Additional legal player policy; keeps tested runtime identity separate from policy authorship.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const baseline = JSON.parse(await readFile(process.argv[2] ?? '.tmp/rumor-economy/survival-recipes.json', 'utf8'));
const output = process.argv[3] ?? '.tmp/rumor-economy/single-use-native-pack.json';
if (
  execFileSync('git', ['diff', baseline.revision, '--', 'src/content', 'src/simulation', 'src/gameLogic.ts'], {
    encoding: 'utf8',
  }).trim()
)
  throw new Error('Rule source differs from the baseline build. Generate matching evidence first.');
const bundle = resolve('.tmp/rumor-economy/single-use-policy.mjs');
await mkdir(dirname(bundle), { recursive: true });
await build({
  entryPoints: ['docs/playtest-notes/2026-11-18-rumor-economy/single-use-policy.ts'],
  outfile: bundle,
  bundle: true,
  platform: 'node',
  format: 'esm',
  logLevel: 'silent',
});
const { runSingleUseProbe } = await import(pathToFileURL(bundle));
const run = runSingleUseProbe();
const traps = run.actions.filter((action) => action.command?.type === 'place-trap').length;
const rearms = run.actions.filter((action) => action.command?.type === 'rearm-trap').length;
if (run.finalPhase !== 'run-won' || traps !== 15 || rearms !== 0 || !run.upgrades.includes('salvaged-springs'))
  throw new Error('The one-use niche no longer meets its legal success contract.');
const runIndex = baseline.runs.length;
baseline.runs.push(run);
await mkdir(dirname(resolve(output)), { recursive: true });
await writeFile(output, JSON.stringify(baseline, null, 2) + '\n');
await writeFile(
  resolve(dirname(output), 'single-use-probe.json'),
  JSON.stringify(
    { runtimeRevision: baseline.revision, policyKind: 'legal one-use trap diagnostic', nativeEvidence: false, run },
    null,
    2,
  ) + '\n',
);
console.log(
  `Run index ${runIndex}: ${traps} new traps, ${rearms} rearms; ${traps - rearms} Materials saved; ${run.raids.length} raids, ${run.finalPhase}.`,
);
