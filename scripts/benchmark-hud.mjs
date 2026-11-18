#!/usr/bin/env node
// Optional CPU microbenchmark, not a balance gate or phone performance claim.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const refIndex = process.argv.indexOf('--ref');
const reference = refIndex >= 0 ? process.argv[refIndex + 1] : undefined;
if (refIndex >= 0 && !reference) throw new Error('--ref requires a revision');
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const revision = git(['rev-parse', '--verify', `${reference ?? 'HEAD'}^{commit}`]);
const dirty = !reference && Boolean(git(['status', '--porcelain']));
await mkdir(resolve('.tmp'), { recursive: true });
const temporary = await mkdtemp(resolve('.tmp/hud-benchmark-'));
try {
  const bundle = resolve(temporary, 'fixture.mjs');
  await build({
    stdin: { resolveDir: root, loader: 'ts', contents: `
      import {createHudLines} from './src/ui/hudView';
      import {createGameStateForMission,getMission} from './src/simulation/missions';
      const state=createGameStateForMission('hold-20')!,mission=getMission('hold-20')!;
      state.phase='wave-complete';state.wave=10;state.resources={loot:50,materials:20,rumor:80};
      for(const col of [2,3,4,5,6,7])state.rooms[0][col]=col<4?'treasury':'lair';
      for(const col of [2,5,8])state.traps[0][col]={kind:'spike-trap',usesRemaining:col===5?0:1};
      state.guardZones[0][5]={row:0,col:5,radius:3,capacity:1};
      export const render=()=>createHudLines({state,mission,mode:'dig',compact:true,condensed:true});
    ` },
    outfile: bundle, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent',
    plugins: reference ? [{ name: 'git-reference', setup(builder) {
      builder.onLoad({ filter: /\.ts$/ }, args => {
        const file = relative(root, args.path).replaceAll('\\', '/');
        if (!file.startsWith('src/')) return;
        return { contents: git(['show', `${revision}:${file}`]), loader: 'ts', resolveDir: dirname(args.path) };
      });
    } }] : [],
  });
  const { render } = await import(pathToFileURL(bundle).href);
  for (let index = 0; index < 200; index++) render();
  const samples = [];
  for (let sample = 0; sample < 5; sample++) {
    const start = performance.now();
    for (let index = 0; index < 1000; index++) render();
    samples.push(performance.now() - start);
  }
  console.log(JSON.stringify({ source: { revision, dirty, reference }, node: process.version,
    evidenceType: 'renderer-free compact maintenance HUD CPU microbenchmark with injected state',
    phoneEvidence: false, gameplayEvidence: false, warmupCalls: 200, callsPerSample: 1000,
    sampleMs: samples, medianMs: [...samples].sort((a,b) => a-b)[2],
    outputHash: createHash('sha256').update(JSON.stringify(render())).digest('hex'),
  }, null, 2));
} finally {
  await rm(temporary, { recursive: true, force: true });
}
