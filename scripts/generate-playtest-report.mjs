import { build } from 'esbuild';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const outputPath = process.argv[2] ?? 'docs/playtest-notes/latest-balance-report.md';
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
const report = module.createPlaytestMarkdownReport();
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, report, 'utf8');
await rm(tempDir, { recursive: true, force: true });
console.log(`Wrote ${outputPath}`);
